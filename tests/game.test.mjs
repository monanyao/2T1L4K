import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getEligible, pickNext, shuffleStatements, topicsWithQuestions } from '../js/game.js';

const mk = (id, topic, ageGroup, status = 'approved') => ({
  id, topic, ageGroup, reviewStatus: status, statements: ['a', 'b', 'c'], lieIndex: 1,
});
const qs = [mk('1', 'animals', '4-6'), mk('2', 'space', '4-6'), mk('3', 'animals', '7-9'), mk('4', 'animals', '4-6', 'draft')];

test('getEligible filters by age, topics and approval', () => {
  assert.deepEqual(getEligible(qs, '4-6', ['animals']).map((q) => q.id), ['1']);
  assert.deepEqual(getEligible(qs, '4-6', []).map((q) => q.id), ['1', '2']);
  assert.deepEqual(getEligible(qs, '13+', []), []);
});

test('topicsWithQuestions lists only playable topics', () => {
  assert.deepEqual([...topicsWithQuestions(qs, '7-9')], ['animals']);
});

test('pickNext avoids seen questions, then resets', () => {
  const eligible = getEligible(qs, '4-6', []);
  const first = pickNext(eligible, new Set(['1']), () => 0);
  assert.equal(first.question.id, '2');
  assert.equal(first.reset, false);
  const exhausted = pickNext(eligible, new Set(['1', '2']), () => 0);
  assert.equal(exhausted.reset, true);
  assert.ok(exhausted.question);
});

test('pickNext handles empty set', () => {
  assert.deepEqual(pickNext([], new Set()), { question: null, reset: false });
});

test('shuffleStatements is a permutation and tracks the lie', () => {
  for (let i = 0; i < 200; i++) {
    const q = { statements: ['t1', 'lie', 't2'], lieIndex: 1 };
    const { order, lieDisplayIndex } = shuffleStatements(q);
    assert.deepEqual([...order].sort(), [0, 1, 2]);
    assert.equal(q.statements[order[lieDisplayIndex]], 'lie');
  }
});

test('shuffleStatements reaches every position for the lie', () => {
  const seen = new Set();
  for (let i = 0; i < 300; i++) seen.add(shuffleStatements({ statements: ['a', 'b', 'c'], lieIndex: 0 }).lieDisplayIndex);
  assert.equal(seen.size, 3);
});

import { FLAGS } from '../js/flags.js';
test('every flag has a name and drawable shapes', () => {
  for (const [code, f] of Object.entries(FLAGS)) {
    assert.ok(f.name && f.w && f.h && f.shapes.length, code);
  }
});

import { filterByMode } from '../js/game.js';
test('each special mode plays only its own questions, normal mode never includes them', () => {
  const all = [mk('a', 'minecraft', '7-9'), mk('b', 'animals', '7-9'), mk('c', 'space', '7-9'), mk('d', 'pokemon', '7-9')];
  assert.deepEqual(filterByMode(all, 'minecraft').map((q) => q.id), ['a']);
  assert.deepEqual(filterByMode(all, 'pokemon').map((q) => q.id), ['d']);
  assert.deepEqual(filterByMode(all, 'normal').map((q) => q.id), ['b', 'c']);
});
