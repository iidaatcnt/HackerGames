/**
 * モールス2分間タイムアタック (morse-timeattack) 自動検証テスト
 *
 * 1) 3段階スコア計算（正解・パス −20・誤答 −150・WPM倍率・ノーミス＆95%ボーナス・80%未満の精度ゲート）
 * 2) 上級「?」混ぜ部分受信判定（MA?IO は部分点、MX?IO は誤答、全角/小文字正規化）
 * 3) 中級類似4択生成（同頭文字／1文字違い／同単語別数字が含まれること）
 * 4) ポータル非表示（registry の可視一覧に出ず、ID指定の直叩きでは解決できること＋コンシェルジュ除外）
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  meta,
  DEFAULT_WPM,
  ALPHA_CHARS,
  DIGIT_CHARS,
  getWpmMultiplier,
  normalizeMorseInput,
  hammingDistance,
  generateBeginnerQuestion,
  generateIntermediateChoices,
  generateIntermediateQuestion,
  createAdvancedDeck,
  evaluateAdvancedAnswer,
  scoreAnswer,
  evaluateSessionResult,
  buildSharePayload,
  shouldIgnoreKeyEvent,
} from './index.js';
import { games, allGames, getVisibleGames, getGameById } from '../registry.js';
import { rankGamesByAnswers } from '../../portal/concierge.js';

// =========================================================================
// 1) 3段階スコア計算・WPM倍率・ボーナス・80%未満の精度ゲート
// =========================================================================
test('WPM multipliers and default 15 WPM are configured accurately', () => {
  assert.equal(DEFAULT_WPM, 15);
  assert.equal(getWpmMultiplier(5), 0.8);
  assert.equal(getWpmMultiplier(10), 1.0);
  assert.equal(getWpmMultiplier(15), 1.3);
  assert.equal(getWpmMultiplier(20), 1.6);
});

test('3-tier scoreAnswer calculates correct+combo*WPM, pass(-20), wrong(-150), and partial(+40..+70)', () => {
  // 正解: 10 WPM (1.0x)
  const c1 = scoreAnswer({ outcome: 'correct', combo: 0, wpm: 10 });
  assert.equal(c1.delta, 100);
  assert.equal(c1.nextCombo, 1);

  const c2 = scoreAnswer({ outcome: 'correct', combo: 1, wpm: 10 });
  assert.equal(c2.delta, 115);
  assert.equal(c2.nextCombo, 2);

  // 正解: WPM 倍率（5=0.8x, 15=1.3x, 20=1.6x）
  assert.equal(scoreAnswer({ outcome: 'correct', combo: 0, wpm: 5 }).delta, 80);
  assert.equal(scoreAnswer({ outcome: 'correct', combo: 0, wpm: 15 }).delta, 130);
  assert.equal(scoreAnswer({ outcome: 'correct', combo: 0, wpm: 20 }).delta, 160);

  // パス: -20点、コンボリセット
  const p = scoreAnswer({ outcome: 'pass', combo: 5, wpm: 15 });
  assert.equal(p.delta, -20);
  assert.equal(p.nextCombo, 0);

  // 誤答: -150点、コンボリセット
  const w = scoreAnswer({ outcome: 'wrong', combo: 5, wpm: 20 });
  assert.equal(w.delta, -150);
  assert.equal(w.nextCombo, 0);

  // 部分受信: +40〜+70点、コンボリセット
  const part = scoreAnswer({ outcome: 'partial', combo: 3, wpm: 15, partialPoints: 70 });
  assert.equal(part.delta, 70);
  assert.equal(part.nextCombo, 0);
});

test('evaluateSessionResult applies No-Miss 1.25x bonus, 95% High-Accuracy 1.1x bonus, and <80% accuracy gate', () => {
  // ミス 0（正解 10 / パス 0 / ミス 0）→ ノーミスボーナス 1.25x + ノーミス通信バッジ
  const noMiss = evaluateSessionResult({
    rawScore: 2000,
    correct: 10,
    pass: 0,
    wrong: 0,
    maxCombo: 10,
    wpm: 15,
  });
  assert.equal(noMiss.passedAccuracyGate, true);
  assert.equal(noMiss.noMissBonus, true);
  assert.equal(noMiss.highAccuracyBonus, false);
  assert.equal(noMiss.qualityMultiplier, 1.25);
  assert.equal(noMiss.finalScore, 2500);
  assert.equal(noMiss.rank, 'S');
  assert.ok(noMiss.badges.some((b) => b.label.includes('ノーミス通信')));

  // 正答率 95% 以上（ミスあり: 正解 19 / ミス 1 → 95%）→ 高精度ボーナス 1.1x
  const highAcc = evaluateSessionResult({
    rawScore: 2000,
    correct: 19,
    pass: 0,
    wrong: 1,
    maxCombo: 12,
    wpm: 15,
  });
  assert.equal(highAcc.accuracy, 95);
  assert.equal(highAcc.passedAccuracyGate, true);
  assert.equal(highAcc.noMissBonus, false);
  assert.equal(highAcc.highAccuracyBonus, true);
  assert.equal(highAcc.qualityMultiplier, 1.1);
  assert.equal(highAcc.finalScore, 2200);

  // 正答率 80% 以上 95% 未満（ミスあり: 正解 8 / ミス 2 → 80%）→ 合格だがボーナスなし
  const midAcc = evaluateSessionResult({
    rawScore: 1000,
    correct: 8,
    pass: 0,
    wrong: 2,
    maxCombo: 4,
    wpm: 15,
  });
  assert.equal(midAcc.accuracy, 80);
  assert.equal(midAcc.passedAccuracyGate, true);
  assert.equal(midAcc.qualityMultiplier, 1.0);
  assert.equal(midAcc.finalScore, 1000);
  assert.equal(midAcc.rank, 'B');

  // 正答率 80% 未満（正解 7 / ミス 3 → 70%）→ 合格ランク未達（精度見直し）、ボーナスなし
  const failGate = evaluateSessionResult({
    rawScore: 1500,
    correct: 7,
    pass: 0,
    wrong: 3,
    maxCombo: 5,
    wpm: 20,
  });
  assert.equal(failGate.accuracy, 70);
  assert.equal(failGate.passedAccuracyGate, false);
  assert.equal(failGate.qualityMultiplier, 1.0);
  assert.equal(failGate.rank, '未達');
  assert.match(failGate.rankLabel, /精度見直し/);

  // マイナス素点でも最終スコアは 0 未満にならない
  const negative = evaluateSessionResult({
    rawScore: -450,
    correct: 0,
    pass: 0,
    wrong: 3,
    maxCombo: 0,
    wpm: 15,
  });
  assert.equal(negative.passedAccuracyGate, false);
  assert.equal(negative.finalScore, 0);
});

// =========================================================================
// 2) 上級「?」混ぜ部分受信判定 & 全角/小文字正規化
// =========================================================================
test('normalizeMorseInput converts full-width alphanumeric, full-width ?, lowercase, and spaces', () => {
  assert.equal(normalizeMorseInput('  mario  '), 'MARIO');
  assert.equal(normalizeMorseInput('ｈｔｍｌ５'), 'HTML5');
  assert.equal(normalizeMorseInput('ｍａ？ｉｏ'), 'MA?IO');
  assert.equal(normalizeMorseInput('　Ｒ２Ｄ２　'), 'R2D2');
  assert.equal(normalizeMorseInput('ｃｑ７３'), 'CQ73');
});

test('evaluateAdvancedAnswer handles exact match, ? partial reception, wrong mismatch, and ?-only pass', () => {
  // 完全一致（全角・小文字混じり）
  const exact = evaluateAdvancedAnswer('ｈｔｍｌ５', 'HTML5');
  assert.equal(exact.status, 'correct');
  assert.equal(exact.normalized, 'HTML5');

  // MA?IO → 部分受信（誤答回避 +70点）
  const partial1 = evaluateAdvancedAnswer('MA?IO', 'MARIO');
  assert.equal(partial1.status, 'partial');
  assert.equal(partial1.matchedCount, 4);
  assert.equal(partial1.unknownCount, 1);
  assert.ok(partial1.partialPoints >= 40 && partial1.partialPoints <= 70);
  assert.equal(partial1.partialPoints, 70);

  // 全角・小文字の ｍａ？ｉｏ → 同じく部分受信
  const partialFw = evaluateAdvancedAnswer('ｍａ？ｉｏ', 'MARIO');
  assert.equal(partialFw.status, 'partial');
  assert.equal(partialFw.normalized, 'MA?IO');
  assert.equal(partialFw.partialPoints, 70);

  // M???O → 一致割合が低い部分受信（+50点）
  const partial2 = evaluateAdvancedAnswer('M???O', 'MARIO');
  assert.equal(partial2.status, 'partial');
  assert.equal(partial2.matchedCount, 2);
  assert.equal(partial2.partialPoints, 50);

  // MX?IO → ? 以外の文字 (X != A) が間違っているので通常誤答 (-150点扱い)
  const wrongWithQ = evaluateAdvancedAnswer('MX?IO', 'MARIO');
  assert.equal(wrongWithQ.status, 'wrong');

  // 長さ不一致の MA?I → 通常誤答
  const wrongLen = evaluateAdvancedAnswer('MA?I', 'MARIO');
  assert.equal(wrongLen.status, 'wrong');

  // ? のみ → パス扱い (-20点)
  assert.equal(evaluateAdvancedAnswer('?', 'MARIO').status, 'pass');
  assert.equal(evaluateAdvancedAnswer('？？？？？', 'MARIO').status, 'pass');

  // 空入力
  assert.equal(evaluateAdvancedAnswer('   ', 'MARIO').status, 'empty');
});

test('createAdvancedDeck mixes alphanumeric words and alpha words evenly', () => {
  const deck = createAdvancedDeck();
  const sample = deck.slice(0, 10);
  const alnumCount = sample.filter((w) => /\d/.test(w)).length;
  const alphaCount = sample.filter((w) => !/\d/.test(w)).length;
  assert.equal(alnumCount, 5);
  assert.equal(alphaCount, 5);
  assert.ok(deck.includes('HTML5'));
  assert.ok(deck.includes('EVA01'));
  assert.ok(deck.includes('R2D2'));
  assert.ok(deck.includes('CQ73'));
  assert.ok(deck.includes('MARIO'));
});

// =========================================================================
// 3) 初級＆中級の出題生成（中級は同頭文字／1文字違い／同単語別数字を含む類似4択）
// =========================================================================
test('Beginner generator respects A-Z only vs 0-9 toggle', () => {
  for (let i = 0; i < 30; i++) {
    const q = generateBeginnerQuestion({ includeDigits: false });
    assert.equal(q.choices.length, 4);
    assert.equal(new Set(q.choices).size, 4);
    assert.ok(q.choices.includes(q.target));
    assert.ok(!/\d/.test(q.target), 'Digit must not appear when includeDigits is false');
  }
  const seenDigits = new Set();
  for (let i = 0; i < 150; i++) {
    const q = generateBeginnerQuestion({ includeDigits: true });
    assert.equal(q.choices.length, 4);
    assert.equal(new Set(q.choices).size, 4);
    if (/\d/.test(q.target)) seenDigits.add(q.target);
  }
  assert.ok(seenDigits.size > 0, 'Digits should appear when includeDigits is true');
});

test('Intermediate generator creates confusable 4 choices with same-first-letter and same-word-different-digit', () => {
  // 純3文字単語（例: CAT）: 4択一意、同頭文字＆1文字違いを含む
  for (let run = 0; run < 25; run++) {
    const q = generateIntermediateQuestion({ mode: 'word' });
    assert.equal(q.choices.length, 4);
    assert.equal(new Set(q.choices).size, 4);
    assert.ok(q.choices.includes(q.target));

    const distractors = q.choices.filter((c) => c !== q.target);
    const sameFirstCount = distractors.filter((c) => c[0] === q.target[0]).length;
    assert.ok(
      sameFirstCount >= 2,
      `Expected >=2 same-first-letter distractors for ${q.target}, got ${JSON.stringify(q.choices)}`
    );
  }

  // CAT の具体的な類似性検証（1文字違いを含む）
  const catChoices = generateIntermediateChoices('CAT');
  const catDistractors = catChoices.filter((c) => c !== 'CAT');
  assert.ok(
    catDistractors.some((c) => hammingDistance(c, 'CAT') === 1),
    `CAT choices should include 1-char diff distractor: ${JSON.stringify(catChoices)}`
  );

  // 3文字単語＋数字（例: EVA1）: 同単語別数字を最低2つ含む
  for (let run = 0; run < 25; run++) {
    const q = generateIntermediateQuestion({ mode: 'alnum' });
    assert.equal(q.choices.length, 4);
    assert.equal(new Set(q.choices).size, 4);
    assert.ok(q.choices.includes(q.target));
    assert.match(q.target, /^[A-Z]{3}\d$/);

    const baseWord = q.target.slice(0, 3);
    const distractors = q.choices.filter((c) => c !== q.target);
    const sameWordDiffDigit = distractors.filter(
      (c) => c.slice(0, 3) === baseWord && c[3] !== q.target[3]
    );
    assert.ok(
      sameWordDiffDigit.length >= 2,
      `Expected >=2 same-word different-digit distractors for ${q.target}, got ${JSON.stringify(q.choices)}`
    );
  }
});

// =========================================================================
// 4) ポータル非表示 & URL直叩き解決 & ショートカット保護
// =========================================================================
test('morse-timeattack is hidden from portal visible registry and concierge, but resolvable via getGameById', () => {
  assert.equal(meta.id, 'morse-timeattack');
  assert.equal(meta.hidden, true);

  // 可視一覧（games / getVisibleGames）には一切含まれない
  assert.equal(
    games.some((g) => g?.meta?.id === 'morse-timeattack'),
    false,
    'morse-timeattack must not appear in registry visible games'
  );
  assert.equal(
    getVisibleGames().some((g) => g?.meta?.id === 'morse-timeattack'),
    false,
    'morse-timeattack must not appear in getVisibleGames()'
  );

  // 全登録リストには含まれ、ID指定直叩き (getGameById) では解決できる
  assert.equal(
    allGames.some((g) => g?.meta?.id === 'morse-timeattack'),
    true
  );
  const direct = getGameById('morse-timeattack');
  assert.ok(direct, 'getGameById("morse-timeattack") must resolve the hidden game');
  assert.equal(direct.meta.id, 'morse-timeattack');
  assert.equal(direct.meta.hidden, true);
  assert.equal(typeof direct.mount, 'function');

  // コンシェルジュに誤って allGames を渡しても非表示ゲームは除外される
  const ranked = rankGamesByAnswers(
    allGames,
    { isStudy: true, isQuick: true, isThinking: true, isAction: true },
    { getBest: () => 0 }
  );
  assert.equal(
    ranked.some((item) => item?.meta?.id === 'morse-timeattack'),
    false,
    'Concierge ranking must exclude hidden games'
  );
});

test('shouldIgnoreKeyEvent protects Cmd+R, Ctrl+R, Alt shortcuts, and focused inputs', () => {
  assert.equal(shouldIgnoreKeyEvent({ key: 'r', metaKey: true }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'r', ctrlKey: true }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'p', altKey: true }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'r', target: { tagName: 'INPUT' } }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: '?', target: { tagName: 'INPUT' } }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: '1', target: { tagName: 'TEXTAREA' } }), true);
  assert.equal(shouldIgnoreKeyEvent({ key: 'r', target: { tagName: 'BODY' } }), false);
  assert.equal(shouldIgnoreKeyEvent({ key: '?', target: { tagName: 'BUTTON' } }), false);
});

test('buildSharePayload formats score, accuracy, WPM, and accuracy gate cleanly', () => {
  const res = evaluateSessionResult({
    rawScore: 2200,
    correct: 15,
    pass: 0,
    wrong: 0,
    maxCombo: 15,
    wpm: 15,
  });
  const payload = buildSharePayload({
    course: { id: 'intermediate', shortTitle: '中級（3文字＆数字・類似4択）' },
    result: res,
  });
  assert.equal(payload.gameTitle, 'モールス2分間タイムアタック');
  assert.equal(payload.rank, 'S');
  assert.match(payload.scoreText, /2,750点/);
  assert.match(payload.extra, /15 WPM/);
  assert.match(payload.extra, /ノーミス通信/);
});
