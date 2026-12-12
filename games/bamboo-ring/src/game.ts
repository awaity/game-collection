import {fightArt} from '@game-collection/arcade/bout-art';
import type {Cartridge} from '@game-collection/arcade/types';
import {Duel} from './core';
const game:Cartridge<Duel>={
  title:'竹庭论拳',slug:'bamboo-ring',buttons:['高拳','扫腿','格挡'],bleed:true,
  stages:['游风','惊雷','连山','微雨','飞瀑','竹庭宗师'],
  create:o=>new Duel(o),status:g=>[`心 ${g.crew[0].hp}`,g.crew[0].parry?'反击':g.guard,`对手 ${g.foes[0]?.hp??0}`],draw:fightArt,
};
export default game;
