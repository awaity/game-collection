import {cell,type Chronicle} from './chronicle';
import {rect,text,type Context} from './display';
import {disc,sprite} from './pixel';
import type {Cartridge,Start} from './types';

const ink='#1c2336',paper='#fff6d9';
const pilgrim=sprite(
  '......kkk.....','.....kgggk....','...kkkaggkk...','..kaaaaaaaak..',
  '..kaagggaaakk.','.kagkkkkkkkkk.','.kkkksssksk...','..kaksssksk...',
  '...kksssss....','.kkkkbbbbbkk..','kaaggbbaagggk.','kagggabaggssk.',
  '.kkgggaaggkk..','..kbbbbbbbk...','..kaaaaaggk...','.kgggaaggggk..',
  '.kkkgkkgkkk...','...kkk.kkkk...',
);
export function traveler(c:Context,x:number,y:number,coat:string,trim:string,size=3,flip=false){
  pilgrim(c,x,y,{a:coat,g:trim,k:ink,s:'#ffcf96',b:'#ffd575'},size,flip);
}

export function horizon(c:Context,sky:string,sun:string,far:string,near:string,stage:number){
  rect(c,sky,0,-70,320,196);
  disc(c,163+stage*11,19,28,sun);
  for(let i=0;i<12;i++){
    const x=(i*71+stage*34)%400-46,y=10+(i*17)%62;
    rect(c,'#fff6d974',x,y,54,2);rect(c,'#fff6d974',x+5,y-3,21,3);
  }
  for(let i=0;i<11;i++){
    const x=i*36-20,base=17+(i*13+stage*7)%44;
    for(let row=0;row<32;row++){
      const wide=row*(i%3+1);
      rect(c,i%2?far:near,x-wide,base+row*3,14+wide*2,3);
      rect(c,'#ffffff21',x-wide,base+row*3,7+wide,3);
    }
  }
}

interface Story<T extends Chronicle>{
  slug:string;title:string;accent:string;chapters:string[][];
  create(o:Start):T;
  scene(c:Context,g:T):void;
}
export function story<T extends Chronicle>(s:Story<T>):Cartridge<T>{
  const {slug,title,accent,create,scene}=s;
  return {
    slug,title,accent,create,height:286,bleed:true,stages:s.chapters.map(ch=>ch[0]),buttons:['确认','防御'],
    actions:g=>g.moment==='fight'?['确认','防御']:g.moment==='attune'?['确认','返回']:['确认'],
    status:g=>[`体力 ${g.hp}/${g.maxHp}`,`回合 ${g.totalTurns+1}`,`得分 ${g.score}`],
    draw(c,g){
      scene(c,g);
      const bar=(x:number,label:string,amount:number,max:number,color:string)=>{
        rect(c,'#151a2ee3',x,6,109,24);
        text(c,`${label}   ${amount}/${max}`,x+54,15,10,paper,99);
        rect(c,'#4c475a',x+6,23,97,4);rect(c,color,x+6,23,Math.round(97*amount/max),4);
      };
      if(g.moment==='fight'||g.moment==='attune'){
        bar(6,'我方',g.hp,g.maxHp,accent);bar(205,g.foeName,g.foe,g.maxFoe,'#ff8265');
      }
      rect(c,ink,0,122,320,480);rect(c,accent,0,122,320,2);
      text(c,g.resources,160,135,11,accent,300);
      text(c,g.caption,160,157,15,paper,300);
      text(c,g.message,160,177,11,'#c3d4e3',298);
      const choices=g.choices,selected=choices[g.index];
      text(c,selected[2]??selected[1],160,197,11,selected[2]?'#ff9981':'#ffdb8a',300);
      choices.forEach(([label,,denied],i)=>{
        const {x,y,w,h}=cell(i,choices.length),active=g.index===i;
        rect(c,active?accent:denied?'#2d3444':'#3c526a',x,y,w,h);
        rect(c,'#00000028',x,y+h-3,w,3);
        text(c,label,x+w/2,y+h/2,13,active?ink:denied?'#adbac0':paper,w-9);
      });
    },
  };
}
