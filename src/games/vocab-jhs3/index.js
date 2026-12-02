/**
 * HackerGames 学習ゲーム
 * 『中3英単語フラッシュバトル』
 *
 * 高校入試レベルの重要英単語72語を60秒でスピード攻略！
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS）
 * - PC（マウス / キーボード 1-4, R, Space/Enter）＆ スマホ/タブレット完全両対応
 * - 60秒フラッシュバトル / リスニング特訓モード
 * - Web Speech API ネイティブ発音 + 自動読み上げトグル
 * - 間違えた単語の復習リスト（例文和訳・発音再生付き）
 * - 月間ハイスコア保存 & Discord結果コピー
 */

export const meta = {
  id: 'vocab-jhs3',
  title: '中3英単語フラッシュバトル',
  subtitle: '高校入試レベルを60秒攻略！中3英単語×ネイティブ発音',
  category: 'study',
  grade: ['jhs3'],
  playTime: 'short',
  tags: ['英語', '中3', '高校入試', '発音', 'リスニング', '4択'],
  controls: 'タップ / 1-4キー・R音声リピート両対応',
  accent: '#8b5cf6',
  emoji: '📘',
  concierge: {
    isStudy: true,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-vocab-jhs3-styles';

/**
 * 中学3年生・高校入試頻出 重要英単語 72語（名詞・動詞・形容詞・副詞/表現バランス収録）
 */
const VOCAB_LIST = [
  // === 名詞 (22語) ===
  { word: 'society', jp: '社会', pos: '名詞', kana: 'ソサイエティ', ipa: '/səˈsaɪəti/', example: 'We want to build a better society.', exampleJp: '私たちはよりよい社会を築きたい。' },
  { word: 'peace', jp: '平和', pos: '名詞', kana: 'ピース', ipa: '/piːs/', example: 'Everyone wishes for world peace.', exampleJp: '誰もが世界の平和を願っている。' },
  { word: 'nature', jp: '自然', pos: '名詞', kana: 'ネイチャー', ipa: '/ˈneɪtʃər/', example: 'We should care about nature.', exampleJp: '私たちは自然を大切にすべきだ。' },
  { word: 'technology', jp: '科学技術・テクノロジー', pos: '名詞', kana: 'テクノロジー', ipa: '/tekˈnɒlədʒi/', example: 'Modern technology changes our lives.', exampleJp: '現代の科学技術は私たちの生活を変える。' },
  { word: 'tradition', jp: '伝統', pos: '名詞', kana: 'トラディション', ipa: '/trəˈdɪʃən/', example: 'Kyoto has many old traditions.', exampleJp: '京都には多くの古い伝統がある。' },
  { word: 'volunteer', jp: 'ボランティア', pos: '名詞', kana: 'ボランティア', ipa: '/ˌvɒlənˈtɪər/', example: 'She works as a volunteer at the event.', exampleJp: '彼女はそのイベントでボランティアとして働いている。' },
  { word: 'environment', jp: '環境', pos: '名詞', kana: 'エンバイロメント', ipa: '/ɪnˈvaɪrənmənt/', example: 'Protecting the environment is our duty.', exampleJp: '環境を守ることは私たちの務めだ。' },
  { word: 'culture', jp: '文化', pos: '名詞', kana: 'カルチャー', ipa: '/ˈkʌltʃər/', example: 'I am interested in foreign cultures.', exampleJp: '私は外国の文化に興味がある。' },
  { word: 'experience', jp: '経験', pos: '名詞', kana: 'エクスペリエンス', ipa: '/ɪkˈspɪəriəns/', example: 'Studying abroad was a great experience.', exampleJp: '留学はすばらしい経験だった。' },
  { word: 'knowledge', jp: '知識', pos: '名詞', kana: 'ナレッジ', ipa: '/ˈnɒlɪdʒ/', example: 'Reading gives us new knowledge.', exampleJp: '読書は私たちに新しい知識を与えてくれる。' },
  { word: 'opinion', jp: '意見', pos: '名詞', kana: 'オピニオン', ipa: '/əˈpɪnjən/', example: 'Please tell me your honest opinion.', exampleJp: 'あなたの率直な意見を教えてください。' },
  { word: 'effort', jp: '努力', pos: '名詞', kana: 'エフォート', ipa: '/ˈefərt/', example: 'Success comes from daily effort.', exampleJp: '成功は日々の努力から生まれる。' },
  { word: 'population', jp: '人口', pos: '名詞', kana: 'ポピュレーション', ipa: '/ˌpɒpjəˈleɪʃən/', example: 'The population of this city is growing.', exampleJp: 'この都市の人口は増えている。' },
  { word: 'pollution', jp: '汚染・公害', pos: '名詞', kana: 'ポリューション', ipa: '/pəˈluːʃən/', example: 'Air pollution is a serious problem.', exampleJp: '大気汚染は深刻な問題だ。' },
  { word: 'energy', jp: 'エネルギー', pos: '名詞', kana: 'エナジー', ipa: '/ˈenərdʒi/', example: 'Solar energy is clean and useful.', exampleJp: '太陽エネルギーはきれいで役に立つ。' },
  { word: 'purpose', jp: '目的', pos: '名詞', kana: 'パーパス', ipa: '/ˈpɜːrpəs/', example: 'What is the purpose of your visit?', exampleJp: 'あなたの訪問の目的は何ですか。' },
  { word: 'relationship', jp: '関係', pos: '名詞', kana: 'リレーションシップ', ipa: '/rɪˈleɪʃənʃɪp/', example: 'Trust is key to a good relationship.', exampleJp: '信頼は良い関係の鍵である。' },
  { word: 'opportunity', jp: '機会・チャンス', pos: '名詞', kana: 'オポチュニティ', ipa: '/ˌɒpərˈtjuːnəti/', example: 'Do not miss this great opportunity.', exampleJp: 'この絶好の機会を逃さないで。' },
  { word: 'community', jp: '地域社会・コミュニティ', pos: '名詞', kana: 'コミュニティ', ipa: '/kəˈmjuːnəti/', example: 'Volunteers help our local community.', exampleJp: 'ボランティアは私たちの地域社会を助けている。' },
  { word: 'invention', jp: '発明', pos: '名詞', kana: 'インベンション', ipa: '/ɪnˈvenʃən/', example: 'The smartphone is a great invention.', exampleJp: 'スマートフォンは偉大な発明だ。' },
  { word: 'result', jp: '結果', pos: '名詞', kana: 'リザルト', ipa: '/rɪˈzʌlt/', example: 'We were happy with the test result.', exampleJp: '私たちはテストの結果に満足した。' },
  { word: 'challenge', jp: '挑戦・課題', pos: '名詞', kana: 'チャレンジ', ipa: '/ˈtʃælɪndʒ/', example: 'Learning a new skill is a fun challenge.', exampleJp: '新しい技術を学ぶことは楽しい挑戦だ。' },

  // === 動詞 (24語) ===
  { word: 'communicate', jp: '意思を伝える・交流する', pos: '動詞', kana: 'コミュニケート', ipa: '/kəˈmjuːnɪkeɪt/', example: 'We can communicate in English now.', exampleJp: '私たちは今や英語で意思を伝え合える。' },
  { word: 'discover', jp: '発見する', pos: '動詞', kana: 'ディスカバー', ipa: '/dɪˈskʌvər/', example: 'Scientists discovered a new planet.', exampleJp: '科学者たちは新しい惑星を発見した。' },
  { word: 'protect', jp: '保護する・守る', pos: '動詞', kana: 'プロテクト', ipa: '/prəˈtekt/', example: 'We must protect endangered animals.', exampleJp: '私たちは絶滅危惧動物を守らなければならない。' },
  { word: 'realize', jp: '気づく・実現する', pos: '動詞', kana: 'リアライズ', ipa: '/ˈriːəlaɪz/', example: 'I realized the value of friendship.', exampleJp: '私は友情の価値に気づいた。' },
  { word: 'respect', jp: '尊敬する・尊重する', pos: '動詞', kana: 'リスペクト', ipa: '/rɪˈspekt/', example: 'We should respect each other.', exampleJp: '私たちは互いを尊重すべきだ。' },
  { word: 'succeed', jp: '成功する', pos: '動詞', kana: 'サクシード', ipa: '/səkˈsiːd/', example: 'You will succeed if you keep trying.', exampleJp: '挑戦し続ければ、きっと成功するよ。' },
  { word: 'support', jp: '支える・応援する', pos: '動詞', kana: 'サポート', ipa: '/səˈpɔːrt/', example: 'My family always supports my dream.', exampleJp: '家族はいつも私の夢を応援してくれる。' },
  { word: 'continue', jp: '続ける・続く', pos: '動詞', kana: 'コンティニュー', ipa: '/kənˈtɪnjuː/', example: 'I will continue studying after dinner.', exampleJp: '夕食後も勉強を続けるつもりだ。' },
  { word: 'create', jp: '創造する・作り出す', pos: '動詞', kana: 'クリエイト', ipa: '/kriˈeɪt/', example: 'Artists create beautiful works of art.', exampleJp: '芸術家は美しい芸術作品を作り出す。' },
  { word: 'develop', jp: '発展させる・開発する', pos: '動詞', kana: 'ディベロップ', ipa: '/dɪˈveləp/', example: 'They developed a helpful translation app.', exampleJp: '彼らは役立つ翻訳アプリを開発した。' },
  { word: 'reduce', jp: '減らす・削減する', pos: '動詞', kana: 'リデュース', ipa: '/rɪˈdjuːs/', example: 'We can reduce plastic waste every day.', exampleJp: '私たちは毎日プラスチックごみを減らせる。' },
  { word: 'solve', jp: '解決する・解く', pos: '動詞', kana: 'ソルブ', ipa: '/sɒlv/', example: 'Let us solve this problem together.', exampleJp: 'この問題を一緒に解決しよう。' },
  { word: 'encourage', jp: '励ます・勇気づける', pos: '動詞', kana: 'エンカレッジ', ipa: '/ɪnˈkɜːrɪdʒ/', example: 'Our teacher encouraged us before the exam.', exampleJp: '先生は試験の前に私たちを励ましてくれた。' },
  { word: 'express', jp: '表現する・表す', pos: '動詞', kana: 'エクスプレス', ipa: '/ɪkˈspres/', example: 'Music helps me express my feelings.', exampleJp: '音楽は自分の気持ちを表現するのに役立つ。' },
  { word: 'improve', jp: '向上させる・改善する', pos: '動詞', kana: 'インプルーブ', ipa: '/ɪmˈpruːv/', example: 'Practice will improve your English skills.', exampleJp: '練習すれば英語の力が向上するよ。' },
  { word: 'increase', jp: '増える・増やす', pos: '動詞', kana: 'インクリース', ipa: '/ɪnˈkriːs/', example: 'The number of visitors is increasing.', exampleJp: '訪問者の数が増えている。' },
  { word: 'introduce', jp: '紹介する・導入する', pos: '動詞', kana: 'イントロデュース', ipa: '/ˌɪntrəˈdjuːs/', example: 'Let me introduce my hometown to you.', exampleJp: '私のふるさとをあなたに紹介させてください。' },
  { word: 'imagine', jp: '想像する', pos: '動詞', kana: 'イマジン', ipa: '/ɪˈmædʒɪn/', example: 'Imagine a world without any wars.', exampleJp: '戦争のない世界を想像してみよう。' },
  { word: 'prepare', jp: '準備する', pos: '動詞', kana: 'プリペア', ipa: '/prɪˈper/', example: 'We are preparing for the entrance exam.', exampleJp: '私たちは高校入試に向けて準備している。' },
  { word: 'provide', jp: '提供する・与える', pos: '動詞', kana: 'プロバイド', ipa: '/prəˈvaɪd/', example: 'Trees provide clean air and shade.', exampleJp: '木々はきれいな空気と木陰を提供してくれる。' },
  { word: 'recycle', jp: 'リサイクルする・再生利用する', pos: '動詞', kana: 'リサイクル', ipa: '/ˌriːˈsaɪkəl/', example: 'Please recycle empty cans and bottles.', exampleJp: '空き缶とびんはリサイクルしてください。' },
  { word: 'notice', jp: '気づく', pos: '動詞', kana: 'ノーティス', ipa: '/ˈnoʊtɪs/', example: 'Did you notice the sign on the door?', exampleJp: 'ドアの案内表示に気づきましたか。' },
  { word: 'expect', jp: '期待する・予期する', pos: '動詞', kana: 'エクスペクト', ipa: '/ɪkˈspekt/', example: 'I expect to hear good news soon.', exampleJp: 'もうすぐ良い知らせが聞けると期待している。' },
  { word: 'achieve', jp: '達成する・成し遂げる', pos: '動詞', kana: 'アチーブ', ipa: '/əˈtʃiːv/', example: 'She achieved her goal through hard work.', exampleJp: '彼女は懸命な努力で目標を達成した。' },

  // === 形容詞 (16語) ===
  { word: 'independent', jp: '自立した・独立した', pos: '形容詞', kana: 'インディペンデント', ipa: '/ˌɪndɪˈpendənt/', example: 'She is a very independent young student.', exampleJp: '彼女はとても自立した若い学生だ。' },
  { word: 'traditional', jp: '伝統的な', pos: '形容詞', kana: 'トラディショナル', ipa: '/trəˈdɪʃənəl/', example: 'Kimono is traditional Japanese clothing.', exampleJp: '着物は日本の伝統的な衣服だ。' },
  { word: 'international', jp: '国際的な', pos: '形容詞', kana: 'インターナショナル', ipa: '/ˌɪntərˈnæʃənəl/', example: 'Tokyo hosts many international events.', exampleJp: '東京では多くの国際的なイベントが開かれる。' },
  { word: 'valuable', jp: '貴重な・価値のある', pos: '形容詞', kana: 'バリュアブル', ipa: '/ˈvæljuəbəl/', example: 'Water is a valuable resource on Earth.', exampleJp: '水は地球上で貴重な資源だ。' },
  { word: 'common', jp: '共通の・よくある', pos: '形容詞', kana: 'コモン', ipa: '/ˈkɒmən/', example: 'English is a common language worldwide.', exampleJp: '英語は世界中で共通の言語だ。' },
  { word: 'crowded', jp: '混雑した', pos: '形容詞', kana: 'クラウデッド', ipa: '/ˈkraʊdɪd/', example: 'The morning train is always crowded.', exampleJp: '朝の電車はいつも混雑している。' },
  { word: 'excited', jp: 'ワクワクした・興奮した', pos: '形容詞', kana: 'エキサイテッド', ipa: '/ɪkˈsaɪtɪd/', example: 'The students were excited about graduation.', exampleJp: '生徒たちは卒業式にワクワクしていた。' },
  { word: 'surprised', jp: '驚いた', pos: '形容詞', kana: 'サプライズド', ipa: '/sərˈpraɪzd/', example: 'Everyone was surprised by the news.', exampleJp: '誰もがそのニュースに驚いた。' },
  { word: 'confident', jp: '自信のある', pos: '形容詞', kana: 'コンフィデント', ipa: '/ˈkɒnfɪdənt/', example: 'He felt confident during the speech.', exampleJp: '彼はスピーチの間、自信を持っていた。' },
  { word: 'convenient', jp: '便利な', pos: '形容詞', kana: 'コンビニエント', ipa: '/kənˈviːniənt/', example: 'This subway line is very convenient.', exampleJp: 'この地下鉄の路線はとても便利だ。' },
  { word: 'creative', jp: '創造的な・独創的な', pos: '形容詞', kana: 'クリエイティブ', ipa: '/kriˈeɪtɪv/', example: 'She has many creative ideas for posters.', exampleJp: '彼女はポスターについて独創的なアイデアをたくさん持っている。' },
  { word: 'necessary', jp: '必要な', pos: '形容詞', kana: 'ネセサリー', ipa: '/ˈnesəseri/', example: 'Sleep is necessary for good health.', exampleJp: '睡眠は健康のために必要だ。' },
  { word: 'serious', jp: '真剣な・深刻な', pos: '形容詞', kana: 'シリアス', ipa: '/ˈsɪəriəs/', example: 'Global warming is a serious issue.', exampleJp: '地球温暖化は深刻な問題だ。' },
  { word: 'natural', jp: '自然の・自然な', pos: '形容詞', kana: 'ナチュラル', ipa: '/ˈnætʃərəl/', example: 'Japan has rich natural beauty.', exampleJp: '日本には豊かな自然の美しさがある。' },
  { word: 'local', jp: '地元の・地域の', pos: '形容詞', kana: 'ローカル', ipa: '/ˈloʊkəl/', example: 'We visited a local museum on Sunday.', exampleJp: '私たちは日曜日に地元の博物館を訪れた。' },
  { word: 'responsible', jp: '責任がある', pos: '形容詞', kana: 'リスポンシブル', ipa: '/rɪˈspɒnsəbəl/', example: 'Each member is responsible for the team.', exampleJp: 'それぞれのメンバーがチームに責任を持っている。' },

  // === 副詞・熟語・表現 (10語) ===
  { word: 'actually', jp: '実は・実際に', pos: '副詞', kana: 'アクチュアリー', ipa: '/ˈæktʃuəli/', example: 'Actually, I have been to Okinawa twice.', exampleJp: '実は、私は沖縄に2回行ったことがある。' },
  { word: 'recently', jp: '最近', pos: '副詞', kana: 'リーセントリー', ipa: '/ˈriːsəntli/', example: 'Have you read any good books recently?', exampleJp: '最近何か良い本を読みましたか。' },
  { word: 'especially', jp: '特に', pos: '副詞', kana: 'エスペシャリー', ipa: '/ɪˈspeʃəli/', example: 'I like sports, especially badminton.', exampleJp: '私はスポーツ、特にバドミントンが好きだ。' },
  { word: 'finally', jp: 'ついに・最後に', pos: '副詞', kana: 'ファイナリー', ipa: '/ˈfaɪnəli/', example: 'After three hours, we finally reached the top.', exampleJp: '3時間後、私たちはついに頂上にたどり着いた。' },
  { word: 'however', jp: 'しかしながら', pos: '副詞', kana: 'ハウエバー', ipa: '/haʊˈevər/', example: 'It was raining; however, we went hiking.', exampleJp: '雨だったが、しかし私たちはハイキングに行った。' },
  { word: 'therefore', jp: 'それゆえに・したがって', pos: '副詞', kana: 'ゼアフォー', ipa: '/ˈðerfɔːr/', example: 'He practiced hard; therefore, he won.', exampleJp: '彼は一生懸命練習した、したがって勝ったのだ。' },
  { word: 'suddenly', jp: '突然・急に', pos: '副詞', kana: 'サドゥンリー', ipa: '/ˈsʌdənli/', example: 'Suddenly, the sky became dark.', exampleJp: '突然、空が暗くなった。' },
  { word: 'probably', jp: 'おそらく・たぶん', pos: '副詞', kana: 'プロバブリー', ipa: '/ˈprɒbəbli/', example: 'It will probably snow tomorrow morning.', exampleJp: '明日の朝はおそらく雪が降るだろう。' },
  { word: 'in fact', jp: '実は・実際', pos: '熟語・表現', kana: 'イン ファクト', ipa: '/ɪn fækt/', example: 'In fact, that story is completely true.', exampleJp: '実際、その話は完全に本当だ。' },
  { word: 'at least', jp: '少なくとも', pos: '熟語・表現', kana: 'アット リースト', ipa: '/æt liːst/', example: 'Brush your teeth at least twice a day.', exampleJp: '1日に少なくとも2回は歯を磨きなさい。' },
];

const GAME_DURATION_MS = 60000; // 60秒

const POS_COLOR = {
  '名詞': '#7c3aed',
  '動詞': '#ea580c',
  '形容詞': '#d97706',
  '副詞': '#0284c7',
  '熟語・表現': '#10b981',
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
.nvj3-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 520px;
  background: radial-gradient(circle at 15% 10%, rgba(139, 92, 246, 0.15), transparent 44%),
              radial-gradient(circle at 86% 88%, rgba(56, 189, 248, 0.13), transparent 44%),
              linear-gradient(155deg, #f5f3ff 0%, #ffffff 55%, #eef2ff 100%);
  color: #0f172a;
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
.nvj3-root *, .nvj3-root *::before, .nvj3-root *::after {
  box-sizing: border-box;
}
.nvj3-grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(139, 92, 246, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(139, 92, 246, 0.07) 1px, transparent 1px);
  background-size: 32px 32px;
  pointer-events: none;
  z-index: 0;
}
.nvj3-root.is-fever {
  background: radial-gradient(circle at 20% 15%, rgba(245, 158, 11, 0.18), transparent 46%),
              radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.18), transparent 48%),
              linear-gradient(155deg, #fffbeb 0%, #ffffff 55%, #f5f3ff 100%);
}
.nvj3-root.is-fever::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 3px solid rgba(245, 158, 11, 0.58);
  box-shadow: inset 0 0 28px rgba(245, 158, 11, 0.18), inset 0 0 46px rgba(139, 92, 246, 0.16);
  pointer-events: none;
  animation: nvj3-fever-pulse 0.8s ease-in-out infinite alternate;
  z-index: 1;
}
@keyframes nvj3-fever-pulse {
  from { opacity: 0.55; }
  to { opacity: 1; }
}
.nvj3-root.flash-correct::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.24), transparent 70%);
  pointer-events: none;
  z-index: 30;
  animation: nvj3-flash-fade 0.32s ease-out forwards;
}
.nvj3-root.flash-wrong::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(239, 68, 68, 0.24), transparent 70%);
  pointer-events: none;
  z-index: 30;
  animation: nvj3-flash-fade 0.38s ease-out forwards;
}
@keyframes nvj3-flash-fade {
  from { opacity: 1; }
  to { opacity: 0; }
}

.nvj3-wrap {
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
.nvj3-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.nvj3-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 900;
  letter-spacing: 0.04em;
  font-size: 0.96rem;
  color: #7c3aed;
}
.nvj3-top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.nvj3-pill-btn {
  appearance: none;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 7px 12px;
  border-radius: 999px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
  transition: transform 0.12s, border-color 0.15s, background 0.15s, box-shadow 0.15s;
}
.nvj3-pill-btn:hover {
  border-color: #8b5cf6;
  color: #7c3aed;
  box-shadow: 0 4px 10px rgba(139, 92, 246, 0.16);
}
.nvj3-pill-btn:active {
  transform: scale(0.95);
}
.nvj3-pill-btn.active {
  background: #ede9fe;
  border-color: #8b5cf6;
  color: #6d28d9;
}
.nvj3-pill-btn.danger {
  border-color: #fecaca;
  background: #fef2f2;
  color: #dc2626;
}

/* Title Screen */
.nvj3-title-card {
  margin: auto 0;
  background: #ffffff;
  border: 2px solid #ddd6fe;
  border-radius: 24px;
  padding: 26px 22px;
  box-shadow: 0 14px 36px rgba(139, 92, 246, 0.13);
  text-align: center;
}
.nvj3-badge-row {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.nvj3-badge {
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  padding: 4px 12px;
  border-radius: 999px;
  background: #ede9fe;
  border: 1px solid #c4b5fd;
  color: #6d28d9;
}
.nvj3-badge.pink {
  background: #fff7ed;
  border-color: #fdba74;
  color: #c2410c;
}
.nvj3-title {
  margin: 0 0 6px;
  font-size: clamp(1.55rem, 4.5vw, 2.3rem);
  font-weight: 900;
  letter-spacing: 0.03em;
  background: linear-gradient(90deg, #7c3aed, #8b5cf6 55%, #ec4899);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.nvj3-subtitle {
  margin: 0 0 18px;
  font-size: 0.94rem;
  font-weight: 600;
  color: #475569;
}
.nvj3-best-banner {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 18px;
  border-radius: 12px;
  background: #fef9c3;
  border: 1.5px solid #fde047;
  color: #a16207;
  font-size: 0.88rem;
  font-weight: 800;
  margin-bottom: 20px;
}

.nvj3-mode-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 18px;
}
@media (max-width: 560px) {
  .nvj3-mode-grid {
    grid-template-columns: 1fr;
  }
}
.nvj3-mode-btn {
  appearance: none;
  text-align: left;
  padding: 18px 16px;
  border-radius: 18px;
  border: 2px solid #a78bfa;
  background: linear-gradient(145deg, #f5f3ff, #ede9fe);
  color: #0f172a;
  cursor: pointer;
  transition: transform 0.14s, box-shadow 0.16s, border-color 0.16s;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.13);
}
.nvj3-mode-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(139, 92, 246, 0.24);
  border-color: #7c3aed;
}
.nvj3-mode-btn:active {
  transform: scale(0.98);
}
.nvj3-mode-btn.listening {
  border-color: #fb923c;
  background: linear-gradient(145deg, #fff7ed, #ffedd5);
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.12);
}
.nvj3-mode-btn.listening:hover {
  box-shadow: 0 10px 24px rgba(249, 115, 22, 0.22);
  border-color: #ea580c;
}
.nvj3-mode-title {
  font-size: 1.08rem;
  font-weight: 900;
  color: #6d28d9;
  display: flex;
  align-items: center;
  gap: 8px;
}
.nvj3-mode-btn.listening .nvj3-mode-title {
  color: #c2410c;
}
.nvj3-mode-desc {
  font-size: 0.82rem;
  color: #334155;
  font-weight: 500;
  line-height: 1.45;
}

.nvj3-controls-hint {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 0.78rem;
  font-weight: 600;
  color: #475569;
  margin-top: 8px;
}
.nvj3-kbd {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 6px;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  color: #0f172a;
  font-weight: 800;
  font-size: 0.74rem;
}

/* HUD during Play */
.nvj3-hud {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.nvj3-stat-box {
  background: #ffffff;
  border: 1.5px solid #ddd6fe;
  border-radius: 14px;
  padding: 8px 12px;
  box-shadow: 0 2px 8px rgba(139, 92, 246, 0.08);
}
.nvj3-stat-label {
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  color: #64748b;
  font-weight: 800;
}
.nvj3-stat-val {
  font-size: 1.3rem;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}
.nvj3-stat-val.score {
  color: #7c3aed;
}
.nvj3-timer-box {
  text-align: center;
  min-width: 96px;
  background: #ffffff;
  border: 2px solid #8b5cf6;
  border-radius: 16px;
  padding: 6px 14px;
  box-shadow: 0 3px 10px rgba(139, 92, 246, 0.16);
}
.nvj3-timer-box.urgent {
  border-color: #ef4444;
  background: #fef2f2;
  box-shadow: 0 4px 14px rgba(239, 68, 68, 0.28);
  animation: nvj3-urgent-pulse 0.5s ease-in-out infinite alternate;
}
@keyframes nvj3-urgent-pulse {
  from { transform: scale(1); }
  to { transform: scale(1.05); }
}
.nvj3-timer-num {
  font-size: 1.55rem;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.nvj3-timer-box.urgent .nvj3-timer-num {
  color: #dc2626;
}
.nvj3-combo-box {
  text-align: right;
}
.nvj3-combo-val {
  color: #ea580c;
}
.nvj3-combo-val.fever {
  color: #d97706;
}

/* Progress bar */
.nvj3-timebar-wrap {
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
  margin-bottom: 14px;
}
.nvj3-timebar-fill {
  height: 100%;
  width: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
  transition: width 0.08s linear;
}
.nvj3-timebar-fill.urgent {
  background: linear-gradient(90deg, #ef4444, #f97316);
}

/* Question Stage */
.nvj3-stage {
  position: relative;
  background: #ffffff;
  border: 2px solid #ddd6fe;
  border-radius: 22px;
  padding: 22px 18px 20px;
  text-align: center;
  margin-bottom: 14px;
  box-shadow: 0 10px 26px rgba(139, 92, 246, 0.11);
  overflow: hidden;
}
.nvj3-stage.shake {
  animation: nvj3-shake 0.36s cubic-bezier(.36,.07,.19,.97) both;
  border-color: #ef4444;
}
@keyframes nvj3-shake {
  10%, 90% { transform: translateX(-4px); }
  20%, 80% { transform: translateX(6px); }
  30%, 50%, 70% { transform: translateX(-8px); }
  40%, 60% { transform: translateX(8px); }
}

.nvj3-fever-tag {
  display: inline-block;
  padding: 4px 14px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e0b, #ec4899);
  color: #ffffff;
  font-size: 0.74rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  margin-bottom: 8px;
  animation: nvj3-pop 0.25s ease-out;
}
.nvj3-q-meta {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.nvj3-pos-tag {
  font-size: 0.74rem;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1.5px solid currentColor;
  background: #f8fafc;
}
.nvj3-q-num {
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 800;
}
.nvj3-word-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: 6px 0;
  flex-wrap: wrap;
}
.nvj3-word {
  font-size: clamp(2rem, 6.5vw, 3.1rem);
  font-weight: 900;
  letter-spacing: 0.02em;
  color: #0f172a;
  line-height: 1.15;
}
.nvj3-pron {
  font-size: 0.9rem;
  font-weight: 600;
  color: #475569;
  margin-top: 2px;
  min-height: 1.3em;
}
.nvj3-speak-btn {
  appearance: none;
  border: 1.5px solid #a78bfa;
  background: #ede9fe;
  color: #7c3aed;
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
.nvj3-speak-btn:hover {
  background: #ddd6fe;
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.24);
}
.nvj3-speak-btn:active {
  transform: scale(0.94);
}
.nvj3-speak-btn.big-listen {
  padding: 14px 24px;
  font-size: 1.05rem;
  border-color: #f97316;
  background: #fff7ed;
  color: #ea580c;
  box-shadow: 0 6px 18px rgba(249, 115, 22, 0.2);
}
.nvj3-wave {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 18px;
}
.nvj3-wave span {
  width: 3px;
  background: currentColor;
  border-radius: 2px;
  animation: nvj3-wave-bar 0.7s ease-in-out infinite alternate;
}
.nvj3-wave span:nth-child(2) { animation-delay: 0.15s; }
.nvj3-wave span:nth-child(3) { animation-delay: 0.3s; }
.nvj3-wave span:nth-child(4) { animation-delay: 0.45s; }
@keyframes nvj3-wave-bar {
  from { height: 4px; }
  to { height: 18px; }
}

/* Floating popup */
.nvj3-float-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 20;
}
.nvj3-popup {
  position: absolute;
  left: 50%;
  top: 42%;
  transform: translate(-50%, -50%);
  font-weight: 900;
  font-size: 1.35rem;
  white-space: nowrap;
  text-shadow: 0 2px 6px rgba(255, 255, 255, 0.95), 0 1px 2px rgba(15, 23, 42, 0.2);
  animation: nvj3-float-up 0.75s ease-out forwards;
}
.nvj3-popup.good { color: #059669; }
.nvj3-popup.fever { color: #d97706; font-size: 1.55rem; }
.nvj3-popup.bad { color: #dc2626; }
@keyframes nvj3-float-up {
  0% { opacity: 0; transform: translate(-50%, -20%) scale(0.75); }
  20% { opacity: 1; transform: translate(-50%, -55%) scale(1.1); }
  100% { opacity: 0; transform: translate(-50%, -135%) scale(0.95); }
}
.nvj3-spark {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  pointer-events: none;
  animation: nvj3-spark-fly 0.55s ease-out forwards;
}
@keyframes nvj3-spark-fly {
  0% { opacity: 1; transform: translate(0, 0) scale(1); }
  100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.2); }
}

/* 4-Choice Cards */
.nvj3-choices {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  flex: 1;
  align-content: start;
}
@media (max-width: 520px) {
  .nvj3-choices {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}
.nvj3-choice-btn {
  position: relative;
  appearance: none;
  width: 100%;
  min-height: 74px;
  padding: 14px 16px 14px 54px;
  border-radius: 16px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  font-size: clamp(1rem, 2.8vw, 1.18rem);
  font-weight: 800;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: transform 0.1s, border-color 0.14s, box-shadow 0.14s, background 0.14s;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
}
.nvj3-choice-btn:hover:not(:disabled) {
  border-color: #8b5cf6;
  background: #f5f3ff;
  box-shadow: 0 6px 16px rgba(139, 92, 246, 0.18);
  transform: translateY(-2px);
}
.nvj3-choice-btn:active:not(:disabled) {
  transform: scale(0.97);
}
.nvj3-choice-key {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: #ede9fe;
  border: 1.5px solid #a78bfa;
  color: #7c3aed;
  font-size: 0.85rem;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nvj3-root.input-touch .nvj3-choice-key {
  opacity: 0.55;
  border-color: #cbd5e1;
  background: #f1f5f9;
  color: #64748b;
}
.nvj3-choice-btn.is-correct {
  border-color: #10b981 !important;
  background: #d1fae5 !important;
  box-shadow: 0 6px 18px rgba(16, 185, 129, 0.25) !important;
  color: #065f46;
}
.nvj3-choice-btn.is-correct .nvj3-choice-key {
  background: #10b981;
  border-color: #059669;
  color: #ffffff;
}
.nvj3-choice-btn.is-wrong {
  border-color: #ef4444 !important;
  background: #fee2e2 !important;
  box-shadow: 0 6px 18px rgba(239, 68, 68, 0.22) !important;
  color: #991b1b;
}
.nvj3-choice-btn.is-wrong .nvj3-choice-key {
  background: #ef4444;
  border-color: #dc2626;
  color: #ffffff;
}
.nvj3-choice-btn.is-dim {
  opacity: 0.5;
}

/* Result Screen */
.nvj3-result-card {
  background: #ffffff;
  border: 2px solid #ddd6fe;
  border-radius: 24px;
  padding: 22px 18px;
  box-shadow: 0 14px 38px rgba(139, 92, 246, 0.14);
}
.nvj3-result-head {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.nvj3-rank-badge {
  width: 82px;
  height: 82px;
  border-radius: 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  border: 2.5px solid currentColor;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.1);
}
.nvj3-rank-badge.rank-S { color: #d97706; background: #fef3c7; }
.nvj3-rank-badge.rank-A { color: #059669; background: #d1fae5; }
.nvj3-rank-badge.rank-B { color: #7c3aed; background: #ede9fe; }
.nvj3-rank-badge.rank-C { color: #ea580c; background: #ffedd5; }
.nvj3-rank-letter {
  font-size: 2.5rem;
  line-height: 1;
}
.nvj3-rank-sub {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
}
.nvj3-result-score-wrap {
  text-align: left;
}
.nvj3-new-record {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e0b, #ec4899);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  margin-bottom: 4px;
}
.nvj3-result-score {
  font-size: 2.3rem;
  font-weight: 900;
  color: #7c3aed;
  line-height: 1.1;
}
.nvj3-result-best {
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
  margin-top: 2px;
}

.nvj3-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 18px;
}
.nvj3-metric {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 8px;
  text-align: center;
}
.nvj3-metric-k {
  font-size: 0.72rem;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 3px;
}
.nvj3-metric-v {
  font-size: 1.15rem;
  font-weight: 900;
  color: #0f172a;
}

.nvj3-action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin-bottom: 20px;
}
.nvj3-btn-primary {
  appearance: none;
  border: none;
  border-radius: 14px;
  padding: 13px 22px;
  font-size: 0.96rem;
  font-weight: 900;
  color: #ffffff;
  background: linear-gradient(90deg, #8b5cf6, #7c3aed);
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(139, 92, 246, 0.3);
  transition: transform 0.12s, filter 0.15s;
}
.nvj3-btn-primary:hover { filter: brightness(1.06); transform: translateY(-1px); }
.nvj3-btn-primary:active { transform: scale(0.96); }

.nvj3-btn-discord {
  appearance: none;
  border: none;
  border-radius: 14px;
  padding: 13px 18px;
  font-size: 0.92rem;
  font-weight: 800;
  color: #ffffff;
  background: #5865f2;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(88, 101, 242, 0.28);
  transition: transform 0.12s, filter 0.15s;
}
.nvj3-btn-discord:hover { filter: brightness(1.08); }
.nvj3-btn-discord:active { transform: scale(0.96); }

.nvj3-btn-sub {
  appearance: none;
  border: 1.5px solid #cbd5e1;
  border-radius: 14px;
  padding: 13px 18px;
  font-size: 0.9rem;
  font-weight: 700;
  color: #334155;
  background: #f8fafc;
  cursor: pointer;
  transition: transform 0.12s, border-color 0.15s, background 0.15s;
}
.nvj3-btn-sub:hover { border-color: #8b5cf6; background: #f5f3ff; color: #7c3aed; }
.nvj3-btn-sub:active { transform: scale(0.96); }

/* Review List */
.nvj3-review-box {
  border-top: 1.5px solid #e2e8f0;
  padding-top: 16px;
}
.nvj3-review-title {
  font-size: 0.95rem;
  font-weight: 900;
  color: #ea580c;
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.nvj3-perfect-msg {
  padding: 14px;
  border-radius: 14px;
  background: #d1fae5;
  border: 1.5px solid #34d399;
  color: #065f46;
  font-weight: 800;
  text-align: center;
  font-size: 0.92rem;
}
.nvj3-review-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
  padding-right: 4px;
}
.nvj3-review-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 13px;
  background: #f5f3ff;
  border: 1.5px solid #ddd6fe;
}
.nvj3-review-main {
  min-width: 0;
  flex: 1;
}
.nvj3-review-en {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}
.nvj3-review-word {
  font-size: 1.05rem;
  font-weight: 900;
  color: #0f172a;
}
.nvj3-review-pron {
  font-size: 0.76rem;
  font-weight: 600;
  color: #475569;
}
.nvj3-review-ja {
  font-size: 0.9rem;
  font-weight: 800;
  color: #7c3aed;
  margin-top: 2px;
}
.nvj3-review-ex {
  font-size: 0.78rem;
  font-weight: 600;
  color: #334155;
  margin-top: 3px;
}
.nvj3-review-ex-jp {
  font-size: 0.74rem;
  color: #64748b;
  margin-top: 1px;
}
.nvj3-mini-speak {
  appearance: none;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1.5px solid #a78bfa;
  background: #ede9fe;
  color: #7c3aed;
  font-size: 1.05rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.12s, background 0.15s;
}
.nvj3-mini-speak:hover { background: #ddd6fe; }
.nvj3-mini-speak:active { transform: scale(0.92); }

@keyframes nvj3-pop {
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
  styleEl.id = STYLE_ID;
  styleEl.textContent = STYLES;
  container.appendChild(styleEl);

  const root = document.createElement('div');
  root.className = `nvj3-root input-${state.inputMode}`;
  root.innerHTML = `<div class="nvj3-grid-bg"></div><div class="nvj3-wrap"></div>`;
  container.appendChild(root);

  const wrap = root.querySelector('.nvj3-wrap');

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
    const floatLayer = wrap.querySelector('.nvj3-float-layer');
    if (!floatLayer) return;

    const pop = document.createElement('div');
    pop.className = `nvj3-popup ${variant}`;
    pop.textContent = text;
    floatLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 800);

    if (variant !== 'bad') {
      const colors = variant === 'fever'
        ? ['#f59e0b', '#ec4899', '#8b5cf6', '#10b981']
        : ['#8b5cf6', '#10b981', '#a78bfa'];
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
        sp.className = 'nvj3-spark';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 36 + Math.random() * 58;
        sp.style.left = `${cx}px`;
        sp.style.top = `${cy}px`;
        sp.style.background = colors[i % colors.length];
        sp.style.boxShadow = `0 2px 6px ${colors[i % colors.length]}`;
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
    const samePos = VOCAB_LIST.filter((v) => v.word !== item.word && v.pos === item.pos && v.jp !== item.jp);
    const otherPos = VOCAB_LIST.filter((v) => v.word !== item.word && v.pos !== item.pos && v.jp !== item.jp);
    const pool = [...shuffle(samePos), ...shuffle(otherPos)];
    const distractors = [];
    const usedJp = new Set([item.jp]);
    for (const cand of pool) {
      if (distractors.length >= 3) break;
      if (!usedJp.has(cand.jp)) {
        usedJp.add(cand.jp);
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

    const timerNum = wrap.querySelector('.nvj3-timer-num');
    const timerBox = wrap.querySelector('.nvj3-timer-box');
    const barFill = wrap.querySelector('.nvj3-timebar-fill');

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
    const buttons = wrap.querySelectorAll('.nvj3-choice-btn');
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
      const wordSlot = wrap.querySelector('.nvj3-word-slot');
      if (wordSlot && state.currentItem) {
        wordSlot.innerHTML = `
          <div class="nvj3-word">${escapeHtml(state.currentItem.word)}</div>
          <div class="nvj3-pron">${escapeHtml(state.currentItem.kana)} <span style="opacity:0.7">${escapeHtml(state.currentItem.ipa)}</span></div>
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
      const stage = wrap.querySelector('.nvj3-stage');
      if (stage) {
        stage.classList.remove('shake');
        void stage.offsetWidth;
        stage.classList.add('shake');
      }
      spawnFeedbackFX(`MISS! 正解: ${state.currentItem.jp}`, 'bad', correctBtn);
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

    const submitRes = ctx.score?.submit?.('vocab-jhs3', state.score) || {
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
    const scoreEl = wrap.querySelector('.nvj3-stat-val.score');
    const comboEl = wrap.querySelector('.nvj3-combo-val');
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
      <div class="nvj3-topbar">
        <div class="nvj3-brand">📘 中3英単語フラッシュ</div>
        <div class="nvj3-top-actions">
          <button type="button" class="nvj3-pill-btn ${state.autoSpeak || (state.screen === 'playing' && state.mode === 'listening') ? 'active' : ''}" data-action="toggle-auto-speak">
            ${autoLabel}
          </button>
          ${showAbort
            ? `<button type="button" class="nvj3-pill-btn danger" data-action="abort">タイトルへ</button>`
            : `<button type="button" class="nvj3-pill-btn" data-action="exit">← 戻る</button>`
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

    const best = ctx.score?.getBest?.('vocab-jhs3') || 0;
    const season = ctx.score?.getSeasonInfo?.();
    const seasonText = season ? `${season.label}のベスト` : '今月のハイスコア';

    wrap.innerHTML = `
      ${renderTopBar(false)}
      <div class="nvj3-title-card">
        <div class="nvj3-badge-row">
          <span class="nvj3-badge">中3・高校入試頻出 ${VOCAB_LIST.length}語収録</span>
          <span class="nvj3-badge pink">ネイティブ発音対応</span>
        </div>
        <h1 class="nvj3-title">中3英単語フラッシュバトル</h1>
        <p class="nvj3-subtitle">高校入試レベルを60秒攻略！間違えた単語は最後に例文付きで徹底復習。</p>
        <div class="nvj3-best-banner">
          🏆 ${escapeHtml(seasonText)}: <strong>${best.toLocaleString()} pts</strong>
        </div>

        <div class="nvj3-mode-grid">
          <button type="button" class="nvj3-mode-btn" data-action="start-flash">
            <div class="nvj3-mode-title">📘 60秒フラッシュバトル</div>
            <div class="nvj3-mode-desc">英単語を見て4択から爆速回答！連続正解で倍率アップ＆FEVER演出！</div>
          </button>
          <button type="button" class="nvj3-mode-btn listening" data-action="start-listening">
            <div class="nvj3-mode-title">🎧 リスニング特訓モード</div>
            <div class="nvj3-mode-desc">スペルを隠してネイティブ音声だけで4択回答！入試リスニング対策ボーナス付き！</div>
          </button>
        </div>

        <div class="nvj3-controls-hint">
          <span>📱 タップで4択回答</span>
          <span>💻 <span class="nvj3-kbd">1</span><span class="nvj3-kbd">2</span><span class="nvj3-kbd">3</span><span class="nvj3-kbd">4</span> 爆速回答</span>
          <span>🔊 <span class="nvj3-kbd">R</span> 音声リピート</span>
        </div>
      </div>
    `;
  }

  function renderPlayShell() {
    wrap.innerHTML = `
      ${renderTopBar(true)}
      <div class="nvj3-hud">
        <div class="nvj3-stat-box">
          <div class="nvj3-stat-label">SCORE</div>
          <div class="nvj3-stat-val score">0</div>
        </div>
        <div class="nvj3-timer-box">
          <div class="nvj3-stat-label">TIME</div>
          <div class="nvj3-timer-num">60.0</div>
        </div>
        <div class="nvj3-stat-box nvj3-combo-box">
          <div class="nvj3-stat-label">COMBO</div>
          <div class="nvj3-stat-val nvj3-combo-val">0 (x1.0)</div>
        </div>
      </div>
      <div class="nvj3-timebar-wrap">
        <div class="nvj3-timebar-fill"></div>
      </div>
      <div class="nvj3-stage">
        <div class="nvj3-float-layer"></div>
        <div class="nvj3-stage-inner"></div>
      </div>
      <div class="nvj3-choices"></div>
    `;
  }

  function renderPlayQuestion() {
    const stageInner = wrap.querySelector('.nvj3-stage-inner');
    const choicesEl = wrap.querySelector('.nvj3-choices');
    const item = state.currentItem;
    if (!stageInner || !choicesEl || !item) return;

    const posColor = POS_COLOR[item.pos] || '#7c3aed';
    const isFever = state.combo >= 10;

    let wordBlock = '';
    if (state.mode === 'listening' && !state.revealWord) {
      wordBlock = `
        <div class="nvj3-word-slot">
          <button type="button" class="nvj3-speak-btn big-listen" data-action="speak-current">
            <span class="nvj3-wave"><span></span><span></span><span></span><span></span></span>
            🔊 発音を聞く (R)
          </button>
          <div class="nvj3-pron">音声を聞いて意味を選ぼう！</div>
        </div>
      `;
    } else {
      wordBlock = `
        <div class="nvj3-word-slot">
          <div class="nvj3-word-row">
            <div class="nvj3-word">${escapeHtml(item.word)}</div>
            <button type="button" class="nvj3-speak-btn" data-action="speak-current" aria-label="発音を聞く">
              🔊 発音
            </button>
          </div>
          <div class="nvj3-pron">${escapeHtml(item.kana)} <span style="opacity:0.65">${escapeHtml(item.ipa)}</span></div>
        </div>
      `;
    }

    stageInner.innerHTML = `
      ${isFever ? `<div class="nvj3-fever-tag">⚡ FEVER MODE x${getComboMultiplier(state.combo).toFixed(1)} ⚡</div>` : ''}
      <div class="nvj3-q-meta">
        <span class="nvj3-pos-tag" style="color:${posColor}">${escapeHtml(item.pos)}</span>
        <span class="nvj3-q-num">Q.${state.questionCount}</span>
      </div>
      ${wordBlock}
    `;

    choicesEl.innerHTML = state.choices.map((opt, idx) => `
      <button type="button" class="nvj3-choice-btn" data-choice="${idx}">
        <span class="nvj3-choice-key">${idx + 1}</span>
        <span>${escapeHtml(opt.jp)}</span>
      </button>
    `).join('');
  }

  function renderResult(answered, accuracy, rank) {
    const wrongItems = Array.from(state.wrongMap.values());
    const best = state.lastSubmit?.best ?? state.score;
    const isNewRecord = Boolean(state.lastSubmit?.isNewRecord);
    const modeLabel = state.mode === 'listening' ? 'リスニング特訓' : '60秒フラッシュ';

    const reviewHtml = wrongItems.length === 0
      ? `<div class="nvj3-perfect-msg">🎉 パーフェクト！今回間違えた単語はありません！</div>`
      : `
        <div class="nvj3-review-list">
          ${wrongItems.map((it) => `
            <div class="nvj3-review-item">
              <div class="nvj3-review-main">
                <div class="nvj3-review-en">
                  <span class="nvj3-review-word">${escapeHtml(it.word)}</span>
                  <span class="nvj3-review-pron">[${escapeHtml(it.pos)}] ${escapeHtml(it.kana)} ${escapeHtml(it.ipa)}</span>
                </div>
                <div class="nvj3-review-ja">${escapeHtml(it.jp)}</div>
                <div class="nvj3-review-ex">${escapeHtml(it.example)}</div>
                <div class="nvj3-review-ex-jp">${escapeHtml(it.exampleJp)}</div>
              </div>
              <button type="button" class="nvj3-mini-speak" data-speak="${escapeHtml(it.word)}" aria-label="${escapeHtml(it.word)}の発音を聞く">🔊</button>
            </div>
          `).join('')}
        </div>
      `;

    wrap.innerHTML = `
      ${renderTopBar(false)}
      <div class="nvj3-result-card">
        <div class="nvj3-result-head">
          <div class="nvj3-rank-badge rank-${rank}">
            <span class="nvj3-rank-sub">RANK</span>
            <span class="nvj3-rank-letter">${rank}</span>
          </div>
          <div class="nvj3-result-score-wrap">
            ${isNewRecord ? `<div class="nvj3-new-record">🏆 NEW RECORD!</div>` : ''}
            <div class="nvj3-result-score">${state.score.toLocaleString()} <span style="font-size:1rem;color:#64748b">pts</span></div>
            <div class="nvj3-result-best">今月ベスト: ${best.toLocaleString()} pts ｜ ${modeLabel}</div>
          </div>
        </div>

        <div class="nvj3-metrics">
          <div class="nvj3-metric">
            <div class="nvj3-metric-k">正答率</div>
            <div class="nvj3-metric-v">${accuracy}% <span style="font-size:0.76rem;color:#64748b">(${state.correctCount}/${answered})</span></div>
          </div>
          <div class="nvj3-metric">
            <div class="nvj3-metric-k">最大コンボ</div>
            <div class="nvj3-metric-v">${state.maxCombo}</div>
          </div>
          <div class="nvj3-metric">
            <div class="nvj3-metric-k">復習単語</div>
            <div class="nvj3-metric-v">${wrongItems.length}語</div>
          </div>
        </div>

        <div class="nvj3-action-row">
          <button type="button" class="nvj3-btn-primary" data-action="retry">📘 もう1回挑戦</button>
          <button type="button" class="nvj3-btn-discord" data-action="copy-discord" data-rank="${rank}" data-accuracy="${accuracy}" data-answered="${answered}">📋 Discord用結果コピー</button>
          <button type="button" class="nvj3-btn-sub" data-action="to-title">モード選択</button>
        </div>

        <div class="nvj3-review-box">
          <div class="nvj3-review-title">
            <span>📝 今回間違えた単語の復習リスト</span>
            <span style="font-size:0.76rem;color:#64748b">🔊を押すと発音再生</span>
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
