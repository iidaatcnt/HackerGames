/**
 * ============================================================================
 * コイン落とし！メダルパーク — 2.5D キャンバス描画 (renderer.js)
 * ============================================================================
 *
 * 【このファイルの役割】
 * 明るく爽やかなポップ・アーケード筐体、動く1段プッシャー、
 * 光るチャッカー、照準ガイド、立体感のある金貨・スター金貨、
 * パーティクル＆ポップアップ演出を Canvas 2D で描画します。
 */

import { CHACKER, PHYSICS, STAGE, THEME } from './config.js';
import { isAimAlignedWithChacker, SIDE_PINS } from './physics.js';

/** 角丸長方形パスを描くヘルパー */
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

/**
 * 筐体全体を描画するメイン関数
 */
export function renderCabinet(ctx, world, sj, effects, uiState) {
  const W = STAGE.WIDTH;
  const H = STAGE.HEIGHT;
  const t = world.elapsed;
  const isJpFever = sj.jpCelebrationTimer > 0;
  const aligned = isAimAlignedWithChacker(world);

  ctx.clearRect(0, 0, W, H);

  // 1) 筐体の外枠・左右アウト溝
  drawCabinetBase(ctx, W, H, t, isJpFever);

  // 2) 下段メインテーブル ＆ 手前の獲得トレイ
  drawMainTable(ctx, t, isJpFever);

  // 3) 上段プッシャーテーブル（前後に動く1段プッシャー）
  drawPusher(ctx, world, isJpFever);

  // 4) サイドガイド壁＆バンパーピン
  drawSideWallsAndPins(ctx);

  // 5) 盤面上のコイン（奥→手前・下段→上段の順に立体描画）
  drawAllCoins(ctx, world.coins, t);

  // 6) 奥の壁、動くチャッカーゲート、投入口レール＆照準ガイド
  drawBackWallAndChacker(ctx, world, aligned, t, isJpFever);
  drawAimGuideAndDropper(ctx, world, aligned, uiState, t);

  // 7) キラキラパーティクル＆スコアポップアップ
  drawParticles(ctx, effects.particles);
  drawPopups(ctx, effects.popups);

  // 8) ジャックポット発動中の豪華バナー演出
  if (isJpFever) {
    drawJackpotBanner(ctx, sj.jpCelebrationTimer, t);
  }
}

/**
 * 筐体ベース＆左右アウト溝の描画
 */
function drawCabinetBase(ctx, W, H, t, isJpFever) {
  // 全体の明るいスカイブルー外装
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#0284c7');
  bgGrad.addColorStop(0.5, '#0369a1');
  bgGrad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 左右のアウト溝（下部：SIDE_WALL_END_Y 〜 FRONT_EDGE_Y）
  const gutterTop = STAGE.SIDE_WALL_END_Y;
  const gutterH = STAGE.FRONT_EDGE_Y - gutterTop + 12;

  for (const side of ['left', 'right']) {
    const gx = side === 'left' ? 8 : STAGE.PLAY_RIGHT + 2;
    const gw = side === 'left' ? STAGE.PLAY_LEFT - 10 : W - STAGE.PLAY_RIGHT - 10;

    // 溝のくぼみ
    const gGrad = ctx.createLinearGradient(gx, gutterTop, gx + gw, gutterTop);
    gGrad.addColorStop(0, '#334155');
    gGrad.addColorStop(0.5, '#475569');
    gGrad.addColorStop(1, '#1e293b');
    roundRectPath(ctx, gx, gutterTop, gw, gutterH, 8);
    ctx.fillStyle = gGrad;
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // OUT ラベル（縦に分かりやすく）
    ctx.save();
    ctx.fillStyle = '#fca5a5';
    ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cx = gx + gw * 0.5;
    ctx.fillText('OUT', cx, gutterTop + 26);
    ctx.fillStyle = 'rgba(252, 165, 165, 0.72)';
    ctx.font = '800 9px system-ui, sans-serif';
    ctx.fillText('アウト', cx, gutterTop + 42);
    // 下向き矢印
    ctx.fillText('▼', cx, gutterTop + gutterH - 22);
    ctx.restore();
  }

  // 筐体左右のキラキラLEDランプ（JP中は虹色に点滅！）
  const bulbCount = 9;
  for (let i = 0; i < bulbCount; i++) {
    const by = 96 + i * 21;
    const phase = t * (isJpFever ? 11 : 3.2) + i * 0.7;
    const lit = Math.sin(phase) > -0.15;
    const hue = isJpFever ? (i * 42 + t * 240) % 360 : (i % 2 === 0 ? 45 : 195);

    for (const bx of [22, W - 22]) {
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fillStyle = lit ? `hsl(${hue}, 95%, 64%)` : 'rgba(255,255,255,0.22)';
      ctx.fill();
      if (lit) {
        ctx.beginPath();
        ctx.arc(bx - 1.4, by - 1.4, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
      }
    }
  }
}

/**
 * 下段メインテーブル ＆ 手前の獲得トレイ描画
 */
function drawMainTable(ctx, t, isJpFever) {
  const left = STAGE.PLAY_LEFT;
  const width = STAGE.PLAY_RIGHT - STAGE.PLAY_LEFT;
  const top = STAGE.BACK_WALL_Y;
  const height = STAGE.FRONT_EDGE_Y - top;

  // メインテーブル盤面（爽やかスカイブルー＆光沢）
  const deckGrad = ctx.createLinearGradient(0, top, 0, STAGE.FRONT_EDGE_Y);
  deckGrad.addColorStop(0, '#bae6fd');
  deckGrad.addColorStop(0.45, '#e0f2fe');
  deckGrad.addColorStop(1, '#f0f9ff');
  ctx.fillStyle = deckGrad;
  ctx.fillRect(left, top, width, height);

  // 中央のガイドストライプ（視認性＆奥行きの演出）
  ctx.save();
  ctx.fillStyle = THEME.tableStripe;
  for (let i = 0; i < 4; i++) {
    const sx = left + 26 + i * 80;
    ctx.fillRect(sx, top + 6, 36, height - 12);
  }

  // 奥から手前へ向かう薄い矢印マーク（押し出し方向を直感的に伝える）
  ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const ax of [left + width * 0.25, left + width * 0.5, left + width * 0.75]) {
    ctx.fillText('▼', ax, 326);
    ctx.fillText('▼', ax, 396);
  }
  ctx.restore();

  // 手前エッジ（獲得ラインの立体リップ）
  const edgeGlow = isJpFever
    ? `hsl(${(t * 220) % 360}, 95%, 56%)`
    : '#f59e0b';
  const lipGrad = ctx.createLinearGradient(0, STAGE.FRONT_EDGE_Y - 5, 0, STAGE.FRONT_EDGE_Y + 9);
  lipGrad.addColorStop(0, '#fde047');
  lipGrad.addColorStop(0.55, edgeGlow);
  lipGrad.addColorStop(1, '#b45309');
  ctx.fillStyle = lipGrad;
  ctx.fillRect(left - 2, STAGE.FRONT_EDGE_Y - 4, width + 4, 12);

  // 獲得トレイ（手前下部のキラキラ受け皿）
  const trayTop = STAGE.FRONT_EDGE_Y + 8;
  const trayH = STAGE.HEIGHT - trayTop - 6;
  const trayGrad = ctx.createLinearGradient(0, trayTop, 0, STAGE.HEIGHT);
  trayGrad.addColorStop(0, '#fef3c7');
  trayGrad.addColorStop(1, '#fde68a');
  roundRectPath(ctx, left - 6, trayTop, width + 12, trayH, 12);
  ctx.fillStyle = trayGrad;
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // トレイ内メッセージ
  ctx.save();
  ctx.fillStyle = '#92400e';
  ctx.font = '900 13px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✨ 手前に落ちるとメダル獲得！ ✨', STAGE.WIDTH * 0.5, trayTop + trayH * 0.52);
  ctx.restore();
}

/**
 * 前後にスライドする1段プッシャーの描画
 */
function drawPusher(ctx, world, isJpFever) {
  const left = STAGE.PLAY_LEFT + 1;
  const width = STAGE.PLAY_RIGHT - STAGE.PLAY_LEFT - 2;
  const top = STAGE.BACK_WALL_Y;
  const frontY = world.pusherY;
  const faceH = STAGE.PUSHER_HEIGHT;

  // プッシャーがメインテーブルへ落とす柔らかな影
  const shadowGrad = ctx.createLinearGradient(0, frontY, 0, frontY + 20);
  shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0.24)');
  shadowGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.fillRect(left, frontY, width, 20);

  // プッシャーの上面（コインが乗る可動棚）
  const surfaceTop = top - 4;
  const surfaceH = Math.max(12, frontY - faceH - surfaceTop);
  const topGrad = ctx.createLinearGradient(0, surfaceTop, 0, frontY - faceH);
  topGrad.addColorStop(0, '#f8fafc');
  topGrad.addColorStop(0.7, '#ffffff');
  topGrad.addColorStop(1, '#dbeafe');
  ctx.fillStyle = topGrad;
  ctx.fillRect(left, surfaceTop, width, surfaceH);

  // 上面の淡いグリッド模様（前後移動が目で見てはっきり分かる！）
  ctx.save();
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.18)';
  ctx.lineWidth = 1.5;
  const gridStep = 28;
  for (let gx = left + gridStep; gx < left + width; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, surfaceTop);
    ctx.lineTo(gx, frontY - faceH);
    ctx.stroke();
  }
  ctx.restore();

  // プッシャーの前面バー（コインをぐいっと押す3D壁面）
  const faceY = frontY - faceH;
  const faceGrad = ctx.createLinearGradient(0, faceY, 0, frontY);
  if (isJpFever) {
    faceGrad.addColorStop(0, '#fde047');
    faceGrad.addColorStop(0.5, '#f59e0b');
    faceGrad.addColorStop(1, '#b45309');
  } else {
    faceGrad.addColorStop(0, '#38bdf8');
    faceGrad.addColorStop(0.55, '#0ea5e9');
    faceGrad.addColorStop(1, '#0369a1');
  }
  ctx.fillStyle = faceGrad;
  ctx.fillRect(left, faceY, width, faceH);

  // 前面バーの上縁ハイライト
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fillRect(left, faceY, width, 2.5);

  // 前面バーの斜めストライプ装飾
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, faceY, width, faceH);
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  for (let sx = left - 20; sx < left + width + 20; sx += 26) {
    ctx.beginPath();
    ctx.moveTo(sx, faceY);
    ctx.lineTo(sx + 10, faceY);
    ctx.lineTo(sx + 2, frontY);
    ctx.lineTo(sx - 8, frontY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 左右の上部ガイド壁 ＆ 下部バンパーピンの描画
 */
function drawSideWallsAndPins(ctx) {
  const wallTop = STAGE.BACK_WALL_Y - 6;
  const wallH = STAGE.SIDE_WALL_END_Y - wallTop;

  for (const wx of [STAGE.PLAY_LEFT - 7, STAGE.PLAY_RIGHT]) {
    const grad = ctx.createLinearGradient(wx, 0, wx + 7, 0);
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(0.5, '#ffffff');
    grad.addColorStop(1, '#7dd3fc');
    roundRectPath(ctx, wx, wallTop, 7, wallH, 3);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // 下部の丸いバンパーピン
  for (const pin of SIDE_PINS) {
    ctx.beginPath();
    ctx.arc(pin.x, pin.y + 2, pin.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    ctx.fill();

    const pGrad = ctx.createRadialGradient(pin.x - 2, pin.y - 2, 1, pin.x, pin.y, pin.r);
    pGrad.addColorStop(0, '#ffffff');
    pGrad.addColorStop(0.55, '#38bdf8');
    pGrad.addColorStop(1, '#0369a1');
    ctx.beginPath();
    ctx.arc(pin.x, pin.y, pin.r, 0, Math.PI * 2);
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

/**
 * 全コインを奥行き順（下段→上段→落下中、z低→高、y奥→手前）に描画する
 */
function drawAllCoins(ctx, coins, t) {
  const sorted = coins.slice().sort((a, b) => {
    const rankA = a.state === 'dropping' ? 3 : a.layer === 1 ? 2 : a.state === 'play' ? 1 : 0;
    const rankB = b.state === 'dropping' ? 3 : b.layer === 1 ? 2 : b.state === 'play' ? 1 : 0;
    if (rankA !== rankB) return rankA - rankB;
    if (Math.abs(a.z - b.z) > 1.5) return a.z - b.z;
    return a.y - b.y;
  });

  for (let i = 0; i < sorted.length; i++) {
    drawSingleCoin(ctx, sorted[i], t);
  }
}

/**
 * コイン1枚の2.5D立体描画
 */
function drawSingleCoin(ctx, c, t) {
  const r = c.r;
  // Z高さに応じて画面Yを上方向へずらし、立体的な浮き上がり＆重なりを表現
  const liftY = c.z * 0.72;
  const drawX = c.x;
  const drawY = c.y - liftY;
  const isStar = c.kind === 'star';

  ctx.save();
  ctx.globalAlpha = c.fallAlpha;

  // 1) テーブル上のドロップシャドウ
  const shadowOffset = Math.max(2.5, c.z * 0.42);
  ctx.beginPath();
  ctx.ellipse(
    c.x + 1.5,
    c.y + shadowOffset * 0.45,
    r * 0.96,
    r * 0.84,
    0,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = c.z > 8 ? 'rgba(15, 23, 42, 0.16)' : 'rgba(15, 23, 42, 0.24)';
  ctx.fill();

  // 2) コインの厚み（側面の縁）
  ctx.beginPath();
  ctx.ellipse(drawX, drawY + 3.4, r, r * 0.88, 0, 0, Math.PI * 2);
  ctx.fillStyle = isStar ? THEME.starCoinEdge : THEME.coinGoldEdge;
  ctx.fill();

  // 3) コイン表面のメタリックグラデーション
  const faceGrad = ctx.createRadialGradient(
    drawX - r * 0.34,
    drawY - r * 0.34,
    r * 0.1,
    drawX,
    drawY,
    r * 1.05
  );
  if (isStar) {
    faceGrad.addColorStop(0, '#fffbeb');
    faceGrad.addColorStop(0.35, '#fde047');
    faceGrad.addColorStop(0.75, '#f97316');
    faceGrad.addColorStop(1, '#dc2626');
  } else {
    faceGrad.addColorStop(0, '#fef9c3');
    faceGrad.addColorStop(0.35, THEME.coinGoldLight);
    faceGrad.addColorStop(0.72, THEME.coinGoldMid);
    faceGrad.addColorStop(1, THEME.coinGoldDark);
  }

  ctx.beginPath();
  ctx.ellipse(drawX, drawY, r, r * 0.88, 0, 0, Math.PI * 2);
  ctx.fillStyle = faceGrad;
  ctx.fill();

  // 外周リム線
  ctx.strokeStyle = isStar ? '#fef08a' : '#fef9c3';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 内側の刻印リング
  ctx.beginPath();
  ctx.ellipse(drawX, drawY, r * 0.72, r * 0.63, 0, 0, Math.PI * 2);
  ctx.strokeStyle = isStar ? 'rgba(153, 27, 27, 0.45)' : 'rgba(161, 98, 7, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // 中央マーク（通常は ★、スター金貨は縁取り付きの ★3）
  ctx.font = isStar
    ? '900 10.5px system-ui, sans-serif'
    : '900 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (isStar) {
    ctx.strokeStyle = 'rgba(127, 29, 29, 0.8)';
    ctx.lineWidth = 2.4;
    ctx.strokeText('★3', drawX, drawY + 0.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('★3', drawX, drawY + 0.5);
  } else {
    ctx.fillStyle = 'rgba(146, 64, 14, 0.72)';
    ctx.fillText('★', drawX, drawY + 0.5);
  }

  // キラッと光るハイライト反射
  const glint = 0.5 + 0.5 * Math.sin(t * 3.2 + c.shinePhase);
  if (glint > 0.72 || isStar) {
    ctx.beginPath();
    ctx.arc(drawX - r * 0.34, drawY - r * 0.3, isStar ? 2.6 : 2.1, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${isStar ? 0.9 : 0.72})`;
    ctx.fill();
  }

  ctx.restore();
}

/**
 * 奥の仕切り壁 ＆ 左右に動く光るチャッカーゲート描画
 */
function drawBackWallAndChacker(ctx, world, aligned, t, isJpFever) {
  const left = STAGE.PLAY_LEFT - 4;
  const width = STAGE.PLAY_RIGHT - STAGE.PLAY_LEFT + 8;

  // 奥の仕切りバー（この下からプッシャーが出入りする）
  const barGrad = ctx.createLinearGradient(0, STAGE.BACK_WALL_Y - 14, 0, STAGE.BACK_WALL_Y + 2);
  barGrad.addColorStop(0, '#0ea5e9');
  barGrad.addColorStop(1, '#0369a1');
  roundRectPath(ctx, left, STAGE.BACK_WALL_Y - 14, width, 16, 6);
  ctx.fillStyle = barGrad;
  ctx.fill();

  // チャッカーがスライドするレール
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  roundRectPath(ctx, CHACKER.MIN_X - 24, CHACKER.Y - 3, CHACKER.MAX_X - CHACKER.MIN_X + 48, 6, 3);
  ctx.fill();

  // 動くチャッカー本体
  const ch = world.chacker;
  const cw = ch.width;
  const chH = 26;
  const cx = ch.x - cw * 0.5;
  const cy = ch.y - chH * 0.5;
  const isFlashing = ch.flashTimer > 0;

  // 光彩（照準が合っている or 入賞直後はキラッと光る！）
  if (aligned || isFlashing || isJpFever) {
    ctx.save();
    ctx.beginPath();
    roundRectPath(ctx, cx - 5, cy - 5, cw + 10, chH + 10, 14);
    ctx.fillStyle = isFlashing
      ? 'rgba(250, 204, 21, 0.55)'
      : 'rgba(16, 185, 129, 0.35)';
    ctx.fill();
    ctx.restore();
  }

  const chGrad = ctx.createLinearGradient(0, cy, 0, cy + chH);
  if (isFlashing) {
    chGrad.addColorStop(0, '#fef08a');
    chGrad.addColorStop(1, '#f59e0b');
  } else if (aligned) {
    chGrad.addColorStop(0, '#34d399');
    chGrad.addColorStop(1, '#059669');
  } else {
    chGrad.addColorStop(0, '#fb7185');
    chGrad.addColorStop(1, '#e11d48');
  }

  roundRectPath(ctx, cx, cy, cw, chH, 11);
  ctx.fillStyle = chGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // チャッカー内テキスト
  ctx.save();
  ctx.fillStyle = isFlashing ? '#78350f' : '#ffffff';
  ctx.font = '900 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const pulse = 1 + (isFlashing ? 0.1 : Math.sin(t * 6) * 0.03);
  ctx.translate(ch.x, ch.y + 0.5);
  ctx.scale(pulse, pulse);
  ctx.fillText('🎯 SLOT', 0, 0);
  ctx.restore();
}

/**
 * 上部の投入口レール、ノズル、初心者にも狙いやすいガイドライン描画
 */
function drawAimGuideAndDropper(ctx, world, aligned, uiState, t) {
  const left = STAGE.PLAY_LEFT;
  const width = STAGE.PLAY_RIGHT - STAGE.PLAY_LEFT;
  const railY = STAGE.DROP_RAIL_Y;
  const aimX = world.aimX;
  const hasMedals = uiState.medals > 0;

  // 投入口背景帯
  const topGrad = ctx.createLinearGradient(0, 0, 0, STAGE.BACK_WALL_Y - 14);
  topGrad.addColorStop(0, '#e0f2fe');
  topGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = topGrad;
  ctx.fillRect(left, 0, width, STAGE.BACK_WALL_Y - 14);

  // スライドレール溝
  roundRectPath(ctx, left + 14, railY - 5, width - 28, 10, 5);
  ctx.fillStyle = '#0284c7';
  ctx.fill();
  roundRectPath(ctx, left + 16, railY - 3, width - 32, 6, 3);
  ctx.fillStyle = '#0c4a6e';
  ctx.fill();

  // 照準ガイドライン（投入口から落下着地点までの点線）
  const guideEndY = Math.min(world.pusherY - 10, STAGE.BACK_WALL_Y + 58);
  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.lineDashOffset = -t * 28;
  ctx.beginPath();
  ctx.moveTo(aimX, railY + 14);
  ctx.lineTo(aimX, guideEndY);
  ctx.strokeStyle = !hasMedals
    ? 'rgba(148, 163, 184, 0.6)'
    : aligned
      ? 'rgba(16, 185, 129, 0.92)'
      : 'rgba(14, 165, 233, 0.72)';
  ctx.lineWidth = aligned ? 3.2 : 2.2;
  ctx.stroke();
  ctx.setLineDash([]);

  // 着地予測の丸マーカー
  ctx.beginPath();
  ctx.ellipse(aimX, guideEndY, 13, 10, 0, 0, Math.PI * 2);
  ctx.strokeStyle = aligned ? '#10b981' : '#0ea5e9';
  ctx.lineWidth = 2;
  ctx.stroke();

  // チャッカー狙い中バッジ
  if (aligned && hasMedals) {
    const bw = 90;
    const bh = 18;
    const bx = Math.max(left + 6, Math.min(STAGE.PLAY_RIGHT - bw - 6, aimX - bw * 0.5));
    const by = 4;
    roundRectPath(ctx, bx, by, bw, bh, 9);
    ctx.fillStyle = '#10b981';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 10px "Hiragino Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎯 今がチャンス！', bx + bw * 0.5, by + bh * 0.5 + 0.5);
  }
  ctx.restore();

  // ドロッパーノズル（左右に動くコイン投入口）
  const nozzleW = 42;
  const nozzleH = 26;
  const nx = aimX - nozzleW * 0.5;
  const ny = railY - 13;

  const nGrad = ctx.createLinearGradient(nx, ny, nx, ny + nozzleH);
  nGrad.addColorStop(0, '#ffffff');
  nGrad.addColorStop(1, '#dbeafe');
  roundRectPath(ctx, nx, ny, nozzleW, nozzleH, 9);
  ctx.fillStyle = nGrad;
  ctx.fill();
  ctx.strokeStyle = aligned && hasMedals ? '#10b981' : '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // ノズル内に待機中のコインプレビュー
  ctx.save();
  ctx.globalAlpha = !hasMedals ? 0.35 : uiState.dropCooldown > 0 ? 0.65 : 1;
  ctx.beginPath();
  ctx.arc(aimX, railY + 2, 9.5, 0, Math.PI * 2);
  ctx.fillStyle = '#facc15';
  ctx.fill();
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // 下向き小三角ポインタ
  ctx.beginPath();
  ctx.moveTo(aimX - 6, ny + nozzleH);
  ctx.lineTo(aimX + 6, ny + nozzleH);
  ctx.lineTo(aimX, ny + nozzleH + 7);
  ctx.closePath();
  ctx.fillStyle = aligned && hasMedals ? '#10b981' : '#0284c7';
  ctx.fill();
}

/**
 * パーティクル（紙吹雪・キラキラ星）の描画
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
 * 獲得数・チャッカー・OUT などのフロート文字描画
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
 * ジャックポット発動中の豪華レインボーバナー描画
 */
function drawJackpotBanner(ctx, timer, t) {
  const W = STAGE.WIDTH;
  const alpha = Math.min(1, timer * 1.2);
  const pulse = 1 + Math.sin(t * 14) * 0.04;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(W * 0.5, 168);
  ctx.scale(pulse, pulse);

  const bw = 310;
  const bh = 62;
  const grad = ctx.createLinearGradient(-bw * 0.5, -bh * 0.5, bw * 0.5, bh * 0.5);
  grad.addColorStop(0, '#f59e0b');
  grad.addColorStop(0.5, '#f43f5e');
  grad.addColorStop(1, '#8b5cf6');

  roundRectPath(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 18);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 22px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🎉 JACKPOT FEVER! 🎉', 0, -8);

  ctx.fillStyle = '#fef9c3';
  ctx.font = '800 12px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
  ctx.fillText('大量メダル一斉払い出し中！！', 0, 15);
  ctx.restore();
}
