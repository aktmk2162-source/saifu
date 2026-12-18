import type { Screen } from '../types';

export type Ev = 'start' | 'ended' | 'again';

/** 画面遷移（純関数）。想定外のイベントは無視します。 */
export function nextScreen(cur: Screen, ev: Ev): Screen {
  if (cur === 'title' && ev === 'start') return 'play';
  if (cur === 'play' && ev === 'ended') return 'result';
  if (cur === 'result' && ev === 'again') return 'title';
  return cur;
}

/** 連打・ダブルタップ対策。lockUntil（ms）より前の操作は受け付けません。 */
export function canAct(now: number, lockUntil: number): boolean { return now >= lockUntil; }
