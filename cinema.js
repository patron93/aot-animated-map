// Режим «Кино»: без панелей, с медленным облётом камеры, титрами внизу и заставками между арками. Он же показывает историю одного героя: камера идёт за ним.
import * as THREE from 'three';
const $ = id => document.getElementById(id);
const CARD = 4.6, FADE = .7;                                  // секунды: заставка арки и затемнение перед сменой места

/** app: { camera, controls, arcs, now() → { arc, map }, isPlaying, play(on), begin(), end(), cardSound(), focus() → { at, dist } | null: за кем идёт камера, outro() → [крупно, мелко] | null } */
export function createCinema(app) {
  let on = false, arc = null, map = '', card = 0, last = false, intro = false, black = 0, age = 0, aim = null, full = false, idle = 0;
  const offset = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), eye = new THREE.Vector3();
  const setCard = (small, big, foot) => { $('card-small').textContent = small; $('card-big').textContent = big; $('card-foot').textContent = foot; $('cine-card').classList.remove('go'); void $('cine-card').offsetWidth; $('cine-card').classList.add('go'); card = CARD; black = 1; app.cardSound(); };
  const showArc = () => { arc = app.now().arc; setCard(`Арка ${app.arcs.indexOf(arc) + 1}${app.guarded ? '' : ' из ' + app.arcs.length}`, arc.title, `${arc.year} год · ${/[-,]/.test(arc.chapters) ? 'главы' : 'глава'} ${arc.chapters.replace(/,(?=\S)/g, ', ')}`.replace(/(\d+-\d+) год/, '$1 годы')); };
  /** title: своя первая заставка [сверху, крупно, снизу], после неё идёт обычная заставка арки. */
  function enter(title) {
    if (on) return; on = true; last = false; intro = !!title; aim = null; $('app').classList.remove('open'); $('app').classList.add('cinema'); $('cine').hidden = false; app.controls.enabled = false;
    try { const r = $('app').requestFullscreen?.(); r?.then(() => { full = true; if (!on) document.exitFullscreen().catch(() => {}); }, () => {}); } catch { /* на весь экран нельзя: кино идёт в окне */ }
    map = app.now().map; app.begin(); if (title) { arc = app.now().arc; setCard(...title); } else showArc(); app.play(true); wake(); $('cine-exit').focus({ preventScroll: true });
  }
  function leave() {
    if (!on) return; on = false; card = black = 0; $('app').classList.remove('cinema'); $('cine').hidden = true; app.controls.enabled = true;
    if (full && document.fullscreenElement) document.exitFullscreen().catch(() => {}); full = false; app.end(); $('cinema').focus({ preventScroll: true });
  }
  const wake = () => { idle = 0; $('cine').classList.remove('idle'); };
  /** Каждый кадр. cut: сколько секунд до смены карты или арки, если она впереди. */
  function tick(dt, cut) {
    if (!on) return;
    const now = app.now(); if (card > 0) { card -= dt; if (card <= 0 && last) return leave(); if (card <= 0 && intro) { intro = false; showArc(); } }
    if (now.arc !== arc) showArc(); else if (now.map !== map) black = 1; map = now.map;
    if (card <= 0) black = Math.max(0, black - dt / .9);
    $('cine-black').style.opacity = Math.max(card > .1 ? 1 : black, 1 - Math.min(1, cut / FADE)); $('cine-card').hidden = card <= 0;
    idle += dt; if (idle > 3.5) $('cine').classList.add('idle');
  }
  /** Камера догоняет ракурс мягко, а сам ракурс медленно кружит и приближается. */
  function move(dt, goal) {
    if (goal) { aim = { target: goal.target.clone(), eye: goal.eye.clone(), far: goal.eye.distanceTo(goal.target) * .8, side: aim ? -aim.side : 1 }; age = 0; } if (!aim) return;
    const f = app.focus(); if (f) { offset.subVectors(aim.eye, aim.target).normalize(); aim.target.copy(f.at); aim.eye.copy(f.at).addScaledVector(offset, f.dist || aim.far); }
    age += dt; const k = 1 - Math.exp(-dt * (f ? 1.9 : 1.25));
    offset.subVectors(aim.eye, aim.target).multiplyScalar(1.05 - .15 * (1 - Math.exp(-age / 9))).applyAxisAngle(up, aim.side * (.24 * Math.sin(age * .11) - .05));
    app.controls.target.lerp(aim.target, k); app.camera.position.lerp(eye.copy(aim.target).add(offset), k);
  }
  $('cinema').onclick = () => enter(); $('cine-exit').onclick = leave; $('cine-play').onclick = () => app.play(!app.isPlaying());
  for (const e of ['pointermove', 'pointerdown', 'keydown']) $('view').addEventListener(e, () => on && wake());
  document.addEventListener('fullscreenchange', () => { if (on && full && !document.fullscreenElement) leave(); });
  addEventListener('keydown', e => { if (on && e.key === 'Escape') { e.stopImmediatePropagation(); leave(); } }, true);
  return { enter, leave, tick, move, isOn: () => on, holds: () => on && card > 0, finish() { last = true; const own = app.outro(); setCard(own ? 'История героя' : '', own || (app.guarded ? 'На этом пока всё' : 'Конец'), app.guarded ? 'Остальное скрыто защитой от спойлеров' : 'Неофициальный фанатский проект'); }, playing(p) { $('cine-play').textContent = p ? 'Пауза' : 'Играть'; } };
}
