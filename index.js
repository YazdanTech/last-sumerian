(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  // const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prefersReducedMotion = false;

  /* ---------- Fixed stage background ---------- */

  const initStage = () => {
    const layers = $$('.stage-layer');
    const triggers = $$('[data-stage]');
    if (!layers.length || !triggers.length) return;

    const setActiveLayer = (key) => {
      layers.forEach((layer) => {
        const isActive = layer.dataset.stageFor === key;
        layer.classList.toggle('is-active', isActive);

        const video = $('video', layer);
        if (!video) return;
        if (isActive) {
          video.preload = 'auto';
          video.play().catch(() => { });
        } else {
          video.pause();
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveLayer(entry.target.dataset.stage);
        });
      },
      { rootMargin: '-80% 0px -20% 0px', threshold: 0 }
    );

    triggers.forEach((trigger) => observer.observe(trigger));
    setActiveLayer('hero');
  };

  /* ---------- Hero video: pause when off screen ---------- */

  const initHeroVideo = () => {
    const video = $('.hero-video');
    if (!video) return;

    if (prefersReducedMotion) {
      video.removeAttribute('autoplay');
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => { });
      else video.pause();
    });
    observer.observe(video);
  };

  const initProductionsSnap = () => {
    const section = $('#original-productions');
    const scroller = $('.productions-scroller');
    if (!section || !scroller) return;

    const SNAP_VISIBLE = 0.6; // snap only when 60%+ of the section is in view
    const SETTLE_MS = 150;    // wait for scrolling to settle before snapping

    let lastY = window.scrollY;
    let dir = 0; // 1 = down, -1 = up
    let snapping = false;
    let timer;
    let touchStartY = 0;

    const check = () => {
      if (snapping) return;

      const vh = window.innerHeight;
      const r = section.getBoundingClientRect();
      if (Math.abs(r.top) < 2) return; // already aligned

      const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      const needed = Math.min(r.height, vh) * SNAP_VISIBLE;
      if (visible < needed) return; // not enough of the section in view

      const fromTop = r.top > 0 && dir === 1;
      const fromBottom = r.top < 0 && dir === -1;
      if (!fromTop && !fromBottom) return;

      snapping = true;
      section.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
      setTimeout(() => { snapping = false; }, 800);
    };

    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(check, SETTLE_MS);
    };

    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;
      schedule();
    }, { passive: true });

    scroller.addEventListener('wheel', (e) => {
      dir = e.deltaY > 0 ? 1 : -1;
      schedule();
    }, { passive: true });

    scroller.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    scroller.addEventListener('touchend', (e) => {
      const endY = e.changedTouches[0].clientY;
      if (Math.abs(endY - touchStartY) > 5) dir = touchStartY > endY ? 1 : -1;
      schedule();
    }, { passive: true });

    scroller.addEventListener('scroll', schedule, { passive: true });
  };

  /* ---------- Productions scroller: release scroll at edges ---------- */

  const initProductionsScroller = () => {
    const scroller = $('.productions-scroller');
    if (!scroller) return;
    scroller.style.overscrollBehavior = 'auto';
  };

  /* ---------- Dialogs (trailer + image viewer) ---------- */

  const initDialogs = () => {
    const trailerDialog = $('#dialog-trailer');
    const imageDialog = $('#dialog-image');
    if (!trailerDialog || !imageDialog) return;

    const trailerFrame = $('.dialog-trailer-frame', trailerDialog);
    trailerFrame.referrerPolicy = 'strict-origin-when-cross-origin';
    const fullImage = $('.dialog-image-full', imageDialog);

    const openDialog = (dialog) => {
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    };

    const closeDialog = (dialog) => {
      if (dialog.open) dialog.close();
    };

    const withAutoplay = (src) => `${src}${src.includes('?') ? '&' : '?'}autoplay=1&rel=0&origin=${encodeURIComponent(location.origin)}`;

    $$('.production-trailer-button').forEach((button) => {
      button.addEventListener('click', () => {
        const src = button.dataset.trailerSrc;
        if (!src) return;
        trailerFrame.src = withAutoplay(src);
        openDialog(trailerDialog);
      });
    });

    $$('.gallery-button, .orbit-button').forEach((button) => {
      button.addEventListener('click', () => {
        const thumb = $('img', button);
        const src = button.dataset.fullSrc || (thumb && thumb.src);
        if (!src) return;
        fullImage.src = src;
        fullImage.alt = thumb ? thumb.alt : '';
        openDialog(imageDialog);
      });
    });

    [trailerDialog, imageDialog].forEach((dialog) => {
      $('.dialog-close', dialog).addEventListener('click', () => closeDialog(dialog));

      dialog.addEventListener('click', (event) => {
        if (event.target === dialog || event.target === $('.dialog-body', dialog)) {
          closeDialog(dialog);
        }
      });

      dialog.addEventListener('close', () => {
        document.body.style.overflow = '';
        if (dialog === trailerDialog) trailerFrame.src = '';
        if (dialog === imageDialog) fullImage.src = '';
      });
    });
  };

  /* ---------- Stats count-up ---------- */

  const formatCount = (value, keepPlus) => {
    let text;
    if (value >= 999500) {
      text = `${parseFloat((value / 1000000).toFixed(1))}M`;
    } else if (value >= 1000) {
      text = `${Math.round(value / 1000)}K`;
    } else {
      text = String(Math.round(value));
    }
    return keepPlus ? `${text}+` : text;
  };

  const initCountUp = () => {
    const counters = $$('[data-count-to]');
    if (!counters.length) return;

    const animate = (element) => {
      const target = Number(element.dataset.countTo);
      const keepPlus = element.textContent.trim().endsWith('+');
      if (!target || prefersReducedMotion) return;

      const duration = 1800;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = formatCount(target * eased, keepPlus && progress === 1);
        if (progress < 1) requestAnimationFrame(tick);
        else element.textContent = formatCount(target, keepPlus);
      };

      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animate(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach((counter) => observer.observe(counter));
  };

  /* ---------- Brands marquee: duplicate for seamless loop ---------- */

  const initMarquee = () => {
    const marquee = $('.brands-marquee');
    if (!marquee) return;

    $$('.brands-marquee-item', marquee).forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      $('img', clone).alt = '';
      marquee.appendChild(clone);
    });
  };

  /* ---------- Expertise scroller: keyboard support ---------- */
  const initExpertiseScroller = () => {
    const section = document.querySelector('.expertise');
    if (!section) return;

    const slides = [...section.querySelectorAll('.expertise-slide')];
    // const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reduced = false;
    let ticking = false;

    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      const tops = slides.map(s => s.getBoundingClientRect().top);
      slides.forEach((slide, i) => {
        if (i === slides.length - 1) return;
        const p = Math.min(1, Math.max(0, 1 - tops[i + 1] / vh));
        slide.style.transform = `scale(${1 - p * 0.15})`;
        slide.style.setProperty('--dim', p);
        if (p >= 0.1) {
          slide.style.border = "1px solid var(--color-secondary)"
        } else if (p <= 0.1) {
          slide.style.border = "1px solid transparent"
        }
      });
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();

    section.querySelectorAll('[data-expertise-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rect = section.getBoundingClientRect();
        const top = window.scrollY + rect.top;
        const bottom = window.scrollY + rect.bottom;
        const y = btn.dataset.expertiseNav === 'up'
          ? top - window.innerHeight        // section top at bottom of screen
          : bottom - window.innerHeight;    // section bottom at bottom of screen
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      });
    });
  };

  const initExpertiseStacks = () => {
  document.querySelectorAll('.expertise-gallery').forEach((gallery) => {
    const items = [...gallery.querySelectorAll('.stack-item')];
    const controls = gallery.querySelector('.stack-controls');
    const n = items.length;
    if (!n) return;
    if (n < 2) { if (controls) controls.hidden = true; return; }

    let current = 0;
    let locked = false;
    const DURATION = 1000; // keep in sync with CSS transition

    const render = () => {
      items.forEach((item, i) => {
        const pos = (i - current + n) % n;
        item.dataset.pos = pos < 3 ? pos : 'hidden';
        item.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
        const btn = item.querySelector('.orbit-button');
        if (btn) btn.tabIndex = pos === 0 ? 0 : -1;
      });
    };

    const go = (dir) => {
      if (locked) return;
      locked = true;
      current = (current + dir + n) % n;
      render();
      setTimeout(() => { locked = false; }, DURATION);
    };

    gallery.querySelector('[data-stack-nav="next"]').addEventListener('click', () => go(1));
    gallery.querySelector('[data-stack-nav="prev"]').addEventListener('click', () => go(-1));

    render();
  });
};

  /* ---------- Init ---------- */

  const init = () => {
    initStage();
    initHeroVideo();
    initProductionsScroller();
    initDialogs();
    initCountUp();
    initProductionsSnap();
    initMarquee();
    initExpertiseScroller();
    initExpertiseStacks();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }


})();



