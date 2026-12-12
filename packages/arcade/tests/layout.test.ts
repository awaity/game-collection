import assert from 'node:assert/strict';
import {test} from 'node:test';
import {paint,type Context} from '../src/display';
import {Controllers} from '../src/input';
import type {Cabinet} from '../src/cabinet';
import type {Round} from '../src/types';

const canvas=new Proxy({}, {get:()=>()=>{}}) as Context;
for(const [width,height,safeTop,safeBottom] of [[320,568,20,0],[390,844,44,34],[568,320,0,20],[844,390,0,20],[1366,768,0,0]]){
  test(`cabinet buttons stay separate in ${width}x${height}`,()=>{
    for(const players of [1,2])for(const scene of ['menu','code','playing','paused','result']){
      const phase=scene==='code'?'menu':scene;
      const app={
        game:{title:'A',stages:['1','2','3'],buttons:['A','B','C'],duo:true,variants:['V'],code:()=>false,draw(){},status:()=>['1','2']},
        codeOpen:scene==='code',codeInput:['ArrowUp','KeyB'],
        round:{score:0,outcome:'playing'},book:{best:[0],cleared:[false]},phase,canDaily:true,controls:new Controllers(),
        daily:phase==='menu'?undefined:{index:0,bank:0,best:0},options:{players,stage:0,variant:0},
      } as unknown as Cabinet<Round>;
      const {buttons,viewport}=paint(canvas,{width,height,safeTop,safeBottom,dpr:2},app);
      assert.ok(viewport && viewport.scale>0);
      if(scene==='code')assert.equal(buttons.filter(b=>b.id.startsWith('code:')).length,6);
      if(phase==='playing')assert.equal(buttons.length,players*7+1);
      for(const [i,b] of buttons.entries()){
        const name=`${phase} ${players}P ${b.id}`;
        assert.ok(b.w>=44 && b.h>=44,`${name} too small ${b.w}x${b.h}`);
        assert.ok(b.x>=0 && b.x+b.w<=width && b.y>=safeTop && b.y+b.h<=height-safeBottom,name);
        for(const a of buttons.slice(i+1)){
          assert.ok(a.x>=b.x+b.w || b.x>=a.x+a.w || a.y>=b.y+b.h || b.y>=a.y+a.h,`${name} overlaps ${a.id}`);
        }
        if(phase==='playing' && width>height && b.id.startsWith('pad:')){
          assert.ok(b.x+b.w<=viewport.left || b.x>=viewport.left+320*viewport.scale,`${name} covers field`);
        }
      }
    }
  });
}
