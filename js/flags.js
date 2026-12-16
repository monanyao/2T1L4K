// Hand-drawn SVG flags (simple geometry, no external images). Rendered by pictures.js.
// Windows does not draw emoji flags, so these keep flags visible on every device.
const NS = 'http://www.w3.org/2000/svg';

const stripesV = (...c) => ({ w: 30, h: 20, shapes: c.map((fill, i) => ['rect', { x: i * (30 / c.length), y: 0, width: 30 / c.length + 0.05, height: 20, fill }]) });
const stripesH = (...c) => ({ w: 30, h: 20, shapes: c.map((fill, i) => ['rect', { x: 0, y: i * (20 / c.length), width: 30, height: 20 / c.length + 0.05, fill }]) });

function star(cx, cy, r, fill) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.382;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return ['polygon', { points: pts.join(' '), fill }];
}

function chakra() {
  const s = [['circle', { cx: 15, cy: 10, r: 3.2, fill: 'none', stroke: '#000080', 'stroke-width': 0.5 }]];
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI / 12) * i;
    s.push(['line', { x1: 15, y1: 10, x2: 15 + 3.2 * Math.cos(a), y2: 10 + 3.2 * Math.sin(a), stroke: '#000080', 'stroke-width': 0.25 }]);
  }
  return s;
}

export const FLAGS = {
  it: { name: 'Italy', ...stripesV('#009246', '#ffffff', '#ce2b37') },
  fr: { name: 'France', ...stripesV('#0055a4', '#ffffff', '#ef4135') },
  ie: { name: 'Ireland', ...stripesV('#169b62', '#ffffff', '#ff883e') },
  be: { name: 'Belgium', ...stripesV('#000000', '#fae042', '#ed2939') },
  pe: { name: 'Peru', ...stripesV('#d91023', '#ffffff', '#d91023') },
  de: { name: 'Germany', ...stripesH('#000000', '#dd0000', '#ffce00') },
  nl: { name: 'Netherlands', ...stripesH('#ae1c28', '#ffffff', '#21468b') },
  pl: { name: 'Poland', ...stripesH('#ffffff', '#dc143c') },
  se: { name: 'Sweden', w: 30, h: 20, shapes: [
    ['rect', { width: 30, height: 20, fill: '#006aa7' }],
    ['rect', { x: 9, width: 4, height: 20, fill: '#fecc00' }],
    ['rect', { y: 8, width: 30, height: 4, fill: '#fecc00' }],
  ] },
  ch: { name: 'Switzerland', w: 20, h: 20, shapes: [
    ['rect', { width: 20, height: 20, fill: '#d52b1e' }],
    ['rect', { x: 8.5, y: 4, width: 3, height: 12, fill: '#ffffff' }],
    ['rect', { x: 4, y: 8.5, width: 12, height: 3, fill: '#ffffff' }],
  ] },
  jp: { name: 'Japan', w: 30, h: 20, shapes: [
    ['rect', { width: 30, height: 20, fill: '#ffffff' }],
    ['circle', { cx: 15, cy: 10, r: 6, fill: '#bc002d' }],
  ] },
  cn: { name: 'China', w: 30, h: 20, shapes: [
    ['rect', { width: 30, height: 20, fill: '#de2910' }],
    star(5, 5.5, 3, '#ffde00'),
    star(10, 2.5, 1, '#ffde00'), star(12, 4.5, 1, '#ffde00'), star(12, 7.5, 1, '#ffde00'), star(10, 9.5, 1, '#ffde00'),
  ] },
  in: { name: 'India', w: 30, h: 20, shapes: [
    ['rect', { width: 30, height: 6.7, fill: '#ff9933' }],
    ['rect', { y: 6.65, width: 30, height: 6.7, fill: '#ffffff' }],
    ['rect', { y: 13.3, width: 30, height: 6.7, fill: '#138808' }],
    ...chakra(),
  ] },
  th: { name: 'Thailand', w: 30, h: 20, shapes: [
    ['rect', { width: 30, height: 20, fill: '#a51931' }],
    ['rect', { y: 3.33, width: 30, height: 13.34, fill: '#f4f5f8' }],
    ['rect', { y: 6.67, width: 30, height: 6.66, fill: '#2d2a4a' }],
  ] },
  tr: { name: 'Türkiye', w: 30, h: 20, shapes: [
    ['rect', { width: 30, height: 20, fill: '#e30a17' }],
    ['circle', { cx: 11, cy: 10, r: 5, fill: '#ffffff' }],
    ['circle', { cx: 12.3, cy: 10, r: 4, fill: '#e30a17' }],
    star(16.2, 10, 2.2, '#ffffff'),
  ] },
  gr: { name: 'Greece', w: 27, h: 18, shapes: [
    ['rect', { width: 27, height: 18, fill: '#0d5eaf' }],
    ...[1, 3, 5, 7].map((i) => ['rect', { y: i * 2, width: 27, height: 2, fill: '#ffffff' }]),
    ['rect', { width: 10, height: 10, fill: '#0d5eaf' }],
    ['rect', { x: 4, width: 2, height: 10, fill: '#ffffff' }],
    ['rect', { y: 4, width: 10, height: 2, fill: '#ffffff' }],
  ] },
};

export function flagElement(code) {
  const f = FLAGS[code];
  if (!f) return null;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${f.w} ${f.h}`);
  svg.setAttribute('class', 'flag');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [tag, attrs] of f.shapes) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    svg.append(n);
  }
  return svg;
}
