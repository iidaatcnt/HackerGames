/**
 * モールス入門ラボ - 2分間タイムアタック（無線通信士トレーニング）純粋ロジック
 *
 * - 無線試験ベースの3段階採点（正解 / パス -20 / 誤答 -150）
 * - Lv.4 リアル通信「?」混ぜ部分受信判定（MA?IO → +40〜+70、MX?IO → 誤答 -150）
 * - 終了時の通信品質評価（ノーミス 1.25x / 正答率95%以上 1.1x / 正答率80%未満 精度見直しゲート）
 * - 総合テストクリア後の TA 解放判定＆後方互換の進捗更新
 */

export const TA_DURATION_SEC = 120;

export const TA_WPM_MULTIPLIERS = Object.freeze({
  5: 0.8,
  10: 1.0,
  15: 1.3,
  20: 1.6,
});

export const TA_SCORE_RULES = Object.freeze({
  correctBase: 100,
  comboStep: 15,
  comboCap: 150,
  passPenalty: -20,
  wrongPenalty: -150,
  partialMin: 40,
  partialMax: 70,
  noMissMultiplier: 1.25,
  highAccuracyMultiplier: 1.1,
  highAccuracyThreshold: 95,
  passAccuracyThreshold: 80,
});

export function getTaWpmMultiplier(wpm) {
  const num = Number(wpm);
  return TA_WPM_MULTIPLIERS[num] ?? 1.0;
}

/**
 * 全角英数字・全角？・小文字・空白を半角大文字へ正規化
 */
export function normalizeTaAnswer(raw) {
  return String(raw ?? '')
    .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[\s\u3000]+/g, '')
    .toUpperCase();
}

/**
 * Lv.4 タイムアタック綴り入力判定（リアル通信「?」混ぜ部分受信対応）
 * - 完全一致（? なし）: 'correct'
 * - '?' のみ: 'pass' (-20点)
 * - 同じ文字数で '?' を含み、'?' 以外がすべて正解と一致 & 一致文字>=1: 'partial' (+40〜+70点)
 * - それ以外（文字数違い / '?' 以外に誤字）: 'wrong' (-150点)
 */
export function evaluateTaTextAnswer(rawInput, rawTarget) {
  const normalized = normalizeTaAnswer(rawInput);
  const expected = normalizeTaAnswer(rawTarget);

  if (!normalized) {
    return {
      status: 'empty',
      normalized,
      expected,
      matchedCount: 0,
      unknownCount: 0,
      matchRatio: 0,
      partialPoints: 0,
    };
  }

  if (normalized === expected && !normalized.includes('?')) {
    return {
      status: 'correct',
      normalized,
      expected,
      matchedCount: expected.length,
      unknownCount: 0,
      matchRatio: 1,
      partialPoints: 0,
    };
  }

  if (/^\?+$/.test(normalized)) {
    return {
      status: 'pass',
      normalized,
      expected,
      matchedCount: 0,
      unknownCount: normalized.length,
      matchRatio: 0,
      partialPoints: 0,
    };
  }

  if (normalized.includes('?') && normalized.length === expected.length) {
    let matchedCount = 0;
    let unknownCount = 0;
    let hasMismatch = false;

    for (let i = 0; i < expected.length; i++) {
      if (normalized[i] === '?') {
        unknownCount += 1;
      } else if (normalized[i] === expected[i]) {
        matchedCount += 1;
      } else {
        hasMismatch = true;
        break;
      }
    }

    if (!hasMismatch && matchedCount >= 1 && unknownCount >= 1) {
      const matchRatio = matchedCount / expected.length;
      const rawPartial = Math.round(30 + matchRatio * 50);
      const partialPoints = Math.max(
        TA_SCORE_RULES.partialMin,
        Math.min(TA_SCORE_RULES.partialMax, rawPartial)
      );
      return {
        status: 'partial',
        normalized,
        expected,
        matchedCount,
        unknownCount,
        matchRatio,
        partialPoints,
      };
    }
  }

  return {
    status: 'wrong',
    normalized,
    expected,
    matchedCount: 0,
    unknownCount: 0,
    matchRatio: 0,
    partialPoints: 0,
  };
}

/**
 * 1問ごとの3段階（＋Lv.4部分受信）スコア計算
 */
export function scoreTaAnswer({ outcome, combo = 0, wpm = 15, partialPoints = 0 }) {
  const multiplier = getTaWpmMultiplier(wpm);

  if (outcome === 'correct') {
    const nextCombo = combo + 1;
    const comboBonus = Math.min((nextCombo - 1) * TA_SCORE_RULES.comboStep, TA_SCORE_RULES.comboCap);
    const delta = Math.round((TA_SCORE_RULES.correctBase + comboBonus) * multiplier);
    return {
      delta,
      nextCombo,
      comboBonus,
      wpmMultiplier: multiplier,
    };
  }

  if (outcome === 'pass') {
    return {
      delta: TA_SCORE_RULES.passPenalty,
      nextCombo: 0,
      comboBonus: 0,
      wpmMultiplier: multiplier,
    };
  }

  if (outcome === 'partial') {
    const clampedPartial = Math.max(
      TA_SCORE_RULES.partialMin,
      Math.min(TA_SCORE_RULES.partialMax, Math.round(partialPoints || TA_SCORE_RULES.partialMin))
    );
    return {
      delta: clampedPartial,
      nextCombo: 0,
      comboBonus: 0,
      wpmMultiplier: multiplier,
    };
  }

  return {
    delta: TA_SCORE_RULES.wrongPenalty,
    nextCombo: 0,
    comboBonus: 0,
    wpmMultiplier: multiplier,
  };
}

/**
 * 2分間タイムアタック終了時の通信品質評価
 */
export function evaluateTaResult({
  rawScore = 0,
  correct = 0,
  partial = 0,
  partialCreditSum = 0,
  pass = 0,
  wrong = 0,
  maxCombo = 0,
  wpm = 15,
}) {
  const total = correct + partial + pass + wrong;
  const effectiveHits = correct + (partialCreditSum > 0 ? partialCreditSum : partial * 0.5);
  const accuracy = total > 0 ? Math.round((effectiveHits / total) * 100) : 0;
  const passedAccuracyGate = total > 0 && correct >= 1 && accuracy >= TA_SCORE_RULES.passAccuracyThreshold;

  let qualityMultiplier = 1.0;
  let noMissBonus = false;
  let highAccuracyBonus = false;
  const badges = [];

  if (passedAccuracyGate) {
    if (wrong === 0 && correct >= 1) {
      noMissBonus = true;
      qualityMultiplier = TA_SCORE_RULES.noMissMultiplier;
      badges.push({ id: 'no-miss', label: '✨ ノーミス通信 (×1.25)' });
    } else if (accuracy >= TA_SCORE_RULES.highAccuracyThreshold) {
      highAccuracyBonus = true;
      qualityMultiplier = TA_SCORE_RULES.highAccuracyMultiplier;
      badges.push({ id: 'high-acc', label: '🎯 高精度受信 (×1.1)' });
    }
  }

  const baseClamped = Math.max(0, Math.round(rawScore));
  const finalScore = Math.round(baseClamped * qualityMultiplier);

  let rank = '未達';
  let rankLabel = '精度見直し（合格ランク未達）';
  let rankTone = 'fail';

  if (passedAccuracyGate) {
    if (accuracy >= 95 && finalScore >= 2400) {
      rank = 'S';
      rankLabel = '特級プロ通信士';
      rankTone = 's';
    } else if (accuracy >= 90 && finalScore >= 1400) {
      rank = 'A';
      rankLabel = '1級アマチュア級';
      rankTone = 'a';
    } else if (accuracy >= 80 && finalScore >= 650) {
      rank = 'B';
      rankLabel = '実戦合格レベル';
      rankTone = 'b';
    } else {
      rank = 'C';
      rankLabel = '正確受信クリア';
      rankTone = 'c';
    }
  }

  return {
    total,
    correct,
    partial,
    pass,
    wrong,
    maxCombo,
    wpm,
    accuracy,
    rawScore: Math.round(rawScore),
    qualityMultiplier,
    noMissBonus,
    highAccuracyBonus,
    badges,
    passedAccuracyGate,
    finalScore,
    rank,
    rankLabel,
    rankTone,
  };
}

/**
 * 該当レベルの 2分間タイムアタックが解放されているか（通常総合テストクリア済み）
 */
export function isTimeAttackUnlocked(levelId, progress) {
  if (!levelId || !progress || typeof progress !== 'object') return false;
  return Boolean(progress.compCleared && progress.compCleared[levelId]);
}

/**
 * 総合テスト結果画面に「⏱️ 2分間タイムアタックに挑戦！」ボタンを表示すべきか
 */
export function shouldShowTimeAttackOnCompResult(quiz) {
  return Boolean(quiz && quiz.isComprehensive && quiz.finished && quiz.clearAchieved);
}

/**
 * 既存の localStorage 進捗構造と後方互換を保ったままレベル別 TA 最高スコア・ランクを更新
 */
export function updateTaBestProgress(progress, levelId, result) {
  const base = progress && typeof progress === 'object' ? progress : {};
  const existingMap = base.taBest && typeof base.taBest === 'object' ? { ...base.taBest } : {};
  if (!levelId || !result) {
    return { ...base, taBest: existingMap };
  }

  const prev = existingMap[levelId];
  const shouldReplace =
    !prev ||
    result.finalScore > (prev.score || 0) ||
    (result.finalScore === (prev.score || 0) && result.passedAccuracyGate && prev.rank === '未達');

  if (shouldReplace) {
    existingMap[levelId] = {
      score: result.finalScore,
      rank: result.rank,
      accuracy: result.accuracy,
      wpm: result.wpm,
    };
  }

  return {
    ...base,
    taBest: existingMap,
  };
}

/**
 * Discord 共有用ペイロード（2分間タイムアタック）
 */
export function buildTaSharePayload({ gameTitle = 'モールス入門ラボ', compLevel, result }) {
  const lvLabel = compLevel ? `${compLevel.name}「${compLevel.title}」` : '総合テスト';
  const partialPart = result.partial > 0 ? ` / 部分${result.partial}` : '';
  const badgePart =
    result.badges && result.badges.length > 0
      ? ` ${result.badges.map((b) => b.label).join(' ')}`
      : '';
  const rankText = result.passedAccuracyGate ? result.rank : '未達(精度80%未満)';

  return {
    gameTitle,
    scoreText: `2分TA ${result.finalScore.toLocaleString()}点 (正解${result.correct}${partialPart} / パス${result.pass} / ミス${result.wrong} / 正答率${result.accuracy}%)`,
    rank: rankText,
    extra: `⏱️ 2分間タイムアタック ${lvLabel} (${result.wpm} WPM)${badgePart}`,
  };
}
