// Звук. Живые записи со свободными лицензиями из папки audio/ (кто записал и откуда: audio/SOUNDS.md). Ничего из аниме здесь нет.
// Фон зависит от места и времени суток, а удары, шаги и выстрелы приходят из сцены вызовом cue().
import { CUTS, LOOPS, LEAD, EDGE } from './audio/index.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), any = (a, b) => a + Math.random() * (b - a);
const fetched = async (ctx, name) => { const r = await fetch(new URL(`./audio/${name}.mp3`, import.meta.url)); if (!r.ok) throw new Error(name); return ctx.decodeAudioData(await r.arrayBuffer()); };

/** Собирает звуковой набор на любом контексте, в том числе на автономном для проверки уровней. */
export function buildSound(ctx) {
  const out = ctx.createGain(), limit = ctx.createDynamicsCompressor(); limit.threshold.value = -18; limit.ratio.value = 6; limit.attack.value = .004; limit.release.value = .2; const soft = ctx.createWaveShaper(); soft.curve = Float32Array.from({ length: 257 }, (_, i) => { const x = i / 128 - 1, v = Math.abs(x); return v < .6 ? x : Math.sign(x) * (.6 + .32 * Math.tanh((v - .6) / .32)); }); out.connect(limit).connect(soft).connect(ctx.destination);   // если всё звучит разом, громкие пики скругляются, а не хрипят
  const effects = ctx.createGain(), backdrop = ctx.createGain(), rare = ctx.createGain(); effects.connect(out); backdrop.connect(out); rare.connect(backdrop); effects.gain.value = 1.15; rare.gain.value = .16;
  // Отзвук пространства: без него запись звучит так, будто её включили прямо у уха
  const room = ctx.createConvolver(), echo = ctx.createGain(), tail = ctx.createBuffer(2, ctx.sampleRate * 1.6, ctx.sampleRate); echo.gain.value = .22;
  for (let ch = 0; ch < 2; ch++) { const d = tail.getChannelData(ch); let low = 0; for (let i = 0; i < d.length; i++) { const t = i / ctx.sampleRate; low += (Math.random() * 2 - 1 - low) * (.5 * Math.exp(-t * 2) + .06); d[i] = low * Math.exp(-t * 4.6) * Math.min(1, t * 60); } }
  room.buffer = tail; effects.connect(room); rare.connect(room); room.connect(echo).connect(out);

  let bank = null, shift = 0; const last = {};
  /** Одна дорожка со всеми короткими звуками. Браузеры по-разному срезают тишину в начале mp3, поэтому ищем первый звук сами. */
  const ready = fetched(ctx, 'effects').then(b => { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .01) i++; shift = i / b.sampleRate - LEAD; bank = b; });
  /** Играет случайный вариант записи. rate: ниже единицы звучит крупнее, cut: срез верхов в герцах, only: один определённый вариант. */
  function hit(name, volume, pan = 0, { rate = 1, cut = 0, at = 0, only, to = effects } = {}) {
    if (!bank || volume < .004) return;
    const list = CUTS[name]; let i = only ?? Math.floor(Math.random() * list.length); if (only === undefined && i === last[name]) i = (i + 1) % list.length; last[name] = i;
    const [from, length] = list[i], t = ctx.currentTime + at, s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), f = ctx.createBiquadFilter();
    s.buffer = bank; s.playbackRate.value = rate * any(.94, 1.06); g.gain.value = volume * any(.85, 1); p.pan.value = pan; f.type = 'lowpass'; f.Q.value = .3;
    f.frequency.value = Math.min(cut || 18000, to === rare ? 7000 : 1600 + 16000 * clamp(volume * 1.4));                                                   // издалека верхов не слышно
    s.connect(f).connect(g).connect(p).connect(to); s.start(t, Math.max(0, from + shift), length);
  }

  /* ---------- Удары, шаги, выстрелы. size: рост фигуры, у титанов ниже и дольше ---------- */
  const heavy = size => clamp((size - 2) / 10); let paved = false;
  const play = {
    step(v, p, size) { const k = heavy(size); if (k < .08) return play.foot(v, p); hit('thump', v * (.3 + .7 * k), p, { rate: .95 - .5 * k, cut: 1500 - 900 * k }); hit(paved ? 'debris' : 'grass', v * (.12 + .1 * k), p, { rate: .7 - .25 * k, cut: 2600, at: .02 }); },
    stomp(v, p, size) { play.step(v * 1.2, p, size + 3); hit('debris', v * .5, p, { rate: .7, cut: 4000, at: .05 }); },
    fall(v, p, size) { play.step(v * 1.3, p, size + 5); hit('debris', v * .7, p, { rate: .55, cut: 3000, at: .06 }); hit('debris', v * .35, p, { rate: .8, at: .3 }); },
    punch(v, p, size) { const k = heavy(size); hit('punch', v * .8, p, { rate: 1 - .45 * k }); if (k > .1) hit('thump', v * .7 * k, p, { rate: .8 - .25 * k, cut: 1800 }); },
    clash(v, p) { hit('clash', v * .95, p, { rate: 1.05 }); hit('cut', v * .3, p, { at: .03 }); },
    blade(v, p) { hit('swish', v * .55, p); hit('cut', v * .5, p, { at: .07 }); },
    wire(v, p) { hit('wire', v * .32, p, { rate: 1.15 }); },
    shot(v, p) { hit('shot', v * .9, p); },
    hoof(v, p) { hit('hoof', v * .5, p, { cut: paved ? 0 : 3200 }); },
    foot(v, p) { hit(paved ? 'stone' : 'grass', v * .5, p); },
    rail(v, p) { hit('rail', v * .22, p, { rate: .6, cut: 2400 }); hit('rail', v * .16, p, { rate: .66, cut: 2400, at: .14 }); },
    /** Заставка: далёкий гулкий удар и гонг. */
    title() { hit('thump', 1, 0, { rate: .4, cut: 700 }); hit('gong', .45, 0, { rate: .5, cut: 2600, at: .12 }); },
  };

  /* ---------- Постоянный фон: длинные петли, каждая загружается, когда впервые нужна ---------- */
  const layers = {}, LOUD = { wind: .24, sea: .5, birds: .34, crickets: .17, town: .2, cave: .5, drips: .28, rumble: 1 };
  for (const name of Object.keys(LOOPS)) { layers[name] = ctx.createGain(); layers[name].gain.value = 0; layers[name].connect(backdrop); }
  const asked = {};
  const need = name => asked[name] ??= fetched(ctx, name).then(b => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = EDGE; s.loopEnd = EDGE + LOOPS[name]; s.connect(layers[name]); s.start(0, EDGE + any(0, LOOPS[name] - 1)); }).catch(() => { delete asked[name]; });
  /** Редкие звуки места. */
  const bits = {
    gull(p) { hit('gull', 1, p, { to: rare }); }, gulls(p) { hit('gulls', .8, p, { to: rare }); }, horse(p) { hit('horse', .7, p, { to: rare }); },
    hammer(p) { const only = Math.floor(any(0, 4)); for (let i = 0, n = 3 + Math.floor(any(0, 4)); i < n; i++) hit('hammer', any(.5, .9), p, { at: i * .46 + any(0, .05), only, to: rare }); },
    bell(p) { for (let i = 0; i < 3; i++) hit('bell', .9 - i * .15, p, { rate: .42, at: i * 2.6, to: rare }); },
  };
  /** Мостовая или трава под ногами и насколько гулко вокруг. */
  const surround = (stone, cave) => { paved = stone; echo.gain.setTargetAtTime(cave ? .8 : stone ? .3 : .16, ctx.currentTime, .3); };
  return { ctx, out, effects, backdrop, layers, LOUD, play, bits, need, ready, surround };
}

const CITY = ['city', 'trost', 'stohess', 'orvud', 'liberio', 'port', 'odiha'];
/** Что слышно на карте. night: ночь или вечер, tramp: рядом идут титаны стен. */
export function scape({ id, sea, mood, parent }, night, tramp) {
  if (mood === 'cave') return { mix: { cave: 1, drips: 1 }, bits: {} };
  const city = CITY.includes(id), mix = { wind: city ? .5 : 1, sea: sea ? .8 : id === 'world' ? .4 : 0, birds: night ? 0 : city ? .5 : parent ? 1 : .5, crickets: night ? (city ? .5 : 1) : 0, town: city ? (night ? .3 : 1) : 0, rumble: tramp ? 1 : 0 };
  return { mix, bits: night ? {} : { ...(sea && { gull: 9, gulls: 26 }), ...(city && { hammer: 14, bell: 45, horse: 24 }) } };
}

/* ---------- Громкость, выключатель и запуск ---------- */
const KEY = 'aot-map-sound'; let S = null, volume = .6, muted = false, onchange = () => {}, live = false, wake = () => {}, place = '', want = null, due = {};
try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); if (v.volume >= 0 && v.volume <= 1) volume = v.volume; muted = !!v.muted; } catch { /* хранилище недоступно */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ volume, muted })); } catch { /* хранилище недоступно */ } };
const level = () => { if (S) S.out.gain.setTargetAtTime(muted ? 0 : volume * volume * 1.6, S.ctx.currentTime, .06); };
export const soundState = () => ({ muted: muted || !volume, volume, ready: S?.ctx.state === 'running' });
export function setMuted(on) { muted = on; if (!on && !volume) volume = .6; save(); level(); wake(); onchange(); }
export function setVolume(v) { volume = clamp(v); muted = !volume; save(); level(); wake(); onchange(); }
/** Браузер разрешает звук только после первого нажатия, поэтому ждём его. */
export function setupSound(changed) {
  onchange = changed;
  wake = () => {
    if (muted) return;                                        // выключенный звук не загружаем
    if (!S) { const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return; try { S = buildSound(new Ctx()); S.ready.catch(() => {}); } catch { return; } S.out.gain.value = 0; level(); }
    if (S.ctx.state !== 'running' && !document.hidden) S.ctx.resume().then(onchange, () => {});
  };
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => S?.ctx.state === 'running' || wake(), { capture: true });   // Safari на iPhone засчитывает не каждое из этих нажатий
  document.addEventListener('visibilitychange', () => { if (S) document.hidden ? S.ctx.suspend() : wake(); });
}

const heard = new Map(), spent = {};
const GAP = { step: .11, foot: .13, hoof: .16, clash: .07, blade: .12, wire: .16, shot: .06, punch: .09, stomp: .15, fall: .2, rail: .2 };
/** Звук из сцены. channel и n: чей это звук и какой по счёту; повтор того же n молчит, поэтому пауза и перемотка не дребезжат. */
export function cue(name, channel, n, near, pan, size = 2) {
  const key = name + channel, before = heard.get(key); heard.set(key, n);
  if (before === n || !live || !S || muted || near < .04) return;
  const now = S.ctx.currentTime; if (now - (spent[name] ?? -9) < GAP[name]) return; spent[name] = now; S.play[name](clamp(near) * any(.8, 1), clamp(pan, -1, 1) * .8, size);
}
export function titleSound() { if (S?.ctx.state !== 'running' || muted) return; const asked = performance.now(); S.ready.then(() => { if (performance.now() - asked < 1500) S.play.title(); }, () => {}); }   // при медленной загрузке лучше тишина, чем удар с опозданием
export const forgetCues = () => heard.clear();
/** Каждый кадр: плавно ведёт фон к нужному месту. active: идёт ли время, hush: приглушить под заставку. */
export function hearPlace(map, night, tramp, fight, active, hush) {
  live = active && S?.ctx.state === 'running'; if (!S) return;
  const key = [map.id, night, tramp, fight, active, hush, muted].join(), t = S.ctx.currentTime;
  if (key !== place) {
    place = key; want = scape(map, night, tramp); due = {};
    S.surround(CITY.includes(map.id), map.mood === 'cave');
    for (const [n, g] of Object.entries(S.layers)) { if (want.mix[n] && !muted) S.need(n); g.gain.setTargetAtTime((want.mix[n] || 0) * S.LOUD[n] * (fight && (n === 'town' || n === 'birds') ? .4 : 1), t, .9); }
    S.backdrop.gain.setTargetAtTime((hush ? .15 : active ? 1 : .5) * 1.8, t, .4);
  }
  if (muted || S.ctx.state !== 'running') return;
  for (const [n, every] of Object.entries(want.bits)) { due[n] ??= t + any(.2, 1) * every; if (t >= due[n]) { due[n] = t + any(.5, 1.6) * every; if (!hush && !fight) S.bits[n](any(-.8, .8)); } }
}
