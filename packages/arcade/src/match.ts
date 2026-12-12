import {A,B,C,Down,Up,axis,type Pad} from './input';
import {clamp,overlap,type Point} from './math';
import type {Round,Start} from './types';

const formation=()=>[[68,106],[123,148],[217,82],[266,139]].map(([x,y])=>({x,y,stun:0,cool:0}));
export type Athlete=ReturnType<typeof formation>[number];
export type Try={target:Point;ticks:number;value:number;high:number;power:boolean};
type Launch=Try&{from:Point;time:number;pass:number;side:number};
export abstract class Match implements Round{
  score=0;tick=0;outcome:Round['outcome']='playing';sound:Round['sound'];
  stage:number;players:number;owner=0;energy=0;lock=0;message='';banner=0;
  home=0;away=0;team=formation();ball={x:75,y:106,z:0};shot?:Launch;
  abstract goal:number;
  abstract attempt(p:Athlete,side:number,power:boolean):Try;
  abstract scored(s:Try):boolean;
  constructor({stage,players}:Start){this.stage=stage;this.players=players;}
  private take(index:number){
    this.owner=index;this.shot=undefined;this.lock=32;this.sound='click';
  }
  private send(i:number,pass:boolean,power:boolean){
    const p=this.team[i],side=i<2?1:-1;
    const target=this.team[i^1];
    if(power)this.energy=0;
    if(pass&&side===1)this.energy=clamp(this.energy+25,0,100);
    const attempt=pass?{target,ticks:20,value:0,high:10,power:false}:this.attempt(p,side,power);
    this.shot={...attempt,time:0,side,pass:pass?i^1:-1,from:{x:p.x,y:p.y}};
    this.sound=power?'upgrade':'shot';
  }
  private flight(s:Launch){
    const t=++s.time/s.ticks;
    this.ball={x:s.from.x+(s.target.x-s.from.x)*t,y:s.from.y+(s.target.y-s.from.y)*t,z:4*s.high*t*(1-t)};
    for(const [i,p] of this.team.entries()){
      if(p.stun||(i<2)===(s.side>0)||this.ball.z>13||!overlap(p,13,14,this.ball,7,7))continue;
      if(s.power){p.x=clamp(p.x+s.side*35,16,304);p.stun=65;this.sound='blast';}
      else{this.take(i);return;}
    }
    if(t<1)return;
    if(s.pass>=0){this.take(s.pass);return;}
    if(!this.scored(s)){this.take(s.side===1?3:0);this.message='偏出';this.banner=28;return;}
    if(s.side===1){this.home+=s.value;this.score+=s.value*150+(s.power?100:0);}
    else this.away+=s.value;
    this.message=(s.side===1?'我方':'对方')+` +${s.value}`;this.banner=58;
    this.team=formation();this.take(s.side===1?2:0);this.sound=s.side===1?'upgrade':'hurt';
  }
  private cpu(p:Athlete,i:number):Pad{
    const attack=i===this.owner,side=i<2?1:-1;
    const q=this.team[this.owner],support=(i<2)===(this.owner<2);
    const x=attack?(side>0?270:50):support?q.x+60*side:i%2?160-side*110:q.x;
    const y=attack?106:support?145:i%2?clamp(q.y,85,125):q.y;
    const near=Math.hypot(p.x-q.x,p.y-q.y)<16;
    const action=attack?Math.abs(p.x-x)<14&&Math.abs(p.y-y)<17:near&&!support&&!this.lock;
    const held=(Math.abs(x-p.x)>2?x>p.x?2:1:0)|(Math.abs(y-p.y)>2?y>p.y?8:4:0);
    return {held,pressed:action?A:0};
  }
  step(pads:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;if(this.lock)this.lock--;if(this.banner)this.banner--;
    if(this.owner<2&&!this.shot)this.energy=Math.min(100,this.energy+1);
    for(const [i,p] of this.team.entries()){
      if(p.stun){p.stun--;continue;}
      if(p.cool)p.cool--;
      const pad=i<this.players?pads[i]:this.cpu(p,i);
      const v=i<this.players?1.9:1.07+this.stage*.085;
      p.x=clamp(p.x+v*axis(pad.held),17,303);p.y=clamp(p.y+v*axis(pad.held,Up,Down),43,169);
      if(this.shot)continue;
      if(i===this.owner){
        this.ball={x:p.x+(i<2?7:-7),y:p.y,z:0};
        if(pad.pressed&B)this.send(i,true,false);
        else if(pad.pressed&C&&i<2&&this.energy>=100)this.send(i,false,true);
        else if(pad.pressed&A)this.send(i,false,false);
      }else if((i<2)!==(this.owner<2)&&!p.cool&&!this.lock&&pad.pressed&A){
        p.cool=24;const carrier=this.team[this.owner];
        if(overlap(p,23,23,carrier,17,17)){carrier.stun=21;this.take(i);}
      }
    }
    if(this.shot)this.flight(this.shot);
    if(this.home>=this.goal)this.outcome='won';
    else if(this.away>=this.goal||this.tick>=5400)this.outcome='lost';
  }
}
