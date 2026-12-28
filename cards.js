// Всплывающий комментарий к событию и карточка места или героя. Пока открыто одно из них, проигрывание ждёт.
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/** Время чтения в секундах: около 170 слов в минуту плюс секунда, чтобы заметить карточку. */
const READ = text => 1 + text.length / 17;
/** Комментарий висит в 1,35 раза дольше, чем нужно на чтение. От скорости проигрывания это не зависит. */
export const showTime = text => READ(text) * 1.35;

/** Настройка живёт в браузере; если хранилище закрыто, действует до перезагрузки страницы. */
const KEY = 'aot-map-notes', MODES = ['all', 'battles', 'off'];
let mode = 'all';
try { const saved = localStorage.getItem(KEY); if (MODES.includes(saved)) mode = saved; } catch { /* хранилище недоступно */ }
export const notesMode = () => mode;
export function setNotesMode(next) { mode = next; $('notes-mode').value = next; if (next === 'off') closeNote(); try { localStorage.setItem(KEY, next); } catch { /* хранилище недоступно */ } }

/* ---------- Комментарий ---------- */
let left = 0, total = 1;
export const noteOpen = () => left > 0;
export function openNote(text) {
  closeInfo(); left = total = showTime(text); $('note-text').textContent = text; $('note').hidden = false; tickNote(0);
}
export function closeNote() { left = 0; $('note').hidden = true; }
/** Отсчёт идёт в настоящих секундах; на скрытой вкладке кадров нет, поэтому и время стоит. */
export function tickNote(dt) { if (!left) return; left = Math.max(0, left - dt); $('note-left').style.transform = `scaleX(${left / total})`; if (!left) closeNote(); }

/* ---------- Карточка ---------- */
export const infoOpen = () => !$('info').hidden;
let back = null;
export function closeInfo() { if ($('info').hidden) return; $('info').hidden = true; if (back?.isConnected && $('info').contains(document.activeElement)) back.focus(); back = null; }
/** data: { color, kind, title, facts: [строки], now: { title, text }, list: [{ title, meta, open }], more, actions: [[подпись, действие]] } */
export function openInfo(data) {
  closeNote(); if ($('info').hidden) back = document.activeElement;
  const box = $('info-body'), dot = el('i', 'dot'), kind = el('p', 'info-kind', data.kind); box.replaceChildren(kind, el('h2', '', data.title), ...data.facts.map(f => el('p', '', f)));
  if (data.color) { dot.style.background = data.color; kind.prepend(dot); }
  if (data.now) { const now = el('div', 'info-now'); now.append(el('h3', '', 'Сейчас: ' + data.now.title), el('p', '', data.now.text)); box.append(now); }
  if (data.list.length) {
    const ul = el('ul'); box.append(el('h3', '', 'Что здесь уже было'), ul); if (data.listTitle) ul.previousSibling.textContent = data.listTitle;
    for (const x of data.list) { const li = el('li'), b = el('button'); b.append(el('span', '', x.title), el('small', '', x.meta)); b.onclick = () => { closeInfo(); x.open(); }; li.append(b); ul.append(li); }
  }
  if (data.more) box.append(el('p', 'info-more', data.more));
  const row = el('div', 'info-actions'); for (const [text, act, keep] of data.actions) { const b = el('button', '', text); b.onclick = () => { if (!keep) closeInfo(); act(b); }; row.append(b); } box.append(row);
  $('info').hidden = false; $('info').scrollTop = 0;
}

export function setupCards() {
  $('note').onclick = closeNote; $('info-close').onclick = closeInfo;
  $('notes-mode').value = mode; $('notes-mode').onchange = e => setNotesMode(e.target.value);
  const menu = open => { $('settings').hidden = !open; $('gear').setAttribute('aria-expanded', open); };
  $('gear').onclick = () => menu($('settings').hidden);
  addEventListener('pointerdown', e => { if (!$('settings').hidden && !e.target.closest('#settings,#gear')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('settings').hidden) { menu(false); $('gear').focus(); } else if (noteOpen()) closeNote(); else closeInfo(); } });
}
