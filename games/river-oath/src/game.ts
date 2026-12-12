import {horizon,story,traveler} from '@game-collection/arcade/chronicle-art';
import {rect,type Context} from '@game-collection/arcade/display';
import {line,disc} from '@game-collection/arcade/pixel';
import {Convoy,crossings} from './core';

export function scene(c:Context,g:Convoy){
  const dark='#2c3443';
  horizon(c,['#ffce8c','#8190c6','#95b9b1','#fe9767','#98dfc7','#7175a1'][g.stage],'#fff4b6','#84ada2','#3c806e',g.stage);
  rect(c,'#328c93',0,74,320,52);
  for(let i=0;i<40;i++)rect(c,'#a9ead8',(i*79+Math.floor(g.tick/5))%331-10,75+i*11%46,10,1);
  for(const x of [130,161,190]){
    const y=78+(x%9);
    rect(c,dark,x,y-24,2,26);rect(c,'#fce8ad',x+2,y-21,10,18);
    rect(c,'#d99252',x-10,y,27,4);rect(c,dark,x-8,y+4,23,2);
  }
  for(const x of [-20,210]){
    rect(c,dark,x,103,130,21);rect(c,'#bf7649',x,103,130,5);
    for(let j=0;j<9;j++)rect(c,'#f4b866',x+15*j,103,13,2);
  }
  for(const x of [228,280]){
    rect(c,dark,x,22,3,77);disc(c,x+1,22,3,'#ffd68c');
    for(let j=0;j<7;j++)rect(c,j===6?'#ffc863':'#b9353c',x+3+j*4,26+Math.round(2*Math.sin(g.tick*.08+j)),4,23-j);
  }
  for(const x of [20,39]){
    disc(c,x,97,7,dark);disc(c,x,97,3,'#ffca67');
    rect(c,'#da9040',x-10,77,20,15);line(c,x-10,77,x+9,91,'#ffd98a',2);
  }
  traveler(c,52,84,'#1c605c','#55d0a6',2);
  traveler(c,89,77,'#185452','#6ae4ac');
  traveler(c,249+(g.flash%3)*2,76,'#943541','#e75b42',3,true);
}
export default story({slug:'river-oath',title:'三国渡口志',accent:'#79ecc6',chapters:crossings,create:o=>new Convoy(o),scene});
