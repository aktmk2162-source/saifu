import { describe, it, expect } from 'vitest';
import { loadBest, saveBest } from '../src/storage/best';

const mem = (): Storage => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: (k) => { m.delete(k); }, clear: () => m.clear(), key: () => null, length: 0 } as Storage;
};
const broken = (): Storage => ({ getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } } as unknown as Storage);

describe('ベスト記録', () => {
  it('保存した値を読み戻せる', () => { const s = mem(); expect(loadBest(s)).toBeNull(); saveBest(120.5, s); expect(loadBest(s)).toBe(120.5); });
  it('より低い値では上書きしない', () => { const s = mem(); saveBest(500, s); saveBest(100, s); expect(loadBest(s)).toBe(500); });
  it('Storage が例外を投げても null・例外なし（Review Focus 4）', () => {
    const s = broken();
    expect(loadBest(s)).toBeNull();
    expect(() => saveBest(1, s)).not.toThrow();
  });
  it('壊れた値は null', () => { const s = mem(); s.setItem('saifu.best', 'abc'); expect(loadBest(s)).toBeNull(); });
  it('storage 省略（node には localStorage がない）でも落ちない', () => { expect(() => loadBest()).not.toThrow(); expect(() => saveBest(1)).not.toThrow(); });
});
