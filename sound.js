// Звук. Всё синтезируется в браузере из шума и простых волн: ни записей, ни музыки из аниме здесь нет.
// Фон зависит от места и времени суток, а удары, шаги и выстрелы приходят из сцены вызовом cue().
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), any = (a, b) => a + Math.random() * (b - a);

/** Собирает звуковой набор на любом контексте, в том числе на автономном для проверки уровней. */
export function buildSound(ctx) {
  const out = ctx.createGain(), limit = ctx.createDynamicsCompressor(); limit.threshold.value = -18; limit.ratio.value = 8; limit.attack.value = .004; limit.release.value = .2; const soft = ctx.createWaveShaper(); soft.curve = Float32Array.from({ length: 257 }, (_, i) => { const x = i / 128 - 1, v = Math.abs(x); return v < .6 ? x : Math.sign(x) * (.6 + .32 * Math.tanh((v - .6) / .32)); }); out.connect(limit).connect(soft).connect(ctx.destination);   // если всё звучит разом, громкие пики скругляются, а не хрипят
  const noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate), d = noise.getChannelData(0); let brown = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; brown = brown * .97 + w * .12; d[i] = w * .5 + brown * .6; }
  const effects = ctx.createGain(), backdrop = ctx.createGain(); effects.connect(out); backdrop.connect(out); effects.gain.value = 2.2;
  const rare = ctx.createGain(); rare.gain.value = 3; rare.connect(backdrop);                                  // птицы, колокол и прочие редкие звуки

  /** Короткий шумовой удар: фильтр едет от f0 к f1. */
  function burst(type, f0, f1, q, length, volume, pan = 0, { at = 0, attack = .004, to = effects } = {}) {
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = noise; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + length); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + length); p.pan.value = pan;
    s.connect(f).connect(g).connect(p).connect(to); s.start(t, any(0, 4)); s.stop(t + length + .05);
  }
  /** Короткий тон с затуханием. */
  function tone(type, f0, f1, length, volume, pan = 0, { at = 0, attack = .004, to = effects } = {}) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + length);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + length); p.pan.value = pan; o.connect(g).connect(p).connect(to); o.start(t); o.stop(t + length + .05);
  }

  /* ---------- Удары, шаги, выстрелы. size: рост фигуры, у титанов ниже и дольше ---------- */
  const heavy = size => clamp((size - 2) / 10);
  const play = {
    step(v, p, size) { const k = heavy(size); tone('sine', 78 - 34 * k, 34 - 8 * k, .28 + .4 * k, v * (.35 + .55 * k), p); burst('lowpass', 640 - 330 * k, 70, .8, .22 + .35 * k, v * (.3 + .3 * k), p); },
    stomp(v, p, size) { play.step(v * 1.3, p, size + 3); burst('bandpass', 700, 220, .6, .8, v * .16, p, { at: .05 }); },
    fall(v, p, size) { play.step(v * 1.5, p, size + 5); burst('lowpass', 900, 90, .5, 1.1, v * .4, p, { at: .03 }); },
    punch(v, p, size) { const k = heavy(size); burst('lowpass', 900 - 300 * k, 90, 1, .2 + .15 * k, v * .7, p); tone('sine', 150 - 60 * k, 46, .22 + .15 * k, v * .5, p); },
    clash(v, p) { const f = any(1900, 2500); [[1, .16], [1.52, .1], [2.31, .07], [3.17, .04]].forEach(([m, a]) => tone('triangle', f * m, f * m * .985, any(.18, .4), v * a * 1.9, p)); burst('highpass', 5200, 3800, .7, .06, v * .4, p); },
    blade(v, p) { burst('bandpass', 1300, 4300, 1.6, .2, v * .65, p, { attack: .06 }); tone('triangle', 3100, 2950, .22, v * .035, p, { at: .1 }); },
    wire(v, p) { burst('bandpass', 3600, 1100, 5, .32, v * .6, p, { attack: .02 }); },
    shot(v, p) { burst('lowpass', 5200, 260, .7, .26, v * .75, p, { attack: .001 }); burst('lowpass', 500, 120, .7, .9, v * .14, p, { at: .07, attack: .05 }); },
    hoof(v, p) { for (const at of [0, .1, .19]) burst('bandpass', any(700, 1000), 420, 2.4, .07, v * any(.45, .7), p, { at }); },
    foot(v, p) { burst('bandpass', any(900, 1500), 500, 1, .06, v * .3, p); },
    rail(v, p) { burst('bandpass', 380, 200, .8, .22, v * .35, p, { attack: .03 }); burst('bandpass', 1500, 1200, 3, .05, v * .16, p, { at: .13 }); },
    /** Заставка: глухой удар и тихая открытая квинта. */
    title() { tone('sine', 62, 36, 1.6, .5); burst('lowpass', 260, 50, .7, 1.2, .3); for (const [f, v, pan] of [[110, .07, 0], [164.8, .05, -.4], [220, .035, .4], [329.6, .016, 0]]) tone('triangle', f, f, 4.6, v, pan, { at: .1, attack: 1.1 }); },
  };

  /* ---------- Постоянный фон ---------- */
  const layer = (type, f, q, rate, depth) => {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), sway = ctx.createGain(), lfo = ctx.createOscillator(), amount = ctx.createGain(), g = ctx.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q;
    sway.gain.value = 1 - depth; lfo.frequency.value = rate; amount.gain.value = depth; lfo.connect(amount).connect(sway.gain); g.gain.value = 0; s.connect(b).connect(sway).connect(g).connect(backdrop); s.start(0, any(0, 4)); lfo.start(); return g;
  };
  const layers = { wind: layer('bandpass', 420, .5, .11, .45), sea: layer('lowpass', 620, .4, .13, .6), town: layer('bandpass', 520, 1.1, .9, .22), cave: layer('lowpass', 170, 1.2, .06, .3), rumble: layer('lowpass', 85, 1.4, .7, .3) };
  const LOUD = { wind: .1, sea: .17, town: .1, cave: .3, rumble: .85 };
  /** Редкие звуки места: птицы, чайки, молоток, колокол, сверчки, капли. */
  const bits = {
    bird(p) { const f = any(2300, 3900); for (let i = 0, n = 2 + Math.floor(any(0, 4)); i < n; i++) tone('sine', f * any(.9, 1.1), f * any(1.05, 1.35), .09, .022, p, { at: i * any(.11, .16), attack: .02, to: rare }); },
    gull(p) { for (let i = 0; i < 3; i++) tone('sawtooth', any(1150, 1300), 760, .26, .012, p, { at: i * .34, attack: .05, to: rare }); },
    hammer(p) { for (let i = 0, n = 3 + Math.floor(any(0, 3)); i < n; i++) { tone('triangle', 1450, 1420, .12, .014, p, { at: i * .42, to: rare }); burst('bandpass', 1900, 1200, 2, .05, .03, p, { at: i * .42, to: rare }); } },
    bell(p) { for (const [m, a] of [[1, .03], [2.01, .015], [2.74, .011], [4.1, .005]]) tone('sine', 392 * m, 392 * m, 3.2, a, p, { to: rare }); },
    cricket(p) { const f = any(3900, 4500); for (let i = 0; i < 9; i++) tone('sine', f, f, .035, .012, p, { at: i * .055 + Math.floor(i / 3) * .12, attack: .008, to: rare }); },
    drip(p) { const f = any(900, 1500); tone('sine', f, f * 1.7, .09, .05, p, { to: rare }); tone('sine', f, f * 1.7, .09, .016, -p, { at: .24, to: rare }); },
  };
  return { ctx, out, effects, backdrop, layers, LOUD, play, bits };
}

/** Что слышно на карте. night: ночь или вечер, tramp: рядом идут титаны стен. */
export function scape({ id, sea, mood, parent }, night, tramp) {
  if (mood === 'cave') return { mix: { cave: 1, wind: .15 }, bits: { drip: 1.6 } };
  const city = ['city', 'trost', 'stohess', 'orvud', 'liberio', 'port', 'odiha'].includes(id), mix = { wind: parent ? .55 : 1, sea: sea ? .8 : id === 'world' ? .4 : 0, town: city ? (night ? .35 : 1) : 0, rumble: tramp ? 1 : 0 };
  return { mix, bits: night ? { cricket: 1.1 } : { bird: city ? 7 : 3.2, ...(sea && { gull: 8 }), ...(city && { hammer: 9, bell: 34 }) } };
}

/* ---------- Громкость, выключатель и запуск ---------- */
const KEY = 'aot-map-sound'; let S = null, volume = .6, muted = false, onchange = () => {}, live = false, place = '', want = null, due = {};
try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); if (v.volume >= 0 && v.volume <= 1) volume = v.volume; muted = !!v.muted; } catch { /* хранилище недоступно */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ volume, muted })); } catch { /* хранилище недоступно */ } };
const level = () => { if (S) S.out.gain.setTargetAtTime(muted ? 0 : volume * volume * 1.6, S.ctx.currentTime, .06); };
export const soundState = () => ({ muted: muted || !volume, volume, ready: S?.ctx.state === 'running' });
export function setMuted(on) { muted = on; if (!on && !volume) volume = .6; save(); level(); onchange(); }
export function setVolume(v) { volume = clamp(v); muted = !volume; save(); level(); onchange(); }
/** Браузер разрешает звук только после первого нажатия, поэтому ждём его. */
export function setupSound(changed) {
  onchange = changed;
  const wake = () => {
    if (!S) { const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return; try { S = buildSound(new Ctx()); } catch { return; } S.out.gain.value = 0; level(); }
    if (S.ctx.state !== 'running' && !document.hidden) S.ctx.resume().then(onchange, () => {});
  };
  for (const e of ['pointerup', 'keydown']) addEventListener(e, wake, { capture: true });
  document.addEventListener('visibilitychange', () => { if (S) document.hidden ? S.ctx.suspend() : S.ctx.resume().catch(() => {}); });
}

const heard = new Map(), spent = {};
const GAP = { step: .11, foot: .13, hoof: .16, clash: .07, blade: .12, wire: .16, shot: .06, punch: .09, stomp: .15, fall: .2, rail: .2 };
/** Звук из сцены. channel и n: чей это звук и какой по счёту; повтор того же n молчит, поэтому пауза и перемотка не дребезжат. */
export function cue(name, channel, n, near, pan, size = 2) {
  const key = name + channel, before = heard.get(key); heard.set(key, n);
  if (before === n || !live || !S || muted || near < .04) return;
  const now = S.ctx.currentTime; if (now - (spent[name] ?? -9) < GAP[name]) return; spent[name] = now; S.play[name](clamp(near) * any(.8, 1), clamp(pan, -1, 1) * .8, size);
}
export function titleSound() { if (S?.ctx.state === 'running' && !muted) S.play.title(); }
export const forgetCues = () => heard.clear();
/** Каждый кадр: плавно ведёт фон к нужному месту. active: идёт ли время, hush: приглушить под заставку. */
export function hearPlace(map, night, tramp, fight, active, hush) {
  live = active && S?.ctx.state === 'running'; if (!S) return;
  const key = [map.id, night, tramp, fight, active, hush].join(), t = S.ctx.currentTime;
  if (key !== place) {
    place = key; want = scape(map, night, tramp); due = {};
    for (const [n, g] of Object.entries(S.layers)) g.gain.setTargetAtTime((want.mix[n] || 0) * S.LOUD[n] * (fight && n === 'town' ? .4 : 1), t, .9);
    S.backdrop.gain.setTargetAtTime((hush ? .15 : active ? 1 : .5) * 1.8, t, .4);
  }
  if (muted || S.ctx.state !== 'running') return;
  for (const [n, every] of Object.entries(want.bits)) { due[n] ??= t + any(.2, 1) * every; if (t >= due[n]) { due[n] = t + any(.5, 1.6) * every; if (!hush && !(fight && n !== 'cricket' && n !== 'drip')) S.bits[n](any(-.8, .8)); } }
}
