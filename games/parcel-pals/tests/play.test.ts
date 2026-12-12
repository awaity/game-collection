import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Parcel,depots} from '../src/core';
import {duo} from '../../../packages/arcade/tests/duo';
import {A,B,Down,Left,Right,idle} from '@game-collection/arcade/input';
const action={held:A,pressed:A};
test('boxes leave a hand, hit a target, then return to the depot',()=>{
  const game=new Parcel(0,1);game.step([action]);assert.equal(game.boxes[0].carrier,0);
  game.step([idle]);game.step([action]);for(let i=0;i<32;i++)game.step([idle]);
  assert.ok(game.score>0);assert.ok(game.boxes[0].respawn);
  for(let i=0;i<75;i++)game.step([idle]);assert.equal(game.boxes[0].x,31);
});
test('lift a teammate and throw them through an enemy',()=>{
  const g=new Parcel(0,2);
  for(let t=0;t<12;t++)g.step([idle,{held:Left,pressed:0}]);
  g.step([action,idle]);assert.equal(g.rider,1);
  g.step([idle,idle]);g.step([action,idle]);assert.ok(g.flying[1]);
  for(let i=0;i<30;i++)g.step([idle,idle]);assert.ok(g.score>=350);
});

function delivery(g:Parcel,i:number){
    const p=g.kids[i];
    const f=g.foes.reduce((a,b)=>i===0?(a.y>=b.y?a:b):(a.y<=b.y?a:b));
    const held=g.boxes.some(b=>b.carrier===i)||g.rider===1-i;
    const crates=g.boxes.filter(b=>b.y===f.home.y-8&&b.carrier<0&&!b.respawn&&!b.dx);
    const box=crates.sort((a,b)=>Math.abs(p.x-a.x)-Math.abs(p.x-b.x))[0];
    const target=held?f:box??f;
    const down=p.y<f.y-20;
    const jump=p.grounded&&(down||p.y>f.y+20&&p.x>f.home.x&&p.x<f.home.x+f.home.w);
    const fire=Math.abs(p.y-target.y)<10&&Math.abs(p.x-target.x)<(held?84:16);
    const dir=p.x<target.x?Right:Left;
    return {held:dir|(down?Down:0),pressed:(jump?B:0)|(fire?A:0)};
}

for(const [stage,[name]]of depots.entries())test(name,()=>{
  const g=new Parcel(stage,1);
  for(let t=0;t<8200&&g.outcome==='playing';t++){
    g.step([delivery(g,0)]);
  }
  assert.equal(g.outcome,'won',`${g.tick} left ${g.foes.length}`);
});

for(const [stage,[name]] of depots.entries())test(`${name} 2P`,()=>{
  const g=new Parcel(stage,2),team=duo(g);
  // P2 picks up the first crate, then the partners work from opposite floors.
  function act(i:number){
    if(g.flying[i]||g.rider===i)return 0;
    if(g.tick<16)return i===1?(g.tick===9?A:g.tick<9?Left:Right):Left;
    if(g.tick===16&&i===1)return A|Right;
    const pad=delivery(g,i);
    return pad.held|(pad.pressed&B)|(g.tick%2===i?pad.pressed&A:0);
  }
  for(let t=0;t<8200&&g.outcome==='playing';t++)team.step(act(0),act(1));
  team.check(g.kids.map(p=>p.lives));
});
