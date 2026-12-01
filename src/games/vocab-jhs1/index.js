/**
 * HackerGames 学習ゲーム第1弾
 * 『中1英単語フラッシュバトル（NEON VOCAB JHS1）』
 *
 * 学習系フラッシュクイズの模範テンプレート実装
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS）
 * - PC（マウス / キーボード 1-4, R, Space/Enter）＆ スマホ/タブレット完全両対応
 * - 60秒フラッシュバトル / リスニング特訓モード
 * - Web Speech API ネイティブ発音 + 自動読み上げトグル
 * - 間違えた単語の復習リスト（発音再生付き）
 * - 月間ハイスコア保存 & Discord結果コピー
 */

export const meta = {
  id: 'vocab-jhs1',
  title: '中1英単語フラッシュバトル',
  subtitle: '60秒で撃ち抜け！ネオン英単語×ネイティブ発音',
  category: 'study',
  grade: ['jhs1'],
  playTime: 'short',
  tags: ['英語', '中1', '発音', 'リスニング', '4択'],
  controls: 'タップ / 1-4キー・R音声リピート両対応',
  accent: '#00f5d4',
  emoji: '⚡',
  concierge: {
    isStudy: true,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

/**
 * 中学1年生 重要英単語 72語（名詞・動詞・形容詞・日常表現バランス収録）
 */
const VOCAB_LIST = [
  // === 名詞 (22語) ===
  { word: 'school', ja: '学校', pos: '名詞', pron: 'スクール', ipa: '/skuːl/', example: 'I walk to school every day.' },
  { word: 'friend', ja: '友だち', pos: '名詞', pron: 'フレンド', ipa: '/frend/', example: 'Ken is my best friend.' },
  { word: 'family', ja: '家族', pos: '名詞', pron: 'ファミリー', ipa: '/ˈfæməli/', example: 'I love my family.' },
  { word: 'library', ja: '図書館', pos: '名詞', pron: 'ライブラリー', ipa: '/ˈlaɪbreri/', example: 'She reads books at the library.' },
  { word: 'breakfast', ja: '朝食', pos: '名詞', pron: 'ブレックファスト', ipa: '/ˈbrekfəst/', example: 'I eat breakfast at seven.' },
  { word: 'science', ja: '理科・科学', pos: '名詞', pron: 'サイエンス', ipa: '/ˈsaɪəns/', example: 'Science is my favorite subject.' },
  { word: 'weather', ja: '天気', pos: '名詞', pron: 'ウェザー', ipa: '/ˈweðər/', example: 'The weather is nice today.' },
  { word: 'animal', ja: '動物', pos: '名詞', pron: 'アニマル', ipa: '/ˈænɪməl/', example: 'What animal do you like?' },
  { word: 'mountain', ja: '山', pos: '名詞', pron: 'マウンテン', ipa: '/ˈmaʊntən/', example: 'Mt. Fuji is a high mountain.' },
  { word: 'station', ja: '駅', pos: '名詞', pron: 'ステーション', ipa: '/ˈsteɪʃən/', example: 'Let us meet at the station.' },
  { word: 'weekend', ja: '週末', pos: '名詞', pron: 'ウィークエンド', ipa: '/ˈwiːkend/', example: 'Have a great weekend!' },
  { word: 'dream', ja: '夢', pos: '名詞', pron: 'ドリーム', ipa: '/driːm/', example: 'My dream is to be a doctor.' },
  { word: 'future', ja: '未来・将来', pos: '名詞', pron: 'フューチャー', ipa: '/ˈfjuːtʃər/', example: 'Think about your future.' },
  { word: 'language', ja: '言語・ことば', pos: '名詞', pron: 'ランゲージ', ipa: '/ˈlæŋɡwɪdʒ/', example: 'English is a global language.' },
  { word: 'hobby', ja: '趣味', pos: '名詞', pron: 'ホビー', ipa: '/ˈhɒbi/', example: 'My hobby is playing soccer.' },
  { word: 'country', ja: '国・いなか', pos: '名詞', pron: 'カントリー', ipa: '/ˈkʌntri/', example: 'Japan is a beautiful country.' },
  { word: 'season', ja: '季節', pos: '名詞', pron: 'シーズン', ipa: '/ˈsiːzən/', example: 'Spring is my favorite season.' },
  { word: 'homework', ja: '宿題', pos: '名詞', pron: 'ホームワーク', ipa: '/ˈhoʊmwɜːrk/', example: 'I finish my homework before dinner.' },
  { word: 'birthday', ja: '誕生日', pos: '名詞', pron: 'バースデー', ipa: '/ˈbɜːrθdeɪ/', example: 'Happy birthday to you!' },
  { word: 'hospital', ja: '病院', pos: '名詞', pron: 'ホスピタル', ipa: '/ˈhɒspɪtəl/', example: 'My aunt works at a hospital.' },
  { word: 'subject', ja: '教科・科目', pos: '名詞', pron: 'サブジェクト', ipa: '/ˈsʌbdʒɪkt/', example: 'Math is a cool subject.' },
  { word: 'question', ja: '質問・問題', pos: '名詞', pron: 'クエスチョン', ipa: '/ˈkwestʃən/', example: 'Do you have any questions?' },

  // === 動詞 (22語) ===
  { word: 'study', ja: '勉強する', pos: '動詞', pron: 'スタディ', ipa: '/ˈstʌdi/', example: 'I study English after school.' },
  { word: 'speak', ja: '話す', pos: '動詞', pron: 'スピーク', ipa: '/spiːk/', example: 'Can you speak Japanese?' },
  { word: 'listen', ja: '耳を傾ける・聞く', pos: '動詞', pron: 'リスン', ipa: '/ˈlɪsən/', example: 'I listen to music at night.' },
  { word: 'write', ja: '書く', pos: '動詞', pron: 'ライト', ipa: '/raɪt/', example: 'Please write your name here.' },
  { word: 'enjoy', ja: '楽しむ', pos: '動詞', pron: 'エンジョイ', ipa: '/ɪnˈdʒɔɪ/', example: 'We enjoy playing basketball.' },
  { word: 'visit', ja: '訪れる・訪問する', pos: '動詞', pron: 'ビジット', ipa: '/ˈvɪzɪt/', example: 'I want to visit Kyoto.' },
  { word: 'practice', ja: '練習する', pos: '動詞', pron: 'プラクティス', ipa: '/ˈpræktɪs/', example: 'She practices the piano every day.' },
  { word: 'understand', ja: '理解する・わかる', pos: '動詞', pron: 'アンダースタンド', ipa: '/ˌʌndərˈstænd/', example: 'I understand this rule.' },
  { word: 'remember', ja: '覚えている・思い出す', pos: '動詞', pron: 'リメンバー', ipa: '/rɪˈmembər/', example: 'Do you remember that song?' },
  { word: 'travel', ja: '旅行する', pos: '動詞', pron: 'トラベル', ipa: '/ˈtrævəl/', example: 'I want to travel around the world.' },
  { word: 'teach', ja: '教える', pos: '動詞', pron: 'ティーチ', ipa: '/tiːtʃ/', example: 'Mr. Tanaka teaches us math.' },
  { word: 'learn', ja: '学ぶ・習う', pos: '動詞', pron: 'ラーン', ipa: '/lɜːrn/', example: 'We learn new words every day.' },
  { word: 'watch', ja: '見る・観戦する', pos: '動詞', pron: 'ウォッチ', ipa: '/wɒtʃ/', example: 'I watch movies on Sundays.' },
  { word: 'cook', ja: '料理する', pos: '動詞', pron: 'クック', ipa: '/kʊk/', example: 'My father cooks curry very well.' },
  { word: 'build', ja: '建てる・作る', pos: '動詞', pron: 'ビルド', ipa: '/bɪld/', example: 'They build a small robot.' },
  { word: 'share', ja: '分け合う・共有する', pos: '動詞', pron: 'シェア', ipa: '/ʃer/', example: 'Let us share this pizza.' },
  { word: 'invite', ja: '招待する', pos: '動詞', pron: 'インバイト', ipa: '/ɪnˈvaɪt/', example: 'I invite my friends to the party.' },
  { word: 'finish', ja: '終える・終わる', pos: '動詞', pron: 'フィニッシュ', ipa: '/ˈfɪnɪʃ/', example: 'I finish reading the book.' },
  { word: 'arrive', ja: '到着する', pos: '動詞', pron: 'アライブ', ipa: '/əˈraɪv/', example: 'The train arrives at nine.' },
  { word: 'borrow', ja: '借りる', pos: '動詞', pron: 'ボロウ', ipa: '/ˈbɒroʊ/', example: 'Can I borrow your pen?' },
  { word: 'help', ja: '助ける・手伝う', pos: '動詞', pron: 'ヘルプ', ipa: '/help/', example: 'I help my mother with dinner.' },
  { word: 'choose', ja: '選ぶ', pos: '動詞', pron: 'チューズ', ipa: '/tʃuːz/', example: 'Please choose one card.' },

  // === 形容詞 (18語) ===
  { word: 'important', ja: '重要な・大切な', pos: '形容詞', pron: 'インポータント', ipa: '/ɪmˈpɔːrtənt/', example: 'Time is very important.' },
  { word: 'popular', ja: '人気がある', pos: '形容詞', pron: 'ポピュラー', ipa: '/ˈpɒpjələr/', example: 'This game is very popular.' },
  { word: 'interesting', ja: 'おもしろい・興味深い', pos: '形容詞', pron: 'インタレスティング', ipa: '/ˈɪntrəstɪŋ/', example: 'That story is interesting.' },
  { word: 'difficult', ja: '難しい', pos: '形容詞', pron: 'ディフィカルト', ipa: '/ˈdɪfɪkəlt/', example: 'This puzzle is difficult.' },
  { word: 'delicious', ja: 'おいしい', pos: '形容詞', pron: 'デリシャス', ipa: '/dɪˈlɪʃəs/', example: 'This ramen is delicious!' },
  { word: 'favorite', ja: 'お気に入りの・大好きな', pos: '形容詞', pron: 'フェイバリット', ipa: '/ˈfeɪvərɪt/', example: 'Blue is my favorite color.' },
  { word: 'excited', ja: 'ワクワクした・興奮した', pos: '形容詞', pron: 'エキサイテッド', ipa: '/ɪkˈsaɪtɪd/', example: 'I am excited about the trip.' },
  { word: 'friendly', ja: '親切な・親しみやすい', pos: '形容詞', pron: 'フレンドリー', ipa: '/ˈfrendli/', example: 'Everyone here is friendly.' },
  { word: 'famous', ja: '有名な', pos: '形容詞', pron: 'フェイマス', ipa: '/ˈfeɪməs/', example: 'He is a famous singer.' },
  { word: 'beautiful', ja: '美しい・きれいな', pos: '形容詞', pron: 'ビューティフル', ipa: '/ˈbjuːtɪfəl/', example: 'Look at the beautiful stars.' },
  { word: 'careful', ja: '注意深い・気をつける', pos: '形容詞', pron: 'ケアフル', ipa: '/ˈkerfəl/', example: 'Be careful on the stairs.' },
  { word: 'healthy', ja: '健康な・体に良い', pos: '形容詞', pron: 'ヘルシー', ipa: '/ˈhelθi/', example: 'Vegetables are healthy.' },
  { word: 'busy', ja: '忙しい', pos: '形容詞', pron: 'ビジー', ipa: '/ˈbɪzi/', example: 'I am busy on Monday.' },
  { word: 'quiet', ja: '静かな', pos: '形容詞', pron: 'クワイエット', ipa: '/ˈkwaɪət/', example: 'Please be quiet in class.' },
  { word: 'different', ja: '異なった・ちがう', pos: '形容詞', pron: 'ディファレント', ipa: '/ˈdɪfərənt/', example: 'We have different ideas.' },
  { word: 'special', ja: '特別な', pos: '形容詞', pron: 'スペシャル', ipa: '/ˈspeʃəl/', example: 'Today is a special day.' },
  { word: 'wonderful', ja: 'すばらしい', pos: '形容詞', pron: 'ワンダフル', ipa: '/ˈwʌndərfəl/', example: 'You did a wonderful job!' },
  { word: 'strong', ja: '強い・丈夫な', pos: '形容詞', pron: 'ストロング', ipa: '/strɒŋ/', example: 'The wind is very strong.' },

  // === 日常表現・副詞・前置詞 (10語) ===
  { word: 'usually', ja: 'たいてい・ふつうは', pos: '副詞', pron: 'ユージュアリー', ipa: '/ˈjuːʒuəli/', example: 'I usually get up at six.' },
  { word: 'always', ja: 'いつも', pos: '副詞', pron: 'オールウェイズ', ipa: '/ˈɔːlweɪz/', example: 'She always smiles.' },
  { word: 'sometimes', ja: 'ときどき', pos: '副詞', pron: 'サムタイムズ', ipa: '/ˈsʌmtaɪmz/', example: 'I sometimes play tennis.' },
  { word: 'together', ja: 'いっしょに', pos: '副詞', pron: 'トゥギャザー', ipa: '/təˈɡeðər/', example: 'Let us study together.' },
  { word: 'tomorrow', ja: '明日', pos: '名詞/副詞', pron: 'トゥモロウ', ipa: '/təˈmɒroʊ/', example: 'See you tomorrow!' },
  { word: 'yesterday', ja: '昨日', pos: '名詞/副詞', pron: 'イエスタデイ', ipa: '/ˈjestərdeɪ/', example: 'It rained yesterday.' },
  { word: 'already', ja: 'すでに・もう', pos: '副詞', pron: 'オールレディ', ipa: '/ɔːlˈredi/', example: 'It is already ten o clock.' },
  { word: 'between', ja: '〜の間に', pos: '前置詞', pron: 'ビトウィーン', ipa: '/bɪˈtwiːn/', example: 'The park is between the bank and school.' },
  { word: 'welcome', ja: 'ようこそ・歓迎する', pos: '日常表現', pron: 'ウェルカム', ipa: '/ˈwelkəm/', example: 'Welcome to Japan!' },
  { word: 'excuse me', ja: 'すみません・失礼します', pos: '日常表現', pron: 'エクスキューズ ミー', ipa: '/ɪkˈskjuːz miː/', example: 'Excuse me, where is the station?' },
];

const GAME_DURATION_MS = 60000; // 60秒

const POS_COLOR = {
  '名詞': '#00f5d4',
  '動詞': '#ff6b9d',
  '形容詞': '#ffd166',
  '副詞': '#a78bfa',
  '前置詞': '#38bdf8',
  '名詞/副詞': '#38bdf8',
  '日常表現': '#4ade80',
};

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getComboMultiplier(combo) {
  if (combo >= 15) return 3.0;
  if (combo >= 10) return 2.5;
  if (combo >= 6) return 2.0;
  if (combo >= 3) return 1.5;
  return 1.0;
}

function calcRank(score, accuracy, totalAnswered) {
  if (score >= 3000 || (accuracy >= 92 && totalAnswered >= 16 && score >= 2400)) return 'S';
  if (score >= 1800) return 'A';
  if (score >= 900) return 'B';
  return 'C';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const STYLES = `
.nvj1-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 520px;
  background: radial-gradient(circle at 18% 12%, rgba(0, 245, 212, 0.14), transparent 42%),
              radial-gradient(circle at 85% 85%, rgba(255, 0, 170, 0.14), transparent 45%),
              linear-gradient(160deg, #050814 0%, #0b132b 55%, #070d1f 100%);
  color: #eaf6ff;
  font-family: 'Segoe UI', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', system-ui, -apple-system, sans-serif;
  overflow-x: hidden;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}
.nvj1-root *, .nvj1-root *::before, .nvj1-root *::after {
  box-sizing: border-box;
}
.nvj1-grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(0, 245, 212, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 245, 212, 0.05) 1px, transparent 1px);
  background-size: 36px 36px;
  pointer-events: none;
  z-index: 0;
}
.nvj1-root.is-fever {
  background: radial-gradient(circle at 20% 15%, rgba(255, 0, 170, 0.24), transparent 46%),
              radial-gradient(circle at 80% 80%, rgba(0, 245, 212, 0.24), transparent 48%),
              linear-gradient(160deg, #100622 0%, #160c36 55%, #07182d 100%);
}
.nvj1-root.is-fever::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 3px solid rgba(255, 0, 170, 0.55);
  box-shadow: inset 0 0 36px rgba(0, 245, 212, 0.35), inset 0 0 60px rgba(255, 0, 170, 0.25);
  pointer-events: none;
  animation: nvj1-fever-pulse 0.8s ease-in-out infinite alternate;
  z-index: 1;
}
@keyframes nvj1-fever-pulse {
  from { opacity: 0.55; }
  to { opacity: 1; }
}
.nvj1-root.flash-correct::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(0, 245, 155, 0.28), transparent 70%);
  pointer-events: none;
  z-index: 30;
  animation: nvj1-flash-fade 0.32s ease-out forwards;
}
.nvj1-root.flash-wrong::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(255, 51, 102, 0.32), transparent 70%);
  pointer-events: none;
  z-index: 30;
  animation: nvj1-flash-fade 0.38s ease-out forwards;
}
@keyframes nvj1-flash-fade {
  from { opacity: 1; }
  to { opacity: 0; }
}

.nvj1-wrap {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 780px;
  margin: 0 auto;
  padding: 14px 16px 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

/* Header bar */
.nvj1-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.nvj1-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  letter-spacing: 0.06em;
  font-size: 0.92rem;
  color: #00f5d4;
  text-shadow: 0 0 10px rgba(0, 245, 212, 0.5);
}
.nvj1-top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.nvj1-pill-btn {
  appearance: none;
  border: 1px solid rgba(0, 245, 212, 0.38);
  background: rgba(10, 22, 48, 0.78);
  color: #d6f8ff;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 7px 12px;
  border-radius: 999px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: transform 0.12s, border-color 0.15s, background 0.15s, box-shadow 0.15s;
}
.nvj1-pill-btn:hover {
  border-color: #00f5d4;
  box-shadow: 0 0 12px rgba(0, 245, 212, 0.3);
}
.nvj1-pill-btn:active {
  transform: scale(0.95);
}
.nvj1-pill-btn.active {
  background: rgba(0, 245, 212, 0.18);
  border-color: #00f5d4;
  color: #00f5d4;
}
.nvj1-pill-btn.danger {
  border-color: rgba(255, 107, 157, 0.45);
  color: #ff9ebc;
}

/* Title Screen */
.nvj1-title-card {
  margin: auto 0;
  background: rgba(11, 20, 44, 0.82);
  border: 1px solid rgba(0, 245, 212, 0.3);
  border-radius: 22px;
  padding: 26px 22px;
  box-shadow: 0 16px 50px rgba(0, 0, 0, 0.5), 0 0 30px rgba(0, 245, 212, 0.12);
  text-align: center;
  backdrop-filter: blur(8px);
}
.nvj1-badge-row {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.nvj1-badge {
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(0, 245, 212, 0.14);
  border: 1px solid rgba(0, 245, 212, 0.4);
  color: #00f5d4;
}
.nvj1-badge.pink {
  background: rgba(255, 0, 170, 0.14);
  border-color: rgba(255, 0, 170, 0.45);
  color: #ff77cc;
}
.nvj1-title {
  margin: 0 0 6px;
  font-size: clamp(1.55rem, 4.5vw, 2.3rem);
  font-weight: 900;
  letter-spacing: 0.04em;
  background: linear-gradient(90deg, #00f5d4, #66e3ff, #ff66cc);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 14px rgba(0, 245, 212, 0.35));
}
.nvj1-subtitle {
  margin: 0 0 18px;
  font-size: 0.94rem;
  color: #a7c5e8;
}
.nvj1-best-banner {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  border-radius: 12px;
  background: rgba(255, 209, 102, 0.1);
  border: 1px solid rgba(255, 209, 102, 0.35);
  color: #ffd166;
  font-size: 0.88rem;
  font-weight: 700;
  margin-bottom: 20px;
}

.nvj1-mode-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 18px;
}
@media (max-width: 560px) {
  .nvj1-mode-grid {
    grid-template-columns: 1fr;
  }
}
.nvj1-mode-btn {
  appearance: none;
  text-align: left;
  padding: 18px 16px;
  border-radius: 16px;
  border: 2px solid rgba(0, 245, 212, 0.45);
  background: linear-gradient(145deg, rgba(0, 245, 212, 0.14), rgba(10, 22, 48, 0.9));
  color: #fff;
  cursor: pointer;
  transition: transform 0.14s, box-shadow 0.16s, border-color 0.16s;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nvj1-mode-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 26px rgba(0, 245, 212, 0.26);
  border-color: #00f5d4;
}
.nvj1-mode-btn:active {
  transform: scale(0.98);
}
.nvj1-mode-btn.listening {
  border-color: rgba(255, 102, 204, 0.5);
  background: linear-gradient(145deg, rgba(255, 0, 170, 0.16), rgba(18, 16, 48, 0.9));
}
.nvj1-mode-btn.listening:hover {
  box-shadow: 0 10px 26px rgba(255, 0, 170, 0.28);
  border-color: #ff66cc;
}
.nvj1-mode-title {
  font-size: 1.08rem;
  font-weight: 900;
  display: flex;
  align-items: center;
  gap: 8px;
}
.nvj1-mode-desc {
  font-size: 0.82rem;
  color: #b8d3f2;
  line-height: 1.45;
}

.nvj1-controls-hint {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 0.78rem;
  color: #88a9cf;
  margin-top: 8px;
}
.nvj1-kbd {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #e2f5ff;
  font-weight: 800;
  font-size: 0.74rem;
}

/* HUD during Play */
.nvj1-hud {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.nvj1-stat-box {
  background: rgba(10, 20, 44, 0.78);
  border: 1px solid rgba(0, 245, 212, 0.25);
  border-radius: 14px;
  padding: 8px 12px;
}
.nvj1-stat-label {
  font-size: 0.68rem;
  letter-spacing: 0.1em;
  color: #7ea3cc;
  font-weight: 700;
}
.nvj1-stat-val {
  font-size: 1.3rem;
  font-weight: 900;
  color: #fff;
  font-variant-numeric: tabular-nums;
}
.nvj1-stat-val.score {
  color: #00f5d4;
  text-shadow: 0 0 10px rgba(0, 245, 212, 0.45);
}
.nvj1-timer-box {
  text-align: center;
  min-width: 96px;
  background: rgba(10, 20, 44, 0.85);
  border: 2px solid rgba(0, 245, 212, 0.45);
  border-radius: 16px;
  padding: 6px 14px;
}
.nvj1-timer-box.urgent {
  border-color: #ff3366;
  box-shadow: 0 0 18px rgba(255, 51, 102, 0.45);
  animation: nvj1-urgent-pulse 0.5s ease-in-out infinite alternate;
}
@keyframes nvj1-urgent-pulse {
  from { transform: scale(1); }
  to { transform: scale(1.05); }
}
.nvj1-timer-num {
  font-size: 1.55rem;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.nvj1-timer-box.urgent .nvj1-timer-num {
  color: #ff4d7d;
}
.nvj1-combo-box {
  text-align: right;
}
.nvj1-combo-val {
  color: #ffd166;
}
.nvj1-combo-val.fever {
  color: #ff66cc;
  text-shadow: 0 0 12px rgba(255, 102, 204, 0.7);
}

/* Progress bar */
.nvj1-timebar-wrap {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
  margin-bottom: 14px;
}
.nvj1-timebar-fill {
  height: 100%;
  width: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #00f5d4, #38bdf8, #a78bfa);
  transition: width 0.08s linear;
}
.nvj1-timebar-fill.urgent {
  background: linear-gradient(90deg, #ff3366, #ff884d);
}

/* Question Stage */
.nvj1-stage {
  position: relative;
  background: rgba(10, 19, 42, 0.86);
  border: 1.5px solid rgba(0, 245, 212, 0.34);
  border-radius: 22px;
  padding: 22px 18px 20px;
  text-align: center;
  margin-bottom: 14px;
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.42);
  overflow: hidden;
}
.nvj1-stage.shake {
  animation: nvj1-shake 0.36s cubic-bezier(.36,.07,.19,.97) both;
  border-color: #ff3366;
}
@keyframes nvj1-shake {
  10%, 90% { transform: translateX(-4px); }
  20%, 80% { transform: translateX(6px); }
  30%, 50%, 70% { transform: translateX(-8px); }
  40%, 60% { transform: translateX(8px); }
}

.nvj1-fever-tag {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 999px;
  background: linear-gradient(90deg, #ff00aa, #00f5d4);
  color: #050814;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  margin-bottom: 8px;
  animation: nvj1-pop 0.25s ease-out;
}
.nvj1-q-meta {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.nvj1-pos-tag {
  font-size: 0.74rem;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid currentColor;
  background: rgba(255, 255, 255, 0.05);
}
.nvj1-q-num {
  font-size: 0.76rem;
  color: #82a4cc;
  font-weight: 700;
}
.nvj1-word-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: 6px 0;
  flex-wrap: wrap;
}
.nvj1-word {
  font-size: clamp(2rem, 6.5vw, 3.1rem);
  font-weight: 900;
  letter-spacing: 0.03em;
  color: #ffffff;
  text-shadow: 0 0 18px rgba(0, 245, 212, 0.4);
  line-height: 1.15;
}
.nvj1-pron {
  font-size: 0.88rem;
  color: #93b8df;
  margin-top: 2px;
  min-height: 1.3em;
}
.nvj1-speak-btn {
  appearance: none;
  border: 1.5px solid rgba(0, 245, 212, 0.55);
  background: rgba(0, 245, 212, 0.14);
  color: #00f5d4;
  border-radius: 999px;
  padding: 10px 16px;
  font-size: 0.92rem;
  font-weight: 800;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: transform 0.12s, background 0.15s, box-shadow 0.15s;
}
.nvj1-speak-btn:hover {
  background: rgba(0, 245, 212, 0.26);
  box-shadow: 0 0 16px rgba(0, 245, 212, 0.4);
}
.nvj1-speak-btn:active {
  transform: scale(0.94);
}
.nvj1-speak-btn.big-listen {
  padding: 14px 24px;
  font-size: 1.05rem;
  border-color: #ff66cc;
  background: rgba(255, 0, 170, 0.18);
  color: #ff9ee0;
  box-shadow: 0 0 22px rgba(255, 0, 170, 0.25);
}
.nvj1-wave {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 18px;
}
.nvj1-wave span {
  width: 3px;
  background: currentColor;
  border-radius: 2px;
  animation: nvj1-wave-bar 0.7s ease-in-out infinite alternate;
}
.nvj1-wave span:nth-child(2) { animation-delay: 0.15s; }
.nvj1-wave span:nth-child(3) { animation-delay: 0.3s; }
.nvj1-wave span:nth-child(4) { animation-delay: 0.45s; }
@keyframes nvj1-wave-bar {
  from { height: 4px; }
  to { height: 18px; }
}

/* Floating popup */
.nvj1-float-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 20;
}
.nvj1-popup {
  position: absolute;
  left: 50%;
  top: 42%;
  transform: translate(-50%, -50%);
  font-weight: 900;
  font-size: 1.35rem;
  white-space: nowrap;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.75);
  animation: nvj1-float-up 0.75s ease-out forwards;
}
.nvj1-popup.good { color: #00f59b; }
.nvj1-popup.fever { color: #ff66cc; font-size: 1.55rem; }
.nvj1-popup.bad { color: #ff4d7d; }
@keyframes nvj1-float-up {
  0% { opacity: 0; transform: translate(-50%, -20%) scale(0.75); }
  20% { opacity: 1; transform: translate(-50%, -55%) scale(1.1); }
  100% { opacity: 0; transform: translate(-50%, -135%) scale(0.95); }
}
.nvj1-spark {
  position: absolute;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  pointer-events: none;
  animation: nvj1-spark-fly 0.55s ease-out forwards;
}
@keyframes nvj1-spark-fly {
  0% { opacity: 1; transform: translate(0, 0) scale(1); }
  100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.2); }
}

/* 4-Choice Cards */
.nvj1-choices {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  flex: 1;
  align-content: start;
}
@media (max-width: 520px) {
  .nvj1-choices {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}
.nvj1-choice-btn {
  position: relative;
  appearance: none;
  width: 100%;
  min-height: 74px;
  padding: 14px 16px 14px 52px;
  border-radius: 16px;
  border: 2px solid rgba(56, 189, 248, 0.35);
  background: linear-gradient(155deg, rgba(16, 30, 66, 0.92), rgba(9, 17, 38, 0.96));
  color: #f0f9ff;
  font-size: clamp(1rem, 2.8vw, 1.18rem);
  font-weight: 800;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: transform 0.1s, border-color 0.14s, box-shadow 0.14s, background 0.14s;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.32);
}
.nvj1-choice-btn:hover:not(:disabled) {
  border-color: #00f5d4;
  box-shadow: 0 0 20px rgba(0, 245, 212, 0.28);
  transform: translateY(-2px);
}
.nvj1-choice-btn:active:not(:disabled) {
  transform: scale(0.97);
}
.nvj1-choice-key {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(0, 245, 212, 0.12);
  border: 1.5px solid rgba(0, 245, 212, 0.45);
  color: #00f5d4;
  font-size: 0.85rem;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nvj1-root.input-touch .nvj1-choice-key {
  opacity: 0.45;
  border-color: rgba(255, 255, 255, 0.2);
  color: #9ec0e0;
}
.nvj1-choice-btn.is-correct {
  border-color: #00f59b !important;
  background: linear-gradient(155deg, rgba(0, 245, 155, 0.28), rgba(6, 56, 44, 0.92)) !important;
  box-shadow: 0 0 26px rgba(0, 245, 155, 0.55) !important;
  color: #ffffff;
}
.nvj1-choice-btn.is-wrong {
  border-color: #ff3366 !important;
  background: linear-gradient(155deg, rgba(255, 51, 102, 0.3), rgba(66, 12, 28, 0.92)) !important;
  box-shadow: 0 0 22px rgba(255, 51, 102, 0.45) !important;
}
.nvj1-choice-btn.is-dim {
  opacity: 0.45;
}

/* Result Screen */
.nvj1-result-card {
  background: rgba(10, 19, 44, 0.88);
  border: 1.5px solid rgba(0, 245, 212, 0.35);
  border-radius: 22px;
  padding: 22px 18px;
  box-shadow: 0 16px 50px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
}
.nvj1-result-head {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.nvj1-rank-badge {
  width: 82px;
  height: 82px;
  border-radius: 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  border: 2.5px solid currentColor;
  box-shadow: 0 0 26px currentColor;
}
.nvj1-rank-badge.rank-S { color: #ffd166; background: rgba(255, 209, 102, 0.14); }
.nvj1-rank-badge.rank-A { color: #00f5d4; background: rgba(0, 245, 212, 0.14); }
.nvj1-rank-badge.rank-B { color: #38bdf8; background: rgba(56, 189, 248, 0.14); }
.nvj1-rank-badge.rank-C { color: #ff6b9d; background: rgba(255, 107, 157, 0.14); }
.nvj1-rank-letter {
  font-size: 2.5rem;
  line-height: 1;
}
.nvj1-rank-sub {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
}
.nvj1-result-score-wrap {
  text-align: left;
}
.nvj1-new-record {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: linear-gradient(90deg, #ffd166, #ff6b9d);
  color: #0b1024;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  margin-bottom: 4px;
}
.nvj1-result-score {
  font-size: 2.3rem;
  font-weight: 900;
  color: #00f5d4;
  line-height: 1.1;
  text-shadow: 0 0 14px rgba(0, 245, 212, 0.45);
}
.nvj1-result-best {
  font-size: 0.82rem;
  color: #9ec0e0;
  margin-top: 2px;
}

.nvj1-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 18px;
}
.nvj1-metric {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  padding: 10px 8px;
  text-align: center;
}
.nvj1-metric-k {
  font-size: 0.72rem;
  color: #82a4cc;
  margin-bottom: 3px;
}
.nvj1-metric-v {
  font-size: 1.15rem;
  font-weight: 900;
  color: #fff;
}

.nvj1-action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin-bottom: 20px;
}
.nvj1-btn-primary {
  appearance: none;
  border: none;
  border-radius: 14px;
  padding: 13px 22px;
  font-size: 0.96rem;
  font-weight: 900;
  color: #04101f;
  background: linear-gradient(90deg, #00f5d4, #38bdf8);
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(0, 245, 212, 0.35);
  transition: transform 0.12s, filter 0.15s;
}
.nvj1-btn-primary:hover { filter: brightness(1.08); transform: translateY(-1px); }
.nvj1-btn-primary:active { transform: scale(0.96); }

.nvj1-btn-discord {
  appearance: none;
  border: 1.5px solid #5865f2;
  border-radius: 14px;
  padding: 13px 18px;
  font-size: 0.92rem;
  font-weight: 800;
  color: #e6e9ff;
  background: rgba(88, 101, 242, 0.25);
  cursor: pointer;
  transition: transform 0.12s, background 0.15s;
}
.nvj1-btn-discord:hover { background: rgba(88, 101, 242, 0.42); }
.nvj1-btn-discord:active { transform: scale(0.96); }

.nvj1-btn-sub {
  appearance: none;
  border: 1.5px solid rgba(255, 255, 255, 0.24);
  border-radius: 14px;
  padding: 13px 18px;
  font-size: 0.9rem;
  font-weight: 700;
  color: #cde3ff;
  background: rgba(255, 255, 255, 0.06);
  cursor: pointer;
  transition: transform 0.12s, border-color 0.15s;
}
.nvj1-btn-sub:hover { border-color: #00f5d4; color: #fff; }
.nvj1-btn-sub:active { transform: scale(0.96); }

/* Review List */
.nvj1-review-box {
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  padding-top: 16px;
}
.nvj1-review-title {
  font-size: 0.95rem;
  font-weight: 900;
  color: #ffd166;
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.nvj1-perfect-msg {
  padding: 14px;
  border-radius: 14px;
  background: rgba(0, 245, 155, 0.12);
  border: 1px solid rgba(0, 245, 155, 0.35);
  color: #7dffcb;
  font-weight: 800;
  text-align: center;
  font-size: 0.92rem;
}
.nvj1-review-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
  padding-right: 4px;
}
.nvj1-review-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 13px;
  background: rgba(255, 51, 102, 0.08);
  border: 1px solid rgba(255, 107, 157, 0.28);
}
.nvj1-review-main {
  min-width: 0;
  flex: 1;
}
.nvj1-review-en {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}
.nvj1-review-word {
  font-size: 1.05rem;
  font-weight: 900;
  color: #fff;
}
.nvj1-review-pron {
  font-size: 0.76rem;
  color: #9ec0e0;
}
.nvj1-review-ja {
  font-size: 0.9rem;
  font-weight: 700;
  color: #00f5d4;
  margin-top: 2px;
}
.nvj1-review-ex {
  font-size: 0.76rem;
  color: #88a9cf;
  margin-top: 2px;
}
.nvj1-mini-speak {
  appearance: none;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1.5px solid rgba(0, 245, 212, 0.5);
  background: rgba(0, 245, 212, 0.14);
  color: #00f5d4;
  font-size: 1.05rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.12s, background 0.15s;
}
.nvj1-mini-speak:hover { background: rgba(0, 245, 212, 0.28); }
.nvj1-mini-speak:active { transform: scale(0.92); }

@keyframes nvj1-pop {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
`;

export function mount(container, ctx = {}) {
  let destroyed = false;
  let rafId = null;
  let feedbackTimeoutId = null;
  let flashTimeoutId = null;
  let copyResetTimeoutId = null;

  const state = {
    screen: 'title', // 'title' | 'playing' | 'result'
    mode: 'flash',   // 'flash' | 'listening'
    autoSpeak: true,
    inputMode: ctx.input?.getMode?.() || 'keyboard',

    // Game session state
    deck: [],
    currentItem: null,
    choices: [],
    correctIndex: 0,
    questionCount: 0,
    correctCount: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    wrongMap: new Map(), // word -> item
    locked: false,
    revealWord: false,
    questionStartAt: 0,
    endAt: 0,
    remainingMs: GAME_DURATION_MS,

    // Result state
    lastSubmit: null,
  };

  // Safe wrappers for ctx APIs
  const playSfx = (name) => {
    try { ctx.sound?.play?.(name); } catch (_) {}
  };
  const speakEn = (text) => {
    if (!text) return;
    try {
      if (ctx.sound?.speak) {
        ctx.sound.speak(text, 'en-US');
      } else if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
  };
  const startBgm = () => {
    try { ctx.sound?.startBgm?.('cyber'); } catch (_) {}
  };
  const stopBgm = () => {
    try { ctx.sound?.stopBgm?.(); } catch (_) {}
  };

  // Root DOM setup
  container.innerHTML = '';
  const styleEl = document.createElement('style');
  styleEl.textContent = STYLES;
  container.appendChild(styleEl);

  const root = document.createElement('div');
  root.className = `nvj1-root input-${state.inputMode}`;
  root.innerHTML = `<div class="nvj1-grid-bg"></div><div class="nvj1-wrap"></div>`;
  container.appendChild(root);

  const wrap = root.querySelector('.nvj1-wrap');

  const unsubInput = ctx.input?.onModeChange?.((mode) => {
    state.inputMode = mode;
    root.classList.toggle('input-touch', mode === 'touch');
    root.classList.toggle('input-keyboard', mode === 'keyboard');
  });

  function clearTimers() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (feedbackTimeoutId !== null) {
      clearTimeout(feedbackTimeoutId);
      feedbackTimeoutId = null;
    }
    if (flashTimeoutId !== null) {
      clearTimeout(flashTimeoutId);
      flashTimeoutId = null;
    }
    if (copyResetTimeoutId !== null) {
      clearTimeout(copyResetTimeoutId);
      copyResetTimeoutId = null;
    }
  }

  function triggerFlash(type) {
    root.classList.remove('flash-correct', 'flash-wrong');
    void root.offsetWidth;
    root.classList.add(type === 'correct' ? 'flash-correct' : 'flash-wrong');
    if (flashTimeoutId) clearTimeout(flashTimeoutId);
    flashTimeoutId = setTimeout(() => {
      root.classList.remove('flash-correct', 'flash-wrong');
    }, 400);
  }

  function spawnFeedbackFX(text, variant, originEl) {
    const floatLayer = wrap.querySelector('.nvj1-float-layer');
    if (!floatLayer) return;

    const pop = document.createElement('div');
    pop.className = `nvj1-popup ${variant}`;
    pop.textContent = text;
    floatLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 800);

    if (variant !== 'bad') {
      const colors = variant === 'fever'
        ? ['#00f5d4', '#ff66cc', '#ffd166', '#ffffff']
        : ['#00f59b', '#00f5d4', '#66e3ff'];
      const count = variant === 'fever' ? 16 : 10;
      const rect = floatLayer.getBoundingClientRect();
      let cx = rect.width * 0.5;
      let cy = rect.height * 0.5;
      if (originEl) {
        const oRect = originEl.getBoundingClientRect();
        cx = oRect.left - rect.left + oRect.width * 0.5;
        cy = oRect.top - rect.top + oRect.height * 0.5;
      }
      for (let i = 0; i < count; i++) {
        const sp = document.createElement('div');
        sp.className = 'nvj1-spark';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 36 + Math.random() * 58;
        sp.style.left = `${cx}px`;
        sp.style.top = `${cy}px`;
        sp.style.background = colors[i % colors.length];
        sp.style.boxShadow = `0 0 8px ${colors[i % colors.length]}`;
        sp.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
        sp.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
        floatLayer.appendChild(sp);
        setTimeout(() => sp.remove(), 600);
      }
    }
  }

  function nextQuestion() {
    if (destroyed || state.screen !== 'playing') return;
    if (state.deck.length === 0) {
      state.deck = shuffle(VOCAB_LIST);
    }
    const item = state.deck.pop();
    state.currentItem = item;
    state.questionCount += 1;
    state.locked = false;
    state.revealWord = state.mode === 'flash';
    state.questionStartAt = performance.now();

    // Pick 3 distractors preferring same part of speech
    const samePos = VOCAB_LIST.filter((v) => v.word !== item.word && v.pos === item.pos && v.ja !== item.ja);
    const otherPos = VOCAB_LIST.filter((v) => v.word !== item.word && v.pos !== item.pos && v.ja !== item.ja);
    const pool = [...shuffle(samePos), ...shuffle(otherPos)];
    const distractors = [];
    const usedJa = new Set([item.ja]);
    for (const cand of pool) {
      if (distractors.length >= 3) break;
      if (!usedJa.has(cand.ja)) {
        usedJa.add(cand.ja);
        distractors.push(cand);
      }
    }
    const options = shuffle([item, ...distractors]);
    state.choices = options;
    state.correctIndex = options.findIndex((o) => o.word === item.word);

    renderPlayQuestion();

    if (state.mode === 'listening' || state.autoSpeak) {
      speakEn(item.word);
    }
  }

  function startGame(mode) {
    clearTimers();
    state.screen = 'playing';
    state.mode = mode;
    state.deck = shuffle(VOCAB_LIST);
    state.questionCount = 0;
    state.correctCount = 0;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.wrongMap = new Map();
    state.locked = false;
    state.lastSubmit = null;
    state.remainingMs = GAME_DURATION_MS;
    state.endAt = performance.now() + GAME_DURATION_MS;

    root.classList.remove('is-fever');
    playSfx('click');
    startBgm();
    renderPlayShell();
    nextQuestion();
    tickTimer();
  }

  function tickTimer() {
    if (destroyed || state.screen !== 'playing') return;
    const now = performance.now();
    state.remainingMs = Math.max(0, state.endAt - now);

    const timerNum = wrap.querySelector('.nvj1-timer-num');
    const timerBox = wrap.querySelector('.nvj1-timer-box');
    const barFill = wrap.querySelector('.nvj1-timebar-fill');

    const secText = (state.remainingMs / 1000).toFixed(1);
    const pct = (state.remainingMs / GAME_DURATION_MS) * 100;
    const isUrgent = state.remainingMs <= 10000;

    if (timerNum) timerNum.textContent = secText;
    if (timerBox) timerBox.classList.toggle('urgent', isUrgent);
    if (barFill) {
      barFill.style.width = `${pct}%`;
      barFill.classList.toggle('urgent', isUrgent);
    }

    if (state.remainingMs <= 0) {
      finishGame();
      return;
    }
    rafId = requestAnimationFrame(tickTimer);
  }

  function handleAnswer(idx) {
    if (destroyed || state.screen !== 'playing' || state.locked) return;
    if (idx < 0 || idx >= state.choices.length) return;

    state.locked = true;
    const isCorrect = idx === state.correctIndex;
    const buttons = wrap.querySelectorAll('.nvj1-choice-btn');
    const pickedBtn = buttons[idx];
    const correctBtn = buttons[state.correctIndex];

    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === state.correctIndex) {
        btn.classList.add('is-correct');
      } else if (i === idx && !isCorrect) {
        btn.classList.add('is-wrong');
      } else {
        btn.classList.add('is-dim');
      }
    });

    // Reveal word in listening mode right after answering
    if (state.mode === 'listening') {
      state.revealWord = true;
      const wordSlot = wrap.querySelector('.nvj1-word-slot');
      if (wordSlot && state.currentItem) {
        wordSlot.innerHTML = `
          <div class="nvj1-word">${escapeHtml(state.currentItem.word)}</div>
          <div class="nvj1-pron">${escapeHtml(state.currentItem.pron)} <span style="opacity:0.7">${escapeHtml(state.currentItem.ipa)}</span></div>
        `;
      }
    }

    if (isCorrect) {
      state.correctCount += 1;
      state.combo += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      const mult = getComboMultiplier(state.combo);
      const elapsedSec = (performance.now() - state.questionStartAt) / 1000;
      const speedBonus = Math.max(0, Math.round((3.5 - elapsedSec) * 16));
      const modeBonus = state.mode === 'listening' ? 30 : 0;
      const gained = Math.round((100 + speedBonus + modeBonus) * mult);
      state.score += gained;

      const isFever = state.combo >= 10;
      root.classList.toggle('is-fever', isFever);

      if (state.combo === 10 || state.combo === 15) {
        playSfx('powerup');
      } else {
        playSfx('correct');
      }
      triggerFlash('correct');
      const popLabel = isFever
        ? `⚡ FEVER +${gained} (x${mult})`
        : state.combo >= 3
          ? `+${gained}  ${state.combo} COMBO!`
          : `+${gained}`;
      spawnFeedbackFX(popLabel, isFever ? 'fever' : 'good', pickedBtn);
      updateHudStats();

      feedbackTimeoutId = setTimeout(() => {
        nextQuestion();
      }, state.mode === 'listening' ? 420 : 240);
    } else {
      state.combo = 0;
      root.classList.remove('is-fever');
      if (state.currentItem && !state.wrongMap.has(state.currentItem.word)) {
        state.wrongMap.set(state.currentItem.word, state.currentItem);
      }

      playSfx('wrong');
      triggerFlash('wrong');
      const stage = wrap.querySelector('.nvj1-stage');
      if (stage) {
        stage.classList.remove('shake');
        void stage.offsetWidth;
        stage.classList.add('shake');
      }
      spawnFeedbackFX(`MISS! 正解: ${state.currentItem.ja}`, 'bad', correctBtn);
      updateHudStats();

      feedbackTimeoutId = setTimeout(() => {
        nextQuestion();
      }, 780);
    }
  }

  function finishGame() {
    clearTimers();
    state.screen = 'result';
    root.classList.remove('is-fever');
    stopBgm();

    const submitRes = ctx.score?.submit?.(meta.id, state.score) || {
      isNewRecord: false,
      best: state.score,
      seasonKey: '',
    };
    state.lastSubmit = submitRes;

    const answered = state.locked ? state.questionCount : Math.max(0, state.questionCount - 1);
    const accuracy = answered > 0 ? Math.round((state.correctCount / answered) * 100) : 0;
    const rank = calcRank(state.score, accuracy, answered);

    if (rank === 'S' || submitRes.isNewRecord) {
      playSfx('fanfare');
    } else {
      playSfx('win');
    }

    renderResult(answered, accuracy, rank);
  }

  function updateHudStats() {
    const scoreEl = wrap.querySelector('.nvj1-stat-val.score');
    const comboEl = wrap.querySelector('.nvj1-combo-val');
    if (scoreEl) scoreEl.textContent = state.score.toLocaleString();
    if (comboEl) {
      const mult = getComboMultiplier(state.combo);
      comboEl.textContent = `${state.combo} (x${mult.toFixed(1)})`;
      comboEl.classList.toggle('fever', state.combo >= 10);
    }
  }

  function renderTopBar(showAbort = false) {
    const autoLabel = state.mode === 'listening' && state.screen === 'playing'
      ? '🔊 自動発音: ON'
      : `🔊 自動発音: ${state.autoSpeak ? 'ON' : 'OFF'}`;
    return `
      <div class="nvj1-topbar">
        <div class="nvj1-brand">⚡ NEON VOCAB JHS1</div>
        <div class="nvj1-top-actions">
          <button type="button" class="nvj1-pill-btn ${state.autoSpeak || (state.screen === 'playing' && state.mode === 'listening') ? 'active' : ''}" data-action="toggle-auto-speak">
            ${autoLabel}
          </button>
          ${showAbort
            ? `<button type="button" class="nvj1-pill-btn danger" data-action="abort">タイトルへ</button>`
            : `<button type="button" class="nvj1-pill-btn" data-action="exit">← 戻る</button>`
          }
        </div>
      </div>
    `;
  }

  function renderTitle() {
    clearTimers();
    state.screen = 'title';
    root.classList.remove('is-fever');
    stopBgm();

    const best = ctx.score?.getBest?.(meta.id) || 0;
    const season = ctx.score?.getSeasonInfo?.();
    const seasonText = season ? `${season.label}のベスト` : '今月のハイスコア';

    wrap.innerHTML = `
      ${renderTopBar(false)}
      <div class="nvj1-title-card">
        <div class="nvj1-badge-row">
          <span class="nvj1-badge">中学1年 重要英単語 ${VOCAB_LIST.length}語収録</span>
          <span class="nvj1-badge pink">ネイティブ発音対応</span>
        </div>
        <h1 class="nvj1-title">中1英単語フラッシュバトル</h1>
        <p class="nvj1-subtitle">60秒で連続コンボを叩き込め！間違えた単語は最後に徹底復習。</p>
        <div class="nvj1-best-banner">
          🏆 ${escapeHtml(seasonText)}: <strong>${best.toLocaleString()} pts</strong>
        </div>

        <div class="nvj1-mode-grid">
          <button type="button" class="nvj1-mode-btn" data-action="start-flash">
            <div class="nvj1-mode-title">⚡ 60秒フラッシュバトル</div>
            <div class="nvj1-mode-desc">英単語を見て4択から爆速回答！連続正解で倍率アップ＆FEVER演出！</div>
          </button>
          <button type="button" class="nvj1-mode-btn listening" data-action="start-listening">
            <div class="nvj1-mode-title">🎧 リスニング特訓モード</div>
            <div class="nvj1-mode-desc">スペルを隠してネイティブ音声だけで4択回答！耳を鍛えるボーナス付き！</div>
          </button>
        </div>

        <div class="nvj1-controls-hint">
          <span>📱 タップで4択回答</span>
          <span>💻 <span class="nvj1-kbd">1</span><span class="nvj1-kbd">2</span><span class="nvj1-kbd">3</span><span class="nvj1-kbd">4</span> 爆速回答</span>
          <span>🔊 <span class="nvj1-kbd">R</span> 音声リピート</span>
        </div>
      </div>
    `;
  }

  function renderPlayShell() {
    wrap.innerHTML = `
      ${renderTopBar(true)}
      <div class="nvj1-hud">
        <div class="nvj1-stat-box">
          <div class="nvj1-stat-label">SCORE</div>
          <div class="nvj1-stat-val score">0</div>
        </div>
        <div class="nvj1-timer-box">
          <div class="nvj1-stat-label">TIME</div>
          <div class="nvj1-timer-num">60.0</div>
        </div>
        <div class="nvj1-stat-box nvj1-combo-box">
          <div class="nvj1-stat-label">COMBO</div>
          <div class="nvj1-stat-val nvj1-combo-val">0 (x1.0)</div>
        </div>
      </div>
      <div class="nvj1-timebar-wrap">
        <div class="nvj1-timebar-fill"></div>
      </div>
      <div class="nvj1-stage">
        <div class="nvj1-float-layer"></div>
        <div class="nvj1-stage-inner"></div>
      </div>
      <div class="nvj1-choices"></div>
    `;
  }

  function renderPlayQuestion() {
    const stageInner = wrap.querySelector('.nvj1-stage-inner');
    const choicesEl = wrap.querySelector('.nvj1-choices');
    const item = state.currentItem;
    if (!stageInner || !choicesEl || !item) return;

    const posColor = POS_COLOR[item.pos] || '#00f5d4';
    const isFever = state.combo >= 10;

    let wordBlock = '';
    if (state.mode === 'listening' && !state.revealWord) {
      wordBlock = `
        <div class="nvj1-word-slot">
          <button type="button" class="nvj1-speak-btn big-listen" data-action="speak-current">
            <span class="nvj1-wave"><span></span><span></span><span></span><span></span></span>
            🔊 発音を聞く (R)
          </button>
          <div class="nvj1-pron">音声を聞いて意味を選ぼう！</div>
        </div>
      `;
    } else {
      wordBlock = `
        <div class="nvj1-word-slot">
          <div class="nvj1-word-row">
            <div class="nvj1-word">${escapeHtml(item.word)}</div>
            <button type="button" class="nvj1-speak-btn" data-action="speak-current" aria-label="発音を聞く">
              🔊 発音
            </button>
          </div>
          <div class="nvj1-pron">${escapeHtml(item.pron)} <span style="opacity:0.65">${escapeHtml(item.ipa)}</span></div>
        </div>
      `;
    }

    stageInner.innerHTML = `
      ${isFever ? `<div class="nvj1-fever-tag">⚡ FEVER MODE x${getComboMultiplier(state.combo).toFixed(1)} ⚡</div>` : ''}
      <div class="nvj1-q-meta">
        <span class="nvj1-pos-tag" style="color:${posColor}">${escapeHtml(item.pos)}</span>
        <span class="nvj1-q-num">Q.${state.questionCount}</span>
      </div>
      ${wordBlock}
    `;

    choicesEl.innerHTML = state.choices.map((opt, idx) => `
      <button type="button" class="nvj1-choice-btn" data-choice="${idx}">
        <span class="nvj1-choice-key">${idx + 1}</span>
        <span>${escapeHtml(opt.ja)}</span>
      </button>
    `).join('');
  }

  function renderResult(answered, accuracy, rank) {
    const wrongItems = Array.from(state.wrongMap.values());
    const best = state.lastSubmit?.best ?? state.score;
    const isNewRecord = Boolean(state.lastSubmit?.isNewRecord);
    const modeLabel = state.mode === 'listening' ? 'リスニング特訓' : '60秒フラッシュ';

    const reviewHtml = wrongItems.length === 0
      ? `<div class="nvj1-perfect-msg">🎉 パーフェクト！今回間違えた単語はありません！</div>`
      : `
        <div class="nvj1-review-list">
          ${wrongItems.map((it) => `
            <div class="nvj1-review-item">
              <div class="nvj1-review-main">
                <div class="nvj1-review-en">
                  <span class="nvj1-review-word">${escapeHtml(it.word)}</span>
                  <span class="nvj1-review-pron">[${escapeHtml(it.pos)}] ${escapeHtml(it.pron)}</span>
                </div>
                <div class="nvj1-review-ja">${escapeHtml(it.ja)}</div>
                <div class="nvj1-review-ex">${escapeHtml(it.example)}</div>
              </div>
              <button type="button" class="nvj1-mini-speak" data-speak="${escapeHtml(it.word)}" aria-label="${escapeHtml(it.word)}の発音を聞く">🔊</button>
            </div>
          `).join('')}
        </div>
      `;

    wrap.innerHTML = `
      ${renderTopBar(false)}
      <div class="nvj1-result-card">
        <div class="nvj1-result-head">
          <div class="nvj1-rank-badge rank-${rank}">
            <span class="nvj1-rank-sub">RANK</span>
            <span class="nvj1-rank-letter">${rank}</span>
          </div>
          <div class="nvj1-result-score-wrap">
            ${isNewRecord ? `<div class="nvj1-new-record">🏆 NEW RECORD!</div>` : ''}
            <div class="nvj1-result-score">${state.score.toLocaleString()} <span style="font-size:1rem;color:#9ec0e0">pts</span></div>
            <div class="nvj1-result-best">今月ベスト: ${best.toLocaleString()} pts ｜ ${modeLabel}</div>
          </div>
        </div>

        <div class="nvj1-metrics">
          <div class="nvj1-metric">
            <div class="nvj1-metric-k">正答率</div>
            <div class="nvj1-metric-v">${accuracy}% <span style="font-size:0.76rem;color:#9ec0e0">(${state.correctCount}/${answered})</span></div>
          </div>
          <div class="nvj1-metric">
            <div class="nvj1-metric-k">最大コンボ</div>
            <div class="nvj1-metric-v">${state.maxCombo}</div>
          </div>
          <div class="nvj1-metric">
            <div class="nvj1-metric-k">復習単語</div>
            <div class="nvj1-metric-v">${wrongItems.length}語</div>
          </div>
        </div>

        <div class="nvj1-action-row">
          <button type="button" class="nvj1-btn-primary" data-action="retry">⚡ もう1回挑戦</button>
          <button type="button" class="nvj1-btn-discord" data-action="copy-discord" data-rank="${rank}" data-accuracy="${accuracy}" data-answered="${answered}">📋 Discord用結果コピー</button>
          <button type="button" class="nvj1-btn-sub" data-action="to-title">モード選択</button>
        </div>

        <div class="nvj1-review-box">
          <div class="nvj1-review-title">
            <span>📝 今回間違えた単語の復習リスト</span>
            <span style="font-size:0.76rem;color:#9ec0e0">🔊を押すと発音再生</span>
          </div>
          ${reviewHtml}
        </div>
      </div>
    `;
  }

  // Event delegation on root
  async function onRootClick(e) {
    const btn = e.target.closest('button');
    if (!btn || !root.contains(btn)) return;

    const choiceAttr = btn.getAttribute('data-choice');
    if (choiceAttr !== null) {
      handleAnswer(Number(choiceAttr));
      return;
    }

    const speakWord = btn.getAttribute('data-speak');
    if (speakWord) {
      playSfx('click');
      speakEn(speakWord);
      return;
    }

    const action = btn.getAttribute('data-action');
    switch (action) {
      case 'start-flash':
        startGame('flash');
        break;
      case 'start-listening':
        startGame('listening');
        break;
      case 'retry':
        startGame(state.mode);
        break;
      case 'to-title':
      case 'abort':
        playSfx('click');
        renderTitle();
        break;
      case 'exit':
        playSfx('click');
        ctx.onExit?.();
        break;
      case 'speak-current':
        if (state.currentItem) {
          speakEn(state.currentItem.word);
        }
        break;
      case 'toggle-auto-speak':
        if (state.screen === 'playing' && state.mode === 'listening') return;
        state.autoSpeak = !state.autoSpeak;
        playSfx('click');
        btn.classList.toggle('active', state.autoSpeak);
        btn.textContent = `🔊 自動発音: ${state.autoSpeak ? 'ON' : 'OFF'}`;
        break;
      case 'copy-discord': {
        playSfx('click');
        const rank = btn.getAttribute('data-rank') || 'C';
        const accuracy = btn.getAttribute('data-accuracy') || '0';
        const answered = btn.getAttribute('data-answered') || '0';
        const modeLabel = state.mode === 'listening' ? 'リスニング特訓' : '60秒フラッシュ';
        const ok = await ctx.share?.copyResult?.({
          gameTitle: `${meta.title}（${modeLabel}）`,
          scoreText: `${state.score.toLocaleString()} pts`,
          rank: `Rank ${rank}`,
          extra: `正答率 ${accuracy}% (${state.correctCount}/${answered}) / 最大コンボ ${state.maxCombo}`,
        });
        const orig = '📋 Discord用結果コピー';
        btn.textContent = ok !== false ? '✅ コピー完了！' : '⚠️ コピー失敗';
        if (copyResetTimeoutId) clearTimeout(copyResetTimeoutId);
        copyResetTimeoutId = setTimeout(() => {
          if (!destroyed && btn.isConnected) btn.textContent = orig;
        }, 2000);
        break;
      }
      default:
        break;
    }
  }

  function onKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key;
    if (state.screen === 'playing') {
      if (key >= '1' && key <= '4') {
        e.preventDefault();
        handleAnswer(Number(key) - 1);
      } else if (key === 'r' || key === 'R') {
        e.preventDefault();
        if (state.currentItem) speakEn(state.currentItem.word);
      } else if (key === 'Escape') {
        e.preventDefault();
        playSfx('click');
        renderTitle();
      }
    } else if (state.screen === 'title') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        startGame('flash');
      }
    } else if (state.screen === 'result') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        startGame(state.mode);
      }
    }
  }

  root.addEventListener('click', onRootClick);
  window.addEventListener('keydown', onKeyDown);

  // Initial render
  renderTitle();

  return {
    destroy() {
      destroyed = true;
      clearTimers();
      stopBgm();
      root.removeEventListener('click', onRootClick);
      window.removeEventListener('keydown', onKeyDown);
      if (typeof unsubInput === 'function') {
        try { unsubInput(); } catch (_) {}
      }
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
      container.innerHTML = '';
    },
  };
}
