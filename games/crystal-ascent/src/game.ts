import {rect} from '@game-collection/arcade/display';
import {scout} from '@game-collection/arcade/outdoors';
import {disc,line,sprite} from '@game-collection/arcade/pixel';
import type {Cartridge} from '@game-collection/arcade/types';
import {Climb,peaks,floor} from './core';
const bell=sprite('...y...','..yyy..','.yyyyy.','.yyyyy.','yyyyyyy','...y...');
const game:Cartridge<Climb>={
  slug:'crystal-ascent',title:'冰铃峰',stages:peaks,buttons:['敲冰','跳跃'],width:240,height:208,accent:'#aaf1ff',
  create:o=>new Climb(o),status:g=>[`体力 ${g.hp}`,`${g.peak}/${g.layers.length} 层`,`${Math.ceil((7200-g.tick)/60)} 秒`],
  draw(c,g){
    const p=g.hero,cam=Math.min(0,Math.max(p.y-118,floor(g.layers.length)-46));
    rect(c,['#85cae0','#395089','#926ba0','#517599','#619a9d','#47326a'][g.stage],0,0,240,210);
    disc(c,186,38,21,'#faf3ce');
    for(const x of [20,136,211])for(let j=0;j<40;j++){
      const y=45+x%46+j*4;
      rect(c,j<7?'#f4faff':'#6986b3',x-j*3,y,6*j+3,4);
      rect(c,j<7?'#ceedff':'#586d9e',x,y,j*3+2,4);
    }
    for(let i=0;i<63;i++)rect(c,'#ffffffb0',(i*47+400*g.wind+240)%240,(i*89+g.tick*.4)%208,2,2);
    c.save();c.translate(0,-Math.round(cam));
    rect(c,'#83dcf7',0,188,240,21);rect(c,'#fffafe',0,188,240,5);
    for(const l of g.layers){
      for(let x=0;x<240;x+=16){
        const thin=x===l.gap-8;
        if(thin&&l.open)continue;
        rect(c,'#2b5381',x,l.y,16,10);rect(c,thin?'#fff8ce':'#62b6e5',x,l.y,15,8);
        rect(c,thin?'#ffc962':'#e1fbff',x,l.y,15,3);
        if(thin){line(c,x+6,l.y,x+10,l.y+4,'#805472');line(c,x+10,l.y+4,x+7,l.y+8,'#805472');}
        else if(x%3===0)for(let i=0;i<6;i++)rect(c,'#b4e8ff',x+3+i/2,l.y+7+i,6-i,1);
      }
      if(l.tea){rect(c,'#b94340',l.tea-5,l.y-10,10,10);rect(c,'#ffd875',l.tea-6,l.y-11,12,3);}
      if(l.patrol){disc(c,l.patrol,l.y-7,7,'#553769');for(const dx of [-4,2])rect(c,'#fcbea3',l.patrol+dx,l.y-9,3,3);}
    }
    const top=floor(g.layers.length);
    scout(c,g.summit,top-10,0,-1,['#f5c449','#341847','#d37b57']);bell(c,g.summit,top-32,{y:'#ffd45c'},2);
    scout(c,p.x,p.y,g.tick,g.facing,[g.grace?'#ffceac':'#f24d59','#ffe99e','#334079']);
    const ax=p.x+g.facing*7,ay=p.y-(g.swing?24:9);
    line(c,ax,p.y,ax,ay,'#563346',2);rect(c,'#385973',ax-5,ay,12,6);rect(c,'#d9fbfc',ax-5,ay,12,2);
    c.restore();
  },
};
export default game;
