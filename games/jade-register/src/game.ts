import {horizon,story,traveler} from '@game-collection/arcade/chronicle-art';
import {rect,type Context} from '@game-collection/arcade/display';
import {disc,sprite} from '@game-collection/arcade/pixel';
import {Pilgrim,shrines} from './core';

const mask=sprite(
  'y.............y','yy...yyyyy...yy','.yy.ygggggy.yy.','.ygyggaaaggygy.',
  '..yggayyyaggy..','..gayaaayaayg..','.ygkkkkakkkkgy.','.yggkwkkkwkggy.',
  '..yygggkgggyy..','...gaggyggag...','..ygykkykkgyg..','..y..ygggy..y..',
  '....y.ggg.y....','......y.y......',
);
const colors=['#89e88e','#ff6962','#ffb758','#ffef94','#65ddfc'];
export function scene(c:Context,g:Pilgrim){
  horizon(c,['#e5a9fc','#ffb1cb','#87d3eb','#b890c3','#f69692','#6368bc'][g.stage],'#fff9df','#797ac1','#544f9b',g.stage);
  for(let i=0;i<4;i++){
    const y=42+i*11;
    rect(c,'#352b6d',151,y,18,13);
    for(let j=0;j<4;j++)rect(c,'#51306d',153-j*4,y-4+j*2,14+j*8,2);
    rect(c,'#ffce6d',158,y+2,4,6);
  }
  for(let i=0;i<24;i++)disc(c,i*16-20,114-i*7%17,19,i%2?'#d6d5ff':'#f5ddef');
  for(let i=0;i<5;i++){
    const angle=g.tick*.022+i*Math.PI*.4;
    const x=80+Math.round(Math.cos(angle)*42),y=70+Math.round(Math.sin(angle)*37);
    rect(c,'#493069',x-6,y-9,12,18);rect(c,colors[i],x-5,y-8,10,16);
    rect(c,'#ffffff',x-2,y-4,4,8);
  }
  traveler(c,80,69,'#6b489f',colors[g.element]);
  const bounce=Math.round(Math.sin(g.tick*.055)*4);
  mask(c,239+g.flash%4,66+bounce,{y:'#ffe295',g:colors[g.spirit],a:'#94407b',k:'#382350',w:'#fff9ed'},4);
}
export default story({slug:'jade-register',title:'封神玉简',accent:'#d8baff',chapters:shrines,create:o=>new Pilgrim(o),scene});
