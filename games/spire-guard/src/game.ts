import {spirits} from '@game-collection/arcade/bout';
import {fightArt} from '@game-collection/arcade/bout-art';
import type {Cartridge} from '@game-collection/arcade/types';
import {Guardians} from './core';
const game:Cartridge<Guardians>={
  title:'四灵护塔队',slug:'spire-guard',buttons:['轻击','绝技','灵力'],duo:true,bleed:true,accent:'#ffcf70',
  variants:spirits.map(s=>s.name),stages:['雾门','石阶','灵泉','钟塔','屋脊','救出老匠人'],
  create:o=>new Guardians(o),status:g=>[`心 ${g.crew.map(p=>p.hp).join('·')}`,`灵 ${g.crew.map(p=>p.meter).join('·')}`,`${g.wave}/${g.waves} 轮`],draw:fightArt,
};
export default game;
