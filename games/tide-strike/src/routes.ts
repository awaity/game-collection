import type {Ledge} from '@game-collection/arcade/platformer';
export type Chip='fan'|'guard'|'boost'|'pulse'|'repair';
export type Bot='skate'|'wing'|'relay'|'warden';
export interface Route {
  name:string;
  sky:string[];
  // Each pair of tracks covers 80 world pixels per beat. Upper tracks mark
  // elevated paths; the lower track controls gaps and electric crossings.
  road:string;
  high:string;
  supply:[number,Chip][];
  patrol:[number,Bot][];
  pattern:number[];
}

export const routes:Route[]=[
  { name:'落日货港',sky:['#855478','#ec7265','#ffb478','#ffe89a','#42919d'],
    road:'======.=======',high:'  -- --  --   ',
    supply:[[2,'fan'],[5,'guard'],[9,'pulse']],patrol:[[2,'skate'],[4,'relay'],[5,'wing'],[8,'skate'],[9,'wing'],[10,'relay']],pattern:[0,1]},
  { name:'回声风场',sky:['#27447e','#3e87a5','#74d6c9','#fff2c2','#355c8c'],
    road:'====.===.==.=====',high:' -- -- -- ---    ',
    supply:[[1,'boost'],[3,'pulse'],[7,'repair'],[10,'fan']],patrol:[[2,'wing'],[3,'skate'],[6,'wing'],[7,'relay'],[9,'wing'],[12,'skate'],[13,'relay']],pattern:[1,2,1]},
  { name:'暗流变电站',sky:['#302d62','#5d4a87','#ad7899','#fbd6a1','#315171'],
    road:'===!===.==!===!====',high:'  --- --  -  --    ',
    supply:[[2,'guard'],[5,'boost'],[10,'pulse'],[13,'repair']],patrol:[[2,'skate'],[4,'relay'],[5,'wing'],[8,'relay'],[9,'skate'],[11,'wing'],[13,'skate'],[15,'relay']],pattern:[0,2,3]},
  { name:'断轨浮桥',sky:['#374979','#8a8dc3','#ffb4ac','#ffedbb','#385393'],
    road:'===.==..===.===..=====',high:'  -- ---^ --  ---     ',
    supply:[[2,'fan'],[5,'boost'],[9,'pulse'],[13,'guard'],[16,'repair']],patrol:[[2,'wing'],[4,'skate'],[7,'wing'],[9,'relay'],[10,'skate'],[12,'wing'],[13,'relay'],[15,'wing'],[17,'skate']],pattern:[3,1,3,0]},
  { name:'极昼船坞',sky:['#234665','#599397','#a4deca','#fff6cb','#30747f'],
    road:'===!!=.===.==!==.==!=====',high:'  --- -- --^--- -- --    ',
    supply:[[2,'pulse'],[5,'guard'],[8,'fan'],[12,'boost'],[16,'repair'],[18,'pulse']],patrol:[[2,'relay'],[3,'wing'],[5,'skate'],[7,'relay'],[9,'wing'],[11,'skate'],[12,'relay'],[14,'wing'],[15,'skate'],[17,'relay'],[20,'wing']],pattern:[2,3,1,2]},
  { name:'潮眼中枢',sky:['#292148','#733b78','#ed707a','#ffda97','#403a75'],
    road:'===.==!===..==!.===!==..=====',high:' ---^ --- --- -- --^-----    ',
    supply:[[1,'fan'],[4,'boost'],[7,'guard'],[10,'pulse'],[13,'repair'],[17,'boost'],[21,'guard'],[23,'pulse']],patrol:[[2,'skate'],[4,'wing'],[5,'relay'],[6,'wing'],[8,'skate'],[9,'relay'],[11,'wing'],[12,'skate'],[14,'wing'],[16,'relay'],[17,'skate'],[18,'wing'],[20,'relay'],[21,'wing'],[24,'relay'],[25,'skate']],pattern:[0,2,3,1,3]},
];

export function terrain(route:Route){
  const platforms:Ledge[]=[],coils:number[]=[];
  for(let i=0;i<route.road.length;i++){
    if(route.road[i]!=='.')platforms.push({x:i*80,w:80,y:152});
    if(route.road[i]==='!')coils.push(i*80+40);
    const high=route.high[i];
    if(high==='-'||high==='^')platforms.push({x:i*80-14,w:108,y:high==='-'?110:70});
  }
  return {platforms,coils};
}
