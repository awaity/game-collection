import {build} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
import {buildMini} from './mini';
import {brandHtml} from './brand.mjs';

const {name:slug, description:title}=JSON.parse(await readFile('package.json','utf8'));
const library=createRequire(new URL('../../arcade/package.json',import.meta.url));
// The legacy CommonJS entry is useful to Node tests. Bundles need only the two
// ESM primitives, without loading the WebGL shader tree or browser polyfills.
const alias={three:library.resolve('./three-math.mjs'),'three-math':resolve(library.resolve('three/src/math/Box2.js'),'..')};
const notice=library.resolve('three/LICENSE');
if(!/^[a-z-]+$/.test(slug)||!title||/[<>]/.test(title))throw Error('Invalid cartridge manifest');
if(process.argv[2]==='web'){
  const dest=resolve('dist/web');
  await mkdir(dest,{recursive:true});
  await build({entryPoints:['src/web.ts'],outfile:resolve(dest,'game.js'),alias,bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'inline'});
  await writeFile(resolve(dest,'THREE-LICENSE.txt'),await readFile(notice));
  const shell=await readFile(new URL('../../arcade/web.html',import.meta.url),'utf8');
  await writeFile(resolve(dest,'index.html'),await brandHtml(shell.replaceAll('{{title}}',title).replace('{{slug}}',slug),title));
}else await buildMini({slug,title,alias,assets:[{from:notice,to:'THREE-LICENSE.txt'}]});
