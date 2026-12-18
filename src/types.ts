export interface Rect { x: number; y: number; w: number; h: number }
export interface TurnLog { turn: number; offered: number | null; wallet: number; accepted: boolean }
export type Screen = 'title' | 'play' | 'result';
