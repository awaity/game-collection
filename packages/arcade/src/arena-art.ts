import {rect,text,type Context} from './display';
import {scout} from './outdoors';
import {disc} from './pixel';
import type {Arena} from './arena';

export function platforms(c:Context,r:Arena,colors:string[]){
  for(const l of r.ledges){
    rect(c,'#142345',l.x,l.y,l.w,10);rect(c,colors[0],l.x,l.y,l.w,3);rect(c,colors[1],l.x,l.y+3,l.w,4);
    for(let x=l.x+8;x<l.x+l.w-5;x+=18)rect(c,colors[2],x,l.y+5,6,2);
  }
  for(const d of r.prizes){
    disc(c,d.x,d.y,7,'#1f1d3a');disc(c,d.x,d.y,6,'#ffd36e');text(c,['+','速','盾'][d.kind],d.x,d.y,9,'#2f1737');
  }
}
export function partners(c:Context,r:Arena,uniform:string){
  r.kids.forEach((kid,i)=>{
    if(kid.lives===0)return;
    const color=i?'#ff9956':'#38ebd1';
    scout(c,Math.round(kid.x),Math.round(kid.y),kid.grounded?0:r.tick,kid.face,[kid.grace&&r.tick%8<4?'#ffffff':color,uniform,color]);
    if(r.kids.length===2){rect(c,'#112338',kid.x-6,kid.y-18,12,8);text(c,`${i+1}P`,kid.x,kid.y-14,7,color);}
  });
}
