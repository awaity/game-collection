import assert from 'node:assert/strict';
import {test} from 'node:test';
import {B,Left,Right,idle} from '@game-collection/arcade/input';
import {Circus,acts} from '../src/core';

const make=(stage:number)=>new Circus({stage,players:1,variant:0,bonus:false});
for(const [stage,name] of acts.entries())test(name+' perfect timing and balance',()=>{
  const g=make(stage);
  while(g.outcome==='playing'){
    const n=g.next;
    const steer=g.balance>.1?Left:g.balance<-.1?Right:0;
    const jump=n&&n.kind!=='t'&&n.x-g.hero.x<18*(2+.09*stage)&&g.hero.y===0?B:0;
    g.step([{held:steer|jump,pressed:jump}]);
  }
  assert.equal(g.outcome,'won');assert.equal(g.hp,3);assert.equal(g.stars,g.course.length);
});
test('not jumping costs the act',()=>{
  const g=make(0);while(g.outcome==='playing')g.step([idle]);assert.equal(g.outcome,'lost');
});
