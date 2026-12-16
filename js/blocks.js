// Original, generic isometric "voxel" cubes drawn from flat colors for the Minecraft topic.
// These are NOT Minecraft textures or artwork: just three-tone colored cubes, so they cannot
// be mistaken for (or copied from) Mojang's assets. Rendered by pictures.js via "cube:name".
const SVG_NS_BLOCKS = 'http://www.w3.org/2000/svg';

export const BLOCKS = {
  grass: { name: 'Grass-like block', top: '#6abf40', left: '#8a5a2b', right: '#70481f' },
  stone: { name: 'Stone-like block', top: '#a8a8a8', left: '#8a8a8a', right: '#6f6f6f' },
  wood: { name: 'Wood-like block', top: '#c99a5b', left: '#a37845', right: '#85602f' },
  sand: { name: 'Sand-like block', top: '#efe0a8', left: '#d8c98a', right: '#bfb070' },
  diamond: { name: 'Gem block', top: '#8af0f0', left: '#4cc3c9', right: '#37a5ad' },
  gold: { name: 'Gold-like block', top: '#ffe066', left: '#e6bb33', right: '#c79d22' },
  iron: { name: 'Metal block', top: '#eeeeee', left: '#cfcfcf', right: '#b0b0b0' },
  obsidian: { name: 'Dark glassy block', top: '#4a3a70', left: '#33265a', right: '#241a42' },
  lava: { name: 'Lava-like block', top: '#ffa83a', left: '#ea7a1f', right: '#cf5f12' },
  dirt: { name: 'Earth-like block', top: '#a0703a', left: '#8a5a2b', right: '#6f4720' },
  leaves: { name: 'Leafy block', top: '#4fae3c', left: '#3a8a2c', right: '#2d6e22' },
  ice: { name: 'Ice-like block', top: '#d6f1ff', left: '#a9ddf5', right: '#8cc7e3' },
  emerald: { name: 'Green gem block', top: '#5fe08a', left: '#2fbf63', right: '#239a4f' },
  coal: { name: 'Coal-like block', top: '#5a5a5a', left: '#3f3f3f', right: '#2e2e2e' },
  snow: { name: 'Snow-like block', top: '#ffffff', left: '#e3eaf2', right: '#cdd8e4' },
  water: { name: 'Water-like block', top: '#6db3ff', left: '#4a90e6', right: '#3677c8' },
};

export function cubeElement(name) {
  const b = BLOCKS[name];
  if (!b) return null;
  const svg = document.createElementNS(SVG_NS_BLOCKS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 26');
  svg.setAttribute('class', 'cube');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const faces = [
    ['12,2 22,7.5 12,13 2,7.5', b.top],
    ['2,7.5 12,13 12,24 2,18.5', b.left],
    ['12,13 22,7.5 22,18.5 12,24', b.right],
  ];
  for (const [points, fill] of faces) {
    const p = document.createElementNS(SVG_NS_BLOCKS, 'polygon');
    p.setAttribute('points', points);
    p.setAttribute('fill', fill);
    p.setAttribute('stroke', 'rgba(0,0,0,.35)');
    p.setAttribute('stroke-width', '0.6');
    p.setAttribute('stroke-linejoin', 'round');
    svg.append(p);
  }
  return svg;
}
