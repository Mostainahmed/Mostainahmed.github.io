// Nearest-neighbour demo for the hero. Demo data only: random dots, made-up scores.
(function () {
  const svg = document.getElementById('field');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1000, H = 560, K = 6, N = 150;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Seeded random, so the field looks the same on every visit.
  let seed = 11;
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const dots = Array.from({ length: N }, () => ({
    x: 20 + rand() * (W - 40),
    y: 20 + rand() * (H - 40),
    germany: rand() < 0.3,
    maker: rand() < 0.5,
  }));

  const filters = { germany: false, maker: false };
  const passes = (d) => (!filters.germany || d.germany) && (!filters.maker || d.maker);
  let query = 0;

  // The part of the field that is visible on this screen (the SVG is cropped to fill the hero).
  // On wide screens, start searches on the right, away from the text.
  function candidates() {
    const r = svg.getBoundingClientRect();
    const scale = Math.max(r.width / W, r.height / H) || 1;
    const visW = r.width / scale, visH = r.height / scale;
    const x0 = (W - visW) / 2, y0 = (H - visH) / 2;
    const wide = r.width > 900;
    // Screen position of a dot.
    const sx = (d) => r.left + (d.x - x0) * scale, sy = (d) => r.top + (d.y - y0) * scale;
    // On wide screens, keep clear of the text block and the buttons row.
    const lede = document.querySelector('.lede').getBoundingClientRect();
    const actions = document.querySelector('.actions').getBoundingClientRect();
    const ok = dots.map((d, i) => i).filter((i) => {
      const d = dots[i], x = sx(d), y = sy(d);
      if (x < r.left + 60 || x > r.right - 120 || y < r.top + 140 || y > r.top + r.height * 0.78) return false;
      if (!wide) return true;
      return x > lede.right + 140 && (y < actions.top - 140 || x > actions.right + 160);
    });
    return ok.length ? ok : dots.map((d, i) => i);
  }

  const el = (name, attrs) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };

  const dotLayer = el('g', {});
  const resultLayer = el('g', {});
  svg.append(dotLayer, resultLayer);
  const dotEls = dots.map((d) => {
    const c = el('circle', { cx: d.x.toFixed(1), cy: d.y.toFixed(1), r: 3, class: 'dot' });
    dotLayer.append(c);
    return c;
  });

  // Bigger marks on small screens, where the field is scaled down.
  const size = () => (svg.getBoundingClientRect().width < 600 ? 1.8 : 1);

  function draw() {
    const f = size();
    dotEls.forEach((c) => c.setAttribute('r', 3 * f));
    // Filters work inside the search: non-matching companies are greyed out first,
    // then the nearest neighbours are found among the rest.
    dots.forEach((d, i) => dotEls[i].classList.toggle('out', !passes(d)));
    const q = dots[query];
    const near = dots
      .map((d, i) => ({ d, i, dist: Math.hypot(d.x - q.x, d.y - q.y) }))
      .filter((n) => n.i !== query && passes(n.d))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, K);

    resultLayer.replaceChildren();
    if (near.length) {
      resultLayer.append(el('circle', { cx: q.x, cy: q.y, r: (near[near.length - 1].dist + 10).toFixed(1), class: 'ring' }));
    }
    const placed = [];
    near.forEach((n, rank) => {
      const delay = reduce ? '0s' : (rank * 0.12).toFixed(2) + 's';
      const line = el('line', { x1: q.x, y1: q.y, x2: n.d.x, y2: n.d.y, class: 'edge' });
      line.style.animationDelay = delay;
      line.style.strokeWidth = 1.5 * f;
      const hit = el('circle', { cx: n.d.x, cy: n.d.y, r: 6 * f, class: 'hit' });
      hit.style.animationDelay = delay;
      resultLayer.append(line, hit);
      // Score label just past the dot, pointing away from the query. Skip it if it would overlap another label.
      const ux = (n.d.x - q.x) / (n.dist || 1), uy = (n.d.y - q.y) / (n.dist || 1);
      const lx = n.d.x + ux * 14 * f, ly = n.d.y + uy * 14 * f + 4 * f;
      if (placed.some((p) => Math.abs(p.x - lx) < 40 * f && Math.abs(p.y - ly) < 18 * f)) return;
      placed.push({ x: lx, y: ly });
      const label = el('text', { x: lx.toFixed(1), y: ly.toFixed(1), class: 'score', 'text-anchor': ux < 0 ? 'end' : 'start' });
      label.style.fontSize = 13 * f + 'px';
      label.textContent = (0.96 - rank * 0.02 - n.dist / 4000).toFixed(2);
      label.style.animationDelay = delay;
      resultLayer.append(label);
    });
    resultLayer.append(el('circle', { cx: q.x, cy: q.y, r: 8 * f, class: 'query' }));

    // The bigger story: after the quick search, a deep ranking runs as a paid job
    // and its re-ranked results arrive live (sped up here).
    phases.forEach(clearTimeout);
    phases = [];
    const ring = resultLayer.querySelector('.ring');
    const ringR = ring ? parseFloat(ring.getAttribute('r')) : 40;
    const status = el('text', { x: q.x, y: Math.max(16, q.y - ringR - 10), class: 'status', 'text-anchor': 'middle' });
    status.style.fontSize = 11 * f + 'px';
    resultLayer.append(status);
    const say = (t) => { status.textContent = t; };
    const pool = dots
      .map((d, i) => ({ d, i, dist: Math.hypot(d.x - q.x, d.y - q.y) }))
      .filter((n) => n.i !== query && passes(n.d))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 14);
    const deep = () => {
      resultLayer.querySelectorAll('.edge, .hit, .score').forEach((n) => n.classList.add('faded'));
      if (ring) ring.classList.remove('running');
      // Re-rank the wider pool with a "deeper" score: a different top 6.
      let s2 = query + 3;
      const r2 = () => { s2 = (s2 * 9301 + 49297) % 233280; return s2 / 233280; };
      pool.map((n) => ({ ...n, deepScore: n.dist * (0.55 + r2() * 0.9) }))
        .sort((a, b) => a.deepScore - b.deepScore).slice(0, K)
        .forEach((n, rank) => {
          const delay = reduce ? '0s' : (rank * 0.1).toFixed(2) + 's';
          const line = el('line', { x1: q.x, y1: q.y, x2: n.d.x, y2: n.d.y, class: 'edge deep' });
          line.style.animationDelay = delay;
          line.style.strokeWidth = 2 * f;
          const hit = el('circle', { cx: n.d.x, cy: n.d.y, r: 6 * f, class: 'hit deep' });
          hit.style.animationDelay = delay;
          resultLayer.insertBefore(line, status);
          resultLayer.insertBefore(hit, status);
        });
      say('Ranked results arrived live');
    };
    if (reduce) { deep(); return; }
    say('Quick search: ' + near.length + ' matches');
    phases.push(setTimeout(() => { say('Deep ranking: running…'); if (ring) ring.classList.add('running'); }, 1800));
    phases.push(setTimeout(deep, 3900));
  }
  let phases = [];

  function next() {
    const pool = candidates();
    let i, tries = 0;
    do { i = pool[Math.floor(Math.random() * pool.length)]; } while (i === query && ++tries < 10);
    query = i;
    draw();
  }

  document.getElementById('another').addEventListener('click', next);
  document.querySelectorAll('[data-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const key = chip.dataset.filter;
      filters[key] = !filters[key];
      chip.setAttribute('aria-pressed', String(filters[key]));
      draw();
    });
  });

  next();
  window.addEventListener('resize', () => { if (!candidates().includes(query)) next(); });

  // One quiet loop: a new company every few seconds, only while the hero is on screen.
  if (!reduce) {
    let timer = null;
    const start = () => { if (!timer) timer = setInterval(next, 7500); };
    const stop = () => { clearInterval(timer); timer = null; };
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(svg);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  }
})();
