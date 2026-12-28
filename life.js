// Жизнь вокруг событий: жители на улицах, лошади и коровы в поле, птицы. Всё условно и зависит только от часов сцены.
import * as THREE from 'three';

const TOWNS = new Set(['city', 'trost', 'stohess', 'orvud', 'liberio', 'port', 'odiha']);
const rand = (a, b = 0) => { const v = Math.sin(a * 12.9 + b * 78.2 + 4.7) * 43758.5453; return v - Math.floor(v); };
const box = new THREE.BoxGeometry(1, 1, 1), o = new THREE.Object3D(), hidden = new THREE.Matrix4().makeScale(0, 0, 0), color = new THREE.Color();

/** Склеивает несколько брусков в одну фигурку. parts: [[w, h, d], [x, y, z]]. */
function solid(parts) {
  const pos = [], normal = [];
  for (const [size, at] of parts) { const g = box.toNonIndexed().scale(...size).translate(...at); pos.push(...g.attributes.position.array); normal.push(...g.attributes.normal.array); g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3)); return g;
}
const MAN = () => solid([[[.14, .5, .16], [-.1, .25, 0]], [[.14, .5, .16], [.1, .25, 0]], [[.46, .6, .28], [0, .8, 0]], [[.26, .26, .26], [0, 1.24, 0]]]);
const BEAST = () => solid([[[.55, .6, 1.3], [0, .95, 0]], [[.26, .7, .3], [0, 1.4, .7]], [[.28, .28, .55], [0, 1.72, .95]], ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => [[.15, .7, .18], [x * .18, .35, z * .48]])]);
const BIRD = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .25, -1, .12, -.2, 0, 0, -.15, 0, 0, .25, 0, 0, -.15, 1, .12, -.2], 3)); g.computeVertexNormals(); return g; };

function flock(scene, geometry, material, n, hue) {
  const m = new THREE.InstancedMesh(geometry, material, n);
  for (let i = 0; i < n; i++) { m.setMatrixAt(i, hidden); m.setColorAt(i, color.set(hue(i))); }
  m.frustumCulled = false; scene.add(m); return m;
}

/** pieces: дома и стены карты. amount: доля жителей и зверей (на телефоне меньше). */
export function createLife({ id, scene, ground, pieces, parent, mood, half, sea }, amount = 1) {
  const homes = pieces.filter(p => p.kind === 'house'), street = TOWNS.has(id);
  const std = () => new THREE.MeshStandardMaterial({ roughness: .9 });
  // Жители ходят вдоль своих домов: так они не попадают в стены и воду
  const people = street && homes.length ? Array.from({ length: Math.round(60 * amount) }, (_, i) => {
    const h = homes[Math.floor(rand(i, 1) * homes.length)], turn = Math.floor(rand(i, 2) * 4) * Math.PI / 2, far = h.size * .95 + .5;
    return { x: h.x + Math.sin(turn) * far, z: h.z + Math.cos(turn) * far, along: turn + Math.PI / 2, reach: 1 + rand(i, 3) * 2.4, pace: .5 + rand(i, 4) * .5, phase: rand(i, 5) * 6.28 };
  }).filter(p => ground(p.x, p.z) > .05) : [];
  const folk = people.length && flock(scene, MAN(), std(), people.length, i => ['#c9a47a', '#7fa7bd', '#c9705c', '#9db06a', '#efe0b8', '#9a82b4'][i % 6]);
  // Лошади и коровы пасутся там, где нет построек
  const field = [];
  if (parent && mood !== 'cave') for (let i = 0; field.length < Math.round(14 * amount) && i < 500; i++) {
    const x = (rand(i, 6) - .5) * half * 1.6, z = (rand(i, 7) - .5) * half * 1.6;
    if (ground(x, z) < .3 || pieces.some(p => Math.hypot(p.x - x, p.z - z) < (p.long ? Math.max(8, p.size) : street ? 17 : 7))) continue;
    for (let j = 0; j < 3 && field.length < 14; j++) field.push({ x: x + (rand(i, 8 + j) - .5) * 7, z: z + (rand(i, 11 + j) - .5) * 7, turn: rand(i, 14 + j) * 6.28, size: .8 + rand(i, j) * .3, horse: i % 2, phase: rand(i, 17 + j) * 6.28 });
  }
  const herd = field.length && flock(scene, BEAST(), std(), field.length, i => field[i].horse ? ['#6b4a34', '#8a6a48', '#46362c'][i % 3] : ['#e8e0d0', '#9a7a5a', '#cfc3ae'][i % 3]);
  const BIRDS = !parent || mood === 'cave' ? 0 : Math.round(18 * amount), birds = BIRDS && flock(scene, BIRD(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), BIRDS, () => sea ? '#f4f6f4' : '#2f3a36');
  const set = (mesh, i, x, y, z, turn, sx, sy, sz) => { o.position.set(x, y, z); o.rotation.set(0, turn, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); };
  const land = (x, z) => Math.max(0, ground(Math.max(-half, Math.min(half, x)), Math.max(-half, Math.min(half, z))));
  const groups = [folk, herd, birds].filter(Boolean);

  /** clock: часы сцены. calm: нет боя (жителей и скот не прячем). night. gone(x, z): здесь уже разрушено. */
  return function draw(on, clock, calm, night, gone) {
    for (const m of groups) m.visible = on;
    if (!on) return;
    people.length && people.forEach((p, i) => {
      if (!calm || (night && i % 3) || gone(p.x, p.z)) return folk.setMatrixAt(i, hidden);
      const s = Math.sin(clock * p.pace / p.reach + p.phase), x = p.x + Math.sin(p.along) * p.reach * s, z = p.z + Math.cos(p.along) * p.reach * s;
      set(folk, i, x, land(x, z) + Math.abs(Math.sin(clock * 6 * p.pace + p.phase)) * .08, z, p.along + (Math.cos(clock * p.pace / p.reach + p.phase) < 0 ? Math.PI : 0), 1.6, 1.6, 1.6);
    });
    field.forEach((a, i) => {
      if (!calm || gone(a.x, a.z)) return herd.setMatrixAt(i, hidden);
      const step = Math.sin(clock * .12 + a.phase) * 1.6, x = a.x + Math.sin(a.turn) * step, z = a.z + Math.cos(a.turn) * step;
      set(herd, i, x, land(x, z), z, a.turn + (Math.cos(clock * .12 + a.phase) < 0 ? Math.PI : 0) + Math.sin(clock * .5 + a.phase) * .15, a.size, a.size * (1 - .06 * Math.max(0, Math.sin(clock * .9 + a.phase))), a.size);
    });
    for (let i = 0; i < BIRDS; i++) {
      const k = i % 3, a = clock * (.09 + k * .02) + k * 2.1 + rand(i, 20) * .5, R = half * (.18 + k * .13) + rand(i, 21) * 5;
      const x = Math.sin(a) * R + (k - 1) * half * .2, z = Math.cos(a) * R * .7, y = 17 + k * 3 + rand(i, 22) * 2 + Math.sin(clock + i) * .6;
      if (night) birds.setMatrixAt(i, hidden); else set(birds, i, x, y, z, a + Math.PI / 2, .55, Math.sin(clock * 7 + i * 1.7) * 2.6, .55);
    }
    for (const m of groups) m.instanceMatrix.needsUpdate = true;
  };
}
