import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { titleNotice } from '../src/share/card';

describe('単一HTML', () => {
  it('npm run single で出力され、外部URLを含まず、断り書きを含む', () => {
    execSync('npm run single', { stdio: 'pipe' });
    expect(existsSync('SAIFU_単一HTML版.html')).toBe(true);
    const html = readFileSync('SAIFU_単一HTML版.html', 'utf8');
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).toContain(titleNotice);
    expect(html).not.toMatch(/type\s*=\s*"module"/);
  }, 120000);
});
