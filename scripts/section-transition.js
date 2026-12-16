// Activates the stage layer matching the section in view
const layers = document.querySelectorAll('.stage-layer');

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const id = entry.target.dataset.stage;
    layers.forEach((layer) => {
      const active = layer.dataset.stageFor === id;
      layer.classList.toggle('is-active', active);
      layer.querySelectorAll('video').forEach((v) => (active ? v.play() : v.pause()));
    });
  });
}, { threshold: 0.5 });

document.querySelectorAll('.section-transition').forEach((s) => observer.observe(s));