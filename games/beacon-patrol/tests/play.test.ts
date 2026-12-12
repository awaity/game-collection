import {test} from 'node:test';
import assert from 'node:assert/strict';
import {A,B,C,idle,Right,Up} from '@game-collection/arcade/input';
import {Beacon,ports,base} from '../src/core';

const play={players:1,variant:0,stage:0,bonus:false};
const key=(held:number)=>({pressed:held,held});
test('touch and keyboard editor preserve the lighthouse and restore a drawing',()=>{
  const b=new Beacon({...play,variant:1});
  b.tap(136,232);assert.equal(b.board[base],0);
  b.tap(8,24);b.step([key(B)]);b.step([key(Right|A)]);
  assert.deepEqual(b.board.slice(17,19),[1,2]);
  b.step([key(C)]);assert.ok(!b.editing&&b.unranked);
  const loaded=new Beacon({...play,variant:1,saveData:b.saveData});
  assert.deepEqual(loaded.board,b.board);assert.notEqual(loaded.board,b.board);
});
test('unattended base falls',()=>{
  const b=new Beacon(play);for(let i=0;i<3200;i++)b.step([idle]);assert.equal(b.outcome,'lost');
});
for(const [stage,name] of ports.entries())for(const players of [1,2])test(`${name} ${players}P lighthouse survives normal play`,()=>{
  const b=new Beacon({...play,stage,players});
  for(let t=0;t<4200&&b.outcome==='playing';t++){
    const x=b.crew[0].at%17;
    b.step([key((x<8?Right:b.crew[0].face!==0?Up:0)|A),key(A)]);
  }
  assert.equal(b.outcome,'won',JSON.stringify({pos:b.crew,foes:b.foes,hp:b.hp}));
});
