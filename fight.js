// Бой: общие приёмы для каждой стороны, как у фишек в настольной игре: разведчики летают на тросах, солдаты Марлии воюют строем, большие титаны бьют медленно и по площади, малые прыгают. Без крови и без повтора конкретных сцен манги или аниме.
// Поза каждой фигурки зависит только от времени шага, поэтому пауза, перемотка и скорость работают сами собой.
import * as THREE from 'three';
import { HERDS, AS_TITAN, arm } from './figures.js';

/** Сколько секунд при скорости 1× длится шаг с боем. */
export const FIGHT_BEAT = 12;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const bump = (k, a, b, c) => smooth(a, b, k) * (1 - smooth(b, c, k)), mix = (a, b, k) => a + (b - a) * k;
const rand = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + 3.1) * 43758.5453; return v - Math.floor(v); };

/* ---------- Кто с кем ---------- */
/** События с меткой «битва», где по хронологии уже не дерутся: разговор, решение, взрыв или прибытие. */
const CALM = new Set(`eren-emerges pixis-plan marco-death levi-arrives annie-slips annie-crystal castle-rescued reiner-confession historia-refuses arrival outer-sealed camp-found beast-appears reiner-roar bertolt-armin-talk erwin-dream armin-plan zeke-meets-eren serum-choice
fleet-sunk harbor-destroyed gabi-on-board eren-shot port-shots train-blown magath-shadis airships-salta gas-at-fort eren-death carla-death outer-gate-breach inner-gate-breach zeke-arrives declaration reiner-found eren-hardens`.split(/\s+/));
/** Кто в этом бою противник. Для остальных событий противники: титаны, воины и армия Марлии. «+» добавляет безымянных бойцов. */
const FOES = Object.fromEntries(`trost-lines +pure-titans;north-gate-jam +pure-titans;unknown-titan +pure-titans;depot-assault +pure-titans;depot-inside +pure-titans;boulder +pure-titans;trost-cleared +pure-titans;armin-wakes-eren +pure-titans;eren-loses-control eren;
right-flank-destroyed annie;utgard-siege +pure-titans;tower-door +pure-titans;ymir-reveals pure-titans;colossus-on-wall bertolt;charge-49 reiner,bertolt,pure-titans;levi-vs-kenny kenny,kenny-squad;chapel-battle kenny-squad;hange-wounded kenny-squad;orvud-cannons +rod;orvud-battle rod;two-fronts +pure-titans;
trenches +mid-east;train-derailed +mid-east;slava-line mid-east;titan-drop mid-east;second-train mid-east;fleet-fires +mid-east;zeke-scream zeke,+pure-titans;pieck-trap pieck,porco;scream-shig pixis,nile;eren-vs-marley reiner,porco,pieck,magath;
shig-cleanup +pure-titans;port-battle floch,yeagerists;port-shield +yeagerists;falco-jaw floch,+yeagerists;fleet-crushed wall-titans,eren;floch-shoots floch;odiha-stand wall-titans;landing +pure-titans;pieck-stopped +pure-titans;falco-saves +pure-titans;zeke-death zeke,+pure-titans;founder-head +pure-titans`
  .replace(/\n/g, '').split(';').map(s => { const [id, who] = s.split(' '); return [id, who.split(',')]; }));
/** То же для ролей в бою. */
export function maskFoes(masks) { for (const [mask, real] of masks) for (const list of Object.values(FOES)) if (list.includes(real)) list.push(mask); }
const ENEMY = new Set(['marley', 'titans']);
/** Уходят от боя, а не дерутся. */
const AWAY = new Set(['townsfolk', 'dimo', 'nick', 'willy', 'liberio-eldians', 'refugees', 'gabi', 'falco', 'colt', 'historia', 'azumabito', 'global-fleet']);
const GUNS = new Set(['marley-army', 'mid-east', 'yeagerists', 'kenny-squad', 'floch', 'magath', 'pieck', 'garrison', 'pixis', 'nile', 'moblit', 'shadis']);
/** Как воюют люди с ружьями: line — строем с перебежками и гранатами, hook — на тросах с короткими стволами. Остальные стреляют с места. */
const MANNER = { 'marley-army': 'line', 'mid-east': 'line', magath: 'line', 'kenny-squad': 'hook', kenny: 'hook' };
const GREAT = 10, SMALL = 4;                                  // рост, с которого титан дерётся как большой, и до которого как малый
const MOUNTED = new Set(['charge-49', 'erwin-charge']);
/** Проигранные людьми бои: здесь безымянные титаны не падают. */
const LOST = new Set(['trost-lines', 'eren-eaten', 'squad-levi-death', 'utgard-siege', 'castle-night', 'odiha-stand', 'fleet-crushed', 'right-flank-destroyed', 'titan-drop', 'ymir-reveals']);

/** Где показать бой, если место из хронологии для него не подходит. */
const ARENA = { 'erwin-charge': 'beast-line', 'utgard-siege': 'u-yard' };
export const arenaOf = i => ARENA[i.id] || i.places[0];
/** Встаёт ли отряд с маршрута в строй, когда начинается бой. */
export const joinsFight = (move, item) => move.id !== 'boulder-carried' && move.who.some(w => item.who.includes(w));

export const isFight = i => !!i.battle && !i.move && !CALM.has(i.id);
export function fightCast(i) { const foes = FOES[i.id] || []; return { extras: foes.filter(f => f[0] === '+').map(f => f.slice(1)), mounted: MOUNTED.has(i.id) }; }

/** Раздаёт фигуркам роли: кто за кого, кто с кем в паре, кто летает вокруг титана. */
export function stageFight(item, members, sideOf) {
  const listed = FOES[item.id], named = (listed || []).map(f => f.replace('+', '')), hidden = !listed && ['trost', 'utgard', 'exp57'].includes(item.arc.id);   // hidden: воины ещё среди своих
  const isFoe = m => m.extra || named.includes(m.id) || (!listed && (hidden ? HERDS[m.id] || (ENEMY.has(sideOf(m.id)) && AS_TITAN[item.id]?.includes(m.id)) : ENEMY.has(sideOf(m.id))));
  members.forEach((m, i) => { m.no = i; m.foe = !!isFoe(m); m.gun = GUNS.has(m.id) && !m.titan; m.rest = m.body.arms?.map(a => a.rotation.z); m.legRest = m.body.legs?.map(a => a.rotation.z); m.role = null; const man = m.body.man || m.body; if (man.arms && !m.titan && !AWAY.has(m.id)) arm(man, m.gun); });
  const team = foe => members.filter(m => m.foe === foe && !m.aloft), split = t => [t.filter(m => m.titan), t.filter(m => !m.titan && !AWAY.has(m.id))];
  const [bigA, menA] = split(team(false)), [bigB, menB] = split(team(true)), duels = [];
  // Титаны против титанов: пары, лишние наседают на того же противника
  const [few, many] = bigA.length <= bigB.length ? [bigA, bigB] : [bigB, bigA];
  if (few.length) many.forEach((m, i) => { const f = few[i % few.length]; if (i < few.length) { duels.push([f, m]); f.role = m.role = 'duel'; } else { m.role = 'gang'; m.target = f; m.turnAt = (i / few.length | 0) % 2 ? 1 : -1; } });
  for (const [all, big, rivals, bigRivals] of [[menA, bigB, menB, bigA], [menB, bigA, menA, bigB]]) if (big.length) {
    // Если у противника есть и люди, часть бойцов достаётся им
    const spared = bigRivals.length || all[0]?.body.hoofs ? 0 : Math.min(rivals.length, Math.ceil(all.length / 2)), men = all.slice(spared);
    men.forEach((m, i) => { m.target = big[i % big.length]; m.role = item.arc.id === 'coup' ? 'guard' : m.body.hoofs ? 'rider' : m.gun ? 'gun' : 'fly'; m.slot = Math.floor(i / big.length); m.of = Math.ceil(men.length / big.length); });
  }
  const freeA = menA.filter(m => !m.role && m.body.arms), freeB = menB.filter(m => !m.role && m.body.arms), pairs = [], n = Math.max(freeA.length, freeB.length);
  if (freeA.length && freeB.length) for (let i = 0; i < n; i++) {
    const a = freeA[i % freeA.length], b = freeB[i % freeB.length];
    if (!a.role && !b.role) { pairs.push([a, b]); a.role = b.role = a.gun !== b.gun || a.gun ? 'shoot' : 'spar'; a.target = b; b.target = a; }
    else { const m = a.role ? b : a, other = a.role ? a : b; m.role = 'shoot'; m.target = other; m.spare = true; }
  }
  pairs.forEach(([a, b], i) => { for (const [m, end] of [[a, -1], [b, 1]]) Object.assign(m, { pair: i, pairs: pairs.length, end }); });
  members.forEach((m, i) => { if (!m.role) m.role = m.aloft ? 'none' : m.titan ? 'prowl' : AWAY.has(m.id) ? 'flee' : 'guard'; });
  const loose = members.filter(m => m.role === 'prowl'); loose.forEach((m, i) => { m.slot = i; m.of = loose.length; });
  loose.forEach(m => { m.falls = HERDS[m.id] && !LOST.has(item.id) && m.slot % 2 === 0; });
  const tall = Math.max(0, ...members.filter(m => m.titan).map(m => m.body.size));
  return { members, duels: duels.map(([a, b], i) => ({ a, b, i, n: duels.length })), tall, reach: tall ? 9 + tall * 1.7 : 9 + pairs.length * 1.6, seed: item.id.length * 7 + item.from };
}

/* ---------- Движения ---------- */
const CYCLE = 2;                                              // секунд на один обмен ударами
/** Обмен ударами номер n: кто бьёт, чем, упал ли противник. */
const blow = (n, seed) => ({ by: rand(n, seed) < .5 ? 0 : 1, kind: Math.floor(rand(n, seed + 1) * 5), dodge: rand(n, seed + 2) < .4, fall: n > 0 && rand(n, seed + 3) < .3 });
function limbs(m) { m.body.arms.forEach((a, i) => a.rotation.set(0, 0, m.rest[i])); m.body.legs.forEach((l, i) => l.rotation.set(0, 0, m.legRest[i])); }
const step = (m, way, power = .5) => { const [a, b] = m.body.legs, k = Math.sin(way) * power; a.rotation.x += k; b.rotation.x -= k; };

/** Поза бойца в паре. who: 0 или 1. Возвращает { ahead, side, pitch, roll, yaw, lift } в долях роста и момент удара. */
function exchange(m, tau, seed, who) {
  const n = Math.floor(tau / CYCLE), k = tau / CYCLE - n, b = blow(n, seed), was = blow(n - 1, seed), [L, R] = m.body.arms, [LL, RL] = m.body.legs, p = { ahead: 0, side: 0, pitch: .05, roll: 0, yaw: 0, lift: 0, hit: 0 };
  const breathe = Math.sin(tau * 3 + who * 2);
  L.rotation.x = -1.05 + breathe * .08; R.rotation.x = -.85 - breathe * .08; L.rotation.z *= .3; R.rotation.z *= .3; step(m, tau * 3.2 + who, .22);
  const w = bump(k, .08, .3, .45), h = bump(k, .3, .48, .8);
  if (b.by === who) {
    const right = rand(n, seed + 5) < .5 ? -1 : 1, A = right > 0 ? R : L, side = right > 0 ? 1 : -1; p.ahead = -.05 * w + .2 * h;
    if (b.kind === 0) { A.rotation.x = mix(A.rotation.x, .7, w); A.rotation.x = mix(A.rotation.x, -1.65, h); p.yaw = side * (.4 * w - .45 * h); p.pitch += .22 * h; }
    if (b.kind === 1) { for (const a of [L, R]) { a.rotation.x = mix(a.rotation.x, -2.9, w); a.rotation.x = mix(a.rotation.x, -1.15, h); } p.pitch += -.2 * w + .42 * h; }
    if (b.kind === 2) { const G = right > 0 ? RL : LL; G.rotation.x = .5 * w - 1.55 * h; p.pitch -= .3 * h; p.ahead -= .06 * h; }
    if (b.kind === 3) { A.rotation.x = mix(A.rotation.x, -1.5, Math.max(w, h)); A.rotation.z = side * (1.3 * w - .5 * h); p.yaw = side * (.8 * w - .75 * h); p.pitch += .12 * h; }
    if (b.kind === 4) { p.pitch += .5 * h; p.ahead += .14 * h; p.yaw = side * .6 * h; L.rotation.x = R.rotation.x = -.5; step(m, tau * 9, .5 * h); }
    p.hit = b.dodge ? 0 : smooth(.44, .48, k) * (1 - smooth(.48, .8, k));
  } else {
    const r = bump(k, .45, .56, .95);
    if (b.fall) { const d = smooth(.46, .72, k); p.pitch = mix(p.pitch, -1.5, d * d); p.ahead = -.24 * d; p.lift = .06 * d; L.rotation.x = mix(L.rotation.x, -2.4, d); R.rotation.x = mix(R.rotation.x, -2, d); p.thud = bump(k, .66, .74, 1); }
    else if (b.dodge) { const s = bump(k, .28, .48, .85), side = rand(n, seed + 6) < .5 ? -1 : 1; p.side = side * .3 * s; p.roll = -side * .35 * s; p.lift = .05 * Math.sin(Math.PI * s); }
    else { p.pitch -= .38 * r; p.ahead = -.16 * r; L.rotation.x -= .5 * r; R.rotation.x += .5 * r; p.yaw = .3 * r; }
  }
  if (was.by !== who && was.fall) { const d = 1 - smooth(0, .4, k); p.pitch = mix(p.pitch, -1.5, d); p.ahead -= .24 * d; p.lift = .06 * d; LL.rotation.x -= 1.1 * Math.sin(Math.PI * d); }
  return p;
}
/** Титан среди людей: поворачивается, отмахивается, топает, может упасть. */
function prowl(m, tau, seed, down) {
  const T = 2.7, n = Math.floor(tau / T), k = tau / T - n, kind = Math.floor(rand(n, seed) * 3), [L, R] = m.body.arms, [LL, RL] = m.body.legs, p = { pitch: .06, roll: 0, yaw: (rand(n, seed + 1) - .5) * 1.1 * bump(k, 0, .5, 1), lift: 0, stomp: 0 };
  const w = bump(k, .1, .35, .5), h = bump(k, .35, .56, .9), s = rand(n, seed + 2) < .5 ? -1 : 1, A = s > 0 ? R : L;
  L.rotation.x = -.35 + .2 * Math.sin(tau * 1.7); R.rotation.x = -.35 - .2 * Math.sin(tau * 1.7); step(m, tau * 2, .18);
  if (kind === 0) { A.rotation.x = mix(A.rotation.x, -1.9, Math.max(w, h)); A.rotation.z = s * (1.5 * w - .7 * h); p.yaw += s * (.6 * w - .8 * h); }
  if (kind === 1) { const G = s > 0 ? RL : LL; G.rotation.x = -1.2 * w; p.pitch += .16 * h; p.stomp = bump(k, .47, .52, .95); }
  if (kind === 2) { L.rotation.x = mix(L.rotation.x, -2.7, w); R.rotation.x = mix(R.rotation.x, -2.7, w); L.rotation.x = mix(L.rotation.x, -.9, h); R.rotation.x = mix(R.rotation.x, -.9, h); p.pitch += .5 * h; p.stomp = bump(k, .5, .56, .95) * .8; }
  if (m.buckle) { p.lift = -.13 * m.buckle; p.pitch += .2 * m.buckle; LL.rotation.x = mix(LL.rotation.x, -1.15, m.buckle); RL.rotation.x = mix(RL.rotation.x, .75, m.buckle); p.stomp *= 1 - m.buckle; }   // подсекли ноги
  if (down) { p.pitch = mix(p.pitch, 1.5, down * down); p.yaw *= 1 - down; L.rotation.x = mix(L.rotation.x, -2.5, down); R.rotation.x = mix(R.rotation.x, -2.2, down); p.stomp *= 1 - down; }
  return p;
}

/** Большой титан: всё медленно. Метёт рукой по земле, топает так, что идёт волна, бьёт двумя руками, окутывается паром. */
function colossal(m, tau, seed) {
  const T = 5, n = Math.floor(tau / T), k = tau / T - n, kind = (Math.floor(rand(1, seed) * 4) + n) % 4, [L, R] = m.body.arms, [LL, RL] = m.body.legs, s = rand(n, seed + 2) < .5 ? -1 : 1, A = s > 0 ? R : L, B = s > 0 ? L : R;
  const p = { pitch: .04 + .02 * Math.sin(tau), roll: 0, yaw: 0, lift: 0, shock: 0, sweep: 0, steam: 0, side: s }, w = bump(k, .08, .38, .5), h = bump(k, .38, .6, .95);
  L.rotation.x = -.2 + .08 * Math.sin(tau * .9); R.rotation.x = -.2 - .08 * Math.sin(tau * .9); step(m, tau, .12);
  if (kind === 0) { const c = smooth(.34, .74, k), low = bump(k, .12, .34, .92); p.pitch += .62 * low; p.yaw = s * (.75 - 1.5 * c) * low; A.rotation.x = mix(A.rotation.x, -1.15, low); A.rotation.z = s * (.9 - 1.1 * c) * low; B.rotation.x = mix(B.rotation.x, .5, low); p.sweep = bump(k, .34, .5, .76); }
  if (kind === 1) { const G = s > 0 ? RL : LL; G.rotation.x = -1.35 * w; p.pitch += -.12 * w + .14 * h; p.roll = -s * .1 * w; }
  if (kind === 2) { for (const a of [L, R]) { a.rotation.x = mix(a.rotation.x, -2.9, w); a.rotation.x = mix(a.rotation.x, -.95, h); } p.pitch += -.16 * w + .7 * h; }
  if (kind === 1 || kind === 2) p.shock = k > .5 ? (k - .5) / .5 : 0;
  if (kind === 3) { p.steam = bump(k, .2, .45, .95); L.rotation.z = -.14 - .5 * p.steam; R.rotation.z = .14 + .5 * p.steam; p.pitch -= .1 * p.steam; }
  return p;
}
/** Малый титан: припадает к земле, прыгает и бьёт сверху, потом отскакивает. */
function pounce(m, tau, seed) {
  const T = 2.3, n = Math.floor(tau / T), k = tau / T - n, [L, R] = m.body.arms, [LL, RL] = m.body.legs, low = bump(k, .02, .22, .34), air = bump(k, .28, .46, .64), hit = bump(k, .5, .62, .85), s = rand(n, seed) < .5 ? -1 : 1;
  LL.rotation.x = -1.1 * low + .7 * air; RL.rotation.x = -1 * low + .5 * air; L.rotation.x = mix(mix(-.8, .5, low), -2.6, air); R.rotation.x = mix(mix(-.7, .6, low), -2.4, air); if (hit) L.rotation.x = R.rotation.x = mix(L.rotation.x, -.7, hit);
  return { pitch: .4 + .3 * low + .15 * hit - .1 * air, yaw: s * .7 * bump(k, .66, .84, 1), roll: s * .15 * air, lift: -.1 * low + .42 * Math.sin(Math.PI * clamp((k - .26) / .34)), ahead: .3 * air, stomp: bump(k, .59, .63, .9) * .7 };
}
/** Приём разведчика на круге номер n: 0 виток и удар, 1 низкий проход у ног, 2 падение сверху с вращением, 3 подъём вдоль спины. */
const LAP = 2.9, trick = (m, q) => { const v = q / LAP + m.no * .37, n = Math.floor(v); return [Math.floor(rand(n * 3 + m.no, 5) * 4), v - n]; };

/** Один кадр боя. env: { x, z, scale, wall, away, ground(x,z), home(m) → [x,y,z], start } ; fx: эффекты. */
export function playFight(F, tau, len, env, fx) {
  const S = env.scale, on = smooth(env.start, env.start + 1.1, tau), time = Math.max(0, tau - env.start), span = len - env.start;
  const big = F.tall > 0, off = env.wall && big ? 5 + F.tall * .32 * S : 0, cx = env.x, cz = env.z + env.away * off, narrow = env.wall && !big;   // на гребне стены места мало
  const put = (m, x, z, yaw, p, H, high) => {
    const [hx, hy, hz] = env.home(m), px = mix(hx, x, on), pz = mix(hz, z, on), base = high == null ? (narrow ? hy : env.ground(px, pz)) + (p.lift || 0) * H : high;
    m.body.position.set(px, mix(hy, base, on), pz); m.yaw = m.turn + Math.atan2(Math.sin(yaw - m.turn), Math.cos(yaw - m.turn)) * on; m.body.rotation.set((p.pitch || 0) * on, m.yaw + (p.yaw || 0) * on, (p.roll || 0) * on);
    if (on < 1 && m.body.arms) { m.body.arms.forEach((a, i) => { a.rotation.x *= on; a.rotation.z = mix(m.rest[i], a.rotation.z, on); }); m.body.legs.forEach(l => { l.rotation.x *= on; }); }
    m.high = H; m.lean = p.pitch || 0;
  };
  const face = (x, z, m) => Math.atan2(m.body.position.x - x, m.body.position.z - z);
  for (const m of F.members) if (m.body.arms) limbs(m);

  // 1. Пары титанов
  for (const { a, b, i, n } of F.duels) {
    const Ha = a.body.size * S, Hb = b.body.size * S, avg = (Ha + Hb) / 2, turn = .9 + i * 2 + time * .13 + .35 * Math.sin(time * .6 + i), gap = avg * .62 + Math.abs(Ha - Hb) * .06, ox = cx + (i - (n - 1) / 2) * avg * 1.5, dx = Math.sin(turn), dz = Math.cos(turn), share = Ha / (Ha + Hb);
    [[a, 0, -1, Ha, 1 - share], [b, 1, 1, Hb, share]].forEach(([m, who, s, H, k]) => {
      const p = exchange(m, time * (avg > GREAT * S ? .62 : 1), F.seed + i * 13, who), out = gap * k - p.ahead * H; put(m, ox + dx * s * out + dz * p.side * H, cz + dz * s * out - dx * p.side * H, turn + (s < 0 ? 0 : Math.PI), p, H);
      if (p.hit > .02) { const y = m.body.position.y + H * .74; fx.spark(ox + dx * s * -.05 * H, y, cz + dz * s * -.05 * H, H * .3, p.hit * on, time * 3 + i); fx.cue('punch', i, Math.floor(time * (avg > GREAT * S ? .62 : 1) / CYCLE), ox, y, cz, H); }
      if (p.thud > .02) fx.cue('fall', m.no, Math.floor(time / CYCLE), m.body.position.x, 1, m.body.position.z, H);
      if (p.thud > .02) for (let q = 0; q < 9; q++) fx.dust(m.body.position.x + dx * s * H * .5 + Math.sin(q * .7) * H * .34 * (1.4 - p.thud), m.body.position.y + .5, m.body.position.z + dz * s * H * .5 + Math.cos(q * .7) * H * .34 * (1.4 - p.thud), H * .32, p.thud * .6 * on);
      fx.cue('step', m.no, Math.floor((time * 3.2 + who) / Math.PI), m.body.position.x, 1, m.body.position.z, H);
      const foot = Math.abs(Math.sin(time * 3.2 + who)); if (foot > .8) fx.dust(m.body.position.x, m.body.position.y + .3, m.body.position.z, H * .28, (foot - .8) * 1.1 * on);
    });
  }
  for (const m of F.members) if (m.role === 'gang') {
    const t = m.target.body.position, H = m.body.size * S, a = 2.3 * m.turnAt + time * .13 + m.no, r = (H + m.target.body.size * S) * .33 + H * .12, p = exchange(m, time + .9, F.seed + m.no, 0); if (p.pitch < -.6) p.pitch = -.2;
    put(m, t.x + Math.sin(a) * (r - p.ahead * H), t.z + Math.cos(a) * (r - p.ahead * H), a + Math.PI, p, H);
  }
  // 2. Титаны, на которых нападают люди
  for (const m of F.members) if (m.role === 'prowl') {
    const H = m.body.size * S, wide = Math.max(5.5, m.body.size * .95) * S, fallAt = span * (.5 + .12 * m.slot), down = m.falls ? smooth(fallAt, fallAt + .9, time) : 0, k = m.slot - (m.of - 1) / 2, great = m.body.size >= GREAT, small = m.body.size < SMALL && !HERDS[m.id];
    m.buckle = great ? 0 : Math.max(0, ...F.members.filter(o => o.role === 'fly' && o.target === m).map(o => { const [kind, u] = trick(o, time); return kind === 1 ? bump(u, .48, .58, .95) : 0; }));
    const p = great ? colossal(m, time, F.seed + m.no) : small ? pounce(m, time, F.seed + m.no) : prowl(m, Math.min(time, m.falls ? fallAt + .9 : 99), F.seed + m.no, down); m.push = great ? Math.max(p.steam, p.shock ? bump(p.shock, 0, .25, .8) * .8 : 0) : 0;
    put(m, cx + k * wide + Math.sin(time * .5 + m.no) * .8 * S, cz + ((m.slot % 2) - .5) * wide * (m.of > 1 ? .8 : 0) + Math.cos(time * .4 + m.no) * .8 * S, env.wall ? (env.away > 0 ? Math.PI : 0) + k * -.2 : -k * .5 + Math.sin(time * .45 + m.no) * .7, p, H); m.down = down;
    const { x, y, z } = m.body.position; if (!down) fx.cue('step', m.no, Math.floor(time * 2 / Math.PI), x, y, z, H * .8); if (down > .85) fx.cue('fall', m.no, 1, x, y, z, H); if (p.stomp > .02) fx.cue('stomp', m.no, Math.floor(time / 2.7), x, y, z, H);
    if (great) {                                               // удар по площади: волна пыли, след от руки, пар
      const turn = m.yaw + (p.yaw || 0); if (p.shock > 0) { fx.cue('stomp', m.no, Math.floor(time / 5), x, y, z, H); const r = H * (.25 + 1.1 * Math.sqrt(p.shock)); for (let q = 0; q < 26; q++) { const a = q * .2417; fx.dust(x + Math.sin(a) * r, y + .5 + (1 - p.shock) * 1.2, z + Math.cos(a) * r, H * (.13 + .12 * p.shock), .7 * (1 - p.shock) * on); } }
      if (p.sweep > .02) { fx.cue('fall', m.no, Math.floor(time / 5), x, y, z, H); for (let q = 0; q < 10; q++) { const a = turn + p.side * (.1 + q * .09), r = H * (.62 - q * .012); fx.dust(x + Math.sin(a) * r, y + .6 + q * .12, z + Math.cos(a) * r, H * (.12 + q * .012), p.sweep * (.7 - q * .05) * on); } }
      if (p.steam > .02) for (let q = 0; q < 30; q++) { const a = q * 2.4, rise = (time * .55 + q * .137) % 1, r = H * (.16 + rise * .4) * (.7 + .3 * p.steam); fx.dust(x + Math.sin(a) * r, y + H * (.15 + .7 * rand(q, 3) + rise * .3), z + Math.cos(a) * r, H * (.1 + rise * .16), p.steam * (1 - rise) * .55 * on, true); }
    }
    if (p.stomp > .02) for (let q = 0; q < 8; q++) fx.dust(x + Math.sin(q * .785) * H * (.55 - .3 * p.stomp), y + .4, z + Math.cos(q * .785) * H * (.55 - .3 * p.stomp), H * .26, p.stomp * .55 * on);
    if (down > 0) { const land = time - fallAt - .75; for (let q = 0; q < 10; q++) { const d = (q / 10) * H * .9, rise = ((time * .5 + q * .37) % 1); fx.dust(x + Math.sin(m.yaw) * d + Math.sin(q * 5) * H * .12, y + .4 + rise * H * .5, z + Math.cos(m.yaw) * d + Math.cos(q * 5) * H * .12, H * (.2 + rise * .2), (land > 0 ? .4 : .15) * (1 - rise) * on, true); } }
  }
  // 3. Люди вокруг титанов
  for (const m of F.members) if (m.target?.titan && !m.titan && m.role !== 'guard') {
    const T = m.target, t = T.body.position, H = T.body.size * S, h = 2 * S * 1.35, tall = H * (1 - .72 * (T.down || 0)), dir = m.no % 2 ? 1 : -1, base = m.no * 2.4;
    if (m.role === 'fly') {
      const at = q => { const u = (q / 2.9 + m.no * .37) % 1, kind = trick(m, q)[0], near = bump(u, .3, .5, .66), over = kind === 2 ? bump(u, .08, .3, .52) : 0, climb = kind === 3 ? bump(u, .2, .5, .7) : 0, a = base + dir * (q * 1.05 + (kind === 1 ? 1.7 : .8) * near + 1.2 * climb), r = mix(H * .46 + 2.6 * S, H * (kind === 1 ? .2 : .15) + .7 * S, Math.max(near, climb * .8)) * (1 - .55 * over) + (T.push || 0) * H * .45, goal = kind === 1 ? tall * .1 : tall * .9, y = mix(tall * (.5 + .3 * Math.sin(q * 1.6 + m.no * 1.9)), goal, near) + over * tall * .75; return [t.x + Math.sin(a) * r, Math.max(t.y + .4, t.y + y), t.z + Math.cos(a) * r, near]; };
      const [kindNow] = trick(m, time), [x, y, z, near] = at(time), [x2, y2, z2] = at(time + .06), yaw = Math.atan2(x2 - x, z2 - z), climb = Math.atan2(y2 - y, Math.hypot(x2 - x, z2 - z)), [L, R] = m.body.arms;
      L.rotation.x = R.rotation.x = mix(.7, -1.9, near); L.rotation.z = -1.1; R.rotation.z = 1.1; m.body.legs[0].rotation.x = .5; m.body.legs[1].rotation.x = .15;
      put(m, x, z, yaw, { pitch: .95 - climb * .7, roll: dir * -.45, yaw: near > .2 ? near * dir * (kindNow === 2 ? 12 : 3) : 0 }, h, y);
      const b = m.body.position, hx = t.x + Math.sin(m.yaw) * H * .1, hy = t.y + tall * (kindNow === 1 ? .3 : .68 + .14 * Math.sin(m.no)); if (on > .3 && near < .85) for (const s of [-1, 1]) fx.line(b.x, b.y + h * .4, b.z, hx + s * H * .1, hy, t.z, .8 * on);
      const lap = (time / 2.9 + m.no * .37) % 1, turnNo = Math.floor(time / 2.9 + m.no * .37); if (lap < .12) fx.cue('wire', m.no, turnNo, b.x, b.y, b.z);
      if (near > .35) { fx.cue('blade', m.no, turnNo, b.x, b.y, b.z); fx.slash(b.x, b.y + h * .45, b.z, h * .7, yaw, near * on); fx.spark(mix(b.x, t.x, .5), b.y + h * .3, mix(b.z, t.z, .5), h * .5, (near - .35) * on, m.no); }
    } else if (m.role === 'rider') {
      const a = base * .5 + m.slot * .5 + time * .55, r = H * .75 + (6 + m.slot % 3 * 2.2) * S, x = t.x + Math.sin(a) * r, z = t.z + Math.cos(a) * r * .8, g = Math.sin(time * 9 + m.no);
      m.body.hoofs.forEach((l, i) => { l.rotation.x = (i % 3 ? g : -g) * .8; }); m.body.man.arms[1].rotation.x = -2.2 + .4 * Math.sin(time * 4 + m.no); m.body.man.arms[0].rotation.x = -.9; put(m, x, z, Math.atan2(Math.cos(a), -Math.sin(a) * .8), { pitch: g * .06, lift: Math.max(0, g) * .08 }, h); const b = m.body.position; fx.cue('hoof', m.no, Math.floor((time * 9 + m.no) / Math.PI / 2), b.x, b.y, b.z); fx.dust(b.x - Math.sin(m.yaw) * 1.6 * S, b.y + .4, b.z - Math.cos(m.yaw) * 1.6 * S, 1.8 * S, .3 * on);
    } else {
      const a = (m.slot - (m.of - 1) / 2) * .38 + (env.wall && env.away > 0 ? Math.PI : 0) + .5, r = H * .5 + 6.5 * S; volley(m, t.x + Math.sin(a) * r, t.z + Math.cos(a) * r, t.x, t.y + tall * .66, t.z, h);
    }
  }
  // 4. Люди против людей
  /** Стрелок: целится, отдача, вспышка и дымок. */
  function volley(m, x, z, tx, ty, tz, h) {
    if (MANNER[m.id] === 'line') return squadFire(m, x, z, tx, ty, tz, h);
    if (MANNER[m.id] === 'hook') return hookFire(m, x, z, tx, ty, tz, h);
    const u = (time / 1.7 + rand(m.no, F.seed)) % 1, kick = 1 - smooth(0, .18, u), [L, R] = m.body.arms, yaw = Math.atan2(tx - x, tz - z), aim = Math.atan2(ty - h * .7, Math.hypot(tx - x, tz - z)) * .5; R.rotation.x = -1.5 - aim - kick * .25; L.rotation.x = -1.35 - aim; L.rotation.z = .5; m.body.legs[0].rotation.x = -.35; m.body.legs[1].rotation.x = .35;
    put(m, x - Math.sin(yaw) * kick * .25, z - Math.cos(yaw) * kick * .25, yaw, { pitch: .08 - kick * .12 }, h); const b = m.body.position, gx = b.x + Math.sin(yaw) * h * .75, gy = b.y + h * .74, gz = b.z + Math.cos(yaw) * h * .75;
    if (u < .1) { fx.cue('shot', m.no, Math.floor(time / 1.7 + rand(m.no, F.seed)), gx, gy, gz); fx.spark(gx, gy, gz, h * .3, (1 - u * 10) * on, m.no); const f = u * 10; fx.line(mix(gx, tx, f), mix(gy, ty, f), mix(gz, tz, f), mix(gx, tx, Math.min(1, f + .2)), mix(gy, ty, Math.min(1, f + .2)), mix(gz, tz, Math.min(1, f + .2)), on, true); }
    if (u < .7) fx.dust(gx, gy + u * 1.2, gz, h * (.2 + u * .4), (.7 - u) * .7 * on, true);
  }
  /** Выстрел из руки: u от 0 до 1 после нажатия на спуск. */
  function flash(m, n, u, [gx, gy, gz], [tx, ty, tz], h) {
    if (u < 0 || u > 1) return; if (u < .16) { const f = u / .16; fx.cue('shot', m.no, n, gx, gy, gz); fx.spark(gx, gy, gz, h * .3, (1 - f) * on, m.no); fx.line(mix(gx, tx, f), mix(gy, ty, f), mix(gz, tz, f), mix(gx, tx, Math.min(1, f + .2)), mix(gy, ty, Math.min(1, f + .2)), mix(gz, tz, Math.min(1, f + .2)), on, true); }
    fx.dust(gx, gy + u * 1.2, gz, h * (.2 + u * .4), (1 - u) * .5 * on, true);
  }
  /** Солдаты Марлии: первая шеренга с колена, вторая стоя, потом перебежка пригнувшись и граната. */
  function squadFire(m, x, z, tx, ty, tz, h) {
    const C = 6.4, n = Math.floor(time / C), u = time - n * C, rank = m.no % 2, [L, R] = m.body.arms, [LL, RL] = m.body.legs, yaw = Math.atan2(tx - x, tz - z), spot = q => (rand(q, m.no) - .5) * 3.4 * S, run = smooth(2.3, 3.5, u), moving = bump(u, 2.2, 2.9, 3.6), shift = mix(spot(n), spot(n + 1), run), back = rank * 1.5 * S;
    const px = x + Math.cos(yaw) * shift - Math.sin(yaw) * back, pz = z - Math.sin(yaw) * shift - Math.cos(yaw) * back, thrower = m.no % 3 === n % 3, wind = thrower ? bump(u, 4.5, 4.95, 5.2) : 0, fling = thrower ? bump(u, 4.95, 5.2, 5.8) : 0, duck = thrower ? 0 : bump(u, 5.4, 5.8, 6.4), kneel = Math.max(rank ? 0 : 1 - moving, duck), aim = Math.atan2(ty - h * .7, Math.hypot(tx - x, tz - z)) * .5;
    const shots = [.3 + rank * .7, 1.5 + rank * .35, 3.9 + rank * .2], last = shots.findLastIndex(s => u >= s), since = last < 0 ? 9 : u - shots[last], kick = 1 - smooth(0, .3, since);
    R.rotation.x = mix(-1.5 - aim - kick * .25, -.5, moving); L.rotation.x = mix(-1.35 - aim, -.7, moving); L.rotation.z = .5 * (1 - moving); LL.rotation.x = mix(-.3, -1.5, kneel); RL.rotation.x = mix(.3, .55, kneel); if (moving) step(m, time * 11 + m.no, .9 * moving);
    if (thrower) { L.rotation.x = mix(L.rotation.x, 1.1, wind); L.rotation.x = mix(L.rotation.x, -2.5, fling); }
    put(m, px, pz, yaw, { pitch: .08 - kick * .12 + .4 * moving + .35 * duck - .2 * wind + .25 * fling, yaw: moving * (spot(n + 1) > spot(n) ? 1 : -1) * 1.1, lift: -.17 * kneel }, h);
    const b = m.body.position, gun = [b.x + Math.sin(yaw) * h * .75, b.y + h * .74, b.z + Math.cos(yaw) * h * .75]; if (last >= 0) flash(m, n * 9 + last, since / 1.1, gun, [tx, ty, tz], h);
    if (thrower && u > 5.05) { const f = (u - 5.05) / .75, gy = env.ground(tx, tz); if (f < 1) { const X = q => [mix(b.x, tx, q), mix(b.y + h, gy + .5, q) + Math.sin(Math.PI * q) * h * 2, mix(b.z, tz, q)], [ax, ay, az] = X(f), [cx2, cy2, cz2] = X(Math.max(0, f - .06)); fx.line(cx2, cy2, cz2, ax, ay, az, on, true); fx.dust(ax, ay, az, h * .12, .7 * on); } else { const g = (u - 5.8) / .6; fx.cue('punch', 'bomb' + m.no, n, tx, gy, tz, 9); if (g < .5) fx.spark(tx, gy + 1, tz, h * .6, (1 - g * 2) * on, n); for (let q = 0; q < 9; q++) fx.dust(tx + Math.sin(q * .7) * h * g * 1.2, gy + .6 + g * h * (.3 + .5 * rand(q)), tz + Math.cos(q * .7) * h * g * 1.2, h * (.35 + g * .5), .6 * (1 - g) * on); } }
  }
  /** Отряд Кенни: качается на тросах и стреляет в верхней точке. */
  function hookFire(m, x, z, tx, ty, tz, h) {
    const T = 2.6, v = time / T + rand(m.no, F.seed), n = Math.floor(v), u = v - n, side = n % 2 ? 1 : -1, yaw = Math.atan2(tx - x, tz - z), s = side * Math.cos(Math.PI * u) * 3.2 * S, air = Math.sin(Math.PI * u), [L, R] = m.body.arms;
    L.rotation.x = R.rotation.x = -1.45; L.rotation.z = -.15; R.rotation.z = .15; m.body.legs[0].rotation.x = -.9 * air; m.body.legs[1].rotation.x = .5 * air;
    put(m, x + Math.cos(yaw) * s, z - Math.sin(yaw) * s, yaw, { pitch: -.15 * air, roll: -side * .5 * Math.cos(Math.PI * u) * air, lift: narrow ? .2 * air : 1.1 * air }, h);
    const b = m.body.position; if (air > .15 && !narrow) for (const q of [-1, 1]) fx.line(b.x, b.y + h * .45, b.z, x + Math.cos(yaw) * q * 3 * S - Math.sin(yaw) * 2 * S, env.ground(x, z) + h * 3.6, z - Math.sin(yaw) * q * 3 * S - Math.cos(yaw) * 2 * S, .7 * air * on);
    if (u < .1) fx.cue('wire', m.no, n, b.x, b.y, b.z); flash(m, n * 2 + 1, (u - .42) * T, [b.x + Math.sin(yaw) * h * .6, b.y + h * .74, b.z + Math.cos(yaw) * h * .6], [tx, ty, tz], h);
  }
  for (const m of F.members) if (m.role === 'spar' || (m.role === 'shoot' && !m.spare)) {
    const h = 2 * S * 1.35, wide = (m.role === 'shoot' ? 4.2 : 4) * S, k = m.pair - (m.pairs - 1) / 2, turn = narrow ? Math.PI / 2 : m.role === 'shoot' ? .5 + k * .1 : m.pair * 1.3 + time * .35, ox = cx + k * (narrow ? 7 * S : wide), oz = cz + (narrow ? 0 : (m.pair % 2 - .5) * wide * (m.role === 'spar' ? 1 : .3)), dx = Math.sin(turn), dz = Math.cos(turn);
    if (m.role === 'spar' || !m.gun) {
      const p = exchange(m, time + m.pair * .7, F.seed + m.pair * 17, m.end < 0 ? 0 : 1), q = m.role === 'shoot' ? .5 + .5 * Math.sin(time * 1.3 + m.no) : 0, out = h * (m.role === 'shoot' ? mix(2.2, .25, q) : .42) - p.ahead * h, side = p.side * h + (m.role === 'shoot' ? Math.sin(time * 3.1 + m.no) * 1.4 * S : 0);
      if (p.hit < .02 && q) p.lift += .25 * Math.abs(Math.sin(time * 3.1 + m.no)); const leap = m.role === 'shoot' && !narrow && !MANNER[m.id] ? Math.sin(Math.PI * clamp((Math.sin(time * 1.3 + m.no) + .55) / 1.2)) : 0; if (leap > .05) p.lift += leap * .8; put(m, ox + dx * m.end * out + dz * side, oz + dz * m.end * out - dx * side, turn + (m.end < 0 ? 0 : Math.PI), p, h);
      const b = m.body.position; if (leap > .25) for (const g of [-1, 1]) fx.line(b.x, b.y + h * .45, b.z, m.target.body.position.x + dz * g * 2.6 * S, env.ground(b.x, b.z) + h * 3, m.target.body.position.z - dx * g * 2.6 * S, .6 * leap * on);   // разведчик налетает на стрелков на тросах
      if (p.hit > .02) { fx.cue('clash', m.pair, Math.floor((time + m.pair * .7) / CYCLE), b.x, b.y, b.z); fx.spark(b.x - dx * m.end * h * .5, b.y + h * .65, b.z - dz * m.end * h * .5, h * .34, p.hit * on, time * 3 + m.no); fx.slash(b.x - dx * m.end * h * .4, b.y + h * .6, b.z - dz * m.end * h * .4, h * .55, m.yaw, p.hit * on); } if (p.thud > .02) fx.dust(b.x, b.y + .3, b.z, h * .9, p.thud * .5 * on);
    } else volley(m, ox + dx * m.end * h * 2.2, oz + dz * m.end * h * 2.2, ...aimAt(m.target, h), h);
  }
  function aimAt(o, h) { const b = o.body.position; return [b.x, b.y + h * .6, b.z]; }
  let spare = 0;
  for (const m of F.members) if (m.role === 'shoot' && m.spare) { const h = 2 * S * 1.35, a = (m.foe ? 0 : Math.PI) + (++spare % 2 ? 1 : -1) * (.5 + spare * .16) + .5, r = 9 * S; if (narrow) volley(m, cx + (spare % 2 ? 1 : -1) * (6 + spare) * S, cz, ...aimAt(m.target, h), h); else volley(m, cx + Math.sin(a) * r, cz + Math.cos(a) * r, ...aimAt(m.target, h), h); }
  // 5. Те, кто уходит из-под удара, и те, кто стоит наготове
  for (const m of F.members) if (m.role === 'flee' || m.role === 'guard') {
    const h = 2 * S * 1.35; if (!m.body.arms) { const [x, y, z] = env.home(m); m.body.position.set(x, y, z); continue; }
    if (m.role === 'flee' && !narrow) { const r = (F.tall * .5 + 6.5) * S, a = m.no * .5 + 1 + Math.sin(time * .5 + m.no * .3) * 1.3, d = Math.cos(time * .5 + m.no * .3) < 0 ? -1 : 1; step(m, time * 9 + m.no, .8); m.body.arms.forEach((l, i) => { l.rotation.x = -1.3 + .7 * Math.sin(time * 9 + i * 3 + m.no); }); put(m, cx + Math.sin(a) * r, cz + Math.cos(a) * r, a + d * Math.PI / 2, { pitch: .2 }, h); }
    else { const [x, , z] = env.home(m); m.body.arms.forEach((l, i) => { l.rotation.x = -.9 + .1 * Math.sin(time * 2 + i + m.no); }); m.body.legs[0].rotation.x = -.3; m.body.legs[1].rotation.x = .3; put(m, x, z, m.turn + Math.PI * (narrow ? 0 : 1) + .2 * Math.sin(time + m.no), { pitch: .06 }, h); }
  }
}

/* ---------- Пыль, искры, тросы ---------- */
export function effects() {
  const N = 900, L = 200, group = new THREE.Group(), pg = new THREE.BufferGeometry(), lg = new THREE.BufferGeometry(), f = (n, k) => new THREE.BufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage);
  pg.setAttribute('position', f(N, 3)); pg.setAttribute('look', f(N, 4)); pg.setAttribute('size', f(N, 1)); lg.setAttribute('position', f(L * 2, 3)); lg.setAttribute('color', f(L * 2, 4));
  const uniforms = { uSize: { value: 800 }, uLight: { value: 1 } };
  const dots = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 look; attribute float size; uniform float uSize; varying vec4 vL; void main(){ vL=look; vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=size*uSize/-v.z; }', fragmentShader: 'uniform float uLight; varying vec4 vL; void main(){ float d=length(gl_PointCoord-.5)*2.; bool hot=vL.r>1.; gl_FragColor=vec4(hot?vL.rgb:vL.rgb*uLight,vL.a*smoothstep(1.,hot?.3:.0,d)); }' }));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); dots.frustumCulled = lines.frustumCulled = false; group.add(lines, dots);
  let n = 0, l = 0; const P = pg.attributes, Q = lg.attributes;
  const dot = (x, y, z, size, r, g, b, a) => { if (n >= N || a <= .01) return; P.position.setXYZ(n, x, y, z); P.look.setXYZW(n, r, g, b, a); P.size.setX(n++, size); };
  const line = (x, y, z, x2, y2, z2, a, hot) => { if (l >= L) return; const c = hot ? [1, .85, .45] : [.93, .97, 1]; Q.position.setXYZ(l * 2, x, y, z); Q.position.setXYZ(l * 2 + 1, x2, y2, z2); Q.color.setXYZW(l * 2, ...c, a); Q.color.setXYZW(l * 2 + 1, ...c, a * (hot ? .2 : .55)); l++; };
  return {
    group, line,
    dust: (x, y, z, size, a, steam) => dot(x, y, z, size * 1.6, ...(steam === 'smoke' ? [.3, .28, .27] : steam ? [.95, .95, .94] : [.78, .7, .57]), Math.min(.7, a)),
    /** Вспышка и разлетающиеся искры. k убывает от 1 до 0. */
    spark(x, y, z, size, k, seed) { dot(x, y, z, size * (1.6 - k * .5), 1.3, 1.1, .7, k * .75); const far = size * (1.5 - k) * 1.5; for (let i = 0; i < 7; i++) { const a = i * .9 + Math.floor(seed), up = Math.sin(i * 2.3 + seed) * .8; dot(x + Math.sin(a) * far, y + up * far, z + Math.cos(a) * far, size * .32, 1.4, .95, .4, k); } },
    /** Белая дуга взмаха. */
    slash(x, y, z, r, yaw, k) { let px, py, pz; for (let i = 0; i <= 8; i++) { const a = yaw - 1.2 + i * .3, X = x + Math.sin(a) * r, Y = y + (i / 8 - .5) * r * .7, Z = z + Math.cos(a) * r; if (i) line(px, py, pz, X, Y, Z, k); [px, py, pz] = [X, Y, Z]; } },
    begin(scene, height, light) { if (group.parent !== scene) scene.add(group); n = l = 0; uniforms.uSize.value = height; uniforms.uLight.value = light; },
    end() { pg.setDrawRange(0, n); lg.setDrawRange(0, l * 2); for (const a of [...Object.values(P), ...Object.values(Q)]) a.needsUpdate = true; },
  };
}
