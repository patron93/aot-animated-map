// Разрушения: стены, ворота и дома рушатся в срок и остаются руинами до ремонта. Всё зависит только от времени истории, поэтому перемотка назад собирает город обратно.
import * as THREE from 'three';

/* событие | что | место или «x,z» (* вся карта) | радиус | доля | с какой секунды шага | когда починили (арка).
   что: wall стены, house дома, solid постройки, all дома и постройки. Знак ! добавляет вспышку и волну пара. */
const RULES = `
outer-gate-breach|wall!|outer-gate|8.5|1|1.4|shig2
outer-gate-breach|house|0,24|13|.35|2|shig2
inner-gate-breach|wall|inner-gate|8.5|1|1.4|shig2
trost-breach|wall!|t-south-gate|8.5|1|1.4|coup
trost-breach|house|0,24|13|.35|2|coup
eren-eaten|house|t-roofs34|11|.3|5|coup
depot-assault|house|t-depot|11|.3|5|coup
church-hit|solid|-7,3|6|1|1.6|coup
church-hit|house|s-church|10|.4|2|coup
stohess-fight|house|s-field|17|.6|4|coup
ymir-reveals|solid|0,-6|11|1|7|
orvud-battle|house|o-street|14|.35|6|
eren-vs-reiner|house|district-centre|15|.45|4|shig2
thunder-spears|house|reiner-down|12|.5|5|shig2
colossus-blast|all!|colossus-start|34|.95|1.2|shig2
train-derailed|solid|-24,31|9|.7|5|
second-train|wall|f-wall|9|.8|6|
titan-drop|solid|f-fort|12|.7|5|
declaration|all!|l-stage|17|.6|1.4|
war-hammer|house|l-plaza|21|.5|5|
hideout-attack|house|l-hideout|10|.7|5|
harbor-destroyed|all!|l-harbor|31|.95|1.2|
eren-vs-marley|house|shiganshina|18|.5|4|
walls-fall|wall|*|999|1|.6|
port-battle|house|p-yard|15|.35|5|
`.trim().split('\n').map(l => { const [id, what, at, r, share, from, arc] = l.split('|'); return { id, kind: what.replace('!', ''), blast: what.endsWith('!'), at, r: +r, share: +share, from: +from, arc }; });
/** Чем закрыли пролом: запись, место, вид, арка, когда убрали. */
const PLUGS = [['outer-sealed', 'outer-gate', 'crystal', 'shig2'], ['boulder-gate', 'inner-gate', 'rock', 'shig2']];
const PARADIS = new Set(['world', 'island', 'city', 'trost', 'stohess', 'orvud', 'utgard', 'clash']);   // где есть стены, которые рушит Гул

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
const rand = (a, b = 0) => { const v = Math.sin(a * 12.9 + b * 78.2 + 1.3) * 43758.5453; return v - Math.floor(v); };
const LOW = { house: .24, wall: .16, solid: .22 };             // какая часть высоты остаётся

/** pieces: что умеет рушиться, см. kit.pieces. find(id): запись хронологии. arcStart(id): шаг, с которого идёт арка. */
export function createRuins({ id: map, scene, box, pieces, places, boulder, ground }, find, arcStart) {
  const rules = RULES.map((r, no) => ({ ...r, no, item: find(r.id) })).filter(r => r.item && (r.item.map === map || (r.at === '*' && PARADIS.has(map)))).map(r => {
    const [x, z] = r.at === '*' ? [0, 0] : places[r.at] || r.at.split(',').map(Number); return { ...r, x, z, t0: r.item.t0, heal: r.arc ? arcStart(r.arc) : Infinity };
  });
  const broken = [];
  pieces.forEach((p, n) => {
    const hits = rules.filter(r => (r.kind === p.kind || (r.kind === 'all' && p.kind !== 'wall')) && Math.hypot(p.x - r.x, p.z - r.z) < r.r && rand(n, r.no) < r.share)
      .map(r => { const d = Math.hypot(p.x - r.x, p.z - r.z); return { ...r, d, wait: r.from + (r.at === '*' ? rand(n) * 1.8 : d / (r.blast ? 22 : 7) + rand(n, 3) * .5) }; });
    if (!hits.length) return;
    const parts = p.parts.map(({ mesh, i, role }) => { const m = new THREE.Matrix4(), pos = new THREE.Vector3(), rot = new THREE.Quaternion(), size = new THREE.Vector3(); if (i == null) { mesh.updateMatrix(); m.copy(mesh.matrix); } else mesh.getMatrixAt(i, m); m.decompose(pos, rot, size); return { mesh, i, role, pos, rot, size, tall: role === 'roof' || role === 'bit' ? 0 : size.y }; });
    broken.push({ ...p, n, hits, parts, k: 0 });
  });
  const EACH = 6, chunks = broken.length && new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ roughness: .95, flatShading: true }), broken.length * EACH), o = new THREE.Object3D(), c = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler();
  if (chunks) {
    const hues = { house: ['#d9ccb2', '#a8583c', '#8d7a62', '#c9b99a'], wall: ['#d8cdb4', '#c4b797', '#b3a88e'], solid: ['#b8ac96', '#8d7a62', '#77706a'] }; o.scale.setScalar(0); o.updateMatrix();
    broken.forEach((p, a) => { for (let i = 0; i < EACH; i++) { chunks.setMatrixAt(a * EACH + i, o.matrix); chunks.setColorAt(a * EACH + i, c.set(hues[p.kind][Math.floor(rand(p.n, i) * hues[p.kind].length)])); } });
    chunks.castShadow = chunks.receiveShadow = true; chunks.frustumCulled = false; chunks.visible = false; scene.add(chunks);
  }
  const plugs = PLUGS.map(([id, at, look, arc]) => ({ item: find(id), at: places[at], look, heal: arcStart(arc) })).filter(p => p.item?.map === map && p.at).map(p => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, p.look === 'rock' ? 1 : 0), new THREE.MeshStandardMaterial(p.look === 'rock' ? { color: '#8d877b', flatShading: true, roughness: .95 } : { color: '#bfe3e6', flatShading: true, roughness: .25, metalness: .1, transparent: true, opacity: .88 }));
    m.castShadow = true; m.visible = false; m.position.set(p.at[0], ground(p.at[0], p.at[1]) + 3, p.at[1]); m.userData.size = p.look === 'rock' ? [4, 3.8, 3.4] : [5.4, 5.6, 3.6]; m.rotation.y = .4; scene.add(m); return { ...p, m };
  });
  // Следы, которые остаются: копоть на земле навсегда и дым над развалинами ещё несколько шагов
  const marks = rules.filter(r => r.at !== '*' && r.kind !== 'wall').map(r => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { uAlpha: { value: 0 } },
      vertexShader: 'varying vec2 vU; void main(){ vU=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float uAlpha; varying vec2 vU; void main(){ float d=length(vU), n=sin(vU.x*19.)*sin(vU.y*23.)*.12; gl_FragColor=vec4(.09,.07,.06,uAlpha*smoothstep(1.,.25,d+n)); }' }));
    const R = r.r * .75, p = m.geometry.attributes.position, y = ground(r.x, r.z);
    for (let i = 0; i < p.count; i++) p.setY(i, (ground(r.x + p.getX(i) * R, r.z + p.getZ(i) * R) - y) / R);   // ложится по рельефу
    m.scale.setScalar(R); m.position.set(r.x, y + .18, r.z); m.visible = false; scene.add(m); return { ...r, m };
  });
  const rest = boulder?.position.clone(), carry = boulder && find('boulder-carried'), gate = boulder && places['t-south-gate'];

  /** На сколько разрушено (0…1) и сколько секунд прошло с удара. */
  function state(p, t, len) {
    let k = 0, since = Infinity;
    for (const h of p.hits) if (t >= h.t0 && t < h.heal) { if (t >= h.t0 + 1) { k = 1; continue; } const s = (t - h.t0) * len - h.wait, own = clamp(s / (p.kind === 'wall' ? 1.5 : 1.1)); if (own > k) k = own; if (s > 0) since = Math.min(since, s); }
    return [k, since];
  }
  function pose(p, a, k) {
    const fall = k * k, low = LOW[p.kind] * (.7 + .8 * rand(p.n, 7)), shake = Math.sin(k * 40) * .05 * (1 - k) * Math.min(1, k * 8);
    p.parts.forEach((b, j) => {
      const bit = b.role === 'bit', roof = b.role === 'roof', lean = roof ? .5 : p.kind === 'wall' ? .45 : .16;
      o.position.set(b.pos.x + shake + (roof ? (rand(p.n, 4) - .5) * p.size * .7 * fall : p.kind === 'wall' ? (rand(p.n, 4) - .5) * 3 * fall : 0), p.y + (b.pos.y - p.y) * mix(1, low, fall), b.pos.z + (roof ? (rand(p.n, 5) - .5) * p.size * .7 * fall : p.kind === 'wall' ? (rand(p.n, 5) - .5) * 3 * fall : 0));
      const long = b.size.x > 20 ? 0 : 1; q.setFromEuler(e.set((rand(p.n, 8) - .5) * 2 * lean * fall * long, (rand(p.n, 9) - .5) * .5 * fall * long, (rand(p.n, 6) - .5) * 2 * lean * fall * long)); o.quaternion.copy(b.rot).premultiply(q);
      o.scale.copy(b.size); if (bit) o.scale.multiplyScalar(clamp(1 - k * 2.5)); else o.scale.y *= roof ? mix(1, .55, fall) : mix(1, low, fall); if (o.scale.y < 1e-4) o.scale.setScalar(0);
      if (b.i == null) { b.mesh.position.copy(o.position); b.mesh.quaternion.copy(o.quaternion); b.mesh.scale.copy(o.scale); } else { o.updateMatrix(); b.mesh.setMatrixAt(b.i, o.matrix); b.mesh.instanceMatrix.needsUpdate = true; }
    });
    for (let i = 0; i < EACH; i++) {
      const turn = rand(p.n, i + 20) * 6.283, far = p.size * (.35 + .75 * rand(p.n, i + 30)) * k, s = p.size * (p.kind === 'wall' ? .3 : .15) * (.5 + rand(p.n, i + 40)), up = p.tall * (.3 + .6 * rand(p.n, i + 50)), x = p.x + Math.sin(turn) * far + (p.long ? (rand(p.n, i + 60) - .5) * p.long[0] : 0), z = p.z + Math.cos(turn) * far + (p.long ? (rand(p.n, i + 60) - .5) * p.long[1] : 0);
      o.position.set(x, mix(p.y + up, ground(x, z) + s * .25, fall) + Math.sin(Math.PI * k) * p.tall * .25, z); o.rotation.set(turn + k * 4, turn * 2, k * 5 * rand(p.n, i)); o.scale.set(s * 1.4, s * .8, s).multiplyScalar(Math.min(1, k * 6)); o.updateMatrix(); chunks.setMatrixAt(a * EACH + i, o.matrix);
    }
  }
  /** Каждый кадр. len: длина текущего шага в секундах, route(item): где сейчас несут валун. */
  function draw(t, len, fx, route, clock = 0) {
    for (const r of marks) {
      r.m.visible = t >= r.t0 + 1; r.m.material.uniforms.uAlpha.value = t >= r.heal ? .3 : .62;
      if (t >= r.t0 + 1 && t < Math.min(r.heal, r.t0 + 14)) for (let c = 0; c < 3; c++) {
        const x = r.x + (rand(r.no, c + 70) - .5) * r.r, z = r.z + (rand(r.no, c + 80) - .5) * r.r, y = ground(x, z);
        for (let i = 0; i < 18; i++) { const k = (clock * .05 + i / 18 + c * .31) % 1; fx.dust(x + k * k * 4 + Math.sin(i * 2.4) * k, y + 1 + k * 9, z - k * k * 1.5 + Math.cos(i * 1.7) * k, 1.4 + k * 2.4, .24 * (1 - k) * Math.min(1, k * 7), 'smoke'); }
      }
    }
    let any = 0, moved = false, active = 0; const live = [];
    broken.forEach((p, a) => { const [k, since] = state(p, t, len); if (k) any++; if (k !== p.k) { p.k = k; pose(p, a, k); moved = true; } if (since < 3.4) live.push([p, since]); });
    if (chunks) { chunks.visible = any > 0; if (moved) chunks.instanceMatrix.needsUpdate = true; }
    const every = Math.ceil(live.length / 70);
    live.forEach(([p, s], j) => { if (j % every) return; const fade = clamp(1 - s / 3.4), n = every > 1 ? 1 : 3; for (let i = 0; i < n; i++) { const a = p.n * 2.4 + i * 2.1, r = p.size * (.3 + s * .35); fx.dust(p.x + Math.sin(a) * r, p.y + 1 + s * 1.6 + i * p.tall * .16, p.z + Math.cos(a) * r, p.size * (.7 + s * .5), .55 * fade * Math.min(1, s * 4)); } if (s < 1.2) active++; });
    for (const r of rules) if (t >= r.t0 && t < r.t0 + 1) {
      const s = (t - r.t0) * len - r.from; if (s < 0) continue; const y = ground(r.x, r.z), x = r.at === '*' ? 0 : r.x;
      if (s < 3) fx.cue('fall', 'ruin' + r.no, Math.floor(s / .55), x, y + 2, r.z, 12);
      if (r.blast && s < 4) { const R = r.r * (1 - Math.exp(-s * 1.4)), fade = clamp(1 - s / 4); for (let i = 0; i < 44; i++) { const a = i * .7854 + rand(i) * .6, u = .45 + .55 * rand(i, 2); fx.dust(r.x + Math.sin(a) * R * u, y + 1 + rand(i, 3) * R * .45, r.z + Math.cos(a) * R * u, 3 + R * .22, .5 * fade, true); } if (s < .5) fx.spark(r.x, y + 5, r.z, r.r * .35, 1 - s * 2, 3); }
    }
    for (const p of plugs) { const k = t < p.item.t0 || t >= p.heal ? 0 : p.look === 'rock' ? +(t >= p.item.t1) : clamp((t - p.item.t0) * 2 - .5); p.m.visible = k > 0; p.m.scale.set(...p.m.userData.size.map(v => v * Math.max(.01, k))); }
    if (boulder && carry) { const at = t >= carry.t0 && t < carry.t1 && route(carry); if (at) boulder.position.set(at.x, at.y + 6.2, at.z); else if (t >= carry.t1) boulder.position.set(gate[0], 3.2, gate[1]); else boulder.position.copy(rest); boulder.scale.setScalar(t >= carry.t1 ? 1.25 : 1); }
    return active;
  }
  const gone = (x, z) => broken.some(p => p.k > .2 && p.kind === 'house' && Math.hypot(p.x - x, p.z - z) < p.size * 3);
  return { draw, gone, count: broken.length };
}
