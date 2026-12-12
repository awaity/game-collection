import {rect,text,type Context} from './display';
import {disc,line} from './pixel';
import {outdoors,scout} from './outdoors';
import type {Passage} from './passage';

const dark='#20223a',ivory='#ffedb4',gold='#ffc651';
export function passage(c:Context,g:Passage,place:'night'|'tower'|'forest'|'bridge',long=false){
  const night=place==='night',sea=place==='bridge',trees=place==='forest';
  const p=g.hero,x0=g.cam;
  if(night){
    rect(c,'#302756',0,-450,320,990);disc(c,236,35,24,ivory);
    for(let i=0;i<65;i++)rect(c,'#ffd796',i*17%320,i*37%92,1,1);
    for(let i=0;i<12;i++){
      const x=32*i-Math.round(x0*.3)%32,y=76+i%4*9;
      rect(c,'#493967',x,y,30,124);
      for(let j=0;j<3;j++)rect(c,'#db8455',x+4+j*8,y+6,3,8);
    }
  }else outdoors(c,x0,g.stage,sea);
  c.save();c.translate(-x0,0);
  for(const l of g.ground){
    if(l.x>x0+325||l.x+l.w<x0-4)continue;
    if(trees&&l.y<130){
      rect(c,'#74432e',l.x+l.w*.5-8,l.y,16,200-l.y);
      for(let j=0;j<6;j++)disc(c,l.x+11+j*15,l.y+7,10,'#268456');
    }
    if(sea){
      for(let i=8;i<l.w;i+=54)rect(c,'#5c4744',l.x+i,l.y,6,43);
      rect(c,'#834637',l.x,l.y,l.w,8);
    }else rect(c,night?'#19182b':trees?'#76553b':'#865949',l.x,l.y,l.w,l.y>=150?370:trees||night?8:77);
    rect(c,night?'#8765ac':trees?'#a4e868':sea?'#ffda85':'#2d5963',l.x,l.y,l.w,4);
    if(place==='tower'&&l.y<130){
      for(let j=0;j<4;j++)rect(c,'#ffcf60',l.x+11+j*20,l.y+20,8,26);
      for(let j=0;j<9;j++)rect(c,'#468283',l.x+10*j,l.y-2,8,5);
    }
  }
  const e=g.exit;
  rect(c,dark,e.x-13,e.y-24,26,34);rect(c,g.ready()?'#54d68b':'#92516a',e.x-10,e.y-21,20,31);
  if(trees)scout(c,e.x,e.y,0,-1,['#f67a9d',ivory,'#743e58']);
  if(!g.ready())for(let i=-9;i<=9;i+=6)rect(c,dark,e.x+i,e.y-20,2,30);
  for(const t of g.tokens){disc(c,t.x,t.y,9,dark);text(c,t.icon,t.x,t.y,12,gold);}
  for(const w of g.watch){
    scout(c,w.x,w.y,g.tick,w.x<p.x?-1:1,[w.flinch?'#fffceb':'#a9364e','#fd9044','#653a74'],w.boss?2.2:1.35);
    if(w.boss)rect(c,'#ffe097',w.x-13,w.y-26,w.hp*2,3);
    if(w.wait<21)text(c,'!',w.x,w.y-21,13,gold);
  }
  for(const b of g.lights){disc(c,b.x,b.y,4,b.enemy?'#ed4c37':'#47dacc');rect(c,ivory,b.x-2,b.y-1,5,2);}
  const hue=night?'#9670cb':trees?'#338373':sea?'#8b66bf':'#d1483f';
  if(!g.grace||g.tick%6<4){
    line(c,p.x,p.y-1,p.x-p.face*19,p.y-6+Math.sin(g.tick*.25)*4,hue,3);
    scout(c,p.x,p.y,g.tick,p.face,[hue,gold,'#1f5575'],1.6);
    if(g.strike){
      const x=p.x+g.reach*p.face;
      if(long){
        for(let j=8;j<=g.reach;j+=6){disc(c,p.x+j*p.face,p.y,3,dark);disc(c,p.x+j*p.face,p.y,2,gold);}
        disc(c,x,p.y,5,ivory);
      }else{
        line(c,p.x+6*p.face,p.y,x,p.y-15+2*g.strike,ivory,3);
        line(c,p.x+6*p.face,p.y+2,x,p.y-13+2*g.strike,'#74f4f5');
      }
    }
  }
  c.restore();
}
