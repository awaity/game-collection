import {rect,text} from '@game-collection/arcade/display';
import {disc,line} from '@game-collection/arcade/pixel';
import type {Cartridge} from '@game-collection/arcade/types';
import {Tide,extraLives} from './core';
import {routes} from './routes';
import {harbor} from './harbor';
import {pilot,skate,wing,warden,badge} from './sprites';

const k='#131d37',w='#fffce2',g='#ffca5b',red='#ff4969';
const foes={k,w,g,a:red,b:'#8e2e5a',d:'#404060'};
const supplies={fan:['散','#dd4b7b'],boost:['速','#167eae'],guard:['盾','#6455af'],repair:['+','#00826a'],pulse:['波','#b85917']};
const game:Cartridge<Tide>={
  slug:'tide-strike',title:'潮汐突击',duo:true,stages:routes.map(r=>r.name),buttons:['开火','跳跃','脉冲'],bleed:true,
  code:extraLives,bonusLabel:'30 命练习',
  create:({players,bonus,stage})=>new Tide(players,bonus,stage),
  status:r=>[...r.pilots.map((p,i)=>`${i+1}P ×${p.lives}  波${p.pulse}`),`${r.score} 分`],
  draw(c,r,menu){
    harbor(c,r);
    const cam=Math.floor(r.cam),t=r.tick;
    for(const d of r.drops){
      const x=d.x-cam,y=d.y+Math.round(Math.sin(t*.1)*2)-2;
      if(x< -14||x>334)continue;
      const [label,color]=supplies[d.type];
      badge(c,x,y,{w,k,a:g,g:color},1.7);text(c,label,x,y,10,w);
    }
    for(const b of r.bots){
      const x=Math.round(b.x-cam),y=Math.round(b.y);
      if(x< -24||x>344)continue;
      const colors=b.flash?{...foes,a:w,b:g}:foes;
      if(b.kind==='warden'){
        warden(c,x,y,colors,2.4);
        rect(c,k,101,10,118,7);rect(c,red,103,12,Math.ceil(114*b.hp/b.max),3);
      }else if(b.kind==='wing')wing(c,x,y,colors,1.6);
      else if(b.kind==='skate')skate(c,x,y,colors,2);
      else{
        rect(c,k,x-10,y-6,20,17);rect(c,colors.a,x-7,y-4,14,10);
        rect(c,k,x-12,y-2,12,5);rect(c,g,x-4,y-1,3,3);
      }
      if(b.wait<=16&&b.kind!=='skate'){
        const alertY=y-(b.kind==='warden'?33:16);
        rect(c,k,x-4,alertY-6,8,12);text(c,'!',x,alertY,11,g);
      }
    }
    for(const s of r.sparks){
      const x=Math.round(s.x-cam),y=Math.round(s.y);
      if(s.hostile){disc(c,x,y,4,k);disc(c,x,y,3,red);rect(c,w,x-1,y-1,2,2);}
      else{line(c,x-s.dx,y-s.dy,x,y,'#ef8a33',3);rect(c,w,x,y,3,2);}
    }
    r.pilots.forEach((p,i)=>{
      if(!p.lives)return;
      const x=Math.round(p.x-cam),y=Math.round(p.y),a=i?'#ff9853':'#36e3c9',b=i?'#bc433d':'#1176a2';
      if(p.guard)disc(c,x,y,15,'#62ffff76');
      const stride=p.grounded?p.walk?Math.round(Math.sin(t*.34)*3):0:3;
      for(const d of [-1,1]){
        rect(c,k,x-2+d*(3+stride),y+4,4,6);rect(c,a,x-2+d*(3+stride),y+7,4,2);
      }
      pilot(c,x,y-3,{k,w,a:p.grace&&t%8<4?w:a,b,g,c:'#acfcff',d:'#3496bc',r:'#de4158'},1.3,p.face<0);
      if(r.pilots.length===2||p.fan||p.boost){
        const label=`${i+1}P${p.fan?' 散':''}${p.boost?' 速':''}`;
        rect(c,k,x-14,y-26,28,10);text(c,label,x,y-21,8,a,27);
      }
    });
    for(const f of r.bursts)for(let i=0;i<10;i++){
      const a=i*Math.PI/5,d=f.age*1.55;
      rect(c,i%2?g:w,f.x-cam+Math.cos(a)*d,f.y+Math.sin(a)*d,4,4);
    }
    if(r.wave)for(let x=0;x<320;x+=5){const y=(22-r.wave)*9;rect(c,'#8bfff5ce',x,y+Math.sin(x*.2)*4,6,3);}
    if(!menu){rect(c,k,4,4,312,3);rect(c,'#91fff1',5,5,310*Math.max(...r.pilots.map(p=>p.x))/r.end,1);}
  },
};
export default game;
