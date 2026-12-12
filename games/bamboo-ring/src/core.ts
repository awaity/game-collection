import {Bout} from '@game-collection/arcade/bout';
import type {Start} from '@game-collection/arcade/types';
export class Duel extends Bout{
  constructor(o:Start){super('ring',o);}
  get guard(){const f=this.foes[0];return !f?'胜':f.windup?'蓄力':!f.guard?'空当':f.low?'防下盘':'防上盘';}
}
