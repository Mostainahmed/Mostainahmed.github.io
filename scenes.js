// Job scenes in the experience section. Each plays once, when it scrolls into view.
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  // Runs fn(t) with t from 0 to 1 over `ms` milliseconds (or once with t = 1 when motion is reduced).
  function tween(ms, fn) {
    if (reduce) { fn(1); return; }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / ms);
      fn(t);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Matchory: a request travels the async flow and lights up each stop.
  function matchory(svg) {
    svg.querySelectorAll('.node').forEach((n) => n.classList.remove('lit'));
    const track = svg.querySelector('.track');
    const packet = svg.querySelector('.packet');
    const nodes = [...svg.querySelectorAll('.node')];
    const len = track.getTotalLength();
    // Where each node sits along the track (0..1), in travel order.
    const stops = [0, 0.2, 0.4, 0.6, 0.8, 1];
    tween(4200, (t) => {
      const p = track.getPointAtLength(len * t);
      packet.setAttribute('cx', p.x);
      packet.setAttribute('cy', p.y);
      nodes.forEach((n, i) => n.classList.toggle('lit', t >= stops[i] - 0.02));
      packet.style.opacity = t >= 1 ? '0' : '';
    });
  }

  // E.B Solutions: the van drives the route, drops GPS points, and the distance adds up.
  function fleet(svg) {
    const route = svg.querySelector('.route');
    const van = svg.querySelector('.van');
    const pings = svg.querySelector('.pings');
    const counter = svg.querySelector('[data-count]');
    const total = parseFloat(counter.dataset.count);
    const len = route.getTotalLength();
    route.style.strokeDasharray = len;
    pings.replaceChildren();
    let dropped = 0;
    tween(3600, (t) => {
      const p = route.getPointAtLength(len * t);
      van.setAttribute('cx', p.x);
      van.setAttribute('cy', p.y);
      route.style.strokeDashoffset = len * (1 - t);
      counter.textContent = (total * t).toFixed(1);
      while (dropped <= Math.floor(t * 12)) {
        const q = route.getPointAtLength((len * dropped) / 12);
        const dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('cx', q.x);
        dot.setAttribute('cy', q.y);
        dot.setAttribute('r', 3);
        pings.append(dot);
        dropped++;
      }
    });
  }

  const scripted = { matchory, fleet };

  // Put the moving parts at their start position before the scene is on screen.
  document.querySelectorAll('.scene.matchory .packet').forEach((c) => { c.setAttribute('cx', 60); c.setAttribute('cy', 40); });
  document.querySelectorAll('.scene.fleet').forEach((svg) => {
    const route = svg.querySelector('.route');
    const len = route.getTotalLength();
    route.style.strokeDasharray = len;
    route.style.strokeDashoffset = len;
    const van = svg.querySelector('.van');
    van.setAttribute('cx', 24);
    van.setAttribute('cy', 140);
  });

  // How long each scene runs before it holds its final picture.
  const duration = { matchory: 4400, voice: 3600, score: 3000, fleet: 3800, ai: 3400, knn: 2600, dedupe: 3200, compare: 3000, sync: 2900, ci: 2800, saas: 3000, debug: 3400 };
  const HOLD = 3000;

  function play(svg) {
    svg.classList.remove('play');
    void svg.getBoundingClientRect(); // restart the CSS animations
    svg.classList.add('play');
    for (const name in scripted) if (svg.classList.contains(name)) scripted[name](svg);
  }

  // Play when on screen, then replay after a pause. Stop when scrolled away.
  const timers = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const svg = e.target;
      if (e.isIntersecting && !timers.has(svg)) {
        play(svg);
        if (reduce) return;
        const name = Object.keys(duration).find((n) => svg.classList.contains(n));
        timers.set(svg, setInterval(() => play(svg), duration[name] + HOLD));
      } else if (!e.isIntersecting && timers.has(svg)) {
        clearInterval(timers.get(svg));
        timers.delete(svg);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.scene').forEach((s) => io.observe(s));
})();
