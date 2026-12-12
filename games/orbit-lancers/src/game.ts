import {rect} from '@game-collection/arcade/display';
import {skyUnits} from '@game-collection/arcade/flight-art';
import {disc,sprite} from '@game-collection/arcade/pixel';
import type {Cartridge} from '@game-collection/arcade/types';
import {Orbit} from './core';
const craft=sprite('.....g.....','.....g.....','....gwg....','.g..gwg..g.','.g.gwawg.g.','gagwavawgag','gwwavvvawwg','gvaav.vaavg','va..a.a..av');
const game:Cartridge<Orbit>={
  title:'光翼星环',slug:'orbit-lancers',width:200,height:280,accent:'#76ffdf',
  stages:['辉光门','碎星带','赤金环','相位海','银心塔','双子极点'],buttons:['连射','变阵','脉冲'],
  create:o=>new Orbit(o.stage),status:r=>[`耐久 ${r.hp}`,`${r.focus?'集束':'环绕'} ${r.count}`,`脉冲 ${r.charge}`],
  draw(c,r){
    rect(c,'#1c173c',0,0,200,280);
    const y=(r.tick*.18)%475-52;
    disc(c,58,y+40,56,['#742f8b','#2e5a96','#813851','#295159','#3453a0','#764970'][r.stage]);
    disc(c,74,y+56,48,'#291f4a');
    for(let i=0;i<180;i++){
      const t=i*.035;rect(c,'#da92dd77',58+80*Math.cos(t),y+40+23*Math.sin(t)+26*Math.cos(t),3,3);
    }
    for(let i=0;i<85;i++)rect(c,i%3?'#be7de2':'#9dbde9',i*69%200,(i*133+r.tick*(.45+i%3*.6))%280,1,i%3+1);
    skyUnits(c,r,true);
    const {x,y:cy}=r.hero;
    if(r.pulse)for(let i=0;i<120;i++)rect(c,'#c0ffff',x+Math.cos(i*.053)*(24-r.pulse)*6,cy+Math.sin(i*.053)*(24-r.pulse)*6,4,3);
    for(const p of r.drones()){disc(c,p.x,p.y,5,'#935fff');disc(c,p.x,p.y,3,'#77f7ff');}
    for(const dx of [-5,4])rect(c,'#5ec9ea',x+dx,cy+7,2,5+r.tick%5);
    craft(c,x,cy,{w:'#fff8cf',a:'#67edfa',v:'#8152c9',g:r.grace?'#f97677':'#ffbf36'},2);
  },
};
export default game;
