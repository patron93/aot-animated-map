// Фигурки: условные люди, всадники, техника и титаны, как фишки настольной игры.
// Своя простая геометрия без портретного сходства: различаются цветом, ростом и подписью.
import * as THREE from 'three';

/** Рост титана в условных единицах (человек 2, стена на карте Шиганшины 10) и цвет. */
const TITANS = {
  eren: [5.2, '#3f8f68'], reiner: [5.2, '#cf9d3a'], bertolt: [12.5, '#c98149'], armin: [12.5, '#5a9fb0'], annie: [4.9, '#8db6d2'], zeke: [5.8, '#7b5b43'],
  pieck: [3.6, '#9a8a62'], porco: [3.6, '#c9824a'], falco: [3.8, '#d8c27a'], lara: [5.2, '#e4e6ec'], ymir: [3.6, '#8a6fb5'], dina: [4.8, '#b58ac0'], rod: [14, '#a85f56'], 'wall-titans': [11, '#b9917a'],
};
const PLAIN = ['#d9b39a', '#cfa58c', '#e2c1a8'];
export const HERDS = { 'pure-titans': 5, 'beast-army': 6, 'wall-titans': 6 };
const CROWDS = new Set(['survey-corps', 'squad-levi', 'squad-levi-old', 'squad-hange', 'squads-dmk', 'recruits', 'trainees-104', 'squad-34', 'townsfolk', 'marley-army', 'liberio-eldians', 'refugees', 'garrison', 'military-police', 'kenny-squad', 'yeagerists', 'azumabito', 'mid-east', 'global-fleet', 'alliance']);
/** Кто в событии показан в облике титана. */
export const AS_TITAN = Object.fromEntries(`marcel-death ymir;kruger-owl dina;outer-gate-breach bertolt;carla-death dina;inner-gate-breach reiner;chapel-massacre grisha;trost-breach bertolt;unknown-titan eren;depot-assault eren;eren-loses-control eren;armin-wakes-eren eren;boulder eren;
right-flank-destroyed annie;trap-forest annie;squad-levi-death annie;eren-vs-annie-57 eren,annie;eren-rescued-57 annie;annie-cornered annie;tunnel-trap annie;church-hit annie,eren;stohess-fight eren,annie;annie-crystal annie;mike-death zeke;ymir-reveals ymir;castle-rescued ymir;
reiner-confession reiner,bertolt;colossus-on-wall bertolt;eren-vs-armored eren,reiner;colossus-drops bertolt,reiner,eren;ymir-takes-historia ymir;on-armored-back reiner;charge-49 reiner;hannes-death dina;historia-refuses rod;eren-hardens eren;orvud-battle rod;zeke-beats-reiner zeke,reiner;outer-sealed eren;reiner-found reiner;beast-appears zeke,pieck;
eren-bait eren,reiner;eren-vs-reiner eren,reiner;thunder-spears reiner;reiner-roar reiner;colossus-blast bertolt;beast-bombard zeke;eren-kicked eren,bertolt;steam bertolt,reiner;erwin-charge zeke;levi-vs-beast zeke;armored-second reiner;
colossus-falls bertolt,eren;zeke-meets-eren pieck;reiner-rescued pieck;serum-choice armin;train-derailed porco;slava-line porco,pieck;second-train reiner,porco;fleet-fires zeke,reiner;declaration eren;war-hammer eren,lara;warriors-join eren,porco,lara;cart-down pieck;harbor-destroyed armin;beast-staged zeke;
eren-eats-hammer eren,porco,reiner;zeke-scream zeke;pieck-trap porco,eren;eren-vs-marley eren,reiner,porco,pieck;zeke-arrives zeke,pieck,eren;scream-shig zeke,falco,porco,pixis,nile,reiner;walls-fall eren;connie-mercy falco;cart-rescue pieck;
port-battle reiner,annie;port-shield annie,reiner;falco-jaw falco,pieck;fleet-crushed eren;landing reiner,pieck;pieck-stopped pieck,reiner;falco-saves falco,annie,reiner;founder-head armin,reiner,pieck;eren-death eren,armin`.replace(/\n/g, '').split(';').map(s => { const [id, who] = s.trim().split(' '); return [id, who.split(',')]; }));
/** Перемещения, где титан не указан способом передвижения. */
const MOVE_TITAN = { 'eren-flung': ['eren'], 'reiner-drop': ['reiner'], 'duel-moves': ['eren', 'annie'] };

/** Прозвища из защиты от спойлеров: фигурка и облик такие же, как у героя, которого они скрывают. */
export function wearMasks(masks) {
  for (const [mask, real] of masks) { TITANS[mask] = TITANS[real]; for (const list of [...Object.values(AS_TITAN), ...Object.values(MOVE_TITAN)]) if (list.includes(real)) list.push(mask); }
}

const G = {
  box: new THREE.BoxGeometry(1, 1, 1), ball: new THREE.SphereGeometry(1, 14, 10), cone: new THREE.ConeGeometry(1, 1, 10),
  limb: new THREE.CapsuleGeometry(.5, 1, 3, 8).translate(0, -1, 0).scale(1, .5, 1),          // длина 1, вниз от сустава
  body: new THREE.CylinderGeometry(.5, .36, 1, 10), rod: new THREE.CylinderGeometry(.5, .5, 1, 10),
};
const mats = new Map();
const mat = color => { if (!mats.has(color)) mats.set(color, new THREE.MeshStandardMaterial({ color, roughness: .75 })); return mats.get(color); };
function part(to, geometry, color, [w, h, d], [x, y, z] = [0, 0, 0]) {
  const m = new THREE.Mesh(geometry, mat(color)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; to.add(m); return m;
}
const hash = s => { let h = 5; for (const c of s) h = (h * 33 + c.charCodeAt(0)) % 9973; return h; };
/** Свой оттенок цвета стороны для каждого участника. */
const shade = (color, id) => '#' + new THREE.Color(color).offsetHSL((hash(id) % 9 - 4) * .006, 0, (hash(id) % 7 - 2) * .035).getHexString();

function person(color) {
  const g = new THREE.Group(), skin = '#e3bd98', dark = '#3b342e';
  part(g, G.body, color, [.72, .78, .48], [0, 1.18, 0]); part(g, G.ball, skin, [.25, .28, .25], [0, 1.8, 0]);
  g.legs = [-1, 1].map(s => part(g, G.limb, dark, [.26, .82, .28], [s * .17, .84, 0]));
  part(g, G.box, dark, [.74, .1, .5], [0, .86, 0]); part(g, G.ball, ['#4a3526', '#2b2723', '#8a6a3c', '#6b4a2f'][hash(color) % 4], [.27, .24, .27], [0, 1.88, -.04]);
  g.arms = [-1, 1].map(s => { const a = part(g, G.limb, color, [.2, .7, .22], [s * .42, 1.48, 0]); a.rotation.z = s * .12; return a; });
  return g;
}
/** Оружие в руках: два клинка или ружьё. Рука масштабирована, поэтому размеры пересчитаны. */
export function arm(body, gun) {
  const hand = (i, color, w, h, d, z) => { const m = part(body.arms[i], G.box, color, [w / .2, h / .7, d / .22], [0, -1, z / .22]); m.userData.weapon = true; };
  if (gun) hand(1, '#3a332c', .1, .13, 1.3, .45); else for (const i of [0, 1]) { hand(i, '#e8eef0', .05, .13, 1.15, .7); hand(i, '#3a332c', .09, .16, .25, .05); }
}
function horse(g) {
  const c = '#6b4a34'; part(g, G.box, c, [.62, .7, 1.7], [0, 1.15, 0]); part(g, G.box, c, [.34, .95, .42], [0, 1.75, .85]).rotation.x = .5; part(g, G.box, c, [.32, .32, .7], [0, 2.1, 1.25]);
  return [[-1, .65], [1, .65], [-1, -.65], [1, -.65]].map(([x, z]) => part(g, G.limb, c, [.2, .95, .22], [x * .2, .95, z]));
}
function rider(color) {
  const g = new THREE.Group(), h = horse(g), p = person(color); p.position.set(0, .82, -.1); p.legs.forEach((l, i) => { l.rotation.z = i ? .5 : -.5; }); g.add(p); g.hoofs = h; g.man = p; return g;
}
/** Гладкая человекоподобная фигура без лица и деталей. */
function titan(height, color) {
  const g = new THREE.Group(), f = new THREE.Group(); f.scale.setScalar(height / 5); g.add(f);
  part(f, G.body, color, [1.7, 1.75, 1.05], [0, 2.95, 0]); part(f, G.ball, color, [.62, .6, .5], [0, 2.15, 0]); part(f, G.ball, color, [.5, .6, .52], [0, 4.4, 0]);
  for (const s of [-1, 1]) part(f, G.ball, color, [.34, .34, .36], [s * .8, 3.5, 0]);
  g.legs = [-1, 1].map(s => part(f, G.limb, color, [.6, 2.1, .64], [s * .36, 2.12, 0]));
  g.arms = [-1, 1].map(s => { const a = part(f, G.limb, color, [.42, 2.05, .46], [s * .95, 3.62, 0]); a.rotation.z = s * .14; return a; });
  g.size = height; return g;
}
const VEHICLE = {
  cart(c) { const g = new THREE.Group(); part(g, G.box, '#7d5637', [1.5, .5, 2.3], [0, .85, -1]); part(g, G.box, c, [1.4, .9, 1.7], [0, 1.5, -1.2]); for (const x of [-.8, .8]) for (const z of [-1.8, -.3]) part(g, G.rod, '#33291f', [.85, .16, .85], [x, .45, z]).rotation.z = Math.PI / 2; const h = new THREE.Group(); h.position.z = 1.4; g.hoofs = horse(h); g.add(h); return g; },
  boat(c) { const g = new THREE.Group(); part(g, G.box, '#7d5637', [1.8, .7, 4], [0, .3, 0]); part(g, G.cone, '#7d5637', [.9, 1.5, .5], [0, .35, 2.7]).rotation.x = Math.PI / 2; for (const z of [-1, .2, 1.2]) { const p = person(c); p.position.set(0, .2, z); g.add(p); } return g; },
  ship(c) { const g = new THREE.Group(); part(g, G.box, '#4a5560', [2.2, 1.4, 6.5], [0, .5, 0]); part(g, G.cone, '#4a5560', [1.1, 2.4, .7], [0, .5, 4.4]).rotation.x = Math.PI / 2; part(g, G.box, '#efe9dc', [1.5, 1.2, 2.6], [0, 1.7, -.6]); part(g, G.rod, c, [.8, 1.8, .8], [0, 3, -.6]); return g; },
  rail(c) { const g = new THREE.Group(); part(g, G.box, '#33302c', [1.3, 1, 2.6], [0, .9, 1.6]); part(g, G.rod, '#33302c', [.4, .9, .4], [0, 1.8, 2.4]); for (const z of [-1.4, -4.2]) part(g, G.box, c, [1.4, 1.4, 2.4], [0, 1.1, z]); return g; },
  airship(c) { const g = new THREE.Group(); part(g, G.ball, '#e9e2d0', [1.7, 1.7, 4.4], [0, 3, 0]); part(g, G.box, c, [.9, .7, 2.2], [0, 1, 0]); part(g, G.box, c, [.15, 2.6, 1.2], [0, 3, -3.9]); part(g, G.box, c, [2.6, .15, 1.2], [0, 3, -3.9]); return g; },
  'flying-boat'(c) { const g = new THREE.Group(); part(g, G.box, '#e9e2d0', [1.1, 1, 4.6], [0, 1, 0]); part(g, G.box, c, [7, .18, 1.2], [0, 1.9, .5]); part(g, G.box, c, [2.4, .15, .8], [0, 1.8, -2.1]); part(g, G.box, c, [.15, 1.1, .8], [0, 2.1, -2.1]); return g; },
  projectile() { const g = new THREE.Group(); part(g, G.ball, '#7b756b', [.9, .8, .9], [0, .9, 0]); return g; },
};

/** Раскладывает участников на фигурки: { titans: [[id, фигурка]], people: [[id, фигурка]] }. */
function castOf(item, colorOf, make, limit) {
  const as = item.as || (item.move ? MOVE_TITAN[item.id] || (item.way === 'titan' ? [item.who.find(w => !HERDS[w])].filter(Boolean) : []) : AS_TITAN[item.id] || []), titans = [], people = [];
  for (const id of item.who) {
    if (HERDS[id]) for (let i = 0; i < HERDS[id]; i++) titans.push([id, TITANS[id] ? titan(...TITANS[id]) : titan(3.3 + (hash(id + i) % 5) * .45, PLAIN[i % 3])]);
    else if (as.includes(id)) titans.unshift([id, titan(...TITANS[id] || [4.6, PLAIN[hash(id) % 3]])]);
    else for (let i = 0; i < (CROWDS.has(id) ? 4 : 1); i++) people.push([id, () => id === 'global-fleet' ? VEHICLE.ship(colorOf(id)) : make(shade(colorOf(id), id + (i || '')))]);
  }
  return { titans, people: people.slice(0, limit).map(([id, f]) => [id, f()]) };
}

/** Отряд на маршруте. members: { id, body, x, z } в системе «вперёд по пути». */
export function squad(item, colorOf) {
  const group = new THREE.Group(), members = [], add = (id, body, x, z) => { group.add(body); members.push({ id, body, x, z }); };
  const ride = VEHICLE[item.way], { titans, people } = castOf(item, colorOf, item.way === 'horse' ? rider : person, ride ? 0 : item.way === 'titan' ? 3 : 8);
  if (ride) add(item.who[0], ride(colorOf(item.who[0])), 0, 0);
  const gap = item.way === 'horse' ? [2, 3.4] : [1.6, 1.9];
  if (item.way !== 'titan') people.forEach(([, body]) => body.scale.setScalar(1.25));
  // Спутники титана сидят у него на плечах
  if (item.way === 'titan' && titans.length) people.forEach(([, body], i) => { const h = titans[0][1].size; body.scale.setScalar(.8); body.position.set([-.17, .17, 0][i] * h, h * [.74, .74, .97][i], 0); titans[0][1].add(body); });
  else people.forEach(([id, body], i) => { const wide = Math.min(3, people.length); add(id, body, (i % wide - (wide - 1) / 2) * gap[0], -Math.floor(i / wide) * gap[1]); });
  let back = members.length ? -Math.ceil(people.length / 3) * gap[1] - 1.5 : 0;
  titans.forEach(([id, body], i) => { const w = body.size * .62, lead = i === 0 && titans.length > 1 && !HERDS[id]; if (lead) { add(id, body, 0, back); back -= w * 1.2; return; } const n = titans[0][0] !== id ? i - 1 : i, single = titans.length === 1; add(id, body, single ? 0 : (n % 3 - 1) * w, back - Math.floor(n / 3) * w * 1.1); });
  const height = Math.max(3, ...members.map(m => m.body.size || 0), { airship: 5, ship: 4 }[item.way] || 0) + .6;
  return { group, members, height, flying: item.way === 'odm' || item.way === 'thrown' };
}

/** Участники события: люди полукругом спереди, титаны позади метки. extras: безымянные противники для боя, mounted: люди верхом. */
export function standing(item, colorOf, busy, aloft, { extras = [], mounted } = {}) {
  const group = new THREE.Group(), who = item.who.filter(w => !busy.has(w)), { titans, people } = castOf({ ...item, who }, colorOf, mounted ? rider : person, 9), members = [], added = castOf({ id: '', who: extras, as: extras.filter(e => TITANS[e]) }, colorOf, person, 5);
  titans.push(...added.titans.slice(0, 3)); people.push(...added.people);
  people.forEach(([id, body], i) => { const n = people.length, a = n > 1 ? (i / (n - 1) - .5) * Math.min(2.6, n * .5) : 0; members.push({ id, body, x: Math.sin(a) * 3, z: Math.cos(a) * 3, turn: a * .5 }); });
  titans.sort((a, b) => b[1].size - a[1].size); let left = 0, right = 0;
  titans.forEach(([id, body], i) => { const w = body.size * .52; let x = 0; if (!i) left = right = w / 2; else if (right <= left) { x = right + w / 2; right += w; } else { x = -left - w / 2; left += w; } members.push({ id, body, x, z: -1.2 - body.size * .28, turn: -x * .04, titan: true }); });
  if (aloft) { const body = VEHICLE.airship('#8a8f94'); body.rotation.y = Math.PI / 2; people.forEach(([, p]) => { p.visible = false; }); members.push({ body, x: 0, z: 0, turn: Math.PI / 2, aloft: true }); }
  members.forEach(m => { m.extra = extras.includes(m.id); m.body.rotation.order = 'YXZ'; m.body.rotation.y = m.turn; group.add(m.body); });
  return { group, members };
}

/** Шаг фигурки: way пройденное расстояние, поэтому перемотка работает в обе стороны. */
export function walk(body, way, moving, flying) {
  const f = body.size ? 5.5 / body.size : 2.4, swing = moving ? Math.sin(way * f) * .55 : 0;
  if (body.hoofs) body.hoofs.forEach((l, i) => { l.rotation.x = i % 3 ? swing : -swing; });
  else if (flying) { body.rotation.x = .7; body.legs?.forEach(l => { l.rotation.x = .5; }); body.arms?.forEach(l => { l.rotation.x = -.7; }); }
  else { body.legs?.forEach((l, i) => { l.rotation.x = i ? -swing : swing; }); body.arms?.forEach((l, i) => { l.rotation.x = (i ? swing : -swing) * .7; }); }
}
