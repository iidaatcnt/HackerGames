/**
 * HackerGames Portal - ライブ開発参加ボックス（アイデア募集 ＆ バグ報告モーダル）
 * サーバー不要で Discord / SNS コピー & GitHub Issues 送信に対応
 */

import { input as coreInput } from '../core/index.js';
import { games as registryGames } from '../games/registry.js';

const GITHUB_ISSUES_NEW_URL = 'https://github.com/iidaatcnt/HackerGames/issues/new';

const IDEA_GENRES = [
  { id: 'action', label: '⚡ アクション' },
  { id: 'puzzle', label: '🧩 パズル' },
  { id: 'quiz', label: '📚 クイズ・学習' },
  { id: 'sound', label: '🎵 音・ツール' },
  { id: 'other', label: '✨ その他' },
];

const BUG_QUICK_CHIPS = [
  '🥶 フリーズして動かない',
  '📐 画面・表示が崩れている',
  '🔇 音が鳴らない',
  '👆 タップ／キー操作が効かない',
  '💥 エラー画面が出た',
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function detectBrowserName(ua = '') {
  const s = String(ua || '');
  let browser = '不明なブラウザ';
  if (/EdgA?\/|EdgiOS\//i.test(s)) {
    browser = 'Edge';
  } else if (/OPR\/|Opera/i.test(s)) {
    browser = 'Opera';
  } else if (/CriOS\//i.test(s)) {
    browser = 'Chrome';
  } else if (/FxiOS\//i.test(s) || /Firefox\//i.test(s)) {
    browser = 'Firefox';
  } else if (/Chrome\//i.test(s) && !/Chromium/i.test(s)) {
    browser = 'Chrome';
  } else if (/Safari\//i.test(s)) {
    browser = 'Safari';
  }

  let os = '';
  if (/iPhone/i.test(s)) {
    os = 'iPhone';
  } else if (/iPad/i.test(s)) {
    os = 'iPad';
  } else if (/Android/i.test(s)) {
    os = 'Android';
  } else if (/CrOS/i.test(s)) {
    os = 'Chromebook';
  } else if (/Macintosh|Mac OS X/i.test(s)) {
    os = 'Mac';
  } else if (/Windows/i.test(s)) {
    os = 'Windows';
  } else if (/Linux/i.test(s)) {
    os = 'Linux';
  }

  return os ? `${browser} (${os})` : browser;
}

function formatDateTime(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `${y}/${m}/${d} ${hh}:${mm}:${ss}`;
}

function collectEnvironmentInfo(inputMode) {
  const width = window.innerWidth || document.documentElement.clientWidth || 0;
  const height = window.innerHeight || document.documentElement.clientHeight || 0;
  const orientation = width >= height ? '横向き' : '縦向き';
  const mode = inputMode || (coreInput && typeof coreInput.getMode === 'function' ? coreInput.getMode() : 'touch');
  const inputLabel = mode === 'keyboard' ? '⌨️ キーボード' : '📱 タッチ';
  const browser = detectBrowserName(navigator.userAgent);
  const timestamp = formatDateTime(new Date());

  return {
    screen: `${width} × ${height} px (${orientation})`,
    inputLabel,
    browser,
    timestamp,
    url: window.location.href,
  };
}

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback below
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

let activeModalState = null;

function resolveGameSelection(currentGame, gamesList) {
  if (!currentGame) return '__portal__';
  const targetId =
    typeof currentGame === 'string'
      ? currentGame
      : (currentGame.meta && currentGame.meta.id) || currentGame.id || '';
  if (!targetId) return '__portal__';
  const matched = gamesList.find((g) => g && g.meta && g.meta.id === targetId);
  return matched ? matched.meta.id : targetId;
}

function getGameDisplayLabel(gameId, currentGame, gamesList) {
  if (gameId === '__portal__') return '🌐 ポータル全体・トップ画面';
  if (gameId === '__other__') return '🤔 その他・わからない';
  const found = gamesList.find((g) => g && g.meta && g.meta.id === gameId);
  if (found && found.meta) {
    return `${found.meta.emoji || '🎮'} ${found.meta.title} (${found.meta.id})`;
  }
  if (currentGame && currentGame.meta && currentGame.meta.id === gameId) {
    return `${currentGame.meta.emoji || '🎮'} ${currentGame.meta.title} (${currentGame.meta.id})`;
  }
  return String(gameId || '不明なゲーム');
}

function showLocalToast(message, externalToast) {
  if (typeof externalToast === 'function') {
    externalToast(message);
    return;
  }
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  clearTimeout(toastEl._feedbackTimer);
  toastEl._feedbackTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2600);
}

/**
 * ライブ開発参加ボックス（アイデア募集 ＆ バグ報告）モーダルを開く
 * @param {{
 *   currentGame?: { meta?: { id?: string, title?: string, emoji?: string } } | string | null,
 *   inputMode?: 'touch' | 'keyboard',
 *   sound?: { play?: (name: string) => void },
 *   games?: Array<{ meta: object }>,
 *   initialTab?: 'idea' | 'bug',
 *   onToast?: (msg: string) => void
 * }} [options]
 */
export function openFeedbackModal({
  currentGame = null,
  inputMode,
  sound,
  games = registryGames,
  initialTab,
  onToast,
} = {}) {
  // 既に開いている場合は一度閉じて最新状態で開き直す
  if (activeModalState && typeof activeModalState.close === 'function') {
    activeModalState.close({ silent: true });
  }

  const gamesList = Array.isArray(games) ? games.filter((g) => g && g.meta && !g.meta.hidden) : [];
  const defaultGameId = resolveGameSelection(currentGame, gamesList);
  const isPlayingGame = Boolean(currentGame && defaultGameId !== '__portal__');

  const formState = {
    activeTab: initialTab || (isPlayingGame ? 'bug' : 'idea'),
    ideaNickname: '',
    ideaGenre: 'アクション',
    ideaBody: '',
    bugGameId: defaultGameId,
    bugBody: '',
  };

  let envInfo = collectEnvironmentInfo(inputMode);

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'アイデア募集 ＆ バグ報告');

  const playSfx = (name) => {
    if (sound && typeof sound.play === 'function') {
      sound.play(name);
    }
  };

  const close = ({ silent = false } = {}) => {
    if (!silent) {
      playSfx('click');
    }
    window.removeEventListener('keydown', onKeyDown);
    if (overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
    document.body.classList.remove('modal-open');
    if (activeModalState && activeModalState.overlay === overlay) {
      activeModalState = null;
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  };

  const syncInputsFromDom = () => {
    const nicknameInput = overlay.querySelector('#fbIdeaNickname');
    const ideaTextarea = overlay.querySelector('#fbIdeaBody');
    const bugGameSelect = overlay.querySelector('#fbBugGame');
    const bugTextarea = overlay.querySelector('#fbBugBody');

    if (nicknameInput) formState.ideaNickname = nicknameInput.value;
    if (ideaTextarea) formState.ideaBody = ideaTextarea.value;
    if (bugGameSelect) formState.bugGameId = bugGameSelect.value;
    if (bugTextarea) formState.bugBody = bugTextarea.value;
  };

  const buildPayload = () => {
    syncInputsFromDom();
    envInfo = collectEnvironmentInfo(inputMode);

    if (formState.activeTab === 'idea') {
      const bodyText = formState.ideaBody.trim();
      if (!bodyText) {
        return {
          ok: false,
          focusSelector: '#fbIdeaBody',
          errorMsg: '💡 ゲームのアイデア内容を入力してね！',
        };
      }
      const nickname = formState.ideaNickname.trim() || '匿名プレイヤー';
      const firstLine = bodyText.split(/\r?\n/)[0].slice(0, 36);
      const issueTitle = `[アイデア] ${formState.ideaGenre}: ${firstLine}`;
      const formattedText = [
        '💡【HackerGames ゲームアイデア】',
        `■ ジャンル: ${formState.ideaGenre}`,
        `■ ニックネーム: ${nickname}`,
        '■ アイデア内容:',
        bodyText,
        '',
        '---',
        `📱 送信元環境: ${envInfo.screen} / ${envInfo.inputLabel} / ${envInfo.browser} (${envInfo.timestamp})`,
      ].join('\n');

      return {
        ok: true,
        issueTitle,
        formattedText,
        labels: 'enhancement',
      };
    }

    const bugText = formState.bugBody.trim();
    if (!bugText) {
      return {
        ok: false,
        focusSelector: '#fbBugBody',
        errorMsg: '🐞 起きたこと（症状）をひとこと入力してね！',
      };
    }

    const gameLabel = getGameDisplayLabel(formState.bugGameId, currentGame, gamesList);
    const firstLine = bugText.split(/\r?\n/)[0].slice(0, 36);
    const issueTitle = `[バグ報告] ${gameLabel}: ${firstLine}`;
    const formattedText = [
      '🐞【HackerGames バグ報告】',
      `■ 発生したゲーム: ${gameLabel}`,
      '■ 起きたこと:',
      bugText,
      '',
      '■ 端末環境情報（自動取得）:',
      `- 画面サイズ: ${envInfo.screen}`,
      `- 入力モード: ${envInfo.inputLabel}`,
      `- ブラウザ種別: ${envInfo.browser}`,
      `- 発生日時: ${envInfo.timestamp}`,
      `- URL: ${envInfo.url}`,
      '',
      '📸 スクリーンショットがあれば、このまま一緒に貼り付けて送ってください！',
    ].join('\n');

    return {
      ok: true,
      issueTitle,
      formattedText,
      labels: 'bug',
    };
  };

  const renderGameOptionsHtml = () => {
    const options = [
      ...gamesList.map((g) => ({
        id: g.meta.id,
        label: `${g.meta.emoji || '🎮'} ${g.meta.title}`,
      })),
    ];

    if (
      isPlayingGame &&
      currentGame &&
      currentGame.meta &&
      !options.some((o) => o.id === currentGame.meta.id)
    ) {
      options.unshift({
        id: currentGame.meta.id,
        label: `${currentGame.meta.emoji || '🎮'} ${currentGame.meta.title}`,
      });
    }

    options.push(
      { id: '__portal__', label: '🌐 ポータル全体・トップ画面' },
      { id: '__other__', label: '🤔 その他・わからない' }
    );

    return options
      .map(
        (opt) =>
          `<option value="${escapeHtml(opt.id)}" ${opt.id === formState.bugGameId ? 'selected' : ''}>${escapeHtml(opt.label)}</option>`
      )
      .join('');
  };

  const renderIdeaTab = () => {
    const genreChipsHtml = IDEA_GENRES.map((g) => {
      const pureName = g.label.replace(/^[^\s]+\s/, '');
      const isActive = formState.ideaGenre === pureName;
      return `
        <button
          type="button"
          class="feedback-chip ${isActive ? 'is-active' : ''}"
          data-genre="${escapeHtml(pureName)}"
          aria-pressed="${isActive}"
        >${escapeHtml(g.label)}</button>
      `;
    }).join('');

    return `
      <div class="feedback-form" role="tabpanel" aria-label="ゲームアイデアを送る">
        <div class="feedback-field">
          <label class="feedback-label" for="fbIdeaNickname">
            ニックネーム <span class="feedback-optional">任意</span>
          </label>
          <input
            type="text"
            id="fbIdeaNickname"
            class="feedback-input"
            maxlength="32"
            placeholder="例：ハッカー太郎（書かなくてもOK！）"
            value="${escapeHtml(formState.ideaNickname)}"
          />
        </div>

        <div class="feedback-field">
          <span class="feedback-label">ジャンルを選ぶ</span>
          <div class="feedback-chip-group" role="group" aria-label="ジャンル選択">
            ${genreChipsHtml}
          </div>
        </div>

        <div class="feedback-field">
          <label class="feedback-label" for="fbIdeaBody">
            こんなゲームが遊びたい！ <span class="feedback-required">必須</span>
          </label>
          <textarea
            id="fbIdeaBody"
            class="feedback-textarea"
            rows="4"
            placeholder="例：理科の元素記号を合体させるパズルや、友達と競えるリズムゲームがあったら遊びたい！"
          >${escapeHtml(formState.ideaBody)}</textarea>
        </div>

        <div class="feedback-screenshot-box is-idea">
          <span class="feedback-ss-icon" aria-hidden="true">🚀</span>
          <p class="feedback-ss-text">
            <strong>採用されたアイデアは数日以内にゲーム化されるかも！？</strong><br />
            手描きメモやイメージ画像があれば、SNSやGitHubにそのまま貼って教えてね！
          </p>
        </div>
      </div>
    `;
  };

  const renderBugTab = () => {
    const quickChipsHtml = BUG_QUICK_CHIPS.map(
      (chip) =>
        `<button type="button" class="feedback-quick-chip" data-bug-chip="${escapeHtml(chip)}">+ ${escapeHtml(chip)}</button>`
    ).join('');

    return `
      <div class="feedback-form" role="tabpanel" aria-label="バグ・フリーズを報告する">
        <div class="feedback-field">
          <label class="feedback-label" for="fbBugGame">
            発生したゲーム
            ${isPlayingGame ? '<span class="feedback-auto-badge">プレイ中を自動選択中✨</span>' : ''}
          </label>
          <select id="fbBugGame" class="feedback-select">
            ${renderGameOptionsHtml()}
          </select>
        </div>

        <div class="feedback-field">
          <label class="feedback-label" for="fbBugBody">
            起きたこと（フリーズ・表示崩れ・音が鳴らない等） <span class="feedback-required">必須</span>
          </label>
          <div class="feedback-quick-chips" aria-label="よくある症状をワンタップ入力">
            ${quickChipsHtml}
          </div>
          <textarea
            id="fbBugBody"
            class="feedback-textarea"
            rows="4"
            placeholder="例：ステージ2の途中でボタンが反応しなくなった / スマホだとスコアの文字が切れている"
          >${escapeHtml(formState.bugBody)}</textarea>
        </div>

        <div class="feedback-env-card" aria-label="自動取得された端末環境情報">
          <div class="feedback-env-title">🖥️ 端末環境情報（自動で添付されます）</div>
          <div class="feedback-env-grid">
            <div class="feedback-env-item"><span>📐 画面サイズ</span><strong>${escapeHtml(envInfo.screen)}</strong></div>
            <div class="feedback-env-item"><span>🎮 入力方式</span><strong>${escapeHtml(envInfo.inputLabel)}</strong></div>
            <div class="feedback-env-item"><span>🌐 ブラウザ</span><strong>${escapeHtml(envInfo.browser)}</strong></div>
            <div class="feedback-env-item"><span>🕒 発生日時</span><strong>${escapeHtml(envInfo.timestamp)}</strong></div>
          </div>
        </div>

        <div class="feedback-screenshot-box">
          <span class="feedback-ss-icon" aria-hidden="true">📸</span>
          <p class="feedback-ss-text">
            <strong>スクリーンショットを一緒に送ってくれると、AI社員がそのまま数分でデバッグします！</strong>
          </p>
        </div>
      </div>
    `;
  };

  const render = () => {
    const isIdea = formState.activeTab === 'idea';

    overlay.innerHTML = `
      <div class="concierge-modal concierge-modal-wide feedback-modal">
        <div class="concierge-header">
          <div class="concierge-title-wrap">
            <span class="concierge-bot-icon feedback-bot-icon" aria-hidden="true">${isIdea ? '💡' : '🐞'}</span>
            <div>
              <h2 class="concierge-title">ライブ開発ストーリー参加ボックス</h2>
              <p class="concierge-subtitle">みんなのアイデア＆バグ報告で毎日レベルアップ中！</p>
            </div>
          </div>
          <button type="button" class="icon-btn modal-close-btn" data-action="close" aria-label="閉じる">✕</button>
        </div>

        <div class="feedback-tabs" role="tablist" aria-label="送信モード選択">
          <button
            type="button"
            role="tab"
            class="feedback-tab-btn ${isIdea ? 'is-active' : ''}"
            data-tab="idea"
            aria-selected="${isIdea}"
          >
            💡 ゲームアイデアを送る
          </button>
          <button
            type="button"
            role="tab"
            class="feedback-tab-btn ${!isIdea ? 'is-active' : ''}"
            data-tab="bug"
            aria-selected="${!isIdea}"
          >
            🐞 バグ・フリーズを報告する
          </button>
        </div>

        ${isIdea ? renderIdeaTab() : renderBugTab()}

        <div class="feedback-actions">
          <button type="button" class="primary-btn feedback-copy-btn" data-action="copy">
            📋 報告テキストをコピー（Discord・X・Facebookにスクショと一緒に貼る）
          </button>
          <button type="button" class="feedback-github-btn" data-action="github">
            🐙 GitHub Issues で直接送る
          </button>
        </div>
      </div>
    `;

    bindEvents();
  };

  const bindEvents = () => {
    overlay.querySelector('[data-action="close"]')?.addEventListener('click', () => close());

    overlay.querySelectorAll('.feedback-tab-btn[data-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        const nextTab = tabBtn.dataset.tab;
        if (!nextTab || nextTab === formState.activeTab) return;
        playSfx('click');
        syncInputsFromDom();
        formState.activeTab = nextTab;
        render();
      });
    });

    overlay.querySelectorAll('.feedback-chip[data-genre]').forEach((chipBtn) => {
      chipBtn.addEventListener('click', () => {
        playSfx('click');
        syncInputsFromDom();
        formState.ideaGenre = chipBtn.dataset.genre || 'その他';
        render();
      });
    });

    overlay.querySelectorAll('.feedback-quick-chip[data-bug-chip]').forEach((chipBtn) => {
      chipBtn.addEventListener('click', () => {
        playSfx('click');
        const text = chipBtn.dataset.bugChip || '';
        const ta = overlay.querySelector('#fbBugBody');
        if (!ta || !text) return;
        const current = ta.value.trim();
        if (!current) {
          ta.value = text;
        } else if (!current.includes(text)) {
          ta.value = `${current}\n${text}`;
        }
        formState.bugBody = ta.value;
        ta.focus();
      });
    });

    overlay.querySelector('[data-action="copy"]')?.addEventListener('click', async () => {
      const payload = buildPayload();
      if (!payload.ok) {
        playSfx('wrong');
        showLocalToast(payload.errorMsg, onToast);
        overlay.querySelector(payload.focusSelector)?.focus();
        return;
      }

      const copied = await copyText(payload.formattedText);
      if (copied) {
        playSfx('correct');
        showLocalToast(
          '📋 報告テキストをコピーしました！Discord・X・Facebookにスクショと一緒に貼り付けてね✨',
          onToast
        );
      } else {
        playSfx('wrong');
        showLocalToast('⚠️ コピーに失敗しました。手動で選択してコピーしてね', onToast);
      }
    });

    overlay.querySelector('[data-action="github"]')?.addEventListener('click', () => {
      const payload = buildPayload();
      if (!payload.ok) {
        playSfx('wrong');
        showLocalToast(payload.errorMsg, onToast);
        overlay.querySelector(payload.focusSelector)?.focus();
        return;
      }

      playSfx('powerup');
      const issueUrl = `${GITHUB_ISSUES_NEW_URL}?title=${encodeURIComponent(payload.issueTitle)}&body=${encodeURIComponent(payload.formattedText)}&labels=${encodeURIComponent(payload.labels)}`;
      window.open(issueUrl, '_blank', 'noopener,noreferrer');
      showLocalToast('🐙 GitHub Issues を開きました！スクショもそのまま貼れるよ📸', onToast);
    });
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      close();
    }
  });

  document.body.appendChild(overlay);
  document.body.classList.add('modal-open');
  window.addEventListener('keydown', onKeyDown);
  playSfx('click');

  activeModalState = { overlay, close };
  render();

  return { close };
}

export default openFeedbackModal;
