import {A,type Pad} from '@game-collection/arcade/input';
import {Arena,type ArenaMap,type Critter} from '@game-collection/arcade/arena';
import {land} from '@game-collection/arcade/platformer';
import {overlap,type Point} from '@game-collection/arcade/math';

export const slopes:ArenaMap[]=[
  ['雪松坡',[258,-234],[0,1,2]],['午夜车站',[-253,226,-196],[0,1,2,3]],
  ['回音峡',[230,-266,189],[0,2,3,1,3]],['冰晶梯',[-200,244,-243],[0,1,3,3,2,1]],
  ['灯火村',[270,-180,203],[0,1,2,3,2,0,1]],['极光岭',[-240,198,-256],[0,1,2,3,0,1,2,3]],
];
type Drift=Point & {dx:number;dy:number;chain:number};
export class Frost extends Arena {
  snow=new Map<Critter,number>();flakes:(Point & {dx:number;ttl:number})[]=[];balls:Drift[]=[];chain=0;
  constructor(stage:number,players:number){super(stage,players,slopes[stage]);}
  step(pads:Pad[]){
    if(this.outcome!=='playing')return;
    this.kids.forEach((p,i)=>{
      this.move(p,pads[i]);
      if(!p.lives||p.cool||!(pads[i].held&A))return;
      p.cool=10;
      const ball=this.foes.find(e=>this.snow.get(e)===3&&overlap(e,20,20,p,24,20));
      if(ball){
        this.balls.push({x:ball.x,y:ball.y,dx:p.face*3.6,dy:0,chain:0});this.hit(ball);this.snow.delete(ball);
      }else{
        this.flakes.push({x:p.x,y:p.y,dx:p.face*3.6,ttl:29});this.sound='shot';
      }
    });
    this.flakes=this.flakes.filter(s=>{
      s.x+=s.dx;
      const hit=this.foes.find(e=>overlap(e,16,16,s,6,6));
      if(hit){
        const layers=Math.min(3,(this.snow.get(hit)??0)+1);
        this.snow.set(hit,layers);hit.stun=layers===3?300:72;
      }
      return !hit&&--s.ttl>0;
    });
    this.balls=this.balls.filter(b=>{
      b.x+=b.dx;land(b,this.ledges,9);
      if(b.x<8||b.x>312){
        if(b.y>=165)return false;
        b.dx*=-1;b.y+=3;
      }
      for(const f of [...this.foes])if(overlap(b,20,20,f,18,18)){
        this.hit(f,++b.chain*150);this.chain=Math.max(this.chain,b.chain);this.snow.delete(f);
      }
      return true;
    });
    for(const f of this.foes)if(f.stun<=1)this.snow.delete(f);
    this.update();
  }
}
