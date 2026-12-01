/**
 * HackerGames Core - Entry Point
 * ポータルから各ゲームへ渡す共通コンテキスト (ctx) を生成する
 */

import { input } from './input.js';
import { sound } from './sound.js';
import { score } from './score.js';
import { share } from './share.js';

export { input } from './input.js';
export { sound } from './sound.js';
export { score } from './score.js';
export { share } from './share.js';

/**
 * ゲームの mount(container, ctx) に渡す共通コンテキストを生成する
 * @param {() => void} [onExit] ポータルトップへ戻るコールバック
 * @returns {{ sound: typeof sound, score: typeof score, share: typeof share, input: typeof input, onExit: () => void }}
 */
export function createCoreContext(onExit) {
  return {
    sound,
    score,
    share,
    input,
    onExit: typeof onExit === 'function' ? onExit : () => {},
  };
}

export default createCoreContext;
