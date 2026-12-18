import { INCOME_MEDIAN, INCOME_SIGMA, FIXED_SHARE, BAND } from '../config';
import { gauss } from '../rng';
import { wallet } from '../finance/wallet';
import { fixedRate, variableRate, judgeIndex } from '../rates/path';

export interface Buyer { income: number; fixed: boolean; bandLo: number; bandHi: number }

/** 年収は対数正規。帯は中央±12%で、真の年収は帯の中で一様に位置する。 */
export function makeBuyer(r: () => number): Buyer {
  const income = INCOME_MEDIAN * Math.exp(INCOME_SIGMA * gauss(r));
  const fixed = r() < FIXED_SHARE;
  const u = r();
  const c = income / ((1 - BAND) + 2 * BAND * u); // income = c(0.88+0.24u)
  return { income, fixed, bandLo: c * (1 - BAND), bandHi: c * (1 + BAND) };
}

/** 審査の金利（次ターンの政策金利）で出した本当の財布（万円）。 */
export function trueWallet(b: Buyer, path: number[], t: number): number {
  const i = judgeIndex(t);
  return wallet(b.income, b.fixed ? fixedRate(path, i) : variableRate(path, i));
}
