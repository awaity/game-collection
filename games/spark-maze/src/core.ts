import {A,Down,Left,Right,Up,type Pad} from '@game-collection/arcade/input';
import type {Round,Start} from '@game-collection/arcade/types';

export const w=15,h=11,dirs=[Up,Right,Down,Left],steps=[-w,1,w,-1];
export const courts=['橘灯廊','河灯会','青瓦巷','双桥渡','彩纸楼','万灯台'];
type Spark={at:number;owner:number;time:number;size:number};
const player=(at:number)=>({at,hp:3,delay:0,grace:0,size:2,limit:1});
export class Courtyard implements Round {
  score=0;tick=0;outcome:Round['outcome']='playing';sound:Round['sound'];stage:number;
  walls:number[]=[];exit:number;crew:ReturnType<typeof player>[];
  masks:{at:number;dir:number;start:number}[]=[];
  sparks:Spark[]=[];fire=new Map<number,number>();gifts=new Map<number,number>();
  constructor({stage,players}:Start){
    this.stage=stage;this.crew=[player(w+1),player(w+13)].slice(0,players);
    this.exit=[144,147,142,138,148,140][stage];
    for(let i=0;i<w*h;i++){
      const x=i%w,y=Math.floor(i/w);
      const stone=x===0||x===w-1||y===0||y===h-1||!(x%2||y%2);
      const brick=(x*19+y*29+stage*17+x*y)%13<4+stage%3;
      this.walls.push(stone?2:brick&&y>1&&x>1&&x<13?1:0);
    }
    // Horizontal patrols own two clear ends, with escape aisles on the sides.
    for(const y of [3,7,5].slice(0,1+Math.floor((stage+1)/3)+(stage===5?1:0))){
      const start=y*w+1;
      for(let n=0;n<13;n++)this.walls[start+n]=0;
      this.masks.push({at:start+5+(stage+y)%6,dir:-1,start});
    }
    this.walls[this.exit]=1;
  }
  burst(at:number,size:number){
    const cells=[at];
    for(const delta of steps)for(let d=1;d<=size;d++){
      const i=at+delta*d;if(this.walls[i]===2)break;
      cells.push(i);if(this.walls[i])break;
    }
    return cells;
  }
  private ignite(){
    for(const [at,t] of this.fire)if(t===1)this.fire.delete(at);else this.fire.set(at,t-1);
    for(const b of this.sparks)b.time--;
    let index:number;
    while((index=this.sparks.findIndex(b=>b.time<=0||this.fire.has(b.at)))!==-1){
      const [b]=this.sparks.splice(index,1);this.sound='blast';
      for(const at of this.burst(b.at,b.size)){
        this.fire.set(at,18);
        if(!this.walls[at])continue;
        this.walls[at]=0;this.score+=25;
        if(at!==this.exit)this.gifts.set(at,(at+this.stage)%2);
      }
    }
  }
  step(pads:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;this.ignite();
    for(const m of this.masks)if(this.tick%(24-this.stage*2)===0){
      if(m.at===m.start||m.at===m.start+12)m.dir=m.at===m.start?1:-1;
      if(this.sparks.some(b=>b.at===m.at+m.dir))m.dir*=-1;
      if(!this.walls[m.at+m.dir]&&!this.sparks.some(b=>b.at===m.at+m.dir))m.at+=m.dir;
    }
    this.masks=this.masks.filter(m=>{
      if(!this.fire.has(m.at))return true;
      this.score+=250;return false;
    });
    this.crew.forEach((p,i)=>{
      if(!p.hp)return;
      const {pressed,held}=pads[i];
      if(p.grace)p.grace--;
      if(p.delay)p.delay--;
      if(pressed&A&&!this.sparks.some(b=>b.at===p.at)&&this.sparks.filter(b=>b.owner===i).length<p.limit){
        this.sparks.push({at:p.at,owner:i,time:90,size:p.size});this.sound='click';
      }
      const d=dirs.findIndex(bit=>held&bit);
      if(!p.delay&&d>=0){
        const next=p.at+steps[d];
        if(!this.walls[next]&&!this.sparks.some(b=>b.at===next)){p.at=next;p.delay=8;}
      }
      if(!p.grace&&(this.fire.has(p.at)||this.masks.some(m=>m.at===p.at))){
        p.hp--;p.grace=95;this.sound='hurt';return;
      }
      if(this.gifts.has(p.at)){
        if(this.gifts.get(p.at))p.size=Math.min(6,p.size+1);else p.limit=Math.min(4,p.limit+1);
        this.gifts.delete(p.at);this.score+=50;this.sound='upgrade';
      }
      if(!this.masks.length&&p.at===this.exit&&!this.fire.has(p.at))this.outcome='won';
    });
    if(!this.crew.some(p=>p.hp))this.outcome='lost';
  }
}
