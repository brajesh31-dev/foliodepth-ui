import test from 'node:test';
import assert from 'node:assert/strict';
import {adjustCrop,fitAspect,normalizeCrop} from '../index.js';
const close=(a,b)=>assert(Math.abs(a-b)<1e-9,`Expected ${b}, got ${a}`);
const initial={x:.2,y:.2,width:.4,height:.5};

test('move clamps to the image while preserving the crop size',()=>{
 const p=adjustCrop(initial,'move',4,-8);
 assert.deepEqual(p,{x:.6,y:0,width:.4,height:.5});
});
test('resize keeps the top-left point fixed and enforces minimum and bounds',()=>{
 assert.deepEqual(adjustCrop(initial,'resize',-2,4),{x:.2,y:.2,width:.08,height:.8});
});
test('ratio uses image dimensions, not normalized coordinates alone',()=>{
 for(const r of [.8,1,1.5]){
   const p=fitAspect(initial,r,.75);
   close(p.width*.75/p.height,r);
   assert(p.x>=0&&p.y>=0&&p.x+p.width<=1&&p.y+p.height<=1);
 }
});
test('normalizer treats missing and non-finite inputs safely',()=>{
 const a=normalizeCrop({x:Infinity,y:NaN,width:-2,height:8});
 assert.equal(a.width,.08);
 assert.equal(a.height,1);
 assert.equal(a.y,0);
 assert(Object.values(a).every(Number.isFinite));
 assert.deepEqual(fitAspect(initial,Infinity,1),initial);
 assert.deepEqual(fitAspect(initial,1e12,1),initial);
});
