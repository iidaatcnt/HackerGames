/**
 * HackerGames 学習・実用トレーニング
 * 『中学生の敬語ドリル（尊敬語・謙譲語・丁寧語）』
 *
 * 中学国語の定期テスト・高校入試はもちろん、先生や先輩との会話、
 * 職場体験や将来の社会生活でもそのまま役立つ「敬語の基礎」を
 * 4択ドリルでテンポよく身につける学習アプリ。
 * - 4コース構成（3分類の見分け / 基本の言い換え / 学校・部活・職場体験 / 総合ミックス）
 * - 1問15秒タイマー（回答・時間切れでタイマー停止、解説をじっくり読める設計）
 * - 「わからない（解説を見る）」ボタン＆「1分でわかる敬語まとめ（早見表）」搭載
 * - 100% Vanilla JS + Scoped CSS（プレフィックス kgd-）、外部依存ゼロ
 */

export const meta = {
  id: 'keigo-dojo',
  title: '中学生の敬語ドリル',
  subtitle: '尊敬語・謙譲語・丁寧語を4択でマスター！テスト・部活・職場体験で困らない敬語トレーニング',
  category: 'study',
  grade: ['jhs1', 'jhs2', 'jhs3'],
  playTime: 'short',
  tags: ['国語', '敬語', '中学生', 'テスト対策', 'マナー'],
  controls: 'タップ / 1〜4キー・Hヒント・Enter',
  accent: '#4f46e5',
  emoji: '🙇',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-keigo-dojo-styles';
const QUESTIONS_PER_RUN = 10;
const PER_QUESTION_SEC = 15;

const COURSES = [
  {
    id: 'type',
    emoji: '🏷️',
    name: '3分類の見分け（尊敬・謙譲・丁寧）',
    desc: '「だれの動作？」に注目して、尊敬語・謙譲語・丁寧語をパッと見分ける基礎トレ',
    badge: '入門〜基礎',
  },
  {
    id: 'convert',
    emoji: '🔄',
    name: '基本の言い換え（頻出ペア）',
    desc: '「言う→おっしゃる/申す」「見る→ご覧になる/拝見する」などテスト必出の変換！',
    badge: 'テスト必出',
  },
  {
    id: 'scene',
    emoji: '🏫',
    name: '学校・部活・職場体験の敬語',
    desc: '先生への質問、先輩への連絡、電話や来客対応で間違えやすいNG敬語を克服！',
    badge: '実践シーン',
  },
  {
    id: 'mix',
    emoji: '🏆',
    name: '総合ミックス（全10問）',
    desc: '見分け・言い換え・実践シーンからランダム出題！実力チェックにぴったり',
    badge: 'おすすめ',
  },
];

/**
 * 問題バンク（全42問：見分け14問 / 言い換え14問 / 実践シーン14問）
 * answer は常に choices[0] に入れ、出題時にシャッフルする
 */
const QUESTION_BANK = [
  // ========= コース1: 3分類の見分け（type） =========
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「先生がそう『おっしゃいました』。」',
    prompt: '『おっしゃいました』の「おっしゃる」は何語？',
    hint: '「言う」をしているのは先生（相手）だよ！相手の動作を高める敬語は？',
    choices: ['尊敬語', '謙譲語', '丁寧語', '敬語ではない'],
    explain: '「おっしゃる」は先生（相手）の「言う」を高める『尊敬語』です。（※「ます」は丁寧語）',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「私が部長に『申し上げました』。」',
    prompt: '『申し上げました』の「申し上げる」は何語？',
    hint: '「言う」をしているのは「私（自分）」だよ！自分の動作をへりくだる敬語は？',
    choices: ['謙譲語', '尊敬語', '丁寧語', '二重敬語'],
    explain: '「申し上げる」は自分の動作を下げて相手を高める『謙譲語』です。',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「明日は雨が降る『でしょう』。」',
    prompt: '『でしょう』は何語？',
    hint: '誰かの動作を高めたり下げたりせず、聞き手に丁寧に話す言葉だよ。',
    choices: ['丁寧語', '尊敬語', '謙譲語', '美化語'],
    explain: '「です・ます・でしょう」は聞き手に対して丁寧に表現する『丁寧語』です。',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「校長先生が体育館に『いらっしゃいました』。」',
    prompt: '『いらっしゃる』は何語？',
    hint: '体育館に来たのは「校長先生（相手）」だよ！',
    choices: ['尊敬語', '謙譲語', '丁寧語', '命令形'],
    explain: '「いらっしゃる」は「行く・来る・いる」の『尊敬語』で、相手の動作を高めます。',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「昨日、先生のお宅へ『うかがいました』。」',
    prompt: '『うかがう』は何語？',
    hint: '訪問したのは「自分」だよ！「行く・聞く」をへりくだって言う言葉は？',
    choices: ['謙譲語', '尊敬語', '丁寧語', '慣用句'],
    explain: '「うかがう」は「行く・訪ねる・聞く」の『謙譲語』です。',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「どうぞお菓子を『召し上がって』ください。」',
    prompt: '『召し上がる』は何語？',
    hint: '食べるのは相手だよ！',
    choices: ['尊敬語', '謙譲語', '丁寧語', '方言'],
    explain: '「召し上がる」は「食べる・飲む」の『尊敬語』です。',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「先生からいただいた本を『拝見しました』。」',
    prompt: '『拝見する』は何語？',
    hint: '本を見たのは「自分」だよ！',
    choices: ['謙譲語', '尊敬語', '丁寧語', '二重敬語'],
    explain: '「拝見する」は「見る」の『謙譲語』で、自分の見る動作をへりくだります。',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「お客さまが写真を『ご覧になりました』。」',
    prompt: '『ご覧になる』は何語？',
    hint: '写真を見たのは「お客さま（相手）」だよ！',
    choices: ['尊敬語', '謙譲語', '丁寧語', '謙遜語'],
    explain: '「ご覧になる」は「見る」の『尊敬語』です。',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「私がノートを『お持ちします』。」',
    prompt: '『お〜する（お持ちする）』の形は何語？',
    hint: 'ノートを持つのは「私（自分）」。「お＋動詞＋する」は自分の動作だよ！',
    choices: ['謙譲語', '尊敬語', '丁寧語', '誤った敬語'],
    explain: '「お（ご）〜する」は自分の動作をへりくだって相手を高める『謙譲語』の代表パターン！',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「先生が黒板に文字を『お書きになる』。」',
    prompt: '『お〜になる（お書きになる）』の形は何語？',
    hint: '文字を書くのは「先生（相手）」。「お＋動詞＋になる」は相手の動作だよ！',
    choices: ['尊敬語', '謙譲語', '丁寧語', '受け身'],
    explain: '「お（ご）〜になる」は相手の動作を高める『尊敬語』の代表パターン！',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「この『お菓子』はとてもおいしい『です』。」',
    prompt: '『お菓子』の「お」や『です』は何語？',
    hint: 'ものを上品に言ったり、文末を丁寧にしたりする言葉だよ。',
    choices: ['丁寧語', '尊敬語', '謙譲語', '可能動詞'],
    explain: '「です・ます」や言葉を上品にする「お（お菓子・お茶など）」は『丁寧語（美化語）』です。',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「先生、その件を『ご存じ』ですか。」',
    prompt: '『ご存じだ』は何語？',
    hint: '知っているかどうか聞いている相手は「先生」だよ！',
    choices: ['尊敬語', '謙譲語', '丁寧語', '過去形'],
    explain: '「ご存じだ」は「知っている」の『尊敬語』です。自分が知っているときは「存じている」と言います。',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「ただいま『まいります』ので、少々お待ちください。」',
    prompt: '『まいる』は何語？',
    hint: 'これから行くのは「自分」だよ！',
    choices: ['謙譲語', '尊敬語', '丁寧語', '尊敬＋謙譲'],
    explain: '「まいる」は「行く・来る」の『謙譲語』です。',
  },
  {
    course: 'type',
    tag: '敬語の種類',
    scene: '「先輩は週末に何を『なさいます』か。」',
    prompt: '『なさる』は何語？',
    hint: '週末に何かをするのは「先輩（相手）」だよ！',
    choices: ['尊敬語', '謙譲語', '丁寧語', '疑問詞'],
    explain: '「なさる」は「する」の『尊敬語』です。自分の「する」は「いたす（謙譲語）」になります。',
  },

  // ========= コース2: 基本の言い換え（convert） =========
  {
    course: 'convert',
    tag: '尊敬語への変換',
    scene: '「先生が『言う』」を尊敬語にすると？',
    prompt: '「言う」の尊敬語として正しいものを選ぼう！',
    hint: '「先生、さっき何て〇〇ましたか？」',
    choices: ['おっしゃる', '申す', '申し上げる', 'うかがう'],
    explain: '「言う」の尊敬語は『おっしゃる』です。「申す・申し上げる」は謙譲語なので先生には使いません！',
  },
  {
    course: 'convert',
    tag: '謙譲語への変換',
    scene: '「私が『言う』」を謙譲語にすると？',
    prompt: '「言う」の謙譲語として正しいものを選ぼう！',
    hint: '自己紹介で「田中と〇〇ます」と言うよね！',
    choices: ['申す', 'おっしゃる', 'なさる', 'いらっしゃる'],
    explain: '「言う」の謙譲語は『申す（申し上げる）』です。',
  },
  {
    course: 'convert',
    tag: '尊敬語への変換',
    scene: '「お客さまが『食べる・飲む』」を尊敬語にすると？',
    prompt: '「食べる・飲む」の尊敬語はどれ？',
    hint: '「どうぞ〇〇ください」とすすめる言葉だよ！',
    choices: ['召し上がる', 'いただく', '拝見する', 'うかがう'],
    explain: '「食べる・飲む」の尊敬語は『召し上がる』です。「いただく」は自分が食べるときの謙譲語！',
  },
  {
    course: 'convert',
    tag: '謙譲語への変換',
    scene: '「私が『食べる・飲む』」を謙譲語にすると？',
    prompt: '「食べる・飲む」の謙譲語はどれ？',
    hint: 'ごはんの前に手を合わせて言う言葉から考えよう！',
    choices: ['いただく', '召し上がる', 'ご覧になる', 'なさる'],
    explain: '「食べる・飲む・もらう」の謙譲語は『いただく』です。「いただきます」もここから来ています！',
  },
  {
    course: 'convert',
    tag: '尊敬語への変換',
    scene: '「先生が『見る』」を尊敬語にすると？',
    prompt: '「見る」の尊敬語はどれ？',
    hint: '「こちらを〇〇ください」と案内するときに使うよ！',
    choices: ['ご覧になる', '拝見する', 'お目にかかる', 'うかがう'],
    explain: '「見る」の尊敬語は『ご覧になる』です。「拝見する」は自分が見るときの謙譲語！',
  },
  {
    course: 'convert',
    tag: '謙譲語への変換',
    scene: '「私が先生の作品を『見る』」を謙譲語にすると？',
    prompt: '「見る」の謙譲語はどれ？',
    hint: '「拝（おが）んで見る」と書く漢字を思い出そう！',
    choices: ['拝見する', 'ご覧になる', 'おっしゃる', '召し上がる'],
    explain: '「見る」の謙譲語は『拝見する』です。',
  },
  {
    course: 'convert',
    tag: '尊敬語への変換',
    scene: '「先生が『行く・来る・いる』」を尊敬語にすると？',
    prompt: '「行く・来る・いる」の尊敬語はどれ？',
    hint: '「先生は職員室に〇〇ますか？」',
    choices: ['いらっしゃる', 'まいる', 'おる', 'うかがう'],
    explain: '「行く・来る・いる」の尊敬語はすべて『いらっしゃる』（または「おいでになる」）です！',
  },
  {
    course: 'convert',
    tag: '謙譲語への変換',
    scene: '「私が『行く・来る』」を謙譲語にすると？',
    prompt: '「行く・来る」の謙譲語はどれ？',
    hint: '「ただいま〇〇ます！」と返事するときに使うよ。',
    choices: ['まいる', 'いらっしゃる', 'なさる', 'くださる'],
    explain: '「行く・来る」の謙譲語は『まいる』（相手の場所を訪ねるときは『うかがう』）です。',
  },
  {
    course: 'convert',
    tag: '尊敬語への変換',
    scene: '「先輩が『する』」を尊敬語にすると？',
    prompt: '「する」の尊敬語はどれ？',
    hint: '「どう〇〇ますか？」と相手にたずねるときに使うよ！',
    choices: ['なさる', 'いたす', '申す', 'おる'],
    explain: '「する」の尊敬語は『なさる』です。「いたす」は自分がするときの謙譲語！',
  },
  {
    course: 'convert',
    tag: '謙譲語への変換',
    scene: '「私が『する』」を謙譲語にすると？',
    prompt: '「する」の謙譲語はどれ？',
    hint: '「私が担当〇〇ます！」と言うときの言葉だよ。',
    choices: ['いたす', 'なさる', 'いらっしゃる', 'くださる'],
    explain: '「する」の謙譲語は『いたす』です。',
  },
  {
    course: 'convert',
    tag: '謙譲語への変換',
    scene: '「私が先生に『会う』」を謙譲語にすると？',
    prompt: '「会う」の謙譲語はどれ？',
    hint: '「また〇〇できるのを楽しみにしています」',
    choices: ['お目にかかる', 'ご覧になる', '拝見する', 'うかがう'],
    explain: '「会う」の謙譲語は『お目にかかる』です。テストでも非常によく出ます！',
  },
  {
    course: 'convert',
    tag: '尊敬語への変換',
    scene: '「先生が私に本を『くれる』」を尊敬語にすると？',
    prompt: '「くれる」の尊敬語はどれ？',
    hint: '「先生がアドバイスを〇〇ました」',
    choices: ['くださる', 'さしあげる', 'いただく', 'いたす'],
    explain: '相手が自分に「くれる」の尊敬語は『くださる』です。自分が相手にあげるのは『さしあげる』！',
  },
  {
    course: 'convert',
    tag: '謙譲語への変換',
    scene: '「私が先生に手紙を『あげる』」を謙譲語にすると？',
    prompt: '「あげる」の謙譲語はどれ？',
    hint: '目上の人に渡すときの丁寧な言い方だよ。',
    choices: ['さしあげる', 'くださる', 'いただく', '召し上がる'],
    explain: '目上の人に「あげる」の謙譲語は『さしあげる』です。',
  },
  {
    course: 'convert',
    tag: '謙譲語への変換',
    scene: '「私が先生に質問を『聞く』」を謙譲語にすると？',
    prompt: '「聞く・たずねる」の謙譲語はどれ？',
    hint: '「ひとつ〇〇てもよろしいでしょうか？」',
    choices: ['うかがう', 'おっしゃる', 'ご覧になる', 'くださる'],
    explain: '「聞く・たずねる」の謙譲語は『うかがう』（または『拝聴する』）です。',
  },

  // ========= コース3: 学校・部活・職場体験の敬語（scene） =========
  {
    course: 'scene',
    tag: '先生への会話',
    scene: '職員室で担任の先生をさがしているとき',
    prompt: 'ほかの先生への聞き方として、いちばん正しいのは？',
    hint: '探しているのは「担任の先生（目上の人）」がいるかどうかだよ！',
    choices: [
      '「佐藤先生はいらっしゃいますか？」',
      '「佐藤先生はおられますか？」',
      '「佐藤先生はまいりますか？」',
      '「佐藤先生はおりますか？」',
    ],
    explain: '「いる」の尊敬語は『いらっしゃる』。「おる」は謙譲語・丁寧語なので、先生には「いらっしゃいますか」がベスト！',
  },
  {
    course: 'scene',
    tag: 'NG敬語の修正',
    scene: '×「校長先生がそう申されました。」',
    prompt: 'この文の誤りを正しく直したものはどれ？',
    hint: '「申す」は自分の動作に使う謙譲語！校長先生の「言う」は尊敬語にしよう。',
    choices: [
      '「校長先生がそうおっしゃいました。」',
      '「校長先生がそう申し上げました。」',
      '「校長先生がそうおっしゃられました。」',
      '「校長先生がそう申しました。」',
    ],
    explain: '校長先生の「言う」は尊敬語の『おっしゃいました』が正解。「おっしゃられました」は二重敬語なのでNG！',
  },
  {
    course: 'scene',
    tag: 'NG敬語の修正',
    scene: '×「先生、このプリントをご覧になられましたか？」',
    prompt: '二重敬語を直した正しい表現はどれ？',
    hint: '「ご覧になる」自体がもう尊敬語だよ！さらに「られる」を重ねないのがコツ。',
    choices: [
      '「先生、このプリントをご覧になりましたか？」',
      '「先生、このプリントを拝見しましたか？」',
      '「先生、このプリントを拝見されましたか？」',
      '「先生、このプリントをお見になりましたか？」',
    ],
    explain: '「ご覧になる＋られる」は二重敬語！『ご覧になりましたか』だけでバッチリ正しい尊敬語です。',
  },
  {
    course: 'scene',
    tag: '先生への質問',
    scene: '数学の先生にわからない問題を質問したいとき',
    prompt: 'いちばん自然な敬語表現はどれ？',
    hint: '質問をする（聞く）のは「自分」だよ！',
    choices: [
      '「先生、ひとつうかがってもよろしいでしょうか？」',
      '「先生、ひとつおっしゃってもいいですか？」',
      '「先生、ひとつ拝見してもいいですか？」',
      '「先生、ひとつ召し上がってもいいですか？」',
    ],
    explain: '自分が「聞く・たずねる」ときは謙譲語の『うかがう』を使うととてもスマートです！',
  },
  {
    course: 'scene',
    tag: '部活の先輩へ',
    scene: '部活の先輩に「明日、練習に来ますか？」と聞きたいとき',
    prompt: '正しい敬語はどれ？',
    hint: '来るのは「先輩（目上の人）」。「来る」の尊敬語を使おう！',
    choices: [
      '「先輩、明日は練習にいらっしゃいますか？」',
      '「先輩、明日は練習にまいりますか？」',
      '「先輩、明日は練習にうかがいますか？」',
      '「先輩、明日は練習におりますか？」',
    ],
    explain: '「来る」の尊敬語は『いらっしゃる』。「まいる・うかがう」は自分が動くときの謙譲語です！',
  },
  {
    course: 'scene',
    tag: '職場体験・来客',
    scene: '職場体験でお客さまにお茶を出すとき',
    prompt: 'お客さまへの声かけとして正しいのは？',
    hint: 'お茶を飲むのは「お客さま（相手）」だよ！',
    choices: [
      '「どうぞお召し上がりください。」',
      '「どうぞおいただきください。」',
      '「どうぞご拝見ください。」',
      '「どうぞお飲みいたしてください。」',
    ],
    explain: '相手が飲む・食べるときは尊敬語の『お召し上がりください』が正解です！',
  },
  {
    course: 'scene',
    tag: '職場体験・案内',
    scene: '職場体験でお客さまにパンフレットを見せるとき',
    prompt: '正しい案内はどれ？',
    hint: 'パンフレットを見るのは「お客さま（相手）」だよ！',
    choices: [
      '「こちらのパンフレットをご覧ください。」',
      '「こちらのパンフレットを拝見してください。」',
      '「こちらのパンフレットをお見ください。」',
      '「こちらのパンフレットをご存じください。」',
    ],
    explain: '相手が見るときは尊敬語の『ご覧ください』。「拝見する」は自分が見るときの言葉なので相手には使いません！',
  },
  {
    course: 'scene',
    tag: 'NG敬語の修正',
    scene: '×「先生、私が黒板を消しますから、どうぞ座っていただいてください。」',
    prompt: '「座ってください」の正しい尊敬語はどれ？',
    hint: '「お＋座り＋ください」の形を思い出そう！',
    choices: [
      '「どうぞお座りください。」',
      '「どうぞ座っていただいてください。」',
      '「どうぞお座りいたします。」',
      '「どうぞお座り申してください。」',
    ],
    explain: '相手にすすめる表現は『お座りください（おかけください）』がスッキリ正しい敬語です。',
  },
  {
    course: 'scene',
    tag: 'テスト頻出',
    scene: '先生に「私がその本を読みました」と丁寧に伝えたいとき',
    prompt: '自分が「読んだ」の謙譲語表現はどれ？',
    hint: '「拝見する」は見る・読むのどちらにも使える便利な謙譲語だよ！',
    choices: [
      '「その本を拝見いたしました。」',
      '「その本をご覧になりました。」',
      '「その本をお読みになりました。」',
      '「その本をご存じいたしました。」',
    ],
    explain: '「ご覧になる」「お読みになる」は相手の動作（尊敬語）。自分の動作は『拝見いたしました』が正解！',
  },
  {
    course: 'scene',
    tag: '電話のマナー',
    scene: '職場体験でかかってきた電話に出て、自分の名前を名乗るとき',
    prompt: '正しい名乗り方はどれ？',
    hint: '「言う」の謙譲語を使って名乗るよ！',
    choices: [
      '「わたくし、職場体験の田中と申します。」',
      '「わたくし、職場体験の田中とおっしゃいます。」',
      '「わたくし、職場体験の田中と召し上がります。」',
      '「わたくし、職場体験の田中とご覧になります。」',
    ],
    explain: '自分の名前を名乗るときは謙譲語の『〜と申します』が定番です。',
  },
  {
    course: 'scene',
    tag: '家族の呼び方',
    scene: '学校の先生に、自分の母親のことを話すとき',
    prompt: '改まった場での正しい呼び方はどれ？',
    hint: '目上の人に「身内（自分の家族）」のことを話すときはへりくだって言うよ！',
    choices: [
      '「母がよろしくと申しておりました。」',
      '「お母さんがよろしくとおっしゃっていました。」',
      '「お母さまがよろしくと申しておりました。」',
      '「母がよろしくとおっしゃっていました。」',
    ],
    explain: '先生など目上の人に自分の親のことを話すときは、身内には尊敬語を使わず『母が〜申しておりました』と言います！',
  },
  {
    course: 'scene',
    tag: '相手への返事',
    scene: '先生から「このプリントをクラスに配ってくれる？」と頼まれたとき',
    prompt: 'いちばん丁寧で正しい返事はどれ？',
    hint: '「わかりました」の丁寧な敬語表現を選ぼう！',
    choices: [
      '「承知いたしました。すぐ配ります。」',
      '「了解っす！すぐ配ります。」',
      '「ご苦労さまです。すぐ配ります。」',
      '「なるほどですね。すぐ配ります。」',
    ],
    explain: '目上の人から指示を受けたときは『承知いたしました（かしこまりました）』が正解。「ご苦労さま」は目上から目下への言葉なのでNG！',
  },
  {
    course: 'scene',
    tag: 'お礼の言葉',
    scene: '部活の顧問の先生に練習を見てもらったあとのお礼',
    prompt: '先生にかける言葉として正しいのはどれ？',
    hint: '「ご苦労さま」は目上の人には使わないよ！',
    choices: [
      '「今日もご指導ありがとうございました。」',
      '「今日もご苦労さまでした。」',
      '「今日もたいへんよくできました。」',
      '「今日も拝見してくれてありがとう。」',
    ],
    explain: '目上の人には「ご苦労さま」ではなく、『ありがとうございました』や『お疲れさまでした』を使うのがマナーです！',
  },
  {
    course: 'scene',
    tag: 'おみやげをもらったとき',
    scene: '先生からもらったお菓子を食べるとき',
    prompt: '正しい表現はどれ？',
    hint: '食べるのは「自分」だよ！',
    choices: [
      '「ありがとうございます。おいしくいただきます。」',
      '「ありがとうございます。おいしく召し上がります。」',
      '「ありがとうございます。おいしくさしあげます。」',
      '「ありがとうございます。おいしくなさいます。」',
    ],
    explain: '自分が食べるときは謙譲語の『いただきます』。「召し上がります」は相手の食べる動作なので自分には使いません！',
  },
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateQuestionSet(courseId) {
  const pool = courseId === 'mix'
    ? QUESTION_BANK
    : QUESTION_BANK.filter((q) => q.course === courseId);
  const picked = shuffle(pool).slice(0, QUESTIONS_PER_RUN);
  return picked.map((q) => {
    const correctLabel = q.choices[0];
    const choices = shuffle(
      q.choices.map((label) => ({ label, isCorrect: label === correctLabel }))
    );
    return { ...q, choices };
  });
}

function getRank(correct, total) {
  const rate = total > 0 ? correct / total : 0;
  if (rate >= 0.95) return { grade: 'S', label: '敬語マスター！完璧な使いこなし', color: '#4f46e5', bg: '#e0e7ff' };
  if (rate >= 0.8) return { grade: 'A', label: 'テストも実践もバッチリ！', color: '#059669', bg: '#d1fae5' };
  if (rate >= 0.6) return { grade: 'B', label: 'いい調子！あと一歩で完璧', color: '#d97706', bg: '#fef3c7' };
  return { grade: 'C', label: '基本まとめを見て再挑戦しよう！', color: '#dc2626', bg: '#fee2e2' };
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .kgd-root {
      width: 100%;
      height: 100%;
      min-height: 100%;
      overflow-y: auto;
      background: linear-gradient(155deg, #eef2ff 0%, #f8fafc 50%, #fdf2f8 100%);
      color: #0f172a;
      font-family: system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif;
      padding: 14px 14px 24px;
      box-sizing: border-box;
    }
    .kgd-shell {
      max-width: 760px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }
    .kgd-card {
      background: #ffffff;
      border: 2px solid #c7d2fe;
      border-radius: 18px;
      box-shadow: 0 8px 22px rgba(79, 70, 229, 0.08);
      padding: 16px 18px;
    }
    .kgd-hero {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      padding: 20px 18px;
    }
    .kgd-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      background: #eef2ff;
      border: 1.5px solid #a5b4fc;
      color: #3730a3;
      font-size: 12px;
      font-weight: 800;
    }
    .kgd-title {
      margin: 0;
      font-size: clamp(20px, 3.6vw, 27px);
      font-weight: 900;
      color: #0f172a;
      letter-spacing: -0.02em;
    }
    .kgd-sub {
      margin: 0;
      font-size: 13.5px;
      color: #475569;
      line-height: 1.55;
      max-width: 580px;
    }
    .kgd-course-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
      margin-top: 2px;
    }
    .kgd-course-btn {
      text-align: left;
      background: #fafaff;
      border: 2px solid #c7d2fe;
      border-radius: 14px;
      padding: 12px 14px;
      cursor: pointer;
      transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .kgd-course-btn:hover {
      transform: translateY(-2px);
      border-color: #4f46e5;
      box-shadow: 0 6px 14px rgba(79, 70, 229, 0.14);
    }
    .kgd-course-btn.is-mix {
      background: linear-gradient(135deg, #eef2ff 0%, #fce7f3 100%);
      border-color: #818cf8;
    }
    .kgd-course-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .kgd-course-name {
      font-size: 14px;
      font-weight: 900;
      color: #0f172a;
    }
    .kgd-course-tag {
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 999px;
      background: #e0e7ff;
      color: #3730a3;
      white-space: nowrap;
    }
    .kgd-course-desc {
      font-size: 12px;
      color: #475569;
      line-height: 1.4;
    }
    .kgd-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      background: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 14px;
      padding: 8px 12px;
    }
    .kgd-pills {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .kgd-pill {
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
    .kgd-pill.indigo { background: #e0e7ff; color: #3730a3; }
    .kgd-pill.blue { background: #e0f2fe; color: #0369a1; }
    .kgd-pill.red { background: #fee2e2; color: #b91c1c; }
    .kgd-pill.amber { background: #fef3c7; color: #b45309; }
    .kgd-pill.green { background: #d1fae5; color: #047857; }
    .kgd-mini-btn {
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 10px;
      padding: 5px 10px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }
    .kgd-mini-btn:hover { background: #f8fafc; border-color: #94a3b8; }
    .kgd-mini-btn.active { background: #fef3c7; border-color: #f59e0b; color: #92400e; }

    .kgd-timer-track {
      width: 100%;
      height: 7px;
      background: #e2e8f0;
      border-radius: 999px;
      overflow: hidden;
    }
    .kgd-timer-bar {
      height: 100%;
      background: linear-gradient(90deg, #4f46e5, #818cf8);
      border-radius: 999px;
      transition: width 0.08s linear;
    }
    .kgd-timer-bar.low {
      background: linear-gradient(90deg, #dc2626, #f97316);
    }

    .kgd-q-card {
      display: flex;
      flex-direction: column;
      gap: 11px;
    }
    .kgd-q-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .kgd-q-tag {
      font-size: 12px;
      font-weight: 900;
      padding: 3px 10px;
      border-radius: 999px;
      background: #e0e7ff;
      color: #3730a3;
    }
    .kgd-q-num {
      font-size: 12px;
      font-weight: 800;
      color: #64748b;
    }
    .kgd-scene-box {
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-left: 5px solid #4f46e5;
      border-radius: 12px;
      padding: 12px 14px;
      font-size: 16px;
      font-weight: 900;
      color: #0f172a;
      line-height: 1.5;
    }
    .kgd-prompt {
      margin: 0;
      font-size: 15px;
      font-weight: 800;
      color: #1e293b;
    }
    .kgd-hint-box {
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      border-radius: 10px;
      padding: 8px 12px;
      font-size: 12.5px;
      font-weight: 700;
      color: #92400e;
    }
    .kgd-choices {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
    }
    .kgd-choices.is-long {
      grid-template-columns: 1fr;
    }
    .kgd-choice {
      display: flex;
      align-items: center;
      gap: 10px;
      text-align: left;
      background: #ffffff;
      border: 2px solid #cbd5e1;
      border-radius: 13px;
      padding: 11px 13px;
      font-size: 14.5px;
      font-weight: 800;
      color: #0f172a;
      cursor: pointer;
      transition: transform 0.1s ease, border-color 0.1s ease, background 0.1s ease;
    }
    .kgd-choice:hover:not(:disabled) {
      border-color: #4f46e5;
      background: #eef2ff;
      transform: translateY(-1px);
    }
    .kgd-choice:disabled { cursor: default; }
    .kgd-choice-num {
      flex-shrink: 0;
      width: 24px;
      height: 24px;
      border-radius: 8px;
      background: #f1f5f9;
      color: #475569;
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 900;
    }
    .kgd-choice.is-correct {
      background: #ecfdf5;
      border-color: #10b981;
      color: #065f46;
    }
    .kgd-choice.is-correct .kgd-choice-num { background: #10b981; color: #ffffff; }
    .kgd-choice.is-wrong {
      background: #fef2f2;
      border-color: #ef4444;
      color: #991b1b;
    }
    .kgd-choice.is-wrong .kgd-choice-num { background: #ef4444; color: #ffffff; }

    .kgd-q-footer {
      display: flex;
      justify-content: flex-end;
    }
    .kgd-feedback {
      border-radius: 13px;
      padding: 11px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 13.5px;
      font-weight: 800;
      line-height: 1.55;
    }
    .kgd-feedback.ok { background: #ecfdf5; border: 2px solid #34d399; color: #065f46; }
    .kgd-feedback.ng { background: #fef2f2; border: 2px solid #fca5a5; color: #991b1b; }

    .kgd-btn-primary {
      border: none;
      background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
      color: #ffffff;
      border-radius: 12px;
      padding: 9px 16px;
      font-size: 13.5px;
      font-weight: 900;
      cursor: pointer;
      white-space: nowrap;
      box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
    }
    .kgd-btn-primary:hover { filter: brightness(1.06); }
    .kgd-btn-secondary {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      border-radius: 12px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
    }
    .kgd-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }

    .kgd-guide-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 9px;
      text-align: left;
    }
    .kgd-guide-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 12px;
      line-height: 1.5;
    }
    .kgd-guide-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12.5px;
      margin-top: 4px;
    }
    .kgd-guide-table th,
    .kgd-guide-table td {
      border: 1px solid #cbd5e1;
      padding: 6px 8px;
      text-align: center;
    }
    .kgd-guide-table th {
      background: #eef2ff;
      color: #3730a3;
      font-weight: 900;
    }

    .kgd-rank-badge {
      width: 68px;
      height: 68px;
      border-radius: 18px;
      display: grid;
      place-items: center;
      font-size: 36px;
      font-weight: 900;
      border: 3px solid currentColor;
    }
    .kgd-result-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }
    .kgd-stat-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 9px 10px;
      text-align: center;
    }
    .kgd-stat-k { font-size: 11px; font-weight: 800; color: #64748b; }
    .kgd-stat-v { font-size: 17px; font-weight: 900; color: #0f172a; margin-top: 2px; }

    .kgd-review-list {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
    }
    .kgd-review-item {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 12.5px;
      line-height: 1.5;
    }

    @media (max-width: 620px) {
      .kgd-course-grid,
      .kgd-choices,
      .kgd-guide-grid {
        grid-template-columns: 1fr;
      }
      .kgd-scene-box { font-size: 14.5px; }
    }
  `;
  document.head.appendChild(style);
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

  let screen = 'title'; // 'title' | 'guide' | 'play' | 'result'
  let courseId = 'mix';
  let questions = [];
  let qIndex = 0;
  let score = 0;
  let combo = 0;
  let correctCount = 0;
  let answered = false;
  let selectedIdx = -1;
  let statusFlag = ''; // '' | 'ok' | 'wrong' | 'timeout' | 'skip'
  let hintOpen = false;
  let wrongLog = [];
  let timeLeft = PER_QUESTION_SEC;
  let timerId = null;
  let destroyed = false;

  const root = document.createElement('div');
  root.className = 'kgd-root';
  container.innerHTML = '';
  container.appendChild(root);

  function clearTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startQuestionTimer() {
    clearTimer();
    timeLeft = PER_QUESTION_SEC;
    const startedAt = performance.now();
    timerId = setInterval(() => {
      if (destroyed || screen !== 'play' || answered) return;
      const elapsed = (performance.now() - startedAt) / 1000;
      timeLeft = Math.max(0, PER_QUESTION_SEC - elapsed);
      const $t = root.querySelector('[data-el="time"]');
      const $bar = root.querySelector('[data-el="tbar"]');
      if ($t) {
        $t.textContent = `⏱️ ${Math.ceil(timeLeft)}s`;
        $t.classList.toggle('red', timeLeft <= 5);
        $t.classList.toggle('blue', timeLeft > 5);
      }
      if ($bar) {
        $bar.style.width = `${(timeLeft / PER_QUESTION_SEC) * 100}%`;
        $bar.classList.toggle('low', timeLeft <= 5);
      }
      if (timeLeft <= 0) {
        triggerReveal('timeout');
      }
    }, 80);
  }

  function startCourse(id) {
    clearTimer();
    courseId = id;
    questions = generateQuestionSet(id);
    qIndex = 0;
    score = 0;
    combo = 0;
    correctCount = 0;
    answered = false;
    selectedIdx = -1;
    statusFlag = '';
    hintOpen = false;
    wrongLog = [];
    screen = 'play';
    sound.play('click');
    render();
    startQuestionTimer();
  }

  function triggerReveal(reason) {
    if (destroyed || screen !== 'play' || answered) return;
    clearTimer();
    answered = true;
    statusFlag = reason; // 'timeout' | 'skip'
    combo = 0;
    const q = questions[qIndex];
    if (q) {
      const correctChoice = q.choices.find((c) => c.isCorrect);
      wrongLog.push({
        tag: q.tag,
        scene: q.scene,
        correctLabel: correctChoice ? correctChoice.label : '',
        explain: q.explain,
      });
    }
    sound.play(reason === 'timeout' ? 'wrong' : 'drop');
    render();
  }

  function handleAnswer(idx) {
    if (screen !== 'play' || answered) return;
    const q = questions[qIndex];
    if (!q || !q.choices[idx]) return;

    clearTimer();
    answered = true;
    selectedIdx = idx;
    const isOk = Boolean(q.choices[idx].isCorrect);

    if (isOk) {
      statusFlag = 'ok';
      correctCount += 1;
      combo += 1;
      score += hintOpen ? 80 : 100;
      sound.play(combo >= 3 ? 'powerup' : 'correct');
    } else {
      statusFlag = 'wrong';
      combo = 0;
      sound.play('wrong');
      const correctChoice = q.choices.find((c) => c.isCorrect);
      wrongLog.push({
        tag: q.tag,
        scene: q.scene,
        correctLabel: correctChoice ? correctChoice.label : '',
        explain: q.explain,
      });
    }
    render();
  }

  function nextQuestion() {
    if (screen !== 'play') return;
    clearTimer();
    if (qIndex + 1 >= questions.length) {
      screen = 'result';
      const res = scoreApi.submit(meta.id, score);
      const rank = getRank(correctCount, questions.length);
      sound.play(res.isNewRecord || rank.grade === 'S' || rank.grade === 'A' ? 'fanfare' : 'win');
      render(res);
      return;
    }
    qIndex += 1;
    answered = false;
    selectedIdx = -1;
    statusFlag = '';
    hintOpen = false;
    sound.play('click');
    render();
    startQuestionTimer();
  }

  function render(resultMeta = null) {
    if (destroyed) return;
    const best = scoreApi.getBest(meta.id) || 0;
    const season = scoreApi.getSeasonInfo().label || '今月';

    if (screen === 'title') {
      root.innerHTML = `
        <div class="kgd-shell">
          <section class="kgd-card kgd-hero">
            <span class="kgd-badge">🙇 中学国語テスト・部活・職場体験にすぐ役立つ！</span>
            <h1 class="kgd-title">中学生の敬語ドリル</h1>
            <p class="kgd-sub">
              「尊敬語・謙譲語・丁寧語」の違いから、先生や先輩との正しい会話まで4択でしっかり練習！<br>
              1問15秒・回答後はタイマーが止まるので、解説をじっくり読んで身につけよう。
            </p>

            <div class="kgd-course-grid">
              ${COURSES.map((c) => `
                <button type="button" class="kgd-course-btn ${c.id === 'mix' ? 'is-mix' : ''}" data-course="${c.id}">
                  <div class="kgd-course-top">
                    <span class="kgd-course-name">${c.emoji} ${c.name}</span>
                    <span class="kgd-course-tag">${c.badge}</span>
                  </div>
                  <div class="kgd-course-desc">${c.desc}</div>
                </button>
              `).join('')}
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:2px;">
              <button type="button" class="kgd-btn-secondary" data-action="guide">📖 1分でわかる敬語まとめ（早見表）</button>
            </div>

            <div style="font-size:12px;font-weight:800;color:#64748b;">
              🏆 ${season}ベスト：${best.toLocaleString()} pts ／ 1〜4キーで回答・Hでヒント・Enterで次へ
            </div>
          </section>
        </div>
      `;

      root.querySelectorAll('[data-course]').forEach((btn) => {
        btn.addEventListener('click', () => startCourse(btn.dataset.course));
      });
      root.querySelector('[data-action="guide"]').addEventListener('click', () => {
        screen = 'guide';
        sound.play('click');
        render();
      });
      return;
    }

    if (screen === 'guide') {
      root.innerHTML = `
        <div class="kgd-shell">
          <section class="kgd-card kgd-hero">
            <span class="kgd-badge">📖 テスト直前でも1分で復習！</span>
            <h2 class="kgd-title">敬語の基本まとめ＆頻出早見表</h2>

            <div class="kgd-guide-grid">
              <div class="kgd-guide-box">
                <div style="font-weight:900;color:#4f46e5;margin-bottom:3px;">👑 尊敬語（相手を高める）</div>
                <b>相手の動作</b>に使う！<br>
                例：先生が<b>おっしゃる</b>／<b>お〜になる</b>
              </div>
              <div class="kgd-guide-box">
                <div style="font-weight:900;color:#059669;margin-bottom:3px;">🙇 謙譲語（自分をへりくだる）</div>
                <b>自分の動作</b>に使う！<br>
                例：私が<b>申し上げる</b>／<b>お〜する</b>
              </div>
              <div class="kgd-guide-box">
                <div style="font-weight:900;color:#d97706;margin-bottom:3px;">✨ 丁寧語（聞き手に丁寧に）</div>
                文末や言葉づかいを丁寧に！<br>
                例：〜<b>です・ます</b>／<b>お</b>菓子・<b>ご</b>飯
              </div>
            </div>

            <table class="kgd-guide-table">
              <thead>
                <tr><th>もとの言葉</th><th>尊敬語（相手の動作）</th><th>謙譲語（自分の動作）</th></tr>
              </thead>
              <tbody>
                <tr><td>言う</td><td>おっしゃる</td><td>申す・申し上げる</td></tr>
                <tr><td>行く・来る</td><td>いらっしゃる</td><td>まいる・うかがう</td></tr>
                <tr><td>いる</td><td>いらっしゃる</td><td>おる</td></tr>
                <tr><td>食べる・飲む</td><td>召し上がる</td><td>いただく</td></tr>
                <tr><td>見る</td><td>ご覧になる</td><td>拝見する</td></tr>
                <tr><td>する</td><td>なさる</td><td>いたす</td></tr>
                <tr><td>知っている</td><td>ご存じだ</td><td>存じている</td></tr>
                <tr><td>会う／聞く</td><td>お会いになる／お聞きになる</td><td>お目にかかる／うかがう</td></tr>
              </tbody>
            </table>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
              <button type="button" class="kgd-btn-primary" data-action="start-mix">🏆 総合ミックスに挑戦！</button>
              <button type="button" class="kgd-btn-secondary" data-action="back">← タイトルに戻る</button>
            </div>
          </section>
        </div>
      `;
      root.querySelector('[data-action="start-mix"]').addEventListener('click', () => startCourse('mix'));
      root.querySelector('[data-action="back"]').addEventListener('click', () => {
        screen = 'title';
        sound.play('click');
        render();
      });
      return;
    }

    if (screen === 'play') {
      const q = questions[qIndex];
      const course = COURSES.find((c) => c.id === courseId) || COURSES[3];
      const isLongChoices = q.choices.some((c) => c.label.length >= 13);

      const statusHeading =
        statusFlag === 'ok' ? '⭕ 正解！' :
        statusFlag === 'timeout' ? '⏱️ 時間切れ！' :
        statusFlag === 'skip' ? '📖 解説を確認しよう！' :
        '❌ おしい！';

      root.innerHTML = `
        <div class="kgd-shell">
          <div class="kgd-topbar">
            <div class="kgd-pills">
              <span class="kgd-pill indigo">${course.emoji} ${course.name}</span>
              <span class="kgd-pill">Q.${qIndex + 1} / ${questions.length}</span>
              <span class="kgd-pill ${timeLeft <= 5 ? 'red' : 'blue'}" data-el="time">⏱️ ${Math.ceil(timeLeft)}s</span>
              <span class="kgd-pill amber">⚡ ${score} pts</span>
              ${combo >= 2 ? `<span class="kgd-pill green">🔥 ${combo}連続</span>` : ''}
            </div>
            <div class="kgd-pills">
              <button type="button" class="kgd-mini-btn ${hintOpen ? 'active' : ''}" data-action="hint">💡 ヒント (H)</button>
              <button type="button" class="kgd-mini-btn" data-action="quit">コース選択</button>
            </div>
          </div>

          <div class="kgd-timer-track">
            <div class="kgd-timer-bar ${timeLeft <= 5 ? 'low' : ''}" data-el="tbar" style="width:${(timeLeft / PER_QUESTION_SEC) * 100}%"></div>
          </div>

          <section class="kgd-card kgd-q-card">
            <div class="kgd-q-meta">
              <span class="kgd-q-tag">${q.tag}</span>
              <span class="kgd-q-num">正解数 ${correctCount} / ${qIndex + (answered ? 1 : 0)}</span>
            </div>

            <div class="kgd-scene-box">${q.scene}</div>
            <p class="kgd-prompt">${q.prompt}</p>

            ${hintOpen ? `<div class="kgd-hint-box">💡 ${q.hint}</div>` : ''}

            <div class="kgd-choices ${isLongChoices ? 'is-long' : ''}">
              ${q.choices.map((c, idx) => {
                let cls = 'kgd-choice';
                if (answered) {
                  if (c.isCorrect) cls += ' is-correct';
                  else if (statusFlag === 'wrong' && idx === selectedIdx) cls += ' is-wrong';
                }
                return `
                  <button type="button" class="${cls}" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                    <span class="kgd-choice-num">${idx + 1}</span>
                    <span>${c.label}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${!answered ? `
              <div class="kgd-q-footer">
                <button type="button" class="kgd-mini-btn" data-action="skip">わからない（答えと解説を見る）</button>
              </div>
            ` : `
              <div class="kgd-feedback ${statusFlag === 'ok' ? 'ok' : 'ng'}">
                <div style="flex:1;min-width:200px;">
                  <div>${statusHeading} ${q.explain}</div>
                </div>
                <button type="button" class="kgd-btn-primary" data-action="next">
                  ${qIndex + 1 >= questions.length ? '🏆 結果を見る (Enter)' : '▶ 次の問題へ (Enter)'}
                </button>
              </div>
            `}
          </section>
        </div>
      `;

      root.querySelector('[data-action="hint"]').addEventListener('click', () => {
        if (answered) return;
        hintOpen = !hintOpen;
        sound.play('click');
        render();
      });
      root.querySelector('[data-action="quit"]').addEventListener('click', () => {
        clearTimer();
        screen = 'title';
        sound.play('click');
        render();
      });
      root.querySelectorAll('[data-idx]').forEach((btn) => {
        btn.addEventListener('click', () => handleAnswer(Number(btn.dataset.idx)));
      });
      const skipBtn = root.querySelector('[data-action="skip"]');
      if (skipBtn) skipBtn.addEventListener('click', () => triggerReveal('skip'));
      const nextBtn = root.querySelector('[data-action="next"]');
      if (nextBtn) nextBtn.addEventListener('click', nextQuestion);
      return;
    }

    if (screen === 'result') {
      const total = questions.length;
      const acc = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const rank = getRank(correctCount, total);
      const course = COURSES.find((c) => c.id === courseId) || COURSES[3];
      const isNew = Boolean(resultMeta && resultMeta.isNewRecord && score > 0);

      root.innerHTML = `
        <div class="kgd-shell">
          <section class="kgd-card kgd-hero">
            <span class="kgd-badge">${course.emoji} ${course.name} 完了！</span>
            ${isNew ? '<span class="kgd-pill amber">🎉 今月の NEW RECORD!</span>' : ''}
            <div class="kgd-rank-badge" style="color:${rank.color};background:${rank.bg};">${rank.grade}</div>
            <div style="font-size:14px;font-weight:900;color:${rank.color};">${rank.label}</div>
            <h2 class="kgd-title">${score.toLocaleString()} pts</h2>

            <div class="kgd-result-grid">
              <div class="kgd-stat-box">
                <div class="kgd-stat-k">正答率</div>
                <div class="kgd-stat-v">${acc}%</div>
              </div>
              <div class="kgd-stat-box">
                <div class="kgd-stat-k">正解数</div>
                <div class="kgd-stat-v">${correctCount} / ${total}</div>
              </div>
              <div class="kgd-stat-box">
                <div class="kgd-stat-k">今月ベスト</div>
                <div class="kgd-stat-v">${Math.max(best, score).toLocaleString()}</div>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
              <button type="button" class="kgd-btn-primary" data-action="retry">🔄 もう1セット練習（新問題）</button>
              <button type="button" class="kgd-btn-secondary" data-action="guide">📖 敬語早見表を見る</button>
              <button type="button" class="kgd-btn-secondary" data-action="courses">📚 コース選択</button>
              <button type="button" class="kgd-btn-secondary" data-action="share">📋 結果をコピー</button>
            </div>
            <div data-el="toast" style="font-size:12px;font-weight:800;color:#059669;min-height:16px;"></div>

            ${wrongLog.length > 0 ? `
              <div style="width:100%;text-align:left;font-weight:900;font-size:13.5px;margin-top:4px;">
                📝 まちがえた・確認した問題の復習（${wrongLog.length}問）
              </div>
              <div class="kgd-review-list">
                ${wrongLog.map((w) => `
                  <div class="kgd-review-item">
                    <div style="font-weight:900;color:#4f46e5;">[${w.tag}] 正解：${w.correctLabel}</div>
                    <div style="color:#334155;margin-top:2px;">${w.scene}</div>
                    <div style="color:#059669;font-weight:800;margin-top:3px;">💡 ${w.explain}</div>
                  </div>
                `).join('')}
              </div>
            ` : '<div style="font-weight:900;color:#059669;font-size:14px;">✨ 全問正解パーフェクト！敬語マスター認定です！</div>'}
          </section>
        </div>
      `;

      root.querySelector('[data-action="retry"]').addEventListener('click', () => startCourse(courseId));
      root.querySelector('[data-action="guide"]').addEventListener('click', () => {
        screen = 'guide';
        sound.play('click');
        render();
      });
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
          rank: rank.grade,
          extra: `${course.name} 正解 ${correctCount}/${total}問（正答率${acc}%）`,
        });
        const t = root.querySelector('[data-el="toast"]');
        if (t) t.textContent = ok ? '✅ 結果をコピーしました！' : '⚠️ コピーできませんでした';
      });
    }
  }

  function handleKeyDown(e) {
    if (destroyed || screen !== 'play') return;
    if (!answered && e.key >= '1' && e.key <= '4') {
      e.preventDefault();
      handleAnswer(Number(e.key) - 1);
    } else if (answered && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      nextQuestion();
    } else if (!answered && (e.key === 'h' || e.key === 'H')) {
      e.preventDefault();
      hintOpen = !hintOpen;
      sound.play('click');
      render();
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  render();

  return {
    destroy() {
      destroyed = true;
      clearTimer();
      window.removeEventListener('keydown', handleKeyDown);
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      container.innerHTML = '';
    },
  };
}
