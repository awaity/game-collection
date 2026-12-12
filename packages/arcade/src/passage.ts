import {A,type Pad} from './input';
import {clamp,overlap,type Point} from './math';
import {run,runner,type Ledge} from './platformer';
import type {Round} from './types';

type Watch=Point&{origin:number;hp:number;wait:number;boss:boolean;flinch:number};
export type Token=Point&{icon:string};
export abstract class Passage implements Round{
  outcome:Round['outcome']='playing';sound:Round['sound'];
  score=0;hp=4;grace=0;tick=0;cam=0;end=0;strike=0;reach=0;alarm=0;
  hero=runner(28,142);ground:Ledge[]=[];watch:Watch[]=[];tokens:Token[]=[];
  lights:(Point&{vx:number;enemy:boolean})[]=[];
  private swept=new Set<Watch>();
  private power=0;
  checkpoint={x:28,y:142};
  constructor(public stage:number){}
  add(x:number,y:number,boss=false){
    this.watch.push({x,origin:x,y:y-10,hp:boss?8+this.stage:2,wait:boss?45:85-this.stage*5,boss,flinch:0});
  }
  abstract move(pad:Pad):void;
  abstract take(token:Token):void;
  abstract ready():boolean;
  abstract get exit():Point;
  leap(pad:Pad,jump=5.5,speed=2){run(this.hero,pad,this.ground,this.end,speed,jump);}
  hurt(){
    if(this.grace)return;
    this.hp--;this.grace=82;this.sound='hurt';
  }
  slash(pad:Pad,reach=27,power=2){
    if(this.strike||!(pad.held&A))return false;
    this.strike=reach>40?24:13;this.reach=reach;this.sound='heavy';
    this.swept.clear();this.power=power;
    return true;
  }
  private sweep(){
    const p=this.hero;
    for(const w of this.watch){
      const d=(w.x-p.x)*p.face;
      if(!this.swept.has(w)&&d>=-7&&d<this.reach+7&&Math.abs(w.y-p.y)<22){
        this.swept.add(w);w.hp-=this.power;w.flinch=this.reach>40?24:11;
      }
    }
  }
  launch(){
    this.lights.push({x:this.hero.x,y:this.hero.y,vx:this.hero.face*5,enemy:false});this.sound='shot';
  }
  step([pad]:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;if(this.strike)this.strike--;if(this.grace)this.grace--;if(this.alarm)this.alarm--;
    const p=this.hero;
    this.move(pad);
    if(this.strike>=(this.reach>40?18:6))this.sweep();
    this.cam=clamp(Math.round(p.x)-112,0,this.end-320);
    this.tokens=this.tokens.filter(t=>{
      if(!overlap(t,16,15,p,14,21))return true;
      this.take(t);this.sound='upgrade';this.score+=100;return false;
    });
    for(const w of this.watch){
      if(w.hp<=0||Math.abs(w.x-p.x)>230)continue;
      if(w.flinch){w.flinch--;continue;}
      w.x=w.origin+Math.sin(this.tick*.035+w.origin)*12;
      if(overlap(w,13,17,p,12,17))this.hurt();
      if(Math.abs(w.y-p.y)>20)continue;
      w.wait-=this.alarm?2:1;
      if(w.wait<=0){
        this.lights.push({x:w.x,y:w.y,vx:(p.x<w.x?-1:1)*(1.3+this.stage*.08),enemy:true});
        w.wait=w.boss?60:120;
      }
    }
    this.lights=this.lights.filter(s=>{
      s.x+=s.vx;
      if(s.x<this.cam-30||s.x>this.cam+350)return false;
      if(s.enemy){
        const distance=(s.x-p.x)*p.face;
        if(this.reach<=40&&this.strike>=6&&distance>0&&distance<32&&Math.abs(s.y-p.y)<14){
          this.sound='click';this.score+=25;return false;
        }
        if(!overlap(s,6,5,p,12,17))return true;this.hurt();return false;
      }
      const hit=this.watch.find(w=>w.hp>0&&overlap(w,17,21,s,7,6));
      if(!hit)return true;hit.hp-=2;hit.flinch=11;return false;
    });
    this.watch=this.watch.filter(w=>{if(w.hp>0)return true;this.score+=w.boss?800:120;return false;});
    if(p.y>210){
      this.grace=0;this.hurt();Object.assign(p,runner(this.checkpoint.x,this.checkpoint.y));
    }
    if(!this.hp||this.tick>=10800)this.outcome='lost';
    else if(this.ready()&&overlap(this.exit,26,36,p,14,20))this.outcome='won';
  }
}
