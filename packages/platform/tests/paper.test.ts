import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitTouches } from '../src/paper';

for (const scale of [1, 375 / 420, 390 / 620]) {
  test(`paper touch bounds retain 44 CSS pixels at ${scale}`, () => {
    const min = 44 / scale;
    const bounds = { x: 12, y: 38, w: 375 / scale - 24, h: 667 / scale - 72 };
    const boxes = [
      { x: 5, y: 2, w: 28, h: 28 },
      { x: min - 5, y: 8, w: 34, h: 30 },
      { x: 4, y: min + 18, w: 42, h: 35 },
      { x: bounds.w, y: bounds.h + 40, w: 28, h: 31 },
    ];
    fitTouches(boxes, bounds, min);
    for (const [i, b] of boxes.entries()) {
      assert.ok(b.w >= min && b.h >= min);
      assert.ok(
        b.x >= bounds.x &&
          b.y >= bounds.y &&
          b.x + b.w <= bounds.x + bounds.w &&
          b.y + b.h <= bounds.y + bounds.h,
      );
      for (const a of boxes.slice(i + 1))
        assert.ok(
          a.x + 0.001 >= b.x + b.w ||
            b.x + 0.001 >= a.x + a.w ||
            a.y + 0.001 >= b.y + b.h ||
            b.y + 0.001 >= a.y + a.h,
        );
    }
    const stable = structuredClone(boxes);
    fitTouches(boxes, bounds, min);
    assert.deepEqual(boxes, stable);
  });
}
