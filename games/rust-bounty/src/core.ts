import {Chronicle,type Choice} from '@game-collection/arcade/chronicle';
import type {Start} from '@game-collection/arcade/types';

export const jobs=[
  ['盐湖驿站','拆车钳','车队等着盐湖公路恢复通车。'],
  ['红沙风场','风轮兽','风机的叶片从昨天起就不再转动。'],
  ['沉没车站','寻轨者','铁轨尽头传来了空车的汽笛声。'],
  ['冷却水塔','铁蜘蛛','水塔顶端有一盏一闪一闪的灯。'],
  ['磁暴矿场','钻地龙','矿坑深处埋着一台旧发电机。'],
  ['锈海零号','旧城之心','全城只剩一次重新启动的机会。'],
];
const orders=['0120','2011','1021','2210','0122','1202'];
function valid(value:unknown,limit:number){
  return typeof value==='number'&&Number.isSafeInteger(value)&&value>=0&&value<=limit?value:0;
}
export class Hunter extends Chronicle {
  armor=0;
  battery=4;
  kits=1;
  pilot=true;
  premium=false;
  credits=0;
  hull=0;
  engine=0;
  collected=false;
  constructor(o:Start){
    super(o);
    const data=o.saveData as Record<string,unknown>|undefined;
    this.credits=valid(data?.credits,9999);this.hull=valid(data?.hull,3);this.engine=valid(data?.engine,3);
    this.armor=this.maxArmor;this.maxHp=this.hp=24;
    this.message=jobs[this.stage][2];
  }
  get maxArmor(){return 30+this.hull*6;}
  get foeName(){return jobs[this.stage][1];}
  get move(){return Number(orders[this.stage][this.turn%4]);}
  get incoming(){return [2,6,12][this.move]+Math.floor(this.stage/2)+Number(this.premium);}
  get intent(){return ['散热','追击','冲撞'][this.move]+` ${this.incoming}`;}
  get payout(){return 4+this.stage+(this.premium?4:0);}
  get caption(){
    if(this.moment==='route')return `目标：${this.foeName} · 散热时易受损`;
    if(this.moment==='camp')return `营地余额 ${this.credits}   底盘 ${this.hull}/3   动力 ${this.engine}/3`;
    return `${this.pilot?'驾驶中':'步行中'} · ${this.foeName}将${this.intent}`;
  }
  get resources(){return `装甲 ${this.armor}/${this.maxArmor}    电池 ${this.battery}/6    维修包 ${this.kits}`;}
  get power(){return (this.pilot?12+this.engine*2:5)+(this.move===0?6:0);}
  get choices():Choice[]{
    if(this.moment==='route')return [['道路委托',`标准目标，报酬 ${4+this.stage}`],['加急委托',`目标耐久多 15，伤害加 1，报酬 ${8+this.stage}`],['进营地',`可用余额 ${this.credits}`]];
    if(this.moment==='camp')return [
      [this.collected?'交差':'去接单',this.collected?'结算并保留未用赏金':'离开营地，查看悬赏'],
      ['升级底盘','花费 4 赏金，装甲上限加 6',this.hull>=3?'底盘已满级':this.credits<4?'还缺赏金':undefined],
      ['升级动力','花费 6 赏金，载具攻击加 2',this.engine>=3?'动力已满级':this.credits<6?'还缺赏金':undefined],
    ];
    return [
      [this.pilot?'放电':'干扰',`造成 ${this.power} 点伤害${this.pilot?'，用 1 电池':''}`,this.pilot&&!this.battery?'电池不足，下车搜索补给':undefined],
      ['护盾','抵挡 13 点伤害，回收 1 电池'],
      [this.pilot?'下车':'上车','不耗回合，步行时由猎人承担伤害',!this.pilot&&!this.armor?'先修复载具':undefined],
      ['搜索','步行拾取 3 电池、1 维修包，抵挡 3 点',this.pilot?'请先下车':undefined],
      ['修车','用 1 维修包，恢复 17 装甲，抵挡 5 点',!this.kits?'没有维修包':this.armor===this.maxArmor?'装甲已满':undefined],
      ['脉冲',`用 3 电池，造成 ${this.power+18} 点伤害，抵挡 4 点`,!this.pilot?'需要驾驶载具':this.battery<3?'电池不足':undefined],
    ];
  }
  takeDamage(hurt:number){
    if(!this.pilot){super.takeDamage(hurt);return;}
    const absorbed=Math.min(this.armor,hurt);
    this.armor-=absorbed;
    if(!this.armor)this.pilot=false;
    super.takeDamage(hurt-absorbed);
  }
  private save(){this.saveData={credits:this.credits,hull:this.hull,engine:this.engine};}
  act(i:number){
    if(this.moment==='route'){
      if(i===2){this.enter('camp','旧零件也有用武之地。');return;}
      this.premium=i===1;
      this.battle(42+this.stage*11+(this.premium?15:0),`委托报酬 ${this.payout} · 散热时额外造成 6 点伤害`);return;
    }
    if(this.moment==='camp'){
      if(i===0){
        if(this.collected)this.complete(this.payout*10);
        else this.enter('route',jobs[this.stage][2]);return;
      }
      if(i===1){this.hull++;this.credits-=4;this.armor=this.maxArmor;}
      else {this.engine++;this.credits-=6;}
      this.message='改装完成，已记入车库。';this.sound='upgrade';this.save();return;
    }
    if(i===2){this.pilot=!this.pilot;this.index=0;this.message=this.pilot?'座舱已合拢。':'在车外寻找物资。';return;}
    const verb=this.choices[i][0];
    const hit=i===5?this.power+18:i===0?this.power:0;
    const hurt=Math.max(0,this.incoming-[0,13,0,3,5,4][i]);
    if(i===3)this.kits=Math.min(3,this.kits+1);
    if(i===4){this.kits--;this.armor=Math.min(this.maxArmor,this.armor+17);}
    this.battery=Math.min(6,this.battery+[this.pilot?-1:0,1,0,3,0,-3][i]);
    this.resolve(hit,hurt,verb);
  }
  victory(){
    this.collected=true;this.credits=Math.min(9999,this.credits+this.payout);this.save();
    this.enter('camp',`委托完成！赏金 +${this.payout}，已入账。`);
  }
}
