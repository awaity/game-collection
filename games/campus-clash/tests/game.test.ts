import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spar} from '../../../packages/arcade/tests/fight';
import {Flag} from '../src/core';
for(let stage=0;stage<6;stage++)for(const players of [1,2])test(`capture ${stage} ${players}P`,()=>{
  const g=new Flag({stage,players,variant:0,bonus:false});spar(g);assert.equal(g.percent,100);
});
