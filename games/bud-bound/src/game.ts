import {rect,text} from '@game-collection/arcade/display';
import {disc,sprite} from '@game-collection/arcade/pixel';
import {outdoors,field,scout,finish} from '@game-collection/arcade/outdoors';
import type {Cartridge} from '@game-collection/arcade/types';
import {Meadow,meadows} from './core';

const k='#2c2642',g='#f9ae3d',w='#ffefac',green='#86dc51';
const beetle=sprite('..k....k..','..kkkkkk..','.kgaakakk.','kgawakaakk','kaaaakaakk','kbbbbbbbbk','.kkkkkkkk.');
const mushroom=sprite('...aaa...','..awwaa..','.aawwaaa.','aawaaaawa','aaawawaaa','..wwwww..','..wkwkw..','...www...');
const game:Cartridge<Meadow>={
  slug:'bud-bound',title:'芽芽高原',stages:meadows.map(m=>m[0]),buttons:['滑翔','跳跃'],accent:'#cbf671',bleed:true,
  create:({stage})=>new Meadow(stage),status:r=>[`生命 ${r.hearts}`,`花籽 ${r.seeds}`,`${r.score} 分`],
  draw(c,r){
    const cam=Math.floor(r.cam),p=r.player;
    outdoors(c,cam,r.stage);
    if(r.room){
      rect(c,'#20565b',0,-500,320,1150);
      for(let x=0;x<320;x+=32){rect(c,'#337773',x+1,15,30,135);rect(c,'#4fa287',x+3,17,4,128);}
      field(c,0,152,320);finish(c,301);
      for(let i=1;i<8;i++)if(!(r.room&(1<<i))){
        disc(c,i*34+18,i%2?103:141,6,i===5?green:g);
        disc(c,i*34+16,i%2?101:139,2,w);
      }
    }else{
      for(const l of r.floor)if(l.y===152&&l.x>=cam-44&&l.x<cam+320)field(c,l.x-cam,l.y,l.w);
      for(const l of r.pipes){
        const x=l.x-cam,open=l.portal&&!r.visited.has(l.x),color=open?'#5168cd':'#b3533d';
        rect(c,k,x,l.y,26,152-l.y);rect(c,color,x+2,l.y+6,22,144-l.y);
        rect(c,'#ffe398',x+5,l.y+5,4,145-l.y);rect(c,k,x-3,l.y,32,9);rect(c,color,x-2,l.y+1,30,6);
        if(open)text(c,'▼',x+13,l.y-8,12,k);
      }
      for(const d of r.drops){
        const x=Math.round(d.x)-cam;
        if(d.kind==='cap')mushroom(c,x,d.y,{k,w,a:'#b043df'},1.7);
        else{disc(c,x,d.y,5,k);disc(c,x,d.y,4,d.kind==='seed'?g:green);rect(c,w,x-2,d.y-3,2,4);}
      }
      for(const b of r.blocks){
        const x=b.x-cam;rect(c,k,x-10,b.y-10,20,20);rect(c,b.used?'#96605d':b.item==='cap'?g:green,x-8,b.y-8,16,16);
        if(!b.used){rect(c,w,x-7,b.y-7,14,2);text(c,'✦',x,b.y,12,k);}
      }
      for(const b of r.bugs){
        const x=Math.round(b.x)-cam,y=b.y;
        beetle(c,x,y,{k,w,g,a:'#be4571',b:'#733a69'},1.7);
        if(b.mode==='crawl'){
          rect(c,k,x-6,y+5,4,3);rect(c,k,x+2,y+5,4,3);rect(c,w,x+3*Math.sign(b.dx),y-1,2,3);
        }else if(b.mode==='roll')rect(c,w,x-8*Math.sign(b.dx),y,-14*Math.sign(b.dx),2);
      }
      finish(c,r.end-cam-16);
    }
    const x=Math.round(p.x)-cam;
    if(r.size==='glide')for(const d of [-1,1]){
      disc(c,x+10*d,p.y-8,6,'#ddf68a');rect(c,k,x+5*d,p.y-7,9*d,2);
    }
    scout(c,x,p.y,r.tick,p.face,[r.grace&&r.tick%8<4?w:green,'#f97448','#0a8979'],r.size==='small'?1.3:1.85);
  },
};
export default game;
