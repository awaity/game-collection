import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fly} from '../../../packages/arcade/tests/fly';
import {Reef} from '../src/core';
for(let stage=0;stage<6;stage++)test('fly and roll '+stage,()=>{
  const g=new Reef(stage);fly(g,false);assert.equal(g.outcome,'won',`${g.tick} lives ${g.hp}`);
  assert(g.bossSent);assert(!g.units.some(u=>u.boss));
});
