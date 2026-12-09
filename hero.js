(() => {
    const hero = document.getElementById('hero');
    const video = document.getElementById('heroVideo');
    const blackout = document.getElementById('heroBlackout');
    const soundBtn = document.getElementById('soundBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const fullBtn = document.getElementById('fullBtn');

    /* ---------- Lazy video ---------- */
    const loadVideo = () => {
        const source = video.querySelector('source[data-src]');
        if (!source) return;
        source.src = source.dataset.src;
        source.removeAttribute('data-src');
        video.load();
        video.play().catch(() => { });
    };
    const conn = navigator.connection;
    if (!(conn && conn.saveData)) {
        const start = () => ('requestIdleCallback' in window
            ? requestIdleCallback(loadVideo, { timeout: 2000 })
            : setTimeout(loadVideo, 300));
        if (document.readyState === 'complete') start();
        else window.addEventListener('load', start, { once: true });
    }

    /* ---------- Scroll blackout + scroll lock ---------- */
    let p = window.scrollY > 0 ? 1 : 0;   // 0 = clear, 1 = black
    const WHEEL_K = 0.000375;
    const TOUCH_K = 0.001;
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const exitImmersive = () => {
        if (!hero.classList.contains('is-immersive')) return;
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (document.fullscreenElement || document.webkitFullscreenElement) exit.call(document);
        hero.classList.remove('is-immersive');
        fullBtn.classList.remove('is-active');
        toggleIcons(fullBtn, '.icon--enter', '.icon--exit', false);
    };
    const apply = () => { blackout.style.opacity = p; };
    apply();

    // returns true if the event was consumed
    const handleDelta = (dy, k, e) => {
        if (window.scrollY > 0) return false;
        if ((dy > 0 && p < 1) || (dy < 0 && p > 0)) {
            e.preventDefault();
            p = clamp(p + dy * k);
            apply();
            return true;
        }
        return false;
    };

    window.addEventListener('wheel', (e) => { exitImmersive(); handleDelta(e.deltaY, WHEEL_K, e); }, { passive: false });

    let lastY = 0;
    window.addEventListener('touchstart', (e) => { lastY = e.touches[0].clientY; }, { passive: true });
    window.addEventListener('touchmove', (e) => {
        exitImmersive();
        const y = e.touches[0].clientY;
        const dy = lastY - y;
        lastY = y;
        handleDelta(dy, TOUCH_K, e);
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
        const map = { ArrowDown: 100, PageDown: 300, ' ': 300, ArrowUp: -100, PageUp: -300 };
        if (e.key in map) handleDelta(map[e.key], WHEEL_K, e);
        if (e.key in map) { exitImmersive(); handleDelta(map[e.key], WHEEL_K, e); }
    });

    // If page is scrolled (reload, anchor), keep it black
    window.addEventListener('scroll', () => {
        if (window.scrollY > 0 && p < 1) { p = 1; apply(); }
    }, { passive: true });

    /* ---------- Controls ---------- */
    const toggleIcons = (btn, firstSel, secondSel, showSecond) => {
        btn.querySelector(firstSel).toggleAttribute('hidden', showSecond);
        btn.querySelector(secondSel).toggleAttribute('hidden', !showSecond);
    };

    soundBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        soundBtn.setAttribute('aria-pressed', String(!video.muted));
        toggleIcons(soundBtn, '.icon--off', '.icon--on', !video.muted);
    });

    pauseBtn.addEventListener('click', () => {
        const willPause = !video.paused;
        willPause ? video.pause() : video.play();
        pauseBtn.setAttribute('aria-pressed', String(willPause));
        toggleIcons(pauseBtn, '.icon--pause', '.icon--play', willPause);
    });

    fullBtn.addEventListener('click', () => {
        const req = hero.requestFullscreen || hero.webkitRequestFullscreen;
        if (req) req.call(hero);
        hero.classList.add('is-immersive');
        toggleIcons(fullBtn, '.icon--enter', '.icon--exit', true);
    });

    const onFullscreenChange = () => {
        const active = document.fullscreenElement || document.webkitFullscreenElement;
        if (!active) {
            hero.classList.remove('is-immersive');
            fullBtn.classList.remove('is-active');
            toggleIcons(fullBtn, '.icon--enter', '.icon--exit', false);
        }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    document.querySelectorAll('.ctrl').forEach((btn) =>
        btn.addEventListener('click', () => btn.classList.toggle('is-active'))
    );
})();