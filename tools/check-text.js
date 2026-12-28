// Проверяет, что у каждой надписи и записи есть оба языка. Запуск: node tools/check-text.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
global.window = {};
for (const f of ['story.js', 'cast.js', 'notes.js', 'maps.js', 'districts.js', 'text/ru.js', 'text/en.js', 'text/story.en.js', 'text/notes.en.js', 'text/world.en.js']) require(path.join(root, f));
const { STORY, NOTES, CAST, SIDES, MAPS, TEXT, EN_STORY, EN_NOTES, EN_CAST, EN_SIDES, EN_PLACES } = window;
const bad = [];
const same = (what, ru, en) => { const a = new Set(ru), b = new Set(en); for (const k of a) if (!b.has(k)) bad.push(`${what}: нет перевода ${k}`); for (const k of b) if (!a.has(k)) bad.push(`${what}: лишний перевод ${k}`); };
const rows = text => text.trim().split('\n').filter(l => !l.startsWith('//')).map(l => l.split('|'));

const ru = rows(STORY).map(f => f[0] === 'S' ? ['S', f[1], f[2]] : f[0] === 'E' ? ['E', f[2], f[3], f[4], f[10]] : ['M', f[2], f[3], f[10]]), en = rows(EN_STORY);
const key = f => f[0] + '|' + f[1], filled = f => f.slice(2).map(x => !!x).join().replace(/(,false)+$/, '');
same('история', ru.map(key), en.map(key));
for (const r of ru) { const e = en.find(f => key(f) === key(r)); if (e && filled(e) !== filled(r)) bad.push(`история: разный набор полей ${key(r)}`); }
same('комментарии', Object.keys(NOTES), rows(EN_NOTES).map(f => f[0]));
same('участники', Object.keys(CAST), Object.keys(EN_CAST));
same('стороны', Object.keys(SIDES), Object.keys(EN_SIDES));
same('места', Object.values(MAPS).flatMap(M => [M.title, ...Object.values(M.places).map(p => p[2]), ...(M.signs || []).map(s => s[2])]), Object.keys(EN_PLACES));
same('интерфейс', Object.keys(TEXT.ru), Object.keys(TEXT.en).filter(k => k !== 'html'));
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
same('index.html', [...page.matchAll(/data-t(?:-title|-label|-ph)?="(\w+)"/g)].map(m => m[1]), Object.keys(TEXT.en.html).filter(k => k !== 'title' || page.includes('data-t="title"')));

// Русские строки прямо в коде карты: их надо выносить в text/.
for (const f of ['app.js', 'cards.js', 'cinema.js', 'tour.js', 'sound.js', 'links.js', 'music.js', 'life.js', 'weather.js']) {
  const code = fs.readFileSync(path.join(root, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
  for (const m of code.matchAll(/(['`])(?:(?!\1)[^\\\n])*[А-Яа-яЁё](?:(?!\1)[^\\\n])*\1/g)) if (!m[0].includes('WebGL')) bad.push(`${f}: строка не вынесена ${m[0]}`);
}

console.log(bad.length ? bad.join('\n') : 'оба языка на месте'); process.exit(bad.length ? 1 : 0);
