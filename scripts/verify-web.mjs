import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { once } from "node:events";
import path from "node:path";
import { createSiteServer } from "./preview-site.mjs";
import { readCatalog, root, base } from "./site-config.mjs";
import { launchBrowser } from "./browser.mjs";
import { presentCocos } from "./cocos-browser.mjs";
import { controlVolleyClock } from "./volley-browser.mjs";
const { games, targets } = await readCatalog(),
  results = [],
  filter = process.env.VERIFY_GAME,
  artifacts = path.join(root, "artifacts/web");
if (filter) assert.ok(games.some(game => game.slug === filter), `Unknown game: ${filter}`);
await mkdir(artifacts, { recursive: true });
const server = createSiteServer();
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
const selectors = {
  "shanhai-run": {
    start: 'button[aria-label="开始逃亡"]',
    pause: 'button[aria-label="Ⅱ"]',
    resume: 'button[aria-label="继续逃亡"]',
    home: 'button[aria-label="返回山门"]',
    surface: "#GameCanvas",
  },
  "surge-squad": {
    start: 'button[aria-label="开始行动      →"]',
    pause: 'button[aria-label="Ⅱ"]',
    resume: 'button[aria-label="继续行动 →"]',
    home: 'button[aria-label="返回主菜单"]',
    surface: '#GameCanvas',
  },
  "final-door": {
    start: 'button[aria-label="接管战斗"]',
    pause: 'button[aria-label="暂停"]',
    resume: 'button[aria-label="播放"]',
    home: 'button[aria-label="更多"]',
    surface: '#GameCanvas',
  },
  "garden-guard": {
    start: '[data-action="continue-level"]',
    confirm: '[data-action="start"]',
    pause: '[data-action="pause"]',
    resume: '[data-action="close"]',
    home: '[data-action="leave"]',
    confirmHome: '[data-action="leave:confirm"]',
    surface: '#game',
  },
  "plane-battle": {
    start: '[data-action="start"]',
    pause: '[data-action="pause"]',
    resume: '[data-action="resume"]',
    home: '[data-action="home"]',
    surface: "#game",
  },
  "zombie-lane": {
    start: '[data-action="start"]',
    pause: '[data-action="pause"]',
    resume: '[data-action="resume"]',
    home: '[data-action="home"]',
    surface: "#game",
  },
  "volley-run": {
    start: "#start-btn",
    pause: "#pause-btn",
    resume: "#modal-actions .primary-btn",
    home: "#modal-actions button",
    surface: "#world canvas",
  },
};
try {
  browser = await launchBrowser();
  for (const size of [
    { width: 320, height: 720 },
    { width: 393, height: 852 },
    { width: 1440, height: 1000 },
  ]) {
    const context = await browser.newContext({
      viewport: size,
      isMobile: size.width < 600,
      hasTouch: size.width < 600,
      deviceScaleFactor: 1,
    });
    // Exercise the selectable lightweight renderer in software-GPU CI. The
    // product's balanced/high defaults stay unchanged; native tests cover the
    // same scene with real WebGL1/2 and explicit frame advancement.
    await context.addInitScript(() => {
      window.__COLLECTION_TEST__ = true;
      localStorage.setItem(
        "volley.settings.v1",
        JSON.stringify({ quality: "low", sound: false }),
      );
    });
    await context.addInitScript(controlVolleyClock);
    const page = await context.newPage(),
      errors = [];
    page.setDefaultTimeout(30000);
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().endsWith("/favicon.ico"))
        errors.push(`${res.status()} ${res.url()}`);
    });
    const fits = async () =>
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        true,
        "no horizontal overflow",
      );
    const press = async (locator) => {
      await page.waitForFunction(()=>!document.querySelector('#collection-entrance'));
      const presentRun = new URL(page.url()).pathname === `${base}games/shanhai-run/`
        && await locator.evaluate(el => el.tagName !== 'A');
      // A change of possession replaces all Canvas button mirrors together.
      // Resolve the current node and its bounds in one browser task.
      await locator.waitFor({ state: 'visible' });
      const targets = await locator.evaluateAll(elements => elements.map(el => {
        if (getComputedStyle(el).pointerEvents !== 'none') return null;
        const {x,y,width,height} = el.getBoundingClientRect();
        return {x:x+width/2,y:y+height/2,width,height};
      }));
      assert.equal(targets.length, 1, `Expected one control: ${locator}`);
      if (targets[0]) {
        const {x,y,width,height} = targets[0];
        assert.ok(width > 0 && height > 0, `Empty Canvas control: ${locator}`);
        assert.ok(x >= 0 && x < size.width && y >= 0 && y < size.height, `Offscreen Canvas control: ${locator}`);
        if (size.width < 600) await page.touchscreen.tap(x, y);
        else await page.mouse.click(x, y);
      } else if (size.width < 600) await locator.tap();
      else await locator.click();
      // Keep this navigation check on a controlled presentation clock. Actual
      // running/collision progress is covered by the dedicated legal-play flow;
      // software-GPU screenshot latency must not finish the run before pause.
      if (presentRun) await presentCocos(page);
    };
    try {
      await page.goto(origin + base);
      assert.equal(await page.locator(".game-card").count(), games.length);
      await fits();
      const query = page.getByRole('searchbox', {name:'搜索游戏或玩法'});
      await press(page.getByRole('button', {name:'同屏双人',exact:true}));
      assert.equal(await page.locator('.game-card').count(),games.filter(game=>game.tags.includes('同屏双人')).length);
      await query.fill('风沙 救援');
      assert.equal(await page.locator('.game-card').count(),1);
      await query.fill('找不到的游戏');
      await press(page.getByRole('button',{name:'查看全部',exact:true}));
      assert.equal(await page.locator('.game-card').count(), games.length);
      for (const game of games) {
        const card = page.locator(
          `article[aria-labelledby="${game.slug}-title"]`,
        );
        await card.scrollIntoViewIfNeeded();
        assert.ok(
          await card
            .locator("img")
            .evaluate((img) => img.complete && img.naturalWidth === 840),
        );
        await press(card.locator(".guide-button"));
        assert.equal(
          await card.locator(".guide-button").getAttribute("aria-expanded"),
          "true",
        );
        assert.ok(await card.locator(".game-guide").isVisible());
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: path.join(artifacts, `portal-${size.width}.png`),
        fullPage: true,
      });
      // At 320px cover the portal, Garden pagination and all Plane controls; full gameplay is checked
      // on touch 393px and desktop 1440px to keep software WebGL CI bounded.
      const scenarios =
        size.width === 320
          ? games.filter((g) => ['plane-battle', 'garden-guard', 'zombie-fire'].includes(g.slug))
          : games;
      for (const game of scenarios.filter(game => !filter || game.slug === filter)) {
        if (['citrus-isle','frost-trail','endless-night','zombie-fire'].includes(game.slug)) {
          await page.goto(`${origin}${base}games/${game.slug}/?qa=1`);
          const ready = async () => {
            await page.waitForFunction(() => window.__collectionSnapshot, null, {timeout:90000});
            for(let i=0;i<240;i++){
              const s=await presentCocos(page);
              if(s?.controls?.length && s.phase !== 'loading')return;
              await page.waitForTimeout(60);
            }
            throw Error('Creator scene failed to load');
          };
          const clickId = async (id) => {
            await ready();
            const controls = await page.evaluate(() => __collectionSnapshot.controls), b=controls.find(c=>c.id===id);
            assert.ok(b, 'Missing control '+id);
            await press(page.getByRole('button',{name:b.label,exact:true}).nth(controls.filter(c=>c.label===b.label).findIndex(c=>c.id===id)));
            await ready();
          };
          const choose = async (id) => {for(let i=0;i<30;i++){await ready();if(await page.evaluate(id=>__collectionSnapshot.controls.some(c=>c.id===id),id)){await clickId(id);return}await clickId('page-next')}throw Error('Missing paged control '+id)};
          await ready();await fits();
          if(game.slug==='endless-night')await choose('calm-start');
          await page.reload();await ready();await fits();
          if(game.slug==='endless-night'){
            await page.locator('.collection-return').waitFor({state:'visible'});
            await choose('play');await choose('story-next');await choose('heroes-next');await choose('stages-next');await choose('begin');await ready();
          }
          if(game.slug==='zombie-fire'){
            await page.locator('.collection-return').waitFor({state:'visible'});
            await clickId('start');
            assert.equal(await page.evaluate(()=>__collectionSnapshot.battlePhase),'choice');
            await clickId('choose:0');
            await page.evaluate(()=>__collectionAdvance(90));await ready();
            assert.equal(await page.evaluate(()=>__collectionSnapshot.battlePhase),'playing');
          }
          await page.waitForFunction(()=>document.documentElement.dataset.collectionState==='playing');
          assert.equal(await page.locator('.collection-return').isVisible(),false);
          await page.screenshot({path:path.join(artifacts,`${game.slug}-${size.width}-play.png`)});
          await clickId('pause');await page.waitForFunction(()=>document.documentElement.dataset.collectionState==='paused');
          await page.locator('.collection-return').waitFor({state:'visible'});
          await clickId(game.slug==='frost-trail'?'panel-back':'resume');
          await page.waitForFunction(()=>document.documentElement.dataset.collectionState==='playing');
          await clickId('pause');await press(page.locator('.collection-return'));await page.waitForURL(origin+base);
          assert.equal(await page.locator('.game-card').count(),games.length);
          results.push({slug:game.slug,width:size.width,flows:['direct-entry','reload','start','pause','resume','return-to-portal']});
          console.log(`✓ Web ${game.slug} @ ${size.width}px`);continue;
        }
        const ui = targets[game.slug].engine === 'arcade' ? {
          start: '[data-action="start"]', pause: '[data-action="pause"]',
          resume: '[data-action="resume"]', home: '[data-action="home"]', surface: '#game',
        } : selectors[game.slug];
        await page.goto(`${origin}${base}games/${game.slug}/?qa=1${game.slug==='final-door'?'&mode=capture':''}`);
        await page.locator(ui.start).waitFor({ state: "visible" });
        await page.waitForFunction(
          () => document.documentElement.dataset.collectionState === "menu",
        );
        await fits();
        await page.locator(".collection-return").waitFor({ state: "visible" });
        await page.reload();
        await page.locator(ui.start).waitFor({ state: "visible" });
        await page.waitForFunction(()=>!document.querySelector('#collection-entrance'));
        if (game.slug === "shanhai-run") await presentCocos(page);
        await page.screenshot({
          path: path.join(artifacts, `${game.slug}-${size.width}-menu.png`),
        });
        if (game.slug === 'shanhai-run') {
          await press(page.getByRole('button',{name:'领取每日灵玉',exact:true}));
          await page.locator('.collection-return').waitFor({state:'visible'});
          await press(page.getByRole('button',{name:'行装法宝',exact:true}));
          await page.locator('.collection-return').waitFor({state:'hidden'});
          await press(page.getByRole('button',{name:'返回',exact:true}));
          await page.locator('.collection-return').waitFor({state:'visible'});
        }
        if (game.slug === 'garden-guard') {
          const returnFits = async () => {
            await page.locator('.collection-return').waitFor({state:'visible'});
            await page.waitForFunction(() => {
              const link=document.querySelector('.collection-return').getBoundingClientRect();
              return [...document.querySelectorAll('#controls button')].every(button=>{
                const b=button.getBoundingClientRect();
                return link.right<=b.left || link.left>=b.right || link.bottom<=b.top || link.top>=b.bottom;
              });
            });
          };
          await returnFits();
          await press(page.locator('[data-action="settings"]'));
          await page.locator('[data-action="setting:reducedMotion"]').waitFor();
          await returnFits();
          await press(page.locator('[data-action="close"]'));
          for(const menu of ['challenges','almanac']) {
            await press(page.locator(`[data-action="${menu}"]`));
            await press(page.locator(`[data-action="${menu==='challenges'?'challenge':'almanac'}-page:next"]`));
            await returnFits();
            await press(page.locator('[data-action="home"]'));
          }
          await returnFits();
          await page.screenshot({path:path.join(artifacts,`${game.slug}-${size.width}-menu.png`)});
        }
        if (game.slug === "plane-battle") {
          await press(page.locator('[data-action="help"]'));
          await page.locator('[data-action="close-help"]').waitFor();
          await press(page.locator('[data-action="close-help"]'));
          await press(page.locator('[data-action="mode-endless"]'));
          await press(page.locator('[data-action="difficulty-hard"]'));
          await page.reload();
          await page.locator(ui.start).waitFor();
          assert.equal(
            await page.evaluate(() => __PLANE__.snapshot().mode),
            "endless",
          );
          assert.equal(
            await page.evaluate(() => __PLANE__.snapshot().difficulty),
            "hard",
          );
          await press(page.locator('[data-action="mode-stage"]'));
          await press(page.locator('[data-action="difficulty-normal"]'));
        }
        await press(page.locator(ui.start));
        if (ui.confirm) await press(page.locator(ui.confirm));
        await page.waitForFunction(
          () => document.documentElement.dataset.collectionState === "playing",
        );
        assert.equal(
          await page.locator(".collection-return").isVisible(),
          false,
        );
        const box = await page.locator(ui.surface).boundingBox();
        assert.ok(box);
        const start = {
            x: box.x + box.width * 0.58,
            y: box.y + box.height * 0.65,
          },
          end = { x: box.x + box.width * 0.25, y: box.y + box.height * 0.54 };
        if (size.width < 600) {
          const cdp = await context.newCDPSession(page);
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [start],
          });
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [end],
          });
          await page.waitForTimeout(220);
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchCancel",
            touchPoints: [],
          });
          await cdp.detach();
        } else {
          await page.mouse.move(start.x, start.y);
          await page.mouse.down();
          await page.mouse.move(end.x, end.y, { steps: 5 });
          await page.waitForTimeout(220);
          await page.mouse.up();
          await page.keyboard.press("ArrowRight");
        }
        if (game.slug === "volley-run") {
          const state = await page.evaluate(() => __VOLLEY__.advance(20));
          assert.equal(state.phase, "running");
          assert.equal(state.tick, 20);
        }
        if (game.slug === "shanhai-run") await presentCocos(page);
        await page.screenshot({
          path: path.join(artifacts, `${game.slug}-${size.width}-play.png`),
        });
        if (game.slug === "volley-run") {
          const metrics = await page.evaluate(() => __VOLLEY__.metrics());
          assert.ok(metrics.triangles > 1000);
          assert.ok(metrics.livingBlue > 0);
          assert.equal(
            await page.evaluate(() => __VOLLEY__.context().getError()),
            0,
          );
        }
        if (game.slug === "plane-battle" && size.width === 393) {
          await page.evaluate(() => window.dispatchEvent(new Event("blur")));
          await page.waitForFunction(
            () => __PLANE__.snapshot().phase === "paused",
          );
          const tick = await page.evaluate(() => __PLANE__.snapshot().tick);
          await page.evaluate(() => window.dispatchEvent(new Event("focus")));
          assert.equal(
            await page.evaluate(() => __PLANE__.snapshot().phase),
            "paused",
          );
          await press(page.locator(ui.resume));
          await page.waitForFunction(
            (tick) => __PLANE__.snapshot().tick > tick,
            tick,
          );
        }
        await press(page.locator(ui.pause));
        await page.waitForFunction(
          () => document.documentElement.dataset.collectionState === "paused",
        );
        await page.locator(".collection-return").waitFor({ state: "visible" });
        await press(page.locator(ui.resume));
        await page.waitForFunction(
          () => document.documentElement.dataset.collectionState === "playing",
        );
        await press(page.locator(ui.pause));
        const home =
          game.slug === "volley-run"
            ? page.locator(ui.home).filter({ hasText: "返回集合点" })
            : page.locator(ui.home);
        await press(home);
        if (ui.confirmHome) await press(page.locator(ui.confirmHome));
        await page.waitForFunction(
          () => document.documentElement.dataset.collectionState === "menu",
        );
        await press(page.locator(".collection-return"));
        await page.waitForURL(origin + base);
        assert.equal(await page.locator(".game-card").count(), games.length);
        results.push({
          slug: game.slug,
          width: size.width,
          flows: [
            "direct-entry",
            "reload",
            "start",
            "drag/cancel",
            "pause",
            "resume",
            "home",
            "return-to-portal",
            ...(game.slug === 'garden-guard' ? ['settings-uncovered', 'challenge-pagination', 'almanac-pagination'] : []),
          ],
        });
        console.log(`✓ Web ${game.slug} @ ${size.width}px`);
      }
      assert.deepEqual(errors, []);
    } catch (error) {
      await page.screenshot({path:path.join(artifacts,`failure-${size.width}.png`)}).catch(()=>{});
      await writeFile(path.join(artifacts,`failure-${size.width}.json`),JSON.stringify({url:page.url(),error:String(error),errors,state:await page.evaluate(()=>({collection:document.documentElement.dataset.collectionState,game:typeof render_game_to_text==='function'?render_game_to_text():null})).catch(()=>null)},null,2));
      throw error;
    } finally {
      await context.close();
    }
  }
  await writeFile(
    path.join(artifacts, filter ? `report-${filter}.json` : "report.json"),
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        portalWidths: [320, 393, 1440],
        results,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}
console.log("Web verification browser and preview server closed.");
