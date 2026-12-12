import {Arena,type ArenaMap} from '@game-collection/arcade/arena';
import {A,B,type Pad} from '@game-collection/arcade/input';
import {overlap,type Point} from '@game-collection/arcade/math';
import {land} from '@game-collection/arcade/platformer';

export const depots:ArenaMap[]=[
  ['风铃货栈',[242,-260],[0,1,2]],['晚班装卸',[-245,235,-219],[1,0,2,3]],
  ['屋顶花园',[213,-242,226],[0,1,3,2,1]],['吊车码头',[-237,185,-260],[0,1,2,3,1,0]],
  ['大钟仓库',[249,-278,216],[0,3,1,2,3,0,1]],['飞艇快线',[-263,214,-242],[1,0,2,3,2,0,1,3]],
];
type Crate=Point & {home:Point; carrier:number;dx:number;dy:number;respawn:number};
export class Parcel extends Arena {
  boxes:Crate[]=[];rider=-1;flying=[0,0];toss=[0,0];
  constructor(stage:number,players:number){
    super(stage,players,depots[stage]);
    for(const [index,l]of this.ledges.entries())for(const x of [index===0?31:l.x+21,l.x+l.w-21]){
      const home={x,y:l.y-8};
      this.boxes.push({...home,home,carrier:-1,dx:0,dy:0,respawn:0});
    }
  }
  step(pads:Pad[]){
    if(this.outcome!=='playing')return;
    this.kids.forEach((p,i)=>{
      const partner=this.kids[1-i],input=pads[i];
      if(!p.lives)return;
      if(this.rider===i){
        p.x=partner.x;p.y=partner.y-21;p.grace=15;
        if(input.pressed&B||!partner.lives){this.rider=-1;p.dy=-5.4;p.grounded=false;}
        return;
      }
      if(this.flying[i]){
        this.flying[i]--;p.x+=this.toss[i];const ground=land(p,this.ledges,10);
        if(ground||p.x<=8||p.x>=312)this.flying[i]=0;
        for(const f of [...this.foes])if(overlap(f,17,17,p,18,24))this.hit(f,200);
        return;
      }
      this.move(p,input);
      const box=this.boxes.find(b=>b.carrier===i);
      if(box){box.x=p.x;box.y=p.y-17;}
      if(!(input.pressed&A))return;
      if(this.rider===1-i){
        this.flying[1-i]=36;this.toss[1-i]=p.face*4.3;partner.dy=-2.2;partner.grace=42;
        this.rider=-1;this.sound='heavy';
      }else if(box){
        box.carrier=-1;box.dx=p.face*4.1;box.dy=.4;this.sound='shot';
      }else if(partner?.lives&&!this.flying[1-i]&&overlap(partner,20,18,p,18,18)&&!this.boxes.some(b=>b.carrier===1-i)){
        this.rider=1-i;this.sound='click';
      }else{
        const next=this.boxes.find(b=>b.carrier<0&&!b.respawn&&!b.dx&&overlap(b,22,18,p,22,22));
        if(next){next.carrier=i;this.sound='click';}
      }
    });
    for(const b of this.boxes){
      if(b.carrier>=0){if(this.kids[b.carrier].lives)continue;b.carrier=-1;b.respawn=1;}
      if(b.respawn){if(!--b.respawn)Object.assign(b,b.home);continue;}
      if(!b.dx)continue;
      b.x+=b.dx;
      const ground=land(b,this.ledges,8,.05);
      const victim=this.foes.find(f=>overlap(b,16,16,f,20,20));
      if(victim)this.hit(victim);
      if(victim||ground||b.x<6||b.x>314){b.dx=b.dy=0;b.respawn=64;}
    }
    this.update();
  }
}
