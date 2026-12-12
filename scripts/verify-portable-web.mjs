import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {readCatalog,root} from './site-config.mjs';
import {launchBrowser} from './browser.mjs';
import {verifyPortable} from './verify-portable.mjs';

await verifyPortable();
const {games,targets}=await readCatalog();
const library=games.filter(game=>targets[game.slug].engine==='arcade');
const home=pathToFileURL(path.join(root,'dist/portable/index.html')).href;
const out=path.join(root,'artifacts/portable');
await mkdir(out,{recursive:true});
const results=[];
const browser=await launchBrowser();

// Exclude the HUD and both sets of buttons, including landscape side panels.
function pixels(){
  const canvas=document.querySelector('canvas');
  const w=canvas.width,h=canvas.height;
  const bounds=id=>document.querySelector(`[data-action="${id}"]`).getBoundingClientRect();
  const up=bounds('pad:0:4'),right=bounds('pad:0:2');
  const side=up.top<innerHeight*.5;
  const margin=side?Math.ceil((right.right+4)*w/innerWidth):0;
  const top=Math.ceil((bounds('pause').bottom+10)*h/innerHeight);
  const bottom=side?h-8:Math.floor((up.top-5)*h/innerHeight);
  const data=canvas.getContext('2d').getImageData(margin,top,w-2*margin,bottom-top).data;
  const palette=new Set();
  let hash=0;
  for(let i=0;i<data.length;i+=16){
    const rgb=data[i]*65536+data[i+1]*256+data[i+2];
    hash=Math.imul(hash,31)+rgb;
    if(palette.size<512)palette.add(rgb);
  }
  return {colors:palette.size,hash};
}

try{
  for(const viewport of [{width:390,height:844},{width:844,height:390},{width:1366,height:768}]){
    const mobile=Math.min(viewport.width,viewport.height)<600;
    const context=await browser.newContext({viewport,offline:true,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
    await context.clock.install();
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',req=>{if(req.failure()?.errorText!=='net::ERR_ABORTED')errors.push(req.url());});
    page.setDefaultTimeout(12000);
    const control=id=>page.locator(`[data-action="${id}"]`);
    const phase=state=>page.locator(`html[data-collection-state="${state}"]`).waitFor();
    const tap=async id=>{
      // Possession changes replace the accessible mirrors between frames.
      const {x,y}=await control(id).evaluate(button=>{
        const box=button.getBoundingClientRect();
        return {x:box.x+box.width/2,y:box.y+box.height/2};
      });
      if(mobile)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
    };
    const checkBounds=async()=>{
      const clipped=await page.locator('#controls button').evaluateAll(buttons=>buttons.filter((b,i)=>{
        const r=b.getBoundingClientRect();
        const overlap=buttons.slice(i+1).some(other=>{
          const a=other.getBoundingClientRect();
          return a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom;
        });
        return overlap||r.top<0||r.left<0||r.bottom>innerHeight+1||r.right>innerWidth+1||r.width<43.95||r.height<43.95;
      }).map(b=>b.dataset.action));
      assert.deepEqual(clipped,[]);
    };
    try{
      await page.goto(home);
      assert.equal(await page.locator('.game-card').count(),library.length);
      await page.screenshot({path:path.join(out,`library-${viewport.width}.png`)});
      const query=page.getByRole('searchbox',{name:'搜索游戏或玩法'});
      await page.getByRole('button',{name:'同屏双人',exact:true}).click();
      assert.equal(await page.locator('.game-card').count(),library.filter(game=>game.tags.includes('同屏双人')).length);
      await query.fill('风沙 救援');
      assert.deepEqual(await page.locator('.game-card h3').allTextContents(),['风沙救援队']);
      await page.locator('.play-button').click();
      await page.locator('[data-collection-entrance="done"]').waitFor();
      await page.locator('.collection-return').click();await page.waitForURL(home);
      assert.equal(await query.inputValue(),'风沙 救援');
      assert.equal(await page.getByRole('button',{name:'同屏双人',exact:true}).getAttribute('aria-pressed'),'true');
      assert.deepEqual(await page.locator('.game-card h3').allTextContents(),['风沙救援队']);
      await query.fill('没有匹配的玩法');
      await page.getByRole('button',{name:'查看全部',exact:true}).click();
      assert.equal(await page.locator('.game-card').count(),library.length);
      for(const game of library){
        const {slug}=game;
        const card=page.getByRole('link',{name:`开始玩${game.title}`,exact:true});
        await card.scrollIntoViewIfNeeded();
        await card.locator('img').evaluate(img=>img.decode());
        await card.click();
        await page.waitForURL(new URL(`games/${slug}/index.html`,home).href);
        await page.locator('[data-collection-entrance="done"]').waitFor();
        await phase('menu');await checkBounds();
        assert.equal(await page.locator('.collection-return').getAttribute('href'),'../../index.html');
        const duo=game.tags.includes('同屏双人');
        if(duo){await tap('duo');assert.equal(await control('duo').textContent(),'双人合作');}
        if(slug==='tide-strike'){
          await tap('code');await checkBounds();await tap('code:KeyA');await tap('code-clear');
          await page.screenshot({path:path.join(out,`practice-${viewport.width}.png`)});
          for(const key of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','KeyB','KeyA'])await tap('code:'+key);
          await control('start').waitFor();assert.equal(await control('daily').count(),0);
          await tap('start');await phase('playing');await tap('pause');await tap('home');
          await control('daily').waitFor();
          for(let n=0;n<2;n++){
            for(const key of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'])await page.keyboard.press(key);
            await page.waitForFunction(expected=>!!document.querySelector('[data-action=daily]')===expected,n===1);
          }
        }
        if(slug==='beacon-patrol'){
          await tap('variant');assert.equal(await control('daily').count(),0);
          await tap('start');await phase('playing');
          assert.equal(await control('pad:0:16').textContent(),'绘制');
          await tap('pad:0:16');await tap('pad:0:64');
          await control('pad:0:64').waitFor({state:'detached'});
          await tap('pause');await tap('home');await tap('variant');
        }
        // Keep slow screenshot encoding from consuming the rest of the match.
        // Advance real animation frames and the normal simulation on a fixed clock.
        await context.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1500)));
        await tap('start');await context.clock.runFor(48);await phase('playing');await checkBounds();
        const before=await page.evaluate(pixels);
        assert.ok(before.colors>=12,`${slug}: blank field (${before.colors})`);
        if(mobile){await tap('pad:0:2');await tap('pad:0:16');if(duo)await tap('pad:1:16');}
        else{await page.keyboard.down('d');await page.keyboard.press('j');if(duo)await page.keyboard.press(',');await page.keyboard.up('d');}
        if(slug==='gem-loom'){
          if(mobile)await tap('pad:0:32');else await page.keyboard.press('k');
        }
        await context.clock.runFor(160);
        const after=await page.evaluate(pixels);
        assert.notEqual(before.hash,after.hash,`${slug}: unchanged field`);
        await page.screenshot({path:path.join(out,`${slug}-${viewport.width}.png`)});
        await tap('pause');await context.clock.resume();await phase('paused');await tap('resume');await phase('playing');
        await tap('pause');await tap('home');await phase('menu');
        await tap('daily');await phase('playing');await tap('pause');await phase('paused');
        await page.locator('.collection-return').waitFor({state:'visible'});
        assert.equal(page.url(),new URL(`games/${slug}/index.html`,home).href);
        assert.equal(await control('retry').textContent(),'从第一关重来');
        await tap('retry');await phase('playing');await tap('pause');await tap('home');
        await page.locator('.collection-return').click();await page.waitForURL(home);
        assert.ok(await card.evaluate(el=>{
          const {top,bottom}=el.getBoundingClientRect();
          return top<innerHeight&&bottom>0;
        }),`${slug}: return did not restore card position`);
        assert.deepEqual(errors,[]);
        results.push({slug,viewport,duo,before,after});
        console.log(`Offline ${slug} ${viewport.width} passed`);
      }
    }catch(error){
      console.error(page.url(),errors);
      await page.screenshot({path:path.join(out,`failure-${viewport.width}.png`)});
      throw error;
    }finally{await context.close();}
  }
  await writeFile(path.join(out,'report.json'),JSON.stringify({checkedAt:new Date(),results},null,2)+'\n');
}finally{await browser.close();}
