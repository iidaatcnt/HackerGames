/**
 * モールス入門ラボ - 総合テスト用「時計スイッチ（反応時間計測＆15秒タイムアップ）」純粋ロジック＆SVGモジュール
 *
 * - DOM 依存なし（ユニットテストから直接 import 可能）
 * - デフォルト OFF（従来の落ち着いて解ける挙動と完全後方互換）
 * - 1問あたり 15 秒タイムアップ判定＆経過バー状態計算
 * - 反応時間集計・苦手上位ソート・前回比・自己最速判定
 * - reactionHistory サニタイズ（最新200件上限）・レベル別フィルタ・弱点集計・推移SVG生成
 */

export const DEFAULT_COMP_TIMER_MODE = false;
export const COMP_TIMER_LIMIT_MS = 15000;
export const COMP_TIMER_LIMIT_SEC = 15;
export const COMP_TIMER_WARN_REMAIN_MS = 5000;
export const COMP_TIMER_DANGER_REMAIN_MS = 3000;
export const REACTION_HISTORY_MAX = 200;
export const REACTION_SLOW_TOP_N = 5;

const LEVEL_LABELS = Object.freeze({
  lv1: 'Lv.1',
  lv2: 'Lv.2',
  lv3: 'Lv.3',
  lv4: 'Lv.4',
});

const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isPlainObject(val) {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

function toNonNegInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.floor(n);
}

function clampMs(value, limitMs = COMP_TIMER_LIMIT_MS) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(limitMs, Math.round(n));
}

function defaultParseLocalDateKey(dateKey) {
  if (typeof dateKey !== 'string') return null;
  const match = DATE_KEY_RE.exec(dateKey);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(y, m - 1, day, 12, 0, 0, 0);
  if (d.getFullYear() !== y || d.getMonth() !== m - 1 || d.getDate() !== day) {
    return null;
  }
  return d;
}

function defaultToLocalDateKey(input = new Date()) {
  if (typeof input === 'string' && DATE_KEY_RE.test(input)) {
    const parsed = defaultParseLocalDateKey(input);
    if (parsed) return input;
  }
  const d = input instanceof Date ? input : new Date(input);
  const safe = Number.isFinite(d.getTime()) ? d : new Date();
  const y = safe.getFullYear();
  const m = String(safe.getMonth() + 1).padStart(2, '0');
  const day = String(safe.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function defaultFormatDateShort(dateKey) {
  const d = defaultParseLocalDateKey(dateKey);
  if (!d) return String(dateKey || '');
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function defaultFormatDateTimeLocal(epochMs) {
  const d = new Date(Number(epochMs));
  if (!Number.isFinite(d.getTime())) return '--/-- --:--';
  const mm = d.getMonth() + 1;
  const dd = d.getDate();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${min}`;
}

// =========================================================================
// モード正規化＆トグル（デフォルト OFF・後方互換）
// =========================================================================

export function normalizeCompTimerMode(value) {
  return value === true;
}

export function toggleCompTimerMode(currentMode) {
  return !normalizeCompTimerMode(currentMode);
}

// =========================================================================
// 経過時間・タイムアップ判定・表示フォーマット
// =========================================================================

export function computeReactionElapsedMs({ audioDoneAtMs, nowMs } = {}) {
  if (!Number.isFinite(audioDoneAtMs)) {
    return 0;
  }
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  return Math.max(0, Math.min(COMP_TIMER_LIMIT_MS, Math.round(safeNow - audioDoneAtMs)));
}

export function isCompQuestionTimedOut(elapsedMs, limitMs = COMP_TIMER_LIMIT_MS) {
  const safeElapsed = Number(elapsedMs);
  return Number.isFinite(safeElapsed) && safeElapsed >= limitMs;
}

export function getTimerProgressState(elapsedMs, limitMs = COMP_TIMER_LIMIT_MS) {
  const safeLimit = Number.isFinite(Number(limitMs)) && Number(limitMs) > 0
    ? Number(limitMs)
    : COMP_TIMER_LIMIT_MS;
  const rawElapsed = Number.isFinite(Number(elapsedMs)) ? Number(elapsedMs) : 0;
  const safeElapsed = Math.max(0, Math.min(safeLimit, rawElapsed));
  const remainingMs = Math.max(0, safeLimit - safeElapsed);
  const remainingPct = (remainingMs / safeLimit) * 100;
  const elapsedPct = (safeElapsed / safeLimit) * 100;
  const tone = remainingMs < COMP_TIMER_DANGER_REMAIN_MS
    ? 'danger'
    : remainingMs < COMP_TIMER_WARN_REMAIN_MS
      ? 'warn'
      : 'normal';

  return {
    elapsedMs: safeElapsed,
    remainingMs,
    remainingPct,
    elapsedPct,
    elapsedSecText: (safeElapsed / 1000).toFixed(1),
    remainingSecText: (remainingMs / 1000).toFixed(1),
    tone,
    isTimedOut: isCompQuestionTimedOut(elapsedMs, safeLimit),
  };
}

export function formatReactionSec(ms, digits = 2) {
  const safe = Number.isFinite(Number(ms)) && Number(ms) > 0 ? Number(ms) : 0;
  return `${(safe / 1000).toFixed(digits)}秒`;
}

export function formatReactionDeltaText(deltaMs) {
  if (deltaMs === null || deltaMs === undefined || !Number.isFinite(deltaMs)) {
    return '';
  }
  const rounded = Math.round(deltaMs);
  if (rounded < 0) {
    return `▼${(Math.abs(rounded) / 1000).toFixed(2)}秒速く！`;
  }
  if (rounded > 0) {
    return `▲+${(rounded / 1000).toFixed(2)}秒`;
  }
  return '±0.00秒';
}

// =========================================================================
// 1プレイ集計・苦手トップ5・前回比・最速判定
// =========================================================================

export function sanitizeSlowItems(raw, limit = REACTION_SLOW_TOP_N) {
  if (!Array.isArray(raw)) return [];
  const safeLimit = Math.max(1, Math.round(Number(limit) || REACTION_SLOW_TOP_N));
  const out = [];
  for (const item of raw) {
    if (!isPlainObject(item)) continue;
    const target = typeof item.target === 'string' ? item.target.trim() : '';
    if (!target) continue;
    out.push({
      target,
      elapsedMs: clampMs(item.elapsedMs),
      isCorrect: Boolean(item.isCorrect),
      replayCount: toNonNegInt(item.replayCount),
    });
    if (out.length >= safeLimit) break;
  }
  return out;
}

export function summarizeReactionRecords(records, { slowLimit = REACTION_SLOW_TOP_N } = {}) {
  const list = Array.isArray(records) ? records : [];
  const sanitized = [];
  for (let idx = 0; idx < list.length; idx++) {
    const rec = list[idx];
    if (!isPlainObject(rec)) continue;
    const target = typeof rec.target === 'string' ? rec.target.trim() : '';
    if (!target) continue;
    sanitized.push({
      target,
      elapsedMs: clampMs(rec.elapsedMs),
      isCorrect: Boolean(rec.isCorrect),
      replayCount: toNonNegInt(rec.replayCount),
      origIdx: idx,
    });
  }

  if (sanitized.length === 0) {
    return {
      count: 0,
      totalMs: 0,
      avgMs: 0,
      minMs: 0,
      maxMs: 0,
      slowItems: [],
    };
  }

  let totalMs = 0;
  let minMs = sanitized[0].elapsedMs;
  let maxMs = sanitized[0].elapsedMs;
  for (const r of sanitized) {
    totalMs += r.elapsedMs;
    if (r.elapsedMs < minMs) minMs = r.elapsedMs;
    if (r.elapsedMs > maxMs) maxMs = r.elapsedMs;
  }
  const count = sanitized.length;
  const avgMs = Math.round(totalMs / count);

  const safeLimit = Math.max(1, Math.round(Number(slowLimit) || REACTION_SLOW_TOP_N));
  const slowItems = sanitized
    .slice()
    .sort((a, b) => {
      if (b.elapsedMs !== a.elapsedMs) return b.elapsedMs - a.elapsedMs;
      if (a.isCorrect !== b.isCorrect) return a.isCorrect ? 1 : -1;
      return a.origIdx - b.origIdx;
    })
    .slice(0, safeLimit)
    .map(({ target, elapsedMs, isCorrect, replayCount }) => ({
      target,
      elapsedMs,
      isCorrect,
      replayCount,
    }));

  return {
    count,
    totalMs,
    avgMs,
    minMs,
    maxMs,
    slowItems,
  };
}

// =========================================================================
// reactionHistory サニタイズ・フィルタ・集計
// =========================================================================

export function sanitizeReactionEntry(raw, dateHelpers = {}) {
  if (!isPlainObject(raw)) return null;
  const toKey = typeof dateHelpers.toLocalDateKey === 'function'
    ? dateHelpers.toLocalDateKey
    : defaultToLocalDateKey;
  const parseKey = typeof dateHelpers.parseLocalDateKey === 'function'
    ? dateHelpers.parseLocalDateKey
    : defaultParseLocalDateKey;

  const atNum = Number(raw.at);
  const rawDateKey = typeof raw.dateKey === 'string' && parseKey(raw.dateKey)
    ? raw.dateKey
    : null;
  const hasValidAt = Number.isFinite(atNum) && atNum > 0;
  if (!hasValidAt && !rawDateKey) return null;

  const count = toNonNegInt(raw.count);
  if (count <= 0) return null;

  const at = hasValidAt ? Math.round(atNum) : parseKey(rawDateKey).getTime();
  const dateKey = rawDateKey || toKey(at);
  const level = typeof raw.level === 'string' && raw.level.trim() ? raw.level.trim() : 'lv1';
  const wpm = Number(raw.wpm) > 0 ? Number(raw.wpm) : 15;
  const avgMs = clampMs(raw.avgMs);
  const minMs = clampMs(raw.minMs);
  const maxMs = clampMs(raw.maxMs);
  const rawTotal = Number(raw.totalMs);
  const totalMs = Number.isFinite(rawTotal) && rawTotal >= 0
    ? Math.round(rawTotal)
    : avgMs * count;
  const accuracy = Math.max(0, Math.min(100, Math.round(Number(raw.accuracy) || 0)));
  const slowItems = sanitizeSlowItems(raw.slowItems, REACTION_SLOW_TOP_N);

  return {
    at,
    dateKey,
    level,
    wpm,
    avgMs,
    minMs,
    maxMs,
    totalMs,
    accuracy,
    count,
    slowItems,
  };
}

export function sanitizeReactionHistory(raw, dateHelpers = {}) {
  if (!Array.isArray(raw)) return [];
  const list = [];
  for (const item of raw) {
    const clean = sanitizeReactionEntry(item, dateHelpers);
    if (clean) list.push(clean);
  }
  return list.length > REACTION_HISTORY_MAX ? list.slice(-REACTION_HISTORY_MAX) : list;
}

export function filterReactionHistory(reactionHistory, levelFilter = 'all', dateHelpers = {}) {
  const safe = Array.isArray(reactionHistory) ? reactionHistory : [];
  return safe
    .map((entry, idx) => ({ entry: sanitizeReactionEntry(entry, dateHelpers), idx }))
    .filter(({ entry }) => entry && (levelFilter === 'all' || entry.level === levelFilter))
    .sort((a, b) => (a.entry.at !== b.entry.at ? a.entry.at - b.entry.at : a.idx - b.idx))
    .map(({ entry }) => entry);
}

export function computeReactionComparison(reactionHistory, levelId, currentAvgMs, dateHelpers = {}) {
  const sameLevel = filterReactionHistory(reactionHistory, levelId || 'lv1', dateHelpers);
  const prevRun = sameLevel.length > 0 ? sameLevel[sameLevel.length - 1] : null;
  let bestFastestRun = null;
  for (const entry of sameLevel) {
    if (!bestFastestRun || entry.avgMs < bestFastestRun.avgMs) {
      bestFastestRun = entry;
    }
  }
  const safeAvg = Number(currentAvgMs);
  const hadPreviousBest = Boolean(bestFastestRun);
  const isNewFastest =
    Number.isFinite(safeAvg) &&
    safeAvg >= 0 &&
    (!bestFastestRun || safeAvg < bestFastestRun.avgMs);
  const deltaVsPrevMs =
    prevRun && Number.isFinite(safeAvg)
      ? Math.round(safeAvg - prevRun.avgMs)
      : null;
  const bestDeltaMs =
    bestFastestRun && Number.isFinite(safeAvg)
      ? Math.round(safeAvg - bestFastestRun.avgMs)
      : 0;

  return {
    prevRun,
    bestFastestRun,
    hadPreviousBest,
    isNewFastest,
    deltaVsPrevMs,
    bestDeltaMs,
  };
}

export function summarizeReactionHistory(entries) {
  const list = Array.isArray(entries) ? entries : [];
  if (list.length === 0) {
    return {
      count: 0,
      fastestEntry: null,
      latestEntry: null,
      prevEntry: null,
      latestDeltaMs: null,
      recentAvgMs: null,
      topWeakItems: [],
    };
  }

  let fastestEntry = list[0];
  for (const e of list) {
    if (e.avgMs < fastestEntry.avgMs) {
      fastestEntry = e;
    }
  }

  const latestEntry = list[list.length - 1];
  const prevEntry = list.length >= 2 ? list[list.length - 2] : null;
  const latestDeltaMs = prevEntry ? Math.round(latestEntry.avgMs - prevEntry.avgMs) : null;

  const recentSlice = list.slice(-5);
  const recentAvgMs = Math.round(
    recentSlice.reduce((sum, e) => sum + e.avgMs, 0) / recentSlice.length
  );

  // 直近10回から苦手文字・単語を集計
  const weakMap = new Map();
  const weakWindow = list.slice(-10);
  for (const entry of weakWindow) {
    const items = Array.isArray(entry.slowItems) ? entry.slowItems : [];
    for (const s of items) {
      if (!s || !s.target) continue;
      const cur = weakMap.get(s.target) || {
        target: s.target,
        totalMs: 0,
        maxElapsedMs: 0,
        appearances: 0,
        missCount: 0,
      };
      cur.totalMs += clampMs(s.elapsedMs);
      if (clampMs(s.elapsedMs) > cur.maxElapsedMs) {
        cur.maxElapsedMs = clampMs(s.elapsedMs);
      }
      cur.appearances += 1;
      if (!s.isCorrect) cur.missCount += 1;
      weakMap.set(s.target, cur);
    }
  }

  const topWeakItems = Array.from(weakMap.values())
    .map((item) => ({
      target: item.target,
      avgElapsedMs: Math.round(item.totalMs / item.appearances),
      maxElapsedMs: item.maxElapsedMs,
      appearances: item.appearances,
      missCount: item.missCount,
    }))
    .sort((a, b) => {
      if (b.avgElapsedMs !== a.avgElapsedMs) return b.avgElapsedMs - a.avgElapsedMs;
      if (b.appearances !== a.appearances) return b.appearances - a.appearances;
      return b.missCount - a.missCount;
    })
    .slice(0, 6);

  return {
    count: list.length,
    fastestEntry,
    latestEntry,
    prevEntry,
    latestDeltaMs,
    recentAvgMs,
    topWeakItems,
  };
}

// =========================================================================
// 反応スピード推移 SVG グラフ＆詳細カード（低いほど速い＝上達！）
// =========================================================================

function calcNiceMaxSec(rawMaxSec) {
  const safe = Math.max(1.0, Number(rawMaxSec) || 1.0);
  const candidates = [0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
  for (const step of candidates) {
    const max = step * 4;
    if (max >= safe) return max;
  }
  const step = Math.ceil(safe / 4);
  return Math.max(4, step * 4);
}

export function renderReactionProgressChartSvg(
  entries,
  {
    selectedIndex = null,
    maxPoints = 30,
    formatDateShort = defaultFormatDateShort,
    formatDateTimeLocal = defaultFormatDateTimeLocal,
  } = {}
) {
  const list = Array.isArray(entries) ? entries : [];
  if (list.length === 0) {
    return { svgHtml: '', plottedEntries: [], selectedIdx: -1, totalCount: 0 };
  }

  const limit = Math.max(2, Math.round(Number(maxPoints) || 30));
  const plottedEntries = list.length > limit ? list.slice(-limit) : list.slice();
  const valuesSec = plottedEntries.map((e) => Math.max(0, Number(e.avgMs) || 0) / 1000);
  const fastestSec = Math.min(...valuesSec);
  const slowestSec = Math.max(...valuesSec);

  const viewW = 460;
  const viewH = 194;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 30;
  const padBottom = 28;
  const plotW = viewW - padLeft - padRight;
  const plotH = viewH - padTop - padBottom;
  const baseLineY = padTop + plotH;

  const yMax = calcNiceMaxSec(Math.max(slowestSec * 1.18, 1.0));
  const stepSec = yMax / 4;
  const ticks = [0, stepSec, stepSec * 2, stepSec * 3, yMax];

  const xOf = (idx) => {
    if (plottedEntries.length === 1) {
      return padLeft + plotW / 2;
    }
    return padLeft + (idx / (plottedEntries.length - 1)) * plotW;
  };
  const yOf = (sec) => {
    const ratio = sec / Math.max(0.01, yMax);
    const clamped = Math.max(0, Math.min(1, ratio));
    return padTop + plotH - clamped * plotH;
  };

  const selectedIdx =
    Number.isInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex < plottedEntries.length
      ? selectedIndex
      : plottedEntries.length - 1;

  // 上部の直感ガイド（低いほど速い！）
  const directionHintHtml = `<text x="${viewW - padRight}" y="13" text-anchor="end" font-size="10" font-weight="800" fill="#0f766e">↓ 低いほど速い（上達！）</text>`;

  // Y軸グリッド＆秒目盛
  const gridHtml = ticks
    .map((tick) => {
      const y = yOf(tick);
      const label = `${tick.toFixed(1)}s`;
      return `
        <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${padLeft + plotW}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>
        <text x="${padLeft - 7}" y="${(y + 3.8).toFixed(1)}" text-anchor="end" font-size="10.2" font-weight="700" fill="#64748b">${escapeHtml(label)}</text>
      `;
    })
    .join('');

  // 自己最速破線ライン
  const fastestY = yOf(fastestSec);
  const fastestLabelText = `FASTEST ${fastestSec.toFixed(2)}秒`;
  const fastestPointIdx = valuesSec.indexOf(fastestSec);
  const fastestOnRight = valuesSec.length === 1 || fastestPointIdx >= valuesSec.length / 2;
  const fastestLabelX = fastestOnRight ? padLeft + 3 : padLeft + plotW - 2;
  const fastestLabelAnchor = fastestOnRight ? 'start' : 'end';
  // 下端（0秒付近）に近ければ線の上、それ以外は線の下に置いて視認性を確保
  const fastestLabelY = fastestY > baseLineY - 18 ? fastestY - 6 : fastestY + 13;
  const fastestLineHtml = `
    <line x1="${padLeft}" y1="${fastestY.toFixed(1)}" x2="${padLeft + plotW}" y2="${fastestY.toFixed(1)}" stroke="#10b981" stroke-width="1.5" stroke-dasharray="5 4"/>
    <text x="${fastestLabelX}" y="${fastestLabelY.toFixed(1)}" text-anchor="${fastestLabelAnchor}" font-size="10.2" font-weight="900" fill="#047857">${escapeHtml(fastestLabelText)}</text>
  `;

  // データ点
  const points = plottedEntries.map((entry, idx) => ({
    idx,
    entry,
    sec: valuesSec[idx],
    x: xOf(idx),
    y: yOf(valuesSec[idx]),
  }));

  let defsHtml = '';
  let seriesHtml = '';
  if (points.length >= 2) {
    defsHtml = `
      <defs>
        <linearGradient id="mlrnReactAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(20, 184, 166, 0.30)"/>
          <stop offset="100%" stop-color="rgba(20, 184, 166, 0.03)"/>
        </linearGradient>
      </defs>
    `;
    const polyPts = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath =
      `M ${points[0].x.toFixed(1)} ${baseLineY.toFixed(1)} ` +
      points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
      ` L ${points[points.length - 1].x.toFixed(1)} ${baseLineY.toFixed(1)} Z`;
    seriesHtml = `
      <path d="${areaPath}" fill="url(#mlrnReactAreaGrad)"/>
      <polyline points="${polyPts}" fill="none" stroke="#0d9488" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    `;
  } else {
    const p = points[0];
    const valueLabelY = Math.max(padTop + 12, p.y - 11);
    seriesHtml = `
      <line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${p.x.toFixed(1)}" y2="${baseLineY.toFixed(1)}" stroke="#0d9488" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.55"/>
      <text x="${p.x.toFixed(1)}" y="${valueLabelY.toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0f766e">${escapeHtml(`${p.sec.toFixed(2)}秒`)}</text>
    `;
  }

  // X軸日付ラベル（最大5点）
  const xLabelIndices = new Set();
  if (points.length === 1) {
    xLabelIndices.add(0);
  } else {
    const targetCount = Math.min(5, points.length);
    for (let i = 0; i < targetCount; i++) {
      xLabelIndices.add(Math.round((i * (points.length - 1)) / Math.max(1, targetCount - 1)));
    }
  }
  const xLabelsHtml = Array.from(xLabelIndices)
    .sort((a, b) => a - b)
    .map((idx) => {
      const p = points[idx];
      return `<text x="${p.x.toFixed(1)}" y="${viewH - 8}" text-anchor="middle" font-size="10.2" font-weight="700" fill="#64748b">${escapeHtml(formatDateShort(p.entry.dateKey))}</text>`;
    })
    .join('');

  // マーカー＆タップ判定円
  const dotsHtml = points
    .map((p) => {
      const isSelected = p.idx === selectedIdx;
      const lvLabel = LEVEL_LABELS[p.entry.level] || p.entry.level;
      const tip = `${formatDateTimeLocal(p.entry.at)} ${lvLabel}: 平均 ${formatReactionSec(p.entry.avgMs, 2)} / 最速 ${formatReactionSec(p.entry.minMs, 2)} / 正答率 ${p.entry.accuracy}%`;
      return `
        <circle class="mlrn-reaction-dot${isSelected ? ' is-selected' : ''}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isSelected ? '5.8' : '4.2'}" fill="${isSelected ? '#ffffff' : '#0d9488'}" stroke="${isSelected ? '#0d9488' : '#ffffff'}" stroke-width="${isSelected ? '3' : '1.8'}" data-dot-idx="${p.idx}"/>
        <circle class="mlrn-reaction-hit" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="14" fill="transparent" data-action="reaction-point-select" data-idx="${p.idx}" tabindex="0" role="button" aria-label="${escapeHtml(tip)}"><title>${escapeHtml(tip)}</title></circle>
      `;
    })
    .join('');

  const svgHtml = `<svg class="mlrn-chart-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewW} ${viewH}" role="img" aria-label="総合テスト時計モード 平均反応時間の推移グラフ（低いほど速い）">${defsHtml}${directionHintHtml}${gridHtml}${fastestLineHtml}${seriesHtml}${xLabelsHtml}${dotsHtml}</svg>`;

  return {
    svgHtml,
    plottedEntries,
    selectedIdx,
    totalCount: list.length,
  };
}

export function buildReactionPointDetailHtml(entry, { formatDateTimeLocal = defaultFormatDateTimeLocal } = {}) {
  if (!entry) {
    return '<div class="mlrn-ta-point-empty">グラフの点をタップすると計測回の詳細が表示されるよ</div>';
  }
  const lvLabel = LEVEL_LABELS[entry.level] || entry.level;
  return `
    <div class="mlrn-tpd-main">
      <div class="mlrn-tpd-rank is-reaction">⏱</div>
      <div class="mlrn-tpd-info">
        <div class="mlrn-tpd-top">
          <strong>${escapeHtml(formatDateTimeLocal(entry.at))}</strong>
          <span class="mlrn-tpd-lv is-reaction">${escapeHtml(lvLabel)}</span>
          <span class="mlrn-tpd-wpm">${entry.wpm} WPM</span>
          <span class="mlrn-tpd-wpm">${entry.count}問</span>
        </div>
        <div class="mlrn-tpd-metrics">
          <span>平均 <strong>${escapeHtml(formatReactionSec(entry.avgMs, 2))}</strong></span>
          <span>最速 <strong>${escapeHtml(formatReactionSec(entry.minMs, 2))}</strong></span>
          <span>最遅 <strong>${escapeHtml(formatReactionSec(entry.maxMs, 2))}</strong></span>
          <span>合計 <strong>${escapeHtml(formatReactionSec(entry.totalMs, 1))}</strong></span>
          <span>正答率 <strong>${entry.accuracy}%</strong></span>
        </div>
      </div>
    </div>
  `.trim();
}
