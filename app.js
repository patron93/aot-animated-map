import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { squad, standing, walk, wearMasks } from './figures.js';
import { scenery, groundMaterial, lights, daylight, moodOf, setShadow } from './scenery.js';
import { FIGHT_BEAT, isFight, maskFoes, arenaOf, joinsFight, fightCast, stageFight, playFight, effects } from './fight.js';
import { closeInfo, closeNote, infoOpen, noteOpen, notesMode, openInfo, openNote, setupCards, tickNote } from './cards.js';
import { createCinema } from './cinema.js';
import { HERO, MAIN, code, copyLink, linkFor } from './links.js';
import { closeTour, openTour, setupTour, tourOpen, tourSeen } from './tour.js';
import { createRuins } from './ruins.js';
import { lushMap, setGrass, sow } from './grass.js';
import { cue, forgetCues, hearPlace, setMuted, setVolume, setupSound, soundState, switchOutput, testSound, titleSound } from './sound.js';

const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => k * k * (3 - 2 * k);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const { MAPS, CAST, SIDES, GUARD } = window;                  // GUARD: защита от спойлеров, см. guard.js
let IDS = Object.keys(MAPS), CLOSE = IDS.filter(id => MAPS[id].parent);     // CLOSE: крупные карты отдельных мест
wearMasks(GUARD.masks); maskFoes(GUARD.masks);
const BEAT = 5.5;                                             // секунд на один шаг при скорости 1×
const CITY_ARCS = ['fall', 'return', 'basement', 'shig2'];    // здесь «Шиганшина» без уточнений показывается крупно
const WAY = { foot: 'пешком', horse: 'верхом', cart: 'в повозке', ship: 'на корабле', boat: 'на лодке', rail: 'на поезде', airship: 'на дирижабле', 'flying-boat': 'на летающей лодке', odm: 'на УПМ', titan: 'в облике титана', projectile: 'бросок', thrown: 'отброшен', unknown: '' };
window.MAP_TOOLS.setup(THREE);

/* ---------- Хронология: разбор story.js и раскладка по шагам ---------- */
const arcs = [], items = [], beats = [];
function parse() {
  for (const line of window.STORY.trim().split('\n')) {
    const f = line.split('|');
    if (f[0] === 'S') { arcs.push({ id: f[1], title: f[2], chapters: f[3], year: f[4], items: [] }); continue; }
    const arc = arcs.at(-1), [from, to = from] = f[1].split('-').map(Number), base = { arc, from, to, id: f[2], title: f[3] };
    const item = f[0] === 'E'
      ? { ...base, text: f[4], places: [f[5]], who: f[6], chapters: f[7], year: f[8], check: f[9], note: f[10], battle: f[11] }
      : { ...base, move: true, who: f[4], places: f[5].split('>'), way: f[6], chapters: f[7], guess: f[8] === 'assumed', check: f[9], note: f[10] };
    item.who = item.who.split(',').filter(Boolean);
    const order = CITY_ARCS.includes(arc.id) ? ['city', 'island', 'world', ...CLOSE] : ['island', 'world', ...CLOSE];
    item.map = order.find(m => item.places.every(p => MAPS[m].places[p]));
    arc.items.push(item); items.push(item);
  }
}
/** Один порядковый номер в хронологии даёт один или несколько шагов: по одному на событие и на карту. */
function layout() {
  for (const arc of arcs) {
    arc.start = beats.length;
    for (const n of [...new Set(arc.items.map(i => i.from))].sort((a, b) => a - b)) {
      const group = arc.items.filter(i => i.from === n), events = group.filter(i => !i.move), moves = group.filter(i => i.move);
      for (const map of IDS) {
        const own = moves.filter(m => m.map === map);
        if (own.length && !events.some(e => e.map === map)) beats.push({ arc, n, map, main: own[0], items: own });
      }
      for (const e of events) beats.push({ arc, n, map: e.map, main: e, items: [e, ...moves.filter(m => m.map === e.map)] });
    }
    arc.end = beats.length;
  }
  for (const b of beats) { b.fight = isFight(b.main); b.len = b.fight ? FIGHT_BEAT : BEAT; }
  const arrive = k => k + (beats[k].fight ? .3 : .8);          // в бой приходят раньше, чтобы успеть подраться
  for (const i of items) {
    const own = beats.map((b, k) => b.items.includes(i) ? k : -1).filter(k => k >= 0);
    i.t0 = own[0]; i.t1 = i.move ? arrive(own.at(-1)) : own.at(-1);
    if (i.to > i.from) beats.forEach((b, k) => { if (b.arc === i.arc && b.n <= i.to) i.t1 = Math.max(i.t1, arrive(k)); });
  }
}
parse();
const find = id => items.find(i => i.id === id);
/** Часть истории скрыта: карты и места, до которых зритель не дошёл, не показываем и не называем. */
const open = GUARD.guarded ? new Set(items.flatMap(i => [i.map, ...i.places.map(p => i.map + '/' + p)])) : null;
if (open) { IDS = IDS.filter(id => open.has(id)); CLOSE = CLOSE.filter(id => open.has(id)); }
layout();
const END = beats.length;

/* ---------- Сцены трёх карт ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
catch { $('fail').textContent = 'Браузер не смог включить 3D (WebGL). Попробуй обновить браузер или открыть карту на другом устройстве.'; throw new Error('WebGL недоступен'); }
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
/** Телефон в любом положении: боковая панель открывается кнопкой. Те же размеры, что в style.css. */
const compact = matchMedia('(max-width: 820px), (max-height: 500px)'), TOUCH = matchMedia('(pointer: coarse)').matches;
if (TOUCH || compact.matches) setGrass(.5);
if (TOUCH && Math.min(screen.width, screen.height) < 600) setShadow(1024);
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('view').prepend(renderer.domElement);
const camera = new THREE.PerspectiveCamera(38, 1, .5, 900);
const controls = new OrbitControls(camera, renderer.domElement);
Object.assign(controls, { enableDamping: true, dampingFactor: .08, minDistance: 14, maxDistance: 420, maxPolarAngle: 1.4, zoomToCursor: true, screenSpacePanning: false });
// Как в обычных картах: один палец двигает, два приближают и поворачивают
controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
/** Метка места: тонкая ножка, гранёный кристалл и кольцо на земле. */
function pinGeometry() { return mergeGeometries([new THREE.CylinderGeometry(.05, .05, 1.9, 6).translate(0, .95, 0), new THREE.OctahedronGeometry(.62).scale(1, 1.45, 1).translate(0, 2.6, 0), new THREE.TorusGeometry(.62, .06, 6, 28).rotateX(Math.PI / 2).translate(0, .12, 0)].map(g => { const f = g.index ? g.toNonIndexed() : g; f.deleteAttribute('uv'); return f; })); }
const box = new THREE.BoxGeometry(1, 1, 1), pinShape = pinGeometry(), ballShape = new THREE.SphereGeometry(1, 14, 10);
const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: .9, flatShading: true, ...extra });

/** Подножия стен: там трава вытоптана. */
function wallFeet(scene) {
  const feet = [], m = new THREE.Matrix4(), c = new THREE.Vector3(), ax = new THREE.Vector3(), az = new THREE.Vector3(), up = new THREE.Vector3();
  scene.traverse(w => { if (!w.isInstancedMesh || !w.userData.wall || w.geometry !== box) return; for (let i = 0; i < w.count; i++) { w.getMatrixAt(i, m); c.setFromMatrixPosition(m); m.extractBasis(ax, up, az); if (up.length() < 1.2) continue; ax.multiplyScalar(.5); feet.push([c.x - ax.x, c.z - ax.z, az.length() / 2 + 2.2, c.x + ax.x, c.z + ax.z]); } });
  return feet;
}
function buildMap(id) {
  const C = MAPS[id], H = C.half, scene = new THREE.Scene();
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const light = lights(scene);

  const n = 230, geo = new THREE.PlaneGeometry(H * 2, H * 2, n, n).rotateX(-Math.PI / 2), p = geo.attributes.position, colors = new Float32Array(p.count * 3), pave = new Float32Array(p.count), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = C.ground(x, z);
    p.setY(i, y); C.paint(c, x, z, y); c.offsetHSL(0, 0, (rnd() - .5) * .03); c.toArray(colors, i * 3); pave[i] = C.pave?.(x, z) || 0;
  }
  geo.computeVertexNormals();
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3)); geo.setAttribute('pave', new THREE.BufferAttribute(pave, 1));
  const land = new THREE.Mesh(geo, groundMaterial());
  land.receiveShadow = land.castShadow = true; scene.add(land);
  // Боковины: карта выглядит как макет на столе
  const v = [], N = 120, low = -9;
  for (const [ax, az, bx, bz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) for (let i = 0; i < N; i++) {
    const q = k => { const x = (ax + (bx - ax) * k / N) * H, z = (az + (bz - az) * k / N) * H; return [x, Math.max(C.ground(x, z), 0), z]; }, a = q(i), b = q(i + 1);
    v.push(...a, a[0], low, a[2], ...b, ...b, a[0], low, a[2], b[0], low, b[2]);
  }
  const side = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); side.computeVertexNormals();
  scene.add(new THREE.Mesh(side, mat(MAPS[id].parent && !C.sea ? '#80664a' : '#2f7486', { side: THREE.DoubleSide })));
  const kit = { THREE, scene, box, mat, rnd, ground: C.ground, worn: [], pieces: [] }; Object.assign(kit, scenery(kit));
  if (!C.parent || C.sea) kit.sea(H);
  C.build(kit);
  const heights = Float32Array.from({ length: p.count }, (_, i) => p.getY(i)), lush = lushMap(C, heights, colors, n, [...kit.worn, ...wallFeet(scene)]);
  geo.setAttribute('lush', new THREE.BufferAttribute(lush, 1));
  const at = v => Math.min(n, Math.max(0, Math.round((v / H + 1) * n / 2)));
  if (C.parent && !C.mood) kit.meadow(H, (x, z) => lush[at(z) * (n + 1) + at(x)]);
  kit.smoke();

  const M = { ...C, id, scene, light, ruins: createRuins({ ...kit, id, places: C.places }, find, a => arcs.find(x => x.id === a)?.start ?? Infinity), grass: C.parent ? sow(scene, H, n, colors, heights, lush) : () => {}, places: {}, routes: new Map(), labels: [] };
  const size = C.parent ? 1 : 1.15;
  for (const [key, [x, z, name, o = {}]] of Object.entries(C.places)) {
    if (open && !open.has(id + '/' + key)) continue;
    const y = Math.max(C.ground(x, z), 0) + (o.h || 0), pin = new THREE.Mesh(pinShape, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .25, flatShading: true, transparent: true, opacity: .7, depthWrite: false }));
    pin.position.set(x, y, z); pin.scale.setScalar(size); scene.add(pin);
    const label = el('button', 'lb place' + (o.big ? ' big' : ''), (o.exact ? '' : '≈ ') + name);
    label.title = 'Что известно об этом месте';
    label.onclick = () => placeCard(key);
    $('labels').append(label);
    M.places[key] = { key, name, exact: !!o.exact, x, y, z, h: o.h || 0, big: o.big, pin, label, size };
  }
  for (const [x, z, name, h = 0] of C.signs) { const label = el('div', 'lb sign', name); $('labels').append(label); M.labels.push({ x, z, y: Math.max(C.ground(x, z), 0) + h, label }); }
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f2b632', transparent: true, depthTest: false, toneMapped: false, fog: false }));
  ringMesh.renderOrder = 5; scene.add(ringMesh); M.ring = ringMesh;
  return M;
}
const built = {};
const mapOf = id => built[id] ??= buildMap(id);

/* ---------- Маршруты ---------- */
const bend = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h / 997 - .5; };
const HIGH = { airship: .3, 'flying-boat': .3, projectile: .45, thrown: .4, odm: .1 };
const colorOf = id => SIDES[CAST[id].side][1];
const sideOf = i => CAST[filter?.who || i.who[0]]?.side || 'world';

function buildRoute(M, item) {
  const P = item.places.map(p => M.places[p]), flat = [];
  P.forEach((p, i) => {
    if (i) { const a = P[i - 1], dx = p.x - a.x, dz = p.z - a.z, k = bend(item.id + i) * .45; flat.push(new THREE.Vector3(a.x + dx / 2 - dz * k, 0, a.z + dz / 2 + dx * k)); }
    flat.push(new THREE.Vector3(p.x, 0, p.z));
  });
  const curve = new THREE.CatmullRomCurve3(flat, false, 'centripetal'), length = curve.getLength(), color = SIDES[CAST[item.who[0]].side][1];
  const width = M.parent ? .45 : .42, gap = item.guess ? width * 4 : width * 1.5, count = Math.max(4, Math.round(length / gap));
  const lift = Math.min(20, length * (HIGH[item.way] || 0)), y0 = P[0].y, y1 = P.at(-1).y;
  const point = k => {
    const q = curve.getPointAt(clamp(k));
    q.y = Math.max(M.ground(clamp(q.x, -M.half, M.half), clamp(q.z, -M.half, M.half)), 0, y0 + (y1 - y0) * k) + .3 + Math.sin(Math.PI * k) * lift;
    return q;
  };
  const dots = new THREE.InstancedMesh(item.guess ? ballShape : box, new THREE.MeshBasicMaterial({ color, toneMapped: false, fog: false }), count), o = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const k = (i + .5) / count; o.position.copy(point(k)); o.lookAt(point(Math.min(1, k + .01))); if (M.parent) o.position.y += .45;   // над травой
    item.guess ? o.scale.setScalar(width * .85) : o.scale.set(width, width * .6, length / count * 1.15);
    o.updateMatrix(); dots.setMatrixAt(i, o.matrix);
  }
  dots.frustumCulled = false; M.scene.add(dots);
  const team = squad(item, colorOf), token = team.group; M.scene.add(token);
  const label = el('button', 'lb mover'); label.style.setProperty('--c', color); label.title = 'Кто это'; label.onclick = () => whoCard(filter?.who ? [filter.who] : item.who); $('labels').append(label);
  return { item, point, dots, count, token, team, length, label, color };
}
function routeOf(M, item) { let r = M.routes.get(item); if (!r) M.routes.set(item, r = buildRoute(M, item)); return r; }
const GROUPS = /^(Разведкорпус|Отряд|Первый|Армия|Элдийцы|Военная|Мировой|Союз|Клан|Ближневосточный|Чистые|Титаны|104-й|Новобранцы|Пастор)/;
const shortName = id => { const n = CAST[id].name; return GROUPS.test(n) ? n : n.split(' ')[0]; };
const crowd = who => { const n = who.map(shortName); if (who.length === 1) return CAST[who[0]].name; return n.length > 3 ? `${n.slice(0, 2).join(', ')} и ещё ${n.length - 2}` : n.join(', '); };

/* ---------- Состояние ---------- */
let t = 0, playing = false, speed = 1, auto = true, filter = null, shown = null, goal = null, current = -1, W = 1, H = 1;
const matches = i => !filter || (filter.who ? i.who.includes(filter.who) : (i.places.includes(filter.place) || MAPS[i.map].parent === filter.place));
const beatFits = b => !filter || b.items.some(matches);
const visible = i => i.t0 <= t && (filter ? matches(i) : i.arc === beats[current].arc);
const mainOf = b => filter ? b.items.find(matches) || b.main : b.main;
/** Одно и то же место может стоять на двух картах: сначала берём карту из хронологии. */
const mapFor = b => filter?.place && !MAPS[b.map].places[filter.place] ? b.map : mainOf(b).map;

function step(from, dir) { for (let k = from + dir; k >= 0 && k < END; k += dir) if (beatFits(beats[k])) return k; return -1; }
function seek(x) { t = clamp(x, 0, END - .001); noted = -1; closeNote(); closeInfo(); refresh(); }
function go(k) { seek(k); setAuto(true); if (compact.matches) $('app').classList.remove('open'); }
function setPlaying(on) { playing = on; cinema.playing(on); if (on) { closeInfo(); closeTour(); } $('play').textContent = on ? 'Пауза' : 'Играть'; if (on && t >= END - .01) seek(Math.max(0, step(-1, 1))); }
function setAuto(on) { auto = on; $('auto').setAttribute('aria-pressed', on); if (on) { showMap(mapFor(beats[current])); goal = frameBeat(); } }
function showMap(id) {
  if (shown?.id === id) return;
  shown = mapOf(id); renderer.shadowMap.needsUpdate = true;
  document.querySelectorAll('.lb').forEach(l => { l.style.visibility = 'hidden'; });
  for (const b of $('maps').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.id === id);
  $('close').value = MAPS[id].parent ? id : ''; $('close').classList.toggle('on', !!MAPS[id].parent);
  jump(overview(shown));
}

/* ---------- Комментарии и карточки ---------- */
const { NOTES } = window;
let hero = null;                                             // чью историю сейчас рассказываем
let noted = -1, hovered = null;                               // noted: шаг, чей комментарий уже показан
const held = () => noteOpen() || infoOpen() || tourOpen() || cinema.holds();

/* ---------- Ссылки на момент ---------- */
/** Копирует адрес и пишет это на кнопке; если браузер запретил буфер, показывает адрес текстом. */
const restore = new WeakMap();
async function share(button, name, paged) {
  const url = linkFor(name, paged);
  if (await copyLink(url)) {
    const was = restore.get(button)?.was ?? button.textContent; clearTimeout(restore.get(button)?.timer);
    button.textContent = 'Ссылка скопирована'; restore.set(button, { was, timer: setTimeout(() => { button.textContent = was; restore.delete(button); }, 1800) });
  }
  else openInfo({ kind: 'Ссылка', title: 'Скопируй адрес', facts: [url], list: [], actions: [] });
}
function shareMoment() { const i = mainOf(beats[current]); share($('share'), code(i.id), !!i.battle); }
/** Открывает то, что названо в адресе. Возвращает false, если такого нет или это дальше выбранной главы. */
function openAddress(name, fresh) {
  if (name.startsWith(HERO)) {
    const id = name.slice(HERO.length); if (!CAST[id] || !items.some(i => i.who.includes(id))) return false;
    if (filter?.who !== id) setFilter({ who: id, name: CAST[id].name });
    seek(step(-1, 1)); setAuto(true); whoCard([id]); return true;
  }
  const named = x => x.id === name || code(x.id) === name;                 // старые ссылки вида #trost тоже работают
  const arc = arcs.find(named), item = arc ? null : items.find(named); if (!arc && !item) return false;
  if (filter) setFilter(null); if (fresh) t = arc ? arc.start : item.t0; else go(arc ? arc.start : item.t0);
  return true;
}
function missing() { window.LINKS.refused = location.hash.slice(1); openInfo({ kind: 'Ссылка', title: 'Этот момент пока скрыт', facts: [GUARD.guarded ? 'Он дальше той главы, которую ты выбрал в защите от спойлеров, или такого момента нет. Изменить главу можно в настройках.' : 'Такого момента на карте нет.'], list: [], actions: [] }); }
/** Комментарий всплывает после того, как событие показано: у боя ближе к концу. */
function offerNote() {
  const b = beats[current], i = mainOf(b);
  if (!playing || held() || noted === current || !NOTES[i.id] || notesMode() === 'off' || (notesMode() === 'battles' && !i.battle) || t - current < (b.fight ? .88 : .5)) return;
  noted = current; openNote(NOTES[i.id]);
}
const plural = (n, one, few, many) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? few : many);
/** Уже показанные записи, новые сверху; о будущих говорим только их число. */
function past(list) {
  const seen = list.filter(i => i.t0 <= t).sort((a, b) => b.t0 - a.t0), next = list.length - seen.length;
  return { list: seen.slice(0, 7).map(i => ({ title: (i.move ? '→ ' : '') + i.title, meta: i.arc.year, open: () => go(i.t0) })), more: next ? `Дальше в истории ещё ${plural(next, 'запись', 'записи', 'записей')}.` : '' };
}
function placeCard(key) {
  const p = shown.places[key], own = items.filter(i => i.places.includes(key)), main = mainOf(beats[current]), zoom = CLOSE.find(id => MAPS[id].parent === key), exact = shown.places[key].exact;
  const now = !main.move && main.places[0] === key ? { title: main.title, text: NOTES[main.id] || main.text } : null, actions = [];
  if (zoom && zoom !== shown.id) actions.push(['Открыть крупную карту', () => openMap(zoom)]);
  if (own.length) actions.push(['Показать всё в списке', () => { if (filter?.place !== key) setFilter({ place: key, name: p.name }); }]);
  const { list, more } = past(own.filter(i => i !== main));
  openInfo({ kind: 'Место · ' + shown.title, title: p.name, facts: [exact ? 'Положение известно из источников.' : 'Точное место неизвестно, метка стоит приблизительно.', ...(own.length ? [] : ['В хронологии этой карты событий здесь нет.'])], now, listTitle: 'Что здесь уже было', list, more, actions });
}
function whoCard(ids) {
  if (ids.length > 1) return openInfo({ kind: 'Отряд', title: crowd(ids), facts: ['Кто идёт этим маршрутом. Нажми на имя, чтобы узнать больше.'], listTitle: 'Участники', list: ids.map(id => ({ title: CAST[id].name, meta: SIDES[CAST[id].side][0], open: () => whoCard([id]) })), actions: [] });
  const [id] = ids, own = items.filter(i => i.who.includes(id)), last = own.filter(i => i.t0 <= t).sort((a, b) => a.t1 - b.t1).at(-1), { list, more } = past(own);
  openInfo({ kind: SIDES[CAST[id].side][0], color: colorOf(id), title: CAST[id].name, facts: last ? ['Где сейчас: ' + (MAPS[last.map].parent ? MAPS[last.map].title + ', ' : '') + MAPS[last.map].places[last.places.at(-1)][2] + '.'] : [], listTitle: 'Что уже было', list, more, actions: [['Смотреть историю', () => tellStory(id)], ...(CAST[id].real ? [] : [['Скопировать ссылку', b => share(b, HERO + id, MAIN.includes(id)), 'keep']]), ['Показать весь путь', () => { if (filter?.who !== id) setFilter({ who: id, name: CAST[id].name }); }]] });
}
/** Что под указателем: ближайшая метка или фигурка в пределах нескольких пикселей. */
function pick(px, py, spare) {
  let best = null, least = Infinity;
  const test = (x, y, z, tall, act) => {
    v3.set(x, y + tall / 2, z).project(camera); if (v3.z > 1) return; const cx = (v3.x + 1) / 2 * W, cy = (1 - v3.y) / 2 * H; v3.set(x, y + tall, z).project(camera);
    const r = Math.max(spare, Math.abs((1 - v3.y) / 2 * H - cy) * .9), d = Math.hypot(px - cx, py - cy) / r; if (d < 1 && d < least) { least = d; best = act; }
  };
  for (const p of Object.values(shown.places)) if (p.pin.visible) test(p.x, p.y, p.z, 3.4 * p.size, { hot: p, label: p.label, open: () => placeCard(p.key) });
  for (const m of stage?.members || []) if (m.id && !m.extra && m.body.visible) { const q = m.body.position; test(q.x, q.y, q.z, m.top - q.y, { hot: m, label: m.label, open: () => whoCard([m.id]) }); }
  for (const r of movers) { const q = r.token.position; test(q.x, q.y, q.z, r.top, { hot: r, label: r.label, open: () => whoCard(filter?.who ? [filter.who] : r.item.who) }); }
  return best;
}
/** Подпись под пальцем. На сенсорном экране подписи пропускают касания к карте, иначе с них нельзя было бы начать жест. */
function labelAt(x, y) {
  for (const e of document.querySelectorAll('.lb.place, .lb.mover')) { if (e.style.visibility === 'hidden') continue; const r = e.getBoundingClientRect(); if (x > r.left - 4 && x < r.right + 4 && y > r.top - 8 && y < r.bottom + 8) return e; }
  return null;
}
function setupPointer() {
  const canvas = renderer.domElement, at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let down = null, hotLabel = null;
  const hover = hit => { hotLabel?.classList.remove('hot'); hotLabel = hit?.label || null; hotLabel?.classList.add('hot'); hovered = hit?.hot || null; canvas.classList.toggle('hand', !!hit); };
  // Слушаем раньше OrbitControls: простое нажатие не должно выключать автокамеру
  canvas.addEventListener('pointerdown', e => { down = e.isPrimary ? { x: e.clientX, y: e.clientY, auto } : null; }, true);
  canvas.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > (e.pointerType === 'mouse' ? 6 : 12)) { down = null; return; } const wasAuto = down.auto; down = null; if (cinema.isOn()) return setPlaying(!playing); if (wasAuto) setAuto(true); const label = e.pointerType !== 'mouse' && labelAt(e.clientX, e.clientY); if (label) return label.click(); const hit = pick(...at(e), e.pointerType === 'mouse' ? 14 : 24); if (hit) hit.open(); else closeInfo(); });
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons && !cinema.isOn()) hover(pick(...at(e), 14)); });
  canvas.addEventListener('pointerleave', () => hover(null));
}

/* ---------- Кино и звук ---------- */
const cinema = createCinema({
  guarded: GUARD.guarded, camera, controls, arcs, now: () => ({ arc: beats[current].arc, map: shown.id }), isPlaying: () => playing, play: on => setPlaying(on), cardSound: titleSound,
  begin() { closeTour(); closeInfo(); closeNote(); setAuto(true); }, end() { hero = null; closeNote(); setAuto(true); }, focus: heroFocus, outro: () => hero && CAST[hero].name,
});
/** Показывает всю историю одного участника подряд: только его события и пути, камера идёт за ним. */
function tellStory(id) {
  if (filter?.who !== id) setFilter({ who: id, name: CAST[id].name });
  const own = beats.filter(beatFits), minutes = Math.max(1, Math.round((own.reduce((s, b) => s + b.len, 0) + 4.6 * new Set(own.map(b => b.arc)).size) / 60));
  hero = id; seek(step(-1, 1)); cinema.enter(['История героя', CAST[id].name, `${plural(own.length, 'сцена', 'сцены', 'сцен')} · около ${plural(minutes, 'минуты', 'минут', 'минут')}, если не считать комментарии`]);
}
/** Фигурка героя в этом шаге: в отряде на маршруте или среди участников события. */
function heroBody() {
  const r = movers.find(r => r.item.who.includes(hero)); if (r) return { at: r.token.position, move: true, size: r.team.members[0]?.body.size || 2, label: r.label };
  const m = stage?.members.find(m => m.id === hero && m.body.visible); return m ? { at: m.body.position, size: m.titan ? m.body.size : 2, label: m.label } : null;
}
const HERO_FAR = { world: 58, island: 34 }, heroAt = new THREE.Vector3();
function heroFocus() {
  const h = hero && heroBody(); if (!h) return null;
  const arena = closeUp && stage?.fight && shown.places[arenaOf(mainOf(beats[current]))], wide = Math.max(1, 1.1 / camera.aspect);
  heroAt.copy(h.at); if (arena) { heroAt.lerp(v3.set(arena.x, h.at.y, arena.z), .5); heroAt.y = Math.min(heroAt.y, arena.y + 6) + stage.fight.tall * .25; return { at: heroAt }; }   // в бою держим в кадре и противника
  heroAt.y += h.size * .5; return { at: heroAt, dist: ((HERO_FAR[shown.id] || 28) + h.size * 2.4) * wide };
}
/** Золотое кольцо под ногами героя, чтобы не терять его в толпе. */
const halo = new THREE.Mesh(new THREE.RingGeometry(.78, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f2b632', transparent: true, opacity: .9, depthTest: false, toneMapped: false, fog: false })); halo.renderOrder = 4;
function drawHalo() {
  const h = hero && heroBody(); halo.visible = !!h; heroLabel?.classList.toggle('hero', false); heroLabel = h?.label; heroLabel?.classList.toggle('hero', true); if (!h) return;
  if (halo.parent !== shown.scene) shown.scene.add(halo); halo.position.set(h.at.x, (h.at.y > 8 ? h.at.y : heightAt(h.at.x, h.at.z)) + .5, h.at.z); halo.scale.setScalar(figureScale() * (h.size > 3 ? h.size * .42 : h.move ? 2.4 : 1.5));
}
let heroLabel = null;
/** Сколько секунд до смены карты или арки; если её впереди нет, бесконечность. */
function cutIn() {
  if (!playing || !cinema.isOn() || held()) return Infinity;
  const b = beats[current], k = step(current, 1), next = beats[k]; return k > 0 && next.arc === b.arc && mapFor(next) === shown.id ? Infinity : (current + 1 - t) * b.len / speed;
}
/** Звук из точки сцены: чем дальше от камеры и от центра кадра, тем тише и тем больше уходит в сторону. */
const soundAt = (name, channel, n, x, y, z, size) => { const d = Math.hypot(camera.position.x - x, camera.position.y - y, camera.position.z - z); v3.set(x, y, z).project(camera); cue(name, channel, n, Math.min(1, 42 / d) ** 1.4 * (Math.abs(v3.x) > 1.4 ? .3 : 1), v3.x, size); };
const SOUND_TEXT = { off: 'Звук выключен.', tap: 'Нажми, чтобы включить звук', loading: 'Звук загружается…', failed: 'Звук не загрузился. Нажми, чтобы повторить', on: 'Звук включён.' };
async function checkSound() {
  $('sound-state').textContent = 'Проверяю…'; const r = await testSound();
  $('sound-state').textContent = r.heard ? 'Карта сейчас подала громкий звук. Если ты его не слышишь, прибавь громкость кнопками устройства, потом нажми «Не слышу»: звук пойдёт другим путём. Состояние: ' + r.context + '.' : `Звук не пошёл. Пришли этот текст: ${[r.status, r.context, r.broken].filter(Boolean).join(', ')}.`;
  $('sound-other').hidden = !r.heard;
}
function setupSoundPanel() {
  const show = () => { const { muted, volume } = soundState(), text = muted ? 'Включить звук' : 'Выключить звук'; for (const b of document.querySelectorAll('.sound')) { b.classList.toggle('off', muted); b.title = text; b.setAttribute('aria-label', text); } $('volume').value = muted ? 0 : volume;
    const { status } = soundState(); $('sound-state').textContent = SOUND_TEXT[status]; $('sound-hint').hidden = !['tap', 'loading', 'failed'].includes(status); $('sound-hint').textContent = SOUND_TEXT[status]; };
  $('sound-hint').onclick = $('sound-test').onclick = checkSound; $('sound-other').onclick = () => { switchOutput(); checkSound(); };
  setupSound(show); show(); for (const b of document.querySelectorAll('.sound')) b.onclick = () => setMuted(!soundState().muted); $('volume').oninput = e => setVolume(+e.target.value);
}

/* ---------- Камера ---------- */
function shot([x, z, dist, turn, tilt], y = 0) {
  const far = Math.max(1, 1.3 / camera.aspect), a = turn * Math.PI / 180, e = tilt * Math.PI / 180, target = new THREE.Vector3(x, y, z);
  return { target, eye: target.clone().add(new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(dist * far)) };
}
const overview = M => shot(M.view);
function jump(g) { controls.target.copy(g.target); camera.position.copy(g.eye); goal = null; }
/** Ищет ракурс боя, который не закрыт крепостной стеной. */
const ray = new THREE.Raycaster();
function openView(arena, y, dist, lean) {
  const walls = []; shown.scene.traverse(o => { if (o.userData.wall) walls.push(o); });
  let best;
  for (const tilt of [36, 50]) for (const turn of [lean, -lean, 50, -50, 85, -85, 130, -130, 180]) {
    const g = shot([arena.x, arena.z, dist, turn, tilt], y), side = new THREE.Vector3().subVectors(g.eye, g.target).cross(camera.up).normalize(); best ??= g;
    const clear = [-6, 0, 6].every(u => { const from = g.target.clone().addScaledVector(side, u), dir = g.eye.clone().sub(from); ray.set(from.setY(Math.max(from.y, arena.y > 8 ? 12.5 : 2)), dir.normalize()); ray.far = dist; return !ray.intersectObjects(walls, false).length; });
    // Точка съёмки чуть в стороне от центра боя: внизу слева лежит описание
    if (clear) { const shift = side.multiplyScalar(dist * .05).add(new THREE.Vector3().subVectors(g.eye, g.target).setY(0).normalize().multiplyScalar(dist * .06)); g.target.add(shift); g.eye.add(shift); return g; }
  }
  return best;
}
/** Отряды, которые в этом шаге идут к бою или уже участвуют в нём, и миг, когда они встают в строй. */
const joins = i => { const m = mainOf(beats[current]); return i !== m && isFight(m) && joinsFight(i, m); };
const joinAt = i => Math.min(i.t1, current + .3);
const startOf = b => Math.max(current + .04, ...items.filter(i => i.move && i.map === shown.id && visible(i) && i.t1 > current + .1 && joins(i)).map(joinAt));
const fighting = b => isFight(mainOf(b)) && mainOf(b).map === shown.id && t >= startOf(b);
function frameBeat() {
  const b = beats[current], list = b.items.filter(i => i.map === shown.id && matches(i)), P = (list.length ? list : b.items).flatMap(i => i.places.map(p => shown.places[p])).filter(Boolean);
  if (!P.length) return overview(shown);
  const main = mainOf(b), arena = fighting(b) && shown.places[arenaOf(main)];
  if (arena) {                                                // бой начался: подъезжаем ближе
    const reach = stage?.fight ? stage.fight.reach * (ZOOM[shown.id] || ZOOM.close)[0] : 14, dist = Math.min(shown.view[2], Math.max(({ world: 52, island: 28 }[shown.id] || 36), reach * 2.5));
    const y = Math.max(0, arena.y > 8 && stage?.fight?.tall ? 3 : arena.y * .85) + (stage?.fight?.tall || 2) * .3, lean = Math.sin(current * 1.7) * 24;
    return openView(arena, y, dist, lean);
  }
  const xs = P.map(p => p.x), zs = P.map(p => p.z), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const span = Math.max(x1 - x0, (z1 - z0) * 1.35), least = ({ world: 105, island: 62 }[shown.id] || 82), dist = Math.min(shown.view[2], Math.max(least, span * 1.9));
  // Точка съёмки чуть ниже и левее центра событий: внизу слева лежит описание
  return shot([(x0 + x1) / 2 - dist * .05, (z0 + z1) / 2 + dist * .07, dist, Math.sin(current * 1.7) * 9, 52], Math.min(...P.map(p => p.y)) * .8);
}

/* ---------- Панели ---------- */
const year = b => b.main.year || b.items.find(i => i.year)?.year || beats.slice(b.arc.start, b.arc.end).filter((x, k) => x.main.year && k + b.arc.start <= current).at(-1)?.main.year || b.arc.year;
const sources = i => 'Главы: ' + i.chapters.replace('extra:', 'доп. ').replace(/,(?=\S)/g, ', ');
function place(i) { const M = MAPS[i.map]; return (M.parent ? M.title + ': ' : '') + i.places.map(p => M.places[p][2]).join(' → '); }
function refresh() {
  const k = Math.min(END - 1, Math.floor(t));
  if (k === current) return;
  const before = current; current = k; closeUp = false;
  const b = beats[k], i = mainOf(b);
  $('clock').textContent = `${year(b)} год · ${b.arc.title}`.replace(/(утро|день|вечер|ночь|рассвет|закат|рассветом) год/, '$1').replace(/^(\d+), /, '$1 год, ');
  $('kind').textContent = (i.battle ? 'Битва' : i.move ? ['Перемещение', WAY[i.way]].filter(Boolean).join(' ') : 'Событие') + ' · ' + place(i);
  $('kind').className = i.battle ? 'battle' : '';
  $('name').textContent = i.title; $('text').textContent = i.text || '';
  $('who').replaceChildren(...i.who.map(w => { const e = el('button'), d = el('i', 'dot'); d.style.background = SIDES[CAST[w].side][1]; e.append(d, CAST[w].name); e.title = 'Показать весь путь'; e.onclick = () => setFilter({ who: w, name: CAST[w].name }); return e; }));
  $('source').textContent = [sources(i), i.guess && 'Часть пути предположительная', i.note, 'mp'.includes(i.check) && !i.note && 'Проверено не полностью'].filter(Boolean).join('. ') + '.';
  $('share').textContent = 'Ссылка'; $('note-open').hidden = !NOTES[i.id]; closeInfo(); closeNote();
  $('caption').scrollTop = 0;
  if (!filter && beats[before]?.arc !== b.arc) listStory();
  if (beats[before]?.arc !== b.arc) { arcs.forEach(a => { a.row.classList.toggle('now', a === b.arc); a.tick.classList.toggle('now', a === b.arc); }); keepSeen($('arcs'), b.arc.row); }
  markStory();
  if (filter) filterText();
  if (auto) { showMap(mapFor(b)); goal = frameBeat(); }
  if (before >= 0) delete window.LINKS.refused;
}
function keepSeen(list, row) { if (!row || list.hidden) return; const y = row.offsetTop - list.offsetTop; if (y < list.scrollTop || y + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = y - list.clientHeight / 2; }
let storyRows = [];
function listStory() {
  const box = $('story'), show = items.filter(filter ? matches : i => i.arc === beats[current].arc).sort((a, b) => a.t0 - b.t0); let arc = null; box.replaceChildren();
  storyRows = show.map(i => {
    if (filter && i.arc !== arc) { const h = el('h3', '', i.arc.title), li = el('li'); li.append(h); box.append(li); }
    arc = i.arc;
    const li = el('li'), b = el('button'); b.append(el('span', '', (i.move ? '→ ' : '') + i.title), el('small', '', 'гл. ' + i.chapters.split(',')[0].replace(/extra:.*/, 'доп.')));
    b.onclick = () => go(i.t0); li.append(b); box.append(li);
    return { i, b };
  });
}
function markStory() {
  let seen;
  for (const { i, b } of storyRows) { const now = beats[current].items.includes(i); b.className = (now ? 'now' : i.t0 <= current ? '' : 'next') + (i.battle ? ' battle' : ''); if (now) seen ??= b; }
  keepSeen($('story'), seen);
}
function filterText() {
  const past = items.filter(i => matches(i) && i.t0 <= t), last = past.sort((a, b) => a.t1 - b.t1).at(-1), n = items.filter(matches).length;
  $('filter').firstElementChild.textContent = filter.who ? `${filter.name}${last ? ': ' + (MAPS[last.map].parent ? MAPS[last.map].title + ', ' : '') + MAPS[last.map].places[last.places.at(-1)][2] : ''}` : `${filter.name}, записей: ${n}`;
}
function setFilter(f) {
  filter = f && f.who === filter?.who && f.place === filter?.place ? null : f;
  if (filter && !items.some(matches)) { filter = null; }
  $('filter').hidden = !filter; $('tell').hidden = !filter?.who;
  listStory(); openTab('story');
  if (filter && !beatFits(beats[current])) { const k = step(current, 1); t = k >= 0 ? k : step(current, -1); }
  current = -1; refresh();
  document.querySelectorAll('#people button').forEach(b => b.classList.toggle('now', b.dataset.id === filter?.who));
}
const TABS = ['arcs', 'story', 'cast'];
function openTab(tab) { for (const x of TABS) { $(x).hidden = x !== tab; $('tab-' + x).setAttribute('aria-selected', x === tab); } if (current >= 0) markStory(); }

const openMap = id => { setAuto(false); shown = null; showMap(id); };
function buildPanels() {
  setupCards(); setupPointer(); setupSoundPanel(); setupTour();
  $('share').onclick = shareMoment; $('tour-open').onclick = () => { $('settings').hidden = true; $('gear').setAttribute('aria-expanded', false); closeInfo(); closeNote(); openTour(); };
  $('note-open').onclick = () => { const i = mainOf(beats[current]); noted = current; openNote(NOTES[i.id]); };
  for (const id of IDS.filter(id => !CLOSE.includes(id))) { const b = el('button', '', MAPS[id].title); b.dataset.id = id; b.onclick = () => openMap(id); $('maps').append(b); }
  const close = el('select'), first = el('option', '', 'Крупно…'); close.id = 'close'; close.setAttribute('aria-label', 'Крупная карта места'); first.value = ''; first.disabled = true;
  close.append(first, ...CLOSE.map(id => { const o = el('option', '', MAPS[id].title); o.value = id; return o; })); close.onchange = () => openMap(close.value); $('maps').append(close);
  for (const a of arcs) {
    const li = el('li'), b = el('button'); b.append(el('span', '', a.title), el('small', '', a.year), el('small', '', (/[-,]/.test(a.chapters) ? 'Главы ' : 'Глава ') + a.chapters.replace(/,/g, ', ')));
    b.onclick = () => { if (filter) setFilter(null); go(a.start); openTab('story'); history.replaceState(null, '', '#' + code(a.id)); };
    li.append(b); $('arcs').append(li); a.row = b;
    a.tick = el('i'); a.tick.title = a.title; a.tick.style.left = a.start / END * 100 + '%'; $('ticks').append(a.tick);
  }
  const count = w => items.filter(i => i.who.includes(w)).length;
  for (const [side, [title, color]] of Object.entries(SIDES)) {
    if (!Object.keys(CAST).some(id => CAST[id].side === side && count(id))) continue;
    const h = el('h3'), d = el('i', 'dot'), li = el('li'); d.style.background = color; h.append(d, title); li.append(h); $('people').append(li);
    for (const [id, p] of Object.entries(CAST).filter(([, p]) => p.side === side)) {
      const n = count(id); if (!n) continue;
      const row = el('li'), b = el('button'); b.dataset.id = id; b.append(el('span', '', p.name), el('small', '', n)); b.onclick = () => setFilter({ who: id, name: p.name }); row.append(b); row.dataset.name = p.name.toLowerCase(); $('people').append(row);
    }
  }
  $('find').oninput = e => { const q = e.target.value.trim().toLowerCase(); for (const li of $('people').children) li.hidden = q ? !li.dataset.name?.includes(q) : false; };
  for (const tab of TABS) $('tab-' + tab).onclick = () => openTab(tab);
  $('clear').onclick = () => setFilter(null); $('tell').onclick = () => { if (filter?.who) tellStory(filter.who); };
  $('seek').max = END;
  $('seek').oninput = e => { if (filter) setFilter(null); seek(+e.target.value); };
  $('play').onclick = () => setPlaying(!playing);
  $('prev').onclick = () => { const k = step(current, -1); if (k >= 0) go(k); };
  $('next').onclick = () => { const k = step(current, 1); if (k >= 0) go(k); };
  $('speed').onchange = e => { speed = +e.target.value; };
  $('auto').onclick = () => setAuto(!auto);
  $('sheet').onclick = () => { $('app').style.setProperty('--bar', $('bar').offsetHeight + 'px'); $('app').classList.toggle('open'); };
  controls.addEventListener('start', () => { goal = null; if (auto) setAuto(false); });
  addEventListener('keydown', e => {
    if (/INPUT|SELECT|BUTTON|SUMMARY/.test(e.target.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!playing); }
    if (e.code === 'ArrowRight') $('next').click();
    if (e.code === 'ArrowLeft') $('prev').click();
  });
}

/* ---------- Кадр ---------- */
const v3 = new THREE.Vector3();
const PALE = new THREE.Color('#e9efe6');
let movers = [];
function drawRoutes() {
  movers = [];
  for (const i of items) if (i.move && i.map === shown.id && visible(i)) routeOf(shown, i);
  for (const r of shown.routes.values()) {
    const on = visible(r.item), k = clamp((t - r.item.t0) / Math.max(.3, r.item.t1 - r.item.t0)), live = on && t < (joins(r.item) ? joinAt(r.item) : Math.max(r.item.t1 + .2, r.item.t0 + 1));
    r.dots.visible = on && !(closeUp && r.item.t1 < current); r.token.visible = live; r.live = live;
    if (!live) r.label.style.visibility = 'hidden';
    if (!on) continue;
    r.dots.count = Math.ceil(ease(k) * r.count);     const color = SIDES[sideOf(r.item)][1]; r.dots.material.color.set(color).lerp(PALE, live || filter ? 0 : .42);
    if (r.color !== color) { r.color = color; r.label.style.setProperty('--c', color); }
    if (live) { moveTeam(r, ease(k), k > 0 && k < 1); const text = filter?.who ? filter.name : crowd(r.item.who); if (r.text !== text) { r.text = r.label.textContent = text; r.label.w = 0; } movers.push(r); }
  }
}
/** Масштаб фигурок растёт, когда камера отъезжает: издалека их тоже видно. */
const ZOOM = { world: [.8, 105, 2.3], island: [.62, 62, 2.6], close: [1, 85, 1.5] };
function figureScale() { const [base, near, most] = ZOOM[shown.id] || ZOOM.close; return base * clamp(camera.position.distanceTo(controls.target) / near, 1, most); }
const heightAt = (x, z) => Math.max(shown.ground(clamp(x, -shown.half, shown.half), clamp(z, -shown.half, shown.half)), 0);
function moveTeam(r, k, moving) {
  const s = figureScale(), p = r.point(k), a = r.point(Math.max(0, k - .015)), b = r.point(Math.min(1, k + .015)), turn = Math.atan2(b.x - a.x, b.z - a.z), sin = Math.sin(turn), cos = Math.cos(turn), base = heightAt(p.x, p.z), lifted = p.y - .3 - base > .6;
  r.token.position.copy(p); r.token.position.y -= .3; r.token.scale.setScalar(s); r.token.rotation.y = turn;
  for (const m of r.team.members) {
    const dy = lifted ? 0 : (heightAt(p.x + (m.x * cos + m.z * sin) * s, p.z + (m.z * cos - m.x * sin) * s) - base) / s;
    m.body.position.set(m.x, dy, m.z); walk(m.body, k * r.length / s + m.x, moving, r.team.flying);
  }
  r.top = r.team.height * s; if (!moving) return;
  const way = k * r.length / s, lead = r.team.members[0]?.body, noise = r.item.way === 'titan' ? 'step' : { horse: 'hoof', cart: 'hoof', rail: 'rail', foot: 'foot', odm: 'wire' }[r.item.way];
  if (noise) soundAt(noise, r.item.id, Math.floor(way * (noise === 'step' ? 5.5 / (lead.size || 5) : noise === 'wire' ? .35 : 2.4) / Math.PI), p.x, p.y, p.z, lead.size || 2);
}
const fx = effects(); fx.cue = soundAt;
/** Где сейчас отряд, который что-то несёт. */
const carried = item => { const r = shown.routes.get(item); return r?.live ? r.token.position : null; };
let stage = null;
function drawStage() {
  const b = beats[current], i = mainOf(b), battle = isFight(i), at = !i.move && shown.places[battle ? arenaOf(i) : i.places[0]], key = at ? `${shown.id} ${current} ${i.id}` : '';
  if (stage?.key !== key) {
    if (stage) { stage.group.removeFromParent(); stage.members.forEach(m => m.label?.remove()); stage = null; forgetCues(); }
    if (!at) return;
    const going = items.filter(x => x.move && x.map === shown.id && visible(x) && x.t1 > current + .1), busy = new Set(going.filter(x => !joins(x)).flatMap(x => x.who));
    const guests = battle ? going.filter(x => joins(x) && x.places.at(-1) === at.key).flatMap(x => x.who) : [];
    stage = { key, ...standing({ ...i, who: [...new Set([...i.who, ...guests])] }, colorOf, busy, at.h > 15, battle ? fightCast(i) : {}), late: going.filter(joins) }; shown.scene.add(stage.group);
    if (battle && at.h <= 15) stage.fight = stageFight(i, stage.members, id => CAST[id].side);
    const named = new Set();
    for (const m of stage.members) {
      if (!m.id || m.extra || named.has(m.id)) continue;
      named.add(m.id); m.label = el('button', 'lb mover', shortName(m.id));
      m.label.style.setProperty('--c', colorOf(m.id)); m.label.title = 'Кто это'; m.label.onclick = () => whoCard([m.id]); $('labels').append(m.label);
    }
  }
  if (!stage) return;
  const s = figureScale(), wall = at.h > 1, away = at.key === 'outer-gate' ? 1 : -1;
  const home = m => {
    let x = at.x + m.x * s, z = at.z + m.z * s;
    if (m.aloft) return [x, at.y - 1, z];
    if (wall && !m.titan) return [at.x + (m.x || 0) * 1.6 * s, at.y, at.z];
    if (wall) z = at.z + away * (4 + m.body.size * .3 * s);
    return [x, heightAt(x, z), z];
  };
  const late = new Set(stage.late.filter(x => t < joinAt(x)).flatMap(x => x.who));
  for (const m of stage.members) { m.body.position.set(...home(m)); m.big = m.titan ? s : s * 1.35; m.body.scale.setScalar(m.big); m.body.visible = !late.has(m.id); }
  if (stage.fight) {
    const len = beats[current].len;
    playFight(stage.fight, (t - current) * len, len, { x: at.x, z: at.z, scale: s, wall, away, ground: heightAt, home, start: (startOf(beats[current]) - current) * len }, fx);
  }
  for (const m of stage.members) { const lying = Math.cos(m.body.rotation.x || 0); m.top = m.body.position.y + (m.body.size || 2) * m.big * Math.max(.2, lying) + .4; }
}
function drawPlaces(clock) {
  const b = beats[current], i = mainOf(b), hot = new Set(b.items.filter(matches).flatMap(x => x.places)), used = new Set(items.filter(visible).flatMap(x => x.places));
  for (const p of Object.values(shown.places)) {
    const now = hot.has(p.key), battle = now && i.battle && i.places[0] === p.key;
    p.now = now; p.used = used.has(p.key);
    p.pin.visible = (hero ? now : p.used || p.big) && !(now && closeUp); p.pin.scale.setScalar(p.size * (now ? 1 : .9));
    p.pin.material.color.set(battle ? '#c8372f' : now ? '#f2b632' : '#eaf4ee'); p.pin.material.opacity = p === hovered ? 1 : now ? .9 : .72;
    if (p.battle !== !!battle) { p.battle = !!battle; p.label.w = 0; } p.label.classList.toggle('now', now && !battle); p.label.classList.toggle('battle', !!battle);
  }
  const at = shown.places[i.places[i.move ? i.places.length - 1 : 0]], pulse = (clock * .6) % 1;
  shown.ring.visible = !!at && !closeUp && !hero;
  if (at) { shown.ring.position.set(at.x, at.y + .4, at.z); shown.ring.scale.setScalar((still ? 4 : 2 + pulse * 5) * (shown.parent ? 1.2 : 1)); shown.ring.material.opacity = still ? .9 : 1 - pulse; shown.ring.material.color.set(i.battle ? '#d2362d' : '#f2b632'); }
}
function drawLabels() {
  const view = $('view').getBoundingClientRect(), taken = ['caption', 'maps', 'clock', 'note', 'info', 'cine-top', 'cine-bottom'].filter(id => !$(id).hidden).map($).concat(document.querySelector('h1')).map(e => { const r = e.getBoundingClientRect(); return [r.left - view.left, r.top - view.top, r.right - view.left, r.bottom - view.top]; });
  const put = (e, x, y, z, show, under) => {
    let ok = show;
    if (ok) {
      v3.set(x, y, z).project(camera);
      if (!e.w) { e.w = e.offsetWidth; e.h = e.offsetHeight; }
      const px = (v3.x + 1) / 2 * W - e.w / 2, sy = (1 - v3.y) / 2 * H;
      const spots = under ? [sy + 4, sy - e.h - 26] : [sy - e.h];
      ok = false;
      for (const py of spots) {
        const r = [px, py, px + e.w, py + e.h];
        if (v3.z < 1 && px > 2 && px + e.w < W - 2 && py > 2 && py + e.h < H - 2 && !taken.some(o => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])) { ok = true; taken.push(r); e.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`; break; }
      }
    }
    e.style.visibility = ok ? 'visible' : 'hidden';
  };
  const rank = p => p.now ? 0 : p.big ? 1 : p.used ? 2 : 3, close = camera.position.distanceTo(controls.target) < shown.view[2] * .5;
  const P = Object.values(shown.places).sort((a, b) => rank(a) - rank(b));
  for (const r of movers) put(r.label, r.token.position.x, r.token.position.y + r.top, r.token.position.z, true);
  for (const p of P.filter(p => p.now)) put(p.label, p.x, p.y, p.z, true, true);
  for (const m of stage?.members || []) if (m.label && m.body.visible) put(m.label, m.body.position.x, m.top, m.body.position.z, true);
  for (const p of P.filter(p => !p.now)) put(p.label, p.x, p.y, p.z, p.big || p.used || (close && !auto), true);
  for (const s of shown.labels) put(s.label, s.x, s.y, s.z, true);
}
let closeUp = false, wind = 0, last = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** На слабом компьютере сначала снижаем чёткость кадра, потом обновляем тени через кадр. */
let pace = .016, slow = 0, lighter = 0, odd = false;
function ease60(dt) {
  if (lighter === 2) { odd = !odd; renderer.shadowMap.needsUpdate = odd; }
  pace += (dt - pace) * .05; slow = pace > .037 ? slow + 1 : 0;
  if (slow < 90 || lighter === 2) return;
  slow = 0; pace = .016; lighter++; setGrass(lighter === 1 ? .5 : .25);
  if (lighter === 1) { renderer.setPixelRatio(Math.min(devicePixelRatio, 1)); resize(); } else renderer.shadowMap.autoUpdate = false;
}
/** Не даёт увести камеру за край карты. */
function keepOnMap() {
  const g = controls.target, H = shown.half, dx = clamp(g.x, -H, H) - g.x, dz = clamp(g.z, -H, H) - g.z;
  if (dx || dz) { g.x += dx; g.z += dz; camera.position.x += dx; camera.position.z += dz; }
}
/** Телефон может отобрать видеокарту у вкладки в фоне. Three.js восстанавливает сцену сам, а если не вышло, предлагаем открыть карту заново. */
function watchContext() {
  const canvas = renderer.domElement, box = $('fail'); let timer = 0;
  canvas.addEventListener('webglcontextlost', () => { box.textContent = 'Возвращаю картинку…'; box.hidden = false; timer = setTimeout(() => { const b = el('button', '', 'Открыть карту заново'); b.onclick = () => location.reload(); box.replaceChildren('Браузер выключил 3D, чтобы освободить память.', b); }, 4000); });
  canvas.addEventListener('webglcontextrestored', () => { clearTimeout(timer); box.hidden = true; renderer.shadowMap.needsUpdate = true; });
}
function frame(now, snap) {
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  tickNote(dt);
  const wait = held();
  if (playing && !wait) {
    const n = Math.floor(t); t += dt / beats[n].len * speed;
    if (Math.floor(t) > n) { const k = step(n, 1); if (k < 0) { t = Math.min(n + .999, END - .001); setPlaying(false); if (cinema.isOn()) cinema.finish(); } else t = k; }
    refresh(); offerNote();
  }
  cinema.tick(dt, cutIn());
  $('seek').value = t;
  const close = fighting(beats[current]); if (close !== closeUp) { closeUp = close; if (auto && close) goal = frameBeat(); }
  if (goal && (snap || still)) jump(goal);
  if (cinema.isOn() && !still && !snap) { cinema.move(dt, goal); goal = null; }
  if (goal) { const k = 1 - Math.exp(-dt * 2.4); controls.target.lerp(goal.target, k); camera.position.lerp(goal.eye, k); if (camera.position.distanceTo(goal.eye) < .2) goal = null; }
  controls.update(); keepOnMap();
  const c = camera.position, floor = shown.ground(clamp(c.x, -shown.half, shown.half), clamp(c.z, -shown.half, shown.half)) + 3; if (c.y < floor) c.y = floor;
  if (!still && !wait) wind += dt;
  const mood = shown.mood || moodOf(String(year(beats[current]))); $('view').classList.toggle('night', mood === 'night' || mood === 'dusk');
  daylight({ scene: shown.scene, ...shown.light }, mood, snap || still ? Infinity : dt, wind, camera, controls.target);
  shown.grass(camera.position.distanceTo(controls.target));
  hearPlace(shown, mood === 'night' || mood === 'dusk', beats[current].items.some(i => i.who.includes('wall-titans')), closeUp, playing && !wait, cinema.holds());
  drawRoutes(); fx.begin(shown.scene, H * renderer.getPixelRatio() / 2 / Math.tan(camera.fov * Math.PI / 360), Math.min(1, shown.light.sun.intensity / 3.4 + .1));
  drawStage(); shown.ruins.draw(t, beats[current].len, fx, carried); fx.end(); drawPlaces(wind); drawHalo();
  renderer.render(shown.scene, camera); drawLabels();
}
function resize() { W = $('view').clientWidth; H = $('view').clientHeight; renderer.setSize(W, H); camera.aspect = W / H; camera.updateProjectionMatrix(); if (auto && current >= 0) goal = frameBeat(); }

function start(saved) {
  buildPanels(); resize();
  if (saved?.filter) filter = saved.filter;
  t = saved?.t ?? arcs.find(a => a.id === 'fall').start;
  refresh(); listStory(); markStory();
  const asked = saved ? '' : location.hash.slice(1), found = asked && openAddress(asked, true);
  if (found && !asked.startsWith(HERO)) { current = -1; refresh(); listStory(); markStory(); }
  if (filter) { $('filter').hidden = false; $('tell').hidden = !filter.who; filterText(); }
  if (goal) jump(goal);
  setPlaying(saved ? saved.playing : !still && !asked.startsWith(HERO));
  if (asked && !found) missing();
  else if (!asked && !tourSeen()) openTour();
  new ResizeObserver(resize).observe($('view'));
  document.fonts?.ready.then(() => document.querySelectorAll('.lb').forEach(e => { e.w = 0; }));
  addEventListener('hashchange', () => { const name = location.hash.slice(1); if (name && !openAddress(name)) missing(); });
  $('fail').hidden = true; watchContext();
  window.mapDebug = { quiet(x) { t = x; refresh(); drawRoutes(); drawStage(); }, get stage() { return stage; }, renderer, get info() { return renderer.info.render; }, get movers() { return movers; },  cinema, camera, controls, beats, items, arcs, go, setFilter, setPlaying, showMap, frame, still(x) { setPlaying(false); seek(x); setAuto(true); frame(performance.now(), true); } };
  if (!window.NO_LOOP) renderer.setAnimationLoop(now => { ease60(Math.min(.1, (now - last) / 1000)); frame(now); });
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ t, playing, filter }));
hot?.ready ? hot.ready(d => start(d?.t != null ? d : null)) : start(hot?.data?.t != null ? hot.data : null);
