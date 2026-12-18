import { describe, it, expect } from 'vitest';
import { createGame, offer, pass, clampPrice, currentRate, type GameState } from '../src/game/engine';
import { trueWallet, type Buyer } from '../src/buyers/buyer';
import { TURNS, COST, HOLD_COST } from '../src/config';

const flat = () => new Array(TURNS + 2).fill(1.25) as number[];
const withBuyer = (s: GameState, b: Buyer, path = flat(), turn = 0): GameState => ({ ...s, buyer: b, path, turn });
const B: Buyer = { income: 600, fixed: false, bandLo: 528, bandHi: 672 };
const floor50 = (x: number) => Math.floor(x / 50) * 50;

describe('engine', () => {
  it('全ターン見送りで未売却、損益は −970.2', () => {
    let s = createGame(1);
    for (let i = 0; i < TURNS; i++) s = pass(s);
    expect(s.status).toBe('unsold');
    expect(Math.abs((s.profit ?? NaN) - -970.2)).toBeLessThan(0.01);
  });
  it('財布以下の提示で成約し、損益は 価格−3300−39.6×(turn+1)', () => {
    const s0 = withBuyer(createGame(2), B);
    const p = floor50(trueWallet(B, s0.path, 0));
    const s = offer(s0, p);
    expect(s.status).toBe('sold');
    expect(s.price).toBe(p);
    expect(Math.abs((s.profit ?? NaN) - (p - COST - HOLD_COST * 1))).toBeLessThan(1e-9);
  });
  it('財布を50万円超える提示は破談でターンが進み、保有費は1回だけ', () => {
    const s0 = withBuyer(createGame(3), B);
    const p = floor50(trueWallet(B, s0.path, 0)) + 50;
    const s = offer(s0, p);
    expect(s.status).toBe('playing');
    expect(s.turn).toBe(1);
    expect(s.holdTotal).toBeCloseTo(HOLD_COST, 9);
    expect(s.log[0]?.accepted).toBe(false);
  });
  it('成約後・終了後の操作は無視（連打対策）', () => {
    const s0 = withBuyer(createGame(4), B);
    const s1 = offer(s0, floor50(trueWallet(B, s0.path, 0)));
    const s2 = offer(offer(s1, 3000), 3000);
    const s3 = pass(s2);
    for (const k of ['holdTotal', 'profit', 'price', 'turn', 'status'] as const) expect(s3[k]).toBe(s1[k]);
    expect(s3.log.length).toBe(s1.log.length);
  });
  it('clampPrice', () => {
    expect(clampPrice(1)).toBe(2000);
    expect(clampPrice(9999)).toBe(6000);
    expect(clampPrice(3374)).toBe(3350);
    expect(clampPrice(NaN)).toBe(2000);
    expect(clampPrice(3375.5) % 50).toBe(0);
  });
  it('提示価格は丸められる（範囲外でも）', () => {
    const s = offer(withBuyer(createGame(5), B), 99999);
    expect(s.log[0]?.offered).toBe(6000);
  });
  it('12ターン目の判定は path[11]（judgeIndex(11)）', () => {
    const path = flat(); path[12] = 5;
    const s = offer(withBuyer(createGame(6), B, path, TURNS - 1), 3600);
    expect(s.status).toBe('sold');
  });
  it('12ターン目で破談なら未売却で終わる', () => {
    const s = offer(withBuyer(createGame(7), B, flat(), TURNS - 1), 6000);
    expect(s.status).toBe('unsold');
    expect(s.profit).not.toBeNull();
  });
  it('currentRate は買主の種類に応じた shown を返す', () => {
    const s = withBuyer(createGame(8), { ...B, fixed: true });
    const r = currentRate(s);
    expect(r.shown).toBe(r.fixed);
    expect(currentRate(withBuyer(s, B)).shown).toBe(r.variable);
  });
});
