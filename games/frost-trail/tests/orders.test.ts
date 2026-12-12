import assert from 'node:assert/strict';
import test from 'node:test';
import {FrostGame} from '../assets/scripts/camp';
import {STATIONS} from '../assets/scripts/domain/simulation/Balance';
import {ORDERS} from '../assets/scripts/domain/simulation/GameState';

test('order countdown starts at 45 on fractional ticks and expires exactly on tick 2700',()=>{
  const game=new FrostGame();
  try{
    const s=game.state;
    for(let i=0;i<7164;i++)s.elapsed+=1/60;
    s.orders.tea=s.orders.coal=2;
    for(const id of ['tea','coal'] as const){
      assert.ok(s.useOrderItem(id));assert.equal(s.orderSeconds(id),45);
    }
    for(let tick=1;tick<=2700;tick++){
      s.elapsed+=1/60;
      for(const id of ['tea','coal'] as const)assert.equal(s.orderSeconds(id),45-Math.floor(tick/60));
    }
    assert.ok(s.useOrderItem('tea'));assert.ok(s.useOrderItem('coal'));
  }finally{game.destroy()}
});

test('deliver all six orders using movement and the production chain',()=>{
  let game=new FrostGame();
  const visit=(station:'forest'|'hunt'|'fire',key:'wood'|'raw'|'cooked',count:number)=>{
    for(let trip=0;trip<4&&game.state.count(key)<count;trip++){
      const area=STATIONS[station];
      const target=key==='cooked'?area:game.resources.gatherTarget(key,area);
      assert.ok(game.player.moveTo(target));
      for(let t=0;t<720&&game.state.count(key)<count;t++)game.step();
    }
    assert.ok(game.state.count(key)>=count,JSON.stringify({station,key,count,index:game.state.orders.index,position:game.player.position,items:game.state.inventory.map(i=>i.type),prompt:game.snapshot().prompt}));
  };
  try{
    assert.equal(game.state.deliverOrder(0),false);
    for(const [index,bill] of ORDERS.entries()){
      const needed=Math.max(0,bill.cooked-game.state.count('cooked'));
      visit('forest','wood',bill.wood+Math.ceil(needed/3));
      visit('hunt','raw',bill.raw+needed);
      visit('fire','cooked',bill.cooked);
      const s=game.state,initial=s.cash;
      assert.ok(s.deliverOrder(index));assert.equal(s.cash,initial+bill.reward);
      assert.equal(s.deliverOrder(index),false);
      if(index===0){
        const normal=s.getGatherMultiplier('wood');
        assert.ok(s.useOrderItem('tea'));assert.equal(s.getGatherMultiplier('wood'),normal*1.5);
        assert.equal(s.useOrderItem('tea'),false);
      }
      if(index===1){
        const normal=s.getCookTime();assert.ok(s.useOrderItem('coal'));assert.equal(s.getCookTime(),normal/2);
        const data=s.snapshot();game.destroy();game=new FrostGame(data);
        assert.deepEqual(game.state.orders,s.orders);assert.equal(game.state.getCookTime(),normal/2);
        game.pause();
        for(let t=0;t<3000;t++)game.step();
        assert.equal(game.state.elapsed,s.elapsed);assert.equal(game.state.getCookTime(),normal/2);
        game.pause(false);
      }
    }
    assert.equal(game.state.order,undefined);assert.equal(game.state.deliverOrder(6),false);
    assert.equal(game.state.orders.tea,2);assert.equal(game.state.orders.coal,2);
    for(let t=0;t<2701;t++)game.step();
    const s=game.state,restored=new FrostGame(s.snapshot());
    try{
      assert.ok(s.orders.teaUntil<s.elapsed&&s.orders.coalUntil<s.elapsed);
      assert.equal(restored.state.deliverOrder(5),false);
      assert.equal(restored.state.order,undefined);
      const cook=s.getCookTime(),gather=s.getGatherMultiplier('raw');
      assert.ok(s.useOrderItem('tea')&&s.useOrderItem('coal'));
      assert.equal(s.getCookTime(),cook/2);assert.equal(s.getGatherMultiplier('raw'),gather*1.5);
      for(let t=0;t<2699;t++)game.step();
      assert.equal(s.getCookTime(),cook/2);
      game.step();game.step();
      assert.equal(s.getCookTime(),cook);assert.equal(s.getGatherMultiplier('raw'),gather);
    }finally{restored.destroy();}
  }finally{game.destroy();}
});
