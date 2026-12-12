import {rect,text,type Context} from './display';
import {disc,line,sprite} from './pixel';
import {Bout,spirits,type Fighter} from './bout';
const shadow='#302139',ivory='#fff3cb',gold='#ffcc54';
const body=sprite('..kkkkkk...','.kggggggk..','kggggggggk.','kkkkkkkkkk.','.kwwwwkwk..','.kwwwwwwk..','..kkkkkk...','.kbbggbbk..','kgbbbbbbgk.','kggbwwbggk.','.kkbbbbkk..','..kkkkkk...','..kgbbgk...','..kk..kk...');
function fighter(c:Context,g:Bout,p:Fighter){
  const i=g.crew.indexOf(p),enemy=i===-1,spire=g.style==='spire'&&!enemy;
  const hue=enemy?['#ff5564','#dd834a','#aa63b5'][p.kind]:spire?spirits[p.kind].color:i?gold:'#63ebdc';
  const x=Math.round(p.x),y=Math.round(p.y),k=shadow,w=p.stun?'#ff7777':'#ffdc9f';
  const d=p.face,weapon=p.gear===1||spire&&p.kind===2;
  rect(c,'#261c3855',x-15,y+1,30,4);
  const step=p.stun?1:Math.sin(g.tick*.12)*2;
  for(const side of [-1,1])rect(c,k,x-4+side*(5+step),y-7,8,10);
  body(c,x,y-20,{k,w,g:hue,b:p.guard?'#7063aa':'#3a475c'},enemy&&p.kind===2?2.7:2,d<0);
  const edge=x+d*(p.hit?26:10),ay=y-(p.hit&&p.low?6:p.guard?27:17);
  line(c,x+d*6,y-18,edge,ay,k,5);disc(c,edge,ay,p.gear===2?7:5,hue);
  if(weapon)line(c,edge,ay,edge+d*17,ay-(p.hit?0:19),gold,4);
  if(spire){
    for(const side of [-1,1])line(c,x+side*6,y-31,x+side*10,y-39,hue,3);
    if(p.kind===0)for(let n=0;n<5;n++)line(c,edge,ay,edge+11*d,ay-11+4*n,ivory,2);
    if(p.kind===1)rect(c,'#77809a',edge-7,ay-9,14,13);
    if(p.kind===3)for(let n=0;n<3;n++)line(c,edge,ay-4+n*3,edge+d*9,ay-6+n*3,ivory);
  }
  if(p.hit)for(let n=0;n<3;n++)rect(c,ivory,edge+d*6,ay-4+n*4,d*(9-2*n),1);
  if(p.windup)text(c,'!',x,y-56,14,'#ffed58');
  rect(c,k,x-13,y-46,26,4);rect(c,hue,x-12,y-45,24*p.hp/p.max,2);
  if(!enemy&&g.crew.length>1)text(c,`${i+1}P`,x,y-54,9,ivory);
}
export function fightArt(c:Context,g:Bout){
  const port=g.style==='harbor',spire=g.style==='spire',bamboo=g.style==='ring',club=g.style==='club';
  const sky=port?['#f69774','#f6c66f','#8279b2'][Math.floor(g.stage/3)]:spire?'#434473':bamboo?'#a5dfaf':'#92d7ef';
  rect(c,sky,0,-450,320,1020);disc(c,245,21,26,ivory);
  const shift=Math.round((g.wave-1)*53+g.walk*.7);
  for(let j=-1;j<13;j++){
    const x=j*32-shift%32,y=23+Math.abs((j*21+g.stage*14)%36);
    if(bamboo){
      rect(c,'#328a61',x,-400,7,510);for(let z=0;z<6;z++){rect(c,'#235842',x-1,21*z,9,3);line(c,x,z*21,x+19,z*21-10,'#399569',3);}
    }else if(spire){
      rect(c,'#262948',x,25,31,75);rect(c,'#995253',x,0,6,100);rect(c,gold,x+6,33,21,3);rect(c,'#584e6b',x+10,39,12,37);
    }else{
      rect(c,port?'#5c546e':'#ebcca0',x,port?y:24,32,81);rect(c,port?'#303e5c':'#a3534a',x,port?y:24,32,5);
      for(let n=0;n<3;n++)rect(c,port?'#ffb650':'#477798',x+3+10*n,port?y+8:35,7,16);
    }
  }
  if(port){
    rect(c,'#367786',0,69,320,22);
    for(let i=0;i<6;i++){const x=i*73-shift%73;rect(c,shadow,x,63,5,32);line(c,x,70,x+72,77,ivory);}
  }else if(g.style==='school'){
    rect(c,'#884450',196,40,88,47);rect(c,'#ffe289',191,31,98,22);text(c,'小 卖 部',240,42,13,shadow);
  }
  rect(c,club?'#358c73':port?'#9c5f57':spire?'#73536e':'#bc8557',0,91,320,500);
  for(let j=0;j<20;j++)rect(c,'#2a1a343a',0,90+j*14,320,2);
  if(club){
    for(let t=0;t<100;t++)rect(c,ivory,160+37*Math.cos(t*.063),132+22*Math.sin(t*.063),2,2);
    rect(c,ivory,160,64,2,67);rect(c,'#ff5162',162,65,26,16);rect(c,gold,162,65,26*g.wonFlag/(300+80*g.stage),16);
  }
  if(spire&&g.stage===5){
    rect(c,shadow,265,33,32,57);text(c,'师',281,65,17,ivory);
    if(g.outcome!=='won')for(let j=0;j<4;j++)rect(c,'#b17d62',267+j*9,33,2,57);
  }
  for(const d of g.pickups){disc(c,d.x,d.y,9,shadow);text(c,d.gear===1?'棒':'拳',d.x,d.y,11,gold);}
  for(const f of [...g.foes,...g.crew].sort((a,b)=>a.y-b.y))if(f.hp)fighter(c,g,f);
  if(g.banner&&!club&&!bamboo){rect(c,shadow,122,5,76,16);text(c,`第 ${g.wave} 轮`,160,13,10,ivory);}
}
