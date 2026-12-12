import {court} from '@game-collection/arcade/match-art';
import type {Cartridge} from '@game-collection/arcade/types';
import {Kick} from './core';
const game:Cartridge<Kick>={
  slug:'comet-kick',title:'彗星足球社',duo:true,bleed:true,buttons:['射门','传球','彗星'],
  stages:['友谊赛','东区杯','南风联队','城市赛','飞星杯','决战绿茵'],create:o=>new Kick(o),
  actions:g=>[g.owner<2?'射门':'抢断','传球','彗星'],
  status:g=>[`${g.home} : ${g.away}`,`能量 ${g.energy}`,`${Math.ceil((5400-g.tick)/60)} 秒`],draw:(c,g)=>court(c,g),
};
export default game;
