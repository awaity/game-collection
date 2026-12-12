import assert from 'node:assert/strict';
import {test} from 'node:test';
import {A,B,Right,Left,idle} from '@game-collection/arcade/input';
import {Meet} from '../src/core';
const make=(stage:number)=>new Meet({stage,players:1,bonus:false,variant:0});
for(let i=0;i<6;i++)test(`finish ${i} on alternating strides`,()=>{
  const g=make(i);
  while(g.outcome==='playing'){
    const x=g.hero.x,next=g.markers.find(m=>m>x);
    const step=g.tick%8===0?g.tick%16?Left:Right:0;
    const jump=g.event===0?next&&next-x<54:g.event===1&&x>=336.5;
    const button=g.event===2&&x>g.markers[g.baton]?B:jump&&g.hero.y===0?A:0;
    g.step([{held:step|button,pressed:step|button}]);
  }
  assert.equal(g.outcome,'won',`${g.jump}, ${g.hits}, ${g.tick}`);
});
test('fouls and missed exchanges lose the attempt',()=>{
  for(const stage of [1,2]){const g=make(stage);while(g.outcome==='playing')g.step([idle]);assert.equal(g.outcome,'lost');}
});
