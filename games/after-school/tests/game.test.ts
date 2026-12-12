import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spar} from '../../../packages/arcade/tests/fight';
import {C,A,Right} from '@game-collection/arcade/input';
import {Practice} from '../src/core';
const opts={stage:0,players:1,variant:0,bonus:false};
for(let stage=0;stage<6;stage++)test(`practice ${stage}`,()=>spar(new Practice({...opts,stage})));
test('spend earned coins once and retain learned moves',()=>{
  const first=new Practice(opts);spar(first);
  const g=new Practice({...opts,saveData:first.saveData});
  const coins=g.coins;
  for(const key of [C,Right,A,A])g.step([{pressed:key,held:key}]);
  const loaded=new Practice({...opts,saveData:g.saveData});assert(loaded.spin);assert.equal(loaded.coins,coins-4);
});
