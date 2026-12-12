import {test} from 'node:test';
import {spar} from '../../../packages/arcade/tests/fight';
import {Duel} from '../src/core';
for(let stage=0;stage<6;stage++)test(`duel ${stage}`,()=>spar(new Duel({stage,players:1,variant:0,bonus:false})));
