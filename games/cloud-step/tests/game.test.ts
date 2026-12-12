import assert from 'node:assert/strict';
import {test} from 'node:test';
import {A,B,Right} from '@game-collection/arcade/input';
import {Tower} from '../src/core';
for(let stage=0;stage<6;stage++)test(`scale the towers ${stage}`,()=>{
  const g=new Tower(stage);
  for(let t=0;t<2100&&g.outcome==='playing';t++){
    const jump=g.wall&&(g.hero.grounded||g.hero.dy>=-1)?B:0;
    const move=g.hero.x>g.end-103&&!g.ready()?0:Right;
    g.step([{held:A|move|jump,pressed:jump}]);
  }
  assert.equal(g.outcome,'won',`${g.hero.x} ${g.kicks} ${g.hp}`);assert(g.kicks>=g.towers.length);
});
