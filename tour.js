// Подсказки при первом открытии: несколько коротких карточек, их можно пропустить и открыть снова из настроек.
const $ = id => document.getElementById(id);
const KEY = 'aot-map-tour';
const TOUCH = matchMedia('(pointer: coarse)').matches;
const STEPS = [
  ['view', T.tourViewTitle, TOUCH ? T.tourViewTouch : T.tourViewMouse], ['bar', T.tourBarTitle, T.tourBar],
  ['sheet', T.tourSheetTitle, T.tourSheet], ['tools', T.tourToolsTitle, T.tourTools],
];
let step = -1, after = () => {}, marked = null;
export const tourOpen = () => step >= 0;
const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return true; } };
const remember = () => { try { localStorage.setItem(KEY, '1'); } catch { /* хранилище недоступно */ } };

/** Элемент, о котором идёт речь. На широком экране список виден всегда, поэтому вместо кнопки «Меню» показываем его. */
function target(name) {
  if (name === 'sheet') { const b = $('sheet'); return b.offsetParent ? b : document.querySelector('aside'); }
  if (name === 'tools') { const t = $('tools'); return t.offsetParent ? t : $('cinema'); }
  return $(name);
}
function show() {
  marked?.classList.remove('tour-mark');
  const [name, title, text] = STEPS[step];
  marked = name === 'view' ? null : target(name); marked?.classList.add('tour-mark');
  $('tour-title').textContent = title; $('tour-text').textContent = text; $('tour-count').textContent = T.stepOf(step + 1, STEPS.length);
  $('tour-next').textContent = step === STEPS.length - 1 ? T.gotIt : T.next; $('tour-next').focus({ preventScroll: true });
}
export function closeTour() { if (step >= 0) close(); }
function close() { step = -1; marked?.classList.remove('tour-mark'); marked = null; $('tour').hidden = true; remember(); after(); }
export function openTour(done = () => {}) { after = done; step = 0; $('tour').hidden = false; show(); }
export function setupTour() {
  $('tour-next').onclick = () => { if (step >= STEPS.length - 1) close(); else { step++; show(); } };
  $('tour-skip').onclick = close;
  addEventListener('keydown', e => { if (tourOpen() && e.key === 'Escape') { e.stopImmediatePropagation(); close(); } }, true);
}
export const tourSeen = seen;
