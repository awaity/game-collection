import {test} from 'node:test';
import assert from 'node:assert/strict';
import {A,B,C,Left,Right,idle} from '@game-collection/arcade/input';
import {Loom,rotate,height,width} from '../src/core';

const make=(stage:number)=>new Loom({stage,players:1,bonus:false,variant:0});
function key(g:Loom,b:number){g.step([{held:b,pressed:b}]);g.step([idle]);}
// Pick an accessible landing with few cavities, evaluating only a copy of the grid.
function place(g:Loom){
  let shape=g.piece,best=Infinity,turn=0,column=g.x;
  for(let n=0;n<4;n++,shape=rotate(shape))for(let x=0;x<width;x++){
    if(!g.fits(x,g.y,shape))continue;
    const y=g.landing(x,shape),grid=g.board.map(row=>[...row]);
    for(const p of shape)grid[p.y+y][p.x+x]=1;
    const rows=grid.filter(row=>row.includes(0));
    let cost=(rows.length-height)*8,prev=0;
    for(let i=0;i<width;i++){
      let h=0;
      for(const row of rows){if(row[i]||h)h++;if(!row[i]&&h)cost+=16;}
      cost+=h+(i?Math.abs(h-prev):0);prev=h;
    }
    if(cost<best){best=cost;turn=n;column=x;}
  }
  for(let i=0;i<turn;i++)key(g,A);
  for(let i=0;g.x!==column&&i<width;i++)key(g,g.x<column?Right:Left);
  key(g,B);
}
test('all windows can be woven with ordinary controls',()=>{
  for(let i=0;i<6;i++){
    const g=make(i);
    for(let n=0;n<110&&g.outcome==='playing';n++)place(g);
    assert.equal(g.outcome,'won',`window ${i+1}: ${g.lines}`);
  }
});
test('reserve is limited to once per piece, overstack ends the run',()=>{
  const g=make(0),first=g.item;key(g,C);key(g,C);assert.equal(g.stash,first);key(g,B);
  assert.equal(g.locked,false);key(g,C);assert.equal(g.item,first);
  for(let i=0;i<24;i++)key(g,B);assert.equal(g.outcome,'lost');
});
