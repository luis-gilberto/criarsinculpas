/* Criar Sin Culpas · site footer (Edition 2027)
   Mount: <div id="site-footer"></div>. Carries the "Site by LG Studio" credit on every page. */
(function () {
  'use strict';

  var LANG_KEY = 'lg_parent_lang';
  var LANG_KEY_BRAND = 'csc_lang';

  function getLang() {
    try { return localStorage.getItem(LANG_KEY) || localStorage.getItem(LANG_KEY_BRAND) || 'es'; }
    catch (e) { return 'es'; }
  }
  function t(es, en, tag) {
    tag = tag || 'span';
    return '<' + tag + ' data-es="' + es + '" data-en="' + en + '">' + es + '</' + tag + '>';
  }
  function a(href, es, en, ext) {
    return '<li><a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') +
      ' data-es="' + es + '" data-en="' + en + '">' + es + '</a></li>';
  }

  function markup() {
    var y = new Date().getFullYear();
    return '' +
      '<footer class="csc-foot" role="contentinfo">' +
        '<div class="csc-foot-in">' +
          '<div class="csc-foot-brand">' +
            '<a class="csc-foot-mark" href="/" aria-label="Criar Sin Culpas"><img class="csc-logo" src="/img/brand/csc-logo-dark.svg" alt="" width="1490" height="232" loading="lazy" decoding="async"></a>' +
            t('Un espacio de apoyo emocional para madres y padres que quieren criar con conexión, no con culpa.',
              'An emotional support space for parents who want to raise their children with connection, not guilt.', 'p') +
          '</div>' +
          '<div class="csc-foot-col"><h2>' + t('Explorar', 'Explore') + '</h2><ul>' +
            a('/apoyo/', 'Guías', 'Guides') + a('/aprende/', 'Aprende', 'Learn') +
            a('/metodo/', 'El Método', 'The Method') + a('https://app.criarsinculpas.com/', 'El Estudio', 'El Estudio') +
          '</ul></div>' +
          '<div class="csc-foot-col"><h2>' + t('Nari', 'Nari') + '</h2><ul>' +
            a('/sobre-nari/', 'Sobre Nari', 'About Nari') + a('/inscripcion/', 'Inscripciones', 'Early access') +
            a('https://instagram.com/criarsinculpas', 'Instagram', 'Instagram', true) +
            a('mailto:hola@criarsinculpas.com', 'Escríbenos', 'Write to us') +
          '</ul></div>' +
          '<div class="csc-foot-col"><h2>' + t('Legal', 'Legal') + '</h2><ul>' +
            a('/privacidad/', 'Política de privacidad', 'Privacy policy') + a('/descargo.html', 'Aviso', 'Disclaimer') +
          '</ul></div>' +
        '</div>' +
        '<div class="csc-foot-base">' +
          '<span>© ' + y + ' Criar Sin Culpas. ' + t('Esto no reemplaza orientación médica o profesional.', 'This does not replace medical or professional advice.') + '</span>' +
          '<span class="csc-credits">' +
            '<a href="https://www.instagram.com/sharnay_photography/" target="_blank" rel="noopener noreferrer">' + t('Fotografía: Sharnay Photography', 'Photography: Sharnay Photography') + '</a>' +
            '<a class="csc-lg" href="https://lgpractice.com/" target="_blank" rel="noopener">Site by LG Studio</a>' +
          '</span>' +
        '</div>' +
      '</footer>';
  }

  function applyFooterLang(lang) {
    document.querySelectorAll('#site-footer [data-es][data-en]').forEach(function (el) {
      el.innerHTML = el.getAttribute('data-' + lang);
    });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.lang button[data-lang], [data-set-lang]');
    if (!btn) return;
    applyFooterLang(btn.getAttribute('data-lang') || btn.getAttribute('data-set-lang') || getLang());
  });

  function boot() {
    var mount = document.getElementById('site-footer');
    if (!mount || mount.getAttribute('data-footer-injected') === '1') return;
    mount.innerHTML = markup();
    mount.setAttribute('data-footer-injected', '1');
    applyFooterLang(getLang());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
