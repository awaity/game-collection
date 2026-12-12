import {A,B,axis,type Pad} from '@game-collection/arcade/input';
import {clamp,overlap} from '@game-collection/arcade/math';
import {land,runner,type Ledge} from '@game-collection/arcade/platformer';
import type {Round,Start} from '@game-collection/arcade/types';

export const peaks=['初鸣岭','月牙崖','星碎坡','横风关','茶雪涧','长钟雪顶'];
export const floor=(i:number)=>188-i*44;
const routes=[[4,8,3,7],[7,3,10,6,2],[8,11,4,8,2,6],[5,9,4,10,6,8,3],[8,3,6,2,10,4,7,3],[3,10,4,8,6,11,7,2,9]];
export class Climb implements Round{
  outcome:Round['outcome']='playing';sound:Round['sound'];
  score=0;tick=0;hp=4;grace=0;swing=0;stage:number;peak=0;facing=1;
  hero=runner(120,floor(0)-9);
  layers:{y:number;gap:number;open:boolean;patrol:number;tea:number}[];
  walkable:Ledge[]=[];
  constructor({stage}:Start){
    this.stage=stage;
    this.layers=routes[stage].map((n,i)=>({gap:n*16+8,y:floor(i+1),open:false,
      patrol:i<routes[stage].length-1&&(i+stage)%3!==0?34+20*i:0,tea:i%3===1?216:0}));
    this.rebuild();
  }
  private rebuild(){
    this.walkable=[{x:0,y:floor(0),w:240}];
    for(const l of this.layers){
      if(l.open)this.walkable.push({x:0,w:l.gap-8,y:l.y},{x:l.gap+8,w:232-l.gap,y:l.y});
      else this.walkable.push({x:0,w:240,y:l.y});
    }
  }
  get wind(){return this.stage<3?0:Math.sin(this.tick/55)*.42;}
  get summit(){return this.layers[this.layers.length-1].gap<120?208:32;}
  step([{held,pressed}]:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;if(this.grace)this.grace--;if(this.swing)this.swing--;
    const p=this.hero;
    const dx=axis(held);this.facing=dx||this.facing;
    if(!this.swing&&held&A){
      this.swing=14;
      for(const l of this.layers){
        if(!l.open&&p.y-l.y>6&&p.y-l.y<=37&&Math.abs(l.gap-p.x)<12){
          l.open=true;this.rebuild();this.score+=50;this.sound='blast';
        }
        if(l.patrol&&Math.abs(p.y+9-l.y)<12&&Math.abs(l.patrol-p.x)<24){l.patrol=0;this.score+=90;this.sound='heavy';}
      }
    }
    if(p.grounded&&pressed&B){p.dy=-5.65;this.sound='click';}
    p.x=clamp(p.x+dx*2+(p.grounded?0:this.wind),8,232);
    const before=p.y;
    p.grounded=!!land(p,this.walkable,9);
    for(const [i,l] of this.layers.entries()){
      if(p.dy<0&&before-8>=l.y&&p.y-8<l.y&&(!l.open||Math.abs(l.gap-p.x)>8)){
        p.y=l.y+8;p.dy=0;
      }
      if(l.patrol){
        l.patrol=120+Math.sin(this.tick*(.016+this.stage*.001)+i*2)*104;
        if(!this.grace&&overlap(p,10,13,{x:l.patrol,y:l.y-6},12,11)){
          this.hp--;this.grace=96;this.sound='hurt';
        }
      }
      if(l.tea&&Math.abs(p.x-l.tea)<10&&Math.abs(p.y+9-l.y)<12){
        l.tea=0;this.hp=Math.min(5,this.hp+1);this.sound='upgrade';this.score+=100;
      }
      if(p.grounded&&l.y===p.y+9&&i+1>this.peak){this.peak=i+1;this.score+=100;}
    }
    if(this.hp<=0||this.tick>=7200)this.outcome='lost';
    else if(p.grounded&&p.y+9===floor(this.layers.length)&&Math.abs(p.x-this.summit)<13){this.outcome='won';this.score+=this.hp*100;}
  }
}
