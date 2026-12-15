import {_decorator,AudioClip,AudioSource,Component,KeyCode,resources,Input} from 'cc';
import {GameView} from 'db://assets/collection/runtime';
import {Farm,distance,places} from './core';
import {Island} from './art';
import {Hud} from './hud';

@_decorator.ccclass('Isle')
export class Isle extends Component {
  private ui!:GameView;
  private f!:Farm;
  private island?:Island;
  private hud!:Hud;
  private held=new Set<number>();
  private finger?:{id:number;x:number;y:number;stick:boolean};
  private accumulator=0;
  private revision=0;
  private lastSave=0;
  private audio!:AudioSource;
  private clip?:AudioClip;
  private frozen=false;
  private moving=false;
  private failure='';
  private save(){
    this.lastSave=this.f.time;this.revision=this.f.revision;
    if(!this.ui.platform.save(this.f.save()))this.f.notify('无法存档，本次仍可继续');
  }
  private release(){this.held.clear();this.finger=undefined;this.hud.joy.dx=this.hud.joy.dy=0;this.accumulator=0}
  async start(){
    const u=this.ui=new GameView('citrus-isle.save.v1','#96dcd4');
    const f=this.f=new Farm(u.platform.load({}));
    const hud=this.hud=new Hud(u,f,()=>this.save(),()=>this.release());
    this.audio=this.node.addComponent(AudioSource);
    resources.load('pick',AudioClip,(err,clip)=>{if(!err)this.clip=clip});
    u.onHide=()=>hud.open('pause');
    u.onKey=(e,down)=>{
      const k=e.keyCode;
      if(!down){this.held.delete(k);return}
      if(this.held.has(k))return;
      if(k===KeyCode.KEY_P||k===KeyCode.ESCAPE){hud.open(hud.panel?'':'pause');return}
      if(hud.panel)return;
      if(k===KeyCode.SPACE||k===KeyCode.KEY_E)f.use();
      if(k===KeyCode.KEY_G)f.go(f.task);
      this.held.add(k);
    };
    u.onTouch=(e,phase)=>{
      if(!this.island||hud.panel)return;
      const loc=e.getUILocation(),x=loc.x-u.width/2,y=loc.y-u.height/2,id=e.getID()??0,j=hud.joy;
      if(phase==='start'){
        if(this.finger)return;
        for(const b of u.buttons.values())if(b.node.active&&Math.abs(b.node.position.x-x)<=Math.max(22,b.width/2)&&Math.abs(b.node.position.y-y)<=Math.max(22,b.height/2))return;
        const stick=Math.hypot(x-j.x,y-j.y)<=56;
        this.finger={id,x:stick?j.x:x,y:stick?j.y:y,stick};
      }
      const start=this.finger;if(!start||start.id!==id)return;
      const dx=x-start.x,dy=start.y-y;
      if(Math.hypot(dx,dy)>9)start.stick=true;
      if(start.stick){const d=Math.max(34,Math.hypot(dx,dy));j.dx=dx/d;j.dy=dy/d}
      if(phase==='end'){
        this.finger=undefined;j.dx=j.dy=0;
        if(start.stick||e.getType()===Input.EventType.TOUCH_CANCEL)return;
        const p=this.island.ground(x,y);
        // The fruit canopy, doorstep and boat project above their ground footprints.
        let index=places.findIndex(place=>distance(place,p)<.82);
        if(index<0&&p.x>1.43&&p.x<3.7&&p.z< -1.75&&p.z> -6.45)index=3;
        if(index<0&&p.x> -1.84&&p.x<.74&&p.z< -2.1&&p.z> -7.2)index=5;
        if(index<0&&p.x> -1&&p.x<2.34&&p.z>3.82&&p.z<6.45)index=2;
        if(index>=0)f.go(index);else f.walk(p);
      }
    };
    const host=globalThis as {__COLLECTION_TEST__?:boolean;__collectionAdvance?:(count:number)=>void};
    if(host.__COLLECTION_TEST__)host.__collectionAdvance=count=>{
      if(!Number.isInteger(count)||count<0||count>14400)throw Error('Invalid steps');
      this.frozen=true;
      for(let i=0;i<count;i++)this.tick();
      // The native host does not schedule an extra animation frame after advancing.
      this.update(0);
    };
    try{await u.ready;this.island=new Island(u)}catch(error){this.failure='小岛载入失败';console.error(error)}
  }
  private tick(){
    if(this.hud.panel||!this.island)return;
    const {f,held,hud}=this,axis=(k:number,a:number)=>Number(held.has(k)||held.has(a));
    const x=hud.joy.dx+axis(KeyCode.KEY_D,KeyCode.ARROW_RIGHT)-axis(KeyCode.KEY_A,KeyCode.ARROW_LEFT);
    const z=hud.joy.dy+axis(KeyCode.KEY_S,KeyCode.ARROW_DOWN)-axis(KeyCode.KEY_W,KeyCode.ARROW_UP);
    this.moving=!!(f.target||x||z);f.step(x,z);
    if(this.revision!==f.revision){if(f.sound&&this.clip)this.audio.playOneShot(this.clip,.45);this.save()}
    else if(f.time-this.lastSave>=5)this.save();
  }
  update(dt:number){
    const u=this.ui;if(!u)return;u.begin();
    if(!this.island){u.text('loading',this.failure||'帆船靠岸中…',0,0,18,'#174b46');u.end({phase:'loading'});return}
    if(!this.frozen){this.accumulator+=Math.min(dt,.1);while(this.accumulator>=1/60){this.tick();this.accumulator-=1/60}}
    const {f,hud}=this;
    this.island.draw(f,hud.zoom,this.moving);hud.draw();
    const phase=hud.panel?'paused':'playing';u.platform.state(phase);
    u.end({slug:'citrus-isle',phase,panel:hud.panel,zoom:hud.zoom,task:f.task,near:f.near,...f.save()});
  }
  onDestroy(){if(this.f)this.save();this.ui?.destroy()}
}
