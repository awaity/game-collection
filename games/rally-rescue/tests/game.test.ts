import {test} from 'node:test';
import assert from 'node:assert/strict';
import {A,B,Down,Left,Right,Up} from '@game-collection/arcade/input';
import {Rally,basins} from '../src/core';

for(const [stage,name] of basins.entries())for(const players of [1,2])test(`${name} ${players}P extraction`,()=>{
  const g=new Rally({stage,players,bonus:false,variant:0});
  const routes=g.crew.map((_,i)=>{
    const path:number[][]=[];
    for(const x of [35,268,152]){
      const camps=g.camps.filter((c,n)=>n%players===i&&c.x===x).sort((a,b)=>b.y-a.y);
      if(camps.length)path.push([x,178],...camps.map(c=>[x,c.y]),[x,178]);
    }
    path.push([152,178]);return path;
  });
  for(let n=0;n<2400&&g.outcome==='playing';n++)g.step(g.crew.map((p,i)=>{
    const path=routes[i];if(!path.length)return {held:0,pressed:0};
    const [x,y]=path[0];const dx=x-p.x,dy=y-p.y;
    if(Math.hypot(dx,dy)<1.9)path.shift();
    const dir=Math.abs(dx)>1.6?dx<0?Left:Right:dy<0?Up:Down;
    return {held:dir|A|B,pressed:0};
  }));
  assert.equal(g.outcome,'won',JSON.stringify({camps:g.camps,players:g.crew}));
  assert.equal(g.rescued,g.camps.length);
});
