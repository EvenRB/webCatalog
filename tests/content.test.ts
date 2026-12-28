import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { isArea } from '../src/lib/areas.ts';
import { raw } from './load.ts';

test('every entry has a known area and a description in both languages', () => {
  for (const r of raw) {
    assert.ok(isArea(r['area'] as string), `${r.id}: area`);
    assert.ok(r['description'], `${r.id}: description`);
    assert.ok(r['descriptionEn'], `${r.id}: descriptionEn`);
    assert.notEqual(r['description'], r['descriptionEn'], `${r.id}: same text twice`);
  }
});

test('no two entries share an address, and all use http or https', () => {
  const urls = raw.map((r) => String(r['url']).replace(/\/$/, ''));
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.every((u) => /^https?:\/\//.test(u)));
});

test('spotlight positions are unique and count from 1', () => {
  const pos = raw.flatMap((r) => (r['spotlight'] ? [r['spotlight'] as number] : [])).sort((a, b) => a - b);
  assert.deepEqual(pos, pos.map((_, i) => i + 1));
  assert.ok(pos.length >= 3);
});

test('every screenshot belongs to an entry', () => {
  const ids = new Set(raw.map((r) => r.id));
  for (const f of readdirSync(new URL('../public/shots/', import.meta.url))) {
    assert.ok(ids.has(f.replace(/\.webp$/, '')), f);
  }
});
