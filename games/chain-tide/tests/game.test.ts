import assert from 'node:assert/strict';
import {test} from 'node:test';
import {A,B,C,Right} from '@game-collection/arcade/input';
import {Bridge} from '../src/core';
for(let stage=0;stage<6;stage++)test(`extend the docks ${stage}`,()=>{
  const g=new Bridge(stage);
  for(let t=0;t<1800&&g.outcome==='playing';t++){
    const ring=g.rings.find(r=>r.x+70>g.hero.x);
    const change=Boolean(ring&&ring.x-g.hero.x<110)!==g.long?C:0;
    const jump=ring?.open&&g.hero.x>ring.x+12&&g.hero.grounded?B:0;
    const wait=ring&&!ring.open&&g.hero.x>ring.x-48||g.hero.x>=g.end-125&&!g.ready();
    g.step([{held:A|(wait?0:Right)|jump|change,pressed:jump|change}]);
  }
  assert.equal(g.outcome,'won',`${g.hero.x} ${g.hp} ${JSON.stringify(g.rings)}`);
});
