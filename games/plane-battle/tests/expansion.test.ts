import {test} from 'node:test';import assert from 'node:assert/strict';
import {Game,MAPS,MISSIONS} from '../src/core/game';
test('eighteen missions have distinct terrain rules and upgrades affect actual projectiles',()=>{
 assert.equal(MAPS.length,6);assert.equal(MISSIONS.length,18);
 assert.equal(MISSIONS[11].name,'赤曜熔谷 · 守卫');
 const base=new Game(),enhanced=new Game();base.configure(0);enhanced.configure(3,{damage:1.6,interval:.8,guard:3});
 base.shoot();enhanced.shoot();assert.ok(enhanced.bullets[0].damage>base.bullets[0].damage);assert.ok(enhanced.player.cooldown<base.player.cooldown);assert.equal(enhanced.player.lives,base.player.lives+3);assert.notEqual(enhanced.map.wind,base.map.wind);
 const continued=new Game();continued.configure(2);continued.phase='cleared';continued.nextStage();const selected=new Game();selected.configure(3);
 assert.equal(continued.killsNeeded,selected.killsNeeded);assert.equal(continued.spawnInterval,selected.spawnInterval);assert.equal(continued.map,selected.map);
});
test('endless changes maps over time and retains bounded enemy/projectile pools',()=>{
 const g=new Game('endless','easy');g.configure(0);g.start();
 for(let i=0;i<9000;i++){g.player.lives=100;g.step({x:210+Math.sin(i/90)*150,y:680});g.drainEvents();}
 assert.equal(g.phase,'playing');assert.equal(g.stage,6);assert.equal(g.map,MAPS[2]);assert.ok(g.enemies.length<80);assert.ok(g.enemyBullets.length<700);
});
test('the first reload upgrade fires more volleys during real simulation',()=>{
 const volleys=(interval:number)=>{const g=new Game();g.configure(0,{damage:1,interval,guard:0});g.start();let shots=0;
  for(let i=0;i<180;i++){g.step();shots+=g.drainEvents().filter(e=>e.type==='shot').length;}
  assert.equal(g.phase,'playing');return shots;
 };
 assert.equal(volleys(1),20);assert.equal(volleys(.96),21);
});

import {flyMission} from './pilot';
test('all eighteen missions can be cleared with only flight inputs and in-game drops',()=>{
 for(let mission=0;mission<MISSIONS.length;mission++){const g=flyMission(mission);assert.equal(g.phase,'cleared',MISSIONS[mission].name);assert.ok(g.player.lives>0);assert.equal(g.boss,null);}
});
test('time crystals slow only hostile bullets and pause preserves duration',()=>{
 const g=new Game();g.configure(12);g.start();g.collect('time');
 const a=g.bullet(100,210,2,4),b=g.bullet(90,150,2,4);
 g.bullets.push(a);g.enemyBullets.push(b);g.step();
 assert.equal(a.y,214);assert.equal(b.y,152);assert.equal(g.timeLeft,359);
 g.pause();g.step();assert.equal(g.timeLeft,359);
});
test('magnetic pickups pull a distant drop horizontally and forward',()=>{
 const g=new Game();g.configure(15);g.start();g.collect('magnet');
 const supply=g.spawnSupply('health'),before=Math.abs(supply.x-g.player.x);g.step();
 assert.ok(Math.abs(supply.x-g.player.x)<before);assert.equal(supply.y,-23);
});
