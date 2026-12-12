import {rect} from '@game-collection/arcade/display';
import {skyUnits} from '@game-collection/arcade/flight-art';
import {disc,sprite} from '@game-collection/arcade/pixel';
import type {Cartridge} from '@game-collection/arcade/types';
import {Reef} from './core';
const plane=sprite('......k......','.....krk.....','.....kwk.....','...kkwwwkk...','.kkwwgbgwwkk.','krwwwgbgwwwrk','kkkkkwwwkkkkk','.....kwk.....','....kkrkk....','....krrrk....');
const game:Cartridge<Reef>={
  title:'飞越珊瑚礁',slug:'reef-wings',width:200,height:280,accent:'#ffda60',
  stages:['礁石湾','鲸背海峡','风暴眼','珊瑚环岛','火山外海','落日舰队'],buttons:['射击','翻滚'],
  create:o=>new Reef(o.stage),status:r=>[`耐久 ${r.hp}`,`翻滚 ${r.rolls}`,`目标 ${r.units.length}`,r.split?`散射 ${Math.ceil(r.split/60)}`:`得分 ${r.score}`],
  draw(c,r){
    rect(c,['#197999','#216698','#4f7994','#238b98','#3379ac','#4b5e88'][r.stage],0,0,200,280);
    for(let i=0;i<120;i++)rect(c,i%2?'#7fc6cc':'#235380',i*37%200,(i*73+r.tick*.7)%280,4+i%6,1);
    for(let i=0;i<5;i++){
      const x=(i*79+r.stage*23)%200,y=(i*117+r.tick*.62)%440-65;
      for(const [n,col] of ['#64ccba','#ffe3a4','#6ca864','#368366'].entries()){
        disc(c,x,y,26-n*4,col);disc(c,x+12,y-21,18-n*4,col);
      }
    }
    skyUnits(c,r);
    const {x,y}=r.hero;
    if(r.grace&&r.tick%6<3)disc(c,x,y,12,'#ffffff66');
    c.save();c.translate(x,y);c.scale(r.rolling?Math.cos(r.rolling*Math.PI/12):1,1);
    plane(c,0,0,{k:'#152741',r:'#f43b34',w:'#ffefd4',g:'#d7ba68',b:'#295286'},1.8);
    rect(c,'#fafcd4',-6,-9,12,1);c.restore();
  },
};
export default game;
