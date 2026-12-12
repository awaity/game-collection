import type {Start} from './types';

export function localDay(date:Date){
  return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
}

/** Pick one stage per difficulty band, in order. Cycle through all combinations. */
export function dailyRoute(slug:string,count:number,day:number){
  if(count<3)throw Error('A daily route needs three stages');
  let seed=0;
  for(const letter of slug)seed=(Math.imul(seed,31)+letter.charCodeAt(0))>>>0;
  let code=seed+day;
  return [0,1,2].map(i=>{
    const first=Math.floor(count*i/3),size=Math.floor(count*(i+1)/3)-first;
    const pick=code%size;
    code=Math.floor(code/size);
    return first+pick;
  });
}

export class DailyRun {
  index=0;
  bank=0;
  best=0;
  readonly route:number[];
  constructor(readonly home:Start,readonly day:number,slug:string,count:number,record:unknown){
    this.route=dailyRoute(slug,count,day);
    const data=record as {day?:number;score?:number}|null;
    if(data?.day===day && Number.isSafeInteger(data.score) && data.score!>0)this.best=data.score!;
  }
  restart():Start{
    this.bank=this.index=0;
    return {...this.home,stage:this.route[0],bonus:false,saveData:undefined};
  }
  get last(){return this.index===this.route.length-1;}
  advance(score:number){
    this.bank+=score;
    return this.route[++this.index];
  }
}
