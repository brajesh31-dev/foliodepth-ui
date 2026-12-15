import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getStackPose} from '../index.js';
test('cards arrive in index order as scroll advances',()=>{
 assert.equal(getStackPose(2,1.2).opacity,0);
 assert.equal(getStackPose(0,1).opacity,1);
 assert.equal(getStackPose(1,2).enter,1);
 assert.equal(getStackPose(2,2).enter,0);
});
test('new card rises while settled cards shift upward and shrink',()=>{
 assert(getStackPose(2,2.2).y>getStackPose(2,2.8).y);
 assert(getStackPose(0,3).scale<getStackPose(0,1).scale);
 assert(getStackPose(0,3).y<getStackPose(0,1).y);
});
test('signed rotation alternates and reverses after arrival',()=>{
 assert(getStackPose(0,0).angle>0);
 assert(getStackPose(1,1).angle<0);
 assert(getStackPose(0,1).angle<0);
 assert(getStackPose(1,2).angle>0);
});
test('pose is reversible and malformed settings stay finite and clamped',()=>{
 const a=getStackPose(3,2.4);getStackPose(3,100);assert.deepEqual(a,getStackPose(3,2.4));
 const weird=getStackPose(-1,-3,{tilt:9999,depth:-5,travel:'bad',lift:Infinity});
 for(const v of Object.values(weird))assert(Number.isFinite(v));
 assert(weird.angle<=24&&weird.opacity>=0&&weird.scale<=1);
});
