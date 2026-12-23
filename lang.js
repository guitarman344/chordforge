/* Italiano / English. Il testo di base delle pagine e' in italiano; lang-en.js contiene le traduzioni.
   window.LANG_EN = { html: { 'testo html': 'english html' }, text: { 'testo': 'text' }, rules: [[/regex/, 'sostituzione' o funzione]] }
   Lang.t('testo') traduce una stringa; un elemento con data-no-lang non viene toccato; [data-lang-switch] riceve i pulsanti ITA / ENG. */
(function () {
  'use strict';
  const KEY = 'alextech.lang';
  const D = Object.assign({ html: {}, text: {}, rules: [] }, window.LANG_EN);
  const ask = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try { if (ask === 'it' || ask === 'en') localStorage.setItem(KEY, ask); saved = localStorage.getItem(KEY); } catch (e) {}
  const lang = ask === 'it' || ask === 'en' ? ask : saved === 'it' || saved === 'en' ? saved : /^it\b/i.test(navigator.language || 'it') ? 'it' : 'en';
  const en = lang === 'en', norm = s => s.replace(/\s+/g, ' ').trim(), ATTR = ['placeholder', 'title', 'aria-label'];
  document.documentElement.lang = lang;

  function t(s) {
    if (!en || typeof s !== 'string') return s;
    const k = norm(s); if (!k) return s;
    let out = Object.prototype.hasOwnProperty.call(D.text, k) ? D.text[k] : null;
    if (out === null) for (const [re, to] of D.rules) if (re.test(k)) { out = k.replace(re, to); break; }
    return out === null ? s : s.match(/^\s*/)[0] + out + s.match(/\s*$/)[0];
  }
  function walk(n) {
    if (n.nodeType === 3) { const v = t(n.data); if (v !== n.data) n.data = v; return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName) || n.closest('[data-no-lang]')) return;
    for (const a of ATTR) if (n.hasAttribute(a)) { const o = n.getAttribute(a), v = t(o); if (v !== o) n.setAttribute(a, v); }
    if (n.tagName === 'TEXTAREA') return;
    if (n.children.length) { const h = D.html[norm(n.innerHTML)]; if (h !== undefined) { n.innerHTML = h; return; } }
    [...n.childNodes].forEach(walk);
  }
  function set(l) { try { localStorage.setItem(KEY, l); } catch (e) {} const u = new URL(location.href); u.searchParams.set('lang', l); location.replace(u); }
  function switches() {
    document.querySelectorAll('[data-lang-switch]').forEach(box => {
      box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Lingua / Language');
      box.innerHTML = [['it', 'ITA', 'Italiano'], ['en', 'ENG', 'English']].map(([v, s, n]) => `<button type="button" lang="${v}" title="${n}" aria-pressed="${v === lang}">${s}</button>`).join('');
      box.onclick = e => { const b = e.target.closest('button'); if (b && b.lang !== lang) set(b.lang); };
    });
  }
  /* Da chiamare in fondo alla pagina, prima degli script dell'app */
  function start() {
    switches(); if (!en) return;
    document.title = t(document.title); walk(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'childList') m.addedNodes.forEach(n => n.isConnected && !(n.parentElement && n.parentElement.closest('[data-no-lang]')) && walk(n));
      else if (m.type === 'characterData') { if (m.target.parentElement && !m.target.parentElement.closest('[data-no-lang],script,style,textarea')) walk(m.target); }
      else if (!m.target.closest('[data-no-lang]')) { const o = m.target.getAttribute(m.attributeName), v = o && t(o); if (v !== o) m.target.setAttribute(m.attributeName, v); }
    })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }
  window.Lang = { lang, en, t, set, start };
})();
