import type {Cartridge} from '@game-collection/arcade/types';
import {passage} from '@game-collection/arcade/passage-art';
import {Forest} from './core';
const game:Cartridge<Forest>={
  slug:'canopy-vow',title:'青梢之约',bleed:true,buttons:['飞叶','跳跃','滑翔'],
  stages:['溪涧','橘云林','玉竹坡','三叠岭','棠花谷','古树之巅'],create:o=>new Forest(o.stage),
  status:g=>[`心 ${g.hp}`,`信铃 ${3-g.tokens.length}/3`,g.ready()?'救出使者':'寻找信铃'],draw:(c,g)=>passage(c,g,'forest'),
};
export default game;
