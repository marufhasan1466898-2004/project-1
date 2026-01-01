(() => {
  'use strict';

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const setYear = () => {
    const y = qs('#year');
    if (y) y.textContent = String(new Date().getFullYear());
  };

  const setupSmoothScroll = () => {
    qsa('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;

        const target = qs(href);
        if (!target) return;

        e.preventDefault();

        const nav = qs('.nav-glass');
        const navH = nav ? nav.getBoundingClientRect().height : 0;
        const top = target.getBoundingClientRect().top + window.scrollY - navH + 2;

        window.scrollTo({ top, behavior: 'smooth' });

        // Close navbar on mobile after click
        const navCollapse = qs('#mainNav');
        if (navCollapse && navCollapse.classList.contains('show') && window.bootstrap) {
          const inst = bootstrap.Collapse.getOrCreateInstance(navCollapse);
          inst.hide();
        }
      });
    });
  };

  const setupActiveNav = () => {
    const links = qsa('.nav-links .nav-link');
    const sections = links
      .map((l) => qs(l.getAttribute('href')))
      .filter(Boolean);

    if (!links.length || !sections.length) return;

    const setActive = () => {
      const nav = qs('.nav-glass');
      const navH = nav ? nav.getBoundingClientRect().height : 0;
      const y = window.scrollY + navH + 24;

      let idx = 0;
      for (let i = 0; i < sections.length; i += 1) {
        const s = sections[i];
        const top = s.offsetTop;
        if (y >= top) idx = i;
      }

      links.forEach((l) => l.classList.remove('active'));
      const activeLink = links[idx];
      if (activeLink) activeLink.classList.add('active');
    };

    window.addEventListener('scroll', setActive, { passive: true });
    setActive();
  };

  const setupButtonGlowPointer = () => {
    const btns = qsa('.btn-glow');
    btns.forEach((btn) => {
      const update = (ev) => {
        const r = btn.getBoundingClientRect();
        const x = ((ev.clientX - r.left) / r.width) * 100;
        const y = ((ev.clientY - r.top) / r.height) * 100;
        btn.style.setProperty('--mx', `${x}%`);
        btn.style.setProperty('--my', `${y}%`);
      };

      btn.addEventListener('mousemove', update);
      btn.addEventListener('mouseenter', update);
    });
  };

  const animateCounters = () => {
    const counters = qsa('.counter');
    if (!counters.length) return;

    const run = (el) => {
      const target = Number(el.dataset.target || '0');
      const duration = 900;
      const start = performance.now();

      const tick = (t) => {
        const p = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(eased * target));
        if (p < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (el.dataset.done === '1') return;
          el.dataset.done = '1';
          run(el);
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((c) => io.observe(c));
  };

  const animateSkillBars = () => {
    const fills = qsa('.skill-fill');
    if (!fills.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const val = Number(el.dataset.fill || '0');
          el.style.width = `${Math.max(0, Math.min(100, val))}%`;
          io.unobserve(el);
        });
      },
      { threshold: 0.25 }
    );

    fills.forEach((f) => io.observe(f));
  };

  const setupTestimonials = () => {
    const track = qs('#testimonialTrack');
    const dotsEl = qs('#testDots');
    const prev = qs('#testPrev');
    const next = qs('#testNext');
    if (!track || !dotsEl || !prev || !next) return;

    const slides = qsa('.testimonial', track);
    if (!slides.length) return;

    let idx = 0;
    let timer = null;

    const buildDots = () => {
      dotsEl.innerHTML = '';
      slides.forEach((_, i) => {
        const d = document.createElement('button');
        d.type = 'button';
        d.className = 'dot' + (i === idx ? ' active' : '');
        d.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
        d.addEventListener('click', () => go(i));
        dotsEl.appendChild(d);
      });
    };

    const render = () => {
      track.style.transform = `translateX(-${idx * 100}%)`;
      qsa('.dot', dotsEl).forEach((d, i) => {
        d.classList.toggle('active', i === idx);
      });
    };

    const go = (i) => {
      idx = (i + slides.length) % slides.length;
      render();
      restart();
    };

    const restart = () => {
      if (timer) window.clearInterval(timer);
      timer = window.setInterval(() => go(idx + 1), 4500);
    };

    prev.addEventListener('click', () => go(idx - 1));
    next.addEventListener('click', () => go(idx + 1));

    buildDots();
    render();
    restart();

    // Pause on hover for better UX
    const wrap = track.closest('.testimonial-wrap');
    if (wrap) {
      wrap.addEventListener('mouseenter', () => timer && window.clearInterval(timer));
      wrap.addEventListener('mouseleave', restart);
    }
  };

  const setupFormToast = () => {
    const form = qs('#contactForm');
    const toast = qs('#formToast');
    if (!form || !toast) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      toast.classList.add('show');
      toast.setAttribute('aria-hidden', 'false');
      window.setTimeout(() => {
        toast.classList.remove('show');
        toast.setAttribute('aria-hidden', 'true');
      }, 2600);
      form.reset();
    });
  };

  // Lightweight hover tilt illusion without libraries
  const setupTiltCards = () => {
    const cards = qsa('[data-tilt]');
    cards.forEach((card) => {
      const max = 6;

      const onMove = (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (py - 0.5) * -max;
        const ry = (px - 0.5) * max;
        card.style.transform = `translateY(-6px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      };

      const onLeave = () => {
        card.style.transform = '';
      };

      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    setYear();
    setupSmoothScroll();
    setupActiveNav();
    setupButtonGlowPointer();
    animateCounters();
    animateSkillBars();
    setupTestimonials();
    setupFormToast();
    setupTiltCards();
  });
})();
