import {fightArt} from '@game-collection/arcade/bout-art';
import type {Cartridge} from '@game-collection/arcade/types';
import {Harbor} from './core';
const game:Cartridge<Harbor>={
  title:'港湾双拳',slug:'harbor-duo',buttons:['连拳','重击','拾取'],duo:true,bleed:true,accent:'#ffb570',
  stages:['港口 · 起重台','港口 · 渔船','港口 · 栈桥','旧城 · 茶社','旧城 · 集市','旧城 · 拱门','高架 · 车站','高架 · 铁桥','高架 · 归途'],
  create:o=>new Harbor(o),status:g=>[`心 ${g.crew.map(p=>p.hp).join('·')}`,`装备 ${g.crew.map(p=>p.uses).join('·')}`,`${g.wave}/${g.waves} 轮`],draw:fightArt,
};
export default game;
