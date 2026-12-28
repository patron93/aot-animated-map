// Музыка: две своих пьесы (спокойная и боевая), отдельно от звуков сцены, со своим выключателем и громкостью.
// Ноты и сборка: tools/music.py. Записи инструментов: audio/SOUNDS.md.
const KEY = 'aot-map-music', clamp = v => Math.min(1, Math.max(0, v));
/** Длина пьесы в секундах: по ней зацикливаем. LEAD: отступ от начала файла, чтобы не задеть тишину mp3. */
const TRACKS = { calm: 64 * 60 / 68, battle: 96 * 60 / 132 }, LEAD = .25;
let volume = .4, on = true, ctx = null, out = null, want = 'calm', hush = false, onchange = () => {}, blocked = false;
const gains = {}, loading = {};
try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); if (v.volume >= 0 && v.volume <= 1) volume = v.volume; on = v.on !== false; } catch { /* хранилище недоступно */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ on, volume })); } catch { /* хранилище недоступно */ } };
export const musicState = () => ({ on: on && volume > 0 && !blocked, volume });
/** Значок динамика глушит и музыку. Кнопка и громкость музыки в настройках возвращают её и при выключенных звуках. */
export function hushMusic(next) { if (next === blocked) return; blocked = next; if (!next) wake(); mix(); if (next) ctx?.suspend().catch(() => {}); onchange(); }

/** Загружает пьесу и запускает её беззвучно: слышно ту, чью громкость подняли. */
function need(name) {
  loading[name] ??= fetch(new URL(`./audio/music-${name}.mp3`, import.meta.url))
    .then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b))
    .then(buffer => {
      const s = ctx.createBufferSource(), g = gains[name] = ctx.createGain();
      s.buffer = buffer; s.loop = true; s.loopStart = LEAD; s.loopEnd = LEAD + TRACKS[name]; g.gain.value = 0; s.connect(g).connect(out); s.start(0, LEAD); mix();
    }).catch(() => { delete loading[name]; });                  // без музыки карта работает; следующее переключение попробует снова
}
function mix() {
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const [name, g] of Object.entries(gains)) g.gain.setTargetAtTime(name === want ? 1 : 0, t, name === 'battle' ? .5 : 1.2);
  out.gain.setTargetAtTime(on && !blocked ? volume * volume * (matchMedia('(pointer: coarse)').matches ? 2.4 : 1.1) * (hush ? .5 : 1) : 0, t, .3);
}
/** Браузер разрешает звук только после нажатия. Выключенную музыку не загружаем. */
function wake() {
  if (!on || !volume || blocked || document.hidden) return;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  need(want); mix();
}
export function setMusic(value) { blocked = false; volume = clamp(value); on = volume > 0; save(); if (on) wake(); mix(); onchange(); }
export function setMusicOn(next) { blocked = false; on = next; if (on && !volume) volume = .4; save(); if (on) wake(); mix(); if (!on) ctx?.suspend().catch(() => {}); onchange(); }
/** Каждый кадр: идёт ли бой и приглушить ли под заставку. */
export function scoreFor(battle, quiet) {
  const next = battle ? 'battle' : 'calm'; if (next === want && quiet === hush) return;
  want = next; hush = quiet; if (ctx && on) { need(want); mix(); }
}
export function setupMusic(changed) {
  onchange = changed;
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => ctx?.state === 'running' || wake(), { capture: true });
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : wake(); });
}
