import {test} from 'node:test';
import {compete} from '../../../packages/arcade/tests/match';
import {Hoops} from '../src/core';
for(let stage=0;stage<6;stage++)for(const players of [1,2])test(`hoops ${stage} ${players}P`,()=>{
  compete(new Hoops({stage,players,variant:0,bonus:false}),true);
});
