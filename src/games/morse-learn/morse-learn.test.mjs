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
  STAGES,
  buildQuizQuestions,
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
