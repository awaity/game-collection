import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Island,islands} from '../src/core';
import {A,B,Right,idle} from '@game-collection/arcade/input';

for(const [stage,[name,road]]of islands.entries())test(`${name}: arrive before hunger`,()=>{
  const game=new Island(stage);const rides=new Set();
  for(let t=0;t<1800&&game.outcome==='playing';t++){
    const p=game.player;
    const jump=(p.grounded&&road[Math.floor((p.x+12)/42)]==='_')||(!p.grounded&&p.dy>2&&game.double);
    game.step([{held:Right|A|(jump?B:0),pressed:jump?B:0}]);
    if(game.ride)rides.add(game.ride);
  }
  assert.equal(game.outcome,'won',`${name} ${game.player.x} ${game.energy} ${game.stock}`);
  assert.ok(game.energy>0 && game.fruit>0);assert.equal(rides.size,2);
});
test('standing still costs energy even when no enemies are nearby',()=>{
  const game=new Island();for(let i=0;i<950;i++)game.step([idle]);
  assert.equal(game.outcome,'lost');assert.equal(game.energy,0);
});
