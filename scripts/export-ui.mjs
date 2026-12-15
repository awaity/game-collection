import { createRequire } from 'node:module';
import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { launchBrowser } from './browser.mjs';
import { root } from './site-config.mjs';

// Run the same vector painters as the game, with no font or text embedded.
const requireTools = createRequire(new URL('../packages/build-tools/package.json', import.meta.url));
const { build } = requireTools('esbuild');
const source = await build({
  stdin: {
    contents: `export * from './packages/platform/src/paper.ts';
                   export * from './packages/arcade/src/icons.ts';`,
    resolveDir: root,
  },
  alias: { '@game-collection/platform/paper': path.join(root, 'packages/platform/src/paper.ts') },
  bundle: true,
  format: 'iife',
  globalName: 'Wash',
  write: false,
});
const output = path.join(root, 'dist/ui-kit');
await mkdir(output, { recursive: true });
const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: source.outputFiles[0].text });
  const { sprites, palette, atlas } = await page.evaluate(() => {
    const { arrow, icon, sprig, keycap, meter, paper, sheet } = window.Wash;
    const sprites = [];
    const atlas = document.createElement('canvas');
    atlas.width = 1024;
    atlas.height = 1024;
    let left = 4,
      top = 4,
      bottom = 4;
    function add(name, w, h, inset, draw) {
      const canvas = document.createElement('canvas');
      canvas.width = w * 2;
      canvas.height = h * 2;
      const c = canvas.getContext('2d');
      c.scale(2, 2);
      draw(c);
      if (!c.getImageData(0, 0, w * 2, h * 2).data.some((n) => n > 0)) throw Error(`Empty ${name}`);
      if (left + 2 * w + 4 > 1024) {
        left = 4;
        top = bottom + 4;
      }
      bottom = Math.max(bottom, top + h * 2);
      if (bottom > 1020) throw Error('Atlas full');
      atlas.getContext('2d').drawImage(canvas, left, top);
      sprites.push({
        name,
        file: name + '.png',
        x: left,
        y: top,
        width: w * 2,
        height: h * 2,
        inset: inset * 2,
        data: canvas.toDataURL(),
      });
      left += w * 2 + 4;
    }
    add('ui_sheet', 156, 124, 25, (c) => sheet(c, 0, 0, 156, 124, paper.sheet, 23));
    for (const tone of ['main', 'plain', 'warm', 'soft', 'off']) {
      add('ui_button_' + tone, 160, 52, 24, (c) => keycap(c, { x: 0, y: 0, w: 160, h: 52 }, '', tone));
    }
    for (const tone of ['plain', 'warm'])
      add('ui_slot_' + tone, 54, 54, 17, (c) =>
        sheet(
          c,
          0,
          0,
          54,
          54,
          tone === 'warm' ? paper.honey : paper.sheet,
          14,
          tone === 'warm' ? '#bf955f' : paper.line,
        ),
      );
    add('ui_meter_track', 144, 12, 6, (c) => meter(c, 0, 0, 144, 12, 0));
    for (const [name, tone] of Object.entries({ life: '#d88c71', ammo: '#73a5a4', stage: paper.leaf })) {
      add('ui_meter_' + name, 140, 8, 4, (c) => {
        Wash.outline(c, 0, 0, 140, 8, 4);
        c.fillStyle = tone;
        c.fill();
      });
    }
    for (const kind of ['play', 'pause', 'target', 'heart', 'ammo'])
      add('ic_' + kind, 28, 28, 0, (c) => icon(c, kind, 14, 14));
    ['right', 'down', 'left', 'up'].forEach((d, i) =>
      add('ic_' + d, 28, 28, 0, (c) => arrow(c, 14, 14, (i * Math.PI) / 2)),
    );
    add('ic_sprig', 40, 36, 0, (c) => sprig(c, 4, 20, 1));
    return { sprites, palette: paper, atlas: atlas.toDataURL() };
  });
  const png = (file, data) =>
    writeFile(path.join(output, file), Buffer.from(data.split(',')[1], 'base64'));
  await png('atlas.png', atlas);
  for (const { file, data } of sprites) await png(file, data);
  const backgrounds = ['coast.webp', 'paper.webp', 'airship.webp'];
  for (const file of backgrounds)
    await copyFile(path.join(root, 'apps/portal/public/wash', file), path.join(output, file));
  await copyFile(path.join(root, 'shared/brand/cape.svg'), path.join(output, 'cape.svg'));
  backgrounds.push('cape.svg');
  const manifest = {
    design: [750, 1334],
    scale: 2,
    minimumTouch: 88,
    palette,
    backgrounds,
    atlas: 'atlas.png',
    origin: 'top-left',
    sprites: sprites.map(({ data, ...entry }) => entry),
  };
  await writeFile(path.join(output, 'sprites.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`${sprites.length} transparent UI sprites, atlas and manifest: ${output}`);
} finally {
  await browser.close();
}
