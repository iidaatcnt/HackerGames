/**
 * HackerGames 記念すべき20本目・学習ゲーム
 * 『星空の星座クイズ（プラネタリウム図鑑バトル）』
 *
 * - 明るく爽やかなライト＆ポップUI × 澄んだ深い夜空の本格Canvas 2Dプラネタリウム星図
 * - 外部ライブラリ・外部画像ゼロ（100% Canvas 2D + Vanilla JS + Scoped CSS）
 * - 有名な24星座の実際の星の並び・星座線・1等星の本物の恒星色と瞬き（twinkle）を完全収録
 * - 2つのモード：① 10問チャレンジ（スコア計測・ノーヒントボーナス） / ② 24星座プラネタリウム図鑑
 * - 回答直後に星座線がアニメーションで結ばれ、1等星名・見頃の季節・ギリシャ神話＆宇宙うんちくを表示
 * - スマホ/タブレット（大型タップUI）＆ PC（1〜4キー回答 / Hヒント / Enter・Space次へ / ←→図鑑送り）完全両対応
 * - 月間ハイスコア記録・ランク判定・間違えた星座の復習リスト・Discord結果コピー対応
 */

export const meta = {
  id: 'constellation-quiz',
  title: '星空の星座クイズ',
  subtitle: '本物の星図から星座を当てよう！ギリシャ神話とうんちく図鑑つき',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['星座', '宇宙', '理科', 'うんちく'],
  controls: 'タップ / 1〜4キー・Hヒント',
  accent: '#4f46e5',
  emoji: '⭐',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-constellation-quiz-styles';
const TOTAL_QUESTIONS = 10;

// 本物の恒星スペクトルカラー
const STAR_COLOR = {
  BLUE_WHITE: '#9ec5ff', // O/B型（リゲル、シリウス、スピカ、ベガ、レグルス等）
  WHITE: '#f8fafc',      // A型（デネブ、アルタイル、カストル等）
  YELLOW_WHITE: '#fef3c7', // F型（プロキオン、ミルファク等）
  GOLD: '#fde047',       // G型（カペラ、アルビレオ等）
  ORANGE: '#fb923c',     // K型（アルデバラン、ポルックス、ハマル等）
  RED_ORANGE: '#f87171', // M型（ベテルギウス、アンタレス、ガクルックス等）
};

const SEASON_META = {
  spring: { id: 'spring', label: '春', icon: '🌸', color: '#db2777', bg: '#fce7f3', border: '#f9a8d4' },
  summer: { id: 'summer', label: '夏', icon: '🌻', color: '#0284c7', bg: '#e0f2fe', border: '#7dd3fc' },
  autumn: { id: 'autumn', label: '秋', icon: '🍁', color: '#d97706', bg: '#fef3c7', border: '#fcd34d' },
  winter: { id: 'winter', label: '冬', icon: '❄️', color: '#4f46e5', bg: '#e0e7ff', border: '#a5b4fc' },
  south:  { id: 'south',  label: '南天', icon: '🌏', color: '#059669', bg: '#d1fae5', border: '#6ee7b7' },
};

/**
 * 有名24星座データ
 * stars: [x, y, mag, color, starName?] （x, y は 0..1 の正方形領域に正規化された実際の星の並び）
 * lines: [[i, j], ...] （星座線）
 */
const CONSTELLATIONS = [
  {
    id: 'orion',
    name: 'オリオン座',
    kana: 'おりおんざ',
    latin: 'Orion',
    season: 'winter',
    seasonDetail: '冬（12月〜2月）',
    brightest: 'ベテルギウス（赤・1等星）、リゲル（青白・1等星）',
    trivia: 'ギリシャ神話の狩人オリオンの姿。左肩の赤いベテルギウスは太陽の約700〜1000倍もの大きさを持つ赤色超巨星で、三つ星の下には肉眼でもぼんやり見えるオリオン大星雲（M42）があります。',
    stars: [
      [0.33, 0.24, 0.42, STAR_COLOR.RED_ORANGE, 'ベテルギウス'], // 0
      [0.64, 0.27, 1.64, STAR_COLOR.BLUE_WHITE, 'ベラトリックス'], // 1
      [0.43, 0.51, 1.77, STAR_COLOR.BLUE_WHITE, 'アルニタク'], // 2
      [0.49, 0.49, 1.69, STAR_COLOR.BLUE_WHITE, 'アルニラム'], // 3
      [0.55, 0.47, 2.23, STAR_COLOR.BLUE_WHITE, 'ミンタカ'], // 4
      [0.36, 0.77, 2.09, STAR_COLOR.BLUE_WHITE, 'サイフ'], // 5
      [0.66, 0.75, 0.13, STAR_COLOR.BLUE_WHITE, 'リゲル'], // 6
      [0.49, 0.16, 3.39, STAR_COLOR.BLUE_WHITE], // 7 メイサ（頭）
      [0.24, 0.16, 4.10, STAR_COLOR.WHITE], // 8 こん棒
      [0.26, 0.08, 4.40, STAR_COLOR.WHITE], // 9 こん棒先
      [0.77, 0.23, 3.70, STAR_COLOR.WHITE], // 10 盾上
      [0.79, 0.34, 3.19, STAR_COLOR.YELLOW_WHITE], // 11 盾中
      [0.76, 0.45, 3.70, STAR_COLOR.WHITE], // 12 盾下
      [0.47, 0.60, 3.90, STAR_COLOR.BLUE_WHITE], // 13 小三つ星(M42付近)
    ],
    lines: [
      [0, 1], [0, 7], [1, 7], [0, 2], [1, 4],
      [2, 3], [3, 4], [2, 5], [4, 6], [5, 6],
      [0, 8], [8, 9], [1, 11], [10, 11], [11, 12],
      [3, 13],
    ],
  },
  {
    id: 'ursa-major',
    name: 'おおぐま座',
    kana: 'おおぐまざ（北斗七星）',
    latin: 'Ursa Major',
    season: 'spring',
    seasonDetail: '春（3月〜6月・北の空で年中見やすい）',
    brightest: 'アリオト（2等星）、ドゥベ（2等星）、ミザール（二重星）',
    trivia: 'ひしゃく形の「北斗七星」は、おおぐま座の背中としっぽにあたります。ひしゃくの先にある2つの星（メラクとドゥベ）の間隔を5倍にのばすと、ほぼ真北を示す北極星が見つかります！',
    stars: [
      [0.14, 0.38, 1.86, STAR_COLOR.BLUE_WHITE, 'アルカイド'], // 0
      [0.28, 0.35, 2.23, STAR_COLOR.WHITE, 'ミザール'], // 1
      [0.40, 0.40, 1.77, STAR_COLOR.WHITE, 'アリオト'], // 2
      [0.52, 0.45, 3.31, STAR_COLOR.WHITE, 'メグレズ'], // 3
      [0.56, 0.60, 2.44, STAR_COLOR.WHITE, 'フェクダ'], // 4
      [0.73, 0.59, 2.37, STAR_COLOR.WHITE, 'メラク'], // 5
      [0.76, 0.42, 1.79, STAR_COLOR.ORANGE, 'ドゥベ'], // 6
      [0.88, 0.44, 3.36, STAR_COLOR.YELLOW_WHITE], // 7 頭(ムシダ)
      [0.84, 0.55, 3.80, STAR_COLOR.WHITE], // 8 胸
      [0.81, 0.72, 3.14, STAR_COLOR.WHITE], // 9 前足
      [0.64, 0.78, 3.05, STAR_COLOR.WHITE], // 10 後ろ足1
      [0.45, 0.77, 3.45, STAR_COLOR.WHITE], // 11 後ろ足2
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3],
      [6, 7], [7, 8], [8, 5], [8, 9], [4, 11], [5, 10],
    ],
  },
  {
    id: 'cassiopeia',
    name: 'カシオペヤ座',
    kana: 'かしおぺやざ',
    latin: 'Cassiopeia',
    season: 'autumn',
    seasonDetail: '秋（北の空で年中見られる）',
    brightest: 'シェダル（オレンジ・2等星）、カフ（2等星）、ツィー（2等星）',
    trivia: 'エチオピアの王妃カシオペヤがイスに座る姿で、北の空にきれいな「W」または「M」の形を描きます。北斗七星と北極星をはさんで反対側にあり、北の方角を探す目印として大活躍します。',
    stars: [
      [0.16, 0.34, 2.27, STAR_COLOR.YELLOW_WHITE, 'カフ'], // 0
      [0.33, 0.62, 2.23, STAR_COLOR.ORANGE, 'シェダル'], // 1
      [0.50, 0.46, 2.47, STAR_COLOR.BLUE_WHITE, 'ツィー'], // 2
      [0.68, 0.66, 2.68, STAR_COLOR.WHITE, 'ルクバ'], // 3
      [0.84, 0.36, 3.37, STAR_COLOR.BLUE_WHITE, 'セギン'], // 4
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 4],
    ],
  },
  {
    id: 'cygnus',
    name: 'はくちょう座',
    kana: 'はくちょうざ',
    latin: 'Cygnus',
    season: 'summer',
    seasonDetail: '夏〜初秋（7月〜10月）',
    brightest: 'デネブ（白・1等星）、アルビレオ（金と青の美しい二重星）',
    trivia: '天の川の上を大きな翼を広げて飛ぶ白鳥の姿で、「北十字」とも呼ばれます。しっぽの1等星デネブは夏の大三角のひとつで、くちばしのアルビレオは望遠鏡で見ると金色と青色に輝く宝石のような二重星です！',
    stars: [
      [0.24, 0.22, 1.25, STAR_COLOR.WHITE, 'デネブ'], // 0 しっぽ
      [0.46, 0.44, 2.23, STAR_COLOR.YELLOW_WHITE, 'サドル'], // 1 胸
      [0.74, 0.74, 3.08, STAR_COLOR.GOLD, 'アルビレオ'], // 2 くちばし
      [0.68, 0.24, 2.87, STAR_COLOR.BLUE_WHITE, 'ファワリス'], // 3 左翼中
      [0.82, 0.14, 3.79, STAR_COLOR.WHITE], // 4 左翼先
      [0.25, 0.66, 2.48, STAR_COLOR.ORANGE, 'ギェナー'], // 5 右翼中
      [0.14, 0.80, 3.21, STAR_COLOR.ORANGE], // 6 右翼先
    ],
    lines: [
      [0, 1], [1, 2], [1, 3], [3, 4], [1, 5], [5, 6],
    ],
  },
  {
    id: 'lyra',
    name: 'こと座',
    kana: 'ことざ',
    latin: 'Lyra',
    season: 'summer',
    seasonDetail: '夏（7月〜9月）',
    brightest: 'ベガ（青白・0等星／織姫星）',
    trivia: 'ギリシャ神話の音楽家オルフェウスの竪琴（たてごと）で、七夕の「織姫星」として有名なベガがひときわ青白く輝きます。小さな平行四辺形とベガの並びがとても見つけやすい星座です。',
    stars: [
      [0.34, 0.24, 0.03, STAR_COLOR.BLUE_WHITE, 'ベガ'], // 0
      [0.25, 0.34, 4.66, STAR_COLOR.WHITE], // 1 イプシロン（ダブル・ダブル）
      [0.44, 0.39, 4.36, STAR_COLOR.WHITE], // 2 ゼータ
      [0.54, 0.56, 3.52, STAR_COLOR.BLUE_WHITE, 'シェリアク'], // 3 ベータ
      [0.70, 0.65, 3.24, STAR_COLOR.BLUE_WHITE, 'スラファト'], // 4 ガンマ
      [0.62, 0.46, 4.30, STAR_COLOR.RED_ORANGE], // 5 デルタ
    ],
    lines: [
      [0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2],
    ],
  },
  {
    id: 'aquila',
    name: 'わし座',
    kana: 'わしざ',
    latin: 'Aquila',
    season: 'summer',
    seasonDetail: '夏（7月〜9月）',
    brightest: 'アルタイル（白・1等星／彦星）',
    trivia: '七夕の「彦星」アルタイルが輝く夏の星座。アルタイルは両わきにタラゼドとアルシャインを従えているため「犬飼い星」とも呼ばれます。実は猛スピードで自転していて、少しつぶれた形をしています！',
    stars: [
      [0.44, 0.34, 0.76, STAR_COLOR.WHITE, 'アルタイル'], // 0
      [0.39, 0.25, 2.72, STAR_COLOR.ORANGE, 'タラゼド'], // 1
      [0.49, 0.43, 3.71, STAR_COLOR.GOLD, 'アルシャイン'], // 2
      [0.22, 0.24, 2.99, STAR_COLOR.BLUE_WHITE, 'オカブ'], // 3 翼先1
      [0.62, 0.54, 3.36, STAR_COLOR.YELLOW_WHITE], // 4 胴(デルタ)
      [0.82, 0.58, 3.23, STAR_COLOR.BLUE_WHITE], // 5 翼先2(シータ)
      [0.56, 0.76, 3.43, STAR_COLOR.BLUE_WHITE], // 6 尾(ラムダ)
      [0.40, 0.58, 3.87, STAR_COLOR.YELLOW_WHITE], // 7 エータ（変光星）
    ],
    lines: [
      [1, 0], [0, 2], [1, 3], [0, 4], [4, 5], [4, 7], [7, 6], [2, 4],
    ],
  },
  {
    id: 'scorpius',
    name: 'さそり座',
    kana: 'さそりざ',
    latin: 'Scorpius',
    season: 'summer',
    seasonDetail: '夏（6月〜8月）',
    brightest: 'アンタレス（赤オレンジ・1等星）、シャウラ（2等星）',
    trivia: '大きなS字を描く夏の南の空の王者！心臓部で赤く燃えるアンタレスは「火星（アレス）に対抗するもの」という意味で、ギリシャ神話では狩人オリオンを倒した勇敢なサソリとして描かれます。',
    stars: [
      [0.24, 0.18, 2.62, STAR_COLOR.BLUE_WHITE, 'アクラブ'], // 0
      [0.20, 0.27, 2.32, STAR_COLOR.BLUE_WHITE, 'ジュバ'], // 1
      [0.21, 0.38, 2.89, STAR_COLOR.BLUE_WHITE], // 2 ピ
      [0.34, 0.32, 2.89, STAR_COLOR.BLUE_WHITE], // 3 シグマ
      [0.42, 0.37, 0.96, STAR_COLOR.RED_ORANGE, 'アンタレス'], // 4
      [0.49, 0.44, 2.82, STAR_COLOR.BLUE_WHITE], // 5 タウ
      [0.56, 0.56, 2.29, STAR_COLOR.ORANGE], // 6 イプシロン
      [0.59, 0.69, 3.00, STAR_COLOR.BLUE_WHITE], // 7 ミュー
      [0.63, 0.80, 3.60, STAR_COLOR.BLUE_WHITE], // 8 ゼータ
      [0.73, 0.84, 3.33, STAR_COLOR.YELLOW_WHITE], // 9 エータ
      [0.82, 0.78, 1.87, STAR_COLOR.YELLOW_WHITE, 'サルガス'], // 10 シータ
      [0.85, 0.67, 3.03, STAR_COLOR.YELLOW_WHITE], // 11 イオタ
      [0.80, 0.59, 2.41, STAR_COLOR.BLUE_WHITE], // 12 カッパ
      [0.74, 0.56, 1.63, STAR_COLOR.BLUE_WHITE, 'シャウラ'], // 13 毒針
    ],
    lines: [
      [0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6],
      [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13],
    ],
  },
  {
    id: 'leo',
    name: 'しし座',
    kana: 'ししざ',
    latin: 'Leo',
    season: 'spring',
    seasonDetail: '春（3月〜5月）',
    brightest: 'レグルス（青白・1等星）、デネボラ（白・2等星）',
    trivia: '春の空の主役！前半分は「？」を裏返したような『ししの大がま』という特徴的なカーブを描き、後ろ半分はデネボラを頂点とする三角形です。11月の「しし座流星群」でも有名！',
    stars: [
      [0.24, 0.66, 1.36, STAR_COLOR.BLUE_WHITE, 'レグルス'], // 0 心臓
      [0.27, 0.52, 3.52, STAR_COLOR.WHITE], // 1 エータ
      [0.34, 0.42, 2.08, STAR_COLOR.ORANGE, 'アルギエバ'], // 2 たてがみ
      [0.31, 0.30, 3.44, STAR_COLOR.YELLOW_WHITE], // 3 アダフェラ
      [0.21, 0.25, 2.98, STAR_COLOR.GOLD], // 4 ラス・エラセド
      [0.14, 0.31, 3.88, STAR_COLOR.ORANGE], // 5 アルゲヌビ
      [0.64, 0.44, 2.56, STAR_COLOR.WHITE, 'ゾスマ'], // 6 腰
      [0.62, 0.60, 3.34, STAR_COLOR.WHITE, 'チョルト'], // 7 後ろ足付根
      [0.84, 0.56, 2.14, STAR_COLOR.WHITE, 'デネボラ'], // 8 しっぽ
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
      [2, 6], [6, 7], [7, 0], [6, 8], [7, 8],
    ],
  },
  {
    id: 'virgo',
    name: 'おとめ座',
    kana: 'おとめざ',
    latin: 'Virgo',
    season: 'spring',
    seasonDetail: '春（4月〜6月）',
    brightest: 'スピカ（青白・1等星／真珠星）',
    trivia: '全天で2番目に広い巨大な星座！青白く美しい1等星スピカは「麦の穂」という意味で、日本では「真珠星」と呼ばれます。北斗七星の持ち手から「春の大曲線」をたどるとたどり着けます。',
    stars: [
      [0.62, 0.74, 0.97, STAR_COLOR.BLUE_WHITE, 'スピカ'], // 0
      [0.44, 0.50, 2.74, STAR_COLOR.YELLOW_WHITE, 'ポリマ'], // 1 ガンマ
      [0.28, 0.42, 3.61, STAR_COLOR.YELLOW_WHITE], // 2 ザビヤバ
      [0.16, 0.34, 3.89, STAR_COLOR.WHITE], // 3 ヌ
      [0.42, 0.32, 3.38, STAR_COLOR.RED_ORANGE], // 4 デルタ
      [0.48, 0.16, 2.83, STAR_COLOR.GOLD, 'ビンデミアトリックス'], // 5 イプシロン
      [0.66, 0.48, 3.37, STAR_COLOR.WHITE, 'ヘゼ'], // 6 ゼータ
      [0.82, 0.54, 4.16, STAR_COLOR.WHITE], // 7 タウ
      [0.78, 0.72, 4.08, STAR_COLOR.YELLOW_WHITE], // 8 イオタ
      [0.54, 0.62, 4.38, STAR_COLOR.WHITE], // 9 シータ
    ],
    lines: [
      [3, 2], [2, 1], [1, 4], [4, 5], [4, 6],
      [6, 7], [6, 8], [1, 9], [9, 0], [0, 6],
    ],
  },
  {
    id: 'gemini',
    name: 'ふたご座',
    kana: 'ふたござ',
    latin: 'Gemini',
    season: 'winter',
    seasonDetail: '冬〜早春（1月〜3月）',
    brightest: 'ポルックス（オレンジ・1等星）、カストル（白・2等星）',
    trivia: '仲良しの双子の兄弟カストルとポルックスが手をつないで並んだ姿！実は白い兄カストルは望遠鏡で細かく調べると、6つの星がおたがいに回り合う「6重星」だとわかっています。',
    stars: [
      [0.34, 0.20, 1.58, STAR_COLOR.WHITE, 'カストル'], // 0 兄の頭
      [0.54, 0.26, 1.14, STAR_COLOR.ORANGE, 'ポルックス'], // 1 弟の頭
      [0.44, 0.39, 3.53, STAR_COLOR.YELLOW_WHITE, 'ワサト'], // 2
      [0.24, 0.36, 3.35, STAR_COLOR.BLUE_WHITE], // 3 兄の肩
      [0.32, 0.50, 2.98, STAR_COLOR.GOLD, 'メブスタ'], // 4 兄の胴
      [0.26, 0.70, 2.88, STAR_COLOR.RED_ORANGE, 'テヤト'], // 5 兄の足1
      [0.18, 0.75, 3.28, STAR_COLOR.RED_ORANGE], // 6 兄の足2
      [0.64, 0.44, 3.57, STAR_COLOR.ORANGE], // 7 弟の肩
      [0.56, 0.56, 3.53, STAR_COLOR.YELLOW_WHITE], // 8 弟の胴
      [0.60, 0.78, 1.93, STAR_COLOR.WHITE, 'アルヘナ'], // 9 弟の足
      [0.46, 0.74, 3.36, STAR_COLOR.YELLOW_WHITE], // 10 弟の左足
    ],
    lines: [
      [0, 1], [0, 3], [3, 4], [4, 5], [5, 6],
      [1, 7], [1, 2], [2, 8], [8, 9], [8, 10], [4, 2],
    ],
  },
  {
    id: 'taurus',
    name: 'おうし座',
    kana: 'おうしざ',
    latin: 'Taurus',
    season: 'winter',
    seasonDetail: '冬（12月〜2月）',
    brightest: 'アルデバラン（オレンジ・1等星）、すばる（プレアデス星団）',
    trivia: '雄牛の赤い目に輝く1等星アルデバランのまわりは、V字に星が並ぶ「ヒアデス星団」。さらに肩のあたりには清少納言も枕草子でほめた青い星の集まり「すばる（プレアデス星団）」が輝きます！',
    stars: [
      [0.48, 0.52, 0.86, STAR_COLOR.ORANGE, 'アルデバラン'], // 0 赤い目
      [0.56, 0.57, 3.41, STAR_COLOR.WHITE], // 1 シータ
      [0.64, 0.62, 3.65, STAR_COLOR.GOLD], // 2 ガンマ（Vの頂点）
      [0.59, 0.48, 3.76, STAR_COLOR.GOLD], // 3 デルタ
      [0.52, 0.42, 3.53, STAR_COLOR.ORANGE], // 4 イプシロン
      [0.20, 0.24, 1.65, STAR_COLOR.BLUE_WHITE, 'エルナト'], // 5 北のツノ先
      [0.24, 0.54, 3.00, STAR_COLOR.BLUE_WHITE], // 6 南のツノ先(ゼータ)
      [0.74, 0.72, 3.47, STAR_COLOR.BLUE_WHITE], // 7 ラムダ
      [0.84, 0.78, 3.60, STAR_COLOR.GOLD], // 8 後ろ足
      [0.75, 0.29, 2.87, STAR_COLOR.BLUE_WHITE, 'すばる(M45)'], // 9 プレアデス中心
      [0.72, 0.26, 3.80, STAR_COLOR.BLUE_WHITE], // 10 すばる小星1
      [0.78, 0.27, 4.00, STAR_COLOR.BLUE_WHITE], // 11 すばる小星2
      [0.76, 0.33, 4.10, STAR_COLOR.BLUE_WHITE], // 12 すばる小星3
    ],
    lines: [
      [5, 4], [4, 3], [3, 2], [2, 1], [1, 0], [0, 6],
      [2, 7], [7, 8], [4, 9],
    ],
  },
  {
    id: 'aries',
    name: 'おひつじ座',
    kana: 'おひつじざ',
    latin: 'Aries',
    season: 'autumn',
    seasonDetail: '秋（10月〜12月）',
    brightest: 'ハマル（オレンジ・2等星）、シェラタン（3等星）',
    trivia: '金色の毛をもつ空飛ぶ羊がモデルで、黄道12星座のトップバッター！コンパクトな「へ」の字のカーブが特徴で、およそ2000年前には春分の太陽がこの星座にあったことから星占いの1番目になりました。',
    stars: [
      [0.34, 0.32, 2.00, STAR_COLOR.ORANGE, 'ハマル'], // 0
      [0.52, 0.39, 2.64, STAR_COLOR.WHITE, 'シェラタン'], // 1
      [0.60, 0.49, 3.88, STAR_COLOR.WHITE, 'メサルティム'], // 2
      [0.20, 0.58, 3.63, STAR_COLOR.BLUE_WHITE], // 3 41番星
      [0.14, 0.70, 4.35, STAR_COLOR.ORANGE, 'ボテイン'], // 4 デルタ
    ],
    lines: [
      [4, 3], [3, 0], [0, 1], [1, 2],
    ],
  },
  {
    id: 'pegasus',
    name: 'ペガスス座',
    kana: 'ぺがすすざ',
    latin: 'Pegasus',
    season: 'autumn',
    seasonDetail: '秋（9月〜11月）',
    brightest: 'エニフ（オレンジ・2等星）、シェアト（赤・2等星）、マルカブ（2等星）',
    trivia: '翼をもつ天馬ペガススの上半身を描いた星座。4つの星が作る大きな正方形は「秋の四辺形」と呼ばれ、秋の星座を探すときのスタート地点になります（実は右上の星はアンドロメダ座と共用！）。',
    stars: [
      [0.36, 0.28, 2.42, STAR_COLOR.RED_ORANGE, 'シェアト'], // 0 左上
      [0.64, 0.30, 2.06, STAR_COLOR.BLUE_WHITE, 'アルフェラッツ'], // 1 右上
      [0.66, 0.58, 2.83, STAR_COLOR.BLUE_WHITE, 'アルゲニブ'], // 2 右下
      [0.38, 0.56, 2.49, STAR_COLOR.BLUE_WHITE, 'マルカブ'], // 3 左下
      [0.18, 0.52, 3.53, STAR_COLOR.BLUE_WHITE], // 4 首(ゼータ)
      [0.12, 0.42, 2.39, STAR_COLOR.ORANGE, 'エニフ'], // 5 鼻先
      [0.24, 0.16, 2.94, STAR_COLOR.GOLD], // 6 前足1
      [0.14, 0.14, 3.75, STAR_COLOR.WHITE], // 7 前足1先
      [0.34, 0.12, 3.48, STAR_COLOR.ORANGE], // 8 前足2
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [3, 4], [4, 5], [0, 6], [6, 7], [0, 8],
    ],
  },
  {
    id: 'andromeda',
    name: 'アンドロメダ座',
    kana: 'あんどろめだざ',
    latin: 'Andromeda',
    season: 'autumn',
    seasonDetail: '秋（10月〜12月）',
    brightest: 'アルフェラッツ（2等星）、ミラク（赤・2等星）、アルマク（2等星）',
    trivia: 'エチオピアの美しい王女アンドロメダの姿。ミラクのすぐ近くには、肉眼で見えるもっとも遠い天体のひとつ「アンドロメダ銀河（M31）」があり、その距離なんと約250万光年です！',
    stars: [
      [0.16, 0.62, 2.06, STAR_COLOR.BLUE_WHITE, 'アルフェラッツ'], // 0 頭
      [0.36, 0.54, 3.27, STAR_COLOR.ORANGE], // 1 デルタ
      [0.54, 0.46, 2.06, STAR_COLOR.RED_ORANGE, 'ミラク'], // 2 腰
      [0.78, 0.34, 2.10, STAR_COLOR.GOLD, 'アルマク'], // 3 足先
      [0.32, 0.40, 4.30, STAR_COLOR.WHITE], // 4 パイ
      [0.48, 0.32, 3.87, STAR_COLOR.WHITE], // 5 ミュー
      [0.44, 0.22, 4.50, STAR_COLOR.YELLOW_WHITE, 'M31(銀河付近)'], // 6 ニュー(M31そば)
      [0.70, 0.20, 4.06, STAR_COLOR.BLUE_WHITE], // 7 ウプシロン付近
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [5, 6], [2, 5], [5, 7],
    ],
  },
  {
    id: 'perseus',
    name: 'ペルセウス座',
    kana: 'ぺるせうすざ',
    latin: 'Perseus',
    season: 'autumn',
    seasonDetail: '秋〜初冬（11月〜1月）',
    brightest: 'ミルファク（黄白・2等星）、アルゴル（悪魔の星・食変光星）',
    trivia: 'メドゥーサを退治しアンドロメダを救った勇者ペルセウス！メドゥーサの目にあたる「アルゴル」は、2つの星が重なり合って約2.9日ごとに明るさが変わる有名な『食変光星』です。',
    stars: [
      [0.46, 0.36, 1.79, STAR_COLOR.YELLOW_WHITE, 'ミルファク'], // 0 アルファ
      [0.36, 0.22, 2.93, STAR_COLOR.GOLD], // 1 ガンマ
      [0.24, 0.16, 3.76, STAR_COLOR.ORANGE], // 2 エータ
      [0.56, 0.48, 3.01, STAR_COLOR.BLUE_WHITE], // 3 デルタ
      [0.64, 0.62, 2.89, STAR_COLOR.BLUE_WHITE], // 4 イプシロン
      [0.74, 0.74, 2.85, STAR_COLOR.BLUE_WHITE, 'アティク'], // 5 ゼータ
      [0.32, 0.52, 2.12, STAR_COLOR.BLUE_WHITE, 'アルゴル'], // 6 ベータ(悪魔の星)
      [0.22, 0.66, 3.39, STAR_COLOR.RED_ORANGE], // 7 ロー
      [0.54, 0.76, 3.83, STAR_COLOR.BLUE_WHITE], // 8 ヌ
    ],
    lines: [
      [2, 1], [1, 0], [0, 3], [3, 4], [4, 5],
      [0, 6], [6, 7], [4, 8],
    ],
  },
  {
    id: 'canis-major',
    name: 'おおいぬ座',
    kana: 'おおいぬざ',
    latin: 'Canis Major',
    season: 'winter',
    seasonDetail: '冬（1月〜3月）',
    brightest: 'シリウス（青白・-1.5等星／全天で最も明るい恒星！）',
    trivia: '狩人オリオンの猟犬で、胸に輝く「シリウス」は太陽をのぞく全天の恒星の中でダントツNo.1の明るさ！地球から約8.6光年ととても近いため、冬の夜空でダイヤモンドのようにまぶしく瞬きます。',
    stars: [
      [0.38, 0.26, -1.46, STAR_COLOR.BLUE_WHITE, 'シリウス'], // 0 胸
      [0.24, 0.36, 1.98, STAR_COLOR.BLUE_WHITE, 'ミルザム'], // 1 前足
      [0.48, 0.18, 4.12, STAR_COLOR.WHITE], // 2 頭
      [0.54, 0.36, 3.02, STAR_COLOR.BLUE_WHITE], // 3 胴(ムリフェン付近)
      [0.58, 0.56, 1.83, STAR_COLOR.YELLOW_WHITE, 'ウェズン'], // 4 腰
      [0.44, 0.72, 1.50, STAR_COLOR.BLUE_WHITE, 'アダーラ'], // 5 後ろ足
      [0.76, 0.66, 2.45, STAR_COLOR.BLUE_WHITE, 'アルドラ'], // 6 しっぽ
    ],
    lines: [
      [0, 1], [0, 2], [2, 3], [0, 3], [3, 4], [4, 5], [4, 6],
    ],
  },
  {
    id: 'canis-minor',
    name: 'こいぬ座',
    kana: 'こいぬざ',
    latin: 'Canis Minor',
    season: 'winter',
    seasonDetail: '冬（1月〜3月）',
    brightest: 'プロキオン（黄白・0.3等星）',
    trivia: 'なんと星2つを結んだだけの超シンプルな星座！でも主星プロキオンは全天で8番目に明るい1等星で、オリオン座のベテルギウス・おおいぬ座のシリウスとともに「冬の大三角」を作ります。',
    stars: [
      [0.34, 0.64, 0.34, STAR_COLOR.YELLOW_WHITE, 'プロキオン'], // 0
      [0.68, 0.34, 2.89, STAR_COLOR.BLUE_WHITE, 'ゴメイサ'], // 1
    ],
    lines: [
      [0, 1],
    ],
  },
  {
    id: 'sagittarius',
    name: 'いて座',
    kana: 'いてざ',
    latin: 'Sagittarius',
    season: 'summer',
    seasonDetail: '夏（7月〜9月）',
    brightest: 'カウス・アウストラリス（2等星）、ヌンキ（2等星）',
    trivia: '弓をひくケンタウロスの姿ですが、明るい星をつなぐと「ティーポット」や「南斗六星（ひしゃく）」にそっくり！いて座の方向には、私たちの天の川銀河の中心（超巨大ブラックホール）があります。',
    stars: [
      [0.24, 0.56, 2.99, STAR_COLOR.ORANGE, 'アルナスル'], // 0 注ぎ口(ガンマ)
      [0.40, 0.50, 2.70, STAR_COLOR.ORANGE, 'カウス・メディア'], // 1 デルタ
      [0.42, 0.72, 1.85, STAR_COLOR.BLUE_WHITE, 'カウス・アウストラリス'], // 2 イプシロン
      [0.48, 0.32, 2.81, STAR_COLOR.ORANGE, 'カウス・ボレアリス'], // 3 ラムダ(ふた頂点)
      [0.60, 0.44, 3.17, STAR_COLOR.BLUE_WHITE], // 4 ファイ
      [0.64, 0.66, 2.60, STAR_COLOR.WHITE, 'アセラ'], // 5 ゼータ
      [0.74, 0.42, 2.05, STAR_COLOR.BLUE_WHITE, 'ヌンキ'], // 6 シグマ(取っ手上)
      [0.80, 0.58, 3.32, STAR_COLOR.ORANGE], // 7 タウ(取っ手下)
    ],
    lines: [
      [0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [4, 1],
      [2, 5], [5, 4], [4, 6], [6, 7], [7, 5],
    ],
  },
  {
    id: 'crux',
    name: 'みなみじゅうじ座',
    kana: 'みなみじゅうじざ',
    latin: 'Crux',
    season: 'south',
    seasonDetail: '南天（春〜初夏・日本では沖縄南部などで見られる）',
    brightest: 'アクルックス（青白・0.8等星）、ミモザ（1等星）、ガクルックス（赤・2等星）',
    trivia: '全天88星座の中で「最も小さい星座」なのに、1等星が2つもある超ゴージャスな南の空のシンボル！縦のラインを下に約4.5倍のばすと南極の方向がわかり、オーストラリア国旗にも描かれています。',
    stars: [
      [0.50, 0.18, 1.63, STAR_COLOR.RED_ORANGE, 'ガクルックス'], // 0 上(ガンマ)
      [0.50, 0.80, 0.76, STAR_COLOR.BLUE_WHITE, 'アクルックス'], // 1 下(アルファ)
      [0.24, 0.46, 1.25, STAR_COLOR.BLUE_WHITE, 'ミモザ'], // 2 左(ベータ)
      [0.74, 0.42, 2.79, STAR_COLOR.BLUE_WHITE, 'イマイ'], // 3 右(デルタ)
      [0.62, 0.60, 3.59, STAR_COLOR.ORANGE], // 4 イプシロン（5つ目の星）
    ],
    lines: [
      [0, 1], [2, 3],
    ],
  },
  {
    id: 'corona-borealis',
    name: 'かんむり座',
    kana: 'かんむりざ',
    latin: 'Corona Borealis',
    season: 'spring',
    seasonDetail: '春〜夏（5月〜8月）',
    brightest: 'アルフェッカ（白・2等星／宝石の星）',
    trivia: 'クレタ島の王女アリアドネに贈られた宝石の冠！7つの星がきれいな半円（U字型）に並び、真ん中で白く輝く2等星アルフェッカは「欠けた皿の最も明るい星」という意味を持ちます。',
    stars: [
      [0.18, 0.34, 4.14, STAR_COLOR.BLUE_WHITE], // 0 シータ
      [0.26, 0.56, 3.68, STAR_COLOR.WHITE, 'ヌサカン'], // 1 ベータ
      [0.44, 0.68, 2.22, STAR_COLOR.WHITE, 'アルフェッカ'], // 2 アルファ
      [0.62, 0.65, 3.84, STAR_COLOR.WHITE], // 3 ガンマ
      [0.74, 0.54, 4.63, STAR_COLOR.GOLD], // 4 デルタ
      [0.80, 0.40, 4.15, STAR_COLOR.ORANGE], // 5 イプシロン
      [0.82, 0.26, 4.98, STAR_COLOR.WHITE], // 6 イオタ
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6],
    ],
  },
  {
    id: 'auriga',
    name: 'ぎょしゃ座',
    kana: 'ぎょしゃざ',
    latin: 'Auriga',
    season: 'winter',
    seasonDetail: '冬（12月〜3月）',
    brightest: 'カペラ（黄金・0.1等星）',
    trivia: '4頭立ての戦車を発明したアテネ王エリクトニオスの姿で、冬の頭の真上近くに大きな五角形を描きます。黄金色に輝く1等星カペラは「メスの子ヤギ」という意味で、実は太陽より大きな星2つがペアになった連星です！',
    stars: [
      [0.36, 0.16, 0.08, STAR_COLOR.GOLD, 'カペラ'], // 0 アルファ
      [0.66, 0.24, 1.90, STAR_COLOR.WHITE, 'メンカリナン'], // 1 ベータ
      [0.74, 0.56, 2.65, STAR_COLOR.WHITE, 'マハシム'], // 2 シータ
      [0.52, 0.84, 1.65, STAR_COLOR.BLUE_WHITE, 'エルナト'], // 3 五角形の下(おうし座と共用)
      [0.24, 0.58, 2.69, STAR_COLOR.ORANGE, 'ハッサレー'], // 4 イオタ
      [0.28, 0.26, 3.00, STAR_COLOR.YELLOW_WHITE], // 5 イプシロン（子ヤギの星）
      [0.24, 0.34, 3.75, STAR_COLOR.ORANGE], // 6 ゼータ
      [0.32, 0.34, 3.17, STAR_COLOR.BLUE_WHITE], // 7 エータ
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
      [5, 6], [6, 7], [7, 5],
    ],
  },
  {
    id: 'ophiuchus',
    name: 'へびつかい座',
    kana: 'へびつかいざ',
    latin: 'Ophiuchus',
    season: 'summer',
    seasonDetail: '夏（6月〜8月）',
    brightest: 'ラスアルハゲ（白・2等星）、サビク（2等星）',
    trivia: '医術の神アスクレピオスが大蛇をつかむ姿で、大きな将棋の駒（または家）のような五角形を作ります。実は太陽の通り道（黄道）がここを通るため、「13番目の黄道星座」として話題になることも！',
    stars: [
      [0.48, 0.16, 2.08, STAR_COLOR.WHITE, 'ラスアルハゲ'], // 0 頭
      [0.32, 0.36, 2.77, STAR_COLOR.ORANGE, 'ケバルライ'], // 1 左肩
      [0.66, 0.38, 3.23, STAR_COLOR.WHITE], // 2 右肩(カッパ)
      [0.34, 0.70, 2.43, STAR_COLOR.WHITE, 'サビク'], // 3 左腰(エータ)
      [0.64, 0.66, 2.56, STAR_COLOR.BLUE_WHITE], // 4 右腰(ゼータ)
      [0.78, 0.56, 2.74, STAR_COLOR.RED_ORANGE, 'イェド・プリオル'], // 5 右手(デルタ)
      [0.18, 0.62, 3.34, STAR_COLOR.GOLD], // 6 左手(ヌ)
      [0.74, 0.30, 3.82, STAR_COLOR.WHITE, 'マルフィク'], // 7 ラムダ
    ],
    lines: [
      [0, 1], [0, 2], [1, 3], [2, 4], [3, 4],
      [4, 5], [1, 6], [2, 7],
    ],
  },
  {
    id: 'pisces',
    name: 'うお座',
    kana: 'うおざ',
    latin: 'Pisces',
    season: 'autumn',
    seasonDetail: '秋（10月〜12月）',
    brightest: 'アルレシャ（4等星）、エタ星（4等星）',
    trivia: '怪物から逃げるため魚に変身した美の女神アフロディーテと息子エロスが、はぐれないようリボンで結ばれた姿。暗い星が多いですが、西の魚は「サークレット」と呼ばれるかわいらしい小さな輪を作ります！',
    stars: [
      [0.24, 0.72, 3.82, STAR_COLOR.WHITE, 'アルレシャ'], // 0 リボンの結び目
      [0.36, 0.64, 4.30, STAR_COLOR.ORANGE], // 1
      [0.52, 0.56, 4.01, STAR_COLOR.YELLOW_WHITE], // 2
      [0.68, 0.52, 4.44, STAR_COLOR.WHITE], // 3 西の輪下
      [0.80, 0.48, 3.70, STAR_COLOR.GOLD], // 4 西の輪右
      [0.84, 0.36, 4.13, STAR_COLOR.WHITE], // 5 西の輪右上
      [0.74, 0.30, 4.50, STAR_COLOR.WHITE], // 6 西の輪上
      [0.64, 0.40, 4.30, STAR_COLOR.BLUE_WHITE], // 7 西の輪左
      [0.26, 0.54, 4.26, STAR_COLOR.ORANGE], // 8 北のひも1
      [0.30, 0.36, 3.62, STAR_COLOR.GOLD, 'クラト(エタ)'], // 9 北のひも2
      [0.34, 0.18, 4.49, STAR_COLOR.WHITE], // 10 北の魚1
      [0.22, 0.22, 4.65, STAR_COLOR.WHITE], // 11 北の魚2
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 3],
      [0, 8], [8, 9], [9, 10], [10, 11], [11, 9],
    ],
  },
  {
    id: 'aquarius',
    name: 'みずがめ座',
    kana: 'みずがめざ',
    latin: 'Aquarius',
    season: 'autumn',
    seasonDetail: '秋（9月〜11月）',
    brightest: 'サダルスウド（黄・3等星）、サダルメリク（黄・3等星）',
    trivia: '神々に飲み物を注ぐ美少年ガニメデスが持つ水がめの星座。かめの口にあたる小さな「三ツ矢（Y字）」の星の並びから、南の空へ向かってサラサラと水が流れ落ちるように星が連なっています。',
    stars: [
      [0.52, 0.26, 2.95, STAR_COLOR.GOLD, 'サダルメリク'], // 0 右肩(アルファ)
      [0.68, 0.34, 2.90, STAR_COLOR.GOLD, 'サダルスウド'], // 1 左肩(ベータ)
      [0.38, 0.30, 3.86, STAR_COLOR.BLUE_WHITE, 'サダクビア'], // 2 三ツ矢中心(ガンマ)
      [0.32, 0.22, 4.04, STAR_COLOR.BLUE_WHITE], // 3 三ツ矢上(パイ)
      [0.28, 0.34, 3.65, STAR_COLOR.YELLOW_WHITE], // 4 三ツ矢左(ゼータ)
      [0.20, 0.36, 4.04, STAR_COLOR.BLUE_WHITE], // 5 三ツ矢先(エータ)
      [0.44, 0.50, 4.17, STAR_COLOR.WHITE], // 6 水の流れ1(シータ)
      [0.36, 0.64, 3.73, STAR_COLOR.RED_ORANGE], // 7 水の流れ2(ラムダ)
      [0.30, 0.80, 3.27, STAR_COLOR.WHITE, 'スカト'], // 8 足・水流下(デルタ)
      [0.60, 0.56, 3.77, STAR_COLOR.BLUE_WHITE], // 9 足左(イオタ)
      [0.82, 0.44, 3.77, STAR_COLOR.BLUE_WHITE], // 10 手先(イプシロン)
    ],
    lines: [
      [1, 10], [1, 0], [0, 2], [2, 3], [2, 4], [4, 5],
      [0, 6], [6, 7], [7, 8], [1, 9],
    ],
  },
];

// 決定的な疑似乱数（星座ごとの背景星空を美しく安定生成するため）
function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function computeRank(score, correctCount) {
  if (score >= 1500 || correctCount === TOTAL_QUESTIONS) {
    return { grade: 'S', label: 'プラネタリウム博士！', color: '#f59e0b', bg: '#fffbeb', border: '#fcd34d' };
  }
  if (score >= 1100 || correctCount >= 8) {
    return { grade: 'A', label: '星空マスター！', color: '#4f46e5', bg: '#eef2ff', border: '#a5b4fc' };
  }
  if (score >= 700 || correctCount >= 5) {
    return { grade: 'B', label: '星座ハンター！', color: '#0284c7', bg: '#f0f9ff', border: '#7dd3fc' };
  }
  return { grade: 'C', label: '星空ルーキー！', color: '#10b981', bg: '#ecfdf5', border: '#6ee7b7' };
}

/**
 * 4択の選択肢を作成（同季節の星座を混ぜて良い塩梅の難しさにする）
 */
function buildChoices(target) {
  const sameSeason = CONSTELLATIONS.filter((c) => c.id !== target.id && c.season === target.season);
  const others = CONSTELLATIONS.filter((c) => c.id !== target.id && c.season !== target.season);
  const distractors = [];
  const pickedSame = shuffle(sameSeason).slice(0, 2);
  distractors.push(...pickedSame);
  const need = 3 - distractors.length;
  distractors.push(...shuffle(others).slice(0, need));
  return shuffle([target, ...distractors]);
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .cq-root {
      --cq-bg: #f4f7fb;
      --cq-surface: #ffffff;
      --cq-surface-soft: #f8fafc;
      --cq-border: #dbe4f0;
      --cq-text: #1e293b;
      --cq-muted: #64748b;
      --cq-accent: #4f46e5;
      --cq-accent-light: #eef2ff;
      --cq-sky: #0284c7;
      --cq-gold: #f59e0b;
      --cq-good: #10b981;
      --cq-bad: #ef4444;

      box-sizing: border-box;
      width: 100%;
      height: 100%;
      min-height: 100%;
      overflow-y: auto;
      background: linear-gradient(160deg, #eff6ff 0%, #f5f3ff 52%, #fefce8 100%);
      color: var(--cq-text);
      font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif;
      padding: 14px;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }

    .cq-root *, .cq-root *::before, .cq-root *::after {
      box-sizing: border-box;
    }

    .cq-shell {
      max-width: 980px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    /* 共通ヘッダーバー */
    .cq-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: rgba(255, 255, 255, 0.92);
      border: 2px solid var(--cq-border);
      border-radius: 18px;
      padding: 10px 14px;
      box-shadow: 0 6px 18px rgba(30, 41, 59, 0.06);
      flex-wrap: wrap;
    }

    .cq-brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .cq-brand-icon {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: linear-gradient(135deg, #4f46e5, #0ea5e9);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      box-shadow: 0 4px 10px rgba(79, 70, 229, 0.28);
      flex-shrink: 0;
    }

    .cq-brand-title {
      font-size: 16px;
      font-weight: 800;
      line-height: 1.2;
      color: var(--cq-text);
    }

    .cq-brand-sub {
      font-size: 11px;
      font-weight: 600;
      color: var(--cq-muted);
    }

    .cq-hud-pills {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .cq-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 800;
      background: var(--cq-surface-soft);
      border: 1.5px solid var(--cq-border);
      color: var(--cq-text);
    }

    .cq-pill-accent {
      background: var(--cq-accent-light);
      border-color: #c7d2fe;
      color: var(--cq-accent);
    }

    .cq-pill-gold {
      background: #fffbeb;
      border-color: #fde68a;
      color: #b45309;
    }

    .cq-pill-combo {
      background: #ecfdf5;
      border-color: #6ee7b7;
      color: #047857;
      animation: cq-pop 0.25s ease-out;
    }

    .cq-btn {
      appearance: none;
      border: none;
      cursor: pointer;
      font-family: inherit;
      font-weight: 800;
      border-radius: 14px;
      padding: 10px 16px;
      font-size: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.15s ease, opacity 0.15s ease;
    }

    .cq-btn:active {
      transform: translateY(1px) scale(0.98);
    }

    .cq-btn-primary {
      background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
      color: #ffffff;
      box-shadow: 0 6px 16px rgba(79, 70, 229, 0.30);
    }

    .cq-btn-primary:hover {
      box-shadow: 0 8px 20px rgba(79, 70, 229, 0.38);
      transform: translateY(-1px);
    }

    .cq-btn-sky {
      background: linear-gradient(135deg, #0284c7 0%, #0ea5e9 100%);
      color: #ffffff;
      box-shadow: 0 6px 16px rgba(2, 132, 199, 0.28);
    }

    .cq-btn-sky:hover {
      transform: translateY(-1px);
    }

    .cq-btn-amber {
      background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
      color: #ffffff;
      text-shadow: 0 1px 2px rgba(120, 53, 15, 0.3);
      box-shadow: 0 5px 14px rgba(245, 158, 11, 0.32);
    }

    .cq-btn-amber:hover {
      transform: translateY(-1px);
    }

    .cq-btn-ghost {
      background: #ffffff;
      color: var(--cq-text);
      border: 2px solid var(--cq-border);
    }

    .cq-btn-ghost:hover {
      background: #f8fafc;
      border-color: #cbd5e1;
    }

    .cq-btn-sm {
      padding: 7px 12px;
      font-size: 12px;
      border-radius: 10px;
    }

    .cq-btn-lg {
      padding: 14px 22px;
      font-size: 16px;
      border-radius: 16px;
    }

    /* カード */
    .cq-card {
      background: var(--cq-surface);
      border: 2px solid var(--cq-border);
      border-radius: 22px;
      padding: 16px;
      box-shadow: 0 10px 26px rgba(30, 41, 59, 0.06);
    }

    /* プラネタリウム星図コンテナ */
    .cq-dome-wrap {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      max-height: 410px;
      border-radius: 20px;
      overflow: hidden;
      background: #0b132b;
      border: 3px solid #c7d2fe;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.08);
    }

    .cq-dome-wrap.cq-shake {
      animation: cq-shake 0.36s ease-in-out;
    }

    .cq-dome-canvas {
      display: block;
      width: 100%;
      height: 100%;
    }

    .cq-dome-badge {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(15, 23, 42, 0.72);
      backdrop-filter: blur(6px);
      color: #e2e8f0;
      border: 1px solid rgba(199, 210, 254, 0.35);
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 12px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      pointer-events: none;
    }

    .cq-dome-badge-right {
      position: absolute;
      top: 10px;
      right: 10px;
      background: rgba(15, 23, 42, 0.72);
      backdrop-filter: blur(6px);
      color: #fde68a;
      border: 1px solid rgba(253, 230, 138, 0.38);
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 11px;
      font-weight: 700;
      pointer-events: none;
    }

    .cq-dome-hint-bar {
      position: absolute;
      bottom: 10px;
      right: 10px;
      display: flex;
      gap: 8px;
      z-index: 2;
    }

    .cq-hint-pill-btn {
      appearance: none;
      border: 2px solid rgba(253, 224, 71, 0.85);
      background: rgba(15, 23, 42, 0.84);
      backdrop-filter: blur(6px);
      color: #fef08a;
      border-radius: 999px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
      transition: transform 0.12s ease, background 0.15s ease;
    }

    .cq-hint-pill-btn:hover {
      background: rgba(30, 41, 59, 0.95);
      transform: translateY(-1px);
    }

    .cq-hint-pill-btn:disabled {
      opacity: 0.6;
      cursor: default;
      transform: none;
    }

    /* タイトル画面 */
    .cq-title-grid {
      display: grid;
      grid-template-columns: 1.08fr 1fr;
      gap: 16px;
      align-items: stretch;
    }

    .cq-hero-box {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
    }

    .cq-hero-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #e0e7ff;
      color: #4338ca;
      font-size: 12px;
      font-weight: 800;
      padding: 5px 12px;
      border-radius: 999px;
      width: fit-content;
    }

    .cq-hero-h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 900;
      line-height: 1.25;
      color: #1e293b;
      letter-spacing: -0.02em;
    }

    .cq-hero-desc {
      margin: 0;
      font-size: 14px;
      line-height: 1.65;
      color: #475569;
      font-weight: 500;
    }

    .cq-mode-toggle {
      display: flex;
      gap: 8px;
      background: #f1f5f9;
      padding: 5px;
      border-radius: 14px;
      border: 1.5px solid #e2e8f0;
    }

    .cq-mode-opt {
      flex: 1;
      border: none;
      background: transparent;
      border-radius: 10px;
      padding: 8px 10px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 800;
      color: #64748b;
      cursor: pointer;
      transition: all 0.15s ease;
      text-align: center;
    }

    .cq-mode-opt.active {
      background: #ffffff;
      color: #4f46e5;
      box-shadow: 0 3px 10px rgba(30, 41, 59, 0.08);
    }

    .cq-title-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .cq-feature-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .cq-feature-chip {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      padding: 10px 8px;
      text-align: center;
    }

    .cq-feature-chip-icon {
      font-size: 18px;
      display: block;
      margin-bottom: 2px;
    }

    .cq-feature-chip-txt {
      font-size: 11px;
      font-weight: 800;
      color: #334155;
      line-height: 1.3;
    }

    /* クイズプレイ画面 */
    .cq-quiz-layout {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: 14px;
      align-items: start;
    }

    .cq-progress-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: #e2e8f0;
      overflow: hidden;
    }

    .cq-progress-fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #4f46e5, #0ea5e9);
      transition: width 0.3s ease;
    }

    .cq-right-col {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .cq-q-prompt {
      background: #ffffff;
      border: 2px solid var(--cq-border);
      border-radius: 16px;
      padding: 12px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .cq-q-prompt-text {
      font-size: 15px;
      font-weight: 800;
      color: #1e293b;
    }

    .cq-choices {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
    }

    .cq-choice-btn {
      width: 100%;
      text-align: left;
      background: #ffffff;
      border: 2.5px solid #dbe4f0;
      border-radius: 16px;
      padding: 13px 14px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 12px;
      font-family: inherit;
      transition: transform 0.12s ease, border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
      box-shadow: 0 4px 12px rgba(30, 41, 59, 0.04);
    }

    .cq-choice-btn:hover:not(:disabled) {
      border-color: #6366f1;
      background: #f5f7ff;
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(79, 70, 229, 0.12);
    }

    .cq-choice-btn:disabled {
      cursor: default;
    }

    .cq-choice-key {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      background: #eef2ff;
      color: #4f46e5;
      font-size: 14px;
      font-weight: 900;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .cq-choice-body {
      flex: 1;
      min-width: 0;
    }

    .cq-choice-name {
      font-size: 16px;
      font-weight: 800;
      color: #1e293b;
      line-height: 1.25;
    }

    .cq-choice-kana {
      font-size: 11px;
      font-weight: 600;
      color: #64748b;
      margin-top: 2px;
    }

    .cq-choice-btn.is-correct {
      background: #ecfdf5;
      border-color: #10b981;
      box-shadow: 0 6px 16px rgba(16, 185, 129, 0.18);
    }

    .cq-choice-btn.is-correct .cq-choice-key {
      background: #10b981;
      color: #ffffff;
    }

    .cq-choice-btn.is-wrong {
      background: #fef2f2;
      border-color: #ef4444;
    }

    .cq-choice-btn.is-wrong .cq-choice-key {
      background: #ef4444;
      color: #ffffff;
    }

    .cq-choice-btn.is-dim {
      opacity: 0.55;
    }

    /* 解説カード */
    .cq-explain-card {
      background: #ffffff;
      border: 2px solid #c7d2fe;
      border-radius: 18px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: 0 8px 22px rgba(79, 70, 229, 0.08);
      animation: cq-slide-up 0.22s ease-out;
    }

    .cq-explain-card.is-good {
      border-color: #6ee7b7;
      background: linear-gradient(180deg, #f0fdf4 0%, #ffffff 42%);
    }

    .cq-explain-card.is-bad {
      border-color: #fca5a5;
      background: linear-gradient(180deg, #fef2f2 0%, #ffffff 42%);
    }

    .cq-explain-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .cq-judge-title {
      font-size: 17px;
      font-weight: 900;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .cq-judge-pts {
      font-size: 13px;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
      background: #fef3c7;
      color: #b45309;
    }

    .cq-meta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }

    .cq-season-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      border: 1.5px solid transparent;
    }

    .cq-star-info {
      font-size: 12px;
      font-weight: 700;
      color: #334155;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      padding: 7px 10px;
      line-height: 1.45;
    }

    .cq-trivia-text {
      margin: 0;
      font-size: 13px;
      line-height: 1.65;
      color: #334155;
      font-weight: 500;
    }

    /* 結果画面 */
    .cq-result-hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      padding: 18px;
      border-radius: 20px;
      background: linear-gradient(135deg, #eef2ff 0%, #f0f9ff 60%, #fffbeb 100%);
      border: 2px solid #c7d2fe;
    }

    .cq-rank-badge {
      width: 78px;
      height: 78px;
      border-radius: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 42px;
      font-weight: 900;
      border: 3px solid currentColor;
      box-shadow: 0 8px 20px rgba(30, 41, 59, 0.12);
      flex-shrink: 0;
    }

    .cq-stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
    }

    .cq-stat-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      padding: 12px 10px;
      text-align: center;
    }

    .cq-stat-val {
      font-size: 22px;
      font-weight: 900;
      color: #1e293b;
      line-height: 1.2;
    }

    .cq-stat-lbl {
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      margin-top: 3px;
    }

    .cq-review-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 10px;
    }

    .cq-review-item {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    /* 図鑑モード */
    .cq-enc-layout {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 14px;
      align-items: start;
    }

    .cq-filter-bar {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .cq-filter-chip {
      border: 1.5px solid #dbe4f0;
      background: #ffffff;
      color: #475569;
      border-radius: 999px;
      padding: 6px 12px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .cq-filter-chip.active {
      background: #4f46e5;
      border-color: #4f46e5;
      color: #ffffff;
      box-shadow: 0 4px 10px rgba(79, 70, 229, 0.25);
    }

    .cq-enc-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
      gap: 8px;
      max-height: 290px;
      overflow-y: auto;
      padding-right: 4px;
    }

    .cq-enc-card {
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 9px 10px;
      text-align: left;
      cursor: pointer;
      font-family: inherit;
      transition: all 0.12s ease;
    }

    .cq-enc-card:hover {
      border-color: #a5b4fc;
      background: #eef2ff;
    }

    .cq-enc-card.active {
      background: #4f46e5;
      border-color: #4338ca;
      color: #ffffff;
      box-shadow: 0 5px 14px rgba(79, 70, 229, 0.28);
    }

    .cq-enc-card-name {
      font-size: 13px;
      font-weight: 800;
      line-height: 1.25;
    }

    .cq-enc-card-meta {
      font-size: 10px;
      font-weight: 700;
      opacity: 0.8;
      margin-top: 3px;
    }

    .cq-dome-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 10px;
    }

    .cq-key-hint {
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      text-align: center;
    }

    @keyframes cq-pop {
      0% { transform: scale(0.85); }
      60% { transform: scale(1.08); }
      100% { transform: scale(1); }
    }

    @keyframes cq-slide-up {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes cq-shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-6px); }
      40% { transform: translateX(6px); }
      60% { transform: translateX(-4px); }
      80% { transform: translateX(4px); }
    }

    @media (max-width: 780px) {
      .cq-root {
        padding: 10px;
      }
      .cq-title-grid,
      .cq-quiz-layout,
      .cq-enc-layout {
        grid-template-columns: 1fr;
      }
      .cq-hero-h1 {
        font-size: 22px;
      }
      .cq-dome-wrap {
        aspect-ratio: 4 / 3;
        max-height: 310px;
      }
      .cq-stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .cq-choices {
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .cq-choice-btn {
        padding: 11px 10px;
        gap: 8px;
      }
      .cq-choice-name {
        font-size: 14px;
      }
      .cq-choice-key {
        width: 26px;
        height: 26px;
        font-size: 12px;
      }
    }

    @media (max-width: 440px) {
      .cq-choices {
        grid-template-columns: 1fr;
      }
    }
  `;
  document.head.appendChild(style);
}

/**
 * 本格プラネタリウム Canvas 2D レンダラー
 */
function createPlanetariumRenderer() {
  let canvas = null;
  let ctx2d = null;
  let constellation = CONSTELLATIONS[0];
  let bgStars = [];
  let showLines = false;
  let showLabels = false;
  let lineProgress = 0; // 0 -> 1 線がスッと結ばれるアニメーション
  let labelAlpha = 0;   // 0 -> 1 ラベルがフワッと浮かぶ
  let burstParticles = [];
  let shootingStar = null;
  let nextMeteorAt = 2.2;
  let elapsed = 0;

  function buildBackgroundStars(constId) {
    const rng = createRng(hashString(constId + ':sky-v1'));
    const list = [];
    for (let i = 0; i < 125; i++) {
      const inMilkyWay = i < 48;
      let x, y;
      if (inMilkyWay) {
        // 斜めに走る淡い天の川バンド沿いに星屑を配置
        const t = rng();
        const spread = (rng() + rng() - 1) * 0.16;
        x = t;
        y = 0.85 - t * 0.72 + spread;
      } else {
        x = rng();
        y = rng();
      }
      list.push({
        x: Math.max(0.01, Math.min(0.99, x)),
        y: Math.max(0.01, Math.min(0.99, y)),
        r: 0.45 + rng() * 1.15,
        baseAlpha: 0.18 + rng() * 0.42,
        phase: rng() * Math.PI * 2,
        speed: 0.8 + rng() * 2.1,
        tint: rng() > 0.75 ? '#c7d2fe' : (rng() > 0.5 ? '#e0f2fe' : '#f8fafc'),
      });
    }
    return list;
  }

  function attach(el) {
    canvas = el;
    ctx2d = el ? el.getContext('2d') : null;
    resize();
  }

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function setConstellation(c, opts = {}) {
    constellation = c;
    bgStars = buildBackgroundStars(c.id);
    showLines = Boolean(opts.showLines);
    showLabels = Boolean(opts.showLabels);
    lineProgress = opts.instant ? (showLines ? 1 : 0) : (showLines ? 0.01 : 0);
    labelAlpha = opts.instant ? (showLabels ? 1 : 0) : 0;
    burstParticles = [];
  }

  function setOverlay({ lines, labels, instant = false }) {
    if (typeof lines === 'boolean') {
      showLines = lines;
      if (instant) lineProgress = lines ? 1 : 0;
    }
    if (typeof labels === 'boolean') {
      showLabels = labels;
      if (instant) labelAlpha = labels ? 1 : 0;
    }
  }

  function triggerCorrectBurst() {
    if (!constellation) return;
    burstParticles = [];
    for (const s of constellation.stars) {
      const count = s[2] <= 2.2 ? 6 : 3;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.6;
        const spd = 0.04 + Math.random() * 0.14;
        burstParticles.push({
          x: s[0],
          y: s[1],
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          decay: 0.9 + Math.random() * 0.6,
          size: 1.5 + Math.random() * 2.2,
          color: Math.random() > 0.35 ? '#fde047' : s[3],
        });
      }
    }
  }

  function mapPoint(nx, ny, w, h) {
    // 星座の縦横比が崩れないよう正方形ボックスを中央に配置
    const pad = Math.min(w, h) * 0.06;
    const box = Math.min(w, h) - pad * 2;
    const ox = (w - box) * 0.5;
    const oy = (h - box) * 0.5;
    return {
      x: ox + nx * box,
      y: oy + ny * box,
      box,
    };
  }

  function drawStar(c2d, x, y, mag, color, twinkle) {
    // 見かけの等級から美しい視覚サイズを計算（-1.5等星はひときわ大きく）
    const clampedMag = Math.max(-1.6, Math.min(5.0, mag));
    const norm = (5.0 - clampedMag) / 6.6; // 0..1
    const coreR = 1.8 + Math.pow(norm, 1.55) * 4.8;
    const haloR = coreR * (3.2 + twinkle * 0.7);
    const alpha = 0.78 + twinkle * 0.22;

    // 外側の柔らかい恒星ハロー
    const grad = c2d.createRadialGradient(x, y, 0, x, y, haloR);
    grad.addColorStop(0, color);
    grad.addColorStop(0.28, color + 'bb');
    grad.addColorStop(0.62, color + '30');
    grad.addColorStop(1, 'rgba(11, 19, 43, 0)');
    c2d.save();
    c2d.globalAlpha = alpha;
    c2d.fillStyle = grad;
    c2d.beginPath();
    c2d.arc(x, y, haloR, 0, Math.PI * 2);
    c2d.fill();

    // 1等星・2等星には繊細な4方向ディフラクションスパイク（十字の光条）
    if (mag <= 2.35) {
      const spikeLen = coreR * (mag <= 1.4 ? 4.4 : 2.9) * (0.9 + twinkle * 0.2);
      c2d.strokeStyle = color;
      c2d.globalAlpha = (mag <= 1.4 ? 0.65 : 0.38) * alpha;
      c2d.lineWidth = mag <= 1.4 ? 1.4 : 1.0;
      c2d.beginPath();
      c2d.moveTo(x - spikeLen, y);
      c2d.lineTo(x + spikeLen, y);
      c2d.moveTo(x, y - spikeLen);
      c2d.lineTo(x, y + spikeLen);
      c2d.stroke();
    }

    // まばゆい中心コア
    c2d.globalAlpha = 1;
    c2d.fillStyle = '#ffffff';
    c2d.beginPath();
    c2d.arc(x, y, Math.max(1.2, coreR * 0.56), 0, Math.PI * 2);
    c2d.fill();
    c2d.restore();
  }

  function step(dt) {
    if (!canvas || !ctx2d || !constellation) return;
    resize();
    const w = canvas.width;
    const h = canvas.height;
    if (w <= 0 || h <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    elapsed += dt;

    // 星座線アニメーション
    if (showLines && lineProgress < 1) {
      lineProgress = Math.min(1, lineProgress + dt * 2.2);
    } else if (!showLines && lineProgress > 0) {
      lineProgress = Math.max(0, lineProgress - dt * 3.2);
    }

    // 星名ラベルアニメーション
    if (showLabels && labelAlpha < 1) {
      labelAlpha = Math.min(1, labelAlpha + dt * 2.6);
    } else if (!showLabels && labelAlpha > 0) {
      labelAlpha = Math.max(0, labelAlpha - dt * 3.5);
    }

    // ときどき流れる流れ星
    if (!shootingStar && elapsed >= nextMeteorAt) {
      shootingStar = {
        x: 0.15 + Math.random() * 0.65,
        y: 0.08 + Math.random() * 0.35,
        vx: 0.35 + Math.random() * 0.25,
        vy: 0.16 + Math.random() * 0.15,
        life: 0,
        duration: 0.55 + Math.random() * 0.25,
      };
      nextMeteorAt = elapsed + 5.5 + Math.random() * 6.5;
    }
    if (shootingStar) {
      shootingStar.life += dt;
      if (shootingStar.life >= shootingStar.duration) {
        shootingStar = null;
      }
    }

    // パーティクル更新
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) burstParticles.splice(i, 1);
    }

    const c2d = ctx2d;

    // 1. 澄んだ深い夜空のプラネタリウムグラデーション
    const bgGrad = c2d.createRadialGradient(w * 0.5, h * 0.42, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    bgGrad.addColorStop(0, '#1c2541');
    bgGrad.addColorStop(0.58, '#131b36');
    bgGrad.addColorStop(1, '#0b132b');
    c2d.fillStyle = bgGrad;
    c2d.fillRect(0, 0, w, h);

    // 2. うっすら斜めに横切る天の川バンド
    c2d.save();
    c2d.translate(w * 0.5, h * 0.5);
    c2d.rotate(-0.56);
    const mwGrad = c2d.createLinearGradient(0, -h * 0.24, 0, h * 0.24);
    mwGrad.addColorStop(0, 'rgba(129, 140, 248, 0)');
    mwGrad.addColorStop(0.5, 'rgba(147, 197, 253, 0.075)');
    mwGrad.addColorStop(1, 'rgba(129, 140, 248, 0)');
    c2d.fillStyle = mwGrad;
    c2d.fillRect(-w, -h * 0.24, w * 2, h * 0.48);
    c2d.restore();

    // 3. うっすらプラネタリウムの天球グリッドリング
    c2d.save();
    c2d.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    c2d.lineWidth = 1 * dpr;
    const minSide = Math.min(w, h);
    c2d.beginPath();
    c2d.arc(w * 0.5, h * 0.5, minSide * 0.44, 0, Math.PI * 2);
    c2d.stroke();
    c2d.beginPath();
    c2d.arc(w * 0.5, h * 0.5, minSide * 0.26, 0, Math.PI * 2);
    c2d.stroke();
    c2d.restore();

    // 4. 背景の微細な星々
    for (const s of bgStars) {
      const tw = 0.55 + 0.45 * Math.sin(elapsed * s.speed + s.phase);
      c2d.globalAlpha = s.baseAlpha * tw;
      c2d.fillStyle = s.tint;
      c2d.beginPath();
      c2d.arc(s.x * w, s.y * h, s.r * dpr, 0, Math.PI * 2);
      c2d.fill();
    }
    c2d.globalAlpha = 1;

    // 5. 流れ星
    if (shootingStar) {
      const t = shootingStar.life / shootingStar.duration;
      const sx = (shootingStar.x + shootingStar.vx * shootingStar.life) * w;
      const sy = (shootingStar.y + shootingStar.vy * shootingStar.life) * h;
      const tailLen = 38 * dpr;
      const tx = sx - shootingStar.vx * tailLen * 1.4;
      const ty = sy - shootingStar.vy * tailLen * 1.4;
      const mAlpha = Math.sin(t * Math.PI) * 0.85;
      const mGrad = c2d.createLinearGradient(sx, sy, tx, ty);
      mGrad.addColorStop(0, `rgba(255, 255, 255, ${mAlpha})`);
      mGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
      c2d.save();
      c2d.strokeStyle = mGrad;
      c2d.lineWidth = 1.6 * dpr;
      c2d.lineCap = 'round';
      c2d.beginPath();
      c2d.moveTo(sx, sy);
      c2d.lineTo(tx, ty);
      c2d.stroke();
      c2d.restore();
    }

    // 星座の星スクリーン座標を計算
    const pts = constellation.stars.map((s) => mapPoint(s[0], s[1], w, h));

    // 6. 星座線（アニメーションでフワッと結ばれる！）
    if (lineProgress > 0.001 && constellation.lines.length > 0) {
      const totalLines = constellation.lines.length;
      c2d.save();
      c2d.lineCap = 'round';
      for (let i = 0; i < totalLines; i++) {
        const segStart = (i / totalLines) * 0.55;
        const segEnd = segStart + 0.45;
        const localP = Math.max(0, Math.min(1, (lineProgress - segStart) / (segEnd - segStart)));
        if (localP <= 0) continue;

        const [aIdx, bIdx] = constellation.lines[i];
        const pa = pts[aIdx];
        const pb = pts[bIdx];
        if (!pa || !pb) continue;

        const ex = pa.x + (pb.x - pa.x) * localP;
        const ey = pa.y + (pb.y - pa.y) * localP;

        // 柔らかい光の線
        c2d.strokeStyle = `rgba(125, 211, 252, ${0.22 * localP})`;
        c2d.lineWidth = 5.2 * dpr;
        c2d.beginPath();
        c2d.moveTo(pa.x, pa.y);
        c2d.lineTo(ex, ey);
        c2d.stroke();

        // シャープな芯の線
        c2d.strokeStyle = `rgba(199, 210, 254, ${0.78 * localP})`;
        c2d.lineWidth = 1.7 * dpr;
        c2d.beginPath();
        c2d.moveTo(pa.x, pa.y);
        c2d.lineTo(ex, ey);
        c2d.stroke();
      }
      c2d.restore();
    }

    // 7. 星座の星々（本物の色＆瞬き）
    for (let i = 0; i < constellation.stars.length; i++) {
      const s = constellation.stars[i];
      const p = pts[i];
      const twinkle = 0.5 + 0.5 * Math.sin(elapsed * (2.0 + (i % 5) * 0.55) + i * 1.7);
      drawStar(c2d, p.x, p.y, s[2], s[3], twinkle);
    }

    // 8. 正解時のキラキラパーティクル
    if (burstParticles.length > 0) {
      c2d.save();
      for (const p of burstParticles) {
        const mp = mapPoint(p.x, p.y, w, h);
        c2d.globalAlpha = Math.max(0, p.life);
        c2d.fillStyle = p.color;
        c2d.beginPath();
        c2d.arc(mp.x, mp.y, p.size * dpr, 0, Math.PI * 2);
        c2d.fill();
      }
      c2d.restore();
    }

    // 9. 主要な星・1等星の名札ラベル（回答後 or 図鑑ON時）
    if (labelAlpha > 0.02) {
      c2d.save();
      c2d.globalAlpha = labelAlpha;
      const fontSize = Math.round(11 * dpr);
      c2d.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif`;
      c2d.textBaseline = 'middle';

      for (let i = 0; i < constellation.stars.length; i++) {
        const s = constellation.stars[i];
        const name = s[4];
        if (!name) continue;
        const p = pts[i];
        const isFirstMag = s[2] <= 1.55;
        const text = (isFirstMag ? '★ ' : '') + name;
        const tw = c2d.measureText(text).width;
        const padX = 6 * dpr;
        const pillH = 19 * dpr;
        const pillW = tw + padX * 2;

        // 画面端にはみ出さないように左右自動配置
        let lx = p.x + 10 * dpr;
        if (lx + pillW > w - 8 * dpr) {
          lx = p.x - pillW - 10 * dpr;
        }
        lx = Math.max(6 * dpr, Math.min(w - pillW - 6 * dpr, lx));
        let ly = p.y - 11 * dpr;
        if (ly - pillH * 0.5 < 6 * dpr) ly = p.y + 14 * dpr;
        ly = Math.max(pillH * 0.5 + 4 * dpr, Math.min(h - pillH * 0.5 - 4 * dpr, ly));

        c2d.fillStyle = isFirstMag ? 'rgba(30, 41, 59, 0.86)' : 'rgba(15, 23, 42, 0.72)';
        c2d.strokeStyle = isFirstMag ? 'rgba(253, 224, 71, 0.72)' : 'rgba(199, 210, 254, 0.42)';
        c2d.lineWidth = 1.2 * dpr;

        const r = 6 * dpr;
        const rx = lx;
        const ry = ly - pillH * 0.5;
        c2d.beginPath();
        c2d.moveTo(rx + r, ry);
        c2d.lineTo(rx + pillW - r, ry);
        c2d.quadraticCurveTo(rx + pillW, ry, rx + pillW, ry + r);
        c2d.lineTo(rx + pillW, ry + pillH - r);
        c2d.quadraticCurveTo(rx + pillW, ry + pillH, rx + pillW - r, ry + pillH);
        c2d.lineTo(rx + r, ry + pillH);
        c2d.quadraticCurveTo(rx, ry + pillH, rx, ry + pillH - r);
        c2d.lineTo(rx, ry + r);
        c2d.quadraticCurveTo(rx, ry, rx + r, ry);
        c2d.closePath();
        c2d.fill();
        c2d.stroke();

        c2d.fillStyle = isFirstMag ? '#fef08a' : '#e2e8f0';
        c2d.fillText(text, lx + padX, ly);
      }
      c2d.restore();
    }
  }

  return {
    attach,
    resize,
    setConstellation,
    setOverlay,
    triggerCorrectBurst,
    step,
  };
}

export function mount(container, ctx) {
  injectStyles();

  const sound = ctx && ctx.sound ? ctx.sound : { play() {} };
  const scoreApi = ctx && ctx.score ? ctx.score : {
    getBest: () => 0,
    submit: () => ({ isNewRecord: false, best: 0 }),
    getSeasonInfo: () => ({ label: '今月' }),
  };
  const shareApi = ctx && ctx.share ? ctx.share : {
    copyResult: async () => false,
  };

  const root = document.createElement('div');
  root.className = 'cq-root';
  container.innerHTML = '';
  container.appendChild(root);

  const renderer = createPlanetariumRenderer();

  // ゲーム状態
  const state = {
    view: 'title', // 'title' | 'quiz' | 'result' | 'encyclopedia'
    startWithLines: false, // 最初から星座線あり（練習）モード
    previewIdx: 0,
    previewTimer: 0,

    // クイズ状態
    questions: [],
    qIndex: 0,
    choices: [],
    answered: false,
    selectedId: null,
    isCorrect: false,
    hintUsed: false,
    questionStartedAt: 0,
    lastPoints: 0,
    lastBreakdown: '',
    score: 0,
    correctCount: 0,
    noHintCorrectCount: 0,
    combo: 0,
    maxCombo: 0,
    mistakes: [],
    submitResult: null,
    copied: false,

    // 図鑑状態
    encSeason: 'all',
    encSelectedId: CONSTELLATIONS[0].id,
    encShowLines: true,
    encShowLabels: true,
  };

  let rafId = null;
  let lastTs = 0;
  let destroyed = false;

  const PREVIEW_IDS = ['orion', 'cassiopeia', 'ursa-major', 'scorpius', 'cygnus', 'leo', 'crux'];

  function playSound(name) {
    try {
      sound.play(name);
    } catch (_) {
      // ignore
    }
  }

  function getFilteredEncyclopedia() {
    if (state.encSeason === 'all') return CONSTELLATIONS;
    return CONSTELLATIONS.filter((c) => c.season === state.encSeason);
  }

  function startQuiz() {
    playSound('click');
    const pool = shuffle(CONSTELLATIONS).slice(0, TOTAL_QUESTIONS);
    state.view = 'quiz';
    state.questions = pool;
    state.qIndex = 0;
    state.score = 0;
    state.correctCount = 0;
    state.noHintCorrectCount = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.mistakes = [];
    state.submitResult = null;
    state.copied = false;
    loadQuestion(0);
  }

  function loadQuestion(idx) {
    state.qIndex = idx;
    const target = state.questions[idx];
    state.choices = buildChoices(target);
    state.answered = false;
    state.selectedId = null;
    state.isCorrect = false;
    state.hintUsed = false;
    state.lastPoints = 0;
    state.lastBreakdown = '';
    state.questionStartedAt = performance.now();

    render();
    renderer.setConstellation(target, {
      showLines: state.startWithLines,
      showLabels: false,
      instant: state.startWithLines,
    });
  }

  function useHint() {
    if (state.view !== 'quiz' || state.answered || state.hintUsed || state.startWithLines) return;
    state.hintUsed = true;
    playSound('click');
    renderer.setOverlay({ lines: true, labels: false });
    // ヒントボタンだけ即座に更新（Canvasを再生成せず滑らかアニメーションを維持）
    const hintBtn = root.querySelector('[data-action="hint"]');
    if (hintBtn) {
      hintBtn.disabled = true;
      hintBtn.textContent = '✨ 星座線を表示中';
    }
    const modeBadge = root.querySelector('[data-role="sky-mode-badge"]');
    if (modeBadge) {
      modeBadge.textContent = '✨ 星座線ヒント ON';
    }
  }

  function submitAnswer(choiceId) {
    if (state.view !== 'quiz' || state.answered) return;
    const target = state.questions[state.qIndex];
    state.answered = true;
    state.selectedId = choiceId;
    state.isCorrect = choiceId === target.id;

    if (state.isCorrect) {
      state.correctCount += 1;
      state.combo += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      const elapsedSec = (performance.now() - state.questionStartedAt) / 1000;
      const basePts = 100;
      const noHintBonus = !state.startWithLines && !state.hintUsed ? 50 : 0;
      if (noHintBonus > 0) state.noHintCorrectCount += 1;
      const speedBonus = Math.max(0, Math.round(30 * (1 - Math.min(elapsedSec, 12) / 12)));
      const comboBonus = state.combo >= 2 ? Math.min(50, (state.combo - 1) * 10) : 0;

      state.lastPoints = basePts + noHintBonus + speedBonus + comboBonus;
      state.score += state.lastPoints;

      const parts = [`基本 +${basePts}`];
      if (noHintBonus > 0) parts.push(`ノーヒント +${noHintBonus}`);
      if (speedBonus > 0) parts.push(`スピード +${speedBonus}`);
      if (comboBonus > 0) parts.push(`${state.combo}連続 +${comboBonus}`);
      state.lastBreakdown = parts.join(' / ');

      playSound(state.combo >= 3 ? 'powerup' : 'correct');
      renderer.triggerCorrectBurst();
    } else {
      state.combo = 0;
      state.lastPoints = 0;
      state.lastBreakdown = '';
      state.mistakes.push(target);
      playSound('wrong');
    }

    // 回答直後に必ず星座線と1等星ラベルを表示！
    renderer.setOverlay({ lines: true, labels: true });
    updateQuizAfterAnswer();
  }

  function updateQuizAfterAnswer() {
    // Canvasを破棄せず右側UIとヘッダーだけ更新して滑らかな星座線アニメーションを保つ
    const target = state.questions[state.qIndex];
    const season = SEASON_META[target.season];

    const scorePill = root.querySelector('[data-role="hud-score"]');
    if (scorePill) scorePill.textContent = `⭐ ${state.score} pt`;

    const comboWrap = root.querySelector('[data-role="hud-combo-wrap"]');
    if (comboWrap) {
      comboWrap.innerHTML = state.combo >= 2
        ? `<span class="cq-pill cq-pill-combo">🔥 ${state.combo}連続！</span>`
        : '';
    }

    const domeWrap = root.querySelector('[data-role="dome-wrap"]');
    if (domeWrap && !state.isCorrect) {
      domeWrap.classList.remove('cq-shake');
      void domeWrap.offsetWidth;
      domeWrap.classList.add('cq-shake');
    }

    const hintBtn = root.querySelector('[data-action="hint"]');
    if (hintBtn) hintBtn.style.display = 'none';

    const modeBadge = root.querySelector('[data-role="sky-mode-badge"]');
    if (modeBadge) {
      modeBadge.textContent = `⭐ ${target.name}（${target.latin}）`;
    }

    const choiceButtons = root.querySelectorAll('[data-choice-id]');
    choiceButtons.forEach((btn) => {
      const cid = btn.getAttribute('data-choice-id');
      btn.disabled = true;
      if (cid === target.id) {
        btn.classList.add('is-correct');
      } else if (cid === state.selectedId) {
        btn.classList.add('is-wrong');
      } else {
        btn.classList.add('is-dim');
      }
    });

    const explainSlot = root.querySelector('[data-role="explain-slot"]');
    if (explainSlot) {
      const isLast = state.qIndex + 1 >= TOTAL_QUESTIONS;
      explainSlot.innerHTML = `
        <div class="cq-explain-card ${state.isCorrect ? 'is-good' : 'is-bad'}">
          <div class="cq-explain-head">
            <div class="cq-judge-title" style="color: ${state.isCorrect ? '#047857' : '#b91c1c'};">
              ${state.isCorrect ? '🎉 正解！' : '💫 ざんねん！'}
              <span>${escapeHtml(target.name)}</span>
            </div>
            ${state.isCorrect ? `<span class="cq-judge-pts">+${state.lastPoints} pt</span>` : ''}
          </div>
          ${state.isCorrect && state.lastBreakdown
            ? `<div style="font-size:11px;font-weight:700;color:#059669;">${escapeHtml(state.lastBreakdown)}</div>`
            : ''}
          <div class="cq-meta-row">
            <span class="cq-season-badge" style="color:${season.color};background:${season.bg};border-color:${season.border};">
              ${season.icon} 見頃：${escapeHtml(target.seasonDetail)}
            </span>
            <span class="cq-season-badge" style="color:#475569;background:#f1f5f9;border-color:#cbd5e1;">
              ${escapeHtml(target.latin)}
            </span>
          </div>
          <div class="cq-star-info">
            ✨ <strong>主な星：</strong>${escapeHtml(target.brightest)}
          </div>
          <p class="cq-trivia-text">${escapeHtml(target.trivia)}</p>
          <button type="button" class="cq-btn cq-btn-primary cq-btn-lg" data-action="next">
            ${isLast ? '🏆 結果を見る (Enter)' : '次の問題へ ➔ (Enter)'}
          </button>
        </div>
      `;
    }
  }

  function nextQuestion() {
    if (state.view !== 'quiz' || !state.answered) return;
    playSound('click');
    if (state.qIndex + 1 >= TOTAL_QUESTIONS) {
      finishQuiz();
    } else {
      loadQuestion(state.qIndex + 1);
    }
  }

  function finishQuiz() {
    state.view = 'result';
    state.submitResult = scoreApi.submit(meta.id, state.score);
    const rank = computeRank(state.score, state.correctCount);
    if (rank.grade === 'S' || rank.grade === 'A') {
      playSound('fanfare');
    } else if (rank.grade === 'B') {
      playSound('win');
    } else {
      playSound('click');
    }
    render();
  }

  function openEncyclopedia(targetId) {
    playSound('click');
    state.view = 'encyclopedia';
    if (targetId) {
      state.encSeason = 'all';
      state.encSelectedId = targetId;
    }
    render();
    const cur = CONSTELLATIONS.find((c) => c.id === state.encSelectedId) || CONSTELLATIONS[0];
    renderer.setConstellation(cur, {
      showLines: state.encShowLines,
      showLabels: state.encShowLabels,
      instant: false,
    });
  }

  function selectEncyclopediaItem(id) {
    if (state.encSelectedId === id) return;
    playSound('click');
    state.encSelectedId = id;
    const cur = CONSTELLATIONS.find((c) => c.id === id) || CONSTELLATIONS[0];
    renderer.setConstellation(cur, {
      showLines: state.encShowLines,
      showLabels: state.encShowLabels,
      instant: false,
    });
    updateEncyclopediaDetail();
  }

  function updateEncyclopediaDetail() {
    const cur = CONSTELLATIONS.find((c) => c.id === state.encSelectedId) || CONSTELLATIONS[0];
    const season = SEASON_META[cur.season];

    root.querySelectorAll('[data-enc-id]').forEach((el) => {
      el.classList.toggle('active', el.getAttribute('data-enc-id') === cur.id);
    });

    const badge = root.querySelector('[data-role="enc-dome-badge"]');
    if (badge) badge.textContent = `🔭 ${cur.name}（${cur.latin}）`;

    const detailBox = root.querySelector('[data-role="enc-detail"]');
    if (detailBox) {
      detailBox.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div>
            <div style="font-size:20px;font-weight:900;color:#1e293b;">${escapeHtml(cur.name)}</div>
            <div style="font-size:12px;font-weight:700;color:#64748b;">${escapeHtml(cur.kana)} / ${escapeHtml(cur.latin)}</div>
          </div>
          <span class="cq-season-badge" style="color:${season.color};background:${season.bg};border-color:${season.border};">
            ${season.icon} ${escapeHtml(cur.seasonDetail)}
          </span>
        </div>
        <div class="cq-star-info">
          ✨ <strong>主な1等星・注目星：</strong>${escapeHtml(cur.brightest)}
        </div>
        <p class="cq-trivia-text">${escapeHtml(cur.trivia)}</p>
      `;
    }
  }

  function stepEncyclopedia(delta) {
    const list = getFilteredEncyclopedia();
    if (list.length === 0) return;
    const idx = list.findIndex((c) => c.id === state.encSelectedId);
    const nextIdx = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
    selectEncyclopediaItem(list[nextIdx].id);
  }

  async function handleCopyShare() {
    const rank = computeRank(state.score, state.correctCount);
    const ok = await shareApi.copyResult({
      gameTitle: meta.title,
      scoreText: `${state.score} pt（${state.correctCount}/${TOTAL_QUESTIONS}問正解）`,
      rank: `${rank.grade}ランク（${rank.label}）`,
      extra: `ノーヒント正解: ${state.noHintCorrectCount}問 / 最大コンボ: ${state.maxCombo}`,
    });
    if (ok) {
      playSound('powerup');
      state.copied = true;
      const btn = root.querySelector('[data-action="copy-share"]');
      if (btn) btn.textContent = '✅ Discord用にコピーしました！';
    }
  }

  function renderTitle() {
    const best = scoreApi.getBest(meta.id) || 0;
    const seasonInfo = scoreApi.getSeasonInfo ? scoreApi.getSeasonInfo() : { label: '今月' };
    const previewC = CONSTELLATIONS.find((c) => c.id === PREVIEW_IDS[state.previewIdx]) || CONSTELLATIONS[0];

    root.innerHTML = `
      <div class="cq-shell">
        <div class="cq-topbar">
          <div class="cq-brand">
            <div class="cq-brand-icon">⭐</div>
            <div>
              <div class="cq-brand-title">${escapeHtml(meta.title)}</div>
              <div class="cq-brand-sub">プラネタリウム図鑑バトル・全24星座収録</div>
            </div>
          </div>
          <div class="cq-hud-pills">
            <span class="cq-pill cq-pill-gold">🏆 ${escapeHtml(seasonInfo.label)}ベスト: ${best} pt</span>
          </div>
        </div>

        <div class="cq-card">
          <div class="cq-title-grid">
            <div>
              <div class="cq-dome-wrap">
                <canvas class="cq-dome-canvas" data-role="canvas"></canvas>
                <div class="cq-dome-badge" data-role="preview-badge">✨ ${escapeHtml(previewC.name)}（${escapeHtml(previewC.latin)}）</div>
                <div class="cq-dome-badge-right">LIVE 星図プレビュー</div>
              </div>
            </div>

            <div class="cq-hero-box">
              <div style="display:flex;flex-direction:column;gap:10px;">
                <span class="cq-hero-tag">🌌 本物の星図 × ギリシャ神話うんちく</span>
                <h1 class="cq-hero-h1">夜空の星から<br>星座を見ぬこう！</h1>
                <p class="cq-hero-desc">
                  本物の恒星の色と並びを再現したプラネタリウム星図から、4択で星座を当てる10問バトル！迷ったら「星座線ヒント」も使えるよ。
                </p>

                <div>
                  <div style="font-size:12px;font-weight:800;color:#475569;margin-bottom:6px;">クイズの星図スタイル：</div>
                  <div class="cq-mode-toggle">
                    <button type="button" class="cq-mode-opt ${!state.startWithLines ? 'active' : ''}" data-action="set-lines" data-val="0">
                      🌌 星だけ（標準・+50ptボーナス）
                    </button>
                    <button type="button" class="cq-mode-opt ${state.startWithLines ? 'active' : ''}" data-action="set-lines" data-val="1">
                      ✨ 最初から星座線あり（練習）
                    </button>
                  </div>
                </div>
              </div>

              <div class="cq-title-actions">
                <button type="button" class="cq-btn cq-btn-primary cq-btn-lg" data-action="start-quiz">
                  🚀 10問チャレンジをはじめる
                </button>
                <button type="button" class="cq-btn cq-btn-sky" data-action="open-enc">
                  🔭 24星座プラネタリウム図鑑を見る
                </button>
              </div>

              <div class="cq-feature-row">
                <div class="cq-feature-chip">
                  <span class="cq-feature-chip-icon">✨</span>
                  <span class="cq-feature-chip-txt">本物の恒星色<br>24星座収録</span>
                </div>
                <div class="cq-feature-chip">
                  <span class="cq-feature-chip-icon">📖</span>
                  <span class="cq-feature-chip-txt">毎問うんちく<br>＆1等星解説</span>
                </div>
                <div class="cq-feature-chip">
                  <span class="cq-feature-chip-icon">⌨️</span>
                  <span class="cq-feature-chip-txt">タップ / 1〜4<br>Hヒント対応</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const canvas = root.querySelector('[data-role="canvas"]');
    renderer.attach(canvas);
    renderer.setConstellation(previewC, { showLines: true, showLabels: true, instant: false });
  }

  function renderQuiz() {
    const target = state.questions[state.qIndex];
    const progressPct = Math.round(((state.qIndex + 1) / TOTAL_QUESTIONS) * 100);

    root.innerHTML = `
      <div class="cq-shell">
        <div class="cq-topbar">
          <div class="cq-brand">
            <button type="button" class="cq-btn cq-btn-ghost cq-btn-sm" data-action="go-title">🏠 タイトル</button>
            <span class="cq-pill cq-pill-accent">Q ${state.qIndex + 1} / ${TOTAL_QUESTIONS}</span>
          </div>
          <div class="cq-hud-pills">
            <span data-role="hud-combo-wrap">
              ${state.combo >= 2 ? `<span class="cq-pill cq-pill-combo">🔥 ${state.combo}連続！</span>` : ''}
            </span>
            <span class="cq-pill cq-pill-gold" data-role="hud-score">⭐ ${state.score} pt</span>
          </div>
        </div>

        <div class="cq-progress-track">
          <div class="cq-progress-fill" style="width:${progressPct}%;"></div>
        </div>

        <div class="cq-quiz-layout">
          <div class="cq-card" style="padding:12px;">
            <div class="cq-dome-wrap" data-role="dome-wrap">
              <canvas class="cq-dome-canvas" data-role="canvas"></canvas>
              <div class="cq-dome-badge" data-role="sky-mode-badge">
                ${state.startWithLines ? '✨ 星座線ありモード' : '🌌 星だけの夜空（ノーヒント +50pt）'}
              </div>
              <div class="cq-dome-hint-bar">
                ${!state.startWithLines ? `
                  <button type="button" class="cq-hint-pill-btn" data-action="hint">
                    ✨ 星座線ヒント (H)
                  </button>
                ` : ''}
              </div>
            </div>
            <div class="cq-key-hint" style="margin-top:8px;">
              PC操作：[1]〜[4]で回答 ／ [H]で星座線ヒント ／ [Enter]で次へ
            </div>
          </div>

          <div class="cq-right-col">
            <div class="cq-q-prompt">
              <div class="cq-q-prompt-text">🔭 この夜空の星座はどれ？</div>
              <span class="cq-pill" style="font-size:11px;padding:4px 9px;">4択クイズ</span>
            </div>

            <div class="cq-choices">
              ${state.choices.map((c, idx) => `
                <button type="button" class="cq-choice-btn" data-choice-id="${escapeHtml(c.id)}">
                  <span class="cq-choice-key">${idx + 1}</span>
                  <span class="cq-choice-body">
                    <div class="cq-choice-name">${escapeHtml(c.name)}</div>
                    <div class="cq-choice-kana">${escapeHtml(c.kana)}</div>
                  </span>
                </button>
              `).join('')}
            </div>

            <div data-role="explain-slot"></div>
          </div>
        </div>
      </div>
    `;

    const canvas = root.querySelector('[data-role="canvas"]');
    renderer.attach(canvas);
  }

  function renderResult() {
    const rank = computeRank(state.score, state.correctCount);
    const isNew = state.submitResult && state.submitResult.isNewRecord;
    const best = state.submitResult ? state.submitResult.best : (scoreApi.getBest(meta.id) || state.score);

    root.innerHTML = `
      <div class="cq-shell">
        <div class="cq-topbar">
          <div class="cq-brand">
            <div class="cq-brand-icon">🏆</div>
            <div>
              <div class="cq-brand-title">10問チャレンジ結果発表！</div>
              <div class="cq-brand-sub">${escapeHtml(meta.title)}</div>
            </div>
          </div>
          <button type="button" class="cq-btn cq-btn-ghost cq-btn-sm" data-action="go-title">🏠 タイトルへ</button>
        </div>

        <div class="cq-card" style="display:flex;flex-direction:column;gap:16px;">
          <div class="cq-result-hero">
            <div style="display:flex;align-items:center;gap:14px;">
              <div class="cq-rank-badge" style="color:${rank.color};background:${rank.bg};border-color:${rank.border};">
                ${rank.grade}
              </div>
              <div>
                <div style="font-size:13px;font-weight:800;color:#4f46e5;">
                  ${isNew ? '🎊 今月のハイスコア更新！！' : `🏆 今月のベスト: ${best} pt`}
                </div>
                <div style="font-size:24px;font-weight:900;color:#1e293b;line-height:1.2;">${rank.label}</div>
                <div style="font-size:13px;font-weight:700;color:#64748b;margin-top:3px;">
                  総合スコア <strong>${state.score} pt</strong>
                </div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="cq-btn cq-btn-amber" data-action="copy-share">
                ${state.copied ? '✅ Discord用にコピーしました！' : '📋 Discord用に結果をコピー'}
              </button>
              <button type="button" class="cq-btn cq-btn-primary" data-action="start-quiz">
                🔄 もういちど挑戦
              </button>
            </div>
          </div>

          <div class="cq-stats-grid">
            <div class="cq-stat-box">
              <div class="cq-stat-val" style="color:#4f46e5;">${state.score}</div>
              <div class="cq-stat-lbl">総合スコア (pt)</div>
            </div>
            <div class="cq-stat-box">
              <div class="cq-stat-val" style="color:#10b981;">${state.correctCount} / ${TOTAL_QUESTIONS}</div>
              <div class="cq-stat-lbl">正解数</div>
            </div>
            <div class="cq-stat-box">
              <div class="cq-stat-val" style="color:#f59e0b;">${state.noHintCorrectCount}</div>
              <div class="cq-stat-lbl">ノーヒント正解</div>
            </div>
            <div class="cq-stat-box">
              <div class="cq-stat-val" style="color:#0284c7;">${state.maxCombo}</div>
              <div class="cq-stat-lbl">最大連続正解</div>
            </div>
          </div>

          <div>
            <div style="font-size:15px;font-weight:900;color:#1e293b;margin-bottom:10px;">
              ${state.mistakes.length > 0 ? `📝 まちがえた星座の復習（${state.mistakes.length}問）` : '🌟 全問パーフェクト！'}
            </div>
            ${state.mistakes.length === 0 ? `
              <div style="background:#ecfdf5;border:2px solid #6ee7b7;border-radius:16px;padding:16px;font-size:14px;font-weight:800;color:#047857;">
                🎉 すごい！10問すべて正解しました！24星座プラネタリウム図鑑でほかの星座もうんちくチェックしてみよう！
              </div>
            ` : `
              <div class="cq-review-list">
                ${state.mistakes.map((c) => {
                  const s = SEASON_META[c.season];
                  return `
                    <div class="cq-review-item">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                        <strong style="font-size:15px;color:#1e293b;">${escapeHtml(c.name)}</strong>
                        <span class="cq-season-badge" style="font-size:11px;padding:2px 8px;color:${s.color};background:${s.bg};border-color:${s.border};">
                          ${s.icon} ${s.label}
                        </span>
                      </div>
                      <div style="font-size:11px;font-weight:700;color:#475569;">✨ ${escapeHtml(c.brightest)}</div>
                      <div style="font-size:12px;line-height:1.5;color:#475569;">${escapeHtml(c.trivia)}</div>
                      <button type="button" class="cq-btn cq-btn-ghost cq-btn-sm" data-action="open-enc-id" data-id="${escapeHtml(c.id)}" style="margin-top:auto;">
                        🔭 図鑑で星図を見る
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;padding-top:4px;">
            <button type="button" class="cq-btn cq-btn-sky" data-action="open-enc">🔭 24星座図鑑を見る</button>
            <button type="button" class="cq-btn cq-btn-ghost" data-action="go-title">🏠 タイトルへ戻る</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderEncyclopedia() {
    const filtered = getFilteredEncyclopedia();
    const cur = CONSTELLATIONS.find((c) => c.id === state.encSelectedId) || filtered[0] || CONSTELLATIONS[0];
    state.encSelectedId = cur.id;
    const season = SEASON_META[cur.season];

    const filters = [
      { id: 'all', label: `すべて (${CONSTELLATIONS.length})` },
      { id: 'spring', label: '🌸 春' },
      { id: 'summer', label: '🌻 夏' },
      { id: 'autumn', label: '🍁 秋' },
      { id: 'winter', label: '❄️ 冬' },
      { id: 'south', label: '🌏 南天' },
    ];

    root.innerHTML = `
      <div class="cq-shell">
        <div class="cq-topbar">
          <div class="cq-brand">
            <button type="button" class="cq-btn cq-btn-ghost cq-btn-sm" data-action="go-title">🏠 タイトル</button>
            <div>
              <div class="cq-brand-title">🔭 24星座プラネタリウム図鑑</div>
              <div class="cq-brand-sub">タップまたは ←/→ キーで本物の星図を眺めよう</div>
            </div>
          </div>
          <button type="button" class="cq-btn cq-btn-primary cq-btn-sm" data-action="start-quiz">🚀 クイズに挑戦</button>
        </div>

        <div class="cq-enc-layout">
          <div class="cq-card" style="padding:12px;">
            <div class="cq-dome-wrap">
              <canvas class="cq-dome-canvas" data-role="canvas"></canvas>
              <div class="cq-dome-badge" data-role="enc-dome-badge">🔭 ${escapeHtml(cur.name)}（${escapeHtml(cur.latin)}）</div>
            </div>
            <div class="cq-dome-controls">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="cq-btn cq-btn-sm ${state.encShowLines ? 'cq-btn-primary' : 'cq-btn-ghost'}" data-action="enc-toggle-lines">
                  ✨ 星座線: ${state.encShowLines ? 'ON' : 'OFF'}
                </button>
                <button type="button" class="cq-btn cq-btn-sm ${state.encShowLabels ? 'cq-btn-sky' : 'cq-btn-ghost'}" data-action="enc-toggle-labels">
                  🏷️ 星の名前: ${state.encShowLabels ? 'ON' : 'OFF'}
                </button>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="cq-btn cq-btn-ghost cq-btn-sm" data-action="enc-prev">◀ まえ</button>
                <button type="button" class="cq-btn cq-btn-ghost cq-btn-sm" data-action="enc-next">つぎ ▶</button>
              </div>
            </div>
          </div>

          <div class="cq-right-col">
            <div class="cq-card" style="display:flex;flex-direction:column;gap:10px;" data-role="enc-detail">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <div>
                  <div style="font-size:20px;font-weight:900;color:#1e293b;">${escapeHtml(cur.name)}</div>
                  <div style="font-size:12px;font-weight:700;color:#64748b;">${escapeHtml(cur.kana)} / ${escapeHtml(cur.latin)}</div>
                </div>
                <span class="cq-season-badge" style="color:${season.color};background:${season.bg};border-color:${season.border};">
                  ${season.icon} ${escapeHtml(cur.seasonDetail)}
                </span>
              </div>
              <div class="cq-star-info">
                ✨ <strong>主な1等星・注目星：</strong>${escapeHtml(cur.brightest)}
              </div>
              <p class="cq-trivia-text">${escapeHtml(cur.trivia)}</p>
            </div>

            <div class="cq-card" style="display:flex;flex-direction:column;gap:10px;padding:12px;">
              <div class="cq-filter-bar">
                ${filters.map((f) => `
                  <button type="button" class="cq-filter-chip ${state.encSeason === f.id ? 'active' : ''}" data-action="enc-filter" data-season="${f.id}">
                    ${f.label}
                  </button>
                `).join('')}
              </div>
              <div class="cq-enc-grid">
                ${filtered.map((c) => {
                  const s = SEASON_META[c.season];
                  return `
                    <button type="button" class="cq-enc-card ${c.id === cur.id ? 'active' : ''}" data-enc-id="${escapeHtml(c.id)}">
                      <div class="cq-enc-card-name">${escapeHtml(c.name)}</div>
                      <div class="cq-enc-card-meta">${s.icon} ${s.label} ・ ${c.stars.length}星</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const canvas = root.querySelector('[data-role="canvas"]');
    renderer.attach(canvas);
  }

  function render() {
    if (destroyed) return;
    if (state.view === 'title') {
      renderTitle();
    } else if (state.view === 'quiz') {
      renderQuiz();
    } else if (state.view === 'result') {
      renderResult();
    } else if (state.view === 'encyclopedia') {
      renderEncyclopedia();
    }
  }

  // イベント委譲（クリック・タップ）
  function onRootClick(e) {
    const choiceBtn = e.target.closest('[data-choice-id]');
    if (choiceBtn) {
      submitAnswer(choiceBtn.getAttribute('data-choice-id'));
      return;
    }

    const encBtn = e.target.closest('[data-enc-id]');
    if (encBtn) {
      selectEncyclopediaItem(encBtn.getAttribute('data-enc-id'));
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');

    if (action === 'start-quiz') {
      startQuiz();
    } else if (action === 'open-enc') {
      openEncyclopedia();
    } else if (action === 'open-enc-id') {
      openEncyclopedia(actionEl.getAttribute('data-id'));
    } else if (action === 'go-title') {
      playSound('click');
      state.view = 'title';
      render();
    } else if (action === 'set-lines') {
      playSound('click');
      state.startWithLines = actionEl.getAttribute('data-val') === '1';
      root.querySelectorAll('[data-action="set-lines"]').forEach((b) => {
        b.classList.toggle('active', (b.getAttribute('data-val') === '1') === state.startWithLines);
      });
    } else if (action === 'hint') {
      useHint();
    } else if (action === 'next') {
      nextQuestion();
    } else if (action === 'copy-share') {
      handleCopyShare();
    } else if (action === 'enc-filter') {
      playSound('click');
      state.encSeason = actionEl.getAttribute('data-season');
      const filtered = getFilteredEncyclopedia();
      if (filtered.length > 0 && !filtered.some((c) => c.id === state.encSelectedId)) {
        state.encSelectedId = filtered[0].id;
      }
      render();
      const cur = CONSTELLATIONS.find((c) => c.id === state.encSelectedId) || CONSTELLATIONS[0];
      renderer.setConstellation(cur, {
        showLines: state.encShowLines,
        showLabels: state.encShowLabels,
        instant: false,
      });
    } else if (action === 'enc-toggle-lines') {
      playSound('click');
      state.encShowLines = !state.encShowLines;
      renderer.setOverlay({ lines: state.encShowLines });
      actionEl.textContent = `✨ 星座線: ${state.encShowLines ? 'ON' : 'OFF'}`;
      actionEl.classList.toggle('cq-btn-primary', state.encShowLines);
      actionEl.classList.toggle('cq-btn-ghost', !state.encShowLines);
    } else if (action === 'enc-toggle-labels') {
      playSound('click');
      state.encShowLabels = !state.encShowLabels;
      renderer.setOverlay({ labels: state.encShowLabels });
      actionEl.textContent = `🏷️ 星の名前: ${state.encShowLabels ? 'ON' : 'OFF'}`;
      actionEl.classList.toggle('cq-btn-sky', state.encShowLabels);
      actionEl.classList.toggle('cq-btn-ghost', !state.encShowLabels);
    } else if (action === 'enc-prev') {
      stepEncyclopedia(-1);
    } else if (action === 'enc-next') {
      stepEncyclopedia(1);
    }
  }

  // PCキーボード操作
  function onKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (state.view === 'quiz') {
      if (!state.answered) {
        if (e.key >= '1' && e.key <= '4') {
          const idx = Number(e.key) - 1;
          if (state.choices[idx]) {
            e.preventDefault();
            submitAnswer(state.choices[idx].id);
          }
        } else if (e.key === 'h' || e.key === 'H') {
          e.preventDefault();
          useHint();
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        nextQuestion();
      }
    } else if (state.view === 'encyclopedia') {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepEncyclopedia(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepEncyclopedia(1);
      }
    } else if (state.view === 'title' && e.key === 'Enter') {
      e.preventDefault();
      startQuiz();
    }
  }

  function onResize() {
    renderer.resize();
  }

  function tick(ts) {
    if (destroyed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;

    // タイトル画面ではライブ星図プレビューを5秒ごとに切り替え
    if (state.view === 'title') {
      state.previewTimer += dt;
      if (state.previewTimer >= 5.2) {
        state.previewTimer = 0;
        state.previewIdx = (state.previewIdx + 1) % PREVIEW_IDS.length;
        const nextC = CONSTELLATIONS.find((c) => c.id === PREVIEW_IDS[state.previewIdx]) || CONSTELLATIONS[0];
        renderer.setConstellation(nextC, { showLines: true, showLabels: true, instant: false });
        const badge = root.querySelector('[data-role="preview-badge"]');
        if (badge) badge.textContent = `✨ ${nextC.name}（${nextC.latin}）`;
      }
    }

    if (state.view === 'title' || state.view === 'quiz' || state.view === 'encyclopedia') {
      renderer.step(dt);
    }

    rafId = requestAnimationFrame(tick);
  }

  root.addEventListener('click', onRootClick);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);

  render();
  rafId = requestAnimationFrame(tick);

  return {
    destroy() {
      destroyed = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      root.removeEventListener('click', onRootClick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
      container.innerHTML = '';
    },
  };
}
