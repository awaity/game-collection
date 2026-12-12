import assert from 'node:assert/strict';
import {A,Right} from '../src/input';
import type {Chronicle} from '../src/chronicle';

export const start=(stage=0)=>({stage,players:1,variant:0,bonus:false});
export function press(g:Chronicle,key:number){
  g.step([{held:key,pressed:key}]);
  g.step([{held:0,pressed:0}]);
}
export function select(g:Chronicle,index:number){
  assert.equal(g.outcome,'playing');
  const n=g.choices.length;
  assert.ok(index>=0&&index<n);
  const distance=(index-g.index+n)%n;
  for(let i=0;i<distance;i++)press(g,Right);
  assert.equal(g.index,index);
  press(g,A);
}
