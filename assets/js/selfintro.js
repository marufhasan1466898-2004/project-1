(() => {
  'use strict';

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const setYear = () => {
    const y = qs('#year');
    if (y) y.textContent = String(new Date().getFullYear());
  };

  const setupStickyNav = () => {
    const nav = qs('#topNav');
    if (!nav) return;
    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      nav.classList.toggle('scrolled', y > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  };

  const setupSmoothScroll = () => {
    qsa('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;
        const target = qs(href);
        if (!target) return;
        e.preventDefault();

        const nav = qs('#topNav');
        const navH = nav ? nav.getBoundingClientRect().height : 0;
        const top = target.getBoundingClientRect().top + window.scrollY - navH + 2;
        window.scrollTo({ top, behavior: 'smooth' });

        const navCollapse = qs('#mainNav');
        if (navCollapse && navCollapse.classList.contains('show') && window.bootstrap) {
          const inst = bootstrap.Collapse.getOrCreateInstance(navCollapse);
          inst.hide();
        }
      });
    });
  };

  const setupReveal = () => {
    const els = qsa('[data-reveal], .feature-block');
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-show');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.22 }
    );
    els.forEach((el) => io.observe(el));
  };

  document.addEventListener('DOMContentLoaded', () => {
    setYear();
    setupStickyNav();
    setupSmoothScroll();
    setupReveal();
  });
})();
