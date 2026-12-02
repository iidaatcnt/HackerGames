/**
 * 4目並べ AI道場
 * HackerGames 看板ゲーム第1弾
 *
 * 5つのAIアルゴリズム（Minimax / Alpha-Beta / Enhanced Eval / Transposition Table / MCTS）
 * と対戦しながら思考プロセスをリアルタイム可視化できるポップ＆クリーンな4目並べ。
 */

export const meta = {
  id: 'connect4-ai',
  title: '4目並べ AI道場',
  subtitle: '5つのAIアルゴリズムと対決！思考が丸見えの4目並べ',
  category: 'puzzle',
  grade: ['all'],
  playTime: 'short',
  tags: ['AI対戦', '思考', 'アルゴリズム', '定番'],
  controls: 'タップ / マウス / キーボード両対応',
  accent: '#2563eb',
  emoji: '🔴',
  concierge: {
    isStudy: false,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

// ============================================================================
// Constants & Board Helpers
// ============================================================================
const ROWS = 6;
const COLS = 7;
const EMPTY = 0;
const PLAYER = 1; // Red
const AI = 2;     // Yellow
const COL_ORDER = [3, 2, 4, 1, 5, 0, 6];
const INF = 1_000_000;
const WIN_SCORE = 100_000;

const POS_WEIGHTS = [
  3, 4, 5, 7, 5, 4, 3,
  4, 6, 8, 10, 8, 6, 4,
  5, 8, 11, 13, 11, 8, 5,
  5, 8, 11, 13, 11, 8, 5,
  4, 6, 8, 10, 8, 6, 4,
  3, 4, 5, 7, 5, 4, 3,
];

// Precompute all 69 four-cell windows on the 6x7 board
const WINDOWS = (() => {
  const list = [];
  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      list.push([r * COLS + c, r * COLS + c + 1, r * COLS + c + 2, r * COLS + c + 3]);
    }
  }
  // Vertical
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      list.push([r * COLS + c, (r + 1) * COLS + c, (r + 2) * COLS + c, (r + 3) * COLS + c]);
    }
  }
  // Diagonal down-right
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      list.push([
        r * COLS + c,
        (r + 1) * COLS + c + 1,
        (r + 2) * COLS + c + 2,
        (r + 3) * COLS + c + 3,
      ]);
    }
  }
  // Diagonal up-right
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      list.push([
        r * COLS + c,
        (r - 1) * COLS + c + 1,
        (r - 2) * COLS + c + 2,
        (r - 3) * COLS + c + 3,
      ]);
    }
  }
  return list;
})();

// Deterministic PRNG for Zobrist hashing
function createZobrist() {
  let s1 = 0x9e3779b9;
  let s2 = 0x85ebca6b;
  const next32 = () => {
    s1 = (s1 ^ (s1 << 13)) >>> 0;
    s1 = (s1 ^ (s1 >>> 17)) >>> 0;
    s1 = (s1 ^ (s1 << 5)) >>> 0;
    s2 = (s2 + 0x9e3779b9) >>> 0;
    return (s1 ^ s2) >>> 0;
  };
  const hi = new Uint32Array(ROWS * COLS * 3);
  const lo = new Uint32Array(ROWS * COLS * 3);
  for (let i = 0; i < hi.length; i++) {
    hi[i] = next32() & 0xfffff; // 20 bits -> 20 + 32 = 52-bit exact JS integer
    lo[i] = next32();
  }
  const turnHi = next32() & 0xfffff;
  const turnLo = next32();
  return { hi, lo, turnHi, turnLo };
}

const ZOBRIST = createZobrist();

const AI_LEVELS = [
  {
    level: 1,
    shortName: 'Minimax',
    mobileName: 'Minimax',
    name: 'Lv.1 Minimax',
    jpName: 'ミニマックス法',
    badge: '入門',
    color: '#0284c7',
    basePoints: 100,
    desc: '枝刈りなしの浅い3手先読み。まずはここから！',
  },
  {
    level: 2,
    shortName: 'Alpha-Beta',
    mobileName: 'α-β枝刈',
    name: 'Lv.2 Alpha-Beta',
    jpName: 'アルファベータ枝刈り',
    badge: '初級',
    color: '#0d9488',
    basePoints: 200,
    desc: '無駄な分岐をカットして高速に4手先を読む！',
  },
  {
    level: 3,
    shortName: 'Enhanced Eval',
    mobileName: '強化評価',
    name: 'Lv.3 Enhanced Eval',
    jpName: '強化評価関数',
    badge: '中級',
    color: '#7c3aed',
    basePoints: 350,
    desc: '中央優先・リーチ評価・フォーク検知を搭載！',
  },
  {
    level: 4,
    shortName: 'Transposition Table',
    mobileName: '置換表',
    name: 'Lv.4 Transposition Table',
    jpName: '置換表つき高速αβ',
    badge: '上級',
    color: '#ea580c',
    basePoints: 550,
    desc: 'Zobristハッシュで既出局面を記憶＆反復深化探索！',
  },
  {
    level: 5,
    shortName: 'MCTS (UCB1)',
    mobileName: 'MCTS',
    name: 'Lv.5 MCTS',
    jpName: 'モンテカルロ木探索',
    badge: '師範',
    color: '#dc2626',
    basePoints: 800,
    desc: 'UCB1で有望な手を重点的に1,500回以上シミュレーション！',
  },
];

function getDropRow(board, col) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r * COLS + col] === EMPTY) return r;
  }
  return -1;
}

function getValidCols(board) {
  const cols = [];
  for (let i = 0; i < COL_ORDER.length; i++) {
    const c = COL_ORDER[i];
    if (board[c] === EMPTY) cols.push(c);
  }
  return cols;
}

function isBoardFull(board) {
  for (let c = 0; c < COLS; c++) {
    if (board[c] === EMPTY) return false;
  }
  return true;
}

function checkWinAt(board, r, c, player) {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let d = 0; d < 4; d++) {
    const dr = dirs[d][0];
    const dc = dirs[d][1];
    let count = 1;
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr * COLS + nc] === player) {
      count++;
      nr += dr;
      nc += dc;
    }
    nr = r - dr;
    nc = c - dc;
    while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr * COLS + nc] === player) {
      count++;
      nr -= dr;
      nc -= dc;
    }
    if (count >= 4) return true;
  }
  return false;
}

function findWinCells(board, player) {
  for (let i = 0; i < WINDOWS.length; i++) {
    const w = WINDOWS[i];
    if (
      board[w[0]] === player &&
      board[w[1]] === player &&
      board[w[2]] === player &&
      board[w[3]] === player
    ) {
      return w.map((idx) => [Math.floor(idx / COLS), idx % COLS]);
    }
  }
  return null;
}

function findImmediateMove(board, player) {
  for (let i = 0; i < COL_ORDER.length; i++) {
    const c = COL_ORDER[i];
    const r = getDropRow(board, c);
    if (r === -1) continue;
    board[r * COLS + c] = player;
    const won = checkWinAt(board, r, c, player);
    board[r * COLS + c] = EMPTY;
    if (won) return c;
  }
  return -1;
}

// ============================================================================
// Evaluation Functions
// ============================================================================
function evalSimple(board) {
  let score = 0;
  for (let r = 0; r < ROWS; r++) {
    if (board[r * COLS + 3] === AI) score += 3;
    else if (board[r * COLS + 3] === PLAYER) score -= 3;
  }
  for (let i = 0; i < WINDOWS.length; i++) {
    const w = WINDOWS[i];
    let aiCount = 0;
    let plCount = 0;
    for (let k = 0; k < 4; k++) {
      const v = board[w[k]];
      if (v === AI) aiCount++;
      else if (v === PLAYER) plCount++;
    }
    if (aiCount > 0 && plCount > 0) continue;
    if (aiCount === 3) score += 16;
    else if (aiCount === 2) score += 3;
    else if (plCount === 3) score -= 18;
    else if (plCount === 2) score -= 3;
  }
  return score;
}

function evalEnhanced(board) {
  let score = 0;
  // Positional weights (center & mid-board priority)
  for (let i = 0; i < 42; i++) {
    const v = board[i];
    if (v === AI) score += POS_WEIGHTS[i];
    else if (v === PLAYER) score -= POS_WEIGHTS[i];
  }

  // Track unique threat cells for fork detection
  let aiThreatsLo = 0;
  let aiThreatsHi = 0;
  let plThreatsLo = 0;
  let plThreatsHi = 0;
  let aiThreatCount = 0;
  let plThreatCount = 0;

  for (let i = 0; i < WINDOWS.length; i++) {
    const w = WINDOWS[i];
    let aiCount = 0;
    let plCount = 0;
    let emptyIdx = -1;
    for (let k = 0; k < 4; k++) {
      const idx = w[k];
      const v = board[idx];
      if (v === AI) aiCount++;
      else if (v === PLAYER) plCount++;
      else emptyIdx = idx;
    }
    if (aiCount > 0 && plCount > 0) continue;

    if (aiCount === 3) {
      const below = emptyIdx + COLS;
      const playable = below >= 42 || board[below] !== EMPTY;
      score += playable ? 75 : 32;
      if (emptyIdx < 32) {
        const bit = 1 << emptyIdx;
        if ((aiThreatsLo & bit) === 0) {
          aiThreatsLo |= bit;
          aiThreatCount++;
        }
      } else {
        const bit = 1 << (emptyIdx - 32);
        if ((aiThreatsHi & bit) === 0) {
          aiThreatsHi |= bit;
          aiThreatCount++;
        }
      }
    } else if (aiCount === 2) {
      score += 9;
    } else if (plCount === 3) {
      const below = emptyIdx + COLS;
      const playable = below >= 42 || board[below] !== EMPTY;
      score -= playable ? 85 : 36;
      if (emptyIdx < 32) {
        const bit = 1 << emptyIdx;
        if ((plThreatsLo & bit) === 0) {
          plThreatsLo |= bit;
          plThreatCount++;
        }
      } else {
        const bit = 1 << (emptyIdx - 32);
        if ((plThreatsHi & bit) === 0) {
          plThreatsHi |= bit;
          plThreatCount++;
        }
      }
    } else if (plCount === 2) {
      score -= 10;
    }
  }

  // Fork detection bonus
  if (aiThreatCount >= 2) score += 160 * (aiThreatCount - 1);
  if (plThreatCount >= 2) score -= 180 * (plThreatCount - 1);

  return score;
}

// ============================================================================
// 5 AI Engines (Async-friendly, never freezes UI)
// ============================================================================
const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));

// Lv.1: Pure Minimax (No Alpha-Beta Pruning, depth 3)
async function runMinimax(board, isCancelled) {
  const t0 = performance.now();
  let nodes = 0;
  const maxDepth = 3;

  function minimax(b, depth, maximizing) {
    nodes++;
    if (depth === 0 || isBoardFull(b)) {
      return evalSimple(b);
    }
    if (maximizing) {
      let best = -INF;
      for (let c = 0; c < COLS; c++) {
        const r = getDropRow(b, c);
        if (r === -1) continue;
        b[r * COLS + c] = AI;
        let val;
        if (checkWinAt(b, r, c, AI)) {
          val = WIN_SCORE + depth;
        } else {
          val = minimax(b, depth - 1, false);
        }
        b[r * COLS + c] = EMPTY;
        if (val > best) best = val;
      }
      return best;
    } else {
      let best = INF;
      for (let c = 0; c < COLS; c++) {
        const r = getDropRow(b, c);
        if (r === -1) continue;
        b[r * COLS + c] = PLAYER;
        let val;
        if (checkWinAt(b, r, c, PLAYER)) {
          val = -WIN_SCORE - depth;
        } else {
          val = minimax(b, depth - 1, true);
        }
        b[r * COLS + c] = EMPTY;
        if (val < best) best = val;
      }
      return best;
    }
  }

  const scores = new Array(COLS).fill(null);
  let bestCol = -1;
  let bestScore = -INF;
  const work = new Uint8Array(board);

  for (let i = 0; i < COL_ORDER.length; i++) {
    if (isCancelled()) return null;
    const c = COL_ORDER[i];
    const r = getDropRow(work, c);
    if (r === -1) continue;
    work[r * COLS + c] = AI;
    let val;
    if (checkWinAt(work, r, c, AI)) {
      val = WIN_SCORE + maxDepth;
    } else {
      val = minimax(work, maxDepth - 1, false);
    }
    work[r * COLS + c] = EMPTY;
    // Slight jitter for Lv.1 variety when scores are close
    const jitter = Math.abs(val) < 50000 ? (Math.random() - 0.5) * 4 : 0;
    scores[c] = val;
    if (val + jitter > bestScore || bestCol === -1) {
      bestScore = val + jitter;
      bestCol = c;
    }
  }

  const elapsed = Math.max(1, Math.round(performance.now() - t0));
  return {
    col: bestCol,
    scores,
    scoreMode: 'eval',
    nodes,
    metricLabel: '探索ノード数',
    timeMs: elapsed,
    extraInfo: `深さ ${maxDepth}（枝刈りなし）`,
  };
}

// Lv.2: Alpha-Beta Pruning (depth 4, simple eval)
// Lv.3: Enhanced Eval + Alpha-Beta (depth 5, center/reach/fork eval)
async function runAlphaBeta(board, depth, evalFn, labelExtra, isCancelled) {
  const t0 = performance.now();
  let nodes = 0;
  let cutoffs = 0;

  function ab(b, d, alpha, beta, maximizing) {
    nodes++;
    if (d === 0 || isBoardFull(b)) {
      return evalFn(b);
    }
    if (maximizing) {
      let val = -INF;
      for (let i = 0; i < COL_ORDER.length; i++) {
        const c = COL_ORDER[i];
        const r = getDropRow(b, c);
        if (r === -1) continue;
        b[r * COLS + c] = AI;
        let child;
        if (checkWinAt(b, r, c, AI)) {
          child = WIN_SCORE + d;
        } else {
          child = ab(b, d - 1, alpha, beta, false);
        }
        b[r * COLS + c] = EMPTY;
        if (child > val) val = child;
        if (val > alpha) alpha = val;
        if (alpha >= beta) {
          cutoffs++;
          break;
        }
      }
      return val;
    } else {
      let val = INF;
      for (let i = 0; i < COL_ORDER.length; i++) {
        const c = COL_ORDER[i];
        const r = getDropRow(b, c);
        if (r === -1) continue;
        b[r * COLS + c] = PLAYER;
        let child;
        if (checkWinAt(b, r, c, PLAYER)) {
          child = -WIN_SCORE - d;
        } else {
          child = ab(b, d - 1, alpha, beta, true);
        }
        b[r * COLS + c] = EMPTY;
        if (child < val) val = child;
        if (val < beta) beta = val;
        if (alpha >= beta) {
          cutoffs++;
          break;
        }
      }
      return val;
    }
  }

  const scores = new Array(COLS).fill(null);
  let bestCol = -1;
  let bestScore = -INF;
  const work = new Uint8Array(board);

  // Evaluate each root column cleanly so every column bar gets an informative score
  for (let i = 0; i < COL_ORDER.length; i++) {
    if (isCancelled()) return null;
    const c = COL_ORDER[i];
    const r = getDropRow(work, c);
    if (r === -1) continue;
    work[r * COLS + c] = AI;
    let val;
    if (checkWinAt(work, r, c, AI)) {
      val = WIN_SCORE + depth;
    } else {
      val = ab(work, depth - 1, -INF, INF, false);
    }
    work[r * COLS + c] = EMPTY;
    scores[c] = val;
    if (val > bestScore || bestCol === -1) {
      bestScore = val;
      bestCol = c;
    }
    if (i % 2 === 1) await nextTick();
  }

  const elapsed = Math.max(1, Math.round(performance.now() - t0));
  return {
    col: bestCol,
    scores,
    scoreMode: 'eval',
    nodes,
    metricLabel: '探索ノード数',
    timeMs: elapsed,
    extraInfo: `深さ ${depth} / 枝刈り ${cutoffs.toLocaleString()}回${labelExtra}`,
  };
}

// Lv.4: Transposition Table + Iterative Deepening + Zobrist Hash
async function runTranspositionTable(board, isCancelled) {
  const t0 = performance.now();
  const timeBudgetMs = 340;
  let nodes = 0;
  let ttHits = 0;
  const tt = new Map();
  const MAX_TT = 65000;
  const EXACT = 0;
  const LOWER = 1;
  const UPPER = 2;

  const work = new Uint8Array(board);
  let hHi = 0;
  let hLo = 0;
  for (let i = 0; i < 42; i++) {
    const v = work[i];
    if (v !== EMPTY) {
      const zIdx = i * 3 + v;
      hHi ^= ZOBRIST.hi[zIdx];
      hLo = (hLo ^ ZOBRIST.lo[zIdx]) >>> 0;
    }
  }

  function negamax(depth, alpha, beta, player, hi, lo) {
    nodes++;
    const origAlpha = alpha;
    const kHi = player === AI ? hi ^ ZOBRIST.turnHi : hi;
    const kLo = player === AI ? (lo ^ ZOBRIST.turnLo) >>> 0 : lo;
    const key = kHi * 4294967296 + kLo;
    const entry = tt.get(key);
    let ttBestCol = -1;
    if (entry) {
      ttBestCol = entry.bestCol;
      if (entry.depth >= depth) {
        ttHits++;
        if (entry.flag === EXACT) return entry.score;
        if (entry.flag === LOWER && entry.score > alpha) alpha = entry.score;
        else if (entry.flag === UPPER && entry.score < beta) beta = entry.score;
        if (alpha >= beta) return entry.score;
      }
    }

    if (depth === 0 || isBoardFull(work)) {
      const s = evalEnhanced(work);
      return player === AI ? s : -s;
    }

    const opp = player === AI ? PLAYER : AI;
    // Move ordering: TT best move first, then center-first
    let bestVal = -INF;
    let bestMove = -1;

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < COL_ORDER.length; i++) {
        const c = COL_ORDER[i];
        if (pass === 0 && c !== ttBestCol) continue;
        if (pass === 1 && c === ttBestCol) continue;
        const r = getDropRow(work, c);
        if (r === -1) continue;

        const idx = r * COLS + c;
        const zIdx = idx * 3 + player;
        const nHi = hi ^ ZOBRIST.hi[zIdx];
        const nLo = (lo ^ ZOBRIST.lo[zIdx]) >>> 0;

        work[idx] = player;
        let val;
        if (checkWinAt(work, r, c, player)) {
          val = WIN_SCORE + depth;
        } else {
          val = -negamax(depth - 1, -beta, -alpha, opp, nHi, nLo);
        }
        work[idx] = EMPTY;

        if (val > bestVal) {
          bestVal = val;
          bestMove = c;
        }
        if (val > alpha) alpha = val;
        if (alpha >= beta) break;
      }
      if (alpha >= beta) break;
    }

    if (tt.size < MAX_TT) {
      let flag = EXACT;
      if (bestVal <= origAlpha) flag = UPPER;
      else if (bestVal >= beta) flag = LOWER;
      tt.set(key, { depth, score: bestVal, flag, bestCol: bestMove });
    }
    return bestVal;
  }

  let bestCol = -1;
  let reachedDepth = 2;
  let scores = new Array(COLS).fill(null);

  for (let depth = 2; depth <= 7; depth++) {
    if (isCancelled()) return null;
    const iterScores = new Array(COLS).fill(null);
    let iterBestCol = -1;
    let iterBestScore = -INF;

    for (let i = 0; i < COL_ORDER.length; i++) {
      const c = COL_ORDER[i];
      const r = getDropRow(work, c);
      if (r === -1) continue;
      const idx = r * COLS + c;
      const zIdx = idx * 3 + AI;
      const nHi = hHi ^ ZOBRIST.hi[zIdx];
      const nLo = (hLo ^ ZOBRIST.lo[zIdx]) >>> 0;

      work[idx] = AI;
      let val;
      if (checkWinAt(work, r, c, AI)) {
        val = WIN_SCORE + depth;
      } else {
        val = -negamax(depth - 1, -INF, INF, PLAYER, nHi, nLo);
      }
      work[idx] = EMPTY;
      iterScores[c] = val;
      if (val > iterBestScore || iterBestCol === -1) {
        iterBestScore = val;
        iterBestCol = c;
      }
    }

    bestCol = iterBestCol;
    scores = iterScores;
    reachedDepth = depth;

    if (Math.abs(iterBestScore) >= WIN_SCORE) break;
    await nextTick();
    if (performance.now() - t0 > timeBudgetMs && depth >= 5) break;
  }

  const elapsed = Math.max(1, Math.round(performance.now() - t0));
  return {
    col: bestCol,
    scores,
    scoreMode: 'eval',
    nodes,
    metricLabel: '探索ノード数',
    timeMs: elapsed,
    extraInfo: `反復深化 深さ${reachedDepth} / 置換表ヒット ${ttHits.toLocaleString()}回`,
  };
}

// Lv.5: Monte Carlo Tree Search (UCB1 + Tactical Rollouts)
async function runMCTS(board, isCancelled) {
  const t0 = performance.now();
  const maxSims = 1600;
  const maxTimeMs = 420;
  const C = 1.414;

  // Immediate win check
  const winCol = findImmediateMove(board, AI);
  const blockCol = winCol === -1 ? findImmediateMove(board, PLAYER) : -1;

  function createNode(parent, col, playerJustMoved, validCols) {
    return {
      parent,
      col,
      playerJustMoved,
      children: [],
      untried: validCols.slice(),
      wins: 0,
      visits: 0,
    };
  }

  function ucbSelect(node) {
    let best = null;
    let bestVal = -Infinity;
    const logVisits = Math.log(node.visits);
    for (let i = 0; i < node.children.length; i++) {
      const ch = node.children[i];
      const exploit = ch.wins / ch.visits;
      const explore = C * Math.sqrt(logVisits / ch.visits);
      const ucb = exploit + explore;
      if (ucb > bestVal) {
        bestVal = ucb;
        best = ch;
      }
    }
    return best;
  }

  // Semi-smart rollout: checks 1-ply win/block occasionally for sharp tactical play
  function rollout(simBoard, nextPlayer) {
    let cur = nextPlayer;
    let moves = 0;
    while (moves < 42) {
      let chosen = -1;
      // Fast tactical check: if current player has an immediate win, take it
      for (let i = 0; i < COL_ORDER.length; i++) {
        const c = COL_ORDER[i];
        const r = getDropRow(simBoard, c);
        if (r === -1) continue;
        simBoard[r * COLS + c] = cur;
        const w = checkWinAt(simBoard, r, c, cur);
        simBoard[r * COLS + c] = EMPTY;
        if (w) {
          chosen = c;
          break;
        }
      }
      if (chosen === -1) {
        // Pick random legal column with slight center preference
        let count = 0;
        let pick = -1;
        for (let c = 0; c < COLS; c++) {
          if (simBoard[c] === EMPTY) {
            count++;
            if (Math.random() * count < 1) pick = c;
          }
        }
        if (pick === -1) return 0; // Draw
        chosen = pick;
      }

      const r = getDropRow(simBoard, chosen);
      simBoard[r * COLS + chosen] = cur;
      if (checkWinAt(simBoard, r, chosen, cur)) return cur;
      cur = cur === AI ? PLAYER : AI;
      moves++;
    }
    return 0;
  }

  const root = createNode(null, -1, PLAYER, getValidCols(board));
  const simBoard = new Uint8Array(42);
  let sims = 0;

  while (sims < maxSims) {
    if (isCancelled()) return null;
    const batchEnd = Math.min(maxSims, sims + 100);

    for (; sims < batchEnd; sims++) {
      simBoard.set(board);
      let node = root;
      let curPlayer = AI;
      let winner = 0;
      let terminal = false;

      // 1. Selection
      while (node.untried.length === 0 && node.children.length > 0) {
        node = ucbSelect(node);
        const r = getDropRow(simBoard, node.col);
        if (r === -1) {
          terminal = true;
          break;
        }
        simBoard[r * COLS + node.col] = node.playerJustMoved;
        if (checkWinAt(simBoard, r, node.col, node.playerJustMoved)) {
          winner = node.playerJustMoved;
          terminal = true;
          break;
        }
        curPlayer = node.playerJustMoved === AI ? PLAYER : AI;
      }

      // 2. Expansion
      if (!terminal && node.untried.length > 0) {
        const idx = Math.floor(Math.random() * node.untried.length);
        const col = node.untried.splice(idx, 1)[0];
        const r = getDropRow(simBoard, col);
        if (r !== -1) {
          simBoard[r * COLS + col] = curPlayer;
          const won = checkWinAt(simBoard, r, col, curPlayer);
          const nextValid = won ? [] : getValidCols(simBoard);
          const child = createNode(node, col, curPlayer, nextValid);
          node.children.push(child);
          node = child;
          if (won) {
            winner = curPlayer;
            terminal = true;
          } else {
            curPlayer = curPlayer === AI ? PLAYER : AI;
          }
        }
      }

      // 3. Simulation (Rollout)
      if (!terminal) {
        winner = rollout(simBoard, curPlayer);
      }

      // 4. Backpropagation
      while (node !== null) {
        node.visits++;
        if (winner === 0) {
          node.wins += 0.5;
        } else if (winner === node.playerJustMoved) {
          node.wins += 1;
        }
        node = node.parent;
      }
    }

    if (performance.now() - t0 >= maxTimeMs && sims >= 400) break;
    await nextTick();
  }

  const scores = new Array(COLS).fill(null);
  let bestCol = -1;
  let bestVisits = -1;

  for (let i = 0; i < root.children.length; i++) {
    const ch = root.children[i];
    const rate = ch.visits > 0 ? Math.round((ch.wins / ch.visits) * 100) : 50;
    scores[ch.col] = rate;
    if (ch.visits > bestVisits) {
      bestVisits = ch.visits;
      bestCol = ch.col;
    }
  }

  // Safety override for forced 1-move win/block
  if (winCol !== -1) {
    bestCol = winCol;
    scores[winCol] = 100;
  } else if (blockCol !== -1) {
    bestCol = blockCol;
  }

  const elapsed = Math.max(1, Math.round(performance.now() - t0));
  return {
    col: bestCol,
    scores,
    scoreMode: 'winrate',
    nodes: sims,
    metricLabel: 'シミュレーション回数',
    timeMs: elapsed,
    extraInfo: `UCB1探索 / 最善手勝率 ${scores[bestCol] ?? 50}%`,
  };
}

async function computeAIMove(board, level, isCancelled) {
  switch (level) {
    case 1:
      return runMinimax(board, isCancelled);
    case 2:
      return runAlphaBeta(board, 4, evalSimple, '', isCancelled);
    case 3:
      return runAlphaBeta(board, 5, evalEnhanced, ' / 強化評価', isCancelled);
    case 4:
      return runTranspositionTable(board, isCancelled);
    case 5:
    default:
      return runMCTS(board, isCancelled);
  }
}

// ============================================================================
// Storage Helpers (Monthly Season Badges & Points)
// ============================================================================
function getSafeSeasonKey(ctx) {
  try {
    if (ctx && ctx.score && typeof ctx.score.getSeasonKey === 'function') {
      return ctx.score.getSeasonKey();
    }
  } catch (_) {}
  const now = new Date(Date.now() + 9 * 3600 * 1000);
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function loadSeasonData(seasonKey) {
  const storageKey = `hackergames_connect4_ai_${seasonKey}`;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        badges: Array.isArray(parsed.badges) ? parsed.badges : [],
        wins: Number(parsed.wins) || 0,
        losses: Number(parsed.losses) || 0,
        draws: Number(parsed.draws) || 0,
        streak: Number(parsed.streak) || 0,
        maxStreak: Number(parsed.maxStreak) || 0,
        seasonPoints: Number(parsed.seasonPoints) || 0,
      };
    }
  } catch (_) {}
  return {
    badges: [],
    wins: 0,
    losses: 0,
    draws: 0,
    streak: 0,
    maxStreak: 0,
    seasonPoints: 0,
  };
}

function saveSeasonData(seasonKey, data) {
  const storageKey = `hackergames_connect4_ai_${seasonKey}`;
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch (_) {}
}

// ============================================================================
// Scoped CSS
// ============================================================================
const STYLE_ID = 'hg-connect4-ai-styles';

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
.c4-root {
  --c4-bg: #f0f6ff;
  --c4-panel: #ffffff;
  --c4-border: #cbd5e1;
  --c4-blue: #2563eb;
  --c4-red: #ef4444;
  --c4-yellow: #facc15;
  --c4-yellow-dark: #b45309;
  --c4-amber: #ea580c;
  --c4-text: #0f172a;
  --c4-muted: #475569;
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 540px;
  background:
    radial-gradient(circle at 12% 10%, rgba(56, 189, 248, 0.16), transparent 40%),
    radial-gradient(circle at 88% 88%, rgba(250, 204, 21, 0.14), transparent 42%),
    linear-gradient(165deg, #f0f6ff 0%, #e6f0ff 55%, #f8fafc 100%);
  color: var(--c4-text);
  font-family: system-ui, -apple-system, 'Segoe UI', 'Hiragino Sans', 'Noto Sans JP', sans-serif;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  box-sizing: border-box;
}
.c4-root *, .c4-root *::before, .c4-root *::after {
  box-sizing: border-box;
}

.c4-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  background: #ffffff;
  border-bottom: 1.5px solid #dbeafe;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.06);
  flex-shrink: 0;
  flex-wrap: wrap;
}
.c4-brand {
  display: flex;
  align-items: center;
  gap: 8px;
}
.c4-title {
  font-size: clamp(14px, 2.3vw, 18px);
  font-weight: 900;
  letter-spacing: 0.03em;
  background: linear-gradient(90deg, #1d4ed8, #2563eb 55%, #ef4444);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.c4-season-pill {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 999px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1d4ed8;
  font-weight: 800;
}
.c4-stats-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}
.c4-stat-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  padding: 3px 8px;
  border-radius: 8px;
  font-weight: 700;
  color: #334155;
  white-space: nowrap;
}
.c4-stat-chip strong {
  color: #2563eb;
}
.c4-stat-chip.streak strong {
  color: #ea580c;
}
.c4-header-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
}

.c4-level-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.85);
  border-bottom: 1px solid #dbeafe;
  overflow-x: auto;
  flex-shrink: 0;
  scrollbar-width: none;
}
.c4-level-bar::-webkit-scrollbar { display: none; }

.c4-lv-btn {
  flex: 1 0 auto;
  min-width: 96px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  padding: 5px 9px;
  border-radius: 10px;
  border: 1.5px solid #e2e8f0;
  background: #ffffff;
  color: var(--c4-muted);
  cursor: pointer;
  transition: transform 0.14s ease, border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
  font-family: inherit;
  position: relative;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}
.c4-lv-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: var(--c4-text);
}
.c4-lv-btn.active {
  background: color-mix(in srgb, var(--lv-color, #2563eb) 10%, #ffffff);
  border-color: var(--lv-color, #2563eb);
  color: #0f172a;
  box-shadow: 0 3px 10px color-mix(in srgb, var(--lv-color, #2563eb) 22%, transparent);
  transform: translateY(-1px);
}
.c4-lv-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
}
.c4-lv-name {
  font-size: 10px;
  font-weight: 700;
  opacity: 0.88;
  white-space: nowrap;
}
.c4-lv-name-mobile {
  display: none;
}
.c4-lv-badge-check {
  color: #eab308;
  font-size: 12px;
  text-shadow: 0 1px 2px rgba(180, 83, 9, 0.25);
}

.c4-main {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 12px;
  padding: 8px 12px 10px;
  overflow: hidden;
}

.c4-board-col {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.c4-turn-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 520px;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 12px;
  background: #ffffff;
  border: 1.5px solid #dbeafe;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.06);
  font-size: 12px;
}
.c4-turn-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  color: #0f172a;
  white-space: nowrap;
}
.c4-turn-dot {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  flex-shrink: 0;
}
.c4-turn-dot.player {
  background: var(--c4-red);
  border: 1.5px solid #b91c1c;
  box-shadow: 0 2px 6px rgba(239, 68, 68, 0.45);
}
.c4-turn-dot.ai {
  background: var(--c4-yellow);
  border: 1.5px solid #ca8a04;
  box-shadow: 0 2px 6px rgba(250, 204, 21, 0.55);
  animation: c4-pulse 0.7s ease-in-out infinite alternate;
}
@keyframes c4-pulse {
  from { transform: scale(0.88); opacity: 0.78; }
  to { transform: scale(1.18); opacity: 1; }
}

.c4-mini-actions {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}
.c4-mini-btn {
  padding: 4px 9px;
  font-size: 11px;
  font-weight: 700;
  border-radius: 8px;
  border: 1.5px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
  transition: background 0.14s, border-color 0.14s, color 0.14s;
}
.c4-mini-btn:hover {
  background: #eff6ff;
  border-color: #60a5fa;
  color: #1d4ed8;
}
.c4-mini-btn.active {
  background: #2563eb;
  border-color: #1d4ed8;
  color: #ffffff;
}

.c4-canvas-wrap {
  position: relative;
  width: 100%;
  max-width: 520px;
  flex: 1 1 auto;
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.c4-canvas {
  display: block;
  touch-action: manipulation;
  cursor: pointer;
  border-radius: 16px;
}

.c4-scorebars {
  width: 100%;
  max-width: 520px;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  padding: 6px 8px;
  border-radius: 12px;
  background: #ffffff;
  border: 1.5px solid #dbeafe;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.06);
  flex-shrink: 0;
}
.c4-scorebars.hidden {
  display: none;
}
.c4-col-bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.c4-bar-track {
  width: 100%;
  height: 28px;
  background: #e2e8f0;
  border-radius: 6px;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
}
.c4-bar-fill {
  width: 100%;
  border-radius: 5px;
  transition: height 0.25s ease, background 0.25s ease;
}
.c4-bar-val {
  font-size: 9px;
  font-weight: 800;
  color: var(--c4-muted);
  white-space: nowrap;
}
.c4-bar-val.best {
  color: #b45309;
  font-weight: 900;
}

/* Side HUD Panel */
.c4-hud-panel {
  width: 248px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
}
.c4-card {
  background: #ffffff;
  border: 1.5px solid #dbeafe;
  box-shadow: 0 3px 12px rgba(37, 99, 235, 0.06);
  border-radius: 14px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.c4-card-title {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #1d4ed8;
  text-transform: uppercase;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.c4-hud-summary {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.c4-algo-name {
  font-size: 15px;
  font-weight: 900;
  color: #0f172a;
}
.c4-algo-desc {
  font-size: 11px;
  line-height: 1.45;
  color: var(--c4-muted);
}
.c4-metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.c4-metric-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 6px 8px;
}
.c4-metric-label {
  font-size: 10px;
  color: var(--c4-muted);
  font-weight: 700;
}
.c4-metric-val {
  font-size: 14px;
  font-weight: 900;
  color: #2563eb;
  font-variant-numeric: tabular-nums;
}
.c4-extra-info {
  font-size: 11px;
  color: #1e293b;
  font-weight: 600;
  background: #eff6ff;
  border-left: 3px solid #2563eb;
  padding: 5px 8px;
  border-radius: 6px;
}

.c4-badges-row {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}
.c4-badge-pill {
  flex: 1 0 42px;
  text-align: center;
  padding: 4px 4px;
  border-radius: 8px;
  font-size: 10px;
  font-weight: 800;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #94a3b8;
}
.c4-badge-pill.earned {
  background: #fef9c3;
  border-color: #facc15;
  color: #a16207;
  box-shadow: 0 2px 6px rgba(250, 204, 21, 0.25);
}

.c4-controls-hint {
  font-size: 11px;
  color: var(--c4-muted);
  line-height: 1.6;
}
.c4-kbd {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 5px;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  color: #0f172a;
  font-size: 10px;
  font-weight: 800;
}

/* Result Overlay */
.c4-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.48);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 20;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s ease;
}
.c4-overlay.visible {
  opacity: 1;
  pointer-events: auto;
}
.c4-modal {
  width: 100%;
  max-width: 390px;
  background: #ffffff;
  border: 2px solid #93c5fd;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.22);
  border-radius: 20px;
  padding: 22px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transform: scale(0.92);
  transition: transform 0.25s cubic-bezier(0.2, 0.9, 0.3, 1.15);
}
.c4-overlay.visible .c4-modal {
  transform: scale(1);
}
.c4-modal.lose {
  border-color: #fde047;
}
.c4-res-title {
  font-size: 28px;
  font-weight: 900;
  letter-spacing: 0.05em;
}
.c4-res-title.win {
  color: #ef4444;
}
.c4-res-title.lose {
  color: #ca8a04;
}
.c4-res-title.draw {
  color: #2563eb;
}
.c4-res-sub {
  font-size: 13px;
  font-weight: 600;
  color: var(--c4-muted);
}
.c4-res-points {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: #334155;
}
.c4-res-big-pt {
  font-size: 24px;
  font-weight: 900;
  color: #2563eb;
}
.c4-new-record {
  display: inline-block;
  margin: 0 auto;
  padding: 3px 11px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f97316, #ef4444);
  color: #fff;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.06em;
}
.c4-modal-btns {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.c4-btn {
  width: 100%;
  padding: 11px 14px;
  border-radius: 12px;
  border: none;
  font-family: inherit;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.12s ease, filter 0.12s ease;
}
.c4-btn:active {
  transform: scale(0.97);
}
.c4-btn-primary {
  background: linear-gradient(90deg, #2563eb, #0ea5e9);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.28);
}
.c4-btn-next {
  background: linear-gradient(90deg, #f97316, #ef4444);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.28);
}
.c4-btn-discord {
  background: #5865f2;
  color: #fff;
}
.c4-btn-ghost {
  background: #f1f5f9;
  color: #334155;
  border: 1px solid #cbd5e1;
}

/* Responsive: Tablet portrait */
@media (max-width: 780px) {
  .c4-main {
    flex-direction: column;
    padding: 6px 8px 10px;
    gap: 6px;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    justify-content: flex-start;
  }
  .c4-board-col {
    flex: 0 0 auto;
    justify-content: flex-start;
  }
  .c4-hud-panel {
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
    overflow: visible;
  }
  .c4-hud-panel .c4-card {
    flex: 1 1 220px;
    padding: 8px 10px;
  }
  .c4-controls-card {
    display: none;
  }
  .c4-canvas-wrap {
    flex: 0 0 auto;
    min-height: 0;
  }
}

/* Responsive: Smartphone (iPhone 16: 393x852 / ~660px browser height) */
@media (max-width: 640px) {
  .c4-root {
    min-height: 0;
  }
  .c4-header {
    padding: 4px 6px;
    gap: 4px;
    flex-wrap: nowrap;
    justify-content: space-between;
  }
  .c4-brand {
    display: none;
  }
  .c4-header-right {
    width: 100%;
    justify-content: space-between;
    gap: 4px;
  }
  .c4-stats-bar {
    gap: 4px;
    font-size: 10px;
  }
  .c4-stat-chip {
    padding: 2px 5px;
    border-radius: 6px;
    gap: 3px;
  }
  .c4-mini-actions {
    gap: 4px;
  }
  .c4-mini-btn {
    padding: 3px 6px;
    font-size: 10px;
    border-radius: 6px;
  }

  /* 5 equal buttons visible at once without horizontal scroll */
  .c4-level-bar {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 4px;
    padding: 4px 6px;
    overflow: visible;
  }
  .c4-lv-btn {
    min-width: 0;
    padding: 4px 2px;
    border-radius: 8px;
    align-items: center;
    text-align: center;
    gap: 1px;
  }
  .c4-lv-top {
    justify-content: center;
    gap: 2px;
    font-size: 10px;
  }
  .c4-lv-tier {
    display: none;
  }
  .c4-lv-name-desktop {
    display: none;
  }
  .c4-lv-name-mobile {
    display: block;
    font-size: 9px;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .c4-lv-badge-check {
    font-size: 10px;
  }

  .c4-main {
    padding: 4px 6px 12px;
    gap: 5px;
  }
  .c4-board-col {
    gap: 4px;
  }
  .c4-turn-banner {
    padding: 3px 8px;
    border-radius: 8px;
    font-size: 11px;
  }
  .c4-turn-dot {
    width: 9px;
    height: 9px;
  }
  .c4-turn-color-note {
    display: none;
  }

  .c4-scorebars {
    padding: 3px 6px;
    gap: 3px;
    border-radius: 8px;
  }
  .c4-bar-track {
    height: 16px;
  }
  .c4-bar-val {
    font-size: 8px;
  }

  /* Compact 1-row AI HUD in first view; details & badges scroll below */
  .c4-hud-panel {
    flex-direction: column;
    gap: 6px;
  }
  .c4-hud-panel .c4-card {
    flex: none;
    padding: 6px 8px;
    border-radius: 10px;
    gap: 5px;
  }
  .c4-hud-title {
    display: none;
  }
  .c4-hud-summary {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  .c4-algo-name {
    font-size: 12px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .c4-metrics-grid {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }
  .c4-metric-box {
    display: flex;
    align-items: baseline;
    gap: 3px;
    padding: 2px 6px;
    border-radius: 6px;
  }
  .c4-metric-label {
    font-size: 9px;
    white-space: nowrap;
  }
  .c4-metric-val {
    font-size: 11px;
    white-space: nowrap;
  }
  .c4-algo-desc {
    font-size: 10px;
  }
  .c4-extra-info {
    font-size: 10px;
    padding: 3px 6px;
  }
}
`;
  document.head.appendChild(style);
}

// ============================================================================
// Main Mount Function
// ============================================================================
export function mount(container, ctx = {}) {
  ensureStyles();

  const sound = {
    play: (name) => {
      try {
        ctx.sound && ctx.sound.play && ctx.sound.play(name);
      } catch (_) {}
    },
  };

  const seasonKey = getSafeSeasonKey(ctx);
  let seasonData = loadSeasonData(seasonKey);

  // Sync monthly best from ctx.score if higher
  try {
    const portalBest = ctx.score && ctx.score.getBest ? ctx.score.getBest('connect4-ai') : 0;
    if (portalBest > seasonData.seasonPoints) {
      seasonData.seasonPoints = portalBest;
      saveSeasonData(seasonKey, seasonData);
    }
  } catch (_) {}

  // Game State
  let destroyed = false;
  let searchToken = 0;
  let currentLevel = 1;
  let playerStarts = true;
  let board = new Uint8Array(ROWS * COLS);
  let turn = PLAYER;
  let phase = 'playing'; // 'playing' | 'animating' | 'ai-thinking' | 'gameover'
  let selectedCol = 3;
  let movesPlayed = 0;
  let lastMove = null; // { r, c, player }
  let winCells = null; // [[r,c], ...]
  let winner = 0; // 0=draw, 1=PLAYER, 2=AI
  let showScoreBars = true;
  let lastHud = {
    algoName: AI_LEVELS[0].name,
    desc: AI_LEVELS[0].desc,
    timeMs: 0,
    nodes: 0,
    metricLabel: '探索ノード数',
    extraInfo: 'あなたの番です。列を選んでドロップ！',
    scores: new Array(COLS).fill(null),
    scoreMode: 'eval',
    bestCol: -1,
  };
  let lastResultInfo = null;

  // Animation & Juice State
  let fallingDisc = null; // { col, targetRow, player, y, vy, bounced, onLand }
  let particles = [];
  let shockwaves = [];
  let shakeTime = 0;
  let shakeMag = 0;
  let glowPhase = 0;
  let rafId = 0;
  let lastFrameTime = performance.now();
  const activeTimers = new Set();

  function scheduleTimer(fn, ms) {
    const id = setTimeout(() => {
      activeTimers.delete(id);
      if (!destroyed) fn();
    }, ms);
    activeTimers.add(id);
    return id;
  }

  // Build DOM
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'c4-root';
  root.innerHTML = `
    <div class="c4-header">
      <div class="c4-brand">
        <span class="c4-title">🔴 4目並べ AI道場</span>
        <span class="c4-season-pill">${seasonKey}</span>
      </div>
      <div class="c4-header-right">
        <div class="c4-stats-bar">
          <div class="c4-stat-chip">BEST <strong data-el="best-score">${seasonData.seasonPoints.toLocaleString()}</strong></div>
          <div class="c4-stat-chip streak">連勝 <strong data-el="streak">${seasonData.streak}</strong></div>
        </div>
        <div class="c4-mini-actions">
          <button type="button" class="c4-mini-btn" data-el="order-btn" title="先攻・後攻を切替">先攻</button>
          <button type="button" class="c4-mini-btn active" data-el="bar-toggle">評価 ON</button>
          <button type="button" class="c4-mini-btn" data-el="reset-btn">リセット</button>
        </div>
      </div>
    </div>

    <div class="c4-level-bar" data-el="level-bar"></div>

    <div class="c4-main">
      <div class="c4-board-col">
        <div class="c4-turn-banner">
          <div class="c4-turn-status">
            <span class="c4-turn-dot player" data-el="turn-dot"></span>
            <span data-el="turn-text">あなたの番<span class="c4-turn-color-note">（あか）</span></span>
          </div>
          <span data-el="hud-status-mini" style="font-size:10px;font-weight:800;color:#16a34a;white-space:nowrap;">READY</span>
        </div>

        <div class="c4-canvas-wrap" data-el="canvas-wrap">
          <canvas class="c4-canvas" data-el="canvas"></canvas>
        </div>

        <div class="c4-scorebars" data-el="scorebars"></div>
      </div>

      <aside class="c4-hud-panel">
        <div class="c4-card c4-hud-card">
          <div class="c4-card-title c4-hud-title">
            <span>AI 思考可視化 HUD</span>
            <span data-el="hud-status" style="color:#16a34a;">READY</span>
          </div>
          <div class="c4-hud-summary">
            <div class="c4-algo-name" data-el="hud-algo">${AI_LEVELS[0].name}</div>
            <div class="c4-metrics-grid">
              <div class="c4-metric-box">
                <div class="c4-metric-label">時間</div>
                <div class="c4-metric-val" data-el="hud-time">- ms</div>
              </div>
              <div class="c4-metric-box">
                <div class="c4-metric-label" data-el="hud-metric-label">ノード</div>
                <div class="c4-metric-val" data-el="hud-nodes">-</div>
              </div>
            </div>
          </div>
          <div class="c4-algo-desc" data-el="hud-desc">${AI_LEVELS[0].desc}</div>
          <div class="c4-extra-info" data-el="hud-extra">あなたの番です。列を選んでドロップ！</div>
        </div>

        <div class="c4-card">
          <div class="c4-card-title">
            <span>今月の撃破バッジ</span>
            <span data-el="badge-count">${seasonData.badges.length} / 5</span>
          </div>
          <div class="c4-badges-row" data-el="badges-row"></div>
        </div>

        <div class="c4-card c4-controls-card">
          <div class="c4-card-title"><span>操作ガイド</span></div>
          <div class="c4-controls-hint" data-el="controls-hint">
            ・タップ / クリック：列にドロップ<br>
            ・<span class="c4-kbd">←</span><span class="c4-kbd">→</span> / <span class="c4-kbd">A</span><span class="c4-kbd">D</span>：列を選択<br>
            ・<span class="c4-kbd">Space</span> / <span class="c4-kbd">Enter</span> / <span class="c4-kbd">↓</span>：ドロップ
          </div>
        </div>
      </aside>
    </div>

    <div class="c4-overlay" data-el="overlay">
      <div class="c4-modal" data-el="modal">
        <div class="c4-res-title" data-el="res-title">VICTORY!</div>
        <div class="c4-res-sub" data-el="res-sub"></div>
        <div class="c4-res-points" data-el="res-points"></div>
        <div class="c4-modal-btns">
          <button type="button" class="c4-btn c4-btn-primary" data-el="rematch-btn">もう1戦</button>
          <button type="button" class="c4-btn c4-btn-next" data-el="next-lv-btn" style="display:none;">次のAIレベルに挑戦！</button>
          <button type="button" class="c4-btn c4-btn-discord" data-el="copy-btn">📋 Discord用結果コピー</button>
          <button type="button" class="c4-btn c4-btn-ghost" data-el="close-modal-btn">盤面を見る</button>
        </div>
      </div>
    </div>
  `;
  container.appendChild(root);

  const $ = (sel) => root.querySelector(`[data-el="${sel}"]`);
  const levelBarEl = $('level-bar');
  const bestScoreEl = $('best-score');
  const streakEl = $('streak');
  const turnDotEl = $('turn-dot');
  const turnTextEl = $('turn-text');
  const orderBtn = $('order-btn');
  const barToggleBtn = $('bar-toggle');
  const resetBtn = $('reset-btn');
  const canvasWrap = $('canvas-wrap');
  const canvas = $('canvas');
  const scorebarsEl = $('scorebars');
  const hudStatusEl = $('hud-status');
  const hudStatusMiniEl = $('hud-status-mini');
  const hudAlgoEl = $('hud-algo');
  const hudDescEl = $('hud-desc');
  const hudTimeEl = $('hud-time');
  const hudMetricLabelEl = $('hud-metric-label');
  const hudNodesEl = $('hud-nodes');
  const hudExtraEl = $('hud-extra');
  const badgeCountEl = $('badge-count');
  const badgesRowEl = $('badges-row');
  const controlsHintEl = $('controls-hint');
  const overlayEl = $('overlay');
  const modalEl = $('modal');
  const resTitleEl = $('res-title');
  const resSubEl = $('res-sub');
  const resPointsEl = $('res-points');
  const rematchBtn = $('rematch-btn');
  const nextLvBtn = $('next-lv-btn');
  const copyBtn = $('copy-btn');
  const closeModalBtn = $('close-modal-btn');

  const g = canvas.getContext('2d');

  // Canvas Layout Metrics
  let cssW = 420;
  let cssH = 400;
  let cellSize = 54;
  let boardX = 10;
  let boardY = 56;
  let boardW = cellSize * COLS;
  let boardH = cellSize * ROWS;

  function resizeCanvas() {
    const isNarrow = window.innerWidth <= 780;
    const isMobile = window.innerWidth <= 640;
    const rect = canvasWrap.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    const availW = Math.max(240, rect.width || (rootRect.width - 12) || window.innerWidth - 16);

    const previewRatio = isMobile ? 0.86 : 1.05;
    let availH;
    if (isNarrow) {
      const rootH = rootRect.height > 200 ? rootRect.height : window.innerHeight;
      const reservedH = (isMobile ? 152 : 180) + (showScoreBars ? 38 : 0);
      availH = Math.max(230, rootH - reservedH);
    } else {
      availH = Math.max(220, rect.height);
    }

    const padW = isMobile ? 12 : 16;
    const padH = isMobile ? 10 : 16;
    const cellFromW = Math.floor((availW - padW) / COLS);
    const cellFromH = Math.floor((availH - padH) / (ROWS + previewRatio));
    cellSize = Math.max(30, Math.min(68, cellFromW, cellFromH));
    boardW = cellSize * COLS;
    boardH = cellSize * ROWS;
    boardX = Math.floor(padW / 2);
    boardY = Math.round(cellSize * (previewRatio - 0.03));
    cssW = boardW + padW;
    cssH = boardH + boardY + 8;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ============================================================================
  // UI Rendering Helpers
  // ============================================================================
  function renderLevelButtons() {
    levelBarEl.innerHTML = '';
    AI_LEVELS.forEach((lv) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'c4-lv-btn' + (lv.level === currentLevel ? ' active' : '');
      btn.style.setProperty('--lv-color', lv.color);
      const earned = seasonData.badges.includes(lv.level);
      btn.innerHTML = `
        <div class="c4-lv-top">
          <span style="color:${lv.color};">Lv.${lv.level}<span class="c4-lv-tier"> ${lv.badge}</span></span>
          ${earned ? '<span class="c4-lv-badge-check" title="今月撃破済み">★</span>' : ''}
        </div>
        <div class="c4-lv-name c4-lv-name-desktop">${lv.shortName}</div>
        <div class="c4-lv-name c4-lv-name-mobile">${lv.mobileName}</div>
      `;
      btn.addEventListener('click', () => {
        if (currentLevel === lv.level && phase !== 'gameover') return;
        sound.play('click');
        currentLevel = lv.level;
        renderLevelButtons();
        startNewGame();
      });
      levelBarEl.appendChild(btn);
    });
  }

  function renderBadges() {
    badgeCountEl.textContent = `${seasonData.badges.length} / 5`;
    badgesRowEl.innerHTML = '';
    AI_LEVELS.forEach((lv) => {
      const pill = document.createElement('div');
      const earned = seasonData.badges.includes(lv.level);
      pill.className = 'c4-badge-pill' + (earned ? ' earned' : '');
      pill.textContent = earned ? `★Lv.${lv.level}` : `Lv.${lv.level}`;
      pill.title = `${lv.name} (${lv.jpName})`;
      badgesRowEl.appendChild(pill);
    });
  }

  function renderStats() {
    bestScoreEl.textContent = seasonData.seasonPoints.toLocaleString();
    streakEl.textContent = String(seasonData.streak);
  }

  function renderHud(thinking = false) {
    const lvInfo = AI_LEVELS[currentLevel - 1];
    hudAlgoEl.textContent = lvInfo.name;
    hudAlgoEl.style.color = lvInfo.color;
    hudDescEl.textContent = lvInfo.desc;
    const statusText = thinking ? 'THINKING...' : 'READY';
    const statusColor = thinking ? '#ea580c' : '#16a34a';
    hudStatusEl.textContent = statusText;
    hudStatusEl.style.color = statusColor;
    if (hudStatusMiniEl) {
      hudStatusMiniEl.textContent = statusText;
      hudStatusMiniEl.style.color = statusColor;
    }
    hudTimeEl.textContent = lastHud.timeMs > 0 ? `${lastHud.timeMs}ms` : '- ms';
    hudMetricLabelEl.textContent = lastHud.metricLabel === 'シミュレーション回数' ? '試行' : 'ノード';
    hudNodesEl.textContent = lastHud.nodes > 0 ? lastHud.nodes.toLocaleString() : '-';
    hudExtraEl.textContent = lastHud.extraInfo;
  }

  function renderScoreBars() {
    scorebarsEl.classList.toggle('hidden', !showScoreBars);
    barToggleBtn.classList.toggle('active', showScoreBars);
    barToggleBtn.textContent = showScoreBars ? '評価 ON' : '評価 OFF';

    const scores = lastHud.scores;
    const mode = lastHud.scoreMode;

    // Normalize eval scores for visual height
    let minS = Infinity;
    let maxS = -Infinity;
    if (mode === 'eval') {
      for (let c = 0; c < COLS; c++) {
        const s = scores[c];
        if (s !== null && Math.abs(s) < 50000) {
          if (s < minS) minS = s;
          if (s > maxS) maxS = s;
        }
      }
      if (!isFinite(minS)) {
        minS = -50;
        maxS = 50;
      }
      if (maxS === minS) {
        minS -= 10;
        maxS += 10;
      }
    }

    scorebarsEl.innerHTML = '';
    for (let c = 0; c < COLS; c++) {
      const s = scores[c];
      const item = document.createElement('div');
      item.className = 'c4-col-bar-item';
      let pct = 8;
      let color = '#cbd5e1';
      let label = '-';

      if (s === null) {
        label = board[c] !== EMPTY ? 'FULL' : '-';
        pct = 0;
      } else if (mode === 'winrate') {
        pct = Math.max(8, Math.min(100, s));
        label = `${s}%`;
        color = c === lastHud.bestCol ? '#f59e0b' : s >= 55 ? '#10b981' : '#3b82f6';
      } else {
        if (s >= 50000) {
          pct = 100;
          label = 'WIN';
          color = '#f59e0b';
        } else if (s <= -50000) {
          pct = 10;
          label = 'LOSE';
          color = '#ef4444';
        } else {
          pct = Math.max(10, Math.min(95, Math.round(((s - minS) / (maxS - minS)) * 85 + 10)));
          label = (s > 0 ? '+' : '') + Math.round(s);
          color = c === lastHud.bestCol ? '#f59e0b' : s >= 0 ? '#10b981' : '#94a3b8';
        }
      }

      item.innerHTML = `
        <div class="c4-bar-track">
          <div class="c4-bar-fill" style="height:${pct}%;background:${color};"></div>
        </div>
        <div class="c4-bar-val ${c === lastHud.bestCol ? 'best' : ''}">${label}</div>
      `;
      scorebarsEl.appendChild(item);
    }
  }

  function updateTurnBanner() {
    if (phase === 'gameover') {
      turnDotEl.className = 'c4-turn-dot ' + (winner === PLAYER ? 'player' : 'ai');
      turnTextEl.textContent =
        winner === PLAYER ? '🎉 あなたの勝利！' : winner === AI ? '🤖 AIの勝利！' : '⚡ 引き分け！';
    } else if (turn === PLAYER) {
      turnDotEl.className = 'c4-turn-dot player';
      turnTextEl.innerHTML = 'あなたの番<span class="c4-turn-color-note">（あか）</span>';
    } else {
      turnDotEl.className = 'c4-turn-dot ai';
      turnTextEl.textContent = `${AI_LEVELS[currentLevel - 1].mobileName} 思考中...`;
    }
    orderBtn.textContent = playerStarts ? '先攻' : '後攻';
    orderBtn.classList.toggle('active', playerStarts);
  }

  // ============================================================================
  // Particles & Juice
  // ============================================================================
  function spawnLandingBurst(col, row, color) {
    const cx = boardX + (col + 0.5) * cellSize;
    const cy = boardY + (row + 0.5) * cellSize;
    shockwaves.push({ x: cx, y: cy, r: cellSize * 0.25, maxR: cellSize * 0.95, alpha: 0.9, color });
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      const spd = 45 + Math.random() * 90;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 2 + Math.random() * 2.5,
        alpha: 1,
        life: 0.38 + Math.random() * 0.2,
        maxLife: 0.58,
        color,
      });
    }
  }

  function spawnWinFireworks(cells, color) {
    cells.forEach(([r, c]) => {
      const cx = boardX + (c + 0.5) * cellSize;
      const cy = boardY + (r + 0.5) * cellSize;
      shockwaves.push({ x: cx, y: cy, r: cellSize * 0.2, maxR: cellSize * 1.4, alpha: 1, color });
      for (let i = 0; i < 20; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 170;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          size: 2.5 + Math.random() * 3.5,
          alpha: 1,
          life: 0.7 + Math.random() * 0.5,
          maxLife: 1.2,
          color: i % 3 === 0 ? '#fde047' : color,
        });
      }
    });
    shakeTime = 0.28;
    shakeMag = 6;
  }

  // ============================================================================
  // Game Flow
  // ============================================================================
  function startNewGame() {
    searchToken++;
    board = new Uint8Array(ROWS * COLS);
    movesPlayed = 0;
    lastMove = null;
    winCells = null;
    winner = 0;
    fallingDisc = null;
    particles = [];
    shockwaves = [];
    selectedCol = 3;
    overlayEl.classList.remove('visible');

    const lv = AI_LEVELS[currentLevel - 1];
    lastHud = {
      algoName: lv.name,
      desc: lv.desc,
      timeMs: 0,
      nodes: 0,
      metricLabel: currentLevel === 5 ? 'シミュレーション回数' : '探索ノード数',
      extraInfo: playerStarts ? 'あなたの番です。列を選んでドロップ！' : 'AIの先攻でスタート！',
      scores: new Array(COLS).fill(null),
      scoreMode: currentLevel === 5 ? 'winrate' : 'eval',
      bestCol: -1,
    };

    if (playerStarts) {
      turn = PLAYER;
      phase = 'playing';
    } else {
      turn = AI;
      phase = 'ai-thinking';
    }

    updateTurnBanner();
    renderHud(turn === AI);
    renderScoreBars();

    if (!playerStarts) {
      triggerAIMove();
    }
  }

  function dropDisc(col, player, onComplete) {
    const targetRow = getDropRow(board, col);
    if (targetRow === -1) return false;

    phase = 'animating';
    sound.play('drop');
    fallingDisc = {
      col,
      targetRow,
      player,
      y: boardY - cellSize * 0.55,
      vy: 110,
      bounced: false,
      onLand: () => {
        board[targetRow * COLS + col] = player;
        movesPlayed++;
        lastMove = { r: targetRow, c: col, player };
        sound.play('hit');
        spawnLandingBurst(col, targetRow, player === PLAYER ? '#ef4444' : '#eab308');
        onComplete(targetRow, col);
      },
    };
    return true;
  }

  function handlePlayerDrop(col) {
    if (phase !== 'playing' || turn !== PLAYER) return;
    if (col < 0 || col >= COLS) return;
    if (getDropRow(board, col) === -1) return;

    selectedCol = col;
    dropDisc(col, PLAYER, (r, c) => {
      if (checkWinAt(board, r, c, PLAYER)) {
        finishGame(PLAYER);
      } else if (isBoardFull(board)) {
        finishGame(0);
      } else {
        turn = AI;
        phase = 'ai-thinking';
        updateTurnBanner();
        renderHud(true);
        triggerAIMove();
      }
    });
  }

  async function triggerAIMove() {
    const token = ++searchToken;
    const isCancelled = () => destroyed || token !== searchToken;

    // Small natural pause so the player sees their disc land cleanly
    const startDelay = performance.now();
    const res = await computeAIMove(board, currentLevel, isCancelled);
    if (isCancelled() || !res) return;

    const elapsed = performance.now() - startDelay;
    const minWait = 210;
    if (elapsed < minWait) {
      await new Promise((r) => scheduleTimer(r, minWait - elapsed));
    }
    if (isCancelled()) return;

    lastHud = {
      algoName: AI_LEVELS[currentLevel - 1].name,
      desc: AI_LEVELS[currentLevel - 1].desc,
      timeMs: res.timeMs,
      nodes: res.nodes,
      metricLabel: res.metricLabel,
      extraInfo: res.extraInfo,
      scores: res.scores,
      scoreMode: res.scoreMode,
      bestCol: res.col,
    };
    renderHud(false);
    renderScoreBars();

    dropDisc(res.col, AI, (r, c) => {
      if (checkWinAt(board, r, c, AI)) {
        finishGame(AI);
      } else if (isBoardFull(board)) {
        finishGame(0);
      } else {
        turn = PLAYER;
        phase = 'playing';
        updateTurnBanner();
      }
    });
  }

  function finishGame(winPlayer) {
    phase = 'gameover';
    winner = winPlayer;
    const lv = AI_LEVELS[currentLevel - 1];

    let earnedPts = 0;
    let newBadge = false;
    let isNewRecord = false;
    let rank = 'C';

    if (winPlayer === PLAYER) {
      winCells = findWinCells(board, PLAYER);
      if (winCells) spawnWinFireworks(winCells, '#ef4444');
      sound.play('win');
      scheduleTimer(() => sound.play('fanfare'), 240);

      seasonData.wins++;
      seasonData.streak++;
      if (seasonData.streak > seasonData.maxStreak) seasonData.maxStreak = seasonData.streak;

      const speedBonus = Math.max(0, (42 - movesPlayed) * 10);
      const streakBonus = Math.max(0, (seasonData.streak - 1) * 50);
      earnedPts = lv.basePoints + speedBonus + streakBonus;
      seasonData.seasonPoints += earnedPts;

      if (!seasonData.badges.includes(currentLevel)) {
        seasonData.badges.push(currentLevel);
        seasonData.badges.sort((a, b) => a - b);
        newBadge = true;
        scheduleTimer(() => sound.play('powerup'), 520);
      }

      rank = currentLevel >= 5 ? 'S+' : currentLevel === 4 ? 'S' : currentLevel === 3 ? 'A' : 'B';
    } else if (winPlayer === AI) {
      winCells = findWinCells(board, AI);
      if (winCells) spawnWinFireworks(winCells, '#eab308');
      sound.play('lose');
      seasonData.losses++;
      seasonData.streak = 0;
      rank = 'C';
    } else {
      sound.play('click');
      seasonData.draws++;
      if (currentLevel >= 3) {
        earnedPts = currentLevel * 40;
        seasonData.seasonPoints += earnedPts;
      }
      rank = currentLevel >= 4 ? 'A' : 'B';
    }

    saveSeasonData(seasonKey, seasonData);

    // Submit monthly score to HackerGames portal
    try {
      if (ctx.score && typeof ctx.score.submit === 'function' && seasonData.seasonPoints > 0) {
        const sub = ctx.score.submit('connect4-ai', seasonData.seasonPoints);
        if (sub && sub.isNewRecord) isNewRecord = true;
      }
    } catch (_) {}

    renderStats();
    renderBadges();
    renderLevelButtons();
    updateTurnBanner();

    lastResultInfo = {
      winPlayer,
      lv,
      earnedPts,
      newBadge,
      isNewRecord,
      rank,
      movesPlayed,
    };

    // Show result modal after letting win fireworks shine briefly
    scheduleTimer(() => showResultModal(lastResultInfo), 720);
  }

  function showResultModal(info) {
    modalEl.classList.toggle('lose', info.winPlayer === AI);
    resTitleEl.className =
      'c4-res-title ' + (info.winPlayer === PLAYER ? 'win' : info.winPlayer === AI ? 'lose' : 'draw');
    resTitleEl.textContent =
      info.winPlayer === PLAYER ? 'VICTORY!' : info.winPlayer === AI ? 'DEFEAT...' : 'DRAW!';
    resSubEl.textContent = `対戦相手: ${info.lv.name}（${info.lv.jpName}） / ${info.movesPlayed}手`;

    const badgeNote = info.newBadge
      ? `<div style="color:#d97706;font-weight:800;">★ Lv.${info.lv.level} 撃破バッジ獲得！</div>`
      : '';
    const recordNote = info.isNewRecord ? `<div class="c4-new-record">NEW MONTHLY RECORD!</div>` : '';

    if (info.winPlayer === PLAYER) {
      resPointsEl.innerHTML = `
        ${recordNote}
        <div class="c4-res-big-pt">+${info.earnedPts.toLocaleString()} PT</div>
        <div style="color:#475569;font-size:12px;">
          今月トータル: <strong style="color:#2563eb;">${seasonData.seasonPoints.toLocaleString()} PT</strong> / ${seasonData.streak}連勝中
        </div>
        ${badgeNote}
      `;
    } else if (info.winPlayer === 0) {
      resPointsEl.innerHTML = `
        <div class="c4-res-big-pt">+${info.earnedPts.toLocaleString()} PT</div>
        <div style="color:#475569;font-size:12px;">接戦の引き分け！ 今月トータル: ${seasonData.seasonPoints.toLocaleString()} PT</div>
      `;
    } else {
      resPointsEl.innerHTML = `
        <div style="color:#b45309;font-weight:800;">AIの読みが上回った…！</div>
        <div style="color:#475569;font-size:12px;">評価バーを見てAIの狙いを分析してみよう！</div>
      `;
    }

    nextLvBtn.style.display = info.winPlayer === PLAYER && currentLevel < 5 ? 'block' : 'none';
    copyBtn.textContent = '📋 Discord用結果コピー';
    overlayEl.classList.add('visible');
  }

  // ============================================================================
  // Canvas Rendering Loop (60fps)
  // ============================================================================
  function drawDisc(cx, cy, radius, player, isWinning = false) {
    const isPl = player === PLAYER;
    const base = isPl ? '#ef4444' : '#facc15';
    const dark = isPl ? '#b91c1c' : '#ca8a04';
    const light = isPl ? '#fca5a5' : '#fef08a';

    g.save();
    if (isWinning) {
      const pulse = 10 + Math.sin(glowPhase * 8) * 6;
      g.shadowColor = isPl ? 'rgba(239, 68, 68, 0.8)' : 'rgba(234, 179, 8, 0.9)';
      g.shadowBlur = pulse;
    } else {
      g.shadowColor = 'rgba(15, 23, 42, 0.28)';
      g.shadowBlur = 4;
      g.shadowOffsetY = 2;
    }

    const grad = g.createRadialGradient(
      cx - radius * 0.3,
      cy - radius * 0.32,
      radius * 0.08,
      cx,
      cy,
      radius
    );
    grad.addColorStop(0, light);
    grad.addColorStop(0.55, base);
    grad.addColorStop(1, dark);

    g.beginPath();
    g.arc(cx, cy, radius, 0, Math.PI * 2);
    g.fillStyle = grad;
    g.fill();

    // Inner board-game disc ridge
    g.shadowBlur = 0;
    g.shadowOffsetY = 0;
    g.beginPath();
    g.arc(cx, cy, radius * 0.72, 0, Math.PI * 2);
    g.strokeStyle = isWinning ? '#ffffff' : isPl ? 'rgba(255,255,255,0.55)' : 'rgba(161,98,7,0.35)';
    g.lineWidth = isWinning ? 2.5 : 1.8;
    g.stroke();

    // Crisp gloss highlight
    g.beginPath();
    g.arc(cx - radius * 0.28, cy - radius * 0.28, radius * 0.16, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.55)';
    g.fill();
    g.restore();
  }

  function renderFrame(now) {
    if (destroyed) return;
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    glowPhase += dt;

    // Update falling disc physics (tuned so passing through each hole is clearly visible)
    if (fallingDisc) {
      const targetY = boardY + (fallingDisc.targetRow + 0.5) * cellSize;
      fallingDisc.vy += 1750 * dt;
      fallingDisc.y += fallingDisc.vy * dt;
      if (fallingDisc.y >= targetY) {
        fallingDisc.y = targetY;
        if (!fallingDisc.bounced && fallingDisc.vy > 320) {
          fallingDisc.vy = -fallingDisc.vy * 0.24;
          fallingDisc.bounced = true;
        } else {
          const cb = fallingDisc.onLand;
          fallingDisc = null;
          cb();
        }
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
    }

    // Update shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.r += (s.maxR - s.r) * Math.min(1, dt * 11);
      s.alpha -= dt * 2.4;
      if (s.alpha <= 0) shockwaves.splice(i, 1);
    }

    // Update shake
    let sx = 0;
    let sy = 0;
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      const m = shakeMag * (shakeTime / 0.28);
      sx = (Math.random() - 0.5) * m * 2;
      sy = (Math.random() - 0.5) * m * 2;
    }

    // Clear canvas
    g.clearRect(0, 0, cssW, cssH);
    g.save();
    g.translate(sx, sy);

    // Highlight selected column beam when player can move
    if (phase === 'playing' && turn === PLAYER && selectedCol >= 0 && selectedCol < COLS) {
      const colX = boardX + selectedCol * cellSize;
      const beamGrad = g.createLinearGradient(0, 0, 0, boardY + boardH);
      beamGrad.addColorStop(0, 'rgba(37, 99, 235, 0.16)');
      beamGrad.addColorStop(1, 'rgba(37, 99, 235, 0.04)');
      g.fillStyle = beamGrad;
      g.fillRect(colX + 2, 4, cellSize - 4, boardY + boardH - 4);

      // Floating preview disc
      if (getDropRow(board, selectedCol) !== -1) {
        const hoverY = boardY - cellSize * 0.52 + Math.sin(glowPhase * 5) * 3;
        g.save();
        g.globalAlpha = 0.92;
        drawDisc(colX + cellSize * 0.5, hoverY, cellSize * 0.38, PLAYER, false);
        g.restore();
      }
    }

    const discR = cellSize * 0.4;
    const rad = 14;
    const winSet = new Set(winCells ? winCells.map(([r, c]) => r * COLS + c) : []);

    // 1. Backplate behind all holes (so empty holes look recessed without hiding the falling disc)
    g.save();
    g.fillStyle = '#e8f1ff';
    g.beginPath();
    g.roundRect ? g.roundRect(boardX + 2, boardY + 2, boardW - 4, boardH - 4, rad - 2) : g.rect(boardX + 2, boardY + 2, boardW - 4, boardH - 4);
    g.fill();
    g.restore();

    // 2. Placed discs & falling disc (drawn behind the perforated blue front board so it visibly passes through every hole!)
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const v = board[r * COLS + c];
        if (v !== EMPTY) {
          const cx = boardX + (c + 0.5) * cellSize;
          const cy = boardY + (r + 0.5) * cellSize;
          drawDisc(cx, cy, discR - 0.5, v, winSet.has(r * COLS + c));
        }
      }
    }
    if (fallingDisc) {
      const fx = boardX + (fallingDisc.col + 0.5) * cellSize;
      drawDisc(fx, fallingDisc.y, discR - 0.5, fallingDisc.player, false);
    }

    // 3. Front board body with circular cutouts using even-odd path
    g.save();
    g.shadowColor = 'rgba(30, 64, 175, 0.25)';
    g.shadowBlur = 16;
    g.shadowOffsetY = 6;
    g.beginPath();
    g.moveTo(boardX + rad, boardY);
    g.lineTo(boardX + boardW - rad, boardY);
    g.quadraticCurveTo(boardX + boardW, boardY, boardX + boardW, boardY + rad);
    g.lineTo(boardX + boardW, boardY + boardH - rad);
    g.quadraticCurveTo(boardX + boardW, boardY + boardH, boardX + boardW - rad, boardY + boardH);
    g.lineTo(boardX + rad, boardY + boardH);
    g.quadraticCurveTo(boardX, boardY + boardH, boardX, boardY + boardH - rad);
    g.lineTo(boardX, boardY + rad);
    g.quadraticCurveTo(boardX, boardY, boardX + rad, boardY);
    g.closePath();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cx = boardX + (c + 0.5) * cellSize;
        const cy = boardY + (r + 0.5) * cellSize;
        g.moveTo(cx + discR, cy);
        g.arc(cx, cy, discR, 0, Math.PI * 2, true);
      }
    }

    const boardGrad = g.createLinearGradient(boardX, boardY, boardX, boardY + boardH);
    boardGrad.addColorStop(0, '#3b82f6');
    boardGrad.addColorStop(0.5, '#2563eb');
    boardGrad.addColorStop(1, '#1d4ed8');
    g.fillStyle = boardGrad;
    g.fill('evenodd');

    // Outer crisp border of board
    g.shadowBlur = 0;
    g.shadowOffsetY = 0;
    g.strokeStyle = '#1e40af';
    g.lineWidth = 2.5;
    g.beginPath();
    g.roundRect ? g.roundRect(boardX, boardY, boardW, boardH, rad) : g.rect(boardX, boardY, boardW, boardH);
    g.stroke();

    // Subtle hole rims (stroke only, never opaque fill!)
    g.strokeStyle = 'rgba(29, 78, 216, 0.75)';
    g.lineWidth = 1.6;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cx = boardX + (c + 0.5) * cellSize;
        const cy = boardY + (r + 0.5) * cellSize;
        g.beginPath();
        g.arc(cx, cy, discR, 0, Math.PI * 2);
        g.stroke();
      }
    }
    g.restore();

    // Last move indicator ring
    if (lastMove && !winCells) {
      const lx = boardX + (lastMove.c + 0.5) * cellSize;
      const ly = boardY + (lastMove.r + 0.5) * cellSize;
      g.save();
      g.beginPath();
      g.arc(lx, ly, discR * 0.25, 0, Math.PI * 2);
      g.fillStyle = '#ffffff';
      g.strokeStyle = 'rgba(15, 23, 42, 0.35)';
      g.lineWidth = 1.5;
      g.fill();
      g.stroke();
      g.restore();
    }

    // Winning 4-in-a-row highlight beam
    if (winCells && winCells.length >= 4) {
      const first = winCells[0];
      const last = winCells[winCells.length - 1];
      const x1 = boardX + (first[1] + 0.5) * cellSize;
      const y1 = boardY + (first[0] + 0.5) * cellSize;
      const x2 = boardX + (last[1] + 0.5) * cellSize;
      const y2 = boardY + (last[0] + 0.5) * cellSize;
      const winColor = winner === PLAYER ? '#b91c1c' : '#a16207';

      g.save();
      g.lineCap = 'round';
      g.strokeStyle = winColor;
      g.shadowColor = 'rgba(255, 255, 255, 0.9)';
      g.shadowBlur = 14 + Math.sin(glowPhase * 10) * 5;
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();

      g.strokeStyle = '#ffffff';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
      g.restore();
    }

    // Shockwaves
    for (let i = 0; i < shockwaves.length; i++) {
      const s = shockwaves[i];
      g.save();
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.strokeStyle = s.color;
      g.globalAlpha = Math.max(0, s.alpha);
      g.lineWidth = 2.5;
      g.stroke();
      g.restore();
    }

    // Particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      g.save();
      g.globalAlpha = p.alpha;
      g.fillStyle = p.color;
      g.shadowColor = p.color;
      g.shadowBlur = 6;
      g.beginPath();
      g.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    g.restore();
    rafId = requestAnimationFrame(renderFrame);
  }

  // ============================================================================
  // Event Listeners (Pointer / Touch / Keyboard / Resize)
  // ============================================================================
  function getColFromClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left - boardX;
    const col = Math.floor(x / cellSize);
    if (col < 0 || col >= COLS) return -1;
    return col;
  }

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const col = getColFromClientX(e.clientX);
    if (col !== -1 && col !== selectedCol) {
      selectedCol = col;
    }
  };

  const onPointerDown = (e) => {
    if (phase !== 'playing' || turn !== PLAYER) return;
    const col = getColFromClientX(e.clientX);
    if (col !== -1) {
      e.preventDefault();
      handlePlayerDrop(col);
    }
  };

  const onKeyDown = (e) => {
    if (destroyed) return;
    // Ignore if user is typing in an input
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      selectedCol = (selectedCol + COLS - 1) % COLS;
      sound.play('move');
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      selectedCol = (selectedCol + 1) % COLS;
      sound.play('move');
    } else if (
      e.key === ' ' ||
      e.key === 'Enter' ||
      e.key === 'ArrowDown' ||
      e.key === 's' ||
      e.key === 'S'
    ) {
      if (phase === 'playing' && turn === PLAYER) {
        e.preventDefault();
        handlePlayerDrop(selectedCol);
      } else if (phase === 'gameover' && overlayEl.classList.contains('visible') && e.key === 'Enter') {
        e.preventDefault();
        sound.play('click');
        startNewGame();
      }
    } else if (e.key === 'r' || e.key === 'R') {
      if (phase === 'gameover') {
        sound.play('click');
        startNewGame();
      }
    }
  };

  const onOrderClick = () => {
    sound.play('click');
    playerStarts = !playerStarts;
    startNewGame();
  };

  const onBarToggle = () => {
    sound.play('click');
    showScoreBars = !showScoreBars;
    renderScoreBars();
    resizeCanvas();
  };

  const onResetClick = () => {
    sound.play('click');
    startNewGame();
  };

  const onRematchClick = () => {
    sound.play('click');
    startNewGame();
  };

  const onNextLvClick = () => {
    sound.play('click');
    if (currentLevel < 5) {
      currentLevel++;
      renderLevelButtons();
    }
    startNewGame();
  };

  const onCloseModalClick = () => {
    sound.play('click');
    overlayEl.classList.remove('visible');
  };

  const onCopyClick = async () => {
    sound.play('click');
    const info = lastResultInfo;
    if (!info) return;
    const outcome =
      info.winPlayer === PLAYER ? '勝利🏆' : info.winPlayer === AI ? '敗北💥' : '引き分け⚡';
    const scoreText = `${seasonData.seasonPoints.toLocaleString()} PT（今回 +${info.earnedPts} PT）`;
    const extra = `対戦: ${info.lv.name} / 結果: ${outcome}（${info.movesPlayed}手） / 連勝: ${seasonData.streak} / 撃破バッジ: ${seasonData.badges.length}/5`;

    let ok = false;
    try {
      if (ctx.share && typeof ctx.share.copyResult === 'function') {
        ok = await ctx.share.copyResult({
          gameTitle: '4目並べ AI道場',
          scoreText,
          rank: info.rank,
          extra,
        });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(`【4目並べ AI道場】${scoreText} | Rank ${info.rank}\n${extra}`);
        ok = true;
      }
    } catch (_) {}

    copyBtn.textContent = ok ? '✅ コピーしました！' : '⚠️ コピーできませんでした';
    scheduleTimer(() => {
      copyBtn.textContent = '📋 Discord用結果コピー';
    }, 2000);
  };

  const onResize = () => resizeCanvas();
  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(root);
  }

  let unsubInputMode = null;
  const updateInputHint = (mode) => {
    if (!controlsHintEl) return;
    if (mode === 'touch') {
      controlsHintEl.innerHTML = '・列をタップするだけで直感ドロップ！<br>・上のボタンでAIレベルをいつでも切替可能';
    } else {
      controlsHintEl.innerHTML = `
        ・クリック / タップ：列にドロップ<br>
        ・<span class="c4-kbd">←</span><span class="c4-kbd">→</span> / <span class="c4-kbd">A</span><span class="c4-kbd">D</span>：列を選択<br>
        ・<span class="c4-kbd">Space</span> / <span class="c4-kbd">Enter</span> / <span class="c4-kbd">↓</span>：ドロップ
      `;
    }
  };
  try {
    if (ctx.input && typeof ctx.input.getMode === 'function') {
      updateInputHint(ctx.input.getMode());
    }
    if (ctx.input && typeof ctx.input.onModeChange === 'function') {
      unsubInputMode = ctx.input.onModeChange(updateInputHint);
    }
  } catch (_) {}

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);
  orderBtn.addEventListener('click', onOrderClick);
  barToggleBtn.addEventListener('click', onBarToggle);
  resetBtn.addEventListener('click', onResetClick);
  rematchBtn.addEventListener('click', onRematchClick);
  nextLvBtn.addEventListener('click', onNextLvClick);
  closeModalBtn.addEventListener('click', onCloseModalClick);
  copyBtn.addEventListener('click', onCopyClick);

  // Initialize
  renderLevelButtons();
  renderBadges();
  renderStats();
  resizeCanvas();
  startNewGame();
  lastFrameTime = performance.now();
  rafId = requestAnimationFrame(renderFrame);

  return {
    destroy() {
      destroyed = true;
      searchToken++;
      cancelAnimationFrame(rafId);
      activeTimers.forEach((id) => clearTimeout(id));
      activeTimers.clear();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      orderBtn.removeEventListener('click', onOrderClick);
      barToggleBtn.removeEventListener('click', onBarToggle);
      resetBtn.removeEventListener('click', onResetClick);
      rematchBtn.removeEventListener('click', onRematchClick);
      nextLvBtn.removeEventListener('click', onNextLvClick);
      closeModalBtn.removeEventListener('click', onCloseModalClick);
      copyBtn.removeEventListener('click', onCopyClick);
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (typeof unsubInputMode === 'function') {
        try {
          unsubInputMode();
        } catch (_) {}
      }
      container.innerHTML = '';
    },
  };
}
