import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Meadow,meadows} from '../src/core';
import {Right,Left,B,Down,idle} from '@game-collection/arcade/input';

for(const [stage,[name,road]]of meadows.entries())test(`${name}: continuous play to the summit`,()=>{
  const m=new Meadow(stage);
  for(let t=0;t<1800 && m.outcome==='playing';t++){
    const p=m.player;
    const ahead=road[Math.floor((p.x+30)/44)];
    const hazard=m.bugs.some(b=>b.x-p.x>0&&b.x-p.x<50);
    const jump=p.grounded&&('GP_'.includes(ahead)||hazard||m.pipes.some(l=>l.x-p.x>=0&&l.x-p.x<32));
    m.step([{held:Right|(jump?B:0),pressed:jump?B:0}]);
  }
  assert.equal(m.outcome,'won',`${name} ${m.player.x}, ${m.player.y} hearts ${m.hearts}`);
});

test('strike a block from below, collect the sprout and transform',()=>{
  const m=new Meadow();
  for(let i=0;i<68;i++)m.step([{held:Right,pressed:i===33?B:0}]);
  assert.ok(m.blocks[0].used); assert.equal(m.size,'big');
});
test('bounce, step back, then kick a shell across the next beetle',()=>{
  const m=new Meadow();
  for(let t=0;t<162;t++)m.step([{held:t>=90&&t<110?Left:Right,pressed:t===49?B:0}]);
  assert.ok(m.chain>=1);
});
test('stepping into a marked pipe opens a one-use greenhouse',()=>{
  const m=new Meadow();
  for(let t=0;t<230&&!m.room;t++){
    const x=m.player.x;
    m.step([{held:Right|Down,pressed:x===299?B:0}]);
  }
  assert.ok(m.room);
  for(let t=0;t<142;t++)m.step([{held:Right,pressed:0}]);
  assert.equal(m.room,0);assert.equal(m.visited.size,1);assert.ok(m.player.x>360);
  m.step([idle]);
});
