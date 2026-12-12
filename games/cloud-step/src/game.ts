import type {Cartridge} from '@game-collection/arcade/types';
import {passage} from '@game-collection/arcade/passage-art';
import {Tower} from './core';
const game:Cartridge<Tower>={
  slug:'cloud-step',title:'云阶刀客',bleed:true,accent:'#ffb670',buttons:['挥刀','跳跃','冲刺'],
  actions:g=>['挥刀',g.wall&&!g.hero.grounded?'蹬墙':'跳跃','冲刺'],
  stages:['云城外郭','烟雨亭','听风楼','天井城','流霞殿','凌云顶'],create:o=>new Tower(o.stage),
  status:g=>[`心 ${g.hp}`,`风符 ${g.wind}`,g.ready()?'楼门已开':`蹬墙 ${g.kicks}`],draw:(c,g)=>passage(c,g,'tower'),
};
export default game;
