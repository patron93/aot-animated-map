// Защита от спойлеров. Спрашивает, до какого места зритель знает историю, убирает из данных всё, что открывается позже, и только потом запускает карту.
// Карта (app.js) видит уже очищенную хронологию, поэтому скрытое не попадает ни в списки, ни в поиск, ни в карточки, ни в подписи.
const KEY = 'aot-map-guard', ALL = 'all', MARK = KEY + '=';
const $ = id => document.getElementById(id);

/** Где можно остановиться: ключ, последняя прочитанная глава, подсказка для тех, кто смотрел аниме. Названий арок здесь нет: они сами выдают сюжет. */
const STEPS = [
  ['2', 'самое начало'], ['18', '1-й сезон, до 13-й серии'], ['21', '1-й сезон, до 16-й серии'], ['30', '1-й сезон, до 22-й серии'], ['34', 'весь 1-й сезон'],
  ['41', 'начало 2-го сезона'], ['50', 'весь 2-й сезон'], ['61', 'начало 3-го сезона'], ['70', 'первая часть 3-го сезона'], ['84', '3-й сезон, почти до конца'], ['90', 'весь 3-й сезон'],
  ['93', 'начало 4-го сезона'], ['105', '4-й сезон, до 8-й серии'], ['115', 'почти вся первая часть 4-го сезона'], ['122', 'середина 4-го сезона'], ['129', 'почти вся вторая часть 4-го сезона'],
];

/** Обычно запись открыта, когда прочитаны все её главы. Здесь исключения: с какой главы её уже можно показать. */
const FROM = {
  'scouts-leave-trost': 14, 'inner-gate-breach': 2, 'enlist-104': 3, 'grisha-to-chapel': 63, 'chapel-massacre': 63, 'eren-inherits': 62, 'medal-ceremony': 90, 'hange-saves-levi': 115,
  'warriors-to-shig-850': 70, 'ragako-turned': 110,
};
/** Записи, которые выдают будущее словами. До указанной главы показываем другой текст; пустая строка убирает поле. */
const UNTIL = {
  'enlist-104': [96, { text: 'Эрен, Микаса и Армин начинают учёбу.' }],
  'trost-breach': [42, { text: 'Эрен атакует его на стене, но Колосс исчезает.' }],
  'recruits-join': [42, { text: 'К разведке присоединяется 21 кадет.' }],
  'horses-57': [40, { text: 'После встречи с Женской особью лошадей не хватает. Криста приводит их Армину, Жану и Райнеру.' }],
  'annie-slips': [31, { title: 'Женская особь ускользает', text: 'Титаны съедают её тело. Человек внутри уходит незамеченным.' }],
  'annie-disguised': [31, { title: 'Враг догоняет отряд в форме разведки' }],
  'ragako-titans-north': [77, { title: 'Титаны идут к базе', note: '', who: 'pure-titans' }],
  'zeke-over-rose': [77, { title: 'Звероподобный уходит через Стену Роза' }],
  'zeke-beats-reiner': [77, { title: 'Спор Звероподобного и Райнера', text: 'Звероподобный побеждает Райнера: воины ждут Разведкорпус в Шиганшине, а не идут за Энни.', comment: 'Райнер хотел сначала вернуть Энни. Звероподобный решает иначе и доказывает своё право силой.' }],
  'sonny-bean': [31, { text: 'Кто-то убивает двух пойманных титанов. Виновного не находят.', note: '', who: 'hange' }],
};
const SOFT = { 'sonny-bean': [97, { note: '' }] };              // то же, но после первой замены

/** Титаны, чьё имя узнают позже: до этой главы на карте стоит прозвище. only: записи, где герой показан титаном. */
const MASKS = [
  ['bertolt', 42, 'colossal', 'Колоссальный титан', /^(outer-gate-breach|trost-breach)$/], ['reiner', 42, 'armored', 'Бронированный титан', /^inner-gate-breach$/],
  ['annie', 31, 'female', 'Женская особь', 'exp57'], ['zeke', 77, 'beast', 'Звероподобный титан', /./], ['dina', 87, 'smiling', 'Улыбающийся титан', /^(carla-death|hannes-death)$/],
];
/** Имена и цвета сторон: до какой главы, кто, как называть, к какой стороне относить. */
const NAMES = [
  [40, 'historia', 'Криста Ленц'], [52, 'historia', 'Хистория'], [40, 'ymir', 'Имир', 'scouts'], [42, 'reiner', 'Райнер Браун', 'scouts'], [42, 'bertolt', 'Бертольд Гувер', 'scouts'], [31, 'annie', 'Энни Леонхарт', 'scouts'],
  [42, 'annie', 'Энни Леонхарт', 'titans'], [65, 'levi', 'Леви'], [65, 'kenny', 'Кенни'], [86, 'zeke', 'Зик'], [91, 'pieck', 'Пик'], [106, 'yelena', 'Елена', 'world'], [51, 'squad-levi-old', 'Отряд Леви'],
];

/* ---------- Выбор и его хранение ---------- */
/** localStorage бывает закрыт. Тогда выбор держится в window.name: он переживает перезагрузку, но не закрытие вкладки. */
function load() {
  let v = null; try { v = localStorage.getItem(KEY); } catch { /* хранилище недоступно */ }
  v ??= window.name.startsWith(MARK) ? window.name.slice(MARK.length) : null;
  return v === ALL || STEPS.some(s => s[0] === v) ? v : null;
}
function save(v) { try { localStorage.setItem(KEY, v); } catch { window.name = MARK + v; } }
/** Новый выбор после запуска: карта открывается заново, на той же арке, если её можно показать. */
function change(v) {
  save(v); const arc = window.mapDebug?.arcs.find(a => a.row.classList.contains('now')), name = window.LINKS.refused || (arc && window.LINKS.code(arc.id));   // ссылка, которую не пустили, открывается после смены главы
  if (name) history.replaceState(null, '', '#' + name);
  location.reload();
}
const options = select => select.append(...STEPS.map(([ch, hint]) => new Option(`Главы 1-${ch} · ${hint}`, ch)));

/* ---------- Очистка данных ---------- */
const chaptersOf = text => text.split(',').map(Number).filter(Boolean);
function trim(limit) {
  const { CAST, SIDES, NOTES, MAPS } = window, masks = MASKS.filter(m => limit < m[1]), kept = [];
  for (const [id, , mask, name] of masks) CAST[mask] = { name, side: 'titans', real: id };
  for (const [until, id, name, side] of [...NAMES].reverse()) if (limit < until) { CAST[id].name = name; if (side) CAST[id].side = side; }
  if (limit < 86) { SIDES.marley[0] = 'Воины'; MAPS.island.title = 'За стенами'; }
  if (limit < 107) MAPS.world.signs = MAPS.world.signs.filter(s => s[2] !== 'Хидзуру');
  let arc = null;
  for (const line of window.STORY.trim().split('\n')) {
    const f = line.split('|');
    if (f[0] === 'S') { arc = { f, rows: [], chapters: [], years: [] }; kept.push(arc); continue; }
    const move = f[0] === 'M', at = move ? { who: 4, chapters: 7, note: 10 } : { text: 4, who: 6, chapters: 7, year: 8, note: 10 }, id = f[2], all = chaptersOf(f[at.chapters]);
    if (limit < (FROM[id] ?? Math.max(...all))) continue;
    for (const [until, edit] of [SOFT[id], UNTIL[id]].filter(Boolean)) if (limit < until) for (const [key, value] of Object.entries(edit)) { if (key === 'comment') NOTES[id] = value; else f[key === 'title' ? 3 : at[key]] = value; }
    for (const [real, , mask, , only] of masks) if (typeof only === 'string' ? only === arc.f[1] : only.test(id)) f[at.who] = f[at.who].split(',').map(w => w === real ? mask : w).join(',');
    if (all.length) f[at.chapters] = all.filter(c => c <= limit).join(',') || f[at.chapters];
    arc.rows.push(f.join('|')); arc.chapters.push(...all.filter(c => c <= limit)); if (!move) arc.years.push(...(f[at.year].match(/\d{3}/g) || []).map(Number));
  }
  const span = list => { const a = Math.min(...list), b = Math.max(...list); return a === b ? String(a) : `${a}-${b}`; };
  window.STORY = kept.filter(a => a.rows.length).map(a => {
    if (chaptersOf(a.f[3].replace(/-/g, ',')).some(c => c > limit)) { if (a.chapters.length) a.f[3] = span(a.chapters); a.f[4] = a.years.length ? span(a.years) : 'раньше 845'; }
    return [a.f.join('|'), ...a.rows].join('\n');
  }).join('\n');
}

/* ---------- Запуск ---------- */
async function open(choice) {
  const guarded = choice !== ALL; if (guarded) trim(+choice);
  /** guarded: часть истории скрыта. masks: прозвище → герой, чтобы фигурка и роль в бою остались прежними. */
  window.GUARD = { guarded, masks: Object.entries(window.CAST).filter(([, p]) => p.real).map(([mask, p]) => [mask, p.real]) };
  $('guard-now').value = choice; $('guard-bar').hidden = !guarded; $('guard-label').textContent = `Показано до главы ${choice}`;
  $('ask').hidden = true; $('app').inert = false;
  try { await import('./app.js'); }
  catch (e) {
    const box = $('fail'); if (box.textContent.startsWith('Загружаю')) box.textContent = 'Карта не загрузилась. Проверь интернет и обнови страницу. Нужен свежий браузер: на iPhone и iPad это iOS 16.4 или новее.';
    throw e;
  }
}
options($('ask-step')); options($('guard-now')); $('guard-now').append(new Option('Показывать всё', ALL));
$('guard-now').onchange = e => change(e.target.value);
$('guard-all').onclick = () => change(ALL);
$('guard-change').onclick = () => { $('app').classList.remove('open'); if ($('settings').hidden) $('gear').click(); $('guard-now').focus(); };
const known = load();
if (known) open(known);
else {
  const pick = v => { save(v); open(v); };
  $('ask').hidden = false; $('app').inert = true;
  $('ask-all').onclick = () => pick(ALL); $('ask-some').onclick = () => pick($('ask-step').value); $('ask-all').focus();
}
