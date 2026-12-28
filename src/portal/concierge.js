/**
 * HackerGames Portal - YES/NO Game Concierge & Random Gacha
 * 3〜4問のYES/NO質問に答えるだけで今の気分にピッタリなゲームをおすすめ＆即起動
 */

const QUESTIONS = [
  {
    key: 'isStudy',
    emoji: '📚',
    title: '今、勉強になるゲームがいい？',
    hint: '英単語や学校の知識をゲーム感覚でレベルアップ！',
    yesTag: '📚 勉強にピッタリ',
    noTag: '🎮 純粋にゲーム満喫',
  },
  {
    key: 'isQuick',
    emoji: '⚡',
    title: '1〜2分でサクッと遊びたい？',
    hint: 'スキマ時間や休み時間にテンポよく決着がつくタイプ！',
    yesTag: '⚡ サクッと短時間',
    noTag: '⏳ じっくり没頭',
  },
  {
    key: 'isThinking',
    emoji: '🧠',
    title: '頭を使ってじっくり考えたい？',
    hint: '先読みや作戦、ひらめきで勝つのが好きなキミに！',
    yesTag: '🧠 頭脳フル回転',
    noTag: '✨ 直感でプレイ',
  },
  {
    key: 'isAction',
    emoji: '🔥',
    title: '反射神経・アクションでスカッとしたい？',
    hint: 'スピード感やタイミング勝負でテンションを上げたい！',
    yesTag: '🔥 スカッと爽快',
    noTag: '🍀 落ち着いてプレイ',
  },
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 回答結果から各ゲームのマッチ度をスコアリングする
 * @param {Array<{ meta: object }>} games
 * @param {Record<string, boolean | null>} answers
 * @param {{ getBest?: (id: string) => number }} score
 */
export function rankGamesByAnswers(games, answers, score) {
  const visibleList = Array.isArray(games)
    ? games.filter((g) => g && g.meta && !g.meta.hidden)
    : [];
  const answeredQuestions = QUESTIONS.filter(
    (q) => answers[q.key] === true || answers[q.key] === false
  );

  return visibleList
    .map((game, index) => {
      const meta = game.meta || {};
      const c = meta.concierge || {};
      let matched = 0;
      const reasons = [];

      for (const q of answeredQuestions) {
        const want = answers[q.key];
        const has = Boolean(c[q.key]);
        if (want === has) {
          matched += 1;
          reasons.push(want ? q.yesTag : q.noTag);
        }
      }

      const matchPercent =
        answeredQuestions.length === 0
          ? 85
          : Math.round((matched / answeredQuestions.length) * 100);

      const best = score && typeof score.getBest === 'function' ? score.getBest(meta.id) : 0;

      return {
        game,
        meta,
        matchPercent,
        matched,
        reasons: reasons.slice(0, 3),
        best,
        originalIndex: index,
      };
    })
    .sort((a, b) => {
      if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
      // 同点なら未プレイを少し優先
      const aUnplayed = a.best === 0 ? 1 : 0;
      const bUnplayed = b.best === 0 ? 1 : 0;
      if (bUnplayed !== aUnplayed) return bUnplayed - aUnplayed;
      return a.originalIndex - b.originalIndex;
    });
}

/**
 * コンシェルジュモーダルを生成して制御ハンドルを返す
 * @param {{
 *   games: Array<{ meta: object, mount: Function }>,
 *   sound: object,
 *   score: object,
 *   onSelectGame: (gameId: string) => void
 * }} options
 */
export function createConcierge({ games = [], sound, score, onSelectGame }) {
  const visibleGames = Array.isArray(games)
    ? games.filter((g) => g && g.meta && !g.meta.hidden)
    : [];
  let overlayEl = null;
  let mode = 'question'; // 'question' | 'result' | 'gacha'
  let stepIndex = 0;
  let answers = {};
  let gachaTimerId = null;
  let gachaSpinning = false;
  let gachaWinner = null;
  let lastGachaId = null;

  function playSfx(name) {
    if (sound && typeof sound.play === 'function') {
      sound.play(name);
    }
  }

  function clearGachaTimer() {
    if (gachaTimerId !== null) {
      clearTimeout(gachaTimerId);
      gachaTimerId = null;
    }
    gachaSpinning = false;
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;

    overlayEl = document.createElement('div');
    overlayEl.className = 'modal-overlay';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-label', 'YES/NO ゲームコンシェルジュ');
    overlayEl.hidden = true;

    overlayEl.addEventListener('click', (e) => {
      if (e.target === overlayEl) {
        close();
      }
    });

    document.body.appendChild(overlayEl);
    return overlayEl;
  }

  function onKeyDown(e) {
    if (e.key === 'Escape' && isOpen()) {
      e.preventDefault();
      close();
    }
  }

  function renderHeader(subtitle) {
    return `
      <div class="concierge-header">
        <div class="concierge-title-wrap">
          <span class="concierge-bot-icon" aria-hidden="true">🤖</span>
          <div>
            <h2 class="concierge-title">ゲームコンシェルジュ</h2>
            <p class="concierge-subtitle">${escapeHtml(subtitle)}</p>
          </div>
        </div>
        <button type="button" class="icon-btn modal-close-btn" data-action="close" aria-label="閉じる">✕</button>
      </div>
    `;
  }

  function renderQuestionView() {
    const q = QUESTIONS[stepIndex];
    const progressPct = Math.round(((stepIndex + 1) / QUESTIONS.length) * 100);

    return `
      <div class="concierge-modal">
        ${renderHeader('YES / NO に答えるだけで今のキミに最適な1本を提案！')}

        <div class="concierge-progress">
          <div class="concierge-progress-meta">
            <span>QUESTION ${stepIndex + 1} / ${QUESTIONS.length}</span>
            <span>${progressPct}%</span>
          </div>
          <div class="concierge-progress-track">
            <div class="concierge-progress-fill" style="width: ${progressPct}%"></div>
          </div>
        </div>

        <div class="concierge-question-card">
          <div class="concierge-question-emoji" aria-hidden="true">${q.emoji}</div>
          <h3 class="concierge-question-text">${escapeHtml(q.title)}</h3>
          <p class="concierge-question-hint">${escapeHtml(q.hint)}</p>
        </div>

        <div class="concierge-answer-grid">
          <button type="button" class="concierge-btn concierge-btn-yes" data-action="answer" data-value="yes">
            <span class="concierge-btn-main">YES</span>
            <span class="concierge-btn-sub">そう思う 👍</span>
          </button>
          <button type="button" class="concierge-btn concierge-btn-no" data-action="answer" data-value="no">
            <span class="concierge-btn-main">NO</span>
            <span class="concierge-btn-sub">ちがうかも 👎</span>
          </button>
        </div>

        <div class="concierge-sub-actions">
          <button type="button" class="ghost-btn" data-action="answer" data-value="skip">
            🤷 どっちでもいい
          </button>
          ${
            stepIndex > 0
              ? '<button type="button" class="ghost-btn" data-action="back">← 1つ戻る</button>'
              : ''
          }
          <button type="button" class="ghost-btn ghost-btn-accent" data-action="gacha">
            🎲 おまかせガチャ
          </button>
        </div>
      </div>
    `;
  }

  function renderResultView() {
    const ranked = rankGamesByAnswers(visibleGames, answers, score);

    const cardsHtml = ranked
      .map((item, idx) => {
        const { meta, matchPercent, reasons, best } = item;
        const accent = meta.accent || '#0ea5e9';
        const rankLabel = idx === 0 ? '👑 いちばんおすすめ！' : `第${idx + 1}位`;
        const isTop = idx === 0;
        const reasonsHtml = reasons.length
          ? `<div class="concierge-reasons">${reasons
              .map((r) => `<span class="reason-pill">${escapeHtml(r)}</span>`)
              .join('')}</div>`
          : '';
        const bestText = best > 0 ? `今月ベスト: ${best.toLocaleString()}` : '今月まだ未プレイ！';

        return `
          <div class="concierge-result-card ${isTop ? 'is-top' : ''}" style="--card-accent: ${escapeHtml(accent)}">
            <div class="concierge-result-top">
              <span class="concierge-rank-badge ${isTop ? 'is-top' : ''}">${rankLabel}</span>
              <span class="concierge-match-score">マッチ度 <strong>${matchPercent}%</strong></span>
            </div>
            <div class="concierge-result-body">
              <div class="concierge-result-emoji" aria-hidden="true">${escapeHtml(meta.emoji || '🎮')}</div>
              <div class="concierge-result-info">
                <h4 class="concierge-result-title">${escapeHtml(meta.title || meta.id)}</h4>
                <p class="concierge-result-sub">${escapeHtml(meta.subtitle || '')}</p>
                ${reasonsHtml}
                <div class="concierge-result-meta">${escapeHtml(bestText)}</div>
              </div>
            </div>
            <button type="button" class="primary-btn concierge-play-btn" data-action="play" data-game-id="${escapeHtml(meta.id)}">
              ▶ 今すぐプレイ！
            </button>
          </div>
        `;
      })
      .join('');

    return `
      <div class="concierge-modal concierge-modal-wide">
        ${renderHeader('キミの今の気分にピッタリなゲームが見つかったよ！')}

        <div class="concierge-result-list">
          ${cardsHtml || '<p class="empty-note">登録されているゲームがありません。</p>'}
        </div>

        <div class="concierge-sub-actions">
          <button type="button" class="ghost-btn" data-action="restart">🔄 もう一回診断する</button>
          <button type="button" class="ghost-btn ghost-btn-accent" data-action="gacha">🎲 おまかせガチャを回す</button>
        </div>
      </div>
    `;
  }

  function renderGachaView() {
    const active = gachaWinner || visibleGames[0] || null;
    const meta = active ? active.meta || {} : null;
    const accent = (meta && meta.accent) || '#f97316';

    return `
      <div class="concierge-modal">
        ${renderHeader('迷ったら運命にまかせよう！ランダムで1本ピックアップ')}

        <div class="gacha-stage ${gachaSpinning ? 'is-spinning' : 'is-settled'}" style="--card-accent: ${escapeHtml(accent)}">
          <div class="gacha-badge">${gachaSpinning ? '🎲 抽選中...' : '✨ 今日の運命の1本！'}</div>
          <div class="gacha-emoji" aria-hidden="true">${escapeHtml((meta && meta.emoji) || '🎲')}</div>
          <h3 class="gacha-title">${escapeHtml((meta && meta.title) || 'ゲームがありません')}</h3>
          <p class="gacha-subtitle">${escapeHtml((meta && meta.subtitle) || '')}</p>
        </div>

        <div class="concierge-gacha-actions">
          ${
            meta && !gachaSpinning
              ? `<button type="button" class="primary-btn concierge-play-btn" data-action="play" data-game-id="${escapeHtml(meta.id)}">
                   ▶ このゲームで遊ぶ！
                 </button>`
              : `<button type="button" class="primary-btn concierge-play-btn" disabled>抽選中...</button>`
          }
        </div>

        <div class="concierge-sub-actions">
          <button type="button" class="ghost-btn ghost-btn-accent" data-action="gacha" ${gachaSpinning ? 'disabled' : ''}>
            🎲 もう一回回す
          </button>
          <button type="button" class="ghost-btn" data-action="restart" ${gachaSpinning ? 'disabled' : ''}>
            🤖 YES/NO診断へ
          </button>
        </div>
      </div>
    `;
  }

  function render() {
    const el = ensureOverlay();
    if (mode === 'question') {
      el.innerHTML = renderQuestionView();
    } else if (mode === 'result') {
      el.innerHTML = renderResultView();
    } else {
      el.innerHTML = renderGachaView();
    }
    bindEvents();
  }

  function bindEvents() {
    if (!overlayEl) return;

    overlayEl.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;

        if (action === 'close') {
          playSfx('click');
          close();
          return;
        }

        if (action === 'answer') {
          playSfx('click');
          const val = btn.dataset.value;
          const q = QUESTIONS[stepIndex];
          answers[q.key] = val === 'yes' ? true : val === 'no' ? false : null;

          if (stepIndex + 1 < QUESTIONS.length) {
            stepIndex += 1;
            render();
          } else {
            mode = 'result';
            playSfx('powerup');
            render();
          }
          return;
        }

        if (action === 'back') {
          playSfx('click');
          if (stepIndex > 0) {
            stepIndex -= 1;
            render();
          }
          return;
        }

        if (action === 'restart') {
          playSfx('click');
          clearGachaTimer();
          mode = 'question';
          stepIndex = 0;
          answers = {};
          render();
          return;
        }

        if (action === 'gacha') {
          startGacha();
          return;
        }

        if (action === 'play') {
          const gameId = btn.dataset.gameId;
          if (!gameId) return;
          playSfx('click');
          close();
          if (typeof onSelectGame === 'function') {
            onSelectGame(gameId);
          }
        }
      });
    });
  }

  function startGacha() {
    clearGachaTimer();
    if (!visibleGames.length) {
      mode = 'gacha';
      gachaWinner = null;
      render();
      return;
    }

    mode = 'gacha';
    gachaSpinning = true;
    playSfx('powerup');

    // 前回と同じゲームが連続しにくいように抽選
    const pool =
      visibleGames.length > 1
        ? visibleGames.filter((g) => g.meta && g.meta.id !== lastGachaId)
        : visibleGames;
    const finalPick = pool[Math.floor(Math.random() * pool.length)] || visibleGames[0];
    lastGachaId = finalPick.meta ? finalPick.meta.id : null;

    let ticks = 0;
    const maxTicks = 10;

    const spinStep = () => {
      ticks += 1;
      if (ticks < maxTicks) {
        gachaWinner = visibleGames[ticks % visibleGames.length];
        playSfx('move');
        render();
        gachaTimerId = setTimeout(spinStep, 55 + ticks * 14);
      } else {
        gachaWinner = finalPick;
        gachaSpinning = false;
        gachaTimerId = null;
        playSfx('fanfare');
        render();
      }
    };

    gachaWinner = visibleGames[0];
    render();
    gachaTimerId = setTimeout(spinStep, 60);
  }

  function open() {
    clearGachaTimer();
    mode = 'question';
    stepIndex = 0;
    answers = {};
    const el = ensureOverlay();
    el.hidden = false;
    document.body.classList.add('modal-open');
    window.addEventListener('keydown', onKeyDown);
    playSfx('click');
    render();
  }

  function openGacha() {
    const el = ensureOverlay();
    el.hidden = false;
    document.body.classList.add('modal-open');
    window.addEventListener('keydown', onKeyDown);
    startGacha();
  }

  function close() {
    clearGachaTimer();
    if (overlayEl) {
      overlayEl.hidden = true;
    }
    document.body.classList.remove('modal-open');
    window.removeEventListener('keydown', onKeyDown);
  }

  function isOpen() {
    return Boolean(overlayEl && !overlayEl.hidden);
  }

  return {
    open,
    openGacha,
    close,
    isOpen,
  };
}

export default createConcierge;
