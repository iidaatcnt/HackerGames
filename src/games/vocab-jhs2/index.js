/**
 * HackerGames 学習ゲーム第2弾
 * 『中2英単語フラッシュバトル』
 *
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS）
 * - PC（マウス / キーボード 1-4, R, Space/Enter, Esc）＆ スマホ/タブレット完全両対応
 * - 60秒フラッシュバトル / リスニング特訓モード
 * - Web Speech API ネイティブ発音 + 自動読み上げトグル
 * - 間違えた単語の復習リスト（発音再生・例文和訳付き）
 * - 月間ハイスコア保存 & Discord結果コピー
 */

export const meta = {
  id: 'vocab-jhs2',
  title: '中2英単語フラッシュバトル',
  subtitle: '60秒でスピード攻略！中2重要英単語×ネイティブ発音',
  category: 'study',
  grade: ['jhs2'],
  playTime: 'short',
  tags: ['英語', '中2', '発音', 'リスニング', '4択'],
  controls: 'タップ / 1-4キー・R音声リピート両対応',
  accent: '#10b981',
  emoji: '📗',
  concierge: {
    isStudy: true,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

/**
 * 中学2年生 重要英単語 72語
 * （名詞20・動詞24・形容詞16・副詞/接続詞12）
 */
const VOCAB_LIST = [
  // === 名詞 (20語) ===
  {
    word: 'future',
    jp: '未来・将来',
    pos: '名詞',
    kana: 'フューチャー',
    ipa: '/ˈfjuːtʃər/',
    example: 'I want to be a doctor in the future.',
    exampleJp: '私は将来医者になりたいです。',
  },
  {
    word: 'experience',
    jp: '経験・体験',
    pos: '名詞',
    kana: 'エクスペリエンス',
    ipa: '/ɪkˈspɪriəns/',
    example: 'It was a wonderful experience for me.',
    exampleJp: 'それは私にとってすばらしい経験でした。',
  },
  {
    word: 'culture',
    jp: '文化',
    pos: '名詞',
    kana: 'カルチャー',
    ipa: '/ˈkʌltʃər/',
    example: 'We learned about Japanese culture.',
    exampleJp: '私たちは日本の文化について学びました。',
  },
  {
    word: 'environment',
    jp: '環境',
    pos: '名詞',
    kana: 'エンバイロメント',
    ipa: '/ɪnˈvaɪrənmənt/',
    example: 'We must protect the natural environment.',
    exampleJp: '私たちは自然環境を守らなければなりません。',
  },
  {
    word: 'information',
    jp: '情報',
    pos: '名詞',
    kana: 'インフォメーション',
    ipa: '/ˌɪnfərˈmeɪʃən/',
    example: 'You can find useful information online.',
    exampleJp: 'オンラインで役に立つ情報を見つけられます。',
  },
  {
    word: 'opinion',
    jp: '意見',
    pos: '名詞',
    kana: 'オピニオン',
    ipa: '/əˈpɪnjən/',
    example: 'Please tell me your honest opinion.',
    exampleJp: 'あなたの正直な意見を教えてください。',
  },
  {
    word: 'reason',
    jp: '理由',
    pos: '名詞',
    kana: 'リーズン',
    ipa: '/ˈriːzən/',
    example: 'Do you know the reason why he left?',
    exampleJp: '彼が帰った理由を知っていますか。',
  },
  {
    word: 'secret',
    jp: '秘密',
    pos: '名詞',
    kana: 'シークレット',
    ipa: '/ˈsiːkrət/',
    example: 'Can you keep a secret for me?',
    exampleJp: '私の秘密を守ってもらえますか。',
  },
  {
    word: 'custom',
    jp: '習慣・風習',
    pos: '名詞',
    kana: 'カスタム',
    ipa: '/ˈkʌstəm/',
    example: 'Every country has its own customs.',
    exampleJp: 'どの国にも独自の風習があります。',
  },
  {
    word: 'festival',
    jp: '祭り・フェスティバル',
    pos: '名詞',
    kana: 'フェスティバル',
    ipa: '/ˈfestɪvəl/',
    example: 'Our school festival will start next week.',
    exampleJp: '私たちの学校祭は来週始まります。',
  },
  {
    word: 'history',
    jp: '歴史',
    pos: '名詞',
    kana: 'ヒストリー',
    ipa: '/ˈhɪstəri/',
    example: 'This old castle has a long history.',
    exampleJp: 'この古いお城には長い歴史があります。',
  },
  {
    word: 'nature',
    jp: '自然',
    pos: '名詞',
    kana: 'ネイチャー',
    ipa: '/ˈneɪtʃər/',
    example: 'I enjoy walking in nature on weekends.',
    exampleJp: '週末に自然の中を歩くのが好きです。',
  },
  {
    word: 'problem',
    jp: '問題・困ったこと',
    pos: '名詞',
    kana: 'プロブレム',
    ipa: '/ˈprɒbləm/',
    example: 'We should solve this problem together.',
    exampleJp: '私たちはこの問題を一緒に解決すべきです。',
  },
  {
    word: 'chance',
    jp: '機会・チャンス',
    pos: '名詞',
    kana: 'チャンス',
    ipa: '/tʃæns/',
    example: 'This is a good chance to speak English.',
    exampleJp: 'これは英語を話すよい機会です。',
  },
  {
    word: 'message',
    jp: 'メッセージ・伝言',
    pos: '名詞',
    kana: 'メッセージ',
    ipa: '/ˈmesɪdʒ/',
    example: 'I got a kind message from my friend.',
    exampleJp: '友達から優しいメッセージをもらいました。',
  },
  {
    word: 'volunteer',
    jp: 'ボランティア',
    pos: '名詞',
    kana: 'ボランティア',
    ipa: '/ˌvɒlənˈtɪər/',
    example: 'She worked as a volunteer last summer.',
    exampleJp: '彼女は去年の夏ボランティアとして働きました。',
  },
  {
    word: 'population',
    jp: '人口',
    pos: '名詞',
    kana: 'ポピュレーション',
    ipa: '/ˌpɒpjəˈleɪʃən/',
    example: 'The population of this city is growing.',
    exampleJp: 'この市の人口は増えています。',
  },
  {
    word: 'accident',
    jp: '事故',
    pos: '名詞',
    kana: 'アクシデント',
    ipa: '/ˈæksɪdənt/',
    example: 'Be careful not to cause an accident.',
    exampleJp: '事故を起こさないように気をつけて。',
  },
  {
    word: 'energy',
    jp: 'エネルギー・元気',
    pos: '名詞',
    kana: 'エナジー',
    ipa: '/ˈenərdʒi/',
    example: 'Solar energy is clean and helpful.',
    exampleJp: '太陽エネルギーはきれいで役立ちます。',
  },
  {
    word: 'tradition',
    jp: '伝統',
    pos: '名詞',
    kana: 'トラディション',
    ipa: '/trəˈdɪʃən/',
    example: 'Tea ceremony is a Japanese tradition.',
    exampleJp: '茶道は日本の伝統です。',
  },

  // === 動詞 (24語) ===
  {
    word: 'decide',
    jp: '決める・決心する',
    pos: '動詞',
    kana: 'ディサイド',
    ipa: '/dɪˈsaɪd/',
    example: 'I decided to join the soccer club.',
    exampleJp: '私はサッカー部に入ることに決めました。',
  },
  {
    word: 'believe',
    jp: '信じる',
    pos: '動詞',
    kana: 'ビリーブ',
    ipa: '/bɪˈliːv/',
    example: 'I believe that our dream will come true.',
    exampleJp: '私たちの夢はかなうと信じています。',
  },
  {
    word: 'remember',
    jp: '覚えている・思い出す',
    pos: '動詞',
    kana: 'リメンバー',
    ipa: '/rɪˈmembər/',
    example: 'Please remember to bring your notebook.',
    exampleJp: 'ノートを持ってくるのを忘れないでね。',
  },
  {
    word: 'forget',
    jp: '忘れる',
    pos: '動詞',
    kana: 'フォゲット',
    ipa: '/fərˈɡet/',
    example: 'I will never forget this summer camp.',
    exampleJp: 'このサマーキャンプを決して忘れません。',
  },
  {
    word: 'invite',
    jp: '招待する',
    pos: '動詞',
    kana: 'インバイト',
    ipa: '/ɪnˈvaɪt/',
    example: 'They invited me to their birthday party.',
    exampleJp: '彼らは私を誕生日パーティーに招待しました。',
  },
  {
    word: 'explain',
    jp: '説明する',
    pos: '動詞',
    kana: 'エクスプレイン',
    ipa: '/ɪkˈspleɪn/',
    example: 'Could you explain the rule again?',
    exampleJp: 'そのルールをもう一度説明してくれますか。',
  },
  {
    word: 'promise',
    jp: '約束する',
    pos: '動詞',
    kana: 'プロミス',
    ipa: '/ˈprɒmɪs/',
    example: 'I promise to call you tonight.',
    exampleJp: '今夜あなたに電話すると約束します。',
  },
  {
    word: 'borrow',
    jp: '借りる',
    pos: '動詞',
    kana: 'ボロウ',
    ipa: '/ˈbɒroʊ/',
    example: 'May I borrow your dictionary today?',
    exampleJp: '今日あなたの辞書を借りてもいいですか。',
  },
  {
    word: 'lend',
    jp: '貸す',
    pos: '動詞',
    kana: 'レンド',
    ipa: '/lend/',
    example: 'Can you lend me your umbrella?',
    exampleJp: '私に傘を貸してくれませんか。',
  },
  {
    word: 'prepare',
    jp: '準備する',
    pos: '動詞',
    kana: 'プリペア',
    ipa: '/prɪˈper/',
    example: 'We need to prepare for the science test.',
    exampleJp: '理科のテストの準備をする必要があります。',
  },
  {
    word: 'introduce',
    jp: '紹介する',
    pos: '動詞',
    kana: 'イントロデュース',
    ipa: '/ˌɪntrəˈduːs/',
    example: 'Let me introduce my cousin to you.',
    exampleJp: '私のいとこをあなたに紹介させてください。',
  },
  {
    word: 'discover',
    jp: '発見する',
    pos: '動詞',
    kana: 'ディスカバー',
    ipa: '/dɪˈskʌvər/',
    example: 'Scientists discovered a new planet.',
    exampleJp: '科学者たちは新しい惑星を発見しました。',
  },
  {
    word: 'continue',
    jp: '続ける',
    pos: '動詞',
    kana: 'コンティニュー',
    ipa: '/kənˈtɪnjuː/',
    example: 'She continued practicing the violin.',
    exampleJp: '彼女はバイオリンの練習を続けました。',
  },
  {
    word: 'happen',
    jp: '起こる・起きる',
    pos: '動詞',
    kana: 'ハプン',
    ipa: '/ˈhæpən/',
    example: 'What happened at the station yesterday?',
    exampleJp: '昨日駅で何が起こったのですか。',
  },
  {
    word: 'mean',
    jp: '意味する',
    pos: '動詞',
    kana: 'ミーン',
    ipa: '/miːn/',
    example: 'What does this English word mean?',
    exampleJp: 'この英単語はどういう意味ですか。',
  },
  {
    word: 'save',
    jp: '救う・節約する',
    pos: '動詞',
    kana: 'セイブ',
    ipa: '/seɪv/',
    example: 'We should save water every day.',
    exampleJp: '私たちは毎日水を節約すべきです。',
  },
  {
    word: 'bring',
    jp: '持ってくる・連れてくる',
    pos: '動詞',
    kana: 'ブリング',
    ipa: '/brɪŋ/',
    example: 'Don’t forget to bring your camera.',
    exampleJp: 'カメラを持ってくるのを忘れないでね。',
  },
  {
    word: 'send',
    jp: '送る',
    pos: '動詞',
    kana: 'センド',
    ipa: '/send/',
    example: 'I will send you a photo tomorrow.',
    exampleJp: '明日あなたに写真を送りますね。',
  },
  {
    word: 'leave',
    jp: '出発する・去る',
    pos: '動詞',
    kana: 'リーブ',
    ipa: '/liːv/',
    example: 'The bus will leave at eight thirty.',
    exampleJp: 'そのバスは8時30分に出発します。',
  },
  {
    word: 'become',
    jp: '〜になる',
    pos: '動詞',
    kana: 'ビカム',
    ipa: '/bɪˈkʌm/',
    example: 'He became a great basketball player.',
    exampleJp: '彼はすばらしいバスケットボール選手になりました。',
  },
  {
    word: 'receive',
    jp: '受け取る',
    pos: '動詞',
    kana: 'リシーブ',
    ipa: '/rɪˈsiːv/',
    example: 'Did you receive my email last night?',
    exampleJp: '昨夜私のメールを受け取りましたか。',
  },
  {
    word: 'agree',
    jp: '賛成する・同意する',
    pos: '動詞',
    kana: 'アグリー',
    ipa: '/əˈɡriː/',
    example: 'I completely agree with your idea.',
    exampleJp: '私はあなたの考えに完全に賛成です。',
  },
  {
    word: 'protect',
    jp: '守る・保護する',
    pos: '動詞',
    kana: 'プロテクト',
    ipa: '/prəˈtekt/',
    example: 'We have to protect wild animals.',
    exampleJp: '私たちは野生動物を守らなければなりません。',
  },
  {
    word: 'improve',
    jp: '向上させる・良くする',
    pos: '動詞',
    kana: 'インプルーブ',
    ipa: '/ɪmˈpruːv/',
    example: 'Reading books will improve your English.',
    exampleJp: '本を読むことはあなたの英語力を伸ばします。',
  },

  // === 形容詞 (16語) ===
  {
    word: 'necessary',
    jp: '必要な',
    pos: '形容詞',
    kana: 'ネセサリー',
    ipa: '/ˈnesəseri/',
    example: 'Sleep is necessary for good health.',
    exampleJp: '睡眠は健康のために必要です。',
  },
  {
    word: 'important',
    jp: '重要な・大切な',
    pos: '形容詞',
    kana: 'インポータント',
    ipa: '/ɪmˈpɔːrtənt/',
    example: 'It is important to listen carefully.',
    exampleJp: '注意深く聞くことは大切です。',
  },
  {
    word: 'dangerous',
    jp: '危険な',
    pos: '形容詞',
    kana: 'デンジャラス',
    ipa: '/ˈdeɪndʒərəs/',
    example: 'It is dangerous to swim in that river.',
    exampleJp: 'その川で泳ぐのは危険です。',
  },
  {
    word: 'popular',
    jp: '人気がある',
    pos: '形容詞',
    kana: 'ポピュラー',
    ipa: '/ˈpɒpjələr/',
    example: 'This song is popular among teenagers.',
    exampleJp: 'この曲は十代の間で人気があります。',
  },
  {
    word: 'delicious',
    jp: 'おいしい',
    pos: '形容詞',
    kana: 'デリシャス',
    ipa: '/dɪˈlɪʃəs/',
    example: 'The soup my dad made was delicious.',
    exampleJp: '父が作ったスープはおいしかったです。',
  },
  {
    word: 'famous',
    jp: '有名な',
    pos: '形容詞',
    kana: 'フェイマス',
    ipa: '/ˈfeɪməs/',
    example: 'Kyoto is famous for its old temples.',
    exampleJp: '京都は古いお寺で有名です。',
  },
  {
    word: 'different',
    jp: '異なった・ちがう',
    pos: '形容詞',
    kana: 'ディファレント',
    ipa: '/ˈdɪfərənt/',
    example: 'My school life is different from yours.',
    exampleJp: '私の学校生活はあなたのとはちがいます。',
  },
  {
    word: 'possible',
    jp: '可能な',
    pos: '形容詞',
    kana: 'ポッシブル',
    ipa: '/ˈpɒsəbəl/',
    example: 'Everything is possible if you try hard.',
    exampleJp: '一生懸命がんばれば何でも可能です。',
  },
  {
    word: 'convenient',
    jp: '便利な・都合がよい',
    pos: '形容詞',
    kana: 'コンビニエント',
    ipa: '/kənˈviːniənt/',
    example: 'Living near the station is very convenient.',
    exampleJp: '駅の近くに住むのはとても便利です。',
  },
  {
    word: 'comfortable',
    jp: '快適な・心地よい',
    pos: '形容詞',
    kana: 'コンファタブル',
    ipa: '/ˈkʌmftəbəl/',
    example: 'This sofa is soft and comfortable.',
    exampleJp: 'このソファは柔らかくて快適です。',
  },
  {
    word: 'useful',
    jp: '役に立つ',
    pos: '形容詞',
    kana: 'ユースフル',
    ipa: '/ˈjuːsfəl/',
    example: 'This app is very useful for studying.',
    exampleJp: 'このアプリは勉強にとても役に立ちます。',
  },
  {
    word: 'surprising',
    jp: '驚くべき',
    pos: '形容詞',
    kana: 'サプライジング',
    ipa: '/sərˈpraɪzɪŋ/',
    example: 'We heard some surprising news today.',
    exampleJp: '今日私たちは驚くべきニュースを聞きました。',
  },
  {
    word: 'terrible',
    jp: 'ひどい・大変な',
    pos: '形容詞',
    kana: 'テリブル',
    ipa: '/ˈterəbəl/',
    example: 'I had a terrible headache this morning.',
    exampleJp: '今朝ひどい頭痛がしました。',
  },
  {
    word: 'proud',
    jp: '誇りに思う',
    pos: '形容詞',
    kana: 'プラウド',
    ipa: '/praʊd/',
    example: 'I am very proud of my teammates.',
    exampleJp: '私はチームメイトをとても誇りに思います。',
  },
  {
    word: 'safe',
    jp: '安全な',
    pos: '形容詞',
    kana: 'セイフ',
    ipa: '/seɪf/',
    example: 'This park is a safe place for kids.',
    exampleJp: 'この公園は子どもたちにとって安全な場所です。',
  },
  {
    word: 'similar',
    jp: '似ている・同様の',
    pos: '形容詞',
    kana: 'シミラー',
    ipa: '/ˈsɪmɪlər/',
    example: 'Your bag is similar to mine.',
    exampleJp: 'あなたのかばんは私のと似ています。',
  },

  // === 副詞・接続詞 (12語) ===
  {
    word: 'because',
    jp: 'なぜなら〜だから',
    pos: '接続詞',
    kana: 'ビコーズ',
    ipa: '/bɪˈkɔːz/',
    example: 'I stayed home because it rained hard.',
    exampleJp: '雨が激しく降ったので家にいました。',
  },
  {
    word: 'when',
    jp: '〜するとき',
    pos: '接続詞',
    kana: 'ウェン',
    ipa: '/wen/',
    example: 'Call me when you arrive at the airport.',
    exampleJp: '空港に着いたら電話してください。',
  },
  {
    word: 'if',
    jp: 'もし〜なら',
    pos: '接続詞',
    kana: 'イフ',
    ipa: '/ɪf/',
    example: 'If it is sunny tomorrow, let’s go hiking.',
    exampleJp: 'もし明日晴れたら、ハイキングに行きましょう。',
  },
  {
    word: 'while',
    jp: '〜する間に',
    pos: '接続詞',
    kana: 'ワイル',
    ipa: '/waɪl/',
    example: 'He listened to music while he studied.',
    exampleJp: '彼は勉強している間に音楽を聴きました。',
  },
  {
    word: 'though',
    jp: '〜だけれども',
    pos: '接続詞',
    kana: 'ゾウ',
    ipa: '/ðoʊ/',
    example: 'Though he was tired, he kept smiling.',
    exampleJp: '彼は疲れていたけれど、笑顔を続けました。',
  },
  {
    word: 'abroad',
    jp: '海外へ・海外で',
    pos: '副詞',
    kana: 'アブロード',
    ipa: '/əˈbrɔːd/',
    example: 'My sister wants to study abroad next year.',
    exampleJp: '姉は来年海外へ留学したいと思っています。',
  },
  {
    word: 'already',
    jp: 'すでに・もう',
    pos: '副詞',
    kana: 'オールレディ',
    ipa: '/ɔːlˈredi/',
    example: 'I have already finished my math homework.',
    exampleJp: '私はもう数学の宿題を終えました。',
  },
  {
    word: 'suddenly',
    jp: '突然・急に',
    pos: '副詞',
    kana: 'サドゥンリー',
    ipa: '/ˈsʌdənli/',
    example: 'Suddenly, the sky became very dark.',
    exampleJp: '突然、空がとても暗くなりました。',
  },
  {
    word: 'recently',
    jp: '最近',
    pos: '副詞',
    kana: 'リーセントリー',
    ipa: '/ˈriːsəntli/',
    example: 'Have you seen any good movies recently?',
    exampleJp: '最近なにかいい映画を見ましたか。',
  },
  {
    word: 'especially',
    jp: '特に',
    pos: '副詞',
    kana: 'エスペシャリー',
    ipa: '/ɪˈspeʃəli/',
    example: 'I like sports, especially badminton.',
    exampleJp: '私はスポーツ、特にバドミントンが好きです。',
  },
  {
    word: 'probably',
    jp: 'おそらく・たぶん',
    pos: '副詞',
    kana: 'プロバブリー',
    ipa: '/ˈprɒbəbli/',
    example: 'It will probably snow this evening.',
    exampleJp: '今夜はおそらく雪が降るでしょう。',
  },
  {
    word: 'finally',
    jp: 'ついに・最後に',
    pos: '副詞',
    kana: 'ファイナリー',
    ipa: '/ˈfaɪnəli/',
    example: 'Our team finally won the tournament!',
    exampleJp: '私たちのチームがついに大会で優勝しました！',
  },
];

const GAME_DURATION_MS = 60000; // 60秒
const STYLE_ID = 'hg-vocab-jhs2-styles';

const POS_COLOR = {
  '名詞': '#059669',
  '動詞': '#ea580c',
  '形容詞': '#d97706',
  '副詞': '#7c3aed',
  '接続詞': '#0284c7',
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
.nvj2-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 520px;
  background: radial-gradient(circle at 15% 10%, rgba(16, 185, 129, 0.16), transparent 44%),
              radial-gradient(circle at 86% 88%, rgba(14, 165, 233, 0.13), transparent 44%),
              linear-gradient(155deg, #ecfdf5 0%, #ffffff 55%, #f0fdfa 100%);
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
.nvj2-root *, .nvj2-root *::before, .nvj2-root *::after {
  box-sizing: border-box;
}
.nvj2-grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(16, 185, 129, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(16, 185, 129, 0.08) 1px, transparent 1px);
  background-size: 32px 32px;
  pointer-events: none;
  z-index: 0;
}
.nvj2-root.is-fever {
  background: radial-gradient(circle at 20% 15%, rgba(245, 158, 11, 0.2), transparent 46%),
              radial-gradient(circle at 80% 80%, rgba(16, 185, 129, 0.2), transparent 48%),
              linear-gradient(155deg, #fffbeb 0%, #ffffff 55%, #ecfdf5 100%);
}
.nvj2-root.is-fever::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 3px solid rgba(245, 158, 11, 0.6);
  box-shadow: inset 0 0 28px rgba(245, 158, 11, 0.18), inset 0 0 44px rgba(16, 185, 129, 0.16);
  pointer-events: none;
  animation: nvj2-fever-pulse 0.8s ease-in-out infinite alternate;
  z-index: 1;
}
@keyframes nvj2-fever-pulse {
  from { opacity: 0.55; }
  to { opacity: 1; }
}
.nvj2-root.flash-correct::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.26), transparent 70%);
  pointer-events: none;
  z-index: 30;
  animation: nvj2-flash-fade 0.32s ease-out forwards;
}
.nvj2-root.flash-wrong::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(239, 68, 68, 0.24), transparent 70%);
  pointer-events: none;
  z-index: 30;
  animation: nvj2-flash-fade 0.38s ease-out forwards;
}
@keyframes nvj2-flash-fade {
  from { opacity: 1; }
  to { opacity: 0; }
}

.nvj2-wrap {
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
.nvj2-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.nvj2-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 900;
  letter-spacing: 0.04em;
  font-size: 0.96rem;
  color: #059669;
}
.nvj2-top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.nvj2-pill-btn {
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
.nvj2-pill-btn:hover {
  border-color: #10b981;
  color: #059669;
  box-shadow: 0 4px 10px rgba(16, 185, 129, 0.16);
}
.nvj2-pill-btn:active {
  transform: scale(0.95);
}
.nvj2-pill-btn.active {
  background: #d1fae5;
  border-color: #10b981;
  color: #065f46;
}
.nvj2-pill-btn.danger {
  border-color: #fecaca;
  background: #fef2f2;
  color: #dc2626;
}

/* Title Screen */
.nvj2-title-card {
  margin: auto 0;
  background: #ffffff;
  border: 2px solid #a7f3d0;
  border-radius: 24px;
  padding: 26px 22px;
  box-shadow: 0 14px 36px rgba(16, 185, 129, 0.14);
  text-align: center;
}
.nvj2-badge-row {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.nvj2-badge {
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  padding: 4px 12px;
  border-radius: 999px;
  background: #d1fae5;
  border: 1px solid #6ee7b7;
  color: #065f46;
}
.nvj2-badge.accent {
  background: #fff7ed;
  border-color: #fdba74;
  color: #c2410c;
}
.nvj2-title {
  margin: 0 0 6px;
  font-size: clamp(1.55rem, 4.5vw, 2.3rem);
  font-weight: 900;
  letter-spacing: 0.03em;
  background: linear-gradient(90deg, #059669, #10b981 55%, #0ea5e9);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.nvj2-subtitle {
  margin: 0 0 18px;
  font-size: 0.94rem;
  font-weight: 600;
  color: #475569;
}
.nvj2-best-banner {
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

.nvj2-mode-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 18px;
}
@media (max-width: 560px) {
  .nvj2-mode-grid {
    grid-template-columns: 1fr;
  }
}
.nvj2-mode-btn {
  appearance: none;
  text-align: left;
  padding: 18px 16px;
  border-radius: 18px;
  border: 2px solid #34d399;
  background: linear-gradient(145deg, #ecfdf5, #d1fae5);
  color: #0f172a;
  cursor: pointer;
  transition: transform 0.14s, box-shadow 0.16s, border-color 0.16s;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.14);
}
.nvj2-mode-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(16, 185, 129, 0.24);
  border-color: #059669;
}
.nvj2-mode-btn:active {
  transform: scale(0.98);
}
.nvj2-mode-btn.listening {
  border-color: #fb923c;
  background: linear-gradient(145deg, #fff7ed, #ffedd5);
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.12);
}
.nvj2-mode-btn.listening:hover {
  box-shadow: 0 10px 24px rgba(249, 115, 22, 0.22);
  border-color: #ea580c;
}
.nvj2-mode-title {
  font-size: 1.08rem;
  font-weight: 900;
  color: #065f46;
  display: flex;
  align-items: center;
  gap: 8px;
}
.nvj2-mode-btn.listening .nvj2-mode-title {
  color: #c2410c;
}
.nvj2-mode-desc {
  font-size: 0.82rem;
  color: #334155;
  font-weight: 500;
  line-height: 1.45;
}

.nvj2-controls-hint {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 0.78rem;
  font-weight: 600;
  color: #475569;
  margin-top: 8px;
}
.nvj2-kbd {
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
.nvj2-hud {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.nvj2-stat-box {
  background: #ffffff;
  border: 1.5px solid #a7f3d0;
  border-radius: 14px;
  padding: 8px 12px;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.1);
}
.nvj2-stat-label {
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  color: #64748b;
  font-weight: 800;
}
.nvj2-stat-val {
  font-size: 1.3rem;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}
.nvj2-stat-val.score {
  color: #059669;
}
.nvj2-timer-box {
  text-align: center;
  min-width: 96px;
  background: #ffffff;
  border: 2px solid #10b981;
  border-radius: 16px;
  padding: 6px 14px;
  box-shadow: 0 3px 10px rgba(16, 185, 129, 0.16);
}
.nvj2-timer-box.urgent {
  border-color: #ef4444;
  background: #fef2f2;
  box-shadow: 0 4px 14px rgba(239, 68, 68, 0.28);
  animation: nvj2-urgent-pulse 0.5s ease-in-out infinite alternate;
}
@keyframes nvj2-urgent-pulse {
  from { transform: scale(1); }
  to { transform: scale(1.05); }
}
.nvj2-timer-num {
  font-size: 1.55rem;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.nvj2-timer-box.urgent .nvj2-timer-num {
  color: #dc2626;
}
.nvj2-combo-box {
  text-align: right;
}
.nvj2-combo-val {
  color: #ea580c;
}
.nvj2-combo-val.fever {
  color: #d97706;
}

/* Progress bar */
.nvj2-timebar-wrap {
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
  margin-bottom: 14px;
}
.nvj2-timebar-fill {
  height: 100%;
  width: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #059669, #10b981, #0ea5e9);
  transition: width 0.08s linear;
}
.nvj2-timebar-fill.urgent {
  background: linear-gradient(90deg, #ef4444, #f97316);
}

/* Question Stage */
.nvj2-stage {
  position: relative;
  background: #ffffff;
  border: 2px solid #a7f3d0;
  border-radius: 22px;
  padding: 22px 18px 20px;
  text-align: center;
  margin-bottom: 14px;
  box-shadow: 0 10px 26px rgba(16, 185, 129, 0.12);
  overflow: hidden;
}
.nvj2-stage.shake {
  animation: nvj2-shake 0.36s cubic-bezier(.36,.07,.19,.97) both;
  border-color: #ef4444;
}
@keyframes nvj2-shake {
  10%, 90% { transform: translateX(-4px); }
  20%, 80% { transform: translateX(6px); }
  30%, 50%, 70% { transform: translateX(-8px); }
  40%, 60% { transform: translateX(8px); }
}

.nvj2-fever-tag {
  display: inline-block;
  padding: 4px 14px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e0b, #f97316);
  color: #ffffff;
  font-size: 0.74rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  margin-bottom: 8px;
  animation: nvj2-pop 0.25s ease-out;
}
.nvj2-q-meta {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.nvj2-pos-tag {
  font-size: 0.74rem;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1.5px solid currentColor;
  background: #f8fafc;
}
.nvj2-q-num {
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 800;
}
.nvj2-word-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: 6px 0;
  flex-wrap: wrap;
}
.nvj2-word {
  font-size: clamp(2rem, 6.5vw, 3.1rem);
  font-weight: 900;
  letter-spacing: 0.02em;
  color: #0f172a;
  line-height: 1.15;
}
.nvj2-pron {
  font-size: 0.9rem;
  font-weight: 600;
  color: #475569;
  margin-top: 2px;
  min-height: 1.3em;
}
.nvj2-speak-btn {
  appearance: none;
  border: 1.5px solid #34d399;
  background: #d1fae5;
  color: #065f46;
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
.nvj2-speak-btn:hover {
  background: #a7f3d0;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.22);
}
.nvj2-speak-btn:active {
  transform: scale(0.94);
}
.nvj2-speak-btn.big-listen {
  padding: 14px 24px;
  font-size: 1.05rem;
  border-color: #f97316;
  background: #fff7ed;
  color: #ea580c;
  box-shadow: 0 6px 18px rgba(249, 115, 22, 0.2);
}
.nvj2-wave {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 18px;
}
.nvj2-wave span {
  width: 3px;
  background: currentColor;
  border-radius: 2px;
  animation: nvj2-wave-bar 0.7s ease-in-out infinite alternate;
}
.nvj2-wave span:nth-child(2) { animation-delay: 0.15s; }
.nvj2-wave span:nth-child(3) { animation-delay: 0.3s; }
.nvj2-wave span:nth-child(4) { animation-delay: 0.45s; }
@keyframes nvj2-wave-bar {
  from { height: 4px; }
  to { height: 18px; }
}

/* Floating popup */
.nvj2-float-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 20;
}
.nvj2-popup {
  position: absolute;
  left: 50%;
  top: 42%;
  transform: translate(-50%, -50%);
  font-weight: 900;
  font-size: 1.35rem;
  white-space: nowrap;
  text-shadow: 0 2px 6px rgba(255, 255, 255, 0.95), 0 1px 2px rgba(15, 23, 42, 0.2);
  animation: nvj2-float-up 0.75s ease-out forwards;
}
.nvj2-popup.good { color: #059669; }
.nvj2-popup.fever { color: #ea580c; font-size: 1.55rem; }
.nvj2-popup.bad { color: #dc2626; }
@keyframes nvj2-float-up {
  0% { opacity: 0; transform: translate(-50%, -20%) scale(0.75); }
  20% { opacity: 1; transform: translate(-50%, -55%) scale(1.1); }
  100% { opacity: 0; transform: translate(-50%, -135%) scale(0.95); }
}
.nvj2-spark {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  pointer-events: none;
  animation: nvj2-spark-fly 0.55s ease-out forwards;
}
@keyframes nvj2-spark-fly {
  0% { opacity: 1; transform: translate(0, 0) scale(1); }
  100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.2); }
}

/* 4-Choice Cards */
.nvj2-choices {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  flex: 1;
  align-content: start;
}
@media (max-width: 520px) {
  .nvj2-choices {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}
.nvj2-choice-btn {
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
.nvj2-choice-btn:hover:not(:disabled) {
  border-color: #10b981;
  background: #ecfdf5;
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.18);
  transform: translateY(-2px);
}
.nvj2-choice-btn:active:not(:disabled) {
  transform: scale(0.97);
}
.nvj2-choice-key {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: #d1fae5;
  border: 1.5px solid #34d399;
  color: #065f46;
  font-size: 0.85rem;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nvj2-root.input-touch .nvj2-choice-key {
  opacity: 0.55;
  border-color: #cbd5e1;
  background: #f1f5f9;
  color: #64748b;
}
.nvj2-choice-btn.is-correct {
  border-color: #10b981 !important;
  background: #d1fae5 !important;
  box-shadow: 0 6px 18px rgba(16, 185, 129, 0.25) !important;
  color: #065f46;
}
.nvj2-choice-btn.is-correct .nvj2-choice-key {
  background: #10b981;
  border-color: #059669;
  color: #ffffff;
}
.nvj2-choice-btn.is-wrong {
  border-color: #ef4444 !important;
  background: #fee2e2 !important;
  box-shadow: 0 6px 18px rgba(239, 68, 68, 0.22) !important;
  color: #991b1b;
}
.nvj2-choice-btn.is-wrong .nvj2-choice-key {
  background: #ef4444;
  border-color: #dc2626;
  color: #ffffff;
}
.nvj2-choice-btn.is-dim {
  opacity: 0.5;
}

/* Result Screen */
.nvj2-result-card {
  background: #ffffff;
  border: 2px solid #a7f3d0;
  border-radius: 24px;
  padding: 22px 18px;
  box-shadow: 0 14px 38px rgba(16, 185, 129, 0.14);
}
.nvj2-result-head {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.nvj2-rank-badge {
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
.nvj2-rank-badge.rank-S { color: #d97706; background: #fef3c7; }
.nvj2-rank-badge.rank-A { color: #059669; background: #d1fae5; }
.nvj2-rank-badge.rank-B { color: #0284c7; background: #e0f2fe; }
.nvj2-rank-badge.rank-C { color: #ea580c; background: #ffedd5; }
.nvj2-rank-letter {
  font-size: 2.5rem;
  line-height: 1;
}
.nvj2-rank-sub {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
}
.nvj2-result-score-wrap {
  text-align: left;
}
.nvj2-new-record {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f97316, #f59e0b);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  margin-bottom: 4px;
}
.nvj2-result-score {
  font-size: 2.3rem;
  font-weight: 900;
  color: #059669;
  line-height: 1.1;
}
.nvj2-result-best {
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
  margin-top: 2px;
}

.nvj2-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 18px;
}
.nvj2-metric {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 8px;
  text-align: center;
}
.nvj2-metric-k {
  font-size: 0.72rem;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 3px;
}
.nvj2-metric-v {
  font-size: 1.15rem;
  font-weight: 900;
  color: #0f172a;
}

.nvj2-action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin-bottom: 20px;
}
.nvj2-btn-primary {
  appearance: none;
  border: none;
  border-radius: 14px;
  padding: 13px 22px;
  font-size: 0.96rem;
  font-weight: 900;
  color: #ffffff;
  background: linear-gradient(90deg, #059669, #10b981);
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.28);
  transition: transform 0.12s, filter 0.15s;
}
.nvj2-btn-primary:hover { filter: brightness(1.06); transform: translateY(-1px); }
.nvj2-btn-primary:active { transform: scale(0.96); }

.nvj2-btn-discord {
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
.nvj2-btn-discord:hover { filter: brightness(1.08); }
.nvj2-btn-discord:active { transform: scale(0.96); }

.nvj2-btn-sub {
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
.nvj2-btn-sub:hover { border-color: #10b981; background: #ecfdf5; color: #059669; }
.nvj2-btn-sub:active { transform: scale(0.96); }

/* Review List */
.nvj2-review-box {
  border-top: 1.5px solid #e2e8f0;
  padding-top: 16px;
}
.nvj2-review-title {
  font-size: 0.95rem;
  font-weight: 900;
  color: #ea580c;
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.nvj2-perfect-msg {
  padding: 14px;
  border-radius: 14px;
  background: #d1fae5;
  border: 1.5px solid #34d399;
  color: #065f46;
  font-weight: 800;
  text-align: center;
  font-size: 0.92rem;
}
.nvj2-review-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
  padding-right: 4px;
}
.nvj2-review-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 13px;
  background: #fff7ed;
  border: 1.5px solid #fed7aa;
}
.nvj2-review-main {
  min-width: 0;
  flex: 1;
}
.nvj2-review-en {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}
.nvj2-review-word {
  font-size: 1.05rem;
  font-weight: 900;
  color: #0f172a;
}
.nvj2-review-pron {
  font-size: 0.76rem;
  font-weight: 600;
  color: #475569;
}
.nvj2-review-ja {
  font-size: 0.9rem;
  font-weight: 800;
  color: #059669;
  margin-top: 2px;
}
.nvj2-review-ex {
  font-size: 0.76rem;
  color: #334155;
  margin-top: 3px;
  line-height: 1.4;
}
.nvj2-review-exjp {
  font-size: 0.74rem;
  color: #64748b;
  margin-top: 1px;
  line-height: 1.35;
}
.nvj2-mini-speak {
  appearance: none;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1.5px solid #34d399;
  background: #d1fae5;
  color: #065f46;
  font-size: 1.05rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.12s, background 0.15s;
}
.nvj2-mini-speak:hover { background: #a7f3d0; }
.nvj2-mini-speak:active { transform: scale(0.92); }

@keyframes nvj2-pop {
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

  // Inject scoped stylesheet once by STYLE_ID
  if (!document.getElementById(STYLE_ID)) {
    const styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = STYLES;
    document.head.appendChild(styleEl);
  }

  // Root DOM setup
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = `nvj2-root input-${state.inputMode}`;
  root.innerHTML = `<div class="nvj2-grid-bg"></div><div class="nvj2-wrap"></div>`;
  container.appendChild(root);

  const wrap = root.querySelector('.nvj2-wrap');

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
    const floatLayer = wrap.querySelector('.nvj2-float-layer');
    if (!floatLayer) return;

    const pop = document.createElement('div');
    pop.className = `nvj2-popup ${variant}`;
    pop.textContent = text;
    floatLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 800);

    if (variant !== 'bad') {
      const colors = variant === 'fever'
        ? ['#f59e0b', '#f97316', '#10b981', '#0ea5e9']
        : ['#10b981', '#059669', '#34d399'];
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
        sp.className = 'nvj2-spark';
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

    const timerNum = wrap.querySelector('.nvj2-timer-num');
    const timerBox = wrap.querySelector('.nvj2-timer-box');
    const barFill = wrap.querySelector('.nvj2-timebar-fill');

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
    const buttons = wrap.querySelectorAll('.nvj2-choice-btn');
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
      const wordSlot = wrap.querySelector('.nvj2-word-slot');
      if (wordSlot && state.currentItem) {
        wordSlot.innerHTML = `
          <div class="nvj2-word">${escapeHtml(state.currentItem.word)}</div>
          <div class="nvj2-pron">${escapeHtml(state.currentItem.kana)} <span style="opacity:0.7">${escapeHtml(state.currentItem.ipa)}</span></div>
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
      const stage = wrap.querySelector('.nvj2-stage');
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

    const submitRes = ctx.score?.submit?.('vocab-jhs2', state.score) || {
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
    const scoreEl = wrap.querySelector('.nvj2-stat-val.score');
    const comboEl = wrap.querySelector('.nvj2-combo-val');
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
      <div class="nvj2-topbar">
        <div class="nvj2-brand">📗 中2英単語フラッシュ</div>
        <div class="nvj2-top-actions">
          <button type="button" class="nvj2-pill-btn ${state.autoSpeak || (state.screen === 'playing' && state.mode === 'listening') ? 'active' : ''}" data-action="toggle-auto-speak">
            ${autoLabel}
          </button>
          ${showAbort
            ? `<button type="button" class="nvj2-pill-btn danger" data-action="abort">タイトルへ</button>`
            : `<button type="button" class="nvj2-pill-btn" data-action="exit">← 戻る</button>`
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

    const best = ctx.score?.getBest?.('vocab-jhs2') || 0;
    const season = ctx.score?.getSeasonInfo?.();
    const seasonText = season ? `${season.label}のベスト` : '今月のハイスコア';

    wrap.innerHTML = `
      ${renderTopBar(false)}
      <div class="nvj2-title-card">
        <div class="nvj2-badge-row">
          <span class="nvj2-badge">中学2年 重要英単語 ${VOCAB_LIST.length}語収録</span>
          <span class="nvj2-badge accent">ネイティブ発音対応</span>
        </div>
        <h1 class="nvj2-title">中2英単語フラッシュバトル</h1>
        <p class="nvj2-subtitle">60秒でスピード攻略！連続コンボを決めて間違えた単語は最後に徹底復習。</p>
        <div class="nvj2-best-banner">
          🏆 ${escapeHtml(seasonText)}: <strong>${best.toLocaleString()} pts</strong>
        </div>

        <div class="nvj2-mode-grid">
          <button type="button" class="nvj2-mode-btn" data-action="start-flash">
            <div class="nvj2-mode-title">📗 60秒フラッシュバトル</div>
            <div class="nvj2-mode-desc">中2重要英単語を見て4択から爆速回答！連続正解で倍率アップ＆FEVER演出！</div>
          </button>
          <button type="button" class="nvj2-mode-btn listening" data-action="start-listening">
            <div class="nvj2-mode-title">🎧 リスニング特訓モード</div>
            <div class="nvj2-mode-desc">スペルを隠してネイティブ音声だけで4択回答！耳を鍛えるボーナス付き！</div>
          </button>
        </div>

        <div class="nvj2-controls-hint">
          <span>📱 タップで4択回答</span>
          <span>💻 <span class="nvj2-kbd">1</span><span class="nvj2-kbd">2</span><span class="nvj2-kbd">3</span><span class="nvj2-kbd">4</span> 爆速回答</span>
          <span>🔊 <span class="nvj2-kbd">R</span> 音声リピート</span>
        </div>
      </div>
    `;
  }

  function renderPlayShell() {
    wrap.innerHTML = `
      ${renderTopBar(true)}
      <div class="nvj2-hud">
        <div class="nvj2-stat-box">
          <div class="nvj2-stat-label">SCORE</div>
          <div class="nvj2-stat-val score">0</div>
        </div>
        <div class="nvj2-timer-box">
          <div class="nvj2-stat-label">TIME</div>
          <div class="nvj2-timer-num">60.0</div>
        </div>
        <div class="nvj2-stat-box nvj2-combo-box">
          <div class="nvj2-stat-label">COMBO</div>
          <div class="nvj2-stat-val nvj2-combo-val">0 (x1.0)</div>
        </div>
      </div>
      <div class="nvj2-timebar-wrap">
        <div class="nvj2-timebar-fill"></div>
      </div>
      <div class="nvj2-stage">
        <div class="nvj2-float-layer"></div>
        <div class="nvj2-stage-inner"></div>
      </div>
      <div class="nvj2-choices"></div>
    `;
  }

  function renderPlayQuestion() {
    const stageInner = wrap.querySelector('.nvj2-stage-inner');
    const choicesEl = wrap.querySelector('.nvj2-choices');
    const item = state.currentItem;
    if (!stageInner || !choicesEl || !item) return;

    const posColor = POS_COLOR[item.pos] || '#059669';
    const isFever = state.combo >= 10;

    let wordBlock = '';
    if (state.mode === 'listening' && !state.revealWord) {
      wordBlock = `
        <div class="nvj2-word-slot">
          <button type="button" class="nvj2-speak-btn big-listen" data-action="speak-current">
            <span class="nvj2-wave"><span></span><span></span><span></span><span></span></span>
            🔊 発音を聞く (R)
          </button>
          <div class="nvj2-pron">音声を聞いて意味を選ぼう！</div>
        </div>
      `;
    } else {
      wordBlock = `
        <div class="nvj2-word-slot">
          <div class="nvj2-word-row">
            <div class="nvj2-word">${escapeHtml(item.word)}</div>
            <button type="button" class="nvj2-speak-btn" data-action="speak-current" aria-label="発音を聞く">
              🔊 発音
            </button>
          </div>
          <div class="nvj2-pron">${escapeHtml(item.kana)} <span style="opacity:0.65">${escapeHtml(item.ipa)}</span></div>
        </div>
      `;
    }

    stageInner.innerHTML = `
      ${isFever ? `<div class="nvj2-fever-tag">⚡ FEVER MODE x${getComboMultiplier(state.combo).toFixed(1)} ⚡</div>` : ''}
      <div class="nvj2-q-meta">
        <span class="nvj2-pos-tag" style="color:${posColor}">${escapeHtml(item.pos)}</span>
        <span class="nvj2-q-num">Q.${state.questionCount}</span>
      </div>
      ${wordBlock}
    `;

    choicesEl.innerHTML = state.choices.map((opt, idx) => `
      <button type="button" class="nvj2-choice-btn" data-choice="${idx}">
        <span class="nvj2-choice-key">${idx + 1}</span>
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
      ? `<div class="nvj2-perfect-msg">🎉 パーフェクト！今回間違えた単語はありません！</div>`
      : `
        <div class="nvj2-review-list">
          ${wrongItems.map((it) => `
            <div class="nvj2-review-item">
              <div class="nvj2-review-main">
                <div class="nvj2-review-en">
                  <span class="nvj2-review-word">${escapeHtml(it.word)}</span>
                  <span class="nvj2-review-pron">[${escapeHtml(it.pos)}] ${escapeHtml(it.kana)} ${escapeHtml(it.ipa)}</span>
                </div>
                <div class="nvj2-review-ja">${escapeHtml(it.jp)}</div>
                <div class="nvj2-review-ex">${escapeHtml(it.example)}</div>
                <div class="nvj2-review-exjp">${escapeHtml(it.exampleJp)}</div>
              </div>
              <button type="button" class="nvj2-mini-speak" data-speak="${escapeHtml(it.word)}" aria-label="${escapeHtml(it.word)}の発音を聞く">🔊</button>
            </div>
          `).join('')}
        </div>
      `;

    wrap.innerHTML = `
      ${renderTopBar(false)}
      <div class="nvj2-result-card">
        <div class="nvj2-result-head">
          <div class="nvj2-rank-badge rank-${rank}">
            <span class="nvj2-rank-sub">RANK</span>
            <span class="nvj2-rank-letter">${rank}</span>
          </div>
          <div class="nvj2-result-score-wrap">
            ${isNewRecord ? `<div class="nvj2-new-record">🏆 NEW RECORD!</div>` : ''}
            <div class="nvj2-result-score">${state.score.toLocaleString()} <span style="font-size:1rem;color:#64748b">pts</span></div>
            <div class="nvj2-result-best">今月ベスト: ${best.toLocaleString()} pts ｜ ${modeLabel}</div>
          </div>
        </div>

        <div class="nvj2-metrics">
          <div class="nvj2-metric">
            <div class="nvj2-metric-k">正答率</div>
            <div class="nvj2-metric-v">${accuracy}% <span style="font-size:0.76rem;color:#64748b">(${state.correctCount}/${answered})</span></div>
          </div>
          <div class="nvj2-metric">
            <div class="nvj2-metric-k">最大コンボ</div>
            <div class="nvj2-metric-v">${state.maxCombo}</div>
          </div>
          <div class="nvj2-metric">
            <div class="nvj2-metric-k">復習単語</div>
            <div class="nvj2-metric-v">${wrongItems.length}語</div>
          </div>
        </div>

        <div class="nvj2-action-row">
          <button type="button" class="nvj2-btn-primary" data-action="retry">📗 もう1回挑戦</button>
          <button type="button" class="nvj2-btn-discord" data-action="copy-discord" data-rank="${rank}" data-accuracy="${accuracy}" data-answered="${answered}">📋 Discord用結果コピー</button>
          <button type="button" class="nvj2-btn-sub" data-action="to-title">モード選択</button>
        </div>

        <div class="nvj2-review-box">
          <div class="nvj2-review-title">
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
