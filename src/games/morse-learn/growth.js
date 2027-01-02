/**
 * モールス入門ラボ - 成長記録＆上達グラフ（純粋ロジック＆SVG生成モジュール）
 *
 * - ローカルタイムゾーン基準の YYYY-MM-DD 日付キー（UTC 日付ズレ防止）
 * - 既存 localStorage 進捗構造との完全後方互換（dailyActivity / taHistory / compTimerMode / reactionHistory を安全に追加）
 * - ① GitHub風 練習量ヒートマップ（直近16週間・5段階グリーン・連続練習日数・詳細表示）
 * - ② 総合テスト時計モード 反応スピード推移グラフ（低いほど速い・自己最速破線・直近の苦手文字まとめ）
 * - ③ 2分間タイムアタック 上達推移グラフ（指標切替・Lv絞り込み・自己ベスト破線・前回比・直近10件）
 * - 外部ライブラリ不要のクリーンなレスポンシブ SVG
 */

import {
  DEFAULT_COMP_TIMER_MODE,
  COMP_LESSON_TIME_LIMIT_MS,
  COMP_LESSON_TIME_LIMIT_SEC,
  COMP_LESSON_WARN_REMAIN_MS,
  COMP_LESSON_DANGER_REMAIN_MS,
  COMP_LEVEL_THRESHOLDS,
  COMP_TIMEOUT_BANNER_MESSAGE,
  REACTION_HISTORY_MAX,
  REACTION_SLOW_TOP_N,
  REACTION_REF_SLOW_N,
  normalizeCompTimerMode,
  toggleCompTimerMode,
  getCompLevelThresholds,
  classifyQuestionReaction,
  computeReactionElapsedMs,
  computeLessonElapsedMs,
  isCompLessonTimedOut,
  getLessonTimerState,
  formatLessonClock,
  formatLessonDurationJa,
  formatLessonDeltaText,
  formatReactionSec,
  formatReactionDeltaText,
  sanitizeSlowItems,
  sanitizeWeakItems,
  summarizeReactionRecords,
  computeReactionComparison as computeReactionComparisonRaw,
  sanitizeReactionHistory as sanitizeReactionHistoryRaw,
  filterReactionHistory as filterReactionHistoryRaw,
  summarizeReactionHistory,
  renderReactionProgressChartSvg as renderReactionProgressChartSvgRaw,
  buildReactionPointDetailHtml as buildReactionPointDetailHtmlRaw,
} from './reaction-timer.js';

export {
  DEFAULT_COMP_TIMER_MODE,
  COMP_LESSON_TIME_LIMIT_MS,
  COMP_LESSON_TIME_LIMIT_SEC,
  COMP_LESSON_WARN_REMAIN_MS,
  COMP_LESSON_DANGER_REMAIN_MS,
  COMP_LEVEL_THRESHOLDS,
  COMP_TIMEOUT_BANNER_MESSAGE,
  REACTION_HISTORY_MAX,
  REACTION_SLOW_TOP_N,
  REACTION_REF_SLOW_N,
  normalizeCompTimerMode,
  toggleCompTimerMode,
  getCompLevelThresholds,
  classifyQuestionReaction,
  computeReactionElapsedMs,
  computeLessonElapsedMs,
  isCompLessonTimedOut,
  getLessonTimerState,
  formatLessonClock,
  formatLessonDurationJa,
  formatLessonDeltaText,
  formatReactionSec,
  formatReactionDeltaText,
  sanitizeWeakItems,
  summarizeReactionRecords,
  summarizeReactionHistory,
};

export const TA_HISTORY_MAX = 200;
export const HEATMAP_DEFAULT_WEEKS = 16;
export const DEFAULT_LV1_INPUT_MODE = 'choice';

export function normalizeLv1InputMode(mode) {
  return mode === 'qwerty' ? 'qwerty' : DEFAULT_LV1_INPUT_MODE;
}

export const HEATMAP_COLORS = Object.freeze([
  '#ebedf0',
  '#9be9a8',
  '#40c463',
  '#30a14e',
  '#216e39',
]);

export const GROWTH_METRICS = Object.freeze([
  {
    id: 'score',
    label: '総合スコア',
    shortLabel: 'スコア',
    unit: '点',
    color: '#0284c7',
    gradTop: 'rgba(56, 189, 248, 0.34)',
    gradBottom: 'rgba(56, 189, 248, 0.02)',
  },
  {
    id: 'correct',
    label: '2分間の正解数',
    shortLabel: '正解数',
    unit: '問',
    color: '#10b981',
    gradTop: 'rgba(52, 211, 153, 0.34)',
    gradBottom: 'rgba(52, 211, 153, 0.02)',
  },
  {
    id: 'accuracy',
    label: '正答率',
    shortLabel: '正答率',
    unit: '%',
    color: '#8b5cf6',
    gradTop: 'rgba(167, 139, 250, 0.34)',
    gradBottom: 'rgba(167, 139, 250, 0.02)',
  },
]);

export const GROWTH_LEVEL_FILTERS = Object.freeze([
  { id: 'all', label: 'すべて' },
  { id: 'lv1', label: 'Lv.1' },
  { id: 'lv2', label: 'Lv.2' },
  { id: 'lv3', label: 'Lv.3' },
  { id: 'lv4', label: 'Lv.4' },
]);

export const TA_LEVEL_LABELS = Object.freeze({
  lv1: 'Lv.1',
  lv2: 'Lv.2',
  lv3: 'Lv.3',
  lv4: 'Lv.4',
});

const WEEKDAYS_JA = Object.freeze(['日', '月', '火', '水', '木', '金', '土']);
const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toNonNegInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.floor(n);
}

function isPlainObject(val) {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

function getMetricMeta(metricId) {
  return GROWTH_METRICS.find((m) => m.id === metricId) || GROWTH_METRICS[0];
}

function getRankTone(rank) {
  if (rank === 'S') return 's';
  if (rank === 'A') return 'a';
  if (rank === 'B') return 'b';
  if (rank === 'C') return 'c';
  return 'fail';
}

// =========================================================================
// ローカルタイムゾーン基準の日付ユーティリティ（toISOString 不使用）
// =========================================================================

export function toLocalDateKey(input = new Date()) {
  if (typeof input === 'string' && DATE_KEY_RE.test(input)) {
    const parsed = parseLocalDateKey(input);
    if (parsed) return input;
  }
  const d = input instanceof Date ? input : new Date(input);
  const safe = Number.isFinite(d.getTime()) ? d : new Date();
  const y = safe.getFullYear();
  const m = String(safe.getMonth() + 1).padStart(2, '0');
  const day = String(safe.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseLocalDateKey(dateKey) {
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

export function addDaysLocal(dateKey, deltaDays) {
  const base = parseLocalDateKey(dateKey) || new Date();
  const next = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate() + Math.round(Number(deltaDays) || 0),
    12,
    0,
    0,
    0
  );
  return toLocalDateKey(next);
}

export function formatDateJa(dateKey) {
  const d = parseLocalDateKey(dateKey);
  if (!d) return String(dateKey || '');
  const dow = WEEKDAYS_JA[d.getDay()];
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日(${dow})`;
}

export function formatDateShort(dateKey) {
  const d = parseLocalDateKey(dateKey);
  if (!d) return String(dateKey || '');
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function formatDateTimeLocal(epochMs) {
  const d = new Date(Number(epochMs));
  if (!Number.isFinite(d.getTime())) return '--/-- --:--';
  const mm = d.getMonth() + 1;
  const dd = d.getDate();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${min}`;
}

// =========================================================================
// 後方互換の進捗正規化＆記録ロジック
// =========================================================================

function sanitizeDailyActivity(raw) {
  const out = {};
  if (!isPlainObject(raw)) return out;
  for (const [key, val] of Object.entries(raw)) {
    if (!DATE_KEY_RE.test(key) || !parseLocalDateKey(key)) continue;
    if (!isPlainObject(val)) continue;
    const sessions = toNonNegInt(val.sessions);
    const actions = toNonNegInt(val.actions);
    if (sessions > 0 || actions > 0) {
      out[key] = { sessions, actions };
    }
  }
  return out;
}

function sanitizeTaEntry(raw) {
  if (!isPlainObject(raw)) return null;
  const atNum = Number(raw.at);
  const rawDateKey = typeof raw.dateKey === 'string' && parseLocalDateKey(raw.dateKey)
    ? raw.dateKey
    : null;
  const hasValidAt = Number.isFinite(atNum) && atNum > 0;
  if (!hasValidAt && !rawDateKey) return null;

  const at = hasValidAt ? Math.round(atNum) : parseLocalDateKey(rawDateKey).getTime();
  const dateKey = rawDateKey || toLocalDateKey(at);
  const level = typeof raw.level === 'string' && raw.level.trim() ? raw.level.trim() : 'lv1';
  const stage =
    typeof raw.stage === 'string' && raw.stage.trim()
      ? raw.stage.trim()
      : TA_LEVEL_LABELS[level] || level;
  const wpm = Number(raw.wpm) > 0 ? Number(raw.wpm) : 15;
  const score = Math.max(0, Math.round(Number(raw.score ?? raw.finalScore) || 0));
  const correct = toNonNegInt(raw.correct);
  const partial = toNonNegInt(raw.partial);
  const pass = toNonNegInt(raw.pass);
  const miss = toNonNegInt(raw.miss ?? raw.wrong);
  const accuracy = Math.max(0, Math.min(100, Math.round(Number(raw.accuracy) || 0)));
  const rank = typeof raw.rank === 'string' && raw.rank.trim() ? raw.rank.trim() : '未達';

  return {
    at,
    dateKey,
    level,
    stage,
    wpm,
    score,
    correct,
    partial,
    pass,
    miss,
    accuracy,
    rank,
  };
}

function sanitizeTaHistory(raw) {
  if (!Array.isArray(raw)) return [];
  const list = [];
  for (const item of raw) {
    const clean = sanitizeTaEntry(item);
    if (clean) list.push(clean);
  }
  return list.length > TA_HISTORY_MAX ? list.slice(-TA_HISTORY_MAX) : list;
}

export function normalizeProgress(raw) {
  const src = isPlainObject(raw) ? raw : {};
  return {
    cleared: isPlainObject(src.cleared) ? { ...src.cleared } : {},
    bestQuiz: isPlainObject(src.bestQuiz) ? { ...src.bestQuiz } : {},
    keyedChars: isPlainObject(src.keyedChars) ? { ...src.keyedChars } : {},
    compCleared: isPlainObject(src.compCleared) ? { ...src.compCleared } : {},
    compBest: isPlainObject(src.compBest) ? { ...src.compBest } : {},
    taBest: isPlainObject(src.taBest) ? { ...src.taBest } : {},
    dailyActivity: sanitizeDailyActivity(src.dailyActivity),
    taHistory: sanitizeTaHistory(src.taHistory),
    lv1InputMode: normalizeLv1InputMode(src.lv1InputMode),
    compTimerMode: normalizeCompTimerMode(src.compTimerMode),
    reactionHistory: sanitizeReactionHistoryRaw(src.reactionHistory, {
      toLocalDateKey,
      parseLocalDateKey,
    }),
  };
}

export function recordReactionHistoryEntry(
  progress,
  { levelId = 'lv1', wpm = 15, accuracy = 0, summary = null, lessonTotalMs = null, now = new Date() } = {}
) {
  const base = normalizeProgress(progress);
  if (!summary || !toNonNegInt(summary.count)) return base;

  const at = now instanceof Date ? now.getTime() : Number(now) || Date.now();
  const dateKey = toLocalDateKey(at);
  const count = toNonNegInt(summary.count);
  const totalMs = Math.max(0, Math.round(Number(summary.totalMs) || 0));
  const avgMs = Math.max(0, Math.min(COMP_LESSON_TIME_LIMIT_MS, Math.round(Number(summary.avgMs) || 0)));
  const minMs = Math.max(0, Math.min(COMP_LESSON_TIME_LIMIT_MS, Math.round(Number(summary.minMs) || 0)));
  const maxMs = Math.max(0, Math.min(COMP_LESSON_TIME_LIMIT_MS, Math.round(Number(summary.maxMs) || 0)));

  const rawLessonTotal = lessonTotalMs !== null && lessonTotalMs !== undefined
    ? lessonTotalMs
    : summary.lessonTotalMs;
  const resolvedLessonTotalMs =
    rawLessonTotal !== null &&
    rawLessonTotal !== undefined &&
    Number.isFinite(Number(rawLessonTotal)) &&
    Number(rawLessonTotal) >= 0
      ? Math.max(0, Math.min(COMP_LESSON_TIME_LIMIT_MS, Math.round(Number(rawLessonTotal))))
      : null;

  const resolvedWeakCount =
    summary.weakCount !== null &&
    summary.weakCount !== undefined &&
    Number.isFinite(Number(summary.weakCount)) &&
    Number(summary.weakCount) >= 0
      ? Math.floor(Number(summary.weakCount))
      : null;
  const resolvedFastCount =
    summary.fastCount !== null &&
    summary.fastCount !== undefined &&
    Number.isFinite(Number(summary.fastCount)) &&
    Number(summary.fastCount) >= 0
      ? Math.floor(Number(summary.fastCount))
      : null;
  const resolvedNormalCount =
    summary.normalCount !== null &&
    summary.normalCount !== undefined &&
    Number.isFinite(Number(summary.normalCount)) &&
    Number(summary.normalCount) >= 0
      ? Math.floor(Number(summary.normalCount))
      : null;
  const resolvedWeakThresholdMs =
    summary.weakThresholdMs !== null &&
    summary.weakThresholdMs !== undefined &&
    Number.isFinite(Number(summary.weakThresholdMs)) &&
    Number(summary.weakThresholdMs) > 0
      ? Math.round(Number(summary.weakThresholdMs))
      : null;
  const resolvedWeakItems = Array.isArray(summary.weakItems)
    ? sanitizeWeakItems(summary.weakItems, 26)
    : null;

  const entry = {
    at: Math.round(at),
    dateKey,
    level: String(levelId || 'lv1'),
    wpm: Number(wpm) > 0 ? Number(wpm) : 15,
    avgMs,
    minMs,
    maxMs,
    totalMs,
    accuracy: Math.max(0, Math.min(100, Math.round(Number(accuracy) || 0))),
    count,
    slowItems: sanitizeSlowItems(summary.slowItems, REACTION_SLOW_TOP_N),
    lessonTotalMs: resolvedLessonTotalMs,
    weakCount: resolvedWeakCount,
    fastCount: resolvedFastCount,
    normalCount: resolvedNormalCount,
    weakThresholdMs: resolvedWeakThresholdMs,
    weakItems: resolvedWeakItems,
  };

  const nextHistory = [...base.reactionHistory, entry];
  return {
    ...base,
    reactionHistory:
      nextHistory.length > REACTION_HISTORY_MAX
        ? nextHistory.slice(-REACTION_HISTORY_MAX)
        : nextHistory,
  };
}

export function filterReactionHistory(reactionHistory, levelFilter = 'all') {
  return filterReactionHistoryRaw(reactionHistory, levelFilter, {
    toLocalDateKey,
    parseLocalDateKey,
  });
}

export function computeReactionComparison(reactionHistory, levelId, currentAvgMs, opts = {}) {
  const safeOpts = isPlainObject(opts) ? opts : {};
  return computeReactionComparisonRaw(
    reactionHistory,
    levelId,
    currentAvgMs,
    {
      ...safeOpts,
      dateHelpers: {
        toLocalDateKey,
        parseLocalDateKey,
      },
    }
  );
}

export function renderReactionProgressChartSvg(entries, opts = {}) {
  return renderReactionProgressChartSvgRaw(entries, {
    ...opts,
    formatDateShort,
    formatDateTimeLocal,
  });
}

export function buildReactionPointDetailHtml(entry) {
  return buildReactionPointDetailHtmlRaw(entry, {
    formatDateTimeLocal,
  });
}

export function recordDailyActivity(progress, { sessions = 0, actions = 0, now = new Date() } = {}) {
  const base = normalizeProgress(progress);
  const addSessions = toNonNegInt(sessions);
  const addActions = toNonNegInt(actions);
  if (addSessions <= 0 && addActions <= 0) {
    return base;
  }

  const dateKey = toLocalDateKey(now);
  const prev = base.dailyActivity[dateKey] || { sessions: 0, actions: 0 };
  const nextDaily = {
    ...base.dailyActivity,
    [dateKey]: {
      sessions: prev.sessions + addSessions,
      actions: prev.actions + addActions,
    },
  };
  return {
    ...base,
    dailyActivity: nextDaily,
  };
}

export function recordTaHistoryEntry(progress, { levelId, stageName, result, now = new Date() } = {}) {
  const base = normalizeProgress(progress);
  if (!result) return base;

  const at = now instanceof Date ? now.getTime() : Number(now) || Date.now();
  const dateKey = toLocalDateKey(at);
  const level = String(levelId || 'lv1');
  const stage = String(stageName || TA_LEVEL_LABELS[level] || level);

  const entry = {
    at: Math.round(at),
    dateKey,
    level,
    stage,
    wpm: Number(result.wpm) > 0 ? Number(result.wpm) : 15,
    score: Math.max(0, Math.round(Number(result.finalScore ?? result.score) || 0)),
    correct: toNonNegInt(result.correct),
    partial: toNonNegInt(result.partial),
    pass: toNonNegInt(result.pass),
    miss: toNonNegInt(result.wrong ?? result.miss),
    accuracy: Math.max(0, Math.min(100, Math.round(Number(result.accuracy) || 0))),
    rank: String(result.rank || '未達'),
  };

  const nextHistory = [...base.taHistory, entry];
  return {
    ...base,
    taHistory: nextHistory.length > TA_HISTORY_MAX ? nextHistory.slice(-TA_HISTORY_MAX) : nextHistory,
  };
}

export function filterTaHistory(taHistory, levelFilter = 'all') {
  const safe = Array.isArray(taHistory) ? taHistory : [];
  return safe
    .map((entry, idx) => ({ entry: sanitizeTaEntry(entry), idx }))
    .filter(({ entry }) => entry && (levelFilter === 'all' || entry.level === levelFilter))
    .sort((a, b) => (a.entry.at !== b.entry.at ? a.entry.at - b.entry.at : a.idx - b.idx))
    .map(({ entry }) => entry);
}

export function computeTaRunComparison(progress, levelId, result) {
  const prevBest = isPlainObject(progress?.taBest) ? progress.taBest[levelId] || null : null;
  const finalScore = Math.max(0, Math.round(Number(result?.finalScore ?? result?.score) || 0));
  const curCorrect = toNonNegInt(result?.correct);
  const curAccuracy = Math.max(0, Math.min(100, Math.round(Number(result?.accuracy) || 0)));

  const prevBestScore = prevBest ? Math.max(0, Math.round(Number(prevBest.score) || 0)) : 0;
  const hadPreviousBest = Boolean(prevBest && prevBestScore > 0);
  const isNewBest = finalScore > 0 && (!prevBest || finalScore > prevBestScore);
  const bestScoreDelta = hadPreviousBest ? finalScore - prevBestScore : finalScore;

  const sameLevelHistory = filterTaHistory(progress?.taHistory, levelId || 'lv1');
  const prevRun = sameLevelHistory.length > 0 ? sameLevelHistory[sameLevelHistory.length - 1] : null;

  return {
    isNewBest,
    hadPreviousBest,
    bestScoreDelta,
    prevRun,
    scoreDelta: prevRun ? finalScore - prevRun.score : null,
    correctDelta: prevRun ? curCorrect - prevRun.correct : null,
    accuracyDelta: prevRun ? curAccuracy - prevRun.accuracy : null,
  };
}

// =========================================================================
// ① GitHub風 練習量ヒートマップ（グリーンベルト / 草グラフ）
// =========================================================================

export function getActivityIntensity(entry) {
  const sessions = toNonNegInt(entry?.sessions);
  const actions = toNonNegInt(entry?.actions);
  if (sessions === 0 && actions === 0) return 0;
  const effort = actions + sessions * 5;
  if (effort <= 15) return 1;
  if (effort <= 35) return 2;
  if (effort <= 70) return 3;
  return 4;
}

export function computeActivityStats(dailyActivity, { now = new Date() } = {}) {
  const safeMap = isPlainObject(dailyActivity) ? dailyActivity : {};
  const todayKey = toLocalDateKey(now);

  const activeSet = new Set();
  for (const [key, val] of Object.entries(safeMap)) {
    if (!parseLocalDateKey(key)) continue;
    const s = toNonNegInt(val?.sessions);
    const a = toNonNegInt(val?.actions);
    if (s > 0 || a > 0) activeSet.add(key);
  }

  const activeKeys = Array.from(activeSet).sort();
  const totalActiveDays = activeSet.size;

  // 連続日数（今日未練習でも昨日まで続いていればストリーク継続表示）
  let currentStreak = 0;
  let cursor = null;
  if (activeSet.has(todayKey)) {
    cursor = todayKey;
  } else {
    const yesterday = addDaysLocal(todayKey, -1);
    if (activeSet.has(yesterday)) {
      cursor = yesterday;
    }
  }
  while (cursor && activeSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysLocal(cursor, -1);
  }

  // 最長連続日数
  let longestStreak = 0;
  let run = 0;
  let prevKey = null;
  for (const key of activeKeys) {
    if (prevKey && addDaysLocal(prevKey, 1) === key) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevKey = key;
  }

  const todayEntry = safeMap[todayKey];
  return {
    currentStreak,
    longestStreak,
    totalActiveDays,
    todayKey,
    todaySessions: toNonNegInt(todayEntry?.sessions),
    todayActions: toNonNegInt(todayEntry?.actions),
  };
}

export function buildHeatmapModel(dailyActivity, { weeks = HEATMAP_DEFAULT_WEEKS, now = new Date() } = {}) {
  const clampedWeeks = Math.max(12, Math.min(20, Math.round(Number(weeks) || HEATMAP_DEFAULT_WEEKS)));
  const safeMap = isPlainObject(dailyActivity) ? dailyActivity : {};
  const todayKey = toLocalDateKey(now);
  const todayDate = parseLocalDateKey(todayKey) || new Date();
  const todayDow = todayDate.getDay(); // 0:日 .. 6:土
  const currentWeekSunday = addDaysLocal(todayKey, -todayDow);
  const startDateKey = addDaysLocal(currentWeekSunday, -(clampedWeeks - 1) * 7);

  const cells = [];
  const monthLabels = [];
  let lastMonthCol = -99;

  for (let col = 0; col < clampedWeeks; col++) {
    let labelMonth = null;
    for (let row = 0; row < 7; row++) {
      const dateKey = addDaysLocal(startDateKey, col * 7 + row);
      const isFuture = dateKey > todayKey;
      const entry = safeMap[dateKey];
      const sessions = isFuture ? 0 : toNonNegInt(entry?.sessions);
      const actions = isFuture ? 0 : toNonNegInt(entry?.actions);
      const level = isFuture ? 0 : getActivityIntensity({ sessions, actions });
      cells.push({
        col,
        row,
        dateKey,
        sessions,
        actions,
        level,
        isToday: dateKey === todayKey,
        isFuture,
      });

      if (!isFuture && labelMonth === null) {
        const d = parseLocalDateKey(dateKey);
        if (d) {
          if (d.getDate() === 1) {
            labelMonth = d.getMonth() + 1;
          } else if (col === 0 && row === 0) {
            labelMonth = d.getMonth() + 1;
          }
        }
      }
    }

    if (labelMonth !== null && col - lastMonthCol >= 2) {
      monthLabels.push({ col, label: `${labelMonth}月` });
      lastMonthCol = col;
    }
  }

  return {
    weeks: clampedWeeks,
    startDateKey,
    endDateKey: todayKey,
    cells,
    monthLabels,
    stats: computeActivityStats(safeMap, { now }),
  };
}

export function renderHeatmapSvg(model, { selectedDateKey = null } = {}) {
  const weeks = model?.weeks || HEATMAP_DEFAULT_WEEKS;
  const gridX = 22;
  const gridY = 17;
  const cellSize = 13;
  const gap = 3;
  const step = cellSize + gap;
  const viewW = gridX + weeks * step + 2;
  const viewH = gridY + 7 * step + 1;

  const dayLabels = [
    { row: 1, text: '月' },
    { row: 3, text: '水' },
    { row: 5, text: '金' },
  ]
    .map(
      (d) =>
        `<text x="${gridX - 5}" y="${gridY + d.row * step + 9.5}" text-anchor="end" font-size="8.5" font-weight="700" fill="#64748b">${d.text}</text>`
    )
    .join('');

  const monthLabelsHtml = (model?.monthLabels || [])
    .map(
      (m) =>
        `<text x="${gridX + m.col * step}" y="11" font-size="8.8" font-weight="800" fill="#475569">${escapeHtml(m.label)}</text>`
    )
    .join('');

  const rectsHtml = (model?.cells || [])
    .filter((c) => !c.isFuture)
    .map((c) => {
      const x = gridX + c.col * step;
      const y = gridY + c.row * step;
      const isSelected = Boolean(selectedDateKey && c.dateKey === selectedDateKey);
      const fill = HEATMAP_COLORS[c.level] || HEATMAP_COLORS[0];
      const cls = [
        'mlrn-hm-cell',
        isSelected ? 'is-selected' : '',
        c.isToday ? 'is-today' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const desc = c.sessions > 0 || c.actions > 0
        ? `${formatDateJa(c.dateKey)}: 練習${c.sessions}回 / ${c.actions}問・打`
        : `${formatDateJa(c.dateKey)}: 練習なし`;
      return `<rect class="${cls}" x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2.6" ry="2.6" fill="${fill}" data-action="hm-select" data-date="${c.dateKey}" data-level="${c.level}" tabindex="0" role="button" aria-label="${escapeHtml(desc)}"><title>${escapeHtml(desc)}</title></rect>`;
    })
    .join('');

  return `<svg class="mlrn-hm-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewW} ${viewH}" role="img" aria-label="直近${weeks}週間の練習量ヒートマップ">${monthLabelsHtml}${dayLabels}${rectsHtml}</svg>`;
}

export function buildHeatmapDetailHtml(cell) {
  if (!cell) {
    return '<span class="mlrn-hm-detail-empty">マスをタップまたはホバーすると日付ごとの練習量を見られるよ</span>';
  }
  const todayTag = cell.isToday ? '<span class="mlrn-hm-today-pill">今日</span>' : '';
  const hasAct = cell.sessions > 0 || cell.actions > 0;
  const swColor = HEATMAP_COLORS[cell.level] || HEATMAP_COLORS[0];
  const body = hasAct
    ? `<span class="mlrn-hm-detail-stat">練習 <strong>${cell.sessions}回</strong></span><span class="mlrn-hm-detail-stat">回答・打電 <strong>${cell.actions}</strong>問/打</span>`
    : '<span class="mlrn-hm-detail-zero">この日はまだ練習記録がありません</span>';

  return `
    <span class="mlrn-hm-detail-date">
      <span class="mlrn-hm-swatch" style="background:${swColor};" aria-hidden="true"></span>
      <strong>${escapeHtml(formatDateJa(cell.dateKey))}</strong>
      ${todayTag}
    </span>
    <span class="mlrn-hm-detail-stats">${body}</span>
  `.trim();
}

// =========================================================================
// ② 2分間タイムアタック 上達推移グラフ（指標切替・Lvフィルタ・詳細カード）
// =========================================================================

export function getMetricValue(entry, metric = 'score') {
  if (!entry) return 0;
  if (metric === 'correct') return toNonNegInt(entry.correct);
  if (metric === 'accuracy') return Math.max(0, Math.min(100, Math.round(Number(entry.accuracy) || 0)));
  return Math.max(0, Math.round(Number(entry.score) || 0));
}

function calcNiceMax(rawMax, tickCount = 4) {
  const safe = Math.max(1, Number(rawMax) || 1);
  const roughStep = safe / tickCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const fraction = roughStep / magnitude;
  let niceFraction = 1;
  if (fraction <= 1) niceFraction = 1;
  else if (fraction <= 2) niceFraction = 2;
  else if (fraction <= 2.5) niceFraction = 2.5;
  else if (fraction <= 5) niceFraction = 5;
  else niceFraction = 10;
  const step = niceFraction * magnitude;
  return Math.max(step * tickCount, Math.ceil(safe / step) * step);
}

export function summarizeTaHistory(entries, metric = 'score') {
  const list = Array.isArray(entries) ? entries : [];
  if (list.length === 0) {
    return {
      count: 0,
      bestScoreEntry: null,
      bestCorrectEntry: null,
      recentAvg: null,
      latestEntry: null,
      prevEntry: null,
      latestDelta: null,
    };
  }

  let bestScoreEntry = list[0];
  let bestCorrectEntry = list[0];
  for (const e of list) {
    if (e.score >= bestScoreEntry.score) bestScoreEntry = e;
    if (e.correct > bestCorrectEntry.correct || (e.correct === bestCorrectEntry.correct && e.score >= bestCorrectEntry.score)) {
      bestCorrectEntry = e;
    }
  }

  const recentSlice = list.slice(-5);
  const recentAvg = Math.round(
    recentSlice.reduce((sum, e) => sum + getMetricValue(e, metric), 0) / recentSlice.length
  );
  const latestEntry = list[list.length - 1];
  const prevEntry = list.length >= 2 ? list[list.length - 2] : null;
  const latestDelta = prevEntry
    ? getMetricValue(latestEntry, metric) - getMetricValue(prevEntry, metric)
    : null;

  return {
    count: list.length,
    bestScoreEntry,
    bestCorrectEntry,
    recentAvg,
    latestEntry,
    prevEntry,
    latestDelta,
  };
}

export function renderTaProgressChartSvg(entries, { metric = 'score', selectedIndex = null, maxPoints = 30 } = {}) {
  const list = Array.isArray(entries) ? entries : [];
  if (list.length === 0) {
    return { svgHtml: '', plottedEntries: [], selectedIdx: -1, totalCount: 0 };
  }

  const limit = Math.max(2, Math.round(Number(maxPoints) || 30));
  const plottedEntries = list.length > limit ? list.slice(-limit) : list.slice();
  const meta = getMetricMeta(metric);
  const values = plottedEntries.map((e) => getMetricValue(e, metric));
  const bestVal = Math.max(...values);

  const viewW = 460;
  const viewH = 190;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 26;
  const padBottom = 28;
  const plotW = viewW - padLeft - padRight;
  const plotH = viewH - padTop - padBottom;
  const baseLineY = padTop + plotH;

  let yMin = 0;
  let yMax = 100;
  let ticks = [0, 25, 50, 75, 100];
  if (metric !== 'accuracy') {
    const floorMin = metric === 'score' ? 1000 : 10;
    const rawMax = Math.max(bestVal * 1.12, floorMin);
    yMax = calcNiceMax(rawMax, 4);
    const step = yMax / 4;
    ticks = [0, step, step * 2, step * 3, yMax].map((v) => Math.round(v));
  }

  const xOf = (idx) => {
    if (plottedEntries.length === 1) {
      return padLeft + plotW / 2;
    }
    return padLeft + (idx / (plottedEntries.length - 1)) * plotW;
  };
  const yOf = (val) => {
    const ratio = (val - yMin) / Math.max(1, yMax - yMin);
    const clamped = Math.max(0, Math.min(1, ratio));
    return padTop + plotH - clamped * plotH;
  };

  const selectedIdx =
    Number.isInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex < plottedEntries.length
      ? selectedIndex
      : plottedEntries.length - 1;

  // Y軸グリッド＆目盛
  const gridHtml = ticks
    .map((tick) => {
      const y = yOf(tick);
      const label = metric === 'accuracy' ? `${tick}%` : tick.toLocaleString();
      return `
        <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${padLeft + plotW}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>
        <text x="${padLeft - 7}" y="${(y + 3.8).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="700" fill="#64748b">${escapeHtml(label)}</text>
      `;
    })
    .join('');

  // 自己ベスト破線ライン（最大点の左右位置を避けてラベル重なりを防止）
  const bestY = yOf(bestVal);
  const bestLabelText = `BEST ${bestVal.toLocaleString()}${meta.unit}`;
  const bestLabelY = Math.max(13, bestY - 6);
  const bestPointIdx = values.indexOf(bestVal);
  const bestOnRightHalf = values.length === 1 || bestPointIdx >= values.length / 2;
  const bestLabelX = bestOnRightHalf ? padLeft + 2 : padLeft + plotW;
  const bestLabelAnchor = bestOnRightHalf ? 'start' : 'end';
  const bestLineHtml = `
    <line x1="${padLeft}" y1="${bestY.toFixed(1)}" x2="${padLeft + plotW}" y2="${bestY.toFixed(1)}" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="5 4"/>
    <text x="${bestLabelX}" y="${bestLabelY.toFixed(1)}" text-anchor="${bestLabelAnchor}" font-size="10.5" font-weight="900" fill="#b45309">${escapeHtml(bestLabelText)}</text>
  `;

  // 折れ線＋エリア（2件以上） / 単点ガイド（1件）
  const points = plottedEntries.map((entry, idx) => ({
    idx,
    entry,
    val: values[idx],
    x: xOf(idx),
    y: yOf(values[idx]),
  }));

  let defsHtml = '';
  let seriesHtml = '';
  if (points.length >= 2) {
    const gradId = `mlrnTaAreaGrad-${meta.id}`;
    defsHtml = `
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${meta.gradTop}"/>
          <stop offset="100%" stop-color="${meta.gradBottom}"/>
        </linearGradient>
      </defs>
    `;
    const polyPts = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath = `M ${points[0].x.toFixed(1)} ${baseLineY.toFixed(1)} ` +
      points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
      ` L ${points[points.length - 1].x.toFixed(1)} ${baseLineY.toFixed(1)} Z`;
    seriesHtml = `
      <path d="${areaPath}" fill="url(#${gradId})"/>
      <polyline points="${polyPts}" fill="none" stroke="${meta.color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    `;
  } else {
    const p = points[0];
    const valueLabelY = Math.max(padTop + 12, p.y - 11);
    seriesHtml = `
      <line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${p.x.toFixed(1)}" y2="${baseLineY.toFixed(1)}" stroke="${meta.color}" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.55"/>
      <text x="${p.x.toFixed(1)}" y="${valueLabelY.toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="900" fill="${meta.color}">${escapeHtml(`${p.val.toLocaleString()}${meta.unit}`)}</text>
    `;
  }

  // X軸日付ラベル（最大5点まで均等配置）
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
      return `<text x="${p.x.toFixed(1)}" y="${viewH - 8}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#64748b">${escapeHtml(formatDateShort(p.entry.dateKey))}</text>`;
    })
    .join('');

  // 各点のマーカー＆大きめタップ判定円
  const dotsHtml = points
    .map((p) => {
      const isSelected = p.idx === selectedIdx;
      const tip = `${formatDateTimeLocal(p.entry.at)} ${p.entry.stage}: ${p.entry.score.toLocaleString()}点 / 正解${p.entry.correct}問 / ${p.entry.accuracy}% (${p.entry.rank})`;
      return `
        <circle class="mlrn-chart-dot${isSelected ? ' is-selected' : ''}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isSelected ? '5.8' : '4.2'}" fill="${isSelected ? '#ffffff' : meta.color}" stroke="${isSelected ? meta.color : '#ffffff'}" stroke-width="${isSelected ? '3' : '1.8'}" data-dot-idx="${p.idx}"/>
        <circle class="mlrn-chart-hit" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="14" fill="transparent" data-action="ta-point-select" data-idx="${p.idx}" tabindex="0" role="button" aria-label="${escapeHtml(tip)}"><title>${escapeHtml(tip)}</title></circle>
      `;
    })
    .join('');

  const svgHtml = `<svg class="mlrn-chart-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewW} ${viewH}" role="img" aria-label="2分間タイムアタック ${escapeHtml(meta.label)}の推移グラフ">${defsHtml}${gridHtml}${bestLineHtml}${seriesHtml}${xLabelsHtml}${dotsHtml}</svg>`;

  return {
    svgHtml,
    plottedEntries,
    selectedIdx,
    totalCount: list.length,
  };
}

export function buildTaPointDetailHtml(entry) {
  if (!entry) {
    return '<div class="mlrn-ta-point-empty">グラフの点をタップすると記録の詳細が表示されるよ</div>';
  }
  const tone = getRankTone(entry.rank);
  const partialPart = entry.partial > 0 ? ` / 部分${entry.partial}` : '';
  return `
    <div class="mlrn-tpd-main">
      <div class="mlrn-tpd-rank tone-${tone}">${escapeHtml(entry.rank)}</div>
      <div class="mlrn-tpd-info">
        <div class="mlrn-tpd-top">
          <strong>${escapeHtml(formatDateTimeLocal(entry.at))}</strong>
          <span class="mlrn-tpd-lv">${escapeHtml(entry.stage)}</span>
          <span class="mlrn-tpd-wpm">${entry.wpm} WPM</span>
        </div>
        <div class="mlrn-tpd-metrics">
          <span>スコア <strong>${entry.score.toLocaleString()}点</strong></span>
          <span>正解 <strong>${entry.correct}問</strong>${escapeHtml(partialPart)}</span>
          <span>正答率 <strong>${entry.accuracy}%</strong></span>
          <span class="mlrn-tpd-pm">パス${entry.pass} / ミス${entry.miss}</span>
        </div>
      </div>
    </div>
  `.trim();
}

function formatDeltaText(delta, unit) {
  if (delta === null || delta === undefined || !Number.isFinite(delta)) return '';
  if (delta > 0) return `+${delta.toLocaleString()}${unit}`;
  if (delta < 0) return `${delta.toLocaleString()}${unit}`;
  return `±0${unit}`;
}

export function renderGrowthDashboardHtml({
  progress,
  metric = 'score',
  levelFilter = 'all',
  selectedDateKey = null,
  selectedTaIndex = null,
  reactionLevelFilter = 'all',
  selectedReactionIndex = null,
  now = new Date(),
} = {}) {
  const safeProgress = normalizeProgress(progress);
  const safeMetric = getMetricMeta(metric).id;
  const metricMeta = getMetricMeta(safeMetric);
  const safeLevel = GROWTH_LEVEL_FILTERS.some((f) => f.id === levelFilter) ? levelFilter : 'all';
  const safeReactionLevel = GROWTH_LEVEL_FILTERS.some((f) => f.id === reactionLevelFilter)
    ? reactionLevelFilter
    : 'all';

  // ① Heatmap
  const hmModel = buildHeatmapModel(safeProgress.dailyActivity, {
    weeks: HEATMAP_DEFAULT_WEEKS,
    now,
  });
  const cellMap = new Map();
  for (const c of hmModel.cells) {
    if (!c.isFuture) cellMap.set(c.dateKey, c);
  }
  const resolvedDateKey =
    selectedDateKey && cellMap.has(selectedDateKey) ? selectedDateKey : hmModel.stats.todayKey;
  const selectedCell = cellMap.get(resolvedDateKey) || null;
  const hmSvgHtml = renderHeatmapSvg(hmModel, { selectedDateKey: resolvedDateKey });
  const legendSwatches = HEATMAP_COLORS.map(
    (col) => `<span class="mlrn-hm-legend-box" style="background:${col};" aria-hidden="true"></span>`
  ).join('');

  // ② Reaction Speed Progress Chart (Clock Mode)
  const filteredReaction = filterReactionHistory(safeProgress.reactionHistory, safeReactionLevel);
  const reactionSummary = summarizeReactionHistory(filteredReaction);
  const reactionChart = renderReactionProgressChartSvg(filteredReaction, {
    selectedIndex: selectedReactionIndex,
    maxPoints: 30,
  });
  const selectedReactionEntry =
    reactionChart.selectedIdx >= 0
      ? reactionChart.plottedEntries[reactionChart.selectedIdx] || null
      : null;

  const reactionLevelButtonsHtml = GROWTH_LEVEL_FILTERS.map(
    (f) => `
      <button type="button" class="mlrn-growth-lv-btn is-reaction${f.id === safeReactionLevel ? ' is-active' : ''}" data-action="growth-reaction-level" data-level="${f.id}" aria-pressed="${f.id === safeReactionLevel ? 'true' : 'false'}">
        ${escapeHtml(f.label)}
      </button>
    `
  ).join('');

  const latestLessonText = reactionSummary.latestLessonEntry
    ? formatLessonDurationJa(reactionSummary.latestLessonEntry.lessonTotalMs)
    : '—';
  const lessonDeltaClass =
    reactionSummary.latestLessonDeltaMs === null
      ? ''
      : reactionSummary.latestLessonDeltaMs < 0
        ? ' is-up'
        : reactionSummary.latestLessonDeltaMs > 0
          ? ' is-down'
          : '';
  const latestLessonSub =
    reactionSummary.latestLessonDeltaMs !== null
      ? `<span class="mlrn-g-delta${lessonDeltaClass}">前回比 ${escapeHtml(formatLessonDeltaText(reactionSummary.latestLessonDeltaMs))}</span>`
      : reactionSummary.fastestLessonEntry
        ? `最速 ${escapeHtml(formatLessonDurationJa(reactionSummary.fastestLessonEntry.lessonTotalMs))}`
        : '新3分計測で記録';

  const fastestAvgText = reactionSummary.fastestEntry
    ? formatReactionSec(reactionSummary.fastestEntry.avgMs, 2)
    : '—';
  const fastestAvgSub = reactionSummary.fastestEntry
    ? `${TA_LEVEL_LABELS[reactionSummary.fastestEntry.level] || reactionSummary.fastestEntry.level}・${reactionSummary.fastestEntry.wpm}WPM`
    : 'まだ記録なし';

  const recentReactText =
    reactionSummary.recentAvgMs !== null
      ? formatReactionSec(reactionSummary.recentAvgMs, 2)
      : '—';
  const reactDeltaClass =
    reactionSummary.latestDeltaMs === null
      ? ''
      : reactionSummary.latestDeltaMs < 0
        ? ' is-up'
        : reactionSummary.latestDeltaMs > 0
          ? ' is-down'
          : '';
  const recentReactSub =
    reactionSummary.latestDeltaMs !== null
      ? `<span class="mlrn-g-delta${reactDeltaClass}">前回比 ${escapeHtml(formatReactionDeltaText(reactionSummary.latestDeltaMs))}</span>`
      : reactionSummary.count === 1
        ? '1回分の記録'
        : '2回以上で比較';

  const weakSummaryVal = reactionSummary.latestWeakEntry
    ? reactionSummary.latestWeakEntry.weakCount === 0
      ? '0問 🎉'
      : `${reactionSummary.latestWeakEntry.weakCount}問`
    : `${reactionSummary.count}回`;
  const weakSummarySub = reactionSummary.latestWeakEntry
    ? `直近平均 ${reactionSummary.recentWeakAvg}問・累計${reactionSummary.count}回`
    : '新計測で苦手数集計';

  let reactionChartHtml = '';
  if (filteredReaction.length === 0) {
    const emptyReactLabel =
      safeReactionLevel === 'all'
        ? '総合テスト（時計モード）'
        : `${TA_LEVEL_LABELS[safeReactionLevel] || safeReactionLevel} の時計モード`;
    reactionChartHtml = `
      <div class="mlrn-growth-empty">
        <div class="mlrn-growth-empty-icon">⏱️</div>
        <div class="mlrn-growth-empty-title">${escapeHtml(emptyReactLabel)}の記録はまだありません</div>
        <div class="mlrn-growth-empty-desc">総合テストで「⏱️ 時計 ON（全体3分制限）」にして完走すると、全体クリアタイム・平均反応時間の推移グラフ・苦手文字まとめが自動で記録されます！</div>
        <button type="button" class="mlrn-btn mlrn-btn-primary" data-action="growth-go-comp">🏆 総合テスト画面へ</button>
      </div>
    `;
  } else {
    const singleReactGuide =
      filteredReaction.length === 1
        ? '<div class="mlrn-chart-single-guide">💡 いま1回分の記録だよ！もう1回「時計ON」で完走すると折れ線グラフでスピード上達が見えます</div>'
        : '';
    const reactWindowNote =
      reactionChart.totalCount > reactionChart.plottedEntries.length
        ? `<div class="mlrn-chart-note">※ グラフは直近${reactionChart.plottedEntries.length}件を表示中（全${reactionChart.totalCount}件から自己最速を集計）</div>`
        : '';
    const weakChipsHtml = reactionSummary.topWeakItems.length > 0
      ? `
        <div class="mlrn-weak-summary-box">
          <div class="mlrn-weak-summary-title">🐢 直近の苦手文字まとめ（タップで700Hz再生）</div>
          <div class="mlrn-weak-chips">
            ${reactionSummary.topWeakItems
              .map(
                (item) => `
                  <button type="button" class="mlrn-weak-chip" data-action="preview-char" data-char="${escapeHtml(item.target)}">
                    <span class="mlrn-weak-chip-target">🔊 ${escapeHtml(item.target)}</span>
                    <span class="mlrn-weak-chip-time">${escapeHtml(formatReactionSec(item.avgElapsedMs, 2))}</span>
                    <span class="mlrn-weak-chip-meta">${item.appearances}回${item.missCount > 0 ? `・ミス${item.missCount}` : ''}</span>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
      `
      : reactionSummary.weakMeasuredCount > 0
        ? '<div class="mlrn-weak-zero-note">🎉 直近の計測では苦手文字ゼロ！この調子で維持しよう！</div>'
        : '';

    reactionChartHtml = `
      <div class="mlrn-chart-frame">
        ${reactionChart.svgHtml}
        ${singleReactGuide}
        ${reactWindowNote}
      </div>
      <div class="mlrn-reaction-point-detail" aria-live="polite">
        ${buildReactionPointDetailHtml(selectedReactionEntry)}
      </div>
      ${weakChipsHtml}
    `;
  }

  // ③ TA Progress Chart
  const filtered = filterTaHistory(safeProgress.taHistory, safeLevel);
  const summary = summarizeTaHistory(filtered, safeMetric);
  const chart = renderTaProgressChartSvg(filtered, {
    metric: safeMetric,
    selectedIndex: selectedTaIndex,
    maxPoints: 30,
  });
  const selectedTaEntry =
    chart.selectedIdx >= 0 ? chart.plottedEntries[chart.selectedIdx] || null : null;

  const metricButtonsHtml = GROWTH_METRICS.map(
    (m) => `
      <button type="button" class="mlrn-growth-seg-btn${m.id === safeMetric ? ' is-active' : ''}" data-action="growth-metric" data-metric="${m.id}" aria-pressed="${m.id === safeMetric ? 'true' : 'false'}">
        ${escapeHtml(m.id === 'correct' ? '正解数（問）' : m.id === 'accuracy' ? '正答率（%）' : '総合スコア')}
      </button>
    `
  ).join('');

  const levelButtonsHtml = GROWTH_LEVEL_FILTERS.map(
    (f) => `
      <button type="button" class="mlrn-growth-lv-btn${f.id === safeLevel ? ' is-active' : ''}" data-action="growth-level" data-level="${f.id}" aria-pressed="${f.id === safeLevel ? 'true' : 'false'}">
        ${escapeHtml(f.label)}
      </button>
    `
  ).join('');

  const bestScoreText = summary.bestScoreEntry
    ? `${summary.bestScoreEntry.score.toLocaleString()}点`
    : '—';
  const bestScoreLv = summary.bestScoreEntry
    ? (TA_LEVEL_LABELS[summary.bestScoreEntry.level] || summary.bestScoreEntry.stage)
    : '';
  const bestScoreSub = summary.bestScoreEntry
    ? `${bestScoreLv}・ランク${summary.bestScoreEntry.rank}`
    : 'まだ記録なし';

  const bestCorrectText = summary.bestCorrectEntry
    ? `${summary.bestCorrectEntry.correct}問`
    : '—';
  const bestCorrectLv = summary.bestCorrectEntry
    ? (TA_LEVEL_LABELS[summary.bestCorrectEntry.level] || summary.bestCorrectEntry.stage)
    : '';
  const bestCorrectSub = summary.bestCorrectEntry
    ? `${bestCorrectLv}・${summary.bestCorrectEntry.wpm}WPM`
    : 'まだ記録なし';

  const avgText =
    summary.recentAvg !== null
      ? `${summary.recentAvg.toLocaleString()}${metricMeta.unit}`
      : '—';
  const deltaClass =
    summary.latestDelta === null
      ? ''
      : summary.latestDelta > 0
        ? ' is-up'
        : summary.latestDelta < 0
          ? ' is-down'
          : '';
  const avgSub =
    summary.latestDelta !== null
      ? `<span class="mlrn-g-delta${deltaClass}">前回比 ${escapeHtml(formatDeltaText(summary.latestDelta, metricMeta.unit))}</span>`
      : summary.count === 1
        ? '1回分の記録'
        : '2回以上で比較';

  let chartSectionHtml = '';
  if (filtered.length === 0) {
    const emptyTargetLabel =
      safeLevel === 'all' ? '2分間タイムアタック' : `${TA_LEVEL_LABELS[safeLevel] || safeLevel} の2分間タイムアタック`;
    chartSectionHtml = `
      <div class="mlrn-growth-empty">
        <div class="mlrn-growth-empty-icon">📈</div>
        <div class="mlrn-growth-empty-title">${escapeHtml(emptyTargetLabel)}の記録はまだありません</div>
        <div class="mlrn-growth-empty-desc">総合テストをクリアして2分間タイムアタックに挑戦すると、スコア・正解数・正答率の上達グラフが自動で描かれます！</div>
        <button type="button" class="mlrn-btn mlrn-btn-primary" data-action="growth-go-comp">🏆 総合テスト画面へ</button>
      </div>
    `;
  } else {
    const singleGuideHtml = filtered.length === 1
      ? '<div class="mlrn-chart-single-guide">💡 いま1回分の記録だよ！もう1回プレイすると折れ線グラフがつながって上達が見えます</div>'
      : '';
    const windowNoteHtml = chart.totalCount > chart.plottedEntries.length
      ? `<div class="mlrn-chart-note">※ グラフは直近${chart.plottedEntries.length}件を表示中（全${chart.totalCount}件から最高値を集計）</div>`
      : '';

    chartSectionHtml = `
      <div class="mlrn-chart-frame">
        ${chart.svgHtml}
        ${singleGuideHtml}
        ${windowNoteHtml}
      </div>
      <div class="mlrn-ta-point-detail" aria-live="polite">
        ${buildTaPointDetailHtml(selectedTaEntry)}
      </div>
    `;
  }

  // 直近10件の記録リスト（新しい順）
  const recentTen = filtered.slice(-10).reverse();
  const windowOffset = Math.max(0, filtered.length - chart.plottedEntries.length);
  const recentListHtml = recentTen.length === 0
    ? ''
    : `
      <div class="mlrn-ta-hist-box">
        <div class="mlrn-ta-hist-head">
          <span>🗂️ 直近の記録（${safeLevel === 'all' ? 'すべて' : escapeHtml(TA_LEVEL_LABELS[safeLevel] || safeLevel)}・最新${recentTen.length}件）</span>
          <span class="mlrn-ta-hist-total">累計 ${filtered.length}回</span>
        </div>
        <div class="mlrn-ta-hist-list">
          ${recentTen
            .map((entry, revIdx) => {
              const absIdx = filtered.length - 1 - revIdx;
              const plotIdx = absIdx - windowOffset;
              const isSelected = plotIdx === chart.selectedIdx;
              const tone = getRankTone(entry.rank);
              return `
                <button type="button" class="mlrn-ta-hist-row${isSelected ? ' is-selected' : ''}" data-action="ta-hist-select" data-idx="${plotIdx}">
                  <span class="mlrn-ta-hist-left">
                    <span class="mlrn-tpd-rank is-sm tone-${tone}">${escapeHtml(entry.rank)}</span>
                    <span class="mlrn-ta-hist-meta">
                      <strong>${escapeHtml(entry.stage)}</strong>
                      <span class="mlrn-ta-hist-date">${escapeHtml(formatDateTimeLocal(entry.at))} / ${entry.wpm}WPM</span>
                    </span>
                  </span>
                  <span class="mlrn-ta-hist-right">
                    <strong>${entry.score.toLocaleString()}点</strong>
                    <span class="mlrn-ta-hist-sub">${entry.correct}問 / ${entry.accuracy}%</span>
                  </span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

  const html = `
    <div class="mlrn-growth-view">
      <div class="mlrn-growth-header">
        <div>
          <h3 class="mlrn-growth-title">📊 成長記録 ＆ 上達グラフ</h3>
          <div class="mlrn-growth-subtitle">毎日の練習リズムと、2分間タイムアタックの上達推移をひと目で確認！</div>
        </div>
        <button type="button" class="mlrn-btn mlrn-btn-soft mlrn-growth-close-btn" data-action="close-growth">← 練習に戻る</button>
      </div>

      <section class="mlrn-growth-card" aria-label="練習量ヒートマップ">
        <div class="mlrn-growth-card-head">
          <div class="mlrn-growth-card-title">🟩 練習量ヒートマップ（直近16週間）</div>
          <div class="mlrn-hm-legend" aria-label="色の凡例：少から多">
            <span>少</span>
            ${legendSwatches}
            <span>多</span>
          </div>
        </div>

        <div class="mlrn-growth-kpi-row">
          <div class="mlrn-growth-kpi">
            <span class="mlrn-growth-kpi-lbl">🔥 連続練習</span>
            <span class="mlrn-growth-kpi-val">${hmModel.stats.currentStreak}日</span>
            <span class="mlrn-growth-kpi-sub">最長 ${hmModel.stats.longestStreak}日</span>
          </div>
          <div class="mlrn-growth-kpi">
            <span class="mlrn-growth-kpi-lbl">📅 累計練習日</span>
            <span class="mlrn-growth-kpi-val">${hmModel.stats.totalActiveDays}日</span>
            <span class="mlrn-growth-kpi-sub">ローカル日付基準</span>
          </div>
          <div class="mlrn-growth-kpi">
            <span class="mlrn-growth-kpi-lbl">⚡ 今日の練習</span>
            <span class="mlrn-growth-kpi-val">${hmModel.stats.todaySessions}回</span>
            <span class="mlrn-growth-kpi-sub">${hmModel.stats.todayActions}問・打</span>
          </div>
        </div>

        <div class="mlrn-hm-scroll">
          ${hmSvgHtml}
        </div>
        <div class="mlrn-hm-detail" aria-live="polite">
          ${buildHeatmapDetailHtml(selectedCell)}
        </div>
      </section>

      <section class="mlrn-growth-card" aria-label="反応スピード推移グラフ（時計モード）">
        <div class="mlrn-growth-card-head">
          <div class="mlrn-growth-card-title">⏱️ 反応スピード推移（時計モード）</div>
          <span class="mlrn-growth-cap-note">最新${REACTION_HISTORY_MAX}件まで保存</span>
        </div>

        <div class="mlrn-growth-controls">
          <div class="mlrn-growth-lv-row" role="group" aria-label="反応スピードのレベルフィルタ">
            ${reactionLevelButtonsHtml}
          </div>
        </div>

        <div class="mlrn-growth-kpi-row is-four">
          <div class="mlrn-growth-kpi">
            <span class="mlrn-growth-kpi-lbl">🏁 最新全体タイム</span>
            <span class="mlrn-growth-kpi-val">${escapeHtml(latestLessonText)}</span>
            <span class="mlrn-growth-kpi-sub">${latestLessonSub}</span>
          </div>
          <div class="mlrn-growth-kpi">
            <span class="mlrn-growth-kpi-lbl">🏆 自己最速平均</span>
            <span class="mlrn-growth-kpi-val">${escapeHtml(fastestAvgText)}</span>
            <span class="mlrn-growth-kpi-sub">${escapeHtml(fastestAvgSub)}</span>
          </div>
          <div class="mlrn-growth-kpi">
            <span class="mlrn-growth-kpi-lbl">⚡ 直近平均（5回）</span>
            <span class="mlrn-growth-kpi-val">${escapeHtml(recentReactText)}</span>
            <span class="mlrn-growth-kpi-sub">${recentReactSub}</span>
          </div>
          <div class="mlrn-growth-kpi">
            <span class="mlrn-growth-kpi-lbl">🐢 苦手数サマリー</span>
            <span class="mlrn-growth-kpi-val">${escapeHtml(weakSummaryVal)}</span>
            <span class="mlrn-growth-kpi-sub">${escapeHtml(weakSummarySub)}</span>
          </div>
        </div>

        ${reactionChartHtml}
      </section>

      <section class="mlrn-growth-card" aria-label="2分間タイムアタック上達推移グラフ">
        <div class="mlrn-growth-card-head">
          <div class="mlrn-growth-card-title">⏱️ 2分間タイムアタック 上達推移</div>
          <span class="mlrn-growth-cap-note">最新${TA_HISTORY_MAX}件まで保存</span>
        </div>

        <div class="mlrn-growth-controls">
          <div class="mlrn-growth-seg" role="group" aria-label="指標切替">
            ${metricButtonsHtml}
          </div>
          <div class="mlrn-growth-lv-row" role="group" aria-label="レベルフィルタ">
            ${levelButtonsHtml}
          </div>
        </div>

        <div class="mlrn-growth-kpi-row">
          <div class="mlrn-growth-kpi">
            <span class="mlrn-growth-kpi-lbl">🏆 自己ベスト</span>
            <span class="mlrn-growth-kpi-val">${escapeHtml(bestScoreText)}</span>
            <span class="mlrn-growth-kpi-sub">${escapeHtml(bestScoreSub)}</span>
          </div>
          <div class="mlrn-growth-kpi">
            <span class="mlrn-growth-kpi-lbl">🎯 最高正解数</span>
            <span class="mlrn-growth-kpi-val">${escapeHtml(bestCorrectText)}</span>
            <span class="mlrn-growth-kpi-sub">${escapeHtml(bestCorrectSub)}</span>
          </div>
          <div class="mlrn-growth-kpi">
            <span class="mlrn-growth-kpi-lbl">📈 直近平均</span>
            <span class="mlrn-growth-kpi-val">${escapeHtml(avgText)}</span>
            <span class="mlrn-growth-kpi-sub">${avgSub}</span>
          </div>
        </div>

        ${chartSectionHtml}
        ${recentListHtml}
      </section>
    </div>
  `.trim();

  return {
    html,
    cellMap,
    plottedEntries: chart.plottedEntries,
    plottedReactionEntries: reactionChart.plottedEntries,
    selectedDateKey: resolvedDateKey,
    selectedTaIdx: chart.selectedIdx,
    selectedReactionIdx: reactionChart.selectedIdx,
  };
}
