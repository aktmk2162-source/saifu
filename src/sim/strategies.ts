// 自動操作。受け入れ条件の測定にだけ使います（画面は使いません）。
import { judgeIndex } from '../rates/path';
import { wallet } from '../finance/wallet';
import { createGame, offer, pass, currentRate, type GameState } from '../game/engine';

export type Strategy = (s: GameState) => number | null;

export function runStrategy(strategy: Strategy, seeds: number[]): { mean: number; unsoldRate: number } {
  let sum = 0; let unsold = 0;
  for (const seed of seeds) {
    let s = createGame(seed);
    while (s.status === 'playing') {
      const p = strategy(s);
      s = p === null ? pass(s) : offer(s, p);
    }
    sum += s.profit ?? 0;
    if (s.status === 'unsold') unsold++;
  }
  return { mean: sum / seeds.length, unsoldRate: unsold / seeds.length };
}

export const passAll: Strategy = () => null;

const floor50 = (x: number) => Math.floor(x / 50) * 50;

/** どの客にも、年収帯の下限で計算した財布（今の金利）で提示する。 */
export const sellFirstLow: Strategy = (s) => floor50(wallet(s.buyer.bandLo, currentRate(s).shown));

export function waitAndRead(opts: { threshold: number; margin: number; lookAhead: boolean }): Strategy {
  return (s) => {
    const income = (s.buyer.bandLo + s.buyer.bandHi) / 2;
    let rate = currentRate(s).shown;
    const horizon = judgeIndex(s.turn) - s.turn; // 審査の金利までの先読みターン数
    if (opts.lookAhead && s.turn > 0 && horizon > 0) {
      const k = Math.min(3, s.turn);
      const slope = ((s.path[s.turn] ?? 0) - (s.path[s.turn - k] ?? 0)) / k;
      rate += (s.buyer.fixed ? 0.5 : 1) * slope * horizon;
    }
    const c = wallet(income, rate);
    return c >= opts.threshold ? c * (1 - opts.margin) : null;
  };
}
