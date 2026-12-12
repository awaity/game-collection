import {Bout} from '@game-collection/arcade/bout';
import type {Start} from '@game-collection/arcade/types';
export class Guardians extends Bout{
  constructor(o:Start){super('spire',o);}
  get rescued(){return this.outcome==='won'&&this.stage===5;}
}
