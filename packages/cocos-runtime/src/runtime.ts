import {
  Camera, Canvas, Color, DirectionalLight, EffectAsset, Graphics, Input, Label, Layers,
  LabelOutline, Material, Mesh, MeshRenderer, Node, UITransform, Vec3, Vec4, UIOpacity,
  director, game, Game, input, primitives, resources, utils, view, ResolutionPolicy, sys,
  type EventKeyboard, type EventTouch,
} from 'cc';
import { createCocosPlatform } from 'db://assets/collection/platform/cocos-host';
import { cocosServices, CocosWebControls } from 'db://assets/collection/platform/cocos-services';
import {BRAND,GATE_PATHS,Entrance} from 'db://assets/collection/platform/brand';
import {fitTouches,paper} from 'db://assets/collection/platform/paper';

export const color = (hex: string) => new Color().fromHEX(hex);

/** The frame is a separate Graphics layer. Retain sharp rects only for full bleeds. */
function frame(g:Graphics,w:number,h:number,fill:string,border:string){
  const x=w/2,y=h/2,r=Math.min(26,y*.95,x*.94);
  g.clear();g.fillColor=color(fill);g.strokeColor=color(border);g.lineWidth=1.5;
  g.moveTo(-x+r,-y);g.quadraticCurveTo(0,-y+.8,x-r,-y);
  g.quadraticCurveTo(x,-y,x,-y+r);g.lineTo(x,y-r);g.quadraticCurveTo(x,y,x-r,y);
  g.quadraticCurveTo(-x*.35,y-.7,-x+r,y);g.quadraticCurveTo(-x,y,-x,y-r);
  g.lineTo(-x,-y+r);g.quadraticCurveTo(-x,-y,-x+r,-y);g.close();g.fill();g.stroke();
  g.strokeColor=color('#346e652c');g.lineWidth=2.7;
  g.moveTo(-x+r,-y+2);g.quadraticCurveTo(0,-y+.2,x-r,-y+2);g.stroke();
  g.strokeColor=color('#fff8ce54');g.lineWidth=2;
  g.moveTo(-x+r,y-4);g.quadraticCurveTo(0,y-2,x-r,y-5);g.stroke();
}

/** Reusable Creator services. Game state remains in each game's pure core. */
export class GameView {
  readonly entrance=sys.isBrowser?null:new Entrance();
  readonly scene = director.getScene()!;
  readonly world = new Node('World');
  readonly camera: Camera;
  readonly canvas = new Node('HUD');
  readonly platform;
  readonly ready: Promise<void>;
  effect!: EffectAsset;
  readonly services = cocosServices(sys.isBrowser);
  readonly insets = this.services.insets();
  private readonly webControls = sys.isBrowser ? new CocosWebControls() : null;
  readonly materials = new Map<string, Material>();
  readonly meshes = new Map<string, Mesh>();
  readonly objects = new Map<string, Node>();
  readonly texts = new Map<string, Label>();
  readonly buttons = new Map<string, { node: Node; label: Label; action: () => void; width: number; height: number; accent: boolean }>();
  private readonly usedObjects = new Set<string>();
  private readonly usedTexts = new Set<string>();
  private readonly usedButtons = new Set<string>();
  private readonly papers:{x:number;y:number;w:number;h:number}[]=[];
  private readonly panelStyles=new Map<string,string>();
  private readonly feedback=new Map<string,{start:number;down:boolean;from:number}>();
  private readonly press=(id:string,down:boolean)=>{
    if(this.services.reducedMotion)return;
    const b=this.buttons.get(id);if(b?.node.active)this.feedback.set(id,{start:performance.now(),down,from:b.node.scale.x});
  };
  private readonly appearances=new Map<Node,number>();
  private reveal(node:Node,y:number,visible:boolean,reward=false){
    if(this.services.reducedMotion)return;
    if(!visible)this.appearances.set(node,performance.now());
    const start=this.appearances.get(node);if(start===undefined)return;
    const t=Math.min(1,(performance.now()-start)/(reward?1350:200));
    const p=1-(1-t)**3,opacity=node.getComponent(UIOpacity)??node.addComponent(UIOpacity);
    opacity.opacity=Math.round(255*(reward?Math.min(1,(1-t)*3):p));
    node.setPosition(node.position.x,y+(reward?t*17:(p-1)*7),0);
    if(t>=1)this.appearances.delete(node);
  }
  width = 390;
  height = 844;
  onHide = () => {};
  onKey = (_key: EventKeyboard, _down: boolean) => {};
  onTouch = (_touch: EventTouch, _phase: 'start' | 'move' | 'end') => {};
  private readonly blockedTouches=new Set<number>();
  private readonly blockedKeys=new Set<number>();
  private readonly keyDown = (e: EventKeyboard) => {if(this.entrance&&!this.entrance.done){this.blockedKeys.add(e.keyCode);this.entrance.skip();return;}if(!this.blockedKeys.has(e.keyCode))this.onKey(e,true);};
  private readonly keyUp = (e: EventKeyboard) => {if(!this.blockedKeys.delete(e.keyCode))this.onKey(e,false);};
  private readonly touchStart = (e: EventTouch) => {if(this.entrance&&!this.entrance.done){this.blockedTouches.add((e.getID()??0));return;}this.onTouch(e,'start');};
  private readonly touchMove = (e: EventTouch) => {if((!this.entrance||this.entrance.done)&&!this.blockedTouches.has((e.getID()??0)))this.onTouch(e,'move');};
  private readonly touchEnd = (e: EventTouch) => {const blocked=this.blockedTouches.delete((e.getID()??0));if(this.entrance&&!this.entrance.done){if(e.getType()!==Input.EventType.TOUCH_CANCEL)this.entrance.skip();return;}if(!blocked)this.onTouch(e,'end');};
  private readonly hidden = () => this.onHide();
  private frameWidth = 0;
  private frameHeight = 0;

  constructor(key: string, background = '#233c59') {
    // Software WebGL CI advances simulation explicitly. Limit presentation work
    // there so queued GPU frames cannot starve real pointer/keyboard events.
    if (sys.isBrowser && (globalThis as { __COLLECTION_TEST__?: boolean }).__COLLECTION_TEST__) game.frameRate = 10;
    this.ready = new Promise((resolve, reject) => resources.load('collection/collection-color', EffectAsset, (error, effect) => {
      if (error) return reject(error);
      this.effect = effect; resolve();
    }));
    const frame = view.getFrameSize();
    view.setDesignResolutionSize(frame.width, frame.height, ResolutionPolicy.SHOW_ALL);
    view.resizeWithBrowserSize(true);
    this.world.parent = this.scene;
    // Clear the full window before a game narrows its world camera for a desktop HUD.
    const backgroundNode=new Node('Full-window background');backgroundNode.parent=this.scene;
    const backgroundCamera=backgroundNode.addComponent(Camera);backgroundCamera.priority=-1;
    backgroundCamera.visibility=0;backgroundCamera.clearFlags=Camera.ClearFlag.SOLID_COLOR;
    backgroundCamera.clearColor=color(background);
    const camNode = new Node('World Camera'); camNode.parent = this.scene;
    this.camera = camNode.addComponent(Camera);
    this.camera.clearColor = color(background);
    this.camera.near = .1; this.camera.far = 250;
    this.camera.fov = 43.43;
    this.camera.visibility = Layers.Enum.DEFAULT;
    camNode.setPosition(0, 21.4, 20.3); camNode.lookAt(new Vec3(0, 0, -7.1));
    const lightNode = new Node('Sun'); lightNode.parent = this.scene;
    lightNode.setRotationFromEuler(-50, -35, 0);
    const light = lightNode.addComponent(DirectionalLight); light.illuminance = 65000;
    this.scene.globals.ambient.skyColor = new Vec4(.65, .73, .85, 1);
    this.scene.globals.ambient.skyIllum = 20000;
    this.scene.globals.ambient.groundAlbedo = new Vec4(.3, .35, .43, 1);
    this.canvas.parent = this.scene; this.canvas.layer = Layers.Enum.UI_2D;
    this.canvas.addComponent(UITransform).setContentSize(390, 844);
    const ui = this.canvas.addComponent(Canvas);
    const uiCameraNode = new Node('UI Camera'); uiCameraNode.parent = this.scene;
    uiCameraNode.setPosition(195, 422, 1000);
    const uiCamera = uiCameraNode.addComponent(Camera);
    uiCamera.projection = Camera.ProjectionType.ORTHO;
    uiCamera.orthoHeight = 422; uiCamera.priority = 2;
    uiCamera.clearFlags = Camera.ClearFlag.DEPTH_ONLY;
    uiCamera.visibility = Layers.Enum.UI_2D;
    uiCamera.near = .1; uiCamera.far = 2000;
    ui.cameraComponent = uiCamera;
    this.platform = createCocosPlatform({ browser: sys.isBrowser, storage: sys.localStorage, onHide: callback => {
      game.on(Game.EVENT_HIDE, callback);
      return () => game.off(Game.EVENT_HIDE, callback);
    } }, key);
    input.on(Input.EventType.KEY_DOWN, this.keyDown);
    input.on(Input.EventType.KEY_UP, this.keyUp);
    input.on(Input.EventType.TOUCH_START, this.touchStart);
    input.on(Input.EventType.TOUCH_MOVE, this.touchMove);
    input.on(Input.EventType.TOUCH_END, this.touchEnd);
    input.on(Input.EventType.TOUCH_CANCEL, this.touchEnd);
    game.on(Game.EVENT_HIDE, this.hidden);
    this.resize();
  }

  resize() {
    const frame = view.getFrameSize();
    if (frame.width !== this.frameWidth || frame.height !== this.frameHeight) {
      Object.assign(this.insets,this.services.insets());
      this.frameWidth = frame.width; this.frameHeight = frame.height;
      view.setDesignResolutionSize(frame.width, frame.height, ResolutionPolicy.SHOW_ALL);
    }
    const size = view.getVisibleSize();
    this.width = size.width; this.height = size.height;
    this.canvas.getComponent(UITransform)!.setContentSize(this.width, this.height);
    // World and UI cameras have separate layers; the visible height stays 844.
    this.canvas.setPosition(this.width / 2, this.height / 2, 0);
    this.canvas.getComponent(Canvas)!.cameraComponent!.node.setPosition(this.width / 2, this.height / 2, 1000);
    this.canvas.getComponent(Canvas)!.cameraComponent!.orthoHeight = this.height / 2;
  }

  material(hex: string) {
    if (!this.materials.has(hex)) {
      const material = new Material();
      material.initialize(this.effect ? {effectAsset: this.effect} : { effectName: 'builtin-unlit' });
      material.setProperty('mainColor', color(hex));
      this.materials.set(hex, material);
    }
    return this.materials.get(hex)!;
  }

  shape(id: string, shape: 'box' | 'sphere' | 'cylinder' | 'cone', hex: string, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) {
    this.usedObjects.add(id);
    let node = this.objects.get(id);
    if (!node) {
      node = new Node(id); node.parent = this.world;
      const renderer = node.addComponent(MeshRenderer);
      if (!this.meshes.has(shape)) {
        const mesh = shape === 'sphere' ? primitives.sphere(.5, { segments: 10 })
          : shape === 'cylinder' ? primitives.cylinder(.5, .5, 1, { radialSegments: 10 })
            : shape === 'cone' ? primitives.cone(.5, 1, { radialSegments: 8 }) : primitives.box();
        this.meshes.set(shape, utils.createMesh(mesh));
      }
      renderer.mesh = this.meshes.get(shape)!;
      this.objects.set(id, node);
    }
    node.active = true;
    const renderer = node.getComponent(MeshRenderer)!;
    if (renderer.sharedMaterial !== this.material(hex)) renderer.setSharedMaterial(this.material(hex), 0);
    node.setPosition(x, y, z); node.setScale(sx, sy, sz);
    return node;
  }

  begin() {
    this.resize();
    this.papers.length=0;
    this.usedObjects.clear(); this.usedTexts.clear(); this.usedButtons.clear();
  }

  text(id: string, value: string, x: number, y: number, size = 18, hex = '#ffffff', width = 360) {
    this.usedTexts.add(id);
    let label = this.texts.get(id);
    if (!label) {
      const node = new Node(id); node.parent = this.canvas; node.layer = Layers.Enum.UI_2D;
      node.addComponent(UITransform);
      label = node.addComponent(Label); label.fontFamily = sys.isBrowser?'Valley':'Noto Sans CJK SC';
      label.overflow = Label.Overflow.SHRINK; label.horizontalAlign = Label.HorizontalAlign.CENTER;
      label.verticalAlign = Label.VerticalAlign.CENTER; label.enableWrapText = true;
      this.texts.set(id, label);
    }
    const visible=label.node.active&&label.string!=='';
    label.node.active = true; label.node.setPosition(x, y, 0);
    label.horizontalAlign=Label.HorizontalAlign.CENTER;label.isBold=false;
    label.node.setSiblingIndex(this.canvas.children.length - 1);
    label.node.getComponent(UITransform)!.setContentSize(width, size * 2.6);
    label.fontSize = size; label.lineHeight = size * 1.4;
    const onPaper=this.papers.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(y-p.y)<p.h/2);
    const warm=/^#(ff|ef|f3)[a-d][0-9a-f][0-9a-b]/i.test(hex);
    label.color = color(onPaper?(warm?paper.persimmon:paper.ink):hex);
    if (id==='toast'||id==='event-toast'){
      const stillVisible=visible&&label.string===value;
      const back=this.objects.get(`panel:${id}`);
      if(back?.active)this.reveal(back,y,stillVisible,true);
      this.reveal(label.node,y,stillVisible,true);
    }
    if (label.string !== value) label.string = value;
    return label;
  }

  button(id: string, value: string, x: number, y: number, width: number, action: () => void, accent = false, height = 46) {
    this.usedButtons.add(id);
    let button = this.buttons.get(id);
    if (!button) {
      const node = new Node(id); node.parent = this.canvas; node.layer = Layers.Enum.UI_2D;
      node.addComponent(UITransform);
      node.addComponent(Graphics);
      const textNode = new Node('Label'); textNode.parent = node; textNode.layer = Layers.Enum.UI_2D;
      textNode.addComponent(UITransform).setContentSize(width - 12, height-4);
      const label = textNode.addComponent(Label); label.fontSize = 14; label.lineHeight = 20;
      label.fontFamily = sys.isBrowser?'Valley':'Noto Sans CJK SC';
      label.isBold = true;
      label.overflow = Label.Overflow.SHRINK;
      label.horizontalAlign = Label.HorizontalAlign.CENTER; label.verticalAlign = Label.VerticalAlign.CENTER;
      button = { node, label, action, width:0, height:0, accent }; this.buttons.set(id, button);
      let enteringTouch=false;
      node.on(Node.EventType.TOUCH_START,()=>{this.press(id,true);enteringTouch=!!this.entrance&&!this.entrance.done;});
      node.on(Node.EventType.TOUCH_CANCEL,()=>{this.press(id,false);enteringTouch=false;});
      node.on(Node.EventType.TOUCH_END,()=>this.press(id,false));
      node.on(Node.EventType.TOUCH_END, () => {if(enteringTouch||(this.entrance&&!this.entrance.done)){enteringTouch=false;this.entrance?.skip();return;}this.buttons.get(id)!.action();});
    }
    const selected=accent&&/^(chapter\d|skin:|route\d|item:)/.test(id);
    if (width !== button.width || height !== button.height || accent !== button.accent) {
      frame(button.node.getComponent(Graphics)!,width,height,selected?paper.honey:accent?paper.leaf:paper.sheet,selected?'#cf9957':accent?'#155c50':paper.line);
      button.width = width; button.height = height; button.accent = accent;
      button.label.node.getComponent(UITransform)!.setContentSize(width-12,height-4);
    }
    button.label.fontSize = Math.max(13,Math.min(accent ? 19 : 16,Math.floor(height*.37)));
    button.label.lineHeight = Math.ceil(button.label.fontSize*1.24);
    button.label.color=color(accent&&!selected?paper.sheet:paper.ink);
    const anim=this.feedback.get(id);
    if(anim){
      const t=Math.min(1,(performance.now()-anim.start)/120);
      const s=anim.from+((anim.down?.95:1)-anim.from)*(1-(1-t)**2);
      button.node.setScale(s,s,1);
      const opacity=button.node.getComponent(UIOpacity)??button.node.addComponent(UIOpacity);
      opacity.opacity=Math.round(255-500*(1-s));
      if(t===1&&!anim.down)this.feedback.delete(id);
    }else {
      button.node.setScale(1,1,1);
      const opacity=button.node.getComponent(UIOpacity);if(opacity)opacity.opacity=255;
    }
    button.node.active = true; button.node.setPosition(x, y, 0);
    button.node.setSiblingIndex(this.canvas.children.length - 1);
    button.label.node.active = true; button.label.string = value; button.action = action;
    return button.node;
  }

  worldText(id: string, value: string, point: Vec3, size = 18) {
    const projected = this.camera.convertToUINode(point, this.canvas);
    const label = this.text(id, value, projected.x, projected.y, size);
    label.isBold = true;
    if (!label.node.getComponent(LabelOutline)) {
      const outline = label.node.addComponent(LabelOutline); outline.color = color('#18334b'); outline.width = 2;
    }
  }

  meshNode(id: string, mesh: Mesh, material: Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) {
    this.usedObjects.add(id);
    let node = this.objects.get(id);
    if (!node) { node = new Node(id); node.parent = this.world; node.addComponent(MeshRenderer); this.objects.set(id, node); }
    node.active = true;
    const renderer = node.getComponent(MeshRenderer)!;
    if (renderer.mesh !== mesh) renderer.mesh = mesh;
    if (renderer.sharedMaterial !== material) renderer.setSharedMaterial(material, 0);
    node.setPosition(x, y, z); node.setScale(sx, sy, sz);
    return node;
  }

  panel(id: string, x: number, y: number, width: number, height: number, hex = '#102e49ee') {
    const key = `panel:${id}`;
    this.usedObjects.add(key);
    let node = this.objects.get(key);
    if (!node) {
      node = new Node(key); node.parent = this.canvas; node.layer = Layers.Enum.UI_2D;
      node.addComponent(UITransform);node.addComponent(Graphics);
      node.active=false;
      this.objects.set(key, node);
    }
    const bounds = node.getComponent(UITransform)!;
    const visible=node.active;
    const custom=hex==='#00000000'||id.startsWith('brand:');
    const background=id==='career-bg'||id==='camp:paper';
    const veil=/^(overlay|mask|scrim|main-shade|dim|veil|backdrop)$/.test(id)||(!custom&&!background&&width>=this.width*.98&&height>=this.height*.98);
    const card=!custom&&!veil&&width>=40&&height>=23;
    if(card)this.papers.push({x,y,w:width,h:height});
    if (bounds.width !== width || bounds.height !== height || this.panelStyles.get(id)!==hex) {
      this.panelStyles.set(id,hex);
      bounds.setContentSize(width,height); const g=node.getComponent(Graphics)!;g.clear();
      if(background){g.fillColor=color(paper.base);g.rect(-width/2,-height/2,width,height);g.fill();}
      else if(card)frame(g,width,height,id.includes('selected')?paper.honey:'#fffbeff5',paper.line);
      else if(veil){g.fillColor=color('#2b4e4c78');g.rect(-width/2,-height/2,width,height);g.fill();}
      else {
        const bar=!custom&&(height<=14||id==='hp-fill'||/^brand\d|crew-body|equipment-mark/.test(id));
        const tone=/fill|day-progress/.test(id)?(/hp|boss/.test(id)?'#eaa583':'#43a990'):/^brand\d|crew-body|equipment-mark/.test(id)?'#428e80':'#c8ddd0';
        g.fillColor=color(bar?tone:hex);
        g.roundRect(-width/2,-height/2,width,height,Math.min(16,width/2,height/2));g.fill();
      }
    }
    node.active = true; node.setPosition(x, y, 0);
    if(card&&!background&&height>115)this.reveal(node,y,visible);
    node.setSiblingIndex(this.canvas.children.length - 1);
  }

  /** Logical up is positive Y in the Creator canvas. The knob follows the captured finger. */
  stick(x:number,y:number,dx:number,dy:number,horizontal=false){
    const left=-this.width/2+this.insets.left+54, right=this.width/2-this.insets.right-54;
    const bottom=-this.height/2+this.insets.bottom+54, top=this.height/2-this.insets.top-54;
    x=Math.min(right,Math.max(left,x));y=Math.min(top,Math.max(bottom,y));
    const size=horizontal?48:100;
    this.panel('stick-base',x,y,100,size,'#00000000');
    const base=this.objects.get('panel:stick-base')!.getComponent(Graphics)!;
    base.clear();base.fillColor=color('#255f5766');base.strokeColor=color('#fffce6da');base.lineWidth=2;
    base.roundRect(-50,-size/2,100,size,size/2-1);base.fill();base.stroke();
    for(const [a,b] of horizontal?[[1,0],[-1,0]]:[[1,0],[-1,0],[0,1],[0,-1]]){
      base.moveTo(a*33-b*7,b*33+a*7);base.lineTo(a*40,b*40);base.lineTo(a*33+b*7,b*33-a*7);
      base.lineWidth=3.5;base.stroke();
    }
    const length=Math.max(1,Math.hypot(dx,dy));
    this.panel('stick-thumb',x+dx*28/length,y+dy*28/length,39,39,'#fff6d7f2');
  }

  end(state: Record<string, unknown>) {
    const prepared=state.phase!=='loading'&&this.usedButtons.size>0;
    const entering=this.entrance?.update(performance.now(),prepared)??false;
    if(entering)this.brandEntrance(prepared);
    for (const [id,node] of this.objects) if (!this.usedObjects.has(id)) node.active = false;
    for (const [id,label] of this.texts) if (!this.usedTexts.has(id)) label.node.active = false;
    for (const [id,button] of this.buttons) if (!this.usedButtons.has(id)) {button.node.active = false;this.feedback.delete(id);}
    const controls = Array.from(this.buttons.entries()).filter(([,b]) => b.node.active&&!entering).map(([id,b]) => ({
      id, label: b.label.string, x: b.node.position.x + this.width / 2, y: this.height / 2 - b.node.position.y,
      width: b.width, height: b.height, action: b.action,
    }));
    const boxes=controls.map(b=>({x:b.x-b.width/2,y:b.y-b.height/2,w:b.width,h:b.height}));
    const {top,bottom,left,right}=this.insets;
    fitTouches(boxes,{x:left,y:top,w:this.width-left-right,h:this.height-top-bottom});
    controls.forEach((b,i)=>{
      const box=boxes[i],node=this.buttons.get(b.id)!.node;
      b.x=box.x+box.w/2;b.y=box.y+box.h/2;b.width=box.w;b.height=box.h;
      node.setPosition(b.x-this.width/2,this.height/2-b.y,0);
      node.getComponent(UITransform)!.setContentSize(b.width/node.scale.x,b.height/node.scale.y);
    });
    this.webControls?.sync(controls, this.width, this.height,this.press);
    const global = globalThis as unknown as {__COLLECTION_TEST__?: boolean; __collectionSnapshot?: unknown};
    if (global.__COLLECTION_TEST__) global.__collectionSnapshot = { ...state,...entering?{phase:'loading'}:{}, width: this.width, height: this.height,
      controls: controls.map(({action, ...button}) => button), labels: Array.from(this.texts.values()).filter(t => t.node.active).map(t => t.string) };
  }

  private brandEntrance(ready:boolean){
    const w=this.width,h=this.height,size=Math.min(100,w*.25,h*.24),y=h*.08;
    const opening=this.entrance!.reduced?0:Math.max(0,(this.entrance!.progress-.62)/.38),reveal=opening*opening*(3-2*opening),alpha=Math.round((1-reveal)*255).toString(16).padStart(2,'0');
    for(const side of [-1,1]){
      this.panel('brand:door'+side,side*(w/4+w/2*reveal),0,w/2+1,h,BRAND.paper);
      const door=this.objects.get('panel:brand:door'+side)!.getComponent(Graphics)!;door.clear();door.fillColor=color(BRAND.paper);door.rect(-w/4-.5,-h/2,w/2+1,h);door.fill();
    }
    this.panel('brand:mark',0,y,size,size,BRAND.purple);
    const g=this.objects.get('panel:brand:mark')!.getComponent(Graphics)!;g.clear();g.fillColor=color(BRAND.purple+alpha);g.roundRect(-size/2,-size/2,size,size,size*22/96);g.fill();
    GATE_PATHS.forEach((path,i)=>{const shift=i<2&&!this.entrance!.reduced?(i===0?-1:1)*Math.sin(this.entrance!.progress*Math.PI)*3:0;g.fillColor=color((i===2?BRAND.orange:'#ffffff')+alpha);path.forEach(([x,y],j)=>j?g.lineTo((x+shift-48)*size/96,(48-y)*size/96):g.moveTo((x+shift-48)*size/96,(48-y)*size/96));g.close();g.fill();});
    const title=this.text('brand:title',BRAND.name,0,y-size/2-38,27,BRAND.ink+alpha,280);title.isBold=true;
    this.text('brand:status',ready?'准备好，开一局。':'正在准备游戏…',0,y-size/2-72,14,BRAND.muted+alpha,280);
    this.text('brand:skip',ready?'轻触跳过入场动画':'请稍候',0,-h/2+Math.max(48,h*.12),13,BRAND.purple+alpha,280);
  }

  destroy() {
    this.webControls?.destroy();
    input.off(Input.EventType.KEY_DOWN, this.keyDown); input.off(Input.EventType.KEY_UP, this.keyUp);
    input.off(Input.EventType.TOUCH_START, this.touchStart); input.off(Input.EventType.TOUCH_MOVE, this.touchMove);
    input.off(Input.EventType.TOUCH_END, this.touchEnd); input.off(Input.EventType.TOUCH_CANCEL, this.touchEnd);
    game.off(Game.EVENT_HIDE, this.hidden);
    for (const m of this.materials.values()) m.destroy();
    for (const m of this.meshes.values()) m.destroy();
  }
}
