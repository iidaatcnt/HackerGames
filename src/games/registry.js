/**
 * HackerGames - Game Registry
 *
 * 新しいゲームを追加する手順（100本までそのまま拡張可能）:
 *   1. `src/games/<game-id>/index.js` を dev-guide.md 規約に沿って作成
 *   2. 下の import ブロックに1行追加
 *   3. `games` 配列に追加するだけ！
 */

import * as connect4Ai from './connect4-ai/index.js';
import * as sudokuQuest from './sudoku-quest/index.js';
import * as constellationQuiz from './constellation-quiz/index.js';
import * as englishMath from './english-math/index.js';
import * as vocabJhs1 from './vocab-jhs1/index.js';
import * as vocabJhs2 from './vocab-jhs2/index.js';
import * as vocabJhs3 from './vocab-jhs3/index.js';
import * as vocabMinecraft from './vocab-minecraft/index.js';
import * as vocabElements from './vocab-elements/index.js';
import * as vocabGaming from './vocab-gaming/index.js';
import * as vocabAnimals from './vocab-animals/index.js';
import * as vocabBirds from './vocab-birds/index.js';
import * as vocabFish from './vocab-fish/index.js';
import * as vocabPlants from './vocab-plants/index.js';
import * as morseLearn from './morse-learn/index.js';
import * as morseBattle from './morse-battle/index.js';
import * as morseWords from './morse-words/index.js';
import * as morseTelegram from './morse-telegram/index.js';
import * as flashAnzan from './flash-anzan/index.js';
import * as subHunt from './sub-hunt/index.js';
import * as breakoutBurst from './breakout-burst/index.js';
import * as spaceInvaderZ from './space-invader-z/index.js';
import * as slimeMerge from './slime-merge/index.js';
import * as leverLab from './lever-lab/index.js';
import * as typingGrandprix from './typing-grandprix/index.js';
import * as oldSchoolEscape from './old-school-escape/index.js';
import * as chiptuneStudio from './chiptune-studio/index.js';
import * as twoPlayerParty from './two-player-party/index.js';
import * as flappySky from './flappy-sky/index.js';
import * as blockDrop from './block-drop/index.js';

/**
 * 現在プレイ可能なゲーム一覧（登録順 = おすすめ順のベース / 後ろほど新着！）
 * 各要素は { meta, mount } をエクスポートするゲームモジュール
 */
export const games = [
  connect4Ai,
  breakoutBurst,
  spaceInvaderZ,
  slimeMerge,
  sudokuQuest,
  subHunt,
  constellationQuiz,
  flashAnzan,
  englishMath,
  morseLearn,
  morseBattle,
  morseWords,
  morseTelegram,
  vocabMinecraft,
  vocabElements,
  vocabGaming,
  vocabAnimals,
  vocabBirds,
  vocabFish,
  vocabPlants,
  vocabJhs1,
  vocabJhs2,
  vocabJhs3,
  leverLab,
  typingGrandprix,
  oldSchoolEscape,
  chiptuneStudio,
  twoPlayerParty,
  flappySky,
  blockDrop,
];

/**
 * ID からゲームモジュールを取得する
 * @param {string} id
 * @returns {{ meta: object, mount: Function } | null}
 */
export function getGameById(id) {
  if (!id) return null;
  return games.find((g) => g && g.meta && g.meta.id === id) || null;
}

/**
 * 開発予定（Coming Soon）の注目タイトル一覧
 * ポータルの「まもなく登場」セクションに表示してワクワク感を演出する
 */
export const upcomingGames = [
  {
    id: 'reversi-dojo',
    title: '3手詰め！リバーシ道場',
    subtitle: '逆転の3手を見つけ出せ！1局1分でサクッと頭を鍛えるボード思考パズル',
    category: 'puzzle',
    grade: ['all'],
    playTime: 'short',
    tags: ['リバーシ', '思考', 'パズル'],
    accent: '#10b981',
    emoji: '⚫',
    statusLabel: 'まもなく開発開始',
  },
  {
    id: 'dungeon-2048',
    title: '2048 限界突破ダンジョン',
    subtitle: '数字を合体させてモンスターを撃破せよ！2048×RPGの爽快スライドパズル',
    category: 'puzzle',
    grade: ['all'],
    playTime: 'medium',
    tags: ['2048', 'RPG', 'パズル'],
    accent: '#f59e0b',
    emoji: '⚔️',
    statusLabel: 'プロトタイプ制作中',
  },
  {
    id: 'equation-rush',
    title: '連立方程式スピードバトル',
    subtitle: '制限時間60秒！加減法・代入法を駆使してライバルAIを撃破する数学タイムアタック',
    category: 'study',
    grade: ['jhs2', 'jhs3'],
    playTime: 'short',
    tags: ['数学', '計算', 'タイムアタック'],
    accent: '#0ea5e9',
    emoji: '🧮',
    statusLabel: '企画進行中',
  },
  {
    id: 'history-timeline',
    title: '歴史タイムライン・スリップ',
    subtitle: '鎌倉幕府とペリーどっちが先？カードを並べ替えて歴史の流れを体感バトル！',
    category: 'study',
    grade: ['jhs1', 'jhs2', 'jhs3'],
    playTime: 'short',
    tags: ['社会', '歴史', 'クイズ'],
    accent: '#8b5cf6',
    emoji: '⏳',
    statusLabel: '企画進行中',
  },
];

export default games;
