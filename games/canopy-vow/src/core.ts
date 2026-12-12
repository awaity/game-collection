import {A,C,type Pad} from '@game-collection/arcade/input';
import {Passage} from '@game-collection/arcade/passage';
export class Forest extends Passage{
  cool=0;
  constructor(stage:number){
    super(stage);this.end=852+stage*79;
    this.ground.push({x:0,y:160,w:this.end});
    for(let i=0;i<3;i++){
      const x=150+i*(215+stage*23)+stage*5,y=76+(i+stage)%3*18;
      this.ground.push({x:x-49,y,w:98});this.tokens.push({x,y:y-12,icon:'铃'});
      this.add(x+69,160);if(i<stage-1)this.add(x+26,y);
    }
    this.ground.push({x:this.end-95,w:95,y:92});
  }
  move(pad:Pad){
    if(this.cool)this.cool--;
    this.leap(pad,7.25,2.4);
    if(pad.held&C)this.hero.dy=Math.min(this.hero.dy,1.1);
    if(!this.cool&&pad.held&A){this.launch();this.cool=14;}
  }
  take(){this.hp=Math.min(5,this.hp+1);}
  ready(){return !this.tokens.length;}
  get exit(){return {x:this.end-30,y:81};}
}
