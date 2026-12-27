/* Criar Sin Culpas homepage (ported from the approved Lovable design, Dec 27, 2026).
   Homepage only: language, Christmas edition, reveals, copy buttons, ink scene,
   the floating phone menu and quick find. Shared nav, footer and track.js are untouched. */
(function () {
  'use strict';
  var KEY = 'lg_parent_lang', KEY2 = 'csc_lang';
  function lang() { try { return localStorage.getItem(KEY) || localStorage.getItem(KEY2) || 'es'; } catch (e) { return 'es'; } }
  function t(es, en) { return lang() === 'en' ? en : es; }
  function track(name, props) { if (window.track) window.track(name, props || {}); }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Icons (lucide, same as the Lovable build) */
  var I = {
    copy: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-3.5" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>',
    check: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-3.5" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>',
    play: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path></svg>',
    pause: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="14" y="3" width="5" height="18" rx="1"></rect><rect x="5" y="3" width="5" height="18" rx="1"></rect></svg>',
    replay: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>'
  };

  /* ---------- Language ---------- */
  function applyLang() {
    var l = lang();
    document.documentElement.lang = l;
    $$('.lv [data-es][data-en], .skip[data-es], title[data-es]').forEach(function (n) { n.innerHTML = n.getAttribute('data-' + l); });
    $$('.lv [data-i18n-attr]').forEach(function (n) {
      ['alt', 'aria-label', 'title', 'placeholder', 'data-value'].forEach(function (a) {
        var v = n.getAttribute('data-' + l + '-' + a); if (v !== null) n.setAttribute(a, v);
      });
    });
    document.documentElement.classList.remove('lv-en-pending', 'lv-en-js'); renderCopy(); renderInk(); renderDock(); filterQF();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#site-nav .lang button[data-lang]');
    if (!b) return;
    var l = b.getAttribute('data-lang');
    try { localStorage.setItem(KEY, l); localStorage.setItem(KEY2, l); } catch (x) {}
    applyLang();
    track('language_changed', { to_lang: l });
  });

  /* ---------- Christmas edition ---------- */
  document.addEventListener('click', function (e) {
    if (!(e.target.closest && e.target.closest('[data-lights-off]'))) return;
    try { localStorage.setItem('csc_navidad_off', '1'); sessionStorage.removeItem('csc_navidad_preview'); } catch (x) {}
    document.documentElement.classList.remove('csc-xmas');
  });

  /* ---------- Reveal (content stays visible without scripts) ---------- */
  function reveal() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (!en.isIntersecting) return; en.target.classList.add('reveal-on'); en.target.classList.remove('reveal-pre'); io.unobserve(en.target); });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.lv [data-reveal]').forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.9) { el.classList.add('reveal-pre'); io.observe(el); }
    });
  }

  /* ---------- Copy buttons ---------- */
  function renderCopy() {
    $$('.lv button[data-copy-es]').forEach(function (b) {
      var done = b.getAttribute('data-done') === '1';
      b.innerHTML = (done ? I.check : I.copy) + '<span data-copy-label>' + (done ? t('Copiado', 'Copied') : t('Copiar', 'Copy')) + '</span>';
    });
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); } document.body.removeChild(ta);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lv button[data-copy-es]');
    if (!b) return;
    copyText(b.getAttribute('data-copy-' + lang())).then(function () {
      b.setAttribute('data-done', '1'); renderCopy();
      clearTimeout(b._t); b._t = setTimeout(function () { b.removeAttribute('data-done'); renderCopy(); }, 2200);
    }, function () {});
  });

  /* ---------- Ink scene: click to play, pause, replay ---------- */
  var ink = { started: false, playing: false, ended: false, failed: false };
  function renderInk() {
    var fig = $('.lv [data-ink]'); if (!fig) return;
    var btn = $('[data-ink-btn]', fig);
    var label = ink.playing ? t('Pausar animación', 'Pause animation') : ink.ended ? t('Volver a ver', 'Replay animation') : t('Ver cómo nos acercamos', 'Watch us reconnect');
    $('[data-ink-icon]', btn).innerHTML = ink.playing ? I.pause : ink.ended ? I.replay : I.play;
    $('[data-ink-label]', btn).textContent = ' ' + label;
    btn.setAttribute('aria-label', label);
    var msg = $('[data-ink-msg]', fig);
    if (ink.failed) {
      if (!msg) { msg = document.createElement('p'); msg.setAttribute('role', 'status'); msg.setAttribute('data-ink-msg', ''); msg.className = 'mt-3 text-sm text-ink-soft'; fig.appendChild(msg); }
      msg.textContent = t('No pudimos reproducirlo. Puedes volver a intentarlo.', 'Playback failed. You can try again.');
    } else if (msg) { msg.remove(); }
  }
  function bindInk() {
    var fig = $('.lv [data-ink]'); if (!fig) return;
    var v = $('video', fig);
    v.addEventListener('play', function () { ink.playing = true; renderInk(); });
    v.addEventListener('pause', function () { ink.playing = false; renderInk(); });
    v.addEventListener('ended', function () { ink.playing = false; ink.ended = true; renderInk(); });
    v.addEventListener('error', function () { ink.playing = false; ink.failed = true; renderInk(); });
    $('[data-ink-btn]', fig).addEventListener('click', function () {
      if (ink.playing) { v.pause(); return; }
      if (!ink.started) { v.src = v.getAttribute('data-src'); ink.started = true; }
      if (ink.ended) v.currentTime = 0;
      ink.failed = false;
      var p = v.play();
      if (p && p.then) p.then(function () { ink.ended = false; renderInk(); }, function () { ink.failed = true; renderInk(); });
    });
  }

  /* ---------- Floating phone menu ---------- */
  var dockOpen = false;
  function renderDock() {
    var tog = $('.lv [data-dock-toggle]'); if (!tog) return;
    var menu = $('#dock-menu'), back = $('.lv [data-dock-backdrop]');
    menu.hidden = !dockOpen; back.hidden = !dockOpen;
    tog.setAttribute('aria-expanded', dockOpen ? 'true' : 'false');
    var svg = $('svg', tog), span = $('span', tog);
    var tmp = document.createElement('div'); tmp.innerHTML = tog.getAttribute(dockOpen ? 'data-icon-open' : 'data-icon-closed');
    if (svg && tmp.firstChild) svg.replaceWith(tmp.firstChild);
    if (span) { span.removeAttribute('data-es'); span.removeAttribute('data-en'); span.textContent = dockOpen ? t('Cerrar', 'Close') : t('Más', 'More'); }
  }
  function setDock(v) { dockOpen = v; renderDock(); }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.lv [data-dock-toggle]')) { setDock(!dockOpen); return; }
    if (e.target.closest && e.target.closest('.lv [data-dock-backdrop]')) { setDock(false); return; }
    if (e.target.closest && e.target.closest('.lv [data-qf-open]')) { setDock(false); openQF(); }
  });

  /* ---------- Quick find ---------- */
  var qf, qfOverlay, qfInput, lastFocus;
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function items() { return $$('[cmdk-item]', qf).filter(function (i) { return !i.hidden; }); }
  function select(i) {
    var list = items(); list.forEach(function (it, k) { var on = k === i; it.setAttribute('data-selected', on ? 'true' : 'false'); it.setAttribute('aria-selected', on ? 'true' : 'false'); });
    if (list[i]) list[i].scrollIntoView({ block: 'nearest' });
  }
  function current() { var list = items(); for (var k = 0; k < list.length; k++) if (list[k].getAttribute('data-selected') === 'true') return k; return -1; }
  function filterQF() {
    if (!qf) return;
    var q = norm(qfInput.value).split(/\s+/).filter(Boolean);
    $$('[cmdk-item]', qf).forEach(function (it) {
      var v = norm((it.getAttribute('data-value') || '') + ' ' + it.textContent);
      it.hidden = !q.every(function (w) { return v.indexOf(w) !== -1; });
    });
    $$('[cmdk-group]', qf).forEach(function (g) { g.hidden = !$$('[cmdk-item]', g).some(function (it) { return !it.hidden; }); });
    var empty = $('[cmdk-empty]', qf);
    if (empty) empty.hidden = items().length !== 0;
    select(0);
  }
  function openQF() {
    if (!qf) return;
    lastFocus = document.activeElement;
    qf.hidden = false; qfOverlay.hidden = false; document.documentElement.style.overflow = 'hidden';
    qfInput.value = ''; filterQF(); setTimeout(function () { qfInput.focus(); }, 20);
  }
  function closeQF() {
    if (!qf || qf.hidden) return;
    qf.hidden = true; qfOverlay.hidden = true; document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function go(it) { if (it) { closeQF(); window.location.href = it.getAttribute('data-href'); } }
  function bindQF() {
    qf = $('.lv [data-qf]'); qfOverlay = $('.lv [data-qf-overlay]'); if (!qf) return;
    qfInput = $('input', qf);
    var empty = $('[cmdk-empty]', qf);
    if (!empty) {
      empty = document.createElement('div'); empty.setAttribute('cmdk-empty', ''); empty.setAttribute('role', 'presentation'); empty.className = 'py-6 text-center text-sm'; empty.hidden = true;
      empty.setAttribute('data-es', 'Nada con esas palabras todavía. Prueba con: berrinche, pantalla, sueño, hermanos.');
      empty.setAttribute('data-en', 'Nothing with those words yet. Try: tantrum, screen, sleep, siblings.');
      empty.textContent = empty.getAttribute('data-' + lang());
      var list = $('[cmdk-list]', qf); var sizer = list && list.firstElementChild; (sizer || list || qf).insertBefore(empty, (sizer || list || qf).firstChild);
    }
    qfInput.addEventListener('input', filterQF);
    qf.addEventListener('keydown', function (e) {
      var n = items().length;
      if (e.key === 'ArrowDown') { e.preventDefault(); select(Math.min(n - 1, current() + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); select(Math.max(0, current() - 1)); }
      else if (e.key === 'Enter') { e.preventDefault(); go(items()[current()]); }
      else if (e.key === 'Escape') { e.preventDefault(); closeQF(); }
    });
    qf.addEventListener('mousemove', function (e) { var it = e.target.closest('[cmdk-item]'); if (it) select(items().indexOf(it)); });
    qf.addEventListener('click', function (e) {
      var it = e.target.closest('[cmdk-item]'); if (it) { go(it); return; }
      if (e.target.closest('button') && !e.target.closest('[cmdk-input-wrapper]')) closeQF();
    });
    qfOverlay.addEventListener('click', closeQF);
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); qf.hidden ? openQF() : closeQF(); }
    });
  }

  /* ---------- Plausible: keep the homepage events already in use ---------- */
  function bindTracking() {
    $$('.lv a[data-door]').forEach(function (a) {
      a.addEventListener('click', function () {
        var m = a.getAttribute('data-door');
        try { localStorage.setItem('csc_momento', m); } catch (x) {}
        track('momento_selected', { momento: m, language: lang() });
      });
    });
    $$('.lv a[href^="/apoyo/"]').forEach(function (a) {
      var slug = a.getAttribute('href').split('/').pop();
      if (!slug) return;
      a.addEventListener('click', function () { track('protocol_click_from_home', { protocol_slug: slug, momento: (function () { try { return localStorage.getItem('csc_momento') || 'none'; } catch (x) { return 'none'; } })() }); });
    });
    var br = document.getElementById('metodo');
    if (br && 'IntersectionObserver' in window) {
      var bo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { track('Home: Bridge View', { language: lang() }); bo.disconnect(); } }, { threshold: 0.4 });
      bo.observe(br);
    }
    $$('.lv a[href="/metodo/"]').forEach(function (a) { a.addEventListener('click', function () { track('Home: Method Bridge Click', { language: lang() }); }); });
  }

  function init() { bindInk(); bindQF(); bindTracking(); applyLang(); reveal(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
