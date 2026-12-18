// dist/ のビルド結果を、1枚の HTML にまとめます（ダブルクリック＝file:// で遊べるように）。
// file:// では <script type="module" src> が CORS で拒否されるため、JS を本文へ埋め込み、
// type="module" を外して </body> の直前へ置きます（canvas の生成後に走らせるため）。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const distDir = join(root, 'dist');
const distIndex = join(distDir, 'index.html');
const dest = join(root, 'SAIFU_単一HTML版.html');

if (!existsSync(distIndex)) { console.error('dist/index.html がありません。先に npm run build を実行してください。'); process.exit(1); }
const html = readFileSync(distIndex, 'utf8');
const tag = html.match(/<script\b[^>]*\bsrc="\.?\/?(assets\/[^"]+\.js)"[^>]*><\/script>/);
if (!tag) { console.error('dist/index.html に assets の script タグが見つかりません。'); process.exit(1); }
const jsFile = join(distDir, tag[1]);
if (!existsSync(jsFile)) { console.error(`${tag[1]} がありません。`); process.exit(1); }
const js = readFileSync(jsFile, 'utf8');

const bad = [];
if (/(^|[;\s])import\s*[({'"*A-Za-z_$]/.test(js)) bad.push('JS に import が残っています');
if (/(^|[;\s])export\s/.test(js)) bad.push('JS に export が残っています');
if (/\bimport\.meta\b/.test(js)) bad.push('JS に import.meta が残っています');
if (/<\/script/i.test(js)) bad.push('JS に </script が含まれています');
if (/\bfetch\s*\(|XMLHttpRequest|document\.cookie/.test(js)) bad.push('外部送信またはクッキーの痕跡があります');
if (bad.length) { for (const b of bad) console.error('★' + b); process.exit(1); }

let out = html.replace(tag[0], '');
out = out.replace('</body>', '<script>\n' + js + '\n</script>\n</body>');

const errs = [];
const iCanvas = out.indexOf('<canvas'), iScript = out.indexOf('<script>');
if (iCanvas < 0) errs.push('canvas がありません');
if (iScript < 0) errs.push('埋め込んだ script がありません');
if (iCanvas >= 0 && iScript >= 0 && iScript < iCanvas) errs.push('script が canvas より前にあります');
if (/\bsrc\s*=\s*"(?!data:)/i.test(out)) errs.push('外部ファイルを読む src が残っています');
if (/<link\b/i.test(out)) errs.push('外部ファイルを読む link が残っています');
if (/type\s*=\s*"module"/i.test(out)) errs.push('type="module" が残っています');
if (!out.includes('架空の設定です')) errs.push('断り書きが見当たりません');
if (errs.length) { for (const e of errs) console.error('★' + e); process.exit(1); }

writeFileSync(dest, out, 'utf8');
console.log(`OK: ${dest} (${Buffer.byteLength(out, 'utf8')} バイト／外部ファイル参照なし)`);
