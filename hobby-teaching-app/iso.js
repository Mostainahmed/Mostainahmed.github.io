// A small kit for isometric (2.5D) teaching scenes, drawn as SVG strings.
// Block tones: teal | blue | slate | sand | orange | blueprint. Flow and tag tones: ink | ok | bad | info.
// Every part can carry a key (`k`). Each lesson step lists the keys it shows and the keys it
// focuses; the engine hides or dims the rest. Text always goes through esc().

const COS = Math.cos(Math.PI / 6);
const SIN = Math.sin(Math.PI / 6);

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// World (x, y, z) to screen. x runs down-right, y runs down-left, z is up.
const iso = (x, y, z = 0) => [(x - y) * COS, (x + y) * SIN - z];
// The floor point that appears at screen point (sx, sy). Scenes are laid out on a screen grid with
// this, so rows and columns line up and nothing overlaps.
export function ground(sx, sy, z = 0) {
  const a = sx / COS;
  const b = 2 * (sy + z);
  return [(a + b) / 2, (b - a) / 2, z];
}
const cornerFor = (at, w, d) => { const [gx, gy] = ground(at[0], at[1]); return [gx - w / 2, gy - d / 2]; };
const pt = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const poly = (pts, cls) => `<polygon class="${cls}" points="${pts.map((p) => pt(iso(...p))).join(' ')}"/>`;
const attrs = (k, cls) => `${k ? ` data-k="${esc(k)}"` : ''} class="${cls}"`;

// A block. tone: teal | orange | slate | sand | blue | blueprint (dashed, see-through)
export function box({ at, w = 90, d = 90, h = 50, tone = 'slate', k, top, label, sub }) {
  const [x, y] = cornerFor(at, w, d);
  const faces = [
    poly([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]], 'f-left'),
    poly([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]], 'f-right'),
    poly([[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]], 'f-top'),
  ].join('');
  const [cx, cy] = iso(x + w / 2, y + d / 2, h);
  const flat = top ? `<text class="t-top" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) matrix(${COS.toFixed(3)} ${SIN.toFixed(3)} ${(-COS).toFixed(3)} ${SIN.toFixed(3)} 0 0)" text-anchor="middle" dominant-baseline="middle">${esc(top)}</text>` : '';
  const [lx, ly] = iso(x + w, y + d, 0);
  const upright = label ? `<text class="t-label" x="${lx.toFixed(1)}" y="${(ly + 22).toFixed(1)}" text-anchor="middle">${esc(label)}</text>${sub ? `<text class="t-sub" x="${lx.toFixed(1)}" y="${(ly + 40).toFixed(1)}" text-anchor="middle">${esc(sub)}</text>` : ''}` : '';
  return `<g${attrs(k, `blk tone-${tone}`)}><polygon class="shadow" points="${[[x, y], [x + w, y], [x + w, y + d], [x, y + d]].map(([a, b]) => pt(iso(a + 6, b + 6, 0))).join(' ')}"/>${faces}${flat}${upright}</g>`;
}

// A path through screen points (laid out on the grid); optional moving dots along it.
export function flow(points, { k, dots = 0, dur = 2.2, tone = 'ink', dashed = false } = {}) {
  const d = `M${points.map((p) => pt(p)).join(' L')}`;
  const movers = Array.from({ length: dots }, (_, i) => `<circle class="dot" r="5"><animateMotion dur="${dur}s" begin="${((dur / dots) * i).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>`).join('');
  return `<g${attrs(k, `flow tone-${tone}`)}><path class="wire${dashed ? ' dashed' : ''}" marker-end="url(#arrow-${tone})" d="${d}"/>${movers}</g>`;
}

// A rounded label pill at a screen point. tone: ink | ok | bad | info. Monospace, so its width is known.
export function tag(sx, sy, text, { k, tone = 'ink', icon = '' } = {}) {
  const t = `${icon ? `${icon} ` : ''}${text}`;
  const w = Math.round(t.length * 7.5 + 22);
  return `<g${attrs(k, `tag tag-${tone}`)} transform="translate(${sx} ${sy})"><rect x="${-w / 2}" y="-14" width="${w}" height="28" rx="14"/><text text-anchor="middle" dominant-baseline="central">${esc(t)}</text></g>`;
}

// The whole scene. The frame is fitted to the drawing in the browser, so scenes never guess sizes.
export function scene(parts) {
  const arrow = (tone) => `<marker id="arrow-${tone}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah ah-${tone}"/></marker>`;
  return `<svg class="scene" viewBox="-400 -300 800 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>${['ink', 'ok', 'bad', 'info'].map(arrow).join('')}</defs>
    <g class="content">${parts.join('\n')}</g>
  </svg>`;
}
