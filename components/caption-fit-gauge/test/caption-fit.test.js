import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCaptionBudget, normalizeCaptionText, normalizeCaptionWidth, projectCaptionWidth } from '../index.js';

test('clamps width and line budget independently and retains usable defaults', () => {
  assert.deepEqual([normalizeCaptionWidth(-2), normalizeCaptionWidth(111), normalizeCaptionWidth('61.4'), normalizeCaptionWidth('')], [30, 100, 61, 65]);
  assert.deepEqual([normalizeCaptionBudget(0), normalizeCaptionBudget(99), normalizeCaptionBudget('3.7'), normalizeCaptionBudget(NaN)], [1, 12, 4, 4]);
});

test('preserves text and hard returns without interpreting markup', () => {
  assert.equal(normalizeCaptionText('One\r\nTwo\r<em>Three</em>'), 'One\nTwo\n<em>Three</em>');
  assert.equal(normalizeCaptionText(null), '');
  assert.equal(normalizeCaptionText('x'.repeat(4000)).length, 3000);
});

test('projects a drag into a responsive width and stays within the readable range', () => {
  assert.equal(projectCaptionWidth(65, 100, 500), 85);
  assert.equal(projectCaptionWidth(65, 50, 250), 85);
  assert.equal(projectCaptionWidth(65, -999, 500), 30);
  assert.equal(projectCaptionWidth(65, 999, 500), 100);
  assert.equal(projectCaptionWidth(65, 5, 0), 65);
  assert.equal(projectCaptionWidth(64, 0, 500), 64);
  assert.equal(projectCaptionWidth(66, 1, 500), 66);
  assert.equal(projectCaptionWidth(66, -1, 500), 65);
});
