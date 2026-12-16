import test from 'node:test';
import assert from 'node:assert/strict';
import {pointAt} from '../index.js';
const rect={left:10,top:30,width:200,height:400};
test('loupe samples exactly at the normalized point on a portrait print',()=>{
  assert.deepEqual(pointAt(60,330,rect),{x:.25,y:.75});
});
test('dragging outside the print clamps both axes',()=>{
  assert.deepEqual(pointAt(250,2,rect),{x:1,y:0});
});
test('unlaid-out or invalid geometry returns the neutral point',()=>{
  assert.deepEqual(pointAt(10,20,{...rect,width:0}),{x:.5,y:.5});
  assert.deepEqual(pointAt(Infinity,20,rect),{x:.5,y:.5});
});
