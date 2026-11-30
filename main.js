/* =========================================================
   Dvij — Portfolio interactions (enhanced)
   Vanilla JS + Three.js + GSAP + Lenis. No build step.
   Premium 3D · fluid animations · mobile-aware
   ========================================================= */
(() => {
  'use strict';
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = matchMedia('(hover: none)').matches;
  const mqMobile = matchMedia('(max-width: 820px)');
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  document.documentElement.classList.add('is-ready');
  $('[data-year]').textContent = new Date().getFullYear();

  /* ---------- LENIS SMOOTH SCROLL ---------- */
  let lenis = null;
  function initLenis() {
    if (prefersReduced || !window.Lenis) return;
    lenis = new Lenis({ duration: 1.1, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, touchMultiplier: 1.6 });
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  let marqueeDir = -1;
  function initMarquee() {
    const track = $('[data-marquee]');
    if (!track) return;
    let x = 0;
    (function move() {
      x += marqueeDir * 0.7;
      const half = track.scrollWidth / 2;
      if (-x >= half) x = 0; if (x > 0) x = -half;
      track.style.transform = `translateX(${x}px)`;
      requestAnimationFrame(move);
    })();
  }

  /* ---------- SCROLL : progress, counter, reveals, gallery, stack cards ---------- */
  function initScroll() {
    if (window.gsap && !prefersReduced) {
      gsap.set('[data-word]', { yPercent: 115 });
      gsap.to('[data-word]', { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.08, delay: 0.1 });
    }

    const bar = $('[data-scrollbar]');

    let lastY = scrollY;
    const onScroll = () => {
      const h = document.documentElement;
      const p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
      bar.style.width = (p * 100) + '%';
      const dy = scrollY - lastY; lastY = scrollY;
      marqueeDir = dy >= 0 ? -1 : 1;

    };
    addEventListener('scroll', onScroll, { passive: true });

    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('gsap-ready');

    // Enhanced reveals with blur + scale
    if (!prefersReduced) {
      $$('[data-reveal]').forEach(el => gsap.to(el, {
        opacity: 1, y: 0, scale: 1, filter: 'blur(0px)',
        duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%' }
      }));
    } else {
      gsap.set('[data-reveal]', { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' });
    }

    // ---------- ABOUT: portrait with replay-on-scroll ----------
    if (!prefersReduced) {
      const portrait      = $('[data-about-portrait]');
      const portraitFrame = $('.about__portrait-frame');
      const badge         = $('[data-about-badge]');
      const lead          = $('[data-about-lead]');
      const bio           = $('[data-about-bio]');
      const facts         = $('[data-about-facts]');

      if (portrait) {
        gsap.fromTo(portrait,
          { opacity: 0, y: 60, scale: 0.72, rotateX: 18, rotateY: -12, transformPerspective: 1100 },
          { opacity: 1, y: 0, scale: 1, rotateX: 0, rotateY: 0, transformPerspective: 1100,
            duration: 1.6, ease: 'expo.out',
            scrollTrigger: { trigger: portrait, start: 'top 82%', toggleActions: 'play none none reset' }
          }
        );
        gsap.to(portrait, { y: -8, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.8 });
      }

      if (portraitFrame && !isTouch) {
        portraitFrame.addEventListener('mousemove', e => {
          const r  = portraitFrame.getBoundingClientRect();
          const rx = ((e.clientY - (r.top + r.height/2)) / r.height) * -12;
          const ry = ((e.clientX - (r.left + r.width/2)) / r.width) * 14;
          gsap.to(portraitFrame, { rotateX: rx, rotateY: ry, transformPerspective: 900, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
        });
        portraitFrame.addEventListener('mouseleave', () =>
          gsap.to(portraitFrame, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'elastic.out(1,0.5)', overwrite: 'auto' })
        );
      }

      if (badge) gsap.fromTo(badge,
        { opacity: 0, x: 22, scale: 0.75 },
        { opacity: 1, x: 0, scale: 1, duration: 0.85, ease: 'back.out(2.2)',
          scrollTrigger: { trigger: portrait, start: 'top 78%', toggleActions: 'play none none reset' }, delay: 0.7 }
      );

      if (lead) gsap.fromTo(lead,
        { opacity: 0, y: 36, rotateX: 10, transformPerspective: 900 },
        { opacity: 1, y: 0, rotateX: 0, transformPerspective: 900, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: lead, start: 'top 88%', toggleActions: 'play none none reset' } }
      );

      if (bio) gsap.fromTo(bio,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: bio, start: 'top 90%', toggleActions: 'play none none reset' } }
      );

      if (facts) {
        gsap.fromTo(facts,
          { opacity: 0, y: 32, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: facts, start: 'top 92%', toggleActions: 'play none none reset' } }
        );
        $$('[data-about-facts] > div:not(.about__facts-sep)').forEach((cell, i) =>
          gsap.fromTo(cell,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out',
              delay: i * 0.1,
              scrollTrigger: { trigger: facts, start: 'top 90%', toggleActions: 'play none none reset' } }
          )
        );
      }
    }

    // ---------- JOURNEY: milestone card reveal ----------
    if (!prefersReduced) {
      const milestones = $$('[data-milestone]');
      milestones.forEach((row, i) => {
        const card = row.querySelector('[data-milestone-card]');
        if (!card) return;

        ScrollTrigger.create({
          trigger: row,
          start: 'top 85%',   // only fires once this item enters view
          onEnter() {
            row.classList.add('is-visible');
            gsap.to(card, {
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: 'power3.out',
              delay: 0.05 * i
            });
          },
          onLeaveBack() {
            row.classList.remove('is-visible');
            gsap.set(card, { opacity: 0, y: 28 });
          }
        });
      });
    }





    // Hero text parallax

    if (!prefersReduced && !mqMobile.matches) {
      $$('.hero__title .line').forEach((line, i) => {
        gsap.to(line, {
          yPercent: -(i + 1) * 12,
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
        });
      });
    }

    if (!prefersReduced) {
      $$('.art-stage').forEach(stage => {
        gsap.fromTo(stage.firstElementChild, { yPercent: 6, rotation: -5, scale: .88 }, {
          yPercent: -5, rotation: 3, scale: 1.06, ease: 'none',
          scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom top', scrub: .65 }
        });
      });
    }

    // Stack cards: scroll-driven scale-down stacking
    const stackCards = $$('[data-stack-card]');
    if (stackCards.length && !prefersReduced) {
      stackCards.forEach((card, i) => {
        // Entrance animation
        gsap.from(card, {
          y: 50, opacity: 0,
          duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 88%' }
        });

        // Scale down slightly as next card stacks — no color change
        if (i < stackCards.length - 1) {
          gsap.to(card, {
            scale: 0.96 - i * 0.01,
            scrollTrigger: {
              trigger: stackCards[i + 1],
              start: 'top bottom',
              end: 'top top',
              scrub: true
            }
          });
        }
      });
    }
  }

  /* ---------- NAV + HAMBURGER ---------- */
  function initNav() {
    const menu = $('[data-nav-links]');
    const burger = $('[data-burger]');
    function setMenu(open) {
      menu.classList.toggle('is-open', open);
      burger.classList.toggle('is-active', open);
      burger.setAttribute('aria-expanded', open);
      if (open) menu.firstElementChild.focus();
    }
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenu(false);
        burger.focus();
      }
    });
    for (const type of ['pointerdown', 'focusin']) {
      document.addEventListener(type, event => {
        if (!event.target.closest('.nav')) setMenu(false);
      });
    }
    mqMobile.addEventListener('change', () => setMenu(false));
    $$('a[href^="#"]').forEach(link => link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const section = document.getElementById(link.hash.slice(1));
      if (!section) return;
      e.preventDefault();
      setMenu(false);
      section.tabIndex = -1;
      section.focus({preventScroll: true});
      if (lenis) lenis.scrollTo(section, {offset: -70});
      else section.scrollIntoView({behavior: prefersReduced ? 'instant' : 'smooth'});
    }));
  }

  initNav();
  if (!prefersReduced) initMarquee();
  initLenis();
  initScroll();
  document.fonts.ready.then(() => window.ScrollTrigger?.refresh());
})();
