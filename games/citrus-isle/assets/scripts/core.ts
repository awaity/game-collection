/** World units, seconds, inventory counts. No renderer or wall clock in this module. */
export type Point = {x:number; z:number};
export const places = [
  {x:-1.5,z:0,name:'菜地'}, {x:-1.5,z:1.65,name:'菜地'},
  {x:0,z:5.25,name:'码头'}, {x:2.25,z:-1.7,name:'橘树'},
  {x:2.4,z:1.4,name:'鸡舍'}, {x:-.45,z:-2.25,name:'厨房'},
] as const;
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const count=(value:unknown,initial=0)=>typeof value==='number'&&Number.isFinite(value)&&value>=0?Math.min(value,1e8):initial;
export const food=['萝卜','蜜橘','鸡蛋','果酱'];
// Each delivery consumes exactly one manifest, including repeated ferry runs.
export const orders=[
  {name:'早班渡船',items:[1,0,0,0],pay:12},
  {name:'海边野餐',items:[0,2,0,0],pay:14},
  {name:'灯塔早餐',items:[1,0,1,0],pay:25},
  {name:'果酱铺',items:[0,0,0,1],pay:26},
  {name:'海鸥邮局',items:[2,1,1,0],pay:35},
  {name:'丰收晚宴',items:[1,0,1,1],pay:48},
];
export const upgrades=['滴灌菜地','丰收果园','修复灯塔'];
export const costs=[24,36,56];
export class Farm {
  position:Point={x:0,z:.5};
  target:Point|null=null;
  destination=-1;
  time=0;
  coins=12;
  delivered=0;
  crops=[-1,-1]; // -1 until planted, then absolute harvest time.
  basket=[0,0,0,0];
  ready=[0,0,0];
  improvements=[false,false,false];
  sound=true;
  message='';
  until=0;
  revision=0;
  constructor(data?:Partial<ReturnType<Farm['save']>>){
    if(data?.version!==1)return;
    this.time=count(data.time);this.coins=Math.floor(count(data.coins,12));
    this.delivered=Math.floor(count(data.delivered));
    this.basket=this.basket.map((_,i)=>Math.floor(count(data.basket?.[i])));
    this.crops=this.crops.map((_,i)=>Math.min(this.time+10,count(data.crops?.[i],-1)));
    this.ready=this.ready.map((_,i)=>Math.min(this.time+14,count(data.ready?.[i])));
    this.improvements=this.improvements.map((_,i)=>data.improvements?.[i]===true);
    this.sound=data.sound!==false;
    const p=data.position;
    if(p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&this.inside(p))this.position={...p};
  }
  save(){return {version:1,ready:this.ready.slice(),improvements:this.improvements.slice(),sound:this.sound,coins:this.coins,time:this.time,position:{...this.position},
    crops:this.crops.slice(),basket:this.basket.slice(),delivered:this.delivered}}
  inside(p:Point){return (Math.hypot(p.x/4.1,p.z/4.45)<=1 && (p.z>=-2.25||p.x< -2.02||p.x>.85)) || (Math.abs(p.x)<.73 && p.z>=3 && p.z<=5.6)}
  walk(p:Point,index=-1){if(this.inside(p)){this.target={x:p.x,z:p.z};this.destination=index}}
  go(i:number){if(places[i])this.walk(places[i],i)}
  get near(){return places.findIndex(p=>distance(p,this.position)<.79)}
  get order(){return orders[this.delivered%orders.length]}
  get day(){return 1+Math.floor(this.time/180)}
  get hour(){return (8+this.time*24/180)%24}
  get missing(){return this.order.items.findIndex((v,i)=>v>this.basket[i])}
  get task(){
    switch(this.missing){
      case 0:return this.crops[0]>=0&&this.crops[0]>this.time&&(this.crops[1]<0||this.crops[1]<this.crops[0])?1:0;
      case 1:return 3;
      case 2:return 4;
      case 3:return this.ready[2]===0&&this.basket[1]<2?3:5;
      default:return 2;
    }
  }
  get manifest(){return this.order.items.map((n,i)=>n?`${food[i]} ${Math.min(n,this.basket[i])}/${n}`:'').filter(Boolean).join('  ')}
  delay(i:number){return Math.max(0,Math.ceil((i<2?this.crops[i]:this.ready[i-3])-this.time)||0)}
  label(i:number):string{
    if(i<0)return '去'+places[this.task].name;
    if(this.delay(i))return `还需 ${this.delay(i)} 秒`;
    if(i<2)return this.crops[i]<0?'播种':'收萝卜';
    if(i===2)return this.missing<0?'交货':'查看订单';
    if(i===3)return '摘蜜橘';
    if(i===4)return this.ready[1]?'捡鸡蛋':'喂小鸡';
    return this.ready[2]?'收果酱':'熬果酱';
  }
  notify(s:string){this.message=s;this.until=this.time+1.65}
  buy(i:number){
    if(!costs[i]||this.improvements[i])return false;
    if(this.coins<costs[i]){this.notify('金币不够，再送一单吧');return false}
    this.coins-=costs[i];this.improvements[i]=true;this.revision++;this.notify(upgrades[i]+'完成');return true;
  }
  use(i=this.near){
    if(i<0){this.go(this.task);return}
    if(i!==this.near){this.go(i);return}
    if(this.delay(i))return this.notify(this.label(i));
    if(i===2){
      if(this.missing>=0)return this.notify(this.manifest);
      const {items,pay}=this.order;
      items.forEach((n,k)=>this.basket[k]-=n);
      this.coins+=pay;this.delivered++;this.notify(`交货成功  +${pay} 金币`);
    }else if(i<2){
      if(this.crops[i]<0){this.crops[i]=this.time+(this.improvements[0]?3:6);this.notify('萝卜发芽了')}
      else {this.crops[i]=-1;this.basket[0]++;this.notify('萝卜 +1')}
    }else if(i===3){
      const n=this.improvements[1]?4:2;this.basket[1]+=n;this.ready[0]=this.time+10;this.notify('蜜橘 +'+n);
    }else if(this.ready[i-3]){
      this.basket[i-2]++;this.ready[i-3]=0;this.notify(food[i-2]+' +1');
    }else{
      if(i===5){
        if(this.basket[1]<2)return this.notify('熬一罐果酱需要两颗蜜橘');
        this.basket[1]-=2;
      }
      this.ready[i-3]=this.time+(i===4?7:9);this.notify(i===4?'小鸡正在吃谷子':'橘香飘了出来');
    }
    this.revision++;
  }
  stop(){this.target=null;this.destination=-1}
  step(dx=0,dz=0){
    this.time+=1/60;if(this.time>this.until)this.message='';
    if(dx||dz)this.stop();
    if(this.target){
      let p=this.target;
      // Route via the head of the pier so a diagonal never crosses the sea.
      if((this.position.z>4.35&&Math.abs(p.x)>.72)||(p.z>4.35&&Math.abs(this.position.x)>.72))p={x:0,z:3.7};
      if(p.z< -2.25 && this.position.z> -2.24 && Math.abs(this.position.x-p.x)>.15)p={x:p.x*.78,z:-2.12};
      else if(this.position.z< -2.25 && Math.abs(this.position.x-p.x)>.15)p={x:this.position.x*.92,z:-2.18};
      dx=p.x-this.position.x;dz=p.z-this.position.z;
      if(Math.hypot(dx,dz)<.06){const i=this.destination;this.stop();if(i>=0)this.use(i);return}
    }
    const speed=3.4/60/Math.max(this.target ? .001 : 1,Math.hypot(dx,dz));
    const next={x:this.position.x+dx*speed,z:this.position.z+dz*speed};
    if(this.inside(next))this.position=next;
    else if(this.target)this.stop();
    else if(this.inside({...this.position,x:next.x}))this.position.x=next.x;
    else if(this.inside({...this.position,z:next.z}))this.position.z=next.z;
  }
}
