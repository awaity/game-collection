import {horizon,story,traveler} from '@game-collection/arcade/chronicle-art';
import {rect,type Context} from '@game-collection/arcade/display';
import {disc,line,sprite} from '@game-collection/arcade/pixel';
import {Hunter,jobs} from './core';

const crawler=sprite(
  '.....kkkkkk......','....kgaaaagk.....','...kgwwkwwagk....','...kgbbkbbaak....',
  '..kkkkkkkkkkkk...','.kgaaaaagaaaggkk.','kgaggaaagaaaayyk.','kgakkggggggggkkk.',
  '.kkkkkkkkkkkkkk..','..kwkkwkkwkkwk...','...kkkkkkkkkk....',
);
const drone=sprite(
  '..kk......kk..','..kgk.kk.kgk..','...kkkkkkkk...','..kggggggaak..',
  '.kgkkkkkkkaak.','.kgkyykyykaak.','..kkkkkkkkkk..','.kgkaaaaakagk.',
  'kg.kkgkkgkk.gk','kk.kagkkgak.kk','..kaaakkaaak..','..kkkkkkkkkk..',
);
export function scene(c:Context,g:Hunter){
  const dark='#342b40';
  horizon(c,['#ff9754','#ffa446','#ddb595','#b7c5c6','#c77d89','#d9726a'][g.stage],'#ffdd8f','#bc6050','#904553',g.stage);
  for(const x of [23,183,307]){
    rect(c,dark,x,40,4,53);
    for(let i=0;i<3;i++){
      const a=g.tick*.013+i*Math.PI*2/3;
      line(c,x,40,x+19*Math.cos(a),40+19*Math.sin(a),'#f9c487',3);
    }
  }
  rect(c,'#db7042',0,79,320,44);rect(c,'#82444a',0,93,320,20);
  for(let x=0;x<320;x+=34)rect(c,'#f7be74',x,105,22,2);
  rect(c,dark,125,60,5,33);rect(c,dark,107,33,42,39);rect(c,'#ffd58e',110,36,36,33);
  const colors={g:'#59808a',a:'#315366',k:dark,y:'#ff6457'};
  drone(c,128,50,colors,2);
  for(let i=0;i<4;i++)rect(c,dark,115+i*7,64,5,2);
  crawler(c,59,78,{k:dark,g:'#117f8b',a:'#2fc2ca',w:'#a4edee',b:'#33596a',y:'#ffed90'},5);
  if(!g.pilot)traveler(c,115,87,'#704135','#f89e5c',2);
  drone(c,241+g.flash%4,73+Math.round(Math.sin(g.tick*.09)*2),colors,5);
  disc(c,302,113,4,'#ae4f43');
}
export default story({slug:'rust-bounty',title:'锈海悬赏令',accent:'#ffc468',chapters:jobs,create:o=>new Hunter(o),scene});
