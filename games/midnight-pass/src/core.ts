import {C,type Pad} from '@game-collection/arcade/input';
import {Passage} from '@game-collection/arcade/passage';
const posts=[[2,4,6],[2,3,7,8],[1,3,6,8,9],[2,4,6,7,9,11],[1,3,4,7,8,9,12],[1,2,4,6,7,8,10,12,13]];
export class Courier extends Passage{
  ammo=3;permit=false;
  constructor(stage:number){
    super(stage);this.hp=1;this.end=(posts[stage][posts[stage].length-1]+2)*89;
    this.ground.push({x:0,w:this.end,y:152});
    for(const n of posts[stage])this.add(n*89,152);
    const x=(stage%2?5:3)*89;
    this.tokens.push({x,y:102,icon:'令'},{x:this.end-215,y:141,icon:'电'});
    this.ground.push({x:x-40,w:80,y:113},{x:this.end-305,w:60,y:117});
  }
  move(pad:Pad){
    this.leap(pad);this.slash(pad,30,2);
    if(pad.pressed&C&&this.ammo){this.ammo--;this.launch();this.alarm=120;}
  }
  take(t:{icon:string}){if(t.icon==='令')this.permit=true;else this.ammo+=2;}
  ready(){return this.permit;}
  get exit(){return {x:this.end-22,y:142};}
}
