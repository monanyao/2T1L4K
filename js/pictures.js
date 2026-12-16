import { flagElement } from './flags.js';
import { cubeElement } from './blocks.js';
import { pkIconElement } from './orbs.js';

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
