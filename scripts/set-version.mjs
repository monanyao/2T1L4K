// Sets the game version from a release date (default: today). Version format: YYYY.MM.DD
// Usage: node scripts/set-version.mjs [YYYY-MM-DD]   then: node scripts/build-offline.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const date = process.argv[2] || new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) { console.error('Use a date like 2026-12-16'); process.exit(2); }
const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'version.json');
writeFileSync(file, JSON.stringify({ version: date.replace(/-/g, '.'), released: date }, null, 2) + '\n');
console.log(`version ${date.replace(/-/g, '.')} (released ${date})`);
