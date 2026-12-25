/**
 * ============================================================================
 * コイン落とし！メダルパーク — 3D遠近パース筐体レンダラー (renderer.js)
 * ============================================================================
 *
 * 【このファイルの役割】
 * 大型アーケード・メダルプッシャー筐体をゼロ依存の Canvas 2D で立体描画します。
 * ・手前から奥へ狭まる本格的な台形3Dパース投影 `project(wx, wy, wz)`
 * ・金属製シャンパンゴールドのサイドウォール＆左右スライドガイド矢印（↕）
 * ・中央のリング状 LUCKY! チャッカー＆上段アクリルパネル
 * ・2段金属プッシャー台 ＆ 中央のアーチ型メダルタワー出現口
 * ・プリレンダリング済み高精細スプライトによる、山盛りシルバーメダル＆光る黄色いオーブ＆
 *   何十枚も高く積み上がった中央メダルタワーの60fps高速描画！
 */

import { CHACKER, PHYSICS, SHOOTER, STAGE, TIERS } from './config.js';
import { clamp, getShooterTarget, lerp, SIDE_PINS } from './physics.js';

/**
 * 3D ワールド座標 (wx, wy, wz) を Canvas 2D 画面座標 (sx, sy, scale) へ遠近投影する
 * @param {number} wx -1.0 (左端) 〜 +1.0 (右端)
 * @param {number} wy  0.0 (最奥) 〜  1.0 (手前獲得エッジ)
 * @param {number} wz  0.0 (下段床面) 以上（上方向プラス）
 */
export function project(wx, wy, wz = 0) {
  const clampedY = clamp(wy, -0.25, 1.35);
  const depthCurve = clampedY >= 0 ? Math.pow(clampedY, 1.12) : clampedY * 0.9;
  const scale = lerp(STAGE.PERSP_SCALE_BACK, STAGE.PERSP_SCALE_FRONT, clampedY);
  const sx = STAGE.CENTER_X + wx * STAGE.WORLD_HALF_WIDTH_PX * scale;
  const sy = STAGE.BACK_SCREEN_Y
    + (STAGE.FRONT_SCREEN_Y - STAGE.BACK_SCREEN_Y) * depthCurve
    - wz * STAGE.Z_SCALE_PX * scale;
  return { sx, sy, scale };
}

/**
 * 左右スライドガイド矢印の画面レイアウト（ドラッグ狙い調整にも共通利用）
 */
export const RAIL_LAYOUT = {
  TOP_Y: 96,
  BOTTOM_Y: 304,
  LEFT_X: 30,
  RIGHT_X: STAGE.WIDTH - 30,
};

/** 画面Y座標をシューター狙い値 (AIM_MIN..AIM_MAX) に変換する */
export function screenYToAim(screenY) {
  const t = clamp((screenY - RAIL_LAYOUT.TOP_Y) / (RAIL_LAYOUT.BOTTOM_Y - RAIL_LAYOUT.TOP_Y), 0, 1);
  return lerp(SHOOTER.AIM_MIN, SHOOTER.AIM_MAX, t);
}

/** 角丸四角形パス */
function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// ============================================================================
// 高速60fps描画のためのプリレンダリング済み高精細スプライト（初回1回だけ生成）
// ============================================================================
let spriteCache = null;

function createOffscreen(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function getSprites() {
  if (spriteCache) return spriteCache;

  // 1) 光沢シルバーメダル（立体的な厚み＋ブラッシュド銀光沢＋刻印リング）
  const silver = createOffscreen(96, 84);
  {
    const g = silver.getContext('2d');
    const cx = 48;
    const cy = 38;
    const rx = 40;
    const ry = 27;

    // 側面の厚み（メタリックな側面溝）
    const rimGrad = g.createLinearGradient(cx - rx, cy, cx + rx, cy);
    rimGrad.addColorStop(0, '#475569');
    rimGrad.addColorStop(0.25, '#cbd5e1');
    rimGrad.addColorStop(0.5, '#64748b');
    rimGrad.addColorStop(0.75, '#e2e8f0');
    rimGrad.addColorStop(1, '#334155');
    g.beginPath();
    g.ellipse(cx, cy + 9, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = rimGrad;
    g.fill();
    g.strokeStyle = '#334155';
    g.lineWidth = 1.6;
    g.stroke();

    // 表面の美しい銀グラデーション
    const faceGrad = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    faceGrad.addColorStop(0, '#ffffff');
    faceGrad.addColorStop(0.26, '#e2e8f0');
    faceGrad.addColorStop(0.52, '#f8fafc');
    faceGrad.addColorStop(0.76, '#cbd5e1');
    faceGrad.addColorStop(1, '#94a3b8');
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = faceGrad;
    g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.2;
    g.stroke();

    // 内側の段差リング＆刻印
    g.beginPath();
    g.ellipse(cx, cy, rx * 0.74, ry * 0.72, 0, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(71, 85, 105, 0.48)';
    g.lineWidth = 2;
    g.stroke();

    g.beginPath();
    g.ellipse(cx, cy - 1, rx * 0.70, ry * 0.68, 0, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    g.lineWidth = 1.2;
    g.stroke();

    // 中央の星エンブレム
    g.fillStyle = 'rgba(100, 116, 139, 0.45)';
    g.font = '900 22px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('★', cx, cy + 1);

    // 金属ハイライトのキラリ反射
    g.beginPath();
    g.ellipse(cx - 14, cy - 10, 11, 5, -0.35, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.72)';
    g.fill();
  }

  // 2) スター金貨（特別ボーナス3枚メダル）
  const star = createOffscreen(96, 84);
  {
    const g = star.getContext('2d');
    const cx = 48;
    const cy = 38;
    const rx = 40;
    const ry = 27;

    g.beginPath();
    g.ellipse(cx, cy + 9, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = '#9a3412';
    g.fill();
    g.strokeStyle = '#7c2d12';
    g.lineWidth = 1.6;
    g.stroke();

    const fGrad = g.createRadialGradient(cx - 12, cy - 10, 4, cx, cy, rx);
    fGrad.addColorStop(0, '#fffbeb');
    fGrad.addColorStop(0.35, '#fde047');
    fGrad.addColorStop(0.75, '#f59e0b');
    fGrad.addColorStop(1, '#ea580c');
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = fGrad;
    g.fill();
    g.strokeStyle = '#fef9c3';
    g.lineWidth = 2.4;
    g.stroke();

    g.beginPath();
    g.ellipse(cx, cy, rx * 0.72, ry * 0.7, 0, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(154, 52, 18, 0.45)';
    g.lineWidth = 2;
    g.stroke();

    g.font = '900 22px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.strokeStyle = 'rgba(124, 45, 18, 0.85)';
    g.lineWidth = 4.5;
    g.strokeText('★3', cx, cy + 1);
    g.fillStyle = '#ffffff';
    g.fillText('★3', cx, cy + 1);
  }

  // 3) 光る黄色いボール（オーブ）— 参考画像の艶やかなイエローオーブ！
  const orb = createOffscreen(96, 96);
  {
    const g = orb.getContext('2d');
    const cx = 48;
    const cy = 48;
    const r = 34;

    // 外側の柔らかな発光オーラ
    const aura = g.createRadialGradient(cx, cy, r * 0.65, cx, cy, r * 1.38);
    aura.addColorStop(0, 'rgba(250, 204, 21, 0.48)');
    aura.addColorStop(0.6, 'rgba(254, 240, 138, 0.18)');
    aura.addColorStop(1, 'rgba(254, 240, 138, 0)');
    g.beginPath();
    g.arc(cx, cy, r * 1.38, 0, Math.PI * 2);
    g.fillStyle = aura;
    g.fill();

    // 球体本体の立体グラデーション（ライムイエロー〜ゴールデンイエロー）
    const body = g.createRadialGradient(cx - 12, cy - 13, 3, cx, cy, r);
    body.addColorStop(0, '#ffffff');
    body.addColorStop(0.22, '#fef9c3');
    body.addColorStop(0.55, '#e2e62e');
    body.addColorStop(0.84, '#ca9b04');
    body.addColorStop(1, '#714c06');
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fillStyle = body;
    g.fill();

    // 下からの銀メダル反射光（リアルな球体リムライト）
    g.beginPath();
    g.arc(cx, cy, r - 1.5, 0.35, Math.PI - 0.35);
    g.strokeStyle = 'rgba(254, 249, 195, 0.55)';
    g.lineWidth = 3;
    g.stroke();

    // ツヤツヤのガラスハイライト
    g.beginPath();
    g.ellipse(cx - 11, cy - 13, 11, 6.5, -0.55, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.88)';
    g.fill();

    g.beginPath();
    g.arc(cx + 12, cy + 12, 4, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.45)';
    g.fill();
  }

  spriteCache = { silver, star, orb };
  return spriteCache;
}

/**
 * 筐体全体のメイン描画関数
 */
export function renderCabinet(ctx, world, sj, effects, uiState) {
  const W = STAGE.WIDTH;
  const H = STAGE.HEIGHT;
  const t = world.elapsed;
  const isJpFever = sj.jpCelebrationTimer > 0;
  const sprites = getSprites();

  ctx.clearRect(0, 0, W, H);

  // 1) 筐体奥の金属バックグラウンド＆上部アクリルパネル
  drawCabinetBackAndHeader(ctx, W, H, world, sj, t, isJpFever);

  // 2) 左右の傾斜3Dサイドウォール＆下部アウト溝
  drawPerspectiveSideWalls(ctx, W, H, t, isJpFever);

  // 3) 下段メインフィールド（金属盤面＋手前獲得エッジ＆受け口）
  drawLowerDeck(ctx, world, t, isJpFever);

  // 4) 上段プッシャー台 ＆ 中央の暗いアーチ型タワー出現トンネル
  drawUpperPusherAndArch(ctx, world, isJpFever);

  // 5) サイドのバンパーピン
  drawSidePins(ctx);

  // 6) 上段のシルバーメダルを描画
  drawTierCoins(ctx, world.coins, 1, sprites, t);

  // 7) 下段のシルバーメダル・中央メダルタワー・光る黄色いオーブを奥行き順に立体描画！
  drawLowerDeckEntities(ctx, world, sprites, t);

  // 8) 飛行中（発射直後）のコインと中央 LUCKY! チャッカーリング（前面アクリル）
  drawLuckyChackerRing(ctx, world, t, isJpFever);
  drawFlyingCoins(ctx, world.coins, sprites);

  // 9) 左右の大型ゴールド矢印ガイド（↕）＆ 発射シューター＆軌道ガイド
  drawSideShooterRails(ctx, world, uiState, t);

  // 10) キラキラ紙吹雪＆獲得ポップアップ＆お祝いバナー
  drawParticles(ctx, effects.particles);
  drawPopups(ctx, effects.popups);

  if (isJpFever) {
    drawTopOverlayBanner(ctx, '🎉 JACKPOT FEVER! 🎉', '大量メダル＆MEGAタワー出現！！', sj.jpCelebrationTimer, t, '#f59e0b', '#e11d48');
  } else if (sj.bannerTimer > 0 && sj.bannerText) {
    drawTopOverlayBanner(ctx, sj.bannerText, sj.bannerSub, sj.bannerTimer, t, '#0ea5e9', '#6366f1');
  }
}

/**
 * 筐体最奥のバックパネル＆アクリル装飾＆左右の赤矢印ランプ
 */
function drawCabinetBackAndHeader(ctx, W, H, world, sj, t, isJpFever) {
  // 全体の明るいシルバー・シャンパンゴールド系アーケード筐体ベース
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#64748b');
  bg.addColorStop(0.22, '#94a3b8');
  bg.addColorStop(0.55, '#cbd5e1');
  bg.addColorStop(1, '#475569');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 最上部の奥壁パネル（オレンジ＆スカイの光沢モニター枠風）
  const backL = project(-1.05, 0, 82);
  const backR = project(1.05, 0, 82);
  const deckL = project(-1.05, 0.06, TIERS.UPPER_HEIGHT_Z);
  const deckR = project(1.05, 0.06, TIERS.UPPER_HEIGHT_Z);

  const backGrad = ctx.createLinearGradient(0, 0, 0, deckL.sy);
  backGrad.addColorStop(0, isJpFever ? '#f59e0b' : '#38bdf8');
  backGrad.addColorStop(0.45, isJpFever ? '#f43f5e' : '#0ea5e9');
  backGrad.addColorStop(1, '#334155');
  ctx.fillStyle = backGrad;
  ctx.fillRect(backL.sx, 0, backR.sx - backL.sx, deckL.sy + 6);

  // 奥の横長クリアアクリル・チャッカーユニット（参考画像の透明ガラス帯！）
  const glassX = STAGE.CENTER_X - 108;
  const glassY = 22;
  const glassW = 216;
  const glassH = 54;
  const glassGrad = ctx.createLinearGradient(glassX, glassY, glassX, glassY + glassH);
  glassGrad.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
  glassGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.45)');
  glassGrad.addColorStop(1, 'rgba(148, 163, 184, 0.58)');
  roundRectPath(ctx, glassX, glassY, glassW, glassH, 14);
  ctx.fillStyle = glassGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // アクリル内の斜め光沢ハイライト
  ctx.save();
  roundRectPath(ctx, glassX, glassY, glassW, glassH, 14);
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.beginPath();
  ctx.moveTo(glassX + 18, glassY);
  ctx.lineTo(glassX + 54, glassY);
  ctx.lineTo(glassX + 26, glassY + glassH);
  ctx.lineTo(glassX - 8, glassY + glassH);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 奥壁の左右の赤い◀ ▶ランプ（参考画像どおり！）
  const lampPulse = 0.75 + 0.25 * Math.sin(t * 5);
  for (const side of ['L', 'R']) {
    const isL = side === 'L';
    const lx = isL ? STAGE.CENTER_X - 130 : STAGE.CENTER_X + 130;
    const ly = 96;
    const active = (isL ? world.leftFlash : world.rightFlash) > 0;

    ctx.save();
    roundRectPath(ctx, lx - 18, ly - 10, 36, 20, 5);
    ctx.fillStyle = active ? '#fef08a' : '#e2e8f0';
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = active ? '#ef4444' : `rgba(220, 38, 38, ${lampPulse})`;
    ctx.beginPath();
    if (isL) {
      ctx.moveTo(lx + 9, ly - 6);
      ctx.lineTo(lx - 10, ly);
      ctx.lineTo(lx + 9, ly + 6);
    } else {
      ctx.moveTo(lx - 9, ly - 6);
      ctx.lineTo(lx + 10, ly);
      ctx.lineTo(lx - 9, ly + 6);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 奥壁下部のメタリック仕切りピン列（参考画像にある細かいドットバー）
  ctx.save();
  const barY = deckL.sy - 2;
  ctx.fillStyle = '#475569';
  ctx.fillRect(deckL.sx + 6, barY - 6, deckR.sx - deckL.sx - 12, 8);
  ctx.fillStyle = '#cbd5e1';
  for (let i = 0; i < 11; i++) {
    const px = lerp(deckL.sx + 20, deckR.sx - 20, i / 10);
    ctx.beginPath();
    ctx.arc(px, barY - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 左右のシャンパンゴールド＆ブラシドメタル傾斜サイドウォール ＋ 下部アウト溝
 */
function drawPerspectiveSideWalls(ctx, W, H, t, isJpFever) {
  for (const sign of [-1, 1]) {
    const pBackTop = project(sign * 1.02, 0.04, 72);
    const pMidTop = project(sign * 1.02, TIERS.SIDE_WALL_END_Y, 44);
    const pMidBot = project(sign * 1.02, TIERS.SIDE_WALL_END_Y, 0);
    const pBackBot = project(sign * 1.02, 0.04, 0);
    const edgeX = sign < 0 ? 0 : W;

    // 外装シャンパンゴールドの厚み壁面
    const outerGrad = ctx.createLinearGradient(edgeX, 0, pMidTop.sx, 0);
    outerGrad.addColorStop(0, '#b59d6d');
    outerGrad.addColorStop(0.55, '#dfd0aa');
    outerGrad.addColorStop(1, '#9f8756');

    ctx.beginPath();
    ctx.moveTo(edgeX, 0);
    ctx.lineTo(pBackTop.sx, 0);
    ctx.lineTo(pBackTop.sx, pBackTop.sy);
    ctx.lineTo(pMidTop.sx, pMidTop.sy);
    ctx.lineTo(edgeX, pMidTop.sy + 42);
    ctx.closePath();
    ctx.fillStyle = outerGrad;
    ctx.fill();

    // 盤面内側に面した光沢ステンレス傾斜パネル
    const innerGrad = ctx.createLinearGradient(pBackTop.sx, pBackTop.sy, pMidBot.sx, pMidBot.sy);
    innerGrad.addColorStop(0, '#94a3b8');
    innerGrad.addColorStop(0.45, '#e2e8f0');
    innerGrad.addColorStop(1, '#64748b');

    ctx.beginPath();
    ctx.moveTo(pBackTop.sx, pBackTop.sy);
    ctx.lineTo(pMidTop.sx, pMidTop.sy);
    ctx.lineTo(pMidBot.sx, pMidBot.sy);
    ctx.lineTo(pBackBot.sx, pBackBot.sy);
    ctx.closePath();
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 下部フロント側の暗い OUT ガター（左右の落ち溝）
    const pFrontBot = project(sign * 1.02, TIERS.FRONT_EDGE_Y, 0);
    const gGrad = ctx.createLinearGradient(edgeX, pMidBot.sy, pFrontBot.sx, pFrontBot.sy);
    gGrad.addColorStop(0, '#1e293b');
    gGrad.addColorStop(1, '#334155');
    ctx.beginPath();
    ctx.moveTo(edgeX, pMidTop.sy + 36);
    ctx.lineTo(pMidBot.sx, pMidBot.sy);
    ctx.lineTo(pFrontBot.sx, pFrontBot.sy + 12);
    ctx.lineTo(edgeX, H);
    ctx.closePath();
    ctx.fillStyle = gGrad;
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // わかりやすい OUT 表示
    const outX = sign < 0 ? 18 : W - 18;
    const outY = (pMidBot.sy + pFrontBot.sy) * 0.54;
    ctx.save();
    ctx.fillStyle = 'rgba(252, 165, 165, 0.82)';
    ctx.font = '900 9.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OUT', outX, outY);
    ctx.fillText('▼', outX, outY + 13);
    ctx.restore();

    // 壁縁のキラキラ装飾LED（JP中はレインボー点滅！）
    for (let i = 0; i < 6; i++) {
      const f = i / 5;
      const bx = lerp(pBackTop.sx, pMidTop.sx, f);
      const by = lerp(pBackTop.sy + 6, pMidTop.sy - 6, f);
      const hue = isJpFever ? (i * 55 + t * 260) % 360 : 46;
      const lit = Math.sin(t * (isJpFever ? 12 : 3.5) + i * 0.8) > -0.2;
      ctx.beginPath();
      ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = lit ? `hsl(${hue}, 96%, 68%)` : 'rgba(255,255,255,0.28)';
      ctx.fill();
    }
  }
}

/**
 * 下段フィールド（2段目プッシャーバー＆金属盤面＆手前の獲得エッジ）
 */
function drawLowerDeck(ctx, world, t, isJpFever) {
  const tl = project(-TIERS.PLAY_HALF_W, TIERS.LOWER_PUSH_MIN_Y, 0);
  const tr = project(TIERS.PLAY_HALF_W, TIERS.LOWER_PUSH_MIN_Y, 0);
  const br = project(TIERS.PLAY_HALF_W, TIERS.FRONT_EDGE_Y, 0);
  const bl = project(-TIERS.PLAY_HALF_W, TIERS.FRONT_EDGE_Y, 0);

  // ブラシドスチール調の下段テーブル
  const deckGrad = ctx.createLinearGradient(0, tl.sy, 0, bl.sy);
  deckGrad.addColorStop(0, '#94a3b8');
  deckGrad.addColorStop(0.35, '#cbd5e1');
  deckGrad.addColorStop(0.85, '#e2e8f0');
  deckGrad.addColorStop(1, '#f1f5f9');

  ctx.beginPath();
  ctx.moveTo(tl.sx, tl.sy);
  ctx.lineTo(tr.sx, tr.sy);
  ctx.lineTo(br.sx, br.sy);
  ctx.lineTo(bl.sx, bl.sy);
  ctx.closePath();
  ctx.fillStyle = deckGrad;
  ctx.fill();

  // 盤面の遠近金属ライン（奥行き感がグッと出る！）
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.lineWidth = 1.4;
  for (let i = -3; i <= 3; i++) {
    const wx = (i / 3.4) * TIERS.PLAY_HALF_W;
    const p0 = project(wx, TIERS.LOWER_PUSH_MIN_Y, 0);
    const p1 = project(wx, TIERS.FRONT_EDGE_Y, 0);
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy);
    ctx.lineTo(p1.sx, p1.sy);
    ctx.stroke();
  }
  ctx.restore();

  // 下段（2段目）のスライド押し出しバー
  const lpL = project(-TIERS.PLAY_HALF_W, world.lowerPushY, 0);
  const lpR = project(TIERS.PLAY_HALF_W, world.lowerPushY, 0);
  const lpTopL = project(-TIERS.PLAY_HALF_W, world.lowerPushY, 10);
  const lpTopR = project(TIERS.PLAY_HALF_W, world.lowerPushY, 10);

  const barGrad = ctx.createLinearGradient(0, lpTopL.sy, 0, lpL.sy);
  barGrad.addColorStop(0, isJpFever ? '#fde047' : '#e0f2fe');
  barGrad.addColorStop(0.5, isJpFever ? '#f59e0b' : '#38bdf8');
  barGrad.addColorStop(1, isJpFever ? '#b45309' : '#0369a1');
  ctx.beginPath();
  ctx.moveTo(lpTopL.sx, lpTopL.sy);
  ctx.lineTo(lpTopR.sx, lpTopR.sy);
  ctx.lineTo(lpR.sx, lpR.sy);
  ctx.lineTo(lpL.sx, lpL.sy);
  ctx.closePath();
  ctx.fillStyle = barGrad;
  ctx.fill();

  // 手前の獲得エッジ（光沢ある金属＆ゴールドリップ）
  const lipGrad = ctx.createLinearGradient(0, bl.sy - 3, 0, bl.sy + 14);
  lipGrad.addColorStop(0, '#ffffff');
  lipGrad.addColorStop(0.35, isJpFever ? '#fde047' : '#cbd5e1');
  lipGrad.addColorStop(0.75, isJpFever ? '#f59e0b' : '#64748b');
  lipGrad.addColorStop(1, '#1e293b');
  ctx.beginPath();
  ctx.moveTo(bl.sx - 4, bl.sy - 2);
  ctx.lineTo(br.sx + 4, br.sy - 2);
  ctx.lineTo(br.sx + 8, br.sy + 14);
  ctx.lineTo(bl.sx - 8, bl.sy + 14);
  ctx.closePath();
  ctx.fillStyle = lipGrad;
  ctx.fill();

  // 獲得トレイ（手前の深い落ち口）
  const trayGrad = ctx.createLinearGradient(0, bl.sy + 14, 0, STAGE.HEIGHT);
  trayGrad.addColorStop(0, '#334155');
  trayGrad.addColorStop(0.5, '#1e293b');
  trayGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = trayGrad;
  ctx.fillRect(0, bl.sy + 14, STAGE.WIDTH, STAGE.HEIGHT - (bl.sy + 14));

  // 受け口の案内テキスト（さりげなく見やすく）
  ctx.save();
  ctx.fillStyle = isJpFever ? '#fde047' : 'rgba(226, 232, 240, 0.85)';
  ctx.font = '800 11px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    isJpFever ? '✨ JACKPOT メダル大収穫中！！ ✨' : '✨ 手前に落ちるとクレジット獲得！オーブで抽選！ ✨',
    STAGE.CENTER_X,
    bl.sy + 31
  );
  ctx.restore();
}

/**
 * 上段プッシャー台（1段目スライド台）＆ 中央のアーチ型メダルタワー出現口！
 */
function drawUpperPusherAndArch(ctx, world, isJpFever) {
  const backY = TIERS.UPPER_BACK_Y;
  const frontY = world.upperFrontY;
  const h = TIERS.UPPER_HEIGHT_Z;

  // 1) 上段プッシャーが下段へ落とす影
  const sL = project(-TIERS.PLAY_HALF_W, frontY, 0);
  const sR = project(TIERS.PLAY_HALF_W, frontY, 0);
  const sBL = project(-TIERS.PLAY_HALF_W, frontY + 0.08, 0);
  const sBR = project(TIERS.PLAY_HALF_W, frontY + 0.08, 0);
  const shad = ctx.createLinearGradient(0, sL.sy, 0, sBL.sy);
  shad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
  shad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.beginPath();
  ctx.moveTo(sL.sx, sL.sy);
  ctx.lineTo(sR.sx, sR.sy);
  ctx.lineTo(sBR.sx, sBR.sy);
  ctx.lineTo(sBL.sx, sBL.sy);
  ctx.closePath();
  ctx.fillStyle = shad;
  ctx.fill();

  // 2) 上段の上面（光沢シルバーの可動テーブル）
  const uBL = project(-TIERS.PLAY_HALF_W, backY, h);
  const uBR = project(TIERS.PLAY_HALF_W, backY, h);
  const uFL = project(-TIERS.PLAY_HALF_W, frontY, h);
  const uFR = project(TIERS.PLAY_HALF_W, frontY, h);

  const topGrad = ctx.createLinearGradient(0, uBL.sy, 0, uFL.sy);
  topGrad.addColorStop(0, '#cbd5e1');
  topGrad.addColorStop(0.55, '#f1f5f9');
  topGrad.addColorStop(1, '#e2e8f0');
  ctx.beginPath();
  ctx.moveTo(uBL.sx, uBL.sy);
  ctx.lineTo(uBR.sx, uBR.sy);
  ctx.lineTo(uFR.sx, uFR.sy);
  ctx.lineTo(uFL.sx, uFL.sy);
  ctx.closePath();
  ctx.fillStyle = topGrad;
  ctx.fill();

  // 上面のスライドガイド線
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.2;
  for (let i = -3; i <= 3; i++) {
    const wx = (i / 3.4) * TIERS.PLAY_HALF_W;
    const p0 = project(wx, backY, h);
    const p1 = project(wx, frontY, h);
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy);
    ctx.lineTo(p1.sx, p1.sy);
    ctx.stroke();
  }
  ctx.restore();

  // 3) 上段プッシャーの立体前面パネル（厚み3Dスチール面）
  const fGrad = ctx.createLinearGradient(0, uFL.sy, 0, sL.sy);
  fGrad.addColorStop(0, isJpFever ? '#fef08a' : '#f8fafc');
  fGrad.addColorStop(0.28, isJpFever ? '#f59e0b' : '#cbd5e1');
  fGrad.addColorStop(0.85, isJpFever ? '#b45309' : '#64748b');
  fGrad.addColorStop(1, '#334155');

  ctx.beginPath();
  ctx.moveTo(uFL.sx, uFL.sy);
  ctx.lineTo(uFR.sx, uFR.sy);
  ctx.lineTo(sR.sx, sR.sy);
  ctx.lineTo(sL.sx, sL.sy);
  ctx.closePath();
  ctx.fillStyle = fGrad;
  ctx.fill();

  // 前面エッジのハイライト
  ctx.beginPath();
  ctx.moveTo(uFL.sx, uFL.sy);
  ctx.lineTo(uFR.sx, uFR.sy);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 4) 中央の象徴的な「丸いアーチ型メダルタワー出現トンネル」（参考画像のど真ん中！）
  const archCenter = project(0, frontY, 0);
  const archW = 36 * archCenter.scale;
  const archH = 38 * archCenter.scale;
  const ax = archCenter.sx;
  const ay = archCenter.sy + 3;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ax - archW, ay);
  ctx.lineTo(ax - archW, ay - archH * 0.48);
  ctx.arc(ax, ay - archH * 0.48, archW, Math.PI, 0, false);
  ctx.lineTo(ax + archW, ay);
  ctx.closePath();
  const archGrad = ctx.createLinearGradient(ax, ay - archH, ax, ay);
  archGrad.addColorStop(0, '#0f172a');
  archGrad.addColorStop(0.65, '#1e293b');
  archGrad.addColorStop(1, '#334155');
  ctx.fillStyle = archGrad;
  ctx.fill();
  ctx.strokeStyle = isJpFever ? '#fde047' : '#e2e8f0';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();
}

/**
 * 下段左右の金属ガイドピン
 */
function drawSidePins(ctx) {
  for (const pin of SIDE_PINS) {
    const p = project(pin.x, pin.y, 4);
    const r = 6.5 * p.scale;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy + 2, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.fill();

    const g = ctx.createRadialGradient(p.sx - 2, p.sy - 2, 1, p.sx, p.sy, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, '#cbd5e1');
    g.addColorStop(1, '#475569');
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  }
}

/**
 * 単一コインをスプライトで高速立体描画する
 */
function drawCoinSprite(ctx, c, sprites) {
  const baseP = project(c.x, c.y, c.tier === 1 ? TIERS.UPPER_HEIGHT_Z : 0);
  const coinP = project(c.x, c.y, c.z);

  const w = 40 * coinP.scale;
  const h = 34 * coinP.scale;

  ctx.save();
  ctx.globalAlpha = c.alpha;

  // テーブル上の柔らかな接地影
  const lift = Math.max(0, c.z - (c.tier === 1 ? TIERS.UPPER_HEIGHT_Z : 0));
  ctx.beginPath();
  ctx.ellipse(
    baseP.sx + 1,
    baseP.sy + 2.5 * baseP.scale,
    w * 0.42,
    h * 0.29,
    0,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = lift > 8 ? 'rgba(15, 23, 42, 0.14)' : 'rgba(15, 23, 42, 0.25)';
  ctx.fill();

  const img = c.kind === 'star' ? sprites.star : sprites.silver;
  ctx.drawImage(img, coinP.sx - w * 0.5, coinP.sy - h * 0.52, w, h);
  ctx.restore();
}

/**
 * 指定段（tier = 1 の上段）のコインを奥→手前順に描画
 */
function drawTierCoins(ctx, coins, tier, sprites) {
  const list = [];
  for (let i = 0; i < coins.length; i++) {
    const c = coins[i];
    if (c.state === 'play' && c.tier === tier) list.push(c);
  }
  list.sort((a, b) => (a.y - b.y) || (a.z - b.z));
  for (let i = 0; i < list.length; i++) {
    drawCoinSprite(ctx, list[i], sprites);
  }
}

/**
 * 飛行中コインの描画
 */
function drawFlyingCoins(ctx, coins, sprites) {
  for (let i = 0; i < coins.length; i++) {
    if (coins[i].state === 'flying') {
      drawCoinSprite(ctx, coins[i], sprites);
    }
  }
}

/**
 * 下段フィールド上の全オブジェクト（銀メダル山・黄色いオーブ・中央メダルタワー）を
 * 3D 奥行き順 (y, z) で正しく重なり描画する！
 */
function drawLowerDeckEntities(ctx, world, sprites, t) {
  const renderList = [];

  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if ((c.state === 'play' && c.tier === 0) || c.state === 'win' || c.state === 'out') {
      renderList.push({ type: 'coin', sortY: c.y, sortZ: c.z, item: c });
    }
  }

  for (let i = 0; i < world.orbs.length; i++) {
    const o = world.orbs[i];
    renderList.push({ type: 'orb', sortY: o.y + 0.015, sortZ: o.z + 20, item: o });
  }

  if (world.tower) {
    renderList.push({ type: 'tower', sortY: world.tower.y + 0.03, sortZ: 100, item: world.tower });
  }

  renderList.sort((a, b) => {
    if (Math.abs(a.sortY - b.sortY) > 0.012) return a.sortY - b.sortY;
    return a.sortZ - b.sortZ;
  });

  for (let i = 0; i < renderList.length; i++) {
    const entry = renderList[i];
    if (entry.type === 'coin') {
      drawCoinSprite(ctx, entry.item, sprites);
    } else if (entry.type === 'orb') {
      drawOrbSprite(ctx, entry.item, sprites, t);
    } else if (entry.type === 'tower') {
      drawMedalTower(ctx, entry.item, sprites, t);
    }
  }
}

/**
 * 光る黄色いボール（オーブ）の3D描画
 */
function drawOrbSprite(ctx, o, sprites, t) {
  const floorP = project(o.x, o.y, 0);
  const orbP = project(o.x, o.y, o.z + 10);
  const pulse = 1 + 0.03 * Math.sin(t * 4.5 + o.glowPhase);
  const size = 44 * orbP.scale * pulse;

  ctx.save();
  ctx.globalAlpha = o.alpha;

  // ボールの接地影
  ctx.beginPath();
  ctx.ellipse(floorP.sx + 2, floorP.sy + 3 * floorP.scale, size * 0.34, size * 0.19, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.fill();

  ctx.drawImage(sprites.orb, orbP.sx - size * 0.5, orbP.sy - size * 0.56, size, size);
  ctx.restore();
}

/**
 * 参考画像の象徴！中央の「何十枚も高く積み上がった極太シルバーメダルタワー」描画
 */
function drawMedalTower(ctx, tower, sprites, t) {
  const count = Math.max(0, tower.remainingCoins);
  if (count <= 0) return;

  const baseP = project(tower.x, tower.y, 0);
  const s = baseP.scale;

  // 3本の密着柱（奥左・奥右・手前中央）で構成すると、参考画像通りの圧倒的ボリューム感！
  const cols = [
    { ox: -0.095, oy: -0.028, ratio: 0.92 },
    { ox: 0.095, oy: -0.028, ratio: 0.92 },
    { ox: 0.0, oy: 0.026, ratio: 1.0 },
  ];

  // タワー全体の大きな接地影
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(baseP.sx, baseP.sy + 5 * s, 42 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
  ctx.fill();
  ctx.restore();

  const stackStepZ = 4.3;
  const maxHeightLayers = Math.min(30, Math.max(10, Math.round(count * 0.92)));

  // 奥の2柱 → 手前中央柱 の順、下から上へ1枚ずつ銀メダルを重ねて描く！
  for (let cIdx = 0; cIdx < cols.length; cIdx++) {
    const col = cols[cIdx];
    const layers = Math.max(4, Math.round(maxHeightLayers * col.ratio));

    for (let layer = 0; layer < layers; layer++) {
      const heightRatio = layer / Math.max(1, maxHeightLayers);
      // 傾き・揺れに応じて上層ほど手前＆左右へぐらっとせり出す！
      const tiltForwardY = tower.tilt * heightRatio * 0.14;
      const swayX = Math.sin(t * 7 + cIdx) * tower.wobble * heightRatio * 0.05;
      const wx = tower.x + col.ox + swayX;
      const wy = tower.y + col.oy + tiltForwardY;
      const wz = layer * stackStepZ;

      const p = project(wx, wy, wz);
      const cw = 35 * p.scale;
      const ch = 29 * p.scale;
      const isCrownTop = layer === layers - 1 && cIdx === 2 && count >= 20;
      const img = isCrownTop ? sprites.star : sprites.silver;
      ctx.drawImage(img, p.sx - cw * 0.5, p.sy - ch * 0.52, cw, ch);
    }
  }

  // タワー上部のラベルバッジ（残り枚数＆崩壊間近サイン）
  const topP = project(tower.x, tower.y + tower.tilt * 0.14, maxHeightLayers * stackStepZ + 22);
  const collapsing = tower.phase === 'collapsing';
  const almostCollapse = tower.y >= 0.71;

  ctx.save();
  const badgeText = collapsing
    ? '💥 タワー崩壊中!!'
    : almostCollapse
      ? `🗼 崩壊寸前! (${count}枚)`
      : `🗼 タワー ${count}枚`;
  ctx.font = '900 10.5px "Hiragino Sans", system-ui, sans-serif';
  const tw = ctx.measureText(badgeText).width + 16;
  const bh = 20;
  roundRectPath(ctx, topP.sx - tw * 0.5, topP.sy - bh * 0.5, tw, bh, 10);
  ctx.fillStyle = collapsing
    ? '#ef4444'
    : almostCollapse
      ? '#f59e0b'
      : 'rgba(15, 23, 42, 0.82)';
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, topP.sx, topP.sy + 0.5);
  ctx.restore();
}

/**
 * 参考画像どおり！奥中央のリング状「LUCKY!」チャッカー描画
 */
function drawLuckyChackerRing(ctx, world, t, isJpFever) {
  const cx = STAGE.CENTER_X;
  const cy = 50;
  const r = 21;
  const flashing = world.chackerFlash > 0;
  const leftSweet = getShooterTarget('L', world.leftAim).chackerSweetSpot;
  const rightSweet = getShooterTarget('R', world.rightAim).chackerSweetSpot;
  const anyAligned = leftSweet || rightSweet;

  ctx.save();

  // 光彩オーラ
  if (flashing || anyAligned || isJpFever) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
    ctx.fillStyle = flashing
      ? 'rgba(250, 204, 21, 0.55)'
      : 'rgba(244, 63, 94, 0.28)';
    ctx.fill();
  }

  // リング状のピンク・ゴールド枠
  const ringGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ringGrad.addColorStop(0, flashing ? '#fef08a' : '#f472b6');
  ringGrad.addColorStop(0.5, flashing ? '#f59e0b' : '#ec4899');
  ringGrad.addColorStop(1, '#fbbf24');

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 下部に重なる黄色い「LUCKY!」エンブレム（参考画像のデザインを忠実再現！）
  const badgeW = 54;
  const badgeH = 18;
  roundRectPath(ctx, cx - badgeW * 0.5, cy + 7, badgeW, badgeH, 9);
  ctx.fillStyle = flashing ? '#fde047' : '#f59e0b';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const scale = flashing ? 1.12 : 1 + Math.sin(t * 5) * 0.03;
  ctx.translate(cx, cy + 16.5);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#451a03';
  ctx.font = '900 10.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LUCKY!', 0, 0);
  ctx.restore();
}

/**
 * 参考画像の左右ゴールド上下矢印ガイド（↕）＆ 赤いシューター＆狙い軌道ガイド！
 */
function drawSideShooterRails(ctx, world, uiState, t) {
  const topY = RAIL_LAYOUT.TOP_Y;
  const botY = RAIL_LAYOUT.BOTTOM_Y;
  const hasMedals = uiState.medals > 0;

  for (const side of ['L', 'R']) {
    const isLeft = side === 'L';
    const x = isLeft ? RAIL_LAYOUT.LEFT_X : RAIL_LAYOUT.RIGHT_X;
    const aim = isLeft ? world.leftAim : world.rightAim;
    const flash = isLeft ? world.leftFlash : world.rightFlash;
    const { targetX, targetY, chackerSweetSpot } = getShooterTarget(side, aim);

    const norm = (aim - SHOOTER.AIM_MIN) / (SHOOTER.AIM_MAX - SHOOTER.AIM_MIN);
    const knobY = lerp(topY + 24, botY - 24, norm);

    // 1) 上下ダブル矢印の金色ガイドバー（参考画像の左右の縦矢印そのまま！）
    ctx.save();
    const arrowGrad = ctx.createLinearGradient(x - 10, topY, x + 10, botY);
    arrowGrad.addColorStop(0, '#fde047');
    arrowGrad.addColorStop(0.5, '#ca8a04');
    arrowGrad.addColorStop(1, '#a16207');

    // シャフト
    ctx.fillStyle = arrowGrad;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.rect(x - 3.5, topY + 14, 7, botY - topY - 28);
    ctx.fill();
    ctx.stroke();

    // 上向き矢尻
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x + 11, topY + 17);
    ctx.lineTo(x - 11, topY + 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 下向き矢尻
    ctx.beginPath();
    ctx.moveTo(x, botY);
    ctx.lineTo(x + 11, botY - 17);
    ctx.lineTo(x - 11, botY - 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2) 赤い丸型シューターノブ（ドラッグまたは自動スイングで上下移動！）
    const knobR = flash > 0 ? 15 : 13.5;
    ctx.beginPath();
    ctx.arc(x, knobY + 2, knobR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.fill();

    const kGrad = ctx.createRadialGradient(x - 4, knobY - 4, 2, x, knobY, knobR);
    kGrad.addColorStop(0, flash > 0 ? '#fef08a' : '#fca5a5');
    kGrad.addColorStop(0.5, chackerSweetSpot ? '#f43f5e' : '#dc2626');
    kGrad.addColorStop(1, '#7f1d1d');
    ctx.beginPath();
    ctx.arc(x, knobY, knobR, 0, Math.PI * 2);
    ctx.fillStyle = kGrad;
    ctx.fill();
    ctx.strokeStyle = chackerSweetSpot ? '#fde047' : '#ffffff';
    ctx.lineWidth = chackerSweetSpot ? 2.6 : 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(side, x, knobY + 0.5);

    // 3) 狙いやすい放物線ガイドライン（LUCKY! 圏内ではピンク／金色に光る！）
    if (hasMedals) {
      const destP = project(chackerSweetSpot ? 0 : targetX, targetY, TIERS.UPPER_HEIGHT_Z);
      const ctrlX = (x + destP.sx) * 0.5;
      const ctrlY = Math.min(knobY, destP.sy) - (chackerSweetSpot ? 46 : 26);

      ctx.setLineDash([4, 5]);
      ctx.lineDashOffset = -t * 28;
      ctx.beginPath();
      ctx.moveTo(x + (isLeft ? 13 : -13), knobY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, destP.sx, destP.sy);
      ctx.strokeStyle = chackerSweetSpot
        ? 'rgba(244, 63, 94, 0.85)'
        : 'rgba(14, 165, 233, 0.45)';
      ctx.lineWidth = chackerSweetSpot ? 2.6 : 1.7;
      ctx.stroke();
      ctx.setLineDash([]);

      // 着地ポイントマーカー
      ctx.beginPath();
      ctx.ellipse(destP.sx, destP.sy, 11 * destP.scale, 7 * destP.scale, 0, 0, Math.PI * 2);
      ctx.strokeStyle = chackerSweetSpot ? '#f43f5e' : 'rgba(14, 165, 233, 0.55)';
      ctx.lineWidth = chackerSweetSpot ? 2.2 : 1.4;
      ctx.stroke();
    }

    ctx.restore();
  }
}

/**
 * パーティクル描画
 */
function drawParticles(ctx, particles) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.shape === 'rect') {
      ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/**
 * フロート獲得文字の描画
 */
function drawPopups(ctx, popups) {
  for (let i = 0; i < popups.length; i++) {
    const pop = popups[i];
    const alpha = Math.min(1, (pop.life / pop.maxLife) * 1.6);
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = `900 ${pop.size || 15}px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}

/**
 * ジャックポット・タワー出現・オーブ大抽選のお祝いオーバーレイバナー
 */
function drawTopOverlayBanner(ctx, title, sub, timer, t, colorA, colorB) {
  const alpha = Math.min(1, timer * 1.4);
  const pulse = 1 + Math.sin(t * 12) * 0.035;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(STAGE.CENTER_X, 148);
  ctx.scale(pulse, pulse);

  const bw = 326;
  const bh = 58;
  const grad = ctx.createLinearGradient(-bw * 0.5, -bh * 0.5, bw * 0.5, bh * 0.5);
  grad.addColorStop(0, colorA);
  grad.addColorStop(1, colorB);

  roundRectPath(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 16);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 0, -8);

  if (sub) {
    ctx.fillStyle = '#fef9c3';
    ctx.font = '800 11.5px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
    ctx.fillText(sub, 0, 14);
  }
  ctx.restore();
}
