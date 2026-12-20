/* Maison Aurelle: interactions & motion */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var motion = hasGsap && !reduce;

  /* ---------- Broken image fallback ---------- */
  $$('img').forEach(function (img) {
    img.addEventListener('error', function () { img.classList.add('img-failed'); });
  });

  /* ---------- Year ---------- */
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Header ---------- */
  var header = $('#header');
  var toTop = $('#toTop');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle('is-solid', y > 60);
    toTop.classList.toggle('is-show', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ---------- Active nav link ---------- */
  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'about', 'services', 'work', 'team', 'reviews', 'contact'].forEach(function (id) {
      var el = document.getElementById(id); if (el) secObs.observe(el);
    });
  }

  /* ---------- Mobile menu ---------- */
  var burger = $('#burger'), mobile = $('#mobileMenu');
  function setMenu(open) {
    burger.classList.toggle('is-open', open);
    mobile.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobile.setAttribute('aria-hidden', !open);
    document.body.classList.toggle('no-scroll', open);
  }
  burger.addEventListener('click', function () { setMenu(!mobile.classList.contains('is-open')); });
  $$('a', mobile).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100) setMenu(false); });

  /* ---------- Smooth anchors with header offset ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      var off = id === '#home' ? 0 : 64;
      var top = t.getBoundingClientRect().top + window.scrollY - off;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', id);
    });
  });

  /* ---------- Service enquiry pre-selects service ---------- */
  $$('[data-service]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = $('#f-service'), v = a.getAttribute('data-service');
      $$('option', sel).forEach(function (o) { if (o.textContent.trim() === v) sel.value = o.value || o.textContent; });
    });
  });

  /* ---------- Gallery filter ---------- */
  var tiles = $$('.g');
  $$('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.filters button').forEach(function (x) { x.classList.remove('is-active'); });
      b.classList.add('is-active');
      var f = b.getAttribute('data-filter');
      tiles.forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat').split(' ').indexOf(f) > -1;
        t.classList.toggle('is-hidden', !show);
        if (show && motion) gsap.fromTo(t, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .7, ease: 'power3.out' });
      });
      if (hasGsap) ScrollTrigger.refresh();
    });
  });

  /* ---------- Lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), idx = 0, lastFocus = null;
  function visibleTiles() { return tiles.filter(function (t) { return !t.classList.contains('is-hidden'); }); }
  function showLb(i) {
    var list = visibleTiles(); if (!list.length) return;
    idx = (i + list.length) % list.length;
    var t = list[idx];
    lbImg.src = t.getAttribute('data-full');
    lbImg.alt = $('img', t).alt;
  }
  function openLb(tile) {
    lastFocus = document.activeElement;
    var list = visibleTiles(); idx = list.indexOf(tile);
    showLb(idx);
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    $('#lbClose').focus();
  }
  function closeLb() {
    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    if (lastFocus) lastFocus.focus();
  }
  tiles.forEach(function (t) { t.addEventListener('click', function () { openLb(t); }); });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', function () { showLb(idx - 1); });
  $('#lbNext').addEventListener('click', function () { showLb(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') showLb(idx - 1);
    if (e.key === 'ArrowRight') showLb(idx + 1);
  });

  /* ---------- Testimonial slider ---------- */
  var slides = $$('.slide'), cur = 0, timer;
  function go(n) {
    slides[cur].classList.remove('is-active');
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add('is-active');
    $('#count').textContent = ('0' + (cur + 1)).slice(-2) + ' / ' + ('0' + slides.length).slice(-2);
  }
  function auto() { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(cur + 1); }, 7000); }
  $('#prev').addEventListener('click', function () { go(cur - 1); auto(); });
  $('#next').addEventListener('click', function () { go(cur + 1); auto(); });
  auto();

  /* ---------- Booking form (validation; NO fake confirmation) ---------- */
  var form = $('#bookForm'), status = $('#formStatus');
  var dateEl = $('#f-date');
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  dateEl.min = today.toISOString().split('T')[0];

  function setErr(input, msg) {
    var f = input.closest('.field'), e = $('.err', f);
    f.classList.toggle('is-invalid', !!msg);
    if (e) e.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function validate() {
    var ok = true;
    var n = $('#f-name'), em = $('#f-email'), ph = $('#f-phone'), sv = $('#f-service'), dt = dateEl, tm = $('#f-time');
    setErr(n, n.value.trim().length < 2 ? 'Please enter your full name.' : ''); if (n.value.trim().length < 2) ok = false;
    var emOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim());
    setErr(em, emOk ? '' : 'Please enter a valid email address.'); if (!emOk) ok = false;
    var digits = ph.value.replace(/[\s()\-]/g, '').replace(/^\+61/, '0');
    var phOk = /^0[2-478]\d{8}$/.test(digits) || /^1[38]\d{4,8}$/.test(digits);
    setErr(ph, phOk ? '' : 'Enter an Australian phone number, e.g. 0412 345 678.'); if (!phOk) ok = false;
    setErr(sv, sv.value ? '' : 'Please choose a service.'); if (!sv.value) ok = false;
    var dOk = dt.value && dt.value >= dt.min;
    setErr(dt, dOk ? '' : 'Please choose a date from today.'); if (!dOk) ok = false;
    setErr(tm, tm.value ? '' : 'Please choose a time.'); if (!tm.value) ok = false;
    return ok;
  }
  $$('input,select', form).forEach(function (el) { el.addEventListener('blur', function () { if (el.value) validate(); }); });

  // To connect a real booking system, replace the mailto block below with a fetch() to your endpoint
  // (Formspree, Netlify Forms, Fresha/Timely/Square embed, etc.). See README.
  var BOOKING_EMAIL = 'hello@example.com.au';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'form__status field--full';
    if (!validate()) { status.textContent = 'Please check the highlighted fields.'; status.classList.add('is-error'); return; }
    var d = new Date(dateEl.value + 'T00:00:00');
    var dStr = d.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var body = 'Name: ' + $('#f-name').value + '\nEmail: ' + $('#f-email').value + '\nPhone: ' + $('#f-phone').value +
      '\nService: ' + $('#f-service').value + '\nPreferred date: ' + dStr + '\nPreferred time: ' + $('#f-time').value +
      '\n\nMessage:\n' + $('#f-msg').value;
    window.location.href = 'mailto:' + BOOKING_EMAIL + '?subject=' + encodeURIComponent('Appointment request') + '&body=' + encodeURIComponent(body);
    status.textContent = 'Your email app should open with your request ready to send. This is a request only; the salon will confirm your appointment.';
  });

  /* ---------- Motion (GSAP) ---------- */
  var loader = $('#loader');
  function finishLoader() { if (loader) loader.classList.add('is-done'); }

  if (!motion) { finishLoader(); return; }

  document.documentElement.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });

  // split headings into line-masked words (keeps <br> and <em>)
  $$('.split').forEach(function (h) {
    var out = '';
    (function walk(node, em) {
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w.trim()) { out += w; return; }
            out += '<span class="w" style="display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.12em"><span class="wi" style="display:inline-block">' + w + '</span></span>';
          });
        } else if (n.nodeName === 'BR') { out += '<br>'; }
        else if (n.nodeName === 'EM') { out += '<em>'; walk(n); out += '</em>'; }
      });
    })(h);
    h.innerHTML = out;
    h.setAttribute('aria-label', h.textContent);
    gsap.set($$('.wi', h), { yPercent: 110 });
    ScrollTrigger.create({
      trigger: h, start: 'top 88%', once: true,
      onEnter: function () { gsap.to($$('.wi', h), { yPercent: 0, duration: 1.1, stagger: .07 }); }
    });
  });

  // image mask reveals
  $$('.mask').forEach(function (m) {
    if (m.closest('.g')) { m.classList.add('reveal-img'); }
    else if (m.closest('.about__media, .svc, .member')) { m.classList.add('reveal-img'); }
    if (!m.classList.contains('reveal-img')) return;
    var img = $('img', m);
    gsap.set(img, { scale: 1.25 });
    ScrollTrigger.create({
      trigger: m, start: 'top 90%', once: true,
      onEnter: function () {
        gsap.to(m, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut' });
        gsap.to(img, { scale: 1, duration: 1.8, ease: 'power3.out' });
      }
    });
  });

  // generic fade-ups
  gsap.set('.svc h3,.svc p,.svc .link-arrow,.svc__no,.member__body,.why__list li,.lead,.about__text p,.about__text .link-arrow,.exp__list li,.contact__list div,.hours li,.form,.insta__grid a', { opacity: 0, y: 28 });
  ScrollTrigger.batch('.svc h3,.svc p,.svc .link-arrow,.svc__no,.member__body,.why__list li,.lead,.about__text p,.about__text .link-arrow,.exp__list li,.contact__list div,.hours li,.form,.insta__grid a', {
    start: 'top 92%', once: true,
    onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: 1, stagger: .09, overwrite: true }); }
  });

  // parallax (subtle)
  gsap.to('.exp__bg', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.exp', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.booking__bg', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.booking', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.float-type--about', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.float-type--hero', { xPercent: 10, yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.about__small', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.about__media', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.hero__content', { yPercent: 14, opacity: .3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // cinematic entrance
  var tl = gsap.timeline({ delay: .1 });
  tl.from('.loader span', { opacity: 0, letterSpacing: '.6em', duration: 1 })
    .to('.loader', { yPercent: -100, duration: 1.1, ease: 'power4.inOut', onComplete: finishLoader }, '+=.25')
    .from('.header', { yPercent: -100, opacity: 0, duration: 1 }, '-=.4')
    .from('.hero__title .line > span', { yPercent: 115, duration: 1.4, stagger: .18 }, '-=.9')
    .to('.reveal-line', { opacity: 1, y: 0, duration: 1, stagger: .14, startAt: { y: 24 } }, '-=1')
    .from('.scroll-ind', { opacity: 0, duration: 1 }, '-=.6');

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
