import {Bout} from '@game-collection/arcade/bout';
import type {Start} from '@game-collection/arcade/types';
export class Harbor extends Bout{
  constructor(o:Start){super('harbor',o);this.pickups.push({x:96,y:128,gear:o.stage%2+1});}
  get chapter(){return Math.floor(this.stage/3);}
}
