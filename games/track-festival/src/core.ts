import {A,B,axis,type Pad} from '@game-collection/arcade/input';
import {land} from '@game-collection/arcade/platformer';
import type {Round,Start} from '@game-collection/arcade/types';

export class Meet implements Round{
  score=0;tick=0;outcome:Round['outcome']='playing';sound:Round['sound'];
  hero={x:0,y:0,dy:0};stage:number;event:number;fast:boolean;
  v=1.1;foot=0;hits=0;baton=0;stride=0;takeoff=-1;jump=0;
  markers:number[];limit:number;end:number;goal:number;
  constructor({stage}:Start){
    this.stage=stage;this.event=stage%3;this.fast=stage>=3;
    this.markers=this.event===0?(this.fast?[180,312,460,655,788,952,1084]:[182,365,590,765]):this.event===2?(this.fast?[205,431,630,931]:[245,536]):[340];
    this.end=this.fast?1210:865;this.limit=this.fast?485:450;this.goal=this.fast?122:90;
  }
  step([{pressed}]:Pad[]){
    if(this.outcome!=='playing')return;
    const p=this.hero;this.tick++;if(this.stride)this.stride--;
    const dir=axis(pressed);
    if(dir&&dir!==this.foot&&!this.stride){this.foot=dir;this.v=Math.min(3.5,this.v+.29);this.stride=4;}
    this.v=Math.max(1.05,this.v-.017);
    if(pressed&A&&p.y===0&&this.event!==2){
      p.dy=-5.5;this.sound='click';
      if(this.event===1)this.takeoff=p.x;
    }
    const old=p.x;p.x+=this.v;land(p,[{x:0,y:0,w:this.end+10}],0);
    if(this.event===0)for(const x of this.markers){
      if(old<x&&p.x>=x){if(p.y>-23){this.v=1.05;this.hits++;this.sound='hurt';}else this.score+=100;}
    }
    if(this.event===1){
      if(this.takeoff<0&&p.x>=340)this.outcome='lost';
      if(this.takeoff>=0&&p.y===0){
        this.jump=Math.max(0,Math.floor(p.x-340));this.score=this.jump*10;
        this.outcome=this.jump>=this.goal?'won':'lost';
      }
    }else if(this.event===2){
      const x=this.markers[this.baton];
      if(x!==undefined){
        if(p.x>x+44)this.outcome='lost';
        else if(p.x>=x&&pressed&B){this.baton++;this.score+=150;this.sound='upgrade';}
      }
    }
    if(this.tick>this.limit||this.hits>=3)this.outcome='lost';
    else if(p.x>=this.end&&this.event!==1){this.outcome='won';this.score+=Math.max(0,this.limit-this.tick)*5;}
  }
}
