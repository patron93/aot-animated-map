// Защита от спойлеров. Спрашивает, до какого места зритель знает историю, убирает из данных всё, что открывается позже, и только потом запускает карту.
// Карта (app.js) видит уже очищенную хронологию, поэтому скрытое не попадает ни в списки, ни в поиск, ни в карточки, ни в подписи.
import { translate } from './text/apply.js';
const KEY = 'aot-map-guard', ALL = 'all', MARK = KEY + '=';
const $ = id => document.getElementById(id);

/** Где можно остановиться: ключ, последняя прочитанная глава, подсказка для тех, кто смотрел аниме. Названий арок здесь нет: они сами выдают сюжет. */
const STEPS = ['2', '18', '21', '30', '34', '41', '50', '61', '70', '84', '90', '93', '105', '115', '122', '129'].map((ch, i) => [ch, T.stepHints[i]]);

/** Обычно запись открыта, когда прочитаны все её главы. Здесь исключения: с какой главы её уже можно показать. */
const FROM = {
  'scouts-leave-trost': 14, 'inner-gate-breach': 2, 'enlist-104': 3, 'grisha-to-chapel': 63, 'chapel-massacre': 63, 'eren-inherits': 62, 'medal-ceremony': 90, 'hange-saves-levi': 115,
  'warriors-to-shig-850': 70, 'ragako-turned': 110,
};
/** Записи, которые выдают будущее словами. До указанной главы показываем другой текст; пустая строка убирает поле. */
const UNTIL = Object.fromEntries(Object.entries({
  'enlist-104': 96, 'trost-breach': 42, 'recruits-join': 42, 'horses-57': 40, 'annie-slips': 31, 'annie-disguised': 31, 'ragako-titans-north': 77, 'zeke-over-rose': 77, 'zeke-beats-reiner': 77, 'sonny-bean': 31,
}).map(([id, ch]) => [id, [ch, { ...T.until[id] }]]));
Object.assign(UNTIL['ragako-titans-north'][1], { note: '', who: 'pure-titans' }); Object.assign(UNTIL['sonny-bean'][1], { note: '', who: 'hange' });
const SOFT = { 'sonny-bean': [97, { note: '' }] };              // то же, но после первой замены

/** Титаны, чьё имя узнают позже: до этой главы на карте стоит прозвище. only: записи, где герой показан титаном. */
const MASKS = [
  ['bertolt', 42, 'colossal', T.masks.colossal, /^(outer-gate-breach|trost-breach)$/], ['reiner', 42, 'armored', T.masks.armored, /^inner-gate-breach$/],
  ['annie', 31, 'female', T.masks.female, 'exp57'], ['zeke', 77, 'beast', T.masks.beast, /./], ['dina', 87, 'smiling', T.masks.smiling, /^(carla-death|hannes-death)$/],
];
/** Имена и цвета сторон: до какой главы, кто, как называть, к какой стороне относить. */
const NAMES = [
  [40, 'historia'], [52, 'historia'], [40, 'ymir', 'scouts'], [42, 'reiner', 'scouts'], [42, 'bertolt', 'scouts'], [31, 'annie', 'scouts'],
  [42, 'annie', 'titans'], [65, 'levi'], [65, 'kenny'], [86, 'zeke'], [91, 'pieck'], [106, 'yelena', 'world'], [51, 'squad-levi-old'],
].map(([until, id, side], i) => [until, id, T.early[i], side]);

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
const options = select => select.append(...STEPS.map(([ch, hint]) => new Option(T.stepOption(ch, hint), ch)));

/* ---------- Очистка данных ---------- */
const chaptersOf = text => text.split(',').map(Number).filter(Boolean);
function trim(limit) {
  const { CAST, SIDES, NOTES, MAPS } = window, masks = MASKS.filter(m => limit < m[1]), kept = [];
  for (const [id, , mask, name] of masks) CAST[mask] = { name, side: 'titans', real: id };
  for (const [until, id, name, side] of [...NAMES].reverse()) if (limit < until) { CAST[id].name = name; if (side) CAST[id].side = side; }
  if (limit < 86) { SIDES.marley[0] = T.warriors; MAPS.island.title = T.outside; }
  if (limit < 107) MAPS.world.signs = MAPS.world.signs.filter(s => s[2] !== T.hizuru);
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
    if (chaptersOf(a.f[3].replace(/-/g, ',')).some(c => c > limit)) { if (a.chapters.length) a.f[3] = span(a.chapters); a.f[4] = a.years.length ? span(a.years) : T.before845; }
    return [a.f.join('|'), ...a.rows].join('\n');
  }).join('\n');
}

/* ---------- Запуск ---------- */
async function open(choice) {
  $('ask').hidden = true; $('app').inert = false;
  try {
    if (LANG !== 'ru') { await Promise.all(['story', 'notes', 'world'].map(name => import(`./text/${name}.${LANG}.js`))); translate(); }   // перевод до очистки: защита правит уже переведённое
    const guarded = choice !== ALL; if (guarded) trim(+choice);
    /** guarded: часть истории скрыта. masks: прозвище → герой, чтобы фигурка и роль в бою остались прежними. */
    window.GUARD = { guarded, masks: Object.entries(window.CAST).filter(([, p]) => p.real).map(([mask, p]) => [mask, p.real]) };
    $('guard-now').value = choice; $('guard-bar').hidden = !guarded; $('guard-label').textContent = T.shownUpTo(choice);
    await import('./app.js');
  }
  catch (e) {
    const box = $('fail'); if (box.textContent.startsWith(T.loading)) box.textContent = T.loadFailed;
    throw e;
  }
}
options($('ask-step')); options($('guard-now')); $('guard-now').append(new Option(T.showAll, ALL));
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
