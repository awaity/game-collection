import type {Cartridge} from '@game-collection/arcade/types';
import {arenaStatus} from '@game-collection/arcade/arena';
import {partners,platforms} from '@game-collection/arcade/arena-art';
import {rect} from '@game-collection/arcade/display';
import {disc,sprite} from '@game-collection/arcade/pixel';
import {Frost,slopes} from './core';

const ice=sprite('...ggg...','..gwwwg..','.gbbbbbg.','kbawawabk','kkakwkakk','..bbbbk..','.gg...gg.');
const game:Cartridge<Frost>={
  slug:'frost-roll',title:'霜球快递',stages:slopes.map(s=>s[0]),buttons:['喷雪','跳跃'],accent:'#96edff',duo:true,bleed:true,
  create:o=>new Frost(o.stage,o.players),status:arenaStatus,
  draw(c,r){
    rect(c,['#5774af','#463965','#526ea5','#6d5c9f','#8c758f','#214474'][r.stage],0,-500,320,1100);
    disc(c,271,31,17,'#fdf9db');
    for(let i=0;i<5;i++)for(let j=0;j<42;j++){
      const x=i*87-j*2,y=33+(i%2)*36+j*3;
      rect(c,j<8?'#d1e8ff':'#9eb4e1',x,y,j*3+6,3);
      rect(c,j<8?'#aac6e6':'#667eae',x+j+4,y,j*2+2,3);
    }
    rect(c,'#334b79',0,153,320,460);
    for(let i=0;i<110;i++)rect(c,'#e9faff',(i*123+Math.floor(r.tick*.15))%320,(i*19+Math.floor(r.tick*.35))%410-120,2,2);
    platforms(c,r,['#fafcff','#9adefe','#4882c7']);
    for(const e of r.foes){
      const layers=r.snow.get(e)??0;
      ice(c,e.x,e.y,{k:'#182438',b:'#c84d6e',a:'#432e64',w:'#f6f1e1',g:'#ffd363'},2);
      if(layers)disc(c,e.x,e.y+3-layers,4+layers*2,layers===3?'#fffdf0':'#c7eeff');
    }
    for(const f of r.flakes)disc(c,f.x,f.y,3,'#f1fcff');
    for(const b of r.balls){disc(c,b.x,b.y,10,'#a5d0f7');disc(c,b.x,b.y-2,8,'#ffffff');disc(c,b.x+Math.sin(r.tick*.3)*5,b.y,2,'#a5d0f7');}
    partners(c,r,'#ca3457');
  },
};
export default game;
