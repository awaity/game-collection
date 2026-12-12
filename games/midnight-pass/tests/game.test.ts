import assert from 'node:assert/strict';
import {test} from 'node:test';
import {A,B,C,Right} from '@game-collection/arcade/input';
import {Courier} from '../src/core';
test('one touch ends the infiltration',()=>{
  const g=new Courier(0);for(let i=0;i<180;i++)g.step([{held:Right,pressed:0}]);
  assert.equal(g.outcome,'lost');
});
for(let stage=0;stage<6;stage++)test(`pass checkpoint ${stage}`,()=>{
  const g=new Courier(stage);
  for(let t=0;t<1100&&g.outcome==='playing';t++){
    const token=g.tokens.find(t=>t.icon==='令');
    const jump=token&&token.x-g.hero.x<58&&g.hero.grounded?B:0;
    const attack=g.watch.some(w=>w.x-g.hero.x<39&&Math.abs(w.y-g.hero.y)<22)||g.lights.some(b=>b.enemy&&b.x-g.hero.x<34&&b.x>g.hero.x)?A:0;
    const shoot=g.watch.some(w=>w.x-g.hero.x>62&&w.x-g.hero.x<96&&Math.abs(w.y-g.hero.y)<10)&&t%35===0?C:0;
    g.step([{held:Right|attack|jump|shoot,pressed:jump|shoot}]);
  }
  assert.equal(g.outcome,'won',`${g.hero.x} tick ${g.tick} permit ${g.permit}`);assert(g.permit);
});
