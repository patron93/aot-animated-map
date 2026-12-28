// Подсказки при первом открытии: несколько коротких карточек, их можно пропустить и открыть снова из настроек.
const $ = id => document.getElementById(id);
const KEY = 'aot-map-tour';
const TOUCH = matchMedia('(pointer: coarse)').matches;
const STEPS = [
  ['view', 'Карта двигается', TOUCH ? 'Один палец двигает карту, два приближают и поворачивают. Нажми на подпись или фигурку, чтобы узнать, кто это и что это за место.' : 'Тяни мышью, чтобы повернуть карту, колёсиком приближай. Нажми на подпись или фигурку, чтобы узнать, кто это и что это за место.'],
  ['bar', 'История идёт по шагам', 'Внизу кнопки «Играть» и «Пауза», стрелки по шагам и шкала времени. «Автокамера» сама показывает каждое событие.'],
  ['sheet', 'Арки и герои', 'В списке выбери арку, событие или героя. У героя есть кнопка «Смотреть историю»: камера пройдёт с ним по всем событиям.'],
  ['tools', 'Кино и ссылки', '«Кино» убирает панели и показывает историю как фильм. Кнопка «Ссылка» под описанием копирует адрес этого момента, чтобы отправить другу.'],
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
  $('tour-title').textContent = title; $('tour-text').textContent = text; $('tour-count').textContent = `${step + 1} из ${STEPS.length}`;
  $('tour-next').textContent = step === STEPS.length - 1 ? 'Понятно' : 'Дальше'; $('tour-next').focus({ preventScroll: true });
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
