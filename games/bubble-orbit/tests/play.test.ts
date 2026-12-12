import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Orbit,bays} from '../src/core';
import {clearArena} from '../../../packages/arcade/tests/duo';
for(const [stage,[name]] of bays.entries())test(`${name} 2P`,()=>clearArena(new Orbit(stage,2),true));
import {A,B,Down,Left,Right,idle} from '@game-collection/arcade/input';
test('a trapped but untouched spirit escapes without a score',()=>{
  const r=new Orbit(0,1);
  r.step([{held:A,pressed:A}]);for(let i=0;i<50;i++)r.step([idle]);
  assert.ok(r.bubbles.some(b=>b.guest));assert.equal(r.score,0);
  for(let i=0;i<280;i++)r.step([idle]);assert.equal(r.bubbles.length,0);assert.equal(r.foes.length,3);
});
for(const [stage,[name]] of bays.entries())test(name,()=>{
  const r=new Orbit(stage,1);
  for(let t=0;t<8000&&r.outcome==='playing';t++){
    const p=r.kids[0];const f=r.foes[0];
    const drop=p.y<f.y-22,up=p.y>f.y+20;
    r.step([{held:(p.x<f.x?Right:Left)|A|(drop?Down:0),pressed:p.grounded&&(drop||up)?B:0}]);
  }
  assert.equal(r.outcome,'won',`${r.tick} ${r.foes.length}`);
});
