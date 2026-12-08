(() => {
  const key = 'go-site-language';
  let saved; try { saved = localStorage.getItem(key); } catch (_) {}
  const requested = new URLSearchParams(location.search).get('lang');
  let language = requested === 'tr' || requested === 'en' ? requested : saved === 'tr' || saved === 'en' ? saved : (navigator.language || 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en';
  if (!requested && location.hash === '#english') language = 'en';
  document.documentElement.classList.add('js');
  document.documentElement.lang = language;
  function apply(next, persist) {
    language = next;
    document.documentElement.lang = next;
    document.querySelectorAll('[data-tr][data-en]').forEach(el => {
      if (el.tagName === 'META') el.content = el.dataset[next];
      else el.textContent = el.dataset[next];
    });
    document.querySelectorAll('[data-tr-aria][data-en-aria]').forEach(el => el.setAttribute('aria-label', el.dataset[next + 'Aria']));
    document.querySelectorAll('[data-tr-alt][data-en-alt]').forEach(el => el.setAttribute('alt', el.dataset[next + 'Alt']));
    document.querySelectorAll('[data-content-lang]').forEach(el => { el.hidden = el.dataset.contentLang !== next; });
    document.querySelectorAll('[data-language]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.language === next)));
    // Preserve language through internal navigation, even when storage is unavailable.
    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) return;
      try {
        const url = new URL(href, location.href);
        if (url.origin !== location.origin || !/^(https?:)$/.test(url.protocol)) return;
        if (!url.pathname.endsWith('/') && !url.pathname.endsWith('.html')) return;
        url.searchParams.set('lang', next);
        link.setAttribute('href', url.pathname + url.search + url.hash);
      } catch (_) {}
    });
    if (persist || requested) { try { localStorage.setItem(key, next); } catch (_) {} }
    // Keep shared URLs explicit after a language choice, including legacy English anchors.
    if (persist) {
      const url = new URL(location.href); url.searchParams.set('lang', next);
      if (url.hash === '#english') url.hash = '';
      history.replaceState(null, '', url);
    }
  }
  document.addEventListener('DOMContentLoaded', () => {
    apply(language, false);
    document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => apply(button.dataset.language, true)));
  });
})();
