import { describe, it, expect } from 'vitest';
import { draw, type UI } from '../src/render/draw';
import { computeLayout } from '../src/ui/layout';
import { createGame } from '../src/game/engine';
import { reviewNotice } from '../src/share/card';
import { canAct } from '../src/game/flow';
import type { Screen } from '../src/types';

// roundRect を持たない古いブラウザの ctx を模した偽物（その他の描画関数は何もしない）
const oldCtx = (): CanvasRenderingContext2D => new Proxy({}, {
  get: (_t, k) => (k === 'roundRect' ? undefined : k === 'measureText' ? () => ({ width: 10 }) : () => undefined),
  set: () => true,
}) as unknown as CanvasRenderingContext2D;

describe('レビュー指摘の修正（I-1〜I-3）', () => {
  it('I-2: roundRect が無い ctx でも、どの画面でも描画が例外を出さない', () => {
    for (const screen of ['title', 'play', 'result'] as Screen[]) {
      const ui: UI = { screen, w: 360, h: 640, price: 3600, best: null, notice: 'x', message: null, resultLines: ['a'] };
      expect(() => draw(oldCtx(), createGame(1), computeLayout(360, 640), ui)).not.toThrow();
    }
  });
  it('I-3: 審査の説明は終盤の実際の先読み幅に合わせる', () => {
    expect(reviewNotice(0)).toContain('2か月先');
    expect(reviewNotice(9)).toContain('2か月先');
    expect(reviewNotice(10)).toContain('1か月先');
    expect(reviewNotice(11)).toContain('今の金利');
  });
  it('I-1: 受付停止の時間内は操作を受け付けない', () => {
    expect(canAct(1000, 1400)).toBe(false);
    expect(canAct(1400, 1400)).toBe(true);
    expect(canAct(2000, 1400)).toBe(true);
  });
});
