import test from 'node:test';
import assert from 'node:assert/strict';
import { imposeSheet, normalizePageCount, readerSpread } from '../index.js';

test('pairs outer and inner signatures rather than consecutive reader pages', () => {
  assert.deepEqual(imposeSheet(8, 1, 'front'), [8, 1]);
  assert.deepEqual(imposeSheet(8, 1, 'back'), [2, 7]);
  assert.deepEqual(imposeSheet(8, 2, 'front'), [6, 3]);
  assert.deepEqual(imposeSheet(8, 2, 'back'), [4, 5]);
});

test('padding occupies only slots beyond the real page count', () => {
  assert.deepEqual(imposeSheet(10, 1, 'front'), [null, 1]);
  assert.deepEqual(imposeSheet(10, 1, 'back'), [2, null]);
  assert.deepEqual(imposeSheet(10, 2, 'front'), [10, 3]);
  assert.deepEqual(imposeSheet(10, 3, 'back'), [6, 7]);
});

test('each logical page appears exactly once for every supported booklet length', () => {
  for (let count = 1; count <= 400; count++) {
    const sheetCount = Math.ceil(count / 4);
    const slots = Array.from({ length: sheetCount }, (_, i) =>
      [...imposeSheet(count, i + 1, 'front'), ...imposeSheet(count, i + 1, 'back')]).flat();
    const numbered = slots.filter(n => n !== null).sort((a, b) => a - b);
    assert.deepEqual(numbered, Array.from({ length: count }, (_, i) => i + 1));
    assert.equal(slots.length - numbered.length, sheetCount * 4 - count);
  }
});

test('reader spreads are adjacent and do not use printer pairs', () => {
  assert.deepEqual(readerSpread(10, 1), [null, 1]);
  assert.deepEqual(readerSpread(10, 6), [6, 7]);
  assert.deepEqual(readerSpread(10, 8), [8, 9]);
  assert.deepEqual(readerSpread(10, 10), [10, null]);
});

test('invalid or extreme page counts and sheet numbers cannot create nonexistent slots', () => {
  assert.equal(normalizePageCount(''), 10);
  assert.equal(normalizePageCount(NaN), 10);
  assert.equal(normalizePageCount(0), 1);
  assert.equal(normalizePageCount(401), 400);
  assert.equal(normalizePageCount('7.9'), 7);
  assert.deepEqual(imposeSheet(10, -9, 'front'), [null, 1]);
  assert.deepEqual(imposeSheet(10, 999, 'back'), [6, 7]);
});
