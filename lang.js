// Язык карты: выбор зрителя, потом ?lang= из присланной ссылки, потом язык браузера. Тексты лежат в text/.
{
  const KEY = 'aot-map-lang', LANGS = ['ru', 'en'];
  let saved = null; try { saved = localStorage.getItem(KEY); } catch { /* хранилище недоступно */ }
  const asked = new URLSearchParams(location.search).get('lang'), browser = (navigator.languages?.[0] || navigator.language || '').slice(0, 2);
  window.LANG = [saved, asked].find(v => LANGS.includes(v)) || (['ru', 'be', 'uk', 'kk'].includes(browser) ? 'ru' : 'en');
  window.T = window.TEXT[window.LANG];

  /** Постоянные надписи: по-русски они уже стоят в index.html. */
  const html = window.T.html;
  if (html) {
    document.documentElement.lang = window.LANG; document.title = html.title;
    for (const e of document.querySelectorAll('[data-t]')) e.innerHTML = html[e.dataset.t];   // строки свои, из text/
    for (const [mark, attr, key] of [['data-t-title', 'title', 'tTitle'], ['data-t-label', 'aria-label', 'tLabel'], ['data-t-ph', 'placeholder', 'tPh']])
      for (const e of document.querySelectorAll(`[${mark}]`)) e.setAttribute(attr, html[e.dataset[key]]);
  }

  /** Другой язык: карта открывается заново на той же арке. */
  const other = window.LANG === 'ru' ? 'en' : 'ru';
  for (const button of document.querySelectorAll('.lang')) {
    const name = other === 'en' ? 'English' : 'Русский';
    button.textContent = button.id === 'lang' ? other.toUpperCase() : name; button.lang = other; button.title = name; button.setAttribute('aria-label', name);
    button.onclick = () => {
      try { localStorage.setItem(KEY, other); } catch { /* тогда язык держится на ?lang= */ }
      const url = new URL(location.href), arc = window.mapDebug?.arcs.find(a => a.row.classList.contains('now'));
      url.searchParams.set('lang', other); if (arc) url.hash = window.LINKS.refused || window.LINKS.code(arc.id);
      history.replaceState(null, '', url); location.reload();
    };
  }
}
