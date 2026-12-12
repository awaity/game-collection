import {disc} from '@game-collection/arcade/pixel';
import type {Cartridge} from '@game-collection/arcade/types';
import {passage} from '@game-collection/arcade/passage-art';
import {Bridge} from './core';
const game:Cartridge<Bridge>={
  slug:'chain-tide',title:'潮桥双锋',bleed:true,accent:'#ffda61',buttons:['攻击','跳跃','切换'],
  stages:['浅水码头','余晖海','玉潮岛','夜影渡','云海关','千帆潮闸'],create:o=>new Bridge(o.stage),
  status:g=>[`心 ${g.hp}`,g.long?'长链':'短刃',`桥 ${g.rings.filter(r=>r.open).length}/${g.rings.length}`],
  draw(c,g){
    passage(c,g,'bridge',g.long);
    for(const r of g.rings){disc(c,r.x-g.cam,137,8,r.open?'#5ae3b5':'#ffc640');disc(c,r.x-g.cam,137,5,'#5c4261');}
  },
};
export default game;
