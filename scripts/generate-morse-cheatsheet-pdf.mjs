/**
 * モールス入門ラボ 学習用小型チートシート PDF 生成スクリプト
 *
 * Usage:
 *   node scripts/generate-morse-cheatsheet-pdf.mjs
 *
 * src/games/morse-learn/index.js の STAGES / MORSE_DICT / ALPHA_CHARS と
 * src/games/morse-learn/cheatsheet.js をそのまま利用して assets/morse-cheatsheet.pdf を生成します。
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { ALPHA_CHARS, MORSE_DICT, STAGES } from '../src/games/morse-learn/index.js';
import {
  buildCheatsheetData,
  buildCheatsheetDocumentHtml,
} from '../src/games/morse-learn/cheatsheet.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const OUTPUT_PDF = path.join(REPO_ROOT, 'assets', 'morse-cheatsheet.pdf');

function resolveChromeBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    'google-chrome',
    'chromium',
    'chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (path.isAbsolute(candidate)) {
      if (fs.existsSync(candidate)) return candidate;
      continue;
    }
    try {
      const resolved = execFileSync('which', [candidate], { encoding: 'utf8' }).trim();
      if (resolved) return resolved;
    } catch (_) {
      // try next candidate
    }
  }
  throw new Error(
    'Headless Chrome/Chromium binary not found. Set CHROME_PATH environment variable and retry.'
  );
}

export function countPdfPages(pdfBuffer) {
  const raw = pdfBuffer.toString('latin1');
  const counts = [...raw.matchAll(/\/Type\s*\/Pages\b[\s\S]{0,200}?\/Count\s+(\d+)/g)].map((m) =>
    Number(m[1])
  );
  if (counts.length > 0) {
    return Math.max(...counts);
  }
  const pageObjs = raw.match(/\/Type\s*\/Page\b(?!s)/g);
  return pageObjs ? pageObjs.length : 0;
}

function main() {
  const chromeBin = resolveChromeBinary();
  const data = buildCheatsheetData({
    stages: STAGES,
    morseDict: MORSE_DICT,
    alphaChars: ALPHA_CHARS,
  });
  const html = buildCheatsheetDocumentHtml(data);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hg-morse-cheatsheet-'));
  const tmpHtmlPath = path.join(tmpDir, 'morse-cheatsheet.html');

  try {
    fs.writeFileSync(tmpHtmlPath, html, 'utf8');
    fs.mkdirSync(path.dirname(OUTPUT_PDF), { recursive: true });

    execFileSync(
      chromeBin,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-pdf-header-footer',
        '--disable-extensions',
        '--print-to-pdf-no-header',
        `--print-to-pdf=${OUTPUT_PDF}`,
        pathToFileURL(tmpHtmlPath).href,
      ],
      { stdio: 'pipe' }
    );

    const pdfBuf = fs.readFileSync(OUTPUT_PDF);
    if (!pdfBuf.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
      throw new Error('Generated file does not start with %PDF- header');
    }
    const pageCount = countPdfPages(pdfBuf);
    if (pageCount !== 1) {
      throw new Error(`Expected strictly 1 PDF page, got ${pageCount}`);
    }

    console.log(
      `Generated ${path.relative(REPO_ROOT, OUTPUT_PDF)} (${pdfBuf.length} bytes, ${pageCount} page)`
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isEntrypoint) {
  main();
}
