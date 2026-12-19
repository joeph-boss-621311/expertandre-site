/* JKB web-template core behaviour. Data-attribute driven, dependency-free.
   Header: #bar (gets .is-scrolled) | burger: #burger + #drawer | reveal: .reveal | counters: .count[data-target]
   Filters: [data-filter-scope] > [data-filter="cat"] buttons + [data-cat] items | Billing toggle: [data-billing-toggle] buttons [data-set="monthly|annual"], prices [data-monthly][data-annual]
   Cart: [data-add] buttons + [data-cart-count] | Forms: form[data-form] with .form__done | Spotlight: .spot */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- theme (dark / light) + redesigned menu ---- */
  (function () {
    var root = document.documentElement, KEY = 'jkb-theme', native = root.getAttribute('data-native') || 'dark';
    function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function save(t) { try { localStorage.setItem(KEY, t); } catch (e) {} }
    var current = saved() || native;
    function paint() {
      root.setAttribute('data-theme', current);
      root.setAttribute('data-invert', current !== native ? '1' : '0');
      $$('[data-theme-btn]').forEach(function (b) {
        var i = b.querySelector('i'); if (i) i.className = current === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        b.setAttribute('aria-label', current === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        b.title = b.getAttribute('aria-label');
      });
      $$('[data-set-theme]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-theme') === current)); });
    }
    function set(t) { current = t; save(t); paint(); }
    // header toggle button
    var host = $('.bar__r') || $('.bar__tools') || $('.bar__side--r') || $('.bar__in');
    if (host && !$('[data-theme-btn]')) {
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'theme-btn'; btn.setAttribute('data-theme-btn', ''); btn.innerHTML = '<svg class="tico" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="tico__sun"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></g><path class="tico__moon" d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z"/></svg>';
      btn.addEventListener('click', function () { set(current === 'dark' ? 'light' : 'dark'); });
      var burger = host.querySelector('#burger'); if (burger) host.insertBefore(btn, burger); else host.appendChild(btn);
    }
    // menu footer: appearance switch
    var nav = $('#drawer nav');
    if (nav && !$('.drawer__foot')) {
      var foot = document.createElement('div'); foot.className = 'drawer__foot';
      foot.innerHTML = '<span>Appearance</span><div class="seg" role="group" aria-label="Theme"><button type="button" data-set-theme="dark" aria-pressed="false"><i class="fa-solid fa-moon"></i> Dark</button><button type="button" data-set-theme="light" aria-pressed="false"><i class="fa-solid fa-sun"></i> Light</button></div>';
      nav.appendChild(foot);
      $$('[data-set-theme]', foot).forEach(function (b) { b.addEventListener('click', function () { set(b.getAttribute('data-set-theme')); }); });
    }
    paint();
  })();

  /* header */
  var bar = $('#bar');
  function onScroll() { if (bar) bar.classList.toggle('is-scrolled', window.scrollY > 24); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* drawer */
  var burger = $('#burger'), drawer = $('#drawer');
  function setDrawer(open) {
    if (!burger || !drawer) return;
    drawer.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); drawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setDrawer(!drawer.classList.contains('open')); });
  $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });

  /* mark the current page in the header and the mobile menu */
  (function () {
    var cur = (location.pathname.split('/').pop() || 'index.html');
    $$('.bar a[href], .drawer a[href]').forEach(function (a) {
      var h = (a.getAttribute('href') || '').split('#')[0];
      if (h && h === cur && !a.classList.contains('btn')) a.setAttribute('aria-current', 'page');
    });
  })();

  /* reveal */
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('in'); }); }

  /* counters (markup holds the real number) */
  function count(el) {
    var target = parseFloat(el.getAttribute('data-target')) || 0, dec = +(el.getAttribute('data-dec') || 0), t0 = null;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 1400, 1); el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var counters = $$('.count');
  if ('IntersectionObserver' in window && !reduce) {
    counters.forEach(function (c) { c.textContent = '0'; });
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }); }, { threshold: .6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* spotlight */
  $$('.spot').forEach(function (el) { el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); });

  /* toast */
  var toast = $('#toast'), tt;
  function say(msg) { if (!toast) return; toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 3200); }

  /* filters */
  $$('[data-filter-scope]').forEach(function (scope) {
    var btns = $$('[data-filter]', scope), items = $$('[data-cat]', scope);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        items.forEach(function (it) { var show = f === 'all' || (it.getAttribute('data-cat') || '').split(' ').indexOf(f) > -1; it.hidden = !show; });
      });
    });
  });

  /* billing toggle */
  $$('[data-billing-toggle]').forEach(function (grp) {
    var btns = $$('[data-set]', grp), root = grp.closest('section') || document;
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var mode = b.getAttribute('data-set');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-monthly]', root).forEach(function (p) { p.textContent = p.getAttribute('data-' + mode); });
        $$('[data-per]', root).forEach(function (p) { p.textContent = mode === 'annual' ? p.getAttribute('data-per-annual') : p.getAttribute('data-per-monthly'); });
      });
    });
  });

  /* cart */
  var cart = 0;
  $$('[data-add]').forEach(function (b) { b.addEventListener('click', function () { cart++; $$('[data-cart-count]').forEach(function (c) { c.textContent = cart; }); say((b.getAttribute('data-add') || 'Item') + ' added to your bag'); }); });

  /* forms */
  $$('form[data-form]').forEach(function (form) {
    var counter = $('.count-msg', form), msg = form.elements.message;
    if (msg && counter) msg.addEventListener('input', function () { counter.textContent = msg.value.length + ' / ' + (msg.maxLength > 0 ? msg.maxLength : 500); });
    function ok(f) {
      var v = (f.value || '').trim(), good = true;
      if (f.required && !v) good = false;
      else if (f.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) good = false;
      else if (f.name === 'message' && v && v.length < 20) good = false;
      f.parentElement.classList.toggle('invalid', !good); return good;
    }
    $$('input,textarea,select', form).forEach(function (f) { f.addEventListener('blur', function () { if (f.required || f.value) ok(f); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var good = true; $$('input,textarea,select', form).forEach(function (f) { if (!ok(f)) good = false; });
      if (!good) { say('Please fix the highlighted fields.'); return; }
      var done = $('.form__done', form); if (done) done.hidden = false; form.reset(); if (counter) counter.textContent = '0 / 500';
      say(form.getAttribute('data-form') || 'Sent. Thank you!');
    });
  });

  /* sticky mobile CTA after the hero */
  var hero = $('#hero'), sticky = $('#heroSticky');
  if (hero && sticky && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { sticky.classList.toggle('show', !e[0].isIntersecting); }, { threshold: 0 }).observe(hero);
})();
