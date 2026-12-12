import {rect,text,type Context} from './display';
import {scout} from './outdoors';
import {disc,line} from './pixel';
import type {Match} from './match';
const chalk='#fff1cc',k='#182e43',gold='#ffdb52';
function skyline(c:Context,stage:number){
  const night=stage%2===1;
  rect(c,night?'#342f67':'#a36da4',0,-450,320,480);
  rect(c,night?'#715286':'#e98a7d',0,-60,320,90);
  disc(c,night?91:242,-51,19,chalk);
  for(let i=0;i<16;i++){
    const h=22+(i*37+stage*13)%69;
    rect(c,'#673f6f',i*21,30-h,20,h);
    for(let j=8;j<h;j+=10)rect(c,'#eaa071',i*21+3,30-h+j,9,3);
  }
  rect(c,'#322c55',0,184,320,490);
  for(let i=0;i<13;i++){
    const y=192+(i*17+stage*9)%49;
    rect(c,'#584076',i*27,y,25,240);
    for(let j=0;j<6;j++)rect(c,j%3?'#8a6487':'#ffd789',i*27+4,y+5+j*12,12,6);
  }
  for(let i=0;i<12;i++)rect(c,k,i*29,184,3,19);
  rect(c,k,0,197,320,4);
}
function stands(c:Context,stage:number){
  rect(c,'#1b405b',0,-450,320,1000);
  for(const edge of [-1,1]){
    const start=edge<0?0:184;
    for(let row=0;row<5;row++){
      const y=start+edge*(11+row*10);
      rect(c,'#102e46',0,y+4,320,3);
      for(let i=0;i<32;i++){
        const hue=[gold,'#dd495c','#6ae2d0',chalk][(i*13+row*7+stage)%4];
        rect(c,hue,i*10+2,y,6,4);rect(c,chalk,i*10+3,y-3,4,3);
      }
    }
    for(let i=0;i<9;i++)rect(c,i%2?'#e14858':'#348b9c',i*40,start+edge*61-5,38,10);
  }
  for(const x of [36,276]){
    rect(c,k,x,-123,5,65);
    rect(c,k,x-18,-125,40,18);
    for(let n=0;n<10;n++)rect(c,chalk,x-15+n%5*7,-122+Math.floor(n/5)*7,5,5);
  }
}
export function court(c:Context,g:Match,basket=false){
  if(basket)skyline(c,g.stage);else stands(c,g.stage);
  for(let i=0;i<40;i++){
    const h=12+(i*13+g.stage*15)%52;
    if(basket){rect(c,'#494069',i*9,33-h,9,h);rect(c,'#fec05f',i*9+2,37-h,3,4);}
    else for(let j=0;j<4;j++)disc(c,i*8,5+j*8,3,[gold,'#dd495c','#6ae2d0',chalk][(i*j+g.stage+j)%4]);
  }
  for(let i=0;i<16;i++)rect(c,basket?(i%2?'#d88851':'#dc945c'):(i%2?'#309864':'#359f68'),i*20,30,20,154);
  for(const y of [33,178])rect(c,chalk,9,y,302,2);
  for(const x of [9,159,309])rect(c,chalk,x,33,2,147);
  for(let i=0;i<120;i++)rect(c,chalk,159+29*Math.cos(i*.053),105+27*Math.sin(i*.053),2,2);
  for(const d of [-1,1]){
    const x=d===1?26:294;
    if(basket){
      for(let i=-64;i<65;i++)rect(c,chalk,x+d*Math.sqrt(95**2-i**2),106+i,2,2);
      rect(c,'#404471',x-d*14,68,4,42);rect(c,'#e9edfc',x-d*17,51,10,34);
      line(c,x-6,74,x+1,87,chalk,2);line(c,x+8,74,x+4,87,chalk,2);rect(c,'#ee3b39',x-9,72,19,4);
    }else{
      rect(c,chalk,x+28*d,62,2,88);for(const y of [62,149])rect(c,chalk,x-16*d,y,44*d,2);
      rect(c,k,x-26*d,81,d*11,50);for(let y=81;y<=131;y+=5)rect(c,chalk,x-26*d,y,d*11,1);
    }
  }
  const b=g.ball;
  rect(c,'#25324352',b.x-5,b.y+1,10,3);
  for(const [i,p] of g.team.entries()){
    const hue= i>=2?'#ee4958':i?gold:'#43dce7';
    rect(c,'#15263555',p.x-9,p.y,18,4);
    scout(c,p.x,p.y-9,p.stun?0:g.tick,i<2?1:-1,[p.stun?'#bbafbd':hue,chalk,hue],1.38);
    if(i<g.players)text(c,`${i+1}P`,p.x,p.y-32,9,k);
    if(!g.shot&&g.owner===i)rect(c,gold,p.x-7,p.y+4,14,3);
  }
  const z=b.z+(basket&&g.shot&&g.shot.pass===-1?30*g.shot.time/g.shot.ticks:0);
  if(g.shot?.power)for(let i=1;i<6;i++)disc(c,b.x-g.shot.side*i*4,b.y-z-4,6-i,gold);
  disc(c,b.x,b.y-z-4,6,k);disc(c,b.x,b.y-z-4,5,basket?'#ff9129':chalk);
  if(basket)rect(c,k,b.x,b.y-z-9,1,10);else disc(c,b.x,b.y-z-4,2,k);
  rect(c,k,98,5,124,17);rect(c,gold,100,18,1.2*g.energy,2);
  text(c,g.banner?g.message:`${g.home} : ${g.away}    ${g.goal} 分胜`,160,11,10,chalk);
}
