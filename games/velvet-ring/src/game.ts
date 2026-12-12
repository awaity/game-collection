import {rect,text} from '@game-collection/arcade/display';
import {disc,line,sprite} from '@game-collection/arcade/pixel';
import {scout} from '@game-collection/arcade/outdoors';
import type {Cartridge} from '@game-collection/arcade/types';
import {Circus,acts} from './core';
const lion=sprite('........rrr.rrr.','.......rgrrrrgr.','......rrgggggrr.','rg....rrgkgkggr.','.rgggggrgwwwgrr.','.gggggggrgkgrrr.','..gggggggrrrr...','..gg..gg........');
const star=sprite('...g...','..ggg..','gggwggg','.ggggg.','..ggg..','.gg.gg.','.g...g.');
const game:Cartridge<Circus>={
  slug:'velvet-ring',title:'绒幕大马戏',stages:acts,buttons:['平衡','跳跃'],bleed:true,accent:'#ffca5f',
  create:o=>new Circus(o),status:g=>[`体力 ${g.hp}`,`星 ${g.stars}/${g.course.length}`,`连跳 ${g.combo}`],
  draw(c,g){
    const p=g.hero,cam=Math.round(p.x)-63,red='#bd2541',gold='#ffcf53';
    rect(c,'#471e43',0,-430,320,950);
    for(let i=0;i<12;i++){
      const x=i*30-14;
      rect(c,i%2?red:'#e85342',x,-430,30,486);disc(c,x+14,48,15,gold);disc(c,x+14,45,15,i%2?red:'#e85342');
    }
    for(let i=0;i<24;i++)disc(c,i*14,37+Math.round(Math.sin(i*.46)*9),3,'#fff6bb');
    for(let j=0;j<3;j++)for(let i=0;i<25;i++){
      const x=i*15-Math.floor(cam*.25)%15, y=109+j*15+Math.round(Math.sin(i*17+g.tick/15)*2);
      rect(c,['#4f5491','#a04c79','#31637a'][(i+j)%3],x-6,y,13,12);disc(c,x,y,5,'#c98876');rect(c,'#3b2c4e',x-4,y-5,9,3);
    }
    if(!g.wire){
      rect(c,'#e47735',0,155,320,362);rect(c,'#ffcb56',0,155,320,5);
      for(let i=-1;i<17;i++)rect(c,red,20*i-cam%20,163,10,24);
      rect(c,'#9a233c',0,191,320,400);
    }else{
      rect(c,gold,0,155,320,2);rect(c,'#432246',80,5,160,12);rect(c,'#67f2cc',135,8,50,6);
      rect(c,gold,157+75*g.balance,5,6,12);rect(c,'#73d7fd',80,19,160*g.focus/120,3);
    }
    for(const t of g.course){
      const x=t.x-cam;if(x<-15||x>410)continue;
      if(!t.star)star(c,x,t.kind==='t'?58:97,{g:gold,w:'#fffac5'},1.6);
      if(t.kind==='t'){
        rect(c,'#282043',x-69,147,30,8);rect(c,g.bounce?'#f88d71':'#49cce0',x-69,145,30,5);
        rect(c,gold,x,92,3,63);for(let i=0;i<10;i++)rect(c,'#f75967',x+3,92+i,19-i,1);
      }else if(t.kind==='w'){
        disc(c,x,144,11,'#d23751');rect(c,gold,x-11,141,23,5);
      }else{
        const low=t.kind==='R'?116:129;
        for(let i=0;i<56;i++){
          const x1=Math.round(x+Math.sin(i*Math.PI/28)*10),y=Math.round(low-26+Math.cos(i*Math.PI/28)*26);
          disc(c,x1,y,4,'#ed472a');disc(c,x1,y,2,gold);
        }
        for(let j=-1;j<=1;j++)rect(c,'#fff793',x+j*5,low-55-(g.tick+j*5)%8,3,9);
      }
    }
    const y=155+Math.round(p.y);
    if(g.wire){line(c,40,y-8+g.balance*8,88,y-8-g.balance*8,gold,2);scout(c,63,y-10,g.tick,1,['#f64350','#ffbf4f','#5aa6dc']);}
    else{
      for(const dx of [-7,3])rect(c,'#f3a435',63+dx+Math.sin(g.tick*.4)*2,y-6,5,6);
      lion(c,63,y-11,{r:'#a73126',g:'#ffb638',k:'#331e44',w:'#fff1b2'},2);
      scout(c,58,y-26,g.tick,1,['#ec3b61','#ffef71','#63dbcf']);
    }
    if(g.end-cam<330)text(c,'终点',g.end-cam,90,16,gold);
  },
};
export default game;
