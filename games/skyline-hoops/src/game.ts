import {court} from '@game-collection/arcade/match-art';
import type {Cartridge} from '@game-collection/arcade/types';
import {Hoops} from './core';
const game:Cartridge<Hoops>={
  slug:'skyline-hoops',title:'天台篮筐',duo:true,bleed:true,buttons:['投篮','传球','扣篮'],accent:'#ffb966',
  stages:['晚霞公寓','云台社','旧城区','桥顶球场','西塔杯','天际决赛'],create:o=>new Hoops(o),
  actions:g=>[g.owner<2?'投篮':'抢断','传球','扣篮'],
  status:g=>[`${g.home} : ${g.away}`,`能量 ${g.energy}`,`${Math.ceil((5400-g.tick)/60)} 秒`],draw:(c,g)=>court(c,g,true),
};
export default game;
