// Трава: густые пучки вокруг места, куда смотрит камера. Поле бесконечно только на вид: пучки переезжают за камерой, поэтому их число не растёт с размером карты.
// Высоту, цвет земли и густоту каждый пучок берёт из двух маленьких текстур карты, так что с землёй он сливается сам.
import * as THREE from 'three';
import { HASH, MEADOW, shared } from './scenery.js';

const half = THREE.DataUtils.toHalfFloat, fields = []; let share = 1;

/** Насколько земля зелёная и свободная: 0 голая, 1 луг. worn: вытоптанные места [x, z, радиус, x2, z2]. */
export function lushMap({ half: H, pave, places = {}, mood, sea, parent }, ground, colors, n, worn) {
  const m = n + 1, cell = H * 2 / n, raw = new Float32Array(m * m), out = new Float32Array(m * m); if (mood) return out;
  for (let j = 0, i = 0; j < m; j++) for (let k = 0; k < m; k++, i++) {
    const x = k * cell - H, z = j * cell - H, r = colors[i * 3], g = colors[i * 3 + 1], b = colors[i * 3 + 2], ratio = g / Math.max(r, .001);
    const { smoothstep } = THREE.MathUtils, straw = .8 * smoothstep(ratio, .66, .74) * (1 - smoothstep(b / Math.max(r, .001), .34, .43));   // зелёный луг или жёлтая сухая трава
    raw[i] = (ground[i] < .45 && (sea || !parent)) || pave?.(x, z) || b > g ? 0 : Math.max(smoothstep(ratio, .98, 1.06), straw);
  }
  const press = (x, z, r, x2, z2, deep) => {
    const dx = x2 - x, dz = z2 - z, l = dx * dx + dz * dz || 1, at = v => Math.round((v + H) / cell), [a, b, c, d] = [Math.min(x, x2) - r, Math.max(x, x2) + r, Math.min(z, z2) - r, Math.max(z, z2) + r].map(v => Math.min(n, Math.max(0, at(v))));
    for (let j = c; j <= d; j++) for (let k = a; k <= b; k++) { const px = k * cell - H, pz = j * cell - H, u = Math.min(1, Math.max(0, ((px - x) * dx + (pz - z) * dz) / l)); raw[j * m + k] *= 1 - deep * (1 - THREE.MathUtils.smoothstep(Math.hypot(px - x - dx * u, pz - z - dz * u), r * .45, r)); }
  };
  for (const [x, z, r, x2 = x, z2 = z] of worn) press(x, z, r, x2, z2, .9);
  for (const [x, z] of Object.values(places)) press(x, z, 5, x, z, .25);
  for (let j = 0; j < m; j++) for (let k = 0; k < m; k++) { let s = 0, w = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const y = j + b, x = k + a; if (y < 0 || x < 0 || y > n || x > n) continue; const q = a || b ? 1 : 3; s += raw[y * m + x] * q; w += q; } out[j * m + k] = s / w; }
  return out;
}

const texture = (data, size, format) => { const t = new THREE.DataTexture(data, size, size, format, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const rand = (a, b) => { const v = Math.sin(a * 91.7 + b * 47.3 + 1.9) * 24634.6345; return v - Math.floor(v); };

/** Пучок из изогнутых травинок. color.r: доля высоты, color.g: 1 у цветка. */
function tuft(blades, width, spread) {
  const pos = [], tip = [], idx = [];
  for (let i = 0; i < blades; i++) {
    const a = i * 2.4 + rand(i, 1), r = spread * Math.sqrt(rand(i, 2)), h = .55 + .45 * rand(i, 3), lean = .12 + .38 * rand(i, 4), bx = Math.sin(a) * r, bz = Math.cos(a) * r, sx = Math.cos(a + 1.1) * width, sz = -Math.sin(a + 1.1) * width, o = pos.length / 3;
    const at = (k, side) => { const w = side * (1 - k * .45); pos.push(bx + Math.sin(a) * lean * k * k * h + sx * w, k * h, bz + Math.cos(a) * lean * k * k * h + sz * w); tip.push(k * h, 0); };
    at(0, -1); at(0, 1); at(.55, -1); at(.55, 1); at(1, 0); idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4);
  }
  return { pos, tip, idx };
}
/** Полевой цветок: стебель и шесть лепестков. */
function flower() {
  const pos = [-.02, 0, 0, .02, 0, 0, 0, .8, 0, 0, .8, 0], tip = [0, 0, 0, 0, .8, 0, 1, 1], idx = [0, 1, 2];
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; for (const d of [-.46, .46]) { pos.push(Math.sin(a + d) * .12, .86, Math.cos(a + d) * .12); tip.push(1, 1); } idx.push(3, 4 + i * 2, 5 + i * 2); }
  return { pos, tip, idx };
}

function layer(shape, count, size, reach, tall, tone, maps, bloom) {
  const g = new THREE.InstancedBufferGeometry(), spot = new Float32Array(count * 4), side = Math.ceil(Math.sqrt(count));
  for (let i = 0; i < count; i++) { const k = i * 7919 % (side * side); spot.set([(k % side + rand(i, 5)) / side, (Math.floor(k / side) + rand(i, 6)) / side, rand(i, 7), rand(i, 8)], i * 4); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(shape.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(shape.pos.map((v, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('tip', new THREE.Float32BufferAttribute(shape.tip, 2)); g.setAttribute('spot', new THREE.InstancedBufferAttribute(spot, 4)); g.setIndex(shape.idx); g.instanceCount = count;
  const own = { uSize: { value: size }, uReach: { value: reach }, uTall: { value: tall }, uShow: { value: 1 }, uHalf: { value: maps.H }, uGrid: { value: maps.size }, uLand: { value: maps.land }, uHeight: { value: maps.height } };
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, own, { uClock: shared.clock, uSway: shared.sway, uEye: shared.eye });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 tip; attribute vec4 spot; varying vec3 vBase; varying vec3 vTip; uniform float uClock,uSway,uSize,uReach,uTall,uShow,uHalf,uGrid; uniform vec2 uEye; uniform sampler2D uLand,uHeight; ${HASH} ${MEADOW}
      vec2 landUv(vec2 p){ return (p/uHalf*.5+.5)*(uGrid-1.)/uGrid+.5/uGrid; }
      float landY(vec2 p){ return texture2D(uHeight,landUv(p)).r; }`)
      .replace('#include <beginnormal_vertex>', `
      vec2 at=uEye+(fract(spot.xy-uEye/uSize)-.5)*uSize; vec4 land=texture2D(uLand,landUv(at)); float lush=land.a, clump=vnoise(at*.21+5.), y0=landY(at);
      float grow=smoothstep(${bloom ? '.5,.8' : '.12,.62'},lush+(spot.z-.5)*.3)*(1.-smoothstep(uReach*.72,uReach,distance(at,uEye)+spot.w*uReach*.12))*uShow*step(max(abs(at.x),abs(at.y)),uHalf-.4);
      ${bloom ? 'grow*=step(.56,vnoise(at*.085+31.))*step(.3,clump);' : 'grow*=mix(.5,1.3,clump)*mix(.65,1.25,spot.w)*mix(.6,1.,smoothstep(.3,.9,lush));'}
      vec3 objectNormal=normalize(vec3(y0-landY(at+vec2(1.,0.)),1.,y0-landY(at+vec2(0.,1.))));`)
      .replace('#include <begin_vertex>', `
      float turn=spot.z*43.,cs=cos(turn),sn=sin(turn); vec3 transformed=position*uTall*grow; transformed.xz=mat2(cs,sn,-sn,cs)*transformed.xz;
      float gust=vnoise(at*.06-vec2(uClock*.55,uClock*.22)), lift=tip.x*tip.x*uTall*grow;
      transformed.xz+=uSway*lift*(vec2(.75,.3)*gust*gust+.1*vec2(sin(uClock*2.3+spot.z*30.+at.x),cos(uClock*1.9+spot.w*30.)));
      transformed+=vec3(at.x,y0-.04,at.y);
      vBase=meadow(land.rgb,at,lush); vTip=vec3(tip,spot.z);
      ${bloom ? 'float kind=vnoise(at*.05+17.)+spot.w*.16; vec3 petal=kind<.42?vec3(.95,.93,.86):kind<.6?vec3(.95,.72,.13):kind<.76?vec3(.5,.36,.75):vec3(.8,.17,.12); vBase=mix(vBase,petal,tip.y);' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBase; varying vec3 vTip;')
      .replace('#include <color_fragment>', `vec3 blade=vBase*mix(${tone[0]},${tone[1]},vTip.x)*(.86+.28*vTip.z); blade=mix(blade,blade*vec3(1.16,1.05,.7),vTip.x*step(.62,vTip.z)); diffuseColor.rgb=mix(blade,vBase*(.7+.4*vTip.x),vTip.y);`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize(vNormal);');
  };
  mat.customProgramCacheKey = () => 'grass' + !!bloom + tone;
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.userData = { full: count, own }; return mesh;
}

/** Засевает карту. Возвращает функцию кадра: far — расстояние камеры до цели. */
export function sow(scene, H, n, colors, height, lush) {
  const size = n + 1, land = new Uint16Array(size * size * 4), y = new Uint16Array(size * size); let green = 0;
  for (let i = 0; i < size * size; i++) { for (let k = 0; k < 3; k++) land[i * 4 + k] = half(colors[i * 3 + k]); land[i * 4 + 3] = half(lush[i]); y[i] = half(height[i]); green += lush[i]; }
  if (green < 60) return () => {};
  const maps = { H, size, land: texture(land, size, THREE.RGBAFormat), height: texture(y, size, THREE.RedFormat) };
  const near = layer(tuft(7, .035, .34), 11000, 58, 28, .95, ['.62', '1.4'], maps), wide = layer(tuft(5, .075, .5), 9500, 150, 74, 1.25, ['.7', '1.3'], maps), bloom = layer(flower(), 1900, 84, 41, .95, ['.6', '1.2'], maps, true);
  const all = [[near, 48, 72], [wide, 130, 190], [bloom, 60, 88]]; for (const [m] of all) { scene.add(m); fields.push(m); } thin();
  return far => { for (const [m, a, b] of all) { const k = 1 - THREE.MathUtils.smoothstep(far, a, b); m.visible = k > .02; m.userData.own.uShow.value = k; } };
}
const thin = () => { for (const m of fields) m.geometry.instanceCount = Math.round(m.userData.full * share); };
/** Доля травы от полной: на телефоне и слабом компьютере её меньше. */
export function setGrass(k) { share = k; thin(); }
