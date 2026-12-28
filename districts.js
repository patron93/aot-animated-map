// Крупные карты битв. Формат мест тот же, что в maps.js. parent: место на карте острова или мира, где это находится.
// Масштаб и точные точки условны: из источников известны стороны света и порядок событий.
{
  const { smooth, wave, fine, inside, hill, near, blend, ring, houses, trees, cluster, rampart, room, district, CANAL, top } = window.MAP_TOOLS;
  const MASONRY = new Set(['#d8cdb8', '#d8cba9', '#cfc6b2', '#e6dcc4', '#8f8a7e']);
  const solid = (kit, color, [w, h, d], [x, y, z], turn = 0) => { const m = new kit.THREE.Mesh(kit.box, MASONRY.has(color) ? kit.stone(color, .8) : kit.mat(color)); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.y = turn; m.castShadow = m.receiveShadow = true; kit.scene.add(m); ruin(kit, m, Math.max(w, d), h); return m; };
  /** Постройка, которая может рухнуть. */
  const ruin = (kit, mesh, size, tall) => { const { x, y, z } = mesh.position; kit.pieces.push({ kind: 'solid', x, z, y: y - tall / 2, size: Math.min(size, 10), tall, parts: [{ mesh, role: 'body' }] }); };
  const away = (places, r) => ([x, z]) => !Object.entries(places).some(([k, p]) => !(p[3]?.h > 8) && Math.hypot(x - p[0], z - p[1]) < room(k, r));

  /* ---------- Трост ---------- */
  window.MAPS.trost = district({
    title: 'Трост', parent: 'trost', side: 'south', canal: CANAL.map(([u, v]) => [-u, v]), hills: [[78, -66, 34, 9]],
    signs: [[0, -66, 'к Эрмиху, север'], [0, 60, 'к Шиганшине, юг']],
    places: {
      't-south-gate': [0, 32, 'Южные ворота, пролом', { big: 1, exact: 1, h: top }], 't-north-gate': [0, -30, 'Северные ворота', { big: 1, exact: 1, h: top }],
      't-south-in': [0, 23, 'Площадь у пролома'], 't-vanguard': [10, 17, 'Передовая Гарнизона'], 't-middle': [14, 3, 'Средняя линия'], 't-north-in': [-2, -21, 'Улица у северных ворот'],
      't-roofs34': [-12, 13, 'Крыши 34-го отряда'], 't-fall': [-16, -2, 'Где упала Микаса'], 't-depot': [20, -14, 'Склад с газом'], 't-square': [-22, -20, 'Где окружили Эрена'],
      't-wall-n': [18, -30, 'Стена Роза, штаб Пиксиса', { h: top }], 't-camp': [4, -48, 'Сбор за воротами'], 't-boulder': [36, 8, 'Валун'], 't-lure': [-46, -18, 'Дальний угол, приманка'], 't-marco': [-40, 2, 'Крыша, где погиб Марко'],
    },
    extra(kit) { const m = new kit.THREE.Mesh(new kit.THREE.IcosahedronGeometry(3.4, 0), kit.mat('#8d877b')); m.position.set(41, 3, 5); m.castShadow = true; kit.scene.add(m); kit.boulder = m; },
  });

  /* ---------- Либерио ---------- */
  const zone = [-62, 22, -34, 40];                              // гетто: запад, восток, север, юг
  const coast = [[-140, -140], [70, -140], [62, -90], [66, -50], [56, -20], [60, 0], [54, 26], [62, 60], [56, 140], [-140, 140]];
  const liberioPlaces = {
    'l-stage': [-20, -8, 'Сцена', { big: 1 }], 'l-basement': [-32, -14, 'Подвал за сценой'], 'l-plaza': [-18, 8, 'Площадь'], 'l-pit': [-50, 12, 'Яма-ловушка'], 'l-roofs': [-6, -24, 'Крыши над площадью'],
    'l-hideout': [4, 24, 'Дом, где засел Магат'], 'l-hospital': [-48, -26, 'Госпиталь'], 'l-gate': [22, 4, 'Ворота гетто'], 'l-beast': [6, 4, 'Где стоял Звероподобный'], 'l-cart': [-34, 24, 'Где упал Грузовой'],
    'l-harbor': [57, 6, 'Порт', { big: 1 }], 'l-air-in': [-90, -60, 'Дирижабль на подходе', { h: 24 }], 'l-air': [-22, 20, 'Дирижабль над гетто', { h: 20 }], 'l-air-out': [92, -60, 'Дирижабль уходит к морю', { h: 26 }],
  };
  window.MAPS.liberio = {
    title: 'Либерио', parent: 'liberio', half: 105, view: [0, 2, 205, 0, 54], sea: true, places: liberioPlaces, signs: [[-20, -44, 'Гетто Либерио'], [40, -40, 'Город'], [86, -20, 'Море']],
    ground(x, z) { const d = inside(coast, x, z) + wave(x, z); return d < 0 ? Math.max(-5, d * .8) : .5 + smooth(0, 6, d) * .7; },
    paint(c, x, z, y) {
      c.set('#b9ae90'); if (x < -68 || Math.abs(z) > 62) blend(c, '#a9ac72', .9);
      if (Math.abs(z - 4) < 2 && x > -62 && x < 56) c.set('#d6c79f');
      if (Math.hypot(x + 18, (z - 4) * 1.1) < 15) c.set('#d9cdb0');
      blend(c, '#1f6070', smooth(.2, -2, y));
    },
    pave: (x, z) => x > -66 && Math.abs(z) < 61 && inside(coast, x, z) > 3 ? 1 : 0,
    build(kit) {
      const [x0, x1, z0, z1] = zone, W = '#d8cdb8', far = away(liberioPlaces, 5.5), spots = [];
      solid(kit, W, [x1 - x0, 4, 1.4], [(x0 + x1) / 2, 2.4, z0]); solid(kit, W, [x1 - x0, 4, 1.4], [(x0 + x1) / 2, 2.4, z1]); solid(kit, W, [1.4, 4, z1 - z0], [x0, 2.4, (z0 + z1) / 2]);
      solid(kit, W, [1.4, 4, 34], [x1, 2.4, -17]); solid(kit, W, [1.4, 4, 32], [x1, 2.4, 24]);
      for (let x = -66; x < 54; x += 4.4) for (let z = -58; z < 60; z += 4.8) {
        const p = [x + (kit.rnd() - .5) * 1.4, z + (kit.rnd() - .5) * 1.4];
        if (!far(p) || Math.hypot(p[0] + 18, (p[1] - 4) * 1.1) < 17 || Math.abs(p[1] - 4) < 4.4 || Math.abs(p[0] - x0) < 3 || Math.abs(p[0] - x1) < 3 || Math.abs(p[1] - z0) < 3 || Math.abs(p[1] - z1) < 3 || kit.ground(...p) < .9 || kit.rnd() < .1) continue;
        spots.push([...p, 2.4 + kit.rnd() * .9, kit.rnd() < .5 ? 0 : Math.PI / 2]);
      }
      houses(kit, spots);
      solid(kit, '#8a5b3c', [10, 1.2, 4], [-20, 1.4, -12]); solid(kit, '#a8382f', [10, 5, .6], [-20, 4, -14.4]);
      for (const z of [-8, 6, 20]) solid(kit, '#8f8a7e', [20, 1, 2.6], [66, .6, z]);
      for (const [x, z] of [[76, -2], [80, 13], [74, 27], [92, 4], [94, 24]]) { solid(kit, '#59646e', [2.4, 1.6, 8], [x, .7, z]); solid(kit, '#d9d6cc', [1.4, 1.6, 2.6], [x, 2.2, z]); }
    },
  };

  /* ---------- Стохес ---------- */
  window.MAPS.stohess = district({
    title: 'Стохес', parent: 'stohess', side: 'east', canal: CANAL, hills: [[60, -64, 34, 9]],
    signs: [[-64, 6, 'к столице, запад'], [58, 0, 'к Каранесу, восток']],
    places: {
      's-street': [22, 6, 'Улица, где встретились друзья'], 's-passage': [12, 14, 'Вход в подземный ход'], 's-tunnel': [0, 20, 'Подземный ход'], 's-church': [-6, 7, 'Церковь Стен'],
      's-field': [-14, 24, 'Открытое место'], 's-wall': [-25, 14, 'У подножия Стены Сина'], 's-walltop': [-30, 20, 'Пролом в Стене Сина', { h: top }],
    },
    extra(kit) { solid(kit, '#e6dcc4', [5, 6, 3.4], [-6, 3.4, 3]); solid(kit, '#a5583f', [1.8, 10, 1.8], [-9.6, 5, 3]); solid(kit, '#3a4a44', [3.4, 1.6, 3], [12, 1.2, 10.6]); },
  });

  /* ---------- Замок Утгард ---------- */
  const utgardPlaces = {
    'u-tower': [0, -6, 'Верх башни', { h: 13.4, big: 1 }], 'u-door': [0, 1, 'Дверь башни'], 'u-yard': [10, 6, 'Двор замка'], 'u-gate': [16, 18, 'Пролом в ограде'], 'u-field': [30, 48, 'Поле перед замком'],
    'u-wall': [-34, 78, 'Стена Роза', { h: 11 }], 'u-dawn': [84, 10, 'Откуда пришёл отряд Ханджи'], 'u-west': [-76, 24, 'Откуда пришла группа Конни'],
  };
  window.MAPS.utgard = {
    title: 'Замок Утгард', parent: 'utgard', half: 105, view: [0, 14, 200, 0, 54], places: utgardPlaces, signs: [[0, 88, 'земли Стены Мария, юг']],
    ground: (x, z) => .8 + wave(x, z) * .6 + hill(x, z, 2, 0, 44, 3.4) * (1 - smooth(60, 74, z)) + hill(x, z, -70, -70, 40, 12) + hill(x, z, 76, -76, 36, 10),
    paint(c, x, z, y) { c.set('#7f9a5a'); blend(c, '#8b7f6a', smooth(6, 10, y)); blend(c, '#cdbb91', near(x, z, [[-105, 30], [-40, 26], [16, 20], [60, 14], [105, 8]], 2.6)); },
    build(kit) {
      const S = '#cfc6b2', y = kit.ground(0, -6) - 1, R = 18, at = k => { const a = k * Math.PI * 2 / 5 + .2; return [4 + Math.sin(a) * R, 2 + Math.cos(a) * R]; };
      rampart(kit, 0, 78, 210, 11, 3, 5.5, 0, kit.stone('#eae1cb'));
      const tower = (x, z, r, h) => { const m = new kit.THREE.Mesh(new kit.THREE.CylinderGeometry(r, r * 1.08, h, 14), kit.stone(S, .8)); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; kit.scene.add(m); ruin(kit, m, r * 2, h); };
      tower(0, -6, 4.2, 14.2); tower(9, -9, 2.2, 10); solid(kit, S, [6, 1, 1.6], [5, y + 8, -7.6], -.3); solid(kit, '#8a6a48', [4, 2, 3], [14, y + 1.6, -3]);
      for (let k = 0; k < 5; k++) { const a = at(k), b = at(k + 1), broken = k === 0 || k === 3, n = 6; for (let i = 0; i < n; i++) { if (broken && i > 1 && i < 4) continue; const q = (i + .5) / n; solid(kit, S, [Math.hypot(b[0] - a[0], b[1] - a[1]) / n + .2, 4.6 - (i % 2) * .7, 1.5], [a[0] + (b[0] - a[0]) * q, y + 2, a[1] + (b[1] - a[1]) * q], -Math.atan2(b[1] - a[1], b[0] - a[0])); } }
      trees(kit, [[-60, -20, 26], [56, -34, 26], [-40, 52, 14], [70, 52, 18], [0, -74, 22]].flatMap(([x, z, r]) => cluster(kit, x, z, r, r * 7, 2.6)).filter(([x, z]) => z < 70 && Math.hypot(x, z) > 30).filter(away(utgardPlaces, 7)));
    },
  };

  /* ---------- Орвуд ---------- */
  window.MAPS.orvud = district({
    title: 'Орвуд', parent: 'orvud', side: 'north', canal: CANAL, hills: [[70, 90, 30, 9]],
    signs: [[0, 60, 'к столице, юг']],
    places: {
      'o-approach': [6, -92, 'Откуда полз титан Рода'], 'o-outer': [2, -46, 'Перед стеной Орвуда', { big: 1 }], 'o-wall': [14, -30.4, 'Стена: пушки и порох', { h: top }], 'o-eren': [-16, -29.9, 'Где ждал Эрен', { h: top }],
      'o-street': [7, -14, 'Улица за стеной'],
    },
  });

  /* ---------- Форт Слава ---------- */
  const slavaShore = [[-140, -140], [70, -140], [64, -70], [56, -36], [62, -10], [50, 14], [30, 34], [22, 60], [30, 140], [-140, 140]];
  const slavaPlaces = {
    'f-trench': [-72, 8, 'Окопы Марлии'], 'f-rail': [-24, 10, 'Рельсы бронепоезда'], 'f-outpost': [-8, -2, 'Передовая защитников'], 'f-wall': [10, -16, 'Стена форта'], 'f-fort': [30, -24, 'Форт Слава', { big: 1 }],
    'f-hill': [42, -6, 'Склон над гаванью'], 'f-bay': [82, 34, 'Гавань с флотом'], 'f-air-in': [-92, -76, 'Дирижабль Марлии', { h: 26 }], 'f-drop': [24, -40, 'Сброс десанта', { h: 24 }],
  };
  window.MAPS.slava = {
    title: 'Форт Слава', parent: 'fort-slava', half: 105, view: [0, 0, 205, 0, 54], sea: true, places: slavaPlaces, signs: [[74, 66, 'Море']],
    ground(x, z) { const d = inside(slavaShore, x, z) + wave(x, z) * 1.5; return d < 0 ? Math.max(-5, d * .8) : .6 + smooth(0, 5, d) * .8 + .3 * wave(x, z) + 8 * (1 - smooth(14, 40, Math.hypot(x - 28, z + 24))) * smooth(0, 10, d); },
    paint(c, x, z, y) {
      c.set('#c2ac78'); blend(c, '#a48e63', smooth(3, 8, y)); blend(c, '#1f6070', smooth(.2, -2, y));
      blend(c, '#6b5638', Math.max(near(x, z, [[-78, -60], [-74, -20], [-78, 20], [-72, 60]], 2), near(x, z, [[-62, -50], [-60, -10], [-64, 30], [-58, 56]], 2)));
      blend(c, '#4b4640', near(x, z, [[-30, 105], [-24, 40], [-24, 10], [-20, -40], [-30, -105]], 1.8));
    },
    build(kit) {
      const W = '#d8cba9', y = 8.4; ring(kit, 30, -24, 15, 4.4, 1.6, kit.stone(W, .8)); solid(kit, W, [12, 6, 8], [32, y + 2, -28]); solid(kit, W, [5, 9, 5], [38, y + 3, -20]);
      for (let k = 0; k < 6; k++) solid(kit, '#4b4640', [.9, 1, 4], [18 + k * 4.6, y + 4.4, -11.4 + Math.abs(k - 2.5) * -.8], .1 * (k - 2.5));
      for (const [x, z] of [[-24, 24], [-24, 31], [-25, 38]]) solid(kit, '#59646e', [3, 2.8, 6], [x, 2.4, z]);
      for (const [x, z] of [[74, 26], [84, 40], [92, 22], [66, 46], [90, 56]]) { solid(kit, '#59646e', [2.4, 1.6, 9], [x, .7, z], .5); solid(kit, '#d9d6cc', [1.4, 1.8, 2.6], [x, 2.2, z], .5); }
      for (const z of [-18, 18]) solid(kit, '#7d5637', [4, 1.4, 5], [-8, 1.6, z]);
    },
  };

  /* ---------- Порт Парадиза ---------- */
  const portShore = [[-140, -140], [140, -140], [140, 22], [70, 30], [30, 26], [-10, 28], [-60, 24], [-140, 34]];
  const portPlaces = {
    'p-forest': [-62, -62, 'Лес, где собрался союз'], 'p-house': [-20, 6, 'Здание над гаванью'], 'p-hangar': [38, 8, 'Летающая лодка'], 'p-yard': [6, 8, 'Двор порта', { big: 1 }], 'p-pier': [6, 34, 'Пристань', { h: 1.6 }],
    'p-ship': [16, 48, 'Корабль Азумабито'], 'p-cruiser': [-32, 48, 'Захваченный крейсер'], 'p-rail': [66, -26, 'Место взрыва поезда'], 'p-rail-far': [94, -84, 'Поезд йегеристов'], 'p-water': [74, 60, 'Путь по воде'], 'p-out': [40, 100, 'Выход в море'],
  };
  window.MAPS.port = {
    title: 'Порт Парадиза', parent: 'paradis-port', half: 105, view: [0, 4, 205, 0, 54], sea: true, places: portPlaces, signs: [[-70, 74, 'Море']],
    ground(x, z) { const d = inside(portShore, x, z) + wave(x, z) * .8; return d < 0 ? Math.max(-5, d * .8) : .6 + smooth(0, 4, d) * .7 + smooth(30, 70, d) * (2 + wave(x, z)); },
    paint(c, x, z, y) { c.set(z > -14 ? '#b9ae90' : '#7f9a5a'); blend(c, '#4b4640', near(x, z, [[105, -100], [94, -84], [66, -26], [52, -4], [20, 0]], 1.6)); blend(c, '#d6c79f', near(x, z, [[-62, -62], [-34, -30], [-10, -4], [6, 8]], 2)); blend(c, '#1f6070', smooth(.2, -2, y)); },
    pave: (x, z) => z > -13 && Math.abs(x) < 72 && inside(portShore, x, z) > 2 ? 1 : 0,
    build(kit) {
      const far = away(portPlaces, 6), spots = [];
      for (let x = -56; x < 70; x += 6) for (let z = -10; z < 20; z += 6.4) { const p = [x + (kit.rnd() - .5) * 2, z + (kit.rnd() - .5) * 2]; if (far(p) && Math.hypot(p[0] - 6, p[1] - 8) > 13 && Math.hypot(p[0] - 38, p[1] - 12) > 11 && near(...p, [[66, -26], [52, -4], [20, 0]], 4) < .1 && kit.rnd() > .3) spots.push([...p, 3 + kit.rnd(), kit.rnd() < .5 ? 0 : Math.PI / 2]); }
      houses(kit, spots); solid(kit, '#e6dcc4', [9, 6, 5], [-20, 4, 0]); solid(kit, '#8f4b3b', [10, 1, 6], [-20, 7.4, 0]);
      solid(kit, '#8a8f94', [15, 6, 8], [42, 4, 17]); solid(kit, '#7d5637', [4, .9, 26], [6, 1.4, 40]); solid(kit, '#7d5637', [4, .9, 26], [-22, 1.4, 40]);
      const ship = (x, z, c, k) => { solid(kit, c, [4 * k, 3, 14 * k], [x, 1.2, z]); solid(kit, '#d9d6cc', [2.6 * k, 2.6, 5 * k], [x, 3.8, z]); solid(kit, '#33302c', [1.2, 3, 1.2], [x, 6, z]); };
      ship(-30, 54, '#59646e', 1.1);
      trees(kit, [[-70, -66, 26], [-10, -76, 24], [44, -66, 20], [-80, -20, 16]].flatMap(([x, z, r]) => cluster(kit, x, z, r, r * 8, 2.4)).filter(([x, z]) => near(x, z, [[-62, -62], [-34, -30], [-10, -4]], 5) < .1).filter(away(portPlaces, 7)));
    },
  };

  /* ---------- Форт Сальта. Тело Прародителя показано условной длинной грядой ---------- */
  const spine = [[-74, 20], [-46, 10], [-18, 10], [8, 4]];
  const saltaPlaces = {
    'h-fort': [62, -22, 'Форт Сальта', { big: 1 }], 'h-air': [36, -56, 'Дирижабли над фортом', { h: 24 }], 'h-in': [92, 74, 'Летающая лодка на подходе', { h: 26 }], 'h-back': [-20, 10, 'Спина Прародителя', { big: 1 }],
    'h-nape': [8, 4, 'Шея и взрывчатка'], 'h-tail': [-60, 15, 'Где держали Армина'], 'h-crater': [24, 34, 'Воронка у форта'],
  };
  window.MAPS.salta = {
    title: 'Форт Сальта', parent: 'fort-salta', half: 105, view: [0, 2, 205, 0, 54], places: saltaPlaces, signs: [[-40, 30, 'Прародитель, показан условно']],
    ground(x, z) {
      const mesa = 1 - smooth(20, 26, Math.hypot(x - 64, (z + 24) * 1.1)), body = near(x, z, spine, 11), pit = 1 - smooth(4, 12, Math.hypot(x - 24, z - 34));
      return Math.max(3 + wave(x, z) * .8 + mesa * 15 + hill(x, z, -70, -64, 24, 13) + hill(x, z, 0, -80, 20, 11) + hill(x, z, 80, 60, 14, 5), body * (10 + .8 * Math.sin(x * .9))) - pit * 1.8;
    },
    paint(c, x, z, y) { c.set('#cfa877'); blend(c, '#a8784f', smooth(5, 12, y)); blend(c, '#e4dcc8', near(x, z, spine, 11) * 1.3); blend(c, '#8a6a4c', 1 - smooth(4, 12, Math.hypot(x - 24, z - 34))); blend(c, '#4b4640', near(x, z, [[105, 20], [84, 10], [70, 4]], 1.4)); },
    build(kit) {
      const y = kit.ground(66, -30); solid(kit, '#d8cba9', [14, 5, 8], [70, y + 2.2, -32]); solid(kit, '#d8cba9', [4, 9, 4], [60, y + 4, -36]); solid(kit, '#8f4b3b', [15, 1, 9], [70, y + 5, -32]);
      for (let k = 0; k < 13; k++) { const q = k / 12 * 3, i = Math.min(2, Math.floor(q)), f = q - i, x = spine[i][0] + (spine[i + 1][0] - spine[i][0]) * f, z = spine[i][1] + (spine[i + 1][1] - spine[i][1]) * f; for (const s of [-1, 1]) solid(kit, '#efe8d6', [1.4, 11, 1.4], [x, 5, z + s * 11]).rotation.x = s * -.35; }
    },
  };

  /** Лес, в котором остаются просеки вдоль путей и поляны у мест. */
  const grove = (kit, list, places, paths, gap = 7) => list.flatMap(([x, z, r, k, s]) => cluster(kit, x, z, r, Math.round(r * k), s)).filter(away(places, gap)).filter(([x, z]) => paths.every(p => near(x, z, p, gap) < .05));

  /* ---------- Лес 57-й вылазки. Колонна шла с севера, поэтому правый фланг на западе ---------- */
  const expPlaces = {
    'e-right': [-84, -78, 'Правый фланг'], 'e-armin': [-46, -64, 'Где Армин увидел Женскую особь'], 'e-center': [8, -80, 'Центр построения'], 'e-edge': [0, -44, 'Опушка леса', { big: 1 }], 'e-path': [2, -12, 'Дорога в лесу'],
    'e-trap': [0, 20, 'Ловушка с тросами', { big: 1 }], 'e-south': [-40, 78, 'Откуда сбежались титаны'], 'e-attack': [34, 14, 'Где напали на отряд Леви'], 'e-duel': [44, 40, 'Бой Эрена с Женской особью'], 'e-rescue': [10, 62, 'Где отбили Эрена'], 'e-camp': [58, -66, 'Сбор перед отходом'],
  };
  window.MAPS.forest57 = {
    title: 'Лес 57-й вылазки', parent: 'forest-57', half: 105, view: [0, 0, 205, 0, 58], places: expPlaces, signs: [[34, -94, 'к Каранесу, север']],
    ground: (x, z) => 1 + wave(x, z) * .7 + hill(x, z, 86, 84, 34, 9) + hill(x, z, -90, 10, 26, 6),
    paint(c, x, z, y) { c.set('#8aa35c'); blend(c, '#5b7a48', 1 - smooth(54, 74, Math.hypot(x, z - 18))); blend(c, '#cdbb91', near(x, z, [[8, -105], [8, -80], [0, -44], [2, -12], [0, 20], [-4, 60], [-10, 105]], 3)); },
    build(kit) {
      const T = kit.THREE, paths = [[[0, -44], [2, -12], [0, 20], [34, 14], [44, 40], [10, 62]], [[0, 20], [-40, 78]]], spots = grove(kit, [[0, 18, 66, 7, 1]], expPlaces, paths, 8.5);
      trees(kit, spots.filter((p, i) => i % 3 === 0).map(([x, z]) => [x + 3, z + 2, 1.7]), .7);
      const trunk = new T.InstancedMesh(new T.CylinderGeometry(.9, 1.3, 13, 7).translate(0, 6.5, 0), kit.mat('#7a5a42'), spots.length), crown = new T.InstancedMesh(new T.ConeGeometry(3, 9, 7).translate(0, 15, 0), kit.mat('#2f6141'), spots.length), o = new T.Object3D();
      spots.forEach(([x, z, s], i) => { o.position.set(x, kit.ground(x, z) - .3, z); o.scale.setScalar(s * .85); o.updateMatrix(); trunk.setMatrixAt(i, o.matrix); crown.setMatrixAt(i, o.matrix); });
      trunk.castShadow = crown.castShadow = crown.userData.wall = true; kit.scene.add(trunk, crown);
    },
  };

  /* ---------- Пещера под часовней Рейссов: разрез без свода ---------- */
  const cavePlaces = {
    'c-chapel': [-74, -70, 'Часовня Рейссов', { big: 1 }], 'c-stairs': [-56, -50, 'Потайной ход под алтарём'], 'c-entry': [-36, -32, 'Вход в пещеру'], 'c-fight': [-6, -4, 'Бой с отрядом Кенни'], 'c-kenny': [22, -34, 'Позиции отряда Кенни'],
    'c-hange': [-34, 6, 'Где ранили Ханджи'], 'c-altar': [46, 24, 'Помост с цепями', { big: 1 }], 'c-rod': [18, 40, 'Где превратился Род'], 'c-exit': [6, 88, 'Где титан Рода выбрался'],
  };
  window.MAPS.cave = {
    title: 'Пещера Рейссов', mood: 'cave', parent: 'reiss-chapel', half: 105, view: [0, 2, 205, 0, 58], places: cavePlaces, signs: [[70, -80, 'Свод убран, чтобы было видно']],
    ground: (x, z) => { const r = Math.hypot(x * .95, z) + wave(x, z) * 3; return 1 + wave(x, z) * .3 + smooth(70, 86, r) * (1 - .9 * near(x, z, [[-74, -70], [-36, -32]], 5) * smooth(-68, -58, x)) * 14 + 1.8 * near(x, z, [[46, 24], [47, 24]], 9); },
    paint(c, x, z, y) { c.set('#8fb7c4'); blend(c, '#a9ccd6', .5 + .3 * fine(x * .7, z * .7)); blend(c, '#7c9860', smooth(10, 13, y)); blend(c, '#8b7f6a', y > 3.4 && y < 10 ? .7 : 0); blend(c, '#d9d2c2', near(x, z, [[-74, -70], [-36, -32]], 4) * .8); },
    build(kit) {
      const T = kit.THREE, y = kit.ground(-74, -76), far = away(cavePlaces, 9), glow = kit.mat('#bff0f5', { emissive: '#7fd4e0', emissiveIntensity: .35 }), geo = new T.ConeGeometry(1, 1, 5);
      solid(kit, '#e6dcc4', [7, 6, 10], [-78, y + 3, -80]); solid(kit, '#8f4b3b', [8, 1.4, 11], [-78, y + 6.4, -80]); solid(kit, '#8f4b3b', [2, 5, 2], [-78, y + 9, -76]);
      for (let i = 0; i < 90; i++) { const a = kit.rnd() * 6.28, r = kit.rnd() < .7 ? 58 + kit.rnd() * 12 : 20 + kit.rnd() * 36, x = Math.sin(a) * r, z = Math.cos(a) * r; if (!far([x, z]) || Math.abs(x - z) < 10 && x < 0) continue; const m = new T.Mesh(geo, glow), h = 5 + kit.rnd() * 11; m.scale.set(1.6, h, 1.6); m.position.set(x, kit.ground(x, z) + h / 2 - .5, z); m.castShadow = true; kit.scene.add(m); }
      for (const s of [-1, 1]) solid(kit, '#dff3f5', [1.6, 9, 1.6], [46 + s * 7, 5, 19]);
    },
  };

  /* ---------- Бои за Эрена. Три места на одной карте, расстояния сжаты ---------- */
  const clashPlaces = {
    'k-top': [30, -62, 'На Стене Роза', { h: 11, big: 1 }], 'k-foot': [30, -44, 'У подножия стены'], 'k-start': [-34, -48, 'Где разведка спустилась со стены'], 'k-forest': [-66, 48, 'Лес гигантских деревьев', { big: 1 }], 'k-edge': [-38, 34, 'Опушка'],
    'k-run': [0, 24, 'Погоня за Бронированным'], 'k-west': [-84, -10, 'Откуда Эрвин привёл титанов'], 'k-plain': [38, 34, 'Равнина', { big: 1 }], 'k-dina': [56, 58, 'Где погиб Ханнес'],
  };
  window.MAPS.clash = {
    title: 'Бои за Эрена', parent: 'plain-clash', half: 105, view: [0, 4, 205, 0, 54], places: clashPlaces, signs: [[-20, -84, 'внутри Стены Роза, север'], [0, 92, 'к Шиганшине, юг']],
    ground: (x, z) => 1 + wave(x, z) * .8 + hill(x, z, 88, -10, 26, 7) + hill(x, z, -10, 74, 24, 3),
    paint(c, x, z) { c.set(z < -62 ? '#94a964' : '#829c5d'); blend(c, '#5b7a48', 1 - smooth(24, 38, Math.hypot(x + 70, z - 52))); blend(c, '#a3aa6c', 1 - smooth(16, 40, Math.hypot(x - 42, z - 40))); },
    build(kit) {
      rampart(kit, 0, -62, 210, 11, 3, 5.6, 0, kit.stone('#eae1cb'));
      trees(kit, [...grove(kit, [[-72, 54, 30, 7, 6]], clashPlaces, [[[-66, 48], [-38, 34]]], 8), ...grove(kit, [[70, -30, 18, 5, 2.4], [-40, -86, 16, 5, 2.4], [50, -86, 16, 5, 2.4], [-10, 88, 14, 4, 2.4]], clashPlaces, [], 7)]);
    },
  };

  /* ---------- Одиха ---------- */
  const odihaShore = [[-140, -140], [44, -140], [40, -60], [48, -30], [44, 0], [34, 24], [40, 52], [30, 140], [-140, 140]];
  const odihaPlaces = {
    'd-sea': [90, -30, 'Корабль с летающей лодкой'], 'd-dock': [52, -16, 'Причал'], 'd-hangar': [18, 8, 'Ангар Хидзуру', { big: 1 }], 'd-slip': [44, 26, 'Спуск на воду'], 'd-front': [-30, -14, 'Где Ханджи задерживает титанов'], 'd-titans': [-90, -56, 'Откуда идут титаны стен'], 'd-air': [90, 66, 'Лодка в воздухе', { h: 22 }],
  };
  window.MAPS.odiha = {
    title: 'Одиха', parent: 'odiha', half: 105, view: [0, 2, 205, 0, 54], sea: true, places: odihaPlaces, signs: [[78, 20, 'Море']],
    ground(x, z) { const d = inside(odihaShore, x, z) + wave(x, z); return d < 0 ? Math.max(-5, d * .8) : .6 + smooth(0, 5, d) * .8 + .3 * wave(x, z) + hill(x, z, -70, 70, 40, 12); },
    paint(c, x, z, y) { c.set(x > -20 ? '#c2b48f' : '#c0ab74'); blend(c, '#9b8a74', smooth(5, 10, y)); blend(c, '#d9cdb0', near(x, z, [[-105, -62], [-30, -14], [18, 8], [44, 26]], 2.6)); blend(c, '#1f6070', smooth(.2, -2, y)); },
    build(kit) {
      const spots = [], far = away(odihaPlaces, 8);
      for (let x = -20; x < 42; x += 5) for (let z = -62; z < 60; z += 5.6) { const p = [x + (kit.rnd() - .5) * 2, z + (kit.rnd() - .5) * 2]; if (far(p) && Math.hypot(p[0] - 14, p[1] + 1) > 13 && near(...p, [[-30, -14], [18, 8], [44, 26]], 6) < .1 && kit.ground(...p) > 1 && kit.rnd() > .2) spots.push([...p, 2.6 + kit.rnd(), kit.rnd() < .5 ? 0 : Math.PI / 2]); }
      houses(kit, spots); solid(kit, '#8a8f94', [16, 7, 10], [14, 4.6, -2]); solid(kit, '#5f6a72', [17, 1, 11], [14, 8.4, -2]); solid(kit, '#7d5637', [22, .9, 4], [54, .9, -16]); solid(kit, '#8f8a7e', [16, .8, 6], [42, .9, 26], .3);
    },
  };
}
