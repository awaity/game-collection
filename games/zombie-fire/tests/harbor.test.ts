import test from 'node:test';
import assert from 'node:assert/strict';
import {Armory,stageOpen} from '../assets/scripts/profile';
import {Session} from '../assets/scripts/session';
import {MAIN_STAGES,STAGES} from '../assets/scripts/content';

test('harbor unlocks via a normal campaign victory without skipping main stages',()=>{
 let saved:unknown;
 const load=()=>new Session(new Armory(saved,v=>{saved=structuredClone(v);return true;},()=> '2026-12-12'));
 const first=load();assert.equal(first.begin(MAIN_STAGES),false);
 first.begin(0,'campaign',71);first.play(120000);assert.equal(first.battle.phase,'won');
 const used=new Set<string>();
 for(let stage=MAIN_STAGES;stage<STAGES.length;stage++){
  const s=load();assert.ok(stageOpen(s.armory.data,stage));
  assert.equal(stageOpen(s.armory.data,stage+1),false);
  assert.equal(s.begin(stage,'endless'),false);
  assert.ok(s.begin(stage,'campaign',71));
  const b=s.battle;
  for(let n=0;n<110000&&b.phase!=='won'&&b.phase!=='lost';n++){
   const supply=b.cards.find(c=>c.kind==='supply');
   if(supply){assert.ok(b.choose(supply.id));used.add(supply.id);}
   if(b.phase==='choice')s.play(1);else s.step();
  }
  assert.equal(b.phase,'won',`${b.harbor?.name}: wave ${b.wave}, ${b.kills} kills`);
  assert.equal(s.armory.data.unlocked,2);assert.ok(s.armory.data.stars[stage]);
 }
 assert.ok(used.has('supply:beacon')&&used.has('supply:tide'));
});
