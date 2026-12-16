// Measures each Pokémon sprite (img/pokemon/*.png) and stores in data/pokemon-cards.json:
//   frame: [dx, dy, scale]  how to centre and enlarge the visible part of the sprite inside the card frame
//   bg: a background colour chosen from the sprite's dominant colour for strong contrast
// Run after adding sprites:  node scripts/analyze-sprites.mjs   (then node scripts/build-offline.mjs)
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Minimal PNG reader for 8-bit RGBA / RGB, non-interlaced images (what the sprites are).
function readPng(buf) {
  let p = 8, w = 0, h = 0, depth = 0, ctype = 0; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p); const type = buf.toString('ascii', p + 4, p + 8); const data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; ctype = data[9]; if (data[12] !== 0) throw new Error('interlaced'); }
    if (type === 'IDAT') idat.push(data);
    p += 12 + len;
  }
  if (depth !== 8 || (ctype !== 6 && ctype !== 2)) throw new Error(`unsupported PNG ${depth}/${ctype}`);
  const bpp = ctype === 6 ? 4 : 3; const raw = inflateSync(Buffer.concat(idat)); const stride = w * bpp;
  const out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]; const src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[y * stride + x - bpp] : 0; const b = y ? out[(y - 1) * stride + x] : 0; const c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
      let v = src[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[y * stride + x] = v & 255;
    }
  }
  return { w, h, bpp, px: out };
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; const max = Math.max(r, g, b), min = Math.min(r, g, b); const l = (max + min) / 2; const d = max - min;
  let h = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; }
  return [h, s, l];
}
function hslToHex(h, s, l) {
  const a = s * Math.min(l, 1 - l); const f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return '#' + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}

const file = join(root, 'data', 'pokemon-cards.json');
const data = JSON.parse(readFileSync(file, 'utf8'));
for (const c of data.cards) {
  const { w, h, bpp, px } = readPng(readFileSync(join(root, 'img', 'pokemon', c.slug + '.png')));
  let x0 = w, y0 = h, x1 = -1, y1 = -1; const buckets = Array.from({ length: 12 }, () => ({ n: 0, r: 0, g: 0, b: 0 }));
  let tr = 0, tg = 0, tb = 0, tn = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * bpp; const a = bpp === 4 ? px[i + 3] : 255;
    if (a > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (a > 200) {
      const r = px[i], g = px[i + 1], b = px[i + 2]; tr += r; tg += g; tb += b; tn++;
      const [hh, s, l] = rgbToHsl(r, g, b);
      if (s > 0.3 && l > 0.15 && l < 0.9) { const k = buckets[Math.floor(hh / 30) % 12]; k.n++; k.r += r; k.g += g; k.b += b; }
    }
  }
  const best = buckets.reduce((m, k) => (k.n > m.n ? k : m), buckets[0]);
  const [mr, mg, mb] = best.n > tn * 0.08 ? [best.r / best.n, best.g / best.n, best.b / best.n] : [tr / tn, tg / tn, tb / tn];
  const [hue, , light] = rgbToHsl(mr, mg, mb);
  // Complementary hue; a light sprite gets a deep background, a dark or mid sprite gets a pale one.
  const bg = light > 0.42 ? hslToHex((hue + 180) % 360, 0.55, 0.28) : hslToHex((hue + 180) % 360, 0.7, 0.88);
  const bw = (x1 - x0 + 1) / w, bh = (y1 - y0 + 1) / h; const cx = (x0 + x1 + 1) / 2 / w, cy = (y0 + y1 + 1) / 2 / h;
  const scale = Math.min(1.5, 0.88 / Math.max(bw, bh));
  c.frame = [Number((-(cx - 0.5) * scale * 100).toFixed(1)), Number((-(cy - 0.5) * scale * 100).toFixed(1)), Number(scale.toFixed(2))];
  c.bg = bg;
}
writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
console.log('analyzed', data.cards.length, 'sprites');
console.log(data.cards.slice(0, 4).map((c) => `${c.slug} bg=${c.bg} frame=${c.frame}`).join('\n'));
