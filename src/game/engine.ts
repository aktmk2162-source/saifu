import { TURNS, COST, HOLD_COST, DEALER_RATE, PRICE_MIN, PRICE_MAX, PRICE_STEP } from '../config';
import type { TurnLog } from '../types';
import { makeRng } from '../rng';
import { makePolicyPath, variableRate, fixedRate, type Scenario } from '../rates/path';
import { makeBuyer, trueWallet, type Buyer } from '../buyers/buyer';

export interface GameState {
  seed: number; turn: number; path: number[]; buyer: Buyer; r: () => number;
  holdTotal: number; status: 'playing' | 'sold' | 'unsold';
  price: number | null; profit: number | null; log: TurnLog[];
}

const SCENARIOS: Scenario[] = ['rise', 'peak', 'fall'];

export function createGame(seed: number): GameState {
  const r = makeRng(seed);
  const sc = SCENARIOS[Math.min(2, Math.floor(r() * 3))] ?? 'rise';
  const path = makePolicyPath(sc, r);
  return { seed, turn: 0, path, buyer: makeBuyer(r), r, holdTotal: 0, status: 'playing', price: null, profit: null, log: [] };
}

/** 2,000〜6,000万円・50万円刻みに丸める。 */
export function clampPrice(p: number): number {
  if (!Number.isFinite(p)) return PRICE_MIN;
  const q = Math.round(p / PRICE_STEP) * PRICE_STEP;
  return Math.min(PRICE_MAX, Math.max(PRICE_MIN, q));
}

export function currentRate(s: GameState): { variable: number; fixed: number; shown: number } {
  const variable = variableRate(s.path, s.turn);
  const fixed = fixedRate(s.path, s.turn);
  return { variable, fixed, shown: s.buyer.fixed ? fixed : variable };
}

function step(s: GameState, offered: number | null): GameState {
  if (s.status !== 'playing') return s; // 連打・終了後の操作は無視
  const w = trueWallet(s.buyer, s.path, s.turn);
  const holdTotal = s.holdTotal + HOLD_COST;
  const accepted = offered !== null && offered <= w;
  const log = [...s.log, { turn: s.turn, offered, wallet: w, accepted }];
  if (accepted && offered !== null) {
    return { ...s, holdTotal, status: 'sold', price: offered, profit: offered - COST - holdTotal, log };
  }
  const turn = s.turn + 1;
  if (turn >= TURNS) {
    return { ...s, turn, holdTotal, status: 'unsold', profit: COST * DEALER_RATE - COST - holdTotal, log };
  }
  return { ...s, turn, holdTotal, buyer: makeBuyer(s.r), log };
}

export function offer(s: GameState, price: number): GameState { return step(s, clampPrice(price)); }
export function pass(s: GameState): GameState { return step(s, null); }
