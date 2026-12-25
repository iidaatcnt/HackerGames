/**
 * ============================================================================
 * コイン落とし！メダルパーク — ゲーム設定・定数ファイル (config.js)
 * ============================================================================
 *
 * 【プログラミング初心者・改造したい人へ】
 * このファイルの数字を書き換えるだけで、ゲームのバランスや見た目を
 * かんたんに自分好みにカスタマイズできます！
 *
 * 例：
 * - INITIAL_MEDALS を 100 にすると、最初からメダル100枚でスタート！
 * - DEFAULT_SETTINGS.pusherSpeed を 1.6 にすると、プッシャーが高速化！
 * - DEFAULT_SETTINGS.jpTarget を 50 にすると、ジャックポットが出やすく！
 * - SLOT_SYMBOLS の payout を増やすと、大盤振る舞いのスロットに！
 */

// ----------------------------------------------------------------------------
// 1. キャンバスの論理サイズと盤面レイアウト（単位: px）
// ----------------------------------------------------------------------------
export const STAGE = {
  /** キャンバスの横幅（論理ピクセル） */
  WIDTH: 420,
  /** キャンバスの縦幅（論理ピクセル） */
  HEIGHT: 520,

  /** プレイエリアの左端（これより左の下部はアウト溝） */
  PLAY_LEFT: 48,
  /** プレイエリアの右端（これより右の下部はアウト溝） */
  PLAY_RIGHT: 372,

  /** 投入口レールのY座標 */
  DROP_RAIL_Y: 30,
  /** 奥の固定壁のY座標（プッシャーはこの下から前後に出入りする） */
  BACK_WALL_Y: 86,

  /** プッシャー先端がいちばん引っ込んだときのY座標 */
  PUSHER_MIN_Y: 116,
  /** プッシャー先端がいちばん前に出たときのY座標 */
  PUSHER_MAX_Y: 208,
  /** プッシャーの段差の高さ（2.5D描画＆落下の立体感に使用） */
  PUSHER_HEIGHT: 18,

  /** 左右のガイド壁が終わるY座標（ここから手前は左右に落ちるとアウト！） */
  SIDE_WALL_END_Y: 292,
  /** 手前の獲得ライン（ここを超えると手前に落ちてメダル獲得！） */
  FRONT_EDGE_Y: 454,
  /** 獲得トレイの底Y座標（落下演出の終点） */
  WIN_TRAY_BOTTOM_Y: 512,
};

// ----------------------------------------------------------------------------
// 2. コインの物理パラメータ（動き心地を変えたいときはここ！）
// ----------------------------------------------------------------------------
export const PHYSICS = {
  /** コインの半径（直径は 35px・スマホでも見やすく押し応え抜群） */
  COIN_RADIUS: 17.5,
  /** コイン1枚の厚み（2.5Dの重なり表現に使用） */
  COIN_THICKNESS: 5.5,
  /** 投入口から落ちる高さ */
  DROP_Z_HEIGHT: 46,
  /** 重力加速度（Z方向の落下・先端からの落下に使用） */
  GRAVITY_Z: 680,
  /** 1フレームの固定ステップ時間（60fps基準） */
  FIXED_DT: 1 / 60,
  /** 物理計算のサブステップ数（多いほど安定） */
  SUBSTEPS: 3,
  /** コイン同士の押し合い反復回数（多いほど連鎖押し出しが自然） */
  SOLVER_ITERS: 6,
  /** コイン同士の反発係数（0=跳ねない、1=完全弾性） */
  RESTITUTION: 0.12,
  /** 盤面（テーブル）の摩擦減衰（低いほどすぐ止まり、高いほど滑る） */
  TABLE_FRICTION: 8.5,
  /** プッシャー上面での追従率（1.0で完全に一緒に動く） */
  PUSHER_GRIP: 0.94,
  /** プッシャー上面のゆるやかな前進アシスト（詰まり防止） */
  PUSHER_SHELF_SLOPE: 26,
  /** 盤面に同時に存在できる最大コイン数（スマホでも快適に保つ上限） */
  MAX_COINS: 135,
  /** 連続投入のクールダウン時間（秒） */
  DROP_COOLDOWN: 0.24,
  /** 最初に盤面へ並べておくコイン枚数（最初から押し出しがすぐ起きるワクワク配置） */
  INITIAL_FIELD_COINS: 76,
};

// ----------------------------------------------------------------------------
// 3. チャッカー（入賞ゲート）設定
// ----------------------------------------------------------------------------
export const CHACKER = {
  /** チャッカーのY座標（投入口から落ちたコインが通過する位置） */
  Y: 84,
  /** チャッカーの有効幅（大きいほど入りやすくなる） */
  WIDTH: 64,
  /** チャッカーの移動範囲（左端・右端） */
  MIN_X: 98,
  MAX_X: 322,
  /** チャッカーの基本移動速度（px/秒） */
  SPEED: 68,
  /** スロット保留ストックの最大数 */
  MAX_STOCK: 5,
};

// ----------------------------------------------------------------------------
// 4. メダル経済＆ジャックポット設定
// ----------------------------------------------------------------------------
export const ECONOMY = {
  /** ゲーム開始時の手持ちメダル枚数 */
  INITIAL_MEDALS: 50,
  /** メダル切れ時の無料補充ボタンで増える枚数 */
  REFILL_AMOUNT: 30,
  /** 通常コインが落ちたときの獲得枚数 */
  NORMAL_COIN_VALUE: 1,
  /** スター金貨（ボーナス排出）が落ちたときの獲得枚数 */
  STAR_COIN_VALUE: 3,

  /** 各種アクションで増えるジャックポットゲージ量 */
  JP_GAIN_DROP: 1,
  JP_GAIN_WIN_COIN: 2,
  JP_GAIN_CHACKER: 4,
  JP_GAIN_REACH_MISS: 5,
  JP_GAIN_MISS: 2,
};

// ----------------------------------------------------------------------------
// 5. プレイヤーがUIから調整できるカスタム設定（初期値＆範囲）
// ----------------------------------------------------------------------------
export const DEFAULT_SETTINGS = {
  /** プッシャー速度倍率（1.0が標準） */
  pusherSpeed: 1.0,
  /** ジャックポット発動に必要なゲージ量 */
  jpTarget: 100,
  /** ジャックポット発動時に盤面へ払い出される枚数 */
  jpPayout: 30,
  /** スロット当たりやすさ（'normal' | 'easy' | 'fever'） */
  slotLuck: 'normal',
};

export const SETTING_LIMITS = {
  pusherSpeed: { min: 0.5, max: 2.0, step: 0.1 },
  jpTarget: { min: 40, max: 200, step: 10 },
  jpPayout: { min: 15, max: 50, step: 5 },
};

/** プッシャー1往復の基本角速度（rad/秒）。約2.85秒で1往復 */
export const BASE_PUSHER_OMEGA = 2.2;

// ----------------------------------------------------------------------------
// 6. スロットの図柄＆役テーブル
// ----------------------------------------------------------------------------
export const SLOT_SYMBOLS = [
  {
    id: 'seven',
    icon: '7️⃣',
    name: 'トリプルセブン',
    color: '#ef4444',
    bg: '#fee2e2',
    payout: 16,
    starCoins: 2,
    jpBonus: 30,
    weight: 10,
  },
  {
    id: 'crown',
    icon: '👑',
    name: 'キングクラウン',
    color: '#d97706',
    bg: '#fef3c7',
    payout: 12,
    starCoins: 1,
    jpBonus: 22,
    weight: 16,
  },
  {
    id: 'diamond',
    icon: '💎',
    name: 'スカイダイヤ',
    color: '#0284c7',
    bg: '#e0f2fe',
    payout: 8,
    starCoins: 0,
    jpBonus: 16,
    weight: 22,
  },
  {
    id: 'cherry',
    icon: '🍒',
    name: 'ハッピーチェリー',
    color: '#e11d48',
    bg: '#ffe4e6',
    payout: 5,
    starCoins: 0,
    jpBonus: 12,
    weight: 28,
  },
  {
    id: 'star',
    icon: '⭐',
    name: 'JPスター',
    color: '#ca8a04',
    bg: '#fef9c3',
    payout: 4,
    starCoins: 1,
    jpBonus: 26,
    weight: 24,
  },
];

/** スロット当たり確率プリセット */
export const SLOT_LUCK_PRESETS = {
  normal: { label: '標準（おすすめ）', winChance: 0.44, reachChance: 0.42 },
  easy: { label: 'やさしい', winChance: 0.60, reachChance: 0.48 },
  fever: { label: 'お祭りフィーバー', winChance: 0.80, reachChance: 0.55 },
};

// ----------------------------------------------------------------------------
// 7. ランク判定（Discordシェア・リザルト用）
// ----------------------------------------------------------------------------
export function getPlayerRank(totalWon, jpCount) {
  if (jpCount >= 3 || totalWon >= 300) {
    return { grade: 'S+', label: 'ジャックポット王', emoji: '👑' };
  }
  if (jpCount >= 1 || totalWon >= 160) {
    return { grade: 'S', label: 'メダルマスター', emoji: '🌟' };
  }
  if (totalWon >= 80) {
    return { grade: 'A', label: 'すご腕プッシャー', emoji: '💎' };
  }
  if (totalWon >= 30) {
    return { grade: 'B', label: 'コインハンター', emoji: '🪙' };
  }
  return { grade: 'C', label: 'メダル見習い', emoji: '🍀' };
}

// ----------------------------------------------------------------------------
// 8. 明るく爽やかなカラーパレット（HackerGames ポップ＆クリーン規約準拠）
// ----------------------------------------------------------------------------
export const THEME = {
  cabinetOuter: '#0284c7',
  cabinetBorder: '#38bdf8',
  tableTop: '#e0f2fe',
  tableBottom: '#bae6fd',
  tableStripe: 'rgba(255, 255, 255, 0.35)',
  pusherTop: '#ffffff',
  pusherBottom: '#dbeafe',
  pusherFront: '#0ea5e9',
  pusherFrontDark: '#0369a1',
  gutterBg: '#cbd5e1',
  gutterStripe: '#94a3b8',
  winTrayBg: '#fef3c7',
  winTrayBorder: '#f59e0b',
  coinGoldLight: '#fef08a',
  coinGoldMid: '#facc15',
  coinGoldDark: '#ca8a04',
  coinGoldEdge: '#a16207',
  starCoinLight: '#fde68a',
  starCoinMid: '#f97316',
  starCoinDark: '#dc2626',
  starCoinEdge: '#991b1b',
};
