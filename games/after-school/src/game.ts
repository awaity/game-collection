import {fightArt} from '@game-collection/arcade/bout-art';
import {rect,text} from '@game-collection/arcade/display';
import type {Cartridge} from '@game-collection/arcade/types';
import {Practice,goods,price} from './core';
const game:Cartridge<Practice>={
  title:'放学练习册',slug:'after-school',buttons:['连拳','重击','商店'],bleed:true,
  stages:['小卖部门口','操场转角','青石巷','天台小组','社团联合会','毕业演练'],create:o=>new Practice(o),
  actions:g=>g.shop?['购买','返回']:['连拳',g.spin?'旋风':'重击','商店'],
  status:g=>[`体力 ${g.crew[0].hp}`,`校币 ${g.coins}`,`第 ${g.wave} 轮`],
  draw(c,g){
    fightArt(c,g);if(!g.shop)return;
    rect(c,'#231a31c0',0,0,320,192);rect(c,'#274c4a',31,18,258,156);
    text(c,'课后小卖部',160,38,17,'#ffe28b');
    goods.forEach((name,i)=>{
      const selected=g.index===i;
      rect(c,selected?'#ffde95':'#346563',48+76*i,61,71,63);
      const ink=selected?'#342238':'#ffffff';
      text(c,name,84+i*76,80,13,ink);text(c,g.sold(i)?'已学会':`${price[i]} 校币`,84+i*76,105,10,ink);
    });
    text(c,['恢复 5 点体力','重击扩大至身后','重击时向前冲肩'][g.index],160,146,12);
  },
};
export default game;
