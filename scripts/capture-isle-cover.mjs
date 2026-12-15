import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
import { createSiteServer } from './preview-site.mjs';
import { presentCocos } from './cocos-browser.mjs';
import { launchBrowser } from './browser.mjs';
const server=createSiteServer(process.cwd());server.listen(0,'127.0.0.1');await once(server,'listening');
const browser=await launchBrowser();
try{
  const p=await browser.newPage({viewport:{width:640,height:930},deviceScaleFactor:2,reducedMotion:'reduce'});
  await p.addInitScript(()=>window.__COLLECTION_TEST__=true);
  await p.goto(`http://127.0.0.1:${server.address().port}/game-collection/games/citrus-isle/dist/web/`);
  await p.waitForFunction(()=>window.__collectionSnapshot?.phase==='playing'&&!document.querySelector('#collection-entrance'));
  await presentCocos(p);
  await p.getByRole('button',{name:'播种'}).click();await presentCocos(p);
  await p.evaluate(()=>__collectionAdvance(470));await presentCocos(p);
  const png=await p.screenshot({clip:{x:0,y:216,width:640,height:440}});
  const webp=await p.evaluate(async png=>{
    const c=document.createElement('canvas');c.width=840;c.height=578;
    const img=new Image();img.src='data:image/png;base64,'+png;await img.decode();
    c.getContext('2d').drawImage(img,0,0,840,578);
    return c.toDataURL('image/webp',.94).split(',')[1];
  },png.toString('base64'));
  await writeFile('apps/portal/public/covers/citrus-isle.webp',Buffer.from(webp,'base64'));
}finally{await browser.close();server.closeAllConnections();server.close()}
