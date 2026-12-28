// Ссылки на момент истории. Адрес внутри карты: #арка, #событие или #hero-участник. Для арок, битв и главных героев
// есть ещё готовые страницы s/<имя>/ с названием и картинкой для мессенджеров (их строит tools/share.js).
const PUBLIC = 'https://patron93.github.io/aot-animated-map/';
const SITE = /(\.github\.io|^localhost|^127\.0\.0\.1)$/.test(location.hostname) ? new URL('.', location).href : PUBLIC;
const { MAIN, code } = window.LINKS;
export { MAIN, code };
export const HERO = 'hero-';

/** name: hero-участник или code(арка или событие). paged: у момента есть страница с превью. */
export const linkFor = (name, paged) => SITE + (paged ? `s/${name}/` : '#' + name);

/** Копирует ссылку; если браузер не разрешает, отдаёт адрес, чтобы показать его текстом. */
export async function copyLink(url) {
  try { await navigator.clipboard.writeText(url); return true; } catch { return false; }
}
