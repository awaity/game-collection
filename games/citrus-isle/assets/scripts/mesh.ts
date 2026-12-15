/** A pocket-sized modelling kit. Bake soft light into vertices and merge each prop into one draw. */
type XYZ=[number,number,number];
const tau=Math.PI*2;
export class Clay {
  positions:number[]=[];
  colors:number[]=[];
  indices:number[]=[];
  private point(x:number,y:number,z:number,color:string,light=1){
    const rgb=parseInt(color,16),index=this.positions.length/3;
    if(index>=65535)throw Error('Split this island prop into two meshes');
    this.positions.push(x,y,z);
    this.colors.push((rgb>>16)*light/255,(rgb>>8&255)*light/255,(rgb&255)*(.1+.9*light)/255,1);
    return index;
  }
  face(a:XYZ,b:XYZ,c:XYZ,d:XYZ,color:string,light=1){
    const n=this.point(...a,color,light);for(const p of [b,c,d])this.point(...p,color,light);
    this.indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,roll=0){
    const co=Math.cos(roll),si=Math.sin(roll);
    const p=(a:number,b:number,c:number):XYZ=>[x+(a*w*co-b*h*si)/2,y+(a*w*si+b*h*co)/2,z+c*d/2];
    for(const s of [-1,1]){
      this.face(p(-1,s,1),p(1,s,1),p(1,s,-1),p(-1,s,-1),color,s>0?1:.63);
      this.face(p(s,1,1),p(s,-1,1),p(s,-1,-1),p(s,1,-1),color,s>0?.79:.93);
      this.face(p(1,1,s),p(1,-1,s),p(-1,-1,s),p(-1,1,s),color,s>0?.91:.72);
    }
  }
  private revolve(x:number,y:number,z:number,rx:number,ry:number,rz:number,profile:XYZ[],color:string,sides:number){
    const start=this.positions.length/3;
    for(const [j,[r,h,ny]] of profile.entries())for(let i=0;i<sides;i++){
      const a=tau*i/sides,u=Math.cos(a),v=Math.sin(a);
      const sun=(-.42*u+.24*v)*Math.sqrt(1-ny*ny)+ny*.86;
      const n=this.point(x+u*rx*r,y+h*ry,z+v*rz*r,color,.81+.19*sun+.042*h);
      const next=i===sides-1?start+j*sides:n+1;
      if(j)this.indices.push(n,next,n-sides,next,next-sides,n-sides);
    }
  }
  oval(x:number,y:number,z:number,rx:number,ry:number,rz:number,c:string,sides=10){
    this.revolve(x,y,z,rx,ry,rz,[[0,-1,-1],[.7,-.72,-.72],[1,-.1,-.1],[.91,.48,.48],[.55,.85,.85],[0,1,1]],c,sides);
  }
  tub(x:number,y:number,z:number,r:number,h:number,c:string,top=r,sides=16,stretch=1){
    this.revolve(x,y,z,r,h/2,r*stretch,[[0,-1,-1],[1,-1,0],[top/r,.9,0],[top*.98/r,1,1],[0,1,1]],c,sides);
  }
}
