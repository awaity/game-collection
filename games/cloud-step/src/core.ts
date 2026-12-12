import {B,C,axis,type Pad} from '@game-collection/arcade/input';
import {Passage} from '@game-collection/arcade/passage';

export class Tower extends Passage{
  wind=1;wall=false;kicks=0;dash=0;
  towers:number[]=[];
  constructor(stage:number){
    super(stage);this.end=780+stage*145;
    for(let x=155+stage*6;x<this.end-180;x+=255-stage*11){
      this.towers.push(x);this.ground.push({x,w:91,y:75});
      this.tokens.push({x:x+35,y:65,icon:'风'});this.add(x+70,75);
    }
    this.ground.push({x:0,y:152,w:this.end});this.add(this.end-74,152,true);
  }
  move(pad:Pad){
    const p=this.hero;
    if(this.wall&&pad.pressed&B&&!p.grounded){p.dy=-5.5;p.x-=5;this.kicks++;this.sound='click';}
    if(this.wind&&pad.pressed&C&&!this.dash){this.dash=12;this.wind--;this.grace=Math.max(this.grace,14);}
    if(this.dash)this.dash--;
    this.leap(pad,5.6,this.dash?4:2);
    this.wall=false;
    for(const x of this.towers){
      if(p.x<x-4||p.x>x+91||p.y+10<=75)continue;
      if(p.x<x+40){p.x=x-4;this.wall=axis(pad.held)>0;if(this.wall)p.dy=Math.min(1,p.dy);}
      else p.x=x+92;
    }
    this.slash(pad,32,p.grounded?2:4);
  }
  take(){this.wind++;}
  ready(){return !this.watch.some(w=>w.boss);}
  get exit(){return {x:this.end-20,y:142};}
}
