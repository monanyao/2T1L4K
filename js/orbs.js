// Original, generic icons for Pokémon mode, drawn from simple flat shapes.
// These are NOT Pokémon artwork (no Poké Ball, no creature likenesses): just elements and symbols
// that any game could use. Rendered by pictures.js via "pk:name".
const SVG_NS_PK = 'http://www.w3.org/2000/svg';

// Each icon is a list of [tag, attributes] drawn in a 24x24 box.
export const PK_ICONS = {
  orb: [
    ['circle', { cx: 12, cy: 12, r: 10, fill: '#6c4bd6', stroke: '#2b1d6e', 'stroke-width': 1.5 }],
    ['path', { d: 'M3 15 Q12 22 21 15 L21 12 Q12 19 3 12 Z', fill: '#ffd23f' }],
    ['circle', { cx: 12, cy: 12, r: 3, fill: '#fff', stroke: '#2b1d6e', 'stroke-width': 1.5 }],
  ],
  spark: [
    ['polygon', { points: '14,1 5,13 11,13 9,23 19,9 13,9', fill: '#ffd23f', stroke: '#7a5a00', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }],
  ],
  flame: [
    ['path', { d: 'M12 2 C13 7 19 9 19 15 A7 7 0 0 1 5 15 C5 11 8 10 8 6 C10 7 11 5 12 2 Z', fill: '#ff7a1a', stroke: '#9a3a00', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }],
    ['path', { d: 'M12 11 C13 14 16 15 15 18 A3.5 3.5 0 0 1 9 18 C9 15 12 14 12 11 Z', fill: '#ffd23f' }],
  ],
  drop: [
    ['path', { d: 'M12 2 C16 8 19 11 19 15 A7 7 0 0 1 5 15 C5 11 8 8 12 2 Z', fill: '#3b9dff', stroke: '#0b4a99', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }],
    ['path', { d: 'M9 15 A3 3 0 0 0 12 18', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round' }],
  ],
  leaf: [
    ['path', { d: 'M3 21 C3 9 10 3 21 3 C21 14 15 21 3 21 Z', fill: '#4cc15a', stroke: '#1d6b2a', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }],
    ['path', { d: 'M4 20 L15 9', fill: 'none', stroke: '#1d6b2a', 'stroke-width': 1.4, 'stroke-linecap': 'round' }],
  ],
  star: [
    ['polygon', { points: '12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6', fill: '#ffd23f', stroke: '#7a5a00', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }],
  ],
  egg: [
    ['path', { d: 'M12 2 C17 2 20 10 20 15 A8 8 0 0 1 4 15 C4 10 7 2 12 2 Z', fill: '#fff3d6', stroke: '#8a6a2a', 'stroke-width': 1.2 }],
    ['circle', { cx: 9, cy: 13, r: 1.6, fill: '#58c1a3' }],
    ['circle', { cx: 14.5, cy: 10, r: 1.3, fill: '#58c1a3' }],
    ['circle', { cx: 14, cy: 16, r: 1.8, fill: '#58c1a3' }],
  ],
  card: [
    ['rect', { x: 4.5, y: 2, width: 15, height: 20, rx: 2.5, fill: '#ffcb05', stroke: '#1b2a6b', 'stroke-width': 1.5 }],
    ['rect', { x: 7, y: 4.5, width: 10, height: 8, rx: 1, fill: '#3b4cca' }],
    ['polygon', { points: '12,5.8 12.9,8 15.2,8.1 13.4,9.5 14,11.7 12,10.4 10,11.7 10.6,9.5 8.8,8.1 11.1,8', fill: '#ffd23f' }],
    ['rect', { x: 7, y: 14.5, width: 10, height: 1.6, rx: .8, fill: '#1b2a6b' }],
    ['rect', { x: 7, y: 17.5, width: 6.5, height: 1.6, rx: .8, fill: '#1b2a6b' }],
  ],
  paw: [
    ['ellipse', { cx: 12, cy: 16, rx: 5.5, ry: 4.5, fill: '#8a5a2b' }],
    ['circle', { cx: 5.5, cy: 10.5, r: 2.2, fill: '#8a5a2b' }],
    ['circle', { cx: 9.5, cy: 6.5, r: 2.2, fill: '#8a5a2b' }],
    ['circle', { cx: 14.5, cy: 6.5, r: 2.2, fill: '#8a5a2b' }],
    ['circle', { cx: 18.5, cy: 10.5, r: 2.2, fill: '#8a5a2b' }],
  ],
};

export function pkIconElement(name) {
  const parts = PK_ICONS[name];
  if (!parts) return null;
  const svg = document.createElementNS(SVG_NS_PK, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'pk-icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [tag, attrs] of parts) {
    const node = document.createElementNS(SVG_NS_PK, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    svg.append(node);
  }
  return svg;
}
