import {rect,text} from '@game-collection/arcade/display';
import {disc,sprite} from '@game-collection/arcade/pixel';
import {scout} from '@game-collection/arcade/outdoors';
import type {Cartridge} from '@game-collection/arcade/types';
import {Courtyard,courts,w} from './core';
const mask=sprite('p.......p','pp.....pp','ppppppppp','pwwpppwwp','ppkkpkkpp','pppwwwppp','.pppkppp.','..ppppp..');
const X=(i:number)=>i%w*18+9,Y=(i:number)=>Math.floor(i/w)*18+9;
const k='#271f36',gold='#ffce64';
const game:Cartridge<Courtyard>={
  slug:'spark-maze',title:'花火迷阵',stages:courts,duo:true,buttons:['花火'],accent:gold,
  width:270,height:198,create:o=>new Courtyard(o),
  status:r=>[`心 ${r.crew.map(p=>p.hp).join('·')}`,`面具 ${r.masks.length}`,`焰 ${r.crew.map(p=>p.size).join('·')}`],
  draw(c,r){
    rect(c,['#296355','#326374','#455981','#674473','#8c4456','#574185'][r.stage],0,0,270,198);
    r.walls.forEach((tile,i)=>{
      const x=X(i),y=Y(i);
      if(tile){
        const brick=tile===1;
        rect(c,k,x-9,y-9,18,18);rect(c,brick?'#d85d41':'#626580',x-8,y-8,16,14);
        rect(c,brick?'#ffad61':'#91a6b5',x-8,y-8,16,3);
        rect(c,brick?'#983848':'#393b58',x-6,y-4,12,9);
        if(brick){rect(c,gold,x-5,y-1,10,2);rect(c,gold,x-1,y-4,2,8);}
        else if(y===9&&i%3===1){disc(c,x,y,6,'#ef4749');rect(c,gold,x-2,y-5,4,10);}
      }else if(i===r.exit){
        rect(c,k,x-8,y-9,16,18);text(c,r.masks.length?'锁':'门',x,y,14,r.masks.length?'#cc7057':'#85ff9e');
      }else if(i%2)rect(c,'#ffffff20',x-6,y-6,12,1);
    });
    for(const [at,boost] of r.gifts){disc(c,X(at),Y(at),7,k);text(c,boost?'焰':'袋',X(at),Y(at),10,gold);}
    for(const b of r.sparks){
      const x=X(b.at),y=Y(b.at);
      disc(c,x,y,7,k);rect(c,b.time<20?'#ff6150':gold,x-4,y-4,9,8);rect(c,'#fffbd8',x,y-9,2,5);
    }
    for(const [at,t] of r.fire){disc(c,X(at),Y(at),9,'#ff6c37');disc(c,X(at),Y(at),3+t%5,'#fff06c');}
    for(const m of r.masks)mask(c,X(m.at),Y(m.at),{k,w:'#fff8d8',p:'#f45788'},1.8);
    r.crew.forEach((p,i)=>{if(p.hp&&(!p.grace||r.tick%6<4))scout(c,X(p.at),Y(p.at)-1,r.tick,1,[i?gold:'#44e7ed','#ff6644','#43569e']);});
  },
};
export default game;
