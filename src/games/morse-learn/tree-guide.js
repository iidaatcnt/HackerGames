/**
 * モールス入門ラボ - インタラクティブ「二分木デコード解説（🌳 コツ解説）」モジュール
 *
 * - MORSE_DICT を唯一の正（Single Source of Truth）として A〜Z 全26文字の二分木を構築
 * - すべての符号表現・枝ラベルは真円 <circle>（● 短点・ト）と 3:1 横長 <rect>（▬ 長点・ツー）で統一
 * - 1音鳴るたびに候補が半分ずつ絞られていく仕組みを、SVGツリー＆リアルタイム状態表示で体感可能
 */

export const MORSE_TREE_ROOT_PATH = '';

const ALPHA_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const TREE_LAYOUT = {
  viewBoxWidth: 360,
  viewBoxHeight: 286,
  startX: 180,
  startY: 18,
  depthY: [18, 68, 128, 190, 252],
  depthRadius: [12, 20, 18, 17, 15.5],
  depthX: [
    [180],
    [180],
    [96, 264],
    [54, 138, 222, 306],
    [33, 75, 117, 159, 201, 243, 285, 327],
  ],
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatTreeSymbols(code) {
  return String(code || '')
    .replace(/\./g, '●')
    .replace(/-/g, '▬');
}

/**
 * UIボタン・解説チップ・ステータス表示用の等方インライン SVG 符号（真円 ● と 3:1 横棒 ▬）
 */
export function renderInlineMorseSvg(code, { dotPx = 8, color = 'currentColor' } = {}) {
  const raw = String(code || '');
  const dotDiameter = 1.0;
  const dotRadius = dotDiameter / 2;
  const dashWidth = 3.0;
  const dashHeight = dotDiameter;
  const dashRx = 0.22;
  const intraGap = 0.85;
  const spaceGap = 2.4;
  const padX = 0.2;
  const viewHeight = 1.4;
  const cy = viewHeight / 2;
  const dashY = cy - dashHeight / 2;
  const parts = [];
  let x = padX;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === ' ') {
      x += spaceGap;
      continue;
    }
    if (ch !== '.' && ch !== '-') continue;
    if (ch === '.') {
      const cx = x + dotRadius;
      parts.push(
        `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${dotRadius.toFixed(2)}" fill="${escapeHtml(color)}"/>`
      );
      x += dotDiameter;
    } else {
      parts.push(
        `<rect x="${x.toFixed(2)}" y="${dashY.toFixed(2)}" width="${dashWidth.toFixed(2)}" height="${dashHeight.toFixed(2)}" rx="${dashRx.toFixed(2)}" ry="${dashRx.toFixed(2)}" fill="${escapeHtml(color)}"/>`
      );
      x += dashWidth;
    }
    if (i < raw.length - 1 && raw[i + 1] !== ' ') {
      x += intraGap;
    }
  }

  const totalUnits = Math.max(viewHeight, x + padX);
  const widthPx = totalUnits * dotPx;
  const heightPx = viewHeight * dotPx;
  return `<svg class="mlrn-tree-morse-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalUnits.toFixed(2)} ${viewHeight.toFixed(2)}" width="${widthPx.toFixed(1)}" height="${heightPx.toFixed(1)}" aria-hidden="true">${parts.join('')}</svg>`;
}

/**
 * MORSE_DICT から A〜Z 全26文字の二分木を構築
 */
export function buildMorseBinaryTree(morseDict) {
  if (!morseDict || typeof morseDict !== 'object') {
    throw new Error('buildMorseBinaryTree requires morseDict');
  }

  const nodesByPath = {};
  const nodesByChar = {};

  nodesByPath[MORSE_TREE_ROOT_PATH] = {
    path: MORSE_TREE_ROOT_PATH,
    char: null,
    depth: 0,
    branch: 'root',
    leftPath: null,
    rightPath: null,
    isLeaf: false,
    descendants: [],
    kana: '',
    gocho: '',
    phonetic: '',
  };

  for (const ch of ALPHA_LETTERS) {
    const entry = morseDict[ch];
    if (!entry || typeof entry.code !== 'string' || !/^[.-]+$/.test(entry.code)) {
      throw new Error(`Invalid or missing MORSE_DICT entry for letter: ${ch}`);
    }
    if (nodesByPath[entry.code]) {
      throw new Error(
        `Duplicate Morse code ${entry.code} for ${ch} and ${nodesByPath[entry.code].char}`
      );
    }
    const node = {
      path: entry.code,
      char: ch,
      depth: entry.code.length,
      branch: entry.code[0] === '.' ? 'dit' : 'dah',
      leftPath: null,
      rightPath: null,
      isLeaf: true,
      descendants: [],
      kana: entry.kana || '',
      gocho: entry.gocho || '',
      phonetic: entry.phonetic || '',
    };
    nodesByPath[entry.code] = node;
    nodesByChar[ch] = node;
  }

  // 親子リンクを接続
  for (const path of Object.keys(nodesByPath)) {
    const node = nodesByPath[path];
    const leftCandidate = `${path}.`;
    const rightCandidate = `${path}-`;
    node.leftPath = nodesByPath[leftCandidate] ? leftCandidate : null;
    node.rightPath = nodesByPath[rightCandidate] ? rightCandidate : null;
    node.isLeaf = node.leftPath === null && node.rightPath === null;
  }

  // 各ノードから到達可能な子孫リストを preorder（●先→▬後）で収集
  function collectDescendants(path) {
    const node = nodesByPath[path];
    if (!node) return [];
    const list = [];
    if (node.leftPath) {
      const leftNode = nodesByPath[node.leftPath];
      if (leftNode.char) list.push(leftNode.char);
      list.push(...collectDescendants(node.leftPath));
    }
    if (node.rightPath) {
      const rightNode = nodesByPath[node.rightPath];
      if (rightNode.char) list.push(rightNode.char);
      list.push(...collectDescendants(node.rightPath));
    }
    node.descendants = list;
    return list;
  }

  collectDescendants(MORSE_TREE_ROOT_PATH);

  return {
    rootPath: MORSE_TREE_ROOT_PATH,
    nodesByPath,
    nodesByChar,
    allChars: ALPHA_LETTERS.slice(),
  };
}

/**
 * 現在の符号パスを解析し、経路・次候補・残り候補・確定判定を返す
 */
export function inspectTreePath(tree, path = MORSE_TREE_ROOT_PATH) {
  const safePath =
    typeof path === 'string' && tree?.nodesByPath?.[path]
      ? path
      : MORSE_TREE_ROOT_PATH;
  const node = tree.nodesByPath[safePath];

  const trail = [];
  for (let i = 1; i <= safePath.length; i++) {
    const prefix = safePath.slice(0, i);
    const n = tree.nodesByPath[prefix];
    if (n) trail.push(n);
  }

  const nextDit = node.leftPath ? tree.nodesByPath[node.leftPath] : null;
  const nextDah = node.rightPath ? tree.nodesByPath[node.rightPath] : null;
  const activeBranch =
    safePath.length === 0 ? 'root' : safePath[0] === '.' ? 'dit' : 'dah';

  return {
    path: safePath,
    node,
    trail,
    currentChar: node.char,
    nextDit,
    nextDah,
    remainingDescendants: node.descendants.slice(),
    isConfirmed: Boolean(node.char && node.isLeaf),
    canStepDit: Boolean(nextDit),
    canStepDah: Boolean(nextDah),
    activeBranch,
  };
}

/**
 * 現在位置から ●（'.'）または ▬（'-'）に1ステップ進む
 */
export function stepTreePath(tree, currentPath, symbol) {
  const safeCurrent =
    typeof currentPath === 'string' && tree?.nodesByPath?.[currentPath]
      ? currentPath
      : MORSE_TREE_ROOT_PATH;
  if (symbol !== '.' && symbol !== '-') {
    return { ok: false, path: safeCurrent, node: tree.nodesByPath[safeCurrent] };
  }
  const candidate = `${safeCurrent}${symbol}`;
  const target = tree.nodesByPath[candidate];
  if (!target) {
    return { ok: false, path: safeCurrent, node: tree.nodesByPath[safeCurrent] };
  }
  return { ok: true, path: candidate, node: target };
}

function getNodeCoords(path) {
  const depth = path.length;
  if (depth === 0) {
    return { x: TREE_LAYOUT.startX, y: TREE_LAYOUT.startY, r: TREE_LAYOUT.depthRadius[0] };
  }
  const suffix = path.slice(1);
  let idx = 0;
  for (let i = 0; i < suffix.length; i++) {
    idx = idx * 2 + (suffix[i] === '-' ? 1 : 0);
  }
  return {
    x: TREE_LAYOUT.depthX[depth][idx],
    y: TREE_LAYOUT.depthY[depth],
    r: TREE_LAYOUT.depthRadius[depth],
  };
}

function renderEdgeBadgeSvg(mx, my, sym, stateCls) {
  const isDit = sym === '.';
  const stroke = stateCls.includes('is-on-path')
    ? isDit ? '#0284c7' : '#d97706'
    : isDit ? '#7dd3fc' : '#fcd34d';
  const fill = stateCls.includes('is-on-path')
    ? isDit ? '#e0f2fe' : '#fef3c7'
    : '#ffffff';
  const symColor = isDit ? '#0369a1' : '#b45309';

  if (isDit) {
    return `
      <g class="mlrn-tree-edge-badge ${stateCls}" aria-hidden="true">
        <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="6.2" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
        <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="2.7" fill="${symColor}"/>
      </g>
    `;
  }
  return `
    <g class="mlrn-tree-edge-badge ${stateCls}" aria-hidden="true">
      <rect x="${(mx - 8.6).toFixed(1)}" y="${(my - 5.2).toFixed(1)}" width="17.2" height="10.4" rx="5.2" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
      <rect x="${(mx - 5.7).toFixed(1)}" y="${(my - 1.9).toFixed(1)}" width="11.4" height="3.8" rx="0.9" ry="0.9" fill="${symColor}"/>
    </g>
  `;
}

/**
 * E の枝（● ト始まり）または T の枝（▬ ツー始まり）のインタラクティブ SVG 二分木を描画
 */
export function renderBranchTreeSvg(tree, branchKey, currentPath = MORSE_TREE_ROOT_PATH) {
  const isDitBranch = branchKey === 'dit';
  const rootSym = isDitBranch ? '.' : '-';
  const info = inspectTreePath(tree, currentPath);
  const safePath = info.path;
  const currentNode = info.node;

  const branchNodes = Object.values(tree.nodesByPath).filter(
    (n) => n.path.length >= 1 && n.path[0] === rootSym
  );
  branchNodes.sort((a, b) => a.depth - b.depth || a.path.localeCompare(b.path));

  const edgesSvg = [];
  const badgesSvg = [];

  function addEdge(parentPath, childPath, sym) {
    const p1 = getNodeCoords(parentPath);
    const p2 = getNodeCoords(childPath);
    const isOnPath = safePath.length > 0 && safePath.startsWith(childPath);
    const isNext = parentPath === safePath;
    const isFutureDescendant =
      safePath.length > 0 && childPath.startsWith(safePath) && !isOnPath;
    const isDimmed = safePath.length > 0 && !isOnPath && !isNext && !isFutureDescendant;

    const symCls = sym === '.' ? 'is-dit' : 'is-dah';
    const cls = [
      'mlrn-tree-edge',
      symCls,
      isOnPath ? 'is-on-path' : '',
      isNext ? 'is-next' : '',
      isDimmed ? 'is-dimmed' : '',
    ]
      .filter(Boolean)
      .join(' ');

    edgesSvg.push(
      `<line class="${cls}" x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"/>`
    );

    const t = parentPath === '' ? 0.4 : 0.5;
    const mx = p1.x + (p2.x - p1.x) * t;
    const my = p1.y + (p2.y - p1.y) * t;
    badgesSvg.push(renderEdgeBadgeSvg(mx, my, sym, cls));
  }

  // START → E / T エッジ
  addEdge(MORSE_TREE_ROOT_PATH, rootSym, rootSym);

  // 枝内の全エッジ
  for (const node of branchNodes) {
    if (node.leftPath) addEdge(node.path, node.leftPath, '.');
    if (node.rightPath) addEdge(node.path, node.rightPath, '-');
  }

  // START ピル
  const startDimmed = safePath.length > 0 && safePath[0] !== rootSym;
  const startPillSvg = `
    <g class="mlrn-tree-start${startDimmed ? ' is-dimmed' : ''}" aria-hidden="true">
      <rect x="${(TREE_LAYOUT.startX - 28).toFixed(1)}" y="${(TREE_LAYOUT.startY - 10).toFixed(1)}" width="56" height="20" rx="10"/>
      <text x="${TREE_LAYOUT.startX}" y="${TREE_LAYOUT.startY + 3.5}" text-anchor="middle">START</text>
    </g>
  `;

  // A〜Z 文字ノード
  const nodesSvg = branchNodes.map((node) => {
    const { x, y, r } = getNodeCoords(node.path);
    const isOnPath = safePath.length > 0 && safePath.startsWith(node.path);
    const isCurrent = node.path === safePath;
    const isDescendant =
      safePath.length > 0 && node.path.startsWith(safePath) && !isCurrent;
    const isNextDit = Boolean(currentNode.leftPath && node.path === currentNode.leftPath);
    const isNextDah = Boolean(currentNode.rightPath && node.path === currentNode.rightPath);
    const isDimmed = safePath.length > 0 && !isOnPath && !isDescendant;

    const cls = [
      'mlrn-tree-node',
      isOnPath ? 'is-on-path' : '',
      isCurrent ? 'is-current' : '',
      isDescendant ? 'is-descendant' : '',
      isNextDit ? 'is-next-dit' : '',
      isNextDah ? 'is-next-dah' : '',
      node.isLeaf ? 'is-leaf' : '',
      isDimmed ? 'is-dimmed' : '',
    ]
      .filter(Boolean)
      .join(' ');

    const labelSyms = formatTreeSymbols(node.path);
    const aria = `${node.char}（${labelSyms}・${node.kana}${node.isLeaf ? '・ここで確定' : ''}）を選択して再生`;
    const fontSize = node.depth === 1 ? 16 : node.depth === 2 ? 14.5 : node.depth === 3 ? 13.5 : 12.5;
    const haloSvg = isCurrent
      ? `<circle class="mlrn-tree-node-halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r + 5).toFixed(1)}"/>`
      : isNextDit || isNextDah
        ? `<circle class="mlrn-tree-node-next-ring" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r + 3.5).toFixed(1)}"/>`
        : '';
    const confirmedPillSvg =
      isCurrent && node.isLeaf
        ? `
          <g class="mlrn-tree-confirm-pill" aria-hidden="true">
            <rect x="${(x - 19).toFixed(1)}" y="${(y + r + 3).toFixed(1)}" width="38" height="13" rx="6.5"/>
            <text x="${x.toFixed(1)}" y="${(y + r + 12.3).toFixed(1)}" text-anchor="middle">確定!</text>
          </g>
        `
        : '';

    return `
      <g
        class="${cls}"
        data-action="tree-pick-node"
        data-char="${escapeHtml(node.char)}"
        data-path="${escapeHtml(node.path)}"
        role="button"
        tabindex="0"
        aria-label="${escapeHtml(aria)}"
        aria-pressed="${isCurrent ? 'true' : 'false'}"
      >
        ${haloSvg}
        <circle class="mlrn-tree-node-circle" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>
        <text class="mlrn-tree-node-label" x="${x.toFixed(1)}" y="${(y + fontSize * 0.35).toFixed(1)}" font-size="${fontSize}" text-anchor="middle">${escapeHtml(node.char)}</text>
        ${confirmedPillSvg}
      </g>
    `;
  });

  const branchTitle = isDitBranch ? 'E の枝（● 短点・トから始まる13文字）' : 'T の枝（▬ 長点・ツーから始まる13文字）';
  return `
    <svg
      class="mlrn-tree-svg"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${TREE_LAYOUT.viewBoxWidth} ${TREE_LAYOUT.viewBoxHeight}"
      role="img"
      aria-label="${escapeHtml(branchTitle)}"
    >
      ${edgesSvg.join('')}
      ${badgesSvg.join('')}
      ${startPillSvg}
      ${nodesSvg.join('')}
    </svg>
  `.trim();
}

function renderWalkthroughStepChip(tree, code, label, activePath) {
  const node = tree.nodesByPath[code];
  if (!node) return '';
  const isActive = activePath === code;
  const isConfirm = node.isLeaf;
  return `
    <button
      type="button"
      class="mlrn-tree-walk-chip${isActive ? ' is-active' : ''}${isConfirm ? ' is-confirm' : ''}"
      data-action="tree-pick-node"
      data-char="${escapeHtml(node.char)}"
      data-path="${escapeHtml(code)}"
    >
      <span class="mlrn-tree-walk-char">${escapeHtml(node.char)}</span>
      <span class="mlrn-tree-walk-code">
        ${renderInlineMorseSvg(code, { dotPx: 6.5, color: isActive ? '#ffffff' : isConfirm ? '#065f46' : '#0f172a' })}
      </span>
      <span class="mlrn-tree-walk-note">${escapeHtml(label)}</span>
    </button>
  `;
}

/**
 * 二分木デコード解説ページ全体の HTML を描画
 */
export function renderTreeGuideHtml({
  tree,
  path = MORSE_TREE_ROOT_PATH,
  mobileBranch = 'dah',
  wpm = 10,
}) {
  const info = inspectTreePath(tree, path);
  const safeMobileBranch =
    mobileBranch === 'dit' || mobileBranch === 'dah'
      ? mobileBranch
      : info.activeBranch === 'dit'
        ? 'dit'
        : 'dah';

  // パンくずトレイル
  const trailHtml = [
    `<button type="button" class="mlrn-tree-crumb${info.path === '' ? ' is-current' : ''}" data-action="tree-reset">START</button>`,
    ...info.trail.map((n, idx) => {
      const sym = n.path[n.path.length - 1];
      const isLast = idx === info.trail.length - 1;
      const symColor = isLast ? '#ffffff' : sym === '.' ? '#0284c7' : '#d97706';
      return `
        <span class="mlrn-tree-crumb-arrow" aria-hidden="true">→</span>
        <button
          type="button"
          class="mlrn-tree-crumb${isLast ? ' is-current' : ''}${sym === '.' ? ' is-dit' : ' is-dah'}"
          data-action="tree-pick-node"
          data-char="${escapeHtml(n.char)}"
          data-path="${escapeHtml(n.path)}"
        >
          ${renderInlineMorseSvg(sym, { dotPx: 6, color: symColor })}
          <strong>${escapeHtml(n.char)}</strong>
        </button>
      `;
    }),
  ].join('');

  // 現在文字 & 次候補 / 確定表示
  let statusMainHtml = '';
  if (!info.currentChar) {
    statusMainHtml = `
      <div class="mlrn-tree-status-body">
        <div class="mlrn-tree-status-lead">
          <div class="mlrn-tree-status-title">まずは最初の1音を押してみよう！</div>
          <div class="mlrn-tree-status-sub">
            下の <strong>「● ト（短点）」</strong> または <strong>「▬ ツー（長点）」</strong> を押すと、700Hzの音が鳴って候補が一気に半分（26文字→13文字）へ絞られます。
          </div>
        </div>
        <div class="mlrn-tree-next-grid">
          <button type="button" class="mlrn-tree-next-card is-dit" data-action="tree-step" data-sym=".">
            <span class="mlrn-tree-next-sym">${renderInlineMorseSvg('.', { dotPx: 7.5, color: '#0284c7' })} トなら</span>
            <strong>E</strong>
            <span class="mlrn-tree-next-cnt">左の枝（13文字）</span>
          </button>
          <button type="button" class="mlrn-tree-next-card is-dah" data-action="tree-step" data-sym="-">
            <span class="mlrn-tree-next-sym">${renderInlineMorseSvg('-', { dotPx: 7.5, color: '#d97706' })} ツーなら</span>
            <strong>T</strong>
            <span class="mlrn-tree-next-cnt">右の枝（13文字）</span>
          </button>
        </div>
      </div>
    `;
  } else {
    const cur = info.node;
    const nextCards = [];
    if (info.nextDit) {
      nextCards.push(`
        <button type="button" class="mlrn-tree-next-card is-dit" data-action="tree-step" data-sym=".">
          <span class="mlrn-tree-next-sym">${renderInlineMorseSvg('.', { dotPx: 7.5, color: '#0284c7' })} 次にトなら</span>
          <strong>${escapeHtml(info.nextDit.char)}</strong>
          <span class="mlrn-tree-next-cnt">${info.nextDit.isLeaf ? 'ここで確定!' : `残り${info.nextDit.descendants.length + 1}文字`}</span>
        </button>
      `);
    } else {
      nextCards.push(`
        <div class="mlrn-tree-next-card is-empty">
          <span class="mlrn-tree-next-sym">${renderInlineMorseSvg('.', { dotPx: 7.5, color: '#94a3b8' })} 次にトなら</span>
          <span class="mlrn-tree-next-none">候補なし</span>
        </div>
      `);
    }
    if (info.nextDah) {
      nextCards.push(`
        <button type="button" class="mlrn-tree-next-card is-dah" data-action="tree-step" data-sym="-">
          <span class="mlrn-tree-next-sym">${renderInlineMorseSvg('-', { dotPx: 7.5, color: '#d97706' })} 次にツーなら</span>
          <strong>${escapeHtml(info.nextDah.char)}</strong>
          <span class="mlrn-tree-next-cnt">${info.nextDah.isLeaf ? 'ここで確定!' : `残り${info.nextDah.descendants.length + 1}文字`}</span>
        </button>
      `);
    } else {
      nextCards.push(`
        <div class="mlrn-tree-next-card is-empty">
          <span class="mlrn-tree-next-sym">${renderInlineMorseSvg('-', { dotPx: 7.5, color: '#94a3b8' })} 次にツーなら</span>
          <span class="mlrn-tree-next-none">候補なし</span>
        </div>
      `);
    }

    const followUpHtml = info.isConfirmed
      ? `
        <div class="mlrn-tree-confirmed-banner" role="status">
          <span class="mlrn-tree-confirmed-icon">✅</span>
          <div>
            <strong>ここで文字確定！</strong>
            <span>「${escapeHtml(cur.char)}」から先に続くアルファベット候補はもうありません。</span>
          </div>
        </div>
      `
      : `
        <div class="mlrn-tree-followup">
          <div class="mlrn-tree-followup-label">この後に続く候補（あと ${info.remainingDescendants.length} 文字）</div>
          <div class="mlrn-tree-next-grid">${nextCards.join('')}</div>
          <div class="mlrn-tree-rem-chips">
            ${info.remainingDescendants
              .map((ch) => {
                const n = tree.nodesByChar[ch];
                return `<button type="button" class="mlrn-tree-rem-chip" data-action="tree-pick-node" data-char="${escapeHtml(ch)}" data-path="${escapeHtml(n.path)}" aria-label="${escapeHtml(ch)} ${escapeHtml(formatTreeSymbols(n.path))}">${escapeHtml(ch)} <span class="mlrn-tree-rem-sym">${renderInlineMorseSvg(n.path, { dotPx: 4.5, color: '#475569' })}</span></button>`;
              })
              .join('')}
          </div>
        </div>
      `;

    statusMainHtml = `
      <div class="mlrn-tree-status-body">
        <div class="mlrn-tree-cur-card${info.isConfirmed ? ' is-confirmed' : ''}">
          <div class="mlrn-tree-cur-char">${escapeHtml(cur.char)}</div>
          <div class="mlrn-tree-cur-meta">
            <div class="mlrn-tree-cur-code" aria-label="${escapeHtml(formatTreeSymbols(cur.path))}">
              ${renderInlineMorseSvg(cur.path, { dotPx: 10, color: info.isConfirmed ? '#065f46' : '#0f172a' })}
            </div>
            <div class="mlrn-tree-cur-kana">${escapeHtml(cur.kana)} ／ 合調「${escapeHtml(cur.gocho)}」</div>
          </div>
        </div>
        ${followUpHtml}
      </div>
    `;
  }

  return `
    <div class="mlrn-tree-view">
      <div class="mlrn-tree-header">
        <div>
          <h3 class="mlrn-tree-title">🌳 二分木デコードのコツ解説</h3>
          <div class="mlrn-tree-subtitle">丸暗記しない！「● ト＝左」「▬ ツー＝右」と枝をたどって候補を絞ろう</div>
        </div>
        <button type="button" class="mlrn-btn mlrn-btn-soft mlrn-tree-close-btn" data-action="close-tree-guide">← 練習に戻る</button>
      </div>

      <section class="mlrn-tree-card mlrn-tree-intro" aria-label="考え方ガイド">
        <div class="mlrn-tree-card-head">
          <span class="mlrn-tree-card-title">① 考え方ガイド：音が1つ鳴るたびに候補が半分に！</span>
          <span class="mlrn-tree-pill">プロの見つけ方</span>
        </div>
        <p class="mlrn-tree-intro-text">
          モールス信号を1文字ずつ丸暗記しなくても大丈夫！最初の1音が
          <span class="mlrn-tree-inline-tag is-dit">${renderInlineMorseSvg('.', { dotPx: 6.5, color: '#0369a1' })} ト（短点）</span>
          なら<strong>左の枝（E側・13文字）</strong>、
          <span class="mlrn-tree-inline-tag is-dah">${renderInlineMorseSvg('-', { dotPx: 6.5, color: '#b45309' })} ツー（長点）</span>
          なら<strong>右の枝（T側・13文字）</strong>へと進むだけで、音が1つ増えるたびに候補が半分ずつ絞られていきます。
        </p>

        <div class="mlrn-tree-walk-box">
          <div class="mlrn-tree-walk-head">例：最初に「ツー（長音）」が鳴ったときの絞り込み（タップで体験＆再生）</div>
          <div class="mlrn-tree-walk-row">
            <span class="mlrn-tree-walk-tag">Aルート</span>
            ${renderWalkthroughStepChip(tree, '-', 'まず長音1つ', info.path)}
            <span class="mlrn-tree-walk-arrow" aria-hidden="true">→</span>
            ${renderWalkthroughStepChip(tree, '--', '長音2個で M！', info.path)}
            <span class="mlrn-tree-walk-extra">（続きは G / O / Z / Q だけ）</span>
          </div>
          <div class="mlrn-tree-walk-row">
            <span class="mlrn-tree-walk-tag is-main">Bルート</span>
            ${renderWalkthroughStepChip(tree, '-', 'ツー', info.path)}
            <span class="mlrn-tree-walk-arrow" aria-hidden="true">→</span>
            ${renderWalkthroughStepChip(tree, '-.', '次にトで N', info.path)}
            <span class="mlrn-tree-walk-arrow" aria-hidden="true">→</span>
            ${renderWalkthroughStepChip(tree, '-..', 'トが2つで D', info.path)}
            <span class="mlrn-tree-walk-arrow" aria-hidden="true">→</span>
            ${renderWalkthroughStepChip(tree, '-...', 'トが3つで確定!', info.path)}
          </div>
          <div class="mlrn-tree-walk-foot">
            💡 <strong>D（${renderInlineMorseSvg('-..', { dotPx: 5.5, color: '#0f172a' })}）</strong>まで絞れば残りの候補は <strong>B（${renderInlineMorseSvg('-...', { dotPx: 5.5, color: '#065f46' })}）</strong> と <strong>X（${renderInlineMorseSvg('-..-', { dotPx: 5.5, color: '#0f172a' })}）</strong> の2つだけ！そして <strong>B</strong> はもう枝の先がないため<strong>ここで文字確定</strong>です。
          </div>
        </div>
      </section>

      <section class="mlrn-tree-card" aria-label="インタラクティブ二分木ツリー">
        <div class="mlrn-tree-card-head">
          <span class="mlrn-tree-card-title">② インタラクティブ二分木ツリー（A〜Z 全26文字）</span>
          <span class="mlrn-tree-pill is-blue">700Hz CW ・ ${wpm} WPM</span>
        </div>

        <div class="mlrn-tree-controls" role="group" aria-label="二分木体験コントロール">
          <button type="button" class="mlrn-tree-ctrl-btn is-dit" data-action="tree-step" data-sym="." ${info.canStepDit ? '' : 'disabled'}>
            ${renderInlineMorseSvg('.', { dotPx: 8, color: info.canStepDit ? '#ffffff' : '#94a3b8' })}
            <span>ト（短点）</span>
          </button>
          <button type="button" class="mlrn-tree-ctrl-btn is-dah" data-action="tree-step" data-sym="-" ${info.canStepDah ? '' : 'disabled'}>
            ${renderInlineMorseSvg('-', { dotPx: 8, color: info.canStepDah ? '#ffffff' : '#94a3b8' })}
            <span>ツー（長点）</span>
          </button>
          <button type="button" class="mlrn-tree-ctrl-btn is-reset" data-action="tree-reset" ${info.path === '' ? 'disabled' : ''}>
            ↺ リセット
          </button>
          <button type="button" class="mlrn-tree-ctrl-btn is-play" data-action="tree-play-current" ${info.currentChar ? '' : 'disabled'}>
            🔊 この文字を聴く
          </button>
        </div>

        <div class="mlrn-tree-status" aria-live="polite">
          <div class="mlrn-tree-crumbs" aria-label="現在の分岐経路">${trailHtml}</div>
          ${statusMainHtml}
        </div>

        <div class="mlrn-tree-legend" aria-hidden="true">
          <span class="mlrn-tree-legend-item is-dit">${renderInlineMorseSvg('.', { dotPx: 6.5, color: '#0284c7' })} 左＝短点（ト）</span>
          <span class="mlrn-tree-legend-item is-dah">${renderInlineMorseSvg('-', { dotPx: 6.5, color: '#d97706' })} 右＝長点（ツー）</span>
          <span class="mlrn-tree-legend-item">👆 文字をタップで経路表示＆再生</span>
        </div>

        <div class="mlrn-tree-mobile-tabs" role="tablist" aria-label="表示する枝を選択">
          <button
            type="button"
            role="tab"
            class="mlrn-tree-mobile-tab is-dit${safeMobileBranch === 'dit' ? ' is-active' : ''}"
            data-action="tree-mobile-branch"
            data-branch="dit"
            aria-selected="${safeMobileBranch === 'dit' ? 'true' : 'false'}"
          >
            ${renderInlineMorseSvg('.', { dotPx: 6.5, color: safeMobileBranch === 'dit' ? '#ffffff' : '#0284c7' })}
            <span>E の枝（ト）</span>
          </button>
          <button
            type="button"
            role="tab"
            class="mlrn-tree-mobile-tab is-dah${safeMobileBranch === 'dah' ? ' is-active' : ''}"
            data-action="tree-mobile-branch"
            data-branch="dah"
            aria-selected="${safeMobileBranch === 'dah' ? 'true' : 'false'}"
          >
            ${renderInlineMorseSvg('-', { dotPx: 6.5, color: safeMobileBranch === 'dah' ? '#ffffff' : '#d97706' })}
            <span>T の枝（ツー）</span>
          </button>
        </div>

        <div class="mlrn-tree-branches">
          <div class="mlrn-tree-branch-panel is-dit${safeMobileBranch === 'dit' ? ' is-mobile-active' : ''}">
            <div class="mlrn-tree-branch-head">
              ${renderInlineMorseSvg('.', { dotPx: 7.5, color: '#0284c7' })}
              <span>E の枝（短点・ト始まり ／ 13文字）</span>
            </div>
            ${renderBranchTreeSvg(tree, 'dit', info.path)}
          </div>
          <div class="mlrn-tree-branch-panel is-dah${safeMobileBranch === 'dah' ? ' is-mobile-active' : ''}">
            <div class="mlrn-tree-branch-head">
              ${renderInlineMorseSvg('-', { dotPx: 7.5, color: '#d97706' })}
              <span>T の枝（長点・ツー始まり ／ 13文字）</span>
            </div>
            ${renderBranchTreeSvg(tree, 'dah', info.path)}
          </div>
        </div>
      </section>
    </div>
  `.trim();
}
