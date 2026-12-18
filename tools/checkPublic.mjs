// 公開前の機械点検。検査に失敗したら非0で終了します。
//   node tools/checkPublic.mjs            … この作業用フォルダを点検
//   node tools/checkPublic.mjs ../saifu-public … 公開側を点検（docs 等が無いことも見ます）
// ★氏名・メールは、このファイルに書かず git の設定から読みます（このファイルが公開側に出ても個人情報が載らないように）。
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const target = process.argv[2] ? resolve(process.cwd(), process.argv[2]) : root;
const isPublic = resolve(target) !== resolve(root);
if (!existsSync(join(target, 'src'))) { console.error(`★点検先に src/ がありません：${target}`); process.exit(1); }

const SELF = join(here, 'checkPublic.mjs');
const SKIP = new Set(['node_modules', '.git', '.superpowers', 'docs', '.claude']);
const TEXT = /\.(ts|js|mjs|json|html|css|md|txt)$/i;
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n) || n === 'CLAUDE.md') continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out); else if (TEXT.test(n) && p !== SELF && n !== 'package-lock.json') out.push(p);
  }
  return out;
}
const git = (k) => { try { return execFileSync('git', ['config', k], { encoding: 'utf8' }).trim(); } catch { return ''; } };
const personal = [git('user.name'), git('user.email')].filter((s) => s.length >= 3);

const problems = [];
const files = walk(target);
for (const f of files) {
  const t = readFileSync(f, 'utf8');
  const rel = f.slice(target.length + 1);
  if (/(^|[\\/])src[\\/]/.test(rel) && /\bfetch\s*\(|XMLHttpRequest|document\.cookie/.test(t)) problems.push(`${rel}：fetch / XMLHttpRequest / cookie`);
  if (/C:[\\/]Users/i.test(t)) problems.push(`${rel}：個人の PC のパス`);
  for (const p of personal) if (t.includes(p)) problems.push(`${rel}：氏名またはメール（git 設定と一致）`);
}
if (isPublic) for (const d of ['docs', '.claude', 'CLAUDE.md']) if (existsSync(join(target, d))) problems.push(`公開側に ${d} があります`);

console.log(`点検：${files.length} ファイル（${isPublic ? '公開側' : '作業用'}）`);
if (problems.length) { for (const p of problems) console.error('★' + p); process.exit(1); }
console.log('OK：問題は見つかりませんでした');
