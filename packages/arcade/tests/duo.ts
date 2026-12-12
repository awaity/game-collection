import assert from 'node:assert/strict';
import { A, B, Controllers, Down, Left, Right } from '../src/input';
import type { Arena, Kid } from '../src/arena';
import type { Round } from '../src/types';

// Keep the same button edges as two actual controllers, including held actions.
export function duo(round: Round) {
  const pads = new Controllers();
  const actions = [0, 0];
  return {
    step(first: number, second: number) {
      pads.set(0, 0, first);
      pads.set(1, 1, second);
      const input = [pads.read(0), pads.read(1)];
      input.forEach((pad, i) => { if (pad.pressed & A) actions[i]++; });
      round.step(input);
    },
    check(lives: number[]) {
      assert.equal(round.outcome, 'won');
      assert.ok(round.score > 0);
      assert.deepEqual(actions.map(count => count > 0), [true, true], 'both players acted');
      assert.deepEqual(lives.map(count => count > 0), [true, true], 'both players survived');
    },
  };
}

export function clearArena(round: Arena, floating: boolean) {
  const team = duo(round);
  function chase(p: Kid, i: number) {
    const target = round.foes[i % round.foes.length];
    const drop = p.y < target.y - 22;
    const below = p.x > target.home.x && p.x < target.home.x + target.home.w;
    const jump = p.grounded && (drop || p.y > target.y + 20 && (floating || below));
    return A | (p.x < target.x ? Right : Left) | (drop ? Down : 0) | (jump ? B : 0);
  }
  for (let t = 0; t < 9000 && round.outcome === 'playing'; t++) {
    team.step(chase(round.kids[0], 0), chase(round.kids[1], 1));
  }
  team.check(round.kids.map(p => p.lives));
}
