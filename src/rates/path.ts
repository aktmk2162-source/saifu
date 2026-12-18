import { TURNS, JUDGE_LAG, POLICY_START, POLICY_BASE, POLICY_FLOOR, POLICY_NOISE, VARIABLE_BASE, FIXED_BASE, FIXED_BETA } from '../config';
import { gauss } from '../rng';

export type Scenario = 'rise' | 'peak' | 'fall';

function drift(s: Scenario, t: number): number {
  if (s === 'rise') return 0.30;
  if (s === 'peak') return t < 5 ? 0.375 : t < 8 ? 0 : -0.05;
  return t < 3 ? 0.30 : -0.225;
}

/** 政策金利の道筋（長さ TURNS+2、[0]=1.25、各項 ≥ 0.5）。 */
export function makePolicyPath(s: Scenario, r: () => number): number[] {
  const p: number[] = [POLICY_START];
  for (let t = 0; t < TURNS + 1; t++) {
    const prev = p[t] ?? POLICY_START;
    p.push(Math.max(POLICY_FLOOR, prev + drift(s, t) + POLICY_NOISE * gauss(r)));
  }
  return p;
}

const at = (path: number[], t: number): number => path[t] ?? path[path.length - 1] ?? POLICY_START;
export function variableRate(path: number[], t: number): number { return VARIABLE_BASE + (at(path, t) - POLICY_BASE); }
export function fixedRate(path: number[], t: number): number { return FIXED_BASE + FIXED_BETA * (at(path, t) - POLICY_BASE); }
/** 審査は JUDGE_LAG ターン先の政策金利。最終ターンは当ターンの金利。 */
export function judgeIndex(t: number): number { return Math.min(t + JUDGE_LAG, TURNS - 1); }
