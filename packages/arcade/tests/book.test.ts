import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readBook} from '../src/book';

test('preserve earlier scores across new stages and discard malformed data',()=>{
  assert.deepEqual(readBook({best:[90,-1,'2',Infinity],cleared:[true,'true'],stage:79,sound:false},5),{
    best:[90,0,0,0,0],cleared:[true,false,false,false,false],stage:0,sound:false,
  });
  assert.deepEqual(readBook(null,1),{best:[0],cleared:[false],stage:0,sound:true});
});
