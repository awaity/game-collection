import {access,copyFile,cp,mkdir,readFile,rename,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {readCatalog,root} from './site-config.mjs';
import {verifyPortable} from './verify-portable.mjs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

// A separate file:// collection. Never reuse a partial build for gh-pages.
const {games,targets}=await readCatalog();
const portable=games.filter(g=>targets[g.slug].engine==='arcade');
const portal=path.join(root,'apps/portal');
const staging=path.join(root,'dist/.portable-staging');
const output=path.join(root,'dist/portable');
const fromPortal=createRequire(path.join(portal,'package.json'));
const {build}=await import(pathToFileURL(fromPortal.resolve('vite')).href);
await rm(staging,{recursive:true,force:true});
await build({root:portal,mode:'portable',build:{outDir:staging,emptyOutDir:true}});
await mkdir(path.join(staging,'covers'),{recursive:true});
await copyFile(path.join(portal,'public/favicon.svg'),path.join(staging,'favicon.svg'));
await copyFile(path.join(root,'shared/browser-navigation.js'),path.join(staging,'assets/collection-navigation.js'));
const index=path.join(staging,'index.html');
// Vite emits a module tag even for IIFE output. Local files require classic scripts.
const html=(await readFile(index,'utf8')).replace('type="module" crossorigin','defer')
  .replace('rel="stylesheet" crossorigin','rel="stylesheet"')
  .replace(/<noscript>[\s\S]*?<\/noscript>/,'<noscript>开局游戏需要启用 JavaScript。</noscript>');
if(!html.includes('<script defer src="./assets/')||html.includes('type="module"'))throw Error('Expected a portable IIFE entry');
await writeFile(index,html);
for(const game of portable){
  await copyFile(path.join(portal,'public',game.cover),path.join(staging,game.cover));
  const target=targets[game.slug],dir=path.join(staging,'games',game.slug);
  await cp(path.join(root,target.webDir),dir,{recursive:true});
  for(const asset of target.requiredAssets)await access(path.join(dir,asset));
  const entry=path.join(dir,'index.html'),page=await readFile(entry,'utf8');
  if(!page.includes(`data-collection-game="${game.slug}"`))throw Error(`Unexpected game entry: ${game.slug}`);
  await writeFile(entry,page.replace('</body>','<script defer src="../../assets/collection-navigation.js"></script>\n</body>'));
}
await verifyPortable(staging);
await rm(output,{recursive:true,force:true});
await rename(staging,output);
console.log(`离线厅：${portable.length} 款，${path.join(output,'index.html')}`);
