export const Left = 1, Right = 2, Up = 4, Down = 8, A = 16, B = 32, C = 64;
export interface Pad { held: number; pressed: number }
export const idle: Pad = {held: 0, pressed: 0};
export function axis(held: number, negative = Left, positive = Right) {
  return Number(!!(held & positive)) - Number(!!(held & negative));
}

const keys: Record<string, [number, number]> = {
  KeyA: [0,Left], KeyD: [0,Right], KeyW: [0,Up], KeyS: [0,Down],
  KeyJ: [0,A], KeyK: [0,B], KeyL: [0,C], Space: [0,B],
  ArrowLeft: [1,Left], ArrowRight: [1,Right], ArrowUp: [1,Up], ArrowDown: [1,Down],
  Numpad1: [1,A], Numpad2: [1,B], Numpad3: [1,C],
  Comma: [1,A], Period: [1,B], Slash: [1,C],
};

// Keep edges until a simulation tick, even for down/up inside one display frame.
export class Controllers {
  private contacts = new Map<string | number, [number,number]>();
  private edges = [0,0];
  key(code: string, down: boolean, players: number) {
    const key = keys[code];
    if (!key) return;
    this.set(code, players===2 ? key[0] : 0, down ? key[1] : 0);
  }
  set(id: string | number, player: number, mask: number) {
    this.edges[player] |= mask & ~this.held(player);
    if(mask) this.contacts.set(id,[player,mask]);
    else this.contacts.delete(id);
  }
  held(player: number) {
    let bits=0;
    for (const [p,mask] of this.contacts.values()) if(p===player) bits |= mask;
    return bits;
  }
  read(player: number): Pad {
    const pressed=this.edges[player];
    this.edges[player]=0;
    return {held: this.held(player) | pressed, pressed};
  }
  reset() { this.contacts.clear(); this.edges.fill(0); }
}

/** Same sectors on all aspect ratios. Let a captured thumb slide past the rim. */
export function stickMask(dx:number,dy:number,rx:number,ry=rx){
  const x=dx/rx,y=dy/ry;
  if(Math.hypot(x,y)<.16)return 0;
  const limit=Math.max(Math.abs(x),Math.abs(y))*.44;
  return (x < -limit?Left:x>limit?Right:0)|(y < -limit?Up:y>limit?Down:0);
}
