import {test} from 'node:test';
import assert from 'node:assert/strict';
import {A,B,Left,Right,idle} from '@game-collection/arcade/input';
import {Climb,peaks,floor} from '../src/core';

for(const [stage,name] of peaks.entries())test(name+' chip, jump and land',()=>{
  const g=new Climb({stage,players:1,bonus:false,variant:0});
  for(let i=0;i<2200&&g.outcome==='playing';i++){
    const p=g.hero,level=g.layers[g.peak];
    const destination=g.layers[g.peak+1]?.gap??g.summit;
    const target=level&&p.y+9>level.y?level.gap:destination;
    const dx=Math.abs(target-p.x)<1.4?0:target<p.x?Left:Right;
    const jump=p.grounded&&level?.open&&Math.abs(level.gap-p.x)<3?B:0;
    g.step([{held:dx|A|jump,pressed:jump}]);
  }
  assert.equal(g.outcome,'won',`${g.peak}, ${g.hero.x}, ${g.hero.y}`);
  assert.equal(g.hero.y+9,floor(g.layers.length));assert(g.layers.every(l=>l.open));
});
test('the bell cannot be reached without breaking ice',()=>{
  const g=new Climb({stage:0,players:1,bonus:false,variant:0});
  for(let t=0;t<7200;t++)g.step([t%40===0?{pressed:B,held:B}:idle]);
  assert.equal(g.peak,0);assert.equal(g.outcome,'lost');
});
