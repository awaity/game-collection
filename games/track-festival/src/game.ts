import {rect,text} from '@game-collection/arcade/display';
import {scout} from '@game-collection/arcade/outdoors';
import type {Cartridge} from '@game-collection/arcade/types';
import {Meet} from './core';
const game:Cartridge<Meet>={
  slug:'track-festival',title:'晴空运动会',bleed:true,buttons:['起跳','交棒'],accent:'#ffe173',
  stages:['新秀跨栏','沙坑跳远','接力预赛','决赛跨栏','决赛跳远','接力总决赛'],
  create:o=>new Meet(o),status:g=>[`速度 ${g.v.toFixed(1)}`,g.event===1?`目标 ${g.goal}`:g.event===2?`交棒 ${g.baton}/${g.markers.length}`:`失误 ${g.hits}/3`,`${((g.limit-g.tick)/60).toFixed(1)} 秒`],
  draw(c,g){
    const p=g.hero,cam=Math.round(p.x)-66;
    rect(c,'#75d8f2',0,-400,320,870);rect(c,'#288176',0,42,320,87);
    for(let j=0;j<3;j++)for(let i=0;i<34;i++){
      const x=i*11-Math.floor(cam*.25)%11,y=49+18*j;
      rect(c,['#db684b','#f8e693','#6570cb'][(i+j)%3],x,y,9,13);rect(c,'#f4c595',x+1,y-4,7,7);
    }
    rect(c,'#bc543d',0,112,320,500);
    for(let i=0;i<5;i++)rect(c,'#ffecc5',0,116+i*36,320,2);
    for(let x=-cam%45;x<320;x+=45)rect(c,'#ffdeaa',x,154,2,8);
    const colors=['#2b7eb2','#e65748','#edb74e','#34a487','#7a66cb'];
    const runner=(x:number,y:number,i:number)=>scout(c,x,y,g.tick,1,[colors[i%5],'#ffedb7',colors[(i+1)%5]],1.9);
    if(g.event===0)for(const mark of g.markers){
      const x=mark-cam;rect(c,'#fffadf',x,127,4,25);rect(c,'#33405c',x-9,124,21,6);rect(c,'#f9ecb8',x-3,124,7,6);
    }else if(g.event===1){
      rect(c,'#ffda93',341-cam,116,260,65);rect(c,'#fffbe4',335-cam,116,6,65);
      rect(c,'#387f63',340+g.goal-cam,116,3,65);text(c,'目标',340+g.goal-cam,103,12);
    }else g.markers.forEach((mark,i)=>{
      const x=mark-cam;rect(c,i>=g.baton?'#f7bf53':'#a35848',x,118,44,34);
      if(i>=g.baton)runner(x+38,132,i+1);
    });
    rect(c,'#fff7ee',g.end-cam,112,6,80);
    runner(66,142+p.y,g.baton);if(g.event===2)rect(c,'#fff074',76,132,15,4);
  },
};
export default game;
