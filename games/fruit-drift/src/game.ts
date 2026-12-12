import {rect} from '@game-collection/arcade/display';
import {disc,sprite} from '@game-collection/arcade/pixel';
import {outdoors,field,scout,finish} from '@game-collection/arcade/outdoors';
import type {Cartridge} from '@game-collection/arcade/types';
import {Island,islands} from './core';
const palette={k:'#202340',w:'#fffae1',a:'#72e459',b:'#148481',g:'#ffb335'};
const {k,w,g}=palette;
const dragon=sprite('.........kkkkk..','.....g..kaaawkk.','...gggg.kawkkakk','..kaaaaakaaakkkk','kkkaaaaakbbbbbk.','.kaabbbbwbbbbk..','..kbbbbwwwwkk...','...kkkakkkak....','.....kk..kk.....');
const crab=sprite('kwk......kwk','kak.kkkk.kak','.kkkagagkkk.','..kawkkwak..','.kbaaaaaabk.','.k.kkkkkk.k.','kk.kk..kk.kk');
const game:Cartridge<Island>={
  slug:'fruit-drift',title:'果风远征',stages:islands.map(i=>i[0]),buttons:['投果','跳跃'],bleed:true,accent:'#ffd14d',
  create:({stage})=>new Island(stage),status:r=>[`生命 ${r.stock}`,`体力 ${Math.ceil(r.energy)}`,`${r.score} 分`],
  draw(c,r){
    const cam=Math.round(r.cam),p=r.player;
    outdoors(c,cam,r.stage,true);
    for(const l of r.floor)if(l.x+l.w>=cam&&l.x<cam+320)field(c,l.x-cam,l.y,l.w,true);
    finish(c,r.end-cam-16);
    const board=(x:number,y:number)=>{
      rect(c,k,x-11,y,22,3);rect(c,'#ff5770',x-12,y-2,24,3);
      disc(c,x-7,y+3,2,k);disc(c,x+7,y+3,2,k);
    };
    for(const i of r.items){
      const x=i.x-cam,y=i.y;
      if(x< -20||x>340)continue;
      if(i.type==='d')dragon(c,x,y,palette,1.8);
      else if(i.type==='v')board(x,y);
      else{
        disc(c,x,y,7,k);disc(c,x,y,6,i.type==='o'?g:'#ff3974');
        rect(c,'#26674a',x,y-10,6,4);rect(c,w,x-4,y-3,3,2);
      }
    }
    for(const e of r.crabs){
      if(e.wings)rect(c,w,e.x-cam-14,e.y-7,28,4);
      crab(c,e.x-cam,e.y,{...palette,a:'#ed4155',b:'#832447'},1.7);
    }
    for(const s of r.shots){disc(c,s.x-cam,s.y,3,k);disc(c,s.x-cam,s.y,2,g);}
    const x=Math.round(p.x)-cam;
    if(r.ride==='d')dragon(c,x,p.y-1,palette,2.1,p.face<0);
    if(r.ride==='v')board(x,p.y+5);
    scout(c,x,p.y-(r.ride==='d'?14:r.ride==='v'?5:0),r.ride?0:r.tick,p.face,[r.grace&&r.tick%8<4?w:'#6674f5','#179d95','#ff6a43']);
    rect(c,k,12,10,106,9);rect(c,r.energy<25?'#fc3e5d':g,15,12,Math.ceil(r.energy),5);
  },
};
export default game;
