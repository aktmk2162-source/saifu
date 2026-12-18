import { describe, it, expect } from 'vitest';
import { resultText, readRatio, titleNotice } from '../src/share/card';
import type { TurnLog } from '../src/types';

describe('結果の文面', () => {
  it('readRatio：成約1回で 提示÷財布、成約なしは null', () => {
    const log: TurnLog[] = [{ turn: 0, offered: null, wallet: 3000, accepted: false }, { turn: 1, offered: 3000, wallet: 3200, accepted: true }];
    expect(readRatio(log)).toBeCloseTo(3000 / 3200, 12);
    expect(readRatio(log.slice(0, 1))).toBeNull();
    expect(readRatio([])).toBeNull();
  });
  it('resultText に符号つき損益（万円）が入り、個人名・URL・メールを含まない', () => {
    for (const [p, r] of [[123.4, 0.93], [-970.2, null], [0, 1]] as const) {
      const t = resultText(p, r);
      expect(t).toContain('万円');
      expect(t).toMatch(/[+−]/);
      expect(t).not.toMatch(/https?:|@|\.com|\.jp/);
    }
    expect(resultText(-970.2, null)).toContain('−970');
    expect(resultText(123.4, 0.93)).toContain('+123');
  });
  it('titleNotice に「架空」と「予測」', () => { expect(titleNotice).toContain('架空'); expect(titleNotice).toContain('予測'); });
});
