// 財布の式の唯一の定義。画面・判定・テスト・自動操作はここを呼びます。
import { BURDEN, MONTHS } from '../config';

/** 35年・月利・元利均等の現価率。ratePct は年利（%）。 */
export function annuityFactor(ratePct: number): number {
  const i = ratePct / 100 / 12;
  if (i <= 1e-9) return MONTHS;
  return (1 - Math.pow(1 + i, -MONTHS)) / i;
}

/** 借入余力（万円）＝ 負担率 × 年収 ÷ 12 × 現価率。 */
export function wallet(incomeMan: number, ratePct: number): number {
  return (BURDEN * incomeMan / 12) * annuityFactor(ratePct);
}
