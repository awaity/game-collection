import {Bout,type Fighter} from '@game-collection/arcade/bout';
import {A,B,C,axis,type Pad} from '@game-collection/arcade/input';
import type {Start} from '@game-collection/arcade/types';

export const goods=['饭团','旋风腿','冲肩'],price=[2,4,6];
export class Practice extends Bout{
  coins=0;spin=false;shoulder=false;shop=false;index=0;
  constructor(o:Start){
    super('school',o);
    const s=o.saveData as Partial<Practice>|undefined;
    if(s){this.coins=Number.isSafeInteger(s.coins)&&s.coins!>=0?Math.min(999,s.coins!):0;this.spin=s.spin===true;this.shoulder=s.shoulder===true;}
  }
  private persist(){this.saveData={coins:this.coins,spin:this.spin,shoulder:this.shoulder};}
  protected moves(){return {spin:this.spin,shoulder:this.shoulder};}
  protected reward(_f:Fighter){this.coins=Math.min(999,this.coins+2);this.persist();}
  sold(i:number){return i===1?this.spin:i===2?this.shoulder:false;}
  step(pads:Pad[]){
    if(this.outcome!=='playing')return;
    const {pressed}=pads[0];
    if(pressed&C||this.shop&&pressed&B){this.shop=!this.shop;this.sound='click';return;}
    if(!this.shop){super.step(pads);return;}
    this.index=(this.index+axis(pressed)+3)%3;
    if(!(pressed&A))return;
    const i=this.index,p=this.crew[0];
    if(this.coins<price[i]||this.sold(i)||(i===0&&p.hp===p.max)){this.sound='hurt';return;}
    this.coins-=price[i];
    if(i===0)p.hp=Math.min(p.max,p.hp+5);
    if(i===1)this.spin=true;
    if(i===2)this.shoulder=true;
    this.sound='upgrade';this.persist();
  }
}
