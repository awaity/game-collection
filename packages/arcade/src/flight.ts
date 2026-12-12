import {A,Down,Up,axis,type Pad} from './input';
import {clamp,overlap,type Point} from './math';
import type {Round} from './types';

type Unit=Point&{hp:number;max:number;start:number;mode:number;age:number;leader:boolean;boss:boolean;cool:number};
type Bolt=Point&{dx:number;dy:number;enemy:boolean};
export type Bonus='repair'|'split'|'roll'|'core';
export abstract class Flight implements Round{
  score=0;outcome:Round['outcome']='playing';sound:Round['sound'];
  tick=0;wave=0;hp=5;grace=0;reload=0;bossSent=false;
  hero={x:100,y:235};units:Unit[]=[];shots:Bolt[]=[];loot:(Point&{kind:Bonus})[]=[];
  flash:(Point&{t:number})[]=[];
  abstract schedule:number[];
  constructor(public stage:number){}
  abstract controls(input:Pad):void;
  abstract volley():void;
  abstract bonus(kind:Bonus):void;
  abstract reward(unit:Unit):Bonus|undefined;
  abstract barrage(unit:Unit):void;
  fire(p:Point,dx=0,dy=-5,enemy=false){this.shots.push({x:p.x,y:p.y,dx,dy,enemy});}
  private formation(){
    const mode=this.schedule[this.wave++];
    this.bossSent=mode===undefined;
    const count=this.bossSent?1:mode===2?7:5;
    for(let i=0;i<count;i++){
      const boss=this.bossSent,leader=i===Math.floor(count/2);
      const x=boss?100:mode===1?(this.wave%2?54:146):100+(i-(count-1)/2)*24;
      const y=boss?-32:14-(mode===1?i*24:mode===2?(i%2)*30:Math.abs(i-2)*16);
      const hp=boss?44+this.stage*8:leader?4:2;
      this.units.push({x,y,hp,max:hp,start:x,mode:mode??3,age:0,leader,boss,cool:38+i*12});
    }
  }
  private hurt(){
    if(this.grace)return;
    this.hp--;this.grace=98;this.sound='hurt';
  }
  private updateUnit(u:Unit){
    u.age++;
    if(u.boss){
      u.y=Math.min(42,u.y+1);u.x=100+64*Math.sin(u.age*.022);
    }else{
      u.y+=.85+this.stage*.052;
      u.x=u.mode===2?100+(u.start-100)*Math.cos(u.age*.022):u.start+Math.sin(u.age*.035)*(u.mode===1?36:24);
    }
    if(--u.cool<=0&&u.y>5&&u.y<this.hero.y-12){
      if(u.boss)this.barrage(u);
      else{
        const a=Math.atan2(this.hero.y-u.y,this.hero.x-u.x);
        this.fire(u,Math.cos(a)*1.33,Math.sin(a)*1.33,true);u.cool=180;
      }
    }
    if(overlap(u,u.boss?40:12,u.boss?22:11,this.hero,9,10))this.hurt();
  }
  step([input]:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;if(this.grace)this.grace--;if(this.reload)this.reload--;
    const p=this.hero;
    p.x=clamp(p.x+axis(input.held)*2.25,10,190);
    p.y=clamp(p.y+axis(input.held,Up,Down)*2.25,60,266);
    this.controls(input);
    if(input.held&A&&!this.reload){this.volley();this.reload=8;this.sound='shot';}
    if(!this.bossSent&&(this.tick-1)%(205-this.stage*6)===0)this.formation();
    for(const u of this.units)this.updateUnit(u);
    this.flash=this.flash.filter(e=>--e.t>0);
    this.shots=this.shots.filter(b=>{
      b.x+=b.dx;b.y+=b.dy;
      if(b.x<0||b.x>200||b.y<0||b.y>280)return false;
      if(b.enemy){if(!overlap(b,4,4,p,8,8))return true;this.hurt();return false;}
      const u=this.units.find(u=>u.hp&&u.y>0&&overlap(u,u.boss?43:16,u.boss?26:14,b,3,6));
      if(!u)return true;
      if(--u.hp===0){
        this.score+=u.boss?1500:u.leader?200:80;this.sound='blast';this.flash.push({x:u.x,y:u.y,t:14});
        if(u.boss)this.outcome='won';
        else{const kind=this.reward(u);if(kind)this.loot.push({x:u.x,y:u.y,kind});}
      }
      return false;
    });
    this.units=this.units.filter(u=>u.hp>0&&u.y<300);
    this.loot=this.loot.filter(d=>{
      d.y+=1.4;
      if(d.kind==='core')d.x+=clamp(p.x-d.x,-1.6,1.6);
      if(!overlap(p,18,18,d,13,13))return d.y<290;
      if(d.kind==='repair')this.hp=Math.min(6,this.hp+1);else this.bonus(d.kind);
      this.score+=120;this.sound='upgrade';return false;
    });
    if(this.hp<=0)this.outcome='lost';
  }
}
