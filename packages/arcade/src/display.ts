import type { CanvasButton } from '@game-collection/platform/web-controls';
import type { Viewport } from '@game-collection/platform/types';
import {
  brushFont,
  caption,
  keycap,
  meter,
  outline,
  paper as P,
  sheet,
} from '@game-collection/platform/paper';
import type { Cabinet } from './cabinet';
import type { Round } from './types';
import { A, B, C, Left, Right, Up, Down } from './input';
import { arrow, sprig, icon } from './icons';

export { meter };
export type Context = CanvasRenderingContext2D;
export interface SurfaceLayout {
  buttons: CanvasButton[];
  sticks: { x: number; y: number; rx: number; ry: number; player: number }[];
  viewport?: { left: number; top: number; scale: number };
}
const symbols: Record<string, string> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  KeyB: 'B',
  KeyA: 'A',
};
// The playfield keeps its own palette and coordinates; the HUD is drawn at device resolution.
export function rect(c: Context, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
export function text(
  c: Context,
  value: string,
  x: number,
  y: number,
  size: number,
  color = '#fff9df',
  max = 999,
  align: CanvasTextAlign = 'center',
) {
  c.fillStyle = color;
  c.font = `700 ${size}px ${brushFont}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(value, x, y, max);
}

type Tone = NonNullable<Parameters<typeof keycap>[3]>;
function backdrop<T extends Round>(c: Context, w: number, h: number, app: Cabinet<T>) {
  rect(c, P.base, 0, 0, w, h);
  // Thin streaks of light on the sea continue below the playfield.
  for(let i=0;i<Math.ceil(w/33);i++){
    const y=h-((i*47+25)%240),x=(i*139+17)%w;
    sheet(c,x,y,18+(i%4)*10,3,'#fffbeaa8',1.5,'#fffbea00');
  }
  if (app.grain?.naturalWidth) {
    for (let y = 0; y < h; y += 320)
      for (let x = 0; x < w; x += 320) c.drawImage(app.grain, x, y, 320, 320);
  }
  const height = Math.min(h * 0.56, Math.max(w * 0.317, 265));
  if (app.scenery?.naturalWidth) {
    const sw = Math.min(2400, (760 * w) / height),
      sh = Math.min(760, (2400 * height) / w);
    c.save();
    c.globalAlpha = 0.9;
    c.drawImage(app.scenery, (2400 - sw) * 0.68, (760 - sh) * 0.68, sw, sh, 0, 0, w, height);
    c.restore();
  } else {
    rect(c, '#c8e2e6', 0, 0, w, height);
    for (const [i, fill] of ['#b7d0c6', '#a6bd98', '#d7deaf'].entries()) {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(0, height);
      c.lineTo(0, height * (0.47 + i * 0.14));
      c.quadraticCurveTo(w * 0.4, height * (0.9 - i * 0.18), w, height * (0.33 + i * 0.25));
      c.lineTo(w, height);
      c.fill();
    }
  }
}

export function paint<T extends Round>(c: Context, v: Viewport, app: Cabinet<T>): SurfaceLayout {
  const { game: g, phase, options: o, round, book } = app;
  const { height: h, safeTop, safeBottom, dpr } = v;
  const inset = v.safeLeft ?? 0,
    w = v.width - inset - (v.safeRight ?? 0);
  const layout: SurfaceLayout = { buttons: [], sticks: [] };
  const button = (
    id: string,
    label: string,
    x: number,
    y: number,
    bw: number,
    bh: number,
    tone: Tone = 'plain',
    size = 16,
    angle?: number,
  ) => {
    const box = { id, label, x: x - bw / 2, y: y - bh / 2, w: bw, h: bh };
    layout.buttons.push({ ...box, x: box.x + inset });
    const direction = angle !== undefined && id.startsWith('pad:');
    const p = direction && tone !== 'warm' ? 0 : app.pressure?.(id) ?? 0;
    c.save();
    c.translate(x, y);
    c.scale(1 - 0.05 * p, 1 - 0.05 * p);
    c.translate(-x, -y);
    const highlight = bw <= 46 ? 14 : 17;
    if (direction) {
      if(tone==='warm')sheet(c,x-highlight,y-highlight,highlight*2,highlight*2,P.honey,highlight,'#eabe72');
    } else keycap(c, box, angle === undefined && id !== 'pause' ? label : '', tone, size);
    if (id === 'pause') {
      c.save();
      c.translate(x - 16, y);
      c.scale(0.7, 0.7);
      icon(c, 'pause', 0, 0);
      c.restore();
      caption(c, label, x + 7, y, 14, 30);
    }
    if (angle !== undefined) arrow(c, x, y, angle);
    if (p) {
      if(direction)outline(c,x-highlight,y-highlight,highlight*2,highlight*2,highlight);
      else outline(c, box.x, box.y, bw, bh, 18);
      c.fillStyle = `rgba(44,68,51,${0.14 * p})`;
      c.fill();
    }
    c.restore();
  };
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  backdrop(c, v.width, h, app);
  c.translate(inset, 0);
  const menu = phase === 'menu',
    active = phase === 'playing';
  const bottom = h - safeBottom - 8,
    top = active ? safeTop : Math.max(safeTop, Math.min(Math.max(safeTop + 48, 60), bottom - 204)),
    room = bottom - top;
  const short = room < 460 && w > h,
    rows = o.players;
  const wings = active && w >= 400 && (w >= 1.35 * h || (w > h && room < 400));
  const gutter = wings ? Math.max(144, Math.min(216, w * 0.21)) : 0;
  const padHeight = Math.max(102, Math.min(166, room * (rows === 1 ? 0.29 : 0.225)));
  const header = menu ? Math.min(room * 0.17, 112) : Math.max(54, Math.min(66, room * 0.15));
  const footer = menu ? Math.max(198, Math.min(242, room * 0.4)) : wings ? 0 : padHeight * rows;
  const cw = g.width ?? 320,
    ch = g.height ?? 192;
  const areaH = Math.max(1, short && menu ? room : room - header - footer);
  const areaW = short && menu ? Math.min(w * 0.49, w - 228) : w - 2 * gutter;
  const scale = Math.min((areaW - (menu ? 32 : 0)) / cw, (areaH - (menu ? 20 : 0)) / ch);
  const cx = gutter + areaW / 2,
    cy = top + (short && menu ? 0 : header) + areaH / 2;
  const x = cx - (cw * scale) / 2,
    extra = g.bleed ? Math.max(0, (areaH - ch * scale) / 2 - (menu ? 10 : 0)) : 0;
  const y = cy - (ch * scale) / 2,
    fieldH = ch * scale + 2 * extra;
  layout.viewport = { left: x + inset, top: y, scale };
  if (menu) sheet(c, x - 6, y - extra - 6, cw * scale + 12, fieldH + 12, P.sheet, 20);
  c.save();
  outline(c, x, y - extra, cw * scale, fieldH, menu ? 15 : 5);
  c.clip();
  c.translate(x, y);
  c.scale(scale, scale);
  c.imageSmoothingEnabled = false;
  g.draw(c, round, menu);
  rect(c, '#f7e7ba21', 0, -extra / scale, cw, fieldH / scale);
  c.restore();
  const groupWidth = Math.min(468, w - 32);
  const popup = (width: number, height: number, mid: number) => {
    const f = app.reveal ?? 1;
    rect(c, P.veil, -inset, 0, v.width, h);
    c.save();
    c.globalAlpha = f;
    c.translate(0, (1 - f) * 7);
    sheet(c, (w - width) / 2, mid - height / 2, width, height, P.sheet, 24);
  };
  if (menu && app.codeOpen) {
    const row = Math.min(65, Math.max(45, (room - 6) / 5)),
      mid = top + room / 2,
      cell = groupWidth / 3;
    popup(groupWidth + 18, Math.min(room, 5 * row + 16), mid);
    caption(c, '练习秘籍', w / 2, mid - 2 * row, Math.min(28, row * 0.52), groupWidth);
    const input = app.codeInput.map((key) => symbols[key]);
    caption(
      c,
      [...input, ...Array(10 - input.length).fill('·')].join('  '),
      w / 2,
      mid - 1.25 * row,
      19,
      groupWidth,
      P.persimmon,
    );
    ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'KeyB', 'ArrowDown', 'KeyA'].forEach((key, i) => {
      button(
        'code:' + key,
        symbols[key],
        w / 2 + ((i % 3) - 1) * cell,
        mid + row * (Math.floor(i / 3) - 0.36),
        cell - 8,
        Math.max(44, row * 0.82),
        key.startsWith('Key') ? 'warm' : 'soft',
        23,
      );
    });
    button(
      'code-clear',
      '清空',
      w / 2 - groupWidth / 4,
      mid + 1.78 * row,
      groupWidth / 2 - 8,
      Math.max(44, row * 0.78),
    );
    button(
      'code',
      '返回选关',
      w / 2 + groupWidth / 4,
      mid + 1.78 * row,
      groupWidth / 2 - 8,
      Math.max(44, row * 0.78),
      'main',
    );
    c.restore();
  } else if (menu) {
    const mx = short ? (w + areaW) / 2 : w / 2,
      mw = short ? w - areaW - 24 : groupWidth;
    const titleY = top + (short ? room * 0.08 : header * 0.47),
      titleSize = short ? 28 : header > 91 ? 46 : 34;
    const compact = short && room < 220;
    const area = short ? Math.min(room * 0.81, 222) : footer,
      base = bottom - area;
    const border = short ? top - 3 : base - 4;
    sheet(c, mx - mw / 2 - 10, border, mw + 20, bottom - border + 4, '#fffceff2', 24);
    const titleW = Math.min(mw - 88, titleSize * g.title.length);
    caption(c, g.title, mx, titleY, titleSize, titleW);
    for (const d of [-1, 1]) sprig(c, mx + d * (titleW / 2 + 8), titleY + 1, d);
    const bh = 44,
      first = compact ? bottom - 132 : base + 30,
      last = bottom - (compact ? 29 : 32),
      optionY = last - (compact ? 52 : 57);
    button('prev', '◀', mx - mw / 2 + 27, first, 50, bh, 'soft', 16, Math.PI);
    button('next', '▶', mx + mw / 2 - 27, first, 50, bh, 'soft', 16, 0);
    caption(c, `${o.stage + 1} / ${g.stages.length}   ${g.stages[o.stage]}`, mx, first - (compact ? 10 : 0), 19, mw - 118);
    const stats = o.bonus
      ? (g.bonusLabel ?? '加成局')
      : `${book.cleared[o.stage] ? '已通关' : '未通关'}    最高分 ${book.best[o.stage]}`;
    caption(c, stats, mx, compact ? first + 10 : (first + optionY) / 2, 14, compact ? mw - 118 : mw, o.bonus ? P.persimmon : P.muted);
    const options = [['sound', `声音：${book.sound ? '开' : '关'}`]];
    if (g.duo) options.push(['duo', o.players === 2 ? '双人合作' : '单人']);
    if (g.variants) options.push(['variant', g.variants[o.variant]]);
    if (g.code) options.push(['code', '练习秘籍']);
    const size = mw / options.length;
    options.forEach(([id, label], i) =>
      button(
        id,
        label,
        mx + (i - (options.length - 1) / 2) * size,
        optionY,
        size - 6,
        bh,
        id === 'duo' && o.players === 2 ? 'warm' : 'plain',
        15,
      ),
    );
    const dailyW = app.canDaily ? mw * 0.4 : 0;
    button('start', '开始游戏', mx - dailyW / 2, last, mw - dailyW - 6, 51, 'main', 21);
    if (app.canDaily)
      button('daily', '每日三关', mx + (mw - dailyW) / 2, last, dailyW - 6, 51, 'warm', 17);
  } else if (active) {
    // Very short two-player screens need the full height of both side gutters.
    const fullWings = wings && areaH < 92 * rows;
    const hud = g.status(round),
      hudWidth = Math.min((fullWings ? areaW : w) - 80, 920),
      left = (w - hudWidth - 68) / 2,
      part = hudWidth / hud.length;
    sheet(c, left, top + 5, hudWidth, header - 10, '#fffcedf2', 24);
    for(let i=1;i<hud.length;i++)rect(c,P.line,left+part*i,top+header/2-(app.daily ? 16 : 8),1,16);
    hud.forEach((s, i) =>
      caption(
        c,
        s,
        left + part * (i + 0.5),
        top + header / 2 - (app.daily ? 8 : 0),
        16,
        part - 7,
        i === 1 && rows === 2 ? P.persimmon : P.ink,
      ),
    );
    button('pause', '暂停', left + hudWidth + 36, top + header / 2, 60, 44, 'plain');
    if (app.daily) {
      const progress = app.daily.index + 1;
      const y = top + header / 2 + 10;
      caption(c, `连闯 ${progress}/3`, left + 40, y, 12, 60);
      meter(c, left + 75, y - 4, hudWidth - 91, 8, progress / 3);
    }
    for (let p = 0; p < rows; p++) {
      const slot = wings ? (fullWings ? room : areaH) / rows : padHeight;
      const mid = bottom - slot * (rows - p - 0.5);
      const pw = Math.min(w - 12, 750),
        space = wings ? gutter : pw * 0.46;
      const unit = Math.max(44, Math.min(56, Math.floor(space / 3) - 2, Math.floor(slot / 3) - 1));
      const dx = unit + 1,
        dy = Math.min(dx, Math.floor((slot - unit) / 2) - 1);
      const px = wings ? gutter / 2 : (w - pw) / 2 + dx + unit / 2;
      const radius = dx + unit / 2, rim = Math.min(radius, slot / 2 - 2);
      layout.sticks.push({ x: px + inset, y: mid, rx: radius, ry: rim, player: p });
      const mask=app.controls.held(p), ax=Number(!!(mask&Right))-Number(!!(mask&Left)),
        ay=Number(!!(mask&Down))-Number(!!(mask&Up));
      const travel=.19/Math.max(1,Math.hypot(ax,ay));
      const tx=px+radius*travel*ax,ty=mid+Math.min(rim*travel,Math.max(0,dy-24))*ay;
      const disk=(x:number,y:number,r:number,fill:string,line:string)=>{
        c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill();c.strokeStyle=line;c.lineWidth=2;c.stroke();
      };
      c.save();c.translate(px,mid);c.scale(radius/rim,1);
      disk(0,1,rim-2,'#9acdbdf0','#fffbed');
      disk(0,0,rim*.83,'#b7ded1','#b4d9ca');c.restore();
      disk(tx,ty+2,rim*.36,'#78ae9f','#78ae9f');
      disk(tx,ty,rim*.36,p?P.honey:P.sheet,'#fffdf0');
      if(rows>1)caption(c,`${p+1}P`,tx,ty,14,30,P.ink);
      else disk(tx,ty,rim*.16,'#b0dfce','#94c9b4');
      for (const [bit, a, b, label, angle] of [
        [Left, -1, 0, '◀', Math.PI],
        [Right, 1, 0, '▶', 0],
        [Up, 0, -1, '▲', -Math.PI / 2],
        [Down, 0, 1, '▼', Math.PI / 2],
      ] as const) {
        const held = !!(app.controls.held(p) & bit);
        button(
          `pad:${p}:${bit}`,
          label,
          px + a * dx,
          mid + b * dy,
          unit,
          unit,
          held ? 'warm' : 'soft',
          18,
          angle,
        );
      }
      const buttons = g.actions?.(round) ?? g.buttons;
      const side = wings
        ? Math.min(94, gutter - 18)
        : Math.max(44, Math.min(82, Math.floor((pw - 3 * unit - 10) / buttons.length) - 5));
      // Keep a full 44px hit box even when all three keys cannot fit in one row.
      const stacked = !wings && buttons.length === 3 && pw - 2 * radius < 152;
      const arc = !wings && !stacked && buttons.length === 3 && slot >= 122;
      const secondary = Math.max(44, side * .86);
      const spacing = Math.min(70, Math.floor((slot - 3) / buttons.length));
      const cluster = wings && spacing < 46;
      buttons.forEach((s, i) => {
        const bit = [A, B, C][i],
          held = !!(app.controls.held(p) & bit);
        const reach=(w+pw)/2;
        const bx = stacked ? reach - (i ? 82 : 28)
          : arc ? reach-side/2-[0,1.06*side,1.06*side+Math.max(.9*side,secondary+2)][i] : wings
          ? w - gutter / 2 + (cluster ? (i - (buttons.length - 1) / 2) * 45 : 0)
          : (w + pw) / 2 - side / 2 - (buttons.length - i - 1) * (side + 5);
        const by = stacked ? mid + [0,-24,24][i]
          : arc ? mid + [0.25,-.55,.21][i]*Math.min(side,slot*.43) :
          mid +
          (wings
            ? cluster
              ? 0
              : (i - (buttons.length - 1) / 2) * spacing
            : (i % 2 ? -1 : 1) * side * 0.11);
        button(
          `pad:${p}:${bit}`,
          s,
          bx,
          by,
          stacked ? (i ? 44 : 54) : cluster ? 44 : arc && i>0 ? secondary : side,
          stacked ? (i ? 44 : 54) : arc ? (i ? secondary : side) : wings ? Math.max(44, spacing - 6) : Math.max(44, side * 0.87),
          held ? 'warm' : i === 0 ? 'main' : i === 1 ? 'warm' : 'plain',
          17,
        );
      });
    }
  } else {
    const pause = phase === 'paused',
      won = round.outcome === 'won';
    const mx = w / 2,
      my = top + room / 2,
      mw = Math.min(325, groupWidth - 20),
      row = Math.min(62, Math.max(46, room / 5.15));
    const compact = room < 234;
    const run = app.daily,
      title = pause ? '暂停中' : won ? (run?.last ? '三关全通！' : '过关！') : '挑战结束';
    popup(mw + 30, Math.min(room, row * 5.1), my);
    caption(c, title, mx, compact ? top + 17 : my - row * 1.92, compact ? 22 : Math.min(32, row * 0.63), mw);
    const stats = run
      ? `第 ${run.index + 1}/3 关   合计 ${run.bank + round.score}   今日最佳 ${run.best}`
      : `${g.stages[o.stage]}    ${round.score} 分`;
    caption(c, stats, mx, compact ? top + 42 : my - row * 1.08, 16, mw, P.muted);
    const retry = ['retry', run ? '从第一关重来' : pause ? '重新挑战' : '再来一次'];
    const actions = pause
      ? [['resume', '继续游戏'], retry]
      : app.canAdvance
        ? [['advance', run ? `下一关 · ${g.stages[run.route[run.index + 1]]}` : '下一关'], retry]
        : [retry];
    actions.push(['home', '返回选关']);
    actions.forEach(([id, label], i) =>
      button(
        id,
        label,
        mx,
        compact ? bottom - 27 - row * (actions.length - 1 - i) : my + row * (i - 0.05),
        mw,
        Math.max(44, row * 0.79),
        i ? 'plain' : 'main',
        17,
      ),
    );
    c.restore();
  }
  return layout;
}
