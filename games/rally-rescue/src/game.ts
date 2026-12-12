import {rect,text} from '@game-collection/arcade/display';
import {disc,sprite} from '@game-collection/arcade/pixel';
import {scout} from '@game-collection/arcade/outdoors';
import type {Cartridge} from '@game-collection/arcade/types';
import {Rally,basins} from './core';
const k='#342739',w='#fffad8',road='#177659';
const car=sprite('.kkkkkkk.','kwwgggwwk','kkgggggkk','kgkkkkkgk','.gbbbbbg.','.ggggggg.','kggkkkggk','kkgkwkgkk','krgkkkgrk','.kkkkkkk.');
const game:Cartridge<Rally>={
  slug:'rally-rescue',title:'风沙救援队',width:304,height:200,duo:true,stages:basins,buttons:['发射','投球'],accent:'#ffcd72',
  create:o=>new Rally(o),status:g=>[`耐久 ${g.crew.map(p=>p.hp).join('·')}`,g.rescued===g.camps.length?'返回平台':`营救 ${g.rescued}/${g.camps.length}`],
  draw(c,g){
    rect(c,['#ecc478','#d6a164','#c48259','#d38e6a','#ccae73','#efad62'][g.stage],0,0,304,200);
    for(let x=0;x<305;x+=14)for(let y=0;y<200;y+=15)if((x+y)%3===0)rect(c,'#92564256',x,y,6,2);
    rect(c,road,110,161,84,36);rect(c,'#50b27b',113,164,78,30);
    for(const q of g.rocks){disc(c,q.x,q.y,12,'#844946');disc(c,q.x-1,q.y-3,10,'#ab6550');rect(c,'#e59165',q.x-8,q.y-10,10,3);}
    for(const p of g.camps){
      rect(c,p.open?'#9f9659':'#8c4831',p.x-13,p.y-10,26,21);
      if(!p.saved)scout(c,p.x,p.y,0,1,['#f1d09b','#ef4e42','#f9edbc']);
      if(!p.open)for(let i=-12;i<=12;i+=6)rect(c,k,p.x+i,p.y-11,2,23);
      if(!p.saved){rect(c,k,p.x+12,p.y-22,2,26);rect(c,p.open?road:'#d83b46',p.x-6,p.y-24,18,10);text(c,'+',p.x+3,p.y-19,12,w);}
    }
    for(const s of g.shots){
      if(s.arc)disc(c,s.x,s.y,4,'#2d283442');
      disc(c,s.x,s.y-(s.arc?Math.sin(s.time*Math.PI/21)*18:0),s.arc?4:2,s.hostile?'#e12043':s.arc?'#4a4cc9':w);
    }
    for(const e of g.blasts){disc(c,e.x,e.y,32-2*e.life,'#fffab785');disc(c,e.x,e.y,e.life,'#ffb52b');}
    for(const d of g.drones){disc(c,d.x,d.y,7,k);rect(c,'#ef4964',d.x-10,d.y-4,20,5);rect(c,w,d.x-2,d.y-2,4,3);}
    for(const d of g.parts)text(c,d.fast?'快':'+',d.x,d.y,12,road);
    for(const [i,p] of g.crew.entries()){
      if(!p.hp){text(c,'×',p.x,p.y,12,k);continue;}
      const x=p.x+p.dx*42,y=p.y+p.dy*42;
      if(!p.wait){rect(c,k,x-5,y,11,1);rect(c,k,x,y-5,1,11);}
      car(c,p.x,p.y,{k,w,b:'#6ee2e3',r:'#ed5c46',g:p.grace&&g.tick%8<4?w:i?'#ffb038':'#32b697'},1.8);
      rect(c,w,p.x+p.dx*10-2,p.y+p.dy*10-2,4,4);
      if(p.wait)rect(c,'#6053b5',p.x-8,p.y+10,p.wait/53*16,2);
    }
  },
};
export default game;
