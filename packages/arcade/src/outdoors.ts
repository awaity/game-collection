import {rect,type Context} from './display';
import {disc,line,sprite} from './pixel';

const sky=['#7ad6ed','#ffc096','#87dcca','#879aee','#e888a2','#ffd38b'];
export function outdoors(c:Context,cam:number,stage:number,island=false){
  rect(c,sky[stage%sky.length],0,-550,320,800);
  disc(c,240-Math.round(cam*.066),33,21,'#fff6c6');
  for(let i=0;i<14;i++){
    const x=(i*97+4120-Math.round(cam*.18))%412-70,y=77-i*13;
    rect(c,'#fff9dd',x,y,62,4);rect(c,'#fff9dd',x+6,y-4,40,4);rect(c,'#fff9dd',x+14,y-9,18,5);
  }
  for(let x=-Math.floor(cam*.23)%84;x<365;x+=84){
    for(let i=0;i<21;i++)rect(c,island?'#699db8':'#71b696',x-i*3,62+i*4,24+i*6,4);
    for(let i=0;i<5;i++)rect(c,island?'#87c2cc':'#9bcea0',x-i*3,62+i*4,24+i*4,4);
  }
  if(island){
    rect(c,'#28a6b1',0,113,320,140);rect(c,'#e4ffdb',0,113,320,2);
    for(let i=0;i<37;i++)rect(c,'#a9f0d3',i*107%320,118+i*17%73,10,2);
    for(let x=50-Math.round(cam*.54)%157;x<350;x+=157){
      line(c,x,152,x-9,75,'#785146',6);
      for(let b=0;b<6;b++){
        const d=b<3?1:-1;
        for(let i=0;i<10;i++)rect(c,b%2?'#256951':'#32996d',x-6+i*3*d,77-(b%3+2)*i+.42*i*i,5,4+i%4);
      }
    }
  }else{
    rect(c,'#427f79',0,136,320,160);
    for(let i=0;i<15;i++){
      const x=29*i-Math.round(cam*.48)%29,y=120+i%3*5;
      rect(c,'#467260',x-2,y,5,34);disc(c,x,y,16,'#3f8566');disc(c,x-3,y-10,14,'#65ac5b');disc(c,x-9,y-13,5,'#a4d854');
    }
  }
  rect(c,island?'#13627d':'#264661',0,192,320,500);
}

export function field(c:Context,x:number,y:number,w:number,island=false){
  const depth=y>130?270:10;
  rect(c,island?'#ca7251':'#885552',x,y,w,depth);
  rect(c,island?'#ffe78f':'#d6f36f',x,y,w,4);rect(c,island?'#f2ad5d':'#69bb47',x,y+4,w,4);
  if(y<=130)return;
  for(let i=0;i<11;i++){
    const u=x+Math.round((i*29)%(w-10)),v=y+16+i*9;
    rect(c,i%2?'#ffffff25':'#461b4042',u,v,6+i%4,5);rect(c,'#391c3130',u+3,v+5,5,2);
  }
  rect(c,'#432f47',x,272,w,310);
}

const figure=sprite('....kkk....','..kkaaakk..','.kaawaaaak.','.kakkkkkkk.','kakkwwwwk..','kkkwkwkwk..','.kkwwwwwk..','..kbbbbbkk.','.kagggggkak','.kkkgggkkk.','...kkkkk...');
export function scout(c:Context,x:number,y:number,t:number,face:number,colors:string[],size=1.25){
  const [a,b,g]=colors,k='#23273f',w='#ffe2ac';
  const stride=Math.round(Math.sin(t*.35)*3);
  for(const dir of [-1,1])rect(c,k,x-2+dir*(3+stride),y+7-size,5,4);
  figure(c,x,y+6-5.5*size,{a,b,g,k,w},size,face<0);
}

export function finish(c:Context,x:number){
  rect(c,'#25405a',x,83,4,69);disc(c,x+2,82,4,'#ffd65e');
  for(let j=0;j<4;j++)for(let i=0;i<5;i++)rect(c,(i+j)%2?'#fff5d9':'#36405c',x-20+4*i,87+4*j,4,4);
}
