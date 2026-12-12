import {test} from 'node:test';
import assert from 'node:assert/strict';
import {A,Up,Down,Left,Right,idle} from '@game-collection/arcade/input';
import {Courtyard,courts,w} from '../src/core';

const key=(held:number)=>({held,pressed:held});
const make=(stage=0,players=1)=>new Courtyard({players,stage,variant:0,bonus:false});
test('fire hurts its owner, no unlimited sparks, two independent controllers',()=>{
  const g=make(0,2);
  g.step([key(A),key(A)]);g.step([key(A),key(A)]);assert.equal(g.sparks.length,2);
  for(let t=0;t<100;t++)g.step([idle,idle]);
  assert.deepEqual(g.crew.map(p=>p.hp),[2,2]);assert.equal(g.sparks.length,0);
  assert(!g.burst(w+2,5).includes(w*3+2));
});
for(const [stage,name] of courts.entries())test(name+' open a path, clear patrols, enter the gate',()=>{
  const g=make(stage),p=g.crew[0];
  const walk=(button:number,ticks:number)=>{
    for(let i=0;i<ticks;i++)g.step([{held:button,pressed:i===0?button:0}]);
    assert(p.hp>0,`${g.tick} ${p.at}`);
  };
  for(let tries=0;tries<12&&g.masks.length;tries++){
    const m=[...g.masks].sort((a,b)=>a.start-b.start)[0];
    walk(Down,8*((m.start-p.at)/w-1));
    const lead=Math.floor(100/(24-stage*2))+2;
    for(let t=0;t<900&&(m.dir!==-1||m.at-m.start!==lead);t++)walk(0,1);
    walk(Down,8);walk(Up|A,8);walk(Up,16);walk(0,100);
  }
  assert.equal(g.masks.length,0);walk(Down,8*((9*w+1-p.at)/w));
  for(let n=0;n<18&&g.outcome==='playing';n++){
    if(g.walls[p.at+1]){
      const x=p.at%w;walk(A,1);walk(Left,8*(x-1));walk(Up,8*3);walk(0,110);walk(Down,8*3);walk(Right,8*(x-1));
    }
    walk(Right,8);
  }
  assert.equal(g.outcome,'won',`gate ${g.exit} pos ${p.at}`);
});
