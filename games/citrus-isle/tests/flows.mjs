import assert from 'node:assert/strict';
export async function verify({state,click,advance,fits,capture}){
  const check=async()=>{
    await fits();
    for(const b of (await state()).controls)assert.ok(b.width>=44&&b.height>=44,b.id);
  };
  await check();await capture('initial');
  await advance(0);await click('guide');await advance(100);
  assert.ok((await state()).crops[0]>0,'sown');
  await click('pause');await check();const before=await state();await advance(300);
  assert.equal((await state()).time,before.time);await click('resume');
  await advance(375);await click('act');await advance(1);
  assert.equal((await state()).basket[0],1);
  await click('bag');await check();await capture('basket');await click('resume');
  await click('guide');await advance(180);assert.equal((await state()).delivered,1);
  await click('shop');await check();await click('buy0');await advance(1);
  assert.equal((await state()).improvements[0],true);assert.equal((await state()).coins,0);
  await click('zoom');assert.ok((await state()).zoom);await capture('dock');
  return ['sow','pause','harvest','basket','delivery','upgrade','zoom'];
}
