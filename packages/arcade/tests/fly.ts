import {A,B,C,Left,Right} from '../src/input';
import type {Flight} from '../src/flight';

export function fly(g:Flight,space:boolean){
  while(g.outcome==='playing'&&g.tick<6400){
    const p=g.hero,boss=g.units.find(u=>u.boss);
    const supply=g.loot.find(d=>d.y>160&&d.y<245);
    const target=boss??supply??g.units.find(u=>u.leader)??g.units[0];
    const aim=target?.x??100;
    const danger=g.shots.some(s=>s.enemy&&Math.hypot(s.x+7*s.dx-p.x,s.y+7*s.dy-p.y)<10);
    const defense=danger&&!g.grace?(space?C:B):0;
    const press=defense|(space&&g.tick===1?B:0);
    const steer=Math.abs(aim-p.x)<2?0:aim<p.x?Left:Right;
    g.step([{held:steer|A|press,pressed:press}]);
  }
}
