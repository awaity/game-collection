import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fly} from '../../../packages/arcade/tests/fly';
import {Orbit} from '../src/core';
for(let stage=0;stage<6;stage++)test('focus and collect cores '+stage,()=>{
  const g=new Orbit(stage);fly(g,true);assert.equal(g.outcome,'won',`${g.tick} lives ${g.hp}`);
  assert(g.focus&&g.count>0&&g.count<=4);assert(g.bossSent);
});
