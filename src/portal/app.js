/**
 * HackerGames Portal - Main Application
 * 検索・絞り込み・ソート・YES/NOコンシェルジュ・音量トグル・シーズン表示・即プレイ＆ハッシュルーティング
 */

import { createCoreContext, input, score, sound } from '../core/index.js';
import { games, upcomingGames, getGameById } from '../games/registry.js';
import { createConcierge } from './concierge.js';
import { openFeedbackModal } from './feedback.js';

const LIKES_STORAGE_KEY = 'hackergames:likes';

const FEATURED_GAME_PICKS = [
  { id: 'connect4-ai', badge: '🔥 思考バトル', pitch: '5つのAIとガチ対戦！頭脳フル回転の定番ボードゲーム' },
  { id: 'lever-lab', badge: '🔬 中学理科', pitch: 'てこ・輪軸・滑車を画面で体感実験！学校の理科がわかる' },
  { id: 'morse-learn', badge: '📡 体験ラボ', pitch: 'トン・ツーを鳴らして覚える！ワクワク通信トレーニング' },
  { id: 'vocab-jhs1', badge: '📘 英語の基礎', pitch: 'ネイティブ音声つき！中1の基礎英単語をゲーム感覚で暗記' },
];

const CATEGORY_TABS = [
  { id: 'all', label: '✨ すべて' },
  { id: 'liked', label: '❤️ お気に入り' },
  { id: 'arcade', label: '🕹️ アーケード' },
  { id: 'puzzle', label: '🧩 パズル' },
  { id: 'study', label: '📚 学習' },
];

const CATEGORY_LABELS = {
  arcade: '🕹️ アーケード',
  puzzle: '🧩 パズル',
  study: '📚 学習',
  story: '📖 ストーリー',
  tool: '🛠️ ツール',
};

const GRADE_LABELS = {
  all: '全学年',
  jhs1: '中1',
  jhs2: '中2',
  jhs3: '中3',
};

const PLAY_TIME_ORDER = {
  short: 1,
  medium: 2,
};

const state = {
  query: '',
  category: 'all',
  grade: 'all',
  sort: 'recommended',
};

let activeGame = null;
let activeInstance = null;
let toastTimerId = null;
let likeRerenderTimerId = null;
let concierge = null;
let likedGameIds = loadLikedGameIds();

// DOM refs
const els = {};

function loadLikedGameIds() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return new Set(parsed.filter((id) => typeof id === 'string' && id.length > 0));
      }
      if (parsed && typeof parsed === 'object') {
        return new Set(Object.keys(parsed).filter((id) => Boolean(parsed[id])));
      }
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
}

function saveLikedGameIds(idSet) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify([...idSet]));
    }
  } catch {
    // ignore storage errors
  }
}

function isGameLiked(gameId) {
  return Boolean(gameId && likedGameIds.has(gameId));
}

function getLikedCount() {
  return games.filter((g) => g && g.meta && isGameLiked(g.meta.id)).length;
}

function applyLikeButtonState(btn, gameTitle, liked) {
  if (!btn) return;
  btn.classList.toggle('is-liked', liked);
  btn.setAttribute('aria-pressed', String(liked));
  const actionLabel = liked ? 'お気に入りを解除' : '高評価（お気に入り）に登録';
  btn.title = liked ? 'お気に入り解除' : '高評価（お気に入り）';
  btn.setAttribute('aria-label', gameTitle ? `${gameTitle} を${actionLabel}` : actionLabel);
  const heartEl = btn.querySelector('.like-heart');
  if (heartEl) {
    heartEl.textContent = liked ? '❤️' : '🤍';
  }
}

function triggerHeartPop(btn) {
  if (!btn) return;
  btn.classList.remove('is-popping');
  void btn.offsetWidth;
  btn.classList.add('is-popping');

  if (btn._popTimerId) {
    clearTimeout(btn._popTimerId);
  }
  btn._popTimerId = setTimeout(() => {
    btn.classList.remove('is-popping');
    btn._popTimerId = null;
  }, 520);
}

function toggleGameLike(gameId) {
  if (!gameId) return false;
  const nowLiked = !likedGameIds.has(gameId);
  if (nowLiked) {
    likedGameIds.add(gameId);
  } else {
    likedGameIds.delete(gameId);
  }
  saveLikedGameIds(likedGameIds);
  sound.play(nowLiked ? 'powerup' : 'click');

  const game = getGameById(gameId);
  const title = game?.meta?.title || gameId;
  showToast(nowLiked ? `❤️ 『${title}』を高評価したよ！` : `🤍 『${title}』の高評価を解除しました`);

  updateCategoryTabsUI();
  renderHeroStats();
  return nowLiked;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatGradeText(grades) {
  if (!Array.isArray(grades) || grades.length === 0 || grades.includes('all')) {
    return '🎓 全学年OK';
  }
  const labels = grades.map((g) => GRADE_LABELS[g] || g);
  return `🎓 ${labels.join('・')}`;
}

function formatPlayTime(playTime) {
  return playTime === 'medium' ? '⏱️ 3〜5分' : '⚡ 1〜2分';
}

function matchesGrade(gameGrades, selectedGrade) {
  if (selectedGrade === 'all') return true;
  if (!Array.isArray(gameGrades) || gameGrades.length === 0) return true;
  return gameGrades.includes('all') || gameGrades.includes(selectedGrade);
}

function showToast(message) {
  if (!els.toast) return;
  els.toast.textContent = message;
  els.toast.classList.add('is-visible');
  if (toastTimerId !== null) {
    clearTimeout(toastTimerId);
  }
  toastTimerId = setTimeout(() => {
    if (els.toast) {
      els.toast.classList.remove('is-visible');
    }
    toastTimerId = null;
  }, 2400);
}

async function copyTextToClipboard(text) {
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

function getFilteredAndSortedGames() {
  const q = state.query.trim().toLowerCase();

  const filtered = games
    .map((game, index) => ({ game, index }))
    .filter(({ game }) => {
      if (!game || !game.meta || game.meta.hidden) return false;
      const meta = game.meta;

      if (state.category === 'liked') {
        if (!isGameLiked(meta.id)) {
          return false;
        }
      } else if (state.category !== 'all' && meta.category !== state.category) {
        return false;
      }

      if (!matchesGrade(meta.grade, state.grade)) {
        return false;
      }

      if (q) {
        const haystack = [
          meta.id,
          meta.title,
          meta.subtitle,
          ...(Array.isArray(meta.tags) ? meta.tags : []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }

      return true;
    });

  filtered.sort((a, b) => {
    const metaA = a.game.meta;
    const metaB = b.game.meta;

    if (state.sort === 'newest') {
      const orderA = Number.isFinite(metaA.releaseOrder) ? metaA.releaseOrder : a.index;
      const orderB = Number.isFinite(metaB.releaseOrder) ? metaB.releaseOrder : b.index;
      if (orderB !== orderA) return orderB - orderA;
      return b.index - a.index;
    }

    if (state.sort === 'likes') {
      const likedA = isGameLiked(metaA.id) ? 1 : 0;
      const likedB = isGameLiked(metaB.id) ? 1 : 0;
      if (likedB !== likedA) return likedB - likedA;
      return a.index - b.index;
    }

    if (state.sort === 'highscore') {
      const bestDiff = score.getBest(metaB.id) - score.getBest(metaA.id);
      return bestDiff !== 0 ? bestDiff : a.index - b.index;
    }

    if (state.sort === 'unplayed') {
      const unplayedA = score.getBest(metaA.id) === 0 ? 1 : 0;
      const unplayedB = score.getBest(metaB.id) === 0 ? 1 : 0;
      if (unplayedB !== unplayedA) return unplayedB - unplayedA;
      return a.index - b.index;
    }

    if (state.sort === 'quick') {
      const timeA = PLAY_TIME_ORDER[metaA.playTime] || 99;
      const timeB = PLAY_TIME_ORDER[metaB.playTime] || 99;
      if (timeA !== timeB) return timeA - timeB;
      return a.index - b.index;
    }

    return a.index - b.index;
  });

  return filtered.map((item) => item.game);
}

function updateSeasonDisplay() {
  const info = score.getSeasonInfo();
  if (els.seasonPill) {
    els.seasonPill.innerHTML = `<span>${escapeHtml(info.label)}</span><span>/</span><span class="season-days">残り${info.daysLeft}日</span>`;
  }
}

function updateInputModeUI(mode = input.getMode()) {
  const isTouch = mode === 'touch';
  const icon = isTouch ? '📱' : '⌨️';
  const text = isTouch ? 'タッチ' : 'キーボード';
  const title = isTouch
    ? '現在：タッチモード（クリックでキーボードモードへ切替）'
    : '現在：キーボードモード（クリックでタッチモードへ切替）';

  [els.portalModeBtn, els.playModeBtn].forEach((btn) => {
    if (!btn) return;
    btn.title = title;
    btn.setAttribute('aria-label', title);
    btn.innerHTML = `<span aria-hidden="true">${icon}</span><span class="mode-label-text">${text}</span>`;
  });
}

function updateMuteUI() {
  const muted = sound.isMuted();
  const icon = muted ? '🔇' : '🔊';
  const label = muted ? 'ミュート中（クリックで音ON）' : 'サウンドON（クリックでミュート）';

  [els.portalMuteBtn, els.playMuteBtn].forEach((btn) => {
    if (!btn) return;
    btn.textContent = icon;
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.classList.toggle('is-muted', muted);
  });
}

function updatePlayBestUI(gameId) {
  if (!els.playBestPill || !gameId) return;
  const best = score.getBest(gameId);
  els.playBestPill.textContent = best > 0 ? `🏆 今月BEST ${best.toLocaleString()}` : '🏆 今月未記録';
}

function updatePlayLikeUI(gameId) {
  if (!els.playLikeBtn || !gameId) return;
  const game = getGameById(gameId);
  const title = game?.meta?.title || '';
  applyLikeButtonState(els.playLikeBtn, title, isGameLiked(gameId));
}

function renderHeroStats() {
  if (!els.heroStats) return;
  const playedCount = games.filter((g) => g && g.meta && score.getBest(g.meta.id) > 0).length;
  const likedCount = getLikedCount();
  els.heroStats.textContent = `全${games.length}タイトル配信中 ・ 今月プレイ済み ${playedCount}/${games.length} ・ ❤️ お気に入り ${likedCount}`;
}

function renderGameCards() {
  if (!els.gamesGrid) return;
  if (likeRerenderTimerId !== null) {
    clearTimeout(likeRerenderTimerId);
    likeRerenderTimerId = null;
  }

  const list = getFilteredAndSortedGames();

  if (els.gamesCount) {
    els.gamesCount.textContent = `${list.length} / ${games.length} タイトル`;
  }

  renderHeroStats();

  if (list.length === 0) {
    const isLikedEmpty = state.category === 'liked' && getLikedCount() === 0 && !state.query.trim() && state.grade === 'all';
    els.gamesGrid.innerHTML = isLikedEmpty
      ? `
      <div class="empty-state">
        <div class="empty-state-emoji" aria-hidden="true">💖</div>
        <h3 class="empty-state-title">まだお気に入り（ハート）がないよ</h3>
        <p class="empty-state-desc">気になるゲームの 🤍 ハートボタンをポチッと押すと、ここにお気に入り一覧ができるよ！</p>
        <button type="button" class="primary-btn" id="resetFiltersBtn">🎮 すべてのゲームを見る</button>
      </div>
    `
      : `
      <div class="empty-state">
        <div class="empty-state-emoji" aria-hidden="true">🔍</div>
        <h3 class="empty-state-title">条件に合うゲームが見つからなかったよ</h3>
        <p class="empty-state-desc">キーワードやフィルタをリセットするか、コンシェルジュに相談してみよう！</p>
        <button type="button" class="primary-btn" id="resetFiltersBtn">🔄 条件をリセット</button>
      </div>
    `;
    const resetBtn = document.getElementById('resetFiltersBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        sound.play('click');
        resetFilters();
      });
    }
    return;
  }

  els.gamesGrid.innerHTML = list
    .map((game) => {
      const meta = game.meta;
      const accent = meta.accent || '#0ea5e9';
      const liked = isGameLiked(meta.id);
      const best = score.getBest(meta.id);
      const bestBadge =
        best > 0
          ? `<span class="best-badge">🏆 ${best.toLocaleString()}</span>`
          : `<span class="best-badge is-new">✨ NEW / 未プレイ</span>`;
      const categoryLabel = CATEGORY_LABELS[meta.category] || '🎮 ゲーム';
      const tagsHtml = Array.isArray(meta.tags)
        ? meta.tags
            .slice(0, 4)
            .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
            .join('')
        : '';

      return `
        <article
          class="game-card"
          role="button"
          tabindex="0"
          data-game-id="${escapeHtml(meta.id)}"
          style="--card-accent: ${escapeHtml(accent)}"
          aria-label="${escapeHtml(meta.title)} をプレイする"
        >
          <div class="game-card-head">
            <div class="game-emoji-box" aria-hidden="true">${escapeHtml(meta.emoji || '🎮')}</div>
            <div class="game-head-right">
              <div class="game-badges-top">
                ${bestBadge}
                <span class="category-chip">${escapeHtml(categoryLabel)}</span>
              </div>
              <button
                type="button"
                class="like-btn ${liked ? 'is-liked' : ''}"
                data-like-id="${escapeHtml(meta.id)}"
                aria-pressed="${liked}"
                aria-label="${escapeHtml(meta.title)} を${liked ? 'お気に入りを解除' : '高評価（お気に入り）に登録'}"
                title="${liked ? 'お気に入り解除' : '高評価（お気に入り）'}"
              >
                <span class="like-heart" aria-hidden="true">${liked ? '❤️' : '🤍'}</span>
              </button>
            </div>
          </div>

          <div class="game-card-body">
            <h3 class="game-title">${escapeHtml(meta.title)}</h3>
            <p class="game-subtitle">${escapeHtml(meta.subtitle || '')}</p>
          </div>

          <div class="game-meta-row">
            <span class="meta-pill">${escapeHtml(formatGradeText(meta.grade))}</span>
            <span class="meta-pill">${escapeHtml(formatPlayTime(meta.playTime))}</span>
          </div>

          ${tagsHtml ? `<div class="game-tags-row">${tagsHtml}</div>` : ''}

          <div class="game-card-footer">
            <span class="controls-note">🎮 ${escapeHtml(meta.controls || 'タップ / キーボード')}</span>
            <span class="play-cta">▶ PLAY</span>
          </div>
        </article>
      `;
    })
    .join('');

  els.gamesGrid.querySelectorAll('.game-card[data-game-id]').forEach((card) => {
    const launch = () => {
      const gameId = card.dataset.gameId;
      if (!gameId) return;
      sound.play('click');
      openGame(gameId);
    };
    card.addEventListener('click', launch);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        launch();
      }
    });
  });

  els.gamesGrid.querySelectorAll('.like-btn[data-like-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gameId = btn.dataset.likeId;
      if (!gameId) return;
      const nowLiked = toggleGameLike(gameId);
      const game = getGameById(gameId);
      applyLikeButtonState(btn, game?.meta?.title || '', nowLiked);
      triggerHeartPop(btn);

      if (state.category === 'liked' || state.sort === 'likes') {
        if (likeRerenderTimerId !== null) {
          clearTimeout(likeRerenderTimerId);
        }
        likeRerenderTimerId = setTimeout(() => {
          likeRerenderTimerId = null;
          renderGameCards();
        }, 360);
      }
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.stopPropagation();
      }
    });
  });
}

function renderFeaturedCards() {
  if (!els.featuredGrid) return;

  const cardsHtml = FEATURED_GAME_PICKS.map((pick) => {
    const game = getGameById(pick.id);
    if (!game || !game.meta || game.meta.hidden) return '';
    const m = game.meta;
    const accent = m.accent || '#0ea5e9';
    const best = score.getBest(m.id);
    return `
      <article
        class="featured-card"
        role="button"
        tabindex="0"
        data-featured-id="${escapeHtml(m.id)}"
        style="--card-accent: ${escapeHtml(accent)}"
      >
        <div class="featured-card-top">
          <span class="featured-badge">${escapeHtml(pick.badge)}</span>
          <span class="featured-emoji" aria-hidden="true">${escapeHtml(m.emoji || '🎮')}</span>
        </div>
        <h3 class="featured-title">${escapeHtml(m.title)}</h3>
        <p class="featured-pitch">${escapeHtml(pick.pitch)}</p>
        <div class="featured-card-foot">
          <span class="featured-meta">${best > 0 ? `🏆 ${best.toLocaleString()}` : escapeHtml(formatGradeText(m.grade))}</span>
          <span class="featured-play-cta">▶ いますぐ遊ぶ</span>
        </div>
      </article>
    `;
  }).join('');

  els.featuredGrid.innerHTML = cardsHtml;

  els.featuredGrid.querySelectorAll('.featured-card[data-featured-id]').forEach((card) => {
    const launch = () => {
      const id = card.dataset.featuredId;
      if (!id) return;
      sound.play('click');
      openGame(id, { updateHash: true });
    };
    card.addEventListener('click', launch);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        launch();
      }
    });
  });
}

function renderUpcomingCards() {
  if (!els.upcomingGrid) return;

  els.upcomingGrid.innerHTML = upcomingGames
    .map((item) => {
      const accent = item.accent || '#8b5cf6';
      return `
        <article
          class="upcoming-card"
          role="button"
          tabindex="0"
          data-upcoming-title="${escapeHtml(item.title)}"
          style="--card-accent: ${escapeHtml(accent)}"
        >
          <div class="upcoming-top">
            <span class="upcoming-emoji" aria-hidden="true">${escapeHtml(item.emoji || '🚀')}</span>
            <span class="coming-soon-badge">🚧 ${escapeHtml(item.statusLabel || 'Coming Soon')}</span>
          </div>
          <h3 class="upcoming-title">${escapeHtml(item.title)}</h3>
          <p class="upcoming-sub">${escapeHtml(item.subtitle || '')}</p>
          <div class="game-meta-row">
            <span class="meta-pill">${escapeHtml(formatGradeText(item.grade))}</span>
            <span class="meta-pill">${escapeHtml(CATEGORY_LABELS[item.category] || '🎮 新作')}</span>
          </div>
        </article>
      `;
    })
    .join('');

  els.upcomingGrid.querySelectorAll('.upcoming-card').forEach((card) => {
    const notify = () => {
      sound.play('click');
      const title = card.dataset.upcomingTitle || '新作ゲーム';
      showToast(`🚧 『${title}』は鋭意開発中！公開をお楽しみに✨`);
    };
    card.addEventListener('click', notify);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        notify();
      }
    });
  });
}

function resetFilters() {
  state.query = '';
  state.category = 'all';
  state.grade = 'all';
  state.sort = 'recommended';

  if (els.searchInput) els.searchInput.value = '';
  if (els.searchClearBtn) els.searchClearBtn.hidden = true;
  if (els.gradeSelect) els.gradeSelect.value = 'all';
  if (els.sortSelect) els.sortSelect.value = 'recommended';

  updateCategoryTabsUI();
  renderGameCards();
}

function updateCategoryTabsUI() {
  if (!els.categoryTabs) return;
  const likedCount = getLikedCount();
  els.categoryTabs.querySelectorAll('.tab-btn').forEach((btn) => {
    const isActive = btn.dataset.category === state.category;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));

    if (btn.dataset.category === 'liked') {
      const countEl = btn.querySelector('.tab-like-count');
      if (countEl) {
        countEl.textContent = String(likedCount);
      }
    }
  });
}

function teardownActiveGame() {
  if (activeInstance && typeof activeInstance.destroy === 'function') {
    try {
      activeInstance.destroy();
    } catch (err) {
      console.error('[portal] game destroy error:', err);
    }
  }
  activeInstance = null;
  activeGame = null;
  sound.stopBgm();

  if (els.gameStage) {
    els.gameStage.innerHTML = '';
  }
}

function exitToPortal({ updateHash = true } = {}) {
  teardownActiveGame();

  if (els.playView) els.playView.hidden = true;
  if (els.portalView) els.portalView.hidden = false;
  document.body.classList.remove('is-playing');
  document.title = 'HackerGames | 中学生のためのワクワク・ミニゲーム広場';

  if (updateHash && window.location.hash.startsWith('#play/')) {
    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    } else {
      window.location.hash = '';
    }
  }

  updateSeasonDisplay();
  updateCategoryTabsUI();
  renderFeaturedCards();
  renderGameCards();
}

function openGame(gameId, { updateHash = true } = {}) {
  const game = getGameById(gameId);
  if (!game || typeof game.mount !== 'function') {
    showToast('⚠️ 指定されたゲームが見つかりませんでした');
    exitToPortal({ updateHash: true });
    return;
  }

  if (concierge && concierge.isOpen()) {
    concierge.close();
  }

  teardownActiveGame();
  activeGame = game;

  const meta = game.meta || { id: gameId, title: gameId, emoji: '🎮' };

  if (els.playGameEmoji) els.playGameEmoji.textContent = meta.emoji || '🎮';
  if (els.playGameTitle) els.playGameTitle.textContent = meta.title || gameId;
  updatePlayBestUI(meta.id);
  updatePlayLikeUI(meta.id);
  updateInputModeUI();
  updateMuteUI();

  if (els.portalView) els.portalView.hidden = true;
  if (els.playView) els.playView.hidden = false;
  document.body.classList.add('is-playing');
  document.title = `${meta.title} | HackerGames`;

  if (updateHash) {
    const targetHash = `#play/${encodeURIComponent(meta.id)}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }

  // スコア更新時にプレイヘッダーの今月ベスト表示もリアルタイム同期する
  const baseCtx = createCoreContext(() => {
    sound.play('click');
    exitToPortal({ updateHash: true });
  });

  const wrappedScore = {
    ...baseCtx.score,
    submit(id, value) {
      const res = baseCtx.score.submit(id, value);
      if (activeGame && activeGame.meta && activeGame.meta.id === id) {
        updatePlayBestUI(id);
      }
      return res;
    },
  };

  const ctx = {
    ...baseCtx,
    score: wrappedScore,
  };

  try {
    activeInstance = game.mount(els.gameStage, ctx) || null;
  } catch (err) {
    console.error('[portal] game mount error:', err);
    sound.stopBgm();
    els.gameStage.innerHTML = `
      <div class="game-error-box">
        <div style="font-size:2.4rem">💥</div>
        <h3 style="margin:0">ゲームの起動中にエラーが発生しました</h3>
        <p style="margin:0;color:var(--text-secondary);font-size:0.86rem">${escapeHtml(err && err.message ? err.message : 'Unknown error')}</p>
        <button type="button" class="primary-btn" id="errorBackBtn">← ポータルへ戻る</button>
      </div>
    `;
    const backBtn = document.getElementById('errorBackBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => exitToPortal({ updateHash: true }));
    }
  }
}

function parsePlayHash(hash) {
  const match = String(hash || '').match(/^#play\/([^/?#]+)/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function syncRouteFromHash() {
  const gameId = parsePlayHash(window.location.hash);
  if (gameId) {
    if (!activeGame || !activeGame.meta || activeGame.meta.id !== gameId) {
      openGame(gameId, { updateHash: false });
    }
  } else if (activeGame) {
    exitToPortal({ updateHash: false });
  }
}

function handleToggleInputMode() {
  const next = input.getMode() === 'touch' ? 'keyboard' : 'touch';
  input.setMode(next);
  sound.play('click');
  showToast(next === 'touch' ? '📱 タッチモードに切り替えました' : '⌨️ キーボードモードに切り替えました');
}

function handleToggleMute() {
  const nowMuted = sound.toggleMute();
  updateMuteUI();
  if (!nowMuted) {
    sound.play('click');
  }
  showToast(nowMuted ? '🔇 サウンドをミュートしました' : '🔊 サウンドをONにしました');
}

function buildShell() {
  const app = document.getElementById('app');
  if (!app) return;

  const categoryTabsHtml = CATEGORY_TABS.map((tab) => {
    const extraClass = tab.id === 'liked' ? ' tab-btn-liked' : '';
    const countBadge = tab.id === 'liked' ? ` <span class="tab-like-count">${getLikedCount()}</span>` : '';
    return `<button type="button" class="tab-btn${extraClass} ${tab.id === state.category ? 'is-active' : ''}" data-category="${tab.id}" aria-pressed="${tab.id === state.category}">${tab.label}${countBadge}</button>`;
  }).join('');

  app.innerHTML = `
    <div id="portalView" class="portal-view">
      <header class="portal-header">
        <div class="portal-header-inner">
          <div class="brand-group">
            <button type="button" id="brandLogoBtn" class="brand-logo" aria-label="HackerGames トップへ">
              <span class="brand-mark" aria-hidden="true">⚡</span>
              <span class="brand-name">HackerGames</span>
            </button>
            <div id="seasonPill" class="season-pill" aria-label="現在のシーズン情報"></div>
          </div>

          <div class="header-controls">
            <button type="button" id="portalModeBtn" class="mode-badge-btn"></button>
            <button type="button" id="portalMuteBtn" class="icon-btn"></button>
            <button type="button" id="openConciergeBtn" class="concierge-launch-btn">
              <span aria-hidden="true">🤖</span>
              <span>コンシェルジュ</span>
            </button>
          </div>
        </div>
      </header>

      <main class="portal-main">
        <section class="featured-section" aria-label="クリエイターのおすすめゲーム4選">
          <div class="featured-head">
            <div class="featured-head-copy">
              <span class="featured-free-pill">✨ 登録不要・完全無料・0秒プレイ</span>
              <h1 class="featured-heading">🌟 まずはコレ！クリエイターのおすすめ4選</h1>
            </div>
            <p class="featured-subcopy">中学生がワクワクして、勉強にも役立つ厳選タイトル。押した瞬間にすぐ遊べます！</p>
          </div>
          <div id="featuredGrid" class="featured-grid"></div>
        </section>

        <section class="hero-banner" aria-label="ポータル紹介">
          <div class="hero-copy">
            <div class="hero-kicker">🎮 スマホ・タブレット・PC ぜんぶ対応</div>
            <h2 class="hero-title">全タイトルから探す・診断でみつける</h2>
            <p class="hero-desc">
              今月のハイスコアを更新してDiscordでシェアしよう！
              <br />
              <strong id="heroStats" class="hero-stats"></strong>
            </p>
          </div>
          <div class="hero-actions">
            <button type="button" id="heroConciergeBtn" class="primary-btn">
              🤖 YES/NO おすすめ診断
            </button>
            <button type="button" id="heroGachaBtn" class="secondary-btn">
              🎲 おまかせガチャ
            </button>
            <button type="button" id="heroFeedbackBtn" class="feedback-hero-btn">
              💡 アイデア募集・🐞 バグ報告
            </button>
          </div>
        </section>

        <section class="live-dev-banner" aria-label="ライブ開発のお知らせ">
          <div class="live-dev-content">
            <span class="live-dev-badge">LIVE</span>
            <p class="live-dev-text">
              🛠️ ライブ開発中！みんなのアイデアとバグ報告（スクショ歓迎）で毎日アップデート中
            </p>
          </div>
          <button type="button" id="liveDevOpenBtn" class="live-dev-btn">
            参加してみる →
          </button>
        </section>

        <section class="filter-panel" aria-label="ゲーム検索と絞り込み">
          <div class="filter-top-row">
            <div class="search-box">
              <span class="search-icon" aria-hidden="true">🔍</span>
              <input
                type="search"
                id="searchInput"
                class="search-input"
                placeholder="タイトル・タグで検索（例：英単語、AI、海戦...）"
                autocomplete="off"
              />
              <button type="button" id="searchClearBtn" class="search-clear-btn" aria-label="検索をクリア" hidden>✕</button>
            </div>

            <div class="select-group">
              <select id="gradeSelect" class="filter-select" aria-label="対象学年フィルタ">
                <option value="all">🎓 全学年</option>
                <option value="jhs1">🎓 中1向け</option>
                <option value="jhs2">🎓 中2向け</option>
                <option value="jhs3">🎓 中3向け</option>
              </select>

              <select id="sortSelect" class="filter-select" aria-label="並び替え">
                <option value="recommended" selected>⭐ クリエイターおすすめ順</option>
                <option value="newest">🆕 新着順</option>
                <option value="likes">❤️ ハート（高評価）順</option>
                <option value="highscore">🏆 ハイスコア高い順</option>
                <option value="unplayed">✨ 未プレイ優先</option>
                <option value="quick">⚡ プレイ時間短い順</option>
              </select>
            </div>
          </div>

          <div id="categoryTabs" class="category-tabs" role="group" aria-label="カテゴリ絞り込み">
            ${categoryTabsHtml}
          </div>
        </section>

        <section aria-label="プレイ可能なゲーム一覧">
          <div class="section-header">
            <h2 class="section-title">🎮 いますぐ遊べるゲーム</h2>
            <span id="gamesCount" class="section-count"></span>
          </div>
          <div id="gamesGrid" class="games-grid"></div>
        </section>

        <section class="upcoming-section" aria-label="開発予定タイトル">
          <div class="section-header">
            <h2 class="section-title">🚧 まもなく登場（Coming Soon）</h2>
            <span class="section-count">HackerGames AI開発チームが全力制作中！</span>
          </div>
          <div id="upcomingGrid" class="upcoming-grid"></div>
        </section>

        <footer class="portal-footer">
          HackerGames Portal &copy; 2026 — 毎月1日0時(JST)にシーズンスコア自動リセット
        </footer>
      </main>
    </div>

    <div id="playView" class="play-view" hidden>
      <header class="play-header">
        <div class="play-header-left">
          <button type="button" id="backToPortalBtn" class="back-btn">← ポータルへ戻る</button>
          <div class="play-game-title-wrap">
            <span id="playGameEmoji" class="play-game-emoji" aria-hidden="true">🎮</span>
            <h2 id="playGameTitle" class="play-game-title"></h2>
          </div>
        </div>

        <div class="play-header-right">
          <span id="playBestPill" class="play-best-pill"></span>
          <button type="button" id="playLikeBtn" class="icon-btn play-like-btn" title="高評価（お気に入り）" aria-label="高評価（お気に入り）に登録" aria-pressed="false">
            <span class="like-heart" aria-hidden="true">🤍</span>
          </button>
          <button type="button" id="playFeedbackBtn" class="icon-btn play-feedback-btn" title="バグ報告・ゲームアイデアを送る" aria-label="バグ報告・ゲームアイデアを送る">🐞</button>
          <button type="button" id="playShareLinkBtn" class="icon-btn" title="このゲームの直リンクをコピー" aria-label="このゲームの直リンクをコピー">🔗</button>
          <button type="button" id="playModeBtn" class="mode-badge-btn"></button>
          <button type="button" id="playMuteBtn" class="icon-btn"></button>
        </div>
      </header>

      <div id="gameStage" class="game-stage"></div>
    </div>

    <div id="toast" class="toast" role="status" aria-live="polite"></div>
  `;

  els.portalView = document.getElementById('portalView');
  els.playView = document.getElementById('playView');
  els.brandLogoBtn = document.getElementById('brandLogoBtn');
  els.seasonPill = document.getElementById('seasonPill');
  els.portalModeBtn = document.getElementById('portalModeBtn');
  els.portalMuteBtn = document.getElementById('portalMuteBtn');
  els.openConciergeBtn = document.getElementById('openConciergeBtn');
  els.heroConciergeBtn = document.getElementById('heroConciergeBtn');
  els.heroGachaBtn = document.getElementById('heroGachaBtn');
  els.heroFeedbackBtn = document.getElementById('heroFeedbackBtn');
  els.liveDevOpenBtn = document.getElementById('liveDevOpenBtn');
  els.heroStats = document.getElementById('heroStats');
  els.searchInput = document.getElementById('searchInput');
  els.searchClearBtn = document.getElementById('searchClearBtn');
  els.gradeSelect = document.getElementById('gradeSelect');
  els.sortSelect = document.getElementById('sortSelect');
  els.categoryTabs = document.getElementById('categoryTabs');
  els.gamesCount = document.getElementById('gamesCount');
  els.featuredGrid = document.getElementById('featuredGrid');
  els.gamesGrid = document.getElementById('gamesGrid');
  els.upcomingGrid = document.getElementById('upcomingGrid');

  els.backToPortalBtn = document.getElementById('backToPortalBtn');
  els.playGameEmoji = document.getElementById('playGameEmoji');
  els.playGameTitle = document.getElementById('playGameTitle');
  els.playBestPill = document.getElementById('playBestPill');
  els.playLikeBtn = document.getElementById('playLikeBtn');
  els.playFeedbackBtn = document.getElementById('playFeedbackBtn');
  els.playShareLinkBtn = document.getElementById('playShareLinkBtn');
  els.playModeBtn = document.getElementById('playModeBtn');
  els.playMuteBtn = document.getElementById('playMuteBtn');
  els.gameStage = document.getElementById('gameStage');
  els.toast = document.getElementById('toast');
}

function bindEvents() {
  els.brandLogoBtn?.addEventListener('click', () => {
    sound.play('click');
    resetFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  els.portalModeBtn?.addEventListener('click', handleToggleInputMode);
  els.playModeBtn?.addEventListener('click', handleToggleInputMode);

  els.portalMuteBtn?.addEventListener('click', handleToggleMute);
  els.playMuteBtn?.addEventListener('click', handleToggleMute);

  els.openConciergeBtn?.addEventListener('click', () => concierge?.open());
  els.heroConciergeBtn?.addEventListener('click', () => concierge?.open());
  els.heroGachaBtn?.addEventListener('click', () => concierge?.openGacha());

  const handleOpenFeedback = () => {
    openFeedbackModal({
      currentGame: activeGame,
      inputMode: input.getMode(),
      sound,
      onToast: showToast,
    });
  };
  els.heroFeedbackBtn?.addEventListener('click', handleOpenFeedback);
  els.liveDevOpenBtn?.addEventListener('click', handleOpenFeedback);
  els.playFeedbackBtn?.addEventListener('click', handleOpenFeedback);

  els.searchInput?.addEventListener('input', (e) => {
    state.query = e.target.value || '';
    if (els.searchClearBtn) {
      els.searchClearBtn.hidden = state.query.length === 0;
    }
    renderGameCards();
  });

  els.searchClearBtn?.addEventListener('click', () => {
    sound.play('click');
    state.query = '';
    if (els.searchInput) {
      els.searchInput.value = '';
      els.searchInput.focus();
    }
    if (els.searchClearBtn) els.searchClearBtn.hidden = true;
    renderGameCards();
  });

  els.gradeSelect?.addEventListener('change', (e) => {
    sound.play('click');
    state.grade = e.target.value;
    renderGameCards();
  });

  els.sortSelect?.addEventListener('change', (e) => {
    sound.play('click');
    state.sort = e.target.value;
    renderGameCards();
  });

  els.categoryTabs?.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.play('click');
      state.category = btn.dataset.category || 'all';
      updateCategoryTabsUI();
      renderGameCards();
    });
  });

  els.backToPortalBtn?.addEventListener('click', () => {
    sound.play('click');
    exitToPortal({ updateHash: true });
  });

  els.playLikeBtn?.addEventListener('click', () => {
    const gameId = activeGame?.meta?.id;
    if (!gameId) return;
    const nowLiked = toggleGameLike(gameId);
    applyLikeButtonState(els.playLikeBtn, activeGame?.meta?.title || '', nowLiked);
    triggerHeartPop(els.playLikeBtn);
  });

  els.playShareLinkBtn?.addEventListener('click', async () => {
    sound.play('click');
    const url = window.location.href;
    const ok = await copyTextToClipboard(url);
    showToast(ok ? '🔗 ゲームの直リンクをコピーしました！Discordに貼れるよ' : '⚠️ リンクのコピーに失敗しました');
  });

  // 入力モードの自動検知をUIに反映
  input.onModeChange((mode) => {
    updateInputModeUI(mode);
  });

  // ブラウザの戻る／進む・直リンク対応
  window.addEventListener('hashchange', syncRouteFromHash);
}

function init() {
  buildShell();

  concierge = createConcierge({
    games,
    sound,
    score,
    onSelectGame: (gameId) => openGame(gameId, { updateHash: true }),
  });

  bindEvents();
  updateSeasonDisplay();
  updateInputModeUI();
  updateMuteUI();
  updateCategoryTabsUI();
  renderFeaturedCards();
  renderGameCards();
  renderUpcomingCards();

  // 初期URLが #play/<gameId> なら即起動
  syncRouteFromHash();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
