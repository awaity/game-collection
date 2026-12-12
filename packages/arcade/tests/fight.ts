import {A,B,C,Up,Down,Left,Right,idle} from '../src/input';
import {near,type Bout} from '../src/bout';
import assert from 'node:assert/strict';

export function spar(g:Bout){
  for(let t=0;t<5500&&g.outcome==='playing';t++){
    g.step(g.crew.map((p,i)=>{
      const closest=[...g.foes].sort((a,b)=>near(a,p)-near(b,p))[0];
      const item=g.style==='harbor'&&!p.uses?g.pickups.find(v=>near(p,v)<74):null;
      const flag=g.style==='club';
      const aim=flag?{x:160,y:132}:item??closest;
      if(!aim)return idle;
      const dx=aim.x-p.x,dy=aim.y-p.y;
      let move=Math.abs(dx)>(item||flag?3:22)?dx<0?Left:Right:0;
      if(closest&&!move&&(closest.x-p.x)*p.face<0)move=p.face>0?Left:Right;
      if(Math.abs(dy)>3)move|=dy<0?Up:Down;
      const action=g.style==='ring'&&closest?.windup?C:g.style==='ring'&&closest?.guard&&!closest.low?B:flag?B:A;
      const special=item&&near(item,p)<29||g.style==='spire'&&p.meter===5?C:0;
      return {held:action|move|special,pressed:special};
    }));
  }
  assert.equal(g.outcome,'won',JSON.stringify({stage:g.stage,hp:g.crew.map(p=>p.hp),tick:g.tick,wave:g.wave,flag:g.wonFlag}));
}
