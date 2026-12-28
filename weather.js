// Погода: дождь, туман и снег в отдельных сценах. Это настроение для карты, а не сведения из манги (кроме зимы при очистке Стены Мария).
import * as THREE from 'three';

const TABLE = {
  rain: ['scouts-return-845', 'eren-eaten', 'marco-death', 'squad-levi-death', 'nick-murder', 'dimo-death', 'eren-jailed', 'zackly-death'],
  fog: ['maria-reclaim', 'exp57-out', 'forest-guard', 'ragako-empty', 'night-march', 'pieck-spots', 'arrival'],
  snow: ['maria-cleared'],
};
const BY_ID = Object.fromEntries(Object.entries(TABLE).flatMap(([kind, ids]) => ids.map(id => [id, kind])));
/** Погода шага: по любой из его записей. */
export const weatherOf = items => items.reduce((found, i) => found || BY_ID[i.id], '') || 'clear';

const rand = (a, b = 0) => { const v = Math.sin(a * 12.9 + b * 78.2 + 9.1) * 43758.5453; return v - Math.floor(v); };
/** Капли и хлопья летают в кубе вокруг того места, куда смотрит камера. Движение считает видеокарта. */
function drops(n, streak) {
  const pos = [], tip = [];
  for (let i = 0; i < n; i++) for (let v = 0; v < (streak ? 2 : 1); v++) { pos.push(rand(i, 1) - .5, rand(i, 2), rand(i, 3) - .5); tip.push(v); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('tip', new THREE.Float32BufferAttribute(tip, 1));
  const uniforms = { uClock: { value: 0 }, uAt: { value: new THREE.Vector3() }, uWide: { value: 80 }, uAlpha: { value: 0 }, uDot: { value: 3 } };
  const fall = streak ? 'float y=fract(position.y-uClock*1.1)*uWide*.6; vec3 p=uAt+vec3(position.x*uWide+y*.08,y+tip*uWide*.022,position.z*uWide);'
    : 'float y=fract(position.y-uClock*.07)*uWide*.6; vec3 p=uAt+vec3(position.x*uWide+sin(uClock*.8+position.y*40.)*.8,y,position.z*uWide+cos(uClock*.6+position.x*40.)*.8);';
  const m = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false,
    vertexShader: `attribute float tip; uniform float uClock,uWide,uDot; uniform vec3 uAt; void main(){ ${fall} gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); gl_PointSize=uDot; }`,
    fragmentShader: streak ? 'uniform float uAlpha; void main(){ gl_FragColor=vec4(.82,.88,.95,uAlpha); }' : 'uniform float uAlpha; void main(){ if(length(gl_PointCoord-.5)>.5) discard; gl_FragColor=vec4(1.,1.,1.,uAlpha); }' });
  const mesh = streak ? new THREE.LineSegments(g, m) : new THREE.Points(g, m); mesh.frustumCulled = false; mesh.visible = false;
  return { mesh, uniforms };
}

const grey = new THREE.Color('#8d9a9c');
/** amount: доля капель (на телефоне меньше). Возвращает функцию кадра; звать после daylight(), который ставит свет и туман заново. */
export function createWeather(amount = 1) {
  const rain = drops(Math.round(1600 * amount), true), snow = drops(Math.round(1200 * amount), false), level = { rain: 0, fog: 0, snow: 0 };
  return function draw(kind, { scene, sun }, dt, clock, camera, target, ratio) {
    const k = dt === Infinity ? 1 : 1 - Math.exp(-dt * 1.2);
    for (const name in level) level[name] += ((kind === name) - level[name]) * k;
    const far = camera.position.distanceTo(target), wide = Math.min(220, Math.max(46, far * 1.1));
    for (const [fx, name, alpha] of [[rain, 'rain', .5], [snow, 'snow', .85]]) {
      if (fx.mesh.parent !== scene) scene.add(fx.mesh);
      fx.mesh.visible = level[name] > .03; const u = fx.uniforms; u.uAlpha.value = level[name] * alpha; u.uClock.value = clock; u.uWide.value = wide; u.uDot.value = 3 * ratio; u.uAt.value.set(target.x, 0, target.z);
    }
    const dull = Math.min(1, level.rain + level.fog * .8 + level.snow * .5);
    if (dull < .01) return;
    scene.background.lerp(grey, dull * .55); scene.fog.color.copy(scene.background);
    scene.fog.near *= 1 - level.fog * .5 - level.rain * .15; scene.fog.far *= 1 - level.fog * .5 - level.rain * .2 - level.snow * .15;
    sun.intensity *= 1 - level.rain * .4 - level.fog * .3 - level.snow * .15;
  };
}
