import {A,B,Down,Up,axis,type Pad} from '@game-collection/arcade/input';
import {clamp,overlap,type Point} from '@game-collection/arcade/math';
import type {Round,Start} from '@game-collection/arcade/types';

export const basins=['干河谷','黑石滩','双松营','红土长坡','绿洲迷途','风眼营地'];
const vehicle=(x:number)=>({x,y:178,dx:0,dy:-1,hp:5,cool:0,wait:0,grace:0,boost:0});
type Camp=Point&{open:boolean;saved:boolean};
type Pulse=Point&{dx:number;dy:number;time:number;arc:boolean;hostile:boolean};
export class Rally implements Round{
  outcome:Round['outcome']='playing';sound:Round['sound'];score=0;tick=0;stage:number;
  crew:ReturnType<typeof vehicle>[];camps:Camp[];rocks:Point[];
  drones:(Point&{home:number;hp:number})[];shots:Pulse[]=[];blasts:(Point&{life:number})[]=[];
  parts:(Point&{fast:boolean})[]=[];
  constructor({stage,players}:Start){
    this.stage=stage;
    this.crew=players===1?[vehicle(152)]:[vehicle(136),vehicle(168)];
    const positions=[[0,3],[1,2],[0,2,3],[0,1,3],[0,1,2,3],[0,1,2,3,4]][stage];
    this.camps=positions.map(i=>({x:[35,268,35,268,152][i],y:[39,39,123,123,33][i],open:false,saved:false}));
    this.rocks=Array.from({length:stage+4},(_,i)=>({x:i%2?210:94,y:25+(i*23+stage*9)%112}));
    this.drones=Array.from({length:stage+2},(_,i)=>({home:48+i*37,x:48+i*37,y:68+i%3*35,hp:2}));
  }
  get rescued(){return this.camps.filter(c=>c.saved).length;}
  private blocked(p:Point){
    return this.rocks.some(r=>overlap(p,14,14,r,22,18))||this.camps.some(c=>!c.open&&overlap(p,14,14,c,22,18));
  }
  private drive(p:ReturnType<typeof vehicle>,pad:Pad){
    if(!p.hp)return;
    if(p.cool)p.cool--;if(p.wait)p.wait--;if(p.grace)p.grace--;if(p.boost)p.boost--;
    const dx=axis(pad.held),dy=axis(pad.held,Up,Down);
    if(dx||dy){
      const d=Math.hypot(dx,dy);p.dx=dx/d;p.dy=dy/d;
      const x=clamp(p.x+p.dx*1.75,9,295),y=clamp(p.y+p.dy*1.75,9,191);
      if(!this.blocked({x,y:p.y}))p.x=x;
      if(!this.blocked({x:p.x,y}))p.y=y;
    }
    if(!p.wait&&pad.held&B){
      this.shots.push({x:p.x,y:p.y,dx:p.dx*2,dy:p.dy*2,time:21,arc:true,hostile:false});
      p.wait=p.boost?28:53;this.sound='heavy';
    }
    if(!p.cool&&pad.held&A){
      this.shots.push({x:p.x,y:p.y,dx:p.dx*4,dy:p.dy*4,time:80,arc:false,hostile:false});
      p.cool=p.boost?5:10;this.sound='shot';
    }
    for(const c of this.camps)if(c.open&&!c.saved&&overlap(c,18,18,p,14,14)){
      c.saved=true;this.score+=300;this.sound='upgrade';this.parts.push({x:c.x,y:c.y,fast:this.rescued%2===1});
    }
    this.parts=this.parts.filter(d=>{
      if(!overlap(p,14,14,d,10,10))return true;
      if(d.fast)p.boost=250;else p.hp=Math.min(6,p.hp+2);return false;
    });
    if(p.y>161&&Math.abs(p.x-152)<42)for(const ally of this.crew)if(!ally.hp){
      ally.hp=2;ally.grace=100;ally.x=152;ally.y=178;
    }
  }
  step(pads:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;this.crew.forEach((p,i)=>this.drive(p,pads[i]));
    this.blasts=this.blasts.filter(b=>--b.life>0);
    this.drones.forEach((d,i)=>{
      d.x=d.home+Math.sin(this.tick*.025+i)*24;
      if((this.tick+i*41)%145===60){
        const p=this.crew[i%this.crew.length],a=Math.atan2(p.y-d.y,p.x-d.x);
        this.shots.push({x:d.x,y:d.y,dx:1.35*Math.cos(a),dy:1.35*Math.sin(a),time:185,arc:false,hostile:true});
      }
    });
    this.shots=this.shots.filter(s=>{
      s.x+=s.dx;s.y+=s.dy;s.time--;
      if(s.arc){
        if(s.time)return true;
        this.blasts.push({x:s.x,y:s.y,life:14});this.sound='blast';
        for(const c of this.camps)if(Math.hypot(c.x-s.x,c.y-s.y)<32)c.open=true;
        for(const d of this.drones)if(Math.hypot(d.x-s.x,d.y-s.y)<32)d.hp=0;
        return false;
      }
      if(!s.time||this.blocked(s))return false;
      if(s.hostile){
        const p=this.crew.find(p=>p.hp&&overlap(p,13,13,s,4,4));if(!p)return true;
        if(!p.grace){p.hp--;p.grace=90;this.sound='hurt';}
      }else{
        const hit=this.drones.find(d=>d.hp>0&&overlap(d,15,15,s,4,4));if(!hit)return true;
        hit.hp--;
      }
      return false;
    });
    this.drones=this.drones.filter(d=>{if(d.hp>0)return true;this.score+=80;return false;});
    if(!this.crew.some(p=>p.hp)||this.tick>=7200)this.outcome='lost';
    else if(this.rescued===this.camps.length&&this.crew.every(p=>p.hp&&p.y>161&&Math.abs(p.x-152)<42))this.outcome='won';
  }
}
