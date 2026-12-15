import {test} from 'node:test';
import assert from 'node:assert/strict';
import {releaseStep,clampIndex} from '../index.js';
test('long pulls select the next or previous print',()=>{assert.equal(releaseStep(-140,0,420),1);assert.equal(releaseStep(140,0,420),-1);});
test('short pulls return unless the flick direction and speed agree',()=>{assert.equal(releaseStep(-34,-.2,400),0);assert.equal(releaseStep(-34,.93,400),0);assert.equal(releaseStep(-34,-.92,400),1);});
test('index clamps without moving past either deck edge',()=>{assert.equal(clampIndex(20,4),3);assert.equal(clampIndex(-3,4),0);assert.equal(clampIndex(9,0),0);});
