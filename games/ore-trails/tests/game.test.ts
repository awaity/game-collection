import {test} from 'node:test';
import assert from 'node:assert/strict';
import {A,B,Down,Left,Right,Up} from '@game-collection/arcade/input';
import {Mine,cols,lift,mines} from '../src/core';

for(const [stage,title] of mines.entries())test(title+' carry the ore back to the lift',()=>{
  const g=new Mine({stage,players:1,bonus:false,variant:0});
  let down=true,traps=0;
  const row=(at:number)=>Math.floor(at/cols);
  while(g.outcome==='playing'){
    const y=row(g.at);
    const here=[...g.gold].filter(n=>row(n)===y).sort((a,b)=>Math.abs(a-g.at)-Math.abs(b-g.at));
    if(y%3===0)down=[...g.gold].some(n=>row(n)>y);
    const delta=down?cols:-cols;
    const ladder=[...g.ladders].find(n=>row(n)===y&&g.ladders.has(n+delta));
    const target=here[0]??ladder??lift;
    const side=Math.sign(target-g.at);
    let key=side>0?Right:side<0?Left:down?Down:Up;
    const bug=g.bugs.find(b=>!b.trapped&&row(b.at)===y&&Math.sign(b.at-g.at)===side);
    if(side&&g.holes.has(g.at+cols+side)&&!g.bugs.some(b=>b.at===g.at+side+cols))key=0;
    if(side&&bug&&Math.abs(bug.at-g.at)<=4&&g.solid(g.at+cols+side))key=side>0?B:A;
    g.step([{held:key,pressed:key}]);if(g.bugs.some(b=>b.trapped))traps++;
  }
  assert.equal(g.outcome,'won',JSON.stringify({left:[...g.gold],at:g.at,hearts:g.hearts,tick:g.tick,traps}));
  assert.equal(g.at,lift);assert(traps>0);
});
