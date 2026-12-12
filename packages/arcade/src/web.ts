import {WebPlatform} from '@game-collection/platform/web';
import {syncCanvasControls} from '@game-collection/platform/web-controls';
import {reportGameState} from '@game-collection/platform/web-state';
import {Cabinet} from './cabinet';
import type {Cartridge,Round} from './types';

export function web<T extends Round>(game:Cartridge<T>){
  const canvas=document.querySelector<HTMLCanvasElement>('#game')!;
  const controls=document.querySelector<HTMLElement>('#controls')!;
  const platform=new WebPlatform(canvas);
  const app=new Cabinet(game,platform,(phase,hits)=>{
    const {width,height}=platform.viewport();
    syncCanvasControls(controls,hits,width,height,id=>app.action(id));
    reportGameState(phase);
  });
  app.mount();
}
