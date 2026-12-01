/**
 * HackerGames Core - Discord Share Helper
 * ゲーム結果をDiscord貼り付け用に見栄え良く整形してクリップボードへコピーする
 */

import { getSeasonInfo } from './score.js';

/**
 * Discord 貼り付け用の結果テキストを整形する
 * @param {{ gameTitle?: string, scoreText?: string, rank?: string, extra?: string }} params
 * @returns {string}
 */
export function formatResultText({ gameTitle = 'HackerGames', scoreText = '-', rank = '', extra = '' } = {}) {
  const { label } = getSeasonInfo();
  const lines = [
    `🎮 **${gameTitle}**`,
    `🏆 SCORE: **${scoreText}**`,
  ];

  if (rank !== undefined && rank !== null && String(rank).trim() !== '') {
    lines.push(`🏅 RANK: **${String(rank).trim()}**`);
  }

  if (extra !== undefined && extra !== null && String(extra).trim() !== '') {
    lines.push(`✨ ${String(extra).trim()}`);
  }

  lines.push(`📅 ${label}  #HackerGames`);
  return lines.join('\n');
}

function copyWithExecCommand(text) {
  if (typeof document === 'undefined' || !document.body) {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);

  let ok = false;
  try {
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    ok = typeof document.execCommand === 'function' && document.execCommand('copy');
  } catch {
    ok = false;
  } finally {
    document.body.removeChild(textarea);
  }

  return ok;
}

/**
 * Discord 貼り付け用のテキストをクリップボードへコピーする
 * @param {{ gameTitle: string, scoreText: string, rank?: string, extra?: string }} payload
 * @returns {Promise<boolean>}
 */
export async function copyResult(payload = {}) {
  const text = formatResultText(payload);

  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 権限不足や非HTTPS環境ではフォールバックへ
    }
  }

  return copyWithExecCommand(text);
}

export const share = {
  copyResult,
  formatResultText,
};

export default share;
