/**
 * モールス入門ラボ - 学習用小型チートシート（印刷＆PDF 共通生成モジュール）
 *
 * - STAGES / MORSE_DICT / ALPHA_CHARS を唯一の正（Single Source of Truth）として参照
 * - A4 1枚に切り抜き線付きの小型カード2枚（表面：Step 1〜4学習順、裏面：A〜Z早見＋リズム＋定番符号）を配置
 * - 白黒印刷（背景グラフィックOFF）でもくっきり読める高コントラスト＆インラインSVG符号
 * - 印刷時のみ body クラス・@page 専用 style・print root を動的に付与し、afterprint / unmount 時に完全後片付け
 */

export const CHEATSHEET_PDF_PATH = './assets/morse-cheatsheet.pdf';
export const CHEATSHEET_BODY_PRINT_CLASS = 'hg-morse-cheatsheet-printing';
export const CHEATSHEET_PRINT_STYLE_ID = 'hg-morse-cheatsheet-print-style';
export const CHEATSHEET_PRINT_ROOT_ID = 'hg-morse-cheatsheet-print-root';

export const CHEATSHEET_RHYTHM_RULES = Object.freeze([
  { id: 'dit', label: '短点（● / ト）', units: 1, unitText: '1', note: 'すべての基準' },
  { id: 'dah', label: '長点（▬ / ツー）', units: 3, unitText: '3', note: '短点の3倍の長さ' },
  { id: 'intra', label: '符号間（同じ文字内）', units: 1, unitText: '1', note: '●と▬のあいだ' },
  { id: 'char', label: '文字間（文字と文字）', units: 3, unitText: '3', note: '短点3つぶん空ける' },
  { id: 'word', label: '語間（単語と単語）', units: 7, unitText: '7', note: '短点7つぶん空ける' },
]);

export const CHEATSHEET_COMMON_PHRASES = Object.freeze([
  { text: 'SOS', meaning: '遭難・救助信号（つなげて送信）' },
  { text: 'CQ', meaning: '各局呼び出し（誰でもどうぞ）' },
  { text: 'K', meaning: 'どうぞ（返信待ち）' },
  { text: 'R', meaning: '了解！（Roger）' },
  { text: 'TU', meaning: 'ありがとう（Thank You）' },
  { text: '73', meaning: 'さようなら・ごきげんよう' },
]);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatCheatsheetDots(code) {
  return String(code || '')
    .replace(/\./g, '・')
    .replace(/-/g, '−');
}

export function encodePhraseWithDict(text, morseDict) {
  const chars = String(text || '').toUpperCase().split('');
  const codes = chars.map((ch) => {
    const entry = morseDict?.[ch];
    if (!entry) {
      throw new Error(`Missing morseDict entry for phrase char: ${ch} (phrase: ${text})`);
    }
    return entry.code;
  });
  return {
    text: String(text || '').toUpperCase(),
    code: codes.join(' '),
    dots: codes.map(formatCheatsheetDots).join(' '),
  };
}

export function renderCheatsheetMorseSvg(code, { unitMm = 1.0 } = {}) {
  const raw = String(code || '');
  const dotDiameter = 1.0;
  const dotRadius = dotDiameter / 2;
  const dashWidth = 3.0;
  const dashHeight = dotDiameter;
  const dashRx = 0.22;
  const intraGap = 0.85;
  const spaceGap = 2.4;
  const padX = 0.2;
  const viewHeight = 1.4;
  const cy = viewHeight / 2;
  const dashY = cy - dashHeight / 2;
  const parts = [];
  let x = padX;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === ' ') {
      x += spaceGap;
      continue;
    }
    if (ch !== '.' && ch !== '-') continue;
    if (ch === '.') {
      const cx = x + dotRadius;
      parts.push(
        `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${dotRadius.toFixed(2)}" fill="#111111"/>`
      );
      x += dotDiameter;
    } else {
      parts.push(
        `<rect x="${x.toFixed(2)}" y="${dashY.toFixed(2)}" width="${dashWidth.toFixed(2)}" height="${dashHeight.toFixed(2)}" rx="${dashRx.toFixed(2)}" ry="${dashRx.toFixed(2)}" fill="#111111"/>`
      );
      x += dashWidth;
    }
    if (i < raw.length - 1 && raw[i + 1] !== ' ') {
      x += intraGap;
    }
  }

  const totalUnits = Math.max(viewHeight, x + padX);
  const widthMm = totalUnits * unitMm;
  const heightMm = viewHeight * unitMm;
  return `<svg class="mcs-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalUnits.toFixed(2)} ${viewHeight.toFixed(2)}" width="${widthMm.toFixed(2)}mm" height="${heightMm.toFixed(2)}mm" aria-hidden="true">${parts.join('')}</svg>`;
}

export function renderRhythmDiagramSvg() {
  // 1単位 = 6 SVG単位 基準: 短点(●=1) 符号間(1) 長点(▬=3) 文字間(3) 短点(●=1) 語間(7) 長点(▬=3)
  return `
    <svg class="mcs-rhythm-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 33" aria-label="モールス基本リズム 1:3:1:3:7 図解">
      <line x1="6" y1="21.5" x2="124" y2="21.5" stroke="#94a3b8" stroke-width="0.8"/>
      <!-- 短点 = 1（真円 ●） -->
      <circle cx="11" cy="15" r="3" fill="#111111"/>
      <text x="11" y="29.5" font-size="6.2" font-weight="700" text-anchor="middle" fill="#111111">1</text>
      <text x="11" y="8.5" font-size="4.9" font-weight="700" text-anchor="middle" fill="#334155">短点</text>
      <!-- 符号間 = 1 -->
      <rect x="14.4" y="12.2" width="5.2" height="5.6" fill="none" stroke="#475569" stroke-width="0.7" stroke-dasharray="1.6 1.1"/>
      <text x="17" y="29.5" font-size="5.8" font-weight="700" text-anchor="middle" fill="#475569">1</text>
      <!-- 長点 = 3（横長棒 ▬） -->
      <rect x="20" y="12" width="18" height="6" rx="1.4" ry="1.4" fill="#111111"/>
      <text x="29" y="29.5" font-size="6.2" font-weight="700" text-anchor="middle" fill="#111111">3</text>
      <text x="29" y="8.5" font-size="4.9" font-weight="700" text-anchor="middle" fill="#334155">長点</text>
      <!-- 文字間 = 3 -->
      <rect x="38.4" y="12.2" width="17.2" height="5.6" fill="none" stroke="#475569" stroke-width="0.7" stroke-dasharray="1.6 1.1"/>
      <text x="47" y="29.5" font-size="5.8" font-weight="700" text-anchor="middle" fill="#475569">3</text>
      <text x="47" y="8.5" font-size="4.6" font-weight="700" text-anchor="middle" fill="#475569">文字間</text>
      <!-- 短点 = 1（真円 ●） -->
      <circle cx="59" cy="15" r="3" fill="#111111"/>
      <text x="59" y="29.5" font-size="6.2" font-weight="700" text-anchor="middle" fill="#111111">1</text>
      <!-- 語間 = 7 -->
      <rect x="62.4" y="12.2" width="41.2" height="5.6" fill="none" stroke="#475569" stroke-width="0.7" stroke-dasharray="1.6 1.1"/>
      <text x="83" y="29.5" font-size="5.8" font-weight="700" text-anchor="middle" fill="#475569">7</text>
      <text x="83" y="8.5" font-size="4.8" font-weight="700" text-anchor="middle" fill="#475569">語間（単語の間）</text>
      <!-- 長点 = 3（横長棒 ▬） -->
      <rect x="104" y="12" width="18" height="6" rx="1.4" ry="1.4" fill="#111111"/>
      <text x="113" y="29.5" font-size="6.2" font-weight="700" text-anchor="middle" fill="#111111">3</text>
      <text x="113" y="8.5" font-size="4.9" font-weight="700" text-anchor="middle" fill="#334155">長点</text>
    </svg>
  `.trim();
}

export function buildCheatsheetData({ stages, morseDict, alphaChars }) {
  if (!Array.isArray(stages) || !morseDict || typeof morseDict !== 'object') {
    throw new Error('buildCheatsheetData requires stages and morseDict');
  }
  const letters = Array.isArray(alphaChars)
    ? alphaChars.slice()
    : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const stageGroups = stages.map((stage) => ({
    id: stage.id,
    name: stage.name,
    title: stage.title,
    items: stage.chars.map((ch) => {
      const entry = morseDict[ch];
      if (!entry) {
        throw new Error(`Missing MORSE_DICT entry for stage ${stage.id} char: ${ch}`);
      }
      return {
        char: entry.char,
        code: entry.code,
        dots: formatCheatsheetDots(entry.code),
        kana: entry.kana,
        gocho: entry.gocho,
        phonetic: entry.phonetic,
      };
    }),
  }));

  const alphabetList = letters
    .slice()
    .sort((a, b) => a.localeCompare(b))
    .map((ch) => {
      const entry = morseDict[ch];
      if (!entry) {
        throw new Error(`Missing MORSE_DICT entry for alphabet char: ${ch}`);
      }
      return {
        char: entry.char,
        code: entry.code,
        dots: formatCheatsheetDots(entry.code),
        kana: entry.kana,
        gocho: entry.gocho,
        phonetic: entry.phonetic,
      };
    });

  const commonCodes = CHEATSHEET_COMMON_PHRASES.map((phrase) => ({
    ...encodePhraseWithDict(phrase.text, morseDict),
    meaning: phrase.meaning,
  }));

  return {
    stageGroups,
    alphabetList,
    rhythmRules: CHEATSHEET_RHYTHM_RULES.map((r) => ({ ...r })),
    commonCodes,
  };
}

export function buildCheatsheetInnerCss() {
  return `
#${CHEATSHEET_PRINT_ROOT_ID},
#${CHEATSHEET_PRINT_ROOT_ID} *,
#${CHEATSHEET_PRINT_ROOT_ID} *::before,
#${CHEATSHEET_PRINT_ROOT_ID} *::after {
  box-sizing: border-box;
}
#${CHEATSHEET_PRINT_ROOT_ID} {
  font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "BIZ UDPGothic", "Noto Sans JP", "Yu Gothic", system-ui, sans-serif;
  color: #111111;
  background: #ffffff;
  line-height: 1.18;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.mcs-sheet {
  width: 184mm;
  margin: 0 auto;
  padding: 0;
  background: #ffffff;
  color: #111111;
}
.mcs-top-guide {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 2.5mm;
  height: 6.5mm;
  border-bottom: 0.75pt solid #111111;
  margin-bottom: 2mm;
  padding-bottom: 0.9mm;
}
.mcs-top-title {
  font-size: 8.8pt;
  font-weight: 900;
  letter-spacing: 0.01em;
  white-space: nowrap;
}
.mcs-top-note {
  font-size: 6.2pt;
  font-weight: 700;
  color: #334155;
  white-space: nowrap;
}
.mcs-card {
  width: 184mm;
  height: 127mm;
  border: 1.2pt dashed #1f2937;
  border-radius: 2.6mm;
  padding: 3mm 3.6mm 2.4mm;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 2mm;
  break-inside: avoid;
  page-break-inside: avoid;
  overflow: hidden;
}
.mcs-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2mm;
  border-bottom: 1.1pt solid #111111;
  padding-bottom: 1.2mm;
  flex: 0 0 auto;
}
.mcs-card-title {
  font-size: 9.4pt;
  font-weight: 900;
  letter-spacing: 0.01em;
}
.mcs-card-badge {
  font-size: 6.6pt;
  font-weight: 800;
  border: 0.8pt solid #111111;
  border-radius: 999px;
  padding: 0.35mm 2.2mm;
  white-space: nowrap;
}
.mcs-cut-line {
  height: 7mm;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2.5mm;
}
.mcs-cut-dash {
  flex: 1;
  border-top: 0.9pt dashed #334155;
}
.mcs-cut-label {
  font-size: 6.6pt;
  font-weight: 800;
  color: #1f2937;
  white-space: nowrap;
  letter-spacing: 0.02em;
}

/* Card 1: Step 1-4 Learning Order */
.mcs-steps-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 2.4mm;
  flex: 1 1 auto;
  min-height: 0;
}
.mcs-step-box {
  border: 0.85pt solid #111111;
  border-radius: 1.8mm;
  padding: 1.8mm 2.1mm 1.5mm;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}
.mcs-step-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5mm;
  border-bottom: 0.75pt solid #334155;
  padding-bottom: 0.9mm;
  margin-bottom: 1mm;
  flex: 0 0 auto;
}
.mcs-step-name {
  font-size: 7.7pt;
  font-weight: 900;
  white-space: nowrap;
}
.mcs-step-count {
  font-size: 6.1pt;
  font-weight: 800;
  color: #334155;
  white-space: nowrap;
}
.mcs-step-rows {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1 1 auto;
  min-height: 0;
}
.mcs-step-row {
  display: grid;
  grid-template-columns: 5.8mm 15.6mm 11.4mm minmax(0, 1fr);
  align-items: center;
  gap: 1mm;
  padding: 0.32mm 0;
  border-bottom: 0.35pt dotted #cbd5e1;
  min-height: 4.1mm;
}
.mcs-step-row:last-child {
  border-bottom: none;
}
.mcs-step-box.is-digits .mcs-step-row {
  grid-template-columns: 5.8mm 18.4mm 12.2mm minmax(0, 1fr);
  min-height: 3.7mm;
  padding: 0.2mm 0;
}
.mcs-char-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 5.4mm;
  height: 3.6mm;
  border: 0.75pt solid #111111;
  border-radius: 0.8mm;
  font-size: 8pt;
  font-weight: 900;
  line-height: 1;
}
.mcs-step-box.is-digits .mcs-char-box {
  height: 3.35mm;
  font-size: 7.6pt;
}
.mcs-svg-cell {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  overflow: hidden;
}
.mcs-svg {
  display: block;
  flex-shrink: 0;
}
.mcs-dots {
  font-size: 6.5pt;
  font-weight: 900;
  letter-spacing: -0.06em;
  white-space: nowrap;
  color: #111111;
  font-family: "Hiragino Kaku Gothic ProN", "BIZ UDPGothic", "Noto Sans JP", monospace;
}
.mcs-gocho {
  font-size: 6.1pt;
  font-weight: 700;
  color: #111111;
  white-space: nowrap;
  overflow: hidden;
  letter-spacing: -0.02em;
}
.mcs-digits-gocho {
  font-size: 6.3pt;
  font-weight: 700;
  color: #111111;
  white-space: nowrap;
}
.mcs-step-tip {
  margin-top: 1.2mm;
  padding: 0.9mm 1.5mm;
  border: 0.65pt solid #334155;
  border-radius: 1mm;
  font-size: 5.9pt;
  font-weight: 800;
  text-align: center;
  color: #111111;
  flex: 0 0 auto;
}

/* Card 2: Alphabet Quick Reference + Rhythm + Common Codes */
.mcs-alpha-section {
  border: 0.85pt solid #111111;
  border-radius: 1.8mm;
  padding: 1.8mm 2.4mm;
  flex: 0 0 auto;
}
.mcs-subhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 0.75pt solid #334155;
  padding-bottom: 0.8mm;
  margin-bottom: 1.2mm;
}
.mcs-subhead-title {
  font-size: 7.7pt;
  font-weight: 900;
}
.mcs-subhead-meta {
  font-size: 6.2pt;
  font-weight: 700;
  color: #334155;
}
.mcs-alpha-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 2.8mm;
}
.mcs-alpha-col {
  display: flex;
  flex-direction: column;
}
.mcs-alpha-row {
  display: grid;
  grid-template-columns: 5.3mm 13.4mm 9.8mm minmax(0, 1fr);
  align-items: center;
  gap: 0.9mm;
  padding: 0.35mm 0;
  border-bottom: 0.35pt dotted #cbd5e1;
  min-height: 4.55mm;
}
.mcs-alpha-row:last-child {
  border-bottom: none;
}
.mcs-alpha-char {
  font-size: 8.2pt;
  font-weight: 900;
  text-align: center;
  border: 0.65pt solid #111111;
  border-radius: 0.7mm;
  line-height: 1.25;
}
.mcs-alpha-dots {
  font-size: 6.5pt;
  font-weight: 900;
  letter-spacing: -0.06em;
  white-space: nowrap;
}
.mcs-alpha-kana {
  font-size: 5.9pt;
  font-weight: 700;
  color: #1f2937;
  white-space: nowrap;
  letter-spacing: -0.02em;
}
.mcs-alpha-note {
  margin-top: 1.2mm;
  padding: 1mm 1.4mm;
  border: 0.65pt dashed #475569;
  border-radius: 1mm;
  font-size: 5.9pt;
  font-weight: 800;
  text-align: center;
  color: #111111;
}

.mcs-bottom-grid {
  display: grid;
  grid-template-columns: 1.04fr 1fr;
  grid-template-rows: minmax(0, 1fr);
  gap: 2.6mm;
  flex: 1 1 auto;
  min-height: 0;
}
.mcs-info-box {
  border: 0.85pt solid #111111;
  border-radius: 1.8mm;
  padding: 1.7mm 2.2mm;
  display: flex;
  flex-direction: column;
  gap: 1.1mm;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}
.mcs-rhythm-svg {
  width: 100%;
  height: auto;
  max-height: 15.5mm;
  display: block;
  flex: 0 0 auto;
}
.mcs-rhythm-list {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1 1 auto;
  min-height: 0;
  margin-top: 0.2mm;
}
.mcs-rhythm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2mm;
  font-size: 6.4pt;
  padding: 0.45mm 0;
  border-bottom: 0.35pt dotted #cbd5e1;
}
.mcs-rhythm-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}
.mcs-rhythm-left {
  font-weight: 800;
  white-space: nowrap;
}
.mcs-rhythm-right {
  font-weight: 900;
  white-space: nowrap;
}
.mcs-rhythm-unit {
  display: inline-block;
  border: 0.7pt solid #111111;
  border-radius: 0.8mm;
  padding: 0.1mm 1.3mm;
  margin-right: 1mm;
  font-size: 6.3pt;
  font-weight: 900;
}
.mcs-rhythm-note {
  font-size: 5.8pt;
  font-weight: 600;
  color: #334155;
}

.mcs-common-list {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1 1 auto;
  min-height: 0;
}
.mcs-common-row {
  display: grid;
  grid-template-columns: 9.2mm 1fr;
  align-items: center;
  gap: 1.8mm;
  padding: 0.48mm 0;
  border-bottom: 0.35pt dotted #cbd5e1;
}
.mcs-common-row:last-child {
  border-bottom: none;
}
.mcs-common-term {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0.85pt solid #111111;
  border-radius: 0.9mm;
  padding: 0.4mm 0;
  font-size: 7.2pt;
  font-weight: 900;
  letter-spacing: 0.04em;
}
.mcs-common-body {
  display: flex;
  flex-direction: column;
  gap: 0.15mm;
  min-width: 0;
  line-height: 1.12;
}
.mcs-common-code-row {
  display: flex;
  align-items: center;
  gap: 1.6mm;
  min-width: 0;
}
.mcs-common-code {
  font-size: 6.1pt;
  font-weight: 800;
  letter-spacing: 0.01em;
  color: #334155;
  white-space: nowrap;
}
.mcs-common-meaning {
  font-size: 5.8pt;
  font-weight: 700;
  color: #334155;
  white-space: nowrap;
}
.mcs-footer-mini {
  flex: 0 0 auto;
  font-size: 5.7pt;
  font-weight: 700;
  color: #334155;
  text-align: right;
  line-height: 1.1;
  margin-top: 0;
}
`.trim();
}

export function buildCheatsheetPrintCss() {
  return `
#${CHEATSHEET_PRINT_ROOT_ID} {
  display: none;
}
@media print {
  @page {
    size: A4 portrait;
    margin: 8mm;
  }
  html,
  body.${CHEATSHEET_BODY_PRINT_CLASS} {
    background: #ffffff !important;
    background-image: none !important;
    margin: 0 !important;
    padding: 0 !important;
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
  }
  body.${CHEATSHEET_BODY_PRINT_CLASS} > *:not(#${CHEATSHEET_PRINT_ROOT_ID}) {
    display: none !important;
  }
  body.${CHEATSHEET_BODY_PRINT_CLASS} > #${CHEATSHEET_PRINT_ROOT_ID} {
    display: block !important;
    position: static !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
  }
  ${buildCheatsheetInnerCss()}
}
`.trim();
}

function renderStepBoxHtml(group) {
  const isDigits = group.id === 4;
  const rowsHtml = group.items
    .map((item) => {
      const gochoClass = isDigits ? 'mcs-digits-gocho' : 'mcs-gocho';
      const svg = renderCheatsheetMorseSvg(item.code, {
        unitMm: isDigits ? 0.92 : 1.05,
      });
      return `
        <div class="mcs-step-row">
          <span class="mcs-char-box">${escapeHtml(item.char)}</span>
          <span class="mcs-svg-cell">${svg}</span>
          <span class="mcs-dots">${escapeHtml(item.dots)}</span>
          <span class="${gochoClass}">${escapeHtml(item.gocho)}</span>
        </div>
      `;
    })
    .join('');

  const footerTip =
    group.id === 3
      ? '<div class="mcs-step-tip">★ Step 1〜3 で A〜Z 全26文字コンプリート！</div>'
      : group.id === 4
        ? '<div class="mcs-step-tip">★ 数字は全部5符号！1〜5は短点増・6〜9は長点増</div>'
        : '';

  return `
    <section class="mcs-step-box${isDigits ? ' is-digits' : ''}">
      <div class="mcs-step-head">
        <span class="mcs-step-name">${escapeHtml(group.name)}｜${escapeHtml(group.title)}</span>
        <span class="mcs-step-count">${group.items.length}文字</span>
      </div>
      <div class="mcs-step-rows">${rowsHtml}</div>
      ${footerTip}
    </section>
  `;
}

function renderAlphaColumnHtml(items, extraHtml = '') {
  const rowsHtml = items
    .map((item) => {
      const svg = renderCheatsheetMorseSvg(item.code, { unitMm: 0.96 });
      return `
        <div class="mcs-alpha-row">
          <span class="mcs-alpha-char">${escapeHtml(item.char)}</span>
          <span class="mcs-svg-cell">${svg}</span>
          <span class="mcs-alpha-dots">${escapeHtml(item.dots)}</span>
          <span class="mcs-alpha-kana">${escapeHtml(item.kana)}</span>
        </div>
      `;
    })
    .join('');
  return `<div class="mcs-alpha-col">${rowsHtml}${extraHtml}</div>`;
}

export function buildCheatsheetHtml(data) {
  const stepBoxesHtml = data.stageGroups.map(renderStepBoxHtml).join('');

  const col1 = data.alphabetList.slice(0, 9);   // A-I
  const col2 = data.alphabetList.slice(9, 18);  // J-R
  const col3 = data.alphabetList.slice(18, 26); // S-Z

  const rhythmRowsHtml = data.rhythmRules
    .map(
      (rule) => `
      <div class="mcs-rhythm-row">
        <span class="mcs-rhythm-left">${escapeHtml(rule.label)}</span>
        <span class="mcs-rhythm-right"><span class="mcs-rhythm-unit">${escapeHtml(rule.unitText)}</span><span class="mcs-rhythm-note">${escapeHtml(rule.note)}</span></span>
      </div>
    `
    )
    .join('');

  const commonRowsHtml = data.commonCodes
    .map(
      (item) => `
      <div class="mcs-common-row">
        <span class="mcs-common-term">${escapeHtml(item.text)}</span>
        <div class="mcs-common-body">
          <div class="mcs-common-code-row">
            ${renderCheatsheetMorseSvg(item.code, { unitMm: 0.76 })}
            <span class="mcs-common-code">${escapeHtml(item.dots)}</span>
          </div>
          <span class="mcs-common-meaning">${escapeHtml(item.meaning)}</span>
        </div>
      </div>
    `
    )
    .join('');

  return `
    <div class="mcs-sheet">
      <div class="mcs-top-guide">
        <span class="mcs-top-title">HackerGames モールス入門ラボ｜学習用 小型チートシート</span>
        <span class="mcs-top-note">✂ 外枠の破線で切り抜き → 中央線で「2枚にカット」または「二つ折り」（A4・1枚）</span>
      </div>

      <article class="mcs-card" aria-label="学習順カード Step 1〜4">
        <div class="mcs-card-head">
          <span class="mcs-card-title">① 学習順カード（Step 1〜4 全36文字：符号 ＆ 合調）</span>
          <span class="mcs-card-badge">表面 / CARD A</span>
        </div>
        <div class="mcs-steps-grid">
          ${stepBoxesHtml}
        </div>
      </article>

      <div class="mcs-cut-line" aria-hidden="true">
        <span class="mcs-cut-dash"></span>
        <span class="mcs-cut-label">✂ 切り取り線（2枚にカット） ／ 二つ折り線（表裏1枚の小型カードに） ✂</span>
        <span class="mcs-cut-dash"></span>
      </div>

      <article class="mcs-card" aria-label="A〜Z早見表・基本リズムルール・定番符号カード">
        <div class="mcs-card-head">
          <span class="mcs-card-title">② A〜Z 早見コンパクト一覧・基本リズム・定番符号</span>
          <span class="mcs-card-badge">裏面 / CARD B</span>
        </div>

        <section class="mcs-alpha-section">
          <div class="mcs-subhead">
            <span class="mcs-subhead-title">A〜Z アルファベット順 早見一覧</span>
            <span class="mcs-subhead-meta">全26文字（●＝短点 ／ ▬＝長点）</span>
          </div>
          <div class="mcs-alpha-grid">
            ${renderAlphaColumnHtml(col1)}
            ${renderAlphaColumnHtml(col2)}
            ${renderAlphaColumnHtml(col3, '<div class="mcs-alpha-note">数字 0〜9 は CARD A（上）の Step 4</div>')}
          </div>
        </section>

        <div class="mcs-bottom-grid">
          <section class="mcs-info-box">
            <div class="mcs-subhead">
              <span class="mcs-subhead-title">基本リズムルール（1:3:1:3:7）</span>
              <span class="mcs-subhead-meta">比率</span>
            </div>
            ${renderRhythmDiagramSvg()}
            <div class="mcs-rhythm-list">
              ${rhythmRowsHtml}
            </div>
          </section>

          <section class="mcs-info-box">
            <div class="mcs-subhead">
              <span class="mcs-subhead-title">定番符号・無線フレーズ</span>
              <span class="mcs-subhead-meta">よく使う順</span>
            </div>
            <div class="mcs-common-list">
              ${commonRowsHtml}
            </div>
          </section>
        </div>

        <div class="mcs-footer-mini">HackerGames — モールス入門ラボ（700Hz CW・国際モールス符号準拠）</div>
      </article>
    </div>
  `;
}

export function buildCheatsheetDocumentHtml(data) {
  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>モールス入門ラボ 学習用小型チートシート（A4・1枚）</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 8mm;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #111111;
    }
    ${buildCheatsheetInnerCss()}
  </style>
</head>
<body>
  <div id="${CHEATSHEET_PRINT_ROOT_ID}">
    ${buildCheatsheetHtml(data)}
  </div>
</body>
</html>
`;
}

export function createCheatsheetPrintController({
  documentRef = typeof document !== 'undefined' ? document : null,
  windowRef = typeof window !== 'undefined' ? window : null,
  getHtml,
  getCss,
}) {
  let active = false;
  let afterPrintHandler = null;
  let mediaQueryList = null;
  let mediaChangeHandler = null;

  function cleanup() {
    if (windowRef && afterPrintHandler) {
      try {
        windowRef.removeEventListener?.('afterprint', afterPrintHandler);
      } catch (_) {}
    }
    afterPrintHandler = null;

    if (mediaQueryList && mediaChangeHandler) {
      try {
        if (typeof mediaQueryList.removeEventListener === 'function') {
          mediaQueryList.removeEventListener('change', mediaChangeHandler);
        } else if (typeof mediaQueryList.removeListener === 'function') {
          mediaQueryList.removeListener(mediaChangeHandler);
        }
      } catch (_) {}
    }
    mediaQueryList = null;
    mediaChangeHandler = null;

    if (documentRef) {
      documentRef.body?.classList?.remove(CHEATSHEET_BODY_PRINT_CLASS);
      const styleEl = documentRef.getElementById?.(CHEATSHEET_PRINT_STYLE_ID);
      if (styleEl && typeof styleEl.remove === 'function') styleEl.remove();
      const rootEl = documentRef.getElementById?.(CHEATSHEET_PRINT_ROOT_ID);
      if (rootEl && typeof rootEl.remove === 'function') rootEl.remove();
    }

    active = false;
  }

  function print() {
    if (!documentRef || !windowRef) return false;
    cleanup();
    active = true;

    const styleEl = documentRef.createElement('style');
    styleEl.id = CHEATSHEET_PRINT_STYLE_ID;
    styleEl.textContent = typeof getCss === 'function' ? getCss() : buildCheatsheetPrintCss();
    documentRef.head.appendChild(styleEl);

    const rootEl = documentRef.createElement('div');
    rootEl.id = CHEATSHEET_PRINT_ROOT_ID;
    rootEl.setAttribute('aria-hidden', 'true');
    rootEl.innerHTML = typeof getHtml === 'function' ? getHtml() : '';
    documentRef.body.appendChild(rootEl);

    documentRef.body.classList.add(CHEATSHEET_BODY_PRINT_CLASS);

    afterPrintHandler = () => {
      cleanup();
    };
    windowRef.addEventListener?.('afterprint', afterPrintHandler);

    if (typeof windowRef.matchMedia === 'function') {
      try {
        const mql = windowRef.matchMedia('print');
        if (mql) {
          mediaQueryList = mql;
          mediaChangeHandler = (ev) => {
            if (active && ev && ev.matches === false) {
              cleanup();
            }
          };
          if (typeof mql.addEventListener === 'function') {
            mql.addEventListener('change', mediaChangeHandler);
          } else if (typeof mql.addListener === 'function') {
            mql.addListener(mediaChangeHandler);
          }
        }
      } catch (_) {}
    }

    try {
      if (typeof windowRef.print === 'function') {
        windowRef.print();
        return true;
      }
      cleanup();
      return false;
    } catch (_) {
      cleanup();
      return false;
    }
  }

  return {
    print,
    cleanup,
    isActive() {
      return active;
    },
  };
}
