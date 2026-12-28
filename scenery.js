// Окружение: дома, деревья, стены, вода, грунт, свет и время суток. Всё собрано из своей простой геометрии и своих рисунков на canvas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Общие для всех карт значения шейдеров: время, сила ветра и середина травяного поля. */
export const shared = { clock: { value: 0 }, sway: { value: 1 }, eye: { value: new THREE.Vector2() } };
const windows = [], lamps = [];                                // материалы, которые светятся ночью
const std = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...extra });
const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return v - Math.floor(v); };

/* ---------- Шейдеры поверх стандартного материала ---------- */
export const HASH = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
`;
const NOISE = `${HASH}
vec2 brick(vec2 p,vec2 size){ p/=size; p.x+=.5*mod(floor(p.y),2.); vec2 f=fract(p),e=min(f,1.-f)*size; float w=max(fwidth(p.y*size.y),.0001); float line=1.-smoothstep(.03,.03+w*1.2,min(e.x,e.y)); return vec2(line*(1.-smoothstep(.12,.5,w)),h21(floor(p))); }
`;
/** Пятна луга: где суше, где сочнее. Один расчёт для земли и травы, иначе они разойдутся цветом. */
export const MEADOW = `
vec3 meadow(vec3 c,vec2 p,float lush){ float a=vnoise(p*.043+3.)*.7+vnoise(p*.19)*.3,b=vnoise(p*.071+19.)*.65+vnoise(p*.31+7.)*.35; c=mix(c,c*vec3(.66,.86,.62),lush*smoothstep(.45,.75,a)); return mix(c,c*vec3(1.24,1.07,.78),lush*smoothstep(.5,.78,b)*clamp(c.g/max(c.r,.01)*2.-1.2,.25,1.)); }
`;
/** Добавляет в стандартный материал мировые координаты (vW) и свой расчёт цвета. */
function patch(material, color, { vertex = '', head = '', normal = '', pre = '' } = {}) {
  material.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uClock: shared.clock, uSway: shared.sway });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uClock,uSway; ${head}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nwp=modelMatrix*wp; vW=wp.xyz; ${vertex}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uClock; ${head.replace(/attribute[^;]*;/g, '')} ${NOISE} ${pre}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${color}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${normal}`);
  };
  material.customProgramCacheKey = () => color + vertex + normal;
  return material;
}

/** Каменная кладка: рисуется в мировых координатах, поэтому не тянется вместе с блоком. */
function stone(color, scale = 1) {
  return patch(std(color, { roughness: .95 }), `
    vec3 fn=normalize(cross(dFdx(vW),dFdy(vW))); vec2 q=abs(fn.y)>.7?vW.xz:vec2(dot(vW.xz,normalize(vec2(-fn.z,fn.x)+1e-4)),vW.y);
    vec2 b=brick(q,vec2(1.55,.62)*${scale.toFixed(2)}); float stain=vnoise(vec2(q.x*.5,q.y*.16)*${(1 / scale).toFixed(2)});
    diffuseColor.rgb*=(.9+.14*b.y)*(1.-.3*b.x)*(.86+.2*stain); if(abs(fn.y)<.7) diffuseColor.rgb*=mix(.74,1.,smoothstep(0.,3.2,vW.y));`);
}

/** Земля: луг пятнами, протоптанная почва по его краям, мелкий рельеф, брусчатка там, где vPave=1, и медленные тени облаков. */
export function groundMaterial() {
  return patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), `
    float grain=fwidth(vW.x)+fwidth(vW.z), close=1.-smoothstep(.12,.7,grain), mid=1.-smoothstep(.5,3.,grain), soilHere=1.-smoothstep(.4,.6,vPave);
    float d1=vnoise(vW.xz*1.7),d2=vnoise(vW.xz*.23),d3=vnoise(vW.xz*6.3),d4=vnoise(vW.xz*vec2(17.,15.));
    float lush=smoothstep(.22,.6,vLush+(d1-.5)*.34*mid+(d2-.5)*.22), rim=lush*(1.-lush)*4.;
    vec3 soil=diffuseColor.rgb; soil*=.8+.22*d1+.2*d2; soil*=mix(1.,.8+.4*d3,close*.8*soilHere); soil=mix(soil,soil*vec3(.68,.6,.5),smoothstep(.72,.8,d4)*close*.5*soilHere);
    vec3 turf=meadow(diffuseColor.rgb,vW.xz,1.); turf*=.8+.2*d1+.16*d2; turf*=mix(1.,.62+.42*d3+.34*d4,close*.8);
    diffuseColor.rgb=mix(soil,turf,lush); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.24,.13)*(.75+.5*d3),rim*.42*soilHere*step(.02,vLush));
    vec2 pb=brick(vW.xz+vec2(d2*.2,0.),vec2(.95,.7)); diffuseColor.rgb*=mix(1.,(.9+.18*pb.y)*(1.-.34*pb.x),1.-soilHere);
    float cloud=smoothstep(.42,.8,vnoise(vW.xz*.021+vec2(uClock*.012,uClock*.005))*.75+vnoise(vW.xz*.06+vec2(uClock*.02,3.))*.25); diffuseColor.rgb*=1.-.2*cloud;`,
  { head: `attribute float pave; attribute float lush; varying float vPave; varying float vLush;`, vertex: 'vPave=pave; vLush=lush;', pre: MEADOW,
    normal: `if(close>.01){ vec2 e=vec2(.07,0.); float n0=vnoise(vW.xz*3.1)+.5*vnoise(vW.xz*8.); vec2 slope=vec2(vnoise((vW.xz+e.xy)*3.1)+.5*vnoise((vW.xz+e.xy)*8.)-n0,vnoise((vW.xz+e.yx)*3.1)+.5*vnoise((vW.xz+e.yx)*8.)-n0)/e.x; normal=normalize(normal-(viewMatrix*vec4(slope.x,0.,slope.y,0.)).xyz*.09*close*soilHere); }` });
}

/** Вода: бегущая рябь, блики и пена у берега. depth: глубина под точкой. */
function waterMaterial(foam) {
  return patch(new THREE.MeshStandardMaterial({ color: '#4b8a98', roughness: .3, metalness: .05, transparent: true, opacity: .86 }), `
    float rip=vnoise(vW.xz*.55+vec2(uClock*.32,uClock*.2))*.5+vnoise(vW.xz*1.3-vec2(uClock*.4,uClock*.1))*.5;
    diffuseColor.rgb=mix(diffuseColor.rgb*.72,diffuseColor.rgb*1.35,smoothstep(.3,.75,rip)*.55);
    float glint=smoothstep(.68,.74,vnoise(vW.xz*vec2(1.1,2.6)+vec2(uClock*.5,-uClock*.3))); diffuseColor.rgb+=glint*.1;
    ${foam ? `float edge=smoothstep(1.5,.0,vDepth+sin(uClock*.9+vW.x*.25+vW.z*.2)*.28+rip*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.97,.95),edge*.8); diffuseColor.rgb*=mix(1.,.72,smoothstep(1.,5.,vDepth));` : ''}`,
  foam ? { head: 'attribute float depth; varying float vDepth;', vertex: 'vDepth=depth;' } : {});
}

/* ---------- Рисунки на canvas ---------- */
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
/** Фасад и его ночная копия, где светятся только окна. kind: 0 фахверк, 1 штукатурка со ставнями, 2 камень. */
function facade(kind) {
  const cells = [[16, 14], [52, 14], [88, 14], [16, 74], [88, 74]];
  const day = canvas(128, 128, (g, W, H) => {
    g.fillStyle = ['#efe6d2', '#e9ddc4', '#cfc6b4'][kind]; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(90,70,40,${hash(i, kind) * .09})`; g.fillRect(hash(i, 1) * W, hash(i, 2) * H, 6 * hash(i, 3) + 1, 3); }
    if (kind === 2) { g.strokeStyle = 'rgba(80,72,60,.35)'; for (let y = 0; y < H; y += 9) for (let x = (y / 9 % 2) * 8; x < W; x += 16) g.strokeRect(x, y, 16, 9); }
    if (kind === 0) { g.strokeStyle = '#6a4930'; g.lineWidth = 6; g.strokeRect(2, 2, W - 4, H - 4); g.lineWidth = 5; for (const x of [44, 82]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.beginPath(); g.moveTo(0, 60); g.lineTo(W, 60); g.moveTo(4, H); g.lineTo(42, 62); g.moveTo(W - 4, H); g.lineTo(86, 62); g.stroke(); }
    else { g.fillStyle = 'rgba(110,84,56,.55)'; g.fillRect(0, 58, W, 4); g.fillStyle = 'rgba(100,92,80,.7)'; g.fillRect(0, 116, W, 12); }
    for (const [x, y] of cells) {
      if (kind === 1) { g.fillStyle = ['#6f8a76', '#8a5b45'][y > 50 ? 1 : 0]; g.fillRect(x - 6, y, 6, 28); g.fillRect(x + 24, y, 6, 28); }
      g.fillStyle = '#6b523c'; g.fillRect(x - 1, y - 1, 26, 31); g.fillStyle = '#3f5560'; g.fillRect(x + 2, y + 2, 20, 25); g.fillStyle = '#86a2ab'; g.fillRect(x + 2, y + 2, 20, 8); g.fillStyle = '#e6dcc6'; g.fillRect(x + 11, y + 2, 2, 25); g.fillRect(x + 2, y + 13, 20, 2);
    }
    g.fillStyle = '#5a3d28'; g.fillRect(50, 78, 26, 50); g.fillStyle = '#7a5538'; g.fillRect(53, 81, 9, 44); g.fillRect(64, 81, 9, 44);
  });
  const night = canvas(128, 128, (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); cells.forEach(([x, y], i) => { if (i === 1 + kind) return; g.fillStyle = '#ffc46b'; g.fillRect(x + 2, y + 2, 9, 11); g.fillRect(x + 13, y + 2, 9, 11); g.fillRect(x + 2, y + 15, 9, 12); g.fillRect(x + 13, y + 15, 9, 12); }); });
  const m = std('#fff', { map: day, emissive: '#fff', emissiveMap: night, emissiveIntensity: 0 }); windows.push(m); return m;
}
const tiles = () => { const t = canvas(64, 64, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) { const x = c * 8 - (r % 2) * 4, v = 200 + Math.floor(hash(r, c) * 55); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, r * 8, 8, 8); g.fillStyle = 'rgba(40,20,10,.42)'; g.fillRect(x, r * 8 + 6.4, 8, 1.6); g.fillRect(x, r * 8, .9, 8); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

/* ---------- Геометрия ---------- */
/** Крыша единичного размера. hip: насколько срезаны торцы. Группа 0: скаты, группа 1: торцы. */
function roofShape(hip) {
  const e = .5, r = .5 - hip, P = { a: [-e, 0, -e], b: [e, 0, -e], c: [e, 0, e], d: [-e, 0, e], n: [0, 1, -r], s: [0, 1, r] }, pos = [], uv = [], tri = (...v) => v.forEach(([k, u, w]) => { pos.push(...P[k]); uv.push(u * 2.2, w * 1.5); });
  tri(['c', 1, 0], ['b', 0, 0], ['n', hip, 1], ['c', 1, 0], ['n', hip, 1], ['s', 1 - hip, 1]); tri(['a', 1, 0], ['d', 0, 0], ['s', hip, 1], ['a', 1, 0], ['s', hip, 1], ['n', 1 - hip, 1]);
  tri(['d', 0, 0], ['c', 1, 0], ['s', .5, 1], ['b', 0, 0], ['a', 1, 0], ['n', .5, 1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  g.addGroup(0, 12, 0); g.addGroup(12, 6, hip ? 0 : 1); return g;
}
const tint = (g, color) => { const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
function blob(r, x, y, z, seed) { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .84 + .3 * hash(Math.round(p.getX(i) * 50) + Math.round(p.getY(i) * 50) * 7 + Math.round(p.getZ(i) * 50) * 13, seed); p.setXYZ(i, p.getX(i) * k + x, p.getY(i) * k * .9 + y, p.getZ(i) * k + z); } g.computeVertexNormals(); return g; }
/** Ель, сосна и лиственное дерево высотой около 1.7. Ствол и крона одним куском. */
const TREES = {
  fir: () => mergeGeometries([tint(new THREE.CylinderGeometry(.06, .09, .4, 5).translate(0, .2, 0), '#8a6a4a'), ...[[.5, .75, .6], [.4, .66, 1], [.28, .56, 1.4]].map(([r, h, y], i) => tint(new THREE.ConeGeometry(r, h, 7).rotateY(i).translate(0, y, 0), ['#c9d8c2', '#e4efdc', '#ffffff'][i]))]),
  leaf: () => mergeGeometries([tint(new THREE.CylinderGeometry(.06, .1, .8, 5).translate(0, .4, 0), '#8a6a4a'), tint(blob(.48, 0, 1.05, 0, 1), '#e2ecd2'), tint(blob(.34, .3, .86, .12, 2), '#cbdcb8'), tint(blob(.36, -.2, 1.34, -.12, 3), '#ffffff')]),
};
/** Куст: тёмная середина и листья, торчащие во все стороны. */
const BUSH = () => {
  const pos = [], v = new THREE.Vector3(), a = new THREE.Vector3(), tones = ['#ffffff', '#dfeccb', '#f6f3c9'], parts = [tint(blob(.34, 0, .24, 0, 4), '#8fa67e'), tint(blob(.23, .32, .17, .1, 5), '#8fa67e')];
  for (let t = 0; t < 3; t++) { pos.length = 0; for (let i = 0; i < 46; i++) { const k = i * 3 + t, big = hash(k, 1) < .66, up = hash(k, 2) * 1.15 - .15, turn = hash(k, 3) * 6.283, side = Math.sqrt(1 - Math.min(1, up * up)), R = big ? .4 : .28, c = big ? [0, .26, 0] : [.32, .18, .1]; v.set(Math.sin(turn) * side, up, Math.cos(turn) * side); a.set(hash(k, 4) - .5, hash(k, 5) - .5, hash(k, 6) - .5).cross(v).normalize().multiplyScalar(.075); const p = v.clone().multiplyScalar(R * .82).add(new THREE.Vector3(...c)), q = v.clone().multiplyScalar(R * 1.12).add(new THREE.Vector3(...c)); q.y += .05; pos.push(p.x - a.x, p.y - a.y, p.z - a.z, p.x + a.x, p.y + a.y, p.z + a.z, q.x + a.z * .6, q.y, q.z - a.x * .6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.slice(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((n, i) => i % 3 === 1 ? n + .3 : n), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); parts.push(tint(g, tones[t])); }
  return mergeGeometries(parts);
};

/* ---------- Набор строителя карты ---------- */
const ROOFS = ['#b0563a', '#94483a', '#c27547', '#7d5a4e', '#a8623f', '#6f6a72', '#8b5d3c'], PLASTER = ['#ffffff', '#f3e8d4', '#fff4e2', '#e4d9c6', '#f1dcc0', '#dfe3dc'];
export function scenery(kit) {
  const { scene, ground } = kit, o = new THREE.Object3D(), c = new THREE.Color();
  const many = (geometry, material, list, place, { shadow = true, colors, tall = false } = {}) => {
    if (!list.length) return null;
    const m = new THREE.InstancedMesh(geometry, material, list.length);
    list.forEach((it, i) => { o.rotation.set(0, 0, 0); o.scale.setScalar(1); place(o, it, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (colors) m.setColorAt(i, c.set(colors(it, i))); });
    m.castShadow = shadow; m.receiveShadow = true; m.userData.wall = tall; scene.add(m); return m;
  };
  const roofMat = std('#fff', { map: tiles(), roughness: .85, side: THREE.DoubleSide }), smokes = [];

  /** Дома: три вида фасада, двускатные и вальмовые крыши, трубы, иногда второй ярус. spots: [x, z, размер, поворот]. */
  function houses(spots) {
    for (const [x, z, s] of spots) kit.worn.push([x, z, s * 1.5]);
    const list = spots.map(([x, z, s, a = 0]) => { const q = hash(x, z), tall = .82 + hash(z, x) * .62; return { x, z, s, a, y: ground(x, z), h: s * tall, kind: Math.floor(q * 3), hip: hash(x * 3, z) < .36, q, pitch: s * (.55 + .3 * hash(x, z * 5)), parts: [] }; }), own = (mesh, some, role) => { if (mesh) some.forEach((b, i) => b.parts.push({ mesh, i, role })); };   // parts: из чего дом сложен, нужно руинам
    for (let k = 0; k < 3; k++) own(many(kit.box, facade(k), list.filter(b => b.kind === k), (o, b) => { o.position.set(b.x, b.y + b.h / 2 - .1, b.z); o.rotation.y = b.a; o.scale.set(b.s, b.h + .2, b.s * 1.24); }, { colors: b => PLASTER[Math.floor(hash(b.z, b.x * 2) * PLASTER.length)] }), list.filter(b => b.kind === k), 'body');
    for (const hip of [false, true]) own(many(roofShape(hip ? .3 : 0), hip ? roofMat : [roofMat, std('#e6dac2')], list.filter(b => b.hip === hip), (o, b) => { o.position.set(b.x, b.y + b.h - .06, b.z); o.rotation.y = b.a; o.scale.set(b.s * 1.24, b.pitch, b.s * 1.42); }, { colors: b => ROOFS[Math.floor(b.q * 97) % ROOFS.length] }), list.filter(b => b.hip === hip), 'roof');
    const flues = list.filter(b => b.q * 10 % 1 < .7); own(many(kit.box, std('#8d7466'), flues, (o, b) => { const u = b.s * .24, v = b.s * .32; o.position.set(b.x + Math.cos(b.a) * u + Math.sin(b.a) * v, b.y + b.h + b.pitch * .72, b.z - Math.sin(b.a) * u + Math.cos(b.a) * v); o.scale.set(b.s * .17, b.pitch * .8, b.s * .17); }), flues, 'bit');
    flues.filter((b, i) => b.s > 1.5 && i % 9 === 0).forEach(b => smokes.push([b.x, b.y + b.h + b.pitch * 1.2, b.z]));
    const porch = list.filter(b => b.s > 1.5 && b.q * 100 % 1 < .3); own(many(kit.box, std('#fff'), porch, (o, b) => { const v = b.s * .7; o.position.set(b.x + Math.sin(b.a) * v, b.y + b.s * .42, b.z + Math.cos(b.a) * v); o.rotation.set(.35, b.a, 0, 'YXZ'); o.scale.set(b.s * .6, .08, b.s * .34); }, { colors: b => ['#b8503f', '#c9a24a', '#4f7d74', '#7a5a86'][Math.floor(b.q * 1000) % 4] }), porch, 'bit');
    for (const b of list) kit.pieces.push({ kind: 'house', x: b.x, y: b.y, z: b.z, size: b.s * 1.2, tall: b.h + b.pitch, parts: b.parts });
  }
  /** Деревья: ели и лиственные вперемешку. mix: доля лиственных. */
  function trees(spots, mix = .45) {
    for (const [x, z, s] of spots) kit.worn.push([x, z, Math.max(1.2, s * .5)]);
    const sway = patch(std('#fff', { vertexColors: true, flatShading: true }), 'diffuseColor.rgb*=.9+.2*vnoise(vW.xz*.4);', { vertex: 'transformed.x+=uSway*sin(uClock*1.1+wp.x*.35+wp.z*.2)*.035*transformed.y;' });
    const leafy = p => hash(p[0] * .7, p[1] * .9) < mix, set = (o, [x, z, s], i) => { const k = s * (.85 + .4 * hash(i, 3)); o.position.set(x, ground(x, z) - .05, z); o.rotation.y = i * 2.4; o.scale.set(k, k * (.92 + .3 * hash(i, 9)), k); };
    many(TREES.fir(), sway, spots.filter(p => !leafy(p)), set, { tall: spots[0]?.[2] > 3, colors: (p, i) => ['#3f7350', '#4c8157', '#346347', '#5a8a55'][i % 4] });
    many(TREES.leaf(), sway, spots.filter(leafy), set, { tall: spots[0]?.[2] > 3, colors: (p, i) => ['#79a04c', '#8fae55', '#648f47', '#a3a951', '#c09a4b'][Math.floor(hash(i, 5) * 4.25)] });
  }
  /** Кусты, камни и галька. lush(x, z): насколько здесь зелено; галька лежит по краям троп. */
  function meadow(half, lush) {
    const bushes = [], rocks = [], pebbles = [];
    for (let i = 0; i < 9000; i++) {
      const x = (hash(i, 11) - .5) * half * 1.94, z = (hash(i, 23) - .5) * half * 1.94, g = lush(x, z), q = hash(i, 37), it = [x, ground(x, z), z, .5 + hash(i, 41) ** 2 * 1.3, q]; if (g < .1) continue;
      if (g < .75) pebbles.push(it); else if (g > .9 && q < .03) (q < .018 ? bushes : rocks).push(it);
    }
    const put = (o, [x, y, z, s], i) => { o.position.set(x, y - .03, z); o.rotation.set(hash(i, 2) * .4, i * 1.7, hash(i, 3) * .4); o.scale.setScalar(s); };
    many(BUSH(), patch(std('#fff', { vertexColors: true, side: THREE.DoubleSide }), '', { normal: 'normal=normalize(vNormal);' }), bushes, (o, p, i) => { put(o, p, i); o.scale.multiplyScalar(1.7); }, { colors: (p, i) => ['#86a94f', '#97b558', '#6f9a4c'][i % 3] });
    const grey = std('#fff', { flatShading: true }), hue = p => ['#a59c8c', '#948b7d', '#b3a992', '#8a8478'][Math.floor(p[4] * 9973) % 4];
    many(blob(.6, 0, 0, 0, 7), grey, rocks, (o, p, i) => { put(o, p, i); o.scale.y *= .62; o.scale.x *= 1.3; }, { colors: hue });
    many(new THREE.DodecahedronGeometry(.14, 0), grey, pebbles, (o, p, i) => { put(o, p, i); o.scale.y *= .6; }, { shadow: false, colors: hue });
  }
  /** Море во всю карту. */
  function sea(half) {
    const g = new THREE.PlaneGeometry(half * 2, half * 2, 170, 170).rotateX(-Math.PI / 2), p = g.attributes.position, d = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) d[i] = -ground(p.getX(i), p.getZ(i));
    g.setAttribute('depth', new THREE.BufferAttribute(d, 1)); const m = new THREE.Mesh(g, waterMaterial(true)); m.receiveShadow = true; scene.add(m);
  }
  /** Канал или река: лента воды, каменные берега и мосты. line: мировые точки, bridges: доли пути. */
  function canal(line, width, { banks = true, bridges = [] } = {}) {
    const curve = new THREE.CatmullRomCurve3(line.map(([x, z]) => new THREE.Vector3(x, 0, z))); curve.getSpacedPoints(24).forEach((p, i, all) => { if (i) kit.worn.push([all[i - 1].x, all[i - 1].z, width * 2 + 1, p.x, p.z]); });   // в воде трава не растёт
    const n = Math.round(curve.getLength() / (banks ? 1 : .6)), pos = [], idx = [], sides = [];
    for (let i = 0; i <= n; i++) {
      const p = curve.getPointAt(i / n), a = curve.getTangentAt(i / n), nx = -a.z, nz = a.x, y = Math.max(ground(p.x, p.z), ground(p.x + nx * width, p.z + nz * width), ground(p.x - nx * width, p.z - nz * width)) + .1;
      for (const s of [-1, 1]) { pos.push(p.x + nx * width * s, y, p.z + nz * width * s); if (i) sides.push([p.x + nx * (width + .3) * s, y, p.z + nz * (width + .3) * s, Math.atan2(a.x, a.z)]); }
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const mat = waterMaterial(false); mat.side = THREE.DoubleSide; mat.opacity = .95; const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m);
    if (banks) many(kit.box, stone('#c9bea6', .6), sides, (o, [x, y, z, a]) => { o.position.set(x, y + .06, z); o.rotation.y = a; o.scale.set(.6, .5, curve.getLength() / n * 1.05); });
    for (const k of bridges) {
      const p = curve.getPointAt(k), a = curve.getTangentAt(k), g = new THREE.Group(), S = stone('#cdbf9f', .6); g.position.set(p.x, ground(p.x, p.z), p.z); g.rotation.y = Math.atan2(a.x, a.z);
      const add = (w, h, d, x, y, z, r = 0) => { const b = new THREE.Mesh(kit.box, S); b.scale.set(w, h, d); b.position.set(x, y, z); b.rotation.z = r; b.castShadow = b.receiveShadow = true; g.add(b); };
      add(width * 1.1, .3, 3.4, 0, .85, 0); for (const s of [-1, 1]) { add(width * 1.05, .3, 3.4, s * width * .98, .48, 0, -s * .42); add(width * 2.4, .4, .28, 0, 1.15, s * 1.6); }
      scene.add(g);
    }
  }
  /** Дома-доминанты: башня со шпилем. */
  function tower(x, z, s = 1, color = '#e6dcc4') {
    const y = ground(x, z), S = stone(color, .7), put = (geo, mat, w, h, d, yy, r = 0) => { const m = new THREE.Mesh(geo, mat); m.scale.set(w * s, h * s, d * s); m.position.set(x, y + yy * s, z); m.rotation.y = r; m.castShadow = m.receiveShadow = true; scene.add(m); };
    put(kit.box, S, 2.6, 8, 2.6, 4); put(kit.box, S, 3.1, .5, 3.1, 8); put(kit.box, facade(1), 2.2, 1.9, 2.2, 9.1); put(roofShape(.5), std('#6f7f8c', { map: roofMat.map, side: THREE.DoubleSide }), 3.2, 4.2, 3.2, 10);
  }
  /** Уличная мелочь: фонари, прилавки, бочки и телеги. spots: [x, z, поворот, вид]. */
  function props(spots) {
    const glow = std('#ffe2a6', { emissive: '#ffb347', emissiveIntensity: 0 }); lamps.push(glow);
    const of = k => spots.filter(p => p[3] === k), at = (o, [x, z, a], dy, w, h, d, dx = 0, dz = 0) => { o.position.set(x + Math.cos(a) * dx + Math.sin(a) * dz, ground(x, z) + dy, z - Math.sin(a) * dx + Math.cos(a) * dz); o.rotation.y = a; o.scale.set(w, h, d); };
    many(kit.box, std('#3d3a35'), of('lamp'), (o, p) => at(o, p, 1.3, .12, 2.6, .12)); many(kit.box, glow, of('lamp'), (o, p) => at(o, p, 2.75, .36, .42, .36), { shadow: false });
    many(kit.box, std('#8a6340'), of('stall'), (o, p) => at(o, p, .45, 2, .9, 1)); many(roofShape(0), std('#fff', { side: THREE.DoubleSide }), of('stall'), (o, p) => at(o, p, 1.75, 2.5, .55, 1.8), { colors: (p, i) => ['#c4573f', '#e0b552', '#4f8a7c', '#d9d0bd'][i % 4] });
    for (const s of [-1, 1]) many(kit.box, std('#6b4a30'), of('stall'), (o, p) => at(o, p, 1.1, .1, 1.5, .1, s, .6));
    many(new THREE.CylinderGeometry(.4, .34, 1, 9), std('#8a5f3a'), of('barrel'), (o, p) => at(o, p, .45, 1, .95, 1)); many(kit.box, std('#a07a4e'), of('barrel'), (o, p) => at(o, p, .35, .8, .7, .8, .95, .2));
  }
  /** Флаги на столбах. Рисунок свой: просто две полосы. */
  function flags(spots) {
    const poles = many(kit.box, std('#5a4a3a'), spots, (o, [x, y, z]) => { o.position.set(x, y + 1.7, z); o.scale.set(.14, 3.4, .14); });
    const cloth = patch(std('#fff', { side: THREE.DoubleSide }), 'if(fract(vW.y*.8)<.28) diffuseColor.rgb=vec3(.93,.89,.78);', { vertex: 'transformed.z+=uSway*sin(uClock*3.+transformed.x*5.+wp.x)*.22*(transformed.x+.5);' });
    const sheets = many(new THREE.PlaneGeometry(1, 1, 8, 1), cloth, spots, (o, [x, y, z]) => { o.position.set(x + 1.05, y + 2.7, z); o.scale.set(2, 1.2, 1); }, { colors: (p, i) => p[3] || ['#35604f', '#8d3f38', '#3a5c86'][i % 3] });
    spots.forEach(([x, y, z], i) => kit.pieces.push({ kind: 'wall', x, y, z, size: .3, tall: 0, parts: [{ mesh: poles, i, role: 'bit' }, { mesh: sheets, i, role: 'bit' }] }));   // падают вместе со стеной
  }
  /** Дым из труб: частицы движутся в шейдере. Вызывается последним. */
  function smoke() {
    if (!smokes.length) return;
    const N = 9, pos = [], seed = []; smokes.slice(0, 26).forEach((p, k) => { for (let i = 0; i < N; i++) { pos.push(...p); seed.push(i / N + hash(k) * .1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uClock: shared.clock, uSize: { value: 700 } }, vertexShader: 'attribute float seed; uniform float uClock,uSize; varying float vA; void main(){ float k=fract(seed+uClock*.09); vec3 p=position+vec3(k*k*3.2+sin(k*7.+position.x)*.25,k*5.,k*k*-1.4); vA=smoothstep(0.,.12,k)*(1.-k)*.34; vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=(.5+k*1.9)*uSize/-v.z; }', fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(.92),vA*smoothstep(1.,.2,d)); }' });
    const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p);
  }
  return { stone, houses, trees, meadow, sea, canal, tower, props, flags, smoke };
}

/* ---------- Свет и время суток ---------- */
const MOODS = {           // небо, солнце, сила, [направление], небо сверху, отсвет земли, сила рассеянного света, огни
  day: ['#b9d6de', '#fff0d2', 3.1, [-.62, .95, .42], '#dcecff', '#8d7c58', 1.55, 0], morning: ['#cfdcd8', '#ffe2b4', 2.9, [-.9, .62, .3], '#dfe9f4', '#8f7a5a', 1.45, .1],
  dawn: ['#e6c3a8', '#ffb880', 2.7, [-.95, .4, .35], '#d6cfe4', '#8a6a5c', 1.35, .7], dusk: ['#e0a688', '#ffab70', 3.1, [.95, .55, .4], '#d8c8e2', '#94695a', 1.9, 1], night: ['#2c3f5e', '#b4ccf6', 2, [-.5, .9, .5], '#86a4d6', '#3a4a64', 2, 1.6],
  cave: ['#3a5566', '#d6f1f7', 1.9, [-.3, 1, .4], '#a8d6e4', '#3b5563', 1.6, 1],
};
const parsed = Object.fromEntries(Object.entries(MOODS).map(([k, [sky, sun, power, dir, up, down, fill, glow]]) => [k, { sky: new THREE.Color(sky), sun: new THREE.Color(sun), power, dir: new THREE.Vector3(...dir).normalize(), up: new THREE.Color(up), down: new THREE.Color(down), fill, glow }]));
/** Время суток по подписи года в хронологии. */
export const moodOf = text => /ночь|night/.test(text) ? 'night' : /рассвет|dawn/.test(text) ? 'dawn' : /закат|вечер|sunset|evening/.test(text) ? 'dusk' : /утро|morning/.test(text) ? 'morning' : 'day';
const now = { ...parsed.day, sky: parsed.day.sky.clone(), sun: parsed.day.sun.clone(), dir: parsed.day.dir.clone(), up: parsed.day.up.clone(), down: parsed.day.down.clone() };

/** Солнце одно на все карты: у каждого своя карта теней по 32 МБ, и на телефоне память кончалась бы после нескольких мест. */
const sun = new THREE.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .12; sun.shadow.radius = 3;
/** Чёткость теней. Менять до первого кадра. */
export const setShadow = size => sun.shadow.mapSize.set(size, size);
export function lights(scene) {
  const sky = new THREE.HemisphereLight();
  scene.background = new THREE.Color(); scene.fog = new THREE.Fog('#fff', 100, 500); scene.add(sky); return { sun, sky };
}
/** Каждый кадр: плавно ведёт свет к нужному времени суток и держит тени чёткими там, куда смотрит камера. */
export function daylight({ scene, sun, sky }, mood, dt, clock, camera, target) {
  if (sun.parent !== scene) scene.add(sun, sun.target);
  const to = parsed[mood], k = dt === Infinity ? 1 : 1 - Math.exp(-dt * 1.6), far = camera.position.distanceTo(target);
  for (const c of ['sky', 'sun', 'up', 'down', 'dir']) now[c].lerp(to[c], k); for (const n of ['power', 'fill', 'glow']) now[n] += (to[n] - now[n]) * k;
  scene.background.copy(now.sky); scene.fog.color.copy(now.sky); scene.fog.near = far * 1.15; scene.fog.far = far * 3.4 + 60;
  sun.color.copy(now.sun); sun.intensity = now.power; sky.color.copy(now.up); sky.groundColor.copy(now.down); sky.intensity = now.fill;
  const R = Math.min(170, Math.max(36, far * .78)), C = sun.shadow.camera, cell = R / 512, x = Math.round(target.x / cell) * cell, z = Math.round(target.z / cell) * cell;
  if (Math.abs(C.right - R) > R * .04) { Object.assign(C, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 460 }); C.updateProjectionMatrix(); }
  sun.target.position.set(x, 0, z); sun.position.copy(now.dir).normalize().multiplyScalar(230).add(sun.target.position);
  shared.clock.value = clock; shared.eye.value.set(target.x + (camera.position.x - target.x) * .3, target.z + (camera.position.z - target.z) * .3); windows.forEach(m => { m.emissiveIntensity = now.glow; }); lamps.forEach(m => { m.emissiveIntensity = now.glow * 1.6; });
}
