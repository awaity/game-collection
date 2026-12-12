import {A,B,Down,Left,Right,Up,type Pad} from './input';
import type {Round,Start} from './types';

export type Choice = [label:string, detail:string, unavailable?:string];
export type Moment = 'route'|'fight'|'rest'|'finish'|'camp'|'attune';

// The grid is shared by rendering and touch hit-testing. A tap selects a
// command; separate confirmation keeps an accidental tap from spending items.
export function cell(index:number,count:number){
  const columns = count<=3 ? count : 3;
  const width = 306/columns;
  return {x:9+index%columns*width, y:210+Math.floor(index/columns)*36+(count<=3?17:0), w:width-4, h:32};
}

export abstract class Chronicle implements Round {
  outcome:Round['outcome']='playing';
  score=0;
  sound:Round['sound'];
  saveData?:unknown;
  readonly stage:number;
  moment:Moment='route';
  index=0;
  tick=0;
  turn=0;
  totalTurns=0;
  flash=0;
  foe=0;
  maxFoe=0;
  hp=32;
  maxHp=32;
  message='';
  abstract get choices():Choice[];
  abstract get caption():string;
  abstract get resources():string;
  abstract get foeName():string;
  abstract get intent():string;
  abstract act(command:number):void;
  abstract victory():void;

  constructor(o:Start){this.stage=o.stage;}
  enter(moment:Moment, message=''){
    this.moment=moment;this.index=0;this.message=message;
  }
  battle(health:number,message:string){
    this.maxFoe=this.foe=health;this.turn=0;
    this.enter('fight',message);
  }
  resolve(hit:number,hurt:number,verb:string){
    this.turn++;this.totalTurns++;
    this.foe=Math.max(0,this.foe-hit);
    this.flash=hit>0?14:0;
    this.index=0;
    if(this.foe===0){
      this.sound='upgrade';this.score+=100+this.stage*20;
      this.victory();return;
    }
    this.takeDamage(hurt);
    this.sound=hit?'heavy':hurt?'hurt':'click';
    this.message=`${verb}  ·  造成 ${hit}  /  承受 ${hurt}`;
    if(this.hp<=0)this.outcome='lost';
  }
  takeDamage(amount:number){this.hp=Math.max(0,this.hp-amount);}
  complete(bonus=0){
    this.score+=this.hp*5+Math.max(0,200-6*this.totalTurns)+bonus;
    this.outcome='won';
  }
  tap(x:number,y:number){
    if(this.outcome!=='playing')return;
    const options=this.choices;
    for(let i=0;i<options.length;i++){
      const r=cell(i,options.length);
      if(x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h){
        this.index=i;this.sound='click';return;
      }
    }
  }
  step([pad]:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;if(this.flash>0)this.flash--;
    const key=pad.pressed;if(!key)return;
    const list=this.choices;
    const stride=list.length>3?3:1;
    const delta=key&Left?-1:key&Right?1:key&Up?-stride:key&Down?stride:0;
    if(delta){this.index=(this.index+delta+list.length)%list.length;this.sound='click';}
    if(key&B){
      if(this.moment==='attune'){this.enter('fight');return;}
      if(this.moment!=='fight')return;
      this.index=1;
    }else if(!(key&A))return;
    const blocked=list[this.index][2];
    if(blocked){this.message=blocked;this.sound='hurt';return;}
    this.sound='click';this.act(this.index);
  }
}
