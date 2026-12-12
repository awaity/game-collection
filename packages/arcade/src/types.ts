import type {Pad} from './input';
import type {Sound} from '@game-collection/platform/types';

export interface Round {
  outcome: 'playing' | 'won' | 'lost';
  score: number;
  step(pads: Pad[]): void;
  sound?: Sound;
  tap?(x:number,y:number):void;
  saveData?: unknown;
  unranked?: boolean;
}

export interface Start {
  stage: number;
  players: number;
  bonus: boolean;
  variant: number;
  saveData?: unknown;
}

export interface Cartridge<T extends Round> {
  slug: string;
  title: string;
  stages: string[];
  duo?: boolean;
  variants?: string[];
  buttons: string[];
  actions?(state:T):string[];
  code?: (keys: string[])=>boolean;
  bonusLabel?: string;
  create(options:Start): T;
  draw(ctx: CanvasRenderingContext2D, state:T, preview:boolean): void;
  bleed?:boolean;
  status(state:T): string[];
  width?:number;
  height?:number;
  accent?:string;
}
