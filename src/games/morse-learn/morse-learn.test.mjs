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

import {
  ALPHA_CHARS,
  COMPREHENSIVE_LEVELS,
  COMP_WORDS_ALPHANUM,
  DEFAULT_STEP_WPM,
  DEFAULT_COMP_WPM,
  STAGES,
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
  buildSharePayload,
  shouldIgnoreKeyEvent,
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
