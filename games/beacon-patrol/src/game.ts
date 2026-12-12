import {rect,text} from '@game-collection/arcade/display';
import {disc,sprite} from '@game-collection/arcade/pixel';
import type {Cartridge} from '@game-collection/arcade/types';
import {Beacon,cols,point,ports,tools} from './core';

const k='#17293a',w='#fff0c1',g='#ffbf48';
const tower=sprite('....k....','...krk...','..krrrk..','.kkkkkkk.','..kwgwk..','..kwgwk..','.kkkkkkk.','..kwwwk..','..krrrk..','..krrrk..','..kwwwk..','.kwwwwwk.','.krrrrrk.','kkkkkkkkk');
const game:Cartridge<Beacon>={
  slug:'beacon-patrol',title:'灯塔装甲队',stages:ports,duo:true,variants:['守灯塔','地图工坊'],buttons:['开火'],actions:r=>r.editing?['绘制','换笔','试守']:['开火'],width:272,height:240,accent:'#ffcb5b',
  create:options=>new Beacon(options),
  status:r=>r.editing?['地图工坊',tools[r.brush]]:[`灯塔 ${r.hp}`,`拦截 ${r.score/200}/${r.goal}`,`装甲 ${r.crew.map(p=>p.hp).join('·')}`],
  draw(c,r){
    const hues=['#58866f','#62748c','#657f82','#936767','#4f7885','#83614f'];
    rect(c,hues[r.stage],0,0,272,240);
    for(const [i,tile] of r.board.entries()){
      const x=i%cols*16,y=Math.floor(i/cols)*16;
      if(r.editing)rect(c,'#18334a30',x+1,y+1,15,15);
      if(tile===1){
        rect(c,'#5d3d3e',x,y,16,16);
        for(let j=0;j<3;j++){
          rect(c,'#f68b5e',x+1,y+5*j,15,4);rect(c,'#ffb875',x+1,y+5*j,15,1);
          rect(c,'#733d3b',x+4+7*(j%2),y+5*j,1,4);
        }
      }else if(tile===2){rect(c,k,x,y,16,16);rect(c,'#c1d0cc',x+1,y+1,14,13);rect(c,'#758793',x+3,y+3,10,10);rect(c,'#3c5266',x+5,y+4,6,1);}
      else if(tile===3){rect(c,'#2987a9',x,y,16,16);rect(c,'#74d8ef',x+Math.floor(r.tick/8)%8,y+5,7,1);rect(c,'#15598f',x+2,y+11,10,2);}
      else if(i%3===0){rect(c,'#fff18835',x+4,y+11,3,2);rect(c,'#1d485853',x+8,y+6,2,5);}
    }
    tower(c,136,230,{k,w,g,r:'#eb4d47'},1.4);
    for(const drop of r.chips){
      const {x,y}=point(drop.at);disc(c,x*16+8,y*16+8,6,k);text(c,['+','冰','速'][drop.kind],x*16+8,y*16+8,9,g);
    }
    for(const tank of [...r.crew,...r.foes]){
      if(!tank.hp)continue;
      const p=point(tank.at),x=p.x*16+8,y=p.y*16+8,d=tank.face;
      const color=r.crew.includes(tank)?tank.grace&&r.tick%8<4?w:tank===r.crew[0]?'#43f1e1':g:r.ice?'#96d7f6':tank.hp>1?'#cb8cfa':'#ff5353';
      rect(c,k,x-7,y-7,14,14);rect(c,color,x-6,y-6,12,12);
      for(const sign of [-1,1])for(let j=0;j<3;j++){
        if(d%2)rect(c,k,x-6+j*5,y+sign*5-1,2,3);
        else rect(c,k,x+sign*5-1,y-6+j*5,3,2);
      }
      disc(c,x,y,4,k);rect(c,color,x-2,y-2,5,5);
      rect(c,w,x-1,y-1,[3,10,3,-8][d],[-8,3,10,3][d]);
    }
    for(const s of r.rays){const {x,y}=point(s.at);disc(c,x*16+8,y*16+8,2,s.hostile?'#f44a54':w);}
    if(r.editing){
      const p=point(r.cursor),x=p.x*16,y=p.y*16;
      for(const off of [0,14]){rect(c,g,x,y+off,16,2);rect(c,g,x+off,y,2,16);}
    }
  },
};
export default game;
