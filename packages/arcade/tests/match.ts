import {A,C,Up,Down,Left,Right} from '../src/input';
import type {Match} from '../src/match';
import assert from 'node:assert/strict';
export function compete(g:Match,basket=false){
  for(let t=0;t<5401&&g.outcome==='playing';t++){
    const target=g.team[g.owner];
    g.step(g.team.slice(0,g.players).map((p,i)=>{
      const owns=i===g.owner,enemy=g.owner>=2;
      const dx=(owns?270:enemy?target.x:110)-p.x,dy=(enemy?target.y:106)-p.y;
      const move=(Math.abs(dx)<2?0:dx>0?Right:Left)|(Math.abs(dy)<2?0:dy>0?Down:Up);
      const aim=p.x>=(basket?154:138)&&Math.abs(dy)<9;
      const shoot=owns&&aim?(basket?A:g.energy===100?C:p.x>270?A:0):enemy&&Math.hypot(dx,dy)<17?A:0;
      return {held:move|shoot,pressed:shoot};
    }));
  }
  assert.equal(g.outcome,'won',`${g.home}:${g.away} after ${g.tick}`);
}
