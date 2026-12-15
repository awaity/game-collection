import {Camera,Color,Material,Mesh,utils,Vec3} from 'cc';
import {GameView} from 'db://assets/collection/runtime';
import {Farm,places,type Point} from './core';
import {Clay} from './mesh';

const cream='fff2c7',wood='b8734c',red='e97950',green='70b95a',teal='358782',dark='553c32';
function tree(m:Clay,x:number,z:number,size:number,blossom=false){
  m.tub(x,.025,z,.96*size,.02,'8dbd62',.93*size,18,.76);
  m.tub(x,.61*size,z,.15*size,1.28*size,wood,.1*size,9);
  for(let i=0;i<6;i++){
    const a=i*2.4,r=(i===5?.1:.47)*size;
    m.oval(x+Math.cos(a)*r,(i===5?2.05:1.33+i*.1)*size,z+Math.sin(a)*r,.71*size,.7*size,.73*size,
      (blossom?['e9938a','f7b7a2','ffcfb8']:['59a85d','87c455','afd766'])[i%3]);
  }
}
function home(m:Clay){
  m.box(-.6,.84,-3.58,2.52,1.72,1.91,cream);
  m.box(-.6,.22,-3.58,2.62,.34,1.98,'b5754a');
  m.face([-1.88,1.64,-2.6],[.68,1.64,-2.6],[-.6,2.61,-2.6],[-.6,2.61,-2.6],cream);
  for(const s of [-1,1]){
    m.box(-.6+s*1.2,.95,-2.59,.13,1.54,.15,wood);
    for(let i=0;i<7;i++)m.box(-.6+s*.73,2.07,-4.61+i*.35,1.89,.17,.38,i%2?red:'f48c56',-s*.608);
    m.box(-.6+s*.73,2.07,-2.43,1.93,.14,.09,cream,-s*.608);
    const x=-.6+s*.81;
    m.box(x,.96,-2.55,.56,.65,.07,wood);m.box(x,.98,-2.49,.44,.46,.05,'ffda79');
    m.box(x,.98,-2.44,.04,.47,.035,cream);m.box(x,.98,-2.44,.47,.04,.035,cream);
    m.box(x,.58,-2.36,.67,.2,.31,wood);
    for(let i=-1;i<=1;i++)m.oval(x+i*.18,.73,-2.32,.105,.11,.1,i?'fa9377':'fff0a2');
  }
  m.box(-.6,2.6,-3.56,.21,.19,2.45,'ba5940');m.box(.21,2.36,-3.92,.39,.93,.42,wood);
  m.box(.21,2.84,-3.92,.48,.14,.51,cream);
  m.box(-.6,.64,-2.51,.68,1.21,.12,teal);m.oval(-.6,1.19,-2.51,.34,.32,.07,teal);
  m.oval(-.6,1.13,-2.41,.19,.19,.045,cream);m.oval(-.37,.63,-2.39,.05,.05,.06,'ffbc57');
  m.box(-.6,.12,-2.16,1.06,.22,.51,'dda562');
}
function shore(m:Clay){
  m.tub(0,-.39,0,5.69,.02,'bcece0',5.7,56,1.03);
  m.tub(0,-.22,0,5.42,.37,'ffdfa5',5.1,48,1.035);
  m.tub(0,-.05,0,4.74,.16,'b5d76e',4.62,48);
  m.box(0,.042,1.15,1.09,.024,6,'f6d693');
  for(let i=0;i<13;i++)m.box(0,.083,3.83+i*.21,1.5,.12,.198,i%2?'d68c52':'eaa869');
  for(const s of [-1,1])for(let i=0;i<3;i++)m.tub(s*.69,.07,4+i*1.09,.09,.78,wood);
  for(const {x,z} of places.slice(0,2)){
    m.box(x,.065,z,1.53,.1,1.4,'b97644');
    for(let i=-1;i<=1;i++)m.oval(x,.121,z+i*.4,.69,.08,.18,'d99150');
  }
  for(let i=0;i<6;i++){
    m.box(-2.65,.42,i*.57-1.05,.13,.8,.12,'ffda94');m.box(-2.65,.66,i*.57-1.05,.16,.11,.15,cream);
    m.box(.99+i*.55,.38,.59,.105,.67,.105,'f2bc70');
  }
  m.box(-2.65,.43,.37,.09,.14,3.03,'f1c076');m.box(2.35,.43,.59,2.98,.14,.115,'f5c175');
  tree(m,-3.28,-1.72,1.04,true);tree(m,-3.61,-.23,.73);tree(m,2.54,-2.18,1.14);
  tree(m,3.62,-.56,.69);tree(m,1.23,-3.47,.65);tree(m,-2.74,2.73,.65);
  for(let i=0;i<44;i++){
    const a=i*2.4,r=3.25+(i%4)*.34,x=r*Math.cos(a),z=r*Math.sin(a);if(Math.abs(x)<1.1||z< -2.2)continue;
    for(const d of [-1,0,1])m.oval(x+d*.112,.12,z+.086*d*d,.083,.085,.074,d===0?'ffbd52':i%3?cream:'f59683',6);
  }
  for(let i=0;i<92;i++){
    const x=Math.sin(i*53)*17,z=Math.cos(i*43)*15;
    if(x*x+z*z>36)m.box(x,-.41,z,.24+(i%6)*.14,.01,.055,'b1ebe0');
  }
  // The rocky islet carries the beacon restored by deliveries.
  m.tub(-3.7,-.22,-7.7,1.54,.51,'e4c796',1.33);m.tub(-3.7,.03,-7.7,1.32,.13,green);
  m.tub(-3.7,1.21,-7.7,.65,2.32,cream,.45);m.tub(-3.7,1.55,-7.7,.574,.53,red,.525);
  m.tub(-3.7,2.41,-7.7,.68,.18,teal);m.tub(-3.7,2.78,-7.7,.42,.68,'bbdcca');
  m.tub(-3.7,3.36,-7.7,.67,.58,red,.06);m.oval(-3.7,3.72,-7.7,.12,.14,.12,'f3c866');
  home(m);
  // A roost with a sloping roof, straw basket, and painted sign.
  m.box(3.03,.43,1.09,.8,.72,.71,'f7bd70');m.box(3.03,.31,1.47,.37,.52,.045,'804e37');
  for(const d of [-1,1])m.box(3.03+d*.23,.91,1.09,.62,.117,.96,teal,-d*.53);
  m.tub(1.36,.19,2.13,.24,.25,'b57943',.293,11);
  m.tub(1.36,.31,2.13,.26,.077,'f5cd72',.26,11);
  for(let i=0;i<12;i++){
    const a=.44+i*.46,x=Math.cos(a)*4.94,z=Math.sin(a)*4.94;
    if(Math.abs(x)<.94)continue;
    m.oval(x,-.049,z,.16,.125,.14,'e7c390',8);
    m.oval(x+.16,-.073,z+.1,.115,.122,.096,'fef4d2',7);
  }
  for(let i=0;i<34;i++){
    const x=Math.sin(i*132.13)*4.94,z=Math.cos(i*87.2)*12.4;
    if(x*x+z*z<36)continue;
    m.oval(x,-.418,z,(i%3+1)*.215,.015,.046,'ccf5e7',8);
    if(i%2)m.oval(x+.26,-.424,z+.17,.299,.015,.036,'abeee5',8);
  }
}
function sailor(m:Clay){
  m.oval(0,.44,0,.33,.36,.29,teal);
  m.oval(0,.89,0,.44,.42,.4,'7c4e36');m.oval(0,.87,.126,.391,.344,.375,'ffdbab');
  for(const s of [-1,1]){
    m.oval(s*.299,.46,.08,.128,.21,.127,cream);
    m.oval(s*.181,.132,.026,.13,.116,.185,dark);
    m.oval(s*.142,.911,.474,.036,.065,.028,dark);
    m.oval(s*.227,.818,.425,.069,.042,.04,'ef986e');
    m.oval(s*.282,1.166,.23,.148,.132,.132,wood);
  }
  m.oval(0,.806,.496,.051,.018,.013,dark);
  m.tub(0,1.264,0,.606,.068,'ffcb63',.56,22);m.oval(0,1.313,0,.4,.277,.4,'ffd775');
  m.tub(0,1.355,0,.406,.094,red,.396);m.box(0,.486,-.297,.47,.49,.23,wood);
  m.oval(.253,1.575,0,.16,.07,.08,green);
}
function hen(m:Clay){
  m.oval(0,.243,0,.26,.244,.29,'fffadf');m.oval(0,.469,.13,.199,.2,.199,cream);
  for(const s of [-1,1]){m.oval(.109*s,.507,.292,.025,.037,.027,dark);m.oval(.238*s,.266,-.02,.078,.146,.15,'ecd6b1')}
  m.oval(0,.444,.327,.076,.047,.08,'ff993e');m.oval(0,.665,.12,.082,.089,.119,'ed7146');
}
function sloop(m:Clay){
  m.tub(0,.08,0,.315,.39,wood,.46,12,1.93);m.tub(0,.28,0,.46,.1,cream,.47,12,1.93);
  m.tub(0,1.25,0,.035,1.93,wood);m.face([0,2.2,0],[0,.53,0],[0,.53,.86],[0,.53,.86],red);
  m.face([0,1.96,0],[0,.6,-.66],[0,.6,-.66],[0,.6,0],cream);
}

/** Batches are immutable. Only actor transforms, light tint and crop visibility change. */
export class Island {
  private shapes=new Map<string,Mesh>();
  private paint=new Material();
  private focus={x:0,z:0};
  private scale=1;
  private facing=0;
  constructor(private u:GameView){
    this.paint.initialize({effectAsset:u.effect,defines:{USE_VERTEX_COLOR:true}});
    u.materials.set('island',this.paint);
    u.camera.projection=Camera.ProjectionType.ORTHO;
    const bake=(name:string,make:(m:Clay)=>void)=>{
      const m=new Clay();make(m);const mesh=utils.createMesh({positions:m.positions,colors:m.colors,indices:m.indices});
      this.shapes.set(name,mesh);u.meshes.set(name,mesh);
    };
    bake('shore',shore);bake('sailor',sailor);bake('hen',hen);bake('boat',sloop);
    bake('sea',m=>m.box(0,-.51,0,110,.08,110,'8dded6'));
    bake('fruit',m=>{for(let i=0;i<9;i++){
      const a=i*2.4;m.oval(Math.cos(a)*1.17,1.59+(i%3)*.22,Math.sin(a)*1.14,.166,.17,.166,'ff9d34');
    }});
    bake('radish',m=>{for(const x of [-.39,.36])for(const z of [-.39,.39]){
      m.oval(x,.12,z,.19,.199,.19,'fa785b');m.oval(x,.32,z,.117,.18,.086,green);
      m.oval(x+.143,.32,z,.146,.08,.09,'aada59');m.oval(x-.12,.29,z,.144,.08,.08,'70c569');
    }});
    bake('egg',m=>m.oval(0,0,0,.135,.186,.131,'fff3d4'));
    bake('gull',m=>{
      m.oval(0,0,0,.198,.103,.101,'fff8dd');
      for(const d of [-1,1])m.face([0,0,.063],[d*.23,.18,0],[d*.46,.091,-.04],[d*.18,.074,.02],'fffeed');
    });
    bake('sprinkler',m=>{m.tub(0,.27,0,.05,.5,teal);m.tub(0,.55,0,.13,.1,cream)});
    bake('wrinkle',m=>{
      for(let i=0;i<5;i++)m.oval(i*.34-.65,.03,Math.sin(i)*.32,.24,.016,.044,'e5fff1',8);
    });
    bake('jam',m=>{m.tub(0,0,0,.26,.57,'ec9651');m.tub(0,.31,0,.27,.14,teal);m.box(0,0,.24,.33,.23,.045,cream)});
    bake('lamp',m=>m.tub(0,0,0,.483,.59,'fff596'));
    bake('shadow',m=>m.tub(0,0,0,.447,.02,'7eaa67',.44,14,.82));
    bake('marker',m=>{m.tub(0,0,0,.01,.33,'ffc55e',.245,6);m.tub(0,.184,0,.247,.049,cream,.248,6)});
  }
  // Orthographic camera with a 3:4 elevation triangle. World and pick geometry share the scale.
  ground(x:number,y:number):Point{return {x:this.focus.x+x/this.scale,z:this.focus.z-y/(this.scale*.6)}}
  draw(f:Farm,zoom:boolean,walking:boolean){
    const {u}=this,t=u.services.reducedMotion?0:f.time;
    const short=u.height<510;
    this.scale=Math.min((u.width-u.insets.left-u.insets.right)/(zoom?7.3:11.2),u.height/(short?10.8:zoom?10:13));
    this.focus={x:zoom?f.position.x*.75:0,z:zoom?f.position.z*.78:0};
    u.camera.orthoHeight=.5*u.height/this.scale;
    u.camera.node.setPosition(this.focus.x,15,this.focus.z+20);
    u.camera.node.lookAt(new Vec3(this.focus.x,0,this.focus.z));
    const shade=Math.max(0,Math.min(1,.45-Math.cos((f.hour-12)*Math.PI/12)));
    this.paint.setProperty('mainColor',new Color(255-96*shade,255-68*shade,255-24*shade,255));
    const place=(name:string,x=0,y=0,z=0,s=1,id=name)=>u.meshNode(id,this.shapes.get(name)!,this.paint,x,y,z,s,s,s);
    place('sea');place('shore');
    place('wrinkle',1.39,-.39,5.59+Math.sin(t)*.18,1.5);
    for(let i=0;i<3;i++){
      const a=t*.11+i*.14;
      place('gull',Math.sin(a)*6.3+1.2,1.4+i*.22,-7.66+Math.cos(a)*.55+i*.6,.81,'gull'+i).setRotationFromEuler(0,-14,7*Math.sin(t+i));
    }
    if(f.improvements[0])for(let i=0;i<2;i++)place('sprinkler',-2.22,.14,i*1.65,1,'water'+i);
    if(f.ready[2])place('jam',-.13,.54,-1.89,f.delay(5) ? .69 : 1);
    if(f.ready[1]&&f.delay(4))place('egg',1.35,.44,2.14,.65);
    if(f.target&&f.destination<0)place('marker',f.target.x,.33,f.target.z,.66);
    if(f.improvements[2])place('lamp',-3.7,2.78,-7.7);
    if(!f.delay(3))place('fruit',2.56,.12,-2.17,f.improvements[1]?1.1:1);
    for(let i=0;i<2;i++)if(f.crops[i]>=0){const p=places[i];place('radish',p.x,.17,p.z,1-f.delay(i)*.097,'crop'+i)}
    for(let i=0;i<3;i++)place('hen',1.5+i*.63,.07,1.54+.45*Math.sin(t*.72+i*3),1,'hen'+i).setRotationFromEuler(0,33*Math.sin(t*.84+i),0);
    if(f.ready[1]&&!f.delay(4))place('egg',2.22,.236,2.09,1.3);
    place('boat',1.46,-.27+Math.sin(t*1.7)*.059,5.53).setRotationFromEuler(0,44,3*Math.sin(t));
    const {x,z}=f.position,ground=z>3.7?.16:.07;
    place('shadow',x,ground,z);
    this.facing=f.target?Math.atan2(f.target.x-x,f.target.z-z)*180/Math.PI:0;
    place('sailor',x,ground+(walking ? .06*Math.abs(Math.sin(t*12)):0),z).setRotationFromEuler(0,this.facing,walking?4*Math.sin(t*12):0);
    const hint=places[f.destination<0?f.task:f.destination];
    if(!f.target||f.destination>=0)place('marker',hint.x,(hint===places[3]?2.35:1.0)+.052*Math.sin(t*2),hint.z);
  }
}
