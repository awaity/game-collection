import test from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';import{gunzipSync}from'node:zlib';import*as p from'../assets/scripts/vendor/physics.js';import*as d from'../assets/scripts/domain';import{NightSession,restoreNight}from'../assets/scripts/session';
await p.initRapier(gunzipSync(await readFile(new URL('../assets/resources/physics.bin',import.meta.url))),async(bytes:Uint8Array,imports:WebAssembly.Imports)=>(await WebAssembly.instantiate(bytes,imports)).instance.exports);d.configurePhysics(p);
for(const [phase,duration] of [['dead',144],['won',192]] as const){
  test(`${phase}: settle only after ${duration} animation ticks and award one run`,()=>{
    const saves:unknown[]=[];
    const g=new NightSession({},save=>{saves.push(structuredClone(save));return true});
    try{
      g.start(19);
      g.run.phase=phase;g.run.phaseT=0;g.run.embers=37;
      for(let tick=1;tick<duration;tick++)g.step(null);
      assert.equal(g.phase,'play');assert.equal(g.progress.runs,0);assert.equal(g.progress.embers,0);
      g.step(null);
      assert.equal(g.phase,'result');assert.equal(g.result?.won,phase==='won');
      assert.equal(g.progress.runs,1);
      const balance=37+g.deeds.reduce((sum,deed)=>sum+deed.reward,0);
      const writes=saves.length;
      const restored=restoreNight(saves.at(-1));
      assert.equal(restored.progress.runs,1);assert.equal(restored.progress.embers,balance);
      for(let i=0;i<240;i++)g.step(null);
      assert.equal(g.progress.runs,1);assert.equal(g.progress.embers,balance);
      assert.equal(saves.length,writes,'no further writes once settled');
    }finally{g.destroy()}
  });
}
test('malformed local saves cannot grant invalid settings, items or out-of-range upgrades',()=>{const s=restoreNight({progress:{embers:-Infinity,hearth:{might:900,unknown:33},items:{ward:100,unknown:99},cleared:['true'],seenWeapons:['wrong','flail','flail']},settings:{hero:'king',stage:999,master:NaN,quality:'unknown'}});assert.equal(s.progress.embers,0);assert.equal(s.progress.hearth.might,10);assert.deepEqual(s.progress.seenWeapons,['flail']);assert.equal(s.progress.items.ward,9);assert.equal(s.settings.stage,0);assert.equal(s.settings.hero,'wren');assert.equal(s.settings.master,.8)});
test('hearth and satchel purchases obey real prices, capacity and persist each purchase',()=>{let writes=0;const g=new NightSession({progress:{embers:500}},()=>{writes++;return true});try{assert.ok(g.buyHearth('might'));assert.equal(g.progress.embers,440);assert.ok(g.buyHearth('might'));assert.equal(g.progress.embers,326);assert.ok(g.buyItem('ward'));assert.equal(g.progress.embers,206);assert.equal(g.progress.items.ward,1);assert.equal(writes,3);assert.equal(g.buyHearth('unknown'),false)}finally{g.destroy()}});
test('pause freezes the battle, consumables settle once, and a result cannot be awarded twice',()=>{const g=new NightSession({progress:{items:{ward:1}}},()=>true);try{g.start(19);g.pause();for(let i=0;i<60;i++)g.step({mx:1,my:0});assert.equal(g.run.clock,0);g.resume();d.requestItem(g.run,'ward');g.step({mx:0,my:0});assert.equal(g.progress.items.ward,0);assert.equal(g.progress.itemsUsed,1);assert.ok(g.run.hero.ward>0);g.run.embers=37;g.abandon();assert.equal(g.progress.runs,1);assert.equal(g.progress.embers,37);g.finish();assert.equal(g.progress.runs,1);assert.equal(g.progress.embers,37)}finally{g.destroy()}});
test('five beacon victories unlock all four heroes, the vigil and the cleared blood moons',()=>{const progress=d.defaultProgress();for(let stage=0;stage<5;stage++){const r=d.createRun({stageIndex:stage});try{r.phase='won';d.recordResult(progress,d.runResult(r))}finally{r.phys.dispose()}}assert.ok(d.HEROES.every((h:any)=>d.heroUnlocked(progress,h)));assert.ok(d.stageUnlocked(progress,5));assert.equal(progress.runs,5);const first=d.awardAchievements(progress).map((x:any)=>x.id);assert.ok(first.includes('allBeacons'));const balance=progress.embers;assert.deepEqual(d.awardAchievements(progress),[]);assert.equal(progress.embers,balance)});
