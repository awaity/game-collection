import {A,B,C,Up,Down,axis,type Pad} from './input';
import {clamp,type Point} from './math';
import type {Round,Start} from './types';

export type Style='harbor'|'club'|'spire'|'school'|'ring';
export const spirits=[
  {name:'风扇',reach:31,delay:14,power:2,color:'#48dfb0'},
  {name:'岩锤',reach:24,delay:20,power:4,color:'#ff9e48'},
  {name:'月杖',reach:43,delay:17,power:2,color:'#ba9ff9'},
  {name:'雷爪',reach:22,delay:8,power:1,color:'#ffd648'},
];
const person=(x:number,y:number,kind=0)=>({x,y,kind,hp:10,max:10,face:1,cool:0,stun:0,knock:0,hit:0,windup:0,guard:false,low:false,parry:0,combo:0,meter:0,gear:0,uses:0});
export type Fighter=ReturnType<typeof person>;
export const near=(a:Point,b:Point)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.7);
export class Bout implements Round{
  score=0;tick=0;stage:number;outcome:Round['outcome']='playing';sound:Round['sound'];
  crew:Fighter[];foes:Fighter[]=[];wave=0;waves:number;walk=0;banner=0;wonFlag=0;
  pickups:(Point&{gear:number})[]=[];saveData?:unknown;
  constructor(public style:Style,{stage,players,variant}:Start){
    this.stage=stage;
    this.waves=style==='ring'?1:style==='club'?Infinity:2+Math.floor(stage/3);
    this.crew=Array.from({length:players},(_,i)=>person(46+i*21,128+i*20,(variant+i)%4));
    this.spawn();
  }
  private spawn(){
    this.wave++;this.banner=48;
    const duel=this.style==='ring',count=duel?1:2+(this.stage%3===2?1:0)+(this.crew.length-1);
    for(let i=0;i<count;i++){
      const elite=i===0&&this.wave===this.waves;
      const f=person(246+i*17,duel?128:103+(i*31+this.wave*19)%63,elite?2:i%2);
      f.hp=f.max=duel?20+this.stage*4:elite?10+this.stage:4+this.stage%3;
      f.face=-1;f.cool=28+i*13;this.foes.push(f);
    }
  }
  private advance(f:Fighter){
    if(f.cool)f.cool--;if(f.hit)f.hit--;if(f.stun)f.stun--;if(f.parry)f.parry--;
    f.x=clamp(f.x+f.knock,12,308);f.knock*=.79;
  }
  private impact(f:Fighter,direction:number,damage:number,force:number){
    f.hp=Math.max(0,f.hp-damage);f.knock=direction*force;f.stun=9;f.windup=0;
    this.sound='heavy';
  }
  protected skill(p:Fighter,pad:Pad){
    if(!(pad.pressed&C))return;
    if(this.style==='harbor'){
      const item=this.pickups.find(d=>near(d,p)<32);
      if(item){p.gear=item.gear;p.uses=8;this.pickups.splice(this.pickups.indexOf(item),1);this.sound='upgrade';}
    }
    if(this.style==='spire'&&p.meter===5){
      this.foes.forEach(f=>{if(near(p,f)<95)this.impact(f,Math.sign(f.x-p.x),5,10);});p.meter=0;this.sound='blast';
    }
    if(this.style==='club'&&!p.cool){p.x=clamp(p.x+p.face*48,12,308);p.cool=16;p.stun=3;}
  }
  protected moves(){return {spin:false,shoulder:false};}
  private fight(p:Fighter,pad:Pad){
    if(!p.hp||p.stun)return;
    const {held}=pad,duel=this.style==='ring';
    p.guard=duel&&!!(held&C);
    if(p.guard)return;
    const dx=axis(held),dy=duel?0:axis(held,Up,Down);
    p.face=dx||p.face;p.x=clamp(p.x+dx*1.85,12,308);p.y=clamp(p.y+dy*1.2,97,167);
    this.skill(p,pad);
    if(p.cool||!(held&(A|B)))return;
    const heavy=!!(held&B),spirit=this.style==='spire'?spirits[p.kind]:undefined;
    const {spin,shoulder}=this.moves();
    if(shoulder&&heavy)p.x=clamp(p.x+13*p.face,12,308);
    const reach=(spirit?.reach??28)+(heavy?6:0)+(p.gear===1?19:0);
    p.hit=9;p.low=heavy;p.cool=(spirit?.delay??13)+(heavy?10:0);
    p.combo=(p.combo+1)%3;this.sound='shot';
    for(const f of this.foes){
      const d=(f.x-p.x)*p.face,area=heavy&&(spin||spirit===spirits[0]);
      if(d<(area?-reach:-5)||d>reach||Math.abs(f.y-p.y)>(area?38:16))continue;
      if(duel&&f.guard&&f.low===heavy&&!p.parry){this.sound='click';continue;}
      const damage=(spirit?.power??2)+(heavy?2:0)+(p.combo===0?1:0)+(p.gear===2?2:0)+(p.parry?4:0);
      this.impact(f,d>0?p.face:-p.face,damage,heavy?9:2);
      this.score+=25;p.meter=Math.min(5,p.meter+1);p.parry=0;
    }
    if(p.uses&&!--p.uses)p.gear=0;
  }
  private rival(f:Fighter,live:Fighter[]){
    if(!f.hp||f.stun)return;
    const duel=this.style==='ring';
    f.guard=duel&&!f.windup&&this.tick%120<88;f.low=Math.floor(this.tick/60)%2===0;
    const p=live.reduce((a,b)=>near(a,f)<near(b,f)?a:b);
    const target=this.style==='club'&&near(f,p)>44?{x:160,y:132}:p;
    const dx=target.x-f.x,dy=target.y-f.y;
    f.face=Math.sign(dx)||f.face;
    if(f.windup){
      if(!--f.windup){
        f.hit=9;f.cool=duel?36:63;
        if(near(f,p)<36){
          if(p.guard){p.parry=34;this.sound='upgrade';}
          else{this.impact(p,f.face,duel?2:1,4);this.sound='hurt';}
        }
      }
      return;
    }
    if(Math.abs(dx)>17||target!==p)f.x+=clamp(dx,-1,1)*(.72+this.stage*.055);
    f.y+=clamp(dy,-.77,.77);
    if(near(f,p)<27&&!f.cool)f.windup=duel?24-this.stage*2:22;
  }
  protected reward(f:Fighter){
    if(this.style==='harbor')this.pickups.push({x:f.x,y:f.y,gear:(this.wave%2)+1});
  }
  step(pads:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;if(this.banner)this.banner--;
    for(const p of [...this.crew,...this.foes])this.advance(p);
    this.crew.forEach((p,i)=>this.fight(p,pads[i]));
    const live=this.crew.filter(p=>p.hp);
    for(const f of this.foes)this.rival(f,live);
    this.foes=this.foes.filter(f=>{if(f.hp)return true;this.score+=150;this.reward(f);return false;});
    if(this.style==='club'){
      const capture=(f:Fighter)=>f.hp&&near(f,{x:160,y:132})<37;
      if(this.crew.some(capture)&&!this.foes.some(capture))this.wonFlag++;
      if(this.wonFlag>=300+this.stage*80)this.outcome='won';
    }
    if(!this.crew.some(p=>p.hp)||this.tick>5400)this.outcome='lost';
    if(!this.foes.length&&this.outcome==='playing'){
      if(this.wave>=this.waves)this.outcome='won';
      else if(++this.walk>=75){this.walk=0;this.spawn();}
    }
  }
}
