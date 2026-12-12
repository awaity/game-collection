import {test} from 'node:test';
import assert from 'node:assert/strict';
import {A,B,Left,Right,idle} from '@game-collection/arcade/input';
import {Frost,slopes} from '../src/core';
import {clearArena} from '../../../packages/arcade/tests/duo';
for(const [stage,[name]] of slopes.entries())test(`${name} 2P`,()=>clearArena(new Frost(stage,2),false));
test('freeze and then push with a second player',()=>{
  const g=new Frost(0,2);
  for(let i=0;i<47;i++)g.step([idle,{held:A,pressed:0}]);
  assert.ok([...g.snow.values()].includes(3));
  for(let i=0;i<45;i++)g.step([{held:A|Right,pressed:0},idle]);
  assert.ok(g.balls.length);assert.ok(g.score>0);
});
for(const [stage,[name]] of slopes.entries())test(name,()=>{
  const g=new Frost(stage,1);
  for(let t=0;t<8600&&g.outcome==='playing';t++){
    const p=g.kids[0],f=g.foes[0];const jump=p.grounded&&p.y>f.y+20&&p.x>f.home.x&&p.x<f.home.x+f.home.w;
    const dir=f.x>p.x?Right:Left;
    g.step([{held:A|dir,pressed:jump?B:0}]);
  }
  assert.equal(g.outcome,'won',`${g.tick} ${g.foes.length}`);
});
