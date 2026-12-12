import {Bout} from '@game-collection/arcade/bout';
import type {Start} from '@game-collection/arcade/types';
export class Flag extends Bout{
  constructor(o:Start){super('club',o);}
  get percent(){return Math.floor(this.wonFlag*100/(300+this.stage*80));}
}
