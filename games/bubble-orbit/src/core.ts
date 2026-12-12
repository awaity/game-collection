import {Arena,type ArenaMap,type Critter} from '@game-collection/arcade/arena';
import {A,type Pad} from '@game-collection/arcade/input';
import {clamp,overlap,type Point} from '@game-collection/arcade/math';

export const bays:ArenaMap[]=[
  ['新月滩',[-265,233],[0,1,2]],['流光桥',[195,-225,230],[0,2,1,3]],
  ['晨星岩',[-278,239,-180],[0,1,2,3,1]],['晚风口',[250,-252,260],[0,1,3,2,1,0]],
  ['彗星尾',[-210,240,-212],[0,3,2,0,1,3,2]],['满月湾',[228,-294,211],[0,1,2,3,0,1,2,3]],
];
type Bubble=Point & {dx:number;age:number;guest?:Critter};
export class Orbit extends Arena {
  bubbles:Bubble[]=[];combo=0;
  constructor(stage:number,players:number){super(stage,players,bays[stage]);}
  private pop(seed:Bubble){
    const group=new Set<Bubble>([seed]);
    for(const b of group)for(const other of this.bubbles)if(other.guest&&Math.hypot(b.x-other.x,b.y-other.y)<42)group.add(other);
    for(const b of group)if(b.guest)this.hit(b.guest,100*(group.size-1));
    this.bubbles=this.bubbles.filter(b=>!group.has(b));
    this.combo=Math.max(this.combo,group.size);
  }
  step(pads:Pad[]){
    if(this.outcome!=='playing')return;
    this.kids.forEach((p,i)=>{
      this.move(p,pads[i]);
      if(p.lives&&!p.cool&&pads[i].held&A){p.cool=22;this.bubbles.push({x:p.x,y:p.y,age:0,dx:p.face*3});this.sound='shot';}
    });
    for(const b of [...this.bubbles]){
      if(!this.bubbles.includes(b))continue;
      b.age++;
      if(!b.guest){
        b.x+=b.dx;
        const f=this.foes.find(e=>!e.stun&&overlap(e,18,18,b,10,10));
        if(f){b.guest=f;f.stun=290;b.age=0;this.sound='click';}
      }
      if(b.guest){
        b.y=Math.max(33,b.y-.36);b.x=clamp(b.x+Math.sin(this.tick*.04+this.stage)*(.25+this.stage*.04),10,310);
        const f=b.guest;f.x=b.x;f.y=b.y;
        if(this.kids.some(k=>k.lives&&overlap(b,21,21,k,14,19))){this.pop(b);continue;}
        if(b.age>=265){
          f.stun=0;f.x=clamp(f.x,f.home.x+12,f.home.x+f.home.w-12);f.y=f.home.y-9;
          b.guest=undefined;
        }
      }
    }
    this.bubbles=this.bubbles.filter(b=>b.guest||b.age<48&&b.x>0&&b.x<320);
    this.update();
  }
}
