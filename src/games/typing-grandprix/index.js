/**
 * HackerGames アーケードゲーム
 * 25本目『タイピング・グランプリ』
 *
 * スピード入力でライバル車をぶち抜け！PC＆スマホ両対応の爽快タイピングレース
 * - 外部ライブラリ依存なし（Vanilla JS + Canvas 2D + Scoped CSS `tgp-`）
 * - 明るく爽やかな青空サーキットデザイン（Canvas 2Dリアルタイムレース演出）
 * - 選べる3コース：英単語 / ローマ字・おもしろ日本語（柔軟綴り対応）/ プログラミング＆マイクラ用語
 * - PC物理キーボード / スマホ画面QWERTY / スマホ・スピード4キーモード完全両対応
 * - 15語完走 or 60秒でゴール：着順・WPM・正確率・段位ランク・月間ハイスコア・Discord結果コピー
 */

export const meta = {
  id: 'typing-grandprix',
  title: 'タイピング・グランプリ',
  subtitle: 'スピード入力でライバル車をぶち抜け！PC＆スマホ両対応レース',
  category: 'arcade',
  grade: ['all'],
  playTime: 'short',
  tags: ['タイピング', 'レース', 'スピード', '人気'],
  controls: 'キーボード入力 / スマホ画面キー',
  accent: '#f97316',
  emoji: '🏎️',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

const STYLE_ID = 'tgp-styles';
const TARGET_WORDS = 15;
const TIME_LIMIT_SEC = 60;
const TRACK_LENGTH = 1500; // 15語 × 100m

/* =========================================================
 *  コース＆ワードデータ
 * ========================================================= */
const COURSES = [
  {
    id: 'english',
    name: '英単語コース',
    badge: 'ENGLISH',
    emoji: '📘',
    color: '#0ea5e9',
    desc: '中学生に身近な英単語45語！英語力とタイピングを同時にレベルアップ',
    mode: 'alpha',
    words: [
      { word: 'apple', label: 'apple', meaning: 'りんご' },
      { word: 'music', label: 'music', meaning: '音楽' },
      { word: 'dream', label: 'dream', meaning: '夢' },
      { word: 'school', label: 'school', meaning: '学校' },
      { word: 'rocket', label: 'rocket', meaning: 'ロケット' },
      { word: 'future', label: 'future', meaning: '未来' },
      { word: 'dragon', label: 'dragon', meaning: 'ドラゴン' },
      { word: 'planet', label: 'planet', meaning: '惑星' },
      { word: 'summer', label: 'summer', meaning: '夏' },
      { word: 'friend', label: 'friend', meaning: '友だち' },
      { word: 'soccer', label: 'soccer', meaning: 'サッカー' },
      { word: 'smile', label: 'smile', meaning: '笑顔' },
      { word: 'ocean', label: 'ocean', meaning: '海' },
      { word: 'forest', label: 'forest', meaning: '森' },
      { word: 'magic', label: 'magic', meaning: '魔法' },
      { word: 'power', label: 'power', meaning: '力・パワー' },
      { word: 'happy', label: 'happy', meaning: '幸せな' },
      { word: 'orange', label: 'orange', meaning: 'オレンジ' },
      { word: 'guitar', label: 'guitar', meaning: 'ギター' },
      { word: 'camera', label: 'camera', meaning: 'カメラ' },
      { word: 'island', label: 'island', meaning: '島' },
      { word: 'castle', label: 'castle', meaning: 'お城' },
      { word: 'hero', label: 'hero', meaning: 'ヒーロー' },
      { word: 'silver', label: 'silver', meaning: '銀色' },
      { word: 'golden', label: 'golden', meaning: '金色の' },
      { word: 'window', label: 'window', meaning: '窓' },
      { word: 'garden', label: 'garden', meaning: '庭' },
      { word: 'animal', label: 'animal', meaning: '動物' },
      { word: 'rabbit', label: 'rabbit', meaning: 'うさぎ' },
      { word: 'dolphin', label: 'dolphin', meaning: 'イルカ' },
      { word: 'rainbow', label: 'rainbow', meaning: '虹' },
      { word: 'energy', label: 'energy', meaning: 'エネルギー' },
      { word: 'ticket', label: 'ticket', meaning: 'チケット' },
      { word: 'travel', label: 'travel', meaning: '旅行' },
      { word: 'secret', label: 'secret', meaning: '秘密' },
      { word: 'winner', label: 'winner', meaning: '勝者' },
      { word: 'speed', label: 'speed', meaning: 'スピード' },
      { word: 'trophy', label: 'trophy', meaning: 'トロフィー' },
      { word: 'finish', label: 'finish', meaning: 'ゴール' },
      { word: 'coffee', label: 'coffee', meaning: 'コーヒー' },
      { word: 'lemon', label: 'lemon', meaning: 'レモン' },
      { word: 'cloud', label: 'cloud', meaning: '雲' },
      { word: 'river', label: 'river', meaning: '川' },
      { word: 'tennis', label: 'tennis', meaning: 'テニス' },
      { word: 'puzzle', label: 'puzzle', meaning: 'パズル' },
    ],
  },
  {
    id: 'romaji',
    name: 'ローマ字・おもしろ日本語',
    badge: 'ROMAJI',
    emoji: '🍣',
    color: '#f97316',
    desc: 'すし・らーめん・ぷろぐらみんぐ！si/shi や tu/tsu にも柔軟対応',
    mode: 'romaji',
    words: [
      { kana: 'すし', label: 'すし', meaning: '回転ずし大好き！' },
      { kana: 'らーめん', label: 'らーめん', meaning: 'あつあつ一杯' },
      { kana: 'ぷろぐらみんぐ', label: 'ぷろぐらみんぐ', meaning: 'コードで世界を作る' },
      { kana: 'なつやすみ', label: 'なつやすみ', meaning: 'ワクワクの長期休み' },
      { kana: 'すまほ', label: 'すまほ', meaning: '手のひらの相棒' },
      { kana: 'げーむ', label: 'げーむ', meaning: '最高に楽しい時間' },
      { kana: 'たこやき', label: 'たこやき', meaning: '外カリ中トロ' },
      { kana: 'おにぎり', label: 'おにぎり', meaning: '具はツナマヨ？鮭？' },
      { kana: 'かれーらいす', label: 'かれーらいす', meaning: '給食の人気No.1' },
      { kana: 'しゅくだい', label: 'しゅくだい', meaning: '早めに終わらせよう' },
      { kana: 'ほうかご', label: 'ほうかご', meaning: 'チャイムが鳴ったら！' },
      { kana: 'たいいくさい', label: 'たいいくさい', meaning: '全力リレー勝負' },
      { kana: 'ぶんかさい', label: 'ぶんかさい', meaning: 'クラスみんなで準備' },
      { kana: 'ともだち', label: 'ともだち', meaning: 'かけがえのない仲間' },
      { kana: 'からあげ', label: 'からあげ', meaning: 'ジューシーで最高' },
      { kana: 'あいすくりーむ', label: 'あいすくりーむ', meaning: 'ひんやり甘いご褒美' },
      { kana: 'ぱんけーき', label: 'ぱんけーき', meaning: 'ふわふわスイーツ' },
      { kana: 'めろんぱん', label: 'めろんぱん', meaning: 'サクサクのクッキー生地' },
      { kana: 'しんかんせん', label: 'しんかんせん', meaning: '時速300kmの弾丸' },
      { kana: 'うちゅうじん', label: 'うちゅうじん', meaning: '宇宙のどこかにいるかも' },
      { kana: 'にんじゃ', label: 'にんじゃ', meaning: 'しゅりけんシュッ！' },
      { kana: 'さむらい', label: 'さむらい', meaning: '武士道のこころ' },
      { kana: 'どらごん', label: 'どらごん', meaning: '伝説の炎の竜' },
      { kana: 'ちーずばーがー', label: 'ちーずばーがー', meaning: 'とろ〜りチーズ' },
      { kana: 'まっちゃ', label: 'まっちゃ', meaning: '香り豊かな和の味' },
      { kana: 'ちょこれーと', label: 'ちょこれーと', meaning: '勉強の合間の糖分' },
      { kana: 'かぶとむし', label: 'かぶとむし', meaning: '森の王者' },
      { kana: 'ひまわり', label: 'ひまわり', meaning: '太陽に向かって咲く花' },
      { kana: 'はなびたいかい', label: 'はなびたいかい', meaning: '夜空にドーン！' },
      { kana: 'さっかー', label: 'さっかー', meaning: 'ゴールを決めろ！' },
      { kana: 'やきゅう', label: 'やきゅう', meaning: 'ホームランを狙え' },
      { kana: 'ばすけっと', label: 'ばすけっと', meaning: 'スリーポイントシュート' },
      { kana: 'たいぴんぐ', label: 'たいぴんぐ', meaning: '爆速キー入力！' },
      { kana: 'ぐらんぷり', label: 'ぐらんぷり', meaning: '頂点を決める大レース' },
      { kana: 'ちゃんぴおん', label: 'ちゃんぴおん', meaning: '栄光の1位を目指せ' },
      { kana: 'てんぷら', label: 'てんぷら', meaning: 'サクッと揚げたて' },
      { kana: 'やきそば', label: 'やきそば', meaning: 'お祭りの定番グルメ' },
      { kana: 'すいぞくかん', label: 'すいぞくかん', meaning: 'イルカショーを見よう' },
      { kana: 'ゆうえんち', label: 'ゆうえんち', meaning: 'ジェットコースター！' },
      { kana: 'たいふう', label: 'たいふう', meaning: '風と雨に気をつけて' },
    ],
  },
  {
    id: 'tech',
    name: 'プログラミング＆マイクラ',
    badge: 'CODE & MC',
    emoji: '⛏️',
    color: '#10b981',
    desc: 'function・python・diamond・creeper！人気IT＆マイクラ用語45語',
    mode: 'alpha',
    words: [
      { word: 'function', label: 'function', meaning: '関数を定義する命令' },
      { word: 'return', label: 'return', meaning: '結果を返す命令' },
      { word: 'python', label: 'python', meaning: 'AIでも大人気の言語' },
      { word: 'diamond', label: 'diamond', meaning: 'マイクラ最強クラスの鉱石' },
      { word: 'obsidian', label: 'obsidian', meaning: 'ネザーゲートを作る黒曜石' },
      { word: 'command', label: 'command', meaning: 'コマンドブロックで魔法！' },
      { word: 'creeper', label: 'creeper', meaning: 'シュー…ドカン！に注意' },
      { word: 'portal', label: 'portal', meaning: '異世界へつながるゲート' },
      { word: 'emerald', label: 'emerald', meaning: '村人との取引に使う宝石' },
      { word: 'redstone', label: 'redstone', meaning: '電気回路を作る赤い粉' },
      { word: 'pickaxe', label: 'pickaxe', meaning: '鉱石を掘るツルハシ' },
      { word: 'enderman', label: 'enderman', meaning: '目を合わせちゃダメ！' },
      { word: 'nether', label: 'nether', meaning: '溶岩あふれる危険な世界' },
      { word: 'villager', label: 'villager', meaning: '取引してくれる村人' },
      { word: 'zombie', label: 'zombie', meaning: '夜に現れる定番モンスター' },
      { word: 'skeleton', label: 'skeleton', meaning: '弓矢で狙ってくる骨' },
      { word: 'crafting', label: 'crafting', meaning: 'アイテムを作るクラフト' },
      { word: 'furnace', label: 'furnace', meaning: '鉄や肉を焼くかまど' },
      { word: 'elytra', label: 'elytra', meaning: '大空を滑空する翼' },
      { word: 'beacon', label: 'beacon', meaning: '空へ光を放つビーコン' },
      { word: 'enchant', label: 'enchant', meaning: '装備に特殊能力を付与' },
      { word: 'warden', label: 'warden', meaning: '音に反応する最強ボス' },
      { word: 'torch', label: 'torch', meaning: '暗闇を照らすたいまつ' },
      { word: 'const', label: 'const', meaning: '変わらない値を入れる箱' },
      { word: 'array', label: 'array', meaning: 'データを並べる配列' },
      { word: 'object', label: 'object', meaning: '名前と値のセット' },
      { word: 'string', label: 'string', meaning: '文字のデータ（文字列）' },
      { word: 'number', label: 'number', meaning: '数値データ' },
      { word: 'boolean', label: 'boolean', meaning: 'trueかfalseの真偽値' },
      { word: 'canvas', label: 'canvas', meaning: 'ゲーム画面を描くキャンバス' },
      { word: 'script', label: 'script', meaning: 'プログラムの台本' },
      { word: 'button', label: 'button', meaning: '押すと動くボタン' },
      { word: 'server', label: 'server', meaning: 'みんなをつなぐサーバー' },
      { word: 'coding', label: 'coding', meaning: 'プログラムを書くこと' },
      { word: 'debug', label: 'debug', meaning: 'バグを見つけて直す作業' },
      { word: 'github', label: 'github', meaning: 'コードを共有する広場' },
      { word: 'import', label: 'import', meaning: '外部の機能を読み込む' },
      { word: 'export', label: 'export', meaning: '機能を外部へ公開する' },
      { word: 'browser', label: 'browser', meaning: 'Webを見るブラウザ' },
      { word: 'pixel', label: 'pixel', meaning: '画面を作る小さな点' },
      { word: 'sprite', label: 'sprite', meaning: 'ゲームのキャラ画像' },
      { word: 'render', label: 'render', meaning: '画面に描画すること' },
      { word: 'biome', label: 'biome', meaning: '砂漠や雪原などの地形' },
      { word: 'shulker', label: 'shulker', meaning: '便利な収納ボックスの素' },
      { word: 'logic', label: 'logic', meaning: '筋道を立てて考える力' },
    ],
  },
];

/* =========================================================
 *  柔軟ローマ字入力エンジン（si/shi, ti/chi, tu/tsu, hu/fu, nn/n, っ 対応）
 * ========================================================= */
const KANA_MAP = {
  // 2文字拗音・外来音
  きゃ: ['kya'], きゅ: ['kyu'], きょ: ['kyo'],
  しゃ: ['sha', 'sya'], しゅ: ['shu', 'syu'], しょ: ['sho', 'syo'],
  ちゃ: ['cha', 'tya', 'cya'], ちゅ: ['chu', 'tyu', 'cyu'], ちょ: ['cho', 'tyo', 'cyo'],
  にゃ: ['nya'], にゅ: ['nyu'], にょ: ['nyo'],
  ひゃ: ['hya'], ひゅ: ['hyu'], ひょ: ['hyo'],
  みゃ: ['mya'], みゅ: ['myu'], みょ: ['myo'],
  りゃ: ['rya'], りゅ: ['ryu'], りょ: ['ryo'],
  ぎゃ: ['gya'], ぎゅ: ['gyu'], ぎょ: ['gyo'],
  じゃ: ['ja', 'zya', 'jya'], じゅ: ['ju', 'zyu', 'jyu'], じょ: ['jo', 'zyo', 'jyo'],
  びゃ: ['bya'], びゅ: ['byu'], びょ: ['byo'],
  ぴゃ: ['pya'], ぴゅ: ['pyu'], ぴょ: ['pyo'],
  てぃ: ['thi', 'ti'], でぃ: ['dhi', 'di'],
  ふぁ: ['fa', 'fua'], ふぃ: ['fi', 'fui'], ふぇ: ['fe', 'fue'], ふぉ: ['fo', 'fuo'],
  うぃ: ['wi', 'whi'], うぇ: ['we', 'whe'], うぉ: ['wo', 'who'],
  ちぇ: ['che', 'tye'], しぇ: ['she', 'sye'], じぇ: ['je', 'zye'],

  // 1文字ひらがな
  あ: ['a'], い: ['i'], う: ['u'], え: ['e'], お: ['o'],
  か: ['ka', 'ca'], き: ['ki'], く: ['ku', 'cu', 'qu'], け: ['ke'], こ: ['ko', 'co'],
  さ: ['sa'], し: ['shi', 'si', 'ci'], す: ['su'], せ: ['se', 'ce'], そ: ['so'],
  た: ['ta'], ち: ['chi', 'ti'], つ: ['tsu', 'tu'], て: ['te'], と: ['to'],
  な: ['na'], に: ['ni'], ぬ: ['nu'], ね: ['ne'], の: ['no'],
  は: ['ha'], ひ: ['hi'], ふ: ['fu', 'hu'], へ: ['he'], ほ: ['ho'],
  ま: ['ma'], み: ['mi'], む: ['mu'], め: ['me'], も: ['mo'],
  や: ['ya'], ゆ: ['yu'], よ: ['yo'],
  ら: ['ra'], り: ['ri'], る: ['ru'], れ: ['re'], ろ: ['ro'],
  わ: ['wa'], を: ['wo'],
  が: ['ga'], ぎ: ['gi'], ぐ: ['gu'], げ: ['ge'], ご: ['go'],
  ざ: ['za'], じ: ['ji', 'zi'], ず: ['zu'], ぜ: ['ze'], ぞ: ['zo'],
  だ: ['da'], ぢ: ['di', 'ji'], づ: ['du', 'zu'], で: ['de'], ど: ['do'],
  ば: ['ba'], び: ['bi'], ぶ: ['bu'], べ: ['be'], ぼ: ['bo'],
  ぱ: ['pa'], ぴ: ['pi'], ぷ: ['pu'], ぺ: ['pe'], ぽ: ['po'],
  ぁ: ['xa', 'la'], ぃ: ['xi', 'li'], ぅ: ['xu', 'lu'], ぇ: ['xe', 'le'], ぉ: ['xo', 'lo'],
  ゃ: ['xya', 'lya'], ゅ: ['xyu', 'lyu'], ょ: ['xyo', 'lyo'],
  っ: ['xtu', 'ltu', 'xtsu', 'ltsu'],
  ん: ['nn', 'xn'],
  'ー': ['-'],
};

const VOWELS_OR_NY = new Set(['a', 'i', 'u', 'e', 'o', 'n', 'y']);

/**
 * 単語アイテムからチャンク配列を生成
 * 各チャンク: { candidates: string[], isN?: boolean }
 */
function buildWordChunks(item, courseMode) {
  if (courseMode === 'alpha') {
    return item.word.split('').map((ch) => ({
      candidates: [ch.toLowerCase()],
      isN: false,
    }));
  }

  // ローマ字モード：ひらがな文字列をチャンク化
  const str = item.kana;
  const rawTokens = [];
  let i = 0;
  while (i < str.length) {
    if (i + 1 < str.length && KANA_MAP[str.slice(i, i + 2)]) {
      rawTokens.push(str.slice(i, i + 2));
      i += 2;
    } else {
      rawTokens.push(str[i]);
      i += 1;
    }
  }

  const chunks = [];
  for (let idx = 0; idx < rawTokens.length; idx++) {
    const tok = rawTokens[idx];
    if (tok === 'っ' && idx + 1 < rawTokens.length) {
      const nextTok = rawTokens[idx + 1];
      const nextCands = KANA_MAP[nextTok] || [nextTok];
      const merged = [];
      for (const c of nextCands) {
        const first = c[0];
        if (first && !'aiueo-'.includes(first)) {
          merged.push(first + c);
        }
      }
      // 明示的な xtu / ltu も許容
      for (const base of ['xtu', 'ltu']) {
        merged.push(base + nextCands[0]);
      }
      chunks.push({
        candidates: merged.length > 0 ? merged : ['xtu'],
        isN: false,
      });
      idx++; // 次のトークンを消費済み
    } else if (tok === 'ん') {
      chunks.push({
        candidates: ['nn', 'xn'],
        isN: true,
      });
    } else {
      chunks.push({
        candidates: KANA_MAP[tok] ? [...KANA_MAP[tok]] : [tok],
        isN: false,
      });
    }
  }
  return chunks;
}

/**
 * 配列をフィッシャー・イェーツでシャッフル
 */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* =========================================================
 *  ライバル車設定（3台）
 * ========================================================= */
const RIVAL_SPECS = [
  {
    id: 'rival-green',
    name: 'グリーン号',
    color: '#16a34a',
    stripe: '#bbf7d0',
    lane: 0,
    baseSpeed: 29, // m/s (~52sで1500m)
    waveAmp: 4.5,
    waveFreq: 0.7,
    phase: 0.4,
  },
  {
    id: 'rival-yellow',
    name: 'サンダー号',
    color: '#eab308',
    stripe: '#fef9c3',
    lane: 1,
    baseSpeed: 42, // m/s (~36sで1500m)
    waveAmp: 6.5,
    waveFreq: 0.95,
    phase: 1.9,
  },
  {
    id: 'rival-blue',
    name: 'ブルーアロー',
    color: '#2563eb',
    stripe: '#bfdbfe',
    lane: 3,
    baseSpeed: 57, // m/s (~26sで1500m)
    waveAmp: 8.5,
    waveFreq: 1.15,
    phase: 3.1,
  },
];

const QWERTY_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '-'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const ALPHA_POOL = 'abcdefghijklmnopqrstuvwxyz'.split('');

/* =========================================================
 *  スタイル定義（プレフィックス `tgp-`・明るく爽やかポップデザイン）
 * ========================================================= */
function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .tgp-root {
      position: relative;
      width: 100%;
      min-height: 100%;
      box-sizing: border-box;
      font-family: 'Hiragino Maru Gothic ProN', 'Yu Gothic UI', 'Meiryo', system-ui, -apple-system, sans-serif;
      color: #0f172a;
      background: linear-gradient(180deg, #dff4ff 0%, #f4fbff 42%, #fff7ed 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10px 12px 16px;
      user-select: none;
      -webkit-user-select: none;
      overflow-x: hidden;
    }
    .tgp-root *, .tgp-root *::before, .tgp-root *::after {
      box-sizing: border-box;
    }

    .tgp-shell {
      width: 100%;
      max-width: 820px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    /* ヘッダーバー */
    .tgp-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 16px;
      padding: 8px 14px;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
      flex-wrap: wrap;
    }
    .tgp-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 900;
      font-size: 1.05rem;
      color: #0f172a;
      letter-spacing: 0.02em;
    }
    .tgp-brand-emoji {
      font-size: 1.35rem;
      line-height: 1;
    }
    .tgp-brand-sub {
      font-size: 0.72rem;
      font-weight: 800;
      color: #fff;
      background: linear-gradient(135deg, #f97316, #fb923c);
      padding: 2px 8px;
      border-radius: 999px;
    }
    .tgp-top-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .tgp-best-pill {
      font-size: 0.78rem;
      font-weight: 800;
      color: #c2410c;
      background: #ffedd5;
      border: 1.5px solid #fdba74;
      padding: 4px 10px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .tgp-btn-sm {
      border: 2px solid #cbd5e1;
      background: #f8fafc;
      color: #334155;
      font-weight: 800;
      font-size: 0.78rem;
      padding: 5px 10px;
      border-radius: 10px;
      cursor: pointer;
      transition: transform 0.1s ease, background 0.15s ease;
    }
    .tgp-btn-sm:hover {
      background: #e2e8f0;
    }
    .tgp-btn-sm:active {
      transform: scale(0.95);
    }

    /* スタート画面（コース選択） */
    .tgp-start-card {
      background: #ffffff;
      border: 2px solid #bae6fd;
      border-radius: 22px;
      padding: 20px 18px;
      box-shadow: 0 10px 26px rgba(14, 165, 233, 0.12);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .tgp-hero {
      text-align: center;
      padding: 12px 10px;
      background: linear-gradient(135deg, #e0f2fe 0%, #fef9c3 55%, #ffedd5 100%);
      border-radius: 16px;
      border: 2px solid #fde68a;
    }
    .tgp-hero-title {
      font-size: clamp(1.35rem, 3.6vw, 1.9rem);
      font-weight: 900;
      color: #0f172a;
      margin: 0 0 6px;
    }
    .tgp-hero-desc {
      font-size: 0.9rem;
      color: #334155;
      font-weight: 700;
      margin: 0;
      line-height: 1.5;
    }
    .tgp-rules-row {
      display: flex;
      justify-content: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 10px;
    }
    .tgp-rule-chip {
      background: rgba(255, 255, 255, 0.9);
      border: 1.5px solid #cbd5e1;
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 0.78rem;
      font-weight: 800;
      color: #1e293b;
    }

    .tgp-section-label {
      font-size: 0.88rem;
      font-weight: 900;
      color: #334155;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .tgp-course-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    @media (max-width: 680px) {
      .tgp-course-grid {
        grid-template-columns: 1fr;
      }
    }
    .tgp-course-card {
      position: relative;
      text-align: left;
      background: #f8fafc;
      border: 2.5px solid #cbd5e1;
      border-radius: 16px;
      padding: 14px 12px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: transform 0.14s ease, border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }
    .tgp-course-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08);
    }
    .tgp-course-card.tgp-selected {
      background: #fff7ed;
      border-color: #f97316;
      box-shadow: 0 6px 18px rgba(249, 115, 22, 0.22);
    }
    .tgp-course-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .tgp-course-emoji {
      font-size: 1.6rem;
      line-height: 1;
    }
    .tgp-course-badge {
      font-size: 0.68rem;
      font-weight: 900;
      color: #fff;
      padding: 2px 8px;
      border-radius: 999px;
      letter-spacing: 0.04em;
    }
    .tgp-course-name {
      font-size: 0.98rem;
      font-weight: 900;
      color: #0f172a;
    }
    .tgp-course-desc {
      font-size: 0.78rem;
      font-weight: 600;
      color: #475569;
      line-height: 1.45;
    }

    .tgp-start-footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .tgp-mode-selector {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .tgp-mode-btn {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-weight: 800;
      font-size: 0.8rem;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.14s ease;
    }
    .tgp-mode-btn.tgp-active {
      background: #0ea5e9;
      border-color: #0284c7;
      color: #ffffff;
      box-shadow: 0 3px 10px rgba(14, 165, 233, 0.28);
    }

    .tgp-start-btn {
      width: 100%;
      max-width: 340px;
      border: none;
      background: linear-gradient(135deg, #f97316 0%, #ef4444 100%);
      color: #ffffff;
      font-size: 1.15rem;
      font-weight: 900;
      padding: 14px 24px;
      border-radius: 16px;
      cursor: pointer;
      box-shadow: 0 6px 0 #c2410c, 0 10px 20px rgba(239, 68, 68, 0.28);
      transition: transform 0.1s ease, box-shadow 0.1s ease;
      letter-spacing: 0.04em;
    }
    .tgp-start-btn:hover {
      filter: brightness(1.05);
    }
    .tgp-start-btn:active {
      transform: translateY(4px);
      box-shadow: 0 2px 0 #c2410c, 0 4px 10px rgba(239, 68, 68, 0.22);
    }

    /* レース画面 */
    .tgp-race-stage {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    /* HUD */
    .tgp-hud {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }
    .tgp-hud-box {
      background: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 6px 8px;
      text-align: center;
      box-shadow: 0 3px 8px rgba(15, 23, 42, 0.05);
    }
    .tgp-hud-label {
      font-size: 0.68rem;
      font-weight: 800;
      color: #64748b;
      letter-spacing: 0.04em;
    }
    .tgp-hud-val {
      font-size: 1.12rem;
      font-weight: 900;
      color: #0f172a;
      line-height: 1.2;
    }
    .tgp-hud-val.tgp-rank-1 { color: #ea580c; }
    .tgp-hud-val.tgp-warn { color: #dc2626; }

    /* Canvas ラッパー */
    .tgp-canvas-wrap {
      position: relative;
      width: 100%;
      height: 205px;
      background: #7dd3fc;
      border: 3px solid #ffffff;
      border-radius: 18px;
      overflow: hidden;
      box-shadow: 0 8px 22px rgba(14, 165, 233, 0.2);
    }
    @media (max-width: 600px) {
      .tgp-canvas-wrap {
        height: 168px;
      }
    }
    .tgp-canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
    .tgp-turbo-banner {
      position: absolute;
      top: 10px;
      right: 12px;
      background: linear-gradient(135deg, #f97316, #facc15);
      color: #ffffff;
      font-weight: 900;
      font-size: 0.85rem;
      padding: 4px 12px;
      border-radius: 999px;
      box-shadow: 0 4px 12px rgba(249, 115, 22, 0.45);
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
      opacity: 0;
      transform: scale(0.8);
      transition: opacity 0.15s ease, transform 0.15s ease;
      pointer-events: none;
    }
    .tgp-turbo-banner.tgp-show {
      opacity: 1;
      transform: scale(1);
    }

    /* タイピングお題カード */
    .tgp-word-card {
      position: relative;
      background: #ffffff;
      border: 3px solid #38bdf8;
      border-radius: 18px;
      padding: 12px 16px 14px;
      text-align: center;
      box-shadow: 0 6px 18px rgba(14, 165, 233, 0.12);
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .tgp-word-card.tgp-turbo-glow {
      border-color: #f97316;
      background: #fff7ed;
    }
    .tgp-word-card.tgp-shake {
      border-color: #ef4444;
      background: #fef2f2;
      animation: tgp-shake-anim 0.22s ease;
    }
    @keyframes tgp-shake-anim {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-7px); }
      50% { transform: translateX(7px); }
      75% { transform: translateX(-4px); }
    }

    .tgp-word-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 4px;
      font-size: 0.78rem;
      font-weight: 800;
      color: #64748b;
    }
    .tgp-combo-badge {
      background: #fef3c7;
      color: #b45309;
      border: 1.5px solid #fcd34d;
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 900;
    }
    .tgp-word-main {
      font-size: clamp(1.35rem, 4vw, 1.9rem);
      font-weight: 900;
      color: #0f172a;
      line-height: 1.2;
      margin-bottom: 2px;
    }
    .tgp-word-meaning {
      font-size: 0.82rem;
      font-weight: 700;
      color: #64748b;
      margin-bottom: 8px;
      min-height: 1.2em;
    }
    .tgp-romaji-line {
      display: inline-flex;
      flex-wrap: wrap;
      justify-content: center;
      align-items: baseline;
      gap: 2px;
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: clamp(1.35rem, 4.4vw, 2.05rem);
      font-weight: 900;
      letter-spacing: 0.06em;
      padding: 6px 14px;
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      min-height: 52px;
    }
    .tgp-ch-done {
      color: #10b981;
    }
    .tgp-ch-next {
      color: #ffffff;
      background: linear-gradient(135deg, #f97316, #fb923c);
      padding: 0 7px;
      margin: 0 2px;
      border-radius: 8px;
      box-shadow: 0 3px 0 #c2410c;
      transform: translateY(-2px);
      display: inline-block;
    }
    .tgp-ch-rest {
      color: #94a3b8;
    }

    /* 入力モード切替バー */
    .tgp-input-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .tgp-input-hint {
      font-size: 0.76rem;
      font-weight: 700;
      color: #475569;
    }
    .tgp-mode-pills {
      display: flex;
      gap: 5px;
      flex-wrap: wrap;
    }
    .tgp-pill {
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-size: 0.74rem;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.12s ease;
    }
    .tgp-pill.tgp-active {
      background: #0ea5e9;
      border-color: #0284c7;
      color: #ffffff;
    }

    /* 画面QWERTYキーボード */
    .tgp-qwerty {
      background: #e0f2fe;
      border: 2px solid #bae6fd;
      border-radius: 16px;
      padding: 8px 6px 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      touch-action: manipulation;
    }
    .tgp-qwerty-row {
      display: flex;
      justify-content: center;
      gap: 4px;
    }
    .tgp-key {
      flex: 1;
      max-width: 58px;
      min-width: 26px;
      height: 46px;
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-family: 'SFMono-Regular', Consolas, monospace;
      font-size: 1.1rem;
      font-weight: 900;
      border-radius: 10px;
      cursor: pointer;
      box-shadow: 0 3px 0 #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      touch-action: manipulation;
      transition: transform 0.06s ease, background 0.08s ease;
    }
    .tgp-key:active, .tgp-key.tgp-pressed {
      transform: translateY(2px);
      box-shadow: 0 1px 0 #cbd5e1;
      background: #e2e8f0;
    }
    .tgp-key.tgp-target {
      background: linear-gradient(180deg, #ffedd5 0%, #fed7aa 100%);
      border-color: #f97316;
      color: #9a3412;
      box-shadow: 0 3px 0 #ea580c;
    }

    /* スマホ・スピード4キーモード */
    .tgp-speed4 {
      background: linear-gradient(135deg, #e0f2fe 0%, #fef9c3 100%);
      border: 2px solid #7dd3fc;
      border-radius: 16px;
      padding: 10px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      touch-action: manipulation;
    }
    @media (max-width: 440px) {
      .tgp-speed4 {
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }
    }
    .tgp-s4-btn {
      height: 68px;
      border: 3px solid #38bdf8;
      background: #ffffff;
      color: #0f172a;
      font-family: 'SFMono-Regular', Consolas, monospace;
      font-size: 1.85rem;
      font-weight: 900;
      border-radius: 16px;
      cursor: pointer;
      box-shadow: 0 5px 0 #0284c7;
      display: flex;
      align-items: center;
      justify-content: center;
      touch-action: manipulation;
      transition: transform 0.06s ease, background 0.1s ease;
    }
    .tgp-s4-btn:active {
      transform: translateY(3px);
      box-shadow: 0 2px 0 #0284c7;
      background: #e0f2fe;
    }
    .tgp-s4-btn.tgp-s4-wrong {
      border-color: #ef4444;
      background: #fee2e2;
      color: #b91c1c;
      box-shadow: 0 5px 0 #dc2626;
    }

    /* リザルト画面 */
    .tgp-result-card {
      background: #ffffff;
      border: 3px solid #fdba74;
      border-radius: 22px;
      padding: 20px 18px;
      box-shadow: 0 12px 28px rgba(249, 115, 22, 0.16);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      text-align: center;
    }
    .tgp-result-head {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .tgp-place-badge {
      font-size: 2rem;
      font-weight: 900;
      color: #ea580c;
      line-height: 1.1;
    }
    .tgp-rank-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 1.05rem;
      font-weight: 900;
      color: #ffffff;
      padding: 5px 16px;
      border-radius: 999px;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.15);
    }
    .tgp-rank-S { background: linear-gradient(135deg, #f59e0b, #ef4444); }
    .tgp-rank-A { background: linear-gradient(135deg, #0ea5e9, #2563eb); }
    .tgp-rank-B { background: linear-gradient(135deg, #10b981, #059669); }
    .tgp-rank-C { background: linear-gradient(135deg, #64748b, #475569); }

    .tgp-new-record {
      background: linear-gradient(135deg, #facc15, #f97316);
      color: #ffffff;
      font-size: 0.8rem;
      font-weight: 900;
      padding: 3px 12px;
      border-radius: 999px;
      animation: tgp-pop 0.45s ease;
    }
    @keyframes tgp-pop {
      0% { transform: scale(0.6); }
      70% { transform: scale(1.1); }
      100% { transform: scale(1); }
    }

    .tgp-score-big {
      font-size: 2.3rem;
      font-weight: 900;
      color: #0f172a;
      line-height: 1.1;
    }
    .tgp-score-sub {
      font-size: 0.78rem;
      font-weight: 800;
      color: #64748b;
    }

    .tgp-stats-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }
    @media (max-width: 560px) {
      .tgp-stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    .tgp-stat-item {
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-radius: 14px;
      padding: 10px 8px;
    }
    .tgp-stat-k {
      font-size: 0.72rem;
      font-weight: 800;
      color: #64748b;
    }
    .tgp-stat-v {
      font-size: 1.2rem;
      font-weight: 900;
      color: #0f172a;
      margin-top: 2px;
    }

    .tgp-result-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      justify-content: center;
      width: 100%;
      margin-top: 4px;
    }
    .tgp-btn-primary {
      border: none;
      background: linear-gradient(135deg, #f97316, #ef4444);
      color: #ffffff;
      font-weight: 900;
      font-size: 0.96rem;
      padding: 12px 22px;
      border-radius: 14px;
      cursor: pointer;
      box-shadow: 0 4px 0 #c2410c;
      transition: transform 0.1s ease;
    }
    .tgp-btn-primary:active { transform: translateY(3px); box-shadow: 0 1px 0 #c2410c; }

    .tgp-btn-share {
      border: none;
      background: linear-gradient(135deg, #5865f2, #4f46e5);
      color: #ffffff;
      font-weight: 900;
      font-size: 0.94rem;
      padding: 12px 18px;
      border-radius: 14px;
      cursor: pointer;
      box-shadow: 0 4px 0 #3730a3;
      transition: transform 0.1s ease;
    }
    .tgp-btn-share:active { transform: translateY(3px); box-shadow: 0 1px 0 #3730a3; }

    .tgp-btn-secondary {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-weight: 800;
      font-size: 0.9rem;
      padding: 10px 16px;
      border-radius: 14px;
      cursor: pointer;
    }
    .tgp-btn-secondary:hover { background: #f1f5f9; }
  `;
  document.head.appendChild(style);
}

/* =========================================================
 *  Canvas 2D 青空サーキット・レンダラー
 * ========================================================= */
function drawRoundedRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

function drawRaceCar(c, x, y, scale, bodyColor, stripeColor, isPlayer, turboAmount, wheelPhase, label) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);

  // ターボ炎
  if (turboAmount > 0.05) {
    const flameLen = (18 + Math.random() * 14) * turboAmount;
    const grad = c.createLinearGradient(-28, 0, -28 - flameLen, 0);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.45, '#f97316');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(-26, -6);
    c.lineTo(-26 - flameLen, 0);
    c.lineTo(-26, 6);
    c.closePath();
    c.fill();
  }

  // 影
  c.fillStyle = 'rgba(15, 23, 42, 0.28)';
  c.beginPath();
  c.ellipse(0, 11, 29, 7, 0, 0, Math.PI * 2);
  c.fill();

  // タイヤ（前後4輪の上下見えている表現）
  c.fillStyle = '#1e293b';
  drawRoundedRect(c, -22, -13, 12, 6, 2);
  c.fill();
  drawRoundedRect(c, 11, -12, 11, 5, 2);
  c.fill();
  drawRoundedRect(c, -22, 7, 12, 6, 2);
  c.fill();
  drawRoundedRect(c, 11, 7, 11, 5, 2);
  c.fill();

  // リアウイング
  c.fillStyle = '#0f172a';
  drawRoundedRect(c, -29, -11, 7, 22, 2);
  c.fill();
  c.fillStyle = stripeColor;
  c.fillRect(-27, -9, 3, 18);

  // メインボディ
  c.fillStyle = bodyColor;
  c.beginPath();
  c.moveTo(-24, -9);
  c.lineTo(10, -9);
  c.quadraticCurveTo(28, -6, 30, 0);
  c.quadraticCurveTo(28, 6, 10, 9);
  c.lineTo(-24, 9);
  c.closePath();
  c.fill();

  // センターストライプ
  c.fillStyle = stripeColor;
  c.fillRect(-22, -2.2, 46, 4.4);

  // コックピット＆ヘルメット
  c.fillStyle = '#0f172a';
  c.beginPath();
  c.ellipse(-2, 0, 10, 5.5, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = isPlayer ? '#ffffff' : '#e2e8f0';
  c.beginPath();
  c.arc(-3, 0, 4.2, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#38bdf8';
  c.fillRect(-1, -2.5, 3, 5);

  // フロントノーズのハイライト
  c.fillStyle = 'rgba(255,255,255,0.45)';
  c.beginPath();
  c.ellipse(16, -3, 7, 2, 0.15, 0, Math.PI * 2);
  c.fill();

  // 自車マーカー（YOU）
  if (isPlayer) {
    c.fillStyle = '#f97316';
    drawRoundedRect(c, -16, -26, 32, 12, 6);
    c.fill();
    c.fillStyle = '#ffffff';
    c.font = 'bold 8.5px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('YOU', 0, -20);
  } else if (label) {
    c.fillStyle = 'rgba(15, 23, 42, 0.65)';
    c.font = 'bold 8px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, 0, -17);
  }

  // ホイール回転スパーク風アクセント
  const sparkle = Math.sin(wheelPhase) > 0 ? 1 : 0.4;
  c.fillStyle = `rgba(255,255,255,${sparkle * 0.4})`;
  c.fillRect(-18, -11, 3, 2);
  c.fillRect(15, -10, 3, 2);

  c.restore();
}

/* =========================================================
 *  ゲーム本体 mount
 * ========================================================= */
export function mount(container, ctx = {}) {
  injectStyles();

  let destroyed = false;
  let rafId = null;
  const timers = new Set();

  function addTimer(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!destroyed) fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function clearAllTimers() {
    for (const id of timers) clearTimeout(id);
    timers.clear();
  }

  // デバイス初期入力モード判定
  const isTouchDevice =
    ctx.input?.getMode?.() === 'touch' ||
    (typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)')?.matches || 'ontouchstart' in window));

  // ゲーム状態
  let phase = 'start'; // 'start' | 'countdown' | 'racing' | 'result'
  let selectedCourseId = 'english';
  let inputMode = isTouchDevice ? 'qwerty' : 'pc'; // 'pc' | 'qwerty' | 'speed4'

  // レース進行データ
  let wordQueue = [];
  let wordIndex = 0;
  let currentWord = null;
  let chunks = [];
  let chunkIndex = 0;
  let chunkBuffer = '';
  let typedHistory = []; // 完了済みチャンクの実際に入力した文字列

  let countdownVal = 3;
  let raceStartTime = 0;
  let elapsedSec = 0;
  let correctChars = 0;
  let totalInputs = 0;
  let combo = 0;
  let maxCombo = 0;
  let wordsCleared = 0;

  // レース物理＆演出データ
  let playerDist = 0;
  let playerTargetDist = 0;
  let playerSpeed = 0;
  let turboTimer = 0; // >0 でターボ演出
  let speedPulse = 0;
  let screenShake = 0;
  let wheelPhase = 0;
  let cloudOffset = 0;
  let prevRank = 4;

  let rivals = [];
  let particles = [];
  let floatingTexts = [];
  let speed4Choices = [];
  let speed4Expected = '';

  // DOM参照
  let canvasEl = null;
  let canvasCtx = null;
  let hudRankEl = null;
  let hudWordsEl = null;
  let hudTimeEl = null;
  let hudWpmEl = null;
  let wordCardEl = null;
  let wordMainEl = null;
  let wordMeaningEl = null;
  let romajiLineEl = null;
  let comboBadgeEl = null;
  let wordCountLabelEl = null;
  let turboBannerEl = null;
  let keyboardHostEl = null;

  function getCourse() {
    return COURSES.find((c) => c.id === selectedCourseId) || COURSES[0];
  }

  function playSound(name) {
    try {
      ctx.sound?.play?.(name);
    } catch (_) {
      // ignore
    }
  }

  /* ---------- ワード＆入力ロジック ---------- */
  function loadNextWord() {
    if (wordIndex >= wordQueue.length) {
      finishRace();
      return;
    }
    currentWord = wordQueue[wordIndex];
    chunks = buildWordChunks(currentWord, getCourse().mode);
    chunkIndex = 0;
    chunkBuffer = '';
    typedHistory = [];
    speed4Expected = '';
    updateWordUI();
  }

  function getActiveCandidate() {
    if (chunkIndex >= chunks.length) return '';
    const ch = chunks[chunkIndex];
    const match = ch.candidates.find((c) => c.startsWith(chunkBuffer));
    return match || ch.candidates[0] || '';
  }

  function getNextExpectedChar() {
    const cand = getActiveCandidate();
    return cand[chunkBuffer.length] || '';
  }

  function buildSpeed4Choices(nextChar) {
    if (!nextChar) return [];
    const pool = ALPHA_POOL.filter((c) => c !== nextChar);
    if (nextChar !== '-' && getCourse().mode === 'romaji' && Math.random() < 0.12) {
      pool.push('-');
    }
    const distractors = [];
    while (distractors.length < 3 && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      distractors.push(pool.splice(idx, 1)[0]);
    }
    return shuffleArray([nextChar, ...distractors]);
  }

  function handleCharInput(rawKey) {
    if (phase !== 'racing' || !currentWord) return;
    const ch = rawKey.toLowerCase();
    if (!/^[a-z\-]$/.test(ch)) return;

    totalInputs++;
    const curChunk = chunks[chunkIndex];
    if (!curChunk) return;

    const nextBuf = chunkBuffer + ch;
    const matchedCands = curChunk.candidates.filter((c) => c.startsWith(nextBuf));

    if (matchedCands.length > 0) {
      // 通常の一致
      chunkBuffer = nextBuf;
      if (matchedCands.includes(chunkBuffer)) {
        typedHistory.push(chunkBuffer);
        chunkIndex++;
        chunkBuffer = '';
      }
      onCorrectHit();
      return;
    }

    // 柔軟対応：「ん」の単一 'n' 確定チェック
    // 現在チャンクが 'ん' かつ chunkBuffer === 'n' のとき、次のチャンクが母音/n/y以外で始まり ch が一致すれば確定して次へ進む
    if (curChunk.isN && chunkBuffer === 'n' && chunkIndex + 1 < chunks.length) {
      const nextChunk = chunks[chunkIndex + 1];
      const canSingleN = nextChunk.candidates.every((c) => !VOWELS_OR_NY.has(c[0]));
      if (canSingleN) {
        const nextMatches = nextChunk.candidates.filter((c) => c.startsWith(ch));
        if (nextMatches.length > 0) {
          typedHistory.push('n');
          chunkIndex++;
          chunkBuffer = ch;
          if (nextMatches.includes(chunkBuffer)) {
            typedHistory.push(chunkBuffer);
            chunkIndex++;
            chunkBuffer = '';
          }
          onCorrectHit();
          return;
        }
      }
    }

    // ミスタイプ
    onWrongHit();
  }

  function onCorrectHit() {
    correctChars++;
    combo++;
    if (combo > maxCombo) maxCombo = combo;

    // 1文字ごとにグンッと加速
    speedPulse = Math.min(1.2, speedPulse + 0.45);
    const wordBaseDist = wordsCleared * (TRACK_LENGTH / TARGET_WORDS);
    const wordProgress = chunks.length > 0 ? chunkIndex / chunks.length : 1;
    playerTargetDist = Math.min(
      TRACK_LENGTH,
      wordBaseDist + wordProgress * (TRACK_LENGTH / TARGET_WORDS)
    );

    // 排気パーティクル
    spawnParticles(10, '#fb923c', 4);

    if (chunkIndex >= chunks.length) {
      // 1語コンプリート！ターボブースト発動！
      wordsCleared++;
      wordIndex++;
      playerTargetDist = Math.min(TRACK_LENGTH, wordsCleared * (TRACK_LENGTH / TARGET_WORDS));
      turboTimer = 1.05;
      screenShake = 6;
      playSound('powerup');
      spawnParticles(18, '#facc15', 7);
      floatingTexts.push({
        text: '🔥 TURBO!!',
        x: 0.34,
        y: 0.48,
        vy: -38,
        life: 0.95,
        color: '#f97316',
      });

      if (wordCardEl) {
        wordCardEl.classList.add('tgp-turbo-glow');
        addTimer(() => wordCardEl?.classList.remove('tgp-turbo-glow'), 360);
      }

      if (wordsCleared >= TARGET_WORDS) {
        playerDist = TRACK_LENGTH;
        finishRace();
        return;
      }
      loadNextWord();
    } else {
      playSound('click');
      updateWordUI();
    }
  }

  function onWrongHit() {
    combo = 0;
    playSound('wrong');
    if (wordCardEl) {
      wordCardEl.classList.remove('tgp-shake');
      // reflow
      void wordCardEl.offsetWidth;
      wordCardEl.classList.add('tgp-shake');
    }
    if (comboBadgeEl) {
      comboBadgeEl.textContent = '🔥 0 COMBO';
    }
  }

  function spawnParticles(count, color, speedScale) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: 0, // 相対座標（自車基準で描画時に変換）
        y: (Math.random() - 0.5) * 14,
        vx: -(70 + Math.random() * 110) * (speedScale / 5),
        vy: (Math.random() - 0.5) * 60,
        size: 2.5 + Math.random() * 4,
        color,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
      });
    }
  }

  /* ---------- 順位計算 ---------- */
  function computeCurrentPlacement() {
    let rank = 1;
    for (const r of rivals) {
      if (r.finished && playerDist < TRACK_LENGTH) {
        rank++;
      } else if (r.dist > playerDist + 0.5) {
        rank++;
      }
    }
    return rank;
  }

  /* ---------- UI更新 ---------- */
  function updateWordUI() {
    if (!currentWord || !romajiLineEl) return;

    wordMainEl.textContent = currentWord.label;
    wordMeaningEl.textContent = currentWord.meaning || '';
    wordCountLabelEl.textContent = `WORD ${Math.min(wordsCleared + 1, TARGET_WORDS)} / ${TARGET_WORDS}`;
    comboBadgeEl.textContent = `🔥 ${combo} COMBO`;

    // 入力済み + 次1文字 + 残り
    const doneStr = typedHistory.join('') + chunkBuffer;
    const activeCand = getActiveCandidate();
    const curRest = activeCand.slice(chunkBuffer.length);
    const futureRest = chunks
      .slice(chunkIndex + 1)
      .map((c) => c.candidates[0])
      .join('');
    const allRest = curRest + futureRest;
    const nextChar = allRest[0] || '';
    const tailStr = allRest.slice(1);

    romajiLineEl.innerHTML = '';
    if (doneStr) {
      const s = document.createElement('span');
      s.className = 'tgp-ch-done';
      s.textContent = doneStr;
      romajiLineEl.appendChild(s);
    }
    if (nextChar) {
      const s = document.createElement('span');
      s.className = 'tgp-ch-next';
      s.textContent = nextChar;
      romajiLineEl.appendChild(s);
    }
    if (tailStr) {
      const s = document.createElement('span');
      s.className = 'tgp-ch-rest';
      s.textContent = tailStr;
      romajiLineEl.appendChild(s);
    }

    updateKeyboardHighlight(nextChar);
  }

  function updateKeyboardHighlight(nextChar) {
    if (!keyboardHostEl) return;

    if (inputMode === 'qwerty') {
      const keys = keyboardHostEl.querySelectorAll('.tgp-key');
      keys.forEach((btn) => {
        if (btn.dataset.key === nextChar) {
          btn.classList.add('tgp-target');
        } else {
          btn.classList.remove('tgp-target');
        }
      });
    } else if (inputMode === 'speed4') {
      if (nextChar && nextChar !== speed4Expected) {
        speed4Expected = nextChar;
        speed4Choices = buildSpeed4Choices(nextChar);
        renderSpeed4Buttons();
      }
    }
  }

  function renderKeyboardArea() {
    if (!keyboardHostEl) return;
    keyboardHostEl.innerHTML = '';

    if (inputMode === 'pc') {
      return;
    }

    if (inputMode === 'qwerty') {
      const wrap = document.createElement('div');
      wrap.className = 'tgp-qwerty';
      for (const row of QWERTY_ROWS) {
        const rowEl = document.createElement('div');
        rowEl.className = 'tgp-qwerty-row';
        for (const k of row) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tgp-key';
          btn.dataset.key = k;
          btn.textContent = k.toUpperCase();
          btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            btn.classList.add('tgp-pressed');
            addTimer(() => btn.classList.remove('tgp-pressed'), 90);
            handleCharInput(k);
          });
          rowEl.appendChild(btn);
        }
        wrap.appendChild(rowEl);
      }
      keyboardHostEl.appendChild(wrap);
      updateKeyboardHighlight(getNextExpectedChar());
      return;
    }

    if (inputMode === 'speed4') {
      const wrap = document.createElement('div');
      wrap.className = 'tgp-speed4';
      keyboardHostEl.appendChild(wrap);
      const nextChar = getNextExpectedChar();
      speed4Expected = nextChar;
      speed4Choices = buildSpeed4Choices(nextChar);
      renderSpeed4Buttons();
    }
  }

  function renderSpeed4Buttons() {
    const wrap = keyboardHostEl?.querySelector('.tgp-speed4');
    if (!wrap) return;
    wrap.innerHTML = '';
    for (const ch of speed4Choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tgp-s4-btn';
      btn.textContent = ch.toUpperCase();
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const expected = getNextExpectedChar();
        if (ch !== expected) {
          btn.classList.add('tgp-s4-wrong');
          addTimer(() => btn.classList.remove('tgp-s4-wrong'), 180);
        }
        handleCharInput(ch);
      });
      wrap.appendChild(btn);
    }
  }

  /* ---------- レース開始＆終了 ---------- */
  function startRace() {
    clearAllTimers();
    const course = getCourse();
    wordQueue = shuffleArray(course.words).slice(0, TARGET_WORDS);
    wordIndex = 0;
    wordsCleared = 0;
    correctChars = 0;
    totalInputs = 0;
    combo = 0;
    maxCombo = 0;
    elapsedSec = 0;

    playerDist = 0;
    playerTargetDist = 0;
    playerSpeed = 0;
    turboTimer = 0;
    speedPulse = 0;
    screenShake = 0;
    prevRank = 4;
    particles = [];
    floatingTexts = [];
    speed4Expected = '';

    rivals = RIVAL_SPECS.map((spec) => ({
      ...spec,
      dist: 0,
      speed: 0,
      finished: false,
      finishTime: null,
    }));

    phase = 'countdown';
    countdownVal = 3;
    renderRaceScreen();
    playSound('click');

    // カウントダウン 3 -> 2 -> 1 -> GO!
    addTimer(() => {
      countdownVal = 2;
      playSound('click');
    }, 800);
    addTimer(() => {
      countdownVal = 1;
      playSound('click');
    }, 1600);
    addTimer(() => {
      countdownVal = 0;
      phase = 'racing';
      raceStartTime = performance.now();
      playSound('powerup');
      floatingTexts.push({
        text: 'GO!! 🏁',
        x: 0.5,
        y: 0.45,
        vy: -28,
        life: 0.85,
        color: '#ef4444',
      });
      loadNextWord();
    }, 2400);

    startLoop();
  }

  function finishRace() {
    if (phase === 'result') return;
    phase = 'result';
    clearAllTimers();

    const finalElapsed = Math.max(0.5, Math.min(TIME_LIMIT_SEC, elapsedSec));
    const placement = computeCurrentPlacement();
    const wpm = Math.round(correctChars / (finalElapsed / 60));
    const accuracy = totalInputs > 0 ? Math.round((correctChars / totalInputs) * 100) : 100;
    const remainingSec = Math.max(0, TIME_LIMIT_SEC - finalElapsed);

    // スコア計算
    const placeBonus = placement === 1 ? 800 : placement === 2 ? 450 : placement === 3 ? 200 : 50;
    const finishBonus = wordsCleared >= TARGET_WORDS ? Math.round(remainingSec * 25) : 0;
    const accBonus = wordsCleared > 0 ? Math.round(accuracy * 5) : 0;
    const score = Math.max(
      0,
      correctChars * 12 + wordsCleared * 80 + wpm * 4 + accBonus + placeBonus + finishBonus + maxCombo * 5
    );

    // 段位ランク
    let rank = 'C';
    if ((placement === 1 && (wpm >= 180 || (accuracy >= 95 && wordsCleared >= TARGET_WORDS))) || score >= 3600) {
      rank = 'S';
    } else if ((placement <= 2 && score >= 2400) || wpm >= 140) {
      rank = 'A';
    } else if (placement <= 3 || wordsCleared >= 8 || score >= 1400) {
      rank = 'B';
    }

    if (placement === 1) {
      playSound('fanfare');
    } else if (placement <= 3) {
      playSound('win');
    } else {
      playSound('lose');
    }

    let scoreRes = { isNewRecord: false, best: score };
    try {
      const submitted = ctx.score?.submit?.(meta.id, score);
      if (submitted) scoreRes = submitted;
    } catch (_) {
      // ignore
    }

    renderResultScreen({
      placement,
      wpm,
      accuracy,
      rank,
      score,
      elapsed: finalElapsed,
      isNewRecord: !!scoreRes.isNewRecord,
      best: scoreRes.best ?? score,
    });
  }

  /* ---------- アニメーションループ ---------- */
  let lastFrameTime = 0;

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    lastFrameTime = performance.now();
    const tick = (now) => {
      if (destroyed) return;
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      if (phase === 'countdown' || phase === 'racing') {
        updateRacePhysics(dt, now);
        drawRaceCanvas();
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  function updateRacePhysics(dt, now) {
    cloudOffset += dt * 16;

    if (phase === 'racing') {
      elapsedSec = (now - raceStartTime) / 1000;
      if (elapsedSec >= TIME_LIMIT_SEC) {
        elapsedSec = TIME_LIMIT_SEC;
        finishRace();
        return;
      }

      // 自車スムーズ補間＆ターボ
      const diff = playerTargetDist - playerDist;
      const catchup = Math.max(0, diff * (turboTimer > 0 ? 7.5 : 5.2));
      playerSpeed = Math.max(8, catchup + speedPulse * 48 + (turboTimer > 0 ? 32 : 0));
      playerDist = Math.min(playerTargetDist, playerDist + catchup * dt + speedPulse * 8 * dt);

      speedPulse = Math.max(0, speedPulse - dt * 2.2);
      turboTimer = Math.max(0, turboTimer - dt);
      screenShake = Math.max(0, screenShake - dt * 22);
      wheelPhase += dt * (14 + playerSpeed * 0.45);

      // ライバル車の走行
      for (const r of rivals) {
        if (r.finished) continue;
        const wave = Math.sin(elapsedSec * r.waveFreq + r.phase) * r.waveAmp;
        const spd = Math.max(15, r.baseSpeed + wave);
        r.speed = spd;
        r.dist += spd * dt;
        if (r.dist >= TRACK_LENGTH) {
          r.dist = TRACK_LENGTH;
          r.finished = true;
          r.finishTime = elapsedSec;
        }
      }

      // 追い抜き演出チェック
      const curRank = computeCurrentPlacement();
      if (curRank < prevRank) {
        floatingTexts.push({
          text: `⚡ ${curRank}位に浮上！`,
          x: 0.36,
          y: 0.34,
          vy: -32,
          life: 1.0,
          color: '#0ea5e9',
        });
      }
      prevRank = curRank;

      // パーティクル更新
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y += (ft.vy * dt) / 200;
        ft.life -= dt;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
      }

      // HUD更新
      if (hudRankEl) {
        hudRankEl.textContent = `${curRank}位 / 4`;
        hudRankEl.className = `tgp-hud-val ${curRank === 1 ? 'tgp-rank-1' : ''}`;
      }
      if (hudWordsEl) {
        hudWordsEl.textContent = `${wordsCleared} / ${TARGET_WORDS}`;
      }
      if (hudTimeEl) {
        const left = Math.max(0, TIME_LIMIT_SEC - elapsedSec);
        hudTimeEl.textContent = `${left.toFixed(1)}s`;
        hudTimeEl.className = `tgp-hud-val ${left <= 10 ? 'tgp-warn' : ''}`;
      }
      if (hudWpmEl) {
        const liveWpm = elapsedSec > 0.8 ? Math.round(correctChars / (elapsedSec / 60)) : 0;
        hudWpmEl.textContent = `${liveWpm}`;
      }
      if (turboBannerEl) {
        if (turboTimer > 0.08) {
          turboBannerEl.classList.add('tgp-show');
        } else {
          turboBannerEl.classList.remove('tgp-show');
        }
      }
    }
  }

  function resizeCanvas() {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
      canvasEl.width = targetW;
      canvasEl.height = targetH;
    }
    canvasCtx = canvasEl.getContext('2d');
    canvasCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawRaceCanvas() {
    if (!canvasEl || !canvasCtx) return;
    resizeCanvas();
    const w = canvasEl.clientWidth;
    const h = canvasEl.clientHeight;
    if (w <= 0 || h <= 0) return;
    const c = canvasCtx;

    c.save();
    if (screenShake > 0.2) {
      c.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake * 0.6);
    }

    // 1. 青空グラデーション
    const skyH = h * 0.36;
    const skyGrad = c.createLinearGradient(0, 0, 0, skyH);
    skyGrad.addColorStop(0, '#38bdf8');
    skyGrad.addColorStop(1, '#bae6fd');
    c.fillStyle = skyGrad;
    c.fillRect(0, 0, w, skyH);

    // 太陽
    c.fillStyle = '#fef08a';
    c.beginPath();
    c.arc(w - 48, 26, 16, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#facc15';
    c.beginPath();
    c.arc(w - 48, 26, 11, 0, Math.PI * 2);
    c.fill();

    // ふわふわ雲
    c.fillStyle = 'rgba(255, 255, 255, 0.88)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 220 - (cloudOffset + playerDist * 0.22)) % (w + 140) + (w + 140)) % (w + 140) - 70;
      const cy = 18 + (i % 2) * 14;
      c.beginPath();
      c.arc(cx, cy, 12, 0, Math.PI * 2);
      c.arc(cx + 12, cy - 4, 15, 0, Math.PI * 2);
      c.arc(cx + 26, cy, 11, 0, Math.PI * 2);
      c.fill();
    }

    // 遠くの緑の丘＆フラッグ
    c.fillStyle = '#4ade80';
    c.beginPath();
    c.moveTo(0, skyH);
    for (let x = 0; x <= w + 40; x += 40) {
      const hillY = skyH - 8 - Math.sin((x + playerDist * 0.6) * 0.014) * 7;
      c.lineTo(x, hillY);
    }
    c.lineTo(w, skyH + 6);
    c.lineTo(0, skyH + 6);
    c.closePath();
    c.fill();

    // 2. サーキット路面（4レーン）
    const trackTop = skyH + 4;
    const trackBottom = h - 22;
    const trackH = trackBottom - trackTop;
    const laneH = trackH / 4;

    // 芝生ボーダー
    c.fillStyle = '#22c55e';
    c.fillRect(0, skyH, w, h - skyH);

    // 縁石（紅白ストライプ・上＆下）
    const curbW = 24;
    const scrollPx = playerDist * 3.2;
    const curbShift = -(scrollPx % (curbW * 2));
    for (let x = curbShift - curbW * 2; x < w + curbW * 2; x += curbW) {
      const isRed = Math.floor((x - curbShift) / curbW) % 2 === 0;
      c.fillStyle = isRed ? '#ef4444' : '#ffffff';
      c.fillRect(x, trackTop - 5, curbW, 5);
      c.fillRect(x, trackBottom, curbW, 5);
    }

    // アスファルト路面（明るめのクリーンなスレートグレー）
    c.fillStyle = '#475569';
    c.fillRect(0, trackTop, w, trackH);

    // レーン破線
    c.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    c.lineWidth = 2;
    c.setLineDash([18, 18]);
    c.lineDashOffset = scrollPx % 36;
    for (let i = 1; i <= 3; i++) {
      const ly = trackTop + laneH * i;
      c.beginPath();
      c.moveTo(0, ly);
      c.lineTo(w, ly);
      c.stroke();
    }
    c.setLineDash([]);

    // ゴールライン（視界に入ったらチェッカーフラッグを描画）
    const playerScreenX = w * 0.28;
    const pxPerMeter = 2.6;
    const goalScreenX = playerScreenX + (TRACK_LENGTH - playerDist) * pxPerMeter;
    if (goalScreenX > -30 && goalScreenX < w + 40) {
      const sq = 8;
      const rows = Math.ceil(trackH / sq);
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < 2; col++) {
          c.fillStyle = (r + col) % 2 === 0 ? '#ffffff' : '#0f172a';
          c.fillRect(goalScreenX + col * sq, trackTop + r * sq, sq, Math.min(sq, trackBottom - (trackTop + r * sq)));
        }
      }
      c.fillStyle = '#f97316';
      c.font = 'bold 11px sans-serif';
      c.textAlign = 'center';
      c.fillText('🏁 GOAL', goalScreenX + sq, trackTop - 9);
    }

    // スピード線（加速・ターボ時に爽快に表示）
    const speedIntensity = Math.min(1, speedPulse * 0.65 + (turboTimer > 0 ? 0.85 : 0));
    if (speedIntensity > 0.1) {
      c.strokeStyle = `rgba(255, 255, 255, ${0.45 * speedIntensity})`;
      c.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const sy = trackTop + 8 + ((i * 37 + Math.floor(scrollPx * 0.2)) % (trackH - 16));
        const sx = w - ((scrollPx * 1.8 + i * 117) % (w + 100));
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx + 38 + 30 * speedIntensity, sy);
        c.stroke();
      }
    }

    // 3. 車両描画（レーン0〜3）
    const carScale = w < 460 ? 0.78 : 0.92;
    const playerLaneY = trackTop + laneH * 2.5;

    // 排気パーティクル（自車の後ろ）
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      c.fillStyle = p.color;
      c.globalAlpha = alpha;
      c.beginPath();
      c.arc(playerScreenX - 24 * carScale + p.x, playerLaneY + p.y, p.size, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    // ライバル車3台
    for (const r of rivals) {
      const rx = playerScreenX + (r.dist - playerDist) * pxPerMeter;
      const ry = trackTop + laneH * (r.lane + 0.5);
      if (rx > -60 && rx < w + 60) {
        drawRaceCar(c, rx, ry, carScale, r.color, r.stripe, false, r.speed > 55 ? 0.4 : 0, wheelPhase, r.name);
      }
    }

    // 自車（赤いレーシングカー：レーン2）
    const turboVis = Math.max(speedPulse * 0.6, turboTimer > 0 ? 1.0 : 0);
    drawRaceCar(c, playerScreenX, playerLaneY, carScale, '#ef4444', '#ffffff', true, turboVis, wheelPhase, '');

    // フローティングテキスト
    for (const ft of floatingTexts) {
      c.save();
      c.globalAlpha = Math.max(0, Math.min(1, ft.life * 1.4));
      c.font = '900 18px sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 4;
      c.strokeStyle = '#ffffff';
      c.strokeText(ft.text, ft.x * w, ft.y * h);
      c.fillStyle = ft.color;
      c.fillText(ft.text, ft.x * w, ft.y * h);
      c.restore();
    }

    // 4. 下部ミニマップ・プログレスバー
    const barX = 14;
    const barY = h - 13;
    const barW = w - 28;
    c.fillStyle = 'rgba(255, 255, 255, 0.85)';
    drawRoundedRect(c, barX, barY, barW, 8, 4);
    c.fill();

    // ライバル位置ドット
    for (const r of rivals) {
      const px = barX + (Math.min(r.dist, TRACK_LENGTH) / TRACK_LENGTH) * barW;
      c.fillStyle = r.color;
      c.beginPath();
      c.arc(px, barY + 4, 4.2, 0, Math.PI * 2);
      c.fill();
    }
    // 自車位置ドット
    const myPx = barX + (Math.min(playerDist, TRACK_LENGTH) / TRACK_LENGTH) * barW;
    c.fillStyle = '#ef4444';
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1.8;
    c.beginPath();
    c.arc(myPx, barY + 4, 5.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // カウントダウンオーバーレイ
    if (phase === 'countdown') {
      c.fillStyle = 'rgba(15, 23, 42, 0.32)';
      c.fillRect(0, 0, w, h);

      // シグナルランプ
      const lampY = h * 0.32;
      for (let i = 0; i < 3; i++) {
        const lx = w / 2 + (i - 1) * 32;
        const lit = 3 - countdownVal >= i;
        c.fillStyle = '#1e293b';
        c.beginPath();
        c.arc(lx, lampY, 12, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = lit ? '#ef4444' : '#475569';
        c.beginPath();
        c.arc(lx, lampY, 8.5, 0, Math.PI * 2);
        c.fill();
      }

      c.font = '900 50px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 6;
      c.strokeStyle = '#ffffff';
      c.strokeText(String(countdownVal), w / 2, h * 0.64);
      c.fillStyle = '#f97316';
      c.fillText(String(countdownVal), w / 2, h * 0.64);
    }

    c.restore();
  }

  /* ---------- 画面レンダリング ---------- */
  function getBestScore() {
    try {
      return ctx.score?.getBest?.(meta.id) || 0;
    } catch (_) {
      return 0;
    }
  }

  function renderTopBar() {
    const best = getBestScore();
    return `
      <div class="tgp-topbar">
        <div class="tgp-brand">
          <span class="tgp-brand-emoji">🏎️</span>
          <span>タイピング・グランプリ</span>
          <span class="tgp-brand-sub">GRAND PRIX</span>
        </div>
        <div class="tgp-top-actions">
          <span class="tgp-best-pill">🏆 今月BEST: ${best.toLocaleString()}</span>
          ${phase !== 'start' ? '<button type="button" class="tgp-btn-sm" id="tgp-back-course">コース選択</button>' : ''}
          ${typeof ctx.onExit === 'function' ? '<button type="button" class="tgp-btn-sm" id="tgp-exit-btn">もどる</button>' : ''}
        </div>
      </div>
    `;
  }

  function bindTopBarEvents() {
    const backBtn = container.querySelector('#tgp-back-course');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        playSound('click');
        clearAllTimers();
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        phase = 'start';
        renderStartScreen();
      });
    }
    const exitBtn = container.querySelector('#tgp-exit-btn');
    if (exitBtn && typeof ctx.onExit === 'function') {
      exitBtn.addEventListener('click', () => {
        playSound('click');
        ctx.onExit();
      });
    }
  }

  function renderStartScreen() {
    const courseCardsHtml = COURSES.map(
      (c) => `
      <button type="button" class="tgp-course-card ${c.id === selectedCourseId ? 'tgp-selected' : ''}" data-course="${c.id}">
        <div class="tgp-course-top">
          <span class="tgp-course-emoji">${c.emoji}</span>
          <span class="tgp-course-badge" style="background:${c.color}">${c.badge}</span>
        </div>
        <div class="tgp-course-name">${c.name}</div>
        <div class="tgp-course-desc">${c.desc}</div>
      </button>
    `
    ).join('');

    container.innerHTML = `
      <div class="tgp-root">
        <div class="tgp-shell">
          ${renderTopBar()}
          <div class="tgp-start-card">
            <div class="tgp-hero">
              <h2 class="tgp-hero-title">🏁 スピード入力でライバル車をぶち抜け！</h2>
              <p class="tgp-hero-desc">1文字打つたびにグンッと加速！1語コンプリートで🔥ターボブースト発動！</p>
              <div class="tgp-rules-row">
                <span class="tgp-rule-chip">🎯 15語完走 or 60秒でゴール</span>
                <span class="tgp-rule-chip">🏎️ ライバル3台と白熱レース</span>
                <span class="tgp-rule-chip">📱 PC＆スマホ完全両対応</span>
              </div>
            </div>

            <div class="tgp-section-label">🗺️ コースを選ぼう</div>
            <div class="tgp-course-grid">${courseCardsHtml}</div>

            <div class="tgp-start-footer">
              <div class="tgp-section-label">⌨️ 操作スタイル</div>
              <div class="tgp-mode-selector">
                <button type="button" class="tgp-mode-btn ${inputMode === 'pc' ? 'tgp-active' : ''}" data-mode="pc">⌨️ PCキーボード</button>
                <button type="button" class="tgp-mode-btn ${inputMode === 'qwerty' ? 'tgp-active' : ''}" data-mode="qwerty">🔤 画面QWERTY</button>
                <button type="button" class="tgp-mode-btn ${inputMode === 'speed4' ? 'tgp-active' : ''}" data-mode="speed4">📱 スマホ・スピード4キー</button>
              </div>
              <button type="button" class="tgp-start-btn" id="tgp-go-btn">🏁 レーススタート！</button>
            </div>
          </div>
        </div>
      </div>
    `;

    bindTopBarEvents();

    container.querySelectorAll('.tgp-course-card').forEach((card) => {
      card.addEventListener('click', () => {
        selectedCourseId = card.dataset.course;
        playSound('click');
        renderStartScreen();
      });
    });

    container.querySelectorAll('.tgp-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        inputMode = btn.dataset.mode;
        playSound('click');
        renderStartScreen();
      });
    });

    const goBtn = container.querySelector('#tgp-go-btn');
    goBtn?.addEventListener('click', () => {
      startRace();
    });
  }

  function renderRaceScreen() {
    const course = getCourse();
    container.innerHTML = `
      <div class="tgp-root">
        <div class="tgp-shell">
          ${renderTopBar()}
          <div class="tgp-race-stage">
            <div class="tgp-hud">
              <div class="tgp-hud-box">
                <div class="tgp-hud-label">順位</div>
                <div class="tgp-hud-val" id="tgp-hud-rank">4位 / 4</div>
              </div>
              <div class="tgp-hud-box">
                <div class="tgp-hud-label">クリア語数</div>
                <div class="tgp-hud-val" id="tgp-hud-words">0 / ${TARGET_WORDS}</div>
              </div>
              <div class="tgp-hud-box">
                <div class="tgp-hud-label">残り時間</div>
                <div class="tgp-hud-val" id="tgp-hud-time">${TIME_LIMIT_SEC.toFixed(1)}s</div>
              </div>
              <div class="tgp-hud-box">
                <div class="tgp-hud-label">WPM</div>
                <div class="tgp-hud-val" id="tgp-hud-wpm">0</div>
              </div>
            </div>

            <div class="tgp-canvas-wrap">
              <canvas class="tgp-canvas" id="tgp-canvas"></canvas>
              <div class="tgp-turbo-banner" id="tgp-turbo-banner">🔥 TURBO BOOST!</div>
            </div>

            <div class="tgp-word-card" id="tgp-word-card">
              <div class="tgp-word-meta">
                <span id="tgp-word-count">${course.emoji} ${course.name}</span>
                <span class="tgp-combo-badge" id="tgp-combo-badge">🔥 0 COMBO</span>
              </div>
              <div class="tgp-word-main" id="tgp-word-main">READY...</div>
              <div class="tgp-word-meaning" id="tgp-word-meaning">カウントダウン後にスタート！</div>
              <div class="tgp-romaji-line" id="tgp-romaji-line">
                <span class="tgp-ch-rest">3... 2... 1...</span>
              </div>
            </div>

            <div class="tgp-input-bar">
              <span class="tgp-input-hint">💡 そのままキーボード入力OK！</span>
              <div class="tgp-mode-pills">
                <button type="button" class="tgp-pill ${inputMode === 'pc' ? 'tgp-active' : ''}" data-mode="pc">⌨️ PC</button>
                <button type="button" class="tgp-pill ${inputMode === 'qwerty' ? 'tgp-active' : ''}" data-mode="qwerty">🔤 QWERTY</button>
                <button type="button" class="tgp-pill ${inputMode === 'speed4' ? 'tgp-active' : ''}" data-mode="speed4">📱 4キー</button>
              </div>
            </div>

            <div id="tgp-keyboard-host"></div>
          </div>
        </div>
      </div>
    `;

    bindTopBarEvents();

    canvasEl = container.querySelector('#tgp-canvas');
    hudRankEl = container.querySelector('#tgp-hud-rank');
    hudWordsEl = container.querySelector('#tgp-hud-words');
    hudTimeEl = container.querySelector('#tgp-hud-time');
    hudWpmEl = container.querySelector('#tgp-hud-wpm');
    wordCardEl = container.querySelector('#tgp-word-card');
    wordMainEl = container.querySelector('#tgp-word-main');
    wordMeaningEl = container.querySelector('#tgp-word-meaning');
    romajiLineEl = container.querySelector('#tgp-romaji-line');
    comboBadgeEl = container.querySelector('#tgp-combo-badge');
    wordCountLabelEl = container.querySelector('#tgp-word-count');
    turboBannerEl = container.querySelector('#tgp-turbo-banner');
    keyboardHostEl = container.querySelector('#tgp-keyboard-host');

    container.querySelectorAll('.tgp-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        inputMode = btn.dataset.mode;
        playSound('click');
        container.querySelectorAll('.tgp-pill').forEach((b) => {
          b.classList.toggle('tgp-active', b.dataset.mode === inputMode);
        });
        speed4Expected = '';
        renderKeyboardArea();
      });
    });

    resizeCanvas();
    renderKeyboardArea();
    drawRaceCanvas();
  }

  function renderResultScreen(res) {
    const course = getCourse();
    const placeEmoji = res.placement === 1 ? '🥇' : res.placement === 2 ? '🥈' : res.placement === 3 ? '🥉' : '🏁';
    const seasonInfo = ctx.score?.getSeasonInfo?.();
    const seasonLabel = seasonInfo?.label ? `${seasonInfo.label} ` : '';

    container.innerHTML = `
      <div class="tgp-root">
        <div class="tgp-shell">
          ${renderTopBar()}
          <div class="tgp-result-card">
            <div class="tgp-result-head">
              <div class="tgp-place-badge">${placeEmoji} ${res.placement}位フィニッシュ！</div>
              <div class="tgp-rank-pill tgp-rank-${res.rank}">🏆 段位ランク：${res.rank}</div>
              ${res.isNewRecord ? '<div class="tgp-new-record">✨ NEW RECORD! 今月のハイスコア更新！</div>' : ''}
            </div>

            <div>
              <div class="tgp-score-big">${res.score.toLocaleString()} <span style="font-size:1.1rem">pts</span></div>
              <div class="tgp-score-sub">${seasonLabel}月間ベスト：${res.best.toLocaleString()} pts（${course.emoji} ${course.name}）</div>
            </div>

            <div class="tgp-stats-grid">
              <div class="tgp-stat-item">
                <div class="tgp-stat-k">WPM (打鍵/分)</div>
                <div class="tgp-stat-v">${res.wpm}</div>
              </div>
              <div class="tgp-stat-item">
                <div class="tgp-stat-k">正確率</div>
                <div class="tgp-stat-v">${res.accuracy}%</div>
              </div>
              <div class="tgp-stat-item">
                <div class="tgp-stat-k">完走語数 / タイム</div>
                <div class="tgp-stat-v">${wordsCleared}/${TARGET_WORDS} (${res.elapsed.toFixed(1)}s)</div>
              </div>
              <div class="tgp-stat-item">
                <div class="tgp-stat-k">最大コンボ</div>
                <div class="tgp-stat-v">🔥 ${maxCombo}</div>
              </div>
            </div>

            <div class="tgp-result-actions">
              <button type="button" class="tgp-btn-primary" id="tgp-retry-btn">🔄 もう1回レース！</button>
              <button type="button" class="tgp-btn-share" id="tgp-share-btn">📋 Discord用に結果をコピー</button>
              <button type="button" class="tgp-btn-secondary" id="tgp-change-course-btn">🗺️ コース変更</button>
            </div>
          </div>
        </div>
      </div>
    `;

    bindTopBarEvents();

    container.querySelector('#tgp-retry-btn')?.addEventListener('click', () => {
      startRace();
    });

    container.querySelector('#tgp-change-course-btn')?.addEventListener('click', () => {
      playSound('click');
      phase = 'start';
      renderStartScreen();
    });

    const shareBtn = container.querySelector('#tgp-share-btn');
    shareBtn?.addEventListener('click', async () => {
      playSound('click');
      const ok = await ctx.share?.copyResult?.({
        gameTitle: meta.title,
        scoreText: `${res.score.toLocaleString()}点（${res.placement}位 / ${res.wpm} WPM / 正確率${res.accuracy}%）`,
        rank: `${res.rank}ランク`,
        extra: `コース: ${course.name} | 完走: ${wordsCleared}/${TARGET_WORDS}語 (${res.elapsed.toFixed(1)}秒) | 最大コンボ: ${maxCombo}`,
      });
      if (shareBtn) {
        shareBtn.textContent = ok ? '✅ コピーしました！' : '📋 コピー完了';
        addTimer(() => {
          if (shareBtn) shareBtn.textContent = '📋 Discord用に結果をコピー';
        }, 2000);
      }
    });
  }

  /* ---------- グローバルイベント ---------- */
  function onKeyDown(e) {
    if (destroyed) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (phase === 'racing') {
      if (e.key === 'Escape') {
        e.preventDefault();
        clearAllTimers();
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        phase = 'start';
        renderStartScreen();
        return;
      }
      if (e.key.length === 1 && /^[a-zA-Z\-]$/.test(e.key)) {
        e.preventDefault();
        handleCharInput(e.key);
      }
    } else if (phase === 'start' && e.key === 'Enter') {
      e.preventDefault();
      startRace();
    } else if (phase === 'result' && e.key === 'Enter') {
      e.preventDefault();
      startRace();
    }
  }

  function onResize() {
    if (destroyed) return;
    if (phase === 'countdown' || phase === 'racing') {
      resizeCanvas();
      drawRaceCanvas();
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);

  const unsubInputMode = ctx.input?.onModeChange?.((mode) => {
    if (destroyed) return;
    if (mode === 'touch' && inputMode === 'pc') {
      inputMode = 'qwerty';
      if (phase === 'racing' || phase === 'countdown') {
        container.querySelectorAll('.tgp-pill').forEach((b) => {
          b.classList.toggle('tgp-active', b.dataset.mode === inputMode);
        });
        renderKeyboardArea();
      } else if (phase === 'start') {
        renderStartScreen();
      }
    }
  });

  // 初期表示
  renderStartScreen();

  return {
    destroy() {
      destroyed = true;
      clearAllTimers();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      if (typeof unsubInputMode === 'function') {
        unsubInputMode();
      }
      try {
        ctx.sound?.stopBgm?.();
      } catch (_) {
        // ignore
      }
      container.innerHTML = '';
    },
  };
}
