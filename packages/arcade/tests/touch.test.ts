import {test} from 'node:test';
import assert from 'node:assert/strict';
import type {Platform,PointerInput} from '@game-collection/platform/types';
import type {CanvasButton} from '@game-collection/platform/web-controls';
import {Cabinet} from '../src/cabinet';
import {A,B,Right,Left,Up,Down,stickMask} from '../src/input';

function duo(){
  let pointer!:(e:PointerInput)=>void, resize!:()=>void, hits:CanvasButton[]=[];
  const noop=()=>{};
  const platform={
    canvas:{getContext:()=>new Proxy({},{get:()=>noop})},
    viewport:()=>({width:320,height:480,safeTop:22,safeBottom:16,dpr:2}),
    onPointer(fn:typeof pointer){pointer=fn;return noop;},
    onResize(fn:typeof resize){resize=fn;return noop;},
    onVisibility:()=>noop,onKey:()=>noop,requestFrame:()=>0,cancelFrame:noop,now:()=>0,
    unlockAudio:noop,sound:noop,setSound:noop,read:noop,write:noop,
  } as unknown as Platform;
  const app=new Cabinet({
    slug:'touch',title:'A',stages:['1'],buttons:['A','B','C'],duo:true,
    create:()=>({outcome:'playing' as const,step:noop,score:0}),status:()=>['1','2'],draw:noop,
  },platform,(_,buttons)=>{hits=buttons;});
  app.mount();app.action('duo');app.action('start');
  const point=(player:number,bit:number)=>{
    const b=hits.find(b=>b.id===`pad:${player}:${bit}`)!;
    return {x:b.x+b.w/2,y:b.y+b.h/2};
  };
  const send=(type:PointerInput['type'],id:number,at={x:0,y:0})=>pointer({type,id,...at});
  const expect=(p1:number,p2:number)=>assert.deepEqual([app.controls.held(0),app.controls.held(1)],[p1,p2]);
  return {app,send,point,expect,resize};
}

test('ellipse uses the same dead zone and sectors on a compressed pad',()=>{
  assert.equal(stickMask(0,7,67,49),0);
  assert.equal(stickMask(0,8,67,49),Down);
  assert.equal(stickMask(40,-14,67,49),Right|Up);
});

test('two thumbs can cross the rows, move beyond the rim, and release separately',()=>{
  const {app,send,point,expect}=duo();
  const p1=point(0,Right),p2=point(1,Up);
  send('down',1,p1);
  // The edge of 2P's ellipse outside the rectangular up key used to fall into 1P.
  send('down',2,{x:p2.x+25,y:p2.y-12});expect(Right,Right|Up);
  send('move',1,point(1,Left));send('move',2,p1);expect(Down,Up);
  send('up',1);expect(0,Up);
  send('move',2,{x:-400,y:p2.y});expect(0,Left);
  send('cancel',2);send('move',2,p1);expect(0,0);
  app.destroy();
});

test('action slides stay on the same player and rotation clears all contacts',()=>{
  const {app,send,point,expect,resize}=duo();
  send('down',1,point(1,Down));send('down',2,point(0,A));expect(A,Down);
  send('move',2,point(1,B));expect(0,Down);
  send('move',2,point(0,B));expect(B,Down);
  resize();send('move',1,point(0,Left));send('move',2,point(1,A));expect(0,0);
  app.destroy();
});
