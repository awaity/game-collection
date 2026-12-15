import assert from 'node:assert/strict';
import {test} from 'node:test';
import {paint,type Context} from '../src/display';
import {Controllers} from '../src/input';
import type {Cabinet} from '../src/cabinet';
import type {Round} from '../src/types';

const canvas=new Proxy({}, {get:()=>()=>{}}) as Context;
const screens = [
  [320,568,20,0], [390,844,44,34], [375,667,20,0], [1366,768,0,0],
  [568,320,0,20], [844,390,0,20], [844,390,0,20,47,47],
  [280,653,22,16], [653,280,0,8,44,44], [320,480,22,16], [300,640,0,0],
  [320,640,16,16,20,0], [568,320,0,20,44,0], [568,320,0,20,0,44],
  [740,360,30,24,48,48], [490,280,0,21,44,44], [640,280,54,16,28,0], [667,375,30,20], [412,462,20,16], [720,540,28,36,28,36],
];
for(const [width,height,safeTop,safeBottom,safeLeft=0,safeRight=0] of screens){
  test(`cabinet controls in ${width}x${height}, left ${safeLeft}, right ${safeRight}`,()=>{
    const v={width,height,safeTop,safeBottom,safeLeft,safeRight,dpr:2};
    for(const players of [1,2])for(const scene of ['menu','code','playing','paused','result']){
      const phase=scene==='code'?'menu':scene;
      for (const count of phase==='playing'?[1,2,3]:[3]) {
        const app={
          game:{title:'A',stages:['1','2','3'],buttons:['A','B','C'].slice(0,count),duo:true,variants:['V'],code:()=>false,draw(){},status:()=>['1','2']},
          codeOpen:scene==='code',codeInput:['ArrowUp','KeyB'],
          round:{score:0,outcome:'playing'},book:{best:[0],cleared:[false]},phase,canDaily:true,controls:new Controllers(),
          daily:phase==='menu'?undefined:{index:0,bank:0,best:0},options:{players,stage:0,variant:0},
        } as unknown as Cabinet<Round>;
        const {buttons,viewport,sticks}=paint(canvas,v,app);
        assert.ok(viewport && viewport.scale>0);
        if(scene==='code')assert.equal(buttons.filter(b=>b.id.startsWith('code:')).length,6);
        if(phase==='playing')assert.equal(buttons.length,players*(4+count)+1);
        assert.equal(sticks.length,phase==='playing'?players:0);
        for(const [i,s] of sticks.entries()){
          assert.ok(s.x-s.rx>=safeLeft && s.x+s.rx<=width-safeRight);
          assert.ok(s.y-s.ry>=safeTop && s.y+s.ry<=height-safeBottom);
          if(i)assert.ok(sticks[i-1].y+sticks[i-1].ry<s.y-s.ry,'the two players must have separate pads');
        }
        for(const [i,b] of buttons.entries()){
          const name=`${scene} ${players}P ${count} keys ${b.id}`;
          assert.ok(b.w>=44 && b.h>=44,`${name} too small ${b.w}x${b.h}`);
          assert.ok(b.x>=safeLeft && b.x+b.w<=width-safeRight && b.y>=safeTop && b.y+b.h<=height-safeBottom,name);
          for(const a of buttons.slice(i+1)){
            assert.ok(a.x>=b.x+b.w || b.x>=a.x+a.w || a.y>=b.y+b.h || b.y>=a.y+a.h,`${name} overlaps ${a.id}`);
          }
          if(phase==='playing' && b.id.startsWith('pad:')){
            assert.ok(b.x+b.w<=viewport.left || b.x>=viewport.left+320*viewport.scale || b.y>=viewport.top+192*viewport.scale-1e-6,`${name} covers field`);
          }
        }
      }
    }
  });
}
