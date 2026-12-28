// Три карты и места на них. x: запад-восток, z: север-юг (юг со знаком плюс), h: высота над землёй.
// exact: сторона света или расстояние известны из источников; остальное расставлено приблизительно.
{
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const wave = (x, z) => Math.sin(x * .31 + z * .17) * .5 + Math.sin(x * .13 - z * .37 + 2) * .5;
  const fine = (x, z) => Math.sin(x * .83 + z * .41 + 1) * Math.sin(z * .71 - x * .29);

  /** Расстояние до берега: внутри контура больше нуля. */
  function inside(poly, x, z) {
    let d = Infinity, inn = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [ax, az] = poly[j], [bx, bz] = poly[i], dx = bx - ax, dz = bz - az;
      const k = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
      d = Math.min(d, Math.hypot(x - ax - dx * k, z - az - dz * k));
      if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) inn = !inn;
    }
    return inn ? d : -d;
  }
  const hill = (x, z, cx, cz, r, h) => h * Math.max(0, 1 - Math.hypot(x - cx, z - cz) / r) ** 1.5;
  const near = (x, z, line, w) => { let d = 99; for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], dx = b[0] - a[0], dz = b[1] - a[1], k = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); d = Math.min(d, Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k)); } return 1 - smooth(w * .5, w, d); };
  /** Места битв: вокруг них оставляем площадь, чтобы бой не шёл сквозь дома. */
  const ARENAS = new Set(window.STORY.split('\n').map(l => l.split('|')).filter(f => f[0] === 'E' && f[11]).map(f => f[5]));
  const room = (key, r) => ARENAS.has(key) ? Math.max(r, 7.5) : r;
  const blend = (c, hex, k) => c.lerp(blend.t.set(hex), clamp(k));

  /** Прямой кусок стены: тело, карниз и редкие опоры. dir: угол, под которым стена смотрит наружу. */
  function rampart(kit, x, z, w, h, d, y, dir, material) {
    const o = new kit.THREE.Object3D(), n = h > 6 ? Math.max(1, Math.round(w / 9)) : 0, m = new kit.THREE.InstancedMesh(kit.box, material, 1 + (n ? 2 + n : 0));
    const put = (i, u, yy, a, b, c) => { o.position.set(x + Math.cos(dir) * u, yy, z - Math.sin(dir) * u); o.rotation.y = dir; o.scale.set(a, b, c); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
    put(0, 0, y, w, h, d);
    if (n) { put(1, 0, y + h / 2 - .35, w + .02, .7, d + 1.2); put(2, 0, y - h / 2 + 1, w, 1.6, d + .5); for (let i = 0; i < n; i++) put(3 + i, ((i + .5) / n - .5) * w, y - .3, 1.3, h - 1.2, d + 1); }
    m.castShadow = m.receiveShadow = m.userData.wall = true; kit.scene.add(m);
    kit.pieces.push({ kind: 'wall', x, z, y: y - h / 2, size: Math.min(9, w), tall: h, long: [Math.cos(dir) * w, -Math.sin(dir) * w], parts: Array.from({ length: m.count }, (_, i) => ({ mesh: m, i, role: 'body' })) });
  }
  /** Кольцо стены из прямых блоков; у высоких стен есть карниз и опоры. */
  function ring(kit, cx, cz, r, h, thick, material, from = 0, to = Math.PI * 2, base) {
    const n = Math.max(10, Math.round(r * (to - from) / 1.6)), step = (to - from) / n, high = h > 6, m = new kit.THREE.InstancedMesh(kit.box, material, high ? n * 2 + Math.ceil(n / 5) : n * 2), o = new kit.THREE.Object3D(); let q = 0;
    const put = (a, r2, y, w, hh, d) => { o.position.set(cx + Math.sin(a) * r2, y, cz + Math.cos(a) * r2); o.rotation.y = a; o.scale.set(w, hh, d); o.updateMatrix(); m.setMatrixAt(q++, o.matrix); };
    for (let i = 0; i < n; i++) {
      const a = from + (i + .5) * step, y = base ?? kit.ground(cx + Math.sin(a) * r, cz + Math.cos(a) * r), w = r * step * 1.06, first = q;
      put(a, r, y + h / 2 - .4, w, h + .8, thick); put(a, r, y + h - h * .035, w, h * .07 + .06, high ? thick + 1.2 : thick * 1.25);
      if (high && i % 5 === 0) put(a, r, y + h / 2 - .7, 1.3, h - .6, thick + 1);
      kit.pieces.push({ kind: 'wall', x: cx + Math.sin(a) * r, z: cz + Math.cos(a) * r, y: y - .4, size: Math.max(w, thick), tall: h, parts: Array.from({ length: q - first }, (_, k) => ({ mesh: m, i: first + k, role: 'body' })) });
    }
    m.count = q; m.castShadow = m.receiveShadow = m.userData.wall = true; kit.scene.add(m);
  }
  const houses = (kit, spots) => kit.houses(spots), trees = (kit, spots, mix) => kit.trees(spots, mix);
  function cluster(kit, x, z, r, n, s) { return Array.from({ length: n }, () => { const a = kit.rnd() * 6.28, d = Math.sqrt(kit.rnd()) * r; return [x + Math.sin(a) * d, z + Math.cos(a) * d, s * (.8 + kit.rnd() * .5), kit.rnd() * 3]; }); }

  /* ---------- Мир ---------- */
  const mainland = [[2, -96], [16, -92], [27, -76], [30, -58], [37, -42], [32, -26], [25, -10], [33, 6], [46, 19], [57, 32], [63, 39], [49, 45], [40, 56], [26, 63], [8, 59], [-14, 66], [-44, 64], [-64, 54], [-77, 38], [-74, 22], [-56, 12], [-36, 8], [-26, -6], [-29, -30], [-22, -56], [-12, -82]];
  const lands = [mainland, [[52, 60], [64, 49], [82, 56], [91, 74], [74, 90], [54, 84], [46, 72]], [[-72, 86], [-30, 79], [18, 78], [52, 84], [98, 98], [96, 120], [-60, 120]], [[-122, -52], [-101, -32], [-93, 0], [-104, 30], [-122, 42]], [[104, 34], [110, 28], [117, 42], [113, 58], [106, 50]]];
  const isle = [[64, -66], [74, -68], [84, -56], [86, -38], [80, -20], [70, -10], [61, -14], [56, -30], [56, -52]];
  const world = {
    title: 'Мир', half: 120, view: [0, 4, 262, 0, 58],
    ground(x, z) {
      const rough = wave(x, z) * 2 + fine(x, z) * 1.1;
      const d = Math.max(inside(isle, x, z) + rough * .5, ...lands.map(p => inside(p, x, z) + rough));
      const h = d < 0 ? Math.max(-5, d * .7) : smooth(0, 5, d) * 1.5 + .15 * rough + .25;
      const range = hill(x, z, -40, 47, 26, 9) + hill(x, z, -16, 50, 20, 7) + hill(x, z, 8, -40, 34, 5) + hill(x, z, 74, 75, 17, 5) + hill(x, z, 20, 104, 40, 6);
      return h + (d > 0 ? range * smooth(0, 9, d) * (.72 + .28 * fine(x * .62 + 3, z * .62)) : 0);
    },
    paint(c, x, z, y) {
      c.set('#8fa568'); const isl = x > 52 && z < -4;
      if (!isl) blend(c, '#c9b277', smooth(-20, 45, z) * .9);
      blend(c, '#e6d6a5', 1 - smooth(.2, 1.1, y)); blend(c, '#9b8a74', smooth(4, 8, y)); blend(c, '#1f6070', smooth(.1, -2, y));
    },
    build(kit) {
      const M = kit.stone('#f1ead8', .3);
      for (const r of [4.8, 6.9, 8.6]) ring(kit, 71, -42, r, 1.3, .45, M);
      const towns = [[22, -9, 3, 26], [66, 58, 2, 12], [44, 47, 2.2, 14], [-38, 46, 1.4, 7], [32, 10, 2, 12], [110, 42, 2, 12]];
      houses(kit, towns.flatMap(([x, z, r, n]) => cluster(kit, x, z, r, n, .95)));
    },
  };

  /* ---------- Парадиз. 1 единица = 10 км. Центр стен: столица ---------- */
  const CX = 0, CZ = -20, shore = [[-20, -92], [14, -95], [45, -81], [64, -52], [68, -14], [60, 22], [48, 56], [30, 84], [4, 93], [-22, 89], [-42, 63], [-56, 30], [-66, -4], [-64, -46], [-47, -77]];
  const river = [[0, -23], [2, -8], [0, 5], [2, 12], [0, 18], [-1.5, 24], [0, 30], [4, 46], [-3, 64], [2, 96]];
  const northRivers = [[[-68, -30], [-50, -34], [-30, -40]], [[-64, -52], [-44, -56], [-22, -54]], [[-52, -76], [-34, -74], [-14, -68]]];
  const towns = [[0, -20, 4, 60, .9], ...[[0, -46.8], [26.8, -20], [0, 6.8], [-26.8, -20], [0, -59.8], [39.8, -20], [0, 19.8], [-39.8, -20], [0, 29.8], [49.8, -20], [0, -69.8], [-49.8, -20]].map(p => [...p, 1.2, 11, .6]), [9, 15, .9, 6, .55], [20, 0, .8, 5, .5], [-13, 10, .7, 4, .55], [20, 84, 1.8, 12, .7], [6, 9, .6, 3, .55], [-16, 4, 1, 6, .6]];
  const woods = [[39, 3, 4.5], [-17, 20, 4], [16, 20, 3.4], [-6, 6, 2.2], [9, 25, 1.6], [22, -2, 4], [18, 10, 2.5], [-30, -46, 6], [28, -56, 6], [46, 34, 9], [-40, 46, 9], [-22, 62, 9], [28, 60, 8]];
  const island = {
    title: 'Парадиз', half: 105, view: [-8, 6, 285, 0, 58],
    ground(x, z) {
      const d = inside(shore, x, z) + wave(x, z) * 2 + fine(x, z);
      if (d < 0) return Math.max(-5, d * .7);
      const r = Math.hypot(x - CX, z - CZ);
      let y = .4 + smooth(0, 6, d) * .9 + 2.4 * smooth(55, 0, r) + .22 * wave(x * 2, z * 2);
      y += (hill(x, z, 24, -2, 8, 3) + hill(x, z, 36, 64, 18, 7) + hill(x, z, -34, 72, 18, 6) + hill(x, z, 6, 23.4, 3, 1.3) + hill(x, z, -24, -78, 18, 6) + hill(x, z, 34, -74, 16, 6)) * (.78 + .22 * fine(x * .8, z * .8));
      return y;
    },
    paint(c, x, z, y) {
      const r = Math.hypot(x - CX, z - CZ);
      c.set(r < 25 ? '#a9b56f' : r < 38 ? '#94a964' : r < 48 ? '#829c5d' : '#738f5b');
      blend(c, '#8b7f6a', smooth(3.6, 6.5, y) * (r > 40 ? 1 : .5)); blend(c, '#e6d6a5', 1 - smooth(.3, 1.1, y));
      if (y > .2) blend(c, '#4c93a8', Math.max(near(x, z, river, .8), ...northRivers.map(l => near(x, z, l, .8))));
      blend(c, '#1f6070', smooth(.1, -2, y));
    },
    build(kit) {
      const M = kit.stone('#f1ead8', .3), S = [[25, 2.3], [38, 2.1], [48, 2.1]];
      for (const [r, h] of S) {
        ring(kit, CX, CZ, r, h, .7, M);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ring(kit, CX + Math.sin(a) * r, CZ + Math.cos(a) * r, 2.4, h, .5, M, a - Math.PI / 2, a + Math.PI / 2); }
      }
      houses(kit, towns.flatMap(([x, z, r, n, s]) => cluster(kit, x, z, r, n, s)));
      for (const l of [river, ...northRivers]) kit.canal(l, .42, { banks: false });
      trees(kit, woods.flatMap(([x, z, r]) => cluster(kit, x, z, r, Math.round(r * r * 5), 1.3)).filter(([x, z]) => !Object.values(island.places).some(p => Math.hypot(x - p[0], z - p[1]) < 2)));
      const wall = (x, z, w, h, d) => { const m = new kit.THREE.Mesh(kit.box, M); m.position.set(x, kit.ground(x, z) + h / 2, z); m.scale.set(w, h, d); m.castShadow = true; kit.scene.add(m); };
      wall(-8, 86, 16, 1.4, .5); wall(-7, 13, 1.1, 2.6, 1.1); wall(-6.2, 13.4, .8, 1.6, .8); wall(24, 6, 1.4, 1.8, 1.2); wall(9, -50, .9, 1.4, 1.3);
    },
  };

  /* ---------- Район у стены. Масштаб условный ----------
     side: куда выступает район (south, north, east). Внутри считаем в осях u (вдоль стены) и v (от стены наружу). */
  const R = 62, OFF = 30;
  const AXES = { south: [(x, z) => [x, z + OFF], (u, v) => [u, v - OFF], 0], north: [(x, z) => [-x, OFF - z], (u, v) => [-u, OFF - v], Math.PI], east: [(x, z) => [-z, x + OFF], (u, v) => [v - OFF, -u], Math.PI / 2] };
  function district({ title, parent, side, canal, hills = [], clear = [], signs, places, extra }) {
    const [toLocal, toWorld, turn] = AXES[side];
    const map = {
      title, parent, half: 105, view: side === 'east' ? [18, 6, 200, 0, 54] : [0, side === 'south' ? -18 : 12, 200, 0, 54], places, signs,
      ground(x, z) {
        const [u, v] = toLocal(x, z), out = v < 0 ? smooth(4, 40, -v) : smooth(R + 4, R + 40, Math.hypot(u, v));
        return .6 + out * (wave(x, z) * 1.1 + 1) + hills.reduce((y, [a, b, r, h]) => y + hill(u, v, a, b, r, h), 0);
      },
      paint(c, x, z, y) {
        const [u, v] = toLocal(x, z), inn = v > 0 && Math.hypot(u, v) < R;
        c.set(inn ? '#b9ae92' : '#86a05f'); if (!inn && y < 5) fields(c, u, v); blend(c, '#8b7f6a', smooth(6, 11, y));
        if (Math.abs(u) < 2.6 || (inn && Math.abs(v - 35) < 2)) c.set('#d6c79f');
        if (inn && Math.abs(u) > 3 && Math.abs(v - 35) > 3) blend(c, '#8d9a62', smooth(.35, .8, fine(u * .5, v * .5)) * .75);
      },
      pave(x, z) { const [u, v] = toLocal(x, z); return v > -1 && Math.hypot(u, v) < R && !(Math.abs(u) > 3 && Math.abs(v - 35) > 3 && fine(u * .5, v * .5) > .45) ? 1 : 0; },
      build(kit) {
        const M = kit.stone('#eae1cb'), H = 10, spots = [];
        const block = (u, v, w, h, d, y) => { const [x, z] = toWorld(u, v); rampart(kit, x, z, w, h, d, y, turn, M); };
        for (const s of [-1, 1]) { block(s * 57.5, 0, 95, H + 1, 3, H / 2); block(s * 7, 0, 6, H + 1, 3, H / 2); }   // куски у ворот отдельно: их ломает Бронированный
        const gap = 4 / R, [cx, cz] = toWorld(0, 0); ring(kit, cx, cz, R, H, 2.6, M, turn - Math.PI / 2, turn - gap, .6); ring(kit, cx, cz, R, H, 2.6, M, turn + gap, turn + Math.PI / 2, .6);
        block(0, 0, 9, 3.4, 3.2, 9); block(0, R, 9, 3.4, 3.2, 9);
        const free = Object.entries(places).filter(([, p]) => !(p[3]?.h > 8)).map(([k, p]) => [p[0], p[1], room(k, clear.includes(k) ? 8 : 5.5)]);
        const spire = [[-10, 44], [44, 24], [-34, 40]].filter(([u, v]) => !(canal && near(u, v, canal, 10) > .05)).map(p => toWorld(...p)).find(([x, z]) => !free.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + 3));
        if (spire) free.push([...spire, 4.5]);
        for (let u = -58; u <= 58; u += 4.1) for (let v = 5; v < 60; v += 4.6) {
          const a = u + (kit.rnd() - .5) * 1.3, b = v + (kit.rnd() - .5) * 1.3, [x, z] = toWorld(a, b);
          if (Math.hypot(a, b) > R - 5 || Math.abs(a) < 4.4 || Math.abs(b - 35) < 4 || (canal && near(a, b, canal, 7) > .05) || free.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r) || kit.rnd() < .05) continue;
          spots.push([x, z, 2.3 + kit.rnd() * .7, kit.rnd() < .5 ? 0 : Math.PI / 2]);
        }
        houses(kit, spots);
        if (canal) kit.canal(canal.map(p => toWorld(...p)), 2.1, { bridges: [.12, .59, .8] });
        const open = (x, z, r) => !free.some(([px, pz, q]) => Math.hypot(x - px, z - pz) < q + r - 5), bits = [];
        for (let v = 5; v < 58; v += 7.5) for (const s of [-1, 1]) { const [x, z] = toWorld(s * 3.6, v); bits.push([x, z, turn, 'lamp']); }
        for (let u = -48; u < 49; u += 8) { const [x, z] = toWorld(u, 32.4); if (Math.abs(u) > 5 && !(canal && near(u, 35, canal, 9) > .05)) bits.push([x, z, turn, 'lamp']); }
        for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, v = 8 + i * 1.9, [x, z] = toWorld(s * 3.7, v + 1.6); if (open(x, z, 2)) bits.push([x, z, turn + Math.PI / 2 * s, i % 3 ? 'barrel' : 'stall']); }
        kit.props(bits);
        const flag = (u, v) => { const [x, z] = toWorld(u, v); return [x, 10.9, z]; }; kit.flags([flag(-6, 0), flag(6, 0), flag(-6, R - .4), flag(6, R - .4), flag(-34, 0), flag(34, 0)]);
        if (spire) kit.tower(...spire, .9);
        const wood = [];
        for (let i = 0; i < 1500 && wood.length < 420; i++) {
          const x = (kit.rnd() - .5) * 204, z = (kit.rnd() - .5) * 204, [u, v] = toLocal(x, z), out = v < 0 ? -v > 8 && Math.abs(u) > 26 + kit.rnd() * 20 : Math.hypot(u, v) > R + 9 && Math.abs(u) > 7;
          if (out && !free.some(([px, pz]) => Math.hypot(x - px, z - pz) < 7)) wood.push([x, z, 2 + kit.rnd() * 1.6]);
        }
        trees(kit, wood); extra?.(kit);
      },
    };
    return map;
  }
  /** Лоскутные поля за стенами. */
  function fields(c, u, v) {
    const a = u * .96 + v * .28, b = v * .96 - u * .28, i = Math.floor(a / 15), j = Math.floor(b / 10), q = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1; if (q > .62) return;
    blend(c, ['#c9b45f', '#a8b25a', '#7f9b4e', '#b59a5c'][Math.floor(q * 97) % 4], .8); if (Math.floor(a / 1.9) % 2) c.offsetHSL(0, 0, -.035);
  }
  const CANAL = [[30, 1], [31, 22], [27, 40], [29, 53]];

  const top = 11.5;
  world.places = {
    'world-paradis': [71, -42, 'Парадиз', { big: 1, exact: 1 }], borderline: [64, -13, 'Граница у моря'], 'paradis-port': [74, -14, 'Порт Парадиза'],
    liberio: [22, -9, 'Либерио', { big: 1 }], 'liberio-harbor': [27, -7, 'Порт Либерио'], 'marley-coast': [34, 7, 'Побережье Марлии'],
    odiha: [44, 48, 'Одиха'], 'fort-salta': [-38, 46, 'Форт Сальта', { big: 1 }], 'fort-slava': [66, 57, 'Форт Слава'], 'slava-bay': [73, 47, 'Залив у форта Слава'],
    paths: [96, -80, 'Пути (вне пространства)', { h: 14 }],
  };
  world.signs = [[-6, 6, 'МАРЛИЯ'], [110, 42, 'Хидзуру'], [30, 104, 'Южный материк'], [70, 72, 'Ближний Восток']];
  island.places = {
    mitras: [0, -20, 'Митра', { big: 1, exact: 1 }], orvud: [0, -47, 'Орвуд', { exact: 1 }], stohess: [27, -20, 'Стохес', { exact: 1 }], ehrmich: [0, 7, 'Эрмих', { exact: 1 }],
    karanes: [40, -20, 'Каранес', { exact: 1 }], trost: [0, 20, 'Трост', { big: 1, exact: 1 }], shiganshina: [0, 30, 'Шиганшина', { big: 1, exact: 1 }],
    'maria-south': [2, 46, 'Земли к югу от стен'], 'maria-land': [7, 21.5, 'Земли между Марией и Розой'], borderline: [-8, 87, 'Граница у моря'], 'world-paradis': [6, 90, 'Южный берег'], 'paradis-port': [20, 85, 'Порт Парадиза'],
    'reiss-chapel': [9, -50, 'Часовня Рейссов'], 'mp-compound': [29, -30, 'База Внутренней полиции'], 'refugee-camp': [-3, 13, 'Лагерь беженцев'], 'forest-grisha': [-6, 6, 'Лес у лагеря'],
    'training-104': [-16, 4, 'Учебный лагерь 104-го'], 'training-109': [-20, -2, 'Учебный лагерь 109-го'], 'sc-castle': [24, 6, 'Старый замок Разведкорпуса'], cabin: [18, 10, 'Хижина отряда Леви'],
    'right-flank': [43, -9, 'Правый фланг'], 'forest-57': [39, 3, 'Лес гигантских деревьев'], 'base-104': [14, 6, 'Изолированная база 104-го'], dauper: [20, 0, 'Даупер'], ragako: [9, 15, 'Рагако'],
    utgard: [-7, 13, 'Замок Утгард'], 'rose-wall-utgard': [-10, 16.5, 'Стена Роза у Утгарда', { h: 2 }], 'forest-clash': [-17, 20, 'Лес, где прятали Эрена'], 'plain-clash': [-9, 23.5, 'Равнина у Стены Роза'],
    'mountain-foot': [6, 23.5, 'Подножие гор'], 'north-yard': [0, 27, 'Поле у внутренних ворот'], 'hq-shig': [.6, 30.6, 'Штаб в Шиганшине'], 'mil-prison': [5, 13, 'Военная тюрьма'],
    'blouse-farm': [-13, 10, 'Ферма Браусов'], restaurant: [6, 9, 'Ресторан Николо'], 'forest-zeke': [16, 20, 'Лес, где держали Зика'], 'forest-camp-854': [9, 25, 'Лагерь союза в лесу'], paths: [74, -84, 'Пути (вне пространства)', { h: 14 }],
  };
  island.signs = [[0, -59.8, 'Утопия'], [-39.8, -20, 'Кролва'], [-26.8, -20, 'Яркел'], [17, -37, 'Стена Сина', 3], [27, -47, 'Стена Роза', 3], [35, -53, 'Стена Мария', 3]];
  const city = district({
    title: 'Шиганшина', parent: 'shiganshina', side: 'south', canal: CANAL, hills: [[-80, -62, 40, 15], [82, -60, 34, 12]], clear: ['colossus-start'],
    signs: [[0, -62, 'к Тросту, север'], [0, 58, 'к морю, юг']],
    places: {
      shiganshina: [0, 5, 'Шиганшина', { exact: 1 }], 'district-centre': [-3, 4, 'Центр района'], 'outer-gate': [0, 32, 'Внешние ворота', { big: 1, exact: 1, h: top }], 'inner-gate': [0, -30, 'Внутренние ворота', { big: 1, exact: 1, h: top }],
      'north-yard': [0, -46, 'Поле с лошадьми'], 'beast-line': [6, -88, 'Линия Звероподобного'], 'beast-flank': [-34, -74, 'Фланг титанов'], 'wall-top-n': [14, -30, 'Стена Мария', { h: top }],
      'wall-camp': [-42, -30, 'Стоянка воинов на стене', { h: top }], 'wall-hide': [-13, -30, 'Тайник Райнера', { h: 6 }], 'wall-top-eren': [-24, -30, 'Эрен на стене', { h: top }],
      'reiner-down': [12, -2, 'Где упал Бронированный'], well: [18, 5, 'Колодец'], 'colossus-start': [22, 15, 'Взрыв Колосса'], 'colossus-end': [8, -20, 'Где пал Колосс'],
      rooftop: [-13, -11, 'Крыша', { h: 4 }], 'yeager-house': [-22, 15, 'Дом Йегеров'], 'abandoned-home': [-30, -4, 'Пустой дом'], 'hq-shig': [15, 24, 'Штаб в Шиганшине'],
    },
  });
  window.MAPS = { world, island, city };
  window.MAP_TOOLS = { clamp, smooth, wave, fine, inside, hill, near, blend, ring, houses, trees, cluster, rampart, room, district, CANAL, top, setup(THREE) { blend.t = new THREE.Color(); } };
}
