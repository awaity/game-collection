import {A,B,C,Down,Up,axis,type Pad} from '@game-collection/arcade/input';
import {quarterTurn,type Point} from '@game-collection/arcade/math';
import type {Round,Start} from '@game-collection/arcade/types';

export const width=9,height=16;
const blank=()=>Array<number>(width).fill(0);
const patterns=['##','###','#./##','.#./###','###/#..','##/##','#.#/###','.#./###/.#.','####'];
export const gems=patterns.map(pattern=>pattern.split('/').flatMap((row,y)=>
  [...row].flatMap((s,x)=>s==='#'?[{x,y}]:[])));
export function rotate(piece:Point[]){
  const cells=piece.map(quarterTurn);
  const left=Math.min(...cells.map(p=>p.x)),top=Math.min(...cells.map(p=>p.y));
  return cells.map(p=>({x:p.x-left,y:p.y-top}));
}
export class Loom implements Round {
  outcome:Round['outcome']='playing';sound:Round['sound'];
  board=Array.from({length:height},blank);score=0;lines=0;combo=0;goal:number;
  x=3;y=0;item=0;stash=-1;locked=false;piece:Point[]=[];queue:number[]=[];
  tick=0;delay=0;fall=0;grace=0;stage:number;private seed:number;
  constructor({stage}:Start){
    this.stage=stage;this.seed=901+stage*277;this.goal=[3,5,7,9,12,16][stage];
    const gaps=[[1,2,3],[6,7],[2,4,5],[0,3,6],[1,4,7],[3,5]];
    for(let r=0;r<=stage;r++){
      this.board[height-r-1]=blank().map((_,x)=>gaps[stage].includes((x+r)%width)?0:1+(r*2+x)%9);
    }
    this.refill();this.spawn(this.draw());
  }
  private refill(){
    const bag=gems.map((_,i)=>i);
    while(bag.length){
      this.seed=Math.imul(this.seed,1664525)+1013904223>>>0;
      this.queue.push(...bag.splice(this.seed%bag.length,1));
    }
  }
  private draw(){if(this.queue.length<3)this.refill();return this.queue.shift()!;}
  private spawn(item:number){
    this.item=item;this.piece=gems[item];this.x=Math.floor((width-1-Math.max(...this.piece.map(p=>p.x)))/2);
    this.y=this.fall=this.grace=0;
    if(!this.fits(this.x,0))this.outcome='lost';
  }
  fits(x:number,y:number,piece=this.piece){return piece.every(p=>this.board[y+p.y]?.[x+p.x]===0);}
  landing(x=this.x,piece=this.piece){let y=this.y;while(this.fits(x,y+1,piece))y++;return y;}
  private settle(){
    for(const p of this.piece)this.board[this.y+p.y][this.x+p.x]=this.item+1;
    this.board=this.board.filter(row=>row.includes(0));
    const n=height-this.board.length;
    while(this.board.length<height)this.board.unshift(blank());
    this.lines+=n;this.combo=n?this.combo+1:0;
    this.score+=5+n*n*100+Math.max(0,this.combo-1)*50;
    this.sound=n?'upgrade':'heavy';this.locked=false;
    if(this.lines>=this.goal)this.outcome='won';else this.spawn(this.draw());
  }
  step([{held,pressed}]:Pad[]){
    if(this.outcome!=='playing')return;
    this.tick++;
    if(pressed&C&&!this.locked){
      const item=this.stash;this.stash=this.item;this.locked=true;
      this.spawn(item<0?this.draw():item);this.sound='click';return;
    }
    if(pressed&(A|Up)){
      const turned=rotate(this.piece);
      for(const dx of [0,-1,1,-2,2])if(this.fits(this.x+dx,this.y,turned)){
        this.x+=dx;this.piece=turned;this.sound='click';break;
      }
    }
    const dx=axis(held);
    if(!dx)this.delay=0;
    else if(axis(pressed)||--this.delay<=0){
      if(this.fits(this.x+dx,this.y))this.x+=dx;
      this.delay=axis(pressed)?12:4;
    }
    if(pressed&B){this.y=this.landing();this.settle();return;}
    if(++this.fall>=(held&Down?2:Math.max(7,42-this.stage*5-this.lines))){
      this.fall=0;if(this.fits(this.x,this.y+1))this.y++;
    }
    if(this.fits(this.x,this.y+1))this.grace=0;
    else if(++this.grace>=22)this.settle();
  }
}
