import assert from 'node:assert/strict';
import {test} from 'node:test';
import {select,start} from '../../../packages/arcade/tests/command';
import {Hunter,jobs} from '../src/core';
import {Cabinet} from '@game-collection/arcade/cabinet';
import game from '../src/game';

function fight(g:Hunter,pick:(command:number)=>void){
  for(let n=0;n<40&&g.moment==='fight'&&g.outcome==='playing';n++){
    if(g.foe<=g.power&&g.battery>0)pick(0);
    else if(g.incoming>=12)pick(1);
    else if(g.armor<15&&g.kits)pick(4);
    else if(!g.pilot)pick(g.armor&&g.battery>1?2:3);
    else if(!g.battery)pick(2);
    else if(g.battery>=3&&g.move===0)pick(5);
    else pick(0);
  }
}
function hunt(stage:number,route:number){
  const g=new Hunter(start(stage));select(g,route);
  fight(g,i=>select(g,i));
  assert.equal(g.moment,'camp');assert.equal(g.credits,g.payout);
  return g;
}
for(const [stage,[name]] of jobs.entries())for(const route of [0,1]){
  test(`${name} route ${route}: fresh vehicle`,()=>{
    const g=hunt(stage,route);select(g,0);assert.equal(g.outcome,'won');
  });
}
test('garage spends earned bounty once and reloads the improved vehicle',()=>{
  const g=hunt(5,1);select(g,1);select(g,2);
  const next=new Hunter({...start(),saveData:g.saveData});
  assert.equal(next.credits,g.payout-10);assert.equal(next.maxArmor,36);assert.equal(next.engine,1);
  select(next,2);select(next,2);assert.equal(next.engine,1);
});
test('no charge, dismount, salvage and reboard',()=>{
  const g=new Hunter(start(5));select(g,0);select(g,5);select(g,0);
  assert.equal(g.battery,0);select(g,0);assert.equal(g.turn,2);
  select(g,2);select(g,3);assert.equal(g.battery,3);select(g,2);assert.ok(g.pilot);
});

test('a full daily route banks earned credits only inside the run',()=>{
  const saved=hunt(1,1).saveData;
  const key='arcade.rust-bounty.v1';
  const memory=new Map([[key+'.data',saved]]);
  let frame:(t:number)=>void, time=0;
  const noop=()=>{};
  const ctx=new Proxy({},{get:()=>noop});
  const host={
    now:()=>time,
    canvas:{getContext:()=>ctx},viewport:()=>({width:390,height:844,safeTop:0,safeBottom:0,dpr:1}),
    read:(k:string)=>memory.get(k),write:(k:string,v:unknown)=>memory.set(k,structuredClone(v)),
    onKey:()=>noop,onPointer:()=>noop,onVisibility:()=>noop,onResize:()=>noop,
    requestFrame:(cb:typeof frame)=>{frame=cb;return 1;},cancelFrame:noop,
    setSound:noop,unlockAudio:noop,sound:noop,
  };
  const app=new Cabinet(game,host as any);
  app.mount();
  const press=(mask:number)=>{app.action(`pad:0:${mask}`);frame(time+=17);};
  const pick=(i:number)=>{
    const g=app.round;
    const steps=(i+g.choices.length-g.index)%g.choices.length;
    for(let n=0;n<steps;n++)press(2);
    assert.equal(g.index,i);press(16);
  };
  try{
    const original=app.round.credits;
    assert.ok(original>0);app.action('daily');
    let score=0,credits=0;
    for(const [i,stage] of app.daily!.route.entries()){
      frame(time+=17);
      const g=app.round;
      assert.equal(g.stage,stage);assert.equal(g.credits,credits);
      pick(0);fight(g,pick);pick(0);
      assert.equal(g.outcome,'won');assert.equal(app.phase,'result');
      credits+=g.payout;score+=g.score;
      assert.equal(app.canAdvance,i!==2);
      if(i!==2)app.action('advance');
    }
    assert.deepEqual(memory.get(key+'.daily.1'),{day:app.daily!.day,score});
    assert.equal(memory.has(key),false);assert.equal(memory.get(key+'.data'),saved);
    app.action('retry');assert.equal(app.daily!.bank,0);assert.equal(app.round.credits,0);
    app.action('home');assert.equal(app.round.credits,original);
    app.action('daily');assert.equal(app.daily!.best,score);
  }finally{app.destroy();}
});
