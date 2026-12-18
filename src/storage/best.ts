// ベスト記録。localStorage は全アクセスを try/catch で包みます（使えなくても動く）。
const KEY = 'saifu.best';

function store(storage?: Storage): Storage | null {
  try { return storage ?? globalThis.localStorage ?? null; } catch { return null; }
}

export function loadBest(storage?: Storage): number | null {
  try {
    const raw = store(storage)?.getItem(KEY);
    if (raw == null) return null;
    const v = Number(raw);
    return Number.isFinite(v) ? v : null;
  } catch { return null; }
}

/** 過去のベストより高いときだけ保存します。 */
export function saveBest(profit: number, storage?: Storage): void {
  try {
    const cur = loadBest(storage);
    if (cur !== null && cur >= profit) return;
    store(storage)?.setItem(KEY, String(profit));
  } catch { /* 保存できなくても続けます */ }
}
