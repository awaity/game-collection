export interface RecordBook {
  best: number[];
  cleared: boolean[];
  sound: boolean;
  stage: number;
}

export function readBook(value: unknown, count: number):RecordBook {
  const data=(value ?? {}) as Partial<RecordBook>;
  const indices=Array.from({length:count},(_,i)=>i);
  return {
    best: indices.map(i=>{
      const n=data.best?.[i];
      return typeof n==='number' && Number.isSafeInteger(n) && n>0 ? n : 0;
    }),
    cleared: indices.map(i=>data.cleared?.[i]===true),
    sound:data.sound!==false,
    stage: indices.includes(data.stage??-1) ? data.stage! : 0,
  };
}
