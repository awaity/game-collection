import {rect} from '@game-collection/arcade/display';
import {disc,sprite} from '@game-collection/arcade/pixel';
import {scout} from '@game-collection/arcade/outdoors';
import type {Cartridge} from '@game-collection/arcade/types';
import {Mine,mines,cols,rows,lift} from './core';
const X=(n:number)=>n%cols*16+8,Y=(n:number)=>Math.floor(n/cols)*16+8;
const bug=sprite('p.......p','.p.....p.','..ppppp..','.pwwpwwp.','pwwkpkwwp','ppppppppp','.pkpkpkp.','p..p.p..p');
const game:Cartridge<Mine>={
  slug:'ore-trails',title:'矿灯寻金',stages:mines,buttons:['左挖','右挖'],accent:'#ffce54',width:272,height:192,
  create:o=>new Mine(o),status:g=>[`体力 ${g.hearts}`,g.gold.size?`余金 ${g.gold.size}`:'升降台开启',`${Math.ceil((9000-g.tick)/60)} 秒`],
  draw(c,g){
    rect(c,['#282338','#263546','#2c4346','#482738','#352c53','#23324a'][g.stage],0,0,272,192);
    for(let i=0;i<cols*rows;i++){
      const x=X(i),y=Y(i);
      if(g.solid(i)){
        rect(c,'#9c5041',x-8,y-8,16,15);rect(c,'#db8a50',x-7,y-7,14,10);
        rect(c,'#ffd079',x-8,y-8,16,2);rect(c,'#b66441',x-6+i%7,y,6,2);
      }else if(g.ladders.has(i)){
        for(const dx of [-6,4])rect(c,'#ffe391',x+dx,y-8,2,16);
        for(const dy of [-5,2])rect(c,'#e8ad66',x-4,y+dy,8,2);
      }else if(g.holes.has(i)){
        const time=g.holes.get(i)!;
        if(time<40&&time%8<4)rect(c,'#ef845c',x-8,y+3,16,3);
      }else if(i%5===2)rect(c,'#ffffff22',x+2,y,3,2);
    }
    const x=X(lift);rect(c,g.gold.size?'#905994':'#43e2ba',x-8,0,16,16);rect(c,'#1b2635',x-5,4,10,12);
    for(const i of g.gold){
      const x=X(i),y=Y(i)+Math.sin((g.tick+i)/11);
      disc(c,x,y,6,'#b96631');disc(c,x,y-1,5,'#ffca3d');rect(c,'#fffbc4',x-2,y-4,3,6);
    }
    for(const b of g.bugs)bug(c,X(b.at),Y(b.at),{p:b.trapped?'#77bdfa':'#f35273',w:'#fff8ce',k:'#20112f'},1.6);
    if(!g.grace||g.tick%6<4)scout(c,X(g.at),Y(g.at)-2,g.tick,1,['#ffd44a','#fe613f','#5adbd2'],1.1);
  },
};
export default game;
