// ループと画面遷移。可変状態はこのファイルだけに置きます。
import type { Screen } from './types';
import { createGame, offer, pass, type GameState } from './game/engine';
import { nextScreen, canAct } from './game/flow';
import { computeLayout, sliderToPrice, type Layout } from './ui/layout';
import { draw, type UI } from './render/draw';
import { attach } from './input/pointer';
import { beep } from './audio/synth';
import { loadBest, saveBest } from './storage/best';
import { resultText, readRatio, titleNotice } from './share/card';

const canvas = document.getElementById('c') as HTMLCanvasElement;
const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

let screen: Screen = 'title';
let game: GameState = createGame(1);
let price = 3600;
let message: string | null = null;
let best: number | null = loadBest();
let resultLines: string[] = [];
let lockUntil = 0; // 連打対策：この時刻まで操作を受け付けない
let w = 0, h = 0;
let layout: Layout = computeLayout(360, 640);

function render(): void {
  const ui: UI = { screen, w, h, price, best, notice: titleNotice, message, resultLines };
  draw(ctx, game, layout, ui);
}

function resize(): void {
  w = Math.max(1, window.innerWidth); h = Math.max(1, window.innerHeight);
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  layout = computeLayout(w, h);
  render(); // 寸法を変えたら必ず描き直す
}

function finishIfEnded(): void {
  if (game.status === 'playing') return;
  saveBest(game.profit ?? 0);
  best = loadBest();
  resultLines = resultText(game.profit ?? 0, readRatio(game.log)).split('\n');
  screen = nextScreen(screen, 'ended');
}

attach(canvas, () => layout, () => screen, (a) => {
  if (a.type !== 'drag') {
    const now = performance.now();
    if (!canAct(now, lockUntil)) return;
    lockUntil = now + 400;
  }
  if (a.type === 'tap') {
    if (screen === 'title') {
      game = createGame(Math.floor(Math.random() * 2147483647));
      price = 3600; message = null;
      screen = nextScreen(screen, 'start');
    } else if (screen === 'result') {
      screen = nextScreen(screen, 'again');
    }
  } else if (screen === 'play') {
    if (a.type === 'drag') price = sliderToPrice(a.x, layout.slider);
    else if (a.type === 'offer' || a.type === 'pass') {
      const before = game;
      game = a.type === 'offer' ? offer(game, price) : pass(game);
      const last = game.log[game.log.length - 1];
      if (game !== before && last) {
        if (game.status === 'sold') beep('ok');
        else if (a.type === 'offer') { message = `破談：財布は約${Math.round(last.wallet).toLocaleString('ja-JP')}万円でした`; beep('ng'); }
        else { message = '見送りました'; beep('tick'); }
      }
      finishIfEnded();
    }
  }
  render();
});

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);
const loop = (): void => {
  requestAnimationFrame(loop); // 先に次を予約し、描画で例外が出ても止まらないようにする
  try { render(); } catch { /* 次のフレームで再試行 */ }
};
resize();
requestAnimationFrame(loop);
