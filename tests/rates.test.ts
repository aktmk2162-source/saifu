import { describe, it, expect } from 'vitest';
import { makeRng, gauss } from '../src/rng';
import { makePolicyPath, variableRate, fixedRate, judgeIndex, type Scenario } from '../src/rates/path';
import { TURNS } from '../src/config';

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const avgAt = (s: Scenario, idx: number, n = 10000) => {
  const r = makeRng(7);
  const v: number[] = [];
  for (let i = 0; i < n; i++) v.push(makePolicyPath(s, r)[idx]!);
  return mean(v);
};

describe('政策金利の道筋', () => {
  it('同じ seed なら同じ道筋', () => {
    expect(makePolicyPath('peak', makeRng(5))).toEqual(makePolicyPath('peak', makeRng(5)));
  });
  it('長さは TURNS+2、先頭は 1.25', () => {
    const p = makePolicyPath('rise', makeRng(1));
    expect(p.length).toBe(TURNS + 2);
    expect(p[0]).toBe(1.25);
  });
  it('金利が下がり続ける極端な乱数でも全項 ≥ 0.5', () => {
    const lowRng = () => 1e-12; // gauss が大きな負を返す
    const p = makePolicyPath('fall', lowRng);
    for (const x of p) expect(x).toBeGreaterThanOrEqual(0.5);
    for (const s of ['rise', 'peak', 'fall'] as Scenario[]) {
      const r = makeRng(3);
      for (let i = 0; i < 2000; i++) for (const x of makePolicyPath(s, r)) expect(x).toBeGreaterThanOrEqual(0.5);
    }
  });
  it('平均：rise の12ターン目、fall の7ターン目（下限に当たらない範囲）', () => {
    expect(Math.abs(avgAt('rise', 12) - (1.25 + 0.30 * 12))).toBeLessThan(0.1);
    expect(Math.abs(avgAt('fall', 7) - (1.25 + 0.30 * 3 - 0.225 * 4))).toBeLessThan(0.1);
  });
  it('gauss は有限', () => {
    const r = makeRng(9);
    for (let i = 0; i < 1000; i++) expect(Number.isFinite(gauss(r))).toBe(true);
    expect(Number.isFinite(gauss(() => 0))).toBe(true);
  });
  it('変動・固定の金利と判定の添字', () => {
    const flat = new Array(TURNS + 2).fill(1.25);
    expect(variableRate(flat, 0)).toBeCloseTo(0.85, 12);
    expect(fixedRate(flat, 0)).toBeCloseTo(3.46, 12);
    expect(judgeIndex(0)).toBe(2);
    expect(judgeIndex(9)).toBe(11);
    expect(judgeIndex(11)).toBe(11);
  });
});
