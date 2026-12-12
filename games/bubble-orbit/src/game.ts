import type {Cartridge} from '@game-collection/arcade/types';
import {arenaStatus} from '@game-collection/arcade/arena';
import {partners,platforms} from '@game-collection/arcade/arena-art';
import {rect} from '@game-collection/arcade/display';
import {disc,sprite} from '@game-collection/arcade/pixel';
import {Orbit,bays} from './core';

const spirit=sprite('....k....','...kwk...','..kwwwk..','..wwwww..','.wwgggww.','kwgkgkgwk','kwgggggwk','.kwk.kwk.');
const game:Cartridge<Orbit>={
  slug:'bubble-orbit',title:'泡泡星湾',stages:bays.map(b=>b[0]),buttons:['吹泡','跳跃'],accent:'#ffb7dd',duo:true,bleed:true,
  create:o=>new Orbit(o.stage,o.players),status:arenaStatus,
  draw(c,r){
    rect(c,['#35315f','#453156','#4b3873','#236877','#3a405f','#221946'][r.stage],0,-500,320,1100);
    for(let i=0;i<140;i++)rect(c,i%2?'#9ee8ed':'#ffcc8f',i*87%320,i*101%500-143,1+i%2,2);
    disc(c,48,50,26,'#ffd4a9');disc(c,59,43,25,'#d091ac');
    for(let i=0;i<21;i++){
      const x=i*16,y=131-(i*37)%46;
      rect(c,'#291e46',x,y,16,90);rect(c,'#875484',x+3,y+6,3,21);rect(c,'#ffbf6a',x+9,y+3,2,4);
    }
    rect(c,'#266186',0,163,320,420);
    for(let i=0;i<40;i++)rect(c,'#68b6c7',i*71%320,169+i*23%140,10+i%17,2);
    platforms(c,r,['#8ffcd9','#447fa0','#a687ed']);
    for(const e of r.foes)spirit(c,e.x,e.y,{k:'#211f49',w:'#ff79af',g:'#feeb90'},2);
    for(const b of r.bubbles){
      const n=b.guest?12:6;
      for(let i=0;i<36;i++)rect(c,i<18?'#66ffec':'#ff9ffb',Math.round(b.x+Math.sin(i*.175)*n),Math.round(b.y+Math.cos(i*.175)*n),2,2);
      disc(c,b.x-n*.4,b.y-n*.55,2,'#ffffff');
    }
    partners(c,r,'#f15caf');
  },
};
export default game;
