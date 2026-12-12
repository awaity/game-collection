import {rect,type Context} from '@game-collection/arcade/display';
import {disc,line} from '@game-collection/arcade/pixel';
import type {Tide} from './core';

const ink='#182439',gantry='#4a405f',reflection='#ffdf99';

function crane(c:Context,x:number,h:number){
  const y=128-h;
  rect(c,gantry,x,y,5,h);
  rect(c,gantry,x-12,y+7,63,3);
  rect(c,gantry,x-9,y+1,8,9);
  rect(c,gantry,x-5,y+9,17,9);
  rect(c,'#ffb76c',x+4,y+11,6,3);
  line(c,x-11,y+7,x+2,y-10,gantry);
  line(c,x+1,y-10,x+50,y+7,gantry);
  line(c,x+4,y+28,x+27,y+9,gantry,2);
  rect(c,gantry,x+2,y-10,2,15);
  rect(c,gantry,x+37,y+9,1,25);
  rect(c,gantry,x+35,y+32,5,4);
  rect(c,gantry,x-7,118,22,10);
  rect(c,'#fffcb4',x+1,y-12,2,2);
}

export function harbor(c:Context,r:Tide){
  const [sky,dusk,sand,sun,water]=r.route.sky;
  const t=r.tick,cam=Math.floor(r.cam);
  rect(c,sky,0,-540,320,732);
  for(let i=0;i<52;i++){
    const x=(i*43+163-Math.floor(cam*.034))%320,y=20-(i*101)%214;
    rect(c,'#ffefbf',x,y,1,1);
    if(i%7===0){rect(c,'#ffefbf',x-1,y,3,1);rect(c,'#ffefbf',x,y-2,1,5);}
  }
  rect(c,dusk,0,24,320,108);rect(c,sand,0,64,320,65);
  const sx=222-Math.floor(cam*.042);
  disc(c,sx,69,34,sun);
  for(let i=0;i<11;i++){
    const x=((i*97-Math.floor(cam*.08)+412)%412)-74,y=12+(i*37)%76;
    const color=i%2?'#fff3b973':'#60427838';
    rect(c,color,x,y,55+i*3,3);rect(c,color,x+14,y-5,32,5);rect(c,color,x+21,y-8,18,3);
  }
  for(let i=0;i<29;i++){
    const x=i*14-20-Math.floor(cam*.1)%14,h=(i*31+23)%35+10;
    rect(c,'#925571',x,127-h,16,h);rect(c,'#925571',x+4,120-h,5,8);
    for(let j=1;j<4;j++)rect(c,'#ffb478',x+2+j*3,129-h,1,2);
  }
  rect(c,gantry,0,118,320,15);
  for(let i=0;i<4;i++)crane(c,i*135+19-Math.floor(cam*.34)%135,60+(i%2)*17);
  for(let i=0;i<25;i++){
    const x=(i*23-Math.floor(cam*.6)%23)-2;
    rect(c,ink,x,112-i%3*3,21,22);
    rect(c,'#de876b',x+4,116,5,2);
    rect(c,'#de876b',x+11,116,5,2);
  }
  rect(c,water,0,127,320,72);rect(c,'#254466',0,199,320,27);rect(c,'#1a314e',0,226,320,500);
  for(let i=0;i<55;i++){
    const y=192+i*3,x=(i*329+cam+Math.floor(t/4))%354-28;
    rect(c,i%3?'#6adee636':'#10304c87',x,y,7+i%24,2);
  }
  for(let i=0;i<88;i++){
    const x=(97*i+Math.floor(t*.26)-cam+3200)%348-15,y=128+(i*13)%65;
    rect(c,Math.abs(x-sx)<28?reflection:i%2?'#65c6bf':'#294765',x,y,5+i%12,1+i%2);
  }
  for(const l of r.floor.platforms){
    const x=l.x-cam,y=l.y;
    if(x>320||x+l.w<0)continue;
    if(y===152){
      rect(c,ink,x+5,y+8,8,42);rect(c,ink,x+67,y+8,8,42);
      line(c,x+8,y+10,x+65,y+39,ink,3);line(c,x+72,y+10,x+16,y+39,ink,3);
      rect(c,'#496486',x+3,y+20,12,4);rect(c,'#496486',x+65,y+20,12,4);
    }
    rect(c,ink,x,y,l.w,10);rect(c,'#a5cdc3',x,y,l.w,2);
    rect(c,'#475574',x,y+3,l.w,4);
    for(let i=x+4;i<x+l.w-4;i+=12){rect(c,'#fbc974',i,y+3,5,2);rect(c,'#fbc974',i-1,y+5,5,2);}
  }
  for(const x of r.floor.coils){
    const left=x-cam-17;
    rect(c,ink,left,147,34,5);
    for(let j=0;j<6;j++)rect(c,r.live(x)?'#fff4a6':'#6ebfae',left+j*6,145,4,5);
    if(r.live(x))for(let j=0;j<6;j++)line(c,left+j*6,145-(j+t)%2*12,left+6+j*6,133+(j+t)%2*12,'#ffe869',2);
  }
  const gate=r.end-cam-20;
  rect(c,ink,gate,102,6,50);rect(c,ink,gate-8,94,22,16);
  const locked=r.bots.some(b=>b.kind==='warden');
  if(locked)rect(c,'#f55669',gate-3,101,12,3);
  else {line(c,gate,97,gate+6,102,'#65fbd8',2);line(c,gate+6,102,gate,107,'#65fbd8',2);}
}
