import { describe, it, expect } from 'vitest';
import { computeLayout, sliderToPrice, priceToSliderX, hit } from '../src/ui/layout';
import type { Rect } from '../src/types';

const inside = (r: Rect, w: number, h: number) => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h && r.w > 0 && r.h > 0;
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('computeLayout', () => {
  for (const [w, h] of [[360, 640], [1280, 720], [640, 360], [320, 480], [900, 900]] as const) {
    it(`${w}x${h}：全 Rect が画面内で、互いに重ならない`, () => {
      const L = computeLayout(w, h);
      const rs = [L.chart, L.card, L.slider, L.offerBtn, L.passBtn];
      for (const r of rs) expect(inside(r, w, h)).toBe(true);
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) expect(overlap(rs[i]!, rs[j]!)).toBe(false);
    });
  }
});

describe('スライダー', () => {
  const slider: Rect = { x: 40, y: 500, w: 280, h: 40 };
  it('左端2,000・右端6,000・範囲外でも範囲内', () => {
    expect(sliderToPrice(slider.x, slider)).toBe(2000);
    expect(sliderToPrice(slider.x + slider.w, slider)).toBe(6000);
    expect(sliderToPrice(-500, slider)).toBe(2000);
    expect(sliderToPrice(99999, slider)).toBe(6000);
    expect(sliderToPrice(NaN, slider)).toBe(2000);
  });
  it('中間は50の倍数、往復の誤差は幅÷81以内', () => {
    for (let x = slider.x; x <= slider.x + slider.w; x += 3.7) {
      const p = sliderToPrice(x, slider);
      expect(p % 50).toBe(0);
      expect(Math.abs(priceToSliderX(p, slider) - x)).toBeLessThanOrEqual(slider.w / 81);
    }
  });
  it('hit', () => {
    expect(hit(slider, 100, 510)).toBe(true);
    expect(hit(slider, 10, 510)).toBe(false);
  });
});
