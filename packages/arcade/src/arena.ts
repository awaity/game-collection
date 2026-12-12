import {run,runner,type Ledge,type Runner} from './platformer';
import type {Point} from './math';
import {overlap} from './math';
import type {Round} from './types';
import type {Pad} from './input';

export interface Kid extends Runner {lives:number;grace:number;cool:number;boost:number}
export interface Critter extends Point {home:Ledge;dx:number;stun:number}
export type ArenaMap=[string,number[],number[]];

// Each extra floor leaves a gap on alternating sides. Signed widths select
// the anchored side, so falls and chains depend on the authored route.
export abstract class Arena implements Round {
  score=0;tick=0;outcome:Round['outcome']='playing';sound:Round['sound'];
  kids:Kid[];foes:Critter[]=[];ledges:Ledge[]=[{x:0,y:176,w:320}];
  prizes:(Point & {kind:number})[]=[];
  constructor(public stage:number,players:number,map:ArenaMap){
    this.kids=Array.from({length:players},(_,i)=>({...runner(25+i*32,166),lives:4,grace:0,cool:0,boost:0}));
    map[1].forEach((w,i)=>this.ledges.push({x:w>0?0:320+w,y:134-i*42,w:Math.abs(w)}));
    map[2].forEach((level,i)=>{
      const home=this.ledges[level],x=home.x+home.w*((i%3+2)/5);
      this.foes.push({x,y:home.y-9,home,dx:(i%2?1:-1)*(.48+.055*stage),stun:0});
    });
  }
  protected move(k:Kid,pad:Pad){
    if(!k.lives)return;
    if(k.grace)k.grace--;if(k.cool)k.cool--;if(k.boost)k.boost--;
    run(k,pad,this.ledges,320,k.boost?2.3:1.85,5.55);
    this.prizes=this.prizes.filter(drop=>{
      if(!overlap(k,12,19,drop,12,12))return true;
      if(drop.kind===1)k.boost=330;
      else if(drop.kind===2)k.grace=300;
      else k.lives++;
      this.score+=50;this.sound='upgrade';return false;
    });
  }
  protected hit(f:Critter,bonus=0){
    if(!this.foes.includes(f))return;
    this.foes.splice(this.foes.indexOf(f),1);this.score+=150+bonus;this.sound='blast';
    const floor=[...this.ledges].reverse().find(l=>l.y>=f.y&&f.x>=l.x&&f.x<=l.x+l.w)??this.ledges[0];
    this.prizes.push({x:f.x,y:floor.y-10,kind:this.foes.length%3});
  }
  protected update(){
    for(const f of this.foes){
      if(f.stun>0){f.stun--;continue;}
      f.x+=f.dx;
      if(f.x<f.home.x+10||f.x>f.home.x+f.home.w-10)f.dx=-f.dx;
      for(const k of this.kids)if(k.lives&&!k.grace&&overlap(k,12,17,f,16,16)){
        k.grace=112;k.lives--;this.sound='hurt';
      }
    }
    if(!this.kids.some(k=>k.lives)||++this.tick>=60*150)this.outcome='lost';
    else if(!this.foes.length){this.outcome='won';this.score+=Math.ceil((9000-this.tick)/10);}
  }
  abstract step(pads:Pad[]):void;
}
export function arenaStatus(r:Arena){return [...r.kids.map((k,i)=>`${i+1}P ×${k.lives}`),`${Math.ceil((9000-r.tick)/60)} 秒`,`${r.score} 分`];}
