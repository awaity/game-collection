import type {Cartridge} from '@game-collection/arcade/types';
import {arenaStatus} from '@game-collection/arcade/arena';
import {partners,platforms} from '@game-collection/arcade/arena-art';
import {rect} from '@game-collection/arcade/display';
import {sprite,line} from '@game-collection/arcade/pixel';
import {Parcel,depots} from './core';

const toy=sprite('..kggk..','..k..k..','.kkkkkk.','kbaaaabk','kakwwkak','kbbbbbbk','.kgkkgk.','kk.kk.kk');
const game:Cartridge<Parcel>={
  slug:'parcel-pals',title:'纸箱搭档',stages:depots.map(d=>d[0]),buttons:['搬投','跳跃'],accent:'#ffad67',duo:true,bleed:true,
  create:o=>new Parcel(o.stage,o.players),status:arenaStatus,
  draw(c,r){
    rect(c,['#83515e','#6b566b','#647671','#97645a','#7b5650','#4c4163'][r.stage],0,-500,320,1100);
    for(let y=-230;y<380;y+=68){
      rect(c,'#332b46',0,y,320,6);
      for(let x=10;x<320;x+=76){
        rect(c,'#503747',x,y+7,8,62);rect(c,'#f1a066',x+14,y+11,48,39);
        rect(c,'#ffcb8f',x+14,y+11,48,13);rect(c,'#694154',x+36,y+11,4,39);rect(c,'#694154',x+14,y+28,48,4);
        rect(c,'#453149',x+10,y+50,56,4);
      }
    }
    platforms(c,r,['#eee3c3','#694860','#df9358']);
    for(const f of r.foes)toy(c,f.x,f.y,{k:'#232041',b:'#535887',a:'#ea5361',g:'#ffc449',w:'#fcffe8'},2);
    partners(c,r,'#404a8b');
    for(const box of r.boxes){
      if(box.respawn)continue;
      const x=Math.round(box.x)-8,y=Math.round(box.y)-8;
      rect(c,'#462b3e',x,y,16,16);rect(c,'#eba555',x+2,y+2,12,12);
      line(c,x+2,y+2,x+12,y+12,'#97542d',2);line(c,x+2,y+12,x+12,y+2,'#ffe09a',2);
    }
  },
};
export default game;
