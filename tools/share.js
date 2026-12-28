// Строит страницы s/<имя>/ с названием и картинкой для мессенджеров: арки, битвы и главные герои. Запуск: node tools/share.js
// Заголовки намеренно без названий арок и событий: ссылка не должна раскрывать сюжет тому, кто её только получил.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), PUBLIC = 'https://patron93.github.io/aot-animated-map/';
global.window = {};
for (const f of ['codes.js', 'story.js', 'cast.js', 'maps.js', 'districts.js', 'text/ru.js', 'text/en.js', 'text/world.en.js']) require(path.join(root, f));
const { STORY, CAST, MAPS, TEXT, EN_CAST, EN_PLACES, LINKS: { MAIN, code } } = window;
const CITY_ARCS = ['fall', 'return', 'basement', 'shig2'], CLOSE = Object.keys(MAPS).filter(id => MAPS[id].parent);
// Картинки только те, что не показывают мир за стенами: его открывают лишь в поздних главах.
const PICTURE = { city: 'city', trost: 'trost' };
const NAMED = ['city', 'trost'];                                              // только эти места можно назвать в заголовке битвы
const LANGS = [                                                               // язык по умолчанию лежит в s/, остальные в s/<язык>/
  { lang: 'ru', dir: '', up: '../../', hero: id => CAST[id].name, place: map => MAPS[map].title },
  { lang: 'en', dir: 'en/', up: '../../../', hero: id => EN_CAST[id], place: map => EN_PLACES[MAPS[map].title] },
];

const pages = []; let arc = null, number = 0;
const list = chapters => chapters.replace(/,(?=\S)/g, ', ');
for (const line of STORY.trim().split('\n')) {
  const f = line.split('|');
  if (f[0] === 'S') { arc = f[1]; const n = ++number, chapters = list(f[3]); pages.push({ name: code(arc), target: code(arc), title: ({ lang }) => TEXT[lang].shareArc(n, chapters), maps: [], arc }); continue; }
  const places = f[0] === 'E' ? [f[5]] : f[5].split('>');
  const order = CITY_ARCS.includes(arc) ? ['city', 'island', 'world', ...CLOSE] : ['island', 'world', ...CLOSE];
  const map = order.find(m => places.every(p => MAPS[m].places[p]));
  pages.find(p => p.arc === arc).maps.push(map);
  if (f[0] === 'E' && f[11]) { const chapters = list(f[7]); pages.push({ name: code(f[2]), target: code(f[2]), title: l => TEXT[l.lang].shareBattle(NAMED.includes(map) ? l.place(map) : '', chapters.replace('extra:', l.lang === 'ru' ? 'доп. ' : 'extra ')), maps: [map] }); }
}
for (const id of MAIN) pages.push({ name: 'hero-' + id, target: 'hero-' + id, title: l => TEXT[l.lang].shareHero(TEXT[l.lang].shareHeroEarly[id] || l.hero(id)), maps: ['island'] });

if (new Set(pages.map(p => p.name)).size !== pages.length) throw new Error('два момента получили один код');
const out = path.join(root, 's'); fs.rmSync(out, { recursive: true, force: true });
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
for (const l of LANGS) for (const { name, target, title, maps } of pages) {
  const common = maps.sort((a, b) => maps.filter(m => m === b).length - maps.filter(m => m === a).length)[0];
  const picture = `${PUBLIC}preview/${PICTURE[common] || 'trost'}.jpg`, T = TEXT[l.lang], head = title(l), href = `${l.up}?lang=${l.lang}#${target}`;
  fs.mkdirSync(path.join(out, l.dir, name), { recursive: true });
  fs.writeFileSync(path.join(out, l.dir, name, 'index.html'), `<!DOCTYPE html>
<html lang="${l.lang}"><head><meta charset="utf-8"><title>${esc(head)} · ${esc(T.shareSite)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(head)}"><meta property="og:description" content="${esc(T.shareText)}">
<meta property="og:image" content="${picture}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${PUBLIC}s/${l.dir}${name}/">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('${href}')</script></head>
<body><p><a href="${href}">${T.shareOpen}</a></p></body></html>
`);
}
// Моменты без своей страницы: по-английски они идут через общую, чтобы превью в мессенджере не было русским.
for (const l of LANGS.filter(l => l.dir)) {
  const T = TEXT[l.lang];
  fs.mkdirSync(path.join(out, l.dir, 'map'), { recursive: true });
  fs.writeFileSync(path.join(out, l.dir, 'map', 'index.html'), `<!DOCTYPE html>
<html lang="${l.lang}"><head><meta charset="utf-8"><title>${esc(T.shareSite)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(T.shareSite)}"><meta property="og:description" content="${esc(T.shareText)}">
<meta property="og:image" content="${PUBLIC}preview/trost.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('${l.up}?lang=${l.lang}' + location.hash)</script></head>
<body><p><a href="${l.up}?lang=${l.lang}">${T.shareOpen}</a></p></body></html>
`);
}
console.log(pages.length, 'страниц на каждом из языков:', LANGS.length);
