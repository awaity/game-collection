import {B,type Pad} from '@game-collection/arcade/input';
import {Flight,type Bonus} from '@game-collection/arcade/flight';
export class Reef extends Flight{
  schedule=[[0,1,0,2],[1,0,1,2,0],[2,0,1,2,1],[0,2,2,1,0,2],[1,2,0,0,1,2,0],[2,1,2,0,1,1,2,0]][this.stage];
  rolls=3;rolling=0;split=0;leaders=0;
  controls({pressed}:Pad){
    if(this.split)this.split--;if(this.rolling)this.rolling--;
    if(pressed&B&&this.rolls&&!this.rolling){this.rolling=48;this.grace=Math.max(48,this.grace);this.rolls--;this.sound='heavy';}
  }
  volley(){this.fire(this.hero);if(this.split)for(const d of [-1,1])this.fire(this.hero,d*.8);}
  reward(u:Reef['units'][number]):Bonus|undefined{
    if(u.leader)return 'roll';
    if(++this.leaders%5===2)return 'split';
    if(this.leaders%7===0)return 'repair';
  }
  bonus(k:Bonus){if(k==='roll')this.rolls=Math.min(5,this.rolls+1);else this.split=470;}
  barrage(u:Reef['units'][number]){
    const aim=Math.atan2(this.hero.y-u.y,this.hero.x-u.x);
    const fan=u.hp<u.max/2?3:2;
    for(let i=-fan;i<=fan;i++){
      const a=aim+i*(.16+this.stage*.012);
      this.fire(u,1.8*Math.cos(a),1.8*Math.sin(a),true);
    }
    u.cool=fan===2?68:49;
  }
}
