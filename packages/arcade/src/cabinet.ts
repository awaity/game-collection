import type {Platform,PointerInput} from '@game-collection/platform/types';
import type {CanvasButton} from '@game-collection/platform/web-controls';
import type {CollectionState} from '@game-collection/platform/web-state';
import {FixedClock} from '@game-collection/platform/loop';
import {Controllers,stickMask} from './input';
import {readBook,type RecordBook} from './book';
import {DailyRun,localDay} from './daily';
import {paint, type SurfaceLayout} from './display';
import type {Cartridge,Round,Start} from './types';

export class Cabinet<T extends Round>{
  phase:CollectionState='menu';
  options:Start;
  round:T;
  book:RecordBook;
  daily?:DailyRun;
  controls=new Controllers();
  private key:string;
  private history:string[]=[];
  codeOpen=false;
  get codeInput(){return this.history.slice(-10);}
  private timer=new FixedClock();
  private pointers=new Set<number>();
  private stickOwners=new Map<number, number>();
  private layout:SurfaceLayout={buttons:[],sticks:[]};
  private signature='';
  private cleanups:(()=>void)[]=[];
  private frame=0;
  scenery?:HTMLImageElement;
  grain?:HTMLImageElement;
  private entered=0;
  private previous='';
  private hover='';
  private pressed=new Map<string,{time:number;down:boolean;pointer:number;from:number}>();
  get reveal(){return this.platform.reducedMotion?1:1-Math.max(0,1-(this.platform.now()-this.entered)/200)**3;}
  pressure(id:string){
    const input=this.pressed.get(id);
    if(!input)return this.hover===id?.35:0;
    const t=this.platform.reducedMotion?1:Math.min(1,(this.platform.now()-input.time)/120);
    if(!input.down&&t===1)this.pressed.delete(id);
    return input.from+(Number(input.down)-input.from)*(1-(1-t)**2);
  }
  private ctx:CanvasRenderingContext2D;
  constructor(public game:Cartridge<T>,private platform:Platform,private sync?:(state:CollectionState,hits:CanvasButton[])=>void){
    this.key=`arcade.${game.slug}.v1`;
    this.book=readBook(platform.read(this.key),game.stages.length);
    this.options={stage:this.book.stage,players:1,bonus:false,variant:0,saveData:platform.read(this.key+'.data')};
    this.round=game.create({...this.options});
    this.ctx=platform.canvas.getContext('2d');
    platform.setSound(this.book.sound);
  }
  mount(){
    const p=this.platform;
    const resize=()=>{
      const {width,height,dpr}=p.viewport();
      p.canvas.width=Math.round(width*dpr);p.canvas.height=Math.round(height*dpr);
      this.resetInput();this.signature='';this.draw();
    };
    const tick=(time:number)=>{
      this.timer.advance(time,this.phase==='playing',()=>this.step());
      this.draw();this.frame=p.requestFrame(tick);
    };
    this.cleanups.push(p.onResize(resize),p.onKey((key,down)=>this.keyEvent(key,down)),p.onPointer(e=>this.pointer(e)),p.onVisibility(visible=>{
      if(!visible){this.resetInput();if(this.phase==='playing')this.phase='paused';}
    }));
    resize();this.frame=p.requestFrame(tick);
  }
  destroy(){
    this.platform.cancelFrame(this.frame);
    this.cleanups.splice(0).forEach(fn=>fn());
    this.platform.dispose?.();
  }
  private resetInput(){this.controls.reset();this.pointers.clear();this.stickOwners.clear();this.timer.reset();this.history=[];}
  private step(){
    if(this.phase!=='playing')return;
    const r=this.round;
    r.step([this.controls.read(0),this.controls.read(1)]);
    this.storeData();
    if(r.sound){this.platform.sound(r.sound);r.sound=undefined;}
    if(r.outcome==='playing')return;
    const win=r.outcome==='won';
    this.platform.sound(win?'win':'lose');
    this.phase='result';this.resetInput();
    const i=this.options.stage;
    if(this.daily){
      const run=this.daily;
      if(win && run.last && !r.unranked){
        run.best=Math.max(run.best,run.bank+r.score);
        this.platform.write(this.dailyKey,{day:run.day,score:run.best});
      }
      return;
    }
    if(!this.options.bonus&&!r.unranked){
      this.book.best[i]=Math.max(this.book.best[i],r.score);
      if(win)this.book.cleared[i]=true;
    }
    this.platform.write(this.key,this.book);
  }
  private storeData(){
    // Games publish an immutable snapshot only when their save data changes.
    const data=this.round.saveData;
    if(data===undefined||data===this.options.saveData)return;
    this.options.saveData=data;
    if(!this.daily)this.platform.write(this.key+'.data',data);
  }
  private keyEvent(key:string,down:boolean){
    if(!down){this.controls.key(key,false,this.options.players);return;}
    if(this.phase==='menu'){
      if(this.codeOpen){
        if(key==='Escape'){this.action('code');return;}
        if(key==='Backspace'){this.history.pop();this.draw();return;}
        if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyB','KeyA'].includes(key))return;
      }
      this.history.push(key);if(this.history.length>16)this.history.shift();
      if(this.game.code?.(this.history)){
        this.options.bonus=!this.options.bonus;this.platform.unlockAudio();this.platform.sound('upgrade');
        this.round=this.game.create({...this.options});this.history=[];this.codeOpen=false;this.draw();return;
      }
      if(this.codeOpen){this.platform.sound('click');this.draw();return;}
      if(key==='KeyQ')this.action('prev');
      if(key==='KeyE')this.action('next');
      if(key==='Digit2'&&this.game.duo)this.action('duo');
      if(key==='KeyV'&&this.game.variants)this.action('variant');
      if(key==='KeyT')this.action('daily');
      if(key==='Enter')this.action('start');
    }else if(key==='Escape'||key==='KeyP'){
      this.action(this.phase==='playing'?'pause':this.phase==='paused'?'resume':'home');
    }else if(key==='KeyR')this.action('retry');
    else if(key==='Enter'&&this.phase==='result')this.action(this.canAdvance?'advance':'retry');
    else if(this.phase==='playing')this.controls.key(key,true,this.options.players);
  }
  get canAdvance(){return this.round.outcome==='won' && (this.daily?!this.daily.last:this.options.stage+1<this.game.stages.length);}
  get canDaily(){return !this.round.unranked&&!this.options.bonus&&this.game.stages.length>=3;}
  private get dailyKey(){return `${this.key}.daily.${this.options.players}`;}
  action(id:string){
    const {game,platform,book,options:o}=this;
    platform.unlockAudio();
    if(this.phase==='menu'&&game.code){
      if(id==='code'){
        this.codeOpen=!this.codeOpen;this.resetInput();platform.sound('click');this.draw();return;
      }
      if(this.codeOpen){
        if(id==='code-clear'){this.history=[];this.draw();}
        else if(id.startsWith('code:'))this.keyEvent(id.slice(5),true);
        return;
      }
    }
    if(id.startsWith('pad:')){
      const [,p,b]=id.split(':');
      this.controls.set('accessible',Number(p),Number(b));this.controls.set('accessible',Number(p),0);return;
    }
    if(id==='sound'){
      book.sound=!book.sound;platform.setSound(book.sound);platform.write(this.key,book);
    }else if(id==='pause'&&this.phase==='playing')this.phase='paused';
    else if(id==='resume'&&this.phase==='paused')this.phase='playing';
    else if(id==='home'){
      if(this.daily){Object.assign(o,this.daily.home);this.daily=undefined;}
      this.phase='menu';o.bonus=false;this.round=game.create({...o});
    }else if(id==='daily'&&this.phase==='menu'&&this.canDaily){
      this.daily=new DailyRun({...o},localDay(new Date()),game.slug,game.stages.length,platform.read(this.dailyKey));
      Object.assign(o,this.daily.restart());this.round=game.create({...o});this.phase='playing';
    }else if((id==='start'&&this.phase==='menu')||id==='retry'||(id==='advance'&&this.canAdvance)){
      if(this.daily){
        if(id==='advance')o.stage=this.daily.advance(this.round.score);
        else Object.assign(o,this.daily.restart());
      }else{
        if(id==='advance')o.stage++;
        book.stage=o.stage;platform.write(this.key,book);
      }
      this.round=game.create({...o});this.phase='playing';
    }else if(this.phase==='menu'){
      if(id==='next'||id==='prev')o.stage=(o.stage+(id==='next'?1:-1)+game.stages.length)%game.stages.length;
      else if(id==='duo'&&game.duo)o.players=3-o.players;
      else if(id==='variant'&&game.variants)o.variant=(o.variant+1)%game.variants.length;
      else return;
      this.round=game.create({...o});
    }else return;
    this.resetInput();platform.sound('click');this.draw();
  }
  private pointer(e:PointerInput){
    const {x,y,id,type}=e;
    const hit=this.layout.buttons.find(b=>!b.disabled&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
    if(type==='cancel'||type==='up'){
      this.hover='';
      for(const [key,entry] of this.pressed)if(entry.down&&entry.pointer===id)this.pressed.set(key,{time:this.platform.now(),down:false,pointer:id,from:this.pressure(key)});
      this.pointers.delete(id);this.stickOwners.delete(id);this.controls.set(id,0,0);return;
    }
    if(type==='move')this.hover=hit?.id??'';
    if(type==='down'&&hit)this.pressed.set(hit.id,{time:this.platform.now(),down:true,pointer:id,from:this.pressure(hit.id)});
    if(type==='down'){this.platform.unlockAudio();this.pointers.add(id);}
    if(!this.pointers.has(id))return;
    const owner=this.stickOwners.get(id);
    if(owner!==undefined){
      const stick=this.layout.sticks[owner];
      if(stick)this.controls.set(id,owner,stickMask(x-stick.x,y-stick.y,stick.r));
      return;
    }
    if(hit&&!hit.id.startsWith('pad:')){
      if(type==='down')this.action(hit.id);
      else this.controls.set(id,0,0);
      return;
    }
    if(this.phase!=='playing')return;
    const [,player,mask]=hit?.id.split(':')??[];
    if(Number(mask)>=16){this.controls.set(id,Number(player),Number(mask));return;}
    for(const stick of this.layout.sticks){
      if(type!=='down'||(hit&&stick.player!==Number(player)))continue;
      const dx=x-stick.x,dy=y-stick.y;
      if(hit||Math.hypot(dx,dy)<=stick.r){
        this.stickOwners.set(id,stick.player);
        this.controls.set(id,stick.player,stickMask(dx,dy,stick.r));return;
      }
    }
    const view=this.layout.viewport;
    if(!hit&&type==='down'&&view&&this.round.tap){
      this.round.tap((x-view.left)/view.scale,(y-view.top)/view.scale);
      this.storeData();
    }
    this.controls.set(id,Number(player)||0,Number(mask)||0);
  }
  private draw(){
    const view=this.platform.viewport();
    const scene=this.phase+this.codeOpen;
    if(scene!==this.previous){this.previous=scene;this.entered=this.platform.now();this.pressed.clear();this.hover='';}
    this.layout=paint(this.ctx,view,this);
    if(!this.sync)return;
    const stamp=this.phase+JSON.stringify(this.layout.buttons);
    if(stamp===this.signature)return;
    this.signature=stamp;this.sync(this.phase,this.layout.buttons);
  }
}
