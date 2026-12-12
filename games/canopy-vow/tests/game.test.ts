import assert from 'node:assert/strict';
import {test} from 'node:test';
import {A,B,Right} from '@game-collection/arcade/input';
import {Forest} from '../src/core';
for(let stage=0;stage<6;stage++)test(`free the messenger ${stage}`,()=>{
  const g=new Forest(stage);
  for(let t=0;t<1200&&g.outcome==='playing';t++){
    const target=g.tokens[0]??g.exit;
    const jump=g.hero.grounded&&target.x-g.hero.x<88?B:0;
    g.step([{held:A|Right|jump,pressed:jump}]);
  }
  assert.equal(g.outcome,'won',`${g.hero.x} ${JSON.stringify(g.tokens)}`);
});
