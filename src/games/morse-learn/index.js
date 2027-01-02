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

import {
  TA_DURATION_SEC,
  TA_WPM_MULTIPLIERS,
  TA_SCORE_RULES,
  getTaWpmMultiplier,
  normalizeTaAnswer,
  evaluateTaTextAnswer,
  scoreTaAnswer,
  evaluateTaResult,
  isTimeAttackUnlocked,
  shouldShowTimeAttackOnCompResult,
  updateTaBestProgress,
  buildTaSharePayload,
} from './timeattack-logic.js';

import {
  CHEATSHEET_PDF_PATH,
  CHEATSHEET_BODY_PRINT_CLASS,
  CHEATSHEET_PRINT_STYLE_ID,
  CHEATSHEET_PRINT_ROOT_ID,
  CHEATSHEET_RHYTHM_RULES,
  CHEATSHEET_COMMON_PHRASES,
  buildCheatsheetData,
  buildCheatsheetHtml,
  buildCheatsheetPrintCss,
  buildCheatsheetDocumentHtml,
  renderCheatsheetMorseSvg,
  renderRhythmDiagramSvg,
  createCheatsheetPrintController,
} from './cheatsheet.js';

import {
  MORSE_TREE_ROOT_PATH,
  formatTreeSymbols,
  renderInlineMorseSvg,
  buildMorseBinaryTree,
  inspectTreePath,
  stepTreePath,
  renderBranchTreeSvg,
  renderTreeGuideHtml,
} from './tree-guide.js';

import {
  TA_HISTORY_MAX,
  HEATMAP_DEFAULT_WEEKS,
  DEFAULT_LV1_INPUT_MODE,
  normalizeLv1InputMode,
  DEFAULT_COMP_TIMER_MODE,
  COMP_LESSON_TIME_LIMIT_MS,
  COMP_LESSON_TIME_LIMIT_SEC,
  COMP_LESSON_WARN_REMAIN_MS,
  COMP_LESSON_DANGER_REMAIN_MS,
  COMP_LEVEL_THRESHOLDS,
  COMP_TIMEOUT_BANNER_MESSAGE,
  REACTION_HISTORY_MAX,
  REACTION_SLOW_TOP_N,
  REACTION_REF_SLOW_N,
  normalizeCompTimerMode,
  toggleCompTimerMode,
  getCompLevelThresholds,
  classifyQuestionReaction,
  computeReactionElapsedMs,
  computeLessonElapsedMs,
  isCompLessonTimedOut,
  getLessonTimerState,
  formatLessonClock,
  formatLessonDurationJa,
  formatLessonDeltaText,
  formatReactionSec,
  formatReactionDeltaText,
  sanitizeWeakItems,
  summarizeReactionRecords,
  computeReactionComparison,
  recordReactionHistoryEntry,
  filterReactionHistory,
  summarizeReactionHistory,
  renderReactionProgressChartSvg,
  buildReactionPointDetailHtml,
  HEATMAP_COLORS,
  GROWTH_METRICS,
  GROWTH_LEVEL_FILTERS,
  TA_LEVEL_LABELS,
  toLocalDateKey,
  parseLocalDateKey,
  addDaysLocal,
  formatDateJa,
  formatDateShort,
  formatDateTimeLocal,
  normalizeProgress,
  recordDailyActivity,
  recordTaHistoryEntry,
  filterTaHistory,
  computeTaRunComparison,
  getActivityIntensity,
  computeActivityStats,
  buildHeatmapModel,
  renderHeatmapSvg,
  buildHeatmapDetailHtml,
  getMetricValue,
  summarizeTaHistory,
  renderTaProgressChartSvg,
  buildTaPointDetailHtml,
  renderGrowthDashboardHtml,
} from './growth.js';

export {
  TA_DURATION_SEC,
  TA_WPM_MULTIPLIERS,
  TA_SCORE_RULES,
  getTaWpmMultiplier,
  normalizeTaAnswer,
  evaluateTaTextAnswer,
  scoreTaAnswer,
  evaluateTaResult,
  isTimeAttackUnlocked,
  shouldShowTimeAttackOnCompResult,
  updateTaBestProgress,
  buildTaSharePayload,
} from './timeattack-logic.js';

export {
  CHEATSHEET_PDF_PATH,
  CHEATSHEET_BODY_PRINT_CLASS,
  CHEATSHEET_PRINT_STYLE_ID,
  CHEATSHEET_PRINT_ROOT_ID,
  CHEATSHEET_RHYTHM_RULES,
  CHEATSHEET_COMMON_PHRASES,
  buildCheatsheetData,
  buildCheatsheetHtml,
  buildCheatsheetPrintCss,
  buildCheatsheetDocumentHtml,
  renderCheatsheetMorseSvg,
  renderRhythmDiagramSvg,
  createCheatsheetPrintController,
} from './cheatsheet.js';

export {
  MORSE_TREE_ROOT_PATH,
  formatTreeSymbols,
  renderInlineMorseSvg,
  buildMorseBinaryTree,
  inspectTreePath,
  stepTreePath,
  renderBranchTreeSvg,
  renderTreeGuideHtml,
} from './tree-guide.js';

export {
  TA_HISTORY_MAX,
  HEATMAP_DEFAULT_WEEKS,
  DEFAULT_LV1_INPUT_MODE,
  normalizeLv1InputMode,
  DEFAULT_COMP_TIMER_MODE,
  COMP_LESSON_TIME_LIMIT_MS,
  COMP_LESSON_TIME_LIMIT_SEC,
  COMP_LESSON_WARN_REMAIN_MS,
  COMP_LESSON_DANGER_REMAIN_MS,
  COMP_LEVEL_THRESHOLDS,
  COMP_TIMEOUT_BANNER_MESSAGE,
  REACTION_HISTORY_MAX,
  REACTION_SLOW_TOP_N,
  REACTION_REF_SLOW_N,
  normalizeCompTimerMode,
  toggleCompTimerMode,
  getCompLevelThresholds,
  classifyQuestionReaction,
  computeReactionElapsedMs,
  computeLessonElapsedMs,
  isCompLessonTimedOut,
  getLessonTimerState,
  formatLessonClock,
  formatLessonDurationJa,
  formatLessonDeltaText,
  formatReactionSec,
  formatReactionDeltaText,
  sanitizeWeakItems,
  summarizeReactionRecords,
  computeReactionComparison,
  recordReactionHistoryEntry,
  filterReactionHistory,
  summarizeReactionHistory,
  renderReactionProgressChartSvg,
  buildReactionPointDetailHtml,
  HEATMAP_COLORS,
  GROWTH_METRICS,
  GROWTH_LEVEL_FILTERS,
  TA_LEVEL_LABELS,
  toLocalDateKey,
  parseLocalDateKey,
  addDaysLocal,
  formatDateJa,
  formatDateShort,
  formatDateTimeLocal,
  normalizeProgress,
  recordDailyActivity,
  recordTaHistoryEntry,
  filterTaHistory,
  computeTaRunComparison,
  getActivityIntensity,
  computeActivityStats,
  buildHeatmapModel,
  renderHeatmapSvg,
  buildHeatmapDetailHtml,
  getMetricValue,
  summarizeTaHistory,
  renderTaProgressChartSvg,
  buildTaPointDetailHtml,
  renderGrowthDashboardHtml,
} from './growth.js';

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
export const MORSE_DICT = {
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

export const MORSE_BINARY_TREE = buildMorseBinaryTree(MORSE_DICT);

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
    if (!raw) return normalizeProgress(null);
    return normalizeProgress(JSON.parse(raw));
  } catch (_) {
    return normalizeProgress(null);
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

/**
 * 電鍵練習セッションの初期状態を生成する
 * localStorage の過去打電記録（progress.keyedChars）とは分離し、
 * 各セッションを常に 0/N から開始して全文字を実打電したときのみマスター判定する。
 */
export function createKeyerSession(stage) {
  const chars = Array.isArray(stage?.chars) ? stage.chars : [];
  return {
    stageId: stage?.id ?? 1,
    keyedChars: {},
    targetChar: chars[0] || 'E',
    streak: 0,
    mastered: false,
    masterSubmitted: false,
    activitySessionCounted: false,
  };
}

/**
 * 電鍵タブへ入ったときのセッション状態を解決する
 * ステージが変わった場合や前回セッションが全文字マスター済みの場合は新規 0/N から再開し、
 * 同一ステージの途中（カード確認からの戻り等）であればセッション進捗を保持する。
 */
export function ensureKeyerTabSession(stage, session) {
  if (!session || session.stageId !== stage?.id || session.mastered) {
    return createKeyerSession(stage);
  }
  return session;
}

/**
 * 現在の電鍵セッションの進捗サマリを計算する
 */
export function getKeyerSessionProgress(stage, session) {
  const chars = Array.isArray(stage?.chars) ? stage.chars : [];
  const keyedMap =
    session && session.stageId === stage?.id && session.keyedChars && typeof session.keyedChars === 'object'
      ? session.keyedChars
      : {};
  const keyedCount = chars.filter((c) => Boolean(keyedMap[c])).length;
  const total = chars.length;
  const allDone = total > 0 && keyedCount === total;
  return { keyedCount, total, allDone, keyedMap };
}

/**
 * 電鍵セッション内の次の未打電文字を返す（全文字打電済みなら null）
 */
export function getNextUnkeyedChar(stage, currentChar, keyedMap) {
  const chars = Array.isArray(stage?.chars) ? stage.chars : [];
  if (chars.length === 0) return null;
  const map = keyedMap && typeof keyedMap === 'object' ? keyedMap : {};
  const curIdx = chars.indexOf(currentChar);
  const startIdx = curIdx >= 0 ? curIdx + 1 : 0;
  for (let offset = 0; offset < chars.length; offset++) {
    const candidate = chars[(startIdx + offset) % chars.length];
    if (!map[candidate]) return candidate;
  }
  return null;
}

/**
 * 電鍵で1文字を正しく打電したときのセッション更新を行う純粋関数
 */
export function recordKeyerSuccess(stage, session, char) {
  const base =
    session && session.stageId === stage?.id
      ? session
      : createKeyerSession(stage);
  const chars = Array.isArray(stage?.chars) ? stage.chars : [];
  const nextKeyedChars = { ...base.keyedChars };
  if (chars.includes(char)) {
    nextKeyedChars[char] = true;
  }
  const nextStreak = (base.streak || 0) + 1;
  const keyedCount = chars.filter((c) => Boolean(nextKeyedChars[c])).length;
  const allDone = chars.length > 0 && keyedCount === chars.length;
  const newlyMastered = allDone && !base.masterSubmitted;
  const nextTarget = allDone ? null : getNextUnkeyedChar(stage, char, nextKeyedChars);
  const nextSession = {
    ...base,
    stageId: stage?.id ?? base.stageId,
    keyedChars: nextKeyedChars,
    targetChar: nextTarget || char,
    streak: nextStreak,
    mastered: allDone,
    masterSubmitted: base.masterSubmitted || newlyMastered,
  };
  return {
    session: nextSession,
    keyedCount,
    total: chars.length,
    allDone,
    newlyMastered,
    nextTarget,
  };
}

/**
 * 電鍵で誤入力したときのセッション更新（連続記録のみリセットし、セッション内クリア文字は維持）
 */
export function recordKeyerMiss(stage, session) {
  const base =
    session && session.stageId === stage?.id
      ? session
      : createKeyerSession(stage);
  return {
    ...base,
    streak: 0,
  };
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
 * Lv.1（アルファベット1文字 A〜Z）用 QWERTY フルキーボード配列（数字なし・全26文字）
 */
export const QWERTY_ROWS = Object.freeze([
  Object.freeze(['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P']),
  Object.freeze(['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L']),
  Object.freeze(['Z', 'X', 'C', 'V', 'B', 'N', 'M']),
]);

export function toggleLv1InputMode(currentMode) {
  return normalizeLv1InputMode(currentMode) === 'qwerty' ? 'choice' : 'qwerty';
}

export function isLv1QwertyActive({
  isComprehensive = true,
  levelId = null,
  lv1InputMode = DEFAULT_LV1_INPUT_MODE,
} = {}) {
  return Boolean(isComprehensive) && levelId === 'lv1' && normalizeLv1InputMode(lv1InputMode) === 'qwerty';
}

/**
 * 選択式・フルキーボード式（通常総合テスト／2分間TA）の物理キーボード操作を安全に解決する純粋関数
 * - Cmd/Ctrl/Alt 修飾キー・IME変換中・入力欄フォーカス中は常に無視
 * - QWERTY モード時：A〜Z はすべて文字回答（R は回答でありリプレイにしない、TA でも P は回答でありパスにしない）
 *                    リプレイは Space、TA のパスは ? / / のみ
 * - 4択モード時：1〜N で回答、R でリプレイ、TA は ? / / / P でパス
 */
export function resolveChoiceKeyAction(
  e,
  { mode = DEFAULT_LV1_INPUT_MODE, isTimeAttack = false, locked = false, choices = [] } = {}
) {
  if (shouldIgnoreKeyEvent(e)) {
    return { type: 'none', preventDefault: false };
  }

  const key = String(e.key || '');
  const isSpace = e.code === 'Space' || key === ' ';

  if (normalizeLv1InputMode(mode) === 'qwerty') {
    if (isSpace) {
      if (e.repeat || (isTimeAttack && locked)) {
        return { type: 'noop', preventDefault: true };
      }
      return { type: 'replay', preventDefault: true };
    }
    if (isTimeAttack && (key === '?' || key === '/')) {
      if (locked || e.repeat) {
        return { type: 'noop', preventDefault: true };
      }
      return { type: 'pass', preventDefault: true };
    }
    if (/^[A-Za-z]$/.test(key)) {
      if (locked || e.repeat) {
        return { type: 'noop', preventDefault: true };
      }
      return { type: 'answer', char: key.toUpperCase(), preventDefault: true };
    }
    return { type: 'none', preventDefault: false };
  }

  if (key === 'r' || key === 'R') {
    if (e.repeat) {
      return { type: 'noop', preventDefault: true };
    }
    return { type: 'replay', preventDefault: true };
  }
  if (isTimeAttack && (key === '?' || key === '/' || key === 'p' || key === 'P')) {
    if (locked || e.repeat) {
      return { type: 'noop', preventDefault: true };
    }
    return { type: 'pass', preventDefault: true };
  }
  if (/^[1-9]$/.test(key)) {
    const idx = Number(key) - 1;
    if (!locked && !e.repeat && Array.isArray(choices) && idx >= 0 && idx < choices.length && choices[idx]) {
      return { type: 'answer', char: choices[idx], preventDefault: true };
    }
  }
  return { type: 'none', preventDefault: false };
}

const VALID_WPM_VALUES = [5, 10, 15, 20];

function resolveSafeCompWpm(wpm) {
  const n = Number(wpm);
  return VALID_WPM_VALUES.includes(n) ? n : DEFAULT_COMP_WPM;
}

/**
 * 総合テスト準備画面（started: false）中のキー操作を解決する純粋関数
 * - Space / Enter のみで開始（1〜4 / A〜Z / R / ? 等の回答キーは無視）
 * - 他のボタン・リンク等にフォーカスがある場合は通常操作を妨げない
 * - キーリピートは無視して二重開始を防止
 */
export function resolveCompReadyKeyAction(e) {
  if (shouldIgnoreKeyEvent(e)) {
    return { type: 'none', preventDefault: false };
  }
  const key = String(e.key || '');
  const isSpace = e.code === 'Space' || key === ' ';
  const isEnter = key === 'Enter';
  if (!isSpace && !isEnter) {
    return { type: 'none', preventDefault: false };
  }
  const interactive = e.target?.closest?.('button, a, [role="button"]');
  if (interactive && interactive.dataset?.action !== 'comp-start') {
    return { type: 'none', preventDefault: false };
  }
  if (e.repeat) {
    return { type: 'noop', preventDefault: true };
  }
  return { type: 'start', preventDefault: true };
}

/**
 * 総合テストの開始前待機セッション（started: false）を生成する
 */
export function createComprehensiveReadySession({
  level,
  wpm = DEFAULT_COMP_WPM,
  timerEnabled = DEFAULT_COMP_TIMER_MODE,
  lv1InputMode = DEFAULT_LV1_INPUT_MODE,
} = {}) {
  const lv = level || COMPREHENSIVE_LEVELS[0];
  return {
    isComprehensive: true,
    started: false,
    stageId: null,
    levelId: lv.id,
    choiceCount: lv.choiceCount,
    inputMode: lv.inputMode || 'choice',
    lv1InputMode: normalizeLv1InputMode(lv1InputMode),
    timerEnabled: normalizeCompTimerMode(timerEnabled),
    lessonStartedAtMs: null,
    lessonElapsedMs: 0,
    lessonTotalMs: null,
    audioDoneAtMs: null,
    firstAudioCompleted: false,
    currentElapsedMs: 0,
    pausedElapsedMs: null,
    currentReplayCount: 0,
    lastReactionMs: null,
    lastReactionClass: null,
    reactionRecords: [],
    reactionSummary: null,
    reactionComparison: null,
    wpm: resolveSafeCompWpm(wpm),
    questions: [],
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
}

/**
 * 準備画面中の設定変更（WPM / 時計スイッチ / Lv.1回答方式）を開始させずに反映する
 */
export function updateComprehensiveReadySettings(
  session,
  { wpm, timerEnabled, lv1InputMode } = {}
) {
  if (!session || !session.isComprehensive || session.started || session.finished) {
    return session;
  }
  const hasValidWpm = wpm !== undefined && VALID_WPM_VALUES.includes(Number(wpm));
  const nextWpm = hasValidWpm ? Number(wpm) : resolveSafeCompWpm(session.wpm);
  const nextTimerEnabled =
    timerEnabled !== undefined
      ? normalizeCompTimerMode(timerEnabled)
      : normalizeCompTimerMode(session.timerEnabled);
  const nextLv1InputMode =
    lv1InputMode !== undefined
      ? normalizeLv1InputMode(lv1InputMode)
      : normalizeLv1InputMode(session.lv1InputMode);
  return {
    ...session,
    started: false,
    questions: [],
    wpm: nextWpm,
    timerEnabled: nextTimerEnabled,
    lv1InputMode: nextLv1InputMode,
    lessonStartedAtMs: null,
    lessonElapsedMs: 0,
    lessonTotalMs: null,
    audioDoneAtMs: null,
    firstAudioCompleted: false,
    currentElapsedMs: 0,
    pausedElapsedMs: null,
    lastReactionClass: null,
  };
}

/**
 * 準備画面から明示的なスタート操作で第1問開始状態（started: true）へ遷移する
 */
export function beginComprehensiveQuizSession(
  session,
  { level, wpm, timerEnabled, lv1InputMode, questions, nowMs } = {}
) {
  if (!session || !session.isComprehensive || session.started || session.finished) {
    return { session, startedNow: false };
  }
  const lv =
    level ||
    COMPREHENSIVE_LEVELS.find((l) => l.id === session.levelId) ||
    COMPREHENSIVE_LEVELS[0];
  const hasValidWpm = wpm !== undefined && VALID_WPM_VALUES.includes(Number(wpm));
  const nextWpm = hasValidWpm ? Number(wpm) : resolveSafeCompWpm(session.wpm);
  const nextTimerEnabled =
    timerEnabled !== undefined
      ? normalizeCompTimerMode(timerEnabled)
      : normalizeCompTimerMode(session.timerEnabled);
  const nextLv1InputMode =
    lv1InputMode !== undefined
      ? normalizeLv1InputMode(lv1InputMode)
      : normalizeLv1InputMode(session.lv1InputMode);
  const builtQuestions =
    Array.isArray(questions) && questions.length > 0
      ? questions
      : buildComprehensiveQuestions(lv);
  const safeNow = Number.isFinite(nowMs) ? Math.round(nowMs) : Date.now();

  return {
    startedNow: true,
    session: {
      ...session,
      isComprehensive: true,
      started: true,
      stageId: null,
      levelId: lv.id,
      choiceCount: lv.choiceCount,
      inputMode: lv.inputMode || 'choice',
      lv1InputMode: nextLv1InputMode,
      timerEnabled: nextTimerEnabled,
      wpm: nextWpm,
      questions: builtQuestions,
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
      lessonStartedAtMs: nextTimerEnabled ? safeNow : null,
      lessonElapsedMs: 0,
      lessonTotalMs: null,
      audioDoneAtMs: null,
      firstAudioCompleted: false,
      currentElapsedMs: 0,
      pausedElapsedMs: null,
      currentReplayCount: 0,
      lastReactionMs: null,
      lastReactionClass: null,
      reactionRecords: [],
      reactionSummary: null,
      reactionComparison: null,
    },
  };
}

/**
 * 結果画面の「もう1回挑戦」等で同じレベルの準備画面（started: false）へ戻す
 */
export function retryComprehensiveQuizSession(
  prevSession,
  { level, wpm, timerEnabled, lv1InputMode } = {}
) {
  const lv =
    level ||
    COMPREHENSIVE_LEVELS.find((l) => l.id === prevSession?.levelId) ||
    COMPREHENSIVE_LEVELS[0];
  return createComprehensiveReadySession({
    level: lv,
    wpm: wpm ?? prevSession?.wpm ?? DEFAULT_COMP_WPM,
    timerEnabled: timerEnabled ?? prevSession?.timerEnabled ?? DEFAULT_COMP_TIMER_MODE,
    lv1InputMode: lv1InputMode ?? prevSession?.lv1InputMode ?? DEFAULT_LV1_INPUT_MODE,
  });
}

/**
 * 総合テスト準備画面のサマリー表示用テキストを生成する
 */
export function getComprehensiveReadySummary({
  level,
  wpm = DEFAULT_COMP_WPM,
  timerEnabled = DEFAULT_COMP_TIMER_MODE,
  lv1InputMode = DEFAULT_LV1_INPUT_MODE,
} = {}) {
  const lv = level || COMPREHENSIVE_LEVELS[0];
  const safeWpm = resolveSafeCompWpm(wpm);
  const isTimerOn = normalizeCompTimerMode(timerEnabled);
  const isLv1Qwerty = isLv1QwertyActive({
    isComprehensive: true,
    levelId: lv.id,
    lv1InputMode,
  });
  let answerModeText = `${lv.choiceCount}択`;
  if (lv.inputMode === 'text') {
    answerModeText = '綴り入力（数字入りワードあり）';
  } else if (lv.id === 'lv1') {
    answerModeText = isLv1Qwerty ? 'フルキーボード（QWERTY）' : '4択（1〜4キー / タップ）';
  } else if (lv.id === 'lv2' || lv.id === 'lv3') {
    answerModeText = '類似4択（1〜4キー / タップ）';
  }
  const clockStatusText = isTimerOn
    ? '時計 ON：全体3分制限（超過時は計測不能）'
    : '時計 OFF（時間制限なし）';
  return {
    questionCountText: `全${lv.count}問`,
    wpmText: `${safeWpm} WPM`,
    answerModeText,
    clockStatusText,
    isTimerOn,
    isLv1Qwerty,
  };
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

/**
 * 各レベル（Lv.1〜Lv.4）対応の2分間タイムアタック連続出題ジェネレーター
 * 既存の Lv.1〜Lv.4 プール・類似4択・数字入りワードをそのまま活用
 */
export function buildTimeAttackQuestion(levelId = 'lv1', bagState = {}) {
  const nextBag = {
    lv1: Array.isArray(bagState.lv1) ? bagState.lv1.slice() : [],
    lv2: Array.isArray(bagState.lv2) ? bagState.lv2.slice() : [],
    lv3: Array.isArray(bagState.lv3) ? bagState.lv3.slice() : [],
    lv4: Array.isArray(bagState.lv4) ? bagState.lv4.slice() : [],
    prevTarget: bagState.prevTarget || null,
  };

  function drawNonRepeating(key, makeFresh) {
    if (nextBag[key].length === 0) {
      nextBag[key] = makeFresh();
    }
    if (nextBag[key].length > 1 && nextBag[key][0] === nextBag.prevTarget) {
      const swapIdx = 1 + Math.floor(Math.random() * (nextBag[key].length - 1));
      [nextBag[key][0], nextBag[key][swapIdx]] = [nextBag[key][swapIdx], nextBag[key][0]];
    }
    return nextBag[key].shift();
  }

  if (levelId === 'lv2') {
    const target = drawNonRepeating('lv2', () => shuffle(COMP_WORDS_3));
    nextBag.prevTarget = target;
    return {
      question: {
        target,
        code: textToMorseCode(target),
        choices: buildLv2Choices(target, COMP_WORDS_3, 4),
        inputMode: 'choice',
      },
      bagState: nextBag,
    };
  }

  if (levelId === 'lv3') {
    const baseWord = drawNonRepeating('lv3', () => shuffle(COMP_WORDS_3));
    const digit = NUM_CHARS[Math.floor(Math.random() * NUM_CHARS.length)];
    const target = Math.random() < 0.7 ? `${baseWord}${digit}` : `${digit}${baseWord}`;
    nextBag.prevTarget = baseWord;
    return {
      question: {
        target,
        code: textToMorseCode(target),
        choices: buildLv3Choices(target, COMP_WORDS_3, 4),
        inputMode: 'choice',
      },
      bagState: nextBag,
    };
  }

  if (levelId === 'lv4') {
    const target = drawNonRepeating('lv4', () => {
      // 数字入りワードと英単語をバランスよく交互ミックス（4割前後が数字入り）
      const alnums = shuffle(COMP_WORDS_ALPHANUM);
      const alphas = shuffle(COMP_WORDS_56);
      const mixed = [];
      let ai = 0;
      let bi = 0;
      while (ai < alnums.length || bi < alphas.length) {
        if (bi < alphas.length) mixed.push(alphas[bi++]);
        if (ai < alnums.length) mixed.push(alnums[ai++]);
        if (bi < alphas.length) mixed.push(alphas[bi++]);
      }
      return mixed;
    });
    nextBag.prevTarget = target;
    return {
      question: {
        target,
        code: textToMorseCode(target),
        choices: [],
        inputMode: 'text',
      },
      bagState: nextBag,
    };
  }

  // lv1: A〜Z 1文字・4択
  const target = drawNonRepeating('lv1', () => shuffle(ALPHA_CHARS));
  nextBag.prevTarget = target;
  const others = shuffle(ALPHA_CHARS.filter((c) => c !== target)).slice(0, 3);
  return {
    question: {
      target,
      code: textToMorseCode(target),
      choices: shuffle([target, ...others]),
      inputMode: 'choice',
    },
    bagState: nextBag,
  };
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
  max-width: 880px;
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
.mlrn-cheatsheet-actions {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  flex-wrap: wrap;
}
.mlrn-tree-btn,
.mlrn-growth-btn,
.mlrn-print-btn,
.mlrn-pdf-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 28px;
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  line-height: 1.15;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}
.mlrn-tree-btn {
  border: 1.5px solid #f59e0b;
  background: linear-gradient(180deg, #fffbeb 0%, #fef3c7 100%);
  color: #92400e;
  box-shadow: 0 2px 0 rgba(245, 158, 11, 0.24);
}
.mlrn-tree-btn:hover {
  background: linear-gradient(180deg, #fef3c7 0%, #fde68a 100%);
  transform: translateY(-1px);
}
.mlrn-tree-btn.is-active {
  border-color: #d97706;
  background: linear-gradient(180deg, #f59e0b 0%, #d97706 100%);
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(217, 119, 6, 0.28);
}
.mlrn-tree-btn:active {
  transform: translateY(1px);
  box-shadow: none;
}
.mlrn-growth-btn {
  border: 1.5px solid #10b981;
  background: linear-gradient(180deg, #ecfdf5 0%, #d1fae5 100%);
  color: #065f46;
  box-shadow: 0 2px 0 rgba(16, 185, 129, 0.22);
}
.mlrn-growth-btn:hover {
  background: linear-gradient(180deg, #d1fae5 0%, #a7f3d0 100%);
  transform: translateY(-1px);
}
.mlrn-growth-btn.is-active {
  border-color: #059669;
  background: linear-gradient(180deg, #10b981 0%, #059669 100%);
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(5, 150, 105, 0.28);
}
.mlrn-growth-btn:active {
  transform: translateY(1px);
  box-shadow: none;
}
.mlrn-print-btn {
  border: 1.5px solid #0284c7;
  background: linear-gradient(180deg, #e0f2fe 0%, #bae6fd 100%);
  color: #0c4a6e;
  box-shadow: 0 2px 0 rgba(2, 132, 199, 0.22);
}
.mlrn-print-btn:hover {
  background: linear-gradient(180deg, #bae6fd 0%, #7dd3fc 100%);
  transform: translateY(-1px);
}
.mlrn-print-btn:active {
  transform: translateY(1px);
  box-shadow: none;
}
.mlrn-pdf-link {
  border: 1.5px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
  box-shadow: 0 2px 0 rgba(148, 163, 184, 0.24);
}
.mlrn-pdf-link:hover {
  background: #ffffff;
  border-color: #64748b;
  color: #0f172a;
}
.mlrn-pdf-link:active {
  transform: translateY(1px);
  box-shadow: none;
}
@media (max-width: 560px) {
  .mlrn-progress-row {
    gap: 6px;
  }
  .mlrn-cheatsheet-actions {
    width: 100%;
    order: 3;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 5px;
  }
  .mlrn-tree-btn,
  .mlrn-growth-btn,
  .mlrn-print-btn,
  .mlrn-pdf-link {
    width: 100%;
    min-height: 36px;
    font-size: 11.5px;
    padding: 6px 8px;
  }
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
  gap: 7px;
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
  min-width: 48px;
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
  transition: all 0.14s ease;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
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
.mlrn-comp-card-main {
  width: 100%;
  border: none;
  background: transparent;
  padding: 10px 12px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: inherit;
  font: inherit;
  flex: 1;
}
.mlrn-comp-ta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 7px 12px;
  border-top: 1.5px dashed #cbd5e1;
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.08), rgba(139, 92, 246, 0.08));
}
.mlrn-comp-ta-stat {
  font-size: 11px;
  font-weight: 800;
  color: #334155;
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}
.mlrn-ta-rank-chip {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 999px;
  background: #fef3c7;
  color: #92400e;
  font-size: 10.5px;
  font-weight: 900;
}
.mlrn-ta-launch-btn {
  border: none;
  border-radius: 999px;
  padding: 5px 11px;
  background: linear-gradient(135deg, #0284c7, #6366f1);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 900;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(2, 132, 199, 0.25);
  transition: transform 0.1s ease, filter 0.12s ease;
}
.mlrn-ta-launch-btn:hover {
  filter: brightness(1.07);
  transform: translateY(-1px);
}
.mlrn-btn-ta {
  background: linear-gradient(135deg, #0284c7, #6366f1);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}
.mlrn-btn-ta:hover {
  filter: brightness(1.06);
}

/* 2-Minute Time Attack Mode */
.mlrn-ta-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.mlrn-ta-ready-card {
  background: linear-gradient(155deg, #f0f9ff 0%, #ffffff 60%, #eef2ff 100%);
  border: 2px solid #bae6fd;
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.mlrn-ta-ready-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-ta-ready-title {
  font-size: 16px;
  font-weight: 900;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mlrn-ta-pill {
  font-size: 11px;
  font-weight: 900;
  padding: 2px 8px;
  border-radius: 999px;
  background: #e0f2fe;
  color: #0369a1;
  white-space: nowrap;
}
.mlrn-ta-rules-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}
.mlrn-ta-rule {
  background: rgba(255, 255, 255, 0.92);
  border: 1.5px solid #e2e8f0;
  border-radius: 11px;
  padding: 8px 10px;
  font-size: 11.5px;
  line-height: 1.45;
  color: #334155;
}
.mlrn-ta-rule strong {
  color: #0f172a;
}
.mlrn-ta-start-row {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.mlrn-ta-start-btn {
  width: 100%;
  max-width: 380px;
  border: none;
  border-radius: 14px;
  padding: 13px 20px;
  background: linear-gradient(135deg, #0284c7, #0ea5e9 55%, #6366f1);
  color: #ffffff;
  font-size: 16px;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 7px 18px rgba(2, 132, 199, 0.34);
  transition: transform 0.1s ease, filter 0.12s ease;
}
.mlrn-ta-start-btn:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
}
.mlrn-ta-hud {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 10px;
  background: #0f172a;
  color: #f8fafc;
  border-radius: 14px;
  padding: 9px 12px;
}
.mlrn-ta-timer {
  background: rgba(255, 255, 255, 0.08);
  border: 1.5px solid rgba(56, 189, 248, 0.4);
  border-radius: 10px;
  padding: 4px 10px;
  text-align: center;
  min-width: 84px;
}
.mlrn-ta-timer.is-warn {
  border-color: #fbbf24;
  background: rgba(251, 191, 36, 0.16);
}
.mlrn-ta-timer.is-danger {
  border-color: #fb7185;
  background: rgba(244, 63, 94, 0.24);
}
.mlrn-ta-timer-lbl {
  font-size: 9px;
  font-weight: 800;
  color: #94a3b8;
  letter-spacing: 0.05em;
}
.mlrn-ta-timer-val {
  font-size: 20px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  color: #38bdf8;
  line-height: 1.1;
}
.mlrn-ta-timer.is-warn .mlrn-ta-timer-val { color: #fde047; }
.mlrn-ta-timer.is-danger .mlrn-ta-timer-val { color: #fda4af; }
.mlrn-ta-hud-chips {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
}
.mlrn-ta-chip {
  font-size: 11.5px;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 4px 8px;
  white-space: nowrap;
}
.mlrn-ta-chip.is-combo {
  background: rgba(245, 158, 11, 0.25);
  color: #fde68a;
}
.mlrn-ta-score {
  text-align: right;
  min-width: 76px;
}
.mlrn-ta-score-lbl {
  font-size: 9.5px;
  font-weight: 800;
  color: #94a3b8;
}
.mlrn-ta-score-val {
  font-size: 19px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  color: #ffffff;
  line-height: 1.1;
}
.mlrn-ta-console {
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.mlrn-ta-console-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12px;
  font-weight: 800;
  color: #475569;
}
.mlrn-ta-signal-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  background: linear-gradient(135deg, #0f172a, #1e293b);
  border-radius: 13px;
  padding: 10px 12px;
  color: #f8fafc;
}
.mlrn-ta-signal-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.mlrn-ta-signal-btns {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mlrn-ta-act-btn {
  border: none;
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 12.5px;
  font-weight: 900;
  cursor: pointer;
  white-space: nowrap;
}
.mlrn-ta-act-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.mlrn-ta-act-replay {
  background: #38bdf8;
  color: #082f49;
}
.mlrn-ta-act-pass {
  background: #fde68a;
  color: #78350f;
}
.mlrn-ta-feedback {
  min-height: 38px;
  border-radius: 11px;
  padding: 8px 10px;
  font-size: 13px;
  font-weight: 800;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-ta-feedback.is-correct { background: #ecfdf5; border-color: #34d399; color: #065f46; }
.mlrn-ta-feedback.is-pass { background: #fffbeb; border-color: #fbbf24; color: #92400e; }
.mlrn-ta-feedback.is-partial { background: #fefce8; border-color: #eab308; color: #854d0e; }
.mlrn-ta-feedback.is-wrong { background: #fff1f2; border-color: #fb7185; color: #9f1239; }
.mlrn-ta-hl-miss {
  display: inline-block;
  padding: 0 3px;
  border-radius: 4px;
  background: #fde047;
  color: #713f12;
}
.mlrn-ta-input-row {
  display: flex;
  align-items: stretch;
  gap: 6px;
  width: 100%;
}
.mlrn-ta-input {
  flex: 1 1 auto;
  min-width: 0;
}
.mlrn-ta-qmark-btn {
  flex: 0 0 auto;
  border: 2px solid #f59e0b;
  background: #fef3c7;
  color: #92400e;
  font-size: 18px;
  font-weight: 900;
  padding: 0 14px;
  border-radius: 13px;
  cursor: pointer;
}
.mlrn-char-slot.is-unknown {
  border-style: solid;
  border-color: #f59e0b;
  background: #fef3c7;
  color: #92400e;
}
.mlrn-ta-result-hero {
  border-radius: 16px;
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  border: 2px solid #bae6fd;
  background: linear-gradient(135deg, #f0f9ff 0%, #ffffff 60%, #fefce8 100%);
}
.mlrn-ta-result-hero.is-fail {
  border-color: #fda4af;
  background: linear-gradient(135deg, #fff1f2 0%, #ffffff 60%, #fffbeb 100%);
}
.mlrn-ta-rank-box {
  width: 60px;
  height: 60px;
  flex: 0 0 auto;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  font-weight: 900;
  color: #ffffff;
  background: linear-gradient(135deg, #0284c7, #38bdf8);
}
.mlrn-ta-rank-box.tone-s { background: linear-gradient(135deg, #f59e0b, #eab308); }
.mlrn-ta-rank-box.tone-a { background: linear-gradient(135deg, #0284c7, #6366f1); }
.mlrn-ta-rank-box.tone-b { background: linear-gradient(135deg, #10b981, #059669); }
.mlrn-ta-rank-box.tone-c { background: linear-gradient(135deg, #64748b, #475569); }
.mlrn-ta-rank-box.tone-fail { background: linear-gradient(135deg, #e11d48, #f43f5e); font-size: 18px; }
.mlrn-ta-gate-alert {
  background: #fff1f2;
  border: 2px solid #fda4af;
  border-radius: 13px;
  padding: 10px 12px;
  font-size: 12px;
  font-weight: 800;
  color: #9f1239;
  line-height: 1.5;
}
.mlrn-ta-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.mlrn-ta-stat-card {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 8px 6px;
  text-align: center;
}
.mlrn-ta-stat-lbl {
  font-size: 11px;
  font-weight: 800;
  color: #64748b;
}
.mlrn-ta-stat-val {
  font-size: 17px;
  font-weight: 900;
  color: #0f172a;
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
}
.mlrn-ta-review-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mlrn-ta-review-btn {
  width: 100%;
  text-align: left;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
  border-radius: 11px;
  padding: 8px 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font: inherit;
  color: inherit;
}
.mlrn-ta-review-btn:hover {
  border-color: #0ea5e9;
  background: #f0f9ff;
}
.mlrn-ta-review-left {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  min-width: 0;
}
.mlrn-ta-rtag {
  font-size: 10.5px;
  font-weight: 900;
  padding: 2px 7px;
  border-radius: 999px;
  white-space: nowrap;
}
.mlrn-ta-rtag.is-wrong { background: #ffe4e6; color: #9f1239; }
.mlrn-ta-rtag.is-pass { background: #fef3c7; color: #92400e; }
.mlrn-ta-rtag.is-partial { background: #fef9c3; color: #854d0e; }
@media (max-width: 600px) {
  .mlrn-ta-rules-grid { grid-template-columns: 1fr; }
  .mlrn-ta-hud { grid-template-columns: auto 1fr; gap: 7px; }
  .mlrn-ta-timer { grid-row: 1; grid-column: 1; }
  .mlrn-ta-score { grid-row: 1; grid-column: 2; text-align: right; }
  .mlrn-ta-hud-chips { grid-row: 2; grid-column: 1 / -1; justify-content: flex-start; }
  .mlrn-ta-signal-btns { width: 100%; }
  .mlrn-ta-act-btn { flex: 1 1 0; text-align: center; }
  .mlrn-ta-stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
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

/* =========================================================
   Lv.1 QWERTY Full Keyboard & Answer Mode Switch
   ========================================================= */
.mlrn-comp-play-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px 8px;
  flex-wrap: wrap;
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 800;
  color: #475569;
}
.mlrn-comp-play-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  flex-shrink: 0;
}
.mlrn-comp-mode-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 6px 12px;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
}
.mlrn-comp-mode-label {
  font-size: 11px;
  font-weight: 800;
  color: #475569;
  white-space: nowrap;
}
.mlrn-mode-switch {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  background: #e2e8f0;
  border: 1.5px solid #cbd5e1;
  border-radius: 999px;
  flex-shrink: 0;
}
.mlrn-mode-btn {
  border: none;
  background: transparent;
  color: #475569;
  font-size: 11.5px;
  font-weight: 800;
  line-height: 1.2;
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
  touch-action: manipulation;
}
.mlrn-mode-switch.is-compact .mlrn-mode-btn {
  font-size: 11px;
  padding: 3px 9px;
}
.mlrn-mode-btn:hover:not(.is-active) {
  color: #0f172a;
  background: rgba(255, 255, 255, 0.55);
}
.mlrn-mode-btn.is-active {
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(2, 132, 199, 0.3);
}
.mlrn-qwerty-hint {
  color: #64748b;
  font-size: 13px;
}
.mlrn-qwerty-board {
  --qw-gap: 7px;
  background: linear-gradient(180deg, #f1f5f9 0%, #e2e8f0 100%);
  border: 1.5px solid #cbd5e1;
  border-radius: 16px;
  padding: 10px 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}
.mlrn-qwerty-row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--qw-gap);
  width: 100%;
}
.mlrn-qwerty-key {
  flex: 0 0 auto;
  width: min(68px, calc((100% - 9 * var(--qw-gap)) / 10));
  min-width: 0;
  height: 50px;
  padding: 0;
  border: 1.5px solid #cbd5e1;
  border-radius: 10px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  color: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Segoe UI', sans-serif;
  font-size: 19px;
  font-weight: 900;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 3px 0 #cbd5e1, 0 4px 8px rgba(15, 23, 42, 0.06);
  transition: transform 0.08s ease, background 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease, opacity 0.12s ease;
  touch-action: manipulation;
}
.mlrn-qwerty-key:hover:not(:disabled) {
  border-color: #0ea5e9;
  background: linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 100%);
  color: #0369a1;
  transform: translateY(-1px);
  box-shadow: 0 4px 0 #7dd3fc, 0 6px 12px rgba(14, 165, 233, 0.16);
}
.mlrn-qwerty-key:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 1px 0 #94a3b8;
}
.mlrn-qwerty-key.is-correct {
  border-color: #10b981;
  background: linear-gradient(180deg, #d1fae5 0%, #a7f3d0 100%);
  color: #065f46;
  box-shadow: 0 3px 0 #10b981, 0 0 0 3px rgba(16, 185, 129, 0.28);
  opacity: 1;
}
.mlrn-qwerty-key.is-wrong {
  border-color: #f43f5e;
  background: linear-gradient(180deg, #ffe4e6 0%, #fecdd3 100%);
  color: #be123c;
  box-shadow: 0 3px 0 #f43f5e, 0 0 0 3px rgba(244, 63, 94, 0.24);
  opacity: 1;
}
.mlrn-qwerty-key:disabled {
  cursor: default;
}
.mlrn-qwerty-key:disabled:not(.is-correct):not(.is-wrong) {
  opacity: 0.56;
}
@media (max-width: 520px) {
  .mlrn-qwerty-hint {
    font-size: 11.5px;
  }
  .mlrn-qwerty-board {
    --qw-gap: 3px;
    padding: 6px 4px 8px;
    gap: 6px;
    border-radius: 12px;
  }
  .mlrn-qwerty-key {
    height: 44px;
    font-size: 16px;
    border-radius: 8px;
    box-shadow: 0 2px 0 #cbd5e1;
  }
  .mlrn-qwerty-key.is-correct {
    box-shadow: 0 2px 0 #10b981, 0 0 0 2px rgba(16, 185, 129, 0.28);
  }
  .mlrn-qwerty-key.is-wrong {
    box-shadow: 0 2px 0 #f43f5e, 0 0 0 2px rgba(244, 63, 94, 0.24);
  }
  .mlrn-ta-console {
    padding: 9px 8px;
  }
  .mlrn-ta-act-btn {
    padding: 8px 8px;
    font-size: 11.5px;
  }
  .mlrn-mode-btn {
    font-size: 11px;
    padding: 4px 8px;
  }
  .mlrn-mode-switch.is-compact .mlrn-mode-btn {
    font-size: 10.5px;
    padding: 3px 7px;
  }
}

/* =========================================================
   Growth Dashboard (Heatmap & 2-min TA Progress Graphs)
   ========================================================= */
.mlrn-btn-growth {
  background: linear-gradient(135deg, #10b981, #059669);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.28);
}
.mlrn-btn-growth:hover {
  filter: brightness(1.05);
}
.mlrn-ta-best-badge {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 999px;
  background: linear-gradient(135deg, #f59e0b, #ea580c);
  color: #ffffff;
  font-size: 11px;
  font-weight: 900;
  box-shadow: 0 2px 6px rgba(245, 158, 11, 0.28);
}
.mlrn-ta-compare-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  background: #f0fdf4;
  border: 1.5px solid #bbf7d0;
  border-radius: 12px;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 800;
  color: #166534;
}
.mlrn-ta-compare-bar.is-first {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #1e40af;
}
.mlrn-ta-compare-bar.is-muted {
  background: #f8fafc;
  border-color: #e2e8f0;
  color: #64748b;
}
.mlrn-ta-compare-chips {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mlrn-ta-cmp-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #334155;
  font-size: 11.5px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}
.mlrn-ta-cmp-chip.is-up {
  background: #dcfce7;
  border-color: #86efac;
  color: #166534;
}
.mlrn-ta-cmp-chip.is-down {
  background: #ffe4e6;
  border-color: #fda4af;
  color: #9f1239;
}

.mlrn-growth-view {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  max-width: 100%;
}
.mlrn-growth-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: nowrap;
}
.mlrn-growth-header > div {
  min-width: 0;
}
.mlrn-growth-title {
  margin: 0;
  font-size: 16px;
  font-weight: 900;
  color: #0f172a;
  line-height: 1.25;
}
.mlrn-growth-subtitle {
  margin-top: 1px;
  font-size: 11.5px;
  font-weight: 600;
  color: #64748b;
}
.mlrn-growth-close-btn {
  padding: 6px 11px;
  font-size: 11.5px;
  white-space: nowrap;
  flex-shrink: 0;
}
.mlrn-growth-card {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 15px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
}
.mlrn-growth-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-growth-card-title {
  font-size: 13.5px;
  font-weight: 900;
  color: #0f172a;
}
.mlrn-growth-cap-note {
  font-size: 10.5px;
  font-weight: 800;
  color: #64748b;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  padding: 2px 8px;
}
.mlrn-growth-kpi-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.mlrn-growth-kpi-row.is-four {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.mlrn-growth-kpi {
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 11px;
  padding: 6px 9px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.mlrn-growth-kpi-lbl {
  font-size: 10.5px;
  font-weight: 800;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mlrn-growth-kpi-val {
  font-size: 17px;
  font-weight: 900;
  color: #0f172a;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}
.mlrn-growth-kpi-sub {
  font-size: 10.5px;
  font-weight: 700;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mlrn-g-delta {
  font-weight: 900;
}
.mlrn-g-delta.is-up { color: #059669; }
.mlrn-g-delta.is-down { color: #e11d48; }

/* Heatmap */
.mlrn-hm-legend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 800;
  color: #64748b;
}
.mlrn-hm-legend-box {
  width: 11px;
  height: 11px;
  border-radius: 2.5px;
  border: 1px solid rgba(15, 23, 42, 0.08);
}
.mlrn-hm-scroll {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 7px 8px 5px;
}
.mlrn-hm-svg {
  display: block;
  width: 100%;
  min-width: 280px;
  height: auto;
  max-width: 440px;
  margin: 0 auto;
}
.mlrn-hm-cell {
  cursor: pointer;
  stroke: rgba(15, 23, 42, 0.06);
  stroke-width: 0.7;
  outline: none;
  transition: stroke 0.12s ease, stroke-width 0.12s ease;
}
.mlrn-hm-cell:hover,
.mlrn-hm-cell:focus-visible {
  stroke: #0f172a;
  stroke-width: 1.5;
}
.mlrn-hm-cell.is-today {
  stroke: #0284c7;
  stroke-width: 1.4;
}
.mlrn-hm-cell.is-selected {
  stroke: #0f172a;
  stroke-width: 2;
}
.mlrn-hm-detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 11px;
  padding: 8px 11px;
  font-size: 12px;
  color: #334155;
  min-height: 36px;
}
.mlrn-hm-detail-date {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mlrn-hm-swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  flex-shrink: 0;
}
.mlrn-hm-today-pill {
  font-size: 10px;
  font-weight: 900;
  padding: 1px 6px;
  border-radius: 999px;
  background: #e0f2fe;
  color: #0369a1;
}
.mlrn-hm-detail-stats {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.mlrn-hm-detail-stat strong {
  color: #0f172a;
}
.mlrn-hm-detail-zero,
.mlrn-hm-detail-empty {
  color: #64748b;
  font-weight: 700;
}

/* Growth Chart Controls & SVG */
.mlrn-growth-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-growth-seg {
  display: inline-flex;
  background: #e2e8f0;
  padding: 3px;
  border-radius: 11px;
  gap: 2px;
  flex-wrap: wrap;
  max-width: 100%;
}
.mlrn-growth-seg-btn {
  border: none;
  background: transparent;
  color: #475569;
  font-size: 11.5px;
  font-weight: 800;
  padding: 5px 10px;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}
.mlrn-growth-seg-btn.is-active {
  background: #ffffff;
  color: #0284c7;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.12);
}
.mlrn-growth-lv-row {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
  max-width: 100%;
}
.mlrn-growth-lv-btn {
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
  font-size: 11px;
  font-weight: 800;
  padding: 4px 9px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.14s ease;
}
.mlrn-growth-lv-btn.is-active {
  border-color: #0284c7;
  background: #0284c7;
  color: #ffffff;
}
.mlrn-chart-frame {
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 6px 6px 4px;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}
.mlrn-chart-svg {
  display: block;
  width: 100%;
  max-width: 620px;
  margin: 0 auto;
  height: auto;
}
.mlrn-chart-hit {
  cursor: pointer;
  outline: none;
}
.mlrn-chart-dot {
  pointer-events: none;
  transition: r 0.12s ease;
}
.mlrn-chart-single-guide {
  margin-top: 4px;
  padding: 6px 10px;
  border-radius: 8px;
  background: #f0f9ff;
  color: #0369a1;
  font-size: 11.5px;
  font-weight: 800;
  text-align: center;
}
.mlrn-chart-note {
  margin-top: 3px;
  font-size: 10.5px;
  font-weight: 700;
  color: #64748b;
  text-align: right;
  padding-right: 6px;
}

/* Selected TA Point Detail Card */
.mlrn-ta-point-detail {
  background: #ffffff;
  border: 1.5px solid #bae6fd;
  border-radius: 12px;
  padding: 9px 11px;
}
.mlrn-ta-point-empty {
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-align: center;
}
.mlrn-tpd-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.mlrn-tpd-rank {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 900;
  color: #ffffff;
  background: linear-gradient(135deg, #0284c7, #38bdf8);
}
.mlrn-tpd-rank.is-sm {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  font-size: 12.5px;
}
.mlrn-tpd-rank.tone-s { background: linear-gradient(135deg, #f59e0b, #eab308); }
.mlrn-tpd-rank.tone-a { background: linear-gradient(135deg, #0284c7, #6366f1); }
.mlrn-tpd-rank.tone-b { background: linear-gradient(135deg, #10b981, #059669); }
.mlrn-tpd-rank.tone-c { background: linear-gradient(135deg, #64748b, #475569); }
.mlrn-tpd-rank.tone-fail { background: linear-gradient(135deg, #e11d48, #f43f5e); font-size: 10px; }
.mlrn-tpd-info {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.mlrn-tpd-top {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: #0f172a;
}
.mlrn-tpd-lv,
.mlrn-tpd-wpm {
  font-size: 10.5px;
  font-weight: 900;
  padding: 1px 7px;
  border-radius: 999px;
  background: #e0f2fe;
  color: #0369a1;
}
.mlrn-tpd-wpm {
  background: #f1f5f9;
  color: #475569;
}
.mlrn-tpd-metrics {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 12px;
  color: #334155;
  font-variant-numeric: tabular-nums;
}
.mlrn-tpd-metrics strong {
  color: #0f172a;
}
.mlrn-tpd-pm {
  font-size: 11px;
  color: #64748b;
  font-weight: 700;
}

/* Empty State */
.mlrn-growth-empty {
  background: #ffffff;
  border: 1.5px dashed #cbd5e1;
  border-radius: 14px;
  padding: 20px 14px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.mlrn-growth-empty-icon {
  font-size: 32px;
  line-height: 1;
}
.mlrn-growth-empty-title {
  font-size: 14px;
  font-weight: 900;
  color: #0f172a;
}
.mlrn-growth-empty-desc {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  max-width: 420px;
  line-height: 1.5;
}

/* Recent 10 History List */
.mlrn-ta-hist-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mlrn-ta-hist-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  font-weight: 900;
  color: #334155;
}
.mlrn-ta-hist-total {
  font-size: 11px;
  color: #64748b;
  font-weight: 800;
}
.mlrn-ta-hist-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.mlrn-ta-hist-row {
  width: 100%;
  border: 1.5px solid #e2e8f0;
  background: #ffffff;
  border-radius: 10px;
  padding: 7px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  font: inherit;
  color: inherit;
  text-align: left;
  min-width: 0;
  transition: border-color 0.14s ease, background 0.14s ease;
}
.mlrn-ta-hist-row:hover {
  border-color: #7dd3fc;
  background: #f0f9ff;
}
.mlrn-ta-hist-row.is-selected {
  border-color: #0284c7;
  background: #f0f9ff;
}
.mlrn-ta-hist-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.mlrn-ta-hist-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-size: 12px;
  line-height: 1.25;
}
.mlrn-ta-hist-date {
  font-size: 10.5px;
  font-weight: 700;
  color: #64748b;
  white-space: nowrap;
}
.mlrn-ta-hist-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
  font-size: 12.5px;
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
}
.mlrn-ta-hist-sub {
  font-size: 10.5px;
  font-weight: 700;
  color: #64748b;
  white-space: nowrap;
}

@media (max-width: 560px) {
  .mlrn-growth-title {
    font-size: 14.5px;
  }
  .mlrn-growth-subtitle {
    font-size: 10.5px;
  }
  .mlrn-growth-close-btn {
    padding: 5px 9px;
    font-size: 11px;
  }
  .mlrn-growth-card {
    padding: 9px;
  }
  .mlrn-growth-kpi-row {
    gap: 5px;
  }
  .mlrn-growth-kpi-row.is-four {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .mlrn-growth-kpi {
    padding: 6px 6px;
  }
  .mlrn-growth-kpi-lbl {
    font-size: 9.8px;
  }
  .mlrn-growth-kpi-val {
    font-size: 14.5px;
  }
  .mlrn-growth-kpi-sub {
    font-size: 9.4px;
  }
  .mlrn-growth-seg {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .mlrn-growth-seg-btn {
    font-size: 11px;
    padding: 6px 4px;
    text-align: center;
  }
  .mlrn-growth-lv-row {
    width: 100%;
    justify-content: flex-start;
  }
  .mlrn-hm-detail {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}

/* =========================================================
 * Binary Tree Decode Guide (🌳 コツ解説)
 * ========================================================= */
.mlrn-tree-view {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  max-width: 100%;
}
.mlrn-tree-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: nowrap;
}
.mlrn-tree-header > div {
  min-width: 0;
}
.mlrn-tree-title {
  margin: 0;
  font-size: 16px;
  font-weight: 900;
  color: #0f172a;
  line-height: 1.25;
}
.mlrn-tree-subtitle {
  margin-top: 2px;
  font-size: 11.5px;
  font-weight: 600;
  color: #64748b;
}
.mlrn-tree-close-btn {
  padding: 6px 11px;
  font-size: 11.5px;
  white-space: nowrap;
  flex-shrink: 0;
}
.mlrn-tree-card {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 15px;
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  max-width: 100%;
}
.mlrn-tree-intro {
  background: linear-gradient(155deg, #fffbeb 0%, #ffffff 58%, #f0f9ff 100%);
  border-color: #fde68a;
}
.mlrn-tree-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-tree-card-title {
  font-size: 13.5px;
  font-weight: 900;
  color: #0f172a;
}
.mlrn-tree-pill {
  font-size: 10.5px;
  font-weight: 800;
  color: #92400e;
  background: #fef3c7;
  border: 1px solid #fcd34d;
  border-radius: 999px;
  padding: 2px 8px;
  white-space: nowrap;
}
.mlrn-tree-pill.is-blue {
  color: #0369a1;
  background: #e0f2fe;
  border-color: #7dd3fc;
}
.mlrn-tree-morse-svg {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}
.mlrn-tree-intro-text {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: #334155;
  font-weight: 600;
}
.mlrn-tree-inline-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 800;
  vertical-align: baseline;
  white-space: nowrap;
}
.mlrn-tree-inline-tag.is-dit {
  background: #e0f2fe;
  color: #0369a1;
  border: 1px solid #7dd3fc;
}
.mlrn-tree-inline-tag.is-dah {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fcd34d;
}
.mlrn-tree-walk-box {
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 9px 10px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.mlrn-tree-walk-head {
  font-size: 11.5px;
  font-weight: 900;
  color: #0f172a;
}
.mlrn-tree-walk-row {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}
.mlrn-tree-walk-tag {
  font-size: 10px;
  font-weight: 900;
  padding: 2px 7px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
  white-space: nowrap;
}
.mlrn-tree-walk-tag.is-main {
  background: #fef3c7;
  color: #92400e;
}
.mlrn-tree-walk-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  background: #f8fafc;
  color: #0f172a;
  font: inherit;
  cursor: pointer;
  transition: transform 0.12s ease, border-color 0.14s ease, background 0.14s ease;
}
.mlrn-tree-walk-chip:hover {
  border-color: #0ea5e9;
  background: #f0f9ff;
  transform: translateY(-1px);
}
.mlrn-tree-walk-chip.is-confirm {
  border-color: #10b981;
  background: #ecfdf5;
  color: #065f46;
}
.mlrn-tree-walk-chip.is-active {
  border-color: #0284c7;
  background: #0284c7;
  color: #ffffff;
}
.mlrn-tree-walk-chip.is-confirm.is-active {
  border-color: #059669;
  background: #059669;
  color: #ffffff;
}
.mlrn-tree-walk-char {
  font-size: 13px;
  font-weight: 900;
  line-height: 1;
}
.mlrn-tree-walk-code {
  display: inline-flex;
  align-items: center;
}
.mlrn-tree-walk-note {
  font-size: 10.5px;
  font-weight: 700;
  white-space: nowrap;
}
.mlrn-tree-walk-arrow {
  font-size: 12px;
  font-weight: 900;
  color: #94a3b8;
}
.mlrn-tree-walk-extra {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
}
.mlrn-tree-walk-foot {
  font-size: 11.5px;
  font-weight: 700;
  color: #334155;
  background: #f0f9ff;
  border-radius: 9px;
  padding: 6px 9px;
  line-height: 1.5;
}

/* Controls */
.mlrn-tree-controls {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 7px;
}
.mlrn-tree-ctrl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  padding: 8px 10px;
  border-radius: 12px;
  border: none;
  font: inherit;
  font-size: 12.5px;
  font-weight: 900;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.1s ease, filter 0.14s ease, box-shadow 0.14s ease;
}
.mlrn-tree-ctrl-btn:active:not(:disabled) {
  transform: translateY(1px);
}
.mlrn-tree-ctrl-btn.is-dit {
  background: linear-gradient(180deg, #0ea5e9 0%, #0284c7 100%);
  color: #ffffff;
  box-shadow: 0 3px 0 #0369a1;
}
.mlrn-tree-ctrl-btn.is-dah {
  background: linear-gradient(180deg, #f59e0b 0%, #d97706 100%);
  color: #ffffff;
  box-shadow: 0 3px 0 #b45309;
}
.mlrn-tree-ctrl-btn.is-reset {
  background: #ffffff;
  color: #334155;
  border: 1.5px solid #cbd5e1;
  box-shadow: 0 2px 0 #cbd5e1;
}
.mlrn-tree-ctrl-btn.is-play {
  background: linear-gradient(180deg, #10b981 0%, #059669 100%);
  color: #ffffff;
  box-shadow: 0 3px 0 #047857;
}
.mlrn-tree-ctrl-btn:disabled {
  background: #e2e8f0;
  color: #94a3b8;
  border: 1.5px solid #e2e8f0;
  box-shadow: none;
  cursor: not-allowed;
}

/* Status & Breadcrumb */
.mlrn-tree-status {
  background: #ffffff;
  border: 1.5px solid #bae6fd;
  border-radius: 13px;
  padding: 9px 11px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mlrn-tree-crumbs {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}
.mlrn-tree-crumb {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1.5px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
  font: inherit;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}
.mlrn-tree-crumb.is-dit {
  border-color: #7dd3fc;
  background: #f0f9ff;
  color: #0369a1;
}
.mlrn-tree-crumb.is-dah {
  border-color: #fcd34d;
  background: #fffbeb;
  color: #b45309;
}
.mlrn-tree-crumb.is-current {
  border-color: #0f172a;
  background: #0f172a;
  color: #ffffff;
}
.mlrn-tree-crumb.is-current.is-dit {
  border-color: #0284c7;
  background: #0284c7;
  color: #ffffff;
}
.mlrn-tree-crumb.is-current.is-dah {
  border-color: #d97706;
  background: #d97706;
  color: #ffffff;
}
.mlrn-tree-crumb-arrow {
  color: #94a3b8;
  font-size: 11px;
  font-weight: 900;
}
.mlrn-tree-status-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mlrn-tree-status-title {
  font-size: 13.5px;
  font-weight: 900;
  color: #0f172a;
}
.mlrn-tree-status-sub {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  line-height: 1.5;
  margin-top: 2px;
}
.mlrn-tree-cur-card {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 8px 11px;
  border-radius: 11px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
}
.mlrn-tree-cur-card.is-confirmed {
  background: #ecfdf5;
  border-color: #6ee7b7;
}
.mlrn-tree-cur-char {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  font-size: 24px;
  font-weight: 900;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.mlrn-tree-cur-card.is-confirmed .mlrn-tree-cur-char {
  background: #059669;
}
.mlrn-tree-cur-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.mlrn-tree-cur-code {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  font-weight: 900;
  color: #0f172a;
}
.mlrn-tree-cur-card.is-confirmed .mlrn-tree-cur-code {
  color: #065f46;
}
.mlrn-tree-cur-kana {
  font-size: 11.5px;
  font-weight: 700;
  color: #475569;
}
.mlrn-tree-confirmed-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 10px;
  background: linear-gradient(90deg, #d1fae5 0%, #ecfdf5 100%);
  border: 1.5px solid #10b981;
  color: #065f46;
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1.45;
}
.mlrn-tree-confirmed-banner strong {
  font-size: 13px;
  font-weight: 900;
  margin-right: 5px;
}
.mlrn-tree-confirmed-icon {
  font-size: 18px;
  flex-shrink: 0;
}
.mlrn-tree-followup {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mlrn-tree-followup-label {
  font-size: 11.5px;
  font-weight: 900;
  color: #334155;
}
.mlrn-tree-next-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}
.mlrn-tree-next-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 7px 10px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  font: inherit;
  cursor: pointer;
  min-width: 0;
  transition: transform 0.1s ease, border-color 0.14s ease, background 0.14s ease;
}
.mlrn-tree-next-card.is-dit {
  border-color: #7dd3fc;
  background: #f0f9ff;
}
.mlrn-tree-next-card.is-dit:hover {
  border-color: #0284c7;
  transform: translateY(-1px);
}
.mlrn-tree-next-card.is-dah {
  border-color: #fcd34d;
  background: #fffbeb;
}
.mlrn-tree-next-card.is-dah:hover {
  border-color: #d97706;
  transform: translateY(-1px);
}
.mlrn-tree-next-card.is-empty {
  border-style: dashed;
  background: #f8fafc;
  color: #94a3b8;
  cursor: default;
}
.mlrn-tree-next-sym {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
}
.mlrn-tree-next-card strong {
  font-size: 16px;
  font-weight: 900;
}
.mlrn-tree-next-cnt {
  font-size: 10.5px;
  font-weight: 800;
  color: #475569;
  white-space: nowrap;
}
.mlrn-tree-next-none {
  font-size: 11px;
  font-weight: 800;
  color: #94a3b8;
}
.mlrn-tree-rem-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.mlrn-tree-rem-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 7px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #0f172a;
  font: inherit;
  font-size: 10.5px;
  font-weight: 800;
  cursor: pointer;
}
.mlrn-tree-rem-chip:hover {
  border-color: #0ea5e9;
  background: #e0f2fe;
}
.mlrn-tree-rem-sym {
  font-size: 9.5px;
  color: #64748b;
  letter-spacing: -0.04em;
}

/* Legend & Branch Switcher */
.mlrn-tree-legend {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 11px;
  font-weight: 800;
  color: #475569;
}
.mlrn-tree-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.mlrn-tree-mobile-tabs {
  display: none;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.mlrn-tree-mobile-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 36px;
  padding: 6px 8px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font: inherit;
  font-size: 12px;
  font-weight: 900;
  white-space: nowrap;
  cursor: pointer;
}
.mlrn-tree-mobile-tab.is-dit.is-active {
  border-color: #0284c7;
  background: #0284c7;
  color: #ffffff;
}
.mlrn-tree-mobile-tab.is-dah.is-active {
  border-color: #d97706;
  background: #d97706;
  color: #ffffff;
}

/* SVG Tree Panels */
.mlrn-tree-branches {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  min-width: 0;
}
.mlrn-tree-branch-panel {
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 13px;
  padding: 8px 6px 6px;
  min-width: 0;
  overflow: hidden;
}
.mlrn-tree-branch-panel.is-dit {
  border-color: #bae6fd;
}
.mlrn-tree-branch-panel.is-dah {
  border-color: #fde68a;
}
.mlrn-tree-branch-head {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 900;
  color: #0f172a;
  margin-bottom: 4px;
}
.mlrn-tree-svg {
  display: block;
  width: 100%;
  height: auto;
}
.mlrn-tree-edge {
  stroke-width: 2;
  stroke-linecap: round;
  transition: opacity 0.16s ease, stroke-width 0.16s ease;
}
.mlrn-tree-edge.is-dit {
  stroke: #7dd3fc;
}
.mlrn-tree-edge.is-dah {
  stroke: #fcd34d;
}
.mlrn-tree-edge.is-next {
  stroke-width: 3;
}
.mlrn-tree-edge.is-next.is-dit {
  stroke: #0ea5e9;
}
.mlrn-tree-edge.is-next.is-dah {
  stroke: #f59e0b;
}
.mlrn-tree-edge.is-on-path {
  stroke-width: 4;
}
.mlrn-tree-edge.is-on-path.is-dit {
  stroke: #0284c7;
}
.mlrn-tree-edge.is-on-path.is-dah {
  stroke: #d97706;
}
.mlrn-tree-edge.is-dimmed,
.mlrn-tree-edge-badge.is-dimmed,
.mlrn-tree-start.is-dimmed {
  opacity: 0.24;
}
.mlrn-tree-start rect {
  fill: #0f172a;
}
.mlrn-tree-start text {
  fill: #ffffff;
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 0.06em;
}
.mlrn-tree-node {
  cursor: pointer;
  outline: none;
  transition: opacity 0.16s ease;
}
.mlrn-tree-node.is-dimmed {
  opacity: 0.28;
}
.mlrn-tree-node-circle {
  fill: #ffffff;
  stroke: #64748b;
  stroke-width: 2;
  transition: fill 0.14s ease, stroke 0.14s ease, stroke-width 0.14s ease;
}
.mlrn-tree-node-label {
  fill: #0f172a;
  font-weight: 900;
  pointer-events: none;
}
.mlrn-tree-node:hover .mlrn-tree-node-circle,
.mlrn-tree-node:focus-visible .mlrn-tree-node-circle {
  stroke: #0284c7;
  stroke-width: 2.8;
  fill: #f0f9ff;
}
.mlrn-tree-node.is-descendant .mlrn-tree-node-circle {
  stroke: #0ea5e9;
  fill: #f8fafc;
}
.mlrn-tree-node.is-next-dit .mlrn-tree-node-circle {
  stroke: #0284c7;
  fill: #e0f2fe;
}
.mlrn-tree-node.is-next-dah .mlrn-tree-node-circle {
  stroke: #d97706;
  fill: #fef3c7;
}
.mlrn-tree-node-next-ring {
  fill: none;
  stroke: #38bdf8;
  stroke-width: 1.6;
  stroke-dasharray: 3 2;
}
.mlrn-tree-node.is-next-dah .mlrn-tree-node-next-ring {
  stroke: #f59e0b;
}
.mlrn-tree-node.is-on-path .mlrn-tree-node-circle {
  fill: #0f172a;
  stroke: #0f172a;
  stroke-width: 2.4;
}
.mlrn-tree-node.is-on-path .mlrn-tree-node-label {
  fill: #ffffff;
}
.mlrn-tree-node.is-current .mlrn-tree-node-circle {
  fill: #0284c7;
  stroke: #0369a1;
  stroke-width: 3;
}
.mlrn-tree-node.is-current.is-leaf .mlrn-tree-node-circle {
  fill: #059669;
  stroke: #047857;
}
.mlrn-tree-node-halo {
  fill: none;
  stroke: #38bdf8;
  stroke-width: 3;
  opacity: 0.65;
}
.mlrn-tree-node.is-current.is-leaf .mlrn-tree-node-halo {
  stroke: #10b981;
}
.mlrn-tree-confirm-pill rect {
  fill: #059669;
}
.mlrn-tree-confirm-pill text {
  fill: #ffffff;
  font-size: 9px;
  font-weight: 900;
}

@media (max-width: 720px) {
  .mlrn-tree-mobile-tabs {
    display: grid;
  }
  .mlrn-tree-branches {
    grid-template-columns: 1fr;
  }
  .mlrn-tree-branch-panel {
    display: none;
  }
  .mlrn-tree-branch-panel.is-mobile-active {
    display: block;
  }
  .mlrn-tree-controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .mlrn-tree-title {
    font-size: 14.5px;
  }
  .mlrn-tree-subtitle {
    font-size: 10.5px;
  }
  .mlrn-tree-close-btn {
    padding: 5px 9px;
    font-size: 11px;
  }
  .mlrn-tree-card {
    padding: 9px;
  }
  .mlrn-tree-next-card {
    flex-wrap: wrap;
    padding: 6px 8px;
  }
  .mlrn-tree-ctrl-btn {
    font-size: 12px;
    padding: 8px 6px;
  }
  .mlrn-tree-branch-panel {
    padding: 7px 2px 5px;
  }
}

/* =========================================================
   Comprehensive Test Clock Switch, Live Timer & Reaction UI
   ========================================================= */
.mlrn-comp-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  flex-wrap: wrap;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 13px;
  padding: 8px 11px;
  margin-bottom: 10px;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.mlrn-comp-toolbar.is-timer-on {
  background: #f0fdfa;
  border-color: #5eead4;
}
.mlrn-comp-toolbar-text {
  font-size: 12px;
  font-weight: 800;
  color: #475569;
  min-width: 0;
  line-height: 1.35;
}
.mlrn-comp-toolbar.is-timer-on .mlrn-comp-toolbar-text {
  color: #0f766e;
}
.mlrn-timer-switch {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  background: #e2e8f0;
  border: 1.5px solid #cbd5e1;
  border-radius: 999px;
  flex-shrink: 0;
  max-width: 100%;
}
.mlrn-timer-switch.is-on {
  background: #ccfbf1;
  border-color: #2dd4bf;
}
.mlrn-timer-switch-lbl {
  font-size: 11px;
  font-weight: 900;
  color: #334155;
  padding: 0 5px 0 7px;
  white-space: nowrap;
}
.mlrn-timer-switch.is-on .mlrn-timer-switch-lbl {
  color: #0f766e;
}
.mlrn-timer-mode-btn {
  border: none;
  background: transparent;
  color: #475569;
  font-size: 11px;
  font-weight: 900;
  line-height: 1.2;
  padding: 4px 9px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
  touch-action: manipulation;
}
.mlrn-timer-switch.is-compact .mlrn-timer-mode-btn {
  font-size: 10.5px;
  padding: 3px 8px;
}
.mlrn-timer-switch.is-compact .mlrn-timer-switch-lbl {
  font-size: 10.5px;
  padding: 0 3px 0 6px;
}
.mlrn-timer-mode-btn:hover:not(.is-active) {
  color: #0f172a;
  background: rgba(255, 255, 255, 0.55);
}
.mlrn-timer-mode-btn.is-active {
  background: #475569;
  color: #ffffff;
  box-shadow: 0 2px 5px rgba(15, 23, 42, 0.22);
}
.mlrn-timer-mode-btn.is-on-btn.is-active {
  background: linear-gradient(135deg, #0d9488, #0f766e);
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(13, 148, 136, 0.32);
}

.mlrn-comp-timeout-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: linear-gradient(135deg, #fff1f2 0%, #fffbeb 100%);
  border: 2px solid #fb7185;
  border-radius: 13px;
  padding: 10px 12px;
  margin-bottom: 10px;
  color: #9f1239;
  font-size: 12.5px;
  font-weight: 900;
  line-height: 1.45;
  box-shadow: 0 4px 12px rgba(244, 63, 94, 0.12);
}
.mlrn-comp-timeout-dismiss {
  flex: 0 0 auto;
  width: 26px;
  height: 26px;
  border: 1.5px solid #fda4af;
  border-radius: 999px;
  background: #ffffff;
  color: #be123c;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.mlrn-comp-timeout-dismiss:hover {
  background: #ffe4e6;
}

.mlrn-comp-ready-card {
  background: linear-gradient(155deg, #f8fafc 0%, #ffffff 55%, #f0f9ff 100%);
  border: 2px solid #cbd5e1;
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
  transition: background 0.15s ease, border-color 0.15s ease;
}
.mlrn-comp-ready-card.is-timer-on {
  background: linear-gradient(155deg, #f0fdfa 0%, #ffffff 58%, #ecfeff 100%);
  border-color: #5eead4;
}
.mlrn-comp-ready-head {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.mlrn-comp-ready-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-comp-ready-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 999px;
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
  font-size: 11.5px;
  font-weight: 900;
}
.mlrn-comp-ready-best {
  font-size: 11.5px;
  font-weight: 900;
  color: #b45309;
  background: #fef3c7;
  border: 1.5px solid #fcd34d;
  border-radius: 999px;
  padding: 2px 9px;
  white-space: nowrap;
}
.mlrn-comp-ready-title {
  font-size: 18px;
  font-weight: 900;
  color: #0f172a;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.mlrn-comp-ready-desc {
  font-size: 12.5px;
  font-weight: 700;
  color: #475569;
  line-height: 1.45;
}
.mlrn-comp-ready-summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.mlrn-comp-ready-item {
  background: rgba(255, 255, 255, 0.94);
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 9px 11px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.mlrn-comp-ready-item.is-clock-on {
  background: #f0fdfa;
  border-color: #2dd4bf;
}
.mlrn-comp-ready-item-lbl {
  font-size: 10.5px;
  font-weight: 800;
  color: #64748b;
}
.mlrn-comp-ready-item.is-clock-on .mlrn-comp-ready-item-lbl {
  color: #0f766e;
}
.mlrn-comp-ready-item-val {
  font-size: 13px;
  font-weight: 900;
  color: #0f172a;
  line-height: 1.35;
  overflow-wrap: anywhere;
  min-width: 0;
}
.mlrn-comp-ready-item.is-clock-on .mlrn-comp-ready-item-val {
  color: #0f766e;
}
.mlrn-comp-ready-cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding-top: 2px;
}
.mlrn-comp-start-btn {
  width: 100%;
  max-width: 390px;
  border: none;
  border-radius: 14px;
  padding: 14px 20px;
  background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 55%, #0d9488 100%);
  color: #ffffff;
  font-size: 16.5px;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 7px 18px rgba(2, 132, 199, 0.3);
  transition: transform 0.1s ease, filter 0.12s ease, box-shadow 0.12s ease;
  touch-action: manipulation;
}
.mlrn-comp-start-btn:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
  box-shadow: 0 9px 22px rgba(2, 132, 199, 0.36);
}
.mlrn-comp-start-btn:active {
  transform: translateY(1px);
}
.mlrn-comp-ready-hint {
  font-size: 11.5px;
  font-weight: 700;
  color: #64748b;
  text-align: center;
  line-height: 1.4;
}

.mlrn-comp-timer-bar {
  background: #f0fdfa;
  border: 1.5px solid #99f6e4;
  border-radius: 12px;
  padding: 7px 11px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.mlrn-comp-timer-bar.is-waiting {
  background: #f8fafc;
  border-color: #cbd5e1;
}
.mlrn-comp-timer-bar.is-warn {
  background: #fffbeb;
  border-color: #fcd34d;
}
.mlrn-comp-timer-bar.is-danger {
  background: #fff1f2;
  border-color: #fda4af;
}
.mlrn-comp-timer-bar.is-done {
  background: #ecfdf5;
  border-color: #86efac;
}
.mlrn-comp-timer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  color: #0f766e;
}
.mlrn-comp-timer-bar.is-waiting .mlrn-comp-timer-top { color: #475569; }
.mlrn-comp-timer-bar.is-warn .mlrn-comp-timer-top { color: #b45309; }
.mlrn-comp-timer-bar.is-danger .mlrn-comp-timer-top { color: #be123c; }
.mlrn-comp-timer-bar.is-done .mlrn-comp-timer-top { color: #047857; }
.mlrn-comp-timer-rem {
  font-size: 11px;
  font-weight: 800;
  opacity: 0.9;
  white-space: nowrap;
}
.mlrn-comp-timer-track {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.08);
  overflow: hidden;
}
.mlrn-comp-timer-fill {
  height: 100%;
  width: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #0ea5e9, #10b981);
  transition: width 0.08s linear, background 0.15s ease;
}
.mlrn-comp-timer-bar.is-waiting .mlrn-comp-timer-fill {
  background: #94a3b8;
  opacity: 0.45;
}
.mlrn-comp-timer-bar.is-warn .mlrn-comp-timer-fill {
  background: linear-gradient(90deg, #f59e0b, #fbbf24);
}
.mlrn-comp-timer-bar.is-danger .mlrn-comp-timer-fill {
  background: linear-gradient(90deg, #e11d48, #fb7185);
}
.mlrn-comp-timer-bar.is-done .mlrn-comp-timer-fill {
  background: #10b981;
}

.mlrn-reaction-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 9px;
  border-radius: 999px;
  background: #ccfbf1;
  border: 1.5px solid #2dd4bf;
  color: #0f766e;
  font-size: 12px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.mlrn-reaction-pill.is-fast {
  background: #ccfbf1;
  border-color: #2dd4bf;
  color: #0f766e;
}
.mlrn-reaction-pill.is-normal {
  background: #e0f2fe;
  border-color: #7dd3fc;
  color: #0369a1;
}
.mlrn-reaction-pill.is-weak {
  background: #ffedd5;
  border-color: #fdba74;
  color: #c2410c;
}
.mlrn-reaction-pill.is-wrong {
  background: #ffe4e6;
  border-color: #fda4af;
  color: #be123c;
}

/* Result screen reaction speed card */
.mlrn-reaction-result-box {
  width: 100%;
  max-width: 560px;
  background: #f0fdfa;
  border: 1.5px solid #5eead4;
  border-radius: 15px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: left;
  box-sizing: border-box;
}
.mlrn-reaction-result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mlrn-reaction-result-title {
  font-size: 13px;
  font-weight: 900;
  color: #0f766e;
}
.mlrn-reaction-best-badges {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}
.mlrn-reaction-best-badge {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 999px;
  background: linear-gradient(135deg, #f59e0b, #ea580c);
  color: #ffffff;
  font-size: 11px;
  font-weight: 900;
  box-shadow: 0 2px 6px rgba(245, 158, 11, 0.28);
  white-space: nowrap;
}
.mlrn-reaction-best-badge.is-lesson {
  background: linear-gradient(135deg, #0d9488, #0284c7);
  box-shadow: 0 2px 6px rgba(13, 148, 136, 0.28);
}
.mlrn-reaction-kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
}
.mlrn-reaction-kpi {
  background: #ffffff;
  border: 1.5px solid #ccfbf1;
  border-radius: 11px;
  padding: 7px 8px;
  text-align: center;
  min-width: 0;
}
.mlrn-reaction-kpi.is-primary {
  background: linear-gradient(180deg, #ffffff 0%, #f0fdfa 100%);
  border-color: #14b8a6;
  box-shadow: 0 3px 10px rgba(13, 148, 136, 0.12);
}
.mlrn-reaction-kpi-lbl {
  font-size: 10.5px;
  font-weight: 800;
  color: #64748b;
}
.mlrn-reaction-kpi.is-primary .mlrn-reaction-kpi-lbl {
  color: #0f766e;
}
.mlrn-reaction-kpi-val {
  font-size: 17px;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
  margin-top: 2px;
}
.mlrn-reaction-kpi.is-primary .mlrn-reaction-kpi-val {
  color: #0f766e;
}
.mlrn-reaction-kpi-sub {
  font-size: 10.5px;
  font-weight: 800;
  color: #64748b;
  margin-top: 2px;
  line-height: 1.25;
}
.mlrn-reaction-delta-wrap {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  column-gap: 3px;
  max-width: 100%;
}
.mlrn-reaction-delta { white-space: nowrap; }
.mlrn-reaction-delta.is-faster { color: #059669; }
.mlrn-reaction-delta.is-slower { color: #e11d48; }

.mlrn-tier-box {
  background: #ffffff;
  border: 1.5px solid #ccfbf1;
  border-radius: 12px;
  padding: 9px 10px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.mlrn-tier-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
}
.mlrn-tier-title {
  font-size: 12px;
  font-weight: 900;
  color: #0f766e;
}
.mlrn-tier-threshold {
  font-size: 10.5px;
  font-weight: 800;
  color: #64748b;
}
.mlrn-tier-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.mlrn-tier-card {
  border-radius: 10px;
  padding: 6px 6px;
  text-align: center;
  border: 1.5px solid #e2e8f0;
  min-width: 0;
}
.mlrn-tier-card.is-fast {
  background: #f0fdfa;
  border-color: #99f6e4;
}
.mlrn-tier-card.is-normal {
  background: #f0f9ff;
  border-color: #bae6fd;
}
.mlrn-tier-card.is-weak {
  background: #fff7ed;
  border-color: #fed7aa;
}
.mlrn-tier-lbl {
  font-size: 11px;
  font-weight: 900;
  color: #334155;
}
.mlrn-tier-card.is-fast .mlrn-tier-lbl { color: #0f766e; }
.mlrn-tier-card.is-normal .mlrn-tier-lbl { color: #0369a1; }
.mlrn-tier-card.is-weak .mlrn-tier-lbl { color: #c2410c; }
.mlrn-tier-count {
  font-size: 16px;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
  margin-top: 1px;
}
.mlrn-tier-sub {
  font-size: 9.8px;
  font-weight: 700;
  color: #64748b;
  margin-top: 1px;
  line-height: 1.2;
}

.mlrn-weak-zero-banner {
  background: linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 100%);
  border: 1.5px solid #34d399;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 13px;
  font-weight: 900;
  color: #047857;
  text-align: center;
  line-height: 1.4;
}
.mlrn-ref-slow-box {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.mlrn-ref-slow-title {
  font-size: 11.5px;
  font-weight: 800;
  color: #475569;
}
.mlrn-ref-slow-box .mlrn-slow-item-btn {
  border-color: #cbd5e1;
}
.mlrn-ref-slow-box .mlrn-slow-item-btn:hover {
  border-color: #38bdf8;
  background: #f0f9ff;
}
.mlrn-ref-slow-box .mlrn-slow-rank {
  background: #e2e8f0;
  color: #334155;
}
.mlrn-ref-slow-box .mlrn-slow-time {
  color: #0369a1;
}

.mlrn-slow-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mlrn-slow-title {
  font-size: 12px;
  font-weight: 900;
  color: #9a3412;
}
.mlrn-slow-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.mlrn-slow-item-btn {
  width: 100%;
  border: 1.5px solid #fed7aa;
  background: #ffffff;
  border-radius: 10px;
  padding: 7px 9px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  font: inherit;
  color: inherit;
  text-align: left;
  min-width: 0;
  transition: border-color 0.13s ease, background 0.13s ease;
}
.mlrn-slow-item-btn:hover {
  border-color: #f97316;
  background: #fff7ed;
}
.mlrn-slow-left {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
  flex: 1 1 auto;
}
.mlrn-slow-rank {
  font-size: 10.5px;
  font-weight: 900;
  padding: 1px 6px;
  border-radius: 999px;
  background: #ffedd5;
  color: #9a3412;
  flex-shrink: 0;
}
.mlrn-slow-target {
  font-size: 14px;
  font-weight: 900;
  color: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
.mlrn-slow-code {
  font-size: 11px;
  font-weight: 700;
  color: #0369a1;
  overflow-wrap: anywhere;
}
.mlrn-slow-tag {
  font-size: 10px;
  font-weight: 900;
  padding: 1px 6px;
  border-radius: 999px;
  white-space: nowrap;
}
.mlrn-slow-tag.is-wrong { background: #ffe4e6; color: #be123c; }
.mlrn-slow-tag.is-priority { background: #ffedd5; color: #c2410c; border: 1px solid #fdba74; }
.mlrn-slow-tag.is-replay { background: #e0f2fe; color: #0369a1; }
.mlrn-slow-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.mlrn-slow-time {
  font-size: 12px;
  font-weight: 900;
  color: #c2410c;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.mlrn-slow-play-pill {
  font-size: 10.5px;
  font-weight: 900;
  color: #0284c7;
  background: #e0f2fe;
  padding: 3px 7px;
  border-radius: 999px;
  white-space: nowrap;
}

/* Growth dashboard reaction speed additions */
.mlrn-growth-lv-btn.is-reaction.is-active {
  border-color: #0d9488;
  background: #0d9488;
  color: #ffffff;
}
.mlrn-reaction-point-detail {
  background: #ffffff;
  border: 1.5px solid #99f6e4;
  border-radius: 12px;
  padding: 9px 11px;
}
.mlrn-tpd-rank.is-reaction {
  background: linear-gradient(135deg, #0d9488, #14b8a6);
  font-size: 19px;
}
.mlrn-tpd-lv.is-reaction {
  background: #ccfbf1;
  color: #0f766e;
}
.mlrn-reaction-hit {
  cursor: pointer;
  outline: none;
}
.mlrn-reaction-dot {
  pointer-events: none;
  transition: r 0.12s ease;
}
.mlrn-weak-summary-box {
  background: #fff7ed;
  border: 1.5px solid #fed7aa;
  border-radius: 12px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mlrn-weak-summary-title {
  font-size: 11.5px;
  font-weight: 900;
  color: #9a3412;
}
.mlrn-weak-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.mlrn-weak-chip {
  border: 1.5px solid #fdba74;
  background: #ffffff;
  border-radius: 999px;
  padding: 4px 10px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font: inherit;
  font-size: 11.5px;
  font-weight: 800;
  color: #7c2d12;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.12s ease, border-color 0.12s ease;
}
.mlrn-weak-chip:hover {
  background: #ffedd5;
  border-color: #f97316;
}
.mlrn-weak-chip-time {
  color: #c2410c;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}
.mlrn-weak-chip-meta {
  font-size: 10px;
  color: #9a3412;
  opacity: 0.85;
}
.mlrn-weak-zero-note {
  background: #ecfdf5;
  border: 1.5px solid #6ee7b7;
  border-radius: 11px;
  padding: 8px 11px;
  font-size: 12px;
  font-weight: 800;
  color: #047857;
  text-align: center;
}

@media (max-width: 520px) {
  .mlrn-comp-toolbar {
    padding: 7px 9px;
    gap: 6px;
  }
  .mlrn-comp-toolbar-text {
    font-size: 11px;
  }
  .mlrn-comp-play-actions {
    width: 100%;
    justify-content: flex-start;
  }
  .mlrn-timer-switch.is-compact .mlrn-timer-switch-lbl {
    font-size: 10px;
    padding: 0 2px 0 5px;
  }
  .mlrn-timer-switch.is-compact .mlrn-timer-mode-btn {
    font-size: 10px;
    padding: 3px 6px;
  }
  .mlrn-reaction-result-box {
    padding: 9px;
  }
  .mlrn-reaction-kpi-grid {
    gap: 5px;
  }
  .mlrn-reaction-kpi {
    padding: 6px 4px;
  }
  .mlrn-reaction-kpi-val {
    font-size: 14.5px;
  }
  .mlrn-reaction-kpi-lbl,
  .mlrn-reaction-kpi-sub {
    font-size: 9px;
  }
  .mlrn-tier-box {
    padding: 7px 7px;
  }
  .mlrn-tier-grid {
    gap: 4px;
  }
  .mlrn-tier-card {
    padding: 5px 3px;
  }
  .mlrn-tier-lbl {
    font-size: 10.2px;
  }
  .mlrn-tier-count {
    font-size: 14px;
  }
  .mlrn-tier-sub {
    font-size: 9.2px;
  }
  .mlrn-slow-item-btn {
    padding: 6px 7px;
  }
  .mlrn-slow-play-pill {
    padding: 2px 6px;
    font-size: 10px;
  }
  .mlrn-comp-ready-card {
    padding: 10px 11px;
    gap: 9px;
  }
  .mlrn-comp-ready-head {
    order: 1;
    gap: 3px;
  }
  .mlrn-comp-ready-title {
    font-size: 14.5px;
  }
  .mlrn-comp-ready-desc {
    font-size: 11px;
    line-height: 1.35;
  }
  .mlrn-comp-ready-cta {
    order: 2;
    padding-top: 0;
    gap: 4px;
  }
  .mlrn-comp-ready-summary {
    order: 3;
    gap: 6px;
  }
  .mlrn-comp-ready-item {
    padding: 6px 8px;
    gap: 2px;
  }
  .mlrn-comp-ready-item.is-wide-mobile {
    grid-column: 1 / -1;
  }
  .mlrn-comp-ready-item-val {
    font-size: 12px;
  }
  .mlrn-comp-start-btn {
    padding: 11px 14px;
    font-size: 14.5px;
  }
  .mlrn-comp-ready-hint {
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
  let compLessonInterval = null;
  let compTimerToken = 0;
  let taCountdownInterval = null;
  let taAdvanceTimer = null;
  let taAudioTimer = null;
  let playAllTimer = null;
  let playAllToken = 0;

  const cheatsheetData = buildCheatsheetData({
    stages: STAGES,
    morseDict: MORSE_DICT,
    alphaChars: ALPHA_CHARS,
  });
  const cheatsheetPrintController = createCheatsheetPrintController({
    documentRef: document,
    windowRef: window,
    getHtml: () => buildCheatsheetHtml(cheatsheetData),
    getCss: () => buildCheatsheetPrintCss(),
  });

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

  function clearCompLessonTimer() {
    compTimerToken += 1;
    if (compLessonInterval !== null) {
      clearInterval(compLessonInterval);
      compLessonInterval = null;
    }
  }

  function clearQuizStepTimers() {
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

  function clearQuizTimers() {
    clearCompLessonTimer();
    clearQuizStepTimers();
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

  function clearTaTimers() {
    if (taCountdownInterval !== null) {
      clearInterval(taCountdownInterval);
      taCountdownInterval = null;
    }
    if (taAdvanceTimer !== null) {
      clearTimeout(taAdvanceTimer);
      timers.delete(taAdvanceTimer);
      taAdvanceTimer = null;
    }
    if (taAudioTimer !== null) {
      clearTimeout(taAudioTimer);
      timers.delete(taAudioTimer);
      taAudioTimer = null;
    }
  }

  function clearAllTimers() {
    clearQuizTimers();
    clearTaTimers();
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
    // Toast & Growth Dashboard state
    isPlayingAll: false,
    toastText: '',
    growthOpen: false,
    growthMetric: 'score',
    growthLevel: 'all',
    growthSelectedDate: null,
    growthSelectedTaIdx: null,
    growthReactionLevel: 'all',
    growthSelectedReactionIdx: null,
    growthCache: { cellMap: new Map(), plottedEntries: [], plottedReactionEntries: [] },
    compTimeoutBanner: null,
    treeGuideOpen: false,
    treeGuidePath: MORSE_TREE_ROOT_PATH,
    treeGuideMobileBranch: 'dah',

    // Quiz state
    quiz: null, // { questions, index, correct, combo, maxCombo, score, wpm, answered, lastCorrect, selectedChoice, missed, finished, clearAchieved, submitRes }

    // 2-Minute Time Attack state (inside comp tab)
    ta: null, // { phase: 'ready'|'playing'|'result', levelId, wpm, endAtMs, remainingMs, questionNumber, currentQuestion, bagState, locked, selectedChoice, typedValue, inputHint, feedback, rawScore, combo, maxCombo, correct, partial, partialCreditSum, pass, wrong, reviewItems, result, submitRes }

    // Key pad state
    keySession: createKeyerSession(STAGES[0]),
    keyTarget: 'E',
    keyShowHint: true,
    keyInput: '',
    keyFeedback: '',
    keyFeedbackType: 'info', // 'info' | 'ok' | 'ng'
    keyIsDown: false,
    keyDownAt: 0,
    keyJudgeTimer: null,
    keyAutoAdvanceTimer: null,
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

  function isCompReadyState() {
    return Boolean(
      state.tab === 'comp' &&
      !state.ta &&
      state.quiz &&
      state.quiz.isComprehensive &&
      !state.quiz.started &&
      !state.quiz.finished
    );
  }

  function updateCompTimerDom(q) {
    if (!q || !q.isComprehensive || !q.started || !q.timerEnabled || q.finished) return;
    const barEl = container.querySelector('.mlrn-comp-timer-bar');
    if (!barEl) return;
    const textEl = barEl.querySelector('.mlrn-comp-timer-text');
    const remEl = barEl.querySelector('.mlrn-comp-timer-rem');
    const trackEl = barEl.querySelector('.mlrn-comp-timer-track');
    const fillEl = barEl.querySelector('.mlrn-comp-timer-fill');

    barEl.classList.remove('is-waiting', 'is-normal', 'is-warn', 'is-danger', 'is-done');
    const isFinalLocked = q.answered && q.lessonTotalMs !== null && q.lessonTotalMs !== undefined;
    if (isFinalLocked) {
      const doneState = getLessonTimerState(q.lessonTotalMs, COMP_LESSON_TIME_LIMIT_MS);
      barEl.classList.add('is-done');
      if (textEl) textEl.textContent = `🏁 全体 ${doneState.elapsedClockText} / ${doneState.limitClockText}`;
      if (remEl) remEl.textContent = '完了！';
      if (fillEl) fillEl.style.width = `${doneState.remainingPct.toFixed(1)}%`;
      if (trackEl) trackEl.setAttribute('aria-valuenow', String(Math.round(doneState.elapsedMs / 1000)));
      return;
    }

    const elapsed = Number.isFinite(q.lessonElapsedMs)
      ? q.lessonElapsedMs
      : computeLessonElapsedMs({ lessonStartedAtMs: q.lessonStartedAtMs, nowMs: Date.now() });
    const tState = getLessonTimerState(elapsed, COMP_LESSON_TIME_LIMIT_MS);
    barEl.classList.add(`is-${tState.tone}`);
    if (textEl) textEl.textContent = `⏱ 全体 ${tState.elapsedClockText} / ${tState.limitClockText}`;
    if (remEl) remEl.textContent = `残り ${tState.remainingClockText}`;
    if (fillEl) fillEl.style.width = `${tState.remainingPct.toFixed(1)}%`;
    if (trackEl) trackEl.setAttribute('aria-valuenow', String(Math.round(tState.elapsedMs / 1000)));
  }

  function handleCompLessonTimeout(expectedQuiz) {
    if (
      destroyed ||
      state.tab !== 'comp' ||
      state.growthOpen ||
      state.treeGuideOpen ||
      state.ta ||
      state.quiz !== expectedQuiz ||
      !expectedQuiz ||
      !expectedQuiz.isComprehensive ||
      !expectedQuiz.started ||
      !expectedQuiz.timerEnabled ||
      expectedQuiz.finished
    ) {
      clearCompLessonTimer();
      return;
    }
    clearQuizTimers();
    clearTaTimers();
    stopScheduledCw();
    stopLiveKeyTone(true);

    const lv = getCompLevel(expectedQuiz.levelId);
    const shortLevel = TA_LEVEL_LABELS[lv.id] || lv.name;
    state.compTimeoutBanner = {
      levelId: lv.id,
      levelName: lv.name,
      shortLevel,
      limitSec: COMP_LESSON_TIME_LIMIT_SEC,
      message: COMP_TIMEOUT_BANNER_MESSAGE,
    };
    state.quiz = null;
    state.ta = null;
    state.tab = 'comp';
    state.wpm = resolveModeWpm('comp', state.wpmPrefs);
    render();
  }

  function startCompLessonTimer(expectedQuiz) {
    if (
      destroyed ||
      state.tab !== 'comp' ||
      state.growthOpen ||
      state.treeGuideOpen ||
      state.ta ||
      state.quiz !== expectedQuiz ||
      !expectedQuiz ||
      !expectedQuiz.isComprehensive ||
      !expectedQuiz.started ||
      !expectedQuiz.timerEnabled ||
      expectedQuiz.finished ||
      (expectedQuiz.lessonTotalMs !== null && expectedQuiz.lessonTotalMs !== undefined)
    ) {
      return;
    }
    if (!Number.isFinite(expectedQuiz.lessonStartedAtMs)) {
      expectedQuiz.lessonStartedAtMs = Date.now();
    }
    const initialElapsed = computeLessonElapsedMs({
      lessonStartedAtMs: expectedQuiz.lessonStartedAtMs,
      nowMs: Date.now(),
    });
    if (isCompLessonTimedOut(initialElapsed, COMP_LESSON_TIME_LIMIT_MS)) {
      handleCompLessonTimeout(expectedQuiz);
      return;
    }
    expectedQuiz.lessonElapsedMs = initialElapsed;
    if (document.hidden) {
      clearCompLessonTimer();
      return;
    }

    clearCompLessonTimer();
    const token = compTimerToken;
    updateCompTimerDom(expectedQuiz);

    compLessonInterval = setInterval(() => {
      if (
        destroyed ||
        token !== compTimerToken ||
        state.tab !== 'comp' ||
        state.growthOpen ||
        state.treeGuideOpen ||
        state.ta ||
        state.quiz !== expectedQuiz ||
        !expectedQuiz.isComprehensive ||
        !expectedQuiz.started ||
        !expectedQuiz.timerEnabled ||
        expectedQuiz.finished ||
        (expectedQuiz.lessonTotalMs !== null && expectedQuiz.lessonTotalMs !== undefined)
      ) {
        clearCompLessonTimer();
        return;
      }
      if (document.hidden) {
        clearCompLessonTimer();
        return;
      }
      const elapsed = computeLessonElapsedMs({
        lessonStartedAtMs: expectedQuiz.lessonStartedAtMs,
        nowMs: Date.now(),
      });
      if (isCompLessonTimedOut(elapsed, COMP_LESSON_TIME_LIMIT_MS)) {
        handleCompLessonTimeout(expectedQuiz);
        return;
      }
      expectedQuiz.lessonElapsedMs = elapsed;
      updateCompTimerDom(expectedQuiz);
    }, 100);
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
      timerEnabled: false,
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
    if (!q || (q.isComprehensive && !q.started) || q.finished || q.answered || q.inputMode !== 'text') return;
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

  function openComprehensiveReady(levelId = state.compLevelId) {
    clearQuizTimers();
    clearTaTimers();
    stopPlayAll();
    stopScheduledCw();
    stopLiveKeyTone(true);
    state.playingChar = null;
    state.tab = 'comp';
    state.compLevelId = levelId;
    state.compTimeoutBanner = null;
    state.ta = null;
    const lv = getCompLevel(levelId);
    const timerEnabled = normalizeCompTimerMode(state.progress.compTimerMode);
    const lv1InputMode = normalizeLv1InputMode(state.progress.lv1InputMode);
    state.wpm = resolveModeWpm('comp', state.wpmPrefs);
    state.quiz = createComprehensiveReadySession({
      level: lv,
      wpm: state.wpm,
      timerEnabled,
      lv1InputMode,
    });
    render();
  }

  function beginComprehensiveQuiz() {
    if (
      destroyed ||
      state.tab !== 'comp' ||
      state.growthOpen ||
      state.treeGuideOpen ||
      state.ta ||
      !state.quiz ||
      !state.quiz.isComprehensive ||
      state.quiz.started ||
      state.quiz.finished
    ) {
      return;
    }
    if (!isMuted()) ensureAudioCtx();
    clearQuizTimers();
    clearTaTimers();
    stopPlayAll();
    stopScheduledCw();
    stopLiveKeyTone(true);
    const lv = getCompLevel(state.quiz.levelId || state.compLevelId);
    const timerEnabled = normalizeCompTimerMode(state.progress.compTimerMode);
    const lv1InputMode = normalizeLv1InputMode(state.progress.lv1InputMode);
    state.wpm = resolveModeWpm('comp', state.wpmPrefs);
    const { session: nextQuiz, startedNow } = beginComprehensiveQuizSession(state.quiz, {
      level: lv,
      wpm: state.wpm,
      timerEnabled,
      lv1InputMode,
      nowMs: Date.now(),
    });
    if (!startedNow) return;
    state.compTimeoutBanner = null;
    state.quiz = nextQuiz;
    render();
    if (nextQuiz.inputMode === 'text') {
      focusTypingInput();
    }
    if (nextQuiz.timerEnabled) {
      startCompLessonTimer(nextQuiz);
    }
    quizAudioTimer = safeTimeout(() => {
      quizAudioTimer = null;
      playCurrentQuizAudio(nextQuiz, { isReplay: false });
    }, 180);
  }

  function advanceQuizQuestion(expectedQuiz) {
    clearQuizStepTimers();
    const q = state.quiz;
    if (!q || q !== expectedQuiz || (q.isComprehensive && !q.started) || q.finished || (state.tab !== 'quiz' && state.tab !== 'comp')) return;
    if (q.index + 1 < q.questions.length) {
      q.index += 1;
      q.answered = false;
      q.selectedChoice = null;
      q.typedValue = '';
      q.lastNormalizedInput = '';
      q.inputHint = '';
      q.audioDoneAtMs = null;
      q.firstAudioCompleted = false;
      q.currentElapsedMs = 0;
      q.pausedElapsedMs = null;
      q.currentReplayCount = 0;
      q.lastReactionMs = null;
      q.lastReactionClass = null;
      render();
      if (q.inputMode === 'text') {
        focusTypingInput();
      }
      quizAudioTimer = safeTimeout(() => {
        quizAudioTimer = null;
        playCurrentQuizAudio(q, { isReplay: false });
      }, 220);
    } else {
      finishQuiz();
    }
  }

  function playCurrentQuizAudio(expectedQuiz = state.quiz, { isReplay = false } = {}) {
    if (destroyed) return;
    if (state.tab !== 'quiz' && state.tab !== 'comp') return;
    const q = state.quiz;
    if (!q || q !== expectedQuiz || (q.isComprehensive && !q.started) || q.finished) return;
    const qIdx = q.index;
    const target = q.questions[qIdx]?.target;
    const code = textToMorseCode(target);
    if (!code) return;
    if (q.isComprehensive && q.timerEnabled && !q.answered) {
      if (isReplay) {
        q.currentReplayCount = (q.currentReplayCount || 0) + 1;
      }
      if (!q.firstAudioCompleted) {
        playMorseCode(code, state.wpm, {
          onDone: () => {
            if (
              destroyed ||
              state.tab !== 'comp' ||
              state.growthOpen ||
              state.treeGuideOpen ||
              state.ta ||
              state.quiz !== q ||
              !q.started ||
              !q.timerEnabled ||
              q.finished ||
              q.answered ||
              q.index !== qIdx ||
              q.firstAudioCompleted
            ) {
              return;
            }
            q.firstAudioCompleted = true;
            q.audioDoneAtMs = Date.now();
          },
        });
        return;
      }
      // 聴き直し中も初回終了から計測中のタイマーはリセットしない
      playMorseCode(code, state.wpm);
      return;
    }
    playMorseCode(code, state.wpm);
  }

  function answerQuiz(choiceOrText) {
    const q = state.quiz;
    if (!q || (q.isComprehensive && !q.started) || q.finished || q.answered) return;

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

    if (q.isComprehensive && q.timerEnabled) {
      const nowMs = Date.now();
      const rawLessonElapsed = computeLessonElapsedMs({
        lessonStartedAtMs: q.lessonStartedAtMs,
        nowMs,
      });
      if (isCompLessonTimedOut(rawLessonElapsed, COMP_LESSON_TIME_LIMIT_MS)) {
        handleCompLessonTimeout(q);
        return;
      }
      const reactionMs = computeReactionElapsedMs({
        audioDoneAtMs: q.audioDoneAtMs,
        nowMs,
      });
      const reactionCls = classifyQuestionReaction({
        levelId: q.levelId,
        elapsedMs: reactionMs,
        isCorrect: isOk,
      });
      q.lastReactionMs = reactionMs;
      q.lastReactionClass = reactionCls;
      q.currentElapsedMs = reactionMs;
      q.pausedElapsedMs = null;
      if (!Array.isArray(q.reactionRecords)) q.reactionRecords = [];
      q.reactionRecords.push({
        target: current.target,
        code: textToMorseCode(current.target),
        elapsedMs: reactionMs,
        isCorrect: isOk,
        replayCount: q.currentReplayCount || 0,
      });
      if (q.index === q.questions.length - 1) {
        q.lessonTotalMs = Math.max(0, Math.min(COMP_LESSON_TIME_LIMIT_MS, Math.round(rawLessonElapsed)));
        q.lessonElapsedMs = q.lessonTotalMs;
        clearCompLessonTimer();
      } else {
        q.lessonElapsedMs = Math.round(rawLessonElapsed);
      }
    }

    clearQuizStepTimers();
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
      if (q.timerEnabled && Array.isArray(q.reactionRecords) && q.reactionRecords.length > 0) {
        const finalLessonTotalMs =
          q.lessonTotalMs !== null && q.lessonTotalMs !== undefined
            ? q.lessonTotalMs
            : Math.min(
                COMP_LESSON_TIME_LIMIT_MS,
                computeLessonElapsedMs({ lessonStartedAtMs: q.lessonStartedAtMs, nowMs: Date.now() })
              );
        q.lessonTotalMs = finalLessonTotalMs;
        const summary = summarizeReactionRecords(q.reactionRecords, {
          levelId: q.levelId,
          lessonTotalMs: finalLessonTotalMs,
          slowLimit: REACTION_SLOW_TOP_N,
        });
        const comparison = computeReactionComparison(
          state.progress.reactionHistory,
          q.levelId,
          summary.avgMs,
          { currentLessonTotalMs: finalLessonTotalMs }
        );
        q.reactionSummary = summary;
        q.reactionComparison = comparison;
        state.progress = recordReactionHistoryEntry(state.progress, {
          levelId: q.levelId,
          wpm: q.wpm || state.wpm,
          accuracy: Math.round(accuracy * 100),
          summary,
          lessonTotalMs: finalLessonTotalMs,
        });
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

    state.progress = recordDailyActivity(state.progress, {
      sessions: 1,
      actions: q.questions.length,
    });
    saveProgress(state.progress);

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
  // 2-Minute Time Attack Logic (Integrated into Comp Tab)
  // =========================================================
  function formatTaClock(ms) {
    const secTotal = Math.max(0, Math.ceil(ms / 1000));
    const min = Math.floor(secTotal / 60);
    const sec = secTotal % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function renderHighlightedPartial(userAnswer, target) {
    const u = String(userAnswer || '');
    const t = String(target || '');
    let out = '';
    for (let i = 0; i < t.length; i++) {
      if (u[i] === '?') {
        out += `<span class="mlrn-ta-hl-miss">${escapeHtml(t[i])}</span>`;
      } else {
        out += escapeHtml(t[i]);
      }
    }
    return out;
  }

  function focusTaInput() {
    if (destroyed) return;
    const inputEl = container.querySelector('.mlrn-ta-input');
    if (inputEl && !inputEl.disabled) {
      try {
        inputEl.focus({ preventScroll: true });
      } catch (_) {
        try { inputEl.focus(); } catch (__) {}
      }
    }
  }

  function updateTaTimerDom() {
    const ta = state.ta;
    if (!ta || ta.phase !== 'playing') return;
    const valEl = container.querySelector('.mlrn-ta-timer-val');
    const boxEl = container.querySelector('.mlrn-ta-timer');
    if (!valEl || !boxEl) return;
    valEl.textContent = formatTaClock(ta.remainingMs);
    boxEl.classList.toggle('is-warn', ta.remainingMs <= 30000 && ta.remainingMs > 15000);
    boxEl.classList.toggle('is-danger', ta.remainingMs <= 15000);
  }

  function syncTaTypingSlotsDom() {
    const ta = state.ta;
    if (!ta || ta.phase !== 'playing' || ta.locked || !ta.currentQuestion || ta.currentQuestion.inputMode !== 'text') return;
    const norm = normalizeTaAnswer(ta.typedValue);
    const targetLen = ta.currentQuestion.target.length;
    const slotsWrap = container.querySelector('.mlrn-ta-slots');
    if (slotsWrap) {
      const slotCount = Math.max(targetLen, norm.length);
      const html = [];
      for (let i = 0; i < slotCount; i++) {
        const ch = norm[i] || '';
        const isOver = i >= targetLen;
        const isUnknown = !isOver && ch === '?';
        const isCurrent = !isOver && i === norm.length;
        const cls = [
          'mlrn-char-slot',
          isOver ? 'is-over' : isUnknown ? 'is-unknown' : ch ? 'is-filled' : isCurrent ? 'is-current' : '',
        ].filter(Boolean).join(' ');
        html.push(`<span class="${cls}" aria-hidden="true">${escapeHtml(ch)}</span>`);
      }
      slotsWrap.innerHTML = html.join('');
    }
    const hintEl = container.querySelector('.mlrn-ta-type-hint');
    if (hintEl) {
      if (ta.inputHint) {
        hintEl.className = 'mlrn-type-hint mlrn-ta-type-hint is-warn';
        hintEl.textContent = ta.inputHint;
      } else if (norm.length > targetLen) {
        hintEl.className = 'mlrn-type-hint mlrn-ta-type-hint is-warn';
        hintEl.textContent = `文字数が少し多いよ（正解は ${targetLen} 文字）`;
      } else {
        hintEl.className = 'mlrn-type-hint mlrn-ta-type-hint';
        hintEl.textContent = '小文字・全角英数字・全角？も自動変換！聴き逃し文字は ? を混ぜると −150点回避で部分点！';
      }
    }
  }

  function openTimeAttack(levelId = state.compLevelId) {
    clearQuizTimers();
    clearTaTimers();
    stopPlayAll();
    stopScheduledCw();
    stopLiveKeyTone();
    state.tab = 'comp';
    state.compLevelId = levelId;
    state.compTimeoutBanner = null;
    state.quiz = null;
    state.wpm = resolveModeWpm('comp', state.wpmPrefs);
    state.ta = {
      phase: 'ready',
      levelId,
      wpm: state.wpm,
      endAtMs: 0,
      remainingMs: TA_DURATION_SEC * 1000,
      questionNumber: 0,
      currentQuestion: null,
      bagState: {},
      locked: false,
      selectedChoice: null,
      typedValue: '',
      inputHint: '',
      feedback: null,
      rawScore: 0,
      combo: 0,
      maxCombo: 0,
      correct: 0,
      partial: 0,
      partialCreditSum: 0,
      pass: 0,
      wrong: 0,
      reviewItems: [],
      result: null,
      submitRes: null,
    };
    playSfx('click');
    render();
  }

  function nextTimeAttackQuestion() {
    const ta = state.ta;
    if (destroyed || state.tab !== 'comp' || !ta || ta.phase !== 'playing') return;
    const generated = buildTimeAttackQuestion(ta.levelId, ta.bagState);
    ta.bagState = generated.bagState;
    ta.currentQuestion = generated.question;
    ta.questionNumber += 1;
    ta.locked = false;
    ta.selectedChoice = null;
    ta.typedValue = '';
    ta.inputHint = '';
    ta.feedback = null;
    render();
    if (ta.currentQuestion.inputMode === 'text') {
      focusTaInput();
    }
    taAudioTimer = safeTimeout(() => {
      taAudioTimer = null;
      if (destroyed || state.tab !== 'comp' || state.ta !== ta || ta.phase !== 'playing') return;
      if (ta.currentQuestion?.code) {
        playMorseCode(ta.currentQuestion.code, state.wpm);
      }
    }, 120);
  }

  function startTimeAttackSession() {
    const ta = state.ta;
    if (!ta) return;
    if (!isMuted()) ensureAudioCtx();
    clearTaTimers();
    stopScheduledCw();
    stopLiveKeyTone();

    ta.phase = 'playing';
    ta.wpm = state.wpm;
    ta.endAtMs = Date.now() + TA_DURATION_SEC * 1000;
    ta.remainingMs = TA_DURATION_SEC * 1000;
    ta.questionNumber = 0;
    ta.currentQuestion = null;
    ta.bagState = {};
    ta.locked = false;
    ta.selectedChoice = null;
    ta.typedValue = '';
    ta.inputHint = '';
    ta.feedback = null;
    ta.rawScore = 0;
    ta.combo = 0;
    ta.maxCombo = 0;
    ta.correct = 0;
    ta.partial = 0;
    ta.partialCreditSum = 0;
    ta.pass = 0;
    ta.wrong = 0;
    ta.reviewItems = [];
    ta.result = null;
    ta.submitRes = null;

    playSfx('click');

    taCountdownInterval = setInterval(() => {
      if (destroyed || state.tab !== 'comp' || state.ta !== ta || ta.phase !== 'playing') {
        clearTaTimers();
        return;
      }
      ta.remainingMs = Math.max(0, ta.endAtMs - Date.now());
      updateTaTimerDom();
      if (ta.remainingMs <= 0) {
        finishTimeAttack();
      }
    }, 100);

    nextTimeAttackQuestion();
  }

  function scheduleTaAdvance(expectedTa, delayMs) {
    if (taAdvanceTimer !== null) {
      clearTimeout(taAdvanceTimer);
      timers.delete(taAdvanceTimer);
      taAdvanceTimer = null;
    }
    taAdvanceTimer = safeTimeout(() => {
      taAdvanceTimer = null;
      if (!destroyed && state.tab === 'comp' && state.ta === expectedTa && expectedTa.phase === 'playing') {
        nextTimeAttackQuestion();
      }
    }, delayMs);
  }

  function replayTimeAttackAudio() {
    const ta = state.ta;
    if (destroyed || state.tab !== 'comp' || !ta || ta.phase !== 'playing' || !ta.currentQuestion) return;
    if (!isMuted()) ensureAudioCtx();
    playMorseCode(ta.currentQuestion.code, state.wpm);
    if (ta.currentQuestion.inputMode === 'text' && !ta.locked) {
      focusTaInput();
    }
  }

  function answerTimeAttackChoice(choice) {
    const ta = state.ta;
    if (!ta || ta.phase !== 'playing' || ta.locked || !ta.currentQuestion) return;
    if (!isMuted()) ensureAudioCtx();
    stopScheduledCw();

    const q = ta.currentQuestion;
    ta.locked = true;
    ta.selectedChoice = choice;

    if (choice === q.target) {
      const scored = scoreTaAnswer({ outcome: 'correct', combo: ta.combo, wpm: state.wpm });
      ta.rawScore += scored.delta;
      ta.combo = scored.nextCombo;
      if (ta.combo > ta.maxCombo) ta.maxCombo = ta.combo;
      ta.correct += 1;
      ta.feedback = {
        tone: 'correct',
        text: `⭕ 正解！ +${scored.delta}点${ta.combo >= 2 ? `（🔥${ta.combo}連続コンボ！）` : ''}`,
      };
      playSfx('correct');
      render();
      scheduleTaAdvance(ta, 180);
    } else {
      const scored = scoreTaAnswer({ outcome: 'wrong', combo: ta.combo, wpm: state.wpm });
      ta.rawScore += scored.delta;
      ta.combo = 0;
      ta.wrong += 1;
      ta.reviewItems.push({ reason: 'wrong', target: q.target, code: q.code, userAnswer: choice });
      ta.feedback = {
        tone: 'wrong',
        text: `❌ 誤答（${scored.delta}点） 正解: ${q.target}`,
        codeHtml: escapeHtml(formatBreakdown(q.target)),
      };
      playSfx('wrong');
      render();
      scheduleTaAdvance(ta, 800);
    }
  }

  function answerTimeAttackPass() {
    const ta = state.ta;
    if (!ta || ta.phase !== 'playing' || ta.locked || !ta.currentQuestion) return;
    if (!isMuted()) ensureAudioCtx();
    stopScheduledCw();

    const q = ta.currentQuestion;
    ta.locked = true;
    const scored = scoreTaAnswer({ outcome: 'pass', combo: ta.combo, wpm: state.wpm });
    ta.rawScore += scored.delta;
    ta.combo = 0;
    ta.pass += 1;
    ta.reviewItems.push({ reason: 'pass', target: q.target, code: q.code, userAnswer: '?' });
    ta.feedback = {
      tone: 'pass',
      text: `❓ パス（${scored.delta}点） 正解: ${q.target} — 復習へ記録`,
      codeHtml: escapeHtml(formatMorseDots(q.code)),
    };
    playSfx('click');
    render();
    scheduleTaAdvance(ta, 280);
  }

  function answerTimeAttackText(rawValue) {
    const ta = state.ta;
    if (!ta || ta.phase !== 'playing' || ta.locked || !ta.currentQuestion) return;
    const q = ta.currentQuestion;
    const judged = evaluateTaTextAnswer(rawValue, q.target);

    if (judged.status === 'empty') {
      ta.inputHint = '文字を入力するか「❓ パス（?）」を押してね！';
      syncTaTypingSlotsDom();
      focusTaInput();
      return;
    }

    if (!isMuted()) ensureAudioCtx();
    stopScheduledCw();
    ta.locked = true;
    ta.inputHint = '';

    if (judged.status === 'correct') {
      const scored = scoreTaAnswer({ outcome: 'correct', combo: ta.combo, wpm: state.wpm });
      ta.rawScore += scored.delta;
      ta.combo = scored.nextCombo;
      if (ta.combo > ta.maxCombo) ta.maxCombo = ta.combo;
      ta.correct += 1;
      ta.feedback = {
        tone: 'correct',
        text: `⭕ 正解！ ${q.target}（+${scored.delta}点）${ta.combo >= 2 ? ` 🔥${ta.combo}連続` : ''}`,
      };
      playSfx('correct');
      render();
      scheduleTaAdvance(ta, 220);
      return;
    }

    if (judged.status === 'pass') {
      const scored = scoreTaAnswer({ outcome: 'pass', combo: ta.combo, wpm: state.wpm });
      ta.rawScore += scored.delta;
      ta.combo = 0;
      ta.pass += 1;
      ta.reviewItems.push({ reason: 'pass', target: q.target, code: q.code, userAnswer: '?' });
      ta.feedback = {
        tone: 'pass',
        text: `❓ パス（${scored.delta}点） 正解: ${q.target}`,
        codeHtml: escapeHtml(formatMorseDots(q.code)),
      };
      playSfx('click');
      render();
      scheduleTaAdvance(ta, 300);
      return;
    }

    if (judged.status === 'partial') {
      const scored = scoreTaAnswer({
        outcome: 'partial',
        combo: ta.combo,
        wpm: state.wpm,
        partialPoints: judged.partialPoints,
      });
      ta.rawScore += scored.delta;
      ta.combo = 0;
      ta.partial += 1;
      ta.partialCreditSum += judged.matchRatio;
      ta.reviewItems.push({ reason: 'partial', target: q.target, code: q.code, userAnswer: judged.normalized });
      ta.feedback = {
        tone: 'partial',
        text: `🟨 部分受信（?申告） +${scored.delta}点！ 誤答回避（${judged.matchedCount}/${q.target.length}文字一致）`,
        codeHtml: `正解: ${renderHighlightedPartial(judged.normalized, q.target)}`,
      };
      playSfx('powerup');
      render();
      scheduleTaAdvance(ta, 650);
      return;
    }

    // wrong
    const scored = scoreTaAnswer({ outcome: 'wrong', combo: ta.combo, wpm: state.wpm });
    ta.rawScore += scored.delta;
    ta.combo = 0;
    ta.wrong += 1;
    ta.reviewItems.push({ reason: 'wrong', target: q.target, code: q.code, userAnswer: judged.normalized });
    ta.feedback = {
      tone: 'wrong',
      text: `❌ 誤答（${scored.delta}点） 入力: ${judged.normalized} → 正解: ${q.target}`,
      codeHtml: escapeHtml(formatBreakdown(q.target)),
    };
    playSfx('wrong');
    render();
    scheduleTaAdvance(ta, 800);
  }

  function finishTimeAttack() {
    const ta = state.ta;
    if (!ta || ta.phase !== 'playing') return;
    clearTaTimers();
    stopScheduledCw();

    ta.phase = 'result';
    ta.remainingMs = 0;
    ta.locked = true;

    const evalRes = evaluateTaResult({
      rawScore: ta.rawScore,
      correct: ta.correct,
      partial: ta.partial,
      partialCreditSum: ta.partialCreditSum,
      pass: ta.pass,
      wrong: ta.wrong,
      maxCombo: ta.maxCombo,
      wpm: ta.wpm || state.wpm,
    });
    ta.result = evalRes;

    ta.comparison = computeTaRunComparison(state.progress, ta.levelId, evalRes);
    state.progress = updateTaBestProgress(state.progress, ta.levelId, evalRes);
    if (evalRes.total > 0) {
      const lv = getCompLevel(ta.levelId);
      state.progress = recordDailyActivity(state.progress, {
        sessions: 1,
        actions: evalRes.total,
      });
      state.progress = recordTaHistoryEntry(state.progress, {
        levelId: ta.levelId,
        stageName: lv.name,
        result: evalRes,
      });
      ta.recorded = true;
    } else {
      ta.recorded = false;
    }
    saveProgress(state.progress);

    let submitRes = { isNewRecord: false, best: evalRes.finalScore };
    if (evalRes.finalScore > 0) {
      try {
        if (ctx.score?.submit) {
          submitRes = ctx.score.submit(meta.id, evalRes.finalScore) || submitRes;
        }
      } catch (_) {}
    }
    ta.submitRes = submitRes;

    playSfx(evalRes.passedAccuracyGate ? 'fanfare' : 'win');
    render();
  }

  async function handleShareTaResult() {
    const ta = state.ta;
    if (!ta || !ta.result) return;
    const lv = getCompLevel(ta.levelId);
    const payload = buildTaSharePayload({
      gameTitle: meta.title,
      compLevel: lv,
      result: ta.result,
    });
    try {
      const ok = await ctx.share?.copyResult?.(payload);
      if (ok) {
        playSfx('powerup');
        showToast('📋 Discord用の2分TA結果をコピーしたよ！');
      } else {
        showToast('コピーできませんでした');
      }
    } catch (_) {
      showToast('コピーできませんでした');
    }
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

  function resetKeyerSession(stage = getStage()) {
    clearKeyTimers();
    state.keySession = createKeyerSession(stage);
    state.keyTarget = stage.chars[0];
    state.keyInput = '';
    state.keyFeedback = '';
    state.keyFeedbackType = 'info';
  }

  function judgeKeyInput() {
    if (state.tab !== 'key' || !state.keyInput) return;
    const targetItem = MORSE_DICT[state.keyTarget];
    if (!targetItem) return;
    const stage = getStage();

    if (state.keyInput === targetItem.code) {
      const isFirstInSession = !state.keySession?.activitySessionCounted;
      const res = recordKeyerSuccess(stage, state.keySession, targetItem.char);
      state.keySession = { ...res.session, activitySessionCounted: true };
      state.progress.keyedChars[targetItem.char] = true;
      state.progress = recordDailyActivity(state.progress, {
        sessions: isFirstInSession ? 1 : 0,
        actions: 1,
      });
      saveProgress(state.progress);

      if (res.newlyMastered) {
        state.keyFeedback = `🎉 全${stage.chars.length}文字マスター！「${targetItem.char}」(${formatMorseDots(targetItem.code)}) まで全文字打電クリア！`;
        state.keyFeedbackType = 'ok';
        const totalKeyed = Object.keys(state.progress.keyedChars).filter(
          (c) => Boolean(MORSE_DICT[c] && state.progress.keyedChars[c])
        ).length;
        const keyScore = 400 + totalKeyed * 50 + state.keySession.streak * 30;
        try {
          ctx.score?.submit?.(meta.id, keyScore);
        } catch (_) {}
        playSfx('fanfare');
      } else {
        state.keyFeedback = `⭕ 完璧！「${targetItem.char}」(${formatMorseDots(targetItem.code)}) を打てたよ！`;
        state.keyFeedbackType = 'ok';
        playSfx('correct');
      }
      render();

      // Auto-advance to next unkeyed character in current session (stop once all mastered)
      if (!res.allDone && res.nextTarget) {
        const judgedChar = targetItem.char;
        const judgedStageId = state.stageId;
        const nextChar = res.nextTarget;
        clearKeyAutoAdvanceTimer();
        state.keyAutoAdvanceTimer = safeTimeout(() => {
          state.keyAutoAdvanceTimer = null;
          if (destroyed || state.tab !== 'key' || state.keyIsDown || state.keyTarget !== judgedChar || state.stageId !== judgedStageId) return;
          state.keyTarget = nextChar;
          state.keyInput = '';
          state.keyFeedback = `つぎは「${nextChar}」を打ってみよう！`;
          state.keyFeedbackType = 'info';
          render();
        }, 1150);
      }
    } else {
      state.keySession = recordKeyerMiss(stage, state.keySession);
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
    const streakEl = container.querySelector('.mlrn-key-streak');
    if (streakEl) {
      streakEl.textContent = `🔥 ${state.keySession?.streak || 0}`;
    }
  }

  // =========================================================
  // Stage / Tab Switching
  // =========================================================
  function selectStage(stageId) {
    state.growthOpen = false;
    state.treeGuideOpen = false;
    state.compTimeoutBanner = null;
    stopPlayAll();
    clearQuizTimers();
    clearTaTimers();
    stopScheduledCw();
    stopLiveKeyTone();
    cancelMeterLoop();
    clearKeyTimers();
    state.stageId = stageId;
    state.ta = null;
    state.quiz = null;
    const stage = getStage();
    state.selectedChar = stage.chars[0];
    state.playingChar = null;
    resetKeyerSession(stage);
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
    if (state.growthOpen || state.treeGuideOpen) {
      state.growthOpen = false;
      state.treeGuideOpen = false;
      if (state.tab === tab) {
        playSfx('click');
        render();
        return;
      }
    }
    if (state.tab === tab) {
      if (tab === 'comp' && (state.quiz || state.ta)) {
        clearQuizTimers();
        clearTaTimers();
        stopScheduledCw();
        stopLiveKeyTone();
        state.quiz = null;
        state.ta = null;
        state.wpm = resolveModeWpm('comp', state.wpmPrefs);
        playSfx('click');
        render();
        return;
      }
      if (!(tab === 'quiz' && !state.quiz)) return;
    }
    stopPlayAll();
    clearQuizTimers();
    clearTaTimers();
    stopScheduledCw();
    stopLiveKeyTone();
    cancelMeterLoop();
    clearKeyTimers();
    state.playingChar = null;
    state.compTimeoutBanner = null;
    state.ta = null;
    state.tab = tab;
    state.wpm = resolveModeWpm(tab === 'comp' ? 'comp' : 'step', state.wpmPrefs);
    playSfx('click');

    if (tab === 'quiz') {
      startQuiz();
    } else if (tab === 'comp') {
      state.quiz = null;
      render();
    } else if (tab === 'key') {
      state.quiz = null;
      const stage = getStage();
      const nextSession = ensureKeyerTabSession(stage, state.keySession);
      const isReset = nextSession !== state.keySession;
      state.keySession = nextSession;
      if (isReset || !stage.chars.includes(state.keyTarget)) {
        state.keyTarget = stage.chars[0];
      }
      state.keyInput = '';
      state.keyFeedback = '';
      state.keyFeedbackType = 'info';
      render();
    } else {
      if (state.quiz && state.quiz.isComprehensive) {
        state.quiz = null;
      }
      render();
    }
  }

  async function handleShareResult(extraSummary) {
    const stage = getStage();
    const best = ctx.score?.getBest?.(meta.id) || 0;
    const isKeyShare = state.tab === 'key';
    const shareQuiz = isKeyShare ? null : state.quiz;
    const compLevel = shareQuiz?.isComprehensive ? getCompLevel(shareQuiz.levelId) : null;
    const payload = buildSharePayload({
      stage,
      progress: state.progress,
      quiz: shareQuiz,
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

  function renderLv1ModeSwitchHtml(mode, { compact = false } = {}) {
    const activeMode = normalizeLv1InputMode(mode);
    return `
      <div class="mlrn-mode-switch${compact ? ' is-compact' : ''}" role="group" aria-label="Lv.1回答方式の切替">
        <button
          type="button"
          class="mlrn-mode-btn${activeMode === 'choice' ? ' is-active' : ''}"
          data-action="set-lv1-input-mode"
          data-mode="choice"
          aria-pressed="${activeMode === 'choice' ? 'true' : 'false'}"
        >4択</button>
        <button
          type="button"
          class="mlrn-mode-btn${activeMode === 'qwerty' ? ' is-active' : ''}"
          data-action="set-lv1-input-mode"
          data-mode="qwerty"
          aria-pressed="${activeMode === 'qwerty' ? 'true' : 'false'}"
        >⌨️ フルキーボード</button>
      </div>
    `;
  }

  function renderCompTimerSwitchHtml(enabled, { compact = false } = {}) {
    const isOn = normalizeCompTimerMode(enabled);
    return `
      <div class="mlrn-timer-switch${compact ? ' is-compact' : ''}${isOn ? ' is-on' : ''}" role="group" aria-label="時計モード（全体3分制限・反応時間計測）の切替">
        <span class="mlrn-timer-switch-lbl">⏱️ 時計</span>
        <button
          type="button"
          class="mlrn-timer-mode-btn${!isOn ? ' is-active' : ''}"
          data-action="set-comp-timer-mode"
          data-enabled="false"
          aria-pressed="${!isOn ? 'true' : 'false'}"
        >OFF</button>
        <button
          type="button"
          class="mlrn-timer-mode-btn is-on-btn${isOn ? ' is-active' : ''}"
          data-action="set-comp-timer-mode"
          data-enabled="true"
          aria-pressed="${isOn ? 'true' : 'false'}"
        >ON</button>
      </div>
    `;
  }

  function renderCompTimerBarHtml(q) {
    if (!q || !q.isComprehensive || !q.started || !q.timerEnabled || q.finished) return '';
    const isFinalLocked = q.answered && q.lessonTotalMs !== null && q.lessonTotalMs !== undefined;
    if (isFinalLocked) {
      const doneState = getLessonTimerState(q.lessonTotalMs, COMP_LESSON_TIME_LIMIT_MS);
      return `
        <div class="mlrn-comp-timer-bar is-done" aria-live="off">
          <div class="mlrn-comp-timer-top">
            <span class="mlrn-comp-timer-text">🏁 全体 ${doneState.elapsedClockText} / ${doneState.limitClockText}</span>
            <span class="mlrn-comp-timer-rem">完了！</span>
          </div>
          <div class="mlrn-comp-timer-track" role="progressbar" aria-label="全体3分の残り目安" aria-valuemin="0" aria-valuemax="${COMP_LESSON_TIME_LIMIT_SEC}" aria-valuenow="${Math.round(doneState.elapsedMs / 1000)}">
            <div class="mlrn-comp-timer-fill" style="width:${doneState.remainingPct.toFixed(1)}%;"></div>
          </div>
        </div>
      `;
    }
    const elapsed = Number.isFinite(q.lessonElapsedMs)
      ? q.lessonElapsedMs
      : computeLessonElapsedMs({ lessonStartedAtMs: q.lessonStartedAtMs, nowMs: Date.now() });
    const tState = getLessonTimerState(elapsed, COMP_LESSON_TIME_LIMIT_MS);
    return `
      <div class="mlrn-comp-timer-bar is-${tState.tone}" aria-live="off">
        <div class="mlrn-comp-timer-top">
          <span class="mlrn-comp-timer-text">⏱ 全体 ${tState.elapsedClockText} / ${tState.limitClockText}</span>
          <span class="mlrn-comp-timer-rem">残り ${tState.remainingClockText}</span>
        </div>
        <div class="mlrn-comp-timer-track" role="progressbar" aria-label="全体3分の残り目安" aria-valuemin="0" aria-valuemax="${COMP_LESSON_TIME_LIMIT_SEC}" aria-valuenow="${Math.round(tState.elapsedMs / 1000)}">
          <div class="mlrn-comp-timer-fill" style="width:${tState.remainingPct.toFixed(1)}%;"></div>
        </div>
      </div>
    `;
  }

  function renderReactionBadgeHtml(q) {
    if (!q.answered || !q.isComprehensive || !q.timerEnabled || q.lastReactionMs === null) {
      return '';
    }
    const cls = q.lastReactionClass || classifyQuestionReaction({
      levelId: q.levelId,
      elapsedMs: q.lastReactionMs,
      isCorrect: q.lastCorrect,
    });
    const toneClass = !cls.isCorrect ? 'is-wrong' : `is-${cls.tier}`;
    return `<span class="mlrn-reaction-pill ${toneClass}" title="${escapeHtml(cls.label)}">${escapeHtml(cls.badgeText)}</span>`;
  }

  function renderQwertyKeyboardHtml({ action, targetText, selectedChoice, locked }) {
    const rowsHtml = QWERTY_ROWS.map((row, rowIdx) => {
      const keysHtml = row
        .map((ch) => {
          let cls = 'mlrn-qwerty-key';
          if (locked) {
            if (ch === targetText) cls += ' is-correct';
            else if (ch === selectedChoice) cls += ' is-wrong';
          }
          return `<button type="button" class="${cls}" data-action="${action}" data-char="${ch}" aria-label="文字 ${ch}" ${locked ? 'disabled' : ''}>${ch}</button>`;
        })
        .join('');
      return `<div class="mlrn-qwerty-row" data-row="${rowIdx}">${keysHtml}</div>`;
    }).join('');
    return `<div class="mlrn-qwerty-board" role="group" aria-label="QWERTYフルキーボード（A〜Z）">${rowsHtml}</div>`;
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

      const reactionBadgeHtml = renderReactionBadgeHtml(q);
      const timerBarHtml = renderCompTimerBarHtml(q);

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

          ${timerBarHtml}

          <div class="mlrn-quiz-stage">
            <div class="mlrn-quiz-prompt">⌨️ 聴き取った英数字の綴りを直接入力しよう！</div>
            <div class="mlrn-quiz-mid-row">
              <div class="mlrn-big-led" aria-label="LED光信号">💡</div>
              <button type="button" class="mlrn-btn mlrn-btn-primary" data-action="replay-quiz">🔊 もう1回聴く</button>
            </div>
            <div class="mlrn-quiz-feedback">${feedbackHtml}${reactionBadgeHtml}</div>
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

    const isLv1Qwerty = isLv1QwertyActive({
      isComprehensive: Boolean(q.isComprehensive),
      levelId: q.levelId,
      lv1InputMode: state.progress.lv1InputMode,
    });
    const maxKey = current.choices.length;
    let feedbackHtml = isLv1Qwerty
      ? `<span class="mlrn-qwerty-hint">画面タップ または A〜Zキーで回答 / Spaceで再生</span>`
      : `<span style="color:#64748b;font-size:13px;">音とLEDの光を聴いて当てよう！（1〜${maxKey}キー / Rで再生）</span>`;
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

    const answerAreaHtml = isLv1Qwerty
      ? renderQwertyKeyboardHtml({
          action: 'quiz-answer',
          targetText,
          selectedChoice: q.selectedChoice,
          locked: q.answered,
        })
      : `<div class="mlrn-choices${current.choices.length > 4 ? ' is-six' : ''}">${choicesHtml}</div>`;

    const reactionBadgeHtml = renderReactionBadgeHtml(q);
    const timerBarHtml = renderCompTimerBarHtml(q);

    return `
      <div class="mlrn-quiz-box">
        <div class="mlrn-quiz-header">
          <div class="mlrn-quiz-stat">第 ${q.index + 1} / ${q.questions.length} 問</div>
          <div class="mlrn-quiz-stat">正解：${q.correct}　🔥 コンボ：${q.combo}</div>
          <div class="mlrn-quiz-stat">スコア：${q.score} 点</div>
        </div>

        ${timerBarHtml}

        <div class="mlrn-quiz-stage">
          <div class="mlrn-quiz-prompt">${promptText}</div>
          <div class="mlrn-quiz-mid-row">
            <div class="mlrn-big-led" aria-label="LED光信号">💡</div>
            <button type="button" class="mlrn-btn mlrn-btn-primary" data-action="replay-quiz">${isLv1Qwerty ? '🔊 もう1回聴く (Space)' : '🔊 もう1回聴く (R)'}</button>
          </div>
          <div class="mlrn-quiz-feedback">${feedbackHtml}${reactionBadgeHtml}</div>
        </div>

        ${answerAreaHtml}
      </div>
    `;
  }

  function renderTimeAttackView() {
    const ta = state.ta;
    if (!ta) return '';
    const lv = getCompLevel(ta.levelId);
    const mult = getTaWpmMultiplier(state.wpm);
    const prevBest = state.progress.taBest?.[lv.id] || null;
    const lv1Mode = normalizeLv1InputMode(state.progress.lv1InputMode);
    const isTaLv1Qwerty = isLv1QwertyActive({
      isComprehensive: true,
      levelId: lv.id,
      lv1InputMode: lv1Mode,
    });

    if (ta.phase === 'ready') {
      const modeDesc =
        lv.id === 'lv1'
          ? (isTaLv1Qwerty
              ? 'A〜Z 1文字（フルキーボード QWERTY・2分間連続出題）'
              : 'A〜Z 1文字（4択・2分間連続出題）')
          : lv.id === 'lv2'
            ? '3文字単語（類似4択・2分間連続出題）'
            : lv.id === 'lv3'
              ? '3文字単語＋数字1文字（類似4択・2分間連続出題）'
              : '英単語＋数字入りワード（綴り入力・?混ぜ部分受信対応）';

      return `
        <div class="mlrn-ta-wrap">
          <div class="mlrn-comp-play-bar" style="margin-bottom:0;">
            <span style="color:${lv.color};">⏱️ 2分間タイムアタック：${escapeHtml(lv.name)}</span>
            <div class="mlrn-comp-play-actions">
              ${lv.id === 'lv1' ? renderLv1ModeSwitchHtml(lv1Mode, { compact: true }) : ''}
              <button type="button" class="mlrn-btn mlrn-btn-soft" style="padding:4px 10px;font-size:11px;white-space:nowrap;" data-action="comp-menu">← レベル選択に戻る</button>
            </div>
          </div>

          <div class="mlrn-ta-ready-card">
            <div class="mlrn-ta-ready-head">
              <div>
                <div class="mlrn-ta-ready-title">
                  <span>📻 ${escapeHtml(lv.name)} 2分間タイムアタック</span>
                  <span class="mlrn-ta-pill">現在 ${state.wpm} WPM（倍率 ×${mult.toFixed(1)}）</span>
                </div>
                <div style="font-size:12px;font-weight:700;color:#475569;margin-top:3px;">
                  出題形式：${escapeHtml(modeDesc)}
                  ${prevBest ? ` ／ 🏆 最高 ${prevBest.score.toLocaleString()}点（ランク ${escapeHtml(prevBest.rank)}）` : ''}
                </div>
              </div>
            </div>

            <div class="mlrn-ta-rules-grid">
              <div class="mlrn-ta-rule">
                <strong>⭕ 正解</strong>：+100点＋コンボ × WPM倍率（5=0.8x / 10=1.0x / 15=1.3x / 20=1.6x）
              </div>
              <div class="mlrn-ta-rule">
                <strong>❓ パス（?）</strong>：−20点（コンボリセットのみ）で即次へ＆復習記録。勘ミスよりずっと安全！
              </div>
              <div class="mlrn-ta-rule">
                <strong>❌ 誤答（勘でミス）</strong>：−150点＋コンボリセット。正解を0.8秒確認して次へ＆復習記録。
              </div>
              <div class="mlrn-ta-rule">
                <strong>${lv.inputMode === 'text' ? '🟨 Lv.4「?」部分受信' : '🎓 通信品質ボーナス'}</strong>：${
                  lv.inputMode === 'text'
                    ? '<code>MA?IO</code> のように ? 以外が全一致なら +40〜+70点で −150点回避！（合格基準：正答率80%以上）'
                    : 'ミス0で <strong>×1.25「✨ ノーミス通信」</strong>／正答率95%以上で <strong>×1.1</strong>（80%未満は精度見直し）'
                }
              </div>
            </div>

            <div class="mlrn-ta-start-row">
              <button type="button" class="mlrn-ta-start-btn" data-action="ta-start">▶ 2分間スタート（2:00 カウントダウン）</button>
              <div style="font-size:11.5px;font-weight:700;color:#64748b;">
                ※ 上部の WPM ボタン（5 / 10 / 15 / 20）で速度変更OK・ボタンを押すまで勝手に始まりません
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (ta.phase === 'result') {
      const res = ta.result;
      if (!res) return '';
      const cmp = ta.comparison || null;
      const newBestBadgeHtml = cmp?.isNewBest
        ? `<span class="mlrn-ta-best-badge">🏆 自己ベスト更新！${cmp.hadPreviousBest ? ` (+${cmp.bestScoreDelta.toLocaleString()}点)` : ''}</span>`
        : '';
      const badgesHtml = [
        newBestBadgeHtml,
        ...res.badges.map((b) => `<span class="mlrn-ta-rank-chip" style="padding:3px 8px;font-size:11px;">${escapeHtml(b.label)}</span>`),
      ]
        .filter(Boolean)
        .join('');

      const fmtCmpDelta = (val, unit) => {
        if (val > 0) return { text: `+${val.toLocaleString()}${unit}`, cls: 'is-up' };
        if (val < 0) return { text: `${val.toLocaleString()}${unit}`, cls: 'is-down' };
        return { text: `±0${unit}`, cls: '' };
      };
      let compareBarHtml = '';
      if (cmp?.prevRun) {
        const sD = fmtCmpDelta(cmp.scoreDelta, '点');
        const cD = fmtCmpDelta(cmp.correctDelta, '問');
        const aD = fmtCmpDelta(cmp.accuracyDelta, '%');
        compareBarHtml = `
          <div class="mlrn-ta-compare-bar" aria-label="前回比">
            <span>📊 前回比（${escapeHtml(lv.name)}）</span>
            <div class="mlrn-ta-compare-chips">
              <span class="mlrn-ta-cmp-chip ${sD.cls}">スコア ${escapeHtml(sD.text)}</span>
              <span class="mlrn-ta-cmp-chip ${cD.cls}">正解 ${escapeHtml(cD.text)}</span>
              <span class="mlrn-ta-cmp-chip ${aD.cls}">正答率 ${escapeHtml(aD.text)}</span>
            </div>
          </div>
        `;
      } else if (ta.recorded) {
        compareBarHtml = `
          <div class="mlrn-ta-compare-bar is-first">
            <span>✨ ${escapeHtml(lv.name)} の初記録を成長グラフに保存したよ！</span>
          </div>
        `;
      } else {
        compareBarHtml = `
          <div class="mlrn-ta-compare-bar is-muted">
            <span>※ 1問も回答していないため今回の記録は履歴に保存されません</span>
          </div>
        `;
      }

      const gateAlertHtml = !res.passedAccuracyGate
        ? `
          <div class="mlrn-ta-gate-alert" role="alert">
            ⚠️ 正答率 ${res.accuracy}%（80% 未満）のため<strong>合格ランク未達（精度見直し）</strong>です。
            無線通信では数だけでなく正確な受信が必須！迷ったときは勘で間違えず「❓ パス（?）」${lv.inputMode === 'text' ? 'や「?混ぜ受信」' : ''}を活用しよう！
          </div>
        `
        : '';

      const reviewHtml = ta.reviewItems.length === 0
        ? `<div style="text-align:center;padding:12px;border-radius:12px;background:#ecfdf5;border:1.5px solid #a7f3d0;color:#065f46;font-size:13px;font-weight:900;">🎉 復習ゼロ！ミスもパスもない完璧な通信でした！</div>`
        : `
          <div class="mlrn-ta-review-list">
            ${ta.reviewItems
              .map((item, idx) => {
                const tagCls = item.reason === 'wrong' ? 'is-wrong' : item.reason === 'partial' ? 'is-partial' : 'is-pass';
                const tagLabel = item.reason === 'wrong' ? '❌ ミス' : item.reason === 'partial' ? '🟨 ?部分受信' : '❓ パス';
                const userNote = item.reason === 'wrong' || item.reason === 'partial'
                  ? `<span style="font-size:11px;color:#64748b;font-weight:700;">回答: ${escapeHtml(item.userAnswer)}</span>`
                  : '';
                return `
                  <button type="button" class="mlrn-ta-review-btn" data-action="ta-review-play" data-review-idx="${idx}">
                    <div class="mlrn-ta-review-left">
                      <span class="mlrn-ta-rtag ${tagCls}">${tagLabel}</span>
                      <strong style="font-size:15px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;">${escapeHtml(item.target)}</strong>
                      ${userNote}
                      <span style="font-size:11.5px;color:#0369a1;font-weight:700;">${escapeHtml(formatBreakdown(item.target))}</span>
                    </div>
                    <span style="font-size:11.5px;font-weight:900;color:#0284c7;background:#e0f2fe;padding:4px 9px;border-radius:999px;white-space:nowrap;">🔊 聴く</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        `;

      return `
        <div class="mlrn-ta-wrap">
          <div class="mlrn-ta-result-hero ${res.passedAccuracyGate ? '' : 'is-fail'}">
            <div style="display:flex;align-items:center;gap:11px;min-width:0;">
              <div class="mlrn-ta-rank-box tone-${res.rankTone}">${escapeHtml(res.rank)}</div>
              <div>
                <div style="font-size:17px;font-weight:900;color:#0f172a;">${escapeHtml(res.rankLabel)}</div>
                <div style="font-size:12px;font-weight:700;color:#475569;">⏱️ 2分間TA ${escapeHtml(lv.name)} ／ ${res.wpm} WPM</div>
                ${badgesHtml ? `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:5px;">${badgesHtml}</div>` : ''}
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:10.5px;font-weight:800;color:#64748b;">総合スコア</div>
              <div style="font-size:26px;font-weight:900;color:#0284c7;font-variant-numeric:tabular-nums;line-height:1.1;">${res.finalScore.toLocaleString()}<span style="font-size:14px;"> 点</span></div>
              <div style="font-size:11px;font-weight:800;color:#059669;">
                ${ta.submitRes?.isNewRecord ? '✨ 今月のNEW RECORD！' : res.qualityMultiplier > 1 ? `素点 ${res.rawScore.toLocaleString()} × ${res.qualityMultiplier}` : `最大コンボ ${res.maxCombo}`}
              </div>
            </div>
          </div>

          ${compareBarHtml}
          ${gateAlertHtml}

          <div class="mlrn-ta-stats-grid">
            <div class="mlrn-ta-stat-card"><div class="mlrn-ta-stat-lbl">⭕ 正解</div><div class="mlrn-ta-stat-val">${res.correct}問</div></div>
            ${res.partial > 0 || lv.inputMode === 'text' ? `<div class="mlrn-ta-stat-card"><div class="mlrn-ta-stat-lbl">🟨 部分受信(?)</div><div class="mlrn-ta-stat-val">${res.partial}問</div></div>` : ''}
            <div class="mlrn-ta-stat-card"><div class="mlrn-ta-stat-lbl">❓ パス</div><div class="mlrn-ta-stat-val">${res.pass}問</div></div>
            <div class="mlrn-ta-stat-card"><div class="mlrn-ta-stat-lbl">❌ ミス</div><div class="mlrn-ta-stat-val">${res.wrong}問</div></div>
            <div class="mlrn-ta-stat-card"><div class="mlrn-ta-stat-lbl">🎯 正答率</div><div class="mlrn-ta-stat-val">${res.accuracy}%</div></div>
            <div class="mlrn-ta-stat-card"><div class="mlrn-ta-stat-lbl">📡 速度</div><div class="mlrn-ta-stat-val">${res.wpm} WPM</div></div>
          </div>

          <div class="mlrn-result-actions">
            <button type="button" class="mlrn-btn mlrn-btn-ta" data-action="ta-retry">🔁 もう1回（2分TA）</button>
            <button type="button" class="mlrn-btn mlrn-btn-growth" data-action="open-growth" data-level="${lv.id}">📊 成長グラフを見る</button>
            <button type="button" class="mlrn-btn mlrn-btn-soft" data-action="comp-menu">📋 レベル選択に戻る</button>
            <button type="button" class="mlrn-btn mlrn-btn-soft" data-action="ta-share">📋 Discord結果をコピー</button>
          </div>

          <div class="mlrn-ta-console">
            <div style="font-size:13px;font-weight:900;color:#0f172a;">📚 復習リスト（タップで音を確認・全${ta.reviewItems.length}件）</div>
            ${reviewHtml}
          </div>
        </div>
      `;
    }

    // Active Playing Phase
    const q = ta.currentQuestion;
    const totalAns = ta.correct + ta.partial + ta.pass + ta.wrong;
    const liveAcc = totalAns > 0 ? Math.round(((ta.correct + ta.partialCreditSum) / totalAns) * 100) : 100;
    const timerCls = ta.remainingMs <= 15000 ? 'is-danger' : ta.remainingMs <= 30000 ? 'is-warn' : '';

    const feedbackHtml = ta.feedback
      ? `
        <div class="mlrn-ta-feedback is-${ta.feedback.tone}" role="status" aria-live="polite">
          <span>${escapeHtml(ta.feedback.text)}</span>
          ${ta.feedback.codeHtml ? `<span style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;">${ta.feedback.codeHtml}</span>` : ''}
        </div>
      `
      : `
        <div class="mlrn-ta-feedback" role="status">
          <span>${isTaLv1Qwerty ? '🎧 画面タップ または A〜Zキーで回答 / Spaceで再生 / ?キーでパス' : '🎧 音とLEDに集中！迷ったら「❓ パス（?）」で −150点ミスを回避しよう'}</span>
        </div>
      `;

    let answerHtml = '';
    if (q && q.inputMode === 'text') {
      const norm = normalizeTaAnswer(ta.typedValue);
      const targetLen = q.target.length;
      const slotCount = Math.max(targetLen, norm.length);
      const slots = [];
      for (let i = 0; i < slotCount; i++) {
        const ch = norm[i] || '';
        const isOver = i >= targetLen;
        const isUnknown = !isOver && ch === '?';
        const isCurrent = !ta.locked && !isOver && i === norm.length;
        const cls = [
          'mlrn-char-slot',
          isOver ? 'is-over' : isUnknown ? 'is-unknown' : ch ? 'is-filled' : isCurrent ? 'is-current' : '',
        ].filter(Boolean).join(' ');
        slots.push(`<span class="${cls}" aria-hidden="true">${escapeHtml(ch)}</span>`);
      }

      answerHtml = `
        <div class="mlrn-type-wrap" style="padding:10px 12px;">
          <div class="mlrn-slot-guide">
            <div class="mlrn-slot-meta">
              <span>📏 文字数ガイド：<strong>${targetLen}文字</strong>${/\d/.test(q.target) ? '（英数字）' : '（英字）'}</span>
            </div>
            <div class="mlrn-char-slots mlrn-ta-slots" aria-label="文字数ガイド">${slots.join('')}</div>
          </div>
          <form class="mlrn-type-form" data-action="ta-text-form" autocomplete="off">
            <div class="mlrn-ta-input-row">
              <input
                type="text"
                class="mlrn-type-input mlrn-ta-input"
                name="taMorseAnswer"
                value="${escapeHtml(ta.typedValue)}"
                maxlength="${Math.max(12, targetLen + 4)}"
                inputmode="text"
                autocomplete="off"
                autocorrect="off"
                autocapitalize="characters"
                spellcheck="false"
                aria-label="聴き取ったモールス信号の綴りを入力"
                placeholder="例: HTML5 / MA?IO"
                ${ta.locked ? 'disabled' : ''}
              />
              <button type="button" class="mlrn-ta-qmark-btn" data-action="ta-insert-qmark" title="聴き逃した文字に ? を挿入" ${ta.locked ? 'disabled' : ''}>?</button>
            </div>
            <div class="mlrn-type-actions">
              <button type="submit" class="mlrn-btn mlrn-btn-emerald" ${ta.locked ? 'disabled' : ''}>✅ 回答する (Enter)</button>
            </div>
            <div class="mlrn-type-hint mlrn-ta-type-hint ${ta.inputHint ? 'is-warn' : ''}">
              ${escapeHtml(ta.inputHint || '小文字・全角英数字・全角？も自動変換！聴き逃し文字は ? を混ぜると −150点回避で部分点！')}
            </div>
          </form>
        </div>
      `;
    } else if (q) {
      if (isTaLv1Qwerty) {
        answerHtml = renderQwertyKeyboardHtml({
          action: 'ta-choose',
          targetText: q.target,
          selectedChoice: ta.selectedChoice,
          locked: ta.locked,
        });
      } else {
        const choiceBtns = q.choices
          .map((ch, idx) => {
            let cls = 'mlrn-choice-btn';
            if (ta.locked) {
              if (ch === q.target) cls += ' is-correct';
              else if (ch === ta.selectedChoice) cls += ' is-wrong';
            }
            return `
              <button type="button" class="${cls}" data-action="ta-choose" data-char="${escapeHtml(ch)}" ${ta.locked ? 'disabled' : ''}>
                <span class="mlrn-choice-key">${idx + 1}</span>
                <span>${escapeHtml(ch)}</span>
              </button>
            `;
          })
          .join('');
        answerHtml = `<div class="mlrn-choices">${choiceBtns}</div>`;
      }
    }

    return `
      <div class="mlrn-ta-wrap">
        <div class="mlrn-ta-hud">
          <div class="mlrn-ta-timer ${timerCls}">
            <div class="mlrn-ta-timer-lbl">TIME LEFT</div>
            <div class="mlrn-ta-timer-val">${formatTaClock(ta.remainingMs)}</div>
          </div>
          <div class="mlrn-ta-hud-chips">
            <span class="mlrn-ta-chip">⭕ ${ta.correct}${ta.partial > 0 ? ` / 🟨 ${ta.partial}` : ''}</span>
            <span class="mlrn-ta-chip">❓ ${ta.pass}</span>
            <span class="mlrn-ta-chip">❌ ${ta.wrong}</span>
            <span class="mlrn-ta-chip">正答率 ${liveAcc}%</span>
            ${ta.combo >= 2 ? `<span class="mlrn-ta-chip is-combo">🔥 ${ta.combo}連続</span>` : ''}
          </div>
          <div class="mlrn-ta-score">
            <div class="mlrn-ta-score-lbl">SCORE</div>
            <div class="mlrn-ta-score-val">${ta.rawScore.toLocaleString()}</div>
          </div>
        </div>

        <div class="mlrn-ta-console">
          <div class="mlrn-ta-console-top">
            <span style="color:${lv.color};">⏱️ 2分TA ${escapeHtml(lv.name)} ／ Q.${ta.questionNumber}（${state.wpm} WPM ×${mult.toFixed(1)}）</span>
            <div class="mlrn-comp-play-actions">
              ${lv.id === 'lv1' ? renderLv1ModeSwitchHtml(lv1Mode, { compact: true }) : ''}
              <button type="button" class="mlrn-btn mlrn-btn-soft" style="padding:4px 10px;font-size:11px;white-space:nowrap;" data-action="ta-finish">⏹ 終了して結果を見る</button>
            </div>
          </div>

          <div class="mlrn-ta-signal-bar">
            <div class="mlrn-ta-signal-left">
              <div class="mlrn-big-led" style="width:42px;height:42px;font-size:18px;" aria-label="LED光信号">💡</div>
              <div>
                <div style="font-size:13px;font-weight:900;">📡 モールス信号を受信しよう</div>
                <div style="font-size:11px;color:#94a3b8;">700Hz CW ・ ${state.wpm} WPM</div>
              </div>
            </div>
            <div class="mlrn-ta-signal-btns">
              <button type="button" class="mlrn-ta-act-btn mlrn-ta-act-replay" data-action="ta-replay" ${ta.locked ? 'disabled' : ''}>🔊 もう1回聴く${q?.inputMode === 'choice' ? (isTaLv1Qwerty ? ' (Space)' : ' (R)') : ''}</button>
              <button type="button" class="mlrn-ta-act-btn mlrn-ta-act-pass" data-action="ta-pass" ${ta.locked ? 'disabled' : ''}>❓ パス（?）</button>
            </div>
          </div>

          ${feedbackHtml}
          ${answerHtml}
        </div>
      </div>
    `;
  }

  function renderCompTab() {
    if (state.ta) {
      return renderTimeAttackView();
    }

    const q = state.quiz && state.quiz.isComprehensive ? state.quiz : null;
    const lv = getCompLevel(q ? q.levelId : state.compLevelId);

    if (!q) {
      const cardsHtml = COMPREHENSIVE_LEVELS.map((item) => {
        const cleared = isTimeAttackUnlocked(item.id, state.progress);
        const best = state.progress.compBest?.[item.id] || 0;
        const taBest = state.progress.taBest?.[item.id] || null;
        const active = item.id === state.compLevelId;
        const lv1Mode = item.id === 'lv1' ? normalizeLv1InputMode(state.progress.lv1InputMode) : null;
        const modeLabel = item.inputMode === 'text'
          ? `全${item.count}問（綴り入力・数字入りあり）`
          : item.id === 'lv1' && lv1Mode === 'qwerty'
            ? `全${item.count}問（フルキーボード）`
            : `全${item.count}問（${item.choiceCount}択）`;
        const lv1ModeRowHtml = item.id === 'lv1'
          ? `
            <div class="mlrn-comp-mode-row">
              <span class="mlrn-comp-mode-label">回答方式</span>
              ${renderLv1ModeSwitchHtml(lv1Mode, { compact: true })}
            </div>
          `
          : '';
        const taRowHtml = cleared
          ? `
            <div class="mlrn-comp-ta-row">
              <div class="mlrn-comp-ta-stat">
                ${
                  taBest
                    ? `<span>🏆 TA最高 ${taBest.score.toLocaleString()}点</span><span class="mlrn-ta-rank-chip">ランク ${escapeHtml(taBest.rank)}</span>`
                    : `<span>✨ クリア特典：2分TA解放中</span>`
                }
              </div>
              <button type="button" class="mlrn-ta-launch-btn" data-action="open-ta" data-level="${item.id}">⏱️ 2分TA</button>
            </div>
          `
          : '';
        return `
          <div class="mlrn-comp-card${active ? ' is-active' : ''}" style="--lv-color:${item.color};">
            <button type="button" class="mlrn-comp-card-main" data-action="select-comp-level" data-level="${item.id}">
              <div class="mlrn-comp-head">
                <span style="color:${item.color};">${escapeHtml(item.name)}</span>
                <span>${cleared ? '✅ クリア済 →' : 'レベルを選ぶ →'}</span>
              </div>
              <div class="mlrn-comp-title">${escapeHtml(item.title)}</div>
              <div class="mlrn-comp-desc">${escapeHtml(item.desc)}</div>
              <div class="mlrn-comp-meta">
                <span>📝 ${escapeHtml(modeLabel)}</span>
                <span>⚡ ${item.recWpm} WPM</span>
                ${best > 0 ? `<span>🏆 最高 ${Math.min(best, item.count)}/${item.count}</span>` : ''}
              </div>
            </button>
            ${lv1ModeRowHtml}
            ${taRowHtml}
          </div>
        `;
      }).join('');

      const compTimerEnabled = normalizeCompTimerMode(state.progress.compTimerMode);
      const timeoutBannerHtml = state.compTimeoutBanner
        ? `
          <div class="mlrn-comp-timeout-banner" role="alert" aria-live="assertive">
            <span>${escapeHtml(state.compTimeoutBanner.message)}</span>
            <button type="button" class="mlrn-comp-timeout-dismiss" data-action="dismiss-timeout-banner" aria-label="案内を閉じる">✕</button>
          </div>
        `
        : '';
      const timerToolbarHtml = `
        <div class="mlrn-comp-toolbar${compTimerEnabled ? ' is-timer-on' : ''}">
          <span class="mlrn-comp-toolbar-text">
            ${
              compTimerEnabled
                ? '⏱️ 時計 ON：全体3分制限（超過時は計測不能）・各問の反応時間と苦手を分析'
                : '⏱️ 時計 OFF：時間制限なしで落ち着いて解けます（ONで全体3分計測＆苦手分析）'
            }
          </span>
          ${renderCompTimerSwitchHtml(compTimerEnabled)}
        </div>
      `;

      return `
        <div>
          <div style="font-size:12.5px;font-weight:800;color:#475569;margin-bottom:8px;">
            🏆 段階的にレベルアップ！好きなレベルから総仕上げテストに挑戦しよう。
          </div>
          ${timeoutBannerHtml}
          ${timerToolbarHtml}
          <div class="mlrn-comp-grid">${cardsHtml}</div>
        </div>
      `;
    }

    if (q.finished) {
      const pct = Math.round((q.correct / q.questions.length) * 100);
      const passCount = Math.ceil(q.questions.length * CLEAR_THRESHOLD);
      const curIdx = COMPREHENSIVE_LEVELS.findIndex((l) => l.id === lv.id);
      const nextLv = curIdx >= 0 ? COMPREHENSIVE_LEVELS[curIdx + 1] : null;
      const showTaBtn = shouldShowTimeAttackOnCompResult(q);
      const reactionSummary = q.timerEnabled && q.reactionSummary && q.reactionSummary.count > 0
        ? q.reactionSummary
        : null;
      const reactionCmp = q.reactionComparison || null;

      let reactionResultHtml = '';
      if (reactionSummary) {
        const th = reactionSummary.thresholds || getCompLevelThresholds(lv.id);
        const lessonBestBadgeHtml = reactionCmp?.isNewFastestLesson
          ? '<span class="mlrn-reaction-best-badge is-lesson">🏆 全体最速更新！</span>'
          : '';
        const avgBestBadgeHtml = reactionCmp?.isNewFastest
          ? '<span class="mlrn-reaction-best-badge">⚡ 平均最速更新！</span>'
          : '';
        const bestBadgesHtml =
          lessonBestBadgeHtml || avgBestBadgeHtml
            ? `<div class="mlrn-reaction-best-badges">${lessonBestBadgeHtml}${avgBestBadgeHtml}</div>`
            : '';

        const lessonTotalMs =
          reactionSummary.lessonTotalMs !== null && reactionSummary.lessonTotalMs !== undefined
            ? reactionSummary.lessonTotalMs
            : reactionSummary.totalMs;
        const lessonDeltaText = formatLessonDeltaText(reactionCmp?.lessonDeltaVsPrevMs);
        const lessonDeltaCls =
          reactionCmp?.lessonDeltaVsPrevMs == null
            ? ''
            : reactionCmp.lessonDeltaVsPrevMs < 0
              ? ' is-faster'
              : reactionCmp.lessonDeltaVsPrevMs > 0
                ? ' is-slower'
                : '';
        const lessonSubHtml = lessonDeltaText
          ? `<span class="mlrn-reaction-delta-wrap"><span>前回比</span><span class="mlrn-reaction-delta${lessonDeltaCls}">${escapeHtml(lessonDeltaText)}</span></span>`
          : '初回の全体計測！';

        const deltaText = formatReactionDeltaText(reactionCmp?.deltaVsPrevMs);
        const deltaCls =
          reactionCmp?.deltaVsPrevMs == null
            ? ''
            : reactionCmp.deltaVsPrevMs < 0
              ? ' is-faster'
              : reactionCmp.deltaVsPrevMs > 0
                ? ' is-slower'
                : '';
        const avgSubHtml = deltaText
          ? `<span class="mlrn-reaction-delta-wrap"><span>前回比</span><span class="mlrn-reaction-delta${deltaCls}">${escapeHtml(deltaText)}</span></span>`
          : '初回の反応計測！';

        const tierBreakdownHtml = `
          <div class="mlrn-tier-box" aria-label="スピード帯内訳">
            <div class="mlrn-tier-head">
              <span class="mlrn-tier-title">スピード帯内訳（全${reactionSummary.count}問）</span>
              <span class="mlrn-tier-threshold">苦手基準：${escapeHtml(th.weakLabel)}</span>
            </div>
            <div class="mlrn-tier-grid">
              <div class="mlrn-tier-card is-fast">
                <div class="mlrn-tier-lbl">⚡ 反射</div>
                <div class="mlrn-tier-count">${reactionSummary.fastCount}問</div>
                <div class="mlrn-tier-sub">${escapeHtml(th.fastLabel)}</div>
              </div>
              <div class="mlrn-tier-card is-normal">
                <div class="mlrn-tier-lbl">〇 安定</div>
                <div class="mlrn-tier-count">${reactionSummary.normalCount}問</div>
                <div class="mlrn-tier-sub">${escapeHtml(th.normalLabel)}</div>
              </div>
              <div class="mlrn-tier-card is-weak">
                <div class="mlrn-tier-lbl">🐢 苦手</div>
                <div class="mlrn-tier-count">${reactionSummary.weakCount}問</div>
                <div class="mlrn-tier-sub">${escapeHtml(th.weakLabel)}</div>
              </div>
            </div>
          </div>
        `;

        const renderReviewRow = (item, idx, { showPriority = true } = {}) => {
          const dictItem = MORSE_DICT[item.target];
          const codeDesc = dictItem
            ? `${formatMorseDots(dictItem.code)}${dictItem.gocho ? `（${dictItem.gocho}）` : ''}`
            : formatBreakdown(item.target);
          const wrongTag = !item.isCorrect
            ? '<span class="mlrn-slow-tag is-wrong">ミス</span>'
            : '';
          const priorityTag = showPriority && item.isPriorityTime
            ? '<span class="mlrn-slow-tag is-priority">🔥 要重点</span>'
            : '';
          const replayTag = item.replayCount > 0
            ? `<span class="mlrn-slow-tag is-replay">聴直し${item.replayCount}</span>`
            : '';
          const timeIcon = showPriority ? '🐢 ' : '';
          return `
            <button type="button" class="mlrn-slow-item-btn" data-action="preview-char" data-char="${escapeHtml(item.target)}">
              <span class="mlrn-slow-left">
                <span class="mlrn-slow-rank">#${idx + 1}</span>
                <span class="mlrn-slow-target">${escapeHtml(item.target)}</span>
                <span class="mlrn-slow-code">${escapeHtml(codeDesc)}</span>
                ${wrongTag}
                ${priorityTag}
                ${replayTag}
              </span>
              <span class="mlrn-slow-right">
                <span class="mlrn-slow-time">${timeIcon}${escapeHtml(formatReactionSec(item.elapsedMs, 2))}</span>
                <span class="mlrn-slow-play-pill">🔊 聴く</span>
              </span>
            </button>
          `;
        };

        const weakList = Array.isArray(reactionSummary.weakItems) ? reactionSummary.weakItems : [];
        const refSlowList = Array.isArray(reactionSummary.referenceSlowItems)
          ? reactionSummary.referenceSlowItems
          : [];
        const weakSectionHtml = weakList.length > 0
          ? `
            <div class="mlrn-slow-box">
              <div class="mlrn-slow-title">🐢 苦手文字・問題リスト（全${weakList.length}件・遅い順 / タップで700Hz再生）</div>
              <div class="mlrn-slow-list">
                ${weakList.map((item, idx) => renderReviewRow(item, idx, { showPriority: true })).join('')}
              </div>
            </div>
          `
          : `
            <div class="mlrn-weak-zero-banner">🎉 苦手ゼロ！全問 ${escapeHtml(th.weakThresholdText)} 未満でクリア！</div>
            ${
              refSlowList.length > 0
                ? `
                  <div class="mlrn-ref-slow-box">
                    <div class="mlrn-ref-slow-title">参考：比較的時間がかかった上位${refSlowList.length}問（タップで700Hz再生）</div>
                    <div class="mlrn-slow-list">
                      ${refSlowList.map((item, idx) => renderReviewRow(item, idx, { showPriority: false })).join('')}
                    </div>
                  </div>
                `
                : ''
            }
          `;

        reactionResultHtml = `
          <div class="mlrn-reaction-result-box" aria-label="反応時間レポート">
            <div class="mlrn-reaction-result-head">
              <span class="mlrn-reaction-result-title">⏱️ スピード＆苦手レポート（${escapeHtml(lv.name)}）</span>
              ${bestBadgesHtml}
            </div>
            <div class="mlrn-reaction-kpi-grid">
              <div class="mlrn-reaction-kpi is-primary">
                <div class="mlrn-reaction-kpi-lbl">全体クリアタイム</div>
                <div class="mlrn-reaction-kpi-val">${escapeHtml(formatLessonDurationJa(lessonTotalMs))}</div>
                <div class="mlrn-reaction-kpi-sub">${lessonSubHtml}</div>
              </div>
              <div class="mlrn-reaction-kpi">
                <div class="mlrn-reaction-kpi-lbl">平均反応時間</div>
                <div class="mlrn-reaction-kpi-val">${escapeHtml(formatReactionSec(reactionSummary.avgMs, 2))}</div>
                <div class="mlrn-reaction-kpi-sub">${avgSubHtml}</div>
              </div>
              <div class="mlrn-reaction-kpi">
                <div class="mlrn-reaction-kpi-lbl">最速反応</div>
                <div class="mlrn-reaction-kpi-val">${escapeHtml(formatReactionSec(reactionSummary.minMs, 2))}</div>
                <div class="mlrn-reaction-kpi-sub">最遅 ${escapeHtml(formatReactionSec(reactionSummary.maxMs, 2))}</div>
              </div>
            </div>
            ${tierBreakdownHtml}
            ${weakSectionHtml}
          </div>
        `;
      }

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
          ${reactionResultHtml}
          ${missHtml}
          <div class="mlrn-result-actions">
            ${
              showTaBtn
                ? `<button type="button" class="mlrn-btn mlrn-btn-ta" data-action="open-ta" data-level="${lv.id}">⏱️ 2分間タイムアタックに挑戦！</button>`
                : ''
            }
            ${
              reactionSummary
                ? `<button type="button" class="mlrn-btn mlrn-btn-growth" data-action="open-growth" data-reaction-level="${lv.id}">📊 成長記録で推移を見る</button>`
                : ''
            }
            <button type="button" class="mlrn-btn mlrn-btn-primary" data-action="select-comp-level" data-level="${lv.id}">🔁 もう1回挑戦（${escapeHtml(lv.name)}）</button>
            ${
              nextLv
                ? `<button type="button" class="mlrn-btn mlrn-btn-emerald" data-action="select-comp-level" data-level="${nextLv.id}">🚀 ${escapeHtml(nextLv.name)}へ進む</button>`
                : ''
            }
            <button type="button" class="mlrn-btn mlrn-btn-soft" data-action="comp-menu">📋 レベル選択に戻る</button>
            <button type="button" class="mlrn-btn mlrn-btn-soft" data-action="share">📋 Discord結果をコピー</button>
          </div>
        </div>
      `;
    }

    if (!q.started) {
      const lv1Mode = normalizeLv1InputMode(state.progress.lv1InputMode);
      const best = state.progress.compBest?.[lv.id] || 0;
      const summary = getComprehensiveReadySummary({
        level: lv,
        wpm: state.wpm,
        timerEnabled: q.timerEnabled,
        lv1InputMode: lv1Mode,
      });
      return `
        <div class="mlrn-comp-play-bar">
          <span style="color:${lv.color};min-width:0;">🏆 ${escapeHtml(lv.name)}：${escapeHtml(lv.title)}（${state.wpm} WPM）</span>
          <div class="mlrn-comp-play-actions">
            ${renderCompTimerSwitchHtml(q.timerEnabled, { compact: true })}
            ${lv.id === 'lv1' ? renderLv1ModeSwitchHtml(lv1Mode, { compact: true }) : ''}
            <button type="button" class="mlrn-btn mlrn-btn-soft" style="padding:4px 10px;font-size:11px;white-space:nowrap;flex-shrink:0;" data-action="comp-menu">← レベル選択</button>
          </div>
        </div>
        <div class="mlrn-comp-ready-card${summary.isTimerOn ? ' is-timer-on' : ''}" style="--lv-color:${lv.color};" role="region" aria-label="${escapeHtml(lv.name)} スタート前の準備画面">
          <div class="mlrn-comp-ready-head">
            <div class="mlrn-comp-ready-top">
              <span class="mlrn-comp-ready-badge" style="color:${lv.color};">🎧 スタート準備中</span>
              ${best > 0 ? `<span class="mlrn-comp-ready-best">🏆 最高 ${Math.min(best, lv.count)}/${lv.count}</span>` : ''}
            </div>
            <div class="mlrn-comp-ready-title">${escapeHtml(lv.name)}：${escapeHtml(lv.title)}</div>
            <div class="mlrn-comp-ready-desc">${escapeHtml(lv.desc)}</div>
          </div>
          <div class="mlrn-comp-ready-summary">
            <div class="mlrn-comp-ready-item">
              <div class="mlrn-comp-ready-item-lbl">出題数</div>
              <div class="mlrn-comp-ready-item-val">📝 ${escapeHtml(summary.questionCountText)}</div>
            </div>
            <div class="mlrn-comp-ready-item">
              <div class="mlrn-comp-ready-item-lbl">再生速度</div>
              <div class="mlrn-comp-ready-item-val">⚡ ${escapeHtml(summary.wpmText)}</div>
            </div>
            <div class="mlrn-comp-ready-item is-wide-mobile">
              <div class="mlrn-comp-ready-item-lbl">回答方式</div>
              <div class="mlrn-comp-ready-item-val">${escapeHtml(summary.answerModeText)}</div>
            </div>
            <div class="mlrn-comp-ready-item is-wide-mobile${summary.isTimerOn ? ' is-clock-on' : ''}">
              <div class="mlrn-comp-ready-item-lbl">時計モード</div>
              <div class="mlrn-comp-ready-item-val">⏱️ ${escapeHtml(summary.clockStatusText)}</div>
            </div>
          </div>
          <div class="mlrn-comp-ready-cta">
            <button type="button" class="mlrn-comp-start-btn" data-action="comp-start">▶ スタート（第1問を再生）</button>
            <div class="mlrn-comp-ready-hint">※ ボタンを押す（または Space / Enter キー）まで音・タイマーは始まりません</div>
          </div>
        </div>
      `;
    }

    // Active comprehensive quiz question (reuses renderQuizTab's clean UI!)
    return `
      <div class="mlrn-comp-play-bar">
        <span style="color:${lv.color};min-width:0;">🏆 ${escapeHtml(lv.name)}：${escapeHtml(lv.title)}（${state.wpm} WPM）</span>
        <div class="mlrn-comp-play-actions">
          ${renderCompTimerSwitchHtml(q.timerEnabled, { compact: true })}
          ${lv.id === 'lv1' ? renderLv1ModeSwitchHtml(normalizeLv1InputMode(state.progress.lv1InputMode), { compact: true }) : ''}
          <button type="button" class="mlrn-btn mlrn-btn-soft" style="padding:4px 10px;font-size:11px;white-space:nowrap;flex-shrink:0;" data-action="comp-menu">← レベル選択</button>
        </div>
      </div>
      ${renderQuizTab(getStage())}
    `;
  }

  function renderKeyTab(stage) {
    const targetItem = MORSE_DICT[state.keyTarget] || MORSE_DICT[stage.chars[0]];
    const { keyedCount, total, allDone, keyedMap } = getKeyerSessionProgress(stage, state.keySession);
    const keyStreak = state.keySession?.stageId === stage.id ? (state.keySession.streak || 0) : 0;

    const pillsHtml = stage.chars
      .map((ch) => {
        const isDone = Boolean(keyedMap[ch]);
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
      ? `<span class="mlrn-clear-tag">🎉 全${total}文字マスター！</span>
         <button type="button" class="mlrn-btn mlrn-btn-soft" style="padding:4px 10px;font-size:11.5px;" data-action="key-reset">🔁 もう1回</button>
         <button type="button" class="mlrn-btn mlrn-btn-emerald" style="padding:4px 10px;font-size:11.5px;" data-action="share-key">📋 結果コピー</button>`
      : '';

    return `
      <div class="mlrn-key-wrap">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div class="mlrn-key-pills">${pillsHtml}</div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:800;color:#475569;">
            <span>打電：${keyedCount}/${total}　<span class="mlrn-key-streak">🔥 ${keyStreak}</span></span>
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

    let mainBodyHtml = '';
    if (state.growthOpen) {
      const dash = renderGrowthDashboardHtml({
        progress: state.progress,
        metric: state.growthMetric,
        levelFilter: state.growthLevel,
        selectedDateKey: state.growthSelectedDate,
        selectedTaIndex: state.growthSelectedTaIdx,
        reactionLevelFilter: state.growthReactionLevel,
        selectedReactionIndex: state.growthSelectedReactionIdx,
      });
      state.growthCache = {
        cellMap: dash.cellMap,
        plottedEntries: dash.plottedEntries,
        plottedReactionEntries: dash.plottedReactionEntries,
      };
      state.growthSelectedDate = dash.selectedDateKey;
      state.growthSelectedTaIdx = dash.selectedTaIdx >= 0 ? dash.selectedTaIdx : null;
      state.growthSelectedReactionIdx =
        dash.selectedReactionIdx >= 0 ? dash.selectedReactionIdx : null;
      mainBodyHtml = dash.html;
    } else if (state.treeGuideOpen) {
      mainBodyHtml = renderTreeGuideHtml({
        tree: MORSE_BINARY_TREE,
        path: state.treeGuidePath,
        mobileBranch: state.treeGuideMobileBranch,
        wpm: state.wpm,
      });
    } else {
      let tabBodyHtml = '';
      if (state.tab === 'learn') tabBodyHtml = renderLearnTab(stage);
      else if (state.tab === 'quiz') tabBodyHtml = renderQuizTab(stage);
      else if (state.tab === 'comp') tabBodyHtml = renderCompTab();
      else tabBodyHtml = renderKeyTab(stage);

      mainBodyHtml = `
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
      `;
    }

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
              <div class="mlrn-cheatsheet-actions" aria-label="解説・成長記録・チートシート">
                <button type="button" class="mlrn-tree-btn${state.treeGuideOpen ? ' is-active' : ''}" data-action="toggle-tree-guide" aria-pressed="${state.treeGuideOpen ? 'true' : 'false'}" title="●と▬の二分木で候補を絞るコツを解説">
                  🌳 コツ解説
                </button>
                <button type="button" class="mlrn-growth-btn${state.growthOpen ? ' is-active' : ''}" data-action="toggle-growth" aria-pressed="${state.growthOpen ? 'true' : 'false'}" title="練習量ヒートマップと2分TA上達グラフを表示">
                  📊 成長記録
                </button>
                <button type="button" class="mlrn-print-btn" data-action="print-cheatsheet" title="A4 1枚に切り抜いて使える小型チートシートを印刷">
                  🖨️ チートシート印刷
                </button>
                <a class="mlrn-pdf-link" href="${CHEATSHEET_PDF_PATH}" target="_blank" rel="noopener noreferrer" title="学習用小型チートシートのPDFを直接開く">
                  📄 PDF
                </a>
              </div>
            </div>
            <div class="mlrn-stage-grid">
              ${stageButtonsHtml}
            </div>
          </section>

          <main class="mlrn-main-card">
            ${mainBodyHtml}
          </main>
        </div>
      </div>
    `;

    renderToastOnly();
  }

  // =========================================================
  // Growth Dashboard Helpers (in-place hover/tap updates)
  // =========================================================
  function openGrowthView(focusLevel = null, focusReactionLevel = null) {
    if (state.tab === 'comp' && state.ta && state.ta.phase === 'playing') {
      showToast('⏱️ タイムアタック中は終了してから成長記録を開いてね！');
      return;
    }
    clearCompLessonTimer();
    if (state.quiz && state.quiz.isComprehensive && !state.quiz.finished && (!state.quiz.started || state.quiz.timerEnabled)) {
      clearQuizTimers();
      state.quiz = null;
    }
    stopPlayAll();
    stopScheduledCw();
    stopLiveKeyTone();
    state.playingChar = null;
    if (focusLevel && GROWTH_LEVEL_FILTERS.some((f) => f.id === focusLevel)) {
      state.growthLevel = focusLevel;
      state.growthSelectedTaIdx = null;
    }
    if (focusReactionLevel && GROWTH_LEVEL_FILTERS.some((f) => f.id === focusReactionLevel)) {
      state.growthReactionLevel = focusReactionLevel;
      state.growthSelectedReactionIdx = null;
    }
    state.treeGuideOpen = false;
    state.growthOpen = true;
    playSfx('click');
    render();
  }

  function closeGrowthView() {
    if (!state.growthOpen) return;
    stopScheduledCw();
    state.growthOpen = false;
    playSfx('click');
    render();
  }

  // =========================================================
  // Binary Tree Decode Guide Helpers
  // =========================================================
  function openTreeGuideView() {
    if (state.tab === 'comp' && state.ta && state.ta.phase === 'playing') {
      showToast('⏱️ タイムアタック中は終了してからコツ解説を開いてね！');
      return;
    }
    clearCompLessonTimer();
    if (state.quiz && state.quiz.isComprehensive && !state.quiz.finished && (!state.quiz.started || state.quiz.timerEnabled)) {
      clearQuizTimers();
      state.quiz = null;
    }
    stopPlayAll();
    stopScheduledCw();
    stopLiveKeyTone();
    state.playingChar = null;
    state.growthOpen = false;
    state.treeGuideOpen = true;
    playSfx('click');
    render();
  }

  function closeTreeGuideView() {
    if (!state.treeGuideOpen) return;
    stopScheduledCw();
    state.treeGuideOpen = false;
    playSfx('click');
    render();
  }

  function stepTreeGuide(symbol) {
    const stepped = stepTreePath(MORSE_BINARY_TREE, state.treeGuidePath, symbol);
    if (!stepped.ok) return;
    state.treeGuidePath = stepped.path;
    if (stepped.path.startsWith('.')) state.treeGuideMobileBranch = 'dit';
    else if (stepped.path.startsWith('-')) state.treeGuideMobileBranch = 'dah';
    render();
    if (!isMuted()) ensureAudioCtx();
    playMorseCode(symbol, state.wpm);
  }

  function pickTreeGuideNode(targetPath) {
    if (typeof targetPath !== 'string' || !MORSE_BINARY_TREE.nodesByPath[targetPath]) return;
    state.treeGuidePath = targetPath;
    if (targetPath.startsWith('.')) state.treeGuideMobileBranch = 'dit';
    else if (targetPath.startsWith('-')) state.treeGuideMobileBranch = 'dah';
    render();
    if (targetPath.length > 0) {
      if (!isMuted()) ensureAudioCtx();
      playMorseCode(targetPath, state.wpm);
    }
  }

  function resetTreeGuide() {
    stopScheduledCw();
    state.treeGuidePath = MORSE_TREE_ROOT_PATH;
    playSfx('click');
    render();
  }

  function updateHeatmapDetailInPlace(dateKey) {
    const cell = state.growthCache.cellMap?.get(dateKey);
    if (!cell) return;
    state.growthSelectedDate = dateKey;
    const detailEl = container.querySelector('.mlrn-hm-detail');
    if (detailEl) {
      detailEl.innerHTML = buildHeatmapDetailHtml(cell);
    }
    container.querySelectorAll('.mlrn-hm-cell.is-selected').forEach((el) => {
      el.classList.remove('is-selected');
    });
    const nextEl = container.querySelector(`.mlrn-hm-cell[data-date="${dateKey}"]`);
    if (nextEl) {
      nextEl.classList.add('is-selected');
    }
  }

  function updateTaPointDetailInPlace(plotIdx) {
    const list = state.growthCache.plottedEntries || [];
    if (!Number.isInteger(plotIdx) || plotIdx < 0 || plotIdx >= list.length) return;
    state.growthSelectedTaIdx = plotIdx;
    const entry = list[plotIdx];
    const detailEl = container.querySelector('.mlrn-ta-point-detail');
    if (detailEl) {
      detailEl.innerHTML = buildTaPointDetailHtml(entry);
    }
    const metricColor =
      (GROWTH_METRICS.find((m) => m.id === state.growthMetric) || GROWTH_METRICS[0]).color;
    container.querySelectorAll('.mlrn-chart-dot').forEach((dot) => {
      const isSel = Number(dot.dataset.dotIdx) === plotIdx;
      dot.classList.toggle('is-selected', isSel);
      dot.setAttribute('r', isSel ? '5.8' : '4.2');
      dot.setAttribute('fill', isSel ? '#ffffff' : metricColor);
      dot.setAttribute('stroke', isSel ? metricColor : '#ffffff');
      dot.setAttribute('stroke-width', isSel ? '3' : '1.8');
    });
    container.querySelectorAll('.mlrn-ta-hist-row').forEach((row) => {
      row.classList.toggle('is-selected', Number(row.dataset.idx) === plotIdx);
    });
  }

  function updateReactionPointDetailInPlace(plotIdx) {
    const list = state.growthCache.plottedReactionEntries || [];
    if (!Number.isInteger(plotIdx) || plotIdx < 0 || plotIdx >= list.length) return;
    state.growthSelectedReactionIdx = plotIdx;
    const entry = list[plotIdx];
    const detailEl = container.querySelector('.mlrn-reaction-point-detail');
    if (detailEl) {
      detailEl.innerHTML = buildReactionPointDetailHtml(entry);
    }
    container.querySelectorAll('.mlrn-reaction-dot').forEach((dot) => {
      const isSel = Number(dot.dataset.dotIdx) === plotIdx;
      dot.classList.toggle('is-selected', isSel);
      dot.setAttribute('r', isSel ? '5.8' : '4.2');
      dot.setAttribute('fill', isSel ? '#ffffff' : '#0d9488');
      dot.setAttribute('stroke', isSel ? '#0d9488' : '#ffffff');
      dot.setAttribute('stroke-width', isSel ? '3' : '1.8');
    });
  }

  // =========================================================
  // Event Delegation (Click, Pointer, Keyboard)
  // =========================================================
  function handleClick(e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'exit') {
      stopPlayAll();
      stopScheduledCw();
      stopLiveKeyTone(false);
      clearAllTimers();
      state.quiz = null;
      state.ta = null;
      playSfx('click');
      ctx.onExit?.();
      return;
    }
    if (action === 'toggle-tree-guide') {
      if (state.treeGuideOpen) closeTreeGuideView();
      else openTreeGuideView();
      return;
    }
    if (action === 'close-tree-guide') {
      closeTreeGuideView();
      return;
    }
    if (action === 'tree-step') {
      stepTreeGuide(btn.dataset.sym);
      return;
    }
    if (action === 'tree-reset') {
      resetTreeGuide();
      return;
    }
    if (action === 'tree-play-current') {
      if (state.treeGuidePath && MORSE_BINARY_TREE.nodesByPath[state.treeGuidePath]) {
        if (!isMuted()) ensureAudioCtx();
        playMorseCode(state.treeGuidePath, state.wpm);
      }
      return;
    }
    if (action === 'tree-pick-node') {
      pickTreeGuideNode(btn.dataset.path);
      return;
    }
    if (action === 'tree-mobile-branch') {
      const nextBranch = btn.dataset.branch;
      if (nextBranch === 'dit' || nextBranch === 'dah') {
        state.treeGuideMobileBranch = nextBranch;
        playSfx('click');
        render();
      }
      return;
    }
    if (action === 'toggle-growth') {
      if (state.growthOpen) closeGrowthView();
      else openGrowthView();
      return;
    }
    if (action === 'open-growth') {
      openGrowthView(btn.dataset.level || null, btn.dataset.reactionLevel || null);
      return;
    }
    if (action === 'close-growth') {
      closeGrowthView();
      return;
    }
    if (action === 'growth-metric') {
      const nextMetric = btn.dataset.metric;
      if (GROWTH_METRICS.some((m) => m.id === nextMetric)) {
        state.growthMetric = nextMetric;
        playSfx('click');
        render();
      }
      return;
    }
    if (action === 'growth-level') {
      const nextLv = btn.dataset.level;
      if (GROWTH_LEVEL_FILTERS.some((f) => f.id === nextLv)) {
        state.growthLevel = nextLv;
        state.growthSelectedTaIdx = null;
        playSfx('click');
        render();
      }
      return;
    }
    if (action === 'growth-reaction-level') {
      const nextLv = btn.dataset.level;
      if (GROWTH_LEVEL_FILTERS.some((f) => f.id === nextLv)) {
        state.growthReactionLevel = nextLv;
        state.growthSelectedReactionIdx = null;
        playSfx('click');
        render();
      }
      return;
    }
    if (action === 'growth-go-comp') {
      state.growthOpen = false;
      selectTab('comp');
      return;
    }
    if (action === 'hm-select') {
      if (btn.dataset.date) {
        updateHeatmapDetailInPlace(btn.dataset.date);
      }
      return;
    }
    if (action === 'ta-point-select' || action === 'ta-hist-select') {
      const idx = Number(btn.dataset.idx);
      if (Number.isInteger(idx) && idx >= 0) {
        updateTaPointDetailInPlace(idx);
      }
      return;
    }
    if (action === 'reaction-point-select') {
      const idx = Number(btn.dataset.idx);
      if (Number.isInteger(idx) && idx >= 0) {
        updateReactionPointDetailInPlace(idx);
      }
      return;
    }
    if (action === 'print-cheatsheet') {
      clearCompLessonTimer();
      let clearedComp = false;
      if (state.quiz && state.quiz.isComprehensive && !state.quiz.finished && (!state.quiz.started || state.quiz.timerEnabled)) {
        clearQuizTimers();
        state.quiz = null;
        clearedComp = true;
      }
      stopPlayAll();
      stopScheduledCw();
      stopLiveKeyTone();
      state.playingChar = null;
      if (clearedComp) {
        render();
      }
      playSfx('click');
      cheatsheetPrintController.print();
      return;
    }
    if (action === 'wpm') {
      const nextWpm = Number(btn.dataset.wpm);
      if ([5, 10, 15, 20].includes(nextWpm)) {
        stopPlayAll();
        stopScheduledCw();
        state.playingChar = null;
        const mode = state.tab === 'comp' ? 'comp' : 'step';
        const inCompReady = isCompReadyState();
        state.wpmPrefs = applyManualWpm(mode, nextWpm, state.wpmPrefs);
        state.wpm = nextWpm;
        if (inCompReady) {
          state.quiz = updateComprehensiveReadySettings(state.quiz, { wpm: nextWpm });
        } else if (state.quiz && !state.quiz.finished) {
          state.quiz.wpm = nextWpm;
        }
        if (state.ta && state.ta.phase !== 'result') {
          state.ta.wpm = nextWpm;
        }
        if (!inCompReady) {
          playSfx('click');
        }
        render();
        if (
          !inCompReady &&
          state.tab === 'comp' &&
          state.quiz &&
          state.quiz.isComprehensive &&
          state.quiz.started &&
          state.quiz.timerEnabled &&
          !state.quiz.finished &&
          !state.quiz.answered &&
          !state.quiz.firstAudioCompleted
        ) {
          playCurrentQuizAudio(state.quiz, { isReplay: false });
        }
        if (!inCompReady && state.quiz && state.quiz.inputMode === 'text' && !state.quiz.answered && !state.quiz.finished) {
          focusTypingInput();
        } else if (state.ta && state.ta.phase === 'playing' && state.ta.currentQuestion?.inputMode === 'text' && !state.ta.locked) {
          focusTaInput();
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
        clearQuizStepTimers();
      }
      playCurrentQuizAudio(state.quiz, { isReplay: true });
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
    if (action === 'set-lv1-input-mode') {
      const nextMode = normalizeLv1InputMode(btn.dataset.mode);
      if (normalizeLv1InputMode(state.progress.lv1InputMode) !== nextMode) {
        const inCompReady = isCompReadyState();
        state.progress = {
          ...state.progress,
          lv1InputMode: nextMode,
        };
        saveProgress(state.progress);
        if (inCompReady) {
          state.quiz = updateComprehensiveReadySettings(state.quiz, { lv1InputMode: nextMode });
        } else {
          playSfx('click');
        }
        render();
        showToast(
          nextMode === 'qwerty'
            ? '⌨️ Lv.1 をフルキーボード（QWERTY）に切り替えたよ！'
            : '🔢 Lv.1 を4択モードに切り替えたよ！'
        );
      }
      return;
    }
    if (action === 'set-comp-timer-mode') {
      const nextEnabled = btn.dataset.enabled === 'true';
      const prevEnabled = normalizeCompTimerMode(state.progress.compTimerMode);
      const q = state.quiz && state.quiz.isComprehensive && !state.quiz.finished ? state.quiz : null;
      const inCompReady = Boolean(q && !q.started);
      if (prevEnabled !== nextEnabled || (q && Boolean(q.timerEnabled) !== nextEnabled)) {
        state.progress = {
          ...state.progress,
          compTimerMode: nextEnabled,
        };
        saveProgress(state.progress);
        if (inCompReady) {
          clearCompLessonTimer();
          state.quiz = updateComprehensiveReadySettings(q, { timerEnabled: nextEnabled });
        } else if (q) {
          if (!nextEnabled) {
            clearCompLessonTimer();
            q.timerEnabled = false;
            q.lessonStartedAtMs = null;
            q.lessonElapsedMs = 0;
            q.lessonTotalMs = null;
            q.audioDoneAtMs = null;
            q.currentElapsedMs = 0;
            q.pausedElapsedMs = null;
            q.lastReactionClass = null;
          } else if (!q.timerEnabled) {
            const nowMs = Date.now();
            q.timerEnabled = true;
            q.lessonStartedAtMs = nowMs;
            q.lessonElapsedMs = 0;
            q.lessonTotalMs = null;
            q.firstAudioCompleted = !q.answered;
            q.audioDoneAtMs = q.answered ? null : nowMs;
            q.currentElapsedMs = 0;
            q.pausedElapsedMs = null;
            q.lastReactionClass = null;
          }
        }
        if (!inCompReady) {
          playSfx('click');
        }
        render();
        if (q && q.started && nextEnabled) {
          startCompLessonTimer(q);
        }
        if (q && q.started && q.inputMode === 'text' && !q.answered) {
          focusTypingInput();
        }
        showToast(
          nextEnabled
            ? '⏱️ 時計モード ON（全体3分制限（超過時は計測不能））'
            : '⏱️ 時計モード OFF（時間制限なし）'
        );
      }
      return;
    }
    if (action === 'dismiss-timeout-banner') {
      state.compTimeoutBanner = null;
      playSfx('click');
      render();
      return;
    }
    if (action === 'select-comp-level' || action === 'start-comp') {
      openComprehensiveReady(btn.dataset.level || state.compLevelId);
      return;
    }
    if (action === 'comp-start') {
      beginComprehensiveQuiz();
      return;
    }
    if (action === 'comp-menu') {
      stopPlayAll();
      clearQuizTimers();
      clearTaTimers();
      stopScheduledCw();
      stopLiveKeyTone(true);
      playSfx('click');
      state.tab = 'comp';
      state.compTimeoutBanner = null;
      state.wpm = resolveModeWpm('comp', state.wpmPrefs);
      state.quiz = null;
      state.ta = null;
      render();
      return;
    }
    if (action === 'open-ta') {
      openTimeAttack(btn.dataset.level || state.compLevelId);
      return;
    }
    if (action === 'ta-start' || action === 'ta-retry') {
      startTimeAttackSession();
      return;
    }
    if (action === 'ta-replay') {
      replayTimeAttackAudio();
      return;
    }
    if (action === 'ta-pass') {
      answerTimeAttackPass();
      return;
    }
    if (action === 'ta-finish') {
      finishTimeAttack();
      return;
    }
    if (action === 'ta-choose') {
      answerTimeAttackChoice(btn.dataset.char);
      return;
    }
    if (action === 'ta-insert-qmark') {
      const ta = state.ta;
      const inputEl = container.querySelector('.mlrn-ta-input');
      if (ta && ta.phase === 'playing' && !ta.locked && inputEl) {
        const start = inputEl.selectionStart ?? inputEl.value.length;
        const end = inputEl.selectionEnd ?? inputEl.value.length;
        const nextVal = `${inputEl.value.slice(0, start)}?${inputEl.value.slice(end)}`;
        inputEl.value = nextVal;
        ta.typedValue = nextVal;
        ta.inputHint = '';
        syncTaTypingSlotsDom();
        inputEl.focus();
        const caret = start + 1;
        try { inputEl.setSelectionRange(caret, caret); } catch (_) {}
      }
      return;
    }
    if (action === 'ta-share') {
      handleShareTaResult();
      return;
    }
    if (action === 'ta-review-play') {
      const idx = Number(btn.dataset.reviewIdx);
      const item = state.ta?.reviewItems?.[idx];
      if (item) {
        if (!isMuted()) ensureAudioCtx();
        playMorseCode(item.code, state.wpm);
      }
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
    if (action === 'key-reset') {
      stopScheduledCw();
      resetKeyerSession(getStage());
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
    if (e.target.matches?.('.mlrn-ta-input')) {
      const ta = state.ta;
      if (!ta || ta.phase !== 'playing' || ta.locked || ta.currentQuestion?.inputMode !== 'text') return;
      ta.typedValue = e.target.value;
      ta.inputHint = '';
      syncTaTypingSlotsDom();
      return;
    }
    if (!e.target.matches?.('.mlrn-type-input')) return;
    const q = state.quiz;
    if (!q || (q.isComprehensive && !q.started) || q.finished || q.answered || q.inputMode !== 'text') return;
    q.typedValue = e.target.value;
    q.inputHint = '';
    syncTypingSlotsDom();
  }

  function handleSubmit(e) {
    if (destroyed) return;
    const taForm = e.target.closest?.('[data-action="ta-text-form"]');
    if (taForm) {
      e.preventDefault();
      const inputEl = taForm.querySelector('.mlrn-ta-input');
      answerTimeAttackText(inputEl ? inputEl.value : state.ta?.typedValue || '');
      return;
    }
    const form = e.target.closest?.('[data-action="quiz-text-form"]');
    if (!form) return;
    e.preventDefault();
    if (state.quiz && state.quiz.isComprehensive && !state.quiz.started) return;
    const inputEl = form.querySelector('.mlrn-type-input');
    answerQuiz(inputEl ? inputEl.value : state.quiz?.typedValue || '');
  }

  function handleMouseOver(e) {
    if (destroyed || !state.growthOpen) return;
    const hmCell = e.target.closest?.('.mlrn-hm-cell[data-date]');
    if (hmCell) {
      if (hmCell.dataset.date !== state.growthSelectedDate) {
        updateHeatmapDetailInPlace(hmCell.dataset.date);
      }
      return;
    }
    const chartHit = e.target.closest?.('.mlrn-chart-hit[data-idx]');
    if (chartHit) {
      const idx = Number(chartHit.dataset.idx);
      if (Number.isInteger(idx) && idx !== state.growthSelectedTaIdx) {
        updateTaPointDetailInPlace(idx);
      }
      return;
    }
    const reactionHit = e.target.closest?.('.mlrn-reaction-hit[data-idx]');
    if (reactionHit) {
      const idx = Number(reactionHit.dataset.idx);
      if (Number.isInteger(idx) && idx !== state.growthSelectedReactionIdx) {
        updateReactionPointDetailInPlace(idx);
      }
    }
  }

  function handleKeyDown(e) {
    if (destroyed) return;
    if (shouldIgnoreKeyEvent(e)) return;

    if (state.growthOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeGrowthView();
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        const hmCell = e.target?.closest?.('.mlrn-hm-cell[data-date]');
        if (hmCell) {
          e.preventDefault();
          updateHeatmapDetailInPlace(hmCell.dataset.date);
          return;
        }
        const chartHit = e.target?.closest?.('.mlrn-chart-hit[data-idx]');
        if (chartHit) {
          e.preventDefault();
          const idx = Number(chartHit.dataset.idx);
          if (Number.isInteger(idx)) updateTaPointDetailInPlace(idx);
          return;
        }
        const reactionHit = e.target?.closest?.('.mlrn-reaction-hit[data-idx]');
        if (reactionHit) {
          e.preventDefault();
          const idx = Number(reactionHit.dataset.idx);
          if (Number.isInteger(idx)) updateReactionPointDetailInPlace(idx);
          return;
        }
      }
      return;
    }

    if (state.treeGuideOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeTreeGuideView();
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        const nodeEl = e.target?.closest?.('.mlrn-tree-node[data-path]');
        if (nodeEl) {
          e.preventDefault();
          pickTreeGuideNode(nodeEl.dataset.path);
          return;
        }
      }
      return;
    }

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
      if (state.tab === 'comp' && state.ta && state.ta.phase === 'playing') {
        const ta = state.ta;
        const tq = ta.currentQuestion;
        if (!tq || tq.inputMode === 'text') {
          return;
        }
        const mode = isLv1QwertyActive({
          isComprehensive: true,
          levelId: ta.levelId,
          lv1InputMode: state.progress.lv1InputMode,
        })
          ? 'qwerty'
          : 'choice';
        const act = resolveChoiceKeyAction(e, {
          mode,
          isTimeAttack: true,
          locked: Boolean(ta.locked),
          choices: tq.choices,
        });
        if (act.preventDefault) e.preventDefault();
        if (act.type === 'replay') {
          if (!ta.locked) replayTimeAttackAudio();
        } else if (act.type === 'pass') {
          if (!ta.locked) answerTimeAttackPass();
        } else if (act.type === 'answer') {
          if (!ta.locked) answerTimeAttackChoice(act.char);
        }
        return;
      }
      const q = state.quiz;
      if (state.tab === 'comp' && !state.ta && q && q.isComprehensive && !q.started && !q.finished) {
        const readyAct = resolveCompReadyKeyAction(e);
        if (readyAct.preventDefault) e.preventDefault();
        if (readyAct.type === 'start') {
          beginComprehensiveQuiz();
        }
        return;
      }
      if (q && !q.finished) {
        // Lv.4 綴り入力画面中はグローバルショートカット（R / Space / 1〜4）を完全ガード
        if (q.inputMode === 'text') {
          if (q.answered && e.key === 'Enter') {
            e.preventDefault();
            advanceQuizQuestion(q);
          }
          return;
        }
        const mode = isLv1QwertyActive({
          isComprehensive: Boolean(q.isComprehensive),
          levelId: q.levelId,
          lv1InputMode: state.progress.lv1InputMode,
        })
          ? 'qwerty'
          : 'choice';
        const current = q.questions[q.index];
        const act = resolveChoiceKeyAction(e, {
          mode,
          isTimeAttack: false,
          locked: Boolean(q.answered),
          choices: current ? current.choices : [],
        });
        if (act.preventDefault) e.preventDefault();
        if (act.type === 'replay') {
          playCurrentQuizAudio(q, { isReplay: true });
        } else if (act.type === 'answer') {
          if (!q.answered) answerQuiz(act.char);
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
    if (state.treeGuideOpen || state.growthOpen) return;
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

  function handleVisibilityChange() {
    if (document.hidden) {
      stopScheduledCw();
      clearCompLessonTimer();
    } else {
      const q = state.quiz;
      if (
        !destroyed &&
        state.tab === 'comp' &&
        !state.growthOpen &&
        !state.treeGuideOpen &&
        !state.ta &&
        q &&
        q.isComprehensive &&
        q.started &&
        q.timerEnabled &&
        !q.finished &&
        (q.lessonTotalMs === null || q.lessonTotalMs === undefined)
      ) {
        const elapsed = computeLessonElapsedMs({
          lessonStartedAtMs: q.lessonStartedAtMs,
          nowMs: Date.now(),
        });
        if (isCompLessonTimedOut(elapsed, COMP_LESSON_TIME_LIMIT_MS)) {
          handleCompLessonTimeout(q);
          return;
        }
        q.lessonElapsedMs = elapsed;
        startCompLessonTimer(q);
        if (!q.answered && !q.firstAudioCompleted) {
          playCurrentQuizAudio(q, { isReplay: false });
        }
      }
    }
  }

  function handlePageHide() {
    clearQuizTimers();
    stopScheduledCw();
  }

  container.addEventListener('click', handleClick);
  container.addEventListener('mouseover', handleMouseOver);
  container.addEventListener('input', handleInput);
  container.addEventListener('submit', handleSubmit);
  container.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleWindowBlur);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pagehide', handlePageHide);

  render();

  return {
    destroy() {
      destroyed = true;
      cheatsheetPrintController.cleanup();
      stopPlayAll();
      stopScheduledCw();
      stopLiveKeyTone(false);
      clearKeyTimers();
      clearAllTimers();
      state.quiz = null;
      state.ta = null;
      if (unsubMute) {
        try { unsubMute(); } catch (_) {}
      }

      container.removeEventListener('click', handleClick);
      container.removeEventListener('mouseover', handleMouseOver);
      container.removeEventListener('input', handleInput);
      container.removeEventListener('submit', handleSubmit);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);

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
