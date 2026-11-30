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

    const layouts = gsap.matchMedia();
    const cards = $$('[data-card]');
    layouts.add('(min-width: 900px) and (min-height: 580px) and (prefers-reduced-motion: no-preference)', () => {
      const gallery = $('[data-gallery]');
      const screen = $('.work-screen');
      const stages = cards.map(card => $('.art-stage', card));
      gallery.classList.add('work-reader');
      stages.forEach((stage, index) => {
        stage.style.setProperty('--card-accent', cards[index].style.getPropertyValue('--card-accent'));
        screen.append(stage);
        if (!index) return;
        const change = gsap.timeline({
          scrollTrigger: { trigger: cards[index], start: 'top 86%', end: 'top 36%', scrub: .38 }
        });
        change.fromTo(stage, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', ease: 'none' })
          .fromTo(stage.firstElementChild, { yPercent: 16, scale: 1.12 }, { yPercent: 0, scale: 1, ease: 'none' }, 0);
      });
      return () => {
        stages.forEach((stage, i) => cards[i].querySelector('.project-copy').before(stage));
        gallery.classList.remove('work-reader');
      };
    });
    layouts.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.desk-photo', {scale: 1.02}, { scale: 1.07, yPercent: 2, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } });
      $$('.chapter').forEach(chapter => {
        const reveal = gsap.timeline({
          scrollTrigger: { trigger: chapter, start: 'top 94%', end: 'top 56%', scrub: .35 }
        });
        reveal.fromTo($('.chapter-story', chapter), { y: 32, opacity: .45 }, { y: 0, opacity: 1, ease: 'none' }, 0)
          .fromTo(chapter, { '--chapter-progress': 0 }, { '--chapter-progress': 1, ease: 'none' }, 0);
      });
    });
    layouts.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', () => {
      cards.forEach(card => {
        const stage = $('.art-stage', card);
        gsap.fromTo(stage.firstElementChild, { scale: .88, yPercent: 10 }, { scale: 1.04, yPercent: -4,
          ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom 20%', scrub: .4 } });
      });
    });
    const chapters = $$('.chapter');
    const links = $$('.chapter-index a');
    chapters.forEach((chapter, i) => {
      const select = () => links.forEach((link, j) => {
        if (i === j) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      ScrollTrigger.create({ trigger: chapter, start: 'top 55%', end: 'bottom 55%', onEnter: select, onEnterBack: select });
    });

    layouts.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.tool-switches button', { y: 14, opacity: 0, stagger: .055, duration: .55,
        scrollTrigger: { trigger: '.toolbench', start: 'top 90%', once: true } });
      const mail = gsap.timeline({scrollTrigger: {trigger: '.contact', start: 'top 95%', end: 'center 65%', scrub: .55}});
      mail.from('.envelope', { y: 28, rotation: -12, ease: 'none' })
        .fromTo('.note', { yPercent: 30 }, { yPercent: -22, ease: 'none' }, 0);
    });
  }

  function initTools() {
    const list = $('.tool-switches');
    const keys = $$('button', list);
    const panels = $$('.tool-panel');
    list.hidden = false;
    list.setAttribute('role', 'tablist');
    function select(index, animate = true) {
      keys.forEach((key, i) => {
        key.setAttribute('aria-selected', i === index);
        key.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
      });
      if (animate && !prefersReduced) panels[index].animate(
        [{opacity: .4, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}],
        {duration: 300, easing: 'ease-out'}
      );
    }
    keys.forEach((key, i) => {
      key.setAttribute('role', 'tab');
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', key.id);
      key.addEventListener('click', () => select(i));
      key.addEventListener('keydown', event => {
        const next = {ArrowRight: (i + 1) % keys.length, ArrowLeft: (i + keys.length - 1) % keys.length,
          Home: 0, End: keys.length - 1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next);
        keys[next].focus();
      });
    });
    select(0, false);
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

  initTools();
  initNav();
  if (!prefersReduced) initMarquee();
  initLenis();
  initScroll();
  document.fonts.ready.then(() => window.ScrollTrigger?.refresh());
})();
