import { describe, it, expect } from 'vitest';
import { wallet, annuityFactor } from '../src/finance/wallet';

describe('wallet（09/30調査の表）', () => {
  it('年収600万円・0.85% → 3,632万円（±1）', () => { expect(Math.abs(wallet(600, 0.85) - 3632)).toBeLessThanOrEqual(1); });
  it('年収600万円・1.85% → 3,090万円（±1）', () => { expect(Math.abs(wallet(600, 1.85) - 3090)).toBeLessThanOrEqual(1); });
  it('年収600万円・3.46% → 2,433万円（±1）', () => { expect(Math.abs(wallet(600, 3.46) - 2433)).toBeLessThanOrEqual(1); });
  it('比率 C/A=0.851, D/A=0.670', () => {
    expect(Math.abs(wallet(600, 1.85) / wallet(600, 0.85) - 0.851)).toBeLessThanOrEqual(0.002);
    expect(Math.abs(wallet(600, 3.46) / wallet(600, 0.85) - 0.670)).toBeLessThanOrEqual(0.002);
  });
  it('金利0でも有限の正の数（Review Focus 1）', () => {
    const w = wallet(600, 0);
    expect(Number.isFinite(w)).toBe(true);
    expect(w).toBeGreaterThan(0);
    expect(annuityFactor(0)).toBe(420);
  });
});
