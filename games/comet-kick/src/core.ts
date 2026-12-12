import {Match,type Athlete,type Try} from '@game-collection/arcade/match';
export class Kick extends Match{
  goal=2+Math.floor(this.stage/2);
  attempt(p:Athlete,side:number,power:boolean){
    return {target:{x:side>0?311:9,y:106+(p.y-106)*(power?.22:.68)},ticks:Math.ceil((side>0?311-p.x:p.x-9)/(power?6:4)),value:1,high:power?0:5,power};
  }
  scored(s:Try){return Math.abs(s.target.y-106)<25;}
}
