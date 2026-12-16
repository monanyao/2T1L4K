import { flagElement } from './flags.js';

// A picture spec is emoji text and/or "flag:xx" tokens separated by spaces, e.g. "🍕 flag:it".
export function pictureElement(spec) {
  const wrap = document.createElement('span');
  wrap.className = 'pic';
  wrap.setAttribute('aria-hidden', 'true'); // the statement text already says everything
  for (const token of String(spec || '').split(/\s+/).filter(Boolean)) {
    if (token.startsWith('flag:')) {
      const f = flagElement(token.slice(5));
      if (f) wrap.append(f);
    } else {
      const e = document.createElement('span');
      e.className = 'pic-emoji';
      e.textContent = token;
      wrap.append(e);
    }
  }
  return wrap;
}
