// Подставляет перевод в данные карты. Порядок записей, места, участники и главы остаются из русских файлов.
const YEAR = { утро: 'morning', день: 'afternoon', вечер: 'evening', ночь: 'night', рассвет: 'dawn', закат: 'sunset', 'перед рассветом': 'before dawn', 'раннее утро': 'early morning' };
const rows = text => text.trim().split('\n').map(line => line.split('|'));

export function translate() {
  const { EN_STORY, EN_NOTES, EN_CAST, EN_SIDES, EN_PLACES, CAST, SIDES, NOTES, MAPS } = window;
  const story = new Map(rows(EN_STORY).map(([type, id, ...text]) => [type + '|' + id, text]));
  window.STORY = window.STORY.trim().split('\n').map(line => {
    const f = line.split('|'); if (f[0].startsWith('//')) return line;
    if (f[0] === 'S') { f[2] = story.get('S|' + f[1])?.[0] ?? f[2]; return f.join('|'); }
    const move = f[0] === 'M', [title = f[3], a = '', b = ''] = story.get(f[0] + '|' + f[2]) || [];
    f[3] = title; f[10] = move ? a : b;
    if (!move) { f[4] = a; f[8] = f[8].replace(/, (.+)$/, (all, part) => ', ' + (YEAR[part] || part)); }
    return Array.from(f, x => x ?? '').join('|');
  }).join('\n');
  for (const [id, text] of rows(EN_NOTES)) NOTES[id] = text;
  for (const [id, name] of Object.entries(EN_CAST)) CAST[id].name = name;
  for (const [id, name] of Object.entries(EN_SIDES)) SIDES[id][0] = name;
  const word = text => EN_PLACES[text] || text;
  for (const map of Object.values(MAPS)) {
    map.title = word(map.title);
    for (const place of Object.values(map.places)) place[2] = word(place[2]);
    for (const sign of map.signs || []) sign[2] = word(sign[2]);
  }
}
