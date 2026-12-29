// Line drawings used beside papers and projects.
// Each one shows what the model is asked to find: an outline for segmentation,
// a box for detection, one picked item for classification.
// Colours come from CSS: .ln = ink line, .fn = faint line, .ac = accent line, .af = accent fill.

const rand = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const f = (n) => Number(n.toFixed(1));

// Closed smooth curve through points (Catmull-Rom to Bezier).
function curve(pts) {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

// An organic outline. `wob` sets how irregular it is; `grow` offsets it evenly.
function blob({ seed, cx, cy, rx, ry = rx, wob = 0.12, n = 14, rot = 0, grow = 0 }) {
  const r = rand(seed);
  const a = [2, 3, 4, 5].map((k) => ({ k, amp: (wob * (0.6 + r() * 0.8)) / k ** 0.6, ph: r() * Math.PI * 2 }));
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const w = 1 + a.reduce((s, h) => s + h.amp * Math.cos(h.k * t + h.ph), 0);
    const x = (rx * w + grow) * Math.cos(t);
    const y = (ry * w + grow) * Math.sin(t);
    pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return curve(pts);
}

const p = (cls, d, extra = '') => `<path class="${cls}" d="${d}" pathLength="1"${extra}/>`;
const c = (cls, x, y, r) => `<circle class="${cls}" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;

const plates = {
  // Ultrasound sector, an ovary inside it, follicles along its rim.
  ultrasound() {
    const [ax, ay] = [120, 6];
    const at = (deg, r) => [ax + r * Math.sin((deg * Math.PI) / 180), ay + r * Math.cos((deg * Math.PI) / 180)];
    const arc = (r, deg) => { const [x0, y0] = at(-deg, r); const [x1, y1] = at(deg, r); return `M${f(x0)} ${f(y0)}A${r} ${r} 0 0 0 ${f(x1)} ${f(y1)}`; };
    const [a, b] = [at(-37, 30), at(-37, 164)];
    const [e, g] = [at(37, 164), at(37, 30)];
    let s = p('ln', `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}A164 164 0 0 0 ${f(e[0])} ${f(e[1])}L${f(g[0])} ${f(g[1])}A30 30 0 0 1 ${f(a[0])} ${f(a[1])}Z`);
    s += p('fn', arc(62, 37)) + p('fn', arc(96, 37)) + p('fn', arc(130, 37));
    s += `<path class="bg ln" d="${blob({ seed: 5, cx: 121, cy: 112, rx: 50, ry: 33, wob: 0.05, rot: -0.12 })}" pathLength="1"/>`;
    const r = rand(9);
    for (let i = 0; i < 11; i++) {
      const t = (i / 11) * Math.PI * 2 + 0.2;
      const x = 38 * Math.cos(t), y = 22.5 * Math.sin(t), q = -0.12;
      s += c('ac', 121 + x * Math.cos(q) - y * Math.sin(q), 112 + x * Math.sin(q) + y * Math.cos(q), 4.6 + r() * 2.2);
    }
    return s;
  },

  // Sole of a foot with one outlined ulcer.
  foot() {
    const sole = 'M96 166C82 163 80 146 85 127C90 109 82 97 80 80C77 57 93 43 114 42C137 41 151 55 150 76C149 95 138 107 134 125C130 146 127 172 96 166Z';
    const toes = [[91, 28, 10.5, 12], [112, 23, 6.4, 8.4], [127, 27, 5.8, 7.6], [139.5, 34, 5.2, 6.8], [149.5, 44, 4.6, 6]];
    let s = p('ln', sole) + toes.map(([x, y, rx, ry]) => `<ellipse class="ln" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('');
    s += p('fn', blob({ seed: 21, cx: 112, cy: 73, rx: 13, wob: 0.13, grow: 8 }));
    s += p('ac', blob({ seed: 21, cx: 112, cy: 73, rx: 13, wob: 0.13, grow: 2 }));
    s += `<path class="af" d="${blob({ seed: 21, cx: 112, cy: 73, rx: 13, wob: 0.13, grow: -4 })}"/>`;
    return s;
  },

  // Cloud, edge and devices. The private data (accent) never leaves the bottom row.
  tiers() {
    const edge = [[70, 98], [120, 98], [170, 98]];
    const dev = [[42, 150], [73, 150], [104, 150], [136, 150], [167, 150], [198, 150]];
    let s = p('ln', 'M92 58C80 58 74 50 76 41C78 33 86 29 94 31C98 19 112 13 125 17C135 20 141 27 142 35C152 33 163 38 163 47C163 54 157 58 149 58Z');
    edge.forEach(([x, y]) => { s += p('fn', `M${x} ${y - 9}L120 58`) + `<rect class="ln" x="${x - 13}" y="${y - 9}" width="26" height="18" rx="4"/>`; });
    dev.forEach(([x, y], i) => { const [ex, ey] = edge[Math.floor(i / 2)]; s += p('fn', `M${x} ${y - 10}L${ex} ${ey + 9}`) + c('ln', x, y, 10) + c('af', x, y, 3.6); });
    return s;
  },

  // A wound edge that is a band, not a line.
  boundary() {
    const o = { seed: 34, cx: 120, cy: 92, rx: 58, ry: 46, wob: 0.13, rot: 0.2 };
    return p('fn', blob({ ...o, grow: 17 })) + p('fn', blob({ ...o, grow: 10 })) + p('ac', blob({ ...o, grow: 0 }), ' data-w="2"') +
      p('fn', blob({ ...o, grow: -9 })) + p('ln', blob({ ...o, grow: -20 })) + p('ln', blob({ ...o, grow: -32 }));
  },

  // Fundus photograph above, OCT layers below: two views of the same eye.
  retina() {
    let s = c('ln', 120, 66, 52) + c('ac', 141, 63, 8.5);
    ['M141 55C138 38 122 28 98 30', 'M141 55C146 40 154 34 162 38', 'M141 71C138 90 122 101 97 101', 'M141 71C147 86 155 93 163 92',
      'M127 37C117 34 108 38 101 47', 'M124 95C115 95 106 90 100 82'].forEach((d) => { s += p('fn', d); });
    s += c('af', 104, 65, 3);
    const layer = (y, dip) => `M52 ${y}C84 ${y - 3} 101 ${y - 2} 120 ${y + dip}C139 ${y - 2} 156 ${y - 3} 188 ${y}`;
    s += p('ln', layer(138, 9)) + p('fn', layer(146, 6)) + p('ac', layer(154, 3)) + p('fn', layer(161, 1)) + p('ln', layer(168, 0));
    return s;
  },

  // The same lesion outlined by four people who do not quite agree.
  raters() {
    const o = { cx: 120, cy: 92, rx: 54, ry: 45, n: 16 };
    return `<path class="wash" d="${blob({ ...o, seed: 71, wob: 0.09, grow: -8 })}"/>` +
      p('fn', blob({ ...o, seed: 72, wob: 0.13, grow: 8 })) + p('ln', blob({ ...o, seed: 73, wob: 0.11, grow: 2 })) +
      p('ln', blob({ ...o, seed: 74, wob: 0.14, grow: -3 })) + p('ac', blob({ ...o, seed: 71, wob: 0.09, grow: 0 }));
  },

  // A molar with a detection box around one root tip.
  tooth() {
    return p('ln', 'M84 40C96 30 108 37 120 37C132 37 144 30 156 40C168 51 164 72 160 86C156 101 156 118 151 139C148 151 138 151 136 139C133 121 131 107 120 107C109 107 107 121 104 139C102 151 92 151 89 139C84 118 84 101 80 86C76 72 72 51 84 40Z') +
      p('fn', 'M102 62C108 58 114 60 120 60C126 60 132 58 138 62C141 72 134 78 134 90C134 102 143 118 143 134') + p('fn', 'M102 62C99 72 106 78 106 90C106 102 97 118 97 134') +
      `<rect class="ac" x="126" y="122" width="36" height="36" rx="1.5" pathLength="1"/>`;
  },

  // Seven lesion types, one picked: classification.
  classes() {
    const at = [[72, 58], [120, 58], [168, 58], [48, 104], [96, 104], [144, 104], [192, 104]];
    return at.map(([x, y], i) => { const d = blob({ seed: 90 + i * 7, cx: x, cy: y + 12, rx: 15 + (i % 3), wob: 0.16, n: 12 });
      return i === 4 ? `<path class="af" d="${d}"/>` + c('ac', x, y + 12, 23) : p(i % 2 ? 'fn' : 'ln', d); }).join('');
  },

  // Two pens on a school desk, one on its way over the edge.
  pens() {
    const pen = (cls) => `<path class="${cls}" d="M-44 -4.5L30 -4.5L44 0L30 4.5L-44 4.5Z" pathLength="1"/><path class="${cls}" d="M-22 -4.5L-22 4.5M30 -4.5L30 4.5" pathLength="1"/>`;
    return p('ln', 'M34 62L176 40L214 122L58 156Z') + p('fn', 'M58 156L58 166L214 132L214 122') +
      `<g transform="translate(98 104) rotate(-24)">${pen('ln')}</g><g transform="translate(186 92) rotate(38)">${pen('ac')}</g>` +
      p('fn', 'M126 92C138 86 148 84 158 84') + p('fn', 'M190 56C202 60 212 68 218 80') ;
  },
};

export function plate(name, label = '') {
  const body = plates[name]?.();
  if (!body) throw new Error(`No drawing called "${name}"`);
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="plate" viewBox="0 0 240 180" ${a11y} focusable="false">${body}</svg>`;
}
export const plateNames = Object.keys(plates);
