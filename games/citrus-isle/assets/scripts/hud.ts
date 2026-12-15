import {GameView} from 'db://assets/collection/runtime';
import {Farm,places,food,costs,upgrades} from './core';

export type Panel='pause'|'bag'|'shop'|'';
export class Hud {
  panel:Panel='';
  zoom=false;
  joy={x:0,y:0,dx:0,dy:0};
  constructor(private u:GameView,private f:Farm,private save:()=>void,private reset:()=>void){}
  open(panel:Panel){this.panel=panel;this.reset();this.save()}
  draw(){
    const {u,f}=this, w=Math.min(610,u.width-2*Math.max(u.insets.left,u.insets.right)-24),left=-w/2,right=w/2;
    const top=u.height/2-u.insets.top-10,bottom=-u.height/2+u.insets.bottom+10,room=top-bottom;
    const text=(id:string,s:string,x:number,y:number,size:number,width:number)=>{
      const label=u.text(id,s,x,y,size,'#164e45',width);label.isBold=true;
    };
    if(this.panel){
      const mw=Math.min(w,352),mid=(top+bottom)/2,row=Math.min(58,(room-51)/4),y=mid+row*1.12;
      u.panel('veil',0,0,u.width,u.height);
      u.panel('menu',0,mid,mw,row*4+51);
      text('heading',this.panel==='bag'?'随身背包':this.panel==='shop'?`小岛建设    ${f.coins} 金币`:'橘帆小岛',0,y+row*.62,22,mw-30);
      const close=()=>this.open('');
      if(this.panel==='pause'){
        text('stats',`第 ${f.day} 天    已交货 ${f.delivered} 单`,0,y-row*.12,16,mw-24);
        text('guide','轻点菜地或拖动摇杆移动\n点订单右侧按钮可自动前往',0,y-row,14,mw-22);
        u.button('sound',f.sound?'声音已开':'声音已关',0,y-row*1.97,mw-40,()=>{f.sound=!f.sound;this.save()});
      }else if(this.panel==='bag'){
        food.forEach((name,i)=>{
          const x=(i%2-.5)*(mw-24)/2,sy=y-Math.floor(i/2)*row-row*.28;
          u.panel('item'+i,x,sy,(mw-40)/2,41);text('food'+i,`${name} × ${f.basket[i]}`,x,sy,16,(mw-60)/2);
        });
        text('need',f.manifest,0,y-row*2.08,14,mw-24);
      }else{
        upgrades.forEach((name,i)=>u.button('buy'+i,`${name}     ${f.improvements[i]?'已完成':`${costs[i]} 金币`}`,0,y-i*row-row*.11,mw-40,()=>{
          if(!f.improvements[i]){f.buy(i);close()}
        },!f.improvements[i]&&f.coins>=costs[i],44));
      }
      u.button('resume','继续经营',0,y-row*3.03,mw-40,close,true,44);
      return;
    }
    const compact=room<500;
    const hour=Math.floor(f.hour),minutes=Math.floor(f.hour%1*60);
    u.panel('date',left+(w-110)/2,top-22,w-110,44);
    text('clock',`第 ${f.day} 天    ${hour}:${String(minutes).padStart(2,'0')}    ${f.coins} 金币`,left+(w-110)/2,top-22,15,w-130);
    u.button('zoom',this.zoom?'全景':'拉近',right-77,top-22,48,()=>this.zoom=!this.zoom,false,44);
    u.button('pause','暂停',right-23,top-22,46,()=>this.open('pause'),false,44);
    const task=f.task,goal=f.destination>=0?f.destination:task;
    const action=f.target?'停下':f.label(task);
    const orderY=top-(compact?75:87),orderW=Math.min(w,370);
    u.panel('order',0,orderY,orderW,compact?49:66);
    if(!compact)text('order-name',`${f.order.name}   +${f.order.pay} 金币`,-54,orderY+12,15,orderW-126);
    text('manifest',f.manifest,-54,orderY-(compact?0:12),14,orderW-120);
    u.button('guide',action,orderW/2-57,orderY,99,()=>f.target?f.stop():f.go(task),true,44);
    const y=bottom+(compact?54:73);
    this.joy.x=left+55;this.joy.y=y;
    u.stick(this.joy.x,y,this.joy.dx,-this.joy.dy);
    u.button('act',f.near<0?'去'+places[goal].name:f.label(f.near),right-46,y+8,92,()=>f.use(),true,62);
    u.button('bag','背包',right-125,y-24,54,()=>this.open('bag'),false,47);
    u.button('shop','建设',right-125,y+30,54,()=>this.open('shop'),false,47);
    if(f.message||(!compact&&f.time<10)){
      const msg=f.message||'轻点菜地播种，或点上方按钮带路';
      const ty=compact?0:bottom+165,tw=Math.min(w,277);
      u.panel('toast',0,ty,tw,38);text('toast',msg,0,ty,15,tw-18);
    }
  }
}
