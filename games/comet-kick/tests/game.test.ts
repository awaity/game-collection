import {test} from 'node:test';
import {compete} from '../../../packages/arcade/tests/match';
import {Kick} from '../src/core';
for(let stage=0;stage<6;stage++)for(const players of [1,2])test(`cup ${stage} ${players}P`,()=>{
  compete(new Kick({stage,players,variant:0,bonus:false}));
});
