import { paper as P } from '@game-collection/platform/paper';

type Context = CanvasRenderingContext2D;

export function arrow(c: Context, x: number, y: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-5, -9);
  c.quadraticCurveTo(1, -4, 5, 0);
  c.lineTo(-5, 9);
  c.strokeStyle = P.ink;
  c.lineWidth = 3;
  c.stroke();
  c.restore();
}

export function sprig(c: Context, x: number, y: number, direction: number) {
  c.save();
  c.translate(x, y);
  c.scale(direction, 1);
  c.strokeStyle = P.leaf;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, 6);
  c.quadraticCurveTo(13, 6, 26, -7);
  c.stroke();
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(6 + i * 8, 5 - i * i * 2);
    c.rotate(i === 1 ? 0.24 : -1.18);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(5, -6, 13, -1);
    c.quadraticCurveTo(6, 5, 0, 0);
    c.fillStyle = i === 1 ? '#92ab6a' : '#60845b';
    c.fill();
    c.restore();
  }
  c.restore();
}

export function icon(
  c: Context,
  kind: 'pause' | 'play' | 'heart' | 'target' | 'ammo',
  x: number,
  y: number,
) {
  c.save();
  c.translate(x, y);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.strokeStyle = P.ink;
  c.fillStyle = P.ink;
  c.lineWidth = 2;
  c.beginPath();
  switch (kind) {
    case 'pause':
      c.lineWidth = 4.5;
      for (const dx of [-4.5, 4.5]) {
        c.moveTo(dx, -7);
        c.quadraticCurveTo(dx + 0.5, 0, dx, 7);
      }
      c.stroke();
      break;
    case 'play':
      c.moveTo(-5, -8);
      c.lineTo(8, 0);
      c.lineTo(-5, 8);
      c.closePath();
      c.fill();
      c.stroke();
      break;
    case 'heart':
      c.moveTo(0, 8);
      c.bezierCurveTo(-19, -4, -6, -13, 0, -6);
      c.bezierCurveTo(7, -13, 18, -4, 0, 8);
      c.fillStyle = '#e89b7c';
      c.fill();
      c.stroke();
      break;
    case 'target':
      c.arc(0, 0, 8.4, 0, 2 * Math.PI);
      c.stroke();
      c.beginPath();
      c.arc(0, 0, 3.3, 0, 2 * Math.PI);
      c.fill();
      break;
    case 'ammo':
      c.fillStyle = P.honey;
      for (const x of [-4, 4]) {
        c.beginPath();
        c.moveTo(x - 3, 6);
        c.lineTo(x - 3, -2);
        c.quadraticCurveTo(x, -13, x + 3, -2);
        c.lineTo(x + 3, 6);
        c.closePath();
        c.fill();
        c.stroke();
      }
  }
  c.restore();
}
