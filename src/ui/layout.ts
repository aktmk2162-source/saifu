import type { Rect } from '../types';
import { PRICE_MIN, PRICE_MAX } from '../config';
import { clampPrice } from '../game/engine';

export interface Layout { chart: Rect; card: Rect; slider: Rect; offerBtn: Rect; passBtn: Rect }

/** 縦長・横長の両方に対応した配置（css ピクセル）。 */
export function computeLayout(w: number, h: number): Layout {
  const m = Math.max(8, Math.min(w, h) * 0.04);
  if (h >= w) {
    const cw = w - 2 * m;
    const bw = (cw - m) / 2;
    return {
      chart: { x: m, y: h * 0.10, w: cw, h: h * 0.22 },
      card: { x: m, y: h * 0.34, w: cw, h: h * 0.24 },
      slider: { x: m * 2, y: h * 0.66, w: w - 4 * m, h: h * 0.07 },
      offerBtn: { x: m, y: h * 0.80, w: bw, h: h * 0.12 },
      passBtn: { x: m * 2 + bw, y: h * 0.80, w: bw, h: h * 0.12 },
    };
  }
  const lw = w * 0.5 - 1.5 * m;
  const rx = w * 0.5 + 0.5 * m;
  const bw = (lw - m) / 2;
  return {
    chart: { x: m, y: h * 0.14, w: lw, h: h * 0.72 },
    card: { x: rx, y: h * 0.14, w: lw, h: h * 0.34 },
    slider: { x: rx + m, y: h * 0.56, w: lw - 2 * m, h: h * 0.08 },
    offerBtn: { x: rx, y: h * 0.70, w: bw, h: h * 0.16 },
    passBtn: { x: rx + bw + m, y: h * 0.70, w: bw, h: h * 0.16 },
  };
}

export function sliderToPrice(x: number, slider: Rect): number {
  const t = Number.isFinite(x) ? Math.min(1, Math.max(0, (x - slider.x) / slider.w)) : 0;
  return clampPrice(PRICE_MIN + t * (PRICE_MAX - PRICE_MIN));
}

export function priceToSliderX(p: number, slider: Rect): number {
  return slider.x + ((clampPrice(p) - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * slider.w;
}

export function hit(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
