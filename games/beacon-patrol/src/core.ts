import {A,B,C,Up,Down,Left,Right,type Pad} from '@game-collection/arcade/input';
import {clamp,overlap} from '@game-collection/arcade/math';
import type {Round,Start} from '@game-collection/arcade/types';

export const ports=['双岬湾','风帆渠','铁屿','围堰','狭水道','落潮礁'];
export const cols=17,rows=15,base=14*cols+8;
export const tools=['砖墙','钢墙','水道','橡皮'];
const dirs=[Up,Right,Down,Left],delta=[-cols,1,cols,-1];
const gates=[2,8,14],posts=[13*cols+5,13*cols+11];
const reserved=[base,...gates,...posts];
export const point=(i:number)=>({x:i%cols,y:Math.floor(i/cols)});
const cell=(x:number,y:number)=>y*cols+x;
const step=(i:number,d:number)=>{
  const j=i+delta[d];
  return j<0||j>=cols*rows||Math.abs(i%cols-j%cols)>1?-1:j;
};
type Machine={at:number;face:number;cool:number;move:number;hp:number;grace:number;power:number};
function tank(at:number,face:number,hp:number):Machine{return {at,face,hp,cool:0,move:0,grace:0,power:0};}
export function coastline(n:number){
  const board=Array<number>(rows*cols).fill(0);
  const designs=[['002000100','011101110','000030000'],['000301010','020001030','001101110'],['010020010','012001200','000301010'],['021101100','000101020','030001100'],['013301300','000101110','020030200'],['021301020','010031110','000101030']];
  for(let y=2;y<=11;y+=2){
    const pattern=designs[n][(y/2-1)%3];
    for(let x=0;x<cols;x++)board[cell(x,y)]=Number(pattern[Math.min(x,16-x)]);
  }
  for(const i of [base-1,base+1,base-cols,base-cols-1,base-cols+1])board[i]=1;
  return board;
}
function saved(data:unknown):data is number[]{
  return Array.isArray(data)&&data.length===cols*rows&&data.every(v=>[0,1,2,3].includes(v))&&reserved.every(i=>data[i]===0);
}
export class Beacon implements Round {
  outcome:Round['outcome']='playing';sound:Round['sound'];
  board:number[];crew:Machine[];foes:Machine[]=[];
  rays:{at:number;face:number;hostile:boolean;cool:number}[]=[];
  chips:{at:number;kind:number}[]=[];
  hp=4;tick=0;score=0;ice=0;wave=0;goal:number;editing:boolean;unranked:boolean;
  cursor=7*cols+8;brush=0;saveData?:unknown;delay=0;stage:number;
  constructor({players,variant,stage,saveData}:Start){
    this.stage=stage;this.goal=6+stage*2;
    this.editing=this.unranked=variant===1;
    this.board=this.editing&&saved(saveData)?[...saveData]:coastline(stage);
    this.crew=posts.slice(0,players).map(i=>tank(i,0,4));
    if(!this.editing)this.spawn();
  }
  private spawn(){
    const at=gates[(this.wave+1)%3];
    if([...this.crew,...this.foes].some(m=>m.at===at&&m.hp))return;
    const bot=tank(at,2,this.wave%4===3?2:1);
    bot.cool=45;this.foes.push(bot);this.wave++;
  }
  tap(x:number,y:number){
    if(!this.editing||x<0||x>=cols*16||y<0||y>=rows*16)return;
    this.cursor=cell(Math.floor(x/16),Math.floor(y/16));this.paint();
  }
  private paint(){
    if(reserved.includes(this.cursor))return;
    const color=[1,2,3,0][this.brush];if(this.board[this.cursor]===color)return;
    this.board[this.cursor]=color;this.saveData=[...this.board];this.sound='click';
  }
  private edit(p:Pad){
    const dir=dirs.findIndex(d=>p.held&d);
    if(dir>=0&&(p.pressed&dirs[dir]||--this.delay<=0)){
      const j=step(this.cursor,dir);if(j>=0)this.cursor=j;this.delay=7;
    }
    if(p.pressed&B)this.brush=(this.brush+1)%tools.length;
    if(p.held&A)this.paint();
    if(p.pressed&C){this.editing=false;this.saveData=[...this.board];this.spawn();}
  }
  private drive(m:Machine,d:number,shoot:boolean,hostile:boolean){
    if(!m.hp)return;
    if(m.cool)m.cool--;if(m.move)m.move--;if(m.grace)m.grace--;if(m.power)m.power--;
    if(d>=0){
      m.face=d;
      const j=step(m.at,d);
      if(!m.move&&j>=0&&j!==base&&!this.board[j]&&![...this.crew,...this.foes].some(v=>v.at===j&&v.hp)){
        m.at=j;m.move=hostile?Math.max(14,25-this.stage):7;
      }
    }
    if(!m.cool&&shoot){
      this.rays.push({at:m.at,face:m.face,hostile,cool:1});m.cool=hostile?85:m.power?8:16;
      if(!hostile)this.sound='shot';
    }
  }
  private advance(){
    this.rays=this.rays.filter(s=>{
      if(--s.cool>0)return true;
      s.cool=s.hostile?5:3;
      const i=step(s.at,s.face);s.at=i;
      if(i<0)return false;
      if(i===base){if(s.hostile){this.hp--;this.sound='hurt';}return false;}
      if(this.board[i]===1){this.board[i]=0;return false;}
      if(this.board[i]===2)return false;
      const hit=(s.hostile?this.crew:this.foes).find(m=>m.hp>0&&overlap(point(i),.65,.65,point(m.at),.9,.9));
      if(!hit)return true;
      if(hit.grace)return false;
      hit.hp--;this.sound=s.hostile?'hurt':'blast';
      if(s.hostile)hit.grace=70;
      else if(!hit.hp){this.chips.push({at:i,kind:this.score/200%3});this.score+=200;}
      return false;
    });
    this.foes=this.foes.filter(m=>m.hp>0);
  }
  step(pads:Pad[]){
    if(this.outcome!=='playing')return;
    if(this.editing){this.edit(pads[0]);return;}
    this.tick++;
    if(this.wave<this.goal&&this.tick%(165-this.stage*8)===0)this.spawn();
    this.crew.forEach((m,i)=>{
      if(!m.hp)return;
      const held=pads[i].held;
      this.drive(m,dirs.findIndex(d=>held&d),!!(held&A),false);
      this.chips=this.chips.filter(ch=>{
        if(ch.at!==m.at)return true;
        if(ch.kind===0)this.hp=clamp(this.hp+1,0,5);
        if(ch.kind===1)this.ice=210;
        if(ch.kind===2)m.power=350;
        this.sound='upgrade';return false;
      });
    });
    if(this.ice)this.ice--;
    else for(const bot of this.foes){
      const {x,y}=point(bot.at);
      let d=x===8||y<4?2:x<8?1:3;
      if(this.board[step(bot.at,d)]>1)d=y===14?0:2;
      if(this.board[step(bot.at,d)]>1)d=x===0?1:x===16?3:this.tick%260<130?1:3;
      this.drive(bot,d,true,true);
    }
    this.advance();
    if(this.hp<=0||!this.crew.some(m=>m.hp>0))this.outcome='lost';
    else if(this.wave===this.goal&&this.foes.length===0)this.outcome='won';
  }
}
