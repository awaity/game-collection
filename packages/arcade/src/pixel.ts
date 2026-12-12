import {rect,type Context} from './display';

// Compile each row to colour runs once, then palette-swap at draw time.
export function sprite(...rows:string[]){
  const width=Math.max(...rows.map(s=>s.length));
  const runs:{x:number;y:number;n:number;k:string}[]=[];
  rows.forEach((row,y)=>{
    for(let x=0;x<row.length;){
      const k=row[x];let n=1;while(row[x+n]===k)n++;
      if(k!=='.')runs.push({x,y,n,k});x+=n;
    }
  });
  return (c:Context,x:number,y:number,colors:Record<string,string>,scale=1,flip=false)=>{
    const left=Math.round(x-width*scale/2),top=Math.round(y-rows.length*scale/2);
    for(const r of runs)rect(c,colors[r.k],left+(flip?width-r.x-r.n:r.x)*scale,top+r.y*scale,r.n*scale,scale);
  };
}
export function disc(c:Context,x:number,y:number,r:number,color:string){
  for(let row=-r;row<=r;row++){
    const half=Math.round(Math.sqrt(r*r-row*row));rect(c,color,x-half,y+row,half*2+1,1);
  }
}
export function line(c:Context,x:number,y:number,x2:number,y2:number,color:string,w=1){
  const n=Math.max(Math.abs(x-x2),Math.abs(y-y2),1);
  for(let i=0;i<=n;i++)rect(c,color,Math.round(x+(x2-x)*i/n),Math.round(y+(y2-y)*i/n),w,w);
}
