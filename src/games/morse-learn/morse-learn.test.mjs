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

test('buildSharePayload uses dynamic question count and frozen quiz WPM for comprehensive tests', () => {
  const stage = { id: 1, name: 'Step 1', title: '基本の9文字' };
  const lv1 = { id: 'lv1', name: 'Lv.1 第1段階', title: 'アルファベット1文字（A〜Z）' };

  const compPayload = buildSharePayload({
    stage,
    progress: { cleared: { 1: true, 2: true, 3: true } },
    quiz: {
      isComprehensive: true,
      finished: true,
      correct: 20,
      score: 4800,
      wpm: 10,
      questions: Array.from({ length: 20 }, (_, i) => ({ target: String(i) })),
    },
    wpm: 20, // user changed WPM on result screen after finishing
    best: 4800,
    compLevel: lv1,
  });

  assert.equal(compPayload.rank, 'S');
  assert.equal(compPayload.scoreText, '20/20問正解 (4800点)');
  assert.match(compPayload.extra, /Lv\.1 第1段階/);
  assert.match(compPayload.extra, /10 WPM/);
  assert.doesNotMatch(compPayload.extra, /20 WPM/);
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
