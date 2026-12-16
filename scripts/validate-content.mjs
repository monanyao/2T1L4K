// Validates all content. Exit code 1 on any problem.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FLAGS } from '../js/flags.js';
import { BLOCKS } from '../js/blocks.js';
import { PK_ICONS } from '../js/orbs.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);

const ageGroups = read('data/age-groups.json');
const topics = read('data/topics.json');
const ageIds = new Set(ageGroups.map((a) => a.id));
const topicIds = new Set(topics.map((t) => t.id));
const categories = read('data/categories.json');
const categoryIds = new Set(categories.map((c) => c.id));
const categoryCount = Object.fromEntries(categories.map((c) => [c.id, 0]));
const LANGS = ['zh-Hans', 'nb']; // languages besides English
const STATUSES = new Set(['draft', 'reviewed', 'approved']);
const MAX_STATEMENT_CHARS = { '4-6': 60, '7-9': 90, '10-12': 130, '13+': 170 };
const MAX_EXPLANATION_CHARS = { '4-6': 120, '7-9': 170, '10-12': 220, '13+': 260 };
// Flagged for human review: topics that are not suitable for children.
const BLOCKLIST = /\b(kill(s|ed|ing)?|murder\w*|death|dead|die[sd]?|blood(y)?|gun|weapon|war|sex\w*|drug\w*|alcohol|beer|wine|gambl\w*|suicide|terror\w*|rape|naked|cigarette\w*|smok\w+)\b/i;

// i18n parity
const i18n = Object.fromEntries(['en', ...LANGS].map((l) => [l, read(`data/i18n/${l}.json`)]));
for (const l of LANGS) {
  for (const k of Object.keys(i18n.en)) if (!(k in i18n[l])) err(`i18n ${l}: missing key "${k}"`);
  for (const k of Object.keys(i18n[l])) if (!(k in i18n.en)) err(`i18n ${l}: extra key "${k}"`);
}
for (const group of [ageGroups, topics, categories]) {
  for (const item of group) for (const l of ['en', ...LANGS]) if (!item.label?.[l]) err(`label ${l} missing for "${item.id}"`);
}

const ids = new Set();
const perCombo = {};
const dir = join(root, 'data', 'questions');
const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
for (const t of topics) if (t.file && !files.includes(t.file)) err(`topics.json references missing file ${t.file}`);
for (const f of files) {
  if (!topics.some((t) => t.file === f)) err(`${f} is not listed in topics.json`);
  const list = read(`data/questions/${f}`);
  if (!Array.isArray(list)) { err(`${f}: must be an array`); continue; }
  for (const q of list) {
    const w = `${f} ${q.id ?? '(no id)'}`;
    if (!q.id || typeof q.id !== 'string') err(`${w}: missing id`);
    else if (ids.has(q.id)) err(`${w}: duplicate id`);
    else ids.add(q.id);
    if (!topicIds.has(q.topic)) err(`${w}: unknown topic "${q.topic}"`);
    if (!ageIds.has(q.ageGroup)) err(`${w}: unknown ageGroup "${q.ageGroup}"`);
    if (!STATUSES.has(q.reviewStatus)) err(`${w}: bad reviewStatus`);
    if (!['original', 'adapted'].includes(q.origin)) err(`${w}: bad origin`);
    if (q.origin === 'adapted' && !(q.sourceName && q.sourceUrl && q.license)) err(`${w}: adapted question needs sourceName, sourceUrl, license`);
    if (!Array.isArray(q.statements) || q.statements.length !== 3 || q.statements.some((s) => typeof s !== 'string' || !s.trim())) err(`${w}: needs exactly 3 non-empty statements`);
    if (!Number.isInteger(q.lieIndex) || q.lieIndex < 0 || q.lieIndex > 2) err(`${w}: lieIndex must be 0-2`);
    if (typeof q.explanation !== 'string' || !q.explanation.trim()) err(`${w}: missing explanation`);
    if (Array.isArray(q.statements) && new Set(q.statements).size !== q.statements.length) err(`${w}: duplicate statements`);

    const maxS = MAX_STATEMENT_CHARS[q.ageGroup];
    const maxE = MAX_EXPLANATION_CHARS[q.ageGroup];
    const check = (text, label, max) => {
      if (max && text.length > max) err(`${w}: ${label} too long for ${q.ageGroup} (${text.length} > ${max})`);
      if (BLOCKLIST.test(text)) warnings.push(`${w}: ${label} contains a flagged word, needs human review: "${text}"`);
    };
    if (Array.isArray(q.statements)) q.statements.forEach((s, i) => typeof s === 'string' && check(s, `statement ${i}`, maxS));
    if (typeof q.explanation === 'string') check(q.explanation, 'explanation', maxE);

    // Every statement needs a picture (emoji text and/or flag:xx tokens).
    if (!Array.isArray(q.images) || q.images.length !== 3 || q.images.some((p) => typeof p !== 'string' || !p.trim())) {
      err(`${w}: needs exactly 3 pictures in images`);
    } else {
      for (const p of q.images) for (const tok of p.split(/\s+/)) {
        if (tok.startsWith('flag:') && !FLAGS[tok.slice(5)]) err(`${w}: unknown flag "${tok}"`);
        if (tok.startsWith('cube:') && !BLOCKS[tok.slice(5)]) err(`${w}: unknown cube "${tok}"`);
        if (tok.startsWith('pkimg:') && (q.topic !== 'pokemon' || !/^[a-z0-9-]+$/.test(tok.slice(6)))) err(`${w}: bad pkimg "${tok}"`);
        if (tok.startsWith('pk:') && !PK_ICONS[tok.slice(3)]) err(`${w}: unknown pk icon "${tok}"`);
      }
    }
    if (q.categories !== undefined) {
      if (!Array.isArray(q.categories) || !q.categories.length) err(`${w}: categories must be a non-empty array`);
      else for (const c of q.categories) { if (!categoryIds.has(c)) err(`${w}: unknown category "${c}"`); else categoryCount[c]++; }
    }

    if (q.reviewStatus === 'approved') {
      for (const l of LANGS) {
        const tr = q.translations?.[l];
        if (!tr || !Array.isArray(tr.statements) || tr.statements.length !== 3 || tr.statements.some((s) => !s?.trim()) || !tr.explanation?.trim()) {
          err(`${w}: approved question needs a complete ${l} translation`);
        }
      }
      const key = `${q.topic}/${q.ageGroup}`;
      perCombo[key] = (perCombo[key] ?? 0) + 1;
    }
  }
}

// Each age group should have at least 3 playable topics.
for (const a of ageGroups) {
  const n = Object.keys(perCombo).filter((k) => k.endsWith(`/${a.id}`)).length;
  if (n < 3) err(`age group ${a.id} has only ${n} playable topics (need at least 3)`);
}
for (const [k, n] of Object.entries(perCombo)) if (n < 10) warnings.push(`${k} has ${n} approved questions (target is 10)`);

for (const [c, n] of Object.entries(categoryCount)) if (n === 0) warnings.push(`category ${c} has no questions`);
console.log('Category coverage: ' + Object.entries(categoryCount).map(([c, n]) => `${c}=${n}`).join(', '));

// Pokémon cards (pop-up in Pokémon mode): names in every language, known types, six stats, picture file present.
{
  const cd = read('data/pokemon-cards.json');
  const langList = ['en', 'zh-Hans', 'nb'];
  const seenSlug = new Set();
  for (const c of cd.cards) {
    const w = `pokemon-cards ${c.slug}`;
    if (seenSlug.has(c.slug)) err(`${w}: duplicate`); seenSlug.add(c.slug);
    for (const l of langList) if (!c.name?.[l]) err(`${w}: missing name ${l}`);
    if (!Array.isArray(c.stats) || c.stats.length !== 6 || c.stats.some((n) => !Number.isInteger(n) || n < 1 || n > 255)) err(`${w}: stats must be six integers`);
    if (!Array.isArray(c.types) || !c.types.length || c.types.some((x) => !cd.typeNames[x])) err(`${w}: bad types`);
    if (!/^#[0-9a-f]{6}$/i.test(c.bg || '') || !Array.isArray(c.frame) || c.frame.length !== 3) err(`${w}: run node scripts/analyze-sprites.mjs (bg/frame missing)`);
    if (!existsSync(join(root, 'img', 'pokemon', c.slug + '.png'))) err(`${w}: picture img/pokemon/${c.slug}.png missing`);
  }
  for (const group of [cd.statLabels, cd.typeNames]) for (const [k, v] of Object.entries(group)) for (const l of langList) if (!v[l]) err(`pokemon-cards: ${k} lacks ${l}`);
}

{
  const v = read('data/version.json');
  if (!/^\d{4}\.\d{2}\.\d{2}$/.test(v.version || '') || v.version.replace(/\./g, '-') !== v.released) err('data/version.json: version must be YYYY.MM.DD and match "released" (run node scripts/set-version.mjs)');
}

if (!existsSync(join(root, 'index.html'))) err('index.html missing');
warnings.forEach((m) => console.warn('WARN ', m));
if (errors.length) {
  errors.forEach((m) => console.error('ERROR', m));
  console.error(`\nValidation failed: ${errors.length} error(s).`);
  process.exit(1);
}
console.log(`OK: ${ids.size} questions, ${files.length} files, ${warnings.length} warning(s).`);
