import {rect,text,type Context} from '@game-collection/arcade/display';
import {line} from '@game-collection/arcade/pixel';
import type {Cartridge} from '@game-collection/arcade/types';
import {Loom,gems} from './core';

const colors=['#332849','#fe9d60','#58e7cc','#da83ed','#72aaff','#ee5d85','#fadc64','#5ed593','#df97b7','#62d4ec'];
function facet(c:Context,x:number,y:number,hue:number,side=12){
  rect(c,colors[hue],x,y,side-1,side-1);rect(c,'#38153e60',x+1,y+side-4,side-2,3);
  rect(c,'#ffffff90',x+1,y+1,side-4,2);rect(c,'#ffffff38',x+1,y+2,2,side-6);
  rect(c,'#fff1b690',x+side-4,y+3,2,2);
}
const game:Cartridge<Loom>={
  title:'晶格织坊',slug:'gem-loom',width:204,height:218,accent:'#ffd47a',
  stages:['晨光窗','珊瑚湾','晴雨檐','锦鸟庭','万花筒','星河长廊'],buttons:['旋转','直落','暂存'],
  create:o=>new Loom(o),status:g=>[`消除 ${g.lines}/${g.goal}`,`连消 ${g.combo}`,`${g.score} 分`],
  draw(c,g){
    rect(c,'#392549',0,0,204,218);
    for(let y=-180;y<230;y+=22){line(c,0,y,204,y+204,'#59325a',2);line(c,204,y,0,y+204,'#59325a',2);}
    rect(c,'#fecc81',8,9,114,200);rect(c,'#221933',10,11,110,196);
    g.board.forEach((row,j)=>row.forEach((h,i)=>{
      if(h)facet(c,11+i*12,13+j*12,h);else rect(c,colors[0],11+i*12,13+j*12,11,11);
    }));
    for(const [i,k] of [g.queue[0],g.queue[1],g.stash].entries()){
      const y=17+i*61;
      rect(c,'#251b3c',130,y,66,54);
      text(c,['下一块','随后',g.locked?'已暂存':'暂存'][i],163,y+10,10,'#ffe6a2');
      if(k<0){text(c,'◇',163,y+34,17,'#735387');continue;}
      const shape=gems[k],cx=Math.max(...shape.map(p=>p.x))/2,cy=Math.max(...shape.map(p=>p.y))/2;
      for(const p of shape)facet(c,158+(p.x-cx)*10,y+29+(p.y-cy)*10,k+1,10);
    }
    const y=g.landing();
    for(const p of g.piece){
      const left=11+12*(g.x+p.x),top=13+12*(y+p.y);
      rect(c,colors[g.item+1],left,top,11,11);rect(c,'#332849',left+1,top+1,9,9);
    }
    for(const p of g.piece)facet(c,11+12*(g.x+p.x),13+12*(g.y+p.y),g.item+1);
    rect(c,'#20152f',130,201,66,5);rect(c,'#63e1cf',130,201,66*Math.min(1,g.lines/g.goal),5);
  },
};
export default game;
