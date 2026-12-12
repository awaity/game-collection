import {B,C,type Pad} from '@game-collection/arcade/input';
import {Flight,type Bonus} from '@game-collection/arcade/flight';
export class Orbit extends Flight{
  schedule=[[2,1,2,0],[0,2,0,1,2],[1,1,2,2,0,2],[0,1,0,2,1,0,2],[2,2,0,2,1,0,1],[1,0,0,2,2,0,1,2]][this.stage];
  count=0;charge=1;focus=false;pulse=0;kills=0;
  drones(){
    return Array.from({length:this.count},(_,i)=>{
      const side=i%2?1:-1;
      const a=this.tick*.04+i*2*Math.PI/this.count;
      return this.focus?{x:this.hero.x+side*(4+Math.floor(i/2)*6),y:this.hero.y-14-i*3,dx:0}
        :{x:this.hero.x+Math.cos(a)*23,y:this.hero.y+Math.sin(a)*15,dx:Math.cos(a)*.88};
    });
  }
  controls({pressed}:Pad){
    if(this.pulse)this.pulse--;
    if(pressed&B)this.focus=!this.focus;
    if(pressed&C&&this.charge&&!this.pulse){
      this.charge--;this.pulse=24;this.shots=this.shots.filter(s=>!s.enemy);this.sound='blast';
    }
  }
  volley(){this.fire(this.hero);for(const p of this.drones())this.fire(p,p.dx);}
  reward():Bonus|undefined{
    this.kills++;if(this.kills%3===1)return 'core';if(this.kills%8===0)return 'repair';
  }
  bonus(){this.count=Math.min(4,this.count+1);this.charge=Math.min(3,this.charge+1);}
  barrage(u:Orbit['units'][number]){
    for(let i=0;i<16;i++){
      const a=u.age*.021+i*Math.PI/8;this.fire(u,1.75*Math.cos(a),1.75*Math.sin(a),true);
    }
    u.cool=u.hp<u.max/2?26:40;
  }
}
