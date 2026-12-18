// 合成音（Web Audio）。音源ファイルは使いません。失敗しても投げません。
let ctx: AudioContext | null = null;
const TONES = { ok: [660, 880], ng: [220, 160], tick: [440] } as const;

export function beep(kind: 'ok' | 'ng' | 'tick'): void {
  try {
    const AC = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    const t0 = ctx.currentTime;
    TONES[kind].forEach((f, i) => {
      const o = ctx!.createOscillator(); const g = ctx!.createGain();
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t0 + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.15, t0 + i * 0.12 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.12 + 0.14);
      o.connect(g).connect(ctx!.destination);
      o.start(t0 + i * 0.12); o.stop(t0 + i * 0.12 + 0.15);
    });
  } catch { /* 音が出なくても続けます */ }
}
