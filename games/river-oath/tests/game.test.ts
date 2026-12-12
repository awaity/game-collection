import assert from 'node:assert/strict';
import {test} from 'node:test';
import {select,start} from '../../../packages/arcade/tests/command';
import {Convoy,crossings} from '../src/core';

for(const [stage,[name]] of crossings.entries())for(const route of [0,1]){
  test(`${name} route ${route}: deliver through both camps`,()=>{
    const g=new Convoy(start(stage));
    select(g,route);
    if(route===1)select(g,3);
    for(let n=0;n<45&&g.outcome==='playing';n++){
      if(g.moment==='rest')select(g,route);
      else if(g.moment==='finish')select(g,0);
      else if(g.foe<=g.power-(g.move===3?4:0))select(g,0);
      else if(g.plan>=3)select(g,2);
      else if(g.incoming>=10)select(g,1);
      else if(g.hp<14&&g.food>0)select(g,4);
      else select(g,0);
    }
    assert.equal(g.outcome,'won');assert.ok(g.score>200);assert.equal(g.leg,1);
  });
}
test('free formation changes and unaffordable commands preserve the turn',()=>{
  const g=new Convoy(start());select(g,0);select(g,2);select(g,3);select(g,3);
  assert.equal(g.totalTurns,0);assert.equal(g.formation,2);
  select(g,0);assert.equal(g.plan,2);
});
