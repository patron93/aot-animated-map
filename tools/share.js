// Строит страницы s/<имя>/ с названием и картинкой для мессенджеров: арки, битвы и главные герои. Запуск: node tools/share.js
// Заголовки намеренно без названий арок и событий: ссылка не должна раскрывать сюжет тому, кто её только получил.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), PUBLIC = 'https://patron93.github.io/aot-animated-map/';
global.window = {};
for (const f of ['codes.js', 'story.js', 'cast.js', 'maps.js', 'districts.js']) require(path.join(root, f));
const { STORY, CAST, MAPS, LINKS: { MAIN, code } } = window;
const CITY_ARCS = ['fall', 'return', 'basement', 'shig2'], CLOSE = Object.keys(MAPS).filter(id => MAPS[id].parent);
// Картинки только те, что не показывают мир за стенами: его открывают лишь в поздних главах.
const PICTURE = { city: 'city', trost: 'trost' };
const NAMED = ['city', 'trost'];                                              // только эти места можно назвать в заголовке битвы
const EARLY = { historia: 'Криста Ленц', zeke: 'Зик', levi: 'Леви' };                                    // имя, под которым герой впервые появляется

const chapters = text => 'главы ' + text.replace('extra:', 'доп. ').replace(/,(?=\S)/g, ', ');
const pages = []; let arc = null, number = 0;
for (const line of STORY.trim().split('\n')) {
  const f = line.split('|');
  if (f[0] === 'S') { arc = f[1]; number++; pages.push({ name: code(arc), target: code(arc), title: `Арка ${number}: ${chapters(f[3])}`, maps: [], arc }); continue; }
  const places = f[0] === 'E' ? [f[5]] : f[5].split('>');
  const order = CITY_ARCS.includes(arc) ? ['city', 'island', 'world', ...CLOSE] : ['island', 'world', ...CLOSE];
  const map = order.find(m => places.every(p => MAPS[m].places[p]));
  pages.find(p => p.arc === arc).maps.push(map);
  if (f[0] === 'E' && f[11]) pages.push({ name: code(f[2]), target: code(f[2]), title: `Битва: ${NAMED.includes(map) ? MAPS[map].title + ', ' : ''}${chapters(f[7]).replace('главы', /,/.test(f[7]) ? 'главы' : 'глава')}`, maps: [map] });
}
for (const id of MAIN) pages.push({ name: 'hero-' + id, target: 'hero-' + id, title: `История героя: ${EARLY[id] || CAST[id].name}`, maps: ['island'] });

if (new Set(pages.map(p => p.name)).size !== pages.length) throw new Error('два момента получили один код');
const out = path.join(root, 's'); fs.rmSync(out, { recursive: true, force: true });
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
for (const { name, target, title, maps } of pages) {
  const common = maps.sort((a, b) => maps.filter(m => m === b).length - maps.filter(m => m === a).length)[0];
  const picture = `${PUBLIC}preview/${PICTURE[common] || 'trost'}.jpg`;
  const text = 'Интерактивная 3D-карта мира «Атаки титанов». Неофициальный фанатский проект.';
  fs.mkdirSync(path.join(out, name), { recursive: true });
  fs.writeFileSync(path.join(out, name, 'index.html'), `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><title>${esc(title)} · Карта «Атаки титанов»</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(text)}">
<meta property="og:image" content="${picture}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${PUBLIC}s/${name}/">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('../../#${target}')</script></head>
<body><p><a href="../../#${target}">Открыть карту</a></p></body></html>
`);
}
console.log(pages.length, 'страниц');
