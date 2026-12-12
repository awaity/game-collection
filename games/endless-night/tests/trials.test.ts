import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import * as physics from '../assets/scripts/vendor/physics.js';
import * as d from '../assets/scripts/domain';
import {NightSession,restoreNight} from '../assets/scripts/session';

const bytes=gunzipSync(await readFile(new URL('../assets/resources/physics.bin',import.meta.url)));
await physics.initRapier(bytes,async(b:Uint8Array,imports:WebAssembly.Imports)=>(await WebAssembly.instantiate(b,imports)).instance.exports);
d.configurePhysics(physics);

function fight(s:NightSession){
  const r=s.run;
  const rank=['crossbow','knives','flail','spades','oil','bell','heart','plate','tome'];
  for(let step=0;step<16000&&s.phase==='play';step++){
    if(r.phase==='levelup'){
      const priority=r.cards.map((card:{id:string})=>rank.includes(card.id)?rank.indexOf(card.id):rank.length);
      d.pickCard(r,priority.indexOf(Math.min(...priority)));
    }else if(r.phase==='chest')d.closeChest(r);
    else if(r.hero.activeCd<=0)d.requestActive(r);
    if(r.phase==='play'&&r.itemCd<=0&&r.hero.hp<r.hero.maxHp*.64){
      if(r.items.tonic_m)d.requestItem(r,'tonic_m');
      else if(r.items.tonic_s)d.requestItem(r,'tonic_s');
    }
    const {x,y}=r.hero.body;
    let mx=(r.world.start.x-x)/450+Math.cos(r.clock/110)*.62;
    let my=(r.world.start.y-y)/450+Math.sin(r.clock/110)*.62;
    if(r.boss?.alive){
      const dx=r.boss.body.x-x,dy=r.boss.body.y-y;
      const radius=Math.max(1,Math.hypot(dx,dy));
      const advance=(radius-132)/65;
      mx=(advance*dx-dy)/radius;my=(advance*dy+dx)/radius;
    }
    for(const enemy of r.monsters){
      if(!enemy.alive||enemy.def.prop)continue;
      const dx=x-enemy.body.x,dy=y-enemy.body.y;
      const distance=Math.max(1,Math.hypot(dx,dy));
      const force=Math.max(0,(enemy.def.boss?120:98)-distance)/(distance*30);
      mx+=dx*force;my+=dy*force;
    }
    const scale=Math.max(.01,Math.hypot(mx,my));
    s.step({mx:mx/scale,my:my/scale});
  }
}

test('short nights: consecutive clears, earned items and independent records',()=>{
  let data:unknown;
  const game=new NightSession(null,p=>{data=structuredClone(p);return true;});
  try{
    assert.equal(game.selectStage(7),false);
    for(let i=6;i<=8;i++){
      assert.equal(game.selectStage(i),true);
      if(i>6){
        if(game.progress.embers>=90)assert.ok(game.buyItem('tonic_m'));
        if(game.progress.embers>=40)assert.ok(game.buyItem('tonic_s'));
      }
      game.start(17);
      fight(game);
      const result=game.result;
      assert.ok(result?.won,JSON.stringify({i,result,phase:game.run.phase,hp:game.run.boss?.hp,max:game.run.boss?.maxHp}));
      assert.equal(result.stage,i);assert.ok(result.time>=d.STAGES[i].bossAt);
      const loaded=restoreNight(data);
      assert.equal(loaded.progress.best[i]?.won,true);
      assert.equal(loaded.progress.cleared[0],false);
    }
    assert.ok(game.buyItem('dawn'));
    assert.ok(game.selectStage(0));game.start(42);
    d.requestItem(game.run,'dawn');game.step(null);
    assert.equal(game.progress.items.dawn,0);
    assert.ok(game.run.hero.ward>0&&game.run.hero.swift>0);
  }finally{game.destroy();}
});
