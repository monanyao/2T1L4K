import { flagElement } from './flags.js';
import { cubeElement } from './blocks.js';
import { pkIconElement } from './orbs.js';

// Pokémon mode only: pictures are local copies in img/pokemon/ (sprites from pokemondb.net, kept at the
// owner's request; the artwork belongs to its rights holders). No request leaves the site.
const POKEMON_IMAGE_BASE = 'img/pokemon/';
function pokemonImage(slug) {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const img = document.createElement('img');
  img.className = 'pk-img';
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.src = POKEMON_IMAGE_BASE + slug + '.png';
  // Missing file: fall back to our own generic icon so the layout is unchanged.
  img.addEventListener('error', () => { const f = pkIconElement('orb'); if (f) img.replaceWith(f); });
  return img;
}

// A picture spec is emoji text, "flag:xx" and/or "cube:name" tokens separated by spaces, e.g. "🍕 flag:it".
export function pictureElement(spec) {
  const wrap = document.createElement('span');
  wrap.className = 'pic';
  wrap.setAttribute('aria-hidden', 'true'); // the statement text already says everything
  for (const token of String(spec || '').split(/\s+/).filter(Boolean)) {
    if (token.startsWith('flag:')) {
      const f = flagElement(token.slice(5));
      if (f) wrap.append(f);
    } else if (token.startsWith('cube:')) {
      const c = cubeElement(token.slice(5));
      if (c) wrap.append(c);
    } else if (token.startsWith('pkimg:')) {
      const img = pokemonImage(token.slice(6));
      if (img) wrap.append(img);
    } else if (token.startsWith('pk:')) {
      const p = pkIconElement(token.slice(3));
      if (p) wrap.append(p);
    } else {
      const e = document.createElement('span');
      e.className = 'pic-emoji';
      e.textContent = token;
      wrap.append(e);
    }
  }
  return wrap;
}
