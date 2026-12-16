import { loadJson } from './data.js';

export const LANGS = [
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'zh-Hans', label: '中文', name: '中文' },
  { id: 'nb', label: 'NO', name: 'Norsk' },
];

const dicts = {};
let current = 'en';

export async function loadI18n() {
  await Promise.all(
    LANGS.map(async ({ id }) => {
      dicts[id] = await loadJson(`data/i18n/${id}.json`);
    }),
  );
}

export function detectLang() {
  const nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  const lang = nav.toLowerCase();
  if (lang.startsWith('zh')) return 'zh-Hans';
  if (/^(nb|nn|no)\b/.test(lang)) return 'nb';
  return 'en';
}

export function setLang(id) {
  current = dicts[id] ? id : 'en';
  document.documentElement.lang = current;
  return current;
}

export function getLang() {
  return current;
}

export function t(key, vars = {}) {
  const raw = dicts[current]?.[key] ?? dicts.en?.[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
}

// Pick a localized label from {en, zh-Hans}.
export function pick(obj) {
  return obj?.[current] ?? obj?.en ?? '';
}

// Question text for the active language, falling back to English.
export function localizeQuestion(q) {
  const tr = q.translations?.[current];
  if (current !== 'en' && !tr) console.warn(`Missing ${current} translation for ${q.id}`);
  return {
    statements: tr?.statements ?? q.statements,
    explanation: tr?.explanation ?? q.explanation,
  };
}
