/**
 * モールス入門ラボ (morse-learn) 自動検証テスト
 *
 * 1) 5/10/15/20 WPM の電鍵短点・長点判定閾値
 * 2) 旧ステージID除外のクリア集計
 * 3) Discord 結果コピーの進捗分母・問数・Rank S 判定・プレイWPM固定
 * 4) ショートカット保護（Cmd/Ctrl/Alt・入力要素無視）
 * 5) sound.onMuteChange の購読・解除
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ALPHA_CHARS,
  COMPREHENSIVE_LEVELS,
  COMP_WORDS_ALPHANUM,
  DEFAULT_STEP_WPM,
  DEFAULT_COMP_WPM,
  MORSE_DICT,
  STAGES,
  CHEATSHEET_PDF_PATH,
  CHEATSHEET_BODY_PRINT_CLASS,
  CHEATSHEET_PRINT_STYLE_ID,
  CHEATSHEET_PRINT_ROOT_ID,
  buildCheatsheetData,
  buildCheatsheetHtml,
  buildCheatsheetPrintCss,
  createCheatsheetPrintController,
  resolveModeWpm,
  applyManualWpm,
  buildQuizQuestions,
  buildLv2Choices,
  buildLv3Choices,
  buildComprehensiveQuestions,
  normalizeMorseAnswer,
  judgeMorseAnswer,
  compareAnswerChars,
  calcDashThresholdMs,
  countValidClearedStages,
  createKeyerSession,
  ensureKeyerTabSession,
  getKeyerSessionProgress,
  getNextUnkeyedChar,
  recordKeyerSuccess,
  recordKeyerMiss,
  buildSharePayload,
  shouldIgnoreKeyEvent,
  TA_DURATION_SEC,
  getTaWpmMultiplier,
  normalizeTaAnswer,
  evaluateTaTextAnswer,
  scoreTaAnswer,
  evaluateTaResult,
  isTimeAttackUnlocked,
  shouldShowTimeAttackOnCompResult,
  updateTaBestProgress,
  buildTaSharePayload,
  buildTimeAttackQuestion,
  TA_HISTORY_MAX,
  HEATMAP_DEFAULT_WEEKS,
  HEATMAP_COLORS,
  toLocalDateKey,
  parseLocalDateKey,
  addDaysLocal,
  normalizeProgress,
  recordDailyActivity,
  recordTaHistoryEntry,
  filterTaHistory,
  computeTaRunComparison,
  getActivityIntensity,
  computeActivityStats,
  buildHeatmapModel,
  renderHeatmapSvg,
  summarizeTaHistory,
  renderTaProgressChartSvg,
  DEFAULT_LV1_INPUT_MODE,
  QWERTY_ROWS,
  normalizeLv1InputMode,
  toggleLv1InputMode,
  isLv1QwertyActive,
  renderCheatsheetMorseSvg,
  renderRhythmDiagramSvg,
  MORSE_BINARY_TREE,
  MORSE_TREE_ROOT_PATH,
  formatTreeSymbols,
  buildMorseBinaryTree,
  inspectTreePath,
  stepTreePath,
  renderBranchTreeSvg,
  renderTreeGuideHtml,
  resolveChoiceKeyAction,
  renderGrowthDashboardHtml,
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
  computeReactionComparison,
  recordReactionHistoryEntry,
  filterReactionHistory,
  summarizeReactionHistory,
  renderReactionProgressChartSvg,
  buildReactionPointDetailHtml,
  resolveCompReadyKeyAction,
  createComprehensiveReadySession,
  updateComprehensiveReadySettings,
  beginComprehensiveQuizSession,
  retryComprehensiveQuizSession,
  getComprehensiveReadySummary,
} from './index.js';
import { sound } from '../../core/sound.js';

test('calcDashThresholdMs separates dit and dah cleanly across 5/10/15/20 WPM', () => {
  // 5 WPM: 1 dit = 240ms, 1 dah = 720ms -> threshold must be strictly between 240 and 720
  const th5 = calcDashThresholdMs(5);
  assert.ok(th5 > 240, `5 WPM threshold (${th5}ms) must be > 240ms dit`);
  assert.ok(th5 < 720, `5 WPM threshold (${th5}ms) must be < 720ms dah`);
  assert.equal(th5, 380);

  // 10/15/20 WPM preserve tuned thresholds
  assert.equal(calcDashThresholdMs(10), 240);
  assert.equal(calcDashThresholdMs(15), 160);
  assert.equal(calcDashThresholdMs(20), 155);
});

test('countValidClearedStages ignores legacy stage keys from older 6-stage saves', () => {
  assert.equal(countValidClearedStages(null), 0);
  assert.equal(countValidClearedStages({}), 0);
  assert.equal(countValidClearedStages({ 1: true, 2: true, 3: true }), 3);
  assert.equal(countValidClearedStages({ 1: true, 2: true, 3: true, 4: true }), 4);
  // Legacy keys 5, 6 must not inflate mastery bonus
  assert.equal(
    countValidClearedStages({ 1: true, 2: true, 3: true, 4: true, 5: true, 6: true }),
    4
  );
  assert.equal(countValidClearedStages({ 5: true, 6: true }), 0);
});

test('buildSharePayload uses current 3-stage A-Z total and reaches Rank S', () => {
  const stage = { id: 1, name: 'Step 1', title: '基本の9文字' };

  const p0 = buildSharePayload({
    stage,
    progress: { cleared: {} },
    quiz: null,
    wpm: 10,
    best: 0,
  });
  assert.equal(p0.rank, 'C');
  assert.equal(p0.scoreText, 'A〜Z進捗 0/3 ステージ (ベスト 0点)');

  const p2 = buildSharePayload({
    stage,
    progress: { cleared: { 1: true, 2: true } },
    quiz: null,
    wpm: 10,
    best: 1200,
  });
  assert.equal(p2.rank, 'A');
  assert.equal(p2.scoreText, 'A〜Z進捗 2/3 ステージ (ベスト 1200点)');

  const p3 = buildSharePayload({
    stage,
    progress: { cleared: { 1: true, 2: true, 3: true, 4: true } },
    quiz: null,
    wpm: 15,
    best: 3475,
  });
  assert.equal(p3.rank, 'S');
  assert.equal(p3.scoreText, 'A〜Z進捗 3/3 ステージ (ベスト 3475点)');
});

test('buildSharePayload uses dynamic question count and frozen quiz WPM for comprehensive tests and stages', () => {
  const stage1 = STAGES[0];
  const stage4 = STAGES[3];
  const lv1 = COMPREHENSIVE_LEVELS[0];

  const compPayload = buildSharePayload({
    stage: stage1,
    progress: { cleared: { 1: true, 2: true, 3: true } },
    quiz: {
      isComprehensive: true,
      finished: true,
      correct: 26,
      score: 6200,
      wpm: 10,
      questions: Array.from({ length: 26 }, (_, i) => ({ target: ALPHA_CHARS[i] })),
    },
    wpm: 20, // user changed WPM on result screen after finishing
    best: 6200,
    compLevel: lv1,
  });

  assert.equal(compPayload.rank, 'S');
  assert.equal(compPayload.scoreText, '26/26問正解 (6200点)');
  assert.match(compPayload.extra, /Lv\.1 第1段階/);
  assert.match(compPayload.extra, /10 WPM/);
  assert.doesNotMatch(compPayload.extra, /20 WPM/);

  const step1Payload = buildSharePayload({
    stage: stage1,
    progress: { cleared: { 1: true } },
    quiz: {
      isComprehensive: false,
      finished: true,
      correct: 8,
      score: 2100,
      wpm: 15,
      questions: stage1.chars.map((ch) => ({ target: ch })),
    },
    wpm: 15,
    best: 2100,
  });
  assert.equal(step1Payload.rank, 'A');
  assert.equal(step1Payload.scoreText, '8/9問正解 (2100点)');

  const step4Payload = buildSharePayload({
    stage: stage4,
    progress: { cleared: { 4: true } },
    quiz: {
      isComprehensive: false,
      finished: true,
      correct: 10,
      score: 2800,
      wpm: 10,
      questions: stage4.chars.map((ch) => ({ target: ch })),
    },
    wpm: 10,
    best: 2800,
  });
  assert.equal(step4Payload.rank, 'S');
  assert.equal(step4Payload.scoreText, '10/10問正解 (2800点)');
});

test('Comprehensive Test Lv.1 covers all 26 A-Z characters exactly once with zero duplicates', () => {
  const lv1 = COMPREHENSIVE_LEVELS.find((l) => l.id === 'lv1');
  assert.ok(lv1);
  assert.equal(lv1.count, 26);
  assert.equal(ALPHA_CHARS.length, 26);

  const expectedSet = new Set(ALPHA_CHARS);
  for (let run = 0; run < 20; run++) {
    const questions = buildQuizQuestions(lv1.getPool(), lv1.count, lv1.choiceCount);
    assert.equal(questions.length, 26);
    const targets = questions.map((q) => q.target);
    const uniqueTargets = new Set(targets);
    assert.equal(uniqueTargets.size, 26, 'Lv.1 must have zero duplicate targets');
    for (const ch of expectedSet) {
      assert.ok(uniqueTargets.has(ch), `Lv.1 missing letter ${ch}`);
    }
    for (const q of questions) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.includes(q.target));
    }
  }
});

test('Step 1-4 mini quizzes cover every stage character (9/9/8/10) exactly once with zero duplicates', () => {
  const expectedCounts = { 1: 9, 2: 9, 3: 8, 4: 10 };
  assert.equal(STAGES.length, 4);

  for (const stage of STAGES) {
    const expectedLen = expectedCounts[stage.id];
    assert.equal(stage.chars.length, expectedLen);
    for (let run = 0; run < 10; run++) {
      const questions = buildQuizQuestions(stage.chars, stage.chars.length, 4);
      assert.equal(questions.length, expectedLen);
      const targets = questions.map((q) => q.target);
      const uniqueTargets = new Set(targets);
      assert.equal(uniqueTargets.size, expectedLen, `Step ${stage.id} must have zero duplicate targets`);
      for (const ch of stage.chars) {
        assert.ok(uniqueTargets.has(ch), `Step ${stage.id} missing char ${ch}`);
      }
      for (const q of questions) {
        assert.equal(q.choices.length, 4);
        assert.equal(new Set(q.choices).size, 4);
        assert.ok(q.choices.includes(q.target));
      }
    }
  }
});

test('Comprehensive Test Lv.2-Lv.4 remain 10 distinct questions with 4 unique choices', () => {
  for (const id of ['lv2', 'lv3', 'lv4']) {
    const lv = COMPREHENSIVE_LEVELS.find((l) => l.id === id);
    assert.ok(lv);
    assert.equal(lv.count, 10);
    const questions = buildQuizQuestions(lv.getPool(), lv.count, lv.choiceCount);
    assert.equal(questions.length, 10);
    assert.equal(new Set(questions.map((q) => q.target)).size, 10);
    for (const q of questions) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.includes(q.target));
    }
  }
});

test('shouldIgnoreKeyEvent protects browser shortcuts and form controls', () => {
  assert.equal(shouldIgnoreKeyEvent({ key: 'r', metaKey: true }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'r', ctrlKey: true }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'a', altKey: true }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'e', target: { tagName: 'INPUT' } }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'e', target: { tagName: 'TEXTAREA' } }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'e', target: { tagName: 'SELECT' } }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'e', target: { tagName: 'DIV', isContentEditable: true } }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'e', target: { tagName: 'BODY' } }), false);
  assert.equal(shouldIgnoreKeyEvent({ key: 'r', target: { tagName: 'BUTTON' } }), false);
});

test('sound.onMuteChange notifies listeners and unsubscribes cleanly', () => {
  const events = [];
  const unsub = sound.onMuteChange((m) => events.push(m));
  const initial = sound.isMuted();

  const after1 = sound.toggleMute();
  assert.equal(after1, !initial);
  assert.deepEqual(events, [after1]);

  unsub();
  const after2 = sound.toggleMute();
  assert.equal(after2, initial);
  // Listener must not be called after unsubscribe
  assert.deepEqual(events, [after1]);
});

function hammingDist(a, b) {
  if (a.length !== b.length) return Infinity;
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) d += 1;
  }
  return d;
}

function parseLv3(code) {
  if (/^[A-Z]{3}[0-9]$/.test(code)) {
    return { word: code.slice(0, 3), digit: code[3], digitFirst: false };
  }
  if (/^[0-9][A-Z]{3}$/.test(code)) {
    return { word: code.slice(1, 4), digit: code[0], digitFirst: true };
  }
  return null;
}

test('Lv.2 near-miss 4-choice questions include multiple choices sharing the target first letter across many runs', () => {
  const lv2 = COMPREHENSIVE_LEVELS.find((l) => l.id === 'lv2');
  assert.ok(lv2);
  assert.equal(lv2.count, 10);

  for (let run = 0; run < 50; run++) {
    const questions = buildComprehensiveQuestions(lv2);
    assert.equal(questions.length, 10);
    assert.equal(new Set(questions.map((q) => q.target)).size, 10);

    for (const q of questions) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.includes(q.target));

      const sameFirstCount = q.choices.filter((c) => c[0] === q.target[0]).length;
      assert.ok(
        sameFirstCount >= 2,
        `Lv.2 target=${q.target} choices=${q.choices.join(',')} must have >=2 same-first-letter choices (got ${sameFirstCount})`
      );
    }
  }

  // Edge cases: rare initial letters in COMP_WORDS_3 (Y, J, I, Z, O, W)
  for (const edgeWord of ['YOR', 'JAM', 'ICE', 'ZOO', 'OLD', 'WEB', 'CAT']) {
    for (let i = 0; i < 10; i++) {
      const choices = buildLv2Choices(edgeWord);
      assert.equal(choices.length, 4);
      assert.equal(new Set(choices).size, 4);
      assert.ok(choices.includes(edgeWord));
      const sameFirst = choices.filter((c) => c[0] === edgeWord[0]).length;
      assert.ok(
        sameFirst >= 2,
        `Edge word ${edgeWord} choices=${choices.join(',')} must have >=2 same-first-letter choices`
      );
    }
  }
});

test('Lv.3 near-miss 4-choice questions combine same-word/diff-digit AND similar-word/same-digit across many runs', () => {
  const lv3 = COMPREHENSIVE_LEVELS.find((l) => l.id === 'lv3');
  assert.ok(lv3);
  assert.equal(lv3.count, 10);

  for (let run = 0; run < 50; run++) {
    const questions = buildComprehensiveQuestions(lv3);
    assert.equal(questions.length, 10);
    assert.equal(new Set(questions.map((q) => q.target)).size, 10);

    for (const q of questions) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.includes(q.target));

      const t = parseLv3(q.target);
      assert.ok(t, `Invalid Lv.3 target format: ${q.target}`);

      const distractors = q.choices.filter((c) => c !== q.target);
      let sameWordDiffDigit = 0;
      let similarWordSameDigit = 0;

      for (const d of distractors) {
        const p = parseLv3(d);
        assert.ok(p, `Invalid Lv.3 choice format: ${d}`);
        assert.equal(p.digitFirst, t.digitFirst, 'Choice digit position must match target');

        if (p.word === t.word && p.digit !== t.digit) {
          sameWordDiffDigit += 1;
        } else if (
          p.digit === t.digit &&
          p.word !== t.word &&
          (p.word[0] === t.word[0] || hammingDist(p.word, t.word) === 1)
        ) {
          similarWordSameDigit += 1;
        }
      }

      assert.ok(
        sameWordDiffDigit >= 1 && sameWordDiffDigit <= 2,
        `Lv.3 target=${q.target} choices=${q.choices.join(',')} expected 1-2 same-word/diff-digit (got ${sameWordDiffDigit})`
      );
      assert.ok(
        similarWordSameDigit >= 1 && similarWordSameDigit <= 2,
        `Lv.3 target=${q.target} choices=${q.choices.join(',')} expected 1-2 similar-word/same-digit (got ${similarWordSameDigit})`
      );
    }
  }

  // Explicitly test both suffix (CAT5) and prefix (5CAT)
  for (const sample of ['CAT5', '5CAT', 'YOR9', '0WEB']) {
    const choices = buildLv3Choices(sample);
    assert.equal(choices.length, 4);
    assert.equal(new Set(choices).size, 4);
    assert.ok(choices.includes(sample));
    const t = parseLv3(sample);
    const others = choices.filter((c) => c !== sample).map(parseLv3);
    assert.ok(others.some((p) => p.word === t.word && p.digit !== t.digit));
    assert.ok(
      others.some(
        (p) => p.digit === t.digit && p.word !== t.word && (p.word[0] === t.word[0] || hammingDist(p.word, t.word) === 1)
      )
    );
  }
});

test('Lv.4 typing mode has 10 distinct questions with 3-4 alphanumeric words, 30+ word bank, and accurate normalization/judging', () => {
  assert.ok(COMP_WORDS_ALPHANUM.length >= 30, `Expected >=30 alphanumeric words, got ${COMP_WORDS_ALPHANUM.length}`);
  assert.equal(new Set(COMP_WORDS_ALPHANUM).size, COMP_WORDS_ALPHANUM.length, 'COMP_WORDS_ALPHANUM must have no duplicates');
  for (const w of COMP_WORDS_ALPHANUM) {
    assert.match(w, /^[A-Z0-9]+$/, `Invalid Morse chars in ${w}`);
    assert.match(w, /\d/, `Expected digit in alphanumeric word ${w}`);
  }

  const lv4 = COMPREHENSIVE_LEVELS.find((l) => l.id === 'lv4');
  assert.ok(lv4);
  assert.equal(lv4.count, 10);
  assert.equal(lv4.inputMode, 'text');

  for (let run = 0; run < 50; run++) {
    const questions = buildComprehensiveQuestions(lv4);
    assert.equal(questions.length, 10);
    assert.equal(new Set(questions.map((q) => q.target)).size, 10, 'Lv.4 must have zero duplicate targets');

    let digitWordCount = 0;
    for (const q of questions) {
      assert.equal(q.inputMode, 'text');
      assert.deepEqual(q.choices, []);
      if (/\d/.test(q.target)) digitWordCount += 1;
    }
    assert.ok(
      digitWordCount >= 3 && digitWordCount <= 4,
      `Lv.4 must contain 3-4 alphanumeric words per 10 questions (got ${digitWordCount})`
    );
  }

  // Normalization: lowercase, full-width alphanumeric, ASCII & full-width whitespace
  assert.equal(normalizeMorseAnswer('html5'), 'HTML5');
  assert.equal(normalizeMorseAnswer('  ｈｔｍｌ５　 '), 'HTML5');
  assert.equal(normalizeMorseAnswer('Ｒ２Ｄ２'), 'R2D2');
  assert.equal(normalizeMorseAnswer('　eva01  '), 'EVA01');
  assert.equal(normalizeMorseAnswer('５９９ｔｕ'), '599TU');

  // Judging
  assert.equal(judgeMorseAnswer('  ｈｔｍｌ５ ', 'HTML5').isCorrect, true);
  assert.equal(judgeMorseAnswer('r2d2', 'R2D2').isCorrect, true);
  assert.equal(judgeMorseAnswer('r2d3', 'R2D2').isCorrect, false);
  assert.equal(judgeMorseAnswer('   ', 'HTML5').isCorrect, false);

  // Character-by-character comparison
  const diff = compareAnswerChars('htnl5', 'HTML5');
  assert.equal(diff.length, 5);
  assert.equal(diff[0].status, 'match');
  assert.equal(diff[2].status, 'mismatch');
  assert.equal(diff[2].expected, 'M');
  assert.equal(diff[2].actual, 'N');
  assert.equal(diff[4].status, 'match');

  const shortDiff = compareAnswerChars('HTM', 'HTML5');
  assert.equal(shortDiff[3].status, 'missing');
  assert.equal(shortDiff[4].status, 'missing');

  const longDiff = compareAnswerChars('HTML55', 'HTML5');
  assert.equal(longDiff[5].status, 'extra');

  // Share payload for Lv.4 mentions typing & alphanumeric words
  const share = buildSharePayload({
    stage: STAGES[0],
    progress: { cleared: { 1: true, 2: true, 3: true } },
    quiz: {
      isComprehensive: true,
      finished: true,
      correct: 9,
      score: 3200,
      wpm: 15,
      questions: Array.from({ length: 10 }, () => ({ target: 'HTML5' })),
    },
    wpm: 15,
    best: 3200,
    compLevel: lv4,
  });
  assert.equal(share.rank, 'A');
  assert.equal(share.scoreText, '9/10問正解 (3200点)');
  assert.match(share.extra, /綴り入力/);
  assert.match(share.extra, /数字入りワードあり/);
  assert.match(share.extra, /15 WPM/);

  // IME composing keydown must also be ignored
  assert.equal(shouldIgnoreKeyEvent({ key: 'Enter', isComposing: true, target: { tagName: 'BODY' } }), true);
});

test('Comprehensive test defaults to 15 WPM across Lv.1-Lv.4 while preserving manual WPM overrides per mode', () => {
  assert.equal(DEFAULT_STEP_WPM, 10);
  assert.equal(DEFAULT_COMP_WPM, 15);
  assert.equal(COMPREHENSIVE_LEVELS.length, 4);
  for (const lv of COMPREHENSIVE_LEVELS) {
    assert.equal(lv.recWpm, 15, `${lv.id} recWpm must be 15`);
  }

  // Initial state: Step 1-4 defaults to 10 WPM, entering Comprehensive defaults to 15 WPM
  let prefs = { step: null, comp: null };
  assert.equal(resolveModeWpm('step', prefs), 10);
  assert.equal(resolveModeWpm('comp', prefs), 15);

  // User manually selects 10 WPM or 20 WPM inside Comprehensive -> stays sticky across retries/level switches
  prefs = applyManualWpm('comp', 10, prefs);
  assert.equal(resolveModeWpm('comp', prefs), 10);
  // Returning to Step 1-4 still defaults to 10 WPM (unmodified on step side)
  assert.equal(resolveModeWpm('step', prefs), 10);

  prefs = applyManualWpm('comp', 20, prefs);
  assert.equal(resolveModeWpm('comp', prefs), 20);
  // Step side remains 10 WPM when user has not overridden Step WPM
  assert.equal(resolveModeWpm('step', prefs), 10);

  // If user manually changes Step side to 5 WPM, Step keeps 5 WPM while Comprehensive keeps its own setting
  prefs = applyManualWpm('step', 5, prefs);
  assert.equal(resolveModeWpm('step', prefs), 5);
  assert.equal(resolveModeWpm('comp', prefs), 20);

  // Fresh session: changing Step to 5 WPM before first entry to Comprehensive still gives 15 WPM on Comprehensive entry
  let freshPrefs = { step: null, comp: null };
  freshPrefs = applyManualWpm('step', 5, freshPrefs);
  assert.equal(resolveModeWpm('step', freshPrefs), 5);
  assert.equal(resolveModeWpm('comp', freshPrefs), 15);
});

// =========================================================================
// 2分間タイムアタック統合テスト（Lv.1〜Lv.4 解放・3段階採点・?部分受信・品質評価）
// =========================================================================
test('Time Attack 3-tier scoring handles WPM multipliers, combo, pass(-20), wrong(-150), and partial(+40..+70)', () => {
  assert.equal(TA_DURATION_SEC, 120);
  assert.equal(getTaWpmMultiplier(5), 0.8);
  assert.equal(getTaWpmMultiplier(10), 1.0);
  assert.equal(getTaWpmMultiplier(15), 1.3);
  assert.equal(getTaWpmMultiplier(20), 1.6);

  // 正解 + コンボ + WPM倍率
  assert.equal(scoreTaAnswer({ outcome: 'correct', combo: 0, wpm: 5 }).delta, 80);
  assert.equal(scoreTaAnswer({ outcome: 'correct', combo: 0, wpm: 10 }).delta, 100);
  assert.equal(scoreTaAnswer({ outcome: 'correct', combo: 0, wpm: 15 }).delta, 130);
  assert.equal(scoreTaAnswer({ outcome: 'correct', combo: 0, wpm: 20 }).delta, 160);

  const c2 = scoreTaAnswer({ outcome: 'correct', combo: 1, wpm: 10 });
  assert.equal(c2.nextCombo, 2);
  assert.equal(c2.delta, 115);

  // パス (-20点, コンボリセット)
  const p = scoreTaAnswer({ outcome: 'pass', combo: 4, wpm: 15 });
  assert.equal(p.delta, -20);
  assert.equal(p.nextCombo, 0);

  // 誤答 (-150点, コンボリセット)
  const w = scoreTaAnswer({ outcome: 'wrong', combo: 4, wpm: 20 });
  assert.equal(w.delta, -150);
  assert.equal(w.nextCombo, 0);

  // 部分受信 (+40〜+70点, コンボリセット)
  const part = scoreTaAnswer({ outcome: 'partial', combo: 3, wpm: 15, partialPoints: 70 });
  assert.equal(part.delta, 70);
  assert.equal(part.nextCombo, 0);
});

test('Time Attack Lv.4 ?-mixed partial reception accepts MA?IO, rejects MX?IO, and normalizes full-width/lowercase', () => {
  assert.equal(normalizeTaAnswer('　ｈｔｍｌ５ '), 'HTML5');
  assert.equal(normalizeTaAnswer('ｍａ？ｉｏ'), 'MA?IO');

  assert.equal(evaluateTaTextAnswer('ｈｔｍｌ５', 'HTML5').status, 'correct');

  const okPartial = evaluateTaTextAnswer('MA?IO', 'MARIO');
  assert.equal(okPartial.status, 'partial');
  assert.equal(okPartial.matchedCount, 4);
  assert.equal(okPartial.partialPoints, 70);

  const fwPartial = evaluateTaTextAnswer('ｍａ？ｉｏ', 'MARIO');
  assert.equal(fwPartial.status, 'partial');
  assert.equal(fwPartial.partialPoints, 70);

  const lowPartial = evaluateTaTextAnswer('M???O', 'MARIO');
  assert.equal(lowPartial.status, 'partial');
  assert.equal(lowPartial.partialPoints, 50);

  // ? 以外に誤字がある場合は通常誤答 (-150点扱い)
  assert.equal(evaluateTaTextAnswer('MX?IO', 'MARIO').status, 'wrong');
  assert.equal(evaluateTaTextAnswer('MA?I', 'MARIO').status, 'wrong');

  // ? のみはパス扱い (-20点)
  assert.equal(evaluateTaTextAnswer('?', 'MARIO').status, 'pass');
  assert.equal(evaluateTaTextAnswer('？？？？？', 'MARIO').status, 'pass');
  assert.equal(evaluateTaTextAnswer('   ', 'MARIO').status, 'empty');
});

test('Time Attack result evaluation applies No-Miss 1.25x, 95% 1.1x, and <80% accuracy gate', () => {
  // ノーミスボーナス 1.25x + ノーミス通信バッジ
  const noMiss = evaluateTaResult({
    rawScore: 2000,
    correct: 12,
    pass: 0,
    wrong: 0,
    maxCombo: 12,
    wpm: 15,
  });
  assert.equal(noMiss.passedAccuracyGate, true);
  assert.equal(noMiss.noMissBonus, true);
  assert.equal(noMiss.qualityMultiplier, 1.25);
  assert.equal(noMiss.finalScore, 2500);
  assert.equal(noMiss.rank, 'S');
  assert.ok(noMiss.badges.some((b) => b.label.includes('ノーミス通信')));

  // 正答率 95% 以上（ミスあり）→ 高精度ボーナス 1.1x
  const highAcc = evaluateTaResult({
    rawScore: 2000,
    correct: 19,
    pass: 0,
    wrong: 1,
    maxCombo: 11,
    wpm: 15,
  });
  assert.equal(highAcc.accuracy, 95);
  assert.equal(highAcc.passedAccuracyGate, true);
  assert.equal(highAcc.noMissBonus, false);
  assert.equal(highAcc.highAccuracyBonus, true);
  assert.equal(highAcc.qualityMultiplier, 1.1);
  assert.equal(highAcc.finalScore, 2200);

  // 正答率 80% 未満 → 合格ランク未達（精度見直し）、ボーナスなし
  const failedGate = evaluateTaResult({
    rawScore: 1200,
    correct: 7,
    pass: 0,
    wrong: 3,
    maxCombo: 4,
    wpm: 15,
  });
  assert.equal(failedGate.accuracy, 70);
  assert.equal(failedGate.passedAccuracyGate, false);
  assert.equal(failedGate.qualityMultiplier, 1.0);
  assert.equal(failedGate.rank, '未達');
  assert.match(failedGate.rankLabel, /精度見直し/);

  // マイナス素点は 0 点で下限クランプ
  const neg = evaluateTaResult({ rawScore: -300, correct: 0, pass: 0, wrong: 2, wpm: 15 });
  assert.equal(neg.finalScore, 0);
  assert.equal(neg.passedAccuracyGate, false);
});

test('Time Attack unlock gating and backward-compatible progress updates protect beginners and existing saves', () => {
  // 未クリア時は解放されない
  assert.equal(isTimeAttackUnlocked('lv1', {}), false);
  assert.equal(isTimeAttackUnlocked('lv1', { compCleared: { lv2: true } }), false);
  assert.equal(isTimeAttackUnlocked('lv1', { compCleared: { lv1: true } }), true);

  // 総合テスト結果画面の TA ボタン表示条件（クリア時のみ true）
  assert.equal(shouldShowTimeAttackOnCompResult(null), false);
  assert.equal(
    shouldShowTimeAttackOnCompResult({ isComprehensive: true, finished: true, clearAchieved: false }),
    false
  );
  assert.equal(
    shouldShowTimeAttackOnCompResult({ isComprehensive: false, finished: true, clearAchieved: true }),
    false
  );
  assert.equal(
    shouldShowTimeAttackOnCompResult({ isComprehensive: true, finished: true, clearAchieved: true }),
    true
  );

  // 旧 localStorage 構造（taBest なし）へ後方互換で保存しても既存データを壊さない
  const legacyProgress = {
    cleared: { 1: true, 2: true, 3: true },
    bestQuiz: { 1: 9 },
    keyedChars: { E: true },
    compCleared: { lv1: true },
    compBest: { lv1: 26 },
  };
  const r1 = evaluateTaResult({ rawScore: 1800, correct: 12, pass: 0, wrong: 0, maxCombo: 12, wpm: 15 });
  const updated1 = updateTaBestProgress(legacyProgress, 'lv1', r1);
  assert.deepEqual(updated1.cleared, legacyProgress.cleared);
  assert.deepEqual(updated1.compCleared, legacyProgress.compCleared);
  assert.deepEqual(updated1.compBest, legacyProgress.compBest);
  assert.equal(updated1.taBest.lv1.score, 2250);
  assert.equal(updated1.taBest.lv1.rank, 'A');

  // より低いスコアでは上書きしない
  const rLower = evaluateTaResult({ rawScore: 500, correct: 5, pass: 0, wrong: 0, maxCombo: 5, wpm: 10 });
  const updated2 = updateTaBestProgress(updated1, 'lv1', rLower);
  assert.equal(updated2.taBest.lv1.score, 2250);

  // Discord シェア文字列
  const share = buildTaSharePayload({ compLevel: COMPREHENSIVE_LEVELS[0], result: r1 });
  assert.equal(share.gameTitle, 'モールス入門ラボ');
  assert.equal(share.rank, 'A');
  assert.match(share.scoreText, /2,250点/);
  assert.match(share.extra, /2分間タイムアタック/);
  assert.match(share.extra, /15 WPM/);
  assert.match(share.extra, /ノーミス通信/);
});

test('Time Attack continuous question generator reuses Lv.1-Lv.4 pools and near-miss rules', () => {
  // Lv.1
  let bag = {};
  for (let i = 0; i < 10; i++) {
    const res = buildTimeAttackQuestion('lv1', bag);
    bag = res.bagState;
    assert.equal(res.question.inputMode, 'choice');
    assert.equal(res.question.choices.length, 4);
    assert.ok(res.question.choices.includes(res.question.target));
    assert.ok(ALPHA_CHARS.includes(res.question.target));
  }

  // Lv.2: 類似4択（同頭文字 >= 2）
  bag = {};
  for (let i = 0; i < 15; i++) {
    const res = buildTimeAttackQuestion('lv2', bag);
    bag = res.bagState;
    assert.equal(res.question.choices.length, 4);
    assert.ok(res.question.choices.includes(res.question.target));
    const sameFirst = res.question.choices.filter((c) => c[0] === res.question.target[0]).length;
    assert.ok(sameFirst >= 2);
  }

  // Lv.3: 同単語・別数字を含む類似4択
  bag = {};
  for (let i = 0; i < 15; i++) {
    const res = buildTimeAttackQuestion('lv3', bag);
    bag = res.bagState;
    assert.equal(res.question.choices.length, 4);
    assert.ok(res.question.choices.includes(res.question.target));
    const t = parseLv3(res.question.target);
    assert.ok(t);
    const others = res.question.choices.filter((c) => c !== res.question.target).map(parseLv3);
    assert.ok(others.some((p) => p && p.word === t.word && p.digit !== t.digit));
  }

  // Lv.4: 綴り入力・数字入りワードを含む
  bag = {};
  let alnumHits = 0;
  for (let i = 0; i < 15; i++) {
    const res = buildTimeAttackQuestion('lv4', bag);
    bag = res.bagState;
    assert.equal(res.question.inputMode, 'text');
    assert.deepEqual(res.question.choices, []);
    if (/\d/.test(res.question.target)) alnumHits += 1;
  }
  assert.ok(alnumHits >= 3, `Expected Lv.4 TA to mix alphanumeric words, got ${alnumHits}/15`);
});

// =========================================================================
// 電鍵タブ（③ 電鍵）セッション進捗＆全文字マスター判定の再発防止テスト
// =========================================================================
test('Keyer session starts at 0/N across Step 1-4 and 1st success yields 1/N without premature mastery', () => {
  const expectedTotals = { 1: 9, 2: 9, 3: 8, 4: 10 };

  for (const stage of STAGES) {
    const expectedTotal = expectedTotals[stage.id];
    let session = createKeyerSession(stage);

    const initial = getKeyerSessionProgress(stage, session);
    assert.equal(initial.keyedCount, 0, `Step ${stage.id} must start at 0/${expectedTotal}`);
    assert.equal(initial.total, expectedTotal);
    assert.equal(initial.allDone, false);

    // 1問目（先頭文字）だけ成功
    const firstChar = stage.chars[0];
    const r1 = recordKeyerSuccess(stage, session, firstChar);
    session = r1.session;

    assert.equal(r1.keyedCount, 1, `Step ${stage.id} after 1st char must be 1/${expectedTotal}`);
    assert.equal(r1.total, expectedTotal);
    assert.equal(r1.allDone, false, `Step ${stage.id} must NOT be mastered after 1st char`);
    assert.equal(r1.newlyMastered, false);
    assert.equal(r1.session.streak, 1);
    assert.equal(r1.nextTarget, stage.chars[1]);

    // 同じ1文字目をもう一度打っても 1/N のまま（重複カウント・早期クリアしない）
    const rDup = recordKeyerSuccess(stage, session, firstChar);
    session = rDup.session;
    assert.equal(rDup.keyedCount, 1);
    assert.equal(rDup.allDone, false);
    assert.equal(rDup.newlyMastered, false);
    assert.equal(rDup.nextTarget, stage.chars[1]);

    // 残り全文字を1文字ずつ打電すると、最終文字で初めて N/N マスターになる
    for (let i = 1; i < stage.chars.length; i++) {
      const ch = stage.chars[i];
      const res = recordKeyerSuccess(stage, session, ch);
      session = res.session;
      const isLast = i === stage.chars.length - 1;
      assert.equal(res.keyedCount, i + 1);
      assert.equal(res.allDone, isLast, `Step ${stage.id} char #${i + 1} (${ch}) allDone mismatch`);
      assert.equal(res.newlyMastered, isLast, `Step ${stage.id} char #${i + 1} (${ch}) newlyMastered mismatch`);
      if (isLast) {
        assert.equal(res.nextTarget, null);
      } else {
        assert.equal(res.nextTarget, stage.chars[i + 1]);
      }
    }

    // マスター達成後にさらに同じステージの文字を打っても newlyMastered は二重発火しない
    const rExtra = recordKeyerSuccess(stage, session, firstChar);
    assert.equal(rExtra.allDone, true);
    assert.equal(rExtra.newlyMastered, false);
    assert.equal(rExtra.keyedCount, expectedTotal);
  }
});

test('Keyer session handles out-of-order picks, misses, tab re-entry, and stage switches cleanly', () => {
  const step1 = STAGES[0]; // E T A N I M S O R
  const step3 = STAGES[2]; // B C J P Q X Y Z

  // 途中（1/9）で誤入力しても streak だけ 0 になり既打電文字は保持
  let session = createKeyerSession(step1);
  session = recordKeyerSuccess(step1, session, 'E').session;
  session = recordKeyerMiss(step1, session);
  assert.equal(session.streak, 0);
  assert.equal(getKeyerSessionProgress(step1, session).keyedCount, 1);

  // 順不同で打電した場合、次の未打電文字へ進む
  assert.equal(getNextUnkeyedChar(step1, 'R', { E: true, R: true }), 'T');

  // 同一ステージで未完了のままタブ復帰しても途中進捗 (1/9) は維持
  const kept = ensureKeyerTabSession(step1, session);
  assert.equal(kept, session);
  assert.equal(getKeyerSessionProgress(step1, kept).keyedCount, 1);

  // ステージ切り替え（Step 1 -> Step 3）では新規 0/8 セッションへリセット
  const switched = ensureKeyerTabSession(step3, kept);
  assert.equal(switched.stageId, step3.id);
  assert.equal(getKeyerSessionProgress(step3, switched).keyedCount, 0);
  assert.equal(getKeyerSessionProgress(step3, switched).allDone, false);

  // Step 3 を全8文字クリアしたあと再度電鍵タブへ入ると 0/8 にリセットされ、1文字目で全クリアにならない
  let s3 = switched;
  for (const ch of step3.chars) {
    s3 = recordKeyerSuccess(step3, s3, ch).session;
  }
  assert.equal(s3.mastered, true);

  const restarted = ensureKeyerTabSession(step3, s3);
  assert.equal(getKeyerSessionProgress(step3, restarted).keyedCount, 0);
  assert.equal(restarted.mastered, false);
  assert.equal(restarted.masterSubmitted, false);

  const afterOne = recordKeyerSuccess(step3, restarted, step3.chars[0]);
  assert.equal(afterOne.keyedCount, 1);
  assert.equal(afterOne.allDone, false);
  assert.equal(afterOne.newlyMastered, false);
});

// =========================================================================
// 学習用小型チートシート（印刷＆PDF）データ一致・後片付け・1ページPDF検証
// =========================================================================
test('Cheatsheet data covers all 26 A-Z and 10 digits 0-9 matching MORSE_DICT and Step 1-4 order', () => {
  const data = buildCheatsheetData({
    stages: STAGES,
    morseDict: MORSE_DICT,
    alphaChars: ALPHA_CHARS,
  });

  // Step 1〜4 の学習順・文字数・全符号＆合調完全一致
  const expectedStageChars = [
    ['E', 'T', 'A', 'N', 'I', 'M', 'S', 'O', 'R'],
    ['K', 'U', 'D', 'W', 'G', 'H', 'V', 'F', 'L'],
    ['B', 'C', 'J', 'P', 'Q', 'X', 'Y', 'Z'],
    ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  ];
  assert.equal(data.stageGroups.length, 4);

  const seenStageChars = [];
  for (let i = 0; i < 4; i++) {
    const group = data.stageGroups[i];
    assert.deepEqual(
      group.items.map((it) => it.char),
      expectedStageChars[i]
    );
    for (const item of group.items) {
      const ref = MORSE_DICT[item.char];
      assert.ok(ref, `MORSE_DICT missing ${item.char}`);
      assert.equal(item.code, ref.code);
      assert.equal(item.dots, ref.code.replace(/\./g, '・').replace(/-/g, '−'));
      assert.equal(item.kana, ref.kana);
      assert.equal(item.gocho, ref.gocho);
      seenStageChars.push(item.char);
    }
  }

  // 重複ゼロで A-Z 26文字 + 0-9 10数字 = 36文字完全収録
  assert.equal(seenStageChars.length, 36);
  assert.equal(new Set(seenStageChars).size, 36);
  for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
    assert.ok(seenStageChars.includes(ch), `Cheatsheet stageGroups missing ${ch}`);
  }

  // A〜Z アルファベット順早見一覧
  assert.deepEqual(
    data.alphabetList.map((it) => it.char),
    ALPHA_CHARS
  );
  for (const item of data.alphabetList) {
    const ref = MORSE_DICT[item.char];
    assert.equal(item.code, ref.code);
    assert.equal(item.dots, ref.code.replace(/\./g, '・').replace(/-/g, '−'));
    assert.equal(item.kana, ref.kana);
  }

  // 基本リズムルール (1:3:1:3:7)
  assert.deepEqual(
    data.rhythmRules.map((r) => r.units),
    [1, 3, 1, 3, 7]
  );

  // 定番符号 (SOS / CQ 等) が MORSE_DICT と一致
  const sos = data.commonCodes.find((c) => c.text === 'SOS');
  const cq = data.commonCodes.find((c) => c.text === 'CQ');
  assert.ok(sos);
  assert.ok(cq);
  assert.equal(sos.code, `${MORSE_DICT.S.code} ${MORSE_DICT.O.code} ${MORSE_DICT.S.code}`);
  assert.equal(cq.code, `${MORSE_DICT.C.code} ${MORSE_DICT.Q.code}`);

  // HTML に全36文字・合調・リズム・定番符号・切り取り線が含まれること
  const html = buildCheatsheetHtml(data);
  for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
    assert.ok(html.includes(MORSE_DICT[ch].gocho), `Cheatsheet HTML missing gocho for ${ch}`);
  }
  assert.match(html, /切り取り線/);
  assert.match(html, /SOS/);
  assert.match(html, /CQ/);
  assert.match(html, /1:3:1:3:7/);
  assert.equal(CHEATSHEET_PDF_PATH, './assets/morse-cheatsheet.pdf');
});

test('Cheatsheet print controller isolates print CSS/root and cleans up on afterprint and unmount', () => {
  function createFakeElement(tagName) {
    return {
      tagName: tagName.toUpperCase(),
      id: '',
      textContent: '',
      innerHTML: '',
      attrs: {},
      parent: null,
      setAttribute(k, v) {
        this.attrs[k] = v;
      },
      remove() {
        if (this.parent) {
          this.parent.children = this.parent.children.filter((c) => c !== this);
          this.parent = null;
        }
      },
    };
  }

  function createFakeContainer() {
    const classSet = new Set();
    return {
      children: [],
      classList: {
        add(c) { classSet.add(c); },
        remove(c) { classSet.delete(c); },
        contains(c) { return classSet.has(c); },
      },
      appendChild(node) {
        node.parent = this;
        this.children.push(node);
      },
    };
  }

  const head = createFakeContainer();
  const body = createFakeContainer();
  const doc = {
    head,
    body,
    createElement: createFakeElement,
    getElementById(id) {
      return [...head.children, ...body.children].find((el) => el.id === id) || null;
    },
  };

  const listeners = new Map();
  let printCallCount = 0;
  let stateDuringPrint = null;
  const win = {
    addEventListener(name, fn) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(fn);
    },
    removeEventListener(name, fn) {
      listeners.get(name)?.delete(fn);
    },
    print() {
      printCallCount += 1;
      stateDuringPrint = {
        hasClass: body.classList.contains(CHEATSHEET_BODY_PRINT_CLASS),
        hasStyle: Boolean(doc.getElementById(CHEATSHEET_PRINT_STYLE_ID)),
        hasRoot: Boolean(doc.getElementById(CHEATSHEET_PRINT_ROOT_ID)),
      };
    },
  };

  const controller = createCheatsheetPrintController({
    documentRef: doc,
    windowRef: win,
    getHtml: () => '<div class="test-sheet">sheet</div>',
    getCss: () => buildCheatsheetPrintCss(),
  });

  // 1) print() -> afterprint で完全後片付け
  assert.equal(controller.print(), true);
  assert.equal(printCallCount, 1);
  assert.deepEqual(stateDuringPrint, { hasClass: true, hasStyle: true, hasRoot: true });
  assert.equal(controller.isActive(), true);

  for (const fn of listeners.get('afterprint') || []) fn();
  assert.equal(controller.isActive(), false);
  assert.equal(body.classList.contains(CHEATSHEET_BODY_PRINT_CLASS), false);
  assert.equal(doc.getElementById(CHEATSHEET_PRINT_STYLE_ID), null);
  assert.equal(doc.getElementById(CHEATSHEET_PRINT_ROOT_ID), null);
  assert.equal(listeners.get('afterprint')?.size || 0, 0);

  // 2) afterprint が発火しないまま unmount (cleanup) しても完全後片付け
  controller.print();
  assert.equal(body.classList.contains(CHEATSHEET_BODY_PRINT_CLASS), true);
  controller.cleanup();
  assert.equal(body.classList.contains(CHEATSHEET_BODY_PRINT_CLASS), false);
  assert.equal(doc.getElementById(CHEATSHEET_PRINT_STYLE_ID), null);
  assert.equal(doc.getElementById(CHEATSHEET_PRINT_ROOT_ID), null);
  assert.equal(listeners.get('afterprint')?.size || 0, 0);
});

test('Static assets/morse-cheatsheet.pdf exists, is valid PDF, and has strictly 1 page', () => {
  const testDir = path.dirname(fileURLToPath(import.meta.url));
  const pdfPath = path.resolve(testDir, '../../../assets/morse-cheatsheet.pdf');
  assert.ok(fs.existsSync(pdfPath), `Missing static PDF at ${pdfPath}`);
  const buf = fs.readFileSync(pdfPath);
  assert.ok(buf.length > 1024, 'PDF file unexpectedly small');
  assert.equal(buf.subarray(0, 5).toString('ascii'), '%PDF-');

  const raw = buf.toString('latin1');
  const counts = [...raw.matchAll(/\/Type\s*\/Pages\b[\s\S]{0,200}?\/Count\s+(\d+)/g)].map((m) =>
    Number(m[1])
  );
  const pageCount = counts.length > 0
    ? Math.max(...counts)
    : (raw.match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
  assert.equal(pageCount, 1, `Expected strictly 1 PDF page, got ${pageCount}`);
});

// =========================================================================
// 成長記録＆上達グラフ（ヒートマップ・2分TA履歴・後方互換・SVG描画）
// =========================================================================
test('Growth local date keys stay in local timezone without UTC shift and cross year/leap boundaries', () => {
  // 深夜 00:15 でもローカル日付のまま（UTC -9h の前日にズレないこと）
  assert.equal(toLocalDateKey(new Date(2027, 0, 2, 0, 15, 0)), '2027-01-02');
  assert.equal(toLocalDateKey(new Date(2027, 0, 2, 23, 55, 0)), '2027-01-02');
  assert.equal(toLocalDateKey('2027-01-02'), '2027-01-02');
  assert.equal(parseLocalDateKey('2027-02-30'), null);
  assert.equal(parseLocalDateKey('invalid'), null);

  assert.equal(addDaysLocal('2026-12-31', 1), '2027-01-01');
  assert.equal(addDaysLocal('2027-01-01', -1), '2026-12-31');
  assert.equal(addDaysLocal('2024-02-28', 1), '2024-02-29');
  assert.equal(addDaysLocal('2024-02-29', 1), '2024-03-01');
});

test('Growth normalizeProgress preserves legacy localStorage saves safely', () => {
  const legacy = {
    cleared: { 1: true, 2: true, 3: true },
    bestQuiz: { 1: 9, 2: 8 },
    keyedChars: { E: true, T: true },
    compCleared: { lv1: true, lv2: true },
    compBest: { lv1: 26, lv2: 9 },
    taBest: { lv1: { score: 4200, rank: 'S', accuracy: 96, wpm: 15 } },
  };
  const norm = normalizeProgress(legacy);
  assert.deepEqual(norm.cleared, legacy.cleared);
  assert.deepEqual(norm.bestQuiz, legacy.bestQuiz);
  assert.deepEqual(norm.keyedChars, legacy.keyedChars);
  assert.deepEqual(norm.compCleared, legacy.compCleared);
  assert.deepEqual(norm.compBest, legacy.compBest);
  assert.deepEqual(norm.taBest, legacy.taBest);
  assert.deepEqual(norm.dailyActivity, {});
  assert.deepEqual(norm.taHistory, []);

  // null・壊れた値でも安全に初期化
  const empty = normalizeProgress(null);
  assert.deepEqual(empty.dailyActivity, {});
  assert.deepEqual(empty.taHistory, []);

  const dirty = normalizeProgress({
    dailyActivity: {
      '2027-01-02': { sessions: 2, actions: 25 },
      'bad-key': { sessions: 5, actions: 10 },
      '2027-01-01': { sessions: 0, actions: 0 },
    },
    taHistory: [
      null,
      { broken: true },
      { at: new Date(2027, 0, 2, 10, 0).getTime(), level: 'lv1', score: 1500, correct: 12, wrong: 2, pass: 1, accuracy: 80, rank: 'B', wpm: 15 },
    ],
  });
  assert.deepEqual(Object.keys(dirty.dailyActivity), ['2027-01-02']);
  assert.equal(dirty.taHistory.length, 1);
  assert.equal(dirty.taHistory[0].miss, 2);
  assert.equal(dirty.taHistory[0].dateKey, '2027-01-02');
});

test('Growth dailyActivity records immutably, classifies 5 heatmap levels, computes streaks, and builds 16-week SVG', () => {
  const day0 = new Date(2027, 0, 2, 12, 0, 0); // 2027-01-02 (土)
  const dayMinus1 = new Date(2027, 0, 1, 12, 0, 0);
  const dayMinus2 = new Date(2026, 11, 31, 12, 0, 0);

  const p0 = normalizeProgress({});
  const p1 = recordDailyActivity(p0, { sessions: 1, actions: 9, now: day0 });
  const p2 = recordDailyActivity(p1, { sessions: 1, actions: 20, now: day0 });
  // 元オブジェクトを変更しない（イミュータブル）
  assert.deepEqual(p0.dailyActivity, {});
  assert.deepEqual(p1.dailyActivity['2027-01-02'], { sessions: 1, actions: 9 });
  assert.deepEqual(p2.dailyActivity['2027-01-02'], { sessions: 2, actions: 29 });

  // 5段階強度 (0〜4)
  assert.equal(getActivityIntensity(null), 0);
  assert.equal(getActivityIntensity({ sessions: 0, actions: 0 }), 0);
  assert.equal(getActivityIntensity({ sessions: 1, actions: 5 }), 1);  // effort 10
  assert.equal(getActivityIntensity({ sessions: 1, actions: 20 }), 2); // effort 25
  assert.equal(getActivityIntensity({ sessions: 2, actions: 40 }), 3); // effort 50
  assert.equal(getActivityIntensity({ sessions: 4, actions: 60 }), 4); // effort 80
  assert.equal(HEATMAP_COLORS.length, 5);

  // ストリーク: 今日含む3日連続
  const withStreak = recordDailyActivity(
    recordDailyActivity(p2, { sessions: 1, actions: 10, now: dayMinus1 }),
    { sessions: 1, actions: 10, now: dayMinus2 }
  );
  const stActive = computeActivityStats(withStreak.dailyActivity, { now: day0 });
  assert.equal(stActive.currentStreak, 3);
  assert.equal(stActive.longestStreak, 3);
  assert.equal(stActive.totalActiveDays, 3);
  assert.equal(stActive.todaySessions, 2);
  assert.equal(stActive.todayActions, 29);

  // ストリーク: 今日未練習でも昨日・一昨日が連続していれば2日継続扱い
  const yesterdayOnly = {
    '2027-01-01': { sessions: 1, actions: 12 },
    '2026-12-31': { sessions: 1, actions: 10 },
    '2026-12-20': { sessions: 1, actions: 10 },
    '2026-12-21': { sessions: 1, actions: 10 },
    '2026-12-22': { sessions: 1, actions: 10 },
    '2026-12-23': { sessions: 1, actions: 10 },
  };
  const stYesterday = computeActivityStats(yesterdayOnly, { now: day0 });
  assert.equal(stYesterday.currentStreak, 2);
  assert.equal(stYesterday.longestStreak, 4);
  assert.equal(stYesterday.totalActiveDays, 6);

  // ストリーク: 2日以上空いたら currentStreak = 0
  const stBroken = computeActivityStats({ '2026-12-30': { sessions: 1, actions: 10 } }, { now: day0 });
  assert.equal(stBroken.currentStreak, 0);
  assert.equal(stBroken.longestStreak, 1);

  // 16週間ヒートマップモデルと SVG
  const model = buildHeatmapModel(withStreak.dailyActivity, { weeks: HEATMAP_DEFAULT_WEEKS, now: day0 });
  assert.equal(model.weeks, 16);
  assert.equal(model.cells.length, 16 * 7);
  assert.equal(model.endDateKey, '2027-01-02');
  assert.ok(model.monthLabels.length >= 3);
  const rows = new Set(model.cells.map((c) => c.row));
  assert.deepEqual([...rows].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6]);

  const svg = renderHeatmapSvg(model, { selectedDateKey: '2027-01-02' });
  assert.match(svg, /<svg/);
  assert.match(svg, /data-action="hm-select"/);
  assert.match(svg, /data-date="2027-01-02"/);
  assert.match(svg, /is-selected/);
  assert.match(svg, /月/);
  assert.doesNotMatch(svg, /NaN|Infinity/);
});

test('Growth TA history enforces 200-entry cap, filters by level, computes comparisons, and renders 0/1/multi/35-point SVGs', () => {
  const baseMs = new Date(2027, 0, 1, 10, 0, 0).getTime();
  let p = normalizeProgress({});

  // 初回記録前の比較
  const firstCmp = computeTaRunComparison(p, 'lv1', { finalScore: 3000, correct: 12, accuracy: 92 });
  assert.equal(firstCmp.isNewBest, true);
  assert.equal(firstCmp.hadPreviousBest, false);
  assert.equal(firstCmp.prevRun, null);
  assert.equal(firstCmp.scoreDelta, null);

  // 215件保存して上限200件＆最新保持を確認
  for (let i = 1; i <= 215; i++) {
    p = recordTaHistoryEntry(p, {
      levelId: i % 5 === 0 ? 'lv2' : 'lv1',
      stageName: i % 5 === 0 ? 'Lv.2 第2段階' : 'Lv.1 第1段階',
      result: {
        wpm: 15,
        finalScore: 1000 + i * 10,
        correct: 8 + (i % 15),
        partial: 0,
        pass: 1,
        wrong: i % 3,
        accuracy: 80 + (i % 20),
        rank: i % 2 === 0 ? 'A' : 'S',
      },
      now: baseMs + i * 60000,
    });
  }
  assert.equal(p.taHistory.length, TA_HISTORY_MAX);
  assert.equal(p.taHistory.length, 200);
  // 最古は #16 (1160点)、最新は #215 (3150点)
  assert.equal(p.taHistory[0].score, 1160);
  assert.equal(p.taHistory[199].score, 3150);

  // 保存フィールド検証
  const sample = p.taHistory[199];
  for (const key of ['at', 'dateKey', 'level', 'stage', 'wpm', 'score', 'correct', 'pass', 'miss', 'accuracy', 'rank']) {
    assert.ok(key in sample, `Missing required taHistory field: ${key}`);
  }

  // レベル絞り込み
  const lv2Only = filterTaHistory(p.taHistory, 'lv2');
  assert.ok(lv2Only.length > 0 && lv2Only.every((e) => e.level === 'lv2'));

  // 前回比計算（別レベルを挟んでも同一レベルの直前記録と比較）
  const pWithBest = {
    ...p,
    taBest: { lv1: { score: 5000, rank: 'S', accuracy: 98, wpm: 15 } },
  };
  const lastLv2 = lv2Only[lv2Only.length - 1];
  const cmpLv2 = computeTaRunComparison(pWithBest, 'lv2', {
    finalScore: lastLv2.score + 400,
    correct: lastLv2.correct + 3,
    accuracy: lastLv2.accuracy + 2,
  });
  assert.equal(cmpLv2.isNewBest, true);
  assert.equal(cmpLv2.scoreDelta, 400);
  assert.equal(cmpLv2.correctDelta, 3);
  assert.equal(cmpLv2.accuracyDelta, 2);

  const cmpNoNewBest = computeTaRunComparison(pWithBest, 'lv1', {
    finalScore: 3000,
    correct: 10,
    accuracy: 85,
  });
  assert.equal(cmpNoNewBest.isNewBest, false);

  // 0件 SVG & ダッシュボード空状態
  const c0 = renderTaProgressChartSvg([], { metric: 'score' });
  assert.equal(c0.svgHtml, '');
  assert.equal(c0.selectedIdx, -1);
  const dash0 = renderGrowthDashboardHtml({ progress: normalizeProgress({}), metric: 'score', levelFilter: 'all' });
  assert.match(dash0.html, /記録はまだありません/);
  assert.doesNotMatch(dash0.html, /NaN|Infinity/);

  // 1件 SVG（0/0 除算や NaN を起こさない）
  const oneEntry = [sample];
  for (const metric of ['score', 'correct', 'accuracy']) {
    const c1 = renderTaProgressChartSvg(oneEntry, { metric });
    assert.match(c1.svgHtml, /<circle/);
    assert.match(c1.svgHtml, /BEST/);
    assert.doesNotMatch(c1.svgHtml, /NaN|Infinity/);
  }
  const dash1 = renderGrowthDashboardHtml({
    progress: { ...normalizeProgress({}), taHistory: oneEntry },
    metric: 'score',
    levelFilter: 'all',
  });
  assert.match(dash1.html, /あと1回|もう1回プレイすると折れ線グラフ/);
  assert.doesNotMatch(dash1.html, /NaN|Infinity/);

  // 複数件（35件）: グラフは最新30件、サマリーは全35件
  const thirtyFive = filterTaHistory(p.taHistory, 'lv1').slice(-35);
  const sum35 = summarizeTaHistory(thirtyFive, 'score');
  assert.equal(sum35.count, 35);
  assert.ok(sum35.bestScoreEntry);
  assert.ok(sum35.bestCorrectEntry);
  for (const metric of ['score', 'correct', 'accuracy']) {
    const c35 = renderTaProgressChartSvg(thirtyFive, { metric, maxPoints: 30 });
    assert.equal(c35.plottedEntries.length, 30);
    assert.equal(c35.totalCount, 35);
    assert.match(c35.svgHtml, /<polyline/);
    assert.match(c35.svgHtml, /<path/);
    assert.match(c35.svgHtml, /BEST/);
    assert.match(c35.svgHtml, /data-action="ta-point-select"/);
    assert.doesNotMatch(c35.svgHtml, /NaN|Infinity/);
  }
});

// =========================================================================
// Lv.1 QWERTY フルキーボード（配列・後方互換保存・物理キー安全設計）
// =========================================================================
test('QWERTY_ROWS contains all 26 A-Z letters in exact 3-row layout with zero duplicates or digits', () => {
  assert.equal(QWERTY_ROWS.length, 3);
  assert.deepEqual([...QWERTY_ROWS[0]], ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P']);
  assert.deepEqual([...QWERTY_ROWS[1]], ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L']);
  assert.deepEqual([...QWERTY_ROWS[2]], ['Z', 'X', 'C', 'V', 'B', 'N', 'M']);
  assert.equal(QWERTY_ROWS[0].length, 10);
  assert.equal(QWERTY_ROWS[1].length, 9);
  assert.equal(QWERTY_ROWS[2].length, 7);

  const flat = QWERTY_ROWS.flat();
  assert.equal(flat.length, 26);
  assert.equal(new Set(flat).size, 26);
  for (const ch of ALPHA_CHARS) {
    assert.ok(flat.includes(ch), `QWERTY_ROWS missing ${ch}`);
  }
  for (const ch of flat) {
    assert.match(ch, /^[A-Z]$/, `Unexpected non-alpha key in QWERTY_ROWS: ${ch}`);
  }
});

test('lv1InputMode defaults to 4-choice, toggles safely, and stays backward-compatible across progress saves', () => {
  assert.equal(DEFAULT_LV1_INPUT_MODE, 'choice');
  assert.equal(normalizeLv1InputMode(undefined), 'choice');
  assert.equal(normalizeLv1InputMode(null), 'choice');
  assert.equal(normalizeLv1InputMode('invalid'), 'choice');
  assert.equal(normalizeLv1InputMode('choice'), 'choice');
  assert.equal(normalizeLv1InputMode('qwerty'), 'qwerty');

  assert.equal(toggleLv1InputMode('choice'), 'qwerty');
  assert.equal(toggleLv1InputMode('qwerty'), 'choice');
  assert.equal(toggleLv1InputMode(undefined), 'qwerty');

  // Legacy saves without lv1InputMode preserve all fields and default to 'choice'
  const legacy = {
    cleared: { 1: true, 2: true, 3: true },
    bestQuiz: { 1: 9, 2: 8 },
    keyedChars: { E: true, R: true },
    compCleared: { lv1: true },
    compBest: { lv1: 26 },
    taBest: { lv1: { score: 3100, rank: 'S', accuracy: 96, wpm: 15 } },
    dailyActivity: { '2027-01-02': { sessions: 1, actions: 10 } },
    taHistory: [
      { at: new Date(2027, 0, 2, 9, 0).getTime(), level: 'lv1', score: 3100, correct: 18, wrong: 0, pass: 0, accuracy: 100, rank: 'S', wpm: 15 },
    ],
  };
  const fromLegacy = normalizeProgress(legacy);
  assert.equal(fromLegacy.lv1InputMode, 'choice');
  assert.deepEqual(fromLegacy.cleared, legacy.cleared);
  assert.deepEqual(fromLegacy.compCleared, legacy.compCleared);
  assert.deepEqual(fromLegacy.compBest, legacy.compBest);
  assert.deepEqual(fromLegacy.taBest, legacy.taBest);
  assert.deepEqual(fromLegacy.dailyActivity, legacy.dailyActivity);
  assert.equal(fromLegacy.taHistory.length, 1);

  // Setting lv1InputMode: 'qwerty' survives recordDailyActivity, recordTaHistoryEntry, and updateTaBestProgress
  let p = normalizeProgress({ ...legacy, lv1InputMode: 'qwerty' });
  assert.equal(p.lv1InputMode, 'qwerty');
  p = recordDailyActivity(p, { sessions: 1, actions: 26, now: new Date(2027, 0, 2, 10, 0) });
  assert.equal(p.lv1InputMode, 'qwerty');
  const taRes = evaluateTaResult({ rawScore: 3400, correct: 20, pass: 0, wrong: 0, maxCombo: 20, wpm: 15 });
  p = recordTaHistoryEntry(p, { levelId: 'lv1', stageName: 'Lv.1 第1段階', result: taRes, now: new Date(2027, 0, 2, 10, 5) });
  assert.equal(p.lv1InputMode, 'qwerty');
  p = updateTaBestProgress(p, 'lv1', taRes);
  assert.equal(p.lv1InputMode, 'qwerty');
  assert.equal(p.taBest.lv1.score, 4250);

  // Only comprehensive Lv.1 activates QWERTY
  assert.equal(isLv1QwertyActive({ isComprehensive: true, levelId: 'lv1', lv1InputMode: 'qwerty' }), true);
  assert.equal(isLv1QwertyActive({ isComprehensive: true, levelId: 'lv1', lv1InputMode: 'choice' }), false);
  assert.equal(isLv1QwertyActive({ isComprehensive: true, levelId: 'lv2', lv1InputMode: 'qwerty' }), false);
  assert.equal(isLv1QwertyActive({ isComprehensive: true, levelId: 'lv3', lv1InputMode: 'qwerty' }), false);
  assert.equal(isLv1QwertyActive({ isComprehensive: true, levelId: 'lv4', lv1InputMode: 'qwerty' }), false);
  assert.equal(isLv1QwertyActive({ isComprehensive: false, levelId: 'lv1', lv1InputMode: 'qwerty' }), false);
  assert.equal(isLv1QwertyActive({ isComprehensive: false, levelId: null, lv1InputMode: 'qwerty' }), false);
});

test('resolveChoiceKeyAction treats R and P as letter answers in QWERTY mode and protects shortcuts', () => {
  const bodyTarget = { tagName: 'BODY' };

  // QWERTY mode (comprehensive Lv.1): R answers 'R' (never replays), Space replays
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'r', target: bodyTarget }, { mode: 'qwerty', isTimeAttack: false, locked: false }),
    { type: 'answer', char: 'R', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'R', target: bodyTarget }, { mode: 'qwerty', isTimeAttack: false, locked: false }),
    { type: 'answer', char: 'R', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: ' ', code: 'Space', target: bodyTarget }, { mode: 'qwerty', isTimeAttack: false, locked: false }),
    { type: 'replay', preventDefault: true }
  );
  for (const ch of ALPHA_CHARS) {
    assert.deepEqual(
      resolveChoiceKeyAction({ key: ch.toLowerCase(), target: bodyTarget }, { mode: 'qwerty', isTimeAttack: false, locked: false }),
      { type: 'answer', char: ch, preventDefault: true }
    );
  }
  for (const digit of ['1', '2', '3', '4']) {
    assert.deepEqual(
      resolveChoiceKeyAction({ key: digit, target: bodyTarget }, { mode: 'qwerty', isTimeAttack: false, locked: false }),
      { type: 'none', preventDefault: false }
    );
  }

  // Protected browser shortcuts / IME / form controls
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'r', metaKey: true, target: bodyTarget }, { mode: 'qwerty' }),
    { type: 'none', preventDefault: false }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'r', ctrlKey: true, target: bodyTarget }, { mode: 'qwerty' }),
    { type: 'none', preventDefault: false }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'a', altKey: true, target: bodyTarget }, { mode: 'qwerty' }),
    { type: 'none', preventDefault: false }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'e', isComposing: true, target: bodyTarget }, { mode: 'qwerty' }),
    { type: 'none', preventDefault: false }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'a', target: { tagName: 'INPUT' } }, { mode: 'qwerty' }),
    { type: 'none', preventDefault: false }
  );

  // Repeat and locked guards
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'r', repeat: true, target: bodyTarget }, { mode: 'qwerty', locked: false }),
    { type: 'noop', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'a', target: bodyTarget }, { mode: 'qwerty', locked: true }),
    { type: 'noop', preventDefault: true }
  );

  // TA QWERTY mode: P answers 'P' (never passes), R answers 'R', ? and / pass, Space replays
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'p', target: bodyTarget }, { mode: 'qwerty', isTimeAttack: true, locked: false }),
    { type: 'answer', char: 'P', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'P', target: bodyTarget }, { mode: 'qwerty', isTimeAttack: true, locked: false }),
    { type: 'answer', char: 'P', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'r', target: bodyTarget }, { mode: 'qwerty', isTimeAttack: true, locked: false }),
    { type: 'answer', char: 'R', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: '?', target: bodyTarget }, { mode: 'qwerty', isTimeAttack: true, locked: false }),
    { type: 'pass', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: '/', target: bodyTarget }, { mode: 'qwerty', isTimeAttack: true, locked: false }),
    { type: 'pass', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: ' ', code: 'Space', target: bodyTarget }, { mode: 'qwerty', isTimeAttack: true, locked: false }),
    { type: 'replay', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: ' ', code: 'Space', target: bodyTarget }, { mode: 'qwerty', isTimeAttack: true, locked: true }),
    { type: 'noop', preventDefault: true }
  );

  // 4-choice mode preserves legacy bindings (1-4 answer, R replay, TA P/?/ / pass)
  const choices = ['A', 'K', 'R', 'Z'];
  assert.deepEqual(
    resolveChoiceKeyAction({ key: '1', target: bodyTarget }, { mode: 'choice', choices }),
    { type: 'answer', char: 'A', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: '4', target: bodyTarget }, { mode: 'choice', choices }),
    { type: 'answer', char: 'Z', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'r', target: bodyTarget }, { mode: 'choice', choices }),
    { type: 'replay', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'a', target: bodyTarget }, { mode: 'choice', choices }),
    { type: 'none', preventDefault: false }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: 'p', target: bodyTarget }, { mode: 'choice', isTimeAttack: true, choices }),
    { type: 'pass', preventDefault: true }
  );
  assert.deepEqual(
    resolveChoiceKeyAction({ key: '?', target: bodyTarget }, { mode: 'choice', isTimeAttack: true, choices }),
    { type: 'pass', preventDefault: true }
  );
});

// =========================================================================
// 二分木デコード解説（tree-guide.js）＆ チートシート丸・棒SVG検証
// =========================================================================
test('Binary tree covers all 26 A-Z letters with zero duplicates matching MORSE_DICT and exact T-branch progression', () => {
  const tree = buildMorseBinaryTree(MORSE_DICT);
  assert.equal(tree.allChars.length, 26);
  assert.equal(MORSE_BINARY_TREE.allChars.length, 26);

  const charKeys = Object.keys(tree.nodesByChar);
  assert.equal(charKeys.length, 26);
  assert.equal(new Set(charKeys).size, 26);

  const seenPaths = new Set();
  for (const ch of ALPHA_CHARS) {
    const node = tree.nodesByChar[ch];
    assert.ok(node, `Binary tree missing letter ${ch}`);
    assert.equal(node.path, MORSE_DICT[ch].code, `Binary tree path mismatch for ${ch}`);
    assert.ok(!seenPaths.has(node.path), `Duplicate path ${node.path}`);
    seenPaths.add(node.path);
    assert.equal(tree.nodesByPath[node.path].char, ch);
  }

  // Exact T -> M / N -> D -> B progression
  assert.equal(tree.nodesByChar.T.path, '-');
  assert.equal(tree.nodesByChar.M.path, '--');
  assert.equal(tree.nodesByChar.N.path, '-.');
  assert.equal(tree.nodesByChar.D.path, '-..');
  assert.equal(tree.nodesByChar.B.path, '-...');

  assert.equal(formatTreeSymbols('-...'), '▬●●●');
  assert.equal(formatTreeSymbols('--'), '▬▬');

  // Step through '' -> '-' -> '-.' -> '-..' -> '-...'
  const s1 = stepTreePath(tree, MORSE_TREE_ROOT_PATH, '-');
  assert.equal(s1.ok, true);
  assert.equal(s1.node.char, 'T');

  const s2 = stepTreePath(tree, s1.path, '.');
  assert.equal(s2.ok, true);
  assert.equal(s2.node.char, 'N');

  const s3 = stepTreePath(tree, s2.path, '.');
  assert.equal(s3.ok, true);
  assert.equal(s3.node.char, 'D');

  const dInfo = inspectTreePath(tree, s3.path);
  assert.equal(dInfo.currentChar, 'D');
  assert.equal(dInfo.isConfirmed, false);
  assert.equal(dInfo.canStepDit, true);
  assert.equal(dInfo.canStepDah, true);
  assert.equal(dInfo.nextDit.char, 'B');
  assert.equal(dInfo.nextDah.char, 'X');
  assert.deepEqual(dInfo.remainingDescendants, ['B', 'X']);

  const s4 = stepTreePath(tree, s3.path, '.');
  assert.equal(s4.ok, true);
  assert.equal(s4.node.char, 'B');

  const bInfo = inspectTreePath(tree, s4.path);
  assert.equal(bInfo.currentChar, 'B');
  assert.equal(bInfo.isConfirmed, true);
  assert.equal(bInfo.canStepDit, false);
  assert.equal(bInfo.canStepDah, false);
  assert.deepEqual(bInfo.remainingDescendants, []);
  assert.equal(stepTreePath(tree, s4.path, '.').ok, false);
  assert.equal(stepTreePath(tree, s4.path, '-').ok, false);

  // Leaf and single-child edge cases
  const oInfo = inspectTreePath(tree, '---');
  assert.equal(oInfo.currentChar, 'O');
  assert.equal(oInfo.isConfirmed, true);
  assert.equal(oInfo.canStepDit, false);
  assert.equal(oInfo.canStepDah, false);

  const uInfo = inspectTreePath(tree, '..-');
  assert.equal(uInfo.currentChar, 'U');
  assert.equal(uInfo.nextDit.char, 'F');
  assert.equal(uInfo.nextDah, null);
  assert.equal(uInfo.isConfirmed, false);

  const rInfo = inspectTreePath(tree, '.-.');
  assert.equal(rInfo.currentChar, 'R');
  assert.equal(rInfo.nextDit.char, 'L');
  assert.equal(rInfo.nextDah, null);
  assert.equal(rInfo.isConfirmed, false);

  // SVG & full HTML rendering sanity checks
  const eSvg = renderBranchTreeSvg(tree, 'dit', '');
  const tSvg = renderBranchTreeSvg(tree, 'dah', '-...');
  assert.doesNotMatch(eSvg, /NaN|Infinity/);
  assert.doesNotMatch(tSvg, /NaN|Infinity/);
  assert.match(tSvg, /確定!/);

  const guideHtml = renderTreeGuideHtml({ tree, path: '-...', mobileBranch: 'dah', wpm: 10 });
  assert.doesNotMatch(guideHtml, /NaN|Infinity/);
  assert.match(guideHtml, /ここで文字確定/);
  assert.match(guideHtml, /<circle/);
  assert.match(guideHtml, /<rect/);
  for (const ch of ALPHA_CHARS) {
    assert.ok(
      guideHtml.includes(`data-char="${ch}"`),
      `Tree guide HTML missing node for ${ch}`
    );
  }
});

test('Cheatsheet SVG uses true <circle> for dits and wide horizontal <rect> (approx 3:1) for dahs', () => {
  // Single dot: <circle> only, zero <rect>
  const dotSvg = renderCheatsheetMorseSvg('.');
  assert.equal((dotSvg.match(/<circle\b/g) || []).length, 1);
  assert.equal((dotSvg.match(/<rect\b/g) || []).length, 0);

  // Single dash: zero <circle>, one horizontal <rect> with width/height ~ 3.0
  const dashSvg = renderCheatsheetMorseSvg('-');
  assert.equal((dashSvg.match(/<circle\b/g) || []).length, 0);
  const dashRectMatch = dashSvg.match(/<rect\b[^>]*width="([\d.]+)"[^>]*height="([\d.]+)"/);
  assert.ok(dashRectMatch, 'Dash SVG must contain <rect> with width and height');
  const dashW = Number(dashRectMatch[1]);
  const dashH = Number(dashRectMatch[2]);
  assert.ok(dashW / dashH >= 2.8, `Dash aspect ratio too low: ${dashW}/${dashH}`);

  // B ('-...') must have 1 <rect> matching circle diameter (2*r) + 3 <circle>
  const bSvg = renderCheatsheetMorseSvg('-...');
  const bCircles = [...bSvg.matchAll(/<circle\b[^>]*r="([\d.]+)"/g)];
  const bRects = [...bSvg.matchAll(/<rect\b[^>]*width="([\d.]+)"[^>]*height="([\d.]+)"/g)];
  assert.equal(bCircles.length, 3);
  assert.equal(bRects.length, 1);
  const dotDiameter = Number(bCircles[0][1]) * 2;
  const barH = Number(bRects[0][2]);
  const barW = Number(bRects[0][1]);
  assert.equal(barH, dotDiameter, 'Dash height must equal dot circle diameter');
  assert.ok(barW / barH >= 2.8, `B dash ratio too low: ${barW}/${barH}`);

  // Rhythm diagram: >=2 true circles for dits, >=2 wide horizontal solid rects for dahs, no vertical dot rects
  const rhythmSvg = renderRhythmDiagramSvg();
  assert.ok((rhythmSvg.match(/<circle\b[^>]*fill="#111111"/g) || []).length >= 2);
  const solidRects = [...rhythmSvg.matchAll(/<rect\b[^>]*width="([\d.]+)"[^>]*height="([\d.]+)"[^>]*fill="#111111"/g)];
  assert.ok(solidRects.length >= 2, 'Rhythm diagram must have >=2 solid dash bars');
  for (const m of solidRects) {
    const rw = Number(m[1]);
    const rh = Number(m[2]);
    assert.ok(rw / rh >= 2.5, `Rhythm solid rect must be wide horizontal bar, got ${rw}x${rh}`);
  }
});

// =========================================================================
// 総合テスト「⏱️ 時計スイッチ（全体3分制限・反応時間計測＆苦手しきい値判定）」テスト
// =========================================================================
test('compTimerMode defaults to OFF, toggles cleanly, and stays backward-compatible across legacy saves', () => {
  assert.equal(DEFAULT_COMP_TIMER_MODE, false);
  assert.equal(normalizeCompTimerMode(undefined), false);
  assert.equal(normalizeCompTimerMode(null), false);
  assert.equal(normalizeCompTimerMode(''), false);
  assert.equal(normalizeCompTimerMode('true'), false);
  assert.equal(normalizeCompTimerMode(1), false);
  assert.equal(normalizeCompTimerMode(false), false);
  assert.equal(normalizeCompTimerMode(true), true);

  assert.equal(toggleCompTimerMode(false), true);
  assert.equal(toggleCompTimerMode(true), false);
  assert.equal(toggleCompTimerMode(undefined), true);

  // 旧 localStorage データ（compTimerMode・reactionHistory 未定義）の完全後方互換
  const legacy = {
    cleared: { 1: true, 2: true, 3: true },
    bestQuiz: { 1: 9, 2: 8, 3: 7 },
    keyedChars: { E: true, T: true },
    compCleared: { lv1: true, lv2: true },
    compBest: { lv1: 26, lv2: 9 },
    taBest: { lv1: { score: 3200, rank: 'S', accuracy: 96, wpm: 15 } },
    dailyActivity: { '2027-01-02': { sessions: 1, actions: 10 } },
    taHistory: [
      {
        at: new Date(2027, 0, 2, 9, 0).getTime(),
        level: 'lv1',
        score: 3200,
        correct: 19,
        wrong: 0,
        pass: 0,
        accuracy: 100,
        rank: 'S',
        wpm: 15,
      },
    ],
    lv1InputMode: 'qwerty',
  };
  const norm = normalizeProgress(legacy);
  assert.equal(norm.compTimerMode, false);
  assert.deepEqual(norm.reactionHistory, []);
  assert.deepEqual(norm.cleared, legacy.cleared);
  assert.deepEqual(norm.bestQuiz, legacy.bestQuiz);
  assert.deepEqual(norm.keyedChars, legacy.keyedChars);
  assert.deepEqual(norm.compCleared, legacy.compCleared);
  assert.deepEqual(norm.compBest, legacy.compBest);
  assert.deepEqual(norm.taBest, legacy.taBest);
  assert.deepEqual(norm.dailyActivity, legacy.dailyActivity);
  assert.equal(norm.taHistory.length, 1);
  assert.equal(norm.lv1InputMode, 'qwerty');

  // compTimerMode: true と reactionHistory が他更新処理を通しても消えないこと
  let p = normalizeProgress({ ...legacy, compTimerMode: true });
  const summary = summarizeReactionRecords(
    [
      { target: 'F', elapsedMs: 1800, isCorrect: true, replayCount: 1 },
      { target: 'W', elapsedMs: 1200, isCorrect: true, replayCount: 0 },
    ],
    { levelId: 'lv1', lessonTotalMs: 42300 }
  );
  p = recordReactionHistoryEntry(p, {
    levelId: 'lv1',
    wpm: 15,
    accuracy: 100,
    summary,
    lessonTotalMs: 42300,
    now: new Date(2027, 0, 2, 10, 0),
  });
  p = recordDailyActivity(p, { sessions: 1, actions: 26, now: new Date(2027, 0, 2, 10, 1) });
  const taRes = evaluateTaResult({ rawScore: 3400, correct: 20, pass: 0, wrong: 0, maxCombo: 20, wpm: 15 });
  p = recordTaHistoryEntry(p, { levelId: 'lv1', stageName: 'Lv.1 第1段階', result: taRes, now: new Date(2027, 0, 2, 10, 5) });
  p = updateTaBestProgress(p, 'lv1', taRes);

  assert.equal(p.compTimerMode, true);
  assert.equal(p.reactionHistory.length, 1);
  assert.equal(p.reactionHistory[0].lessonTotalMs, 42300);
  assert.equal(p.reactionHistory[0].weakCount, 0);
  assert.equal(p.reactionHistory[0].fastCount, 0);
  assert.equal(p.reactionHistory[0].weakThresholdMs, 2000);
  assert.equal(p.lv1InputMode, 'qwerty');
});

test('3-minute lesson-total timer constants, amber (<30s) / red (<10s) thresholds, formatting, and >15s per-question preservation work accurately', () => {
  assert.equal(COMP_LESSON_TIME_LIMIT_MS, 180000);
  assert.equal(COMP_LESSON_TIME_LIMIT_SEC, 180);
  assert.equal(COMP_LESSON_WARN_REMAIN_MS, 30000);
  assert.equal(COMP_LESSON_DANGER_REMAIN_MS, 10000);
  assert.equal(REACTION_REF_SLOW_N, 3);
  assert.equal(
    COMP_TIMEOUT_BANNER_MESSAGE,
    '⏱️ 3分経過のため「計測不能（タイムアップ）」として終了しました（記録は保存されません）。離席や割り込み後に再開する場合はレベルを選び直してください。'
  );

  // 初回再生終了前の回答は 0.00 秒
  assert.equal(computeReactionElapsedMs({ audioDoneAtMs: null, nowMs: 5000 }), 0);
  assert.equal(computeReactionElapsedMs({ audioDoneAtMs: undefined, nowMs: 5000 }), 0);
  assert.equal(formatReactionSec(0, 2), '0.00秒');

  // 通常計測・15秒超の単問反応時間も切り詰めず保持・負値防止・180秒上限クランプ
  assert.equal(computeReactionElapsedMs({ audioDoneAtMs: 1000, nowMs: 1680 }), 680);
  assert.equal(computeReactionElapsedMs({ audioDoneAtMs: 1000, nowMs: 23000 }), 22000);
  assert.equal(computeReactionElapsedMs({ audioDoneAtMs: 2000, nowMs: 1500 }), 0);
  assert.equal(computeReactionElapsedMs({ audioDoneAtMs: 1000, nowMs: 250000 }), 180000);

  // 全体経過時間（タイムアウト検出のため未クランプ）
  assert.equal(computeLessonElapsedMs({ lessonStartedAtMs: null, nowMs: 5000 }), 0);
  assert.equal(computeLessonElapsedMs({ lessonStartedAtMs: 1000, nowMs: 190000 }), 189000);

  // タイムアップ判定（180.0秒ぴったり以上で計測不能）
  assert.equal(isCompLessonTimedOut(0), false);
  assert.equal(isCompLessonTimedOut(179999), false);
  assert.equal(isCompLessonTimedOut(180000), true);
  assert.equal(isCompLessonTimedOut(185000), true);

  // フォーマット検証
  assert.equal(formatLessonClock(0, 'floor'), '0:00');
  assert.equal(formatLessonClock(42900, 'floor'), '0:42');
  assert.equal(formatLessonClock(137100, 'ceil'), '2:18');
  assert.equal(formatLessonClock(180000, 'floor'), '3:00');
  assert.equal(formatLessonDurationJa(45200), '45.2秒');
  assert.equal(formatLessonDurationJa(59950), '1分00秒');
  assert.equal(formatLessonDurationJa(78000), '1分18秒');
  assert.equal(formatLessonDeltaText(-4200), '▼4.2秒速く！');
  assert.equal(formatLessonDeltaText(3100), '▲+3.1秒');
  assert.equal(formatLessonDeltaText(0), '±0.0秒');
  assert.equal(formatLessonDeltaText(null), '');

  // 残り目安バーのトーン遷移（残り30秒未満でアンバー・10秒未満で赤）
  const s0 = getLessonTimerState(0);
  assert.equal(s0.tone, 'normal');
  assert.equal(s0.remainingPct, 100);
  assert.equal(s0.elapsedClockText, '0:00');
  assert.equal(s0.limitClockText, '3:00');
  assert.equal(s0.remainingClockText, '3:00');
  assert.equal(s0.isTimedOut, false);

  const sMid = getLessonTimerState(42000);
  assert.equal(sMid.tone, 'normal');
  assert.equal(sMid.elapsedClockText, '0:42');
  assert.equal(sMid.remainingClockText, '2:18');

  const sNormalEdge = getLessonTimerState(150000); // 残りちょうど30.0秒
  assert.equal(sNormalEdge.tone, 'normal');
  assert.equal(sNormalEdge.remainingMs, 30000);

  const sWarn = getLessonTimerState(150001); // 残り29.999秒 < 30秒
  assert.equal(sWarn.tone, 'warn');
  assert.equal(sWarn.isTimedOut, false);

  const sWarnEdge = getLessonTimerState(170000); // 残りちょうど10.0秒
  assert.equal(sWarnEdge.tone, 'warn');

  const sDanger = getLessonTimerState(170001); // 残り9.999秒 < 10秒
  assert.equal(sDanger.tone, 'danger');
  assert.equal(sDanger.isTimedOut, false);

  const sTimeout = getLessonTimerState(180000);
  assert.equal(sTimeout.tone, 'danger');
  assert.equal(sTimeout.remainingPct, 0);
  assert.equal(sTimeout.isTimedOut, true);
});

test('Level-specific fast / normal / weak / priority thresholds classify Lv.1-Lv.4 and always mark incorrect answers weak', () => {
  // Threshold table sanity
  assert.equal(getCompLevelThresholds('lv1').fastMaxMs, 1000);
  assert.equal(getCompLevelThresholds('lv1').weakMinMs, 2000);
  assert.equal(getCompLevelThresholds('lv1').priorityMinMs, 5000);
  assert.equal(getCompLevelThresholds('lv2').fastMaxMs, 1500);
  assert.equal(getCompLevelThresholds('lv2').weakMinMs, 3000);
  assert.equal(getCompLevelThresholds('lv2').priorityMinMs, 6000);
  assert.equal(getCompLevelThresholds('lv3').fastMaxMs, 1500);
  assert.equal(getCompLevelThresholds('lv3').weakMinMs, 3000);
  assert.equal(getCompLevelThresholds('lv3').priorityMinMs, 6000);
  assert.equal(getCompLevelThresholds('lv4').fastMaxMs, 2500);
  assert.equal(getCompLevelThresholds('lv4').weakMinMs, 5000);
  assert.equal(getCompLevelThresholds('lv4').priorityMinMs, 8000);
  assert.equal(COMP_LEVEL_THRESHOLDS.lv1.weakLabel, '2.0秒以上またはミス');

  const cases = [
    // Lv.1 (1s / 2s / 5s)
    { levelId: 'lv1', elapsedMs: 999, isCorrect: true, tier: 'fast', priority: false, badge: '⚡ 1.00秒' },
    { levelId: 'lv1', elapsedMs: 1000, isCorrect: true, tier: 'normal', priority: false, badge: '1.00秒' },
    { levelId: 'lv1', elapsedMs: 1999, isCorrect: true, tier: 'normal', priority: false, badge: '2.00秒' },
    { levelId: 'lv1', elapsedMs: 2000, isCorrect: true, tier: 'weak', priority: false, badge: '🐢 2.00秒' },
    { levelId: 'lv1', elapsedMs: 4999, isCorrect: true, tier: 'weak', priority: false, badge: '🐢 5.00秒' },
    { levelId: 'lv1', elapsedMs: 5000, isCorrect: true, tier: 'weak', priority: true, tag: '要重点', badge: '🐢 5.00秒' },
    { levelId: 'lv1', elapsedMs: 400, isCorrect: false, tier: 'weak', priority: true, tag: 'ミス', badge: '🐢 0.40秒' },

    // Lv.2 & Lv.3 (1.5s / 3s / 6s)
    { levelId: 'lv2', elapsedMs: 1499, isCorrect: true, tier: 'fast', priority: false },
    { levelId: 'lv2', elapsedMs: 1500, isCorrect: true, tier: 'normal', priority: false },
    { levelId: 'lv2', elapsedMs: 2999, isCorrect: true, tier: 'normal', priority: false },
    { levelId: 'lv2', elapsedMs: 3000, isCorrect: true, tier: 'weak', priority: false },
    { levelId: 'lv2', elapsedMs: 5999, isCorrect: true, tier: 'weak', priority: false },
    { levelId: 'lv2', elapsedMs: 6000, isCorrect: true, tier: 'weak', priority: true, tag: '要重点' },
    { levelId: 'lv2', elapsedMs: 800, isCorrect: false, tier: 'weak', priority: true, tag: 'ミス' },

    { levelId: 'lv3', elapsedMs: 1499, isCorrect: true, tier: 'fast', priority: false },
    { levelId: 'lv3', elapsedMs: 1500, isCorrect: true, tier: 'normal', priority: false },
    { levelId: 'lv3', elapsedMs: 2999, isCorrect: true, tier: 'normal', priority: false },
    { levelId: 'lv3', elapsedMs: 3000, isCorrect: true, tier: 'weak', priority: false },
    { levelId: 'lv3', elapsedMs: 5999, isCorrect: true, tier: 'weak', priority: false },
    { levelId: 'lv3', elapsedMs: 6000, isCorrect: true, tier: 'weak', priority: true, tag: '要重点' },
    { levelId: 'lv3', elapsedMs: 900, isCorrect: false, tier: 'weak', priority: true, tag: 'ミス' },

    // Lv.4 (2.5s / 5s / 8s)
    { levelId: 'lv4', elapsedMs: 2499, isCorrect: true, tier: 'fast', priority: false },
    { levelId: 'lv4', elapsedMs: 2500, isCorrect: true, tier: 'normal', priority: false },
    { levelId: 'lv4', elapsedMs: 4999, isCorrect: true, tier: 'normal', priority: false },
    { levelId: 'lv4', elapsedMs: 5000, isCorrect: true, tier: 'weak', priority: false },
    { levelId: 'lv4', elapsedMs: 7999, isCorrect: true, tier: 'weak', priority: false },
    { levelId: 'lv4', elapsedMs: 8000, isCorrect: true, tier: 'weak', priority: true, tag: '要重点' },
    { levelId: 'lv4', elapsedMs: 1200, isCorrect: false, tier: 'weak', priority: true, tag: 'ミス' },
  ];

  for (const c of cases) {
    const res = classifyQuestionReaction({
      levelId: c.levelId,
      elapsedMs: c.elapsedMs,
      isCorrect: c.isCorrect,
    });
    assert.equal(res.tier, c.tier, `${c.levelId} ${c.elapsedMs}ms ok=${c.isCorrect} tier`);
    assert.equal(res.isWeak, c.tier === 'weak');
    assert.equal(res.isHighPriority, c.priority);
    if (c.tag) assert.equal(res.priorityTag, c.tag);
    if (c.badge) assert.equal(res.badgeText, c.badge);
  }
});

test('summarizeReactionRecords computes tier breakdown, ALL sorted weak items, 0-weak top-3 fallback, and lesson/avg comparisons', () => {
  const records = [
    { target: 'CAT', elapsedMs: 800, isCorrect: true, replayCount: 0 },   // fast (<1.5s)
    { target: 'DOG', elapsedMs: 2100, isCorrect: true, replayCount: 0 },  // normal
    { target: 'WEB', elapsedMs: 3200, isCorrect: true, replayCount: 1 },  // weak
    { target: 'FOX', elapsedMs: 3200, isCorrect: false, replayCount: 2 }, // weak (wrong prioritized on tie!)
    { target: 'JAM', elapsedMs: 6500, isCorrect: true, replayCount: 1 },  // weak + priority (要重点)
    { target: 'SKY', elapsedMs: 1100, isCorrect: false, replayCount: 0 }, // weak + priority (ミス)
    { target: 'SUN', elapsedMs: 4100, isCorrect: true, replayCount: 0 },  // weak
    { target: 'OLD', elapsedMs: 3800, isCorrect: true, replayCount: 0 },  // weak
    { target: 'ICE', elapsedMs: 16000, isCorrect: true, replayCount: 2 }, // weak > 15s preserved!
  ];
  const sum = summarizeReactionRecords(records, {
    levelId: 'lv2',
    lessonTotalMs: 78200,
    slowLimit: REACTION_SLOW_TOP_N,
  });
  assert.equal(sum.count, 9);
  assert.equal(sum.lessonTotalMs, 78200);
  assert.equal(sum.fastCount, 1);
  assert.equal(sum.normalCount, 1);
  assert.equal(sum.weakCount, 7);
  assert.equal(sum.priorityWeakCount, 4); // ICE (16s), JAM (6.5s), FOX (wrong), SKY (wrong)
  assert.equal(sum.maxMs, 16000);
  assert.equal(sum.weakThresholdMs, 3000);
  // 全7件が返り、遅い順・同タイムはミス優先（FOX が WEB より先）
  assert.deepEqual(
    sum.weakItems.map((x) => x.target),
    ['ICE', 'JAM', 'SUN', 'OLD', 'FOX', 'WEB', 'SKY']
  );
  assert.equal(sum.weakItems[0].isPriorityTime, true);
  assert.equal(sum.weakItems[0].priorityTag, '要重点');
  assert.equal(sum.weakItems[6].priorityTag, 'ミス');
  assert.equal(sum.slowItems.length, 5);

  // 苦手ゼロ時の祝賀データ + 上位3件参考リスト
  const zeroWeakSum = summarizeReactionRecords(
    [
      { target: 'A', elapsedMs: 400, isCorrect: true, replayCount: 0 },
      { target: 'B', elapsedMs: 900, isCorrect: true, replayCount: 0 },
      { target: 'C', elapsedMs: 1500, isCorrect: true, replayCount: 0 },
      { target: 'D', elapsedMs: 1200, isCorrect: true, replayCount: 0 },
      { target: 'E', elapsedMs: 1800, isCorrect: true, replayCount: 0 },
    ],
    { levelId: 'lv1', lessonTotalMs: 32000 }
  );
  assert.equal(zeroWeakSum.weakCount, 0);
  assert.equal(zeroWeakSum.fastCount, 2);
  assert.equal(zeroWeakSum.normalCount, 3);
  assert.deepEqual(zeroWeakSum.weakItems, []);
  assert.deepEqual(
    zeroWeakSum.referenceSlowItems.map((x) => x.target),
    ['E', 'C', 'D']
  );

  // 前回比＆最速記録更新（旧 PR #14 エントリの lessonTotalMs: null を全体比較から除外）
  const baseMs = new Date(2027, 0, 2, 12, 0, 0).getTime();
  const legacyEntry = {
    at: baseMs,
    dateKey: '2027-01-02',
    level: 'lv1',
    wpm: 15,
    avgMs: 1800,
    minMs: 700,
    maxMs: 3200,
    totalMs: 46800,
    accuracy: 92,
    count: 26,
    slowItems: [{ target: 'Q', elapsedMs: 3200, isCorrect: true, replayCount: 1 }],
  };
  const cmpAfterLegacy = computeReactionComparison([legacyEntry], 'lv1', 1500, {
    currentLessonTotalMs: 65000,
  });
  assert.equal(cmpAfterLegacy.prevRun.avgMs, 1800);
  assert.equal(cmpAfterLegacy.deltaVsPrevMs, -300);
  assert.equal(cmpAfterLegacy.isNewFastest, true);
  assert.equal(cmpAfterLegacy.prevLessonRun, null);
  assert.equal(cmpAfterLegacy.isNewFastestLesson, true);
  assert.equal(cmpAfterLegacy.lessonDeltaVsPrevMs, null);

  const v2Entry = {
    ...legacyEntry,
    at: baseMs + 60000,
    avgMs: 1500,
    lessonTotalMs: 65000,
    weakCount: 2,
    fastCount: 10,
    weakThresholdMs: 2000,
    weakItems: [],
  };
  const cmpFasterLesson = computeReactionComparison([legacyEntry, v2Entry], 'lv1', 1600, {
    currentLessonTotalMs: 58000,
  });
  assert.equal(cmpFasterLesson.isNewFastest, false);
  assert.equal(cmpFasterLesson.deltaVsPrevMs, 100);
  assert.equal(cmpFasterLesson.isNewFastestLesson, true);
  assert.equal(cmpFasterLesson.lessonDeltaVsPrevMs, -7000);
  assert.equal(formatLessonDeltaText(cmpFasterLesson.lessonDeltaVsPrevMs), '▼7.0秒速く！');
});

test('reactionHistory enforces 200-entry cap, keeps full backward compatibility with PR #14 entries, and renders Growth dashboard SVGs cleanly', () => {
  const baseMs = new Date(2027, 0, 1, 9, 0, 0).getTime();
  // 先頭に PR #14 旧形式エントリを混ぜる（lessonTotalMs / weakCount / fastCount / weakThresholdMs / weakItems なし）
  const legacyPr14 = {
    at: baseMs,
    dateKey: '2027-01-01',
    level: 'lv1',
    wpm: 15,
    avgMs: 2400,
    minMs: 900,
    maxMs: 4100,
    totalMs: 62400,
    accuracy: 88,
    count: 26,
    slowItems: [{ target: 'Z', elapsedMs: 4100, isCorrect: false, replayCount: 2 }],
  };
  let p = normalizeProgress({ compTimerMode: true, reactionHistory: [legacyPr14] });
  assert.equal(p.reactionHistory.length, 1);
  assert.equal(p.reactionHistory[0].lessonTotalMs, null);
  assert.equal(p.reactionHistory[0].weakCount, null);
  assert.equal(p.reactionHistory[0].weakItems, null);

  // 旧形式エントリ単体で詳細HTML＆Growth画面が安全に描画されること
  const legacyDetail = buildReactionPointDetailHtml(p.reactionHistory[0]);
  assert.match(legacyDetail, /合計/);
  assert.match(legacyDetail, /平均/);
  assert.doesNotMatch(legacyDetail, /NaN|Infinity|null/);

  const legacyDash = renderGrowthDashboardHtml({ progress: p, reactionLevelFilter: 'lv1' });
  assert.match(legacyDash.html, /最新全体タイム/);
  assert.match(legacyDash.html, /新3分計測で記録/);
  assert.match(legacyDash.html, /新計測で苦手数集計/);
  assert.match(legacyDash.html, /🔊 Z/); // slowItems フォールバック
  assert.doesNotMatch(legacyDash.html, /NaN|Infinity/);

  // 215件の新形式エントリを追加して200件上限を確認
  for (let i = 1; i <= 215; i++) {
    const isLv2 = i % 4 === 0;
    const lvId = isLv2 ? 'lv2' : 'lv1';
    const lessonTotalMs = 95000 - i * 150;
    const summary = summarizeReactionRecords(
      [
        { target: isLv2 ? 'CAT' : 'F', elapsedMs: Math.max(400, 3800 - i * 10), isCorrect: i % 3 !== 0, replayCount: i % 2 },
        { target: isLv2 ? 'WEB' : 'W', elapsedMs: Math.max(300, 2600 - i * 6), isCorrect: true, replayCount: 0 },
      ],
      { levelId: lvId, lessonTotalMs }
    );
    p = recordReactionHistoryEntry(p, {
      levelId: lvId,
      wpm: 15,
      accuracy: 85 + (i % 16),
      summary,
      lessonTotalMs,
      now: baseMs + i * 60000,
    });
  }
  assert.equal(p.reactionHistory.length, REACTION_HISTORY_MAX);
  assert.equal(p.reactionHistory.length, 200);

  // 全必須フィールド＋新フィールドの存在確認
  const latest = p.reactionHistory[199];
  for (const field of [
    'at',
    'dateKey',
    'level',
    'wpm',
    'avgMs',
    'minMs',
    'maxMs',
    'totalMs',
    'accuracy',
    'count',
    'slowItems',
    'lessonTotalMs',
    'weakCount',
    'fastCount',
    'weakThresholdMs',
    'weakItems',
  ]) {
    assert.ok(field in latest, `Missing reactionHistory field: ${field}`);
  }
  assert.equal(p.reactionHistory[0].at, baseMs + 16 * 60000);
  assert.equal(latest.at, baseMs + 215 * 60000);

  // Sanitize weakItems preserves isHighPriority & 0-weak empty array
  const cleanZero = sanitizeWeakItems([]);
  assert.deepEqual(cleanZero, []);
  const normZero = normalizeProgress({
    reactionHistory: [
      {
        ...legacyPr14,
        at: baseMs + 5000,
        lessonTotalMs: 52000,
        weakCount: 0,
        fastCount: 20,
        weakThresholdMs: 2000,
        weakItems: [],
      },
    ],
  });
  const sumZero = summarizeReactionHistory(normZero.reactionHistory);
  assert.equal(sumZero.latestWeakEntry.weakCount, 0);
  assert.equal(sumZero.weakMeasuredCount, 1);
  assert.deepEqual(sumZero.topWeakItems, []);
  const dashZeroWeak = renderGrowthDashboardHtml({ progress: normZero, reactionLevelFilter: 'lv1' });
  assert.match(dashZeroWeak.html, /0問 🎉/);
  assert.match(dashZeroWeak.html, /苦手文字ゼロ/);
  assert.doesNotMatch(dashZeroWeak.html, /NaN|Infinity/);

  // 0件 SVG & Growth HTML
  const c0 = renderReactionProgressChartSvg([]);
  assert.equal(c0.svgHtml, '');
  assert.equal(c0.selectedIdx, -1);
  const dash0 = renderGrowthDashboardHtml({ progress: normalizeProgress({}) });
  assert.match(dash0.html, /反応スピード推移（時計モード）/);
  assert.match(dash0.html, /全体3分制限/);
  assert.doesNotMatch(dash0.html, /NaN|Infinity/);

  // 1件 SVG & Growth HTML（NaN/Infinityゼロ）
  const c1 = renderReactionProgressChartSvg([latest]);
  assert.match(c1.svgHtml, /<circle/);
  assert.match(c1.svgHtml, /FASTEST/);
  assert.match(c1.svgHtml, /低いほど速い/);
  assert.doesNotMatch(c1.svgHtml, /NaN|Infinity/);
  const detail1 = buildReactionPointDetailHtml(latest);
  assert.match(detail1, /全体/);
  assert.match(detail1, /平均/);
  assert.match(detail1, /最速/);
  assert.match(detail1, /苦手/);

  // 35件（最新30件描画・全体から自己最速＆苦手文字まとめ集計）
  const thirtyFive = filterReactionHistory(p.reactionHistory, 'lv1').slice(-35);
  const sum35 = summarizeReactionHistory(thirtyFive);
  assert.equal(sum35.count, 35);
  assert.ok(sum35.fastestEntry);
  assert.ok(sum35.fastestLessonEntry);
  const c35 = renderReactionProgressChartSvg(thirtyFive, { maxPoints: 30 });
  assert.equal(c35.plottedEntries.length, 30);
  assert.equal(c35.totalCount, 35);
  assert.match(c35.svgHtml, /<polyline/);
  assert.match(c35.svgHtml, /<path/);
  assert.match(c35.svgHtml, /FASTEST/);
  assert.match(c35.svgHtml, /data-action="reaction-point-select"/);
  assert.doesNotMatch(c35.svgHtml, /NaN|Infinity/);

  // 混在履歴（旧 PR #14 + 新形式）で Growth 画面が描画できること
  const mixedProgress = normalizeProgress({
    reactionHistory: [
      legacyPr14,
      ...p.reactionHistory.slice(-10),
    ],
  });
  const dashMixed = renderGrowthDashboardHtml({
    progress: mixedProgress,
    reactionLevelFilter: 'all',
  });
  assert.match(dashMixed.html, /最新全体タイム/);
  assert.match(dashMixed.html, /苦手数サマリー/);
  assert.match(dashMixed.html, /data-action="preview-char"/);
  assert.doesNotMatch(dashMixed.html, /NaN|Infinity/);
});

// =========================================================================
// 総合テスト「スタート前準備画面（started: false）＆明示的スタート」テスト
// =========================================================================
test('Comprehensive Test level selection enters ready state with zero questions, no active timer, and accurate summary across Lv.1-Lv.4', () => {
  for (const lv of COMPREHENSIVE_LEVELS) {
    const ready = createComprehensiveReadySession({
      level: lv,
      wpm: 15,
      timerEnabled: true,
      lv1InputMode: 'choice',
    });
    assert.equal(ready.isComprehensive, true);
    assert.equal(ready.started, false);
    assert.equal(ready.finished, false);
    assert.equal(ready.levelId, lv.id);
    assert.deepEqual(ready.questions, [], `${lv.id} ready session must hide Q1 questions`);
    assert.equal(ready.firstAudioCompleted, false);
    assert.equal(ready.lessonStartedAtMs, null);
    assert.equal(ready.lessonElapsedMs, 0);
    assert.equal(ready.lessonTotalMs, null);
    assert.equal(ready.audioDoneAtMs, null);
    assert.equal(ready.currentElapsedMs, 0);
    assert.equal(ready.pausedElapsedMs, null);
    assert.equal(ready.timerEnabled, true);

    const sumOn = getComprehensiveReadySummary({
      level: lv,
      wpm: ready.wpm,
      timerEnabled: ready.timerEnabled,
      lv1InputMode: ready.lv1InputMode,
    });
    assert.equal(sumOn.questionCountText, lv.id === 'lv1' ? '全26問' : '全10問');
    assert.equal(sumOn.wpmText, '15 WPM');
    assert.equal(sumOn.isTimerOn, true);
    assert.equal(sumOn.clockStatusText, '時計 ON：全体3分制限（超過時は計測不能）');

    const sumOff = getComprehensiveReadySummary({
      level: lv,
      wpm: 10,
      timerEnabled: false,
      lv1InputMode: lv.id === 'lv1' ? 'qwerty' : 'choice',
    });
    assert.equal(sumOff.wpmText, '10 WPM');
    assert.equal(sumOff.isTimerOn, false);
    assert.equal(sumOff.clockStatusText, '時計 OFF（時間制限なし）');
    if (lv.id === 'lv1') {
      assert.equal(sumOn.answerModeText, '4択（1〜4キー / タップ）');
      assert.equal(sumOff.answerModeText, 'フルキーボード（QWERTY）');
    } else if (lv.id === 'lv4') {
      assert.equal(sumOn.answerModeText, '綴り入力（数字入りワードあり）');
    } else {
      assert.equal(sumOn.answerModeText, '類似4択（1〜4キー / タップ）');
    }

    // Ready state share payload stays safe with empty questions array
    const share = buildSharePayload({
      stage: STAGES[0],
      progress: { cleared: { 1: true, 2: true, 3: true } },
      quiz: ready,
      wpm: ready.wpm,
      best: 1000,
      compLevel: lv,
    });
    assert.equal(share.gameTitle, 'モールス入門ラボ');
    assert.match(share.scoreText, /A〜Z進捗 3\/3/);
  }
});

test('Toggling clock mode, Lv.1 input mode, and WPM while ready updates summary without starting or generating questions', () => {
  const lv1 = COMPREHENSIVE_LEVELS.find((l) => l.id === 'lv1');
  let session = createComprehensiveReadySession({
    level: lv1,
    wpm: 15,
    timerEnabled: false,
    lv1InputMode: 'choice',
  });

  // Toggle clock ON
  session = updateComprehensiveReadySettings(session, { timerEnabled: true });
  assert.equal(session.started, false);
  assert.equal(session.timerEnabled, true);
  assert.deepEqual(session.questions, []);
  assert.equal(session.audioDoneAtMs, null);
  assert.equal(session.firstAudioCompleted, false);

  // Toggle Lv.1 input mode to QWERTY
  session = updateComprehensiveReadySettings(session, { lv1InputMode: 'qwerty' });
  assert.equal(session.started, false);
  assert.equal(session.lv1InputMode, 'qwerty');
  assert.deepEqual(session.questions, []);

  // Change WPM to 20
  session = updateComprehensiveReadySettings(session, { wpm: 20 });
  assert.equal(session.started, false);
  assert.equal(session.wpm, 20);
  assert.deepEqual(session.questions, []);

  // Invalid WPM leaves current WPM intact
  session = updateComprehensiveReadySettings(session, { wpm: 99 });
  assert.equal(session.wpm, 20);

  const summary = getComprehensiveReadySummary({
    level: lv1,
    wpm: session.wpm,
    timerEnabled: session.timerEnabled,
    lv1InputMode: session.lv1InputMode,
  });
  assert.equal(summary.wpmText, '20 WPM');
  assert.equal(summary.answerModeText, 'フルキーボード（QWERTY）');
  assert.equal(summary.clockStatusText, '時計 ON：全体3分制限（超過時は計測不能）');

  // Once started, updateComprehensiveReadySettings must not alter the active session
  const startedRes = beginComprehensiveQuizSession(session, { level: lv1 });
  assert.equal(startedRes.startedNow, true);
  const unchanged = updateComprehensiveReadySettings(startedRes.session, {
    wpm: 5,
    timerEnabled: false,
    lv1InputMode: 'choice',
  });
  assert.equal(unchanged, startedRes.session);
  assert.equal(unchanged.wpm, 20);
  assert.equal(unchanged.timerEnabled, true);
  assert.equal(unchanged.lv1InputMode, 'qwerty');
});

test('resolveCompReadyKeyAction starts only on Space/Enter, guards repeats and other buttons, and ignores answer keys', () => {
  const body = { tagName: 'BODY', closest: () => null };
  const startBtn = {
    tagName: 'BUTTON',
    dataset: { action: 'comp-start' },
    closest: (sel) => (sel.includes('button') ? startBtn : null),
  };
  const backBtn = {
    tagName: 'BUTTON',
    dataset: { action: 'comp-menu' },
    closest: (sel) => (sel.includes('button') ? backBtn : null),
  };

  assert.deepEqual(resolveCompReadyKeyAction({ key: ' ', code: 'Space', target: body }), {
    type: 'start',
    preventDefault: true,
  });
  assert.deepEqual(resolveCompReadyKeyAction({ key: 'Enter', target: body }), {
    type: 'start',
    preventDefault: true,
  });
  assert.deepEqual(resolveCompReadyKeyAction({ key: 'Enter', target: startBtn }), {
    type: 'start',
    preventDefault: true,
  });
  assert.deepEqual(resolveCompReadyKeyAction({ key: ' ', code: 'Space', repeat: true, target: body }), {
    type: 'noop',
    preventDefault: true,
  });
  assert.deepEqual(resolveCompReadyKeyAction({ key: 'Enter', repeat: true, target: body }), {
    type: 'noop',
    preventDefault: true,
  });

  // Other interactive buttons keep normal Enter/Space activation
  assert.deepEqual(resolveCompReadyKeyAction({ key: 'Enter', target: backBtn }), {
    type: 'none',
    preventDefault: false,
  });
  assert.deepEqual(resolveCompReadyKeyAction({ key: ' ', code: 'Space', target: backBtn }), {
    type: 'none',
    preventDefault: false,
  });

  // Answer/replay keys are ignored while ready
  for (const key of ['1', '2', '3', '4', 'a', 'A', 'z', 'r', 'R', '?', '/']) {
    assert.deepEqual(resolveCompReadyKeyAction({ key, target: body }), {
      type: 'none',
      preventDefault: false,
    });
  }

  // Modifiers, IME composing, and inputs are ignored
  assert.deepEqual(resolveCompReadyKeyAction({ key: 'Enter', ctrlKey: true, target: body }), {
    type: 'none',
    preventDefault: false,
  });
  assert.deepEqual(resolveCompReadyKeyAction({ key: ' ', code: 'Space', isComposing: true, target: body }), {
    type: 'none',
    preventDefault: false,
  });
  assert.deepEqual(resolveCompReadyKeyAction({ key: 'Enter', target: { tagName: 'INPUT' } }), {
    type: 'none',
    preventDefault: false,
  });
});

test('beginComprehensiveQuizSession transitions cleanly to active play once and blocks double-start', () => {
  for (const lv of COMPREHENSIVE_LEVELS) {
    const ready = createComprehensiveReadySession({
      level: lv,
      wpm: 20,
      timerEnabled: true,
      lv1InputMode: lv.id === 'lv1' ? 'qwerty' : 'choice',
    });
    const first = beginComprehensiveQuizSession(ready, { level: lv, nowMs: 1234567 });
    assert.equal(first.startedNow, true);
    assert.equal(first.session.started, true);
    assert.equal(first.session.finished, false);
    assert.equal(first.session.wpm, 20);
    assert.equal(first.session.timerEnabled, true);
    assert.equal(first.session.questions.length, lv.count);
    // Lesson-total 3-min timer arms at Start; per-question reaction timer stays unarmed until Q1 initial audio finishes
    assert.equal(first.session.lessonStartedAtMs, 1234567);
    assert.equal(first.session.lessonElapsedMs, 0);
    assert.equal(first.session.lessonTotalMs, null);
    assert.equal(first.session.firstAudioCompleted, false);
    assert.equal(first.session.audioDoneAtMs, null);
    assert.equal(first.session.currentElapsedMs, 0);

    // Double-trigger attempt must be ignored
    const second = beginComprehensiveQuizSession(first.session, { level: lv });
    assert.equal(second.startedNow, false);
    assert.equal(second.session, first.session);
  }
});

test('Timeout produces zero saved records and keeps existing reactionHistory untouched', () => {
  const existingEntry = {
    at: new Date(2027, 0, 2, 10, 0).getTime(),
    dateKey: '2027-01-02',
    level: 'lv1',
    wpm: 15,
    avgMs: 1400,
    minMs: 700,
    maxMs: 2600,
    totalMs: 36400,
    accuracy: 92,
    count: 26,
    slowItems: [],
    lessonTotalMs: 55000,
    weakCount: 2,
    fastCount: 12,
    weakThresholdMs: 2000,
    weakItems: [],
  };
  const progressBefore = normalizeProgress({
    compTimerMode: true,
    reactionHistory: [existingEntry],
  });
  // Simulating timeout path: recordReactionHistoryEntry is called with null summary (or skipped entirely)
  const afterSkipped = recordReactionHistoryEntry(progressBefore, {
    levelId: 'lv2',
    wpm: 15,
    accuracy: 0,
    summary: null,
  });
  assert.equal(afterSkipped.reactionHistory.length, 1);
  assert.equal(afterSkipped.reactionHistory[0].at, existingEntry.at);
  assert.equal(isCompLessonTimedOut(180000), true);
  assert.match(COMP_TIMEOUT_BANNER_MESSAGE, /計測不能（タイムアップ）/);
  assert.match(COMP_TIMEOUT_BANNER_MESSAGE, /記録は保存されません/);
  assert.match(COMP_TIMEOUT_BANNER_MESSAGE, /レベルを選び直してください/);
});

test('retryComprehensiveQuizSession returns finished Lv.1-Lv.4 quiz to ready screen without auto-start', () => {
  for (const lv of COMPREHENSIVE_LEVELS) {
    const ready = createComprehensiveReadySession({
      level: lv,
      wpm: 15,
      timerEnabled: true,
      lv1InputMode: 'choice',
    });
    const active = beginComprehensiveQuizSession(ready, { level: lv }).session;
    const finished = {
      ...active,
      finished: true,
      clearAchieved: true,
      index: active.questions.length - 1,
      correct: active.questions.length,
      combo: active.questions.length,
      maxCombo: active.questions.length,
      score: 4200,
      missed: ['E'],
      audioDoneAtMs: 123456,
      firstAudioCompleted: true,
      currentElapsedMs: 900,
      reactionRecords: [{ target: 'E', elapsedMs: 900, isCorrect: true, replayCount: 0 }],
    };

    const retried = retryComprehensiveQuizSession(finished, {
      wpm: 10,
      timerEnabled: false,
      lv1InputMode: lv.id === 'lv1' ? 'qwerty' : 'choice',
    });
    assert.equal(retried.isComprehensive, true);
    assert.equal(retried.started, false);
    assert.equal(retried.finished, false);
    assert.equal(retried.levelId, lv.id);
    assert.equal(retried.wpm, 10);
    assert.equal(retried.timerEnabled, false);
    assert.deepEqual(retried.questions, []);
    assert.equal(retried.index, 0);
    assert.equal(retried.correct, 0);
    assert.equal(retried.score, 0);
    assert.deepEqual(retried.missed, []);
    assert.equal(retried.firstAudioCompleted, false);
    assert.equal(retried.audioDoneAtMs, null);
    assert.deepEqual(retried.reactionRecords, []);
  }
});
