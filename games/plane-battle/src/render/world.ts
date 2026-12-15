import { WIDTH, HEIGHT } from "../core/game";
import type { Game, GameEvent } from "../core/game";
export const palette = {
  ink: "#194e46",
  cyan: "#187664",
  pink: "#b35247",
  red: "#b04734",
  yellow: "#f5ce82",
  green: "#94ba72",
  muted: "#4c655d",
  white: "#243f3a",
};
export function text(
  c: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  size = 16,
  color = palette.white,
  align: CanvasTextAlign = "center",
  weight = 600,
) {
  c.font = `${weight} ${size}px Valley,"Noto Sans CJK SC",sans-serif`;
  c.textAlign = align;
  c.textBaseline = "middle";
  if (size >= 34) {
    c.save();c.strokeStyle='#fffbed';c.lineWidth=6;c.lineJoin='round';c.strokeText(label,x,y);c.restore();
  }
  c.fillStyle = color;
  c.fillText(label, x, y);
}
export function panel(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  stroke?: string,
) {
  c.beginPath();
  c.moveTo(x + 10, y);
  c.lineTo(x + w - 10, y);
  c.lineTo(x + w, y + 10);
  c.lineTo(x + w, y + h - 10);
  c.lineTo(x + w - 10, y + h);
  c.lineTo(x + 10, y + h);
  c.lineTo(x, y + h - 10);
  c.lineTo(x, y + 10);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1;
    c.stroke();
  }
}
export function ship(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  enemy = false,
) {
  c.save();
  c.translate(x, y);
  if (enemy) c.rotate(Math.PI);
  c.shadowColor = color;
  c.shadowBlur = 0;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, -size);
  c.lineTo(-size * 0.72, size * 0.8);
  c.lineTo(0, size * 0.42);
  c.lineTo(size * 0.72, size * 0.8);
  c.closePath();
  c.fill();
  c.shadowBlur = 0;
  c.fillStyle = "#effbff";
  c.beginPath();
  c.moveTo(0, -size * 0.53);
  c.lineTo(-size * 0.15, size * 0.17);
  c.lineTo(size * 0.15, size * 0.17);
  c.closePath();
  c.fill();
  c.strokeStyle = color;
  c.globalAlpha = 0.4;
  c.beginPath();
  c.moveTo(-size * 0.24, size * 0.83);
  c.lineTo(0, size * 1.7);
  c.lineTo(size * 0.24, size * 0.83);
  c.stroke();
  c.restore();
}
export interface Arena {
  x: number;
  y: number;
  scale: number;
}
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  colour: string;
}
export class World {
  particles: Particle[] = [];
  events(events: GameEvent[]) {
    for (const e of events) {
      if (!["kill", "hit", "supply", "hurt"].includes(e.type)) continue;
      const count = e.type === "kill" ? 20 : 8;
      for (let i = 0; i < count; i++) {
        const a = i * 2.399,
          speed = 1 + (i % 5);
        this.particles.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          life: 1,
          colour:
            e.type === "hurt"
              ? palette.red
              : e.type === "supply"
                ? palette.green
                : i % 2
                  ? palette.cyan
                  : palette.pink,
        });
      }
    }
    this.particles = this.particles.slice(-12);
  }
  step() {
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.025;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }
  background(c: CanvasRenderingContext2D, h: number, time: number) {
    c.fillStyle = '#b7d8dc';
    c.fillRect(0, 0, WIDTH, h);
    c.fillStyle='#fffbee88';
    for (let i = 0; i < 8; i++) {
      const x=(i*137.51)%WIDTH,y=((i*191+time*6)%(h+128))-70;
      c.beginPath();c.moveTo(x-112,y);
      c.quadraticCurveTo(x-98,y-29,x-61,y-23);c.quadraticCurveTo(x-25,y-85,x+27,y-22);
      c.quadraticCurveTo(x+78,y-44,x+102,y-1);c.quadraticCurveTo(x-23,y+14,x-112,y);c.fill();
    }
    c.strokeStyle = "#62796426";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(16, 0);
    c.lineTo(16, h);
    c.moveTo(WIDTH - 16, 0);
    c.lineTo(WIDTH - 16, h);
    c.stroke();
  }
  draw(c: CanvasRenderingContext2D, g: Game, arena: Arena) {
    c.save();
    c.translate(arena.x, arena.y);
    c.scale(arena.scale, arena.scale);
    c.beginPath();
    c.rect(0, 0, WIDTH, HEIGHT);
    c.clip();
    if(g.mission>=0){c.fillStyle=g.map.color;c.globalAlpha=.18;c.fillRect(0,0,WIDTH,HEIGHT);c.globalAlpha=.3;c.strokeStyle=g.map.color;c.lineWidth=2;for(let i=0;i<8;i++){const y=(i*120+g.tick*.5)%(HEIGHT+120)-60;c.beginPath();c.moveTo(0,y);c.lineTo(WIDTH,y+80);c.stroke();}c.globalAlpha=1;}
    for (const p of this.particles) {
      c.globalAlpha = p.life;
      c.fillStyle = p.colour;
      c.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    c.globalAlpha = 1;
    for (const p of g.powerUps) {
      const color = p.kind==='time'?'#9aeaff':p.kind==='magnet'?'#ffbf76':
        p.kind === "weapon"
          ? palette.cyan
          : p.kind === "shield"
            ? palette.green
            : palette.pink;
      c.strokeStyle = color;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(p.x, p.y, p.radius + 3, 0, Math.PI * 2);
      c.stroke();
      text(
        c,
        p.kind==='time'?'时':p.kind==='magnet'?'磁':p.kind === "weapon" ? "↑" : p.kind === "shield" ? "◇" : "+",
        p.x,
        p.y,
        22,
        color,
      );
    }
    for (const b of [...g.bullets, ...g.enemyBullets]) {
      c.fillStyle = b.color;
      c.shadowBlur = 0;
      c.shadowColor = b.color;
      c.beginPath();
      c.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      c.fill();
    }
    c.shadowBlur = 0;
    for (const e of g.enemies) {
      ship(
        c,
        e.x,
        e.y,
        e.radius,
        e.kind === "elite" ? palette.pink : palette.red,
        true,
      );
      if (e.kind === "elite" && e.hp < e.maxHp) {
        c.fillStyle = palette.green;
        c.fillRect(e.x - 20, e.y - 34, (40 * e.hp) / e.maxHp, 3);
      }
    }
    if (g.boss) {
      const b = g.boss;
      c.save();
      c.translate(b.x, b.y);
      c.fillStyle = "#ffc34f";
      c.shadowColor = palette.yellow;
      c.shadowBlur = 0;
      c.beginPath();
      c.arc(0, 0, b.radius, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      c.strokeStyle = palette.pink;
      c.lineWidth = 4;
      c.stroke();
      c.fillStyle = "#862f94";
      c.beginPath();
      c.arc(-15, -12, 8, 0, Math.PI * 2);
      c.arc(15, -12, 8, 0, Math.PI * 2);
      c.fill();
      c.fillRect(-20, 17, 40, 6);
      c.restore();
    }
    const p = g.player;
    ship(c, p.x, p.y, p.radius, g.skinColor);
    if(g.timeLeft||g.magnetLeft){
      const ticks=g.timeLeft||g.magnetLeft;
      text(c,`${g.timeLeft?'时晶':'磁环'} ${Math.ceil(ticks/60)}`,Math.max(40,Math.min(WIDTH-40,p.x)),p.y<60?p.y+50:p.y-42,13,g.timeLeft?'#9aeaff':'#ffbf76');
    }
    if(g.skinMark)text(c,g.skinMark,p.x,p.y+8,15,"#ffffff");
    if (p.shield) {
      c.strokeStyle = palette.green;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(p.x, p.y, 32, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }
}
