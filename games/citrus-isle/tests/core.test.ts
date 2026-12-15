import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Farm} from '../assets/scripts/core';
function advance(f:Farm,n:number){for(let i=0;i<n;i++)f.step()}
test('walk to the field, sow, save, harvest, deliver, return across the pier',()=>{
 const f=new Farm();f.go(0);advance(f,90);assert.ok(f.crops[0]>0);assert.equal(f.basket[0],0);
 const g=new Farm(JSON.parse(JSON.stringify(f.save())));advance(g,360);g.use();assert.equal(g.basket[0],1);
 g.go(2);advance(g,170);assert.equal(g.delivered,1);assert.equal(g.coins,24);assert.equal(g.basket[0],0);
 g.use();assert.equal(g.delivered,1);g.go(1);advance(g,180);assert.ok(g.crops[1]>0);
});
test('all six orders and the three improvements are reachable with guidance alone',()=>{
 let f=new Farm();
 for(let i=0;i<75&&f.delivered<6;i++){
   f.go(f.task);advance(f,230);advance(f,600);
   f=new Farm(f.save());
 }
 assert.equal(f.delivered,6);assert.equal(f.order.name,'早班渡船');
 for(let i=0;i<3;i++){assert.ok(f.buy(i));const before=f.coins;assert.ok(!f.buy(i));assert.equal(f.coins,before)}
 assert.deepEqual(new Farm(f.save()).improvements,[true,true,true]);
});
test('no free jam, early harvest, double purchase or movement off the island',()=>{
 const f=new Farm();f.go(5);advance(f,130);assert.equal(f.ready[2],0);assert.ok(!f.buy(0));
 f.go(0);advance(f,80);f.use();assert.equal(f.basket[0],0);
 for(let i=0;i<200;i++)f.step(-1,0);assert.ok(f.inside(f.position));
});
