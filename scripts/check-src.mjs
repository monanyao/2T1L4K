// Checks an authored source file scripts/content-src/<topic>.json before it is merged.
// Usage: node scripts/check-src.mjs <topic>
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FLAGS } from '../js/flags.js';
import { BLOCKS } from '../js/blocks.js';
import { PK_ICONS } from '../js/orbs.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv[2];
const topic = (arg || '').replace(/-[ab]$/, ''); // pokemon-a / pokemon-b are halves of one topic
if (!arg) { console.error('usage: node scripts/check-src.mjs <topic>'); process.exit(2); }

// How many NEW questions each age group needs per topic (existing ones already counted).
const TARGETS = {
  animals: { '4-6': 21, '7-9': 21, '10-12': 21, '13+': 21 },
  space: { '4-6': 21, '7-9': 21, '10-12': 21, '13+': 21 },
  dinosaurs: { '4-6': 24, '7-9': 21, '10-12': 25, '13+': 26 },
  science: { '4-6': 25, '7-9': 25, '10-12': 21, '13+': 21 },
  'food-body': { '4-6': 21, '7-9': 25, '10-12': 25, '13+': 25 },
  'amazing-fruits': { '4-6': 23, '7-9': 23, '10-12': 23, '13+': 23 },
  'wonderful-vegetables': { '4-6': 23, '7-9': 23, '10-12': 23, '13+': 23 },
  'food-world': { '4-6': 23, '7-9': 23, '10-12': 23, '13+': 23 },
  'sweet-treats': { '4-6': 23, '7-9': 23, '10-12': 23, '13+': 23 },
  'food-origins': { '4-6': 22, '7-9': 22, '10-12': 22, '13+': 23 },
  minecraft: { '4-6': 23, '7-9': 21, '10-12': 21, '13+': 23 },
  'pokemon-a': { '4-6': 25, '7-9': 25, '10-12': 0, '13+': 0 },
  'pokemon-b': { '4-6': 0, '7-9': 0, '10-12': 25, '13+': 25 },
};
const FOOD = new Set(['amazing-fruits', 'wonderful-vegetables', 'food-world', 'sweet-treats', 'food-origins']);
const MAX_S = { '4-6': 60, '7-9': 90, '10-12': 130, '13+': 170 };
const MAX_X = { '4-6': 120, '7-9': 170, '10-12': 220, '13+': 260 };
const CATS = new Set(JSON.parse(readFileSync(join(root, 'data/categories.json'), 'utf8')).map((c) => c.id));
const BLOCK = /\b(kill(s|ed|ing)?|murder\w*|death|dead|die[sd]?|gun|weapon|war|sex\w*|drug\w*|alcohol|beer|wine|gambl\w*|suicide|terror\w*|rape|naked|cigarette\w*|smok\w+)\b/i;
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const file = join(root, 'scripts/content-src', `${arg}.json`);
if (!existsSync(file)) { console.error('missing', file); process.exit(1); }
let list;
try { list = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { console.error('invalid JSON:', e.message); process.exit(1); }

const errors = [];
const e = (i, m) => errors.push(`#${i}: ${m}`);
const seen = new Map();
const existing = new Set();
for (const f of readdirSync(join(root, 'data/questions'))) {
  for (const q of JSON.parse(readFileSync(join(root, 'data/questions', f), 'utf8'))) q.statements.forEach((s) => existing.add(norm(s)));
}
const counts = { '4-6': 0, '7-9': 0, '10-12': 0, '13+': 0 };
const lies = [0, 0, 0];
list.forEach((q, i) => {
  if (!counts.hasOwnProperty(q.age)) return e(i, `bad age "${q.age}"`);
  counts[q.age]++;
  if (![1, 2, 3].includes(q.d)) e(i, 'd must be 1, 2 or 3');
  const arr3 = (a, n) => Array.isArray(a) && a.length === 3 && a.every((s) => typeof s === 'string' && s.trim());
  for (const k of ['s', 'zh', 'nb', 'img']) if (!arr3(q[k], k)) e(i, `${k} must be 3 non-empty strings`);
  for (const k of ['x', 'zx', 'nx']) if (typeof q[k] !== 'string' || !q[k].trim()) e(i, `${k} missing`);
  if (![0, 1, 2].includes(q.lie)) e(i, 'lie must be 0, 1 or 2'); else lies[q.lie]++;
  if (arr3(q.s, 's')) {
    q.s.forEach((s) => {
      if (s.length > MAX_S[q.age]) e(i, `statement too long for ${q.age} (${s.length}>${MAX_S[q.age]}): ${s}`);
      if (BLOCK.test(s)) e(i, `flagged word in: ${s}`);
      const n = norm(s);
      if (seen.has(n)) e(i, `duplicate statement (also #${seen.get(n)}): ${s}`); else seen.set(n, i);
      if (existing.has(n)) e(i, `statement already exists in the game: ${s}`);
    });
    if (new Set(q.s.map(norm)).size !== 3) e(i, 'statements repeat inside the question');
  }
  if (q.x && q.x.length > MAX_X[q.age]) e(i, `explanation too long for ${q.age} (${q.x.length}>${MAX_X[q.age]})`);
  if (q.x && BLOCK.test(q.x)) e(i, `flagged word in explanation: ${q.x}`);
  if (arr3(q.img, 'img')) q.img.forEach((p) => p.split(/\s+/).forEach((tok) => {
    if (tok.startsWith('flag:')) { if (!(topic === 'food-world') || !FLAGS[tok.slice(5)]) e(i, `flag not allowed here: ${tok}`); }
    else if (tok.startsWith('cube:')) { if (topic !== 'minecraft' || !BLOCKS[tok.slice(5)]) e(i, `cube not allowed here: ${tok}`); }
    else if (tok.startsWith('pkimg:')) { if (topic !== 'pokemon' || !/^[a-z0-9-]+$/.test(tok.slice(6))) e(i, `pkimg not allowed here: ${tok}`); }
    else if (tok.startsWith('pk:')) { if (topic !== 'pokemon' || !PK_ICONS[tok.slice(3)]) e(i, `pk icon not allowed here: ${tok}`); }
  }));
  if (FOOD.has(topic)) {
    if (!Array.isArray(q.cats) || !q.cats.length || !q.cats.every((c) => CATS.has(c))) e(i, `cats required, valid ids only: ${JSON.stringify(q.cats)}`);
  } else if (q.cats !== undefined && !(Array.isArray(q.cats) && q.cats.every((c) => CATS.has(c)))) e(i, 'bad cats');
  if (arr3(q.s, 's') && arr3(q.zh, 'zh') && q.s.some((s, j) => s === q.zh[j])) e(i, 'Chinese equals English');
  if (arr3(q.s, 's') && arr3(q.nb, 'nb') && q.s.some((s, j) => s === q.nb[j] && s.length > 12)) e(i, 'Norwegian equals English');
});
const want = TARGETS[arg];
if (!want) { console.error('unknown topic', topic); process.exit(2); }
for (const a of Object.keys(want)) if (counts[a] !== want[a]) errors.push(`age ${a}: have ${counts[a]}, need ${want[a]}`);
if (Math.max(...lies) > list.length * 0.45) errors.push(`lie positions unbalanced: ${lies}`);
if (errors.length) { console.error(errors.slice(0, 60).join('\n')); console.error(`\n${errors.length} problem(s). counts=${JSON.stringify(counts)} lie positions=${lies}`); process.exit(1); }
console.log(`OK ${arg}: ${list.length} questions, counts=${JSON.stringify(counts)}, lie positions=${lies}`);
