/**
 * レーザー反射・光学ラボ (laser-optics-lab) 自動ユニットテスト
 *
 * 1) 片面鏡4向きすべての表2方向反射・裏2方向吸収停止の検証
 * 2) 90°回転サイクル（0→1→2→3→0）および配置・移動・回収での残り枚数管理
 * 3) ゲーム内全12ステージが片面鏡4向きルールで確実にクリアできること（解答検証＋ヒント整合性）
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  COLS,
  ROWS,
  MIRROR_ORIENTATIONS,
  COURSES,
  STAGES,
  rotateMirrorOri,
  reflectOneSidedMirror,
  isCellBlocked,
  getRemainingMirrors,
  placeMirror,
  moveMirror,
  rotateMirrorAt,
  removeMirrorAt,
  traceLasers,
} from './index.js';

test('one-sided mirror 4 orientations reflect 2 front directions and absorb 2 back directions', () => {
  // 向き0（／・左上反射面）：左→上(E->N)、上→左(S->W)。右(W)・下(N)は裏面で吸収停止
  assert.equal(reflectOneSidedMirror(0, 'E'), 'N');
  assert.equal(reflectOneSidedMirror(0, 'S'), 'W');
  assert.equal(reflectOneSidedMirror(0, 'W'), null);
  assert.equal(reflectOneSidedMirror(0, 'N'), null);

  // 向き1（＼・右上反射面）：右→上(W->N)、上→右(S->E)。左(E)・下(N)は裏面で吸収停止
  assert.equal(reflectOneSidedMirror(1, 'W'), 'N');
  assert.equal(reflectOneSidedMirror(1, 'S'), 'E');
  assert.equal(reflectOneSidedMirror(1, 'E'), null);
  assert.equal(reflectOneSidedMirror(1, 'N'), null);

  // 向き2（／・右下反射面）：右→下(W->S)、下→右(N->E)。左(E)・上(S)は裏面で吸収停止
  assert.equal(reflectOneSidedMirror(2, 'W'), 'S');
  assert.equal(reflectOneSidedMirror(2, 'N'), 'E');
  assert.equal(reflectOneSidedMirror(2, 'E'), null);
  assert.equal(reflectOneSidedMirror(2, 'S'), null);

  // 向き3（＼・左下反射面）：左→下(E->S)、下→左(N->W)。右(W)・上(S)は裏面で吸収停止
  assert.equal(reflectOneSidedMirror(3, 'E'), 'S');
  assert.equal(reflectOneSidedMirror(3, 'N'), 'W');
  assert.equal(reflectOneSidedMirror(3, 'W'), null);
  assert.equal(reflectOneSidedMirror(3, 'S'), null);
});

test('traceLasers reflects on front side and stops with blockedHits on back side for all 4 orientations', () => {
  // 中央 (4, 3) に鏡を置き、4方向それぞれから照射して表反射・裏停止を検証
  const cases = [
    // { ori, emitter, targetOnReflect, expectReflect: boolean }
    // ori 0: E->N (front), S->W (front), W->null (back), N->null (back)
    { ori: 0, emitter: { c: 1, r: 3, dir: 'E' }, target: { c: 4, r: 0 }, expectHit: true },
    { ori: 0, emitter: { c: 4, r: 0, dir: 'S' }, target: { c: 1, r: 3 }, expectHit: true },
    { ori: 0, emitter: { c: 7, r: 3, dir: 'W' }, target: { c: 4, r: 5 }, expectHit: false },
    { ori: 0, emitter: { c: 4, r: 5, dir: 'N' }, target: { c: 7, r: 3 }, expectHit: false },

    // ori 1: W->N (front), S->E (front), E->null (back), N->null (back)
    { ori: 1, emitter: { c: 7, r: 3, dir: 'W' }, target: { c: 4, r: 0 }, expectHit: true },
    { ori: 1, emitter: { c: 4, r: 0, dir: 'S' }, target: { c: 7, r: 3 }, expectHit: true },
    { ori: 1, emitter: { c: 1, r: 3, dir: 'E' }, target: { c: 4, r: 5 }, expectHit: false },
    { ori: 1, emitter: { c: 4, r: 5, dir: 'N' }, target: { c: 1, r: 3 }, expectHit: false },

    // ori 2: W->S (front), N->E (front), E->null (back), S->null (back)
    { ori: 2, emitter: { c: 7, r: 3, dir: 'W' }, target: { c: 4, r: 5 }, expectHit: true },
    { ori: 2, emitter: { c: 4, r: 5, dir: 'N' }, target: { c: 7, r: 3 }, expectHit: true },
    { ori: 2, emitter: { c: 1, r: 3, dir: 'E' }, target: { c: 4, r: 0 }, expectHit: false },
    { ori: 2, emitter: { c: 4, r: 0, dir: 'S' }, target: { c: 1, r: 3 }, expectHit: false },

    // ori 3: E->S (front), N->W (front), W->null (back), S->null (back)
    { ori: 3, emitter: { c: 1, r: 3, dir: 'E' }, target: { c: 4, r: 5 }, expectHit: true },
    { ori: 3, emitter: { c: 4, r: 5, dir: 'N' }, target: { c: 1, r: 3 }, expectHit: true },
    { ori: 3, emitter: { c: 7, r: 3, dir: 'W' }, target: { c: 4, r: 0 }, expectHit: false },
    { ori: 3, emitter: { c: 4, r: 0, dir: 'S' }, target: { c: 7, r: 3 }, expectHit: false },
  ];

  for (const tc of cases) {
    const res = traceLasers(tc.emitter, [], [], [{ c: 4, r: 3, ori: tc.ori }], [tc.target]);
    if (tc.expectHit) {
      assert.equal(
        res.hitTargets.has(`${tc.target.c},${tc.target.r}`),
        true,
        `ori=${tc.ori} dir=${tc.emitter.dir} should reflect and hit target`
      );
      assert.equal(res.bounces.length, 1, `ori=${tc.ori} dir=${tc.emitter.dir} should record 1 bounce`);
      assert.equal(res.blockedHits.length, 0, `ori=${tc.ori} dir=${tc.emitter.dir} should have 0 blockedHits`);
    } else {
      assert.equal(
        res.hitTargets.size,
        0,
        `ori=${tc.ori} dir=${tc.emitter.dir} should NOT hit target on backside`
      );
      assert.equal(res.bounces.length, 0, `ori=${tc.ori} dir=${tc.emitter.dir} should have 0 bounces`);
      assert.equal(res.blockedHits.length, 1, `ori=${tc.ori} dir=${tc.emitter.dir} should record 1 blockedHit`);
      assert.equal(res.blockedHits[0].c, 4);
      assert.equal(res.blockedHits[0].r, 3);
      assert.equal(res.blockedHits[0].ori, tc.ori);
      assert.equal(res.segments.length, 1, 'beam must stop cleanly at backside with no reflected segment');
    }
  }
});

test('90-degree clockwise rotation cycle (0 -> 1 -> 2 -> 3 -> 0) and remaining mirror count management', () => {
  assert.equal(rotateMirrorOri(0), 1);
  assert.equal(rotateMirrorOri(1), 2);
  assert.equal(rotateMirrorOri(2), 3);
  assert.equal(rotateMirrorOri(3), 0);

  const stg = STAGES.find((s) => s.id === 'O2'); // hand = 2
  assert.ok(stg);
  let mirrors = [];
  assert.equal(getRemainingMirrors(stg, mirrors), 2);

  // 1) 配置で残り枚数が減る
  const p1 = placeMirror(stg, mirrors, 2, 4, 0);
  assert.equal(p1.ok, true);
  mirrors = p1.mirrors;
  assert.equal(getRemainingMirrors(stg, mirrors), 1);

  // 壁・発射器・ターゲット・重複マスには配置不可
  assert.equal(placeMirror(stg, mirrors, 3, 4, 0).reason, 'blocked'); // wall
  assert.equal(placeMirror(stg, mirrors, 0, 4, 0).reason, 'blocked'); // emitter
  assert.equal(placeMirror(stg, mirrors, 6, 1, 0).reason, 'blocked'); // target
  assert.equal(placeMirror(stg, mirrors, 2, 4, 1).reason, 'occupied'); // already placed
  assert.equal(getRemainingMirrors(stg, mirrors), 1);

  // 2枚目を配置して残り0枚
  const p2 = placeMirror(stg, mirrors, 2, 1, 1);
  assert.equal(p2.ok, true);
  mirrors = p2.mirrors;
  assert.equal(getRemainingMirrors(stg, mirrors), 0);

  // 残り0枚で新規配置しようとすると empty-hand で拒否
  const p3 = placeMirror(stg, mirrors, 1, 1, 2);
  assert.equal(p3.ok, false);
  assert.equal(p3.reason, 'empty-hand');
  assert.equal(mirrors.length, 2);

  // 2) 盤面上の鏡を90°回転（0→1→2→3→0）しても残り枚数は変わらない
  let rot = rotateMirrorAt(mirrors, 2, 1);
  assert.equal(rot.ok, true);
  assert.equal(rot.nextOri, 2);
  mirrors = rot.mirrors;
  assert.equal(getRemainingMirrors(stg, mirrors), 0);

  rot = rotateMirrorAt(mirrors, 2, 1);
  assert.equal(rot.nextOri, 3);
  mirrors = rot.mirrors;

  rot = rotateMirrorAt(mirrors, 2, 1);
  assert.equal(rot.nextOri, 0);
  mirrors = rot.mirrors;

  rot = rotateMirrorAt(mirrors, 2, 1);
  assert.equal(rot.nextOri, 1);
  mirrors = rot.mirrors;

  rot = rotateMirrorAt(mirrors, 2, 1);
  assert.equal(rot.nextOri, 2);
  mirrors = rot.mirrors;

  // 3) 盤面内移動（向き・残り枚数維持）
  const mv = moveMirror(stg, mirrors, 2, 4, 1, 4);
  assert.equal(mv.ok, true);
  mirrors = mv.mirrors;
  assert.equal(getRemainingMirrors(stg, mirrors), 0);
  assert.deepEqual(
    mirrors.find((m) => m.c === 1 && m.r === 4),
    { c: 1, r: 4, ori: 0 }
  );

  // 壁や他鏡への移動は拒否され元の状態を維持
  assert.equal(moveMirror(stg, mirrors, 1, 4, 3, 4).ok, false);
  assert.equal(moveMirror(stg, mirrors, 1, 4, 2, 1).ok, false);

  // 4) 回収で残り枚数が戻る
  const rm = removeMirrorAt(mirrors, 1, 4);
  assert.equal(rm.ok, true);
  assert.deepEqual(rm.removed, { c: 1, r: 4, ori: 0 });
  mirrors = rm.mirrors;
  assert.equal(getRemainingMirrors(stg, mirrors), 1);

  // もう1枚も回収して初期枚数に戻る
  const rm2 = removeMirrorAt(mirrors, 2, 1);
  assert.equal(rm2.ok, true);
  mirrors = rm2.mirrors;
  assert.equal(getRemainingMirrors(stg, mirrors), 2);
});

test('all 12 stages are solvable with one-sided 4-orientation mirrors and match stage hints', () => {
  assert.equal(STAGES.length, 12);
  assert.equal(COURSES.length, 4);

  const solutions = {
    O1: [{ c: 4, r: 3, ori: 0 }],
    O2: [
      { c: 2, r: 4, ori: 0 },
      { c: 2, r: 1, ori: 2 },
    ],
    O3: [
      { c: 3, r: 1, ori: 3 },
      { c: 3, r: 4, ori: 1 },
    ],
    O4: [
      { c: 1, r: 2, ori: 1 },
      { c: 4, r: 2, ori: 3 },
      { c: 4, r: 5, ori: 0 },
    ],
    O5: [{ c: 3, r: 1, ori: 2 }],
    O6: [
      { c: 5, r: 2, ori: 3 },
      { c: 2, r: 4, ori: 1 },
    ],
    O7: [
      { c: 0, r: 1, ori: 2 },
      { c: 3, r: 1, ori: 3 },
      { c: 3, r: 4, ori: 1 },
      { c: 6, r: 4, ori: 0 },
    ],
    O8: [
      { c: 2, r: 0, ori: 2 },
      { c: 5, r: 5, ori: 0 },
    ],
    O9: [
      { c: 2, r: 0, ori: 3 },
      { c: 2, r: 2, ori: 1 },
      { c: 7, r: 2, ori: 3 },
    ],
    O10: [
      { c: 2, r: 2, ori: 0 },
      { c: 2, r: 0, ori: 2 },
      { c: 4, r: 0, ori: 3 },
      { c: 4, r: 4, ori: 0 },
    ],
    O11: [
      { c: 2, r: 0, ori: 2 },
      { c: 3, r: 3, ori: 3 },
      { c: 3, r: 5, ori: 1 },
    ],
    O12: [
      { c: 3, r: 5, ori: 0 },
      { c: 3, r: 3, ori: 2 },
      { c: 2, r: 3, ori: 3 },
      { c: 0, r: 3, ori: 1 },
      { c: 0, r: 0, ori: 2 },
    ],
  };

  for (const stg of STAGES) {
    const sol = solutions[stg.id];
    assert.ok(sol, `Missing solution entry for stage ${stg.id}`);
    assert.ok(
      sol.length <= stg.hand,
      `${stg.id}: solution uses ${sol.length} mirrors but hand limit is ${stg.hand}`
    );

    // 実際に配置ロジック経由で1枚ずつ置けることを検証（壁・固定物・重複なし）
    let placed = [];
    for (const m of sol) {
      assert.ok(m.c >= 0 && m.c < COLS && m.r >= 0 && m.r < ROWS, `${stg.id}: out of bounds`);
      assert.equal(isCellBlocked(stg, m.c, m.r), false, `${stg.id}: (${m.c},${m.r}) is blocked`);
      const res = placeMirror(stg, placed, m.c, m.r, m.ori);
      assert.equal(res.ok, true, `${stg.id}: failed to place mirror at (${m.c},${m.r}) ori=${m.ori}`);
      placed = res.mirrors;
    }

    // 解答で全ゴールが同時点灯し、裏面ブロックは0件であること
    const trace = traceLasers(stg.emitter, stg.walls, stg.fixed, placed, stg.targets);
    assert.equal(
      trace.hitTargets.size,
      stg.targets.length,
      `${stg.id} (${stg.title}): expected ${stg.targets.length} lit targets, got ${trace.hitTargets.size}`
    );
    assert.equal(
      trace.blockedHits.length,
      0,
      `${stg.id}: optimal solution should have no backside hits`
    );

    // 裏向き（+2 = 180°反転）にした鏡が1枚でもあるとクリアできない（片面鏡のパズル性が機能している）こと
    const flipped = placed.map((m, i) => (i === 0 ? { ...m, ori: (m.ori + 2) % 4 } : m));
    const flippedTrace = traceLasers(stg.emitter, stg.walls, stg.fixed, flipped, stg.targets);
    assert.ok(
      flippedTrace.hitTargets.size < stg.targets.length,
      `${stg.id}: flipping mirror 0 to backside must prevent clearing`
    );
    assert.ok(
      flippedTrace.blockedHits.length >= 1,
      `${stg.id}: flipping mirror 0 to backside must produce a blockedHit`
    );

    // ヒント文（stg.tip）に、解答で使うすべての向きタグ（／（左上）等）が正しく含まれること
    const uniqueOris = [...new Set(sol.map((m) => m.ori))];
    for (const ori of uniqueOris) {
      const tag = MIRROR_ORIENTATIONS[ori].hintTag;
      assert.ok(
        stg.tip.includes(tag),
        `${stg.id}: tip "${stg.tip}" should include orientation hint "${tag}"`
      );
    }
  }
});
