import {A,Down,type Pad} from '@game-collection/arcade/input';
import {runner,run,land,type Ledge} from '@game-collection/arcade/platformer';
import {clamp,overlap,type Point} from '@game-collection/arcade/math';
import type {Round} from '@game-collection/arcade/types';

// Lower-case b and t are paired beetles. Pipes marked G lead to a glasshouse.
export const meadows=[
  ['晨露田','..m.b.t.G.*._..b.t.m..P..*._..b.t...'],
  ['双生谷','..m.P..b.t.._..G.*.P..b.t.._..G.*..P..'],
  ['藏花丘','..m.b.t.P.*.G.._..b.b.t..P.._..G.b.t.m..'],
  ['羽叶坡','..f.*.P.b.t.._..G.f..P.._..b.t.P.f.._..'],
  ['星籽桥','..f.P..b.t.G.._..P.*.f.b.b.t..P.._..G.*.P..'],
  ['风车顶','..m.b.t.G.f._..P..b.b.t._..G.f.._..P.b.t.._..P...'],
];
type Bug=Point & {home:number;mode:'crawl'|'rest'|'roll';dx:number};
type Seed=Point & {dy:number;dx:number;kind:'cap'|'leaf'|'seed'};
export class Meadow implements Round {
  outcome:Round['outcome']='playing';sound:Round['sound'];
  score=0;tick=0;hearts=3;cam=0;grace=0;checkpoint=25;seeds=0;chain=0;
  size:'small'|'big'|'glide'='small';
  player=runner(25,142);
  floor:Ledge[]=[];pipes:(Ledge & {portal:boolean})[]=[];
  blocks:(Point & {item:'cap'|'leaf';used:boolean})[]=[];
  bugs:Bug[]=[];drops:Seed[]=[];
  room=0;visited=new Set<number>();
  end:number;
  constructor(public stage=0){
    const road=meadows[stage][1];this.end=road.length*44;
    for(const [i,tile] of [...road].entries()){
      const x=i*44+22;
      if(tile!=='_')this.floor.push({x:x-22,w:44,y:152});
      if(tile==='m'||tile==='f'){
        this.blocks.push({x,y:108,item:tile==='m'?'cap':'leaf',used:false});this.floor.push({x:x-10,w:20,y:98});
      }
      if(tile==='P'||tile==='G'){
        const pipe={x:x-13,w:26,y:i%2?110:120,portal:tile==='G'};
        this.pipes.push(pipe);this.floor.push(pipe);
      }
      if(tile==='b'||tile==='t')this.bugs.push({x,y:144,home:x,mode:'crawl',dx:tile==='b'?-.46:.46});
      if(i%3===1||tile==='*'||tile==='_')this.drops.push({x,y:tile==='_'?96:130,dx:0,dy:0,kind:'seed'});
    }
  }
  private take(d:Seed){
    this.score+=d.kind==='seed'?50:180;this.sound='upgrade';
    if(d.kind==='leaf')this.size='glide';
    if(d.kind==='cap'&&this.size==='small')this.size='big';
    if(d.kind==='seed'&&++this.seeds%10===0)this.hearts++;
  }
  private damage(fall=false){
    if(!fall&&this.grace)return;
    this.grace=90;this.sound='hurt';
    if(fall||this.size==='small')this.hearts--;
    this.size='small';
    if(fall)Object.assign(this.player,runner(this.checkpoint,142));
    if(this.hearts<=0)this.outcome='lost';
  }
  private tunnel(x:number){
    this.visited.add(x);this.room=1;this.checkpoint=x+46;
    Object.assign(this.player,runner(26,142));this.cam=0;this.sound='click';
  }
  step([pad]:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;const p=this.player;const before={...p};
    if(this.grace>0)this.grace--;
    if(this.room){
      run(p,pad,[{x:0,w:320,y:152}],320);
      for(let i=1;i<8;i++)if(!(this.room&(1<<i))&&overlap(p,12,20,{x:i*34+18,y:i%2?103:141},12,12)){
        this.room|=1<<i;this.take({x:0,y:0,dx:0,dy:0,kind:i===5?'leaf':'seed'});
      }
      if(p.x>=297){this.room=0;Object.assign(p,runner(this.checkpoint,142));this.cam=clamp(p.x-115,0,this.end-320);this.grace=60;}
      return;
    }
    if(this.size==='glide'&&pad.held&A&&p.dy>1)p.dy=.66;
    run(p,pad,this.floor,this.end,2,6.2);
    for(const pipe of this.pipes){
      if(p.x<pipe.x-6||p.x>pipe.x+pipe.w+6)continue;
      if(p.y+10>pipe.y)p.x=before.x<pipe.x?pipe.x-6:pipe.x+pipe.w+6;
      else if(p.y+10===pipe.y&&pipe.portal&&!this.visited.has(pipe.x)&&pad.held&Down){this.tunnel(pipe.x);return;}
    }
    for(const box of this.blocks)if(Math.abs(box.x-p.x)<16&&p.dy<0&&before.y-10>=box.y+10&&p.y-10<=box.y+10){
      p.y=box.y+20;p.dy=0;
      if(!box.used){
        box.used=true;this.sound='heavy';this.score+=60;
        this.drops.push({x:box.x,y:box.y-18,kind:box.item,dy:-2.5,dx:1.08});
      }
    }
    if(p.grounded&&p.y===142&&this.floor.some(l=>l.y===152&&l.x<=p.x-5&&l.x+l.w>=p.x+5))this.checkpoint=Math.max(this.checkpoint,p.x);
    if(p.y>207)this.damage(true);
    this.drops=this.drops.filter(d=>{
      if(d.kind!=='seed'){
        d.x+=d.dx;land(d,this.floor,7);
        if(this.pipes.some(l=>Math.abs(d.x-l.x-13)<19&&d.y+7>l.y))d.dx*=-1;
      }
      if(overlap(p,13,20,d,12,14)){this.take(d);return false;}
      return d.y<210;
    });
    for(const b of this.bugs){
      if(b.y>180)continue;
      b.x+=b.dx;
      if(b.mode==='crawl'&&Math.abs(b.x-b.home)>=14)b.dx=-b.dx;
      if(b.mode==='roll'){
        for(const other of this.bugs)if(other!==b&&overlap(b,16,16,other,16,16)){
          other.y=230;this.sound='blast';this.score+=200*++this.chain;
        }
        if(this.pipes.some(l=>Math.abs(b.x-l.x-13)<19)||!this.floor.some(l=>l.y===152&&b.x>=l.x&&b.x<=l.x+l.w)){b.y=230;continue;}
      }
      if(!overlap(p,12,20,b,16,16))continue;
      if(before.y+10<=b.y-4&&p.dy>=0){
        b.mode='rest';b.dx=0;p.dy=-4.4;p.grounded=false;this.score+=100;this.sound='heavy';
      }else if(b.mode==='rest'){
        this.chain=0;b.mode='roll';b.dx=p.x<b.x?4:-4;b.x+=b.dx*3;this.sound='shot';
      }else this.damage();
    }
    this.bugs=this.bugs.filter(b=>b.y<180);this.cam=clamp(p.x-116,0,this.end-320);
    if(this.hearts>0&&p.x>=this.end-22){this.outcome='won';this.score+=this.hearts*100;}
  }
}
