import {A,C,Up,Down,axis,type Pad} from '@game-collection/arcade/input';
import {clamp,overlap,type Point} from '@game-collection/arcade/math';
import {run,runner,type Runner} from '@game-collection/arcade/platformer';
import {routes,terrain,type Bot,type Chip} from './routes';
import type {Round} from '@game-collection/arcade/types';

const sequence = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','KeyB','KeyA'];
export function extraLives(keys: string[]) {
  return keys.length >= sequence.length && sequence.every((v,i)=>v===keys[keys.length-sequence.length+i]);
}

type Pilot=Runner & {lives:number; cooldown:number; grace:number;guard:boolean;fan:number;boost:number;pulse:number;walk:boolean};
type Machine=Point & {start:number; kind:Bot; hp:number; max:number; wait:number; flash:number; turn:number};
type Orb=Point & {dx:number;dy:number;hostile:boolean;age:number};
type Drop=Point & {type:Chip};

export class Tide implements Round {
  score=0;
  tick=0;
  cam=0;
  spawn=32;
  wave=0;
  sound:Round['sound'];
  pilots: Pilot[];
  sparks: Orb[] = [];
  bots: Machine[]=[];
  drops: Drop[]=[];
  bursts:(Point & {age:number})[]=[];
  route;
  floor;
  end:number;
  outcome: 'playing'|'won'|'lost'='playing';
  constructor(players=1,code=false,public stage=0){
    this.route=routes[stage];this.floor=terrain(this.route);this.end=this.route.road.length*80;
    this.pilots=Array.from({length:players},(_,i)=>({...runner(32+i*24,142),lives:code?30:4,cooldown:0,grace:0,guard:false,fan:0,boost:0,pulse:1,walk:false}));
    for(const [i,type] of this.route.supply){
      const x=i*80+40;
      const y=this.route.road[i]==='.'||i%2===0&&this.route.high[i]==='-'?98:140;
      this.drops.push({x,y,type});
    }
    for(const [i,kind] of this.route.patrol)this.addBot(kind,80*i+40);
    this.addBot('warden',this.end-78);
  }
  private addBot(kind:Bot,x:number){
    const hp=kind==='warden'?(12+3*this.stage)*(this.pilots.length===2?1.5:1):kind==='relay'?4:2;
    this.bots.push({kind,x,start:x,y:kind==='warden'?125:kind==='wing'?94:141,wait:55,hp:Math.ceil(hp),max:Math.ceil(hp),turn:0,flash:0});
  }
  private burst(p:Point){this.bursts.push({x:p.x,y:p.y,age:0});}
  private impact(b:Machine,amount:number){
    if(b.hp<=0)return;
    b.hp-=amount;b.flash=4;
    if(b.hp<=0){this.burst(b);this.score+=b.kind==='warden'?1500:100;this.sound='blast';}
  }
  private hurt(p:Pilot,fall=false){
    if(!p.lives || (!fall&&p.grace>0))return;
    if(p.guard)p.guard=false;
    else p.lives--;
    p.grace=96;this.burst(p);this.sound='hurt';
    if(fall)Object.assign(p,runner(this.spawn,142));
  }
  private shoot(p:Pilot,held:number){
    const yDir=axis(held,Up,Down);
    const angle=yDir*(axis(held)?Math.PI/4:Math.PI/2);
    for(const a of p.fan?[angle-.27,angle,angle+.27]:[angle]){
      this.sparks.push({x:p.x+p.face*7,y:p.y-1,dx:Math.cos(a)*p.face*5,dy:Math.sin(a)*5,hostile:false,age:0});
    }
    p.cooldown=p.boost?5:10;this.sound='shot';
  }
  private control(p:Pilot,pad:Pad){
    if(!p.lives)return;
    run(p,pad,this.floor.platforms,this.end,2,5.85);
    p.walk=!!axis(pad.held);
    for(const k of ['grace','boost','fan','cooldown'] as const)if(p[k])p[k]--;
    if(p.y>198){this.hurt(p,true);return;}
    if(p.grounded&&p.y===142&&this.route.road[Math.floor(p.x/80)]==='='&&p.x%80>=18&&p.x%80<=62)this.spawn=Math.max(this.spawn,p.x);
    if(pad.held&A&&!p.cooldown)this.shoot(p,pad.held);
    if(pad.pressed&C&&p.pulse>0){
      p.pulse--;this.wave=22;this.sound='heavy';
      this.sparks=this.sparks.filter(s=>!s.hostile);
      for(const b of this.bots)if(b.x>=this.cam&&b.x<=this.cam+320)this.impact(b,6);
    }
    this.drops=this.drops.filter(d=>{
      if(!overlap(p,15,20,d,14,13))return true;
      switch(d.type){
        case 'guard':p.guard=true;break;
        case 'fan':case 'boost':p[d.type]=420;break;
        case 'repair':p.lives++;break;
        case 'pulse':p.pulse++;break;
      }
      this.score+=50;this.sound='upgrade';return false;
    });
    for(const x of this.floor.coils)if(this.live(x)&&p.y>122&&Math.abs(x-p.x)<21)this.hurt(p);
  }
  live(x:number){return (this.tick+x)%144<82;}
  private patrol(b:Machine,live:Pilot[]){
    if(b.x>this.cam+336||b.x<this.cam-50||b.hp<=0)return;
    const boss=b.kind==='warden';
    if(b.flash)b.flash--;
    if(b.kind==='skate')b.x=b.start+Math.cos((this.tick+b.start)*.044)*32;
    if(b.kind==='wing'){
      b.y=93+27*Math.sin(this.tick*.05);b.x=b.start+Math.sin(this.tick*.026)*42;
    }
    if(boss)b.y=123+Math.sin(this.tick*.034)*(b.hp<b.max/2?18:6);
    for(const p of live)if(overlap(b,boss?34:18,boss?48:16,p,12,18))this.hurt(p);
    if(--b.wait>0||b.kind==='skate')return;
    const target=live.reduce((a,p)=>Math.abs(p.x-b.x)<Math.abs(a.x-b.x)?p:a);
    const mode=boss?this.route.pattern[b.turn++%this.route.pattern.length]:0;
    const angle=Math.atan2(target.y-b.y,target.x-b.x);
    const orb=(a:number,y=b.y,speed=1.4+this.stage*.08)=>{
      this.sparks.push({x:b.x,y,dx:speed*Math.cos(a),dy:speed*Math.sin(a),hostile:true,age:0});
    };
    if(mode===0)orb(angle);
    if(mode===1)for(const offset of [-.38,0,.38])orb(angle+offset);
    if(mode===2)for(const y of [104,142])orb(Math.PI,y,2.2);
    if(mode===3)for(let i=0;i<10;i++)orb(Math.PI*i/5,b.y,1.3);
    b.wait=boss?(b.hp<=b.max/2?39:57):95;
  }
  step(pads: Pad[]) {
    if(this.outcome!=='playing')return;
    this.tick++;if(this.wave)this.wave--;
    this.bursts=this.bursts.filter(b=>++b.age<16);
    this.pilots.forEach((p,i)=>this.control(p,pads[i]));
    const live=this.pilots.filter(p=>p.lives>0);
    if(!live.length){this.outcome='lost';return;}
    for(const p of live){
      if(this.bots.some(b=>b.kind==='warden'&&b.hp>0))p.x=Math.min(p.x,this.end-118);
    }
    this.cam=clamp(Math.max(...live.map(p=>p.x))-148,0,this.end-320);
    for(const p of live)if(p.x<this.cam+8){
      const lead=live.reduce((a,b)=>a.x>b.x?a:b);
      Object.assign(p,runner(lead.x,lead.y));p.grace=72;
    }
    for(const b of this.bots)this.patrol(b,live);
    this.sparks=this.sparks.filter(s=>{
      s.x+=s.dx;s.y+=s.dy;
      if(++s.age>180||s.x<this.cam-22||s.x>this.cam+340||s.y<0||s.y>192)return false;
      if(s.hostile){
        const hit=live.find(p=>p.lives&&!p.grace&&overlap(s,5,5,p,12,17));
        if(hit)this.hurt(hit);return !hit;
      }
      const hit=this.bots.find(b=>b.hp>0&&b.x<=this.cam+320&&overlap(s,6,4,b,b.kind==='warden'?34:18,b.kind==='warden'?48:18));
      if(hit)this.impact(hit,1);return !hit;
    });
    this.bots=this.bots.filter(b=>b.hp>0);
    if(!this.pilots.some(p=>p.lives))this.outcome='lost';
    else if(!this.bots.some(b=>b.kind==='warden')&&this.pilots.some(p=>p.lives&&p.x>=this.end-23)){
      this.outcome='won';this.score+=Math.max(0,1800-this.tick);
    }
  }
}
