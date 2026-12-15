import catalog from "../../../catalog/games.json";
import targets from "../../../catalog/build-targets.json";
export interface GameEntry {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  cover: string;
  coverAlt: string;
  coverPosition: string;
  theme: string;
  badge: string;
  tags: string[];
  duration: string;
  controls: { touch: string; keyboard: string };
  tip: string;
}
export const portable = import.meta.env.MODE === 'portable';
const builds:Record<string,{engine?:string;workspace:string}> = targets;
export const isArcade = (slug:string) => builds[slug]?.engine === 'arcade';
export const games: GameEntry[] = portable ? catalog.filter(game=>isArcade(game.slug)) : catalog;
const genres:Record<string,string[]> = {
  '动作闯关':['shanhai-run','bud-bound','fruit-drift','frost-roll','parcel-pals','bubble-orbit','crystal-ascent','velvet-ring','midnight-pass','cloud-step','canopy-vow','chain-tide'],
  '射击':['tide-strike','plane-battle','zombie-lane','surge-squad','final-door','volley-run','reef-wings','orbit-lancers','rally-rescue'],
  '格斗':['harbor-duo','spire-guard','after-school','campus-clash','bamboo-ring'],
  '体育':['comet-kick','skyline-hoops','track-festival'],
  '角色扮演':['river-oath','jade-register','rust-bounty'],
  '休闲益智':['citrus-isle','gem-loom','ore-trails','spark-maze','bubble-orbit','velvet-ring'],
  '策略生存':['frost-trail','zombie-fire','garden-guard','beacon-patrol','endless-night'],
};
export const categories = ['全部', '同屏双人', ...Object.keys(genres).filter(name=>games.some(game=>genres[name].includes(game.slug)))];
export function matches(game:GameEntry,category:string,query:string) {
  if(category==='同屏双人' && !game.tags.includes(category))return false;
  if(genres[category] && !genres[category].includes(game.slug))return false;
  const text=[game.slug,game.title,game.subtitle,game.description,...game.tags].join(' ').toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every(token=>text.includes(token));
}
export const gameHref = (slug: string) =>
  `${import.meta.env.BASE_URL}games/${slug}/${portable?'index.html':''}`;
export const assetHref = (asset: string) =>
  `${import.meta.env.BASE_URL}${asset}`;
