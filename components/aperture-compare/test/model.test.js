import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizePosition,pointerPosition} from '../index.js';
test('positions stay integral and in bounds',()=>{assert.equal(normalizePosition(-2),0);assert.equal(normalizePosition(155),100);assert.equal(normalizePosition(27.8),28);assert.equal(normalizePosition(null),50);assert.equal(normalizePosition('invalid'),50);});
test('pointer position is relative to the image and safe without layout',()=>{assert.equal(pointerPosition(400,200,400),50);assert.equal(pointerPosition(110,200,400),0);assert.equal(pointerPosition(300,200,0),50);});
