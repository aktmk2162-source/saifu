// Pointer Events を操作に変換します（マウス・タッチ・ペン共通）。
import type { Layout } from '../ui/layout';
import { hit } from '../ui/layout';
import type { Screen } from '../types';

export type Action = { type: 'drag'; x: number } | { type: 'offer' } | { type: 'pass' } | { type: 'tap' };

export function attach(canvas: HTMLCanvasElement, getLayout: () => Layout, getScreen: () => Screen, onAction: (a: Action) => void): () => void {
  let dragging = false;
  const pos = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = (e: PointerEvent) => {
    const { x, y } = pos(e);
    if (getScreen() !== 'play') { onAction({ type: 'tap' }); return; }
    const L = getLayout();
    if (hit(L.offerBtn, x, y)) { onAction({ type: 'offer' }); return; }
    if (hit(L.passBtn, x, y)) { onAction({ type: 'pass' }); return; }
    const s = L.slider;
    if (hit({ x: s.x - 20, y: s.y - 20, w: s.w + 40, h: s.h + 40 }, x, y)) {
      dragging = true;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 無視 */ }
      onAction({ type: 'drag', x });
    }
  };
  const move = (e: PointerEvent) => { if (dragging) onAction({ type: 'drag', x: pos(e).x }); };
  const up = () => { dragging = false; };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  return () => {
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', up);
  };
}
