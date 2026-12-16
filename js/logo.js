// App logo: three statement cards, two true (check) and one lie (cross), echoing "2 Truths, 1 Lie".
// Original drawing, plain SVG, no external assets.
const SVG_NS_LOGO = 'http://www.w3.org/2000/svg';

function node(tag, attrs, parent) {
  const n = document.createElementNS(SVG_NS_LOGO, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (parent) parent.append(n);
  return n;
}

export function logoElement() {
  const svg = node('svg', { viewBox: '0 0 64 64', class: 'logo', 'aria-hidden': 'true', focusable: 'false' });
  node('rect', { width: 64, height: 64, rx: 14, fill: '#3b5bdb' }, svg);
  // [y, x offset, true?]: the lie card is nudged sideways as the "odd one out".
  [[11, 0, true], [26, 0, true], [41, 4, false]].forEach(([y, dx, ok]) => {
    node('rect', { x: 9 + dx, y, width: 46, height: 12, rx: 6, fill: ok ? '#ffffff' : '#ffe3ec' }, svg);
    const cx = 18 + dx;
    node('circle', { cx, cy: y + 6, r: 4.5, fill: ok ? '#2b8a3e' : '#c2255c' }, svg);
    if (ok) {
      node('path', { d: `M${cx - 2.2} ${y + 6.2} l1.7 1.8 l3-3.6`, fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    } else {
      node('path', { d: `M${cx - 2} ${y + 4} l4 4 m0 -4 l-4 4`, fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, svg);
    }
    // text-line placeholders on each card
    node('rect', { x: 27 + dx, y: y + 3.5, width: 22, height: 2, rx: 1, fill: ok ? '#9aa5d6' : '#e8a3bb' }, svg);
    node('rect', { x: 27 + dx, y: y + 7.5, width: 14, height: 2, rx: 1, fill: ok ? '#c5cbea' : '#f0c4d4' }, svg);
  });
  return svg;
}
