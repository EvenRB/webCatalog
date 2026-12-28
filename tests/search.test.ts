import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isNew, readState, search, writeState } from '../src/lib/search.ts';
import { items } from './load.ts';

const ids = (q: string): string[] => search(items, q).map((i) => i.id);

test('synonyms give the same result', () => {
  assert.deepEqual(ids('kunstig intelligens'), ids('ki'));
  assert.deepEqual(ids('KI'), ids('ai'));
  assert.ok(ids('ki').length > 5);
});

test('a short word must match a whole word', () => {
  const got = ids('ki');
  assert.ok(!got.includes('ravelry')); // "strikking" contains "ki"
  assert.ok(!got.includes('wikihow'));
});

test('several words and endings match', () => {
  assert.ok(ids('interaktive kart').length > 10);
  assert.ok(ids('brøk').length >= 1);
  assert.ok(ids('strikking').includes('ravelry'));
});

test('the best match comes first', () => {
  assert.equal(ids('duolingo')[0], 'duolingo');
  assert.equal(ids('scratch')[0], 'scratch');
});

test('odd input gives no hits and no error', () => {
  for (const q of ['<script>', '&&&', '((', '🎈', 'xyzq']) assert.deepEqual(ids(q), []);
  assert.equal(ids('  ').length, items.length);
});

test('the address keeps the view, and unknown values are ignored', () => {
  const s = { q: 'brøk & <b>', area: 'kart' as const, open: true, fresh: true };
  assert.deepEqual(readState(writeState(s)), s);
  assert.deepEqual(readState('?fag=finnes-ikke&fri=ja'), { q: '', area: null, open: false, fresh: false });
  assert.equal(writeState({ q: ' ', area: null, open: false, fresh: false }), '');
});

test('a find is new for 60 days', () => {
  const item = { ...items[0]!, added: '2026-12-28' };
  assert.ok(isNew(item, Date.parse('2027-02-25')));
  assert.ok(!isNew(item, Date.parse('2027-02-27')));
});
