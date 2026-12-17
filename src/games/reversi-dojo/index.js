/**
 * HackerGames ボード思考パズル
 * 『3手詰め！リバーシ道場』
 *
 * 残り6マス（黒の3手）から大逆転を決める「3手詰めパズル（全10問・全問ミニマックス検証済）」と、
 * 1局1分でサクッと遊べる「6×6 リバーシ対局（vs AI 3段階）」の2モード搭載！
 * - 外部ライブラリ・外部画像ゼロ（100% Vanilla JS + Scoped CSS、プレフィックス rvd-）
 * - 13インチMacBookでもスクロールなしで1画面に収まるレイアウト
 * - ヒント（1手目ガイド）・1手戻す・ひっくり返し枚数プレビュー・月間ハイスコア対応
 */

export const meta = {
  id: 'reversi-dojo',
  title: '3手詰め！リバーシ道場',
  subtitle: '逆転の3手を見つけ出せ！1局1分でサクッと頭を鍛えるボード思考パズル（全10問＋AI対局）',
  category: 'puzzle',
  grade: ['all'],
  playTime: 'short',
  tags: ['リバーシ', '思考', 'パズル', 'ボードゲーム', 'AI対戦'],
  controls: 'タップ / クリックで配置',
  accent: '#10b981',
  emoji: '⚫',
  concierge: {
    isStudy: false,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-reversi-dojo-styles';
const N = 6;
const DIRS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];
const COLS_LABEL = ['A', 'B', 'C', 'D', 'E', 'F'];

// 6×6 位置評価テーブル（AI対戦用）
const POS_WEIGHTS = [
  100, -20, 12, 12, -20, 100,
  -20, -40, -5, -5, -40, -20,
   12,  -5,  4,  4,  -5,  12,
   12,  -5,  4,  4,  -5,  12,
  -20, -40, -5, -5, -40, -20,
  100, -20, 12, 12, -20, 100,
];

/**
 * 全10問：残り6マス（黒番・黒が劣勢からスタート）
 * すべて完全読みミニマックスで「初手の正解がただ1通り、最適応手に対して黒必勝」を検証済み
 */
const PUZZLES = [
  {
    id: 'R1',
    level: '初級 1',
    title: '王道の角取り大逆転！',
    desc: '12対18の劣勢から、たった3手で16石差の大逆転を決めよう！',
    hint: 'リバーシの鉄則「角（すみ）」を最初に押さえよう！左下の角（A6）に注目！',
    board: 'W..BBBWWBBBBWWWBBBBWWWWWBWWWW..WW.W.',
    bestFirst: 30,
  },
  {
    id: 'R2',
    level: '初級 2',
    title: '7対23からの奇跡！',
    desc: '圧倒的ピンチ（7対23）でも、あの角を取れば一気にひっくり返る！',
    hint: '左下の角（A6）を取ると、白の壁が一気に崩れるよ！',
    board: 'WBBB.B.WBWB.WWWWWWWWWWWWW.WWWW.WWWB.',
    bestFirst: 30,
  },
  {
    id: 'R3',
    level: '初級 3',
    title: '右下の角を制する者',
    desc: '10対20から8石差の逆転勝利！角を取って主導権を握ろう！',
    hint: '右下の角（F6）を押さえれば、確定石が一気に増えるよ！',
    board: 'BBBBWW.BWWB.BWWW.BWWWWBBWWWWWW..WWW.',
    bestFirst: 35,
  },
  {
    id: 'R4',
    level: '中級 1',
    title: '左上の角から連続攻撃',
    desc: '11対19から7石差の快勝！左上の角を起点に攻め切ろう！',
    hint: '左上の角（A1）を取るのが唯一の勝ち筋だよ！',
    board: '..WWB.WWWW..WWWWWWBBWWWWBBWBBWB.BBBW',
    bestFirst: 0,
  },
  {
    id: 'R5',
    level: '中級 2',
    title: '6択から見抜く最強の角',
    desc: '打てる場所は6か所！でも勝てる初手はたった1か所だけ！',
    hint: '迷ったらまず角！左上の角（A1）から読み切ってみよう。',
    board: '..W.BW.WWWBW.WWBBWBWWWBWWWWWWWW.BBBB',
    bestFirst: 0,
  },
  {
    id: 'R6',
    level: '中級 3',
    title: '辺（へり）を制する鋭い一手',
    desc: '角がもう埋まっている盤面！右辺の急所を突いて4石差で逆転しよう！',
    hint: '右辺の3段目（F3）に打つと、相手の反撃を封じながら逆転できるよ！',
    board: 'B.B.W.BBWWWWBBBWW.B.BBWB.BWWWWBWWWWW',
    bestFirst: 17,
  },
  {
    id: 'R7',
    level: '中級 4',
    title: '下辺の楔（くさび）打ち',
    desc: '11対19の劣勢！下辺の1マスに打ち込んで一気に流れを変えよう！',
    hint: '下辺の左から3番目（C6）に打つと、白の動きが止まるよ！',
    board: 'BBBB.BWWBBWW.WBBW.WWBWWWWWWBWWWW...W',
    bestFirst: 32,
  },
  {
    id: 'R8',
    level: '上級 1',
    title: 'ギリギリ2石差の角勝負',
    desc: '10対20からわずか2石差で逆転！1手のミスも許されない精密読み！',
    hint: '初手は左上の角（A1）！そのあとの2手目・3手目も慎重に選ぼう。',
    board: '.WWWW.BWWWBB.WWBWWWWWWWWB.WBBB..WWBB',
    bestFirst: 0,
  },
  {
    id: 'R9',
    level: '上級 2',
    title: '上辺の奇襲（1手目B1）',
    desc: '角のすぐ隣（C打ち）は普通キケン…でも終盤なら唯一の逆転手になる！',
    hint: '上辺の左から2番目（B1）が意外な大逆転の一手だよ！',
    board: 'W.WWBBBBWWBB.BWWWB.WWWW.BWWWW..WBWWW',
    bestFirst: 1,
  },
  {
    id: 'R10',
    level: '達人',
    title: '8対22・極限の2石差逆転！',
    desc: '最終試験！8対22の大差から、右辺の急所（F4）で奇跡の逆転を決めろ！',
    hint: '右辺の4段目（F4）に打って、白の角取りを防ぎながら逆転しよう！',
    board: 'WWWW..WBWWW.BWBWWBBBWWW.BWWWWW.WWW.B',
    bestFirst: 23,
  },
];

function parseBoard(str) {
  return str.split('').map((ch) => (ch === 'B' ? 1 : ch === 'W' ? -1 : 0));
}

function createInitialBoard() {
  const b = new Array(N * N).fill(0);
  b[2 * N + 2] = -1;
  b[2 * N + 3] = 1;
  b[3 * N + 2] = 1;
  b[3 * N + 3] = -1;
  return b;
}

function getFlips(board, idx, player) {
  if (board[idx] !== 0) return [];
  const r = Math.floor(idx / N);
  const c = idx % N;
  const flipped = [];
  for (const [dr, dc] of DIRS) {
    let nr = r + dr;
    let nc = c + dc;
    const line = [];
    while (nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr * N + nc] === -player) {
      line.push(nr * N + nc);
      nr += dr;
      nc += dc;
    }
    if (line.length > 0 && nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr * N + nc] === player) {
      for (const p of line) flipped.push(p);
    }
  }
  return flipped;
}

function getLegalMoves(board, player) {
  const list = [];
  for (let i = 0; i < N * N; i++) {
    const f = getFlips(board, i, player);
    if (f.length > 0) list.push({ idx: i, flips: f });
  }
  return list;
}

function applyMove(board, move, player) {
  const nb = board.slice();
  nb[move.idx] = player;
  for (const f of move.flips) nb[f] = player;
  return nb;
}

function countDiscs(board) {
  let black = 0;
  let white = 0;
  let empty = 0;
  for (const v of board) {
    if (v === 1) black += 1;
    else if (v === -1) white += 1;
    else empty += 1;
  }
  return { black, white, empty };
}

function coordLabel(idx) {
  return `${COLS_LABEL[idx % N]}${Math.floor(idx / N) + 1}`;
}

/**
 * 完全読みミニマックス（残り空きマス <= 9 の終盤＆パズル最適応手用）
 */
function exactMinimax(board, player, alpha, beta, passed = false) {
  const ms = getLegalMoves(board, player);
  if (ms.length === 0) {
    if (passed) {
      const { black, white } = countDiscs(board);
      return black - white;
    }
    return exactMinimax(board, -player, alpha, beta, true);
  }
  if (player === 1) {
    let best = -999;
    for (const m of ms) {
      const val = exactMinimax(applyMove(board, m, 1), -1, alpha, beta, false);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = 999;
    for (const m of ms) {
      const val = exactMinimax(applyMove(board, m, -1), 1, alpha, beta, false);
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

function evaluateBoard(board) {
  let score = 0;
  for (let i = 0; i < N * N; i++) {
    score += board[i] * POS_WEIGHTS[i];
  }
  const mob = getLegalMoves(board, 1).length - getLegalMoves(board, -1).length;
  return score + mob * 6;
}

function searchHeuristic(board, player, depth, alpha, beta, passed = false) {
  const ms = getLegalMoves(board, player);
  if (ms.length === 0) {
    if (passed) {
      const { black, white } = countDiscs(board);
      return (black - white) * 100;
    }
    return searchHeuristic(board, -player, depth, alpha, beta, true);
  }
  if (depth <= 0) return evaluateBoard(board);
  if (player === 1) {
    let best = -99999;
    for (const m of ms) {
      const val = searchHeuristic(applyMove(board, m, 1), -1, depth - 1, alpha, beta, false);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = 99999;
    for (const m of ms) {
      const val = searchHeuristic(applyMove(board, m, -1), 1, depth - 1, alpha, beta, false);
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

function pickAiMove(board, player, level = 'exact') {
  const ms = getLegalMoves(board, player);
  if (ms.length === 0) return null;
  if (ms.length === 1) return ms[0];

  if (level === 'easy') {
    return ms[Math.floor(Math.random() * ms.length)];
  }

  const { empty } = countDiscs(board);
  const useExact = level === 'exact' || (level === 'hard' && empty <= 8);

  let bestMove = ms[0];
  let bestVal = player === 1 ? -999999 : 999999;
  const depth = level === 'hard' ? 4 : 2;

  for (const m of ms) {
    const nb = applyMove(board, m, player);
    const val = useExact
      ? exactMinimax(nb, -player, -999, 999, false)
      : searchHeuristic(nb, -player, depth, -99999, 99999, false);
    if ((player === 1 && val > bestVal) || (player === -1 && val < bestVal)) {
      bestVal = val;
      bestMove = m;
    }
  }
  return bestMove;
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .rvd-root {
      width: 100%;
      height: 100%;
      min-height: 100%;
      overflow-y: auto;
      background: linear-gradient(155deg, #ecfdf5 0%, #f0fdfa 50%, #f0f9ff 100%);
      color: #0f172a;
      font-family: system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif;
      padding: 8px 12px 16px;
      box-sizing: border-box;
    }
    .rvd-shell {
      max-width: 760px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .rvd-card {
      background: #ffffff;
      border: 2px solid #a7f3d0;
      border-radius: 18px;
      box-shadow: 0 8px 22px rgba(16, 185, 129, 0.08);
      padding: 16px 18px;
    }
    .rvd-hero {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .rvd-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      background: #d1fae5;
      border: 1.5px solid #6ee7b7;
      color: #065f46;
      font-size: 12px;
      font-weight: 800;
    }
    .rvd-title {
      margin: 0;
      font-size: clamp(20px, 3.6vw, 27px);
      font-weight: 900;
      color: #0f172a;
    }
    .rvd-sub {
      margin: 0;
      font-size: 13.5px;
      color: #475569;
      line-height: 1.55;
      max-width: 580px;
    }
    .rvd-mode-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .rvd-mode-card {
      text-align: left;
      background: #f8fffe;
      border: 2px solid #a7f3d0;
      border-radius: 15px;
      padding: 13px 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .rvd-mode-card.is-puzzle {
      background: linear-gradient(135deg, #ecfdf5 0%, #fefce8 100%);
      border-color: #34d399;
    }
    .rvd-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
      background: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 13px;
      padding: 6px 10px;
    }
    .rvd-pills {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .rvd-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 800;
      background: #f1f5f9;
      color: #0f172a;
    }
    .rvd-pill.green { background: #d1fae5; color: #047857; }
    .rvd-pill.amber { background: #fef3c7; color: #b45309; }
    .rvd-pill.dark { background: #0f172a; color: #ffffff; }
    .rvd-mini-btn {
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 9px;
      padding: 4px 9px;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .rvd-mini-btn:hover { background: #f8fafc; border-color: #94a3b8; }
    .rvd-mini-btn.active { background: #fef3c7; border-color: #f59e0b; color: #92400e; }

    .rvd-play-layout {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 14px;
      align-items: start;
      background: #ffffff;
      border: 2px solid #a7f3d0;
      border-radius: 16px;
      padding: 12px 14px;
      box-shadow: 0 8px 22px rgba(16, 185, 129, 0.08);
    }
    .rvd-board-frame {
      background: #065f46;
      border: 4px solid #064e3b;
      border-radius: 14px;
      padding: 8px;
      box-shadow: 0 8px 20px rgba(6, 78, 59, 0.25);
    }
    .rvd-col-labels {
      display: grid;
      grid-template-columns: 18px repeat(6, 52px);
      gap: 3px;
      margin-bottom: 3px;
      text-align: center;
      font-size: 11px;
      font-weight: 900;
      color: #a7f3d0;
    }
    .rvd-board-grid {
      display: grid;
      grid-template-columns: 18px repeat(6, 52px);
      gap: 3px;
      align-items: center;
    }
    .rvd-row-label {
      font-size: 11px;
      font-weight: 900;
      color: #a7f3d0;
      text-align: center;
    }
    .rvd-cell {
      width: 52px;
      height: 52px;
      background: #10b981;
      border: 1.5px solid #047857;
      border-radius: 7px;
      display: grid;
      place-items: center;
      position: relative;
      cursor: default;
      padding: 0;
      transition: background 0.12s ease;
    }
    .rvd-cell.is-legal {
      cursor: pointer;
      background: #14c98e;
    }
    .rvd-cell.is-legal:hover {
      background: #34d399;
    }
    .rvd-cell.is-hint {
      box-shadow: inset 0 0 0 3px #facc15;
      background: #34d399;
    }
    .rvd-cell.is-last::after {
      content: '';
      position: absolute;
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: #f59e0b;
      box-shadow: 0 0 0 2px #ffffff;
      z-index: 3;
    }
    .rvd-disc {
      width: 40px;
      height: 40px;
      border-radius: 999px;
      transition: transform 0.22s ease;
    }
    .rvd-disc.black {
      background: radial-gradient(circle at 32% 30%, #475569, #0f172a 65%, #020617);
      box-shadow: 0 3px 6px rgba(0, 0, 0, 0.4);
    }
    .rvd-disc.white {
      background: radial-gradient(circle at 32% 30%, #ffffff, #e2e8f0 70%, #cbd5e1);
      box-shadow: 0 3px 6px rgba(0, 0, 0, 0.28);
    }
    .rvd-legal-dot {
      width: 14px;
      height: 14px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.28);
      border: 2px solid rgba(255, 255, 255, 0.65);
    }
    .rvd-hint-tag {
      position: absolute;
      font-size: 11px;
      font-weight: 900;
      color: #78350f;
      background: #fef08a;
      border-radius: 999px;
      padding: 1px 6px;
      z-index: 4;
    }

    .rvd-side {
      display: flex;
      flex-direction: column;
      gap: 9px;
      min-width: 210px;
    }
    .rvd-score-row {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px;
    }
    .rvd-score-box {
      border-radius: 12px;
      padding: 8px 10px;
      text-align: center;
      border: 2px solid #e2e8f0;
      background: #f8fafc;
    }
    .rvd-score-box.is-turn {
      border-color: #10b981;
      background: #ecfdf5;
    }
    .rvd-score-num {
      font-size: 24px;
      font-weight: 900;
      line-height: 1.1;
    }
    .rvd-info-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 9px 11px;
      font-size: 12.5px;
      line-height: 1.5;
      color: #334155;
    }
    .rvd-hint-box {
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      border-radius: 11px;
      padding: 8px 10px;
      font-size: 12px;
      font-weight: 700;
      color: #92400e;
      line-height: 1.45;
    }
    .rvd-result-banner {
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 13px;
      font-weight: 900;
      line-height: 1.45;
    }
    .rvd-result-banner.win { background: #ecfdf5; border: 2px solid #34d399; color: #065f46; }
    .rvd-result-banner.lose { background: #fef2f2; border: 2px solid #fca5a5; color: #991b1b; }

    .rvd-btn-primary {
      border: none;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: #ffffff;
      border-radius: 11px;
      padding: 9px 15px;
      font-size: 13.5px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.28);
    }
    .rvd-btn-primary:hover { filter: brightness(1.06); }
    .rvd-btn-secondary {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      border-radius: 11px;
      padding: 7px 12px;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .rvd-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }

    @media (max-width: 660px) {
      .rvd-mode-grid,
      .rvd-play-layout {
        grid-template-columns: 1fr;
        justify-items: center;
      }
      .rvd-col-labels,
      .rvd-board-grid {
        grid-template-columns: 16px repeat(6, 44px);
      }
      .rvd-cell { width: 44px; height: 44px; }
      .rvd-disc { width: 34px; height: 34px; }
      .rvd-side { width: 100%; }
    }
  `;
  document.head.appendChild(style);
}

export function mount(container, ctx = {}) {
  injectStyles();

  const sound = ctx.sound || { play: () => {}, stopBgm: () => {} };
  const scoreApi = ctx.score || {
    getBest: () => 0,
    getSeasonInfo: () => ({ label: '今月' }),
    submit: () => ({ isNewRecord: false, best: 0 }),
  };
  const shareApi = ctx.share || { copyResult: async () => false };

  let screen = 'title'; // 'title' | 'puzzle' | 'versus' | 'done'
  let puzzleIdx = 0;
  let aiLevel = 'normal'; // 'easy' | 'normal' | 'hard'
  let board = createInitialBoard();
  let turn = 1; // 1 = Black (Player), -1 = White (AI)
  let history = [];
  let lastMoveIdx = -1;
  let statusMsg = '';
  let gameOver = false;
  let playerWon = false;
  let hintOn = false;
  let hintUsed = false;
  let totalScore = 0;
  let clearedCount = 0;
  let aiTimer = null;
  let destroyed = false;

  const root = document.createElement('div');
  root.className = 'rvd-root';
  container.innerHTML = '';
  container.appendChild(root);

  function clearAiTimer() {
    if (aiTimer !== null) {
      clearTimeout(aiTimer);
      aiTimer = null;
    }
  }

  function startPuzzleMode(idx = 0) {
    clearAiTimer();
    screen = 'puzzle';
    if (idx === 0) {
      totalScore = 0;
      clearedCount = 0;
    }
    loadPuzzle(idx);
    sound.play('click');
    render();
  }

  function loadPuzzle(idx) {
    clearAiTimer();
    puzzleIdx = idx;
    const pz = PUZZLES[puzzleIdx];
    board = parseBoard(pz.board);
    turn = 1;
    history = [];
    lastMoveIdx = -1;
    statusMsg = 'あなたの番（⚫ 黒）です！逆転の初手を選ぼう。';
    gameOver = false;
    playerWon = false;
    hintOn = false;
    hintUsed = false;
  }

  function startVersusMode(level) {
    clearAiTimer();
    screen = 'versus';
    aiLevel = level;
    board = createInitialBoard();
    turn = 1;
    history = [];
    lastMoveIdx = -1;
    statusMsg = 'あなたの番（⚫ 黒）です！';
    gameOver = false;
    playerWon = false;
    hintOn = false;
    sound.play('click');
    render();
  }

  function finishBoard() {
    gameOver = true;
    const { black, white } = countDiscs(board);
    playerWon = black > white;

    if (screen === 'puzzle') {
      if (playerWon) {
        clearedCount += 1;
        const pts = (hintUsed ? 100 : 150) + Math.max(0, (black - white) * 5);
        totalScore += pts;
        statusMsg = `⭕ 大逆転クリア！（⚫ ${black} − ⚪ ${white}）＋${pts} pts`;
        sound.play('correct');
      } else {
        statusMsg = `❌ おしい！（⚫ ${black} − ⚪ ${white}）別の初手・手順を試してみよう！`;
        sound.play('wrong');
      }
    } else {
      if (playerWon) {
        const lvlBonus = aiLevel === 'hard' ? 400 : aiLevel === 'normal' ? 250 : 150;
        const pts = lvlBonus + (black - white) * 15;
        scoreApi.submit(meta.id, pts);
        statusMsg = `🏆 勝利！（⚫ ${black} − ⚪ ${white}）スコア ${pts} pts`;
        sound.play('fanfare');
      } else if (black === white) {
        statusMsg = `🤝 引き分け！（⚫ ${black} − ⚪ ${white}）いい勝負！`;
        sound.play('win');
      } else {
        statusMsg = `💦 AIの勝ち（⚫ ${black} − ⚪ ${white}）リベンジしよう！`;
        sound.play('wrong');
      }
    }
    render();
  }

  function scheduleAiTurn() {
    clearAiTimer();
    aiTimer = setTimeout(() => {
      if (destroyed || gameOver || turn !== -1) return;
      const aiMove = pickAiMove(board, -1, screen === 'puzzle' ? 'exact' : aiLevel);
      if (!aiMove) {
        // AI パス
        const pMoves = getLegalMoves(board, 1);
        if (pMoves.length === 0) {
          finishBoard();
          return;
        }
        turn = 1;
        statusMsg = '⚪ 白は打てる場所がなくパス！連続であなたの番（⚫）！';
        sound.play('powerup');
        render();
        return;
      }

      board = applyMove(board, aiMove, -1);
      lastMoveIdx = aiMove.idx;
      sound.play('drop');

      const pMoves = getLegalMoves(board, 1);
      const wMoves = getLegalMoves(board, -1);
      if (pMoves.length === 0 && wMoves.length === 0) {
        finishBoard();
        return;
      }
      if (pMoves.length === 0) {
        statusMsg = `⚪ 白が ${coordLabel(aiMove.idx)} に配置 → あなたはパス！もう一度白の番…`;
        render();
        scheduleAiTurn();
        return;
      }
      turn = 1;
      statusMsg = `⚪ 白が ${coordLabel(aiMove.idx)} に配置。あなたの番（⚫）です！`;
      render();
    }, 360);
  }

  function handlePlayerMove(idx) {
    if (gameOver || turn !== 1) return;
    const flips = getFlips(board, idx, 1);
    if (flips.length === 0) return;

    history.push({ board: board.slice(), lastMoveIdx });
    board = applyMove(board, { idx, flips }, 1);
    lastMoveIdx = idx;
    hintOn = false;
    sound.play('click');

    const wMoves = getLegalMoves(board, -1);
    const pMoves = getLegalMoves(board, 1);
    if (wMoves.length === 0 && pMoves.length === 0) {
      finishBoard();
      return;
    }
    if (wMoves.length === 0) {
      statusMsg = `⚫ ${coordLabel(idx)} に配置！⚪ 白はパスなので連続であなたの番！`;
      sound.play('powerup');
      render();
      return;
    }
    turn = -1;
    statusMsg = `⚫ ${coordLabel(idx)} に配置！⚪ 白が考えています…`;
    render();
    scheduleAiTurn();
  }

  function undoMove() {
    if (history.length === 0) return;
    clearAiTimer();
    const prev = history.pop();
    board = prev.board;
    lastMoveIdx = prev.lastMoveIdx;
    turn = 1;
    gameOver = false;
    playerWon = false;
    statusMsg = '1手戻しました。あなたの番（⚫）です！';
    sound.play('click');
    render();
  }

  function nextPuzzle() {
    if (puzzleIdx + 1 >= PUZZLES.length) {
      screen = 'done';
      const res = scoreApi.submit(meta.id, totalScore);
      sound.play(res.isNewRecord || clearedCount === PUZZLES.length ? 'fanfare' : 'win');
      render(res);
      return;
    }
    loadPuzzle(puzzleIdx + 1);
    sound.play('click');
    render();
  }

  function render(resultMeta = null) {
    if (destroyed) return;
    const best = scoreApi.getBest(meta.id) || 0;
    const season = scoreApi.getSeasonInfo().label || '今月';

    if (screen === 'title') {
      root.innerHTML = `
        <div class="rvd-shell">
          <section class="rvd-card rvd-hero">
            <span class="rvd-badge">⚫ 1局1分！頭を鍛えるボード思考パズル</span>
            <h1 class="rvd-title">3手詰め！リバーシ道場</h1>
            <p class="rvd-sub">
              劣勢の盤面からたった3手で大逆転を決める「3手詰めパズル（全10問）」と、<br>
              角取り・パス誘発を実戦で試せる「6×6 サクッとAI対局」の2モードで遊べます！
            </p>

            <div class="rvd-mode-grid">
              <div class="rvd-mode-card is-puzzle">
                <div style="font-size:16px;font-weight:900;">🧩 3手詰めパズル（全10問）</div>
                <div style="font-size:12.5px;color:#475569;line-height:1.45;">
                  残り6マスから大逆転！完全読みのAI相手に、ただ1つの勝ち筋を見つけ出せ！
                </div>
                <button type="button" class="rvd-btn-primary" style="margin-top:auto;" data-action="start-puzzle">▶ 3手詰め道場に挑戦！</button>
              </div>

              <div class="rvd-mode-card">
                <div style="font-size:16px;font-weight:900;">🤖 6×6 1分サクッと対局</div>
                <div style="font-size:12.5px;color:#475569;line-height:1.45;">
                  AIの強さを選んで1局1分のスピード対局！角取り＆終盤読みを実践しよう。
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;">
                  <button type="button" class="rvd-btn-secondary" data-vs="easy">🐣 よわい</button>
                  <button type="button" class="rvd-btn-secondary" data-vs="normal">🦊 ふつう</button>
                  <button type="button" class="rvd-btn-primary" data-vs="hard">🐉 つよい</button>
                </div>
              </div>
            </div>

            <div style="font-size:12px;font-weight:800;color:#64748b;">
              🏆 ${season}ベスト：${best.toLocaleString()} pts ／ 全問完全読み検証済み
            </div>
          </section>
        </div>
      `;

      root.querySelector('[data-action="start-puzzle"]').addEventListener('click', () => startPuzzleMode(0));
      root.querySelectorAll('[data-vs]').forEach((b) => {
        b.addEventListener('click', () => startVersusMode(b.dataset.vs));
      });
      return;
    }

    if (screen === 'puzzle' || screen === 'versus') {
      const isPz = screen === 'puzzle';
      const pz = isPz ? PUZZLES[puzzleIdx] : null;
      const { black, white, empty } = countDiscs(board);
      const legalMoves = turn === 1 && !gameOver ? getLegalMoves(board, 1) : [];
      const legalSet = new Set(legalMoves.map((m) => m.idx));
      const hintCell = isPz && hintOn && history.length === 0 && !gameOver ? pz.bestFirst : -1;

      const rowsHtml = [];
      for (let r = 0; r < N; r++) {
        rowsHtml.push(`<div class="rvd-row-label">${r + 1}</div>`);
        for (let c = 0; c < N; c++) {
          const idx = r * N + c;
          const v = board[idx];
          const isLegal = legalSet.has(idx);
          const isLast = idx === lastMoveIdx;
          const isHint = idx === hintCell;
          const cls = `rvd-cell${isLegal ? ' is-legal' : ''}${isLast ? ' is-last' : ''}${isHint ? ' is-hint' : ''}`;
          let inner = '';
          if (v === 1) inner = '<span class="rvd-disc black"></span>';
          else if (v === -1) inner = '<span class="rvd-disc white"></span>';
          else if (isHint) inner = '<span class="rvd-hint-tag">ここ！</span>';
          else if (isLegal) inner = '<span class="rvd-legal-dot"></span>';
          rowsHtml.push(`<button type="button" class="${cls}" data-cell="${idx}" ${isLegal ? '' : 'disabled'}>${inner}</button>`);
        }
      }

      root.innerHTML = `
        <div class="rvd-shell">
          <div class="rvd-topbar">
            <div class="rvd-pills">
              ${isPz
                ? `<span class="rvd-pill green">🧩 ${pz.level}：${pz.title}</span>
                   <span class="rvd-pill">問題 ${puzzleIdx + 1} / ${PUZZLES.length}</span>
                   <span class="rvd-pill amber">⚡ ${totalScore} pts</span>`
                : `<span class="rvd-pill green">🤖 6×6 対局（AI：${aiLevel === 'hard' ? 'つよい' : aiLevel === 'normal' ? 'ふつう' : 'よわい'}）</span>
                   <span class="rvd-pill">残り ${empty} マス</span>`
              }
            </div>
            <div class="rvd-pills">
              ${isPz && !gameOver ? `<button type="button" class="rvd-mini-btn ${hintOn ? 'active' : ''}" data-action="hint">💡 ヒント</button>` : ''}
              <button type="button" class="rvd-mini-btn" data-action="undo" ${history.length === 0 ? 'disabled' : ''}>↩ 1手戻す</button>
              <button type="button" class="rvd-mini-btn" data-action="restart">↺ 最初から</button>
              <button type="button" class="rvd-mini-btn" data-action="quit">タイトル</button>
            </div>
          </div>

          <div class="rvd-play-layout">
            <div class="rvd-board-frame">
              <div class="rvd-col-labels">
                <span></span>${COLS_LABEL.map((l) => `<span>${l}</span>`).join('')}
              </div>
              <div class="rvd-board-grid">
                ${rowsHtml.join('')}
              </div>
            </div>

            <div class="rvd-side">
              <div class="rvd-score-row">
                <div class="rvd-score-box ${!gameOver && turn === 1 ? 'is-turn' : ''}">
                  <div style="font-size:11.5px;font-weight:800;color:#475569;">⚫ あなた（黒）</div>
                  <div class="rvd-score-num">${black}</div>
                </div>
                <div class="rvd-score-box ${!gameOver && turn === -1 ? 'is-turn' : ''}">
                  <div style="font-size:11.5px;font-weight:800;color:#475569;">⚪ AI（白）</div>
                  <div class="rvd-score-num">${white}</div>
                </div>
              </div>

              ${isPz ? `
                <div class="rvd-info-box">
                  <div style="font-weight:900;color:#047857;margin-bottom:2px;">🎯 目標：残り${empty}マスで逆転勝ち！</div>
                  ${pz.desc}
                </div>
              ` : ''}

              ${isPz && hintOn ? `<div class="rvd-hint-box">💡 ${pz.hint}</div>` : ''}

              ${gameOver ? `
                <div class="rvd-result-banner ${playerWon ? 'win' : 'lose'}">
                  <div>${statusMsg}</div>
                </div>
                <div style="display:flex;gap:7px;flex-wrap:wrap;">
                  ${isPz && playerWon
                    ? `<button type="button" class="rvd-btn-primary" style="flex:1;" data-action="next">${puzzleIdx + 1 >= PUZZLES.length ? '🏆 結果を見る' : '▶ 次の3手詰めへ'}</button>`
                    : `<button type="button" class="rvd-btn-primary" style="flex:1;" data-action="restart">🔄 もう1回挑戦</button>`
                  }
                </div>
              ` : `
                <div class="rvd-info-box" style="font-weight:800;color:#0f172a;">
                  ${statusMsg}
                </div>
              `}
            </div>
          </div>
        </div>
      `;

      root.querySelectorAll('[data-cell]').forEach((btn) => {
        btn.addEventListener('click', () => handlePlayerMove(Number(btn.dataset.cell)));
      });
      const hintBtn = root.querySelector('[data-action="hint"]');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          hintOn = !hintOn;
          if (hintOn) hintUsed = true;
          sound.play('click');
          render();
        });
      }
      root.querySelector('[data-action="undo"]').addEventListener('click', undoMove);
      root.querySelectorAll('[data-action="restart"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (isPz) loadPuzzle(puzzleIdx);
          else startVersusMode(aiLevel);
          sound.play('click');
          render();
        });
      });
      root.querySelector('[data-action="quit"]').addEventListener('click', () => {
        clearAiTimer();
        screen = 'title';
        sound.play('click');
        render();
      });
      const nextBtn = root.querySelector('[data-action="next"]');
      if (nextBtn) nextBtn.addEventListener('click', nextPuzzle);
      return;
    }

    if (screen === 'done') {
      const isNew = Boolean(resultMeta && resultMeta.isNewRecord && totalScore > 0);
      root.innerHTML = `
        <div class="rvd-shell">
          <section class="rvd-card rvd-hero">
            <span class="rvd-badge">🏆 3手詰め！リバーシ道場 全10問制覇！</span>
            ${isNew ? '<span class="rvd-pill amber">🎉 今月の NEW RECORD!</span>' : ''}
            <h2 class="rvd-title">${totalScore.toLocaleString()} pts</h2>
            <p class="rvd-sub">
              クリア数：<b>${clearedCount} / ${PUZZLES.length} 問</b>（今月ベスト：${Math.max(best, totalScore).toLocaleString()} pts）<br>
              終盤の角取り・辺の急所・パス誘発がバッチリ身についたね！次は「つよいAI」と対局してみよう！
            </p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
              <button type="button" class="rvd-btn-primary" data-action="vs-hard">🐉 つよいAIと6×6対局！</button>
              <button type="button" class="rvd-btn-secondary" data-action="retry">🔄 3手詰めをもう1周</button>
              <button type="button" class="rvd-btn-secondary" data-action="share">📋 結果をコピー</button>
            </div>
            <div data-el="toast" style="font-size:12px;font-weight:800;color:#059669;min-height:16px;"></div>
          </section>
        </div>
      `;

      root.querySelector('[data-action="vs-hard"]').addEventListener('click', () => startVersusMode('hard'));
      root.querySelector('[data-action="retry"]').addEventListener('click', () => startPuzzleMode(0));
      root.querySelector('[data-action="share"]').addEventListener('click', async () => {
        sound.play('click');
        const ok = await shareApi.copyResult({
          gameTitle: meta.title,
          scoreText: `${totalScore.toLocaleString()} pts`,
          rank: clearedCount === PUZZLES.length ? 'S' : 'A',
          extra: `3手詰め全${clearedCount}/${PUZZLES.length}問クリア！`,
        });
        const t = root.querySelector('[data-el="toast"]');
        if (t) t.textContent = ok ? '✅ 結果をコピーしました！' : '⚠️ コピーできませんでした';
      });
    }
  }

  render();

  return {
    destroy() {
      destroyed = true;
      clearAiTimer();
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      container.innerHTML = '';
    },
  };
}
