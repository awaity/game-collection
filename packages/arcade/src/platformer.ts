import {clamp,type Point} from './math';
import {axis,B,Down,type Pad} from './input';

export type Ledge={x:number;y:number;w:number};
export type Runner=Point & {dy:number;face:number;grounded:boolean;coyote:number;buffer:number};
export function runner(x:number,y:number):Runner{
  return {x,y,dy:0,face:1,grounded:true,coyote:5,buffer:0};
}
// Actor y is the centre. A descending foot segment must cross a platform's
// surface; this also handles falling farther than its thickness in one step.
export function land(body:Point & {dy:number},ledges:Ledge[],foot:number,gravity=.28){
  const old=body.y+foot;
  body.dy=Math.min(body.dy+gravity,7.5);body.y+=body.dy;
  let best:Ledge|undefined;
  if(body.dy>=0)for(const l of ledges){
    if(body.x<l.x||body.x>l.x+l.w||old>l.y||body.y+foot<l.y)continue;
    if(!best||l.y<best.y)best=l;
  }
  if(best){body.y=best.y-foot;body.dy=0;}
  return best;
}
export function run(body:Runner,pad:Pad,ledges:Ledge[],end:number,speed=2,jump=5.6,foot=10){
  const direction=axis(pad.held);
  body.x=clamp(body.x+direction*speed,8,end-8);body.face=direction||body.face;
  body.coyote=body.grounded?5:Math.max(0,body.coyote-1);
  body.buffer=pad.pressed&B?6:Math.max(0,body.buffer-1);
  if(body.buffer&&body.coyote){
    const drop=pad.held&Down&&ledges.some(l=>l.y>body.y+foot&&body.x>=l.x&&body.x<=l.x+l.w);
    if(drop)body.y+=1;
    else body.dy=-jump;
    body.coyote=body.buffer=0;
  }
  body.grounded=!!land(body,ledges,foot);
}
