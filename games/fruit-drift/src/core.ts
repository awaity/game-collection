import {A,B,Down,Right,Left,type Pad} from '@game-collection/arcade/input';
import {runner,run,type Ledge} from '@game-collection/arcade/platformer';
import {clamp,overlap,type Point} from '@game-collection/arcade/math';
import type {Round} from '@game-collection/arcade/types';

export const islands=[
  ['蜜橙海湾','.o.d.o.s.o._.o..a...o.v.o.._.o..a.o.o..'],
  ['翡翠礁','.o.v..o._..o.a.o..d..__..o.s..o.s..o...'],
  ['火山果林','.o.d.a.o..__..s.o.h..o.._.o.v.a...o.._.h..'],
  ['黄昏沙洲','.o.v...s.o._..a.h..o..d.o..__..a.o..s.o._..o..'],
  ['云端梯田','.o.d.o.__.o..a.h.o._.o.s..o..v..s..o.._..h..a.o..'],
  ['风暴椰岛','.o.v.o._..a.o..s.o.h..d.o..__..a.o..s..h._..o..a..o..'],
];
type Item=Point & {type:'d'|'v'|'o'|'h'};
export class Island implements Round {
  player=runner(28,142);end:number;cam=0;energy=100;score=0;tick=0;stock=3;
  ride:'d'|'v'|null=null;grace=0;reload=0;double=false;spawn=28;fruit=0;
  outcome:Round['outcome']='playing';sound:Round['sound'];
  floor:Ledge[]=[];items:Item[]=[];crabs:(Point & {origin:number;wings:boolean})[]=[];
  shots:(Point & {dx:number;dy:number})[]=[];
  constructor(public stage=0){
    const road=islands[stage][1];this.end=road.length*42;
    for(const [i,tile] of [...road].entries()){
      const x=i*42+21;
      if(tile!=='_')this.floor.push({x:x-21,y:152,w:42});
      if(tile==='h'||tile==='a')this.floor.push({x:x-36,y:109,w:72});
      if(tile==='o'||tile==='d'||tile==='v'||tile==='h')this.items.push({type:tile,x,y:tile==='h'?100:141});
      if(tile==='s'||tile==='a')this.crabs.push({origin:x,x,y:tile==='s'?144:93,wings:tile==='a'});
    }
  }
  private hit(fall:boolean){
    if(this.grace&&!fall)return;
    if(!this.ride||fall)this.stock--;
    this.ride=null;this.grace=84;this.sound='hurt';
    if(fall){Object.assign(this.player,runner(this.spawn,142));this.energy=Math.max(45,this.energy);}
  }
  step([pad]:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;const p=this.player;
    if(this.grace)this.grace--;
    this.energy=Math.max(0,this.energy-(.112+.011*this.stage));
    if(this.energy===0){this.outcome='lost';return;}
    if(p.grounded)this.double=this.ride==='d';
    else if(this.double&&pad.pressed&B&&p.dy>-2){this.double=false;p.dy=-5.7;this.sound='click';}
    const boarding=this.ride==='v';
    const held=boarding?(pad.held&~Left)|Right:pad.held;
    run(p,{held,pressed:pad.pressed},this.floor,this.end,boarding?3.3:this.ride==='d'?2.35:2.05,6.05);
    if(p.y>=210)this.hit(true);
    if(p.grounded&&p.y===142&&p.x%42>10&&p.x%42<32)this.spawn=Math.max(this.spawn,p.x);
    this.items=this.items.filter(item=>{
      if(!overlap(p,16,20,item,16,16))return true;
      if(item.type==='o'||item.type==='h'){
        this.energy=Math.min(100,this.energy+(item.type==='o'?24:65));this.fruit++;this.score+=item.type==='o'?50:200;
      }else{this.ride=item.type;this.score+=125;}
      this.sound='upgrade';return false;
    });
    if(--this.reload<=0&&pad.held&A){
      this.reload=this.ride==='d'?10:16;
      this.shots.push({x:p.x,y:p.y-2,dx:p.face*4,dy:pad.held&Down?1:this.ride==='d'?0:-1.7});
      this.sound='shot';
    }
    this.shots=this.shots.filter(s=>{
      s.x+=s.dx;s.y+=s.dy;if(this.ride!=='d')s.dy+=.12;
      const target=this.crabs.find(e=>e.y<180&&overlap(s,7,7,e,17,15));
      if(target){target.y=240;this.score+=100;this.sound='blast';}
      return !target&&s.y<=165&&Math.abs(s.x-p.x)<290;
    });
    this.crabs=this.crabs.filter(e=>e.y<180);
    for(const e of this.crabs){
      e.x=e.origin+Math.sin((this.tick+e.origin)/17)*(e.wings?29:12);
      if(e.wings)e.y=98+Math.cos(this.tick/23)*29;
      if(overlap(p,11,19,e,15,15))this.hit(false);
    }
    this.cam=clamp(p.x-108,0,this.end-320);
    if(!this.stock)this.outcome='lost';
    else if(p.x>this.end-20){this.outcome='won';this.score+=Math.ceil(this.energy)*10;}
  }
}
