// Имена ссылок на моменты. Общие для карты и для tools/share.js, который строит страницы с превью.
// В адресе вместо названия события стоит код: само название часто выдаёт сюжет.
window.LINKS = {
  MAIN: ['eren', 'mikasa', 'armin', 'levi', 'erwin', 'hange', 'jean', 'connie', 'sasha', 'historia', 'reiner', 'bertolt', 'annie', 'zeke'],
  code(id) { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return 'm' + h.toString(36); },
};
