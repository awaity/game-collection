import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Controllers,Right,Left,A,B,idle} from '../src/input';

test('simultaneous pads, a short jump and held fire survive 120Hz displays',()=>{
  const c=new Controllers();
  c.key('KeyJ',true,2); c.key('ArrowRight',true,2);
  c.set(3,1,B); c.set(3,1,0);
  assert.deepEqual(c.read(0),{held:A,pressed:A});
  assert.deepEqual(c.read(1),{held:Right|B,pressed:Right|B});
  assert.deepEqual(c.read(1),{held:Right,pressed:0});
  c.set(2,0,A); c.key('KeyJ',false,2);
  assert.deepEqual(c.read(0),{held:A,pressed:0});
  c.set(5,1,Left); c.reset();
  assert.deepEqual(c.read(0),idle); assert.deepEqual(c.read(1),idle);
  c.key('ArrowLeft',true,1);
  assert.equal(c.read(0).pressed,Left);
});

import {stickMask,Up,Down} from '../src/input';
test('stick has a resting zone, eight directions, and holds beyond the rim',()=>{
 assert.equal(stickMask(6,4,64),0);
 for(const [x,y,dir] of [[0,-1,Up],[1,0,Right],[-1,0,Left],[0,1,Down],[1,-1,Up|Right],[-1,-1,Up|Left],[1,1,Down|Right],[-1,1,Down|Left]]){
  assert.equal(stickMask(x*50,y*50,64),dir);
  assert.equal(stickMask(x*140,y*140,64),dir);
 }
});
