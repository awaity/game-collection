import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Controllers,idle,A,B,C,Right} from '@game-collection/arcade/input';
import {extraLives,Tide} from '../src/core';
import {routes} from '../src/routes';

test('all gaps have a reachable crossing and the exit is solid',()=>{
  for(const route of routes){
    for(const [i,tile] of [...route.road].entries())if(tile==='.')assert.equal(route.high[i],'-',route.name);
    assert.ok(route.road.endsWith('==='));
  }
});

test('menu sequence and two independent pilots',()=>{
  const keys=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','KeyB','KeyA'];
  assert.equal(extraLives(keys.slice(0,-1)),false);
  const game=new Tide(2,extraLives(keys)), c=new Controllers();
  assert.deepEqual(game.pilots.map(p=>p.lives),[30,30]);
  for(const key of ['KeyJ','KeyD','Period']) c.key(key,true,2);
  game.step([c.read(0),c.read(1)]);
  assert.ok(game.pilots[1].y<game.pilots[0].y);
  assert.equal(game.pilots[1].x,56);
  assert.equal(game.sparks.length,1);
});

test('contact depletes stock, defeat freezes the world',()=>{
  const game=new Tide();
  for(let t=0;t<84;t++)game.step([{held:Right,pressed:t===0?Right:0}]);
  for(let t=0;t<700;t++)game.step([idle]);
  assert.equal(game.outcome,'lost');
  const before=JSON.stringify(game);game.step([idle]);assert.equal(JSON.stringify(game),before);
});

for(const [stage,route] of routes.entries())for(const players of [1,2]){
  test(`${route.name} ${players}P: normal stock, reach exit after defeating warden`,()=>{
    const game=new Tide(players,false,stage);
    let used=0;
    for(let t=0;t<2000&&game.outcome==='playing';t++){
      const pads=game.pilots.map((p,i)=>{
        if(i===1&&t<14)return idle;
        const gap=route.road[Math.floor((p.x+38)/80)];
        const jump=p.grounded&&p.y===142&&(gap==='.'||gap==='!');
        const pulse=p.pulse>0 && p.x>game.end-220 && t%25===i;
        if(pulse)used++;
        const buttons=(jump?B:0)|(pulse?C:0);
        return {held:Right|A|buttons,pressed:buttons};
      });
      game.step(pads);
    }
    assert.equal(game.outcome,'won',JSON.stringify({at:game.pilots.map(p=>[p.x,p.y,p.lives]),tick:game.tick,remaining:game.bots.map(b=>[b.kind,b.hp])}));
    assert.equal(game.bots.some(b=>b.kind==='warden'),false);
    assert.ok(game.score>=1500&&used>0);
  });
}
