// @types/node を入れない（依存ゼロの方針）ため、試験で使う Node の関数だけ宣言します。
declare module 'node:child_process' { export function execSync(cmd: string, opts?: { stdio?: string }): unknown; }
declare module 'node:fs' {
  export function readFileSync(path: string, enc: string): string;
  export function existsSync(path: string): boolean;
}
