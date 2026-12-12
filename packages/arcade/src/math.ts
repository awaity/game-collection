import {Box2,Vector2} from 'three';

const origin=new Vector2();
export function quarterTurn({x,y}:Point):Point{
  const v=new Vector2(x,y).rotateAround(origin,Math.PI/2);
  return {x:Math.round(v.x),y:Math.round(v.y)};
}

export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max,n));
export type Point = {x: number; y: number};
const first = new Box2(), second = new Box2();
// Bounds use world coordinates, with the origin at the centre of each actor.
export function overlap(a: Point, aw: number, ah: number, b: Point, bw: number, bh: number) {
  first.min.set(a.x-aw/2,a.y-ah/2); first.max.set(a.x+aw/2,a.y+ah/2);
  second.min.set(b.x-bw/2,b.y-bh/2); second.max.set(b.x+bw/2,b.y+bh/2);
  return first.intersectsBox(second);
}
