/* NOVA – interactions (vanilla JS) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const nav = $('#nav'), burger = $('#burger'), menu = $('#menu'), topBtn = $('#top');
  const links = $$('.link'), sections = $$('main section[id]');
  const root = document.documentElement;

  // Active section: last section whose top has passed the reading line ("why" belongs to Projects)
  const spy = () => {
    const line = scrollY + nav.offsetHeight + innerHeight * .3;
    let cur = sections[0];
    sections.forEach(s => { if (s.offsetTop <= line) cur = s; });
    if (innerHeight + scrollY >= root.scrollHeight - 4) cur = sections[sections.length - 1];
    const id = cur.id === 'why' ? 'projects' : cur.id;
    links.forEach(l => {
      const on = l.getAttribute('href') === '#' + id;
      l.classList.toggle('active', on);
      on ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current');
    });
  };

  // Scroll handler (throttled with rAF): glass navbar, progress bar, back-to-top, active link
  let ticking = false;
  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 50);
    nav.style.setProperty('--p', (scrollY / Math.max(root.scrollHeight - innerHeight, 1)).toFixed(3));
    topBtn.hidden = scrollY < 500;
    spy();
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', () => { onScroll(); if (innerWidth > 820) setMenu(false); });
  onScroll();

  // Mobile menu
  function setMenu(open) {
    menu.classList.toggle('open', open);
    document.body.classList.toggle('lock', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  links.forEach(l => l.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });

  // Scroll reveal with staggered children
  $$('.grid, .stagger').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--d', i * 90 + 'ms')));
  const reveal = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      setTimeout(() => e.target.classList.add('done'), 1000); // restore fast hover transitions
      obs.unobserve(e.target);
    });
  }, { threshold: .15 });
  $$('.reveal').forEach(el => reveal.observe(el));

  // Animated counters
  const animate = el => {
    const target = +el.dataset.target, start = performance.now(), dur = 1600;
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counters = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => { if (e.isIntersecting) { animate(e.target); obs.unobserve(e.target); } });
  }, { threshold: .6 });
  $$('.count').forEach(c => counters.observe(c));

  // Hero: smooth mouse tilt + background parallax (eased), only for real pointers
  const hero = $('.hero'), visual = $('#visual');
  if (hero && visual && matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, inView = true;
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(hero);
    hero.addEventListener('mousemove', e => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - .5) * 2;
      ty = ((e.clientY - r.top) / r.height - .5) * 2;
    });
    hero.addEventListener('mouseleave', () => { tx = ty = 0; });
    const loop = () => {
      if (inView) {
        cx += (tx - cx) * .07; cy += (ty - cy) * .07;
        visual.style.setProperty('--rx', (cx * 18).toFixed(2));
        visual.style.setProperty('--ry', (-cy * 14).toFixed(2));
        hero.style.setProperty('--px', cx.toFixed(3));
        hero.style.setProperty('--py', cy.toFixed(3));
      }
      requestAnimationFrame(loop);
    };
    loop();
  }

  // Card spotlight follows the pointer
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.card, .project, .stat');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  });

  // Form validation
  const form = $('#form'), ok = $('#success');
  const rules = {
    name: v => v.trim().length >= 2 || 'Enter your name (at least 2 characters).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Enter a valid email, like name@example.com.',
    message: v => v.trim().length >= 10 || 'Write a message of at least 10 characters.'
  };
  const check = f => {
    const res = rules[f.name](f.value);
    $('#' + f.id + '-err').textContent = res === true ? '' : res;
    f.classList.toggle('invalid', res !== true);
    f.setAttribute('aria-invalid', res !== true);
    return res === true;
  };
  const fields = $$('input, textarea', form);
  fields.forEach(f => f.addEventListener('input', () => { ok.hidden = true; if (f.classList.contains('invalid')) check(f); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (fields.map(check).every(Boolean)) { form.reset(); ok.hidden = false; }
    else fields.find(f => f.classList.contains('invalid')).focus();
  });

  // Back to top + year
  topBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  $('#year').textContent = new Date().getFullYear();
})();
