import {Match,type Athlete,type Try} from '@game-collection/arcade/match';
export class Hoops extends Match{
  goal=5+this.stage;
  attempt(p:Athlete,side:number,power:boolean){
    const x=side>0?294:26,dist=Math.hypot(p.x-x,p.y-106);
    const dunk=power&&dist<65;
    const offset=dunk?0:Math.max(0,dist-154)*.6+Math.abs(106-p.y)*.35;
    return {target:{x:x-side*offset,y:106},ticks:dunk?16:36,value:dist>95?3:2,high:dunk?38:69,power:dunk};
  }
  scored(s:Try){return Math.min(Math.abs(s.target.x-26),Math.abs(s.target.x-294))<11;}
}
