import { describe, it, expect } from 'vitest';
import { makeRng } from '../src/rng';
import { makeBuyer, trueWallet, type Buyer } from '../src/buyers/buyer';
import { TURNS } from '../src/config';

describe('買主の生成', () => {
  const r = makeRng(11);
  const bs: Buyer[] = [];
  for (let i = 0; i < 10000; i++) bs.push(makeBuyer(r));
  it('真の年収は帯の中', () => { for (const b of bs) { expect(b.bandLo).toBeLessThanOrEqual(b.income); expect(b.income).toBeLessThanOrEqual(b.bandHi); } });
  it('帯は中央の±12%', () => { for (const b of bs) expect(Math.abs((b.bandHi - b.bandLo) / (b.bandHi + b.bandLo) - 0.12)).toBeLessThan(1e-9); });
  it('帯内の位置が一様', () => {
    const below = bs.filter((b) => b.income < (b.bandLo + b.bandHi) / 2).length / bs.length;
    expect(Math.abs(below - 0.5)).toBeLessThan(0.03);
  });
  it('固定の割合は25%', () => { expect(Math.abs(bs.filter((b) => b.fixed).length / bs.length - 0.25)).toBeLessThan(0.02); });
  it('金利一定なら固定の財布は変動の0.670倍', () => {
    const flat = new Array(TURNS + 2).fill(1.25);
    const b: Buyer = { income: 600, fixed: false, bandLo: 528, bandHi: 672 };
    const ratio = trueWallet({ ...b, fixed: true }, flat, 3) / trueWallet(b, flat, 3);
    expect(Math.abs(ratio - 0.670)).toBeLessThanOrEqual(0.002);
  });
});
