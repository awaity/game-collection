import assert from 'node:assert/strict';
import {test} from 'node:test';
import {select,start} from '../../../packages/arcade/tests/command';
import {Pilgrim,shrines} from '../src/core';

for(const [stage,[name]] of shrines.entries())for(const relic of [0,1]){
  test(`${name} relic ${relic}: break seals and recover scroll`,()=>{
    const g=new Pilgrim(start(stage));select(g,relic);
    for(let n=0;n<30&&g.moment==='fight'&&g.outcome==='playing';n++){
      if(!g.strong){select(g,2);select(g,g.counter);}
      if(g.foe<=13)select(g,0);
      else if(g.incoming>=12)select(g,1);
      else if(g.hp<13&&g.elixir)select(g,4);
      else if(g.seals===g.required&&g.qi>=3)select(g,3);
      else select(g,0);
    }
    assert.equal(g.seals,g.required);assert.equal(g.moment,'finish');
    select(g,0);assert.equal(g.outcome,'won');
  });
}
test('unused relic, touch selection and unbroken seal',()=>{
  const g=new Pilgrim(start());g.tap(245,241);assert.equal(g.index,1);
  select(g,1);select(g,3);assert.equal(g.turn,0);
  for(let n=0;n<10&&g.outcome==='playing';n++){
    select(g,2);select(g,g.spirit);
    select(g,g.incoming>=12?1:g.qi>=3?3:0);
    assert.ok(g.foe>0);
  }
  assert.equal(g.seals,0);
});
