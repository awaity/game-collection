import {MiniPlatform,type MiniAPI} from '@game-collection/platform/mini';
import {Cabinet} from './cabinet';
import type {Cartridge,Round} from './types';

declare const wx:MiniAPI, tt:MiniAPI, __MINI_TARGET__:'weixin'|'douyin';
export function mini<T extends Round>(game:Cartridge<T>){
  new Cabinet(game,new MiniPlatform(__MINI_TARGET__==='weixin'?wx:tt,{entrance:true})).mount();
}
