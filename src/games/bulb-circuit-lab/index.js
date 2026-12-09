/**
 * HackerGames 学習ゲーム
 * 『豆電球＆電気回路ラボ』
 *
 * オームの法則の式を使わずに、中学1年生（＋小学生の復習・中2の予習）でも
 * 乾電池と豆電球の「直列つなぎ・並列つなぎ」「明るさ」「電池のもち」
 * 「導体・絶縁体」「スイッチと断線」を実験アニメーションで体感マスターできる理科パズル。
 * - 明るく爽やかな理科実験室デザイン（Canvas 2D + ライト＆ポップUI、CSSプレフィックス bcl-）
 * - 外部ライブラリ・外部画像ゼロ（100% Vanilla JS + Canvas 2D + Scoped CSS）
 * - 3コース全12ステージ ＋ 全12問マスター ＋ 自由実験モード（フリーラボ）＋ 基本まとめシート
 */

export const meta = {
  id: 'bulb-circuit-lab',
  title: '豆電球＆電気回路ラボ',
  subtitle: '直列・並列つなぎで豆電球や電動自転車・バイク・EVを動かそう！明るさ・パワー・電池もちを実験でマスター',
  category: 'study',
  grade: ['jhs1', 'jhs2'],
  playTime: 'short',
  tags: ['理科', '豆電球', '電気回路', 'EV', '直列・並列', '実験'],
  controls: 'タップ＆スイッチ操作 / Enterで実験',
  accent: '#eab308',
  emoji: '💡',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-bulb-circuit-lab-styles';

const MATERIALS = [
  { id: 'wire', label: '導線（銅）', emoji: '〰️', conducts: true, color: '#f97316' },
  { id: 'copper', label: '10円玉（銅）', emoji: '🪙', conducts: true, color: '#b45309' },
  { id: 'aluminum', label: 'アルミホイル', emoji: '🥈', conducts: true, color: '#94a3b8' },
  { id: 'rubber', label: '消しゴム', emoji: '🧽', conducts: false, color: '#f472b6' },
  { id: 'wood', label: 'わりばし（木）', emoji: '🥢', conducts: false, color: '#a16207' },
];

const COURSES = [
  {
    id: 'battery',
    emoji: '🔋',
    name: '電池のつなぎ方（全4問）',
    desc: '直列で明るく、並列で長持ち！電池の本数とつなぎ方を実験しよう',
    badge: '基本①',
  },
  {
    id: 'bulb',
    emoji: '💡',
    name: '豆電球のつなぎ方（全4問）',
    desc: '豆電球2個を直列にすると暗い？並列にすると？明るさのナゾを解明！',
    badge: '基本②',
  },
  {
    id: 'switch',
    emoji: '🔌',
    name: '導体・断線・スイッチ（全4問）',
    desc: '電気を通す素材、1個切れても消えない回路、スイッチ操作に挑戦！',
    badge: '応用実験',
  },
  {
    id: 'ev',
    emoji: '🚗',
    name: '電動自転車・バイク・EV（全4問）',
    desc: '坂道パワーは直列、長距離は並列！電気自動車のバッテリーパックの秘密を実験',
    badge: 'リアル応用',
  },
  {
    id: 'all',
    emoji: '🏆',
    name: '全16問マスターコース',
    desc: '豆電球・スイッチ・電動自転車・バイク・EVの全16実験を通して電気回路博士を目指そう！',
    badge: '総合チャレンジ',
  },
];

const STAGES = [
  // --- コース1: 電池のつなぎ方 ---
  {
    id: 'B1',
    course: 'battery',
    badge: '電池 1',
    title: 'まずは基本の回路をつくろう',
    mission: '乾電池 1本 で豆電球を「ふつう（×1）」の明るさに光らせよう！',
    goalText: '明るさ：×1（ふつう）',
    tip: '乾電池1本＋豆電球1個が「明るさ ×1」「電池もち ×1」の基準になるよ。',
    explain: '乾電池1本と豆電球1個を輪のようにつなぐと、基本の明るさ（×1）で光ります。ここがすべての基準！',
    controls: { battCount: [1, 2], battMode: false, bulbCount: false, bulbMode: false },
    init: { battCount: 1, battMode: 'series', bulbCount: 1, bulbMode: 'series', material: 'wire', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim, st) => st.battCount === 1 && sim.bulbA === 1 && !sim.burned,
  },
  {
    id: 'B2',
    course: 'battery',
    badge: '電池 2',
    title: '2倍明るく光らせよう！',
    mission: '乾電池 2本 を使って、豆電球を「とても明るい（×2）」にしよう！',
    goalText: '明るさ：×2（とても明るい）',
    tip: '電池を1列につなぐ「直列つなぎ」にすると、電気を押し出す力が2倍になるよ！',
    explain: '乾電池2本を「直列つなぎ」にすると、電流が2倍流れて豆電球がとても明るく（×2）光ります。',
    controls: { battCount: [1, 2], battMode: true, bulbCount: false, bulbMode: false },
    init: { battCount: 2, battMode: 'parallel', bulbCount: 1, bulbMode: 'series', material: 'wire', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.bulbA === 2 && !sim.burned,
  },
  {
    id: 'B3',
    course: 'battery',
    badge: '電池 3',
    title: '明るさそのまま、電池を長持ち！',
    mission: '明るさは「ふつう（×1）」のまま、電池のもちを「2倍長持ち（×2）」にしよう！',
    goalText: '明るさ：×1 ＆ 電池もち：×2',
    tip: '電池2本を枝分かれさせる「並列つなぎ」にすると、2本で力を分担して長持ちするよ！',
    explain: '乾電池2本を「並列つなぎ」にすると、明るさは1本のときと同じ（×1）ですが、電池のもちが2倍になります。',
    controls: { battCount: [1, 2], battMode: true, bulbCount: false, bulbMode: false },
    init: { battCount: 2, battMode: 'series', bulbCount: 1, bulbMode: 'series', material: 'wire', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.bulbA === 1 && sim.batteryLife >= 2 && !sim.burned,
  },
  {
    id: 'B4',
    course: 'battery',
    badge: '電池 4',
    title: '焼き切れ注意！安全な最大パワー',
    mission: '電池3本直列は電流が強すぎて切れてしまう！焼き切らずに「×2」で光らせよう',
    goalText: '焼き切れずに 明るさ：×2',
    tip: '3本直列だと豆電球が焼き切れるよ。本数を調整して「×2」の安全なつなぎ方にしよう！',
    explain: '豆電球に強すぎる電流（×3以上）を流すとフィラメントが焼き切れます。2本直列（×2）が安全で明るいライン！',
    controls: { battCount: [1, 2, 3], battMode: true, bulbCount: false, bulbMode: false },
    init: { battCount: 3, battMode: 'series', bulbCount: 1, bulbMode: 'series', material: 'wire', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.bulbA === 2 && !sim.burned,
  },

  // --- コース2: 豆電球のつなぎ方 ---
  {
    id: 'L1',
    course: 'bulb',
    badge: '電球 1',
    title: '2個とも暗くせず光らせろ！',
    mission: '電池1本で豆電球2個を、両方とも「ふつう（×1）」の明るさで光らせよう！',
    goalText: '電球A・B どちらも ×1',
    tip: '豆電球を1列（直列）にすると電気を分け合って暗くなるよ。道を分ける「並列」を試そう！',
    explain: '豆電球を「並列つなぎ」にすると、どちらの道にも電池1本分の力がそのままかかるので、2個ともふつう（×1）の明るさになります。',
    controls: { battCount: false, battMode: false, bulbCount: false, bulbMode: true },
    init: { battCount: 1, battMode: 'series', bulbCount: 2, bulbMode: 'series', material: 'wire', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.bulbA === 1 && sim.bulbB === 1 && !sim.burned,
  },
  {
    id: 'L2',
    course: 'bulb',
    badge: '電球 2',
    title: 'やさしい暗さの常夜灯をつくろう',
    mission: '電池1本で豆電球2個を、両方とも「くらい（×0.5）」かつ電池長持ちにしよう！',
    goalText: '電球A・B どちらも ×0.5（くらい）',
    tip: '豆電球2個を1本の道に並べる「直列つなぎ」にすると、通りにくくなって電流が半分になるよ。',
    explain: '豆電球2個を「直列つなぎ」にすると、電流が半分（×0.5）になって暗く光る代わりに、電池もちは2倍になります。',
    controls: { battCount: false, battMode: false, bulbCount: false, bulbMode: true },
    init: { battCount: 1, battMode: 'series', bulbCount: 2, bulbMode: 'parallel', material: 'wire', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.bulbA === 0.5 && sim.bulbB === 0.5 && !sim.burned,
  },
  {
    id: 'L3',
    course: 'bulb',
    badge: '電球 3',
    title: '直列の電球をふつうの明るさに！',
    mission: '直列つなぎの豆電球2個が暗い…電池を増やして両方「ふつう（×1）」にしよう！',
    goalText: '直列の電球2個を どちらも ×1',
    tip: '豆電球2個直列だと明るさは半分になる。じゃあ電池を2倍の力（2本直列）にすれば…？',
    explain: '「電池2本直列（力2倍）」×「電球2個直列（通りにくさ2倍）」でちょうど打ち消し合い、2個ともふつう（×1）の明るさになります！',
    controls: { battCount: [1, 2], battMode: true, bulbCount: false, bulbMode: false },
    init: { battCount: 1, battMode: 'series', bulbCount: 2, bulbMode: 'series', material: 'wire', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.bulbA === 1 && sim.bulbB === 1 && !sim.burned,
  },
  {
    id: 'L4',
    course: 'bulb',
    badge: '電球 4',
    title: 'ダブル超明るいライト！',
    mission: '電池と豆電球2個のつなぎ方を工夫して、2個とも「とても明るい（×2）」にしよう！',
    goalText: '電球A・B どちらも ×2',
    tip: '電池は力を2倍にする「2本直列」、豆電球は力をそのまま受ける「並列」にしよう！',
    explain: '電池2本を直列にして、豆電球2個を並列につなぐと、どちらの電球にも×2の電流が流れて超明るく光ります（ただし電池の減りは早くなります）。',
    controls: { battCount: [1, 2], battMode: true, bulbCount: false, bulbMode: true },
    init: { battCount: 1, battMode: 'series', bulbCount: 2, bulbMode: 'series', material: 'wire', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.bulbA === 2 && sim.bulbB === 2 && !sim.burned,
  },

  // --- コース3: 導体・断線・スイッチ ---
  {
    id: 'S1',
    course: 'switch',
    badge: '応用 1',
    title: '電気を通すものを見つけよう！',
    mission: '回路のすき間に「電気を通す素材」をセットして豆電球を光らせよう！',
    goalText: '電気を通す素材で点灯させる',
    tip: '金属（銅やアルミニウムなど）は電気を通す「導体」、ゴムや木は通さない「絶縁体」だよ！',
    explain: '10円玉（銅）やアルミホイルなどの金属は電気を通します（導体）。消しゴムや木は電気を通しません（絶縁体）。',
    controls: { battCount: false, battMode: false, bulbCount: false, bulbMode: false, material: true },
    init: { battCount: 1, battMode: 'series', bulbCount: 1, bulbMode: 'series', material: 'rubber', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim, st) => st.material !== 'wire' && sim.bulbA >= 1 && !sim.burned,
  },
  {
    id: 'S2',
    course: 'switch',
    badge: '応用 2',
    title: '1個切れても消えない回路！',
    mission: '電球Bが切れてしまった！電球Aだけは光るつなぎ方に変えよう！',
    goalText: '電球Bが断線中でも 電球Aを点灯',
    tip: '1本道（直列）だと1か所切れただけで全部消えるよ。別々の道（並列）にしてみよう！',
    explain: '並列つなぎなら道が分かれているので、1個切れてももう1個の電球は消えません。おうちの照明も並列つなぎです！',
    controls: { battCount: false, battMode: false, bulbCount: false, bulbMode: true },
    init: { battCount: 1, battMode: 'series', bulbCount: 2, bulbMode: 'series', material: 'wire', bulbBroken: 'B', swMain: true, swA: true, swB: true },
    check: (sim) => sim.bulbA >= 1 && sim.bulbB === 0 && !sim.burned,
  },
  {
    id: 'S3',
    course: 'switch',
    badge: '応用 3',
    title: 'Aだけ光らせるスイッチ操作',
    mission: '3つのスイッチを操作して、電球Aだけ「ふつう（×1）」に光らせ、Bは消そう！',
    goalText: '電球A：点灯（×1） ／ 電球B：消灯',
    tip: 'メインスイッチはONのまま、電球Aの枝だけON・電球Bの枝をOFFにしよう！',
    explain: '並列回路の枝ごとにスイッチを置くと、必要な場所の電気だけを自由にON/OFFできます。',
    controls: { battCount: false, battMode: false, bulbCount: false, bulbMode: false, switches: true },
    init: { battCount: 1, battMode: 'series', bulbCount: 2, bulbMode: 'parallel', material: 'wire', bulbBroken: false, swMain: false, swA: false, swB: true },
    check: (sim) => sim.bulbA === 1 && sim.bulbB === 0 && !sim.burned,
  },
  {
    id: 'S4',
    course: 'switch',
    badge: '応用 4',
    title: '理想の教室ライトを完成させろ！',
    mission: '豆電球2個をどちらも「ふつう（×1）」で光らせ、電池もちも「×1」以上（電池1本のときより長持ち）にしよう！',
    goalText: 'A・Bどちらも ×1 ＆ 電池もち ×1以上',
    tip: '豆電球2個を並列にすると電池が早く減る（×0.5）。電池も2本並列にして支えてあげよう！',
    explain: '「電池2本並列」＋「豆電球2個並列」にすると、2個ともふつう（×1）の明るさのまま、電池1本のときより2倍長持ち（×1）します！',
    controls: { battCount: [1, 2], battMode: true, bulbCount: false, bulbMode: true },
    init: { battCount: 1, battMode: 'series', bulbCount: 2, bulbMode: 'parallel', material: 'wire', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.bulbA === 1 && sim.bulbB === 1 && sim.batteryLife >= 1 && !sim.burned,
  },

  // --- コース4: 電動自転車・電動バイク・電気自動車（EV） ---
  {
    id: 'E1',
    course: 'ev',
    badge: '🚲 電動自転車',
    title: '小さな電池を28本！坂道＆40kmモデル',
    mission: '電動アシスト自転車には約25Vと長距離が必要！小さな電池セル（1本3.6V）を何本どうつなぐ？',
    goalText: '約25V（坂道OK）＆ 約40km走行',
    tip: '7本直列で約25Vのパワーが出るよ！さらに4列並列にすると合計28本で4倍の距離を走れる！',
    explain: '本物の電動アシスト自転車のバッテリーには、小さなリチウムイオン電池が約28本（7直列×4並列）ぎっしり入っています！直列でパワー、並列で距離を伸ばします。',
    controls: { evOptions: ['cell1', 'ebike_s7p1', 'ebike_s7p4'] },
    init: { evPackId: 'cell1', loadType: 'ev-motor', vehicle: '🚲', loadNameA: '自転車モーター', reqVolts: 25, reqParallel: 4, material: 'wire', bulbCount: 1, bulbMode: 'series', battCount: 1, battMode: 'series', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.evOk,
  },
  {
    id: 'E2',
    course: 'ev',
    badge: '🛵 電動バイク',
    title: '時速50km＆60km走るバイク用バッテリー！',
    mission: '重くて速い電動バイクには約50Vと大容量が必要！本物と同じ電池パックを選ぼう！',
    goalText: '約50V（時速50km）＆ 約60km走行',
    tip: '自転車の2倍の電圧（約50V）には14本直列が必要！さらに5列並列で合計70本にすると長距離OK！',
    explain: '電動バイクは自転車の約2倍の電圧（約50V）が必要なので、小さな電池を約70本（14直列×5並列）も組み合わせて使っています！',
    controls: { evOptions: ['ebike_s7p4', 'moto_s14p1', 'moto_s14p5'] },
    init: { evPackId: 'ebike_s7p4', loadType: 'ev-motor', vehicle: '🛵', loadNameA: 'バイクモーター', reqVolts: 50, reqParallel: 5, material: 'wire', bulbCount: 1, bulbMode: 'series', battCount: 1, battMode: 'series', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.evOk,
  },
  {
    id: 'E3',
    course: 'ev',
    badge: '🛵 バイクのライト',
    title: 'モーター(50V)とライト(12V)は別電圧！',
    mission: 'バイクの電池は50V！12V用ヘッドライトを焼き切らずに、モーターと同時に動かすつなぎ方は？',
    goalText: 'モーター50V稼働 ＆ ライト12V安全点灯',
    tip: 'モーター用の50Vをそのままライトにつなぐと焼き切れるよ！電圧を下げる「変換器」を通そう！',
    explain: 'モーターとライトでは必要な電気の大きさがまったく違います！本物の電動バイクやEVは、変換器（DC-DCコンバータ）で50V→12Vに下げて並列でライトを点けています。',
    controls: { lightWiringOptions: true },
    init: { evPackId: 'moto_s14p5', lightWiring: 'direct-parallel', loadType: 'ev-bike-light', vehicle: '🛵', loadNameA: 'バイクモーター(50V)', loadNameB: 'ヘッドライト(12V)', material: 'wire', bulbCount: 2, bulbMode: 'parallel', battCount: 1, battMode: 'series', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.evOk,
  },
  {
    id: 'E4',
    course: 'ev',
    badge: '🚗 電気自動車 EV',
    title: 'なんと約5,000本！EVの床下バッテリーパック',
    mission: '1.5トンの電気自動車で高速道路を400km走らせよう！本物のEVには小さな電池が何本入っている？',
    goalText: '約360V（高速OK）＆ 約400km走行',
    tip: '高速走行には約360V（100本直列）が必要！さらに50列並列にすると合計5,000本で400km走れる！',
    explain: '本物の電気自動車（テスラなど）の床下には、小さな円筒電池がなんと4,000〜7,000本も敷き詰められています！「約100本直列×約50並列」でパワーと距離を両立しています！',
    controls: { evOptions: ['moto_s14p5', 'car_s100p1', 'car_s100p50'] },
    init: { evPackId: 'moto_s14p5', loadType: 'ev-motor', vehicle: '🚗', loadNameA: 'EVモーター', reqVolts: 360, reqParallel: 50, material: 'wire', bulbCount: 1, bulbMode: 'series', battCount: 1, battMode: 'series', bulbBroken: false, swMain: true, swA: true, swB: true },
    check: (sim) => sim.evOk,
  },
];

const EV_PACKS = {
  cell1: { label: '電池1本（3.6V）', short: '1本（3.6V）', series: 1, parallel: 1, total: 1, volts: 3.6, km: '0km（動かない）', vCols: 1, vRows: 1 },
  ebike_s7p1: { label: '7直×1並（7本・25V）', short: '7本（7直×1並・25V）', series: 7, parallel: 1, total: 7, volts: 25, km: '約10km（すぐ減る）', vCols: 1, vRows: 5 },
  ebike_s7p4: { label: '7直×4並（28本・25V）', short: '28本（7直×4並・25V）', series: 7, parallel: 4, total: 28, volts: 25, km: '約40km（実用OK！）', vCols: 4, vRows: 5 },
  moto_s14p1: { label: '14直×1並（14本・50V）', short: '14本（14直×1並・50V）', series: 14, parallel: 1, total: 14, volts: 50, km: '約12km（すぐ減る）', vCols: 1, vRows: 6 },
  moto_s14p5: { label: '14直×5並（70本・50V）', short: '70本（14直×5並・50V）', series: 14, parallel: 5, total: 70, volts: 50, km: '約60km（実用OK！）', vCols: 5, vRows: 6 },
  car_s100p1: { label: '100直×1並（100本・360V）', short: '100本（100直×1並・360V）', series: 100, parallel: 1, total: 100, volts: 360, km: '約8km（すぐ電池切れ）', vCols: 1, vRows: 7 },
  car_s100p50: { label: '100直×50並（5,000本・360V）', short: '約5,000本（100直×50並・360V）', series: 100, parallel: 50, total: 5000, volts: 360, km: '約400km（実用OK！）', vCols: 7, vRows: 7 },
};

function simulateCircuit(st) {
  const mat = MATERIALS.find((m) => m.id === st.material) || MATERIALS[0];
  const canConduct = Boolean(st.switchOn && st.swMain && mat.conducts);

  // リアルEVセルパック系ステージ（E1〜E4）の専用シミュレーション
  if (st.loadType === 'ev-motor' || st.loadType === 'ev-bike-light') {
    const pack = EV_PACKS[st.evPackId] || EV_PACKS.cell1;
    let bulbA = 0;
    let bulbB = 0;
    let burnedA = false;
    let burnedB = false;
    let totalI = 0;
    let evOk = false;
    let evPowerText = '停止';
    let evRangeText = '待機中';

    if (canConduct) {
      if (st.loadType === 'ev-motor') {
        const reqV = st.reqVolts || 25;
        const reqP = st.reqParallel || 4;
        if (pack.volts < reqV * 0.6) {
          bulbA = 0.2;
          totalI = 0.4;
          evPowerText = `出力不足 (${pack.volts}V / 必要${reqV}V)`;
          evRangeText = pack.km;
        } else {
          bulbA = 2;
          totalI = 2;
          evPowerText = `パワフル走行OK (${pack.volts}V)`;
          evRangeText = pack.km;
          evOk = pack.volts >= reqV && pack.parallel >= reqP;
        }
      } else {
        // E3: 電動バイク 50Vモーター + 12Vヘッドライト
        if (st.lightWiring === 'dcdc-parallel') {
          bulbA = 2;
          bulbB = 1;
          totalI = 2;
          evOk = true;
          evPowerText = '50V パワフル走行OK';
          evRangeText = '約60km（安全稼働）';
        } else if (st.lightWiring === 'direct-parallel') {
          bulbA = 2;
          bulbB = 0;
          burnedB = true;
          totalI = 1.5;
          evPowerText = '50V 走行OK（ライト破損）';
          evRangeText = '💥 ライトに50V直結で焼き切れ！';
        } else {
          // direct-series
          bulbA = 0;
          bulbB = 0;
          burnedB = true;
          totalI = 0;
          evPowerText = '停止（直列で断線）';
          evRangeText = '💥 出力差でライト焼き切れ＆停止！';
        }
      }
    }

    return {
      vTotal: pack.volts,
      pBatt: pack.parallel,
      bulbA,
      bulbB,
      totalI,
      iPerCell: totalI > 0 ? Math.max(0.5, totalI / Math.min(4, pack.parallel)) : 0,
      batteryLife: pack.parallel,
      burned: burnedA || burnedB,
      burnedA,
      burnedB,
      mat,
      pack,
      evOk,
      evPowerText,
      evRangeText,
    };
  }

  let vTotal = 1;
  let pBatt = 1;
  if (st.battMode === 'series-parallel') {
    // 4本パック（2直列 × 2並列）
    vTotal = 2;
    pBatt = 2;
  } else if (st.battCount > 1) {
    vTotal = st.battMode === 'series' ? st.battCount : 1;
    pBatt = st.battMode === 'parallel' ? st.battCount : 1;
  }

  let bulbA = 0;
  let bulbB = 0;
  let totalI = 0;
  let burnedA = false;
  let burnedB = false;

  if (canConduct) {
    if (st.bulbCount === 1) {
      if (st.swA) {
        bulbA = vTotal;
        totalI = vTotal;
      }
    } else if (st.bulbMode === 'series') {
      if (st.bulbBroken !== 'B' && st.swA && st.swB) {
        bulbA = vTotal / 2;
        bulbB = vTotal / 2;
        totalI = vTotal / 2;
      }
    } else {
      bulbA = st.swA ? vTotal : 0;
      bulbB = st.swB && st.bulbBroken !== 'B' ? vTotal : 0;
      totalI = bulbA + bulbB;
    }
  }

  if (bulbA >= 3) {
    burnedA = true;
    bulbA = 0;
  }
  if (bulbB >= 3) {
    burnedB = true;
    bulbB = 0;
  }
  const burned = burnedA || burnedB;
  if (burned) totalI = 0;

  const iPerCell = totalI / pBatt;
  const batteryLife = iPerCell > 0 ? Math.round((1 / iPerCell) * 100) / 100 : 0;

  return {
    vTotal,
    pBatt,
    bulbA,
    bulbB,
    totalI,
    iPerCell,
    batteryLife,
    burned,
    burnedA,
    burnedB,
    mat,
  };
}

function brightnessLabel(val, isBroken, isBurned) {
  if (isBroken) return '断線（切れ）';
  if (isBurned) return '💥 焼き切れ！';
  if (val <= 0) return '消灯 (×0)';
  if (val <= 0.5) return 'くらい (×0.5)';
  if (val === 1) return 'ふつう (×1)';
  if (val < 2) return `やや明るい (×${val})`;
  return `とても明るい (×${val})`;
}

function motorPowerLabel(val, isBurned) {
  if (isBurned) return '💥 オーバーヒート！';
  if (val <= 0) return '停止 (×0)';
  if (val <= 0.5) return 'よわい (×0.5)';
  if (val === 1) return 'ふつう走行 (×1)';
  if (val < 2) return `ややパワフル (×${val})`;
  return `パワフル・高速 (×${val})`;
}

function lifeLabel(life, totalI, burned) {
  if (burned) return '💥 過電流で停止';
  if (totalI <= 0) return '消費なし';
  if (life >= 2) return `長持ち (×${life})`;
  if (life >= 1) return `ふつう (×${life})`;
  return `減りが早い (×${life})`;
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .bcl-root {
      width: 100%;
      height: 100%;
      min-height: 100%;
      overflow-y: auto;
      background: linear-gradient(155deg, #fffbeb 0%, #f0f9ff 55%, #ecfdf5 100%);
      color: #0f172a;
      font-family: system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif;
      padding: 12px 14px 20px;
      box-sizing: border-box;
    }
    .bcl-shell {
      max-width: 780px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .bcl-card {
      background: #ffffff;
      border: 2px solid #fde68a;
      border-radius: 18px;
      box-shadow: 0 8px 22px rgba(15, 23, 42, 0.06);
      padding: 14px 16px;
    }
    .bcl-hero {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 9px;
      padding: 18px 18px;
    }
    .bcl-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      background: #fef3c7;
      border: 1.5px solid #fcd34d;
      color: #92400e;
      font-size: 12px;
      font-weight: 800;
    }
    .bcl-title {
      margin: 0;
      font-size: clamp(20px, 3.6vw, 27px);
      font-weight: 900;
      color: #0f172a;
      letter-spacing: -0.02em;
    }
    .bcl-sub {
      margin: 0;
      font-size: 13.5px;
      color: #475569;
      line-height: 1.55;
      max-width: 600px;
    }
    .bcl-course-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
      margin-top: 2px;
    }
    .bcl-course-btn {
      text-align: left;
      background: #fffdf5;
      border: 2px solid #fde68a;
      border-radius: 14px;
      padding: 11px 13px;
      cursor: pointer;
      transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .bcl-course-btn:hover {
      transform: translateY(-2px);
      border-color: #f59e0b;
      box-shadow: 0 6px 14px rgba(245, 158, 11, 0.15);
    }
    .bcl-course-btn.is-all {
      background: linear-gradient(135deg, #fefce8 0%, #e0f2fe 100%);
      border-color: #38bdf8;
      grid-column: 1 / -1;
    }
    .bcl-course-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .bcl-course-name {
      font-size: 14.5px;
      font-weight: 900;
      color: #0f172a;
    }
    .bcl-course-tag {
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 999px;
      background: #fef3c7;
      color: #92400e;
      white-space: nowrap;
    }
    .bcl-course-desc {
      font-size: 12px;
      color: #475569;
      line-height: 1.4;
    }
    .bcl-hero-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 2px;
    }
    .bcl-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      background: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 14px;
      padding: 7px 11px;
    }
    .bcl-pills {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .bcl-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      background: #f1f5f9;
      color: #0f172a;
    }
    .bcl-pill.amber { background: #fef3c7; color: #b45309; }
    .bcl-pill.sky { background: #e0f2fe; color: #0369a1; }
    .bcl-pill.green { background: #d1fae5; color: #047857; }
    .bcl-mini-btn {
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 10px;
      padding: 4px 10px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }
    .bcl-mini-btn:hover { background: #f8fafc; border-color: #94a3b8; }
    .bcl-mini-btn.active { background: #fef3c7; border-color: #f59e0b; color: #92400e; }

    .bcl-mission {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      border-radius: 12px;
      padding: 8px 12px;
    }
    .bcl-mission-text {
      font-size: 14px;
      font-weight: 900;
      color: #0f172a;
    }
    .bcl-goal-chip {
      font-size: 12px;
      font-weight: 900;
      padding: 3px 10px;
      border-radius: 999px;
      background: #0284c7;
      color: #ffffff;
      white-space: nowrap;
    }
    .bcl-hint-box {
      background: #eff6ff;
      border: 1.5px solid #93c5fd;
      border-radius: 10px;
      padding: 7px 11px;
      font-size: 12.5px;
      font-weight: 700;
      color: #1e40af;
    }

    .bcl-canvas-wrap {
      width: 100%;
      background: #f8fafc;
      border: 2px solid #cbd5e1;
      border-radius: 14px;
      overflow: hidden;
      position: relative;
    }
    .bcl-canvas {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 680 / 260;
    }

    .bcl-readout {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
      gap: 8px;
    }
    .bcl-stat {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 11px;
      padding: 6px 10px;
      text-align: center;
    }
    .bcl-stat-k {
      font-size: 11px;
      font-weight: 800;
      color: #64748b;
    }
    .bcl-stat-v {
      font-size: 14px;
      font-weight: 900;
      color: #0f172a;
      margin-top: 1px;
    }

    .bcl-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      padding: 10px 12px;
    }
    .bcl-ctrl-groups {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
    }
    .bcl-ctrl-group {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-wrap: wrap;
    }
    .bcl-ctrl-label {
      font-size: 12px;
      font-weight: 900;
      color: #475569;
      margin-right: 2px;
    }
    .bcl-seg-btn {
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 9px;
      padding: 6px 10px;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.1s ease;
    }
    .bcl-seg-btn:hover { border-color: #f59e0b; background: #fffbeb; }
    .bcl-seg-btn.active {
      background: #0f172a;
      border-color: #0f172a;
      color: #ffffff;
    }
    .bcl-seg-btn.is-on {
      background: #10b981;
      border-color: #059669;
      color: #ffffff;
    }

    .bcl-btn-primary {
      border: none;
      background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
      color: #ffffff;
      border-radius: 12px;
      padding: 10px 18px;
      font-size: 14px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(234, 88, 12, 0.28);
      white-space: nowrap;
    }
    .bcl-btn-primary:hover { filter: brightness(1.05); transform: translateY(-1px); }
    .bcl-btn-primary.is-on {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      box-shadow: 0 4px 12px rgba(5, 150, 105, 0.28);
    }
    .bcl-btn-secondary {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      border-radius: 12px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
    }
    .bcl-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }

    .bcl-feedback {
      border-radius: 12px;
      padding: 10px 13px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 13px;
      font-weight: 800;
      line-height: 1.5;
    }
    .bcl-feedback.ok { background: #ecfdf5; border: 2px solid #34d399; color: #065f46; }
    .bcl-feedback.ng { background: #fef2f2; border: 2px solid #fca5a5; color: #991b1b; }

    .bcl-guide-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      width: 100%;
      text-align: left;
    }
    .bcl-guide-item {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 13px;
      padding: 11px 13px;
    }
    .bcl-guide-h {
      font-size: 13.5px;
      font-weight: 900;
      color: #0f172a;
      margin-bottom: 4px;
    }
    .bcl-guide-p {
      font-size: 12.5px;
      color: #334155;
      line-height: 1.5;
      margin: 0;
    }

    @media (max-width: 620px) {
      .bcl-course-grid,
      .bcl-guide-grid {
        grid-template-columns: 1fr;
      }
      .bcl-controls {
        flex-direction: column;
        align-items: stretch;
      }
    }
  `;
  document.head.appendChild(style);
}

/**
 * Canvas 2D で電気回路・豆電球の光・電流の粒アニメーションを描画
 */
function drawCircuitCanvas(canvas, st, sim, phase) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 680;
  const H = 260;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
    canvas.width = W * dpr;
    canvas.height = H * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // 背景（明るい理科室の実験ボード）
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let x = 20; x < W; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 20; y < H; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // 主要な座標
  const leftX = 115;
  const rightX = 520;
  const topY = 54;
  const botY = 208;
  const midY = (topY + botY) / 2;

  // 導線描画ヘルパー
  function drawWire(points, activeCurrent) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = activeCurrent > 0 ? '#ea580c' : '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    points.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // 電流の粒アニメーション（電流の強さに比例した速さ）
    if (activeCurrent > 0) {
      let totalLen = 0;
      const segs = [];
      for (let i = 0; i < points.length - 1; i++) {
        const dx = points[i + 1][0] - points[i][0];
        const dy = points[i + 1][1] - points[i][1];
        const len = Math.hypot(dx, dy);
        segs.push({ x1: points[i][0], y1: points[i][1], dx, dy, len, start: totalLen });
        totalLen += len;
      }
      const spacing = 26;
      const offset = (phase * 42 * Math.min(2.5, activeCurrent)) % spacing;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.2;
      for (let d = offset; d < totalLen; d += spacing) {
        const seg = segs.find((s) => d >= s.start && d <= s.start + s.len);
        if (!seg || seg.len === 0) continue;
        const t = (d - seg.start) / seg.len;
        const px = seg.x1 + seg.dx * t;
        const py = seg.y1 + seg.dy * t;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 乾電池描画ヘルパー（横向き：上が+、下が-ではなく縦向きで+を上にする）
  function drawBattery(cx, cy, h = 52) {
    const w = 28;
    const x = cx - w / 2;
    const y = cy - h / 2;
    // +端子
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx - 6, y - 6, 12, 6);
    // 本体
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 5);
    ctx.fill();
    // 上部ゴールド帯
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h * 0.36, [5, 5, 0, 0]);
    ctx.fill();
    // + / - ラベル
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', cx, y + h * 0.19);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('−', cx, y + h * 0.72);
  }

  // 豆電球描画ヘルパー
  function drawBulb(cx, cy, label, brightness, isBroken, isBurned) {
    ctx.save();
    // 光のオーラ
    if (brightness > 0 && !isBroken && !isBurned) {
      const r = brightness <= 0.5 ? 36 : brightness === 1 ? 52 : 70;
      const alpha = brightness <= 0.5 ? 0.35 : brightness === 1 ? 0.55 : 0.8;
      const grad = ctx.createRadialGradient(cx, cy - 6, 6, cx, cy - 6, r);
      grad.addColorStop(0, `rgba(254, 240, 138, ${alpha})`);
      grad.addColorStop(0.5, `rgba(250, 204, 21, ${alpha * 0.55})`);
      grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy - 6, r, 0, Math.PI * 2);
      ctx.fill();

      // とても明るいときの光芒
      if (brightness >= 2) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 8; i++) {
          const ang = (Math.PI * 2 * i) / 8 + phase * 0.4;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * 28, cy - 6 + Math.sin(ang) * 28);
          ctx.lineTo(cx + Math.cos(ang) * 40, cy - 6 + Math.sin(ang) * 40);
          ctx.stroke();
        }
      }
    }

    // 口金（ソケット）
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.roundRect(cx - 11, cy + 12, 22, 13, 3);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 17);
    ctx.lineTo(cx + 10, cy + 17);
    ctx.moveTo(cx - 10, cy + 21);
    ctx.lineTo(cx + 10, cy + 21);
    ctx.stroke();

    // ガラス球
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 22, 0, Math.PI * 2);
    if (isBurned) {
      ctx.fillStyle = '#e2e8f0';
    } else if (brightness <= 0 || isBroken) {
      ctx.fillStyle = '#ffffff';
    } else if (brightness <= 0.5) {
      ctx.fillStyle = '#fef3c7';
    } else if (brightness === 1) {
      ctx.fillStyle = '#fde047';
    } else {
      ctx.fillStyle = '#fef9c3';
    }
    ctx.fill();
    ctx.strokeStyle = isBurned ? '#dc2626' : '#475569';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // フィラメント
    ctx.beginPath();
    if (isBroken || isBurned) {
      // 切れたフィラメント
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2;
      ctx.moveTo(cx - 6, cy + 12);
      ctx.lineTo(cx - 5, cy - 4);
      ctx.moveTo(cx + 6, cy + 12);
      ctx.lineTo(cx + 5, cy - 2);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isBurned ? '💥' : '✕', cx, cy - 8);
    } else {
      ctx.strokeStyle = brightness > 0 ? '#ea580c' : '#94a3b8';
      ctx.lineWidth = brightness >= 2 ? 3 : 2;
      ctx.moveTo(cx - 6, cy + 12);
      ctx.lineTo(cx - 6, cy - 6);
      ctx.lineTo(cx - 2, cy - 11);
      ctx.lineTo(cx + 2, cy - 5);
      ctx.lineTo(cx + 6, cy - 11);
      ctx.lineTo(cx + 6, cy + 12);
      ctx.stroke();
    }

    // 煙（焼き切れ時）
    if (isBurned) {
      ctx.fillStyle = 'rgba(100, 116, 139, 0.45)';
      const lift = (phase * 18) % 24;
      ctx.beginPath();
      ctx.arc(cx - 6, cy - 30 - lift, 6, 0, Math.PI * 2);
      ctx.arc(cx + 5, cy - 36 - lift * 0.8, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // ラベル
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + 39);
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillStyle = isBurned || isBroken ? '#dc2626' : brightness > 0 ? '#b45309' : '#64748b';
    ctx.fillText(brightnessLabel(brightness, isBroken, isBurned), cx, cy + 53);
    ctx.restore();
  }

  // スイッチ描画ヘルパー
  function drawSwitch(cx, cy, isOn, label) {
    ctx.save();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - 22, cy - 10, 44, 20);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(cx - 16, cy, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 16, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isOn ? '#10b981' : '#ef4444';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy);
    if (isOn) ctx.lineTo(cx + 16, cy);
    else ctx.lineTo(cx + 12, cy - 15);
    ctx.stroke();
    ctx.fillStyle = isOn ? '#047857' : '#b91c1c';
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${label}:${isOn ? 'ON' : 'OFF'}`, cx, cy - 19);
    ctx.restore();
  }

  // 縦向きスイッチ描画ヘルパー（並列の枝A・枝B用）
  function drawVerticalSwitch(cx, cy, isOn, label) {
    ctx.save();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - 10, cy - 18, 20, 36);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 4, 0, Math.PI * 2);
    ctx.arc(cx, cy + 12, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isOn ? '#10b981' : '#ef4444';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    if (isOn) ctx.lineTo(cx, cy + 12);
    else ctx.lineTo(cx + 13, cy + 8);
    ctx.stroke();
    ctx.fillStyle = isOn ? '#047857' : '#b91c1c';
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${label}:${isOn ? 'ON' : 'OFF'}`, cx + 16, cy);
    ctx.restore();
  }

  // モーター描画ヘルパー（電動自転車・電動バイク・EV用）
  function drawMotor(cx, cy, label, power, isBurned, vehicleEmoji = '🚗') {
    ctx.save();
    // パワフル走行時の回転風エフェクト
    if (power >= 2 && !isBurned) {
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.55)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        const a0 = phase * 7 + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(cx, cy - 4, 33, a0, a0 + 0.9);
        ctx.stroke();
      }
    }

    // モーター外枠
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 25, 0, Math.PI * 2);
    ctx.fillStyle = isBurned ? '#fee2e2' : power > 0 ? '#e0f2fe' : '#f1f5f9';
    ctx.fill();
    ctx.strokeStyle = isBurned ? '#dc2626' : power >= 2 ? '#0284c7' : '#475569';
    ctx.lineWidth = 3;
    ctx.stroke();

    // 回転ローター羽根
    ctx.save();
    ctx.translate(cx, cy - 4);
    const spinAngle = isBurned ? 0 : phase * power * 5.2;
    ctx.rotate(spinAngle);
    ctx.strokeStyle = isBurned ? '#dc2626' : power > 0 ? '#0369a1' : '#94a3b8';
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('M', 0, 0.5);
    ctx.restore();

    // 乗り物アイコンバッジ
    ctx.font = '18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(vehicleEmoji, cx + 26, cy - 22);

    // 煙（オーバーヒート時）
    if (isBurned) {
      ctx.fillStyle = 'rgba(100, 116, 139, 0.5)';
      const lift = (phase * 18) % 24;
      ctx.beginPath();
      ctx.arc(cx - 6, cy - 34 - lift, 6, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy - 40 - lift * 0.8, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // ラベル
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + 37);
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillStyle = isBurned ? '#dc2626' : power > 0 ? '#0369a1' : '#64748b';
    ctx.fillText(motorPowerLabel(power, isBurned), cx, cy + 51);
    ctx.restore();
  }

  // 1. メイン外周の上下導線（電池側 〜 電球側）
  const mainCurrent = sim.totalI;
  drawWire([[leftX, topY], [rightX, topY]], mainCurrent);
  drawWire([[rightX, botY], [leftX, botY]], mainCurrent);

  // 2. 電池側（左側）の配線＆乾電池（またはリアルEVセルパック）
  const isEvCellStage = st.loadType === 'ev-motor' || st.loadType === 'ev-bike-light';
  if (isEvCellStage && sim.pack) {
    const pack = sim.pack;
    drawWire([[leftX, botY], [leftX, topY]], mainCurrent);
    // バッテリーパック外箱
    const boxW = Math.max(54, pack.vCols * 14 + 20);
    const boxH = 114;
    const bx0 = leftX - boxW / 2;
    const by0 = midY - boxH / 2;
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(bx0, by0, boxW, boxH, 9);
    ctx.fill();
    ctx.stroke();

    // 中に並んだ小さな円筒電池セル（直列＝縦、並列＝横）
    const padX = 10;
    const padY = 12;
    const cellW = (boxW - padX * 2) / pack.vCols;
    const cellH = (boxH - padY * 2) / pack.vRows;
    for (let c = 0; c < pack.vCols; c++) {
      for (let r = 0; r < pack.vRows; r++) {
        const cx = bx0 + padX + c * cellW + 1.5;
        const cy = by0 + padY + r * cellH + 1.2;
        const w = Math.max(4, cellW - 3);
        const h = Math.max(4, cellH - 2.4);
        ctx.fillStyle = r === 0 ? '#fbbf24' : '#38bdf8';
        ctx.beginPath();
        ctx.roundRect(cx, cy, w, h, 2);
        ctx.fill();
      }
    }
    // 合計本数＆電圧バッジ
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(leftX - 44, by0 - 20, 88, 17, 6);
    ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.font = '900 10.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`計 ${pack.total.toLocaleString()}本 / ${pack.volts}V`, leftX, by0 - 11.5);
    ctx.restore();
  } else if (st.battMode === 'series-parallel') {
    // 4本パック（2直列 × 2並列）
    const colOffset = 28;
    const cols = [leftX - colOffset, leftX + colOffset];
    cols.forEach((bx) => {
      drawWire([[bx, botY], [bx, topY]], sim.iPerCell);
      drawWire([[bx, topY], [leftX, topY]], sim.iPerCell);
      drawWire([[leftX, botY], [bx, botY]], sim.iPerCell);
      drawBattery(bx, midY - 30, 44);
      drawBattery(bx, midY + 30, 44);
    });
  } else if (st.battCount === 1) {
    drawWire([[leftX, botY], [leftX, topY]], mainCurrent);
    drawBattery(leftX, midY, 56);
  } else if (st.battMode === 'series') {
    drawWire([[leftX, botY], [leftX, topY]], mainCurrent);
    const h = st.battCount === 3 ? 38 : 48;
    const gap = st.battCount === 3 ? 46 : 60;
    const startY = midY - ((st.battCount - 1) * gap) / 2;
    for (let i = 0; i < st.battCount; i++) {
      drawBattery(leftX, startY + i * gap, h);
    }
  } else {
    // 電池並列
    const spread = st.battCount === 3 ? 38 : 44;
    const startX = leftX - ((st.battCount - 1) * spread) / 2;
    for (let i = 0; i < st.battCount; i++) {
      const bx = startX + i * spread;
      drawWire([[bx, botY], [bx, topY]], sim.iPerCell);
      if (bx !== leftX) {
        drawWire([[bx, topY], [leftX, topY]], sim.iPerCell);
        drawWire([[leftX, botY], [bx, botY]], sim.iPerCell);
      }
      drawBattery(bx, midY, 50);
    }
  }

  // 電池ラベル
  ctx.fillStyle = '#334155';
  ctx.font = '900 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const battDesc = isEvCellStage && sim.pack
    ? sim.pack.short
    : st.battMode === 'series-parallel'
      ? '4本パック（2直×2並）'
      : st.battCount === 1
        ? '乾電池 1本'
        : `乾電池 ${st.battCount}本（${st.battMode === 'series' ? '直列' : '並列'}）`;
  ctx.fillText(battDesc, leftX, botY + 28);

  // 3. 電球・モーター側（右側）の配線＆負荷
  const isMotorSingle = st.loadType === 'motor' || st.loadType === 'ev-motor';
  const isEvBikeLight = st.loadType === 'ev-bike-light';
  const nameA = st.loadNameA || (isMotorSingle ? 'モーター' : '豆電球 A');
  const nameB = st.loadNameB || '電球 B';

  if (isEvBikeLight) {
    // 電動バイク 50Vモーター + 12Vヘッドライト（横並びで絶対に重ならないレイアウト）
    const ax = rightX - 72;
    const bx = rightX + 68;
    const isSeries = st.lightWiring === 'direct-series';
    if (isSeries) {
      // 直列イメージ（横に2つ直列配置して重なり防止）
      drawWire([[rightX, topY], [ax, topY], [ax, midY], [bx, midY], [bx, botY], [rightX, botY]], sim.bulbA);
      drawMotor(ax, midY - 6, nameA, sim.bulbA, sim.burnedA, '🛵');
      drawBulb(bx, midY - 6, nameB, sim.bulbB, false, sim.burnedB);
    } else {
      drawWire([[rightX, topY], [bx, topY], [bx, botY], [rightX, botY]], sim.bulbB);
      drawWire([[ax, topY], [ax, botY]], sim.bulbA);
      drawMotor(ax, midY + 4, nameA, sim.bulbA, sim.burnedA, '🛵');
      drawBulb(bx, midY + 8, nameB, sim.bulbB, false, sim.burnedB);
      if (st.lightWiring === 'dcdc-parallel') {
        // 50V→12V 変換器ボックス
        ctx.save();
        ctx.fillStyle = '#dcfce7';
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx - 44, topY + 12, 88, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#065f46';
        ctx.font = '900 10.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡ 50V→12V', bx, topY + 23);
        ctx.restore();
      }
    }
  } else if (st.bulbCount === 1) {
    drawWire([[rightX, topY], [rightX, botY]], sim.bulbA);
    if (isMotorSingle) {
      drawMotor(rightX, midY - 8, nameA, sim.bulbA, sim.burnedA, st.vehicle || '🚗');
    } else {
      drawBulb(rightX, midY - 10, nameA, sim.bulbA, false, sim.burnedA);
    }
  } else if (st.bulbMode === 'series') {
    drawWire([[rightX, topY], [rightX, botY]], sim.bulbA);
    drawBulb(rightX, topY + 46, '電球 A', sim.bulbA, false, sim.burnedA);
    drawBulb(rightX, botY - 62, '電球 B', sim.bulbB, st.bulbBroken === 'B', sim.burnedB);
  } else {
    // 並列（2枝）
    const ax = rightX - 66;
    const bx = rightX + 66;
    const bulbY = st.showBranchSwitches ? midY + 12 : midY - 10;
    drawWire([[rightX, topY], [bx, topY], [bx, botY], [rightX, botY]], sim.bulbB);
    drawWire([[ax, topY], [ax, botY]], sim.bulbA);
    drawBulb(ax, bulbY, '電球 A', sim.bulbA, false, sim.burnedA);
    drawBulb(bx, bulbY, '電球 B', sim.bulbB, st.bulbBroken === 'B', sim.burnedB);

    if (st.showBranchSwitches) {
      drawVerticalSwitch(ax, topY + 24, st.swA, 'A');
      drawVerticalSwitch(bx, topY + 24, st.swB, 'B');
    }
  }

  // 右側ラベル
  ctx.fillStyle = '#334155';
  ctx.font = '900 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const bulbDesc = isMotorSingle
    ? `${st.vehicle || '🚗'} ${nameA}`
    : isEvBikeLight
      ? (st.lightWiring === 'dcdc-parallel' ? 'モーター50V ＋ 変換器12Vライト' : st.lightWiring === 'direct-parallel' ? '50V並列直結（危険！）' : '50V直列（出力不一致！）')
      : st.bulbCount === 1
        ? '豆電球 1個'
        : `豆電球 2個（${st.bulbMode === 'series' ? '直列' : '並列'}）`;
  ctx.fillText(bulbDesc, rightX, botY + 28);

  // 4. 中央上：メインスイッチ
  const mainSwVisualOn = st.showBranchSwitches ? st.swMain : (st.switchOn && st.swMain);
  drawSwitch(295, topY, mainSwVisualOn, 'メイン');

  // 5. 中央下：素材スロット（導体・絶縁体ステージまたは自由実験で導線以外を選んだとき）
  if (st.showMaterialSlot || st.material !== 'wire') {
    const mx = 310;
    const my = botY;
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = sim.mat.conducts ? '#10b981' : '#f43f5e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(mx - 62, my - 18, 124, 36, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${sim.mat.emoji} ${sim.mat.label}`, mx, my);
    ctx.restore();
  }
}

export function mount(container, ctx = {}) {
  injectStyles();

  const sound = ctx.sound || { play: () => {}, stopBgm: () => {} };
  const scoreApi = ctx.score || {
    getBest: () => 0,
    getSeasonInfo: () => ({ label: '今月' }),
    submit: () => ({ isNewRecord: false, best: 0 }),
  };
  const shareApi = ctx.share || { copyResult: async () => false };

  let screen = 'title'; // 'title' | 'guide' | 'play' | 'free' | 'result'
  let courseId = 'battery';
  let stageList = [];
  let stageIdx = 0;
  let score = 0;
  let clearedCount = 0;
  let hintOpen = false;
  let hintUsedThisStage = false;
  let stageCleared = false;
  let testedOnce = false;
  let lastFeedback = '';
  let destroyed = false;

  let circuit = {
    battCount: 1,
    battMode: 'series',
    bulbCount: 1,
    bulbMode: 'series',
    material: 'wire',
    bulbBroken: false,
    swMain: true,
    swA: true,
    swB: true,
    switchOn: false,
    showMaterialSlot: false,
    showBranchSwitches: false,
  };

  let rafId = null;
  let animPhase = 0;
  let lastFrame = performance.now();

  const root = document.createElement('div');
  root.className = 'bcl-root';
  container.innerHTML = '';
  container.appendChild(root);

  function startAnimLoop() {
    if (rafId !== null) return;
    lastFrame = performance.now();
    const tick = (now) => {
      if (destroyed) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      animPhase += dt;
      if (screen === 'play' || screen === 'free') {
        const canvas = root.querySelector('[data-el="canvas"]');
        if (canvas) {
          const sim = simulateCircuit(circuit);
          drawCircuitCanvas(canvas, circuit, sim, animPhase);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopAnimLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function loadStage(idx) {
    stageIdx = idx;
    const stg = stageList[stageIdx];
    hintOpen = false;
    hintUsedThisStage = false;
    stageCleared = false;
    testedOnce = false;
    lastFeedback = '';
    circuit = {
      loadType: 'bulb',
      vehicle: '🚗',
      loadNameA: '',
      loadNameB: '',
      ...stg.init,
      switchOn: Boolean(stg.controls.switches),
      showMaterialSlot: Boolean(stg.controls.material),
      showBranchSwitches: Boolean(stg.controls.switches),
    };
  }

  function startCourse(id) {
    courseId = id;
    stageList = id === 'all' ? STAGES.slice() : STAGES.filter((s) => s.course === id);
    score = 0;
    clearedCount = 0;
    screen = 'play';
    loadStage(0);
    sound.play('click');
    render();
    startAnimLoop();
  }

  function startFreeLab() {
    screen = 'free';
    circuit = {
      battCount: 1,
      battMode: 'series',
      bulbCount: 1,
      bulbMode: 'series',
      loadType: 'bulb',
      vehicle: '🚗',
      loadNameA: 'EVモーター',
      loadNameB: '',
      material: 'wire',
      bulbBroken: false,
      swMain: true,
      swA: true,
      swB: true,
      switchOn: true,
      showMaterialSlot: true,
      showBranchSwitches: false,
    };
    sound.play('click');
    render();
    startAnimLoop();
  }

  function runExperiment() {
    if (screen !== 'play') return;
    const stg = stageList[stageIdx];
    circuit.switchOn = true;
    testedOnce = true;
    const sim = simulateCircuit(circuit);

    if (sim.burned) {
      sound.play('wrong');
      if (circuit.loadType === 'ev-bike-light') {
        lastFeedback = '💥 50Vのバッテリーを12V用ライトに直接つないだので焼き切れてしまった！電圧を下げる「変換器（50V→12V）」を通してみよう。';
      } else {
        lastFeedback = '💥 電流が強すぎて豆電球が焼き切れてしまった！電池の本数やつなぎ方を見直してみよう。';
      }
      render();
      return;
    }

    const ok = stg.check(sim, circuit);
    if (ok) {
      if (!stageCleared) {
        stageCleared = true;
        clearedCount += 1;
        score += hintUsedThisStage ? 100 : 150;
      }
      sound.play('correct');
      lastFeedback = `⭕ 実験大成功！ ${stg.explain}`;
    } else {
      sound.play('drop');
      if (sim.totalI === 0 && !sim.mat.conducts) {
        lastFeedback = `❌ ${sim.mat.label}は電気を通さない（絶縁体）ので豆電球は光らなかったよ！別の素材を試そう。`;
      } else if (sim.totalI === 0 && circuit.bulbBroken === 'B' && circuit.bulbMode === 'series') {
        lastFeedback = '❌ 直列つなぎは1本道なので、電球Bが切れると全部消えてしまうよ！別のつなぎ方を試そう。';
      } else if (sim.totalI === 0) {
        lastFeedback = '❌ 電流が流れていないよ！スイッチやつなぎ方をもう一度チェックしてみよう。';
      } else {
        lastFeedback = `❌ おしい！今の結果と「目標（${stg.goalText}）」をくらべて、つなぎ方を調整してみよう！`;
      }
    }
    render();
  }

  function nextStage() {
    if (stageIdx + 1 >= stageList.length) {
      screen = 'result';
      const res = scoreApi.submit(meta.id, score);
      sound.play(res.isNewRecord || clearedCount === stageList.length ? 'fanfare' : 'win');
      render(res);
      return;
    }
    loadStage(stageIdx + 1);
    sound.play('click');
    render();
  }

  function updateCircuit(patch) {
    Object.assign(circuit, patch);
    if (screen === 'play' && !stageCleared) {
      if (!circuit.showBranchSwitches) {
        circuit.switchOn = false;
      }
      testedOnce = false;
      lastFeedback = '';
    }
    sound.play('click');
    render();
  }

  function render(resultMeta = null) {
    if (destroyed) return;
    const best = scoreApi.getBest(meta.id) || 0;
    const season = scoreApi.getSeasonInfo().label || '今月';

    if (screen === 'title') {
      root.innerHTML = `
        <div class="bcl-shell">
          <section class="bcl-card bcl-hero">
            <span class="bcl-badge">💡 中学1年生〜OK ／ 見てわかる理科の電気実験</span>
            <h1 class="bcl-title">豆電球＆電気回路ラボ</h1>
            <p class="bcl-sub">
              むずかしい計算式はなし！乾電池と豆電球の「直列・並列つなぎ」を実際に組んで、<br>
              明るさ・電池もち・電流の流れをアニメーションで体感マスターしよう。
            </p>

            <div class="bcl-course-grid">
              ${COURSES.map((c) => `
                <button type="button" class="bcl-course-btn ${c.id === 'all' ? 'is-all' : ''}" data-course="${c.id}">
                  <div class="bcl-course-top">
                    <span class="bcl-course-name">${c.emoji} ${c.name}</span>
                    <span class="bcl-course-tag">${c.badge}</span>
                  </div>
                  <div class="bcl-course-desc">${c.desc}</div>
                </button>
              `).join('')}
            </div>

            <div class="bcl-hero-actions">
              <button type="button" class="bcl-btn-primary" data-action="free">🧪 自由実験モード（フリーラボ）</button>
              <button type="button" class="bcl-btn-secondary" data-action="guide">📖 1分でわかる基本まとめ</button>
            </div>

            <div style="font-size:12px;font-weight:800;color:#64748b;">
              🏆 ${season}ベスト：${best.toLocaleString()} pts ／ EnterキーでスイッチON＆次へ
            </div>
          </section>
        </div>
      `;

      root.querySelectorAll('[data-course]').forEach((btn) => {
        btn.addEventListener('click', () => startCourse(btn.dataset.course));
      });
      root.querySelector('[data-action="free"]').addEventListener('click', startFreeLab);
      root.querySelector('[data-action="guide"]').addEventListener('click', () => {
        screen = 'guide';
        sound.play('click');
        render();
      });
      return;
    }

    if (screen === 'guide') {
      root.innerHTML = `
        <div class="bcl-shell">
          <section class="bcl-card bcl-hero">
            <span class="bcl-badge">📖 1分でわかる！豆電球＆電気回路の基本</span>
            <h2 class="bcl-title">これだけ覚えればバッチリ 4つのルール</h2>
            <div class="bcl-guide-grid">
              <div class="bcl-guide-item">
                <div class="bcl-guide-h">🔋 ① 乾電池の直列・並列</div>
                <p class="bcl-guide-p">
                  <b>直列（1列）</b>：押す力が2倍 → <b>明るさ×2</b>（電池の減りは早い）<br>
                  <b>並列（枝分かれ）</b>：2本で協力 → <b>明るさ×1のまま電池2倍長持ち</b>
                </p>
              </div>
              <div class="bcl-guide-item">
                <div class="bcl-guide-h">💡 ② 豆電球の直列・並列</div>
                <p class="bcl-guide-p">
                  <b>直列（1本道）</b>：通りにくくなって<b>暗く（×0.5）</b>なる。<br>
                  <b>並列（2本道）</b>：それぞれに届くので<b>2個ともふつう（×1）</b>に光る！
                </p>
              </div>
              <div class="bcl-guide-item">
                <div class="bcl-guide-h">✂️ ③ 1個切れたときのちがい</div>
                <p class="bcl-guide-p">
                  <b>直列</b>は道が1本しかないので、1個切れると<b>全部消える</b>。<br>
                  <b>並列</b>は別の道があるので、もう1個は<b>消えずに光る</b>！
                </p>
              </div>
              <div class="bcl-guide-item">
                <div class="bcl-guide-h">🚗 ④ 導体・絶縁体 ＆ EVの秘密</div>
                <p class="bcl-guide-p">
                  <b>導体</b>（銅・アルミ）は電気を通し、<b>絶縁体</b>（ゴム・木）は通しません。<br>
                  <b>電動自転車・EV</b>は「直列（パワー）」と「並列（距離）」を組み合わせて走ります！
                </p>
              </div>
            </div>
            <div class="bcl-hero-actions" style="margin-top:6px;">
              <button type="button" class="bcl-btn-primary" data-action="start-battery">🔋 実験スタート（電池コース）</button>
              <button type="button" class="bcl-btn-secondary" data-action="back">← タイトルに戻る</button>
            </div>
          </section>
        </div>
      `;
      root.querySelector('[data-action="start-battery"]').addEventListener('click', () => startCourse('battery'));
      root.querySelector('[data-action="back"]').addEventListener('click', () => {
        screen = 'title';
        sound.play('click');
        render();
      });
      return;
    }

    if (screen === 'play' || screen === 'free') {
      const isFree = screen === 'free';
      const stg = isFree ? null : stageList[stageIdx];
      const sim = simulateCircuit(circuit);
      const isEvStage = circuit.loadType === 'ev-motor' || circuit.loadType === 'ev-bike-light';
      const isMotorA = isEvStage || circuit.loadType === 'motor';
      const labelA = isMotorA
        ? `${circuit.vehicle || '🚗'} ${circuit.loadNameA || 'モーター'}出力`
        : '💡 電球Aの明るさ';
      const labelB = circuit.loadType === 'ev-bike-light'
        ? `💡 ${circuit.loadNameB || 'ヘッドライト'}`
        : '💡 電球Bの明るさ';
      const lifeTitle = isMotorA ? '🛣️ 走れる距離（航続距離）' : '🔋 電池のもち';
      const valA = !circuit.switchOn
        ? 'スイッチOFF'
        : isEvStage
          ? sim.evPowerText
          : isMotorA
            ? motorPowerLabel(sim.bulbA, sim.burnedA)
            : brightnessLabel(sim.bulbA, false, sim.burnedA);
      const valLife = !circuit.switchOn
        ? '待機中'
        : isEvStage
          ? sim.evRangeText
          : lifeLabel(sim.batteryLife, sim.totalI, sim.burned);
      const ctrl = isFree
        ? { battCount: [1, 2, 3], battMode: true, evPackFree: true, loadSwitch: true, bulbCount: circuit.loadType === 'bulb' ? [1, 2] : false, bulbMode: circuit.loadType === 'bulb', material: true, brokenToggle: circuit.loadType === 'bulb' }
        : stg.controls;

      root.innerHTML = `
        <div class="bcl-shell">
          <div class="bcl-topbar">
            <div class="bcl-pills">
              ${isFree
                ? '<span class="bcl-pill amber">🧪 自由実験モード（フリーラボ）</span>'
                : `<span class="bcl-pill amber">${stg.badge}：${stg.title}</span>
                   <span class="bcl-pill sky">実験 ${stageIdx + 1} / ${stageList.length}</span>
                   <span class="bcl-pill green">⚡ ${score} pts</span>`
              }
            </div>
            <div class="bcl-pills">
              ${!isFree ? `<button type="button" class="bcl-mini-btn ${hintOpen ? 'active' : ''}" data-action="hint">💡 ヒント</button>` : ''}
              <button type="button" class="bcl-mini-btn" data-action="quit">タイトルへ</button>
            </div>
          </div>

          ${!isFree ? `
            <div class="bcl-mission">
              <div class="bcl-mission-text">🎯 ${stg.mission}</div>
              <span class="bcl-goal-chip">${stg.goalText}</span>
            </div>
            ${hintOpen ? `<div class="bcl-hint-box">💡 ${stg.tip}</div>` : ''}
          ` : ''}

          <div class="bcl-canvas-wrap">
            <canvas class="bcl-canvas" data-el="canvas"></canvas>
          </div>

          <div class="bcl-readout">
            <div class="bcl-stat">
              <div class="bcl-stat-k">${labelA}</div>
              <div class="bcl-stat-v">${valA}</div>
            </div>
            ${circuit.bulbCount === 2 ? `
              <div class="bcl-stat">
                <div class="bcl-stat-k">${labelB}</div>
                <div class="bcl-stat-v">${circuit.switchOn ? brightnessLabel(sim.bulbB, circuit.bulbBroken === 'B', sim.burnedB) : 'スイッチOFF'}</div>
              </div>
            ` : ''}
            <div class="bcl-stat">
              <div class="bcl-stat-k">${lifeTitle}</div>
              <div class="bcl-stat-v">${valLife}</div>
            </div>
          </div>

          <div class="bcl-controls">
            <div class="bcl-ctrl-groups">
              ${ctrl.evOptions ? `
                <div class="bcl-ctrl-group">
                  <span class="bcl-ctrl-label">🔋 電池パック選択:</span>
                  ${ctrl.evOptions.map((pid) => {
                    const p = EV_PACKS[pid];
                    return `<button type="button" class="bcl-seg-btn ${circuit.evPackId === pid ? 'active' : ''}" data-ev-pack-id="${pid}">${p.label}</button>`;
                  }).join('')}
                </div>
              ` : ''}

              ${ctrl.lightWiringOptions ? `
                <div class="bcl-ctrl-group">
                  <span class="bcl-ctrl-label">🔌 ライトのつなぎ方:</span>
                  <button type="button" class="bcl-seg-btn ${circuit.lightWiring === 'direct-series' ? 'active' : ''}" data-light-wiring="direct-series">モーターと直列(50V)</button>
                  <button type="button" class="bcl-seg-btn ${circuit.lightWiring === 'direct-parallel' ? 'active' : ''}" data-light-wiring="direct-parallel">50Vにそのまま並列</button>
                  <button type="button" class="bcl-seg-btn ${circuit.lightWiring === 'dcdc-parallel' ? 'active' : ''}" data-light-wiring="dcdc-parallel">変換器(50V→12V)＋並列</button>
                </div>
              ` : ''}

              ${ctrl.battCount ? `
                <div class="bcl-ctrl-group">
                  <span class="bcl-ctrl-label">🔋 電池:</span>
                  ${ctrl.battCount.map((n) => `
                    <button type="button" class="bcl-seg-btn ${circuit.battMode !== 'series-parallel' && circuit.battCount === n ? 'active' : ''}" data-batt-count="${n}">${n}本</button>
                  `).join('')}
                  ${ctrl.evPackFree ? `
                    <button type="button" class="bcl-seg-btn ${circuit.battMode === 'series-parallel' ? 'active' : ''}" data-ev-pack="series-parallel">4本(2直×2並)</button>
                  ` : ''}
                </div>
              ` : ''}

              ${ctrl.battMode && circuit.battMode !== 'series-parallel' && circuit.battCount >= 2 ? `
                <div class="bcl-ctrl-group">
                  <span class="bcl-ctrl-label">電池つなぎ:</span>
                  <button type="button" class="bcl-seg-btn ${circuit.battMode === 'series' ? 'active' : ''}" data-batt-mode="series">直列</button>
                  <button type="button" class="bcl-seg-btn ${circuit.battMode === 'parallel' ? 'active' : ''}" data-batt-mode="parallel">並列</button>
                </div>
              ` : ''}

              ${ctrl.loadSwitch ? `
                <div class="bcl-ctrl-group">
                  <span class="bcl-ctrl-label">🔧 動かすもの:</span>
                  <button type="button" class="bcl-seg-btn ${circuit.loadType === 'bulb' ? 'active' : ''}" data-load-type="bulb">💡 豆電球</button>
                  <button type="button" class="bcl-seg-btn ${circuit.loadType === 'motor' ? 'active' : ''}" data-load-type="motor">🚗 EVモーター</button>
                </div>
              ` : ''}

              ${ctrl.bulbCount ? `
                <div class="bcl-ctrl-group">
                  <span class="bcl-ctrl-label">💡 電球:</span>
                  <button type="button" class="bcl-seg-btn ${circuit.bulbCount === 1 ? 'active' : ''}" data-bulb-count="1">1個</button>
                  <button type="button" class="bcl-seg-btn ${circuit.bulbCount === 2 ? 'active' : ''}" data-bulb-count="2">2個</button>
                </div>
              ` : ''}

              ${ctrl.bulbMode && circuit.bulbCount === 2 ? `
                <div class="bcl-ctrl-group">
                  <span class="bcl-ctrl-label">${circuit.loadType === 'bike-combo' ? 'つなぎ方:' : '電球つなぎ:'}</span>
                  <button type="button" class="bcl-seg-btn ${circuit.bulbMode === 'series' ? 'active' : ''}" data-bulb-mode="series">直列</button>
                  <button type="button" class="bcl-seg-btn ${circuit.bulbMode === 'parallel' ? 'active' : ''}" data-bulb-mode="parallel">並列</button>
                </div>
              ` : ''}

              ${ctrl.material ? `
                <div class="bcl-ctrl-group">
                  <span class="bcl-ctrl-label">🧪 素材:</span>
                  ${MATERIALS.filter((m) => isFree || m.id !== 'wire').map((m) => `
                    <button type="button" class="bcl-seg-btn ${circuit.material === m.id ? 'active' : ''}" data-material="${m.id}">${m.emoji} ${m.label}</button>
                  `).join('')}
                </div>
              ` : ''}

              ${ctrl.switches ? `
                <div class="bcl-ctrl-group">
                  <span class="bcl-ctrl-label">🔌 スイッチ:</span>
                  <button type="button" class="bcl-seg-btn ${circuit.swMain ? 'is-on' : ''}" data-sw="swMain">メイン ${circuit.swMain ? 'ON' : 'OFF'}</button>
                  <button type="button" class="bcl-seg-btn ${circuit.swA ? 'is-on' : ''}" data-sw="swA">電球A ${circuit.swA ? 'ON' : 'OFF'}</button>
                  <button type="button" class="bcl-seg-btn ${circuit.swB ? 'is-on' : ''}" data-sw="swB">電球B ${circuit.swB ? 'ON' : 'OFF'}</button>
                </div>
              ` : ''}

              ${ctrl.brokenToggle && circuit.bulbCount === 2 ? `
                <div class="bcl-ctrl-group">
                  <button type="button" class="bcl-seg-btn ${circuit.bulbBroken === 'B' ? 'active' : ''}" data-action="broken">
                    ${circuit.bulbBroken === 'B' ? '✂️ 電球B: 断線中' : '✂️ 電球Bを切るテスト'}
                  </button>
                </div>
              ` : ''}
            </div>

            ${isFree ? `
              <button type="button" class="bcl-btn-primary ${circuit.switchOn ? 'is-on' : ''}" data-action="toggle-power">
                ${circuit.switchOn ? '⚡ スイッチ ON中（切る）' : '⚡ スイッチ ONにする'}
              </button>
            ` : `
              <button type="button" class="bcl-btn-primary" data-action="run">
                ${ctrl.switches ? '✅ このスイッチ状態で判定！' : '⚡ スイッチ ON！（実験する）'}
              </button>
            `}
          </div>

          ${!isFree && testedOnce && lastFeedback ? `
            <div class="bcl-feedback ${stageCleared ? 'ok' : 'ng'}">
              <div>${lastFeedback}</div>
              ${stageCleared ? `
                <button type="button" class="bcl-btn-primary is-on" data-action="next">
                  ${stageIdx + 1 >= stageList.length ? '🏆 結果を見る (Enter)' : '▶ 次の実験へ (Enter)'}
                </button>
              ` : ''}
            </div>
          ` : ''}
        </div>
      `;

      // Canvas 即時描画
      const canvas = root.querySelector('[data-el="canvas"]');
      if (canvas) drawCircuitCanvas(canvas, circuit, sim, animPhase);

      const hintBtn = root.querySelector('[data-action="hint"]');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          hintOpen = !hintOpen;
          if (hintOpen) hintUsedThisStage = true;
          sound.play('click');
          render();
        });
      }
      root.querySelector('[data-action="quit"]').addEventListener('click', () => {
        screen = 'title';
        sound.play('click');
        render();
      });

      root.querySelectorAll('[data-batt-count]').forEach((b) => {
        b.addEventListener('click', () => {
          const nextMode = circuit.battMode === 'series-parallel' ? 'series' : circuit.battMode;
          updateCircuit({ battCount: Number(b.dataset.battCount), battMode: nextMode });
        });
      });
      root.querySelectorAll('[data-batt-mode]').forEach((b) => {
        b.addEventListener('click', () => updateCircuit({ battMode: b.dataset.battMode }));
      });
      root.querySelectorAll('[data-ev-pack]').forEach((b) => {
        const mode = b.dataset.evPack;
        b.addEventListener('click', () => {
          updateCircuit({ battCount: mode === 'series-parallel' ? 4 : 2, battMode: mode });
        });
      });
      root.querySelectorAll('[data-ev-pack-id]').forEach((b) => {
        b.addEventListener('click', () => updateCircuit({ evPackId: b.dataset.evPackId }));
      });
      root.querySelectorAll('[data-light-wiring]').forEach((b) => {
        b.addEventListener('click', () => updateCircuit({ lightWiring: b.dataset.lightWiring }));
      });
      root.querySelectorAll('[data-load-type]').forEach((b) => {
        const lt = b.dataset.loadType;
        b.addEventListener('click', () => {
          updateCircuit({
            loadType: lt,
            bulbCount: lt === 'motor' ? 1 : circuit.bulbCount,
            loadNameA: lt === 'motor' ? 'EVモーター' : '豆電球 A',
            bulbBroken: false,
          });
        });
      });
      root.querySelectorAll('[data-bulb-count]').forEach((b) => {
        b.addEventListener('click', () => updateCircuit({ bulbCount: Number(b.dataset.bulbCount), bulbBroken: false }));
      });
      root.querySelectorAll('[data-bulb-mode]').forEach((b) => {
        b.addEventListener('click', () => updateCircuit({ bulbMode: b.dataset.bulbMode }));
      });
      root.querySelectorAll('[data-material]').forEach((b) => {
        b.addEventListener('click', () => updateCircuit({ material: b.dataset.material }));
      });
      root.querySelectorAll('[data-sw]').forEach((b) => {
        const key = b.dataset.sw;
        b.addEventListener('click', () => updateCircuit({ [key]: !circuit[key] }));
      });

      const brokenBtn = root.querySelector('[data-action="broken"]');
      if (brokenBtn) {
        brokenBtn.addEventListener('click', () => {
          updateCircuit({ bulbBroken: circuit.bulbBroken === 'B' ? false : 'B' });
        });
      }
      const togglePowerBtn = root.querySelector('[data-action="toggle-power"]');
      if (togglePowerBtn) {
        togglePowerBtn.addEventListener('click', () => {
          circuit.switchOn = !circuit.switchOn;
          sound.play('click');
          render();
        });
      }
      const runBtn = root.querySelector('[data-action="run"]');
      if (runBtn) runBtn.addEventListener('click', runExperiment);
      const nextBtn = root.querySelector('[data-action="next"]');
      if (nextBtn) nextBtn.addEventListener('click', nextStage);
      return;
    }

    if (screen === 'result') {
      const course = COURSES.find((c) => c.id === courseId) || COURSES[0];
      const isNew = Boolean(resultMeta && resultMeta.isNewRecord && score > 0);

      root.innerHTML = `
        <div class="bcl-shell">
          <section class="bcl-card bcl-hero">
            <span class="bcl-badge">${course.emoji} ${course.name} クリア！</span>
            ${isNew ? '<span class="bcl-pill amber">🎉 今月の NEW RECORD!</span>' : ''}
            <h2 class="bcl-title">🏆 ${score.toLocaleString()} pts</h2>
            <p class="bcl-sub">
              クリア実験数：<b>${clearedCount} / ${stageList.length} 問</b>（今月ベスト：${Math.max(best, score).toLocaleString()} pts）<br>
              直列・並列のしくみがバッチリ体感できたね！自由実験モードでもいろいろ試してみよう。
            </p>
            <div class="bcl-hero-actions">
              <button type="button" class="bcl-btn-primary" data-action="retry">🔄 もういちど実験する</button>
              <button type="button" class="bcl-btn-secondary" data-action="free">🧪 自由実験モードへ</button>
              <button type="button" class="bcl-btn-secondary" data-action="courses">📚 コース選択</button>
              <button type="button" class="bcl-btn-secondary" data-action="share">📋 結果をコピー</button>
            </div>
            <div data-el="toast" style="font-size:12px;font-weight:800;color:#059669;min-height:16px;"></div>
          </section>
        </div>
      `;

      root.querySelector('[data-action="retry"]').addEventListener('click', () => startCourse(courseId));
      root.querySelector('[data-action="free"]').addEventListener('click', startFreeLab);
      root.querySelector('[data-action="courses"]').addEventListener('click', () => {
        screen = 'title';
        sound.play('click');
        render();
      });
      root.querySelector('[data-action="share"]').addEventListener('click', async () => {
        sound.play('click');
        const ok = await shareApi.copyResult({
          gameTitle: meta.title,
          scoreText: `${score.toLocaleString()} pts`,
          rank: clearedCount === stageList.length ? 'S' : 'A',
          extra: `${course.name} クリア ${clearedCount}/${stageList.length}問`,
        });
        const t = root.querySelector('[data-el="toast"]');
        if (t) t.textContent = ok ? '✅ 結果をコピーしました！' : '⚠️ コピーできませんでした';
      });
    }
  }

  function handleKeyDown(e) {
    if (destroyed || screen !== 'play') return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (stageCleared) nextStage();
      else runExperiment();
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  render();

  return {
    destroy() {
      destroyed = true;
      stopAnimLoop();
      window.removeEventListener('keydown', handleKeyDown);
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      container.innerHTML = '';
    },
  };
}
