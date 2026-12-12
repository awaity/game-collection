import type {Flight} from './flight';
import {rect,text,type Context} from './display';
import {disc,sprite} from './pixel';
const k='#192342',w='#fffee5',g='#ffda69';
const enemy=sprite('...k...k...','..krkkkrk..','...krrrk...','.kkkrgrkkk.','krrrwwwrrrk','kkkkwrwkkkk','....krk....','.....k.....');
export function skyUnits(c:Context,r:Flight,space=false){
  for(const u of r.units){
    const x=Math.round(u.x),y=Math.round(u.y);
    enemy(c,x,y,{k,w,g,r:space?'#ec4cd2':'#ed5840'},u.boss?4:u.leader?1.65:1.25);
    if(u.leader&&!u.boss)text(c,'★',x,y-11,8,g);
    if(u.boss){
      rect(c,k,24,6,152,6);rect(c,'#ff5263',25,7,150*u.hp/u.max,4);
      rect(c,k,x-13,y-1,26,6);rect(c,'#72ffd1',x-10,y,20,3);
    }
  }
  for(const b of r.shots){
    if(b.enemy){disc(c,b.x,b.y,3,'#cf1d64');disc(c,b.x,b.y,1,'#ffffb1');}
    else{rect(c,k,b.x-1.6,b.y-4,3,8);rect(c,space?'#65ffe5':'#fff788',b.x-1,b.y-3,2,6);}
  }
  for(const d of r.loot){
    disc(c,d.x,d.y,8,k);disc(c,d.x,d.y,7,d.kind==='core'?'#56f5f5':g);
    text(c,({roll:'旋',split:'散',repair:'+',core:'晶'})[d.kind],d.x,d.y,10,k);
  }
  for(const v of r.flash){disc(c,v.x,v.y,15-v.t,'#f36b42');disc(c,v.x,v.y,Math.ceil(v.t*.6),g);}
}
