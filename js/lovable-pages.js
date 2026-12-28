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
    // Browser tab title follows the language too
    var t = document.querySelector('title[data-es][data-en]');
    if (t) document.title = t.getAttribute('data-' + l);
    var md = document.querySelector('meta[name="description"][data-es][data-en]');
    if (md) md.setAttribute('content', md.getAttribute('data-' + l));
    $$('.lv [data-es][data-en], .skip[data-es]').forEach(function (n) { n.innerHTML = n.getAttribute('data-' + l); });
    $$('.lv [data-i18n-attr]').forEach(function (n) {
      ['alt', 'aria-label', 'title', 'placeholder', 'href'].forEach(function (a) {
        var v = n.getAttribute('data-' + l + '-' + a); if (v !== null) n.setAttribute(a, v);
      });
    });
    renderCopy(); renderBreath(); renderDial(); renderFull(); renderFeedback();
    if (typeof outRender === 'function' && document.querySelector('.lv .op-prompt.show')) outRender();
    document.documentElement.classList.remove('lv-en-pending', 'lv-en-js');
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
      if (es) outSchedule(es.mode.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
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
  /* Check-in, as on live: did it help? -> more resources by email (Formspree) or related guides -> a gentle close.
     Same events and values as live: checkin_initial_response (mejor | apoyo), checkin_secondary_choice, checkin_email_captured. */
  var CI_ENDPOINT = 'https://formspree.io/f/xaqgwzqp';
  var CI_EMAIL = true; // false = no-collection version: no email step, nothing sent to Formspree
  // The topic's own Aprende article, when the guide has one (Hermanos has none yet)
  function ciArticle() { var a = $('.lv .g-fullguide a.js-full-guide'), h = a && a.getAttribute('href'); return h && h.indexOf('/aprende/') === 0 ? h : null; }
  var ci = { step: '1', resp: null, choice: null, email: false, sent: false, err: false, val: '' };
  var ciSheet = null;
  function ciSlug() { var s = location.pathname.split('/').filter(Boolean).pop() || ''; return s.replace(/\.html$/, ''); }
  function renderFeedback() {
    var box = $('.lv [data-feedback]');
    if (!ciSheet) { if (!box) return; ciSheet = box.closest('.sheet'); ciSheet._orig = ciSheet.innerHTML; }
    var sheet = ciSheet, inp = sheet.querySelector('.ci-input');
    if (inp) ci.val = inp.value;
    if (ci.step === '1') {
      if (!sheet.querySelector('[data-feedback]')) sheet.innerHTML = sheet._orig;
      $$('[data-es][data-en]', sheet).forEach(function (n) { n.innerHTML = n.getAttribute('data-' + lang()); });
      return;
    }
    var heart = '<p class="ci-heart" aria-hidden="true" style="font-size:1.5rem;line-height:1;color:var(--terracotta,#BC6044)">♡</p>';
    var dis = ci.choice ? ' disabled' : '';
    var h = '';
    if (ci.step === '2a' && !CI_EMAIL) {
      // No-collection version: no email offer; point straight to the related reading
      var art2 = ciArticle();
      h = heart + '<p class="ci-msg">' + t('Me alegra acompañarte. Guarda esta guía para volver cuando la necesites.', "I'm glad to walk with you. Save this guide to return when you need it.") + '</p>' +
        '<p class="ci-q">' + (art2 ? t('¿Quieres saber sobre recursos relacionados?', 'Would you like to know about related resources?') : t('¿Quieres ver otras guías rápidas?', 'Would you like to see other quick guides?')) + '</p>' +
        '<div class="ci-actions"><button type="button" class="btn btn-navy" data-ci2="ver"' + dis + '>' + (art2 ? t('Leer el artículo relacionado', 'Read the related article') : t('Ver otras guías', 'See other guides')) + '</button>' +
        '<button type="button" class="btn btn-ghost" data-ci2="no"' + dis + '>' + t('No por ahora', 'Not right now') + '</button></div>';
    } else if (ci.step === '2a') {
      h = heart + '<p class="ci-msg">' + t('Me alegra acompañarte. Guarda esta guía para volver cuando la necesites.', "I'm glad to walk with you. Save this guide to return when you need it.") + '</p>' +
        '<p class="ci-q">' + t('¿Quieres recibir más recursos como este?', 'Would you like to receive more resources like this?') + '</p>' +
        (ci.email ? '' : '<div class="ci-actions"><button type="button" class="btn btn-navy" data-ci2="recursos"' + dis + '>' + t('Recibir recursos', 'Receive resources') + '</button>' +
        '<button type="button" class="btn btn-ghost" data-ci2="no"' + dis + '>' + t('No por ahora', 'Not right now') + '</button></div>');
      if (ci.email) {
        h += '<div class="ci-email">' + (ci.sent ? '<p class="ci-ok" role="status">' + t('Gracias. Recibirás un correo pronto.', "Thank you. You'll receive an email soon.") + '</p>' :
          '<form class="ci-form" data-ci-form="" action="' + CI_ENDPOINT + '" method="POST">' +
          '<input type="hidden" name="protocol" value="' + esc(ciSlug()) + '"><input type="hidden" name="initial_response" value="' + esc(ci.resp || '') + '">' +
          '<input type="email" class="ci-input" name="email" required autocomplete="email" placeholder="' + t('tu@correo.com', 'you@email.com') + '" aria-label="' + t('Correo electrónico', 'Email address') + '" value="' + esc(ci.val) + '">' +
          '<button type="submit" class="btn btn-navy">' + t('Recibir recursos', 'Receive resources') + '</button>' +
          '<p class="ci-consent" style="margin:0;font-size:.85rem;line-height:1.5;color:var(--ink-soft,#4b5560)">' + t('Al enviar tu correo, aceptas recibir recursos de Criar Sin Culpas según nuestra <a href="/privacidad/" style="color:inherit;text-decoration:underline;text-underline-offset:.2em">política de privacidad</a>, y puedes darte de baja cuando quieras.', 'By sending your email, you agree to receive resources from Criar Sin Culpas under our <a href="/privacidad/" style="color:inherit;text-decoration:underline;text-underline-offset:.2em">privacy policy</a>, and you can unsubscribe anytime.') + '</p>' +
          (ci.err ? '<p class="ci-err" role="alert">' + t('No se pudo enviar. Intenta de nuevo.', 'Could not send. Please try again.') + '</p>' : '') + '</form>') + '</div>';
      }
    } else if (ci.step === '2b') {
      var art = ciArticle();
      h = heart + '<p class="ci-msg">' + (art
          ? t('A veces una sola lectura no basta. Puedes volver a la guía o explorar recursos más profundos.', "Sometimes one reading isn't enough. You can return to the guide or explore deeper resources.")
          : t('A veces una sola lectura no basta. Puedes volver a la guía o ver otras guías rápidas.', "Sometimes one reading isn't enough. You can return to the guide or look at other quick guides.")) + '</p>' +
        '<p class="ci-q">' + (art ? t('¿Quieres saber sobre recursos relacionados?', 'Would you like to know about related resources?') : t('¿Quieres ver otras guías rápidas?', 'Would you like to see other quick guides?')) + '</p>' +
        '<div class="ci-actions"><button type="button" class="btn btn-navy" data-ci2="ver"' + dis + '>' + (art ? t('Leer el artículo relacionado', 'Read the related article') : t('Ver otras guías', 'See other guides')) + '</button>' +
        '<button type="button" class="btn btn-ghost" data-ci2="no"' + dis + '>' + t('No por ahora', 'Not right now') + '</button></div>';
    } else {
      h = heart + '<p class="ci-msg">' + t('Gracias por estar aquí. No tienes que decidir nada hoy. Esta guía seguirá aquí cuando la necesites.', "Thank you for being here. You don't have to decide anything today. This guide will still be here when you need it.") + '</p>' +
        '<nav class="ci-links" aria-label="' + t('Enlaces de cierre', 'Closing links') + '"><a href="/">' + t('Volver al inicio', 'Back to home') + '</a><span aria-hidden="true">·</span><a href="/apoyo/">' + t('Explorar otros temas', 'Explore other topics') + '</a></nav>';
    }
    sheet.innerHTML = '<div class="ci-step" role="status">' + h + '</div>';
  }
  document.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('.lv form[data-ci-form]');
    if (!f) return;
    e.preventDefault();
    var b = f.querySelector('button[type=submit]'); if (b) b.disabled = true;
    fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error('send');
      gtrack('checkin_email_captured', { checkin_email_captured: true });
      ci.sent = true; ci.err = false; renderFeedback();
    }).catch(function () { ci.err = true; renderFeedback(); });
  });

  /* Emociones, as on live: 20 seconds after a phrase is copied, ask once per visit whether it helped ("Phrase outcome") */
  var OUT_KEY = 'esc_phrase_outcome_done', outTimer = null, outCard = null;
  function outDone() { try { sessionStorage.setItem(OUT_KEY, '1'); } catch (e) {} clearTimeout(outTimer); outTimer = null; var p = $('.lv .op-prompt'); if (p) p.classList.remove('show'); }
  function outRender() {
    var p = $('.lv .op-prompt');
    if (!p) { p = document.createElement('div'); p.className = 'op-prompt'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-live', 'polite'); $('.lv').appendChild(p); }
    p.setAttribute('aria-label', t('Opinión sobre la frase', 'Phrase feedback'));
    p.innerHTML = '<button type="button" class="op-x" data-outcome="dismiss" aria-label="' + t('Cerrar', 'Close') + '">×</button>' +
      '<p class="op-q">' + t('¿Te ayudó esta frase?', 'Did this phrase help?') + '</p>' +
      '<div class="op-actions"><button type="button" class="btn btn-navy" data-outcome="worked">' + t('Sí, funcionó', 'Yes, it worked') + '</button>' +
      '<button type="button" class="btn btn-ghost" data-outcome="not_really">' + t('No tanto', 'Not really') + '</button></div>';
    return p;
  }
  function outSchedule(card) {
    if (PAGE.copyEv !== 'Phrase copied') return;
    try { if (sessionStorage.getItem(OUT_KEY)) return; } catch (e) {}
    outCard = card; if (outTimer) return;
    outTimer = setTimeout(function () {
      outTimer = null;
      try { if (sessionStorage.getItem(OUT_KEY)) return; } catch (e) {}
      var p = outRender(); requestAnimationFrame(function () { p.classList.add('show'); });
    }, window.__cscOutcomeDelay || 20000);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lv [data-outcome]');
    if (!b) return;
    var v = b.getAttribute('data-outcome');
    if (v !== 'dismiss' && outCard) gtrack('Phrase outcome', { card: outCard, outcome: v, language: lang() });
    outDone();
  });

  /* Guías: "Más guías en camino" box. Live showed a thank-you without sending the address anywhere;
     here it goes to the same Formspree inbox as the El Estudio waitlist, and waitlist_joined fires only once it is saved. */
  document.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('.lv #hub-waitlist');
    if (!f) return;
    e.preventDefault();
    if (f.getAttribute('data-sent') === '1') return;
    var b = f.querySelector('button[type=submit]'); if (b) b.disabled = true;
    var err = $('.lv .hw-err'); if (err) err.hidden = true;
    fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error('send');
      f.setAttribute('data-sent', '1'); f.hidden = true;
      var ok = $('.lv .hw-ok'); if (ok) ok.hidden = false;
      track('waitlist_joined', { location: 'apoyo_footer', language: lang() });
    }).catch(function () { if (b) b.disabled = false; if (err) err.hidden = false; });
  });
  document.addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('.lv [data-feedback]');
    if (f) {
      if (ci.resp) return;
      ci.resp = f.getAttribute('data-feedback') === 'yes' ? 'mejor' : 'apoyo';
      gtrack('checkin_initial_response', { value: ci.resp, step1_response: ci.resp });
      ci.step = ci.resp === 'mejor' ? '2a' : '2b';
      renderFeedback(); return;
    }
    var s2 = e.target.closest && e.target.closest('.lv [data-ci2]');
    if (s2) {
      if (ci.choice) return;
      var c = s2.getAttribute('data-ci2'); ci.choice = c;
      var props = { value: c, step2_choice: c }; if (c === 'no') props.journey_complete = true;
      gtrack('checkin_secondary_choice', props);
      if (c === 'recursos') { ci.email = true; renderFeedback(); var em = $('.lv .ci-input'); if (em) em.focus(); }
      else if (c === 'ver') { var dest = ciArticle() || '/apoyo/'; setTimeout(function () { location.href = dest; }, 150); }
      else { ci.step = '3'; renderFeedback(); }
      return;
    }
    var fgb = e.target.closest && e.target.closest('.lv a.js-full-guide');
    if (fgb) { gtrack('full_guide_requested', {}); return; }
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
