/**
 * HackerGames - 共通テーマ別英単語クイズエンジン
 * データ配列を渡すだけで、60秒バトル・リスニング特訓・ネイティブ発音・復習リスト付きの
 * 明るく爽やかな英単語クイズゲームを量産できる共通モジュール。
 */

const STYLE_ID = 'hg-vocab-theme-engine-styles';

function ensureStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
.vte-root {
  --vte-accent: #0ea5e9;
  --vte-accent-dark: #0284c7;
  --vte-accent-soft: #e0f2fe;
  --vte-bg: linear-gradient(160deg, #f8fbff 0%, #ffffff 55%, #f0f9ff 100%);
  --vte-text: #0f172a;
  --vte-muted: #475569;
  position: relative;
  width: 100%;
  min-height: 100%;
  background: var(--vte-bg);
  color: var(--vte-text);
  font-family: system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
  overflow-y: auto;
}
.vte-root *, .vte-root *::before, .vte-root *::after { box-sizing: border-box; }
.vte-wrap {
  width: 100%;
  max-width: 680px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.vte-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
  flex-wrap: wrap;
}
.vte-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 900;
  font-size: 16px;
  color: var(--vte-text);
}
.vte-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}
.vte-pill-btn {
  border: 2px solid #e2e8f0;
  background: #f8fafc;
  color: var(--vte-text);
  font-weight: 800;
  font-size: 12px;
  padding: 6px 10px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.1s, background 0.15s, border-color 0.15s;
}
.vte-pill-btn:hover { border-color: var(--vte-accent); }
.vte-pill-btn:active { transform: scale(0.96); }
.vte-pill-btn.active {
  background: var(--vte-accent-soft);
  border-color: var(--vte-accent);
  color: var(--vte-accent-dark);
}
.vte-card {
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 22px;
  padding: 20px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.07);
}
.vte-title-hero {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.vte-hero-emoji {
  font-size: 56px;
  line-height: 1;
  filter: drop-shadow(0 6px 10px rgba(15, 23, 42, 0.12));
}
.vte-hero-title {
  margin: 0;
  font-size: clamp(22px, 5vw, 30px);
  font-weight: 900;
  color: var(--vte-text);
}
.vte-hero-sub {
  margin: 0;
  font-size: 14px;
  color: var(--vte-muted);
  line-height: 1.5;
}
.vte-badge-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.vte-badge {
  font-size: 12px;
  font-weight: 800;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--vte-accent-soft);
  color: var(--vte-accent-dark);
}
.vte-best-box {
  background: #fffbeb;
  border: 2px solid #fde68a;
  color: #b45309;
  font-weight: 900;
  font-size: 14px;
  padding: 8px 16px;
  border-radius: 999px;
}
.vte-mode-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  margin-top: 6px;
}
.vte-mode-btn {
  text-align: left;
  padding: 16px;
  border-radius: 18px;
  border: 2px solid var(--vte-accent);
  background: linear-gradient(180deg, #ffffff 0%, var(--vte-accent-soft) 100%);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-shadow: 0 4px 0 var(--vte-accent-dark);
  transition: transform 0.1s;
}
.vte-mode-btn:active { transform: translateY(2px); }
.vte-mode-btn.listen {
  border-color: #f97316;
  background: linear-gradient(180deg, #ffffff 0%, #ffedd5 100%);
  box-shadow: 0 4px 0 #ea580c;
}
.vte-mode-title {
  font-size: 16px;
  font-weight: 900;
  color: var(--vte-text);
}
.vte-mode-desc {
  font-size: 12px;
  color: var(--vte-muted);
  line-height: 1.45;
}
.vte-hint-line {
  font-size: 12px;
  color: var(--vte-muted);
  margin-top: 4px;
}
.vte-hud {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.vte-hud-box {
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 8px 10px;
  text-align: center;
}
.vte-hud-lbl {
  font-size: 11px;
  font-weight: 800;
  color: var(--vte-muted);
}
.vte-hud-val {
  font-size: 20px;
  font-weight: 900;
  color: var(--vte-text);
}
.vte-hud-val.low {
  color: #dc2626;
}
.vte-hud-box.fever {
  background: linear-gradient(135deg, #fff7ed, #fef3c7);
  border-color: #f59e0b;
}
.vte-timer-track {
  width: 100%;
  height: 10px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}
.vte-timer-bar {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, var(--vte-accent), #38bdf8);
  transition: width 0.1s linear;
}
.vte-timer-bar.low { background: linear-gradient(90deg, #ef4444, #f97316); }
.vte-q-card {
  position: relative;
  text-align: center;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.vte-q-card.correct-flash {
  border-color: #10b981;
  background: #ecfdf5;
}
.vte-q-card.wrong-flash {
  border-color: #ef4444;
  background: #fef2f2;
  animation: vte-shake 0.3s ease;
}
@keyframes vte-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-6px); }
  75% { transform: translateX(6px); }
}
.vte-q-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 800;
  color: var(--vte-muted);
}
.vte-q-word {
  font-size: clamp(28px, 7vw, 42px);
  font-weight: 900;
  letter-spacing: 0.02em;
  color: var(--vte-text);
  margin: 4px 0;
}
.vte-q-kana {
  font-size: 13px;
  font-weight: 700;
  color: var(--vte-muted);
}
.vte-q-hint {
  margin-top: 6px;
  padding: 8px 12px;
  border-radius: 12px;
  background: #f0f9ff;
  border: 1.5px solid #bae6fd;
  color: #0f172a;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.45;
  max-width: 520px;
}
.vte-speak-btn {
  margin-top: 4px;
  border: 2px solid var(--vte-accent);
  background: var(--vte-accent-soft);
  color: var(--vte-accent-dark);
  font-weight: 900;
  font-size: 13px;
  padding: 7px 16px;
  border-radius: 999px;
  cursor: pointer;
}
.vte-speak-btn:active { transform: scale(0.96); }
.vte-feedback {
  min-height: 22px;
  font-size: 14px;
  font-weight: 900;
}
.vte-choices {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}
.vte-choice {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 12px;
  border-radius: 16px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: var(--vte-text);
  font-size: 15px;
  font-weight: 800;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 3px 0 #cbd5e1;
  transition: transform 0.08s, border-color 0.12s, background 0.12s;
}
.vte-choice:hover:not(:disabled) {
  border-color: var(--vte-accent);
  background: #f8fafc;
}
.vte-choice:active:not(:disabled) { transform: translateY(2px); }
.vte-choice.is-correct {
  border-color: #10b981;
  background: #d1fae5;
  color: #065f46;
  box-shadow: 0 3px 0 #059669;
}
.vte-choice.is-wrong {
  border-color: #ef4444;
  background: #fee2e2;
  color: #991b1b;
  box-shadow: 0 3px 0 #dc2626;
}
.vte-choice-num {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: #f1f5f9;
  color: #475569;
  font-size: 12px;
  font-weight: 900;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.vte-choice-emoji { font-size: 20px; flex-shrink: 0; }
.vte-choice-text { line-height: 1.25; }
.vte-result-head {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.vte-rank {
  width: 66px;
  height: 66px;
  border-radius: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 34px;
  font-weight: 900;
  background: var(--vte-accent-soft);
  color: var(--vte-accent-dark);
}
.vte-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin: 12px 0;
}
.vte-stat {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 6px;
  text-align: center;
}
.vte-stat .k { font-size: 11px; color: var(--vte-muted); font-weight: 800; }
.vte-stat .v { font-size: 18px; font-weight: 900; color: var(--vte-text); }
.vte-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}
.vte-btn {
  border: none;
  border-radius: 14px;
  padding: 12px 18px;
  font-weight: 900;
  font-size: 14px;
  cursor: pointer;
}
.vte-btn-primary {
  background: var(--vte-accent);
  color: #ffffff;
  box-shadow: 0 3px 0 var(--vte-accent-dark);
}
.vte-btn-discord {
  background: #5865f2;
  color: #ffffff;
  box-shadow: 0 3px 0 #4752c4;
}
.vte-btn-sub {
  background: #f1f5f9;
  color: var(--vte-text);
  border: 2px solid #cbd5e1;
}
.vte-review-list {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 260px;
  overflow-y: auto;
}
.vte-review-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
}
.vte-review-word { font-weight: 900; font-size: 15px; color: var(--vte-text); }
.vte-review-jp { font-weight: 800; font-size: 13px; color: var(--vte-accent-dark); }
.vte-review-tip { font-size: 12px; color: var(--vte-muted); margin-top: 2px; }
@media (max-width: 520px) {
  .vte-root { padding: 8px; }
  .vte-card { padding: 14px; }
  .vte-choices { grid-template-columns: 1fr; }
  .vte-choice { padding: 12px; }
}
`;
  document.head.appendChild(style);
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getRank(score) {
  if (score >= 2800) return { grade: 'S', label: 'マスター級！', color: '#d97706', bg: '#fef3c7' };
  if (score >= 1800) return { grade: 'A', label: 'すごいスピード！', color: '#059669', bg: '#d1fae5' };
  if (score >= 1000) return { grade: 'B', label: 'ナイスチャレンジ！', color: '#0284c7', bg: '#e0f2fe' };
  return { grade: 'C', label: '次はもっと伸びる！', color: '#475569', bg: '#f1f5f9' };
}

/**
 * テーマ別英単語ゲームの mount 関数を生成する
 * @param {object} config - { meta, accentDark, accentSoft, themeLabel, words: Array<{word, jp, kana, emoji, tip}> }
 */
export function createThemedVocabMount(config) {
  const {
    meta,
    accentDark = '#0284c7',
    accentSoft = '#e0f2fe',
    themeLabel = '',
    words = [],
    defaultShowHint = false,
  } = config;
  const DURATION = 60;
  const hasHints = words.some((w) => Boolean(w && w.hint));

  return function mount(container, ctx = {}) {
    ensureStyles();
    const sound = ctx.sound || {
      play: () => {},
      speak: () => {},
      stopBgm: () => {},
      isMuted: () => false,
    };
    const scoreApi = ctx.score || {
      getBest: () => 0,
      getSeasonInfo: () => ({ label: 'SEASON' }),
      submit: () => ({ isNewRecord: false, best: 0 }),
    };
    const shareApi = ctx.share || { copyResult: async () => false };

    let phase = 'title'; // 'title' | 'playing' | 'result'
    let mode = 'flash'; // 'flash' | 'listen'
    let autoSpeak = true;
    let showHint = Boolean(defaultShowHint);
    let timeLeft = DURATION;
    let score = 0;
    let combo = 0;
    let maxCombo = 0;
    let answered = 0;
    let correctCount = 0;
    let qIndex = 0;
    let deck = [];
    let currentQ = null;
    let locked = false;
    let wrongItems = [];
    let timerId = null;
    let nextTimeout = null;
    let destroyed = false;

    const root = document.createElement('div');
    root.className = 'vte-root';
    root.style.setProperty('--vte-accent', meta.accent || '#0ea5e9');
    root.style.setProperty('--vte-accent-dark', accentDark);
    root.style.setProperty('--vte-accent-soft', accentSoft);
    container.innerHTML = '';
    container.appendChild(root);

    function speakWord(w) {
      if (!w) return;
      try {
        sound.speak(w, 'en-US');
      } catch (_) {}
    }

    function clearTimers() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      if (nextTimeout) {
        clearTimeout(nextTimeout);
        nextTimeout = null;
      }
    }

    function pickQuestion() {
      if (deck.length === 0) deck = shuffle(words);
      const target = deck.pop();
      const others = shuffle(words.filter((w) => w.word !== target.word)).slice(0, 3);
      const choices = shuffle([target, ...others]);
      return { target, choices };
    }

    function startGame(selectedMode) {
      clearTimers();
      mode = selectedMode;
      phase = 'playing';
      timeLeft = DURATION;
      score = 0;
      combo = 0;
      maxCombo = 0;
      answered = 0;
      correctCount = 0;
      qIndex = 0;
      wrongItems = [];
      deck = shuffle(words);
      locked = false;
      sound.play('click');
      nextQuestion();

      const startedAt = performance.now();
      timerId = setInterval(() => {
        if (destroyed || phase !== 'playing') return;
        const elapsed = (performance.now() - startedAt) / 1000;
        timeLeft = Math.max(0, DURATION - elapsed);
        const $t = root.querySelector('[data-el="time"]');
        const $bar = root.querySelector('[data-el="tbar"]');
        if ($t) {
          $t.textContent = `${Math.ceil(timeLeft)}s`;
          $t.classList.toggle('low', timeLeft <= 10);
        }
        if ($bar) {
          $bar.style.width = `${(timeLeft / DURATION) * 100}%`;
          $bar.classList.toggle('low', timeLeft <= 10);
        }
        if (timeLeft <= 0) {
          triggerTimeUp();
        }
      }, 100);
    }

    function triggerTimeUp() {
      if (destroyed || phase !== 'playing') return;
      clearTimers();
      locked = true;
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}

      const $t = root.querySelector('[data-el="time"]');
      const $bar = root.querySelector('[data-el="tbar"]');
      const $fb = root.querySelector('[data-el="fb"]');
      const btns = root.querySelectorAll('.vte-choice');
      if ($t) {
        $t.textContent = '0s';
        $t.classList.add('low');
      }
      if ($bar) {
        $bar.style.width = '0%';
        $bar.classList.add('low');
      }
      btns.forEach((b) => { b.disabled = true; });
      if ($fb) {
        $fb.style.color = '#dc2626';
        $fb.textContent = '⏱️ TIME UP!（60秒終了・結果を集計中…）';
      }
      sound.play('drop');
      nextTimeout = setTimeout(() => {
        if (!destroyed && phase === 'playing') finishGame();
      }, 900);
    }

    function nextQuestion() {
      if (destroyed || phase !== 'playing') return;
      locked = false;
      qIndex += 1;
      currentQ = pickQuestion();
      render();
      if (autoSpeak || mode === 'listen') {
        speakWord(currentQ.target.word);
      }
    }

    function handleAnswer(idx) {
      if (locked || phase !== 'playing' || !currentQ) return;
      locked = true;
      answered += 1;
      const chosen = currentQ.choices[idx];
      const isOk = chosen && chosen.word === currentQ.target.word;
      const $qCard = root.querySelector('[data-el="qcard"]');
      const $fb = root.querySelector('[data-el="fb"]');
      const btns = root.querySelectorAll('.vte-choice');

      btns.forEach((b, i) => {
        b.disabled = true;
        if (currentQ.choices[i].word === currentQ.target.word) {
          b.classList.add('is-correct');
        } else if (i === idx && !isOk) {
          b.classList.add('is-wrong');
        }
      });

      if (isOk) {
        correctCount += 1;
        combo += 1;
        if (combo > maxCombo) maxCombo = combo;
        const mult = combo >= 10 ? 2.5 : combo >= 5 ? 1.8 : combo >= 3 ? 1.3 : 1.0;
        const modeBonus = mode === 'listen' ? 40 : 0;
        const pts = Math.round((100 + modeBonus) * mult);
        score += pts;
        sound.play(combo >= 5 ? 'powerup' : 'correct');
        if ($qCard) $qCard.classList.add('correct-flash');
        if ($fb) {
          $fb.style.color = '#059669';
          $fb.textContent = `⭕ 正解！ +${pts} pts（${currentQ.target.word} = ${currentQ.target.jp}）`;
        }
      } else {
        combo = 0;
        if (!wrongItems.some((w) => w.word === currentQ.target.word)) {
          wrongItems.push(currentQ.target);
        }
        sound.play('wrong');
        if ($qCard) $qCard.classList.add('wrong-flash');
        if ($fb) {
          $fb.style.color = '#dc2626';
          $fb.textContent = `❌ 正解は「${currentQ.target.jp}」（${currentQ.target.word}）`;
        }
      }

      const $sc = root.querySelector('[data-el="score"]');
      const $cb = root.querySelector('[data-el="combo"]');
      if ($sc) $sc.textContent = score.toLocaleString();
      if ($cb) $cb.textContent = combo >= 5 ? `🔥 ${combo}` : String(combo);

      nextTimeout = setTimeout(() => {
        if (timeLeft > 0 && phase === 'playing') nextQuestion();
      }, isOk ? 420 : 850);
    }

    function finishGame() {
      clearTimers();
      phase = 'result';
      const res = scoreApi.submit(meta.id, score);
      const rank = getRank(score);
      sound.play(res.isNewRecord || rank.grade === 'S' || rank.grade === 'A' ? 'fanfare' : 'win');
      render(res);
    }

    function render(resultMeta = null) {
      const best = scoreApi.getBest(meta.id) || 0;
      const season = scoreApi.getSeasonInfo().label || 'SEASON';

      if (phase === 'title') {
        root.innerHTML = `
          <div class="vte-wrap">
            <div class="vte-topbar">
              <div class="vte-brand">${meta.emoji} ${meta.title}</div>
              <div class="vte-controls">
                <button type="button" class="vte-pill-btn ${autoSpeak ? 'active' : ''}" data-act="toggle-speak">
                  🔊 自動発音: ${autoSpeak ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
            <div class="vte-card vte-title-hero">
              <div class="vte-hero-emoji">${meta.emoji}</div>
              <div class="vte-badge-row">
                <span class="vte-badge">${themeLabel || meta.title}</span>
                <span class="vte-badge">全 ${words.length} 語収録</span>
                <span class="vte-badge">ネイティブ音声つき</span>
              </div>
              <h1 class="vte-hero-title">${meta.title}</h1>
              <p class="vte-hero-sub">${meta.subtitle}</p>
              <div class="vte-best-box">🏆 ${season} ベスト: ${best.toLocaleString()} pts</div>
              <div class="vte-mode-grid">
                <button type="button" class="vte-mode-btn" data-act="start-flash">
                  <div class="vte-mode-title">⚡ 60秒フラッシュバトル</div>
                  <div class="vte-mode-desc">英単語を見て4択から爆速回答！連続正解でコンボ倍率がグングン上がる！</div>
                </button>
                <button type="button" class="vte-mode-btn listen" data-act="start-listen">
                  <div class="vte-mode-title">🎧 リスニング特訓モード</div>
                  <div class="vte-mode-desc">スペルを隠してネイティブ音声だけで4択回答！ボーナス点つき！</div>
                </button>
              </div>
              <div class="vte-hint-line">📱 4択タップ / 💻 キーボード <b>1〜4</b> で回答・<b>R</b> で音声リピート</div>
            </div>
          </div>
        `;
        return;
      }

      if (phase === 'playing' && currentQ) {
        const isListen = mode === 'listen';
        const isFever = combo >= 5;
        root.innerHTML = `
          <div class="vte-wrap">
            <div class="vte-topbar">
              <div class="vte-brand">${meta.emoji} ${meta.title}</div>
              <div class="vte-controls">
                ${
                  hasHints
                    ? `<button type="button" class="vte-pill-btn ${showHint ? 'active' : ''}" data-act="toggle-hint">
                         💡 説明: ${showHint ? 'ON' : 'OFF'}
                       </button>`
                    : ''
                }
                <button type="button" class="vte-pill-btn ${autoSpeak ? 'active' : ''}" data-act="toggle-speak">
                  🔊 自動: ${autoSpeak ? 'ON' : 'OFF'}
                </button>
                <button type="button" class="vte-pill-btn" data-act="quit">やめる</button>
              </div>
            </div>
            <div class="vte-hud">
              <div class="vte-hud-box">
                <div class="vte-hud-lbl">残り時間</div>
                <div class="vte-hud-val ${timeLeft <= 10 ? 'low' : ''}" data-el="time">${Math.ceil(timeLeft)}s</div>
              </div>
              <div class="vte-hud-box">
                <div class="vte-hud-lbl">スコア</div>
                <div class="vte-hud-val" data-el="score">${score.toLocaleString()}</div>
              </div>
              <div class="vte-hud-box ${isFever ? 'fever' : ''}">
                <div class="vte-hud-lbl">${isFever ? 'FEVER コンボ' : 'コンボ'}</div>
                <div class="vte-hud-val" data-el="combo">${isFever ? `🔥 ${combo}` : combo}</div>
              </div>
            </div>
            <div class="vte-timer-track">
              <div class="vte-timer-bar ${timeLeft <= 10 ? 'low' : ''}" data-el="tbar" style="width:${(timeLeft / DURATION) * 100}%"></div>
            </div>
            <div class="vte-card vte-q-card" data-el="qcard">
              <div class="vte-q-top">
                <span>Q.${qIndex}</span>
                <span>${isListen ? '🎧 リスニング特訓' : '⚡ フラッシュバトル'}</span>
              </div>
              ${
                isListen
                  ? `<div class="vte-q-word">🎧 LISTEN!</div>
                     <div class="vte-q-kana">音声を聴いて意味を選ぼう</div>`
                  : `<div class="vte-q-word">${currentQ.target.word}</div>
                     <div class="vte-q-kana">${currentQ.target.kana || ''}</div>`
              }
              ${
                showHint && currentQ.target.hint
                  ? `<div class="vte-q-hint">💡 ${currentQ.target.hint}</div>`
                  : ''
              }
              <button type="button" class="vte-speak-btn" data-act="replay">🔊 発音を聴く（R）</button>
              <div class="vte-feedback" data-el="fb"></div>
            </div>
            <div class="vte-choices">
              ${currentQ.choices
                .map(
                  (c, i) => `
                <button type="button" class="vte-choice" data-idx="${i}">
                  <span class="vte-choice-num">${i + 1}</span>
                  <span class="vte-choice-emoji">${c.emoji || meta.emoji}</span>
                  <span class="vte-choice-text">${c.jp}</span>
                </button>`
                )
                .join('')}
            </div>
          </div>
        `;
        return;
      }

      if (phase === 'result') {
        const rank = getRank(score);
        const acc = answered > 0 ? Math.round((correctCount / answered) * 100) : 0;
        const isNew = resultMeta && resultMeta.isNewRecord;
        root.innerHTML = `
          <div class="vte-wrap">
            <div class="vte-card">
              <div class="vte-result-head">
                <div style="font-size:12px;font-weight:800;color:#64748b;">⏱️ 60秒タイムアタック終了</div>
                ${isNew ? '<div class="vte-best-box">🎉 今月の NEW RECORD!!</div>' : ''}
                <div class="vte-rank" style="color:${rank.color};background:${rank.bg};">${rank.grade}</div>
                <div style="font-weight:900;color:${rank.color};font-size:14px;">${rank.label}</div>
                <h2 style="margin:2px 0;font-size:28px;font-weight:900;">${score.toLocaleString()} pts</h2>
              </div>
              <div class="vte-stats">
                <div class="vte-stat"><div class="k">正答率</div><div class="v">${acc}%</div></div>
                <div class="vte-stat"><div class="k">正解数</div><div class="v">${correctCount}/${answered}</div></div>
                <div class="vte-stat"><div class="k">最大コンボ</div><div class="v">${maxCombo}</div></div>
              </div>
              <div class="vte-actions">
                <button type="button" class="vte-btn vte-btn-primary" data-act="retry">もう1回挑戦！</button>
                <button type="button" class="vte-btn vte-btn-discord" data-act="share">📋 Discord用にコピー</button>
                <button type="button" class="vte-btn vte-btn-sub" data-act="title">モード選択へ</button>
              </div>
              <div data-el="toast" style="text-align:center;font-size:12px;font-weight:800;color:#059669;min-height:18px;margin-top:6px;"></div>
              ${
                wrongItems.length > 0
                  ? `<div style="margin-top:12px;font-weight:900;font-size:14px;">📝 今回まちがえた単語の復習（${wrongItems.length}語）</div>
                     <div class="vte-review-list">
                       ${wrongItems
                         .map(
                           (w) => `
                         <div class="vte-review-item">
                           <div>
                             <div class="vte-review-word">${w.emoji || ''} ${w.word} <span style="font-size:12px;color:#64748b;font-weight:700;">(${w.kana || ''})</span></div>
                             <div class="vte-review-jp">${w.jp}</div>
                             ${w.tip ? `<div class="vte-review-tip">💡 ${w.tip}</div>` : ''}
                           </div>
                           <button type="button" class="vte-pill-btn" data-speak="${w.word}">🔊 聴く</button>
                         </div>`
                         )
                         .join('')}
                     </div>`
                  : `<div style="margin-top:14px;text-align:center;font-weight:900;color:#059669;font-size:14px;">✨ パーフェクト！まちがえた単語はありません！</div>`
              }
            </div>
          </div>
        `;
      }
    }

    const onClick = async (e) => {
      const speakBtn = e.target.closest('[data-speak]');
      if (speakBtn) {
        speakWord(speakBtn.getAttribute('data-speak'));
        return;
      }
      const choiceBtn = e.target.closest('.vte-choice');
      if (choiceBtn && !choiceBtn.disabled) {
        handleAnswer(Number(choiceBtn.getAttribute('data-idx')));
        return;
      }
      const actBtn = e.target.closest('[data-act]');
      if (!actBtn) return;
      const act = actBtn.getAttribute('data-act');
      if (act === 'toggle-speak') {
        autoSpeak = !autoSpeak;
        sound.play('click');
        render();
      } else if (act === 'toggle-hint') {
        showHint = !showHint;
        sound.play('click');
        render();
      } else if (act === 'start-flash') {
        startGame('flash');
      } else if (act === 'start-listen') {
        startGame('listen');
      } else if (act === 'replay' && currentQ) {
        speakWord(currentQ.target.word);
      } else if (act === 'quit' || act === 'title') {
        clearTimers();
        phase = 'title';
        sound.play('click');
        render();
      } else if (act === 'retry') {
        startGame(mode);
      } else if (act === 'share') {
        const rank = getRank(score);
        const acc = answered > 0 ? Math.round((correctCount / answered) * 100) : 0;
        const ok = await shareApi.copyResult({
          gameTitle: meta.title,
          scoreText: `${score.toLocaleString()} pts`,
          rank: `${rank.grade}ランク`,
          extra: `正答率 ${acc}% / 最大${maxCombo}コンボ（${mode === 'listen' ? 'リスニング特訓' : '60秒バトル'}）`,
        });
        const $t = root.querySelector('[data-el="toast"]');
        if ($t) $t.textContent = ok ? '✅ コピーしました！Discordに貼り付けてシェアしよう！' : 'コピーできませんでした';
        sound.play('click');
      }
    };

    const onKeyDown = (e) => {
      if (destroyed) return;
      if (phase === 'playing') {
        if (e.key >= '1' && e.key <= '4') {
          e.preventDefault();
          handleAnswer(Number(e.key) - 1);
        } else if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          if (currentQ) speakWord(currentQ.target.word);
        } else if (e.key === 'Escape') {
          clearTimers();
          phase = 'title';
          render();
        }
      } else if (phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startGame('flash');
      } else if (phase === 'result' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startGame(mode);
      }
    };

    root.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeyDown);
    render();

    return {
      destroy() {
        destroyed = true;
        clearTimers();
        root.removeEventListener('click', onClick);
        window.removeEventListener('keydown', onKeyDown);
        try {
          if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
          }
        } catch (_) {}
        container.innerHTML = '';
      },
    };
  };
}
