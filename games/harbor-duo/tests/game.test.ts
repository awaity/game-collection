import {test} from 'node:test';
import {spar} from '../../../packages/arcade/tests/fight';
import {Harbor} from '../src/core';
for(let stage=0;stage<9;stage++)for(const players of [1,2])test(`pier ${stage} ${players}P`,()=>{
  spar(new Harbor({stage,players,variant:0,bonus:false}));
});
