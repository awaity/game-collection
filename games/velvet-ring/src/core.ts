import {A,B,axis,type Pad} from '@game-collection/arcade/input';
import {clamp} from '@game-collection/arcade/math';
import {land} from '@game-collection/arcade/platformer';
import type {Round,Start} from '@game-collection/arcade/types';
export const acts=['金鬃开场','钢索舞会','弹床星光','飞跃彩带','空中节拍','谢幕巡演'];
const courses=['rrrRr','wtwwtw','ttrttt','rRRtrrRt','wttwRwtw','rwtRwwtRrwt'];
export type Trick={x:number;kind:string;passed:boolean;star:boolean};
export class Circus implements Round{
  outcome:Round['outcome']='playing';sound:Round['sound'];
  stage:number;tick=0;score=0;hp=3;stars=0;balance=0;focus=70;combo=0;
  hero={x:0,y:0,dy:0};course:Trick[];end:number;bounce=0;
  constructor({stage}:Start){
    this.stage=stage;
    let distance=30;
    this.course=[...courses[stage]].map((kind,i)=>({
      x:distance+=155+(i*23+stage*7)%50,kind,passed:false,star:false,
    }));
    this.end=distance+136;
  }
  get next(){return this.course.find(t=>!t.passed);}
  get wire(){return this.next?.kind==='w';}
  step([{held,pressed}]:Pad[]){
    if(this.outcome!=='playing')return;
    const p=this.hero,d=axis(held);this.tick++;
    const speed=2+this.stage*.09+(this.wire?0:d*.55);
    if(this.wire){
      const lean=Math.sign(this.balance||1)*.009+Math.sin(this.tick*.037)*.011;
      this.balance+=lean+d*.031;
      if(held&A&&this.focus>0){this.focus--;this.balance*=.75;}
      if(Math.abs(this.balance)>1){this.balance=0;this.hurt();}
    }else this.balance=0;
    if(pressed&B&&p.y===0){p.dy=-5.4;this.sound='click';}
    const trick=this.next;
    p.x+=speed;
    if(this.bounce)this.bounce--;
    if(trick?.kind==='t'&&Math.abs(trick.x-54-p.x)<12&&p.y===0){
      p.dy=-7.3;this.bounce=15;this.sound='upgrade';
    }
    land(p,[{x:0,y:0,w:this.end+10}],0,.285);
    if(trick){
      const offset=trick.x-p.x;
      const peak=trick.kind==='t'?82:41;
      if(!trick.star&&Math.abs(offset)<13&&Math.abs(p.y+peak)<13){
        trick.star=true;this.stars++;this.score+=75;this.focus=clamp(this.focus+35,0,120);this.sound='upgrade';
      }
      if(offset<=0){
        trick.passed=true;
        const low=trick.kind==='t'?63:trick.kind==='R'?39:trick.kind==='w'?23:26;
        if(-p.y<low||trick.kind==='R'&&-p.y>52)this.hurt();
        else{this.combo++;this.score+=80+this.combo*20;}
      }
    }
    if(this.hp<=0)this.outcome='lost';else if(p.x>=this.end)this.outcome='won';
  }
  private hurt(){this.hp--;this.combo=0;this.sound='hurt';}
}
