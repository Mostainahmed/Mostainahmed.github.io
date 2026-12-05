// Full-screen chapters: while a chapter is pinned, scrolling grows its animation
// and reveals the text lines one by one. Off on small screens and with reduced motion.
(function () {
  const big = window.matchMedia('(min-width: 901px)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [...document.querySelectorAll('.chapter')].map((el) => ({
    el,
    wrap: el.querySelector('.scene-wrap'),
    points: [...el.querySelectorAll('.points li')],
  }));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const clamp = (v) => Math.max(0, Math.min(1, v));

  function update() {
    const on = big.matches && !reduce.matches;
    const vh = window.innerHeight;
    chapters.forEach(({ el, wrap, points }) => {
      if (!on) {
        wrap.style.removeProperty('--s');
        wrap.style.removeProperty('--o');
        points.forEach((li) => li.classList.add('on'));
        return;
      }
      const r = el.getBoundingClientRect();
      // Grows while the chapter scrolls in; p runs 0..1 while it is pinned.
      const enter = clamp(1 - r.top / vh);
      const p = clamp(-r.top / (r.height - vh));
      const g = ease(clamp(enter * 1.1 + p * 2));
      wrap.style.setProperty('--s', (0.72 + 0.28 * g).toFixed(3));
      wrap.style.setProperty('--o', (0.2 + 0.8 * g).toFixed(3));
      points.forEach((li, i) => li.classList.toggle('on', p > 0.08 + i * 0.13));
    });
  }

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  big.addEventListener('change', update);
  reduce.addEventListener('change', update);
  update();
})();
