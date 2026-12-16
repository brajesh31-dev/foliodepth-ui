import {test} from 'node:test';
import assert from 'node:assert/strict';
import {movePrint} from '../index.js';
test('moving a print forward keeps the relative order of all neighbors',()=>{
  const input=Object.freeze(['a','b','c','d']);
  assert.deepEqual(movePrint(input,0,2),['b','c','a','d']);
  assert.deepEqual(input,['a','b','c','d']);
});
test('moving a print backward places it at the exact zero-based destination',()=>{
  assert.deepEqual(movePrint(['a','b','c','d'],3,0),['d','a','b','c']);
});
test('invalid and unchanged positions return a fresh, unmodified order',()=>{
  const input=['a','b'];
  for(const [from,to] of [[-1,0],[0,2],[0,0],[0,0.5],[NaN,0]]){
    const result=movePrint(input,from,to);
    assert.deepEqual(result,input);assert.notEqual(result,input);
  }
});
