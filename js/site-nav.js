/* Criar Sin Culpas · site header (Edition 2027)
   Mount: <div id="site-nav" data-active="guias" data-theme="overlay|solid"></div>
   Keeps the legacy hooks (.lang button[data-lang], #ham, #mobileNav) so each page's
   own language engine keeps working. */
(function () {
  'use strict';

  var LANG_KEY = 'lg_parent_lang';
  var LANG_KEY_BRAND = 'csc_lang';

  var NAV_LINKS = [
    { id: 'guias', href: '/apoyo/', es: 'Guías', en: 'Guides' },
    { id: 'aprende', href: '/aprende/', es: 'Aprende', en: 'Learn' },
    { id: 'metodo', href: '/metodo/', es: 'El Método', en: 'The Method' },
    { id: 'sobre-nari', href: '/sobre-nari/', es: 'Sobre Nari', en: 'About Nari' }
  ];
  var STUDIO = { id: 'estudio', href: 'https://app.criarsinculpas.com/', es: 'El Estudio', en: 'El Estudio' };

  function getLang() {
    try { return localStorage.getItem(LANG_KEY) || localStorage.getItem(LANG_KEY_BRAND) || 'es'; }
    catch (e) { return 'es'; }
  }
  function setLang(l) {
    try { localStorage.setItem(LANG_KEY, l); localStorage.setItem(LANG_KEY_BRAND, l); } catch (e) {}
  }

  function link(item, activeId, cls) {
    var a = item.id === activeId ? ' aria-current="page"' : '';
    return '<a class="' + (cls || '') + '" href="' + item.href + '" data-nav="' + item.id + '"' + a +
      ' data-es="' + item.es + '" data-en="' + item.en + '">' + item.es + '</a>';
  }

  function langPill() {
    return '<div class="lang" role="group" aria-label="Idioma / Language">' +
      '<button type="button" data-lang="es" aria-pressed="true">ES</button>' +
      '<button type="button" data-lang="en" aria-pressed="false">EN</button></div>';
  }

  function markup(activeId) {
    var links = NAV_LINKS.map(function (i) { return link(i, activeId, 'csc-nav-link'); }).join('');
    var mlinks = NAV_LINKS.map(function (i, n) {
      return '<li><span class="n">0' + (n + 1) + '</span>' + link(i, activeId, '') + '</li>';
    }).join('');
    return '' +
      '<header class="csc-nav">' +
        '<div class="csc-nav-in">' +
          '<a class="csc-mark" href="/" aria-label="Criar Sin Culpas"><i class="dot" aria-hidden="true"></i>Criar Sin Culpas</a>' +
          '<nav class="csc-nav-links" aria-label="Principal">' + links +
            link(STUDIO, activeId, 'csc-nav-link csc-studio') + '</nav>' +
          '<div class="csc-nav-end">' + langPill() +
            '<button class="ham" id="ham" type="button" aria-label="Menú" aria-expanded="false" aria-controls="mobileNav">' +
            '<span></span><span></span></button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<div class="mobile-nav" id="mobileNav" aria-label="Menú">' +
        '<ul>' + mlinks + '<li><span class="n">05</span>' + link(STUDIO, activeId, '') + '</li></ul>' +
        '<div class="mobile-foot">' + langPill() +
          '<p data-es="Un espacio de apoyo para los días reales" data-en="A support space for real days">Un espacio de apoyo para los días reales</p></div>' +
      '</div>';
  }

  function applyNavLang(lang) {
    document.querySelectorAll('#site-nav [data-es][data-en]').forEach(function (el) {
      el.innerHTML = el.getAttribute('data-' + lang);
    });
    document.querySelectorAll('#site-nav .lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
  }

  function initDrawer() {
    var ham = document.getElementById('ham'), nav = document.getElementById('mobileNav');
    if (!ham || !nav || ham.dataset.bound) return;
    ham.dataset.bound = '1';
    function set(open) {
      nav.classList.toggle('open', open); ham.classList.toggle('open', open);
      ham.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.classList.toggle('csc-nav-open', open);
    }
    ham.addEventListener('click', function () { set(!nav.classList.contains('open')); });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  function initScroll(mount) {
    if (mount.getAttribute('data-theme') !== 'overlay') return;
    var on = false;
    function tick() {
      var s = window.scrollY > 24;
      if (s !== on) { on = s; mount.classList.toggle('is-scrolled', s); }
    }
    window.addEventListener('scroll', tick, { passive: true }); tick();
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('#site-nav .lang button');
    if (!btn) return;
    var lang = btn.getAttribute('data-lang');
    setLang(lang);
    document.documentElement.lang = lang;
    applyNavLang(lang);
  });


  /* ── El Estudio threshold ── */
  var TH = null;
  function thresholdMarkup() {
    return '<div class="csc-threshold" id="csc-threshold" role="dialog" aria-modal="true" aria-labelledby="csc-th-h">' +
      '<div class="csc-threshold-in">' +
        '<svg class="arch" viewBox="0 0 240 230" aria-hidden="true">' +
          '<path class="glow" d="M60 200 V110 a60 60 0 0 1 120 0 V200 Z"/>' +
          '<path class="th-door" pathLength="1" d="M60 200 L60 110 A60 60 0 0 1 180 110 L180 200"/>' +
          '<path class="floor" pathLength="1" d="M10 200 L230 200"/>' +
          '<circle class="dot" cx="120" cy="186" r="5"/>' +
        '</svg>' +
        '<div class="t-txt">' +
          '<div class="t-lbl" data-es="Criar Sin Culpas · El Estudio" data-en="Criar Sin Culpas · El Estudio">Criar Sin Culpas · El Estudio</div>' +
          '<h2 id="csc-th-h" data-es="Estás entrando a &lt;span&gt;El Estudio&lt;/span&gt;" data-en="You are entering &lt;span&gt;El Estudio&lt;/span&gt;">Estás entrando a <span>El Estudio</span></h2>' +
          '<p data-es="El espacio guiado de Nari para llevar el método a tu casa, clase por clase." data-en="Nari\'s guided space for bringing the method home, one class at a time.">El espacio guiado de Nari para llevar el método a tu casa, clase por clase.</p>' +
          '<div class="t-note" data-es="Se abre con tu código de invitación" data-en="It opens with your invitation code">Se abre con tu código de invitación</div>' +
          '<div class="t-acts">' +
            '<button type="button" class="t-go" data-es="Entrar a El Estudio" data-en="Enter El Estudio">Entrar a El Estudio</button>' +
            '<button type="button" class="t-stay" data-es="Seguir en el sitio" data-en="Stay on the site">Seguir en el sitio</button>' +
          '</div>' +
          '<a class="t-wait" href="/inscripcion/" data-es="¿Aún no tienes código? Únete a la lista" data-en="No code yet? Join the list">¿Aún no tienes código? Únete a la lista</a>' +
        '</div>' +
      '</div></div>';
  }
  function track(n, p) { try { if (window.track) window.track(n, p || {}); else if (window.plausible) window.plausible(n, { props: p || {} }); } catch (e) {} }
  function openThreshold(href, from) {
    if (!TH) {
      var w = document.createElement('div'); w.innerHTML = thresholdMarkup();
      TH = w.firstChild; document.body.appendChild(TH);
      TH.querySelector('.t-stay').addEventListener('click', closeThreshold);
      TH.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeThreshold();
        if (e.key === 'Tab') { var b = TH.querySelectorAll('button, a[href]'); var f = b[0], l = b[b.length - 1];
          if (e.shiftKey && document.activeElement === f) { e.preventDefault(); l.focus(); }
          else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f.focus(); } }
      });
    }
    var lang = getLang();
    TH.querySelectorAll('[data-es][data-en]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + lang); });
    var go = TH.querySelector('.t-go');
    go.onclick = function () {
      track('estudio_entered', { from: from });
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) { location.href = href; return; }
      TH.classList.add('entering'); setTimeout(function () { location.href = href; }, 1050);
    };
    TH._return = document.activeElement;
    TH.classList.remove('entering'); TH.classList.add('open');
    document.documentElement.classList.add('csc-threshold-on');
    setTimeout(function () { go.focus({ preventScroll: true }); }, 400);
    track('estudio_threshold_opened', { from: from });
  }
  function closeThreshold() {
    if (!TH) return;
    TH.classList.remove('open'); document.documentElement.classList.remove('csc-threshold-on');
    if (TH._return && TH._return.focus) TH._return.focus();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://app.criarsinculpas.com"], a[data-estudio]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    if (location.hostname === 'app.criarsinculpas.com') return;
    e.preventDefault();
    var mn = document.getElementById('mobileNav'); if (mn) mn.classList.remove('open');
    document.documentElement.classList.remove('csc-nav-open');
    openThreshold(a.getAttribute('href'), location.pathname + '#' + (a.getAttribute('data-nav') || a.className || 'link'));
  });
  window.cscOpenThreshold = function (href, from) { openThreshold(href || 'https://app.criarsinculpas.com/', from || 'api'); };

  function boot() {
    var mount = document.getElementById('site-nav');
    if (!mount || mount.getAttribute('data-nav-injected') === '1') return;
    if (!mount.getAttribute('data-theme')) mount.setAttribute('data-theme', 'solid');
    mount.innerHTML = markup(mount.getAttribute('data-active') || '');
    mount.setAttribute('data-nav-injected', '1');
    applyNavLang(getLang());
    initDrawer();
    initScroll(mount);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

try {
  console.log('%cCriar Sin Culpas', 'font:500 22px "Cormorant Garamond",Georgia,serif;color:#18242F');
  console.log('%cDiseñado y construido por LG Studio · lgpractice.com', 'color:#BC6044;font-size:12px');
} catch (e) {}
