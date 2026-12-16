import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeMarkupNotes, projectMarkupPoint } from '../index.js';

test('keeps the first valid stable ID and normalizes only the stored fields', () => {
  const initial = [
    { id: ' trim ', x: -2, y: 9, label: '  Tighten crop  ', temporary: true },
    { id: 'trim', x: 1, y: 0, label: 'Duplicate' },
    null,
    { id: ' ', x: 0, y: 0 },
    { id: 'caption', x: 0.42651, y: Infinity, label: '' },
  ];
  const result = normalizeMarkupNotes(initial);
  assert.deepEqual(result, [
    { id: 'trim', x: 0, y: 1, label: 'Tighten crop' },
    { id: 'caption', x: 0.4265, y: 0.5, label: 'Note 2' },
  ]);
  result[0].label = 'Edited';
  assert.equal(initial[0].label, '  Tighten crop  ');
  assert.deepEqual(normalizeMarkupNotes({}), []);
});

test('returns the same image-relative point across viewport sizes', () => {
  assert.deepEqual(projectMarkupPoint(150, 185, { left: 100, top: 60, width: 200, height: 250 }), { x: 0.25, y: 0.5 });
  assert.deepEqual(projectMarkupPoint(85, 100, { left: 20, top: 35, width: 260, height: 130 }), { x: 0.25, y: 0.5 });
});

test('clamps coordinates and tolerates a temporarily unmeasured proof', () => {
  assert.deepEqual(projectMarkupPoint(1000, -10, { left: 30, top: 12, width: 10, height: 30 }), { x: 1, y: 0 });
  assert.deepEqual(projectMarkupPoint(20, 25, { left: 0, top: 5, width: 0, height: 80 }), { x: 0.5, y: 0.25 });
  assert.deepEqual(projectMarkupPoint(0, 0, null), { x: 0.5, y: 0.5 });
});
