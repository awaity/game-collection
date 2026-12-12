import {Chronicle,type Choice} from '@game-collection/arcade/chronicle';
import type {Start} from '@game-collection/arcade/types';

export const shrines=[
  ['陈塘渡','潮水冲来一匣残简。','沙灵','潮声化作了第一道符。'],
  ['桃林迷雾','花影深处，石碑长出了新枝。','木魈','林中旧道重见天光。'],
  ['昆仑雪阶','钟声将山顶的积雪震落。','冰鸾','冰河里浮现出半张星图。'],
  ['朝歌夜市','最后一盏灯里封着一行字。','灯魅','一城烛火重明，简上有了名字。'],
  ['渭水垂钓','老人抛出直钩，钓起一轮月。','金鳞','水面上升起一条云路。'],
  ['岐山封台','五道云路在石台前合而为一。','五色阵','玉简合卷，从此山海同春。'],
];
// Each element overcomes the element two positions ahead.
export const elements=['木','火','土','金','水'];
const cycle=['22240','00332','44120','12314','30413','42031'];
export class Pilgrim extends Chronicle {
  element=0;
  qi=0;
  seals=0;
  mirror=false;
  frozen=0;
  cursor=0;
  elixir=1;
  constructor(o:Start){super(o);this.message=shrines[this.stage][1];}
  get foeName(){return shrines[this.stage][2];}
  get spirit(){return Number(cycle[this.stage][this.cursor%5]);}
  get counter(){return (this.spirit+3)%5;}
  get strong(){return this.counter===this.element;}
  get weak(){return (this.spirit+2)%5===this.element;}
  get incoming(){return (this.turn%3===2?12:4)+Math.floor(this.stage/2)+(this.weak?3:0);}
  get intent(){return `${elements[this.spirit]}阵 · ${this.turn%3===2?'天雷':'灵击'} ${this.incoming}`;}
  get caption(){
    if(this.moment==='route')return '择一件法宝随行';
    if(this.moment==='finish')return '收简入册';
    if(this.moment==='attune')return `调换灵根 · ${elements[this.counter]}克${elements[this.spirit]}`;
    return `${this.intent}   ${this.strong?'我方克制':this.weak?'被克制！':'宜用'+elements[this.counter]+'灵根'}`;
  }
  get resources(){return `${elements[this.element]}灵根    灵力 ${this.qi}/5    破印 ${this.seals}/${this.required}    丹 ${this.elixir}`;}
  get required(){return 1+Math.floor(this.stage/2);}
  get choices():Choice[]{
    if(this.moment==='route')return [['归元镜','催动后打出 15 点伤害，恢复 7 点体力'],['定风珠','催动后打出 21 点伤害，锁定阵灵属性两回合']];
    if(this.moment==='finish')return [['归山',`保留灵力每点 20 分，破印 ${this.seals} 次`]];
    if(this.moment==='attune')return elements.map((e,i)=>[`${e}灵根`,`${e}克${elements[(i+2)%5]}，${i===this.counter?'能破开此印':'此刻不能破印'}`]);
    return [
      ['御符',this.strong?'造成 13 点伤害，破一印，灵力加 2':'造成 5 点伤害，灵力加 1'],
      ['守御','抵挡 13 点伤害，灵力加 2'],
      ['换灵根','不耗回合，选择能克制阵灵的五行'],
      [this.mirror?'归元镜':'定风珠',this.mirror?'耗 3 灵力，伤害 15，恢复 7':'耗 3 灵力，伤害 21，锁定属性两回合',this.qi<3?'法宝需 3 点灵力':undefined],
      ['服丹','恢复 16 点体力，并抵挡 6 点伤害',this.elixir?undefined:'丹药已用完'],
      ['观星',`接下来：${[1,2,3].map(n=>elements[Number(cycle[this.stage][(this.cursor+Math.max(0,n-this.frozen))%5])]).join(' → ')}，不耗回合`],
    ];
  }
  act(i:number){
    if(this.moment==='route'){
      this.mirror=i===0;this.battle(38+this.stage*10,'最后一击前须破尽灵印。');return;
    }
    if(this.moment==='finish'){this.complete(20*this.qi);return;}
    if(this.moment==='attune'){this.element=i;this.enter('fight',`调为${elements[i]}灵根`);return;}
    if(i===2){this.enter('attune','灵根随心而变。');return;}
    if(i===5){this.message=this.choices[i][1];this.index=0;return;}
    const verb=this.choices[i][0];
    const hurt=Math.max(0,this.incoming-(i===1?13:i===4?6:0));
    let hit=0;
    if(i===0){
      hit=this.strong?13:5;
      if(this.strong)this.seals=Math.min(this.required,this.seals+1);
      this.qi+=this.strong?2:1;
    }else if(i===1)this.qi+=2;
    else if(i===3){
      this.qi-=3;hit=this.mirror?15:21;
      if(this.mirror)this.hp+=7;else this.frozen=2;
    }else {this.elixir--;this.hp+=16;}
    this.qi=Math.min(5,this.qi);this.hp=Math.min(this.maxHp,this.hp);
    if(this.frozen)this.frozen--;else this.cursor++;
    const sealed=hit>=this.foe&&this.seals<this.required;
    this.resolve(sealed?this.foe-1:hit,hurt,verb);
    if(sealed)this.message='灵印未尽！换灵根克制后再御符。';
  }
  victory(){this.enter('finish',shrines[this.stage][3]);}
}
