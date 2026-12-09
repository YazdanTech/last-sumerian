(() => {
    const hero = document.getElementById('hero');
    const video = document.getElementById('heroVideo');
    const soundBtn = document.getElementById('soundBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const fullBtn = document.getElementById('fullBtn');

    const toggleIcons = (btn, firstSel, secondSel, showSecond) => {
        btn.querySelector(firstSel).hidden = showSecond;
        btn.querySelector(secondSel).hidden = !showSecond;
    };

    // Sound
    soundBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        soundBtn.setAttribute('aria-pressed', String(!video.muted));
        toggleIcons(soundBtn, '.icon--off', '.icon--on', !video.muted);
    });

    // Pause / play
    pauseBtn.addEventListener('click', () => {
        const willPause = !video.paused;
        willPause ? video.pause() : video.play();
        pauseBtn.setAttribute('aria-pressed', String(willPause));
        toggleIcons(pauseBtn, '.icon--pause', '.icon--play', willPause);
    });

    // Fullscreen + hide UI until Esc
    fullBtn.addEventListener('click', () => {
        const req = hero.requestFullscreen || hero.webkitRequestFullscreen;
        if (req) req.call(hero);
        hero.classList.add('is-immersive');
    });

    const onFullscreenChange = () => {
        const active = document.fullscreenElement || document.webkitFullscreenElement;
        if (!active) hero.classList.remove('is-immersive');
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
})();