import type {CanvasButton} from '@game-collection/platform/web-controls';
import type {Viewport} from '@game-collection/platform/types';
import type {Cabinet} from './cabinet';
import type {Round} from './types';
import {A,B,C,Left,Right,Up,Down} from './input';

export type Context=CanvasRenderingContext2D;
export interface SurfaceLayout {
  buttons: CanvasButton[];
  sticks: {x:number;y:number;r:number;player:number}[];
  viewport?: {left:number;top:number;scale:number};
}
const shell='#14253c',dark='#0a162a',rim='#486482',paper='#fff9df',foam='#67e7ce',mango='#ffad60';
const symbols:Record<string,string>={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',KeyB:'B',KeyA:'A'};
export function rect(c:Context,color:string,x:number,y:number,w:number,h:number){
  c.fillStyle=color;c.fillRect(x,y,w,h);
}
export function text(c:Context,value:string,x:number,y:number,size:number,color=paper,max=999,align:CanvasTextAlign='center'){
  c.fillStyle=color;c.font=`800 ${size}px "Noto Sans CJK SC", "Microsoft YaHei", sans-serif`;
  c.textAlign=align;c.textBaseline='middle';c.fillText(value,x,y,max);
}
function cap(c:Context,x:number,y:number,w:number,h:number,color:string){
  rect(c,dark,x+3,y+4,w-6,h);rect(c,dark,x,y+7,w,h-6);
  rect(c,color,x+3,y,w-6,h);rect(c,color,x,y+3,w,h-6);
  rect(c,'#ffffff30',x+4,y,w-8,2);rect(c,'#0b1b393d',x+3,y+h-3,w-6,3);
}

export function paint<T extends Round>(c:Context,v:Viewport,app:Cabinet<T>):SurfaceLayout{
  const {game:g,phase,options:o,round,book}=app;
  const {width:w,height:h,safeTop,safeBottom,dpr}=v;
  const layout:SurfaceLayout={buttons:[],sticks:[]};
  const accent=g.accent??foam;
  const button=(id:string,label:string,cx:number,cy:number,bw:number,bh:number,color=rim,ink=paper,size=15)=>{
    const x=cx-bw/2,y=cy-bh/2;
    layout.buttons.push({id,label,x,y,w:bw,h:bh});
    cap(c,x,y,bw,bh,color);text(c,label,cx,cy,Math.min(size,bh*.52),ink,bw-10);
  };
  c.setTransform(dpr,0,0,dpr,0,0);
  rect(c,shell,0,0,w,h);
  const menu=phase==='menu', active=phase==='playing';
  const top=Math.max(safeTop,active?0:58),bottom=h-safeBottom-8,room=bottom-top;
  const short=room<460 && w>h;
  const rows=o.players;
  const wings=active&&w>=540&&w>=1.45*h;
  const gutter=wings?Math.min(216,w*.21):0;
  const padHeight=Math.min(166,room*(rows===1?.29:.225));
  const header=menu?Math.min(room*.16,105):Math.min(62,room*.15);
  const footer=menu?Math.min(216,room*.39):wings?0:padHeight*rows;
  const cw=g.width??320,ch=g.height??192;
  const screenHeight=short&&menu?room:room-header-footer;
  const viewportWidth=short&&menu?w*.53:w-2*gutter;
  const scale=Math.min(viewportWidth/cw,screenHeight/ch);
  const cx=gutter+viewportWidth/2,cy=top+(short&&menu?0:header)+screenHeight/2;
  layout.viewport={left:cx-cw*scale/2,top:cy-ch*scale/2,scale};
  rect(c,dark,gutter,cy-screenHeight/2,viewportWidth,screenHeight);
  c.save();c.translate(cx-cw*scale/2,cy-ch*scale/2);c.scale(scale,scale);
  const extra=g.bleed?(screenHeight/scale-ch)/2:0;
  c.beginPath();c.rect(0,-extra,cw,ch+2*extra);c.clip();c.imageSmoothingEnabled=false;
  g.draw(c,round,menu);c.restore();
  const groupWidth=Math.min(450,w-28);
  if(menu&&app.codeOpen){
    rect(c,'#06152bea',0,0,w,h);
    const row=Math.min(68,room/5.4),mid=top+room/2,cell=groupWidth/3;
    text(c,'练习秘籍',w/2,mid-2.15*row,Math.min(30,row*.6),accent,groupWidth);
    const input=app.codeInput.map(key=>symbols[key]);
    text(c,[...input,...Array(10-input.length).fill('·')].join('  '),w/2,mid-1.25*row,Math.min(22,row*.5),input.length===10?mango:paper,groupWidth);
    const keys=['ArrowLeft','ArrowUp','ArrowRight','KeyB','ArrowDown','KeyA'];
    keys.forEach((key,i)=>{
      const letter=key.startsWith('Key');
      button('code:'+key,symbols[key],w/2+(i%3-1)*cell,mid+row*(Math.floor(i/3)-.32),cell-9,row*.79,letter?(i===3?'#ffcf68':foam):rim,letter?dark:paper,25);
    });
    button('code-clear','清空',w/2-groupWidth/4,mid+1.9*row,groupWidth/2-9,row*.74);
    button('code','返回选关',w/2+groupWidth/4,mid+1.9*row,groupWidth/2-9,row*.74);
    return layout;
  }
  if(menu){
    const mx=short?(w+viewportWidth)/2:w/2,mw=short?w-viewportWidth-18:groupWidth;
    const titleY=top+(short?room*.11:header*.49);
    const titleSize=Math.min(50,short?room*.135:header*.52);
    text(c,g.title,mx+2,titleY+4,titleSize,dark,mw-5);
    text(c,g.title,mx,titleY,titleSize,accent,mw-5);
    const area=short?room*.76:footer,base=bottom-area;
    const row=area/4,btnH=Math.min(46,row*.79),side=Math.min(62,mw*.18);
    const prev=base+row*.53;
    button('prev','◀',mx-mw/2+side/2,prev,side,btnH);
    button('next','▶',mx+mw/2-side/2,prev,side,btnH);
    text(c,`${o.stage+1} / ${g.stages.length}   ${g.stages[o.stage]}`,mx,prev,Math.min(18,row*.45),paper,mw-side*2-12);
    const stats=o.bonus?g.bonusLabel??'加成局':`${book.cleared[o.stage]?'已通关':'未通关'}    最高分 ${book.best[o.stage]}`;
    text(c,stats,mx,base+row*1.26,Math.min(14,row*.34),o.bonus?mango:'#c4d8f2',mw);
    const options=[['sound',`声音：${book.sound?'开':'关'}`]];
    if(g.duo)options.push(['duo',o.players===2?'双人合作':'单人']);
    if(g.variants)options.push(['variant',g.variants[o.variant]]);
    if(g.code)options.push(['code','练习秘籍']);
    const size=(mw+10)/options.length;
    options.forEach(([id,label],i)=>button(id,label,mx+(i-(options.length-1)/2)*size,base+row*2.14,size-10,btnH,id==='duo'&&o.players===2?mango:rim,id==='duo'&&o.players===2?dark:paper));
    const playY=base+row*3.36,playH=Math.min(52,row*.97),dailyW=app.canDaily?mw*.38+10:0;
    button('start','开始游戏',mx-dailyW/2,playY,mw-dailyW,playH,accent,dark,20);
    if(app.canDaily)button('daily','每日三关',mx+(mw-dailyW)/2+5,playY,dailyW-10,playH,'#ffcf68',dark,16);
  }else if(active){
    const hud=g.status(round),hudWidth=Math.min(w-88,950),x=(w-hudWidth-76)/2;
    const part=hudWidth/hud.length;
    hud.forEach((s,i)=>text(c,s,x+part*(i+.5),top+header/2,Math.min(16,header*.4),i===0?foam:i===1&&rows===2?mango:paper,part-6));
    button('pause','暂停',x+hudWidth+42,top+header*(app.daily?.34:.46),62,Math.min(39,header*(app.daily?.58:.74)));
    if(app.daily)text(c,`连闯 ${app.daily.index+1}/3`,x+hudWidth+42,top+header*.83,Math.min(12,header*.25),mango,62);
    for(let p=0;p<rows;p++){
      const color=p?mango:foam;
      const slot=screenHeight/rows;
      const y=wings?top+header+slot*(p+.5):bottom-padHeight*(rows-p-.5);
      const pw=Math.min(w-16,760);
      const r=wings?Math.min(91,gutter*.45,slot*.45):Math.min(padHeight*.45,pw*.202);
      const px=wings?gutter/2:w/2-pw/2+r;
      layout.sticks.push({x:px,y,r,player:p});
      if(rows>1)text(c,`${p+1}P`,wings?px:px+1.24*r,y,Math.min(16,r*.31),color);
      for(const [bit,dx,dy,label] of [[Left,-1,0,'◀'],[Right,1,0,'▶'],[Up,0,-1,'▲'],[Down,0,1,'▼']] as const){
        const held=!!(app.controls.held(p)&bit);
        button(`pad:${p}:${bit}`,label,px+dx*r*.68,y+dy*r*.65,r*.63,r*.59,held?color:rim,held?dark:paper,18);
      }
      const buttons=g.actions?.(round)??g.buttons;
      const side=wings?Math.min(90,gutter-20):Math.min(padHeight*.55,(pw-2.6*r)/buttons.length-7,88);
      const spacing=Math.min(70,(slot-8)/buttons.length);
      buttons.forEach((s,i)=>{
        const bit=[A,B,C][i],held=!!(app.controls.held(p)&bit);
        const dx=wings?w-gutter/2:w/2+pw/2-side*.5-(buttons.length-i-1)*(side+7);
        const dy=wings?(i-(buttons.length-1)/2)*spacing:(i%2?-1:1)*side*.1;
        button(`pad:${p}:${bit}`,s,dx,y+dy+(held?3:0),side,wings?spacing-8:side*.9,held?paper:i===0?color:i===1?'#ffcf68':rim,held||i<2?dark:paper,17);
      });
    }
  }else{
    rect(c,'#06152bc2',0,0,w,h);
    const pause=phase==='paused',won=round.outcome==='won';
    const mx=w/2,my=top+room*.49,mw=Math.min(315,groupWidth),row=Math.min(61,room/5.6);
    const run=app.daily;
    const title=pause?'暂停中':won?(run?.last?'三关全通！':'过关！'):'挑战结束';
    text(c,title,mx,my-row*1.97,Math.min(34,row*.76),pause||won?accent:mango,mw);
    const stats=run?`第 ${run.index+1}/3 关   合计 ${run.bank+round.score}   今日最佳 ${run.best}`:`${g.stages[o.stage]}    ${round.score} 分`;
    text(c,stats,mx,my-row*1.06,Math.min(17,row*.45),paper,mw);
    const retry=['retry',run?'从第一关重来':pause?'重新挑战':'再来一次'];
    const actions=pause?[['resume','继续游戏'],retry]:app.canAdvance?[['advance',run?`下一关 · ${g.stages[run.route[run.index+1]]}`:'下一关'],retry]:[retry];
    actions.push(['home','返回选关']);
    actions.forEach(([id,label],i)=>button(id,label,mx,my+row*i,mw,row*.79,i?rim:accent,i?paper:dark,17));
  }
  return layout;
}
