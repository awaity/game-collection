declare module 'three' {
  export class Vector2 {
    constructor(x?:number,y?:number);
    x:number;
    y:number;
    rotateAround(center:Vector2,angle:number):this;
  }
  export class Box2 {
    min: { set(x: number, y: number): void };
    max: { set(x: number, y: number): void };
    intersectsBox(other: Box2): boolean;
  }
}
