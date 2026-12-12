import {fightArt} from '@game-collection/arcade/bout-art';
import type {Cartridge} from '@game-collection/arcade/types';
import {Flag} from './core';
const game:Cartridge<Flag>={
  title:'社团擂台日',slug:'campus-clash',buttons:['连击','击退','冲刺'],duo:true,bleed:true,
  stages:['园艺队','冲浪队','街舞队','田径队','铁人队','校队决赛'],
  create:o=>new Flag(o),status:g=>[`心 ${g.crew.map(p=>p.hp).join('·')}`,`夺旗 ${g.percent}%`,`${Math.ceil((5400-g.tick)/60)} 秒`],draw:fightArt,
};
export default game;
