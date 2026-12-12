// Offline logic checks on the bundled game. The browser worker additionally
// checks actual Canvas rendering; this host only records draw calls.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {join} from 'node:path';
import {test} from 'node:test';
import {root} from './site-config.mjs';

const worker=readFileSync(join(root,'scripts/mini-host-worker.js'),'utf8');
const pkg=JSON.parse(readFileSync('package.json','utf8'));
function makeCanvas(){
  let state={a:1,b:0,c:0,d:1,e:0,f:0};
  const stack=[];
  const ctx={
    getTransform:()=>state,
    save(){stack.push({...state});},restore(){state=stack.pop();},
    setTransform(a,b,c,d,e,f){state={a,b,c,d,e,f};},
    translate(x,y){state.e+=x*state.a;state.f+=y*state.d;},
    scale(x,y){state.a*=x;state.d*=y;},
    rotate(angle){state.angle=angle;},
    stroke(){
      // Direction keys are drawn paths. Record the unrotated right arrow at its real center.
      if(state.angle===0&&this.lineWidth===3)this.right={identifier:1,clientX:state.e,clientY:state.f};
    },
    strokeText(){},bezierCurveTo(){},
    beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},clip(){},rect(){},arc(){},fill(){},
    fillText(){},fillRect(){},clearRect(){},
  };
  return {width:390,height:844,getContext(){return ctx;}};
}

for(const target of ['weixin','douyin'])test(`${pkg.name}/${target} native bundle input, audio, lifecycle and storage`,async()=>{
  const dir=join('dist',target);
  const source=readFileSync(join(dir,'game.js'),'utf8');
  const info=JSON.parse(readFileSync(join(dir,'build-info.json'),'utf8'));
  assert.equal(info.slug,pkg.name);assert.equal(info.target,target);
  assert.ok(info.bytes>0 && info.bytes<4*1024*1024);
  let state;
  const host={
    fetch(){throw Error('Native games are local');},
    console:{},addEventListener(){},postMessage(message){state=message.value;},
    importScripts(file){assert.equal(file,'game.js');runInNewContext(source,host);},
  };
  runInNewContext(worker,host);
  const send=async(data)=>{
    await host.onmessage({data});
    assert.equal(state.errors.length,0,state.errors.join('\n'));assert.equal(state.domAbsent,true);
  };
  const advance=(count=2)=>send({type:'frames',count});
  const find=(label)=>{
    const t=state.texts.find(t=>t.label===label);
    assert.ok(t,`missing ${label}: ${state.texts.map(t=>t.label).join(',')}`);
    return {identifier:1,clientX:t.x,clientY:t.y};
  };
  const event=(name,...changedTouches)=>send({type:'event',name,event:{changedTouches}});
  const tap=async(label)=>{
    const point=find(label);
    await event('TouchStart',point);await event('TouchEnd',point);await advance();
  };
  const canvas=makeCanvas();
  await send({type:'boot',target,canvas,root:''});
  await advance();find('开局游戏');
  const skip={identifier:1,clientX:200,clientY:750};
  await event('TouchStart',skip);await event('TouchEnd',skip);await advance(4);
  assert.equal(state.entrance.done,true);find('开始游戏');
  if(pkg.name==='tide-strike'){
    await tap('单人');await tap('练习秘籍');await tap('B');await tap('清空');
    for(const symbol of '↑↑↓↓←→←→BA')await tap(symbol);
    find('30 命练习');assert.equal(state.texts.some(t=>t.label==='每日三关'),false);
    await tap('开始游戏');
    for(const player of ['1P','2P'])assert.ok(state.texts.some(t=>t.label.startsWith(`${player} ×30`)));
    await tap('暂停');await tap('返回选关');find('每日三关');await tap('双人合作');
  }
  await tap('声音：开');await tap('声音：关');await tap('开始游戏');
  find('暂停');assert.ok(state.audioPlays>0);
  const right=canvas.getContext('2d').right;
  assert.ok(right&&right.clientX>0&&right.clientX<195&&right.clientY>422&&right.clientY<810,'right arrow in control area');
  await event('TouchStart',right);await advance(18);
  await event('TouchCancel',right);await event('Hide');await event('Show');await advance(10);
  await tap('继续游戏');await tap('暂停');await tap('返回选关');
  find('开始游戏');assert.ok(state.storage[`arcade.${pkg.name}.v1`]);
  await tap('每日三关');find('连闯 1/3');
  await tap('暂停');await tap('从第一关重来');find('连闯 1/3');
  await tap('暂停');await tap('返回选关');find('每日三关');
});
