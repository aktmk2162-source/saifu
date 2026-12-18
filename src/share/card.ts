import { JUDGE_LAG, TURNS } from '../config';
import type { TurnLog } from '../types';

export const titleNotice = '架空の設定です。実際の金利・価格・成約を予測するものではありません';

const sgn = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(Math.round(x)).toLocaleString('ja-JP')}万円`;

/** 成約した買主の「提示価格÷真の財布」。成約なしは null。 */
export function readRatio(log: TurnLog[]): number | null {
  const e = log.find((l) => l.accepted && l.offered !== null);
  return e && e.offered !== null && e.wallet > 0 ? e.offered / e.wallet : null;
}

export function resultText(profit: number, ratio: number | null): string {
  const read = ratio === null ? '財布の読み：成約なし' : `財布の読み：提示は上限の${Math.round(ratio * 100)}％`;
  return `損益 ${sgn(profit)}\n${read}\n（架空の設定のゲームです）`;
}

/** 審査の金利が何ターン先かを、判定（judgeIndex）と同じ規則で説明します。 */
export function reviewNotice(turn: number): string {
  const ahead = Math.min(turn + JUDGE_LAG, TURNS - 1) - turn;
  if (ahead >= 2) return `審査は${ahead}か月先の金利で行われます`;
  if (ahead === 1) return '審査は1か月先の金利で行われます';
  return '審査は今の金利で行われます';
}
