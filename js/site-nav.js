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
  var STUDIO = { id: 'estudio', href: '/portal/', es: 'El Estudio', en: 'El Estudio' };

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
