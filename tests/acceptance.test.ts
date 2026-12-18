import { describe, it, expect } from 'vitest';
import { runStrategy, passAll, sellFirstLow, waitAndRead } from '../src/sim/strategies';
import { TURNS, TURN_SECONDS } from '../src/config';

const seeds = Array.from({ length: 40000 }, (_, i) => i);

describe('受け入れ条件（設計書 第9節）', () => {
  it('(1) 見送りのみ < 最初の客に売る < 読んで待つ（各差 165万円以上）', () => {
    const a = runStrategy(passAll, seeds).mean;
    const b = runStrategy(sellFirstLow, seeds).mean;
    const c = runStrategy(waitAndRead({ threshold: 3900, margin: 0.05, lookAhead: true }), seeds).mean;
    console.log('mean', { passAll: a, sellFirstLow: b, waitAndRead: c });
    expect(b - a).toBeGreaterThanOrEqual(165);
    expect(c - b).toBeGreaterThanOrEqual(165);
  }, 120000);
  it('(2) 審査の金利を先読みする方が、どの余裕でも平均で上回る', () => {
    for (const margin of [0, 0.05, 0.10]) {
      const on = runStrategy(waitAndRead({ threshold: 3900, margin, lookAhead: true }), seeds).mean;
      const off = runStrategy(waitAndRead({ threshold: 3900, margin, lookAhead: false }), seeds).mean;
      console.log('margin', margin, { on, off, gain: on - off });
      expect(on).toBeGreaterThan(off);
    }
  }, 120000);
  it('(3) 1ゲームの所要は60〜90秒', () => {
    const x = TURNS * TURN_SECONDS;
    expect(x).toBeGreaterThanOrEqual(60);
    expect(x).toBeLessThanOrEqual(90);
  });
});
