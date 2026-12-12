import {test} from 'node:test';
import {spar} from '../../../packages/arcade/tests/fight';
import {Guardians} from '../src/core';
for(let stage=0;stage<6;stage++)for(let variant=0;variant<4;variant++)for(const players of [1,2])test(`level ${stage} type ${variant} ${players}P`,()=>{
  spar(new Guardians({stage,players,variant,bonus:false}));
});
