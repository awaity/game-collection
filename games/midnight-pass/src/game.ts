import type {Cartridge} from '@game-collection/arcade/types';
import {passage} from '@game-collection/arcade/passage-art';
import {Courier} from './core';
const game:Cartridge<Courier>={
  slug:'midnight-pass',title:'夜行通关令',bleed:true,accent:'#e2b8fc',buttons:['短刃','跳跃','光束'],
  stages:['雾仓','静默城墙','灯火路','横街','暗桥','晨钟之前'],create:o=>new Courier(o.stage),
  status:g=>[g.permit?'已得令':'寻找令牌',`电量 ${g.ammo}`,g.alarm?'警戒中':'潜行中'],draw:(c,g)=>passage(c,g,'night'),
};
export default game;
