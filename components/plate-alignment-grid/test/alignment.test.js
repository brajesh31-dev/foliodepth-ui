import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAlignment, alignBy, projectPointer } from '../index.js';

test('normalizes offsets and angle independently, rounds precision, and clamps to each range', () => {
  assert.deepEqual(normalizeAlignment({ x: 3.14159, y: -4.5678, angle: 0.12349 }), {
    x: 3.142, y: -4.568, angle: 0.123,
  });
  assert.deepEqual(normalizeAlignment({ x: 99, y: -99, angle: 20 }), {
    x: 25, y: -25, angle: 12,
  });
  assert.deepEqual(normalizeAlignment({ x: -99, y: 99, angle: -20 }), {
    x: -25, y: 25, angle: -12,
  });
});

test('defaults missing and nonfinite coordinates independently to zero', () => {
  const zero = { x: 0, y: 0, angle: 0 };
  assert.deepEqual(normalizeAlignment(), zero);
  assert.deepEqual(normalizeAlignment(null), zero);
  assert.deepEqual(normalizeAlignment({ x: Number.NaN, y: 8, angle: -Infinity }), {
    x: 0, y: 8, angle: 0,
  });
});

test('alignBy applies independent deltas without mutating either input', () => {
  const value = Object.freeze({ x: 23.5, y: -2, angle: -11.5 });
  const delta = Object.freeze({ x: 5, y: Number.NaN, angle: -4 });
  const result = alignBy(value, delta);
  assert.deepEqual(result, { x: 25, y: -2, angle: -12 });
  assert.notEqual(result, value);
  assert.deepEqual(alignBy(value), value);
  assert.deepEqual(alignBy(value, { y: 2.125 }), { x: 23.5, y: 0.125, angle: -11.5 });
});

test('projects x and y against their own pane dimensions and retains the original angle', () => {
  const start = Object.freeze({ x: 5, y: -2, angle: 7.5 });
  assert.deepEqual(projectPointer(start, 12, -20, 200, 500), {
    x: 11, y: -6, angle: 7.5,
  });
  assert.deepEqual(projectPointer(start, 500, -500, 200, 500), {
    x: 25, y: -25, angle: 7.5,
  });
});

test('ignores invalid pointer geometry on one axis without disabling the other axis', () => {
  const start = Object.freeze({ x: 5, y: -2, angle: 7.5 });
  for (const invalid of [0, -1, Infinity, Number.NaN]) {
    assert.deepEqual(projectPointer(start, 12, -20, invalid, 500), {
      x: 5, y: -6, angle: 7.5,
    });
    assert.deepEqual(projectPointer(start, 12, -20, 200, invalid), {
      x: 11, y: -2, angle: 7.5,
    });
  }
  assert.deepEqual(projectPointer(start, Infinity, -20, 200, 500), {
    x: 5, y: -6, angle: 7.5,
  });
});
