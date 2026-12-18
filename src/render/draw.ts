// 描画。状態を受け取って出すだけで、何も変更しません。
import type { Rect, Screen } from '../types';
import { TURNS, COST, HOLD_COST, PRICE_MIN, PRICE_MAX } from '../config';
import type { GameState } from '../game/engine';
import { currentRate } from '../game/engine';
import type { Layout } from '../ui/layout';
import { priceToSliderX } from '../ui/layout';
import { reviewNotice } from '../share/card';

export interface UI {
  screen: Screen;
  w: number; h: number;
  price: number;            // スライダーの提示価格
  best: number | null;      // ベスト損益
  notice: string;           // タイトルの断り書き
  message: string | null;   // 直前の結果（破談・見送り）
  resultLines: string[];    // 結果画面の文面
}

const C = { bg: '#1d2b24', panel: '#27392f', line: '#3d5547', text: '#f1ede2', sub: '#a9b8ad', accent: '#e8b84a', ok: '#7ad08a', ng: '#e87a6a' };
const FONT = '"Hiragino Sans","Yu Gothic","Meiryo",sans-serif';
const font = (px: number, bold = false) => `${bold ? 'bold ' : ''}${Math.round(px)}px ${FONT}`;
const man = (x: number) => `${Math.round(x).toLocaleString('ja-JP')}万円`;
const sgn = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(Math.round(x)).toLocaleString('ja-JP')}万円`;

function panel(ctx: CanvasRenderingContext2D, r: Rect, fill = C.panel): void {
  ctx.fillStyle = fill;
  if (typeof ctx.roundRect === "function") { ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill(); }
  else ctx.fillRect(r.x, r.y, r.w, r.h); // 古いブラウザ向け
}

function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, color = C.text, align: CanvasTextAlign = 'left', bold = false): void {
  ctx.font = font(px, bold);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function button(ctx: CanvasRenderingContext2D, r: Rect, label: string, fill: string, fg: string): void {
  panel(ctx, r, fill);
  text(ctx, label, r.x + r.w / 2, r.y + r.h / 2, Math.min(r.h * 0.4, r.w * 0.2), fg, 'center', true);
}

export function draw(ctx: CanvasRenderingContext2D, s: GameState, L: Layout, ui: UI): void {
  ctx.clearRect(0, 0, ui.w, ui.h);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, ui.w, ui.h);
  if (ui.screen === 'title') return drawTitle(ctx, ui);
  if (ui.screen === 'result') return drawResult(ctx, s, ui);
  drawPlay(ctx, s, L, ui);
}

function drawTitle(ctx: CanvasRenderingContext2D, ui: UI): void {
  const cx = ui.w / 2;
  const u = Math.min(ui.w, ui.h);
  text(ctx, 'SAIFU', cx, ui.h * 0.26, u * 0.16, C.accent, 'center', true);
  text(ctx, '買主の財布を読む', cx, ui.h * 0.38, u * 0.06, C.text, 'center');
  text(ctx, '客の年収と金利から、払える上限を読んで値をつけます', cx, ui.h * 0.47, u * 0.035, C.sub, 'center');
  text(ctx, '12ターン・約84秒', cx, ui.h * 0.52, u * 0.035, C.sub, 'center');
  button(ctx, { x: cx - u * 0.3, y: ui.h * 0.60, w: u * 0.6, h: u * 0.14 }, 'はじめる', C.accent, C.bg);
  if (ui.best !== null) text(ctx, `ベスト ${sgn(ui.best)}`, cx, ui.h * 0.80, u * 0.04, C.text, 'center');
  text(ctx, ui.notice, cx, ui.h * 0.92, Math.min(u * 0.03, ui.w / (ui.notice.length * 1.05)), C.sub, 'center');
}

function drawResult(ctx: CanvasRenderingContext2D, s: GameState, ui: UI): void {
  const cx = ui.w / 2;
  const u = Math.min(ui.w, ui.h);
  const p = s.profit ?? 0;
  text(ctx, s.status === 'sold' ? '成約' : '未売却（業者買取）', cx, ui.h * 0.18, u * 0.07, C.text, 'center', true);
  text(ctx, sgn(p), cx, ui.h * 0.32, u * 0.14, p >= 0 ? C.ok : C.ng, 'center', true);
  ui.resultLines.forEach((line, i) => text(ctx, line, cx, ui.h * (0.46 + i * 0.07), u * 0.04, C.text, 'center'));
  button(ctx, { x: cx - u * 0.3, y: ui.h * 0.72, w: u * 0.6, h: u * 0.14 }, 'もう一度', C.accent, C.bg);
}

function drawChart(ctx: CanvasRenderingContext2D, s: GameState, r: Rect): void {
  panel(ctx, r);
  const known = s.path.slice(0, Math.min(s.turn, TURNS) + 1);
  const lo = 0.5, hi = Math.max(3, Math.ceil(Math.max(...known) + 0.5));
  const px = (i: number) => r.x + 12 + (i / TURNS) * (r.w - 24);
  const py = (v: number) => r.y + r.h - 22 - ((v - lo) / (hi - lo)) * (r.h - 44);
  ctx.strokeStyle = C.line; ctx.lineWidth = 1;
  for (let v = 1; v <= hi; v++) { ctx.beginPath(); ctx.moveTo(r.x + 8, py(v)); ctx.lineTo(r.x + r.w - 8, py(v)); ctx.stroke(); }
  text(ctx, '政策金利（％）', r.x + 12, r.y + 12, Math.min(14, r.h * 0.11), C.sub);
  ctx.strokeStyle = C.accent; ctx.lineWidth = 2.5; ctx.beginPath();
  known.forEach((v, i) => (i === 0 ? ctx.moveTo(px(i), py(v)) : ctx.lineTo(px(i), py(v))));
  ctx.stroke();
  const last = known.length - 1;
  ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(px(last), py(known[last] ?? 1.25), 5, 0, Math.PI * 2); ctx.fill();
  text(ctx, (known[last] ?? 0).toFixed(2), r.x + r.w - 12, r.y + 12, Math.min(14, r.h * 0.11), C.text, 'right', true);
}

function drawPlay(ctx: CanvasRenderingContext2D, s: GameState, L: Layout, ui: UI): void {
  const u = Math.min(ui.w, ui.h);
  const top = Math.max(14, ui.h * 0.05);
  text(ctx, `ターン ${Math.min(s.turn + 1, TURNS)} / ${TURNS}`, L.chart.x, top, u * 0.04, C.text, 'left', true);
  text(ctx, `保有費 累計 −${s.holdTotal.toFixed(1)}万円`, L.card.x + L.card.w, top, u * 0.032, C.sub, 'right');
  drawChart(ctx, s, L.chart);

  const b = s.buyer, rate = currentRate(s);
  panel(ctx, L.card);
  const cx = L.card.x + 14, fs = Math.min(L.card.h * 0.14, u * 0.045);
  text(ctx, `年収 ${Math.round(b.bandLo / 10) * 10}〜${Math.round(b.bandHi / 10) * 10}万円`, cx, L.card.y + L.card.h * 0.2, fs * 1.15, C.text, 'left', true);
  text(ctx, `${b.fixed ? '固定金利' : '変動金利'}  ${rate.shown.toFixed(2)}%`, cx, L.card.y + L.card.h * 0.45, fs, C.accent, 'left', true);
  text(ctx, reviewNotice(s.turn), cx, L.card.y + L.card.h * 0.67, fs * 0.8, C.sub);
  text(ctx, ui.message ?? '', cx, L.card.y + L.card.h * 0.85, fs * 0.8, ui.message && ui.message.startsWith('破談') ? C.ng : C.sub);

  const sl = L.slider, mid = sl.y + sl.h / 2, x = priceToSliderX(ui.price, sl);
  ctx.strokeStyle = C.line; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sl.x, mid); ctx.lineTo(sl.x + sl.w, mid); ctx.stroke();
  ctx.strokeStyle = C.accent; ctx.beginPath(); ctx.moveTo(sl.x, mid); ctx.lineTo(x, mid); ctx.stroke();
  ctx.fillStyle = C.text; ctx.beginPath(); ctx.arc(x, mid, Math.max(10, sl.h * 0.35), 0, Math.PI * 2); ctx.fill();
  text(ctx, man(PRICE_MIN), sl.x, sl.y - 4, u * 0.028, C.sub, 'left');
  text(ctx, man(PRICE_MAX), sl.x + sl.w, sl.y - 4, u * 0.028, C.sub, 'right');
  const ifSold = ui.price - COST - (s.holdTotal + HOLD_COST);
  text(ctx, `提示 ${man(ui.price)}`, sl.x + sl.w / 2, sl.y - 4 - u * 0.055, u * 0.05, C.text, 'center', true);
  text(ctx, `売れた場合の損益 ${sgn(ifSold)}`, sl.x + sl.w / 2, sl.y + sl.h + u * 0.035, u * 0.03, ifSold >= 0 ? C.ok : C.ng, 'center');

  button(ctx, L.offerBtn, '提示', C.accent, C.bg);
  button(ctx, L.passBtn, '見送り', C.line, C.text);
}
