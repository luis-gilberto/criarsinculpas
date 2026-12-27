/* Criar Sin Culpas public pages (ported from the approved Lovable design, Dec 27, 2026).
   Language, reveals, copy buttons, breathing guide, phrase dial, guide feedback, article reading tools,
   the waitlist form, and the same Plausible events each page sent before. Shared nav, footer and track.js are untouched. */
(function () {
  'use strict';
  var KEY = 'lg_parent_lang', KEY2 = 'csc_lang';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function lang() { try { return localStorage.getItem(KEY) || localStorage.getItem(KEY2) || 'es'; } catch (e) { return 'es'; } }
  function t(es, en) { return lang() === 'en' ? en : es; }
  function track(name, props) { if (typeof window.track === 'function') window.track(name, props || {}); }
  function json(id) { var n = document.getElementById(id); try { return n ? JSON.parse(n.textContent) : null; } catch (e) { return null; } }
  var PAGE = json('lv-page') || {};
  var PHRASES = json('lv-phrases') || [];
  function gtrack(name, props) { // guide events carried the layout version on live
    var p = { layout_version: 'arc_v2' }; for (var k in (props || {})) p[k] = props[k]; track(name, p);
  }
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var I = {
    copy: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-copy size-3.5" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>',
    check: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-3.5" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>',
    play: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play size-3" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path></svg>',
    pause: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause size-3" aria-hidden="true"><rect x="14" y="3" width="5" height="18" rx="1"></rect><rect x="5" y="3" width="5" height="18" rx="1"></rect></svg>'
  };

  /* ---------- Language ---------- */
  function applyLang() {
    var l = lang();
    document.documentElement.lang = l;
    $$('.lv [data-es][data-en], .skip[data-es]').forEach(function (n) { n.innerHTML = n.getAttribute('data-' + l); });
    $$('.lv [data-i18n-attr]').forEach(function (n) {
      ['alt', 'aria-label', 'title', 'placeholder', 'href'].forEach(function (a) {
        var v = n.getAttribute('data-' + l + '-' + a); if (v !== null) n.setAttribute(a, v);
      });
    });
    renderCopy(); renderBreath(); renderDial(); renderFull(); renderFeedback();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#site-nav .lang button[data-lang]');
    if (!b) return;
    var l = b.getAttribute('data-lang');
    try { localStorage.setItem(KEY, l); localStorage.setItem(KEY2, l); } catch (x) {}
    applyLang();
    var p = { to_lang: l }; if (PAGE.loc) p.location = PAGE.loc;
    if (PAGE.loc && PAGE.kind !== 'guide') track('language_changed', p);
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
    $$('.lv button[data-copy]').forEach(function (b) {
      var done = b.getAttribute('data-done') === '1';
      b.innerHTML = (done ? I.check : I.copy) + (done ? t('Copiado', 'Copied') : (b.getAttribute('data-label-' + lang()) || b.getAttribute('data-label-es')));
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
    var b = e.target.closest && e.target.closest('.lv button[data-copy]');
    if (!b) return;
    var text;
    if (b.hasAttribute('data-copy-dial')) {
      var p = PHRASES[dial] && PHRASES[dial][lang()]; text = p ? p.phrase : '';
      var es = PHRASES[dial] && PHRASES[dial].es;
      if (es) gtrack(PAGE.copyEv || 'phrase_copied', PAGE.copyEv === 'Phrase copied'
        ? { card: es.mode.toLowerCase().replace(/[^a-z0-9]+/g, '_'), mode: es.mode, level: es.level, language: lang() }
        : { mode: es.mode, level: es.level, language: lang() });
    } else text = b.getAttribute('data-copy-' + lang()) || b.getAttribute('data-copy-es');
    if (b.getAttribute('data-track') === 'share_copy_link') gtrack('share_copy_link', {});
    copyText(text).then(function () {
      b.setAttribute('data-done', '1'); renderCopy();
      clearTimeout(b._t); b._t = setTimeout(function () { b.removeAttribute('data-done'); renderCopy(); }, 2200);
    }, function () {});
  });

  /* ---------- Breathing guide: four seconds in, four out ---------- */
  var breath = { running: false, inhale: true, id: 0 };
  function renderBreath() {
    $$('.lv [data-breath]').forEach(function (d) {
      var ring = d.querySelector('.size-16 > span:nth-child(2)');
      var word = d.querySelector('p'), btn = d.querySelector('button');
      if (ring) { ring.style.animation = breath.running ? 'breathe 8s ease-in-out infinite' : ''; ring.style.transform = breath.running ? '' : 'scale(.8)'; }
      if (word) word.textContent = breath.running ? (breath.inhale ? t('Inhala', 'Breathe in') : t('Exhala', 'Breathe out')) : t('Respira', 'Breathe');
      if (btn) btn.innerHTML = (breath.running ? I.pause : I.play) + (breath.running ? t('Pausar', 'Pause') : t('Respirar conmigo', 'Breathe with me'));
    });
  }
  function setBreath(on) {
    breath.running = on; breath.inhale = true; clearInterval(breath.id);
    if (on) breath.id = setInterval(function () { breath.inhale = !breath.inhale; renderBreath(); }, 4000);
    renderBreath();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lv [data-breath] button');
    if (b) setBreath(!breath.running);
  });

  /* ---------- Phrase dial ---------- */
  var dial = 0;
  function bars(level) {
    var s = '<span class="flex items-end gap-[3px]" aria-hidden="true">';
    for (var n = 1; n <= 3; n++) s += '<span class="w-[5px] rounded-full ' + (n <= level ? 'bg-peach' : 'bg-paper/25') + '" style="height:' + (6 + n * 4) + 'px"></span>';
    return s + '</span>';
  }
  function renderDial() {
    var panel = $('.lv #frase-panel'); if (!panel || !PHRASES.length) return;
    $$('.lv [data-dial-tab]').forEach(function (b) {
      var n = +b.getAttribute('data-dial-tab'), on = n === dial;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.classList.toggle('bg-navy-soft', on); b.classList.toggle('bg-navy', !on); b.classList.toggle('hover:bg-navy-soft/60', !on);
      var spans = b.querySelectorAll(':scope > span');
      var lbl = spans[0] && spans[0].querySelector('.lbl'), mode = spans[1];
      if (lbl) { lbl.classList.toggle('text-peach', on); lbl.classList.toggle('text-on-navy-soft', !on); }
      if (mode) { mode.classList.toggle('text-paper', on); mode.classList.toggle('text-on-navy-soft', !on); }
    });
    var p = PHRASES[dial][lang()];
    panel.setAttribute('aria-labelledby', 'frase-tab-' + dial);
    var btn = panel.querySelector('button[data-copy-dial]');
    panel.querySelector('p').innerHTML = '<strong class="lbl mr-2 text-[0.62rem] text-peach">' + t('Cuándo', 'When') + '</strong>' + esc(p.when);
    panel.querySelectorAll('p')[1].textContent = '“' + p.phrase + '”';
    var hint = btn && btn.nextElementSibling; if (hint) hint.textContent = p.hint;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lv [data-dial-tab]');
    if (!b) return;
    dial = +b.getAttribute('data-dial-tab');
    var panel = $('.lv #frase-panel'); if (panel) { panel.classList.remove('rise-in'); void panel.offsetWidth; panel.classList.add('rise-in'); }
    renderDial();
  });
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('.lv [data-dial-tab]');
    if (!b || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    var tabs = $$('.lv [data-dial-tab]'); dial = (dial + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
    renderDial(); tabs[dial].focus(); e.preventDefault();
  });

  /* ---------- Guide: feedback, share, cards, cross links ---------- */
  var feedback = null;
  function renderFeedback() {
    var box = $('.lv [data-feedback]'); if (!box) return;
    var sheet = box.closest('.sheet');
    if (!sheet._orig) sheet._orig = sheet.innerHTML;
    if (feedback === null) return;
    var h = sheet.querySelector('h2').outerHTML;
    if (feedback === 'yes') sheet.innerHTML = h + '<p class="mx-auto mt-3 max-w-sm text-ink-soft" role="status">' + t('Qué bueno. Ese poco también cuenta.', 'Good. That little bit counts too.') + '</p>';
    else sheet.innerHTML = h + '<div role="status"><p class="mx-auto mt-3 max-w-sm text-ink-soft">' + t('Está bien. No tienes que resolverlo a solas ni todo hoy.', 'That is okay. You do not have to solve it alone or all today.') +
      '</p><div class="mt-5 flex flex-wrap justify-center gap-3"><a href="/apoyo/" class="btn btn-navy" data-secondary="all_guides">' + t('Ver todas las guías', 'See all guides') +
      '</a><a href="/metodo/" class="btn btn-ghost" data-secondary="method">' + t('Conocer el método', 'Explore the method') + '</a></div></div>';
  }
  document.addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('.lv [data-feedback]');
    if (f) {
      feedback = f.getAttribute('data-feedback');
      var v = feedback === 'yes' ? 'better' : 'need_support';
      gtrack('checkin_initial_response', { value: v, step1_response: v });
      renderFeedback(); return;
    }
    var s = e.target.closest && e.target.closest('.lv [data-secondary]');
    if (s) { gtrack('checkin_secondary_choice', { choice: s.getAttribute('data-secondary') }); return; }
    var w = e.target.closest && e.target.closest('.lv a[data-track="share_whatsapp"]');
    if (w) { gtrack('share_whatsapp', { context: 'caregiver_alignment' }); return; }
    var x = e.target.closest && e.target.closest('.lv a[data-cross]');
    if (x) { gtrack('cross_nav', { from: PAGE.protocol, to: (x.getAttribute('href') || '').replace('/apoyo/', '').replace(/-/g, '_') }); return; }
    var mc = e.target.closest && e.target.closest('.lv a[data-method-cta]');
    if (mc) { track('method_cta_clicked', { language: lang() }); return; }
    var g = e.target.closest && e.target.closest('.lv a[data-guide-card]');
    if (g) { track('card_opened', { guide: g.getAttribute('data-guide-card'), language: lang() }); return; }
  });
  document.addEventListener('toggle', function (e) {
    if (PAGE.kind !== 'guide' || !e.target.matches || !e.target.matches('.lv details') || !e.target.open) return;
    var s = e.target.querySelector('summary');
    gtrack('card_opened', { topic: s ? s.textContent.replace(/\+$/, '').trim().slice(0, 60) : '' });
  }, true);

  /* ---------- Aprende library: topic filter ---------- */
  function setTema(id, fromClick) {
    var chips = $$('.lv [data-tema]'); if (!chips.length) return;
    chips.forEach(function (c) {
      var on = c.getAttribute('data-tema') === id;
      ['bg-navy', 'text-paper'].forEach(function (k) { c.classList.toggle(k, on); });
      ['bg-sheet', 'text-navy', 'shadow-sheet', 'hover:bg-peach-soft'].forEach(function (k) { c.classList.toggle(k, !on); });
      if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
    });
    $$('.lv li[data-topic]').forEach(function (li) { li.hidden = !!id && li.getAttribute('data-topic') !== id; });
    if (fromClick) {
      try { history.replaceState(null, '', id ? '?tema=' + id : location.pathname); } catch (e) {}
      track('aprende_topic_filter', { topic: id || 'todo', location: 'aprende' });
    }
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.lv [data-tema]');
    if (!c) return; e.preventDefault(); setTema(c.getAttribute('data-tema'), true);
  });

  /* ---------- Article: reading progress, contents, full read ---------- */
  function chapters() { return $$('.lv details[id^="cap-"]'); }
  function renderFull() {
    var b = $('.lv [data-fullread]'); if (!b) return;
    var cs = chapters(), all = cs.length && cs.every(function (d) { return d.open; });
    b.setAttribute('aria-pressed', all ? 'true' : 'false');
    b.textContent = all ? t('Lectura breve', 'Short read') : t('Lectura completa', 'Full read');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lv [data-fullread]');
    if (b) { var cs = chapters(), all = cs.every(function (d) { return d.open; }); cs.forEach(function (d) { d.open = !all; }); renderFull(); return; }
    var go = e.target.closest && e.target.closest('.lv [data-go]');
    if (go) { var d = document.getElementById('cap-' + go.getAttribute('data-go')); if (d) { d.open = true; requestAnimationFrame(function () { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); } }
  });
  document.addEventListener('toggle', function (e) { if (e.target.id && /^cap-/.test(e.target.id)) renderFull(); }, true);
  var bar = $('.lv [data-progress]');
  if (bar) {
    var onScroll = function () { var h = document.documentElement; bar.style.transform = 'scaleX(' + Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + ')'; };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- Waitlist form (same endpoint, fields and events as before) ---------- */
  function initForm() {
    var form = $('#fundador-form'); if (!form) return;
    function pageProps(x) { var p = { page_type: 'founding', offer_stage: 'waitlist', guide: (document.body && document.body.dataset.guide) || 'learning_layer', language: lang() }; for (var k in (x || {})) p[k] = x[k]; return p; }
    function ftrack(n, x) { track(n, pageProps(x)); }
    $$('[data-track-cta]').forEach(function (a) { a.addEventListener('click', function () { ftrack('founding_cta_click', { cta: a.getAttribute('data-track-cta'), location_detail: 'inscripcion' }); }); });
    if ('IntersectionObserver' in window) $$('[data-track-section]').forEach(function (el) {
      var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (!x.isIntersecting) return; ftrack('founding_section_view', { section: el.getAttribute('data-track-section') }); io.disconnect(); }); }, { threshold: 0.35 });
      io.observe(el);
    });
    var fired = {};
    function depth() { var h = document.documentElement.scrollHeight - innerHeight; if (h <= 0) return; var pct = Math.round(scrollY / h * 100); [25, 50, 75, 100].forEach(function (m) { if (pct >= m && !fired[m]) { fired[m] = 1; ftrack('founding_scroll_depth', { depth_pct: m }); } }); }
    addEventListener('scroll', depth, { passive: true }); depth();
    var started = false;
    form.addEventListener('focusin', function () { if (!started) { started = true; ftrack('founding_form_started'); } });
    var sel = $('#f-interes', form);
    if (sel) sel.addEventListener('change', function () { ftrack('founding_interest_selected', { interes: sel.value || 'No especificó' }); });
    var btn = form.querySelector('[data-submit]');
    var err = document.createElement('p'); err.setAttribute('role', 'alert'); err.className = 'text-sm font-medium text-terracotta-deep'; err.hidden = true;
    if (btn) btn.after(err);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var interes = sel ? (sel.value || 'No especificó') : 'No especificó';
      var label = btn.innerHTML; btn.disabled = true; btn.textContent = t('Enviando…', 'Sending…'); err.hidden = true;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }).then(function (r) { return r.ok; }, function () { return false; }).then(function (ok) {
        if (!ok) {
          ftrack('founding_waitlist_error', { interes: interes });
          err.textContent = t('No pudimos enviar tu inscripción. Inténtalo de nuevo en unos minutos.', "We couldn't send your sign-up. Please try again in a few minutes.");
          err.hidden = false; btn.disabled = false; btn.innerHTML = label; return;
        }
        var v = function (n) { var f = form.querySelector('[name=' + n + ']'); return !!(f && f.value.trim()); };
        ftrack('founding_waitlist_joined', { interes: interes, has_challenge: v('Desafio_Principal'), has_child_age: v('Edad_Hijo'), has_topic: v('Tema_Interes') });
        var done = document.createElement('div'); done.className = 'sheet p-8 text-center sm:p-12'; done.setAttribute('role', 'status');
        done.innerHTML = '<h3 class="h-xl mt-5">' + t('Gracias', 'Thank you') + '</h3><p class="mx-auto mt-3 max-w-sm text-ink-soft">' + t('Te avisaremos en cuanto abramos las puertas de El Estudio.', "We'll let you know as soon as El Estudio opens its doors.") + '</p>';
        form.replaceWith(done); done.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  /* ---------- Start ---------- */
  function start() {
    applyLang(); reveal(); initForm();
    try { var tm = new URLSearchParams(location.search).get('tema'); if (tm && /^(berrinches|pantallas|sueno)$/.test(tm)) setTema(tm, false); } catch (e) {}
    setBreath(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var l = lang();
    if (PAGE.kind === 'hub') track('Apoyo: Sanctuary Load', { language: l });
    if (PAGE.kind === 'ahub') track('Aprende: Hub Load', { language: l });
    if (PAGE.load) { var p = { language: l }; for (var k in PAGE.load[1]) p[k] = PAGE.load[1][k]; track(PAGE.load[0], p); }
    if (PAGE.kind === 'article' || PAGE.kind === 'ahub') document.body.dataset.channel = document.body.dataset.channel || 'aprende';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
