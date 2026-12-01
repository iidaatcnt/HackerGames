/**
 * HackerGames Core - Monthly Season Score Manager (JST)
 * 日本時間（UTC+9）基準で毎月1日 0:00 JST に自動リセットされるハイスコア管理
 */

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const STORAGE_PREFIX = 'hackergames:scores:';

const memoryFallback = new Map();

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // プライベートモード等で localStorage にアクセスできない場合はメモリへフォールバック
  }
  return null;
}

function getJstParts(date = new Date()) {
  const utcMs = date.getTime();
  const jstDate = new Date(utcMs + JST_OFFSET_MS);
  const year = jstDate.getUTCFullYear();
  const month = jstDate.getUTCMonth() + 1; // 1..12
  return { year, month, utcMs };
}

/**
 * 日本時間（JST = UTC+9）の年月 YYYY-MM を返す
 * @param {Date} [date]
 * @returns {string}
 */
export function getSeasonKey(date = new Date()) {
  const { year, month } = getJstParts(date);
  return `${year}-${String(month).padStart(2, '0')}`;
}

/**
 * 今月のシーズン情報を返す
 * @param {Date} [date]
 * @returns {{ seasonKey: string, label: string, daysLeft: number }}
 */
export function getSeasonInfo(date = new Date()) {
  const { year, month, utcMs } = getJstParts(date);
  const mm = String(month).padStart(2, '0');
  const seasonKey = `${year}-${mm}`;
  const label = `${year}.${mm} SEASON`;

  // 翌月1日 00:00:00 JST の UTC ミリ秒
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonthZeroBased = month === 12 ? 0 : month;
  const nextSeasonStartUtcMs = Date.UTC(nextYear, nextMonthZeroBased, 1, 0, 0, 0) - JST_OFFSET_MS;
  const remainingMs = Math.max(0, nextSeasonStartUtcMs - utcMs);
  const daysLeft = Math.max(1, Math.ceil(remainingMs / DAY_MS));

  return { seasonKey, label, daysLeft };
}

function loadSeasonMap(seasonKey) {
  const key = `${STORAGE_PREFIX}${seasonKey}`;
  const storage = getStorage();

  if (storage) {
    try {
      const raw = storage.getItem(key);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed;
      }
      return {};
    } catch {
      return {};
    }
  }

  return { ...(memoryFallback.get(key) || {}) };
}

function saveSeasonMap(seasonKey, data) {
  const key = `${STORAGE_PREFIX}${seasonKey}`;
  const storage = getStorage();

  if (storage) {
    try {
      storage.setItem(key, JSON.stringify(data));
      return;
    } catch {
      // 容量超過等でも落ちないようにメモリへ退避
    }
  }

  memoryFallback.set(key, { ...data });
}

/**
 * 今月の指定ゲームのハイスコアを取得する
 * @param {string} gameId
 * @returns {number}
 */
export function getBest(gameId) {
  if (!gameId || typeof gameId !== 'string') {
    return 0;
  }
  const seasonKey = getSeasonKey();
  const data = loadSeasonMap(seasonKey);
  const val = Number(data[gameId]);
  return Number.isFinite(val) ? val : 0;
}

/**
 * 今月のスコアを送信し、ハイスコアであれば更新する
 * @param {string} gameId
 * @param {number} value
 * @returns {{ isNewRecord: boolean, best: number, seasonKey: string }}
 */
export function submit(gameId, value) {
  const seasonKey = getSeasonKey();
  if (!gameId || typeof gameId !== 'string') {
    return { isNewRecord: false, best: 0, seasonKey };
  }

  const numericValue = Number(value);
  const data = loadSeasonMap(seasonKey);
  const prevBest = Number.isFinite(Number(data[gameId])) ? Number(data[gameId]) : 0;

  if (!Number.isFinite(numericValue)) {
    return { isNewRecord: false, best: prevBest, seasonKey };
  }

  if (numericValue > prevBest) {
    data[gameId] = numericValue;
    saveSeasonMap(seasonKey, data);
    return { isNewRecord: true, best: numericValue, seasonKey };
  }

  return { isNewRecord: false, best: prevBest, seasonKey };
}

/**
 * 今月の全ゲームのハイスコア一覧を返す
 * @returns {Record<string, number>}
 */
export function getAllBests() {
  const seasonKey = getSeasonKey();
  const data = loadSeasonMap(seasonKey);
  const result = {};

  for (const [gameId, rawVal] of Object.entries(data)) {
    const val = Number(rawVal);
    if (Number.isFinite(val)) {
      result[gameId] = val;
    }
  }

  return result;
}

export const score = {
  getSeasonKey,
  getSeasonInfo,
  getBest,
  submit,
  getAllBests,
};

export default score;
