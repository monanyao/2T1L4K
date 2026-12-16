import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// The offline bundle puts all modules in one scope: duplicate top-level names would break it.
test('offline/bundle.js compiles (no duplicate top-level declarations)', () => {
  const src = readFileSync(new URL('../offline/bundle.js', import.meta.url), 'utf8');
  assert.doesNotThrow(() => new vm.Script(src, { filename: 'bundle.js' }));
});
