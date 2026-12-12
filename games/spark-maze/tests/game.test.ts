import {test} from 'node:test';
import assert from 'node:assert/strict';
import {A,Up,Down,Left,Right,idle} from '@game-collection/arcade/input';
import {Courtyard,courts,w} from '../src/core';
import {duo} from '../../../packages/arcade/tests/duo';

const key=(held:number)=>({held,pressed:held});
const make=(stage=0,players=1)=>new Courtyard({players,stage,variant:0,bonus:false});
test('fire hurts its owner, no unlimited sparks, two independent controllers',()=>{
  const g=make(0,2);
  g.step([key(A),key(A)]);g.step([key(A),key(A)]);assert.equal(g.sparks.length,2);
  for(let t=0;t<100;t++)g.step([idle,idle]);
  assert.deepEqual(g.crew.map(p=>p.hp),[2,2]);assert.equal(g.sparks.length,0);
  assert(!g.burst(w+2,5).includes(w*3+2));
});
for(const [stage,name] of courts.entries())for(const players of [1,2])test(`${name} ${players}P open a path, clear patrols, enter the gate`,()=>{
  const g=make(stage,players),[p,q]=g.crew,team=players===2?duo(g):null;
  const walk=(button:number,ticks:number,other=0)=>{
    for(let i=0;i<ticks&&g.outcome==='playing';i++){
      if(team)team.step(button,other);
      else g.step([{held:button,pressed:i===0?button:0}]);
    }
    assert(p.hp>0,`${g.tick} ${p.at}`);
  };
  if(team){
    walk(0,16,Left);walk(0,8,A|Left);walk(0,16,Left);walk(0,78);walk(0,40,Right);
  }
  for(let tries=0;tries<12&&g.masks.length;tries++){
    const m=[...g.masks].sort((a,b)=>a.start-b.start)[0];
    walk(Down,8*((m.start-p.at)/w-1));
    const lead=Math.floor(100/(24-stage*2))+2;
    for(let t=0;t<900&&(m.dir!==-1||m.at-m.start!==lead);t++)walk(0,1);
    walk(Down,8);walk(Up|A,8);walk(Up,16);walk(0,100);
  }
  assert.equal(g.masks.length,0);
  if(team){
    walk(0,56,Down);
    // An exit on the far right must be opened from the row above.
    if(g.walls[q.at+w]){
      walk(0,8,A|Up);walk(0,16,Up);walk(0,110);walk(0,24,Down);
    }
    walk(0,8,Down);
  }
  walk(Down,8*((9*w+1-p.at)/w));
  const right=team!==null&&g.exit%w>7;
  const runner=right?q:p,delta=right?-1:1,forward=right?Left:Right,back=right?Right:Left;
  const move=(button:number,ticks:number)=>right?walk(0,ticks,button):walk(button,ticks);
  for(let n=0;n<18&&g.outcome==='playing';n++){
    if(g.walls[runner.at+delta]){
      const reach=Math.abs(runner.at%w-(right?13:1));
      move(A,1);move(back,8*reach);move(Up,24);move(0,110);move(Down,24);move(forward,8*reach);
    }
    move(forward,8);
  }
  assert.equal(g.outcome,'won',`gate ${g.exit} pos ${runner.at}`);
  team?.check(g.crew.map(k=>k.hp));
});
