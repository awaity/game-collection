import {Chronicle,type Choice} from '@game-collection/arcade/chronicle';
import type {Start} from '@game-collection/arcade/types';

export const crossings=[
  ['涿郡麦浪','乡亲把最后一车麦子托付给你。','流寇','赤巾寨','沿岸重新飘起炊烟。'],
  ['官渡夜灯','两岸斥候举着不同颜色的灯。','探哨','乌巢游骑','渔人用灯摆出了归路。'],
  ['新野秋雨','堤上挤满了逃难的乡亲。','追骑','铁甲营','一行车辙伸向新家。'],
  ['赤壁借风','江风转南，渡船迟迟不来。','艨艟','连舟营','粮船趁着南风入了港。'],
  ['白帝孤帆','峡江栈道一夜间落满碎石。','峡谷哨','断水营','山道上响起货郎的铜铃。'],
  ['五丈秋星','最后一趟，须赶在星落前送到。','前锋营','北原大营','丞相帐前，七盏灯亮了一宿。'],
];
const formations=['锋阵','守阵','水阵'];
const patterns=['1203','2130','2311','0232','3122','2321'];
export class Convoy extends Chronicle {
  food=2;
  plan=0;
  formation=0;
  leg=0;
  scout=false;
  escort=false;
  constructor(o:Start){super(o);this.message=crossings[this.stage][1];}
  get foeName(){return crossings[this.stage][2+this.leg];}
  get move(){return Number(patterns[this.stage][(this.turn+this.leg+Number(this.scout))%4]);}
  get incoming(){return [0,4,10,3][this.move]+(this.move?this.leg+Math.floor(this.stage/2):0);}
  get intent(){return `${['扎营回血','突袭','强攻','结盾减伤'][this.move]} ${this.move?this.incoming:'4'}`;}
  get caption(){
    if(this.moment==='route')return '渡头分岔，谁来带路？';
    if(this.moment==='rest')return '前哨已破，村民送来竹筏。';
    if(this.moment==='finish')return '粮车渡江，使命已达';
    return `${this.leg?'渡口':'前哨'} · ${this.foeName}将${this.intent}`;
  }
  get resources(){return `${formations[this.formation]}    粮 ${this.food}    策 ${this.plan}/5    ${this.moment==='route'?'渡口':this.scout?'船工':'乡勇'}`;}
  get power(){return [9,5,6][this.formation]+Number(this.escort);}
  get choices():Choice[]{
    if(this.moment==='route')return [['随乡勇','走大路，带上两袋额外粮草'],['雇船工','抄水道，初始 3 策，敌阵次序改变']];
    if(this.moment==='rest')return [['分粮渡民','送出 1 粮，乡亲随行，攻击加 1，额外 80 分',!this.food?'粮袋已空':undefined],['江畔休整','恢复 10 点士气，补充 1 粮']];
    if(this.moment==='finish')return [['交付粮草',`余粮每袋 15 分，已护送 ${this.totalTurns} 回合`]];
    return [
      ['出击',`攻击 ${this.power}，${this.formation===2?'得 2 策':'得 1 策'}；敌方结盾减 4`],
      ['固守','抵挡 10 点，得 2 策'],
      ['借水势','消耗 3 策，穿盾造成 18 点伤害，抵挡 5 点',this.plan<3?'还需积攒计策':undefined],
      ['换阵',`换成${formations[(this.formation+1)%3]}：${['提高攻击','常驻减伤 3','出击得 2 策'][(this.formation+1)%3]}，不耗回合`],
      ['开粮','消耗 1 粮，恢复 13 点士气，抵挡 5 点',!this.food?'粮袋已空':this.hp===this.maxHp?'士气已满':undefined],
      ['奇袭','消耗 1 粮，造成 13 点穿盾伤害并得 1 策',!this.food?'粮袋已空':undefined],
    ];
  }
  act(i:number){
    if(this.moment==='route'){
      this.scout=i===1;if(this.scout)this.plan=3;else this.food+=2;
      this.battle(18+this.stage*4,this.scout?'船工指路，已看清敌情。':'乡勇背起了粮袋。');return;
    }
    if(this.moment==='rest'){
      this.escort=i===0;
      if(this.escort)this.food--;else{this.food++;this.hp=Math.min(this.maxHp,this.hp+10);}
      this.leg=1;this.battle(32+this.stage*6,this.escort?'乡亲们赶来助阵。':'风向变了，守住渡口！');return;
    }
    if(this.moment==='finish'){this.complete(this.food*15+Number(this.escort)*80);return;}
    if(i===3){this.formation=(this.formation+1)%3;this.message=`列${formations[this.formation]}`;this.index=0;return;}
    const move=this.move;
    const attack=[Math.max(1,this.power-(move===3?4:0)),0,18,0,0,13][i];
    this.plan=Math.min(5,this.plan+[this.formation===2?2:1,2,-3,0,0,1][i]);
    if(i===4||i===5)this.food--;
    if(i===4)this.hp=Math.min(this.maxHp,this.hp+13);
    const damage=this.incoming-[0,10,5,0,5,0][i]-(this.formation===1?3:0);
    if(move===0&&attack<this.foe)this.foe=Math.min(this.maxFoe+attack,this.foe+4);
    this.resolve(attack,Math.max(0,damage),this.choices[i][0]);
  }
  victory(){
    if(!this.leg)this.enter('rest','竹筏只能再装下一份物资。');
    else this.enter('finish',crossings[this.stage][4]);
  }
}
