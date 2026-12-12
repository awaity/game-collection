/** The same logical bounds drive Canvas taps, native UITransforms and Web focus. */
export interface HitBox {x:number;y:number;w:number;h:number}
export function fitTouches(boxes:HitBox[],bounds:HitBox,min=44){
  const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v));
  function confine(b:HitBox){
    b.x=clamp(b.x,bounds.x,bounds.x+bounds.w-b.w);
    b.y=clamp(b.y,bounds.y,bounds.y+bounds.h-b.h);
  }
  for(const b of boxes){
    b.x-=Math.max(0,min-b.w)/2;b.y-=Math.max(0,min-b.h)/2;
    b.w=clamp(b.w,min,bounds.w);b.h=clamp(b.h,min,bounds.h);confine(b);
  }
  // Keep a dense row in reading order when its end touches the safe area.
  for(let pass=0;pass<48;pass++){
    let clean=true;
    for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
      const a=boxes[i],b=boxes[j],dx=a.x-b.x+(a.w-b.w)/2,dy=a.y-b.y+(a.h-b.h)/2;
      const ox=(a.w+b.w)/2-Math.abs(dx),oy=(a.h+b.h)/2-Math.abs(dy);
      if(ox<.001||oy<.001)continue;
      const lateral=ox<oy && a.w+b.w<=bounds.w;
      const axis=lateral?'x':'y',amount=((lateral?ox:oy)+.04)*((lateral?dx:dy)>0?.5:-.5);
      a[axis]+=amount;b[axis]-=amount;confine(a);confine(b);clean=false;
    }
    if(clean)break;
  }
}

export const paper={base:'#faf6e8',sheet:'#fffbed',ink:'#274a40',muted:'#516c62',leaf:'#456e56',
  line:'#a4b49a',sage:'#d8e4c4',honey:'#efd092',water:'#c6e1e2',persimmon:'#ae5738',veil:'rgba(57,76,68,.44)'};
export const brushFont='Valley,"Noto Sans CJK SC","PingFang SC",sans-serif';
type Ctx=CanvasRenderingContext2D;
export function outline(c:Ctx,x:number,y:number,w:number,h:number,r=16){
  r=Math.max(0,Math.min(r,w/2,h/2));
  const b=y+h,e=x+w,f=Math.min(1.1,r*.11);
  c.beginPath();c.moveTo(x+r,y+.5);
  c.quadraticCurveTo(x+w*.56,y-f,e-r,y+.5);c.quadraticCurveTo(e,y,e,b-h+r);
  c.lineTo(e,b-r);c.quadraticCurveTo(e,b,e-r,b-f*.3);
  c.quadraticCurveTo(x+w*.42,b+f,x+r,b-.5);c.quadraticCurveTo(x,b,x,b-r);
  c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y+.5);c.closePath();
}
export function sheet(c:Ctx,x:number,y:number,w:number,h:number,fill:string=paper.sheet,r=16,line:string=paper.line){
  if(w<=0||h<=0)return;
  c.save();outline(c,x+.75,y+.75,w-1.5,h-1.5,r);c.fillStyle=fill;c.fill();
  c.strokeStyle=line;c.lineWidth=1.25;c.stroke();
  if(h>28&&w>32){
    c.clip();c.fillStyle='#fffcdd19';c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);
    c.quadraticCurveTo(x+w*.82,y+h*.47,x,y+h*.36);c.fill();
    c.strokeStyle='#66806114';c.lineWidth=2;c.beginPath();c.moveTo(x+8,y+h-5);c.quadraticCurveTo(x+w*.4,y+h-2,x+w-12,y+h-5);c.stroke();
  }
  c.restore();
}
export function meter(c:Ctx,x:number,y:number,w:number,h:number,value:number,fill:string=paper.leaf){
  sheet(c,x,y,w,h,'#e8e4cf',h/2);
  const n=(w-4)*Math.max(0,Math.min(1,value));if(n<=0)return;
  outline(c,x+2,y+2,n,h-4,h/2);c.fillStyle=fill;c.fill();
}
export function caption(c:Ctx,s:string,x:number,y:number,size:number,width:number,ink:string=paper.ink,align:CanvasTextAlign='center'){
  c.save();c.textAlign=align;c.textBaseline='middle';c.font=`600 ${size}px ${brushFont}`;
  c.strokeStyle='#fffbe846';c.lineWidth=.85;c.lineJoin='round';c.strokeText(s,x,y,width);
  c.fillStyle=ink;c.fillText(s,x,y,width);c.restore();
}
export function keycap(c:Ctx,b:HitBox,label:string,kind:'plain'|'main'|'warm'|'soft'|'off'='plain',size=16){
  const {x,y,w,h}=b;
  const fill={plain:paper.sheet,main:paper.leaf,warm:paper.honey,soft:paper.sage,off:'#e5e6db'}[kind];
  sheet(c,x,y,w,h,fill,Math.min(22,h*.44),kind==='main'?'#365843':kind==='warm'?'#bf955f':paper.line);
  if(label)caption(c,label,x+w/2,y+h/2,size,w-14,kind==='off'?paper.muted:kind==='main'?paper.sheet:paper.ink);
}
