import assert from 'node:assert/strict';
import {test} from 'node:test';
import {dailyRoute,DailyRun,localDay} from '../src/daily';

test('local midnight rotates the daily stages through every difficulty band',()=>{
  const day=localDay(new Date(2026,11,12));
  assert.equal(day,localDay(new Date(2026,11,12,23,59)));
  assert.equal(day+1,localDay(new Date(2026,11,13)));
  for(const size of [2,3]){
    const seen=new Set<string>();
    for(let n=0;n<size**3;n++){
      const route=dailyRoute('arcade',size*3,day+n);
      assert.deepEqual(route.map(i=>Math.floor(i/size)),[0,1,2]);
      seen.add(route.join(','));
    }
    assert.equal(seen.size,size**3);
  }
});

test('daily records ignore corrupt and previous-day scores',()=>{
  const home={stage:1,players:2,variant:0,bonus:false};
  for(const [day,score,expected] of [[4,5,0],[5,-1,0],[5,Infinity,0],[5,58,58]]){
    assert.equal(new DailyRun(home,5,'arcade',6,{day,score}).best,expected);
  }
});
