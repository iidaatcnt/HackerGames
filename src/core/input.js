/**
 * HackerGames Core - Input Mode Detector
 * タッチ / キーボード入力モードの自動判定・切替モジュール
 */

const VALID_MODES = new Set(['touch', 'keyboard']);
const listeners = new Set();

function detectInitialMode() {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      return window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard';
    } catch {
      return 'keyboard';
    }
  }
  return 'keyboard';
}

let currentMode = detectInitialMode();
let initialized = false;

function notifyListeners(mode) {
  for (const cb of listeners) {
    try {
      cb(mode);
    } catch (err) {
      console.error('[core/input] mode change listener error:', err);
    }
  }
}

/**
 * 現在の入力モードを取得する
 * @returns {'touch' | 'keyboard'}
 */
export function getMode() {
  return currentMode;
}

/**
 * 入力モードを手動設定する（変更時のみリスナーに通知）
 * @param {'touch' | 'keyboard'} mode
 * @returns {'touch' | 'keyboard'}
 */
export function setMode(mode) {
  if (!VALID_MODES.has(mode)) {
    return currentMode;
  }
  if (mode !== currentMode) {
    currentMode = mode;
    notifyListeners(currentMode);
  }
  return currentMode;
}

/**
 * 入力モード変更時のリスナーを登録する
 * @param {(mode: 'touch' | 'keyboard') => void} cb
 * @returns {() => void} リスナー解除関数
 */
export function onModeChange(cb) {
  if (typeof cb !== 'function') {
    return () => {};
  }
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function initAutoDetection() {
  if (initialized || typeof window === 'undefined') {
    return;
  }
  initialized = true;

  window.addEventListener(
    'touchstart',
    () => {
      setMode('touch');
    },
    { passive: true, capture: true }
  );

  window.addEventListener(
    'pointerdown',
    (event) => {
      if (event && event.pointerType === 'touch') {
        setMode('touch');
      }
    },
    { passive: true, capture: true }
  );

  window.addEventListener(
    'keydown',
    () => {
      setMode('keyboard');
    },
    { passive: true, capture: true }
  );
}

initAutoDetection();

export const input = {
  getMode,
  setMode,
  onModeChange,
};

export default input;
