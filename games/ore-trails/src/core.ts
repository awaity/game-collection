import {A,B,Down,Up,axis,type Pad} from '@game-collection/arcade/input';
import type {Round,Start} from '@game-collection/arcade/types';

export const mines=['铜苔坑','砂瀑','风箱井','环灯路','琥珀层','星屑矿脉'];
const passages=[[3,12,4],[11,5,14],[8,2,10],[14,3,13],[6,12,3],[2,9,4]];
export const cols=17,rows=12,lift=8;
type Bug={at:number;home:number;trapped:number};
export class Mine implements Round{
  outcome:Round['outcome']='playing';sound:Round['sound'];score=0;tick=0;
  stage:number;at=lift;hearts=3;grace=0;delay=0;pick=0;
  bugs:Bug[]=[];gold=new Set<number>();ladders=new Set<number>();holes=new Map<number,number>();
  constructor({stage}:Start){
    this.stage=stage;
    for(const [i,x] of passages[stage].entries()){
      for(let j=0;j<=3;j++)this.ladders.add((i*3+j)*cols+x);
    }
    for(let i=0;i<4;i++){
      const start=i*3*cols;
      this.gold.add(start+1+(i+stage)%3);this.gold.add(start+15-(i+stage*2)%3);
      if(stage>1)this.gold.add(start+6+(i+stage)%5);
      if(i&&i<=Math.min(3,stage+1)){
        const at=start+(passages[stage][i-1]>8?2:14);
        this.bugs.push({at,home:at,trapped:0});
      }
    }
    this.gold.delete(lift);
  }
  solid(i:number){return Math.floor(i/cols)%3===1&&!this.ladders.has(i)&&!this.holes.has(i);}
  private hurt(){
    if(this.grace)return;
    this.hearts--;this.grace=100;this.at=lift;this.sound='hurt';
  }
  step([{held,pressed}]:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;if(this.grace)this.grace--;if(this.pick)this.pick--;if(this.delay)this.delay--;
    for(const [hole,t] of this.holes){
      if(t>1){this.holes.set(hole,t-1);continue;}
      this.holes.delete(hole);
      if(this.at===hole){this.hurt();this.at=lift;}
      for(const bug of this.bugs)if(bug.at===hole){bug.at=bug.home;bug.trapped=0;this.score+=125;}
    }
    const row=Math.floor(this.at/cols),x=this.at%cols;
    const dig=pressed&A?-1:pressed&B?1:0;
    if(dig&&!this.pick&&row%3===0&&x+dig>=0&&x+dig<cols&&this.solid(this.at+cols+dig)){
      this.holes.set(this.at+cols+dig,175-this.stage*9);this.pick=11;this.sound='heavy';
    }
    if(!this.delay){
      const dx=axis(held),dy=axis(held,Up,Down);
      const bridge=this.bugs.some(b=>b.trapped&&b.at===this.at+cols);
      if(row===9&&this.holes.has(this.at+cols)&&!bridge){this.hurt();this.at=lift;}
      else if(!this.solid(this.at+cols)&&!this.ladders.has(this.at)&&!bridge&&row<9){
        this.at+=cols;this.delay=5;
      }else if(dy&&this.ladders.has(this.at)&&this.ladders.has(this.at+dy*cols)){
        this.at+=dy*cols;this.delay=8;
      }else if(dx&&row%3===0&&x+dx>=0&&x+dx<cols){this.at+=dx;this.delay=7;}
    }
    for(const b of this.bugs){
      if(b.trapped){if(!--b.trapped){b.at-=cols;b.at+=b.at%cols<8?1:-1;}continue;}
      if(this.tick%(23-this.stage*2)===0&&Math.floor(b.at/cols)===Math.floor(this.at/cols))b.at+=Math.sign(this.at-b.at);
      if(this.holes.has(b.at+cols)){b.at+=cols;b.trapped=88;this.sound='blast';this.score+=50;}
      else if(b.at===this.at)this.hurt();
    }
    if(this.gold.delete(this.at)){this.score+=100;this.sound='upgrade';}
    if(this.hearts<=0||this.tick>9000)this.outcome='lost';
    else if(this.at===lift&&!this.gold.size)this.outcome='won';
  }
}
