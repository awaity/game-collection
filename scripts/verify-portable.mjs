import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
import {readCatalog,root} from './site-config.mjs';

export async function verifyPortable(dir=path.join(root,'dist/portable')){
  const {games,targets}=await readCatalog();
  const portable=games.filter(g=>targets[g.slug].engine==='arcade');
  assert.deepEqual((await readdir(path.join(dir,'games'))).sort(),portable.map(g=>g.slug).sort());
  const html=await readFile(path.join(dir,'index.html'),'utf8');
  const script=html.match(/<script defer src="\.\/(assets\/[\w-]+\.js)"/);
  assert.ok(script,'file:// requires a local, non-module portal script');
  const bundle=await readFile(path.join(dir,script[1]),'utf8');
  new Script(bundle,{filename:script[1]});
  const nav=await readFile(path.join(dir,'assets/collection-navigation.js'),'utf8');
  assert.ok(nav.includes('../../index.html'));
  new Script(nav);
  for(const {slug,cover,title} of portable){
    const folder=path.join(dir,'games',slug),target=targets[slug];
    assert.ok(bundle.includes(title)&&bundle.includes(cover),slug);
    const page=await readFile(path.join(folder,'index.html'),'utf8');
    assert.ok(page.includes(`data-collection-game="${slug}"`),slug);
    assert.ok(page.includes('src="../../assets/collection-navigation.js"')&&page.includes('src="./game.js"'),slug);
    assert.ok(page.includes('id="collection-entrance"')&&!page.includes('type="module"'),slug);
    const image=await readFile(path.join(dir,cover));
    assert.ok(image.length>5000&&image.toString('ascii',8,12)==='WEBP',cover);
    for(const file of target.requiredAssets){
      const asset=await readFile(path.join(folder,file));
      assert.ok(asset.equals(await readFile(path.join(root,target.webDir,file))),`${slug}: ${file} differs from Web build`);
      if(file.endsWith('.js'))new Script(asset.toString(),{filename:slug+'/'+file});
    }
  }
  console.log(`离线检查通过：${portable.length} 份入口、封面、脚本、许可与返回路径。`);
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await verifyPortable();
