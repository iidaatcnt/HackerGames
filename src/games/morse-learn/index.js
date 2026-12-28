/**
 * HackerGames 学習ゲーム
 * Step 1『モールス入門ラボ』
 *
 * 音と形でA〜Zから少しずつ覚える！電鍵おためし付きモールス入門アプリ
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS）
 * - Web Audio API 700Hz 純サイン波 + 5msアタック/リリース（クリックノイズなし）
 * - 国際モールス符号の標準比率（短点1 : 長点3 : 符号内1 : 文字間3）
 * - WPM速度切替（5 / 10 / 15 / 20 WPM）＆ LED光信号シンクロ演出
 * - 4ステップ＋4段階総合テストの段階学習カリキュラム（Step 1〜3: A〜Z、Step 4: 数字0〜9）
 * - 3つの学習タブ（①おぼえるカード / ②ミニ確認テスト全文字出題 / ③電鍵おためしパッド）
 * - PC（キーボード / Spaceキー電鍵）＆ スマホ/タブレット（タッチ）完全両対応
 * - 月間ハイスコア保存 & Discord結果コピー
 */

export const meta = {
  id: 'morse-learn',
  title: 'モールス入門ラボ',
  subtitle: 'Step 1：音と形でA〜Zから少しずつ覚える！電鍵おためし付き',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['モールス信号', '入門', '暗号', 'Step1'],
  controls: 'タップ / Spaceキー電鍵',
  accent: '#0ea5e9',
  emoji: '📡',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-morse-learn-styles';
const STORAGE_KEY = 'hg_morse_learn_progress_v1';
const CW_FREQ = 700;       // 700Hz サイン波
const CW_RAMP_SEC = 0.005; // 5ms アタック/リリースでクリックノイズ完全防止
const CW_GAIN = 0.24;
const CLEAR_THRESHOLD = 0.8; // 80%以上でステージクリア

const WPM_OPTIONS = [
  { wpm: 5, label: '5 WPM', desc: '超ゆっくり(25字/分)' },
  { wpm: 10, label: '10 WPM', desc: 'ゆっくり(50字/分)' },
  { wpm: 15, label: '15 WPM', desc: '標準(75字/分)' },
  { wpm: 20, label: '20 WPM', desc: 'はやめ(100字/分)' },
];

/**
 * 国際モールス符号データ（欧文A〜Z + 数字0〜9）
 * 覚えやすい日本語の合調（語呂・イメージ）付き
 */
const MORSE_DICT = {
  E: { char: 'E', code: '.', kana: 'ト', phonetic: 'Echo', gocho: 'エ（絵）', mnemonic: '合調法「エ（絵）」：短く1回だけ！英語でいちばんよく使う超基本文字。' },
  T: { char: 'T', code: '-', kana: 'ツー', phonetic: 'Tango', gocho: 'ティー（Tea）', mnemonic: '合調法「ティー」：長く1回だけ！E(・)とペアで覚えよう。' },
  A: { char: 'A', code: '.-', kana: 'トツー', phonetic: 'Alfa', gocho: 'アレー（亜鈴）', mnemonic: '合調法「ア・レー！」：短く押して長く伸ばす、いちばん定番のリズム。' },
  N: { char: 'N', code: '-.', kana: 'ツート', phonetic: 'November', gocho: 'ノート', mnemonic: '合調法「ノー・ト！」：A(・－)のちょうど逆パターン！' },

  I: { char: 'I', code: '..', kana: 'トト', phonetic: 'India', gocho: 'イシ（石）', mnemonic: '合調法「イ・シ！」：短点2連打。テンポよくトトッ！' },
  M: { char: 'M', code: '--', kana: 'ツーツー', phonetic: 'Mike', gocho: 'メーデー', mnemonic: '合調法「メー・デー！」：長点2連打。Google式では口ひげ(Mustache)の2本線！' },
  S: { char: 'S', code: '...', kana: 'トトト', phonetic: 'Sierra', gocho: 'ススメ（進め）', mnemonic: '合調法「ス・ス・メ！」：短点3連打。SOSの最初と最後でおなじみ！' },
  O: { char: 'O', code: '---', kana: 'ツーツーツー', phonetic: 'Oscar', gocho: 'オーキューホー（応急法）', mnemonic: '合調法「オー・キュー・ホー！」：長点3連打。SOSの真ん中の文字！' },

  R: { char: 'R', code: '.-.', kana: 'トツート', phonetic: 'Romeo', gocho: 'リコーダ（利口だ）', mnemonic: '合調法「リ・コー・ダ！」：短点で長点をはさむサンドイッチ形。' },
  K: { char: 'K', code: '-.-', kana: 'ツートツー', phonetic: 'Kilo', gocho: 'ケーシチョー（警視庁）', mnemonic: '合調法「ケー・シ・チョー！」：長点で短点をはさむRの逆！無線では「どうぞ」。' },
  U: { char: 'U', code: '..-', kana: 'トトツー', phonetic: 'Uniform', gocho: 'ウンメー（運命）', mnemonic: '合調法「ウ・ン・メー！」：短点2つのあとに長点1つ。' },
  D: { char: 'D', code: '-..', kana: 'ツートト', phonetic: 'Delta', gocho: 'ドートク（道徳）', mnemonic: '合調法「ドー・ト・ク！」：長点1つのあとに短点2つ。Uの逆パターン！' },
  W: { char: 'W', code: '.--', kana: 'トツーツー', phonetic: 'Whiskey', gocho: 'ワヨーフー（和洋風）', mnemonic: '合調法「ワ・ヨー・フー！」：短点1つ＋長点2つ。A(・－)に長点をもう1個！' },

  G: { char: 'G', code: '--.', kana: 'ツーツート', phonetic: 'Golf', gocho: 'ゴージョーダ（強情だ）', mnemonic: '合調法「ゴー・ジョー・ダ！」：長点2つ＋短点1つ。W(・－－)の逆パターン！' },
  H: { char: 'H', code: '....', kana: 'トトトト', phonetic: 'Hotel', gocho: 'ハチャメチャ', mnemonic: '合調法「ハ・チャ・メ・チャ！」：短点4連打！S(・・・)より1つ多いよ。' },
  V: { char: 'V', code: '...-', kana: 'トトトツー', phonetic: 'Victor', gocho: 'ベニスフー／運命', mnemonic: '合調法「ベ・ニ・ス・フー！」：ベートーヴェン『運命』のジャ・ジャ・ジャ・ジャーン！' },
  F: { char: 'F', code: '..-.', kana: 'トトツート', phonetic: 'Foxtrot', gocho: 'フルドーグ（古道具）', mnemonic: '合調法「フ・ル・ドー・グ！」：短点2・長点1・短点1。' },
  L: { char: 'L', code: '.-..', kana: 'トツートト', phonetic: 'Lima', gocho: 'ルロースル（流浪する）', mnemonic: '合調法「ル・ロー・ス・ル！」：短・長・短・短。F(・・－・)の逆パターン！' },

  B: { char: 'B', code: '-...', kana: 'ツートトト', phonetic: 'Bravo', gocho: 'ボータオシ（棒倒し）', mnemonic: '合調法「ボー・タ・オ・シ！」：長点1つのあとに短点3連打。' },
  C: { char: 'C', code: '-.-.', kana: 'ツートツート', phonetic: 'Charlie', gocho: 'チャートルーム', mnemonic: '合調法「チャー・ト・ルー・ム！」：長短が交互に2回くりかえすよ。' },
  J: { char: 'J', code: '.---', kana: 'トツーツーツー', phonetic: 'Juliett', gocho: 'ジエーホーホー（自衛方法）', mnemonic: '合調法「ジ・エー・ホー・ホー！」：短点1つのあとに長点3連打。' },
  P: { char: 'P', code: '.--.', kana: 'トツーツート', phonetic: 'Papa', gocho: 'プレーボール', mnemonic: '合調法「プ・レー・ボー・ル！」：短点で長点2つをサンドイッチ！' },
  Q: { char: 'Q', code: '--.-', kana: 'ツーツートツー', phonetic: 'Quebec', gocho: 'キューキューシキュー（救急至急）', mnemonic: '合調法「キュー・キュー・シ・キュー！」：無線呼び出し「CQ」の主役！' },
  X: { char: 'X', code: '-..-', kana: 'ツートトツー', phonetic: 'X-ray', gocho: 'エークスレー（X線）', mnemonic: '合調法「エー・ク・ス・レー！」：長点で短点2つをサンドイッチ（Pの逆）。' },
  Y: { char: 'Y', code: '-.--', kana: 'ツートツーツー', phonetic: 'Yankee', gocho: 'ヨーイシュートー（用意周到）', mnemonic: '合調法「ヨー・イ・シュー・トー！」：長・短・長・長（Qの逆パターン）。' },
  Z: { char: 'Z', code: '--..', kana: 'ツーツートト', phonetic: 'Zulu', gocho: 'ザーザーアメ（ざーざー雨）', mnemonic: '合調法「ザー・ザー・ア・メ！」：長点2つ＋短点2つの左右バランス形。' },

  '0': { char: '0', code: '-----', kana: 'ツーツーツーツーツー', phonetic: 'Zero', gocho: '長点×5', mnemonic: '数字はぜんぶ5符号！0は長点5つぜんぶ「ツー」。' },
  '1': { char: '1', code: '.----', kana: 'トツーツーツーツー', phonetic: 'One', gocho: '短1＋長4', mnemonic: '1〜5は頭から短点が増える法則！1は短点1＋長点4。' },
  '2': { char: '2', code: '..---', kana: 'トトツーツーツー', phonetic: 'Two', gocho: '短2＋長3', mnemonic: '短点2つ＋長点3つ。規則的で覚えやすい！' },
  '3': { char: '3', code: '...--', kana: 'トトトツーツー', phonetic: 'Three', gocho: '短3＋長2', mnemonic: '短点3つ＋長点2つ。無線のあいさつ「73」にも登場！' },
  '4': { char: '4', code: '....-', kana: 'トトトトツー', phonetic: 'Four', gocho: '短4＋長1', mnemonic: '短点4つ＋長点1つ。V(・・・－)に短点を1つ足した形。' },
  '5': { char: '5', code: '.....', kana: 'トトトトト', phonetic: 'Five', gocho: '短点×5', mnemonic: '短点5連打！すべて「ト」のリズム。' },
  '6': { char: '6', code: '-....', kana: 'ツートトトト', phonetic: 'Six', gocho: '長1＋短4', mnemonic: '6〜9は頭から長点が増える法則！6は長点1＋短点4。' },
  '7': { char: '7', code: '--...', kana: 'ツーツートトト', phonetic: 'Seven', gocho: '長2＋短3', mnemonic: '長点2つ＋短点3つ。さようならの「73」の7！' },
  '8': { char: '8', code: '---..', kana: 'ツーツーツートト', phonetic: 'Eight', gocho: '長3＋短2', mnemonic: '長点3つ＋短点2つ。' },
  '9': { char: '9', code: '----.', kana: 'ツーツーツーツート', phonetic: 'Nine', gocho: '長4＋短1', mnemonic: '長点4つ＋短点1つ。あと1つで0(－－－－－)！' },
};

/**
 * 4ステップ + 総合テストの均等カリキュラム（A〜Zを9・9・8文字の3段階で無理なく習得！）
 */
export const STAGES = [
  {
    id: 1,
    name: 'Step 1',
    title: '基本の9文字',
    subtitle: 'E・T・A・NからSOSのS・Oまで、テンポよく9文字をマスター！',
    chars: ['E', 'T', 'A', 'N', 'I', 'M', 'S', 'O', 'R'],
    color: '#0ea5e9',
    optional: false,
  },
  {
    id: 2,
    name: 'Step 2',
    title: '中盤の9文字',
    subtitle: '逆パターン同士（UとD、GとW）や「運命のV」など楽しいリズム！',
    chars: ['K', 'U', 'D', 'W', 'G', 'H', 'V', 'F', 'L'],
    color: '#10b981',
    optional: false,
  },
  {
    id: 3,
    name: 'Step 3',
    title: '仕上げの8文字（A〜Z完成）',
    subtitle: '残りの8文字を覚えてアルファベット26文字をコンプリート！',
    chars: ['B', 'C', 'J', 'P', 'Q', 'X', 'Y', 'Z'],
    color: '#8b5cf6',
    optional: false,
  },
  {
    id: 4,
    name: 'Step 4',
    title: '数字チャレンジ（0〜9）',
    subtitle: 'すべて5符号！規則的な法則で0〜9もラクラク',
    chars: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    color: '#06b6d4',
    optional: true,
    badge: '数字',
  },
];

export const ALPHA_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const NUM_CHARS = '0123456789'.split('');
const ALL_CHARS = [...ALPHA_CHARS, ...NUM_CHARS];

// 中学1年生で習う身近な英単語＋プログラミング教室でおなじみのIT用語をたっぷり収録！
const COMP_WORDS_3 = [
  // 中1基本英単語
  'CAT', 'DOG', 'PEN', 'BAG', 'CUP', 'BOX', 'BUS', 'BED', 'CAR', 'HAT',
  'SUN', 'RED', 'BIG', 'HOT', 'RUN', 'EAT', 'TEN', 'SIX', 'DAY', 'BOY',
  'CAP', 'MAP', 'TOP', 'FUN', 'SKY', 'SEA', 'TEA', 'EGG', 'HAM', 'JAM',
  'PIE', 'ICE', 'KEY', 'TOY', 'ZOO', 'PIG', 'COW', 'FOX', 'ANT', 'BEE',
  'BAT', 'FLY', 'EYE', 'EAR', 'ARM', 'LEG', 'MAN', 'MOM', 'DAD', 'SON',
  'OLD', 'NEW', 'BAD', 'SAD', 'DRY', 'WET', 'SIT', 'CUT', 'GET', 'BUY',
  'SAY', 'SEE', 'TRY', 'USE', 'ONE', 'TWO',
  // IT・プログラミング用語（3文字）
  'WEB', 'APP', 'NET', 'CPU', 'RAM', 'USB', 'URL', 'PDF', 'PNG', 'ZIP',
  'API', 'CSS', 'SQL', 'GIT', 'BOT', 'BUG', 'LOG', 'BIT', 'MAC', 'IOS',
  'DEV', 'LAB', 'TAB', 'PIN', 'TAG', 'SIM', 'PRO',
  // アニメ・ゲームキャラ名＆日常ワード（3文字）
  'REI', 'REM', 'ACE', 'LAW', 'MEW', 'YOR', 'RIN', 'KAI', 'SAN', 'ASH',
  'GOH', 'RYO', 'KEN', 'EVA', 'UFO', 'SOS', 'BBQ', 'GUM', 'SOY', 'ATM',
  'GPS', 'LED', 'DVD', 'ANA', 'JAL', 'NHK',
];

const COMP_WORDS_56 = [
  // 中1基本英単語（5〜6文字）
  'HELLO', 'APPLE', 'MUSIC', 'HAPPY', 'WATER', 'GREEN', 'BLACK', 'WHITE', 'BROWN', 'CHAIR',
  'TABLE', 'HOUSE', 'PIANO', 'LUNCH', 'STUDY', 'TIGER', 'SMILE', 'BREAD', 'SALAD', 'DRINK',
  'FRUIT', 'LEMON', 'PEACH', 'GRAPE', 'MELON', 'CANDY', 'PIZZA', 'CURRY', 'SUSHI', 'SPORT',
  'DANCE', 'WATCH', 'CLOCK', 'PHONE', 'RADIO', 'TRAIN', 'PLANE', 'RIVER', 'BEACH', 'CLOUD',
  'EARTH', 'WORLD', 'DREAM', 'SLEEP', 'WRITE', 'SPEAK', 'THINK', 'CLEAN', 'SMALL', 'SHORT',
  'YOUNG', 'LIGHT', 'NIGHT', 'TODAY', 'SEVEN', 'EIGHT', 'THREE', 'FIRST', 'CLASS', 'SWEET',
  'SCHOOL', 'FRIEND', 'SUMMER', 'WINTER', 'SPRING', 'AUTUMN', 'TENNIS', 'SOCCER', 'FAMILY', 'FATHER',
  'MOTHER', 'SISTER', 'ANIMAL', 'RABBIT', 'MONKEY', 'FLOWER', 'GARDEN', 'ORANGE', 'YELLOW', 'PURPLE',
  'COFFEE', 'BANANA', 'TOMATO', 'POTATO', 'DINNER', 'LETTER', 'PENCIL', 'ERASER', 'GUITAR', 'CAMERA',
  'WINDOW', 'STREET', 'MARKET', 'DOCTOR', 'SINGER', 'PLAYER', 'SUNDAY', 'MONDAY', 'FRIDAY', 'AUGUST',
  'ELEVEN', 'TWELVE',
  // 日常の食べ物・飲み物・身近なことば（5〜6文字）
  'COCOA', 'RAMEN', 'GYOZA', 'MOCHI', 'CHOCO', 'DONUT', 'CREPE', 'PASTA', 'STEAK', 'JUICE',
  'LATTE', 'MOCHA', 'MANGO', 'BERRY', 'BACON', 'TOAST', 'BENTO', 'SUGAR', 'HONEY', 'CHEESE',
  'BUTTER', 'COOKIE', 'WAFFLE', 'MATCHA', 'BURGER', 'NOODLE', 'YOGURT', 'PEPPER', 'ONION', 'KIMONO',
  'ONSEN', 'NINJA', 'KARATE', 'TOKYO', 'OSAKA', 'KYOTO', 'NAGOYA',
  // IT・プログラミング用語（5〜6文字）
  'GOOGLE', 'PYTHON', 'CODING', 'GITHUB', 'SERVER', 'ROUTER', 'CLIENT', 'SCRIPT', 'LAPTOP', 'TABLET',
  'SCREEN', 'CURSOR', 'BUTTON', 'PIXEL', 'BINARY', 'MEMORY', 'FOLDER', 'UPLOAD', 'SEARCH', 'STREAM',
  'SWITCH', 'SOCKET', 'KERNEL', 'MODULE', 'OBJECT', 'STRING', 'NUMBER', 'ARRAY', 'DEBUG', 'ROBOT',
  'DRONE', 'LASER', 'CYBER', 'EMAIL', 'MOUSE', 'AUDIO', 'VIDEO', 'IMAGE', 'STEAM', 'LINUX',
  'CHROME', 'SAFARI', 'IPHONE', 'VSCODE', 'SIGNAL',
  // アニメ・ゲーム・特撮キャラ名（5〜6文字）
  'GUNDAM', 'AMURO', 'GOEMON', 'GAMERA', 'ANPAN', 'LUFFY', 'SANJI', 'USOPP', 'ROBIN', 'BROOK',
  'SHANKS', 'FRANKY', 'NARUTO', 'SASUKE', 'SAKURA', 'CONAN', 'NEZUKO', 'SHINJI', 'ASUKA', 'TOTORO',
  'GOHAN', 'VEGETA', 'TRUNKS', 'BULMA', 'KIRITO', 'ASUNA', 'BAKUGO', 'SHOTO', 'MIKASA', 'ARMIN',
  'ICHIGO', 'RUKIA', 'LUPIN', 'JIGEN', 'FUJIKO', 'NOBITA', 'SUNEO', 'EEVEE', 'MEWTWO', 'GENGAR',
  'KIRBY', 'MARIO', 'LUIGI', 'ZELDA', 'SONIC', 'YOSHI', 'STEVE', 'HIMMEL', 'STARK', 'DENJI',
  'POWER', 'MAKIMA', 'MEGUMI', 'NOBARA', 'SUKUNA', 'BOCCHI', 'HINATA', 'OIKAWA', 'ISAGI',
];

// Lv.2・Lv.3 類似ダミー補完用の自然な3文字単語（同頭文字・1文字違い候補を充実）
const LV2_EXTRA_DECOYS = [
  'AIR', 'AID', 'AIM', 'AGE', 'AGO', 'ALL', 'AND', 'APE', 'ARC', 'ARE', 'ART', 'ATE',
  'BAN', 'BAR', 'BAY', 'BET', 'BID', 'BIN', 'BOW', 'BUD', 'BUN', 'CAB', 'CAM', 'CAN',
  'COD', 'COG', 'COT', 'CUB', 'CUD', 'CUE', 'DAM', 'DEN', 'DEW', 'DIG', 'DIM', 'DIP',
  'DOC', 'DOT', 'DUE', 'DUG', 'DUO', 'DYE', 'EEL', 'ELF', 'ELK', 'ELM', 'EMU', 'END',
  'ERA', 'EVE', 'FAN', 'FAR', 'FAT', 'FAX', 'FED', 'FEE', 'FEW', 'FIG', 'FIN', 'FIR',
  'FIT', 'FIX', 'FLU', 'FOG', 'FOR', 'FUR', 'GAP', 'GAS', 'GEL', 'GEM', 'GIG', 'GIN',
  'GOT', 'GYM', 'HAD', 'HAS', 'HAY', 'HEM', 'HEN', 'HER', 'HEW', 'HEX', 'HID', 'HIM',
  'HIP', 'HIS', 'HIT', 'HOB', 'HOG', 'HOP', 'HOW', 'HUB', 'HUE', 'HUG', 'HUM', 'HUT',
  'ICY', 'ILL', 'IMP', 'INK', 'INN', 'ION', 'IRE', 'IRK', 'IVY', 'JAB', 'JAG', 'JAR',
  'JAW', 'JAY', 'JET', 'JIG', 'JOB', 'JOG', 'JOT', 'JOY', 'JUG', 'JUT', 'KEG', 'KID',
  'KIN', 'KIT', 'LAD', 'LAG', 'LAP', 'LAX', 'LAY', 'LEA', 'LET', 'LID', 'LIE', 'LIP',
  'LIT', 'LOB', 'LOP', 'LOT', 'LOW', 'LYE', 'MAD', 'MAT', 'MAX', 'MAY', 'MEN', 'MET',
  'MID', 'MIX', 'MOB', 'MOD', 'MOP', 'MOW', 'MUD', 'MUG', 'MUM', 'NAB', 'NAG', 'NAP',
  'NAY', 'NIB', 'NIL', 'NIP', 'NIT', 'NOB', 'NOD', 'NOR', 'NOT', 'NOW', 'NUB', 'NUN',
  'NUT', 'OAF', 'OAK', 'OAR', 'OAT', 'ODD', 'ODE', 'OFF', 'OFT', 'OHM', 'OIL', 'OPT',
  'ORB', 'ORE', 'OUR', 'OUT', 'OVA', 'OWE', 'OWL', 'OWN', 'PAD', 'PAL', 'PAN', 'PAP',
  'PAR', 'PAT', 'PAW', 'PAY', 'PEA', 'PEG', 'PEP', 'PER', 'PET', 'PEW', 'PHI', 'PIT',
  'PLY', 'POD', 'POP', 'POT', 'POW', 'PRY', 'PUB', 'PUG', 'PUN', 'PUP', 'PUS', 'PUT',
  'RAD', 'RAG', 'RAN', 'RAP', 'RAT', 'RAW', 'RAY', 'REP', 'RIB', 'RID', 'RIG', 'RIM',
  'RIP', 'ROB', 'ROD', 'ROE', 'ROT', 'ROW', 'RUB', 'RUE', 'RUG', 'RUT', 'RYE', 'SAC',
  'SAG', 'SAP', 'SAT', 'SAW', 'SAX', 'SET', 'SEW', 'SHE', 'SHY', 'SIP', 'SIR', 'SIS',
  'SKI', 'SLY', 'SOB', 'SOD', 'SOP', 'SOW', 'SPA', 'SPY', 'STY', 'SUB', 'SUE', 'SUM',
  'SUP', 'TAD', 'TAN', 'TAP', 'TAR', 'TAT', 'TAX', 'THE', 'THY', 'TIC', 'TIE', 'TIN',
  'TIP', 'TOE', 'TON', 'TOO', 'TOT', 'TOW', 'TUB', 'TUG', 'TUN', 'URN', 'VAN', 'VAT',
  'VET', 'VEX', 'VIA', 'VIE', 'VOW', 'WAD', 'WAG', 'WAN', 'WAR', 'WAS', 'WAX', 'WAY',
  'WED', 'WEE', 'WHO', 'WHY', 'WIG', 'WIN', 'WIT', 'WOE', 'WOK', 'WON', 'WOO', 'WOW',
  'WRY', 'YAK', 'YAM', 'YAP', 'YAW', 'YEA', 'YEN', 'YEP', 'YES', 'YET', 'YEW', 'YIN',
  'YIP', 'YOU', 'YOW', 'YUM', 'ZAG', 'ZAP', 'ZED', 'ZEN', 'ZIG', 'ZIT',
];

// Lv.4 数字入りワード（実在する身近な英数字語・IT/無線/アニメ/日常系 41語）
export const COMP_WORDS_ALPHANUM = [
  // IT・Web・テック系
  'HTML5', 'CSS3', 'WEB3', 'IPV6', 'HTTP2', 'WIFI6', 'USB3', 'MP3', 'MP4', 'GPT5',
  '2FA', 'MD5', 'UTF8', '404', '5G', '4KTV', '8KTV', 'DDR5', 'WIN11', '64BIT',
  // アニメ・SF・ゲーム系
  'EVA01', 'RX78', 'R2D2', 'C3PO', 'PS5', 'N64', '3DS', 'FF7', 'DQ3', 'Z80',
  // 無線・航空・科学・日常系
  'B747', 'B787', 'A380', 'CQ73', '599TU', '24H', '365D', '7DAYS', 'F1GP', 'H2O',
  'CO2',
];

function buildRandom3NumPool(size = 32) {
  const words = shuffle(COMP_WORDS_3);
  const out = [];
  const used = new Set();
  for (let i = 0; i < words.length && out.length < size; i++) {
    const w = words[i];
    const d = String(Math.floor(Math.random() * 10));
    const item = Math.random() < 0.7 ? `${w}${d}` : `${d}${w}`;
    if (!used.has(item)) {
      used.add(item);
      out.push(item);
    }
  }
  return out;
}

export const DEFAULT_STEP_WPM = 10;
export const DEFAULT_COMP_WPM = 15;

export function resolveModeWpm(mode, wpmPrefs = {}) {
  if (mode === 'comp') {
    return wpmPrefs && wpmPrefs.comp != null ? wpmPrefs.comp : DEFAULT_COMP_WPM;
  }
  return wpmPrefs && wpmPrefs.step != null ? wpmPrefs.step : DEFAULT_STEP_WPM;
}

export function applyManualWpm(mode, nextWpm, wpmPrefs = {}) {
  const safe = [5, 10, 15, 20].includes(Number(nextWpm)) ? Number(nextWpm) : null;
  if (!safe) return { ...(wpmPrefs || {}) };
  if (mode === 'comp') {
    return { ...(wpmPrefs || {}), comp: safe };
  }
  return { ...(wpmPrefs || {}), step: safe };
}

export const COMPREHENSIVE_LEVELS = [
  {
    id: 'lv1',
    name: 'Lv.1 第1段階',
    title: 'アルファベット1文字（A〜Z 全26文字）',
    desc: 'A〜Zの全26文字を重複なしで1回ずつランダム出題！',
    getPool: () => ALPHA_CHARS,
    count: ALPHA_CHARS.length,
    choiceCount: 4,
    inputMode: 'choice',
    recWpm: DEFAULT_COMP_WPM,
    color: '#10b981',
  },
  {
    id: 'lv2',
    name: 'Lv.2 第2段階',
    title: '日常・IT・アニメ3文字（119語・類似4択）',
    desc: 'CAT・WEB・UFOなど身近な3文字！同じ頭文字・1文字違いの類似4択で3文字すべて聴き取ろう',
    getPool: () => COMP_WORDS_3,
    count: 10,
    choiceCount: 4,
    inputMode: 'choice',
    recWpm: DEFAULT_COMP_WPM,
    color: '#0ea5e9',
  },
  {
    id: 'lv3',
    name: 'Lv.3 第3段階',
    title: '3文字単語＋数字1文字（類似4択）',
    desc: '119語×数字0〜9の実戦問題！同単語・別数字と類似単語・同数字のひっかけ4択を突破しよう',
    getPool: () => buildRandom3NumPool(32),
    count: 10,
    choiceCount: 4,
    inputMode: 'choice',
    recWpm: DEFAULT_COMP_WPM,
    color: '#8b5cf6',
  },
  {
    id: 'lv4',
    name: 'Lv.4 最終段階',
    title: '英単語＆数字入りワード（綴り入力）',
    desc: 'COCOA・GOOGLE・GUNDAMに加え、HTML5・R2D2・EVA01など数字入りワードも3〜4問出題！聴き取った綴りを直接入力しよう',
    getPool: () => [...COMP_WORDS_56, ...COMP_WORDS_ALPHANUM],
    count: 10,
    choiceCount: 4,
    inputMode: 'text',
    recWpm: DEFAULT_COMP_WPM,
    color: '#f59e0b',
  },
];

function textToMorseCode(text) {
  return String(text || '')
    .toUpperCase()
    .split('')
    .map((ch) => (MORSE_DICT[ch] ? MORSE_DICT[ch].code : ''))
    .filter(Boolean)
    .join(' ');
}

function formatBreakdown(text) {
  return String(text || '')
    .toUpperCase()
    .split('')
    .map((ch) => {
      const it = MORSE_DICT[ch];
      return it ? `${ch}(${formatMorseDots(it.code)})` : ch;
    })
    .join(' ');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatMorseDots(code) {
  return String(code || '')
    .replace(/\./g, '・')
    .replace(/-/g, '－');
}

function renderMorseBarsHtml(code, activeIdx = -1) {
  return String(code || '')
    .split('')
    .map((ch, idx) => {
      const cls = ch === '-' ? 'mlrn-dah' : 'mlrn-dit';
      const activeCls = idx === activeIdx ? ' is-lit' : '';
      return `<span class="${cls}${activeCls}" data-sym-idx="${idx}" aria-hidden="true"></span>`;
    })
    .join('');
}

function buildTimeline(code, wpm) {
  const unitSec = 1.2 / wpm;
  const segments = [];
  let cursor = 0;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (ch === ' ') {
      // 文字間スペース（初心者でも聴き分けやすいよう少しゆったり4.5ユニット相当）
      cursor += unitSec * 3.5;
      continue;
    }
    if (ch !== '.' && ch !== '-') continue;
    const isDash = ch === '-';
    const durSec = isDash ? unitSec * 3 : unitSec * 1;
    segments.push({ index: i, startSec: cursor, durSec, isDash });
    cursor += durSec;
    if (i < code.length - 1 && code[i + 1] !== ' ') {
      cursor += unitSec * 1;
    }
  }
  return { segments, totalSec: cursor, unitSec };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { cleared: {}, bestQuiz: {}, keyedChars: {}, compCleared: {}, compBest: {} };
    const parsed = JSON.parse(raw);
    return {
      cleared: parsed && typeof parsed.cleared === 'object' && parsed.cleared ? parsed.cleared : {},
      bestQuiz: parsed && typeof parsed.bestQuiz === 'object' && parsed.bestQuiz ? parsed.bestQuiz : {},
      keyedChars: parsed && typeof parsed.keyedChars === 'object' && parsed.keyedChars ? parsed.keyedChars : {},
      compCleared: parsed && typeof parsed.compCleared === 'object' && parsed.compCleared ? parsed.compCleared : {},
      compBest: parsed && typeof parsed.compBest === 'object' && parsed.compBest ? parsed.compBest : {},
    };
  } catch (_) {
    return { cleared: {}, bestQuiz: {}, keyedChars: {}, compCleared: {}, compBest: {} };
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (_) {
    // ignore storage errors
  }
}

export function calcDashThresholdMs(wpm) {
  const safeWpm = Number(wpm) > 0 ? Number(wpm) : 10;
  const unitMs = 1200 / safeWpm; // 5wpm->240ms, 10wpm->120ms, 15wpm->80ms, 20wpm->60ms
  return Math.max(155, Math.min(380, Math.round(unitMs * 2.0)));
}

export function countValidClearedStages(clearedMap) {
  if (!clearedMap || typeof clearedMap !== 'object') return 0;
  return STAGES.filter((s) => Boolean(clearedMap[s.id])).length;
}

export function shouldIgnoreKeyEvent(e) {
  if (!e) return true;
  if (e.isComposing) return true;
  if (e.metaKey || e.ctrlKey || e.altKey) return true;
  const target = e.target;
  const tag = target && target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(target && target.isContentEditable)) {
    return true;
  }
  return false;
}

/**
 * Lv.4 綴り入力の正規化：全角英数字・全角スペース・小文字・前後空白を半角大文字へ変換
 */
export function normalizeMorseAnswer(raw) {
  return String(raw ?? '')
    .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/\u3000/g, ' ')
    .trim()
    .toUpperCase();
}

/**
 * 正解と入力文字列を1文字ずつ比較（UI見比べ・自動テスト両用）
 */
export function compareAnswerChars(rawInput, rawTarget) {
  const input = normalizeMorseAnswer(rawInput);
  const target = normalizeMorseAnswer(rawTarget);
  const len = Math.max(target.length, input.length);
  const cells = [];
  for (let i = 0; i < len; i++) {
    const exp = target[i] || '';
    const got = input[i] || '';
    let status = 'match';
    if (!exp && got) status = 'extra';
    else if (exp && !got) status = 'missing';
    else if (exp !== got) status = 'mismatch';
    cells.push({ index: i, expected: exp, actual: got, status });
  }
  return cells;
}

export function judgeMorseAnswer(rawInput, rawTarget) {
  const normalizedInput = normalizeMorseAnswer(rawInput);
  const target = normalizeMorseAnswer(rawTarget);
  return {
    normalizedInput,
    target,
    isCorrect: normalizedInput.length > 0 && normalizedInput === target,
    charDiff: compareAnswerChars(normalizedInput, target),
  };
}

function hammingDistance(a, b) {
  if (!a || !b || a.length !== b.length) return Infinity;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diff += 1;
  }
  return diff;
}

function getAll3LetterCandidates(wordPool = COMP_WORDS_3) {
  const set = new Set();
  for (const w of wordPool) {
    if (typeof w === 'string' && w.length === 3) set.add(w);
  }
  for (const w of COMP_WORDS_3) set.add(w);
  for (const w of LV2_EXTRA_DECOYS) set.add(w);
  return Array.from(set);
}

/**
 * 3文字単語に対して類似単語（同頭文字 or 1文字違い）を優先抽出する
 */
function pickSimilarWords3(targetWord, wordPool = COMP_WORDS_3, needed = 3, opts = {}) {
  const { minSameFirst = 2, exclude = new Set() } = opts;
  const candidates = getAll3LetterCandidates(wordPool).filter(
    (w) => w !== targetWord && !exclude.has(w)
  );
  const dictSet = new Set(wordPool);

  // 辞書収録語を優先しつつ、不足分は自然な3文字補完語を使用
  const sortByDictFirst = (list) => {
    const inDict = shuffle(list.filter((w) => dictSet.has(w)));
    const extra = shuffle(list.filter((w) => !dictSet.has(w)));
    return [...inDict, ...extra];
  };

  // Tier 1: 同頭文字 かつ 2文字一致（1文字違い）
  const tier1 = sortByDictFirst(
    candidates.filter((w) => w[0] === targetWord[0] && hammingDistance(w, targetWord) === 1)
  );
  // Tier 2: 同頭文字（2文字違い）
  const tier2 = sortByDictFirst(
    candidates.filter((w) => w[0] === targetWord[0] && hammingDistance(w, targetWord) > 1)
  );
  // Tier 3: 頭文字違い かつ 2文字一致（末尾2文字一致など）
  const tier3 = sortByDictFirst(
    candidates.filter((w) => w[0] !== targetWord[0] && hammingDistance(w, targetWord) === 1)
  );
  // Tier 4: その他（同末尾など）
  const tier4 = sortByDictFirst(
    candidates.filter((w) => w[0] !== targetWord[0] && hammingDistance(w, targetWord) > 1)
  );

  const picked = [];
  const used = new Set([targetWord, ...exclude]);
  const pushUnique = (w) => {
    if (!w || used.has(w) || picked.length >= needed) return false;
    used.add(w);
    picked.push(w);
    return true;
  };

  // 1) まず最低 minSameFirst 個は同頭文字から（Tier1優先→Tier2）
  const targetSameFirst = Math.min(needed, minSameFirst);
  for (const w of tier1) {
    if (picked.length >= targetSameFirst) break;
    pushUnique(w);
  }
  for (const w of tier2) {
    if (picked.length >= targetSameFirst) break;
    pushUnique(w);
  }
  // 万一候補辞書に同頭文字が極端に少ない場合の安全フォールバック
  if (picked.length < targetSameFirst) {
    for (const ch of ['A', 'E', 'N', 'R', 'S', 'T', 'O', 'P']) {
      if (picked.length >= targetSameFirst) break;
      const synth = `${targetWord.slice(0, 2)}${ch}`;
      if (synth !== targetWord) pushUnique(synth);
    }
  }

  // 2) 残り枠は Tier1 → Tier3（1文字違い）→ Tier2（同頭文字）→ Tier4 の順で埋める
  for (const bucket of [tier1, tier3, tier2, tier4]) {
    for (const w of bucket) {
      if (picked.length >= needed) break;
      pushUnique(w);
    }
  }
  return picked;
}

export function buildLv2Choices(target, wordPool = COMP_WORDS_3, choiceCount = 4) {
  const distractors = pickSimilarWords3(target, wordPool, Math.max(3, choiceCount - 1), {
    minSameFirst: 2,
  });
  return shuffle([target, ...distractors]);
}

function parseLv3Target(target) {
  const s = String(target || '').toUpperCase();
  if (/^[A-Z]{3}[0-9]$/.test(s)) {
    return { word: s.slice(0, 3), digit: s[3], digitFirst: false };
  }
  if (/^[0-9][A-Z]{3}$/.test(s)) {
    return { word: s.slice(1, 4), digit: s[0], digitFirst: true };
  }
  return null;
}

function formatLv3Item(word, digit, digitFirst) {
  return digitFirst ? `${digit}${word}` : `${word}${digit}`;
}

export function buildLv3Choices(target, wordPool = COMP_WORDS_3, choiceCount = 4) {
  const parsed = parseLv3Target(target);
  const needed = Math.max(3, choiceCount - 1);
  if (!parsed) {
    const fallback = shuffle(buildRandom3NumPool(16).filter((x) => x !== target)).slice(0, needed);
    return shuffle([target, ...fallback]);
  }

  const { word, digit, digitFirst } = parsed;
  // 必ず「同単語＋別数字」(1〜2個) と「類似単語＋同数字」(1〜2個) を組み合わせる
  const sameWordCount = Math.random() < 0.5 ? 1 : 2;
  const sameDigitCount = Math.max(1, needed - sameWordCount);

  const otherDigits = shuffle(NUM_CHARS.filter((d) => d !== digit)).slice(0, sameWordCount);
  const sameWordDistractors = otherDigits.map((d) => formatLv3Item(word, d, digitFirst));

  const similarWords = pickSimilarWords3(word, wordPool, sameDigitCount, {
    minSameFirst: 1,
  });
  const sameDigitDistractors = similarWords.map((w) => formatLv3Item(w, digit, digitFirst));

  const uniqueDistractors = [];
  const seen = new Set([target]);
  for (const item of [...sameWordDistractors, ...sameDigitDistractors]) {
    if (!seen.has(item) && uniqueDistractors.length < needed) {
      seen.add(item);
      uniqueDistractors.push(item);
    }
  }
  return shuffle([target, ...uniqueDistractors]);
}

export function buildComprehensiveQuestions(level) {
  const lv = typeof level === 'string'
    ? (COMPREHENSIVE_LEVELS.find((l) => l.id === level) || COMPREHENSIVE_LEVELS[0])
    : (level || COMPREHENSIVE_LEVELS[0]);

  if (lv.id === 'lv2') {
    const pool = typeof lv.getPool === 'function' ? lv.getPool() : COMP_WORDS_3;
    const targets = shuffle(pool).slice(0, lv.count);
    return targets.map((target) => ({
      target,
      choices: buildLv2Choices(target, pool, lv.choiceCount),
      inputMode: 'choice',
    }));
  }

  if (lv.id === 'lv3') {
    const pool = typeof lv.getPool === 'function' ? lv.getPool() : buildRandom3NumPool(32);
    const targets = shuffle(pool).slice(0, lv.count);
    return targets.map((target) => ({
      target,
      choices: buildLv3Choices(target, COMP_WORDS_3, lv.choiceCount),
      inputMode: 'choice',
    }));
  }

  if (lv.id === 'lv4' || lv.inputMode === 'text') {
    const total = lv.count || 10;
    const numCount = Math.random() < 0.5 ? 3 : 4; // 必ず3〜4問は数字入りワード
    const alphaCount = Math.max(0, total - numCount);
    const numTargets = shuffle(COMP_WORDS_ALPHANUM).slice(0, numCount);
    const alphaTargets = shuffle(COMP_WORDS_56).slice(0, alphaCount);
    const targets = shuffle([...numTargets, ...alphaTargets]);
    return targets.map((target) => ({
      target,
      choices: [],
      inputMode: 'text',
    }));
  }

  const pool = typeof lv.getPool === 'function' ? lv.getPool() : lv.pool;
  return buildQuizQuestions(pool, lv.count, lv.choiceCount);
}

export function buildSharePayload({ stage, progress, quiz, wpm, best = 0, extraSummary = '', compLevel = null }) {
  const alphaStages = STAGES.filter((s) => !s.optional);
  const alphaTotal = alphaStages.length;
  const alphaCleared = alphaStages.filter((s) => Boolean(progress && progress.cleared && progress.cleared[s.id])).length;
  const hasFinishedQuiz = Boolean(quiz && quiz.finished && Array.isArray(quiz.questions) && quiz.questions.length > 0);
  const playedWpm = (hasFinishedQuiz && quiz.wpm) || wpm;

  let rank = 'C';
  let scoreText = '';
  if (hasFinishedQuiz) {
    const totalQ = quiz.questions.length;
    const accuracy = quiz.correct / totalQ;
    rank = accuracy === 1 ? 'S' : accuracy >= CLEAR_THRESHOLD ? 'A' : accuracy >= 0.5 ? 'B' : 'C';
    scoreText = `${quiz.correct}/${totalQ}問正解 (${quiz.score}点)`;
  } else {
    rank = alphaCleared >= alphaTotal ? 'S' : alphaCleared >= 2 ? 'A' : alphaCleared >= 1 ? 'B' : 'C';
    scoreText = `A〜Z進捗 ${alphaCleared}/${alphaTotal} ステージ (ベスト ${best}点)`;
  }

  let extra = extraSummary;
  if (!extra) {
    if (hasFinishedQuiz && quiz.isComprehensive && compLevel) {
      if (compLevel.inputMode === 'text') {
        extra = `総合テスト ${compLevel.name}「${compLevel.title}」全${quiz.questions.length}問・綴り入力（数字入りワードあり）(${playedWpm} WPM)`;
      } else {
        extra = `総合テスト ${compLevel.name}「${compLevel.title}」(${playedWpm} WPM)`;
      }
    } else if (stage) {
      extra = `${stage.name}「${stage.title}」挑戦中！(${playedWpm} WPM)`;
    }
  }

  return {
    gameTitle: meta.title,
    scoreText,
    rank,
    extra,
  };
}

export function buildQuizQuestions(stageChars, count = stageChars.length, choiceCount = 4) {
  const pool = [];
  let bag = shuffle(stageChars);
  let lastChar = null;
  for (let i = 0; i < count; i++) {
    if (bag.length === 0) {
      bag = shuffle(stageChars);
    }
    if (bag.length > 1 && bag[0] === lastChar) {
      const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
      [bag[0], bag[swapIdx]] = [bag[swapIdx], bag[0]];
    }
    const target = bag.shift();
    lastChar = target;
    const others = shuffle(stageChars.filter((c) => c !== target)).slice(0, Math.max(3, choiceCount - 1));
    const choices = shuffle([target, ...others]);
    pool.push({
      target,
      choices,
    });
  }
  return pool;
}

const STYLES = `
.mlrn-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 540px;
  background:
    radial-gradient(circle at 12% 10%, rgba(14, 165, 233, 0.15), transparent 42%),
    radial-gradient(circle at 88% 88%, rgba(245, 158, 11, 0.14), transparent 46%),
    linear-gradient(155deg, #f0f9ff 0%, #ffffff 52%, #fefce8 100%);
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
.mlrn-root *, .mlrn-root *::before, .mlrn-root *::after {
  box-sizing: border-box;
}
.mlrn-bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(14, 165, 233, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(14, 165, 233, 0.06) 1px, transparent 1px);
  background-size: 32px 32px;
  pointer-events: none;
  z-index: 0;
}
.mlrn-wrap {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 840px;
  margin: 0 auto;
  padding: 6px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

/* Top Bar */
.mlrn-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  background: rgba(255, 255, 255, 0.92);
  border: 2px solid #e0f2fe;
  border-radius: 18px;
  padding: 10px 14px;
  box-shadow: 0 6px 18px rgba(14, 165, 233, 0.08);
}
.mlrn-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.mlrn-brand-icon {
  width: 40px;
  height: 40px;
  border-radius: 13px;
  background: linear-gradient(135deg, #0ea5e9, #38bdf8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
  box-shadow: 0 4px 10px rgba(14, 165, 233, 0.28);
}
.mlrn-brand-title {
  font-size: 17px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.15;
  display: flex;
  align-items: center;
  gap: 6px;
}
.mlrn-step-pill {
  font-size: 11px;
  font-weight: 800;
  color: #0369a1;
  background: #e0f2fe;
  border-radius: 999px;
  padding: 2px 8px;
}
.mlrn-brand-sub {
  font-size: 11px;
  color: #64748b;
  margin-top: 2px;
}
.mlrn-top-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-wpm-group {
  display: inline-flex;
  background: #f1f5f9;
  border-radius: 12px;
  padding: 3px;
  gap: 2px;
}
.mlrn-wpm-btn {
  border: none;
  background: transparent;
  color: #475569;
  font-size: 11px;
  font-weight: 700;
  padding: 5px 8px;
  border-radius: 9px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.mlrn-wpm-btn.is-active {
  background: #0ea5e9;
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(14, 165, 233, 0.32);
}
.mlrn-best-badge {
  font-size: 12px;
  font-weight: 800;
  color: #b45309;
  background: #fef3c7;
  border: 1.5px solid #fde68a;
  border-radius: 999px;
  padding: 5px 10px;
}
.mlrn-exit-btn {
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 11px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.mlrn-exit-btn:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

/* Stage Selector (Compact Combined Header) */
.mlrn-stage-panel {
  background: rgba(255, 255, 255, 0.94);
  border: 2px solid #e0f2fe;
  border-radius: 16px;
  padding: 8px 12px;
  box-shadow: 0 4px 14px rgba(14, 165, 233, 0.06);
}
.mlrn-progress-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 7px;
  flex-wrap: wrap;
}
.mlrn-progress-label {
  font-size: 12px;
  font-weight: 800;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 6px;
}
.mlrn-progress-bar-wrap {
  flex: 1;
  min-width: 90px;
  height: 8px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}
.mlrn-progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #0ea5e9, #10b981);
  border-radius: 999px;
  transition: width 0.35s ease;
}
.mlrn-stage-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
}
@media (max-width: 700px) {
  .mlrn-stage-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 440px) {
  .mlrn-stage-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.mlrn-stage-btn {
  position: relative;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
  border-radius: 9px;
  padding: 3px 7px;
  text-align: left;
  cursor: pointer;
  transition: all 0.16s ease;
  display: flex;
  flex-direction: column;
  gap: 0;
}
.mlrn-stage-btn:hover {
  transform: translateY(-1px);
  border-color: #93c5fd;
  background: #ffffff;
}
.mlrn-stage-btn.is-active {
  background: #ffffff;
  border-color: var(--stg-color, #0ea5e9);
  box-shadow: 0 3px 10px rgba(14, 165, 233, 0.16);
}
.mlrn-stage-btn.is-cleared {
  background: #f0fdf4;
  border-color: #86efac;
}
.mlrn-stage-btn.is-cleared.is-active {
  background: #ffffff;
  border-color: var(--stg-color, #10b981);
}
.mlrn-stage-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10px;
  font-weight: 800;
  color: #475569;
}
.mlrn-stage-btn.is-active .mlrn-stage-head {
  color: var(--stg-color, #0ea5e9);
}
.mlrn-stage-chars {
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.03em;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mlrn-stage-opt {
  font-size: 9px;
  font-weight: 800;
  color: #0e7490;
  background: #cffafe;
  padding: 0 5px;
  border-radius: 999px;
}

/* Stage Header & Tabs */
.mlrn-main-card {
  background: rgba(255, 255, 255, 0.96);
  border: 2px solid #e0f2fe;
  border-radius: 16px;
  padding: 9px 12px;
  box-shadow: 0 8px 22px rgba(14, 165, 233, 0.08);
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.mlrn-stage-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-stage-info h2 {
  margin: 0;
  font-size: 14.5px;
  font-weight: 900;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mlrn-stage-info p {
  margin: 2px 0 0;
  font-size: 12px;
  color: #64748b;
}
.mlrn-clear-tag {
  font-size: 11px;
  font-weight: 800;
  color: #047857;
  background: #d1fae5;
  border: 1px solid #6ee7b7;
  border-radius: 999px;
  padding: 2px 9px;
}

/* LED Beacon Widget */
.mlrn-led-box {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 999px;
  padding: 6px 14px 6px 10px;
}
.mlrn-led-lamp {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #cbd5e1;
  border: 2px solid #94a3b8;
  transition: background 0.05s ease, box-shadow 0.05s ease, transform 0.05s ease;
}
.mlrn-led-lamp.is-on {
  background: #fbbf24;
  border-color: #f59e0b;
  box-shadow: 0 0 0 5px rgba(251, 191, 36, 0.35), 0 0 18px rgba(245, 158, 11, 0.75);
  transform: scale(1.1);
}
.mlrn-led-text {
  font-size: 12px;
  font-weight: 800;
  color: #475569;
  min-width: 78px;
}
.mlrn-led-box.is-on {
  border-color: #fbbf24;
  background: #fffbeb;
}
.mlrn-led-box.is-on .mlrn-led-text {
  color: #b45309;
}

/* 3 Learning Tabs */
.mlrn-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  background: #f1f5f9;
  padding: 4px;
  border-radius: 14px;
}
.mlrn-tab-btn {
  border: none;
  background: transparent;
  color: #475569;
  font-size: 13px;
  font-weight: 800;
  padding: 7px 8px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.16s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-align: center;
}
.mlrn-tab-btn:hover {
  color: #0f172a;
}
.mlrn-tab-btn.is-active {
  background: #ffffff;
  color: #0284c7;
  box-shadow: 0 4px 12px rgba(14, 165, 233, 0.18);
}
@media (max-width: 520px) {
  .mlrn-tab-btn {
    font-size: 12px;
    padding: 9px 4px;
    flex-direction: column;
    gap: 2px;
  }
}

/* Visual Morse Bars */
.mlrn-morse-bars {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 18px;
}
.mlrn-dit {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #0ea5e9;
  transition: transform 0.08s ease, background 0.08s ease;
}
.mlrn-dah {
  display: inline-block;
  width: 34px;
  height: 12px;
  border-radius: 999px;
  background: #f59e0b;
  transition: transform 0.08s ease, background 0.08s ease;
}
.mlrn-dit.is-lit, .mlrn-dah.is-lit {
  background: #ef4444;
  transform: scale(1.22);
  box-shadow: 0 0 10px rgba(239, 68, 68, 0.45);
}

/* Tab 1: Learn Cards */
.mlrn-learn-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.mlrn-learn-hint {
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
}
.mlrn-btn {
  border: none;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 800;
  padding: 9px 15px;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.15s ease, background 0.15s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.mlrn-btn:active {
  transform: scale(0.97);
}
.mlrn-btn-primary {
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(14, 165, 233, 0.3);
}
.mlrn-btn-primary:hover {
  box-shadow: 0 6px 16px rgba(14, 165, 233, 0.4);
}
.mlrn-btn-amber {
  background: linear-gradient(135deg, #f59e0b, #ea580c);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}
.mlrn-btn-emerald {
  background: linear-gradient(135deg, #10b981, #059669);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}
.mlrn-btn-soft {
  background: #f1f5f9;
  color: #334155;
  border: 1.5px solid #cbd5e1;
}
.mlrn-btn-soft:hover {
  background: #e2e8f0;
}

.mlrn-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
  gap: 10px;
}
.mlrn-card-grid.is-compact {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 7px;
}
.mlrn-char-card {
  border: 2px solid #e2e8f0;
  background: #ffffff;
  border-radius: 16px;
  padding: 12px 8px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
  transition: all 0.16s ease;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.04);
}
.mlrn-card-grid.is-compact .mlrn-char-card {
  padding: 8px 6px;
  gap: 4px;
  border-radius: 13px;
}
.mlrn-char-card .mlrn-morse-bars {
  gap: 4px;
  max-width: 100%;
  justify-content: center;
}
.mlrn-char-card .mlrn-dit {
  width: 9px;
  height: 9px;
}
.mlrn-char-card .mlrn-dah {
  width: 19px;
  height: 9px;
}
.mlrn-card-grid.is-compact .mlrn-char-big {
  font-size: 26px;
}
.mlrn-card-grid.is-compact .mlrn-char-dots {
  font-size: 13px;
  letter-spacing: 0.04em;
}
.mlrn-card-grid.is-compact .mlrn-char-kana {
  font-size: 10.5px;
  padding: 1px 6px;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (max-width: 680px) {
  .mlrn-card-grid.is-compact {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.mlrn-char-card:hover {
  transform: translateY(-2px);
  border-color: #38bdf8;
  box-shadow: 0 8px 18px rgba(14, 165, 233, 0.14);
}
.mlrn-char-card.is-selected {
  border-color: #0ea5e9;
  background: linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%);
  box-shadow: 0 8px 20px rgba(14, 165, 233, 0.22);
}
.mlrn-char-card.is-playing {
  border-color: #f59e0b;
  background: linear-gradient(180deg, #fffbeb 0%, #ffffff 100%);
  transform: translateY(-2px) scale(1.02);
}
.mlrn-char-big {
  font-size: 38px;
  font-weight: 900;
  line-height: 1;
  color: #0f172a;
}
.mlrn-char-phonetic {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
}
.mlrn-char-dots {
  font-size: 16px;
  font-weight: 900;
  color: #0369a1;
  letter-spacing: 0.08em;
}
.mlrn-char-kana {
  font-size: 12px;
  font-weight: 800;
  color: #b45309;
  background: #fef3c7;
  padding: 2px 9px;
  border-radius: 999px;
}

/* Spotlight Mnemonic Panel */
.mlrn-spotlight {
  background: linear-gradient(135deg, #f0f9ff 0%, #fffbeb 100%);
  border: 2px solid #bae6fd;
  border-radius: 16px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.mlrn-spotlight-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 220px;
}
.mlrn-spotlight-badge {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: #ffffff;
  border: 2px solid #38bdf8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  font-weight: 900;
  color: #0284c7;
  flex-shrink: 0;
  box-shadow: 0 4px 10px rgba(14, 165, 233, 0.15);
}
.mlrn-spotlight-title {
  font-size: 14px;
  font-weight: 900;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-spotlight-tip {
  margin-top: 4px;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  line-height: 1.45;
}

/* Tab 2: Mini Quiz */
.mlrn-quiz-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.mlrn-quiz-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 7px 12px;
}
.mlrn-quiz-stat {
  font-size: 12px;
  font-weight: 800;
  color: #334155;
}
.mlrn-quiz-stage {
  background: linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%);
  border: 2px solid #bae6fd;
  border-radius: 16px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}
.mlrn-quiz-mid-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
}
.mlrn-quiz-prompt {
  font-size: 14px;
  font-weight: 800;
  color: #0369a1;
}
.mlrn-big-led {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #e2e8f0;
  border: 3px solid #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  transition: all 0.06s ease;
}
.mlrn-big-led.is-on {
  background: #fbbf24;
  border-color: #f59e0b;
  box-shadow: 0 0 0 8px rgba(251, 191, 36, 0.3), 0 0 22px rgba(245, 158, 11, 0.7);
  transform: scale(1.08);
}
.mlrn-quiz-feedback {
  min-height: 22px;
  font-size: 14px;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-quiz-feedback.is-ok { color: #059669; }
.mlrn-quiz-feedback.is-ng { color: #e11d48; }

.mlrn-choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.mlrn-choice-btn {
  position: relative;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  border-radius: 14px;
  padding: 12px 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 26px;
  font-weight: 900;
  color: #0f172a;
  min-width: 0;
  word-break: break-word;
  overflow-wrap: anywhere;
  transition: all 0.14s ease;
  box-shadow: 0 3px 8px rgba(15, 23, 42, 0.05);
}
.mlrn-choice-btn:hover:not(:disabled) {
  border-color: #0ea5e9;
  background: #f0f9ff;
  transform: translateY(-2px);
}
.mlrn-choice-btn:disabled {
  cursor: default;
}
.mlrn-choice-key {
  position: absolute;
  left: 10px;
  top: 8px;
  font-size: 11px;
  font-weight: 800;
  color: #64748b;
  background: #f1f5f9;
  border-radius: 6px;
  padding: 2px 6px;
}
@media (max-width: 520px) {
  .mlrn-choice-btn {
    padding: 24px 8px 10px;
    font-size: 20px;
  }
  .mlrn-choice-key {
    left: 7px;
    top: 5px;
    font-size: 10px;
    padding: 1px 5px;
  }
}
.mlrn-choice-btn.is-correct {
  border-color: #10b981;
  background: #ecfdf5;
  color: #047857;
}
.mlrn-choice-btn.is-wrong {
  border-color: #f43f5e;
  background: #fff1f2;
  color: #be123c;
}

/* Quiz Result */
.mlrn-result-card {
  background: linear-gradient(155deg, #f0f9ff 0%, #ffffff 55%, #ecfdf5 100%);
  border: 2px solid #7dd3fc;
  border-radius: 20px;
  padding: 20px 16px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.mlrn-result-badge {
  font-size: 15px;
  font-weight: 900;
  padding: 6px 16px;
  border-radius: 999px;
}
.mlrn-result-badge.is-clear {
  background: #d1fae5;
  color: #047857;
  border: 2px solid #34d399;
}
.mlrn-result-badge.is-retry {
  background: #fef3c7;
  color: #b45309;
  border: 2px solid #fbbf24;
}
.mlrn-result-score {
  font-size: 36px;
  font-weight: 900;
  color: #0284c7;
  line-height: 1.1;
}
.mlrn-result-meta {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
  font-size: 13px;
  font-weight: 800;
  color: #334155;
}
.mlrn-miss-list {
  width: 100%;
  max-width: 520px;
  background: #ffffff;
  border: 1.5px solid #fecdd3;
  border-radius: 14px;
  padding: 10px 12px;
  text-align: left;
}
.mlrn-miss-title {
  font-size: 12px;
  font-weight: 800;
  color: #be123c;
  margin-bottom: 8px;
}
.mlrn-miss-chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-miss-chip {
  border: 1.5px solid #fda4af;
  background: #fff1f2;
  color: #9f1239;
  border-radius: 10px;
  padding: 5px 10px;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}
.mlrn-result-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 4px;
}

/* Tab 3: Telegraph Key Pad */
.mlrn-key-wrap {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mlrn-key-pills {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mlrn-key-pill {
  border: 2px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  font-size: 13px;
  font-weight: 900;
  min-width: 36px;
  height: 30px;
  padding: 0 9px;
  border-radius: 9px;
  cursor: pointer;
  transition: all 0.14s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.mlrn-key-pill.is-done {
  background: #ecfdf5;
  border-color: #6ee7b7;
  color: #047857;
}
.mlrn-key-pill.is-active {
  background: #0ea5e9;
  border-color: #0284c7;
  color: #ffffff;
  box-shadow: 0 4px 10px rgba(14, 165, 233, 0.28);
}

.mlrn-key-board {
  background: linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%);
  border: 2px solid #bae6fd;
  border-radius: 18px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}
.mlrn-key-target-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
}
.mlrn-key-target-letter {
  width: 62px;
  height: 62px;
  border-radius: 18px;
  background: #ffffff;
  border: 3px solid #0ea5e9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  font-weight: 900;
  color: #0f172a;
  box-shadow: 0 5px 12px rgba(14, 165, 233, 0.16);
}
.mlrn-key-guide {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  text-align: left;
}
.mlrn-key-guide-label {
  font-size: 11.5px;
  font-weight: 800;
  color: #64748b;
}
.mlrn-key-input-display {
  min-height: 38px;
  min-width: 240px;
  padding: 5px 14px;
  background: #ffffff;
  border: 2px dashed #94a3b8;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 900;
  color: #0f172a;
}
.mlrn-key-input-display.is-ok {
  border-style: solid;
  border-color: #10b981;
  background: #ecfdf5;
}
.mlrn-key-input-display.is-ng {
  border-style: solid;
  border-color: #f43f5e;
  background: #fff1f2;
}
.mlrn-key-placeholder {
  font-size: 13px;
  font-weight: 700;
  color: #94a3b8;
}

/* Live Press Meter */
.mlrn-meter-wrap {
  width: 100%;
  max-width: 300px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.mlrn-meter-track {
  position: relative;
  height: 12px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}
.mlrn-meter-fill {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #0ea5e9 0%, #f59e0b 100%);
  border-radius: 999px;
  transition: width 0.03s linear;
}
.mlrn-meter-mark {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 3px;
  background: #0f172a;
  opacity: 0.45;
}
.mlrn-meter-labels {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 800;
  color: #64748b;
}

/* Big Tactile Telegraph Key Button */
.mlrn-telegraph-btn {
  width: 100%;
  max-width: 380px;
  height: 82px;
  border-radius: 22px;
  border: 3px solid #0284c7;
  background: linear-gradient(180deg, #38bdf8 0%, #0ea5e9 55%, #0284c7 100%);
  color: #ffffff;
  font-size: 19px;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 7px 0 #0369a1, 0 11px 20px rgba(14, 165, 233, 0.32);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  transition: transform 0.05s ease, box-shadow 0.05s ease, background 0.05s ease;
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
}
.mlrn-telegraph-btn .mlrn-key-sub {
  font-size: 12px;
  font-weight: 700;
  opacity: 0.92;
}
.mlrn-telegraph-btn.is-pressed {
  transform: translateY(7px);
  box-shadow: 0 2px 0 #b45309, 0 4px 14px rgba(245, 158, 11, 0.45);
  border-color: #d97706;
  background: linear-gradient(180deg, #fbbf24 0%, #f59e0b 100%);
}
.mlrn-key-feedback {
  min-height: 28px;
  font-size: 15px;
  font-weight: 900;
}
.mlrn-key-feedback.is-ok { color: #059669; }
.mlrn-key-feedback.is-ng { color: #e11d48; }
.mlrn-key-feedback.is-info { color: #0369a1; }

.mlrn-key-master-banner {
  background: linear-gradient(135deg, #ecfdf5, #fefce8);
  border: 2px solid #34d399;
  border-radius: 16px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.mlrn-toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: #0f172a;
  color: #ffffff;
  font-size: 13px;
  font-weight: 800;
  padding: 10px 18px;
  border-radius: 999px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.25);
  z-index: 999;
  pointer-events: none;
}
.mlrn-comp-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 10px;
}
.mlrn-comp-card {
  text-align: left;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 12px;
  cursor: pointer;
  transition: all 0.14s ease;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.mlrn-comp-card:hover {
  border-color: var(--lv-color, #0ea5e9);
  background: #ffffff;
  transform: translateY(-1px);
}
.mlrn-comp-card.is-active {
  border-color: var(--lv-color, #0ea5e9);
  background: #f0f9ff;
  box-shadow: 0 4px 12px rgba(14, 165, 233, 0.14);
}
.mlrn-comp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 13px;
  font-weight: 900;
}
.mlrn-comp-title {
  font-size: 14px;
  font-weight: 900;
  color: #0f172a;
}
.mlrn-comp-desc {
  font-size: 11.5px;
  color: #475569;
  line-height: 1.4;
}
.mlrn-comp-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 11px;
  font-weight: 800;
  color: #64748b;
  margin-top: 2px;
}
.mlrn-choices.is-six {
  grid-template-columns: repeat(3, 1fr);
}

/* Lv.4 Typing Input Mode */
.mlrn-type-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: #ffffff;
  border: 2px solid #e0f2fe;
  border-radius: 16px;
  padding: 12px 14px;
}
.mlrn-slot-guide {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.mlrn-slot-meta {
  font-size: 12px;
  font-weight: 800;
  color: #0369a1;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}
.mlrn-char-slots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
  max-width: 100%;
}
.mlrn-char-slot {
  width: 42px;
  height: 46px;
  border-radius: 12px;
  border: 2px dashed #94a3b8;
  background: #f8fafc;
  color: #0f172a;
  font-size: 22px;
  font-weight: 900;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.12s ease, background 0.12s ease, transform 0.12s ease;
}
.mlrn-char-slot.is-current {
  border-style: solid;
  border-color: #0ea5e9;
  background: #f0f9ff;
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.16);
}
.mlrn-char-slot.is-filled {
  border-style: solid;
  border-color: #0284c7;
  background: #ffffff;
}
.mlrn-char-slot.is-over {
  border-style: solid;
  border-color: #f59e0b;
  background: #fffbeb;
  color: #b45309;
}
.mlrn-type-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
}
.mlrn-type-input {
  width: 100%;
  min-width: 0;
  padding: 12px 14px;
  border-radius: 14px;
  border: 2px solid #93c5fd;
  background: #f8fafc;
  color: #0f172a;
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-align: center;
  text-transform: uppercase;
  outline: none;
  user-select: text;
  -webkit-user-select: text;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}
.mlrn-type-input::placeholder {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: none;
  color: #94a3b8;
}
.mlrn-type-input:focus {
  border-color: #0ea5e9;
  background: #ffffff;
  box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.18);
}
.mlrn-type-input:disabled {
  background: #f1f5f9;
  color: #475569;
  border-color: #cbd5e1;
}
.mlrn-type-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-type-actions .mlrn-btn {
  flex: 1 1 160px;
  min-width: 0;
}
.mlrn-type-hint {
  min-height: 18px;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-align: center;
}
.mlrn-type-hint.is-warn {
  color: #d97706;
}

/* Character-by-character comparison after answering Lv.4 */
.mlrn-diff-card {
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-x: auto;
}
.mlrn-diff-card.is-ok {
  background: #f0fdf4;
  border-color: #86efac;
}
.mlrn-diff-card.is-ng {
  background: #fff1f2;
  border-color: #fda4af;
}
.mlrn-diff-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.mlrn-diff-label {
  width: 44px;
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 900;
  color: #475569;
  text-align: right;
}
.mlrn-diff-cells {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  min-width: 0;
}
.mlrn-diff-cell {
  width: 34px;
  height: 36px;
  border-radius: 9px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  font-size: 17px;
  font-weight: 900;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.mlrn-diff-cell.is-target-ok {
  border-color: #34d399;
  background: #ecfdf5;
  color: #047857;
}
.mlrn-diff-cell.is-target-miss {
  border-color: #f59e0b;
  background: #fef3c7;
  color: #92400e;
}
.mlrn-diff-cell.is-match {
  border-color: #10b981;
  background: #d1fae5;
  color: #065f46;
}
.mlrn-diff-cell.is-mismatch,
.mlrn-diff-cell.is-missing,
.mlrn-diff-cell.is-extra {
  border-color: #f43f5e;
  background: #ffe4e6;
  color: #be123c;
}
.mlrn-diff-cell.is-empty-target {
  border-style: dashed;
  border-color: #cbd5e1;
  background: transparent;
  color: #94a3b8;
}
.mlrn-diff-breakdown {
  font-size: 11.5px;
  font-weight: 700;
  color: #475569;
  word-break: break-word;
  overflow-wrap: anywhere;
  text-align: center;
}

@media (max-width: 600px) {
  .mlrn-comp-grid { grid-template-columns: 1fr; }
  .mlrn-choices.is-six { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 440px) {
  .mlrn-type-wrap {
    padding: 10px;
  }
  .mlrn-char-slot {
    width: 36px;
    height: 40px;
    font-size: 19px;
    border-radius: 10px;
  }
  .mlrn-diff-cell {
    width: 30px;
    height: 32px;
    font-size: 15px;
  }
  .mlrn-diff-label {
    width: 34px;
    font-size: 10.5px;
  }
}
`;

export function mount(container, ctx = {}) {
  // Inject scoped styles
  let styleEl = document.getElementById(STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = STYLES;
    document.head.appendChild(styleEl);
  }

  let destroyed = false;
  const timers = new Set();
  let meterRafId = null;
  let quizAudioTimer = null;
  let quizAdvanceTimer = null;
  let playAllTimer = null;
  let playAllToken = 0;

  function safeTimeout(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!destroyed) fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function cancelMeterLoop() {
    if (meterRafId !== null) {
      cancelAnimationFrame(meterRafId);
      meterRafId = null;
    }
  }

  function clearQuizTimers() {
    if (quizAudioTimer) {
      clearTimeout(quizAudioTimer);
      timers.delete(quizAudioTimer);
      quizAudioTimer = null;
    }
    if (quizAdvanceTimer) {
      clearTimeout(quizAdvanceTimer);
      timers.delete(quizAdvanceTimer);
      quizAdvanceTimer = null;
    }
  }

  function stopPlayAll() {
    playAllToken += 1;
    state.isPlayingAll = false;
    if (playAllTimer) {
      clearTimeout(playAllTimer);
      timers.delete(playAllTimer);
      playAllTimer = null;
    }
  }

  function clearAllTimers() {
    clearQuizTimers();
    if (playAllTimer) {
      clearTimeout(playAllTimer);
      timers.delete(playAllTimer);
      playAllTimer = null;
    }
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
    cancelMeterLoop();
  }

  function playSfx(name) {
    try {
      ctx.sound?.play?.(name);
    } catch (_) {
      // ignore
    }
  }

  function isMuted() {
    try {
      return Boolean(ctx.sound?.isMuted?.());
    } catch (_) {
      return false;
    }
  }

  // =========================================================
  // Web Audio API 700Hz CW Engine (click-free 5ms ramp)
  // =========================================================
  let audioCtx = null;
  let cwMasterGain = null;
  let scheduledNodes = [];
  let playbackTimers = [];
  let liveOsc = null;
  let liveGain = null;
  let playSeqToken = 0;

  function ensureAudioCtx() {
    if (destroyed) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      cwMasterGain = audioCtx.createGain();
      cwMasterGain.gain.setValueAtTime(isMuted() ? 0 : 1, audioCtx.currentTime);
      cwMasterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function stopScheduledCw() {
    playSeqToken += 1;
    playbackTimers.forEach((id) => clearTimeout(id));
    playbackTimers = [];
    const ac = audioCtx;
    const now = ac ? ac.currentTime : 0;
    scheduledNodes.forEach(({ osc, gain }) => {
      try {
        if (ac && gain) {
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
          gain.gain.linearRampToValueAtTime(0.0001, now + CW_RAMP_SEC);
          osc.stop(now + CW_RAMP_SEC + 0.01);
        } else {
          osc.stop();
        }
      } catch (_) {
        try { osc.stop(); } catch (__) {}
      }
    });
    scheduledNodes = [];
    setLedState(false);
  }

  function startLiveKeyTone() {
    setLedState(true);
    if (isMuted()) return;
    const ac = ensureAudioCtx();
    if (!ac || !cwMasterGain) return;
    stopLiveKeyTone(false);

    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(CW_FREQ, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(CW_GAIN, now + CW_RAMP_SEC);
    osc.connect(gain);
    gain.connect(cwMasterGain);
    osc.start(now);

    liveOsc = osc;
    liveGain = gain;
  }

  function stopLiveKeyTone(updateLed = true) {
    if (updateLed) setLedState(false);
    if (!liveOsc || !liveGain) return;
    const osc = liveOsc;
    const gain = liveGain;
    liveOsc = null;
    liveGain = null;
    try {
      const ac = audioCtx;
      if (ac) {
        const now = ac.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
        gain.gain.linearRampToValueAtTime(0.0001, now + CW_RAMP_SEC);
        osc.stop(now + CW_RAMP_SEC + 0.01);
      } else {
        osc.stop();
      }
    } catch (_) {
      try { osc.stop(); } catch (__) {}
    }
  }

  function syncCwMute(nowMuted) {
    if (cwMasterGain && audioCtx) {
      const now = audioCtx.currentTime;
      cwMasterGain.gain.cancelScheduledValues(now);
      cwMasterGain.gain.setTargetAtTime(nowMuted ? 0 : 1, now, 0.008);
    }
    if (nowMuted) {
      stopScheduledCw();
      stopLiveKeyTone(true);
    }
  }

  const unsubMute = typeof ctx.sound?.onMuteChange === 'function'
    ? ctx.sound.onMuteChange(syncCwMute)
    : null;

  function playMorseCode(code, wpm, opts = {}) {
    stopScheduledCw();
    const token = playSeqToken;
    const { segments, totalSec } = buildTimeline(code, wpm);
    const muted = isMuted();
    const ac = muted ? null : ensureAudioCtx();

    if (ac && cwMasterGain) {
      const baseTime = ac.currentTime + 0.02;
      segments.forEach((seg) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(CW_FREQ, baseTime + seg.startSec);

        const t0 = baseTime + seg.startSec;
        const t1 = t0 + seg.durSec;
        const ramp = Math.min(CW_RAMP_SEC, seg.durSec * 0.35);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(CW_GAIN, t0 + ramp);
        gain.gain.setValueAtTime(CW_GAIN, Math.max(t0 + ramp, t1 - ramp));
        gain.gain.linearRampToValueAtTime(0.0001, t1);

        osc.connect(gain);
        gain.connect(cwMasterGain);
        osc.start(t0);
        osc.stop(t1 + 0.015);
        scheduledNodes.push({ osc, gain });
      });
    }

    segments.forEach((seg) => {
      const onTimer = setTimeout(() => {
        if (destroyed || token !== playSeqToken) return;
        setLedState(true);
        if (opts.onSymbol) opts.onSymbol(seg.index);
      }, Math.round(seg.startSec * 1000) + 15);
      playbackTimers.push(onTimer);

      const offTimer = setTimeout(() => {
        if (destroyed || token !== playSeqToken) return;
        setLedState(false);
        if (opts.onSymbol) opts.onSymbol(-1);
      }, Math.round((seg.startSec + seg.durSec) * 1000) + 15);
      playbackTimers.push(offTimer);
    });

    const endTimer = setTimeout(() => {
      if (destroyed || token !== playSeqToken) return;
      setLedState(false);
      if (opts.onDone) opts.onDone();
    }, Math.round(totalSec * 1000) + 60);
    playbackTimers.push(endTimer);
  }

  // =========================================================
  // App State
  // =========================================================
  const state = {
    stageId: 1,
    tab: 'learn', // 'learn' | 'quiz' | 'key' | 'comp'
    compLevelId: 'lv1',
    wpm: DEFAULT_STEP_WPM,
    wpmPrefs: { step: null, comp: null },
    progress: loadProgress(),
    selectedChar: 'E',
    playingChar: null,
    activeSymIdx: -1,
    isPlayingAll: false,
    toastText: '',

    // Quiz state
    quiz: null, // { questions, index, correct, combo, maxCombo, score, wpm, answered, lastCorrect, selectedChoice, missed, finished, clearAchieved, submitRes }

    // Key pad state
    keyTarget: 'E',
    keyShowHint: true,
    keyInput: '',
    keyFeedback: '',
    keyFeedbackType: 'info', // 'info' | 'ok' | 'ng'
    keyStreak: 0,
    keyIsDown: false,
    keyDownAt: 0,
    keyJudgeTimer: null,
    keyAutoAdvanceTimer: null,
    keyMasterSubmitted: false,
  };

  function getStage() {
    return STAGES.find((s) => s.id === state.stageId) || STAGES[0];
  }

  function getAlphaClearedCount() {
    return STAGES.filter((s) => !s.optional && state.progress.cleared[s.id]).length;
  }

  function showToast(msg) {
    state.toastText = msg;
    renderToastOnly();
    safeTimeout(() => {
      if (state.toastText === msg) {
        state.toastText = '';
        renderToastOnly();
      }
    }, 2200);
  }

  // Direct DOM updates for LED & meter (avoids full re-render on 60fps/audio ticks)
  function setLedState(isOn) {
    const lamps = container.querySelectorAll('.mlrn-led-lamp, .mlrn-big-led');
    lamps.forEach((el) => el.classList.toggle('is-on', isOn));
    const box = container.querySelector('.mlrn-led-box');
    if (box) {
      box.classList.toggle('is-on', isOn);
      const txt = box.querySelector('.mlrn-led-text');
      if (txt) txt.textContent = isOn ? '📡 送信中！' : 'LED 待機中';
    }
  }

  function highlightSpotlightSymbol(symIdx) {
    const bars = container.querySelectorAll('.mlrn-spotlight [data-sym-idx]');
    bars.forEach((el) => {
      el.classList.toggle('is-lit', Number(el.dataset.symIdx) === symIdx);
    });
    if (state.playingChar) {
      const cardBars = container.querySelectorAll(
        `.mlrn-char-card[data-char="${state.playingChar}"] [data-sym-idx]`
      );
      cardBars.forEach((el) => {
        el.classList.toggle('is-lit', Number(el.dataset.symIdx) === symIdx);
      });
    }
  }

  // =========================================================
  // Tab 1: Learn Logic
  // =========================================================
  function playLearnChar(ch, onFinished) {
    const item = MORSE_DICT[ch];
    if (!item) return;
    state.selectedChar = ch;
    state.playingChar = ch;
    render();
    playMorseCode(item.code, state.wpm, {
      onSymbol: (idx) => highlightSpotlightSymbol(idx),
      onDone: () => {
        state.playingChar = null;
        highlightSpotlightSymbol(-1);
        const playingCards = container.querySelectorAll('.mlrn-char-card.is-playing');
        playingCards.forEach((c) => c.classList.remove('is-playing'));
        if (onFinished) onFinished();
      },
    });
  }

  function playAllStageChars() {
    if (state.isPlayingAll) {
      stopPlayAll();
      stopScheduledCw();
      state.playingChar = null;
      render();
      return;
    }
    stopPlayAll();
    const token = ++playAllToken;
    const chars = getStage().chars.slice();
    state.isPlayingAll = true;
    let idx = 0;

    function next() {
      if (destroyed || token !== playAllToken || !state.isPlayingAll || state.tab !== 'learn') {
        if (token === playAllToken) state.isPlayingAll = false;
        return;
      }
      if (idx >= chars.length) {
        stopPlayAll();
        state.playingChar = null;
        render();
        return;
      }
      const ch = chars[idx++];
      playLearnChar(ch, () => {
        if (destroyed || token !== playAllToken || !state.isPlayingAll || state.tab !== 'learn') return;
        playAllTimer = safeTimeout(() => {
          playAllTimer = null;
          next();
        }, 520);
      });
    }
    next();
  }

  // =========================================================
  // Tab 2 & Tab 4: Mini Quiz & Comprehensive Test Logic
  // =========================================================
  function getCompLevel(levelId = state.compLevelId) {
    return COMPREHENSIVE_LEVELS.find((l) => l.id === levelId) || COMPREHENSIVE_LEVELS[0];
  }

  function startQuiz() {
    if (!isMuted()) ensureAudioCtx();
    clearQuizTimers();
    stopScheduledCw();
    stopLiveKeyTone();
    const stage = getStage();
    const questions = buildQuizQuestions(stage.chars, stage.chars.length, 4);
    const q = {
      isComprehensive: false,
      stageId: stage.id,
      levelId: null,
      choiceCount: 4,
      inputMode: 'choice',
      wpm: state.wpm,
      questions,
      index: 0,
      correct: 0,
      combo: 0,
      maxCombo: 0,
      score: 0,
      answered: false,
      lastCorrect: false,
      selectedChoice: null,
      typedValue: '',
      lastNormalizedInput: '',
      inputHint: '',
      missed: [],
      finished: false,
      clearAchieved: false,
      submitRes: null,
    };
    state.quiz = q;
    render();
    quizAudioTimer = safeTimeout(() => {
      quizAudioTimer = null;
      playCurrentQuizAudio(q);
    }, 260);
  }

  function focusTypingInput() {
    if (destroyed) return;
    const inputEl = container.querySelector('.mlrn-type-input');
    if (inputEl && !inputEl.disabled) {
      try {
        inputEl.focus({ preventScroll: true });
      } catch (_) {
        try { inputEl.focus(); } catch (__) {}
      }
    }
  }

  function syncTypingSlotsDom() {
    const q = state.quiz;
    if (!q || q.finished || q.answered || q.inputMode !== 'text') return;
    const current = q.questions[q.index];
    if (!current) return;
    const norm = normalizeMorseAnswer(q.typedValue);
    const targetLen = current.target.length;
    const slotsWrap = container.querySelector('.mlrn-char-slots');
    if (slotsWrap) {
      const slotCount = Math.max(targetLen, norm.length);
      const html = [];
      for (let i = 0; i < slotCount; i++) {
        const ch = norm[i] || '';
        const isOver = i >= targetLen;
        const isCurrent = !isOver && i === norm.length;
        const cls = [
          'mlrn-char-slot',
          isOver ? 'is-over' : ch ? 'is-filled' : isCurrent ? 'is-current' : '',
        ].filter(Boolean).join(' ');
        html.push(`<span class="${cls}" aria-hidden="true">${escapeHtml(ch)}</span>`);
      }
      slotsWrap.innerHTML = html.join('');
    }
    const hintEl = container.querySelector('.mlrn-type-hint');
    if (hintEl) {
      if (q.inputHint) {
        hintEl.className = 'mlrn-type-hint is-warn';
        hintEl.textContent = q.inputHint;
      } else if (norm.length > targetLen) {
        hintEl.className = 'mlrn-type-hint is-warn';
        hintEl.textContent = `文字数が少し多いよ（正解は ${targetLen} 文字）`;
      } else {
        hintEl.className = 'mlrn-type-hint';
        hintEl.textContent = '小文字や全角英数字でもそのまま自動で半角大文字に直して判定するよ！';
      }
    }
  }

  function startComprehensive(levelId = state.compLevelId) {
    if (!isMuted()) ensureAudioCtx();
    clearQuizTimers();
    stopScheduledCw();
    stopLiveKeyTone();
    state.tab = 'comp';
    state.compLevelId = levelId;
    const lv = getCompLevel(levelId);
    state.wpm = resolveModeWpm('comp', state.wpmPrefs);
    const questions = buildComprehensiveQuestions(lv);
    const q = {
      isComprehensive: true,
      stageId: null,
      levelId: lv.id,
      choiceCount: lv.choiceCount,
      inputMode: lv.inputMode || 'choice',
      wpm: state.wpm,
      questions,
      index: 0,
      correct: 0,
      combo: 0,
      maxCombo: 0,
      score: 0,
      answered: false,
      lastCorrect: false,
      selectedChoice: null,
      typedValue: '',
      lastNormalizedInput: '',
      inputHint: '',
      missed: [],
      finished: false,
      clearAchieved: false,
      submitRes: null,
    };
    state.quiz = q;
    render();
    if (q.inputMode === 'text') {
      focusTypingInput();
    }
    quizAudioTimer = safeTimeout(() => {
      quizAudioTimer = null;
      playCurrentQuizAudio(q);
    }, 260);
  }

  function advanceQuizQuestion(expectedQuiz) {
    clearQuizTimers();
    const q = state.quiz;
    if (!q || q !== expectedQuiz || q.finished || (state.tab !== 'quiz' && state.tab !== 'comp')) return;
    if (q.index + 1 < q.questions.length) {
      q.index += 1;
      q.answered = false;
      q.selectedChoice = null;
      q.typedValue = '';
      q.lastNormalizedInput = '';
      q.inputHint = '';
      render();
      if (q.inputMode === 'text') {
        focusTypingInput();
      }
      quizAudioTimer = safeTimeout(() => {
        quizAudioTimer = null;
        playCurrentQuizAudio(q);
      }, 220);
    } else {
      finishQuiz();
    }
  }

  function playCurrentQuizAudio(expectedQuiz = state.quiz) {
    if (destroyed) return;
    if (state.tab !== 'quiz' && state.tab !== 'comp') return;
    const q = state.quiz;
    if (!q || q !== expectedQuiz || q.finished) return;
    const target = q.questions[q.index]?.target;
    const code = textToMorseCode(target);
    if (!code) return;
    playMorseCode(code, state.wpm);
  }

  function answerQuiz(choiceOrText) {
    const q = state.quiz;
    if (!q || q.finished || q.answered) return;

    const current = q.questions[q.index];
    const isTextMode = q.inputMode === 'text';

    let isOk = false;
    let submittedDisplay = choiceOrText;
    if (isTextMode) {
      const judged = judgeMorseAnswer(choiceOrText, current.target);
      if (!judged.normalizedInput) {
        q.inputHint = '聴き取った英数字を入力してから「回答する」を押してね！';
        syncTypingSlotsDom();
        focusTypingInput();
        return;
      }
      q.inputHint = '';
      q.typedValue = choiceOrText;
      q.lastNormalizedInput = judged.normalizedInput;
      submittedDisplay = judged.normalizedInput;
      isOk = judged.isCorrect;
    } else {
      isOk = choiceOrText === current.target;
    }

    clearQuizTimers();
    stopScheduledCw();

    q.answered = true;
    q.selectedChoice = submittedDisplay;
    q.lastCorrect = isOk;

    if (isOk) {
      q.correct += 1;
      q.combo += 1;
      if (q.combo > q.maxCombo) q.maxCombo = q.combo;
      const wpmBonus = state.wpm === 20 ? 30 : state.wpm === 15 ? 15 : 0;
      q.score += 100 + q.combo * 25 + wpmBonus;
      playSfx('correct');
    } else {
      q.combo = 0;
      if (!q.missed.includes(current.target)) {
        q.missed.push(current.target);
      }
      playSfx('wrong');
    }
    render();

    const delayMs = isTextMode
      ? (isOk ? 1200 : 3400)
      : (isOk ? 1050 : 2100);
    quizAdvanceTimer = safeTimeout(() => {
      quizAdvanceTimer = null;
      advanceQuizQuestion(q);
    }, delayMs);
  }

  function finishQuiz() {
    const q = state.quiz;
    if (!q || q.finished) return;
    clearQuizTimers();
    q.finished = true;

    const accuracy = q.correct / q.questions.length;
    const isCleared = accuracy >= CLEAR_THRESHOLD;
    q.clearAchieved = isCleared;

    if (q.isComprehensive && q.levelId) {
      if (isCleared) {
        q.score += accuracy === 1 ? 700 : 400;
        state.progress.compCleared[q.levelId] = true;
      }
      const prevBest = state.progress.compBest[q.levelId] || 0;
      if (q.correct > prevBest) {
        state.progress.compBest[q.levelId] = q.correct;
      }
      saveProgress(state.progress);
    } else {
      if (isCleared) {
        q.score += accuracy === 1 ? 500 : 300;
        state.progress.cleared[q.stageId] = true;
      }
      const prevBest = state.progress.bestQuiz[q.stageId] || 0;
      if (q.correct > prevBest) {
        state.progress.bestQuiz[q.stageId] = q.correct;
      }
      saveProgress(state.progress);
    }

    // Stage mastery bonus (count only current valid stages)
    const totalCleared = countValidClearedStages(state.progress.cleared);
    q.score += totalCleared * 100;

    let submitRes = { isNewRecord: false, best: q.score };
    try {
      if (ctx.score?.submit) {
        submitRes = ctx.score.submit(meta.id, q.score) || submitRes;
      }
    } catch (_) {}
    q.submitRes = submitRes;

    playSfx(isCleared ? 'fanfare' : 'win');
    render();
  }

  // =========================================================
  // Tab 3: Telegraph Key Pad Logic
  // =========================================================
  function getDashThresholdMs() {
    return calcDashThresholdMs(state.wpm);
  }

  function clearKeyJudgeTimer() {
    if (state.keyJudgeTimer) {
      clearTimeout(state.keyJudgeTimer);
      timers.delete(state.keyJudgeTimer);
      state.keyJudgeTimer = null;
    }
  }

  function clearKeyAutoAdvanceTimer() {
    if (state.keyAutoAdvanceTimer) {
      clearTimeout(state.keyAutoAdvanceTimer);
      timers.delete(state.keyAutoAdvanceTimer);
      state.keyAutoAdvanceTimer = null;
    }
  }

  function clearKeyTimers() {
    clearKeyJudgeTimer();
    clearKeyAutoAdvanceTimer();
  }

  function updateMeterLoop() {
    meterRafId = null;
    if (destroyed || !state.keyIsDown || state.tab !== 'key') return;
    const elapsed = performance.now() - state.keyDownAt;
    const threshold = getDashThresholdMs();
    const maxDisplay = threshold * 2;
    const pct = Math.min(100, Math.round((elapsed / maxDisplay) * 100));
    const fill = container.querySelector('.mlrn-meter-fill');
    if (fill) {
      fill.style.width = `${pct}%`;
      fill.style.background =
        elapsed >= threshold
          ? 'linear-gradient(90deg, #f59e0b, #ea580c)'
          : 'linear-gradient(90deg, #38bdf8, #0ea5e9)';
    }
    meterRafId = requestAnimationFrame(updateMeterLoop);
  }

  function onKeyPadPressStart() {
    if (destroyed || state.tab !== 'key' || state.keyIsDown) return;
    stopScheduledCw();
    clearKeyTimers();

    // If previous attempt was judged, clear for fresh input
    if (state.keyFeedbackType === 'ok' || state.keyFeedbackType === 'ng') {
      state.keyInput = '';
      state.keyFeedback = '';
      state.keyFeedbackType = 'info';
      renderKeyInputArea();
    }

    state.keyIsDown = true;
    state.keyDownAt = performance.now();
    startLiveKeyTone();

    const btn = container.querySelector('.mlrn-telegraph-btn');
    if (btn) btn.classList.add('is-pressed');
    cancelMeterLoop();
    updateMeterLoop();
  }

  function onKeyPadPressEnd() {
    if (!state.keyIsDown) return;
    state.keyIsDown = false;
    cancelMeterLoop();
    stopLiveKeyTone(true);

    const btn = container.querySelector('.mlrn-telegraph-btn');
    if (btn) btn.classList.remove('is-pressed');
    const fill = container.querySelector('.mlrn-meter-fill');
    if (fill) fill.style.width = '0%';

    if (destroyed || state.tab !== 'key') return;

    const heldMs = performance.now() - state.keyDownAt;
    const threshold = getDashThresholdMs();
    const sym = heldMs >= threshold ? '-' : '.';

    if (state.keyInput.length < 7) {
      state.keyInput += sym;
    }
    state.keyFeedback = sym === '-' ? '「－（ツー）」を入力！' : '「・（ト）」を入力！';
    state.keyFeedbackType = 'info';
    renderKeyInputArea();

    const targetItem = MORSE_DICT[state.keyTarget];
    if (!targetItem) return;

    clearKeyJudgeTimer();
    const exactMatch = state.keyInput === targetItem.code;
    const waitMs = exactMatch
      ? 380
      : state.keyInput.length >= targetItem.code.length
        ? 520
        : 950;

    state.keyJudgeTimer = safeTimeout(() => {
      state.keyJudgeTimer = null;
      judgeKeyInput();
    }, waitMs);
  }

  function judgeKeyInput() {
    if (state.tab !== 'key' || !state.keyInput) return;
    const targetItem = MORSE_DICT[state.keyTarget];
    if (!targetItem) return;

    if (state.keyInput === targetItem.code) {
      state.keyStreak += 1;
      state.keyFeedback = `⭕ 完璧！「${targetItem.char}」(${formatMorseDots(targetItem.code)}) を打てたよ！`;
      state.keyFeedbackType = 'ok';
      state.progress.keyedChars[targetItem.char] = true;
      saveProgress(state.progress);
      playSfx('correct');

      const stage = getStage();
      const allKeyedInStage = stage.chars.every((c) => state.progress.keyedChars[c]);
      if (allKeyedInStage && !state.keyMasterSubmitted) {
        state.keyMasterSubmitted = true;
        const totalKeyed = Object.keys(state.progress.keyedChars).length;
        const keyScore = 400 + totalKeyed * 50 + state.keyStreak * 30;
        try {
          ctx.score?.submit?.(meta.id, keyScore);
        } catch (_) {}
        playSfx('fanfare');
      }
      render();

      // Auto-advance to next character in stage (cancelled if user picks/switches/types)
      const judgedChar = targetItem.char;
      const judgedStageId = state.stageId;
      clearKeyAutoAdvanceTimer();
      state.keyAutoAdvanceTimer = safeTimeout(() => {
        state.keyAutoAdvanceTimer = null;
        if (destroyed || state.tab !== 'key' || state.keyIsDown || state.keyTarget !== judgedChar || state.stageId !== judgedStageId) return;
        const stg = getStage();
        const curIdx = stg.chars.indexOf(state.keyTarget);
        const nextChar = stg.chars[(curIdx + 1) % stg.chars.length];
        state.keyTarget = nextChar;
        state.keyInput = '';
        state.keyFeedback = `つぎは「${nextChar}」を打ってみよう！`;
        state.keyFeedbackType = 'info';
        render();
      }, 1150);
    } else {
      state.keyStreak = 0;
      state.keyFeedback = `おしい！あなたの入力: ${formatMorseDots(state.keyInput)}（正解は ${formatMorseDots(targetItem.code)}）`;
      state.keyFeedbackType = 'ng';
      playSfx('wrong');
      renderKeyInputArea();
    }
  }

  function renderKeyInputArea() {
    const disp = container.querySelector('.mlrn-key-input-display');
    if (disp) {
      disp.classList.remove('is-ok', 'is-ng');
      if (state.keyFeedbackType === 'ok') disp.classList.add('is-ok');
      if (state.keyFeedbackType === 'ng') disp.classList.add('is-ng');
      disp.innerHTML = state.keyInput
        ? `${renderMorseBarsHtml(state.keyInput)} <span style="font-size:15px;color:#0369a1;margin-left:6px;">${escapeHtml(formatMorseDots(state.keyInput))}</span>`
        : '<span class="mlrn-key-placeholder">下の電鍵ボタン（またはSpaceキー）で打ってみよう！</span>';
    }
    const fb = container.querySelector('.mlrn-key-feedback');
    if (fb) {
      fb.className = `mlrn-key-feedback is-${state.keyFeedbackType}`;
      fb.textContent = state.keyFeedback || '';
    }
  }

  // =========================================================
  // Stage / Tab Switching
  // =========================================================
  function selectStage(stageId) {
    stopPlayAll();
    clearQuizTimers();
    stopScheduledCw();
    stopLiveKeyTone();
    cancelMeterLoop();
    clearKeyTimers();
    state.stageId = stageId;
    const stage = getStage();
    state.selectedChar = stage.chars[0];
    state.playingChar = null;
    state.keyTarget = stage.chars[0];
    state.keyInput = '';
    state.keyFeedback = '';
    state.keyFeedbackType = 'info';
    state.keyMasterSubmitted = false;
    playSfx('click');

    if (state.tab === 'quiz') {
      state.wpm = resolveModeWpm('step', state.wpmPrefs);
      startQuiz();
    } else if (state.tab === 'comp') {
      state.tab = 'learn';
      state.wpm = resolveModeWpm('step', state.wpmPrefs);
      render();
    } else {
      render();
    }
  }

  function selectTab(tab) {
    if (state.tab === tab) {
      if (tab === 'comp' && state.quiz) {
        clearQuizTimers();
        stopScheduledCw();
        stopLiveKeyTone();
        state.quiz = null;
        state.wpm = resolveModeWpm('comp', state.wpmPrefs);
        playSfx('click');
        render();
        return;
      }
      if (!(tab === 'quiz' && !state.quiz)) return;
    }
    stopPlayAll();
    clearQuizTimers();
    stopScheduledCw();
    stopLiveKeyTone();
    cancelMeterLoop();
    clearKeyTimers();
    state.playingChar = null;
    state.tab = tab;
    state.wpm = resolveModeWpm(tab === 'comp' ? 'comp' : 'step', state.wpmPrefs);
    playSfx('click');

    if (tab === 'quiz') {
      startQuiz();
    } else if (tab === 'comp') {
      state.quiz = null;
      render();
    } else if (tab === 'key') {
      const stage = getStage();
      if (!stage.chars.includes(state.keyTarget)) {
        state.keyTarget = stage.chars[0];
      }
      state.keyInput = '';
      state.keyFeedback = '';
      state.keyFeedbackType = 'info';
      render();
    } else {
      render();
    }
  }

  async function handleShareResult(extraSummary) {
    const stage = getStage();
    const best = ctx.score?.getBest?.(meta.id) || 0;
    const compLevel = state.quiz?.isComprehensive ? getCompLevel(state.quiz.levelId) : null;
    const payload = buildSharePayload({
      stage,
      progress: state.progress,
      quiz: state.quiz,
      wpm: state.wpm,
      best,
      extraSummary,
      compLevel,
    });
    try {
      const ok = await ctx.share?.copyResult?.(payload);
      if (ok) {
        playSfx('powerup');
        showToast('📋 Discord用の結果をコピーしたよ！');
      } else {
        showToast('コピーできませんでした');
      }
    } catch (_) {
      showToast('コピーできませんでした');
    }
  }

  // =========================================================
  // Rendering
  // =========================================================
  function renderToastOnly() {
    let el = container.querySelector('.mlrn-toast');
    if (state.toastText) {
      if (!el) {
        el = document.createElement('div');
        el.className = 'mlrn-toast';
        container.appendChild(el);
      }
      el.textContent = state.toastText;
    } else if (el) {
      el.remove();
    }
  }

  function renderLearnTab(stage) {
    const spot = MORSE_DICT[state.selectedChar] || MORSE_DICT[stage.chars[0]];
    const cardsHtml = stage.chars
      .map((ch) => {
        const item = MORSE_DICT[ch];
        const isSel = ch === spot.char;
        const isPlay = ch === state.playingChar;
        return `
          <button type="button" class="mlrn-char-card${isSel ? ' is-selected' : ''}${isPlay ? ' is-playing' : ''}" data-action="play-char" data-char="${ch}">
            <div class="mlrn-char-big">${escapeHtml(item.char)}</div>
            <div class="mlrn-char-phonetic">${escapeHtml(item.phonetic)}</div>
            <div class="mlrn-morse-bars">${renderMorseBarsHtml(item.code)}</div>
            <div class="mlrn-char-dots">${escapeHtml(formatMorseDots(item.code))}</div>
            <div class="mlrn-char-kana">${escapeHtml(item.kana)}</div>
            <div style="font-size:11px;font-weight:800;color:#b45309;background:#fef3c7;border-radius:6px;padding:1px 6px;margin-top:2px;">${escapeHtml(item.gocho || '')}</div>
          </button>
        `;
      })
      .join('');

    return `
      <div class="mlrn-spotlight">
        <div class="mlrn-spotlight-left">
          <div class="mlrn-spotlight-badge">${escapeHtml(spot.char)}</div>
          <div>
            <div class="mlrn-spotlight-title">
              <span>${escapeHtml(spot.char)}（${escapeHtml(spot.phonetic)}）</span>
              <span class="mlrn-morse-bars">${renderMorseBarsHtml(spot.code)}</span>
              <span style="color:#0369a1;">${escapeHtml(formatMorseDots(spot.code))}</span>
            </div>
            <div class="mlrn-spotlight-tip">💡 覚え方：${escapeHtml(spot.mnemonic)}</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="mlrn-btn mlrn-btn-primary" data-action="play-char" data-char="${spot.char}">🔊 もう1回聴く</button>
          <button type="button" class="mlrn-btn ${state.isPlayingAll ? 'mlrn-btn-amber' : 'mlrn-btn-soft'}" data-action="play-all">
            ${state.isPlayingAll ? '⏹ 停止' : '▶ ぜんぶ聴く'}
          </button>
        </div>
      </div>

      <div class="mlrn-learn-actions">
        <div class="mlrn-learn-hint">👆 カードをタップ（またはキーボードの文字キー）で700HzのCW音とLED光を再生！</div>
        <button type="button" class="mlrn-btn mlrn-btn-emerald" data-action="tab" data-tab="quiz">🎯 覚えたらテストへ →</button>
      </div>

      <div class="mlrn-card-grid${stage.chars.length >= 8 ? ' is-compact' : ''}">
        ${cardsHtml}
      </div>
    `;
  }

  function renderQuizTab(stage) {
    const q = state.quiz;
    if (!q) return '';

    if (q.finished) {
      const pct = Math.round((q.correct / q.questions.length) * 100);
      const passCount = Math.ceil(q.questions.length * CLEAR_THRESHOLD);
      const nextStage = STAGES.find((s) => s.id === stage.id + 1);
      const missHtml = q.missed.length
        ? `
          <div class="mlrn-miss-list">
            <div class="mlrn-miss-title">復習しよう（タップで音を聴けるよ）</div>
            <div class="mlrn-miss-chips">
              ${q.missed
                .map((ch) => {
                  const it = MORSE_DICT[ch];
                  const label = it
                    ? `${ch} (${formatMorseDots(it.code)}) ${it.gocho || ''}`
                    : `${ch}：${formatBreakdown(ch)}`;
                  return `<button type="button" class="mlrn-miss-chip" data-action="preview-char" data-char="${escapeHtml(ch)}">🔊 ${escapeHtml(label)}</button>`;
                })
                .join('')}
            </div>
          </div>
        `
        : '';

      return `
        <div class="mlrn-result-card">
          <div class="mlrn-result-badge ${q.clearAchieved ? 'is-clear' : 'is-retry'}">
            ${q.clearAchieved ? `🎉 ${escapeHtml(stage.name)} クリア！（80%以上達成）` : `あと少し！80%以上（${passCount}問正解）でクリア！`}
          </div>
          <div class="mlrn-result-score">${q.correct} / ${q.questions.length} 正解（${pct}%）</div>
          <div class="mlrn-result-meta">
            <span>🏆 獲得スコア：${q.score} 点</span>
            <span>🔥 最大コンボ：${q.maxCombo}</span>
            ${q.submitRes?.isNewRecord ? '<span style="color:#d97706;">✨ 今月のNEW RECORD！</span>' : ''}
          </div>
          ${missHtml}
          <div class="mlrn-result-actions">
            <button type="button" class="mlrn-btn mlrn-btn-primary" data-action="restart-quiz">🔁 もう1回テスト</button>
            <button type="button" class="mlrn-btn mlrn-btn-amber" data-action="tab" data-tab="key">🎹 電鍵おためしへ</button>
            ${
              nextStage
                ? `<button type="button" class="mlrn-btn mlrn-btn-emerald" data-action="next-stage" data-stage="${nextStage.id}">🚀 ${escapeHtml(nextStage.name)}へ進む</button>`
                : ''
            }
            ${
              stage.id >= 3
                ? `<button type="button" class="mlrn-btn mlrn-btn-primary" data-action="tab" data-tab="comp">🏆 総合テストへ挑戦</button>`
                : ''
            }
            <button type="button" class="mlrn-btn mlrn-btn-soft" data-action="share">📋 Discord結果をコピー</button>
          </div>
        </div>
      `;
    }

    const current = q.questions[q.index];
    const targetText = current.target;
    const targetItem = MORSE_DICT[targetText] || null;
    const isTextMode = q.inputMode === 'text';

    if (isTextMode) {
      const norm = normalizeMorseAnswer(q.typedValue);
      const slotCount = Math.max(targetText.length, norm.length);
      const slotsHtml = [];
      for (let i = 0; i < slotCount; i++) {
        const ch = norm[i] || '';
        const isOver = i >= targetText.length;
        const isCurrent = !q.answered && !isOver && i === norm.length;
        const cls = [
          'mlrn-char-slot',
          isOver ? 'is-over' : ch ? 'is-filled' : isCurrent ? 'is-current' : '',
        ].filter(Boolean).join(' ');
        slotsHtml.push(`<span class="${cls}" aria-hidden="true">${escapeHtml(ch)}</span>`);
      }

      let feedbackHtml = `<span style="color:#64748b;font-size:13px;">聴き取った英数字（${targetText.length}文字）を下の入力欄にタイプして回答しよう！</span>`;
      let diffHtml = '';
      if (q.answered) {
        const diffCells = compareAnswerChars(q.lastNormalizedInput, targetText);
        const bd = formatBreakdown(targetText);
        feedbackHtml = q.lastCorrect
          ? `<span class="mlrn-quiz-feedback is-ok">⭕ 正解！ ${escapeHtml(targetText)}</span>`
          : `<span class="mlrn-quiz-feedback is-ng">❌ おしい！正解は ${escapeHtml(targetText)}</span>`;

        const targetRowHtml = diffCells.map((c) => {
          if (!c.expected) {
            return '<span class="mlrn-diff-cell is-empty-target">—</span>';
          }
          const cls = c.status === 'match' ? 'is-target-ok' : 'is-target-miss';
          return `<span class="mlrn-diff-cell ${cls}">${escapeHtml(c.expected)}</span>`;
        }).join('');

        const inputRowHtml = diffCells.map((c) => {
          const disp = c.actual || '—';
          const cls = c.status === 'match' ? 'is-match' : `is-${c.status}`;
          return `<span class="mlrn-diff-cell ${cls}">${escapeHtml(disp)}</span>`;
        }).join('');

        const nextLabel = q.index + 1 < q.questions.length ? '次の問題へ (Enter) →' : '結果を見る (Enter) →';

        diffHtml = `
          <div class="mlrn-diff-card ${q.lastCorrect ? 'is-ok' : 'is-ng'}">
            <div class="mlrn-diff-row">
              <span class="mlrn-diff-label">正解</span>
              <div class="mlrn-diff-cells">${targetRowHtml}</div>
            </div>
            <div class="mlrn-diff-row">
              <span class="mlrn-diff-label">入力</span>
              <div class="mlrn-diff-cells">${inputRowHtml}</div>
            </div>
            <div class="mlrn-diff-breakdown">符号内訳：${escapeHtml(bd)}</div>
            <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:2px;">
              <button type="button" class="mlrn-btn mlrn-btn-soft" style="padding:6px 12px;font-size:12px;" data-action="replay-quiz">🔊 正解の音を聴く</button>
              <button type="button" class="mlrn-btn mlrn-btn-primary" style="padding:6px 14px;font-size:12px;" data-action="next-quiz-question">${nextLabel}</button>
            </div>
          </div>
        `;
      }

      const hintClass = q.inputHint || norm.length > targetText.length ? 'mlrn-type-hint is-warn' : 'mlrn-type-hint';
      const hintText = q.inputHint
        ? q.inputHint
        : norm.length > targetText.length
          ? `文字数が少し多いよ（正解は ${targetText.length} 文字）`
          : '小文字や全角英数字でもそのまま自動で半角大文字に直して判定するよ！';

      return `
        <div class="mlrn-quiz-box">
          <div class="mlrn-quiz-header">
            <div class="mlrn-quiz-stat">第 ${q.index + 1} / ${q.questions.length} 問</div>
            <div class="mlrn-quiz-stat">正解：${q.correct}　🔥 コンボ：${q.combo}</div>
            <div class="mlrn-quiz-stat">スコア：${q.score} 点</div>
          </div>

          <div class="mlrn-quiz-stage">
            <div class="mlrn-quiz-prompt">⌨️ 聴き取った英数字の綴りを直接入力しよう！</div>
            <div class="mlrn-quiz-mid-row">
              <div class="mlrn-big-led" aria-label="LED光信号">💡</div>
              <button type="button" class="mlrn-btn mlrn-btn-primary" data-action="replay-quiz">🔊 もう1回聴く</button>
            </div>
            <div class="mlrn-quiz-feedback">${feedbackHtml}</div>
          </div>

          <div class="mlrn-type-wrap">
            ${
              q.answered
                ? diffHtml
                : `
                  <div class="mlrn-slot-guide">
                    <div class="mlrn-slot-meta">
                      <span>📏 文字数ガイド：<strong>${targetText.length}文字</strong>（英数字）</span>
                    </div>
                    <div class="mlrn-char-slots" aria-label="文字数ガイド">${slotsHtml.join('')}</div>
                  </div>
                  <form class="mlrn-type-form" data-action="quiz-text-form" autocomplete="off">
                    <input
                      type="text"
                      class="mlrn-type-input"
                      name="morseAnswer"
                      value="${escapeHtml(q.typedValue)}"
                      maxlength="${Math.max(12, targetText.length + 4)}"
                      inputmode="text"
                      autocomplete="off"
                      autocorrect="off"
                      autocapitalize="characters"
                      spellcheck="false"
                      aria-label="聴き取ったモールス信号の綴りを入力"
                      placeholder="英数字を入力（例: HTML5）"
                    />
                    <div class="mlrn-type-actions">
                      <button type="submit" class="mlrn-btn mlrn-btn-emerald">✅ 回答する (Enter)</button>
                      <button type="button" class="mlrn-btn mlrn-btn-soft" data-action="replay-quiz">🔊 もう1回聴く</button>
                    </div>
                    <div class="${hintClass}">${escapeHtml(hintText)}</div>
                  </form>
                `
            }
          </div>
        </div>
      `;
    }

    const choicesHtml = current.choices
      .map((ch, idx) => {
        let cls = 'mlrn-choice-btn';
        if (q.answered) {
          if (ch === targetText) cls += ' is-correct';
          else if (ch === q.selectedChoice) cls += ' is-wrong';
        }
        return `
          <button type="button" class="${cls}" data-action="quiz-answer" data-char="${escapeHtml(ch)}" ${q.answered ? 'disabled' : ''}>
            <span class="mlrn-choice-key">${idx + 1}</span>
            <span>${escapeHtml(ch)}</span>
          </button>
        `;
      })
      .join('');

    const maxKey = current.choices.length;
    let feedbackHtml = `<span style="color:#64748b;font-size:13px;">音とLEDの光を聴いて当てよう！（1〜${maxKey}キー / Rで再生）</span>`;
    if (q.answered) {
      if (targetItem) {
        const gochoBadge = targetItem.gocho
          ? ` <span style="display:inline-block;margin-left:6px;padding:2px 8px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:12px;">💡 ${escapeHtml(targetItem.gocho)}</span>`
          : '';
        feedbackHtml = q.lastCorrect
          ? `<span class="mlrn-quiz-feedback is-ok">⭕ 正解！ ${escapeHtml(targetItem.char)} = ${escapeHtml(formatMorseDots(targetItem.code))}（${escapeHtml(targetItem.kana)}）${gochoBadge}</span>`
          : `<span class="mlrn-quiz-feedback is-ng">❌ 正解は ${escapeHtml(targetItem.char)} = ${escapeHtml(formatMorseDots(targetItem.code))}（${escapeHtml(targetItem.kana)}）${gochoBadge}</span>`;
      } else {
        const bd = formatBreakdown(targetText);
        feedbackHtml = q.lastCorrect
          ? `<span class="mlrn-quiz-feedback is-ok">⭕ 正解！ ${escapeHtml(targetText)} ＝ ${escapeHtml(bd)}</span>`
          : `<span class="mlrn-quiz-feedback is-ng">❌ 正解は ${escapeHtml(targetText)} ＝ ${escapeHtml(bd)}</span>`;
      }
    }

    const promptText = targetText.length > 1
      ? '📡 いま流れたモールス信号はどの単語・コード？'
      : '📡 いま流れたモールス信号はどの文字？';

    return `
      <div class="mlrn-quiz-box">
        <div class="mlrn-quiz-header">
          <div class="mlrn-quiz-stat">第 ${q.index + 1} / ${q.questions.length} 問</div>
          <div class="mlrn-quiz-stat">正解：${q.correct}　🔥 コンボ：${q.combo}</div>
          <div class="mlrn-quiz-stat">スコア：${q.score} 点</div>
        </div>

        <div class="mlrn-quiz-stage">
          <div class="mlrn-quiz-prompt">${promptText}</div>
          <div class="mlrn-quiz-mid-row">
            <div class="mlrn-big-led" aria-label="LED光信号">💡</div>
            <button type="button" class="mlrn-btn mlrn-btn-primary" data-action="replay-quiz">🔊 もう1回聴く (R)</button>
          </div>
          <div class="mlrn-quiz-feedback">${feedbackHtml}</div>
        </div>

        <div class="mlrn-choices${current.choices.length > 4 ? ' is-six' : ''}">
          ${choicesHtml}
        </div>
      </div>
    `;
  }

  function renderCompTab() {
    const q = state.quiz && state.quiz.isComprehensive ? state.quiz : null;
    const lv = getCompLevel(q ? q.levelId : state.compLevelId);

    if (!q) {
      const cardsHtml = COMPREHENSIVE_LEVELS.map((item) => {
        const cleared = Boolean(state.progress.compCleared?.[item.id]);
        const best = state.progress.compBest?.[item.id] || 0;
        const active = item.id === state.compLevelId;
        const modeLabel = item.inputMode === 'text'
          ? `全${item.count}問（綴り入力・数字入りあり）`
          : `全${item.count}問（${item.choiceCount}択）`;
        return `
          <button type="button" class="mlrn-comp-card${active ? ' is-active' : ''}" style="--lv-color:${item.color};" data-action="start-comp" data-level="${item.id}">
            <div class="mlrn-comp-head">
              <span style="color:${item.color};">${escapeHtml(item.name)}</span>
              <span>${cleared ? '✅ クリア済' : '▶ 挑戦する'}</span>
            </div>
            <div class="mlrn-comp-title">${escapeHtml(item.title)}</div>
            <div class="mlrn-comp-desc">${escapeHtml(item.desc)}</div>
            <div class="mlrn-comp-meta">
              <span>📝 ${escapeHtml(modeLabel)}</span>
              <span>⚡ ${item.recWpm} WPM</span>
              ${best > 0 ? `<span>🏆 最高 ${Math.min(best, item.count)}/${item.count}</span>` : ''}
            </div>
          </button>
        `;
      }).join('');

      return `
        <div>
          <div style="font-size:12.5px;font-weight:800;color:#475569;margin-bottom:8px;">
            🏆 段階的にレベルアップ！好きなレベルから総仕上げテストに挑戦しよう。
          </div>
          <div class="mlrn-comp-grid">${cardsHtml}</div>
        </div>
      `;
    }

    if (q.finished) {
      const pct = Math.round((q.correct / q.questions.length) * 100);
      const passCount = Math.ceil(q.questions.length * CLEAR_THRESHOLD);
      const curIdx = COMPREHENSIVE_LEVELS.findIndex((l) => l.id === lv.id);
      const nextLv = curIdx >= 0 ? COMPREHENSIVE_LEVELS[curIdx + 1] : null;
      const missHtml = q.missed.length
        ? `
          <div class="mlrn-miss-list">
            <div class="mlrn-miss-title">復習しよう（タップで音を聴けるよ）</div>
            <div class="mlrn-miss-chips">
              ${q.missed
                .map((ch) => {
                  const it = MORSE_DICT[ch];
                  const label = it
                    ? `${ch} (${formatMorseDots(it.code)}) ${it.gocho || ''}`
                    : `${ch}：${formatBreakdown(ch)}`;
                  return `<button type="button" class="mlrn-miss-chip" data-action="preview-char" data-char="${escapeHtml(ch)}">🔊 ${escapeHtml(label)}</button>`;
                })
                .join('')}
            </div>
          </div>
        `
        : '';

      return `
        <div class="mlrn-result-card">
          <div class="mlrn-result-badge ${q.clearAchieved ? 'is-clear' : 'is-retry'}">
            ${q.clearAchieved ? `🎉 ${escapeHtml(lv.name)} クリア！（80%以上達成）` : `あと少し！80%以上（${passCount}問正解）で ${escapeHtml(lv.name)} クリア！`}
          </div>
          <div class="mlrn-result-score">${q.correct} / ${q.questions.length} 正解（${pct}%）</div>
          <div class="mlrn-result-meta">
            <span>🏆 獲得スコア：${q.score} 点</span>
            <span>🔥 最大コンボ：${q.maxCombo}</span>
            <span>⚡ ${q.wpm || state.wpm} WPM</span>
            ${q.inputMode === 'text' ? '<span>⌨️ 綴り入力（数字入りワードあり）</span>' : ''}
            ${q.submitRes?.isNewRecord ? '<span style="color:#d97706;">✨ 今月のNEW RECORD！</span>' : ''}
          </div>
          ${missHtml}
          <div class="mlrn-result-actions">
            <button type="button" class="mlrn-btn mlrn-btn-primary" data-action="start-comp" data-level="${lv.id}">🔁 もう1回（${escapeHtml(lv.name)}）</button>
            ${
              nextLv
                ? `<button type="button" class="mlrn-btn mlrn-btn-emerald" data-action="start-comp" data-level="${nextLv.id}">🚀 ${escapeHtml(nextLv.name)}へ進む</button>`
                : ''
            }
            <button type="button" class="mlrn-btn mlrn-btn-soft" data-action="comp-menu">📋 レベル選択に戻る</button>
            <button type="button" class="mlrn-btn mlrn-btn-soft" data-action="share">📋 Discord結果をコピー</button>
          </div>
        </div>
      `;
    }

    // Active comprehensive quiz question (reuses renderQuizTab's clean UI!)
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:12px;font-weight:800;color:#475569;">
        <span style="color:${lv.color};min-width:0;">🏆 ${escapeHtml(lv.name)}：${escapeHtml(lv.title)}（${state.wpm} WPM）</span>
        <button type="button" class="mlrn-btn mlrn-btn-soft" style="padding:4px 10px;font-size:11px;white-space:nowrap;flex-shrink:0;" data-action="comp-menu">← レベル選択</button>
      </div>
      ${renderQuizTab(getStage())}
    `;
  }

  function renderKeyTab(stage) {
    const targetItem = MORSE_DICT[state.keyTarget] || MORSE_DICT[stage.chars[0]];
    const keyedCount = stage.chars.filter((c) => state.progress.keyedChars[c]).length;
    const allDone = keyedCount === stage.chars.length;

    const pillsHtml = stage.chars
      .map((ch) => {
        const isDone = Boolean(state.progress.keyedChars[ch]);
        const isActive = ch === targetItem.char;
        return `
          <button type="button" class="mlrn-key-pill${isDone ? ' is-done' : ''}${isActive ? ' is-active' : ''}" data-action="key-pick" data-char="${ch}">
            ${escapeHtml(ch)}${isDone ? '✓' : ''}
          </button>
        `;
      })
      .join('');

    const guideHtml = state.keyShowHint
      ? `
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <div class="mlrn-morse-bars">${renderMorseBarsHtml(targetItem.code)}</div>
          <span style="font-size:15px;font-weight:900;color:#0369a1;">${escapeHtml(formatMorseDots(targetItem.code))}（${escapeHtml(targetItem.kana)}）</span>
          <span style="font-size:12px;font-weight:800;color:#92400e;background:#fef3c7;padding:2px 8px;border-radius:999px;">合調：${escapeHtml(targetItem.gocho || '')}</span>
        </div>
      `
      : `<div style="font-size:12.5px;font-weight:800;color:#64748b;">ヒントOFF中：思い出して打ってみよう！</div>`;

    const masterInline = allDone
      ? `<span class="mlrn-clear-tag">🎉 全${stage.chars.length}文字マスター！</span>
         <button type="button" class="mlrn-btn mlrn-btn-emerald" style="padding:4px 10px;font-size:11.5px;" data-action="share-key">📋 結果コピー</button>`
      : '';

    return `
      <div class="mlrn-key-wrap">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div class="mlrn-key-pills">${pillsHtml}</div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:800;color:#475569;">
            <span>打電：${keyedCount}/${stage.chars.length}　🔥 ${state.keyStreak}</span>
            ${masterInline}
          </div>
        </div>

        <div class="mlrn-key-board">
          <div class="mlrn-key-target-row">
            <div class="mlrn-key-target-letter">${escapeHtml(targetItem.char)}</div>
            <div class="mlrn-key-guide">
              <div class="mlrn-key-guide-label">お題の文字（${escapeHtml(targetItem.phonetic)}）</div>
              ${guideHtml}
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
                <button type="button" class="mlrn-btn mlrn-btn-soft" style="padding:6px 10px;font-size:12px;" data-action="key-sample">🔊 お手本を聴く</button>
                <button type="button" class="mlrn-btn mlrn-btn-soft" style="padding:6px 10px;font-size:12px;" data-action="key-toggle-hint">
                  ${state.keyShowHint ? '🙈 ヒントを隠す' : '👀 ヒントを見る'}
                </button>
                <button type="button" class="mlrn-btn mlrn-btn-soft" style="padding:6px 10px;font-size:12px;" data-action="key-clear">↺ クリア</button>
              </div>
            </div>
          </div>

          <div class="mlrn-key-input-display${state.keyFeedbackType === 'ok' ? ' is-ok' : state.keyFeedbackType === 'ng' ? ' is-ng' : ''}">
            ${
              state.keyInput
                ? `${renderMorseBarsHtml(state.keyInput)} <span style="font-size:15px;color:#0369a1;margin-left:6px;">${escapeHtml(formatMorseDots(state.keyInput))}</span>`
                : '<span class="mlrn-key-placeholder">下の電鍵ボタン（またはSpaceキー）で打ってみよう！</span>'
            }
          </div>

          <div class="mlrn-meter-wrap">
            <div class="mlrn-meter-track">
              <div class="mlrn-meter-fill"></div>
              <div class="mlrn-meter-mark" style="left:50%;"></div>
            </div>
            <div class="mlrn-meter-labels">
              <span>短押し：・（ト）</span>
              <span>長押し：－（ツー）</span>
            </div>
          </div>

          <button type="button" class="mlrn-telegraph-btn" data-action="telegraph-key">
            <span>📡 電鍵（タップ / 長押し）</span>
            <span class="mlrn-key-sub">PCは Space キーを押している間 700Hz が鳴るよ！</span>
          </button>

          <div class="mlrn-key-feedback is-${state.keyFeedbackType}">${escapeHtml(state.keyFeedback)}</div>
        </div>
      </div>
    `;
  }

  function render() {
    if (destroyed) return;
    const stage = getStage();
    const alphaCleared = getAlphaClearedCount();
    const alphaTotal = STAGES.filter((s) => !s.optional).length;
    const alphaPct = Math.round((alphaCleared / Math.max(1, alphaTotal)) * 100);
    const bestScore = ctx.score?.getBest?.(meta.id) || 0;
    const isStageCleared = Boolean(state.progress.cleared[stage.id]);
    const compClearedCount = Object.values(state.progress.compCleared || {}).filter(Boolean).length;

    const wpmButtonsHtml = WPM_OPTIONS.map(
      (opt) => `
        <button type="button" class="mlrn-wpm-btn${state.wpm === opt.wpm ? ' is-active' : ''}" data-action="wpm" data-wpm="${opt.wpm}">
          ${opt.wpm}
        </button>
      `
    ).join('');

    const stageButtonsHtml =
      STAGES.map((s) => {
        const cleared = Boolean(state.progress.cleared[s.id]);
        const active = state.tab !== 'comp' && s.id === state.stageId;
        const preview = s.optional ? '0〜9' : s.chars.join(' ');
        return `
          <button
            type="button"
            class="mlrn-stage-btn${active ? ' is-active' : ''}${cleared ? ' is-cleared' : ''}"
            style="--stg-color:${s.color};"
            data-action="stage"
            data-stage="${s.id}"
          >
            <div class="mlrn-stage-head">
              <span>${escapeHtml(s.name)}</span>
              ${cleared ? '<span>✅</span>' : s.badge ? `<span class="mlrn-stage-opt">${escapeHtml(s.badge)}</span>` : s.optional ? '<span class="mlrn-stage-opt">任意</span>' : ''}
            </div>
            <div class="mlrn-stage-chars">${escapeHtml(preview)}</div>
          </button>
        `;
      }).join('') +
      `
        <button
          type="button"
          class="mlrn-stage-btn${state.tab === 'comp' ? ' is-active' : ''}${compClearedCount > 0 ? ' is-cleared' : ''}"
          style="--stg-color:#f59e0b;"
          data-action="tab"
          data-tab="comp"
        >
          <div class="mlrn-stage-head">
            <span>🏆 総合テスト</span>
            ${compClearedCount > 0 ? `<span>✅${compClearedCount}/4</span>` : '<span class="mlrn-stage-opt">4段階</span>'}
          </div>
          <div class="mlrn-stage-chars">1文字→単語</div>
        </button>
      `;

    let tabBodyHtml = '';
    if (state.tab === 'learn') tabBodyHtml = renderLearnTab(stage);
    else if (state.tab === 'quiz') tabBodyHtml = renderQuizTab(stage);
    else if (state.tab === 'comp') tabBodyHtml = renderCompTab();
    else tabBodyHtml = renderKeyTab(stage);

    container.innerHTML = `
      <div class="mlrn-root">
        <div class="mlrn-bg-grid" aria-hidden="true"></div>
        <div class="mlrn-wrap">
          <section class="mlrn-stage-panel" aria-label="ステージ選択と速度設定">
            <div class="mlrn-progress-row">
              <div class="mlrn-progress-label">
                <span>🎓 A〜Z 進捗：<strong>${alphaCleared} / ${alphaTotal}</strong></span>
                ${state.progress.cleared[4] ? '<span class="mlrn-clear-tag">数字もクリア！</span>' : ''}
              </div>
              <div class="mlrn-progress-bar-wrap" aria-hidden="true">
                <div class="mlrn-progress-bar-fill" style="width:${alphaPct}%;"></div>
              </div>
              <div class="mlrn-top-controls">
                <div class="mlrn-wpm-group" title="速度切替 (WPM)">
                  ${wpmButtonsHtml}
                </div>
                <div class="mlrn-led-box" style="padding:3px 10px 3px 7px;">
                  <span class="mlrn-led-lamp" style="width:16px;height:16px;" aria-hidden="true"></span>
                  <span class="mlrn-led-text" style="font-size:11px;min-width:66px;">LED 待機中</span>
                </div>
              </div>
            </div>
            <div class="mlrn-stage-grid">
              ${stageButtonsHtml}
            </div>
          </section>

          <main class="mlrn-main-card">
            <div class="mlrn-stage-banner">
              <div class="mlrn-stage-info">
                <h2>
                  ${
                    state.tab === 'comp'
                      ? `<span style="color:#f59e0b;">🏆 総合テスト</span><span>1文字 → 3文字単語 → 数字まじり → 綴り入力</span>`
                      : `<span style="color:${stage.color};">${escapeHtml(stage.name)}</span><span>${escapeHtml(stage.title)}</span>${isStageCleared ? '<span class="mlrn-clear-tag">✅ クリア済</span>' : ''}`
                  }
                </h2>
              </div>
              ${
                state.tab === 'comp'
                  ? ''
                  : `<div class="mlrn-tabs" role="tablist" style="flex:0 1 auto;">
                <button type="button" role="tab" class="mlrn-tab-btn${state.tab === 'learn' ? ' is-active' : ''}" data-action="tab" data-tab="learn">
                  <span>📖</span><span>① カード</span>
                </button>
                <button type="button" role="tab" class="mlrn-tab-btn${state.tab === 'quiz' ? ' is-active' : ''}" data-action="tab" data-tab="quiz">
                  <span>🎯</span><span>② テスト</span>
                </button>
                <button type="button" role="tab" class="mlrn-tab-btn${state.tab === 'key' ? ' is-active' : ''}" data-action="tab" data-tab="key">
                  <span>🎹</span><span>③ 電鍵</span>
                </button>
              </div>`
              }
            </div>

            <div>${tabBodyHtml}</div>
          </main>
        </div>
      </div>
    `;

    renderToastOnly();
  }

  // =========================================================
  // Event Delegation (Click, Pointer, Keyboard)
  // =========================================================
  function handleClick(e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'exit') {
      playSfx('click');
      ctx.onExit?.();
      return;
    }
    if (action === 'wpm') {
      const nextWpm = Number(btn.dataset.wpm);
      if ([5, 10, 15, 20].includes(nextWpm)) {
        stopPlayAll();
        stopScheduledCw();
        state.playingChar = null;
        const mode = state.tab === 'comp' ? 'comp' : 'step';
        state.wpmPrefs = applyManualWpm(mode, nextWpm, state.wpmPrefs);
        state.wpm = nextWpm;
        if (state.quiz && !state.quiz.finished) {
          state.quiz.wpm = nextWpm;
        }
        playSfx('click');
        render();
        if (state.quiz && state.quiz.inputMode === 'text' && !state.quiz.answered && !state.quiz.finished) {
          focusTypingInput();
        }
        showToast(`速度を ${nextWpm} WPM に変更したよ！`);
      }
      return;
    }
    if (action === 'stage' || action === 'next-stage') {
      selectStage(Number(btn.dataset.stage));
      return;
    }
    if (action === 'tab') {
      selectTab(btn.dataset.tab);
      return;
    }
    if (action === 'play-char') {
      if (!isMuted()) ensureAudioCtx();
      stopPlayAll();
      playLearnChar(btn.dataset.char);
      return;
    }
    if (action === 'play-all') {
      if (!isMuted()) ensureAudioCtx();
      playAllStageChars();
      return;
    }
    if (action === 'replay-quiz') {
      if (!isMuted()) ensureAudioCtx();
      if (state.quiz && state.quiz.answered && !state.quiz.finished && state.quiz.inputMode === 'text') {
        clearQuizTimers();
      }
      playCurrentQuizAudio();
      if (state.quiz && state.quiz.inputMode === 'text' && !state.quiz.answered) {
        focusTypingInput();
      }
      return;
    }
    if (action === 'next-quiz-question') {
      if (state.quiz && state.quiz.answered && !state.quiz.finished) {
        advanceQuizQuestion(state.quiz);
      }
      return;
    }
    if (action === 'quiz-answer') {
      answerQuiz(btn.dataset.char);
      return;
    }
    if (action === 'restart-quiz') {
      playSfx('click');
      startQuiz();
      return;
    }
    if (action === 'start-comp') {
      playSfx('click');
      state.tab = 'comp';
      startComprehensive(btn.dataset.level || state.compLevelId);
      return;
    }
    if (action === 'comp-menu') {
      clearQuizTimers();
      stopScheduledCw();
      playSfx('click');
      state.tab = 'comp';
      state.wpm = resolveModeWpm('comp', state.wpmPrefs);
      state.quiz = null;
      render();
      return;
    }
    if (action === 'preview-char') {
      if (!isMuted()) ensureAudioCtx();
      const code = textToMorseCode(btn.dataset.char);
      if (code) playMorseCode(code, state.wpm);
      return;
    }
    if (action === 'share') {
      handleShareResult();
      return;
    }
    if (action === 'share-key') {
      const stage = getStage();
      handleShareResult(`電鍵おためしで${stage.name}全${stage.chars.length}文字を打電クリア！`);
      return;
    }
    if (action === 'key-pick') {
      stopScheduledCw();
      clearKeyTimers();
      state.keyTarget = btn.dataset.char;
      state.keyInput = '';
      state.keyFeedback = '';
      state.keyFeedbackType = 'info';
      playSfx('click');
      render();
      return;
    }
    if (action === 'key-sample') {
      if (!isMuted()) ensureAudioCtx();
      const it = MORSE_DICT[state.keyTarget];
      if (it) playMorseCode(it.code, state.wpm);
      return;
    }
    if (action === 'key-toggle-hint') {
      state.keyShowHint = !state.keyShowHint;
      playSfx('click');
      render();
      return;
    }
    if (action === 'key-clear') {
      clearKeyTimers();
      state.keyInput = '';
      state.keyFeedback = '';
      state.keyFeedbackType = 'info';
      playSfx('click');
      renderKeyInputArea();
      return;
    }
  }

  function handlePointerDown(e) {
    const keyBtn = e.target.closest('[data-action="telegraph-key"]');
    if (!keyBtn) return;
    e.preventDefault();
    try {
      keyBtn.setPointerCapture?.(e.pointerId);
    } catch (_) {}
    onKeyPadPressStart();
  }

  function handlePointerUp() {
    if (state.keyIsDown) {
      onKeyPadPressEnd();
    }
  }

  function handleInput(e) {
    if (destroyed) return;
    if (!e.target.matches?.('.mlrn-type-input')) return;
    const q = state.quiz;
    if (!q || q.finished || q.answered || q.inputMode !== 'text') return;
    q.typedValue = e.target.value;
    q.inputHint = '';
    syncTypingSlotsDom();
  }

  function handleSubmit(e) {
    if (destroyed) return;
    const form = e.target.closest?.('[data-action="quiz-text-form"]');
    if (!form) return;
    e.preventDefault();
    const inputEl = form.querySelector('.mlrn-type-input');
    answerQuiz(inputEl ? inputEl.value : state.quiz?.typedValue || '');
  }

  function handleKeyDown(e) {
    if (destroyed) return;
    if (shouldIgnoreKeyEvent(e)) return;

    if (state.tab === 'key') {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) onKeyPadPressStart();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        const it = MORSE_DICT[state.keyTarget];
        if (it) playMorseCode(it.code, state.wpm);
        return;
      }
    } else if (state.tab === 'quiz' || state.tab === 'comp') {
      const q = state.quiz;
      if (q && !q.finished) {
        // Lv.4 綴り入力画面中はグローバルショートカット（R / Space / 1〜4）を完全ガード
        if (q.inputMode === 'text') {
          if (q.answered && e.key === 'Enter') {
            e.preventDefault();
            advanceQuizQuestion(q);
          }
          return;
        }
        if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          playCurrentQuizAudio();
          return;
        }
        const num = Number(e.key);
        const maxChoice = q.questions[q.index].choices.length;
        if (num >= 1 && num <= maxChoice && !q.answered) {
          const ch = q.questions[q.index].choices[num - 1];
          if (ch) {
            e.preventDefault();
            answerQuiz(ch);
          }
        }
      }
    } else if (state.tab === 'learn') {
      const upper = String(e.key || '').toUpperCase();
      if (getStage().chars.includes(upper)) {
        e.preventDefault();
        stopPlayAll();
        playLearnChar(upper);
      }
    }
  }

  function handleKeyUp(e) {
    if (destroyed) return;
    if (state.tab === 'key' && e.code === 'Space') {
      e.preventDefault();
      onKeyPadPressEnd();
    }
  }

  function handleWindowBlur() {
    if (state.keyIsDown) {
      onKeyPadPressEnd();
    }
  }

  container.addEventListener('click', handleClick);
  container.addEventListener('input', handleInput);
  container.addEventListener('submit', handleSubmit);
  container.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleWindowBlur);

  render();

  return {
    destroy() {
      destroyed = true;
      stopPlayAll();
      stopScheduledCw();
      stopLiveKeyTone(false);
      clearKeyTimers();
      clearAllTimers();
      if (unsubMute) {
        try { unsubMute(); } catch (_) {}
      }

      container.removeEventListener('click', handleClick);
      container.removeEventListener('input', handleInput);
      container.removeEventListener('submit', handleSubmit);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);

      if (audioCtx) {
        try {
          audioCtx.close();
        } catch (_) {}
        audioCtx = null;
        cwMasterGain = null;
      }

      const st = document.getElementById(STYLE_ID);
      if (st) st.remove();

      container.innerHTML = '';
    },
  };
}
