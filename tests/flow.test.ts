import { describe, it, expect } from 'vitest';
import { nextScreen } from '../src/game/flow';

describe('画面遷移', () => {
  it('title → play → result → title', () => {
    expect(nextScreen('title', 'start')).toBe('play');
    expect(nextScreen('play', 'ended')).toBe('result');
    expect(nextScreen('result', 'again')).toBe('title');
  });
  it('それ以外のイベントは無視される', () => {
    expect(nextScreen('play', 'start')).toBe('play');
    expect(nextScreen('play', 'again')).toBe('play');
    expect(nextScreen('title', 'ended')).toBe('title');
    expect(nextScreen('result', 'start')).toBe('result');
  });
});
