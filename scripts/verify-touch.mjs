import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdir} from 'node:fs/promises';
import path from 'node:path';
import {launchBrowser} from './browser.mjs';
import {createSiteServer} from './preview-site.mjs';
import {root,base} from './site-config.mjs';

const output = path.join(root, 'artifacts/web/touch');
await mkdir(output, {recursive:true});
const server = createSiteServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = `http://127.0.0.1:${server.address().port}${base}games/`;
const screens = [
  [320,480,0,0,22,16], [280,653,0,0,22,16], [844,390,47,12,0,21],
  [568,320,0,44,0,20], [640,280,28,0,54,16],
];

// Sample the warm direction highlight, clear of both the arrow and the centre knob.
// This exercises the real Canvas rendering without exposing game state in production.
function activeDirections(){
  const canvas = document.querySelector('#game');
  const c = canvas.getContext('2d'), scale = canvas.width / innerWidth;
  const active = [];
  for(const button of document.querySelectorAll('button[data-action^="pad:"]')){
    const [,player,key] = button.dataset.action.split(':');
    if(+key > 8) continue;
    const box = button.getBoundingClientRect();
    const x = box.x + box.width/2 + 10, y = box.y + box.height/2;
    const [r,g,b] = c.getImageData(Math.round(x*scale), Math.round(y*scale), 1, 1).data;
    if(r>194 && r-g>22 && g-b>35) active.push([+player,+key]);
  }
  return active;
}

async function verify(context, [width,height,left,right,top,bottom]){
  const p = await context.newPage(), errors = [];
  p.setDefaultTimeout(15000);
  p.on('pageerror', e => errors.push(e.message));
  const cdp = await context.newCDPSession(p);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', {insets:{top,bottom,left,right}});
  const go = async slug => {
    await p.goto(origin + slug + '/');
    await p.waitForFunction(() => document.documentElement.dataset.collectionEntrance==='done');
    await p.locator('.collection-return').waitFor({state:'visible'});
  };
  const point = async id => {
    const el = p.locator(`[data-action="${id}"]`);
    await el.waitFor();
    const b = await el.boundingBox();
    return {x:b.x + b.width/2, y:b.y + b.height/2};
  };
  const tap = async id => {
    const {x,y} = await point(id);
    await p.touchscreen.tap(x,y);
  };
  const check = async name => {
    // A pair of animation frames allows Canvas, the accessibility mirror and the
    // portal return link to finish responding to a pointer or viewport change.
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await p.screenshot({path:path.join(output, `${width}-${name}.png`), scale:'css'});
    const boxes = await p.locator('button[data-action],.collection-return:not([hidden])').evaluateAll(buttons =>
      buttons.filter(b => b.getClientRects().length).map(b => ({id:b.dataset.action || 'return', ...b.getBoundingClientRect().toJSON()})));
    for(const b of boxes){
      if(/^(cell|sun):/.test(b.id)) continue;
      assert.ok(b.width >= 43.95 && b.height >= 43.95 && b.x >= left-.1 && b.right <= width-right+.1 &&
        b.top >= top-.1 && b.bottom <= height-bottom+.1, `${width} ${name} safe bounds ${JSON.stringify(b)}`);
    }
  };
  await go('tide-strike');
  await check('menu');
  await tap('duo');
  await tap('start');
  const one = await point('pad:0:2'), two = await point('pad:1:4'), action = await point('pad:0:16');
  const send = (type,touchPoints=[]) => cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const touches = [{...one,id:11},{...two,id:22},{...action,id:33}];
  for(let i=1;i<=3;i++) await send('touchStart', touches.slice(0,i));
  await check('three');
  assert.deepEqual(await p.evaluate(activeDirections), [[0,2],[1,4]]);
  await send('touchMove',[{...two,id:11},{...one,id:22},touches[2]]);
  await check('cross');
  assert.deepEqual(await p.evaluate(activeDirections), [[0,8],[1,4]]);
  await send('touchCancel');
  await check('cancel');
  assert.deepEqual(await p.evaluate(activeDirections), []);
  await tap('pause');
  await point('resume');
  await check('pause');
  await tap('resume');
  await point('pad:0:1');
  if(width===844 || width===568){
    await go('garden-guard');
    await check('garden');
    await tap('continue-level');
    await tap('start');
    await point('seed:pea');
    await check('field');
    await tap('seed:pea');
    await tap('cell:2:2');
    await p.waitForFunction(() => document.querySelector('[data-action="cell:2:2"]').textContent.includes('豌豆'));
    await tap('pause');
    await point('close');
    await check('garden-pause');
    await tap('close');
    await point('pause');
  }
  assert.deepEqual(errors, []);
  console.log(`Touch and safe areas ${width} × ${height} passed`);
}
let browser;
try {
  browser = await launchBrowser();
  for(const size of screens){
    const [width,height] = size;
    const context = await browser.newContext({viewport:{width,height},reducedMotion:'reduce',isMobile:true,hasTouch:true,deviceScaleFactor:2});
    try { await verify(context, size); } finally { await context.close(); }
  }
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
