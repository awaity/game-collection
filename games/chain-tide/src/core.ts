import {C,type Pad} from '@game-collection/arcade/input';
import {Passage} from '@game-collection/arcade/passage';
export class Bridge extends Passage{
  long=false;rings:{x:number;open:boolean}[]=[];
  constructor(stage:number){
    super(stage);let x=0;
    for(let i=0;i<2+Math.floor(stage/2);i++){
      const w=172+(i*17+stage*21)%68;
      this.ground.push({x,w,y:152});this.add(x+80,152);
      x+=w;this.rings.push({x:x+41,open:false});x+=106;
    }
    this.ground.push({x,w:230,y:152});this.end=x+230;this.add(x+135,152,true);
  }
  move(pad:Pad){
    if(pad.pressed&C){this.long=!this.long;this.strike=0;}
    this.leap(pad);
    if(this.slash(pad,this.long?74:29,this.long?1:4)&&this.long){
      for(const r of this.rings){
        if(!r.open&&Math.abs(r.x-this.hero.x)<=75&&this.hero.y>112&&Math.sign(r.x-this.hero.x)===this.hero.face){
          r.open=true;this.ground.push({x:r.x-41,w:72,y:152});this.sound='upgrade';this.score+=150;
        }
      }
    }
    for(const l of this.ground)if(this.hero.grounded&&l.w>150&&this.hero.x>=l.x&&this.hero.x<l.x+l.w)this.checkpoint.x=l.x+18;
  }
  take(){}
  ready(){return this.rings.every(r=>r.open)&&!this.watch.some(w=>w.boss);}
  get exit(){return {x:this.end-24,y:142};}
}
