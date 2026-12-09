/**
 * HackerGames 学習・実用トレーニング
 * 『中学生の敬語ドリル（電話編）』
 *
 * 自宅の電話の受け答え、学校・部活・先生への連絡、お店や職場体験の電話など、
 * リアルな「電話の状況」を読んで適切なフレーズを4択で選ぶ実践敬語トレーニング。
 * - すべて「状況説明 → 適切なひと言を選ぶ」形式（全36問・1セット10問ランダム出題）
 * - 1問15秒固定タイマー（回答・時間切れでタイマー停止、解説をじっくり読める設計）
 * - 「わからない（答えと解説を見る）」ボタン＆「1分でわかる電話敬語まとめ」搭載
 * - 100% Vanilla JS + Scoped CSS（プレフィックス kgd-）、外部依存ゼロ
 */

export const meta = {
  id: 'keigo-dojo',
  title: '中学生の敬語ドリル（電話編）',
  subtitle: '自宅の電話・先生への連絡・お店や職場体験まで！状況に合わせて正しい電話フレーズを選ぶ生活マナードリル',
  category: 'study',
  grade: ['jhs1', 'jhs2', 'jhs3'],
  playTime: 'short',
  tags: ['生活マナー', '敬語', '電話対応', '家庭教育', '中学生'],
  controls: 'タップ / 1〜4キー・Hヒント・Enter',
  accent: '#4f46e5',
  emoji: '📞',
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
    id: 'home',
    emoji: '🏠',
    name: '自宅の電話（いろんな状況編）',
    desc: 'お風呂・トイレ・留守・旅行・入院・酔って爆睡まで！家の電話の受け答え全25問',
    badge: 'まずはコレ',
  },
  {
    id: 'security',
    emoji: '🛡️',
    name: '【上級編】防犯＆セールス撃退',
    desc: '折り返し約束しない・個人情報を守る・マシンガントーク営業の切り方など留守番の鉄則！',
    badge: '防犯・上級',
  },
  {
    id: 'school',
    emoji: '🏫',
    name: '学校・先生・部活へかける',
    desc: '欠席連絡、先生への質問、友達の家の親への挨拶など学校まわりの電話マナー',
    badge: '身近な実践',
  },
  {
    id: 'shop',
    emoji: '🏪',
    name: 'お店・病院・職場体験の電話',
    desc: '病院や美容院の予約、職場体験の事前連絡や電話番まで将来ずっと役立つ！',
    badge: '社会マナー',
  },
  {
    id: 'mix',
    emoji: '🏆',
    name: '電話マナー＆防犯 総合ミックス（全10問）',
    desc: '自宅・防犯上級・学校・お店の全60シーン近くからランダム出題！',
    badge: '総合チェック',
  },
];

/**
 * 全36問・すべて「電話の状況 → 適切なフレーズを選ぶ」形式
 * choices[0] を正解とし、出題時に4択をシャッフルする
 */
const QUESTION_BANK = [
  // ========= コース1: 自宅の電話に出る（home: 14問） =========
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅に電話。自分のパパへの電話ですが、パパは留守です。',
    prompt: 'パパが留守の時は何て言う？',
    hint: 'せっかくかけてくれた相手へのおわび＋「父」という呼び方を組み合わせよう！',
    choices: [
      '「申し訳ありません、父はただいま留守にしています。」',
      '「パパはいません。」',
      '「お父さんはいません。」',
      '「太郎はいません。」',
    ],
    explain: 'わざわざ電話をくれた相手には、まず『申し訳ありません』とおわびを添え、自分の親は『父』と呼べると最高にカッコいいです！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅に電話。自分のママへの電話ですが、ママは留守です。',
    prompt: 'ママが留守の時は何て言う？',
    hint: 'おわびの一言を添えて、自分の母親は「母」と呼ぼう！',
    choices: [
      '「申し訳ありません、母はただいま外出してます。」',
      '「ママはいません。」',
      '「お母さんはいません。」',
      '「花子はいません。」',
    ],
    explain: '『申し訳ありません、母はただいま外出してます』とさらっと言えたら、電話の相手も思わず感心する立派な対応です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅で父に電話がかかってきました。相手の名前を教えてもらいたい時です。',
    prompt: '相手の名前を聞くとき、何て言う？',
    hint: '「だれ？」を丁寧にした定番の電話フレーズを選ぼう！（「名前をもらう」はちょっと変だよ）',
    choices: [
      '「恐れ入りますが、どちら様でしょうか？」',
      '「君の名は？」',
      '「あなたの名前は？」',
      '「お名前をいただけますか？」',
    ],
    explain: '相手の名前を聞くときは『恐れ入りますが、どちら様でしょうか？』がパーフェクト！「お名前をいただけますか」はよく間違える表現です。',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅で父に電話がかかってきました。電話に出た自分が「誰か」聞かれた時です。',
    prompt: '自分が誰か答えるとき、一番わかりやすく丁寧な言い方は？',
    hint: '「名前だけ」「続柄だけ」より、相手がひと目でわかって丁寧な言い方にしよう！',
    choices: [
      '「長男の太郎と申します。」',
      '「太郎です。」',
      '「子供です。」',
      '「長男です。」',
    ],
    explain: '父の知り合いに答えるときは、続柄と名前をセットにして『長男の太郎と申します』と答えられると、親としても誇らしい対応です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅の電話に出ました。ママ宛ての電話で、ママは今家にいてすぐ出られます。',
    prompt: 'ママに代わるとき、相手に何と言う？',
    hint: '自分の母親は外の人には「母」と呼び、待ってもらう言葉を添えよう！',
    choices: [
      '「少々お待ちください。母に代わります。」',
      '「ちょっと待って、ママ呼ぶね。」',
      '「お母様に代わりますので待ってください。」',
      '「今、母はいらっしゃいます。」',
    ],
    explain: '自分の親は『母』と呼び、『少々お待ちください。母に代わります』と伝えるととても丁寧です。',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅に電話がかかってきました。知らない番号からです。受話器を取った最初の一言は？',
    prompt: '電話に出たときの最初の挨拶として一番よいのは？',
    hint: '自分の苗字（例：佐藤）を丁寧に名乗ると相手も安心するよ！',
    choices: [
      '「はい、佐藤でございます。」',
      '「もしもし、だれですか？」',
      '「はい、佐藤の家ですけど。」',
      '「おつかれさまです、佐藤です。」',
    ],
    explain: '家の電話に出るときは『はい、〇〇（苗字）でございます』と名乗るのが基本です。',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅に電話。お兄ちゃん宛ての電話でしたが、お兄ちゃんは部活で外出中です。',
    prompt: '相手に何と言うのが正しい？',
    hint: '自分の家族は「お兄ちゃん・お兄さん」ではなく「兄」と言うよ！',
    choices: [
      '「申し訳ありません、兄はただいま外出してます。」',
      '「兄は外出中です。」',
      '「お兄様はただいま留守です。」',
      '「お兄ちゃんは部活に行っています。」',
    ],
    explain: '「兄は外出中です」だけだと少しそっけない印象に。『申し訳ありません、兄はただいま外出してます』と一言おわびを添えるとぐっと丁寧です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅に電話。妹（花子）宛てに、花子の習い事の先生から電話がありました。花子は留守です。',
    prompt: '妹が留守のときの自然で丁寧な言い方は？',
    hint: '年下の妹・弟は、名前で呼び捨てにするのが自然だよ！おわびも忘れずに。',
    choices: [
      '「申し訳ありません、花子はただいま出かけています。」',
      '「妹様はお出かけになられました。」',
      '「あいつは遊びに行きました。」',
      '「花子は今、異世界に転生しています。」',
    ],
    explain: '自分の妹や弟は「妹様」ではなく、そのまま名前で『申し訳ありません、花子はただいま出かけています』と伝えるのが一番自然で丁寧です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅に電話。弟（健太）宛てに、友達のお母さんから電話がありました。健太は家にいます。',
    prompt: '弟に代わるとき、何て言う？',
    hint: '自分の弟はそのまま名前で呼んで、丁寧に取り次ごう！',
    choices: [
      '「少々お待ちください、健太に代わります。」',
      '「弟様に代わりますのでお待ちくださいませ。」',
      '「健太は今ゲームのボス戦なのでムリです。」',
      '「ちびっこを呼んできます。」',
    ],
    explain: '自分の弟は名前で『少々お待ちください、健太に代わります』と伝えるのが自然でスマートです！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'パパ宛ての電話で留守と伝えたら、相手が名前を言わずに「では、またかけ直します」と言いました。',
    prompt: '電話を切る前に返す言葉として一番よいのは？',
    hint: '「誰から電話があったか」を父に伝えられるように、どこの誰か聞いておこう！',
    choices: [
      '「わかりました。父に伝えておきますので、どちらのどなた様かお名前をうかがえますか？」',
      '「了解です。またどうぞ。」',
      '「ご苦労さまでした。父に言っておきます。」',
      '「あばよ！またな！」',
    ],
    explain: '名字だけ・フルネームだけでは父も「どこの誰？」と困ることがあります！切る前に『どこの誰か（会社や関係＋お名前）』を聞いてメモしておくのが超大事です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さん宛ての電話を受け、後で父に渡すメモを書いています。',
    prompt: 'お父さんが困らないために、メモに書いておくべき一番大事なことは？',
    hint: '「田中さんから電話あったよ」だけだと、どの田中さんかわからないよね！',
    choices: [
      '「どこの誰か（会社名や関係＋お名前）」と「電話があった時間・用件」',
      '「『田中さん』と名字だけ書いておく」',
      '「『なんか男の人が電話してきた』と口で伝える」',
      '「声の高さとテンションを5段階評価で書いておく」',
    ],
    explain: '名字だけではもちろん、フルネームだけでも分からないことがあります。『どこの誰か』まで聞いてメモしておけば、お父さんも一発で分かって大助かりです！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '電話の相手の声が小さくて、名前がよく聞き取れませんでした。',
    prompt: 'もう一度言ってもらうときの丁寧なフレーズは？',
    hint: '「えっ？聞こえない」ではなく、おわびの言葉を添えてお願いしよう！',
    choices: [
      '「申し訳ありません、もう一度お名前をうかがえますか？」',
      '「もっとデカい声でしゃべってください！」',
      '「えっ？なんて言いましたか？」',
      '「もう一度おっしゃってくださいませんか、すみませんけど。」',
    ],
    explain: '聞き取れなかったときは『申し訳ありません、もう一度うかがえますか？（お願いできますか？）』と伝えるのがスマートです。',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅に「山田さんのお宅ですか？」と電話がきましたが、うちは佐藤です（間違い電話）。',
    prompt: '間違い電話だったときの丁寧な返し方は？',
    hint: '相手を責めずに、やさしく番号違いを伝えよう！',
    choices: [
      '「恐れ入りますが、おかけ間違いではないでしょうか？」',
      '「違いますよ、番号ちゃんと見てください。」',
      '「間違い電話の罰金として100円ください。」',
      '「山田なんていません。ガチャッ」',
    ],
    explain: '間違い電話は『恐れ入りますが、おかけ間違いではないでしょうか？』と落ち着いて伝えるのが大人のマナーです。',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さん宛ての電話ですが、お父さんは今お風呂に入っていて出られません。',
    prompt: '相手にどう伝えるのがスマート？',
    hint: '「お風呂です」とそのまま言わず、ぼかして伝言をうかがう形にしよう！',
    choices: [
      '「申し訳ありません、父はただいま手が離せません。よろしければご伝言をうかがいます。」',
      '「今、パパはお風呂に入っているのでムリです。」',
      '「裸なので出られません。」',
      '「お父様はただいま入浴中です。」',
    ],
    explain: '入浴中はそのまま言わず、『申し訳ありません、ただいま手が離せません』とぼかして伝えるのが大人のマナーです！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅に電話がかかってきました。なんと今、お父さんとお母さんが一緒にお風呂に入っています！',
    prompt: 'こんなとき、どう答えるのが一番スマート？',
    hint: 'プライバシーは絶対に守ろう！「両親とも手が離せない」と伝えればOK！',
    choices: [
      '「申し訳ありません、ただいま両親とも手が離せません。お名前とご用件をお伝えいたします。」',
      '「今、パパとママが2人でお風呂でラブラブしています！」',
      '「2人とも泡まみれなので出られません！」',
      '「お父様とお母様はただいま混浴中です。」',
    ],
    explain: '家族のプライバシーは言わずに『ただいま両親とも手が離せません』とサラッと答えられれば100点満点です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さん宛ての電話ですが、お父さんは今トイレに入っています。',
    prompt: '相手にどう伝えるのがマナー？',
    hint: 'トイレ中とはそのまま言わず「今、手が離せないようなので〜」と伝えよう！',
    choices: [
      '「申し訳ありません、今、手が離せないようなので、少々お待ちいただけますか？」',
      '「父は今、大きい方をしていて出られません！」',
      '「トイレにこもっているので10分かかります！」',
      '「お父様はただいまお手洗いにいらっしゃいます。」',
    ],
    explain: '『今、手が離せないようなので、少々お待ちいただけますか？』が自然でスマート！（長くかかりそうなら「こちらから折り返し連絡しましょうか？」と提案するのもアリです）',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さん宛ての電話。家の庭にお父さんがいるのが見えましたが、呼びに行って電話に出るまで少し時間がかかりそうです。',
    prompt: '待ってもらうときの一言は？',
    hint: '少し待ってもらうことを先に丁寧に伝えよう！',
    choices: [
      '「ただいま呼んでまいりますので、少々お待ちいただけますでしょうか？」',
      '「今、庭で草むしり中なので3分くらい待っててください！」',
      '「外にいるので自分で大声で呼んでください！」',
      '「遠いのでいったん切りますね、ガチャッ」',
    ],
    explain: '少し時間がかかるときは『ただいま呼んでまいりますので、少々お待ちいただけますでしょうか？』と一言添えて保留にします。',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さんは家にいるはずなのに、部屋を見ても居場所がわかりません。',
    prompt: '電話の相手にどう伝える？',
    hint: '慌てず「探してくるので待ってください」または「見当たらなければ伝言」と落ち着いて伝えよう！',
    choices: [
      '「申し訳ありません、ただいま探してまいりますので、少々お待ちいただけますでしょうか？」',
      '「家の中でかくれんぼしていて見つかりません！」',
      '「たぶん押し入れで昼寝してると思います！」',
      '「どこにいるか謎なのであきらめてください。」',
    ],
    explain: '居場所がすぐわからなくても慌てず『ただいま探してまいりますので、少々お待ちいただけますでしょうか？』と伝えましょう。',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さん宛ての電話。お父さんは外出していますが、何時に戻るかわかりません。',
    prompt: '相手にどう伝えるのがよい？',
    hint: 'わからないことはテキトーに答えず、正直に丁寧に伝えよう！',
    choices: [
      '「申し訳ありません、父はただいま外出していて、戻る時間はわかりません。」',
      '「いつ帰ってくるか本人も知らないと思います！」',
      '「たぶん夜の12時くらいじゃないですかね？」',
      '「パパは自由人なので帰ってきません。」',
    ],
    explain: '戻る時間がわからないときは予想で答えず、『外出していて、戻る時間はわかりません』と伝えるのが正確で安全です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さん宛ての電話。お父さんは近所へ外出していますが、あと10分ほどで戻ることがわかっています（よく知っている親戚からの電話）。',
    prompt: 'まもなく戻ることを丁寧に伝えるフレーズは？',
    hint: '「もうすぐ戻ります」を丁寧な言葉にしてみよう！',
    choices: [
      '「申し訳ありません、父はただいま外出してますが、まもなく戻る予定です。」',
      '「コンビニにアイスを買いに行っただけなので5分で帰ります！」',
      '「今ダッシュで走って帰ってきているはずです！」',
      '「もうすぐ来るので電話をつないだまま待ってください。」',
    ],
    explain: 'すぐ戻ることが分かっている相手には『ただいま外出してますが、まもなく戻る予定です』と伝えると親切です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さんは旅行に行っていて、数日間は家にいません。知らない人から電話がきました。',
    prompt: '防犯面も考えた正しい伝え方はどれ？',
    hint: '「旅行で何日も留守」と知らない人に教えるのは空き巣対策として超キケン！',
    choices: [
      '「申し訳ありません、父はただいま外出してます。よろしければご用件をうかがいます。」',
      '「父はハワイ旅行中で、日曜までずっと留守です！」',
      '「温泉旅行に行っているので家はガラ空きです！」',
      '「お父様はただいまバカンスを満喫しております。」',
    ],
    explain: '防犯上、旅行や長期不在の事実は絶対に言いません！『ただいま外出してます』だけでOKです。',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さんは仕事で出張に行っています。自宅へ電話がかかってきました。',
    prompt: '中学生らしい自然で丁寧な伝え方は？',
    hint: 'むずかしく言わなくてOK！「申し訳ありません。今、父は外出してます。」で十分だよ！',
    choices: [
      '「申し訳ありません。今、父は外出してます。」',
      '「父は今、新幹線で駅弁を食べているところです！」',
      '「出張に行ってて家のことなんて知りません。」',
      '「お父様はお仕事で遠くへいらっしゃいます。」',
    ],
    explain: '出張中だからといってむずかしく言う必要はなく、『申し訳ありません。今、父は外出してます』で十分丁寧＆防犯的にも安心です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '昼間に自宅へ電話。お父さんは会社に出勤していて家にいません。',
    prompt: '相手にどう伝えるのが自然？',
    hint: '仕事であることはわざわざ言わなくてOK！「外出してます」で十分だよ。',
    choices: [
      '「申し訳ありません、今、父は外出してます。」',
      '「父は出かけました。」',
      '「父は学校に行きました。」',
      '「お父様はただいま出勤なさっております。」',
    ],
    explain: '仕事であることは言わず『申し訳ありません、今、父は外出してます』で十分丁寧！（「仕事に行ってます」でもOKですが、つい自分と同じように「学校に行きました」と言い間違えないように！）',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さんは病気やけがで入院中です。知らない相手から電話がかかってきました。',
    prompt: '詳しい病状を言わずに丁寧に伝えるフレーズは？',
    hint: '詳しい病名や病院名は個人情報！体調を崩して出られないことだけ伝えよう。',
    choices: [
      '「申し訳ありません、ただいま体調を崩していて、電話に出ることができません。」',
      '「足を骨折してギプスだらけで市民病院の302号室にいます！」',
      '「手術のあとでボロボロなのでムリです！」',
      '「入院しているのでお見舞い持ってきてください！」',
    ],
    explain: '病名や入院先の病院名は大切な個人情報。『体調を崩していて、電話に出ることができません』と丁寧に伝えるのが正解です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'お父さんは風邪をひいて布団で寝込んでいます。お父さん宛てに電話がかかってきました。',
    prompt: '相手にどう伝えるのがスマート？',
    hint: '「体調を崩して休んでいます」と落ち着いて伝えよう！',
    choices: [
      '「申し訳ありません、父はただいま体調を崩して休んでいます。よろしければご伝言をうかがいます。」',
      '「39度の熱でうなされてゾンビみたいになっています！」',
      '「鼻水が止まらなくてティッシュの山に埋もれています！」',
      '「風邪なのでうつるといけないから切りますね！」',
    ],
    explain: '『申し訳ありません、ただいま体調を崩して休んでいます』と伝え、ご伝言をメモしておくと完璧です！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '夜にお父さん宛ての電話。お父さんはお酒に酔ってソファでぐっすり寝ています！',
    prompt: '親の面目を守りつつ、丁寧に断るフレーズは？',
    hint: '「酔っ払ってる」とは絶対に言わず、「休んでいます」でスマートにカバーしよう！',
    choices: [
      '「申し訳ありません、父はただいま休んでいますので、後ほどご伝言をお伝えします。」',
      '「ビールを飲みすぎていびきをかいて爆睡中です！」',
      '「べろべろに酔っ払っていて会話になりません！」',
      '「今、酒くさいので出さない方がいいと思います！」',
    ],
    explain: 'お酒に酔って寝ていても『ただいま休んでいます』と一言でカバーできれば、お父さんも大助かりの満点対応です！',
  },

  // ========= コース2: 【上級編】防犯・セキュリティ＆セールス撃退（security: 10問） =========
  {
    course: 'security',
    tag: '🛡️ 防犯・上級',
    situation: '知らない相手から父宛ての電話。「戻ったら折り返し電話するように言って！」と言われました。',
    prompt: 'セキュリティを意識した正しい返し方は？',
    hint: '相手が本当に父の知り合いか分からないので、「必ず折り返す」とは約束しないのが鉄則！',
    choices: [
      '「申し訳ありません、折り返しのお約束はできませんが、ご伝言とご連絡先を父にお伝えいたします。」',
      '「わかりました！絶対に今日中に父から電話させます！約束します！」',
      '「じゃあ父のスマホに今すぐ転送しますね！」',
      '「折り返すので、ついでにクレジットカード番号も教えてください！」',
    ],
    explain: '知らない相手に折り返しの約束はせず、『ご伝言とご連絡先をお伝えいたします』とだけ伝えて、あとは親の判断に任せましょう！',
  },
  {
    course: 'security',
    tag: '🛡️ 防犯・上級',
    situation: '知らない相手から自宅に電話。「電話に出た君は誰？名前を教えて」と聞かれました。',
    prompt: '自分の個人情報を守るための正しい答え方は？',
    hint: '知らない相手には自分の下の名前を名乗らず、家族の立場だけ答えよう！',
    choices: [
      '「息子（娘）でございます。」',
      '「佐藤太郎、中学2年、血液型O型、好きな食べ物はカレーです！」',
      '「太郎です！学校は〇〇中学校に通っています！」',
      '「名乗るほどの者ではございません、ニンニン！」',
    ],
    explain: 'よく知らない相手には自分の名前を教えず、『息子（娘）でございます』とだけ答えるのがセキュリティの鉄則です！',
  },
  {
    course: 'security',
    tag: '🛡️ 防犯・上級',
    situation: '知らない相手から「お父さんは何時に戻りますか？」としつこく聞かれました。',
    prompt: '防犯上、一番安全な答え方はどれ？',
    hint: '帰宅時間を教えると「その時間まで親がいない」とバレてしまうよ！',
    choices: [
      '「申し訳ありません、戻る時間はわかりません。」',
      '「夜の9時までずっと僕1人で留守番しています！」',
      '「あと3時間くらいは絶対に帰ってきませんよ！」',
      '「時計が読めないのでわかりません！」',
    ],
    explain: '知らない人に帰宅時間を教えるのはキケン！知っていても『戻る時間はわかりません』と答えるのが家族を守るマナーです。',
  },
  {
    course: 'security',
    tag: '🛡️ 防犯・上級',
    situation: '知らない相手から「急用だから、お父さんの携帯番号を教えて！」と言われました。',
    prompt: '親の携帯番号を知っているとき、どう答えるのが正しい？',
    hint: 'どんなに「急用」と言われても、親の許可なしに番号を教えてはいけないよ！',
    choices: [
      '「申し訳ありません、父の許可がないとお伝えできません。」',
      '「090-xxxx-xxxxです！今すぐかけてあげてください！」',
      '「じゃあ1回だけ早口で言うので覚えてください！」',
      '「父の番号は知りませんが、代わりに僕の番号を教えます！」',
    ],
    explain: '親の携帯番号を知っていても、勝手には絶対に教えず『父の許可がないとお伝えできません』ときっぱり断るのが正解です！',
  },
  {
    course: 'security',
    tag: '🛡️ セールス撃退',
    situation: '自宅に電話。「今だけお得な光回線とウォーターサーバーのご案内です！」とセールス電話がかかってきました。',
    prompt: 'セールス電話をきっぱり断るフレーズは？',
    hint: 'あいまいな返事をすると何度もかかってくるよ！丁寧にハッキリ断ろう。',
    choices: [
      '「申し訳ありません、必要ありませんので失礼いたします。」',
      '「わあ、お得なんですね！じゃあ契約します！」',
      '「今度またゆっくりお話を聞かせてください！」',
      '「お父さんが出たら買うかもしれないので夜またかけてください！」',
    ],
    explain: 'セールス電話は『必要ありませんので失礼いたします』と丁寧にハッキリ断るのが一番！あいまいな返事はNGです。',
  },
  {
    course: 'security',
    tag: '🛡️ セールス撃退',
    situation: '営業マンから電話。断ろうとしても、息つぎなしのマシンガントークでずっと話し続けて止まりません！',
    prompt: 'マシンガントークが始まったときの正しい対処法は？',
    hint: '相手のペースに巻き込まれて聞き続ける必要はないよ！冷静に一言伝えて切ろう。',
    choices: [
      '「今は話せませんので失礼いたします。」と言って落ち着いて切る',
      '「すみません…えっと…」と30分間ずっと聞き続ける',
      '受話器に向かって大声で歌って対抗する',
      '慌ててパニックになり、言われた通りに親の情報を答えてしまう',
    ],
    explain: '話を聞かない営業マンには、絶対に慌てず『今は話せませんので失礼いたします』と伝えて静かに切って大丈夫です！',
  },
  {
    course: 'security',
    tag: '🛡️ 防犯・上級',
    situation: '知らない相手から「今、家に大人はいますか？君ひとり？」と聞かれました。実際は1人で留守番中です。',
    prompt: '子どもだけだと悟られないためのベストな返し方は？',
    hint: '「子どもだけです」は絶対に言わない！大人がいる前提で「手が離せない」と答えよう。',
    choices: [
      '「申し訳ありません、ただいま手が離せないようです。ご用件をうかがえますか？」',
      '「いいえ！今、子どもだけで留守番しています！」',
      '「僕ひとりですが、空手黒帯なので大丈夫です！」',
      '「誰もいません！鍵も開いています！」',
    ],
    explain: '留守番中に「1人です」は絶対にNG！『ただいま手が離せないようです』と答えれば、安全にやり過ごせます。',
  },
  {
    course: 'security',
    tag: '🛡️ 防犯・上級',
    situation: '「お父さんの会社の同僚ですが、書類を送りたいのでご自宅の住所を教えてください」と知らない声で言われました。',
    prompt: '住所を聞かれたときの正しい対応は？',
    hint: '会社の同僚を名乗っていても本当にそうかは確認できないよ！個人情報は絶対に教えない。',
    choices: [
      '「申し訳ありません、個人情報はお伝えできませんので、父に直接ご確認いただけますか？」',
      '「〇〇市△△町1-2-3です！いつでも遊びに来てください！」',
      '「住所は内緒ですが、最寄り駅から徒歩5分の白い家です！」',
      '「郵便番号だけならいいですよ！」',
    ],
    explain: '住所・生年月日・学校名などの個人情報は、どんな理由を言われても絶対に答えず『父に直接ご確認ください』と返しましょう！',
  },
  {
    course: 'security',
    tag: '🛡️ 防犯・上級',
    situation: '電話の相手が急に強い口調で「至急確認したいことがある！」と急かしてきて、少し怖くなりました。',
    prompt: 'こんなときに一番大切な心構えと行動は？',
    hint: '怪しい電話ほど相手を慌てさせようとするよ！落ち着いて対応しよう。',
    choices: [
      '絶対に慌てず、「今は対応できませんので失礼します」と切って、すぐ父・母に共有する',
      '怒られないように慌てて何でも質問に答えてしまう',
      '怖くなったので、電話があったこと自体を親に秘密にする',
      '相手よりもっと大きな声で怒鳴り返して勝負する',
    ],
    explain: '怪しい電話や強い口調の電話でも『絶対に慌てない』ことが一番大事！すぐ切って、必ずお父さん・お母さんに共有しましょう。',
  },
  {
    course: 'security',
    tag: '🛡️ 留守番の鉄則',
    situation: '留守番中に知らない人から電話があり、落ち着いて対応して電話を切りました。',
    prompt: '電話を切ったあと、お父さん・お母さんのために必ずやるべきことは？',
    hint: 'せっかく上手に対応できても、親に伝わらないと困ってしまうよ！',
    choices: [
      '日時・相手の名前や会社名・用件・電話番号をメモして、必ず父・母に共有する',
      '面倒なのでメモも取らず、ゲームに戻って全部忘れる',
      '勝手に自分の判断で相手に折り返し電話する',
      '「なんか知らない人から電話あったよ〜」と3日後に思い出す',
    ],
    explain: '対応後に「日時・相手・用件・連絡先」を必ず父・母へ共有できてこそ完璧な留守番！ここまでできたら親も安心して家を任せられます。',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅に電話があり、別室にいるパパを呼びに行くことになりました。',
    prompt: '受話器を置くときの正しいマナーは？',
    hint: 'こちらの声や生活音が相手に丸聞こえにならないようにしよう！',
    choices: [
      '「少々お待ちください」と言って保留ボタンを押す（または送話口をふさぐ）',
      '無言で受話器を机に置いて大声で「パパー！」と呼ぶ',
      'そのままスピーカーホンにして呼びに行く',
      '一度電話を切ってからパパを呼ぶ',
    ],
    explain: '取り次ぐときは『少々お待ちください』と言って必ず保留にするか、送話口を手でしっかりふさぎます。',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: 'ママ宛ての電話で、相手が「折り返しお電話いただけますか」と言いました。',
    prompt: '相手の連絡先を聞くときのフレーズは？',
    hint: '「聞く」の謙譲語「うかがう」を使ってみよう！',
    choices: [
      '「念のため、お電話番号をうかがってもよろしいでしょうか？」',
      '「電話番号を言ってください。」',
      '「暗記するので3秒以内に番号を言ってください。」',
      '「番号をおっしゃってください。」',
    ],
    explain: '『念のため、お電話番号をうかがってもよろしいでしょうか？』と聞いてメモを取るとバッチリです！',
  },
  {
    course: 'home',
    tag: '🏠 自宅の電話',
    situation: '自宅にかかってきた電話の用件がすべて終わりました。',
    prompt: '電話を切るときの正しいマナーは？',
    hint: '受話器をガチャッと先に切ると、相手に冷たい印象になるよ！',
    choices: [
      '「失礼いたします」と言い、相手が切ったのを確認してから静かに切る',
      '話し終わったらすぐにガチャッと切る',
      '無言で切る',
      '「バイバイ！」と言って先に切る',
    ],
    explain: '電話は『失礼いたします』と挨拶し、目上の相手やかけてきた相手が切ったのを確認してから静かに切るのがマナーです。',
  },

  // ========= コース2: 学校・先生・部活へかける（school: 12問） =========
  {
    course: 'school',
    tag: '🏫 学校への電話',
    situation: '熱が出たので、自分で中学校の職員室に欠席連絡の電話をかけました。',
    prompt: '先生が出たあとの最初の一言として正しいのは？',
    hint: '最初に「学年・組・名前」を謙譲語で名乗ろう！',
    choices: [
      '「お忙しいところ恐れ入ります。2年1組の佐藤と申します。」',
      '「もしもし、今日休みます、佐藤です。」',
      '「お疲れさまです。2年1組の佐藤とおっしゃいます。」',
      '「こんにちは！熱が出たんですけど！」',
    ],
    explain: '学校に電話するときは『お忙しいところ恐れ入ります。〇年〇組の〇〇と申します』と先に名乗るのが基本です。',
  },
  {
    course: 'school',
    tag: '🏫 学校への電話',
    situation: '職員室に電話して、別の先生が出ました。担任の田中先生と話したいです。',
    prompt: '田中先生に取り次いでもらうときのフレーズは？',
    hint: '先生がいるかどうか聞くときは「いる」の尊敬語「いらっしゃる」を使うよ！',
    choices: [
      '「担任の田中先生はいらっしゃいますでしょうか？」',
      '「担任の田中先生はおられますか？」',
      '「担任の田中先生はまいりますか？」',
      '「担任の田中先生を呼んでください。」',
    ],
    explain: '目上の人がいるか尋ねるときは『〇〇先生はいらっしゃいますでしょうか？』が最も自然で正しい敬語です。',
  },
  {
    course: 'school',
    tag: '🏫 学校への電話',
    situation: '職員室に電話したら「田中先生は今、授業中です」と言われました。',
    prompt: 'こちらからかけ直すときの返事として正しいのは？',
    hint: '「またかけます」を丁寧なフレーズにしよう！',
    choices: [
      '「承知いたしました。あらためておかけ直しいたします。」',
      '「じゃあ授業が終わったら電話してください。」',
      '「わかりました、また後でかけますね。」',
      '「残念です、失礼します。」',
    ],
    explain: '『承知いたしました。あらためておかけ直しいたします』と返せば完璧です！',
  },
  {
    course: 'school',
    tag: '🏫 友達の家へ電話',
    situation: '友達（健太くん）の自宅に電話をかけたら、健太くんのお母さんが出ました。',
    prompt: '友達のお母さんへの最初の挨拶として正しいのは？',
    hint: 'まず名乗ってから、友達がいるか丁寧に聞こう！',
    choices: [
      '「お忙しいところ恐れ入ります。〇〇と申しますが、健太くんはいらっしゃいますか？」',
      '「もしもし、健太いる？」',
      '「こんにちは！健太に代わって！」',
      '「お疲れさまです、健太のお母さんですか？」',
    ],
    explain: '友達の家の電話に親が出たときは、しっかり名乗って『〇〇くんはいらっしゃいますか？』と聞くのが礼儀です。',
  },
  {
    course: 'school',
    tag: '🏫 部活の電話',
    situation: '部活の顧問の先生に、明日の試合の集合時間を電話で確認したいです。',
    prompt: '用件を切り出すときのフレーズは？',
    hint: '「聞く」の謙譲語「うかがう」を使おう！',
    choices: [
      '「明日の集合時間について、うかがってもよろしいでしょうか？」',
      '「明日の集合時間、何時ですか？」',
      '「明日の集合時間をおっしゃってください。」',
      '「明日の集合時間を拝見してもいいですか？」',
    ],
    explain: '質問するときは『〜についてうかがってもよろしいでしょうか？』と言うととても丁寧です。',
  },
  {
    course: 'school',
    tag: '🏫 先生との電話',
    situation: '先生から折り返しの電話がかかってきました。',
    prompt: '電話に出たときの一言として一番よいのは？',
    hint: 'わざわざかけ直してくれたことへのお礼を伝えよう！',
    choices: [
      '「お電話いただき、ありがとうございます。」',
      '「待ってました！」',
      '「ご苦労さまです。」',
      '「やっとつながりましたね。」',
    ],
    explain: '相手から折り返し電話をもらったら、まず『お電話いただき、ありがとうございます』とお礼を言います。',
  },
  {
    course: 'school',
    tag: '🏫 先生との電話',
    situation: '電話で先生に「明日、宿題のプリントを取りに行きます」と伝えたいです。',
    prompt: '「行く」を正しい敬語にしたフレーズは？',
    hint: '行くのは「自分」だよ！自分の「行く」は謙譲語「うかがう／まいる」！',
    choices: [
      '「明日、プリントをいただきに職員室へうかがいます。」',
      '「明日、プリントをもらいに職員室へいらっしゃいます。」',
      '「明日、プリントを召し上がりに職員室へ行きます。」',
      '「明日、プリントをさしあげに職員室へまいります。」',
    ],
    explain: '自分が相手の場所へ行くのは謙譲語の『うかがいます』、もらうは『いただく』が正解です！',
  },
  {
    course: 'school',
    tag: '🏫 先生との電話',
    situation: '電話で先生から「明日の朝8時に職員室へ来てください」と言われました。',
    prompt: '了解したときの返事として一番丁寧なのは？',
    hint: '「わかりました」の丁寧な表現を選ぼう！',
    choices: [
      '「承知いたしました。明日の朝8時にうかがいます。」',
      '「了解っす！8時に行きます。」',
      '「なるほどですね。8時にいらっしゃいます。」',
      '「ご苦労さまです。8時にまいります。」',
    ],
    explain: '目上の人からの指示には『承知いたしました（かしこまりました）』＋日時の復唱がパーフェクト！',
  },
  {
    course: 'school',
    tag: '🏫 先生との電話',
    situation: '先生との電話で「ママがよろしくと言っていました」と伝えたいです。',
    prompt: '正しい敬語フレーズはどれ？',
    hint: '自分の親は「母」、身内の「言う」には尊敬語ではなく謙譲語「申す」を使うよ！',
    choices: [
      '「母がよろしくと言っていました。」',
      '「ママがよろしくと言っていました。」',
      '「お母さんがよろしくとおっしゃっていました。」',
      '「母がよろしくとおっしゃっていました。」',
    ],
    explain: '先生など外の人には、自分の親に「おっしゃる」は使わず『母がよろしくと言っていました』と伝えるのが中学生らしく自然です！',
  },
  {
    course: 'school',
    tag: '🏫 部活の先輩へ',
    situation: '部活の先輩に電話で「明日の練習に来ますか？」と聞きたいです。',
    prompt: '正しいフレーズはどれ？',
    hint: '来るのは「先輩（目上の人）」。「来る」の尊敬語を使おう！',
    choices: [
      '「先輩、明日は練習にいらっしゃいますか？」',
      '「先輩、明日は練習にまいりますか？」',
      '「先輩、明日は練習にうかがいますか？」',
      '「先輩、明日は練習におりますか？」',
    ],
    explain: '相手の「来る」は尊敬語の『いらっしゃいますか』。「まいる・うかがう・おる」は自分の動作です！',
  },
  {
    course: 'school',
    tag: '🏫 友達の家へ電話',
    situation: '少し遅い時間（夜8時ごろ）に、急用で友達の自宅に電話をかけました。',
    prompt: '最初に添える気遣いのフレーズはどれ？',
    hint: '夜の電話に添える定番のクッション言葉があるよ！',
    choices: [
      '「夜分に恐れ入ります。〇〇と申します。」',
      '「こんな夜中にすみませんけど。」',
      '「もう寝ていましたか？」',
      '「こんばんは、今ヒマですか？」',
    ],
    explain: '夜に電話をかけるときは『夜分に恐れ入ります（申し訳ございません）』と一言添えるととても好印象です。',
  },
  {
    course: 'school',
    tag: '🏫 先生との電話',
    situation: '先生への質問が終わり、電話を切るところです。',
    prompt: '終わりの挨拶として一番よいのは？',
    hint: '時間を取ってもらったことへのお礼＋締めの言葉を添えよう！',
    choices: [
      '「お忙しいところありがとうございました。失礼いたします。」',
      '「ご苦労さまでした。じゃあ切りますね。」',
      '「助かりました、バイバイ！」',
      '「ありがとう、また学校で！」',
    ],
    explain: '目上の人との電話の締めは『お忙しいところありがとうございました。失礼いたします』が王道です！',
  },

  // ========= コース3: お店・病院・職場体験の電話（shop: 12問） =========
  {
    course: 'shop',
    tag: '🏥 病院への電話',
    situation: '歯医者さんに診察の予約を取りたくて、初めて電話をかけました。',
    prompt: '受付の人への伝え方として正しいのは？',
    hint: '「予約したい」を丁寧なお願いの形にしよう！',
    choices: [
      '「初めてお電話いたします。診察の予約をお願いしたいのですが。」',
      '「歯が痛いので予約入れてください。」',
      '「今日あいてますか？」',
      '「予約をさしあげたいのですが。」',
    ],
    explain: '病院やお店の予約は『診察の予約をお願いしたいのですが』と切り出すとスムーズに伝わります。',
  },
  {
    course: 'shop',
    tag: '✂️ お店への電話',
    situation: '美容院（床屋）の予約をしていましたが、急用で時間を変更したくなりました。',
    prompt: '予約変更をお願いするときのフレーズは？',
    hint: 'おわびのクッション言葉を最初に添えよう！',
    choices: [
      '「恐れ入りますが、予約の日時を変更していただくことはできますか？」',
      '「予定ができたので時間変えてください。」',
      '「キャンセルするんで別の日にしてください。」',
      '「日時を変更なさってください。」',
    ],
    explain: '変更をお願いするときは『恐れ入りますが、変更していただくことはできますか？』と丁寧に伝えます。',
  },
  {
    course: 'shop',
    tag: '🏪 忘れ物の電話',
    situation: 'さっき行ったお店に筆箱を忘れたかもしれません。お店に電話して確認します。',
    prompt: '店員さんへの聞き方として一番よいのは？',
    hint: '「確認してもらえますか」を丁寧に言おう！',
    choices: [
      '「お忙しいところ恐れ入ります。青い筆箱の忘れ物は届いていますでしょうか？」',
      '「筆箱忘れたんで探してきてください。」',
      '「青い筆箱、そこに落ちてませんか？」',
      '「忘れ物を拝見してください。」',
    ],
    explain: '色や特徴を伝えつつ『〜の忘れ物は届いていますでしょうか？』と聞くとお店の方もすぐ探せます。',
  },
  {
    course: 'shop',
    tag: '🏢 職場体験の電話',
    situation: '来週から職場体験でお世話になるお店へ、事前挨拶の電話をかけました。',
    prompt: '最初の一言として一番よいのは？',
    hint: '学校名・名前と「職場体験でお世話になる」ことを最初に伝えよう！',
    choices: [
      '「お忙しいところ恐れ入ります。来週、職場体験でお世話になります〇〇中学校の佐藤と申します。」',
      '「こんにちは！来週行く中学生の佐藤です！」',
      '「お疲れさまです。職場体験の件で電話しました。」',
      '「佐藤とおっしゃいますが、来週よろしくお願いします。」',
    ],
    explain: '学校名・名前・用件を最初に簡潔に伝えるのが、社会に出てからもそのまま使える電話の基本です！',
  },
  {
    course: 'shop',
    tag: '🏢 職場体験の電話',
    situation: '職場体験先に電話して、担当の田中さんを呼び出してもらいたいです。',
    prompt: '正しい呼び出し方はどれ？',
    hint: '相手先の担当者には「様」と「いらっしゃる」を使おう！',
    choices: [
      '「ご担当の田中様はいらっしゃいますでしょうか？」',
      '「担当の田中はいますか？」',
      '「田中さんはおりますか？」',
      '「田中様を呼んできてください。」',
    ],
    explain: '相手先の担当者には『ご担当の〇〇様はいらっしゃいますでしょうか？』と敬意を込めて尋ねます。',
  },
  {
    course: 'shop',
    tag: '🏢 職場体験の電話',
    situation: '職場体験先の担当者から「当日について何か質問はありますか？」と聞かれました。',
    prompt: '持ち物を質問するときのフレーズは？',
    hint: '「聞く」の謙譲語「うかがう」を使おう！',
    choices: [
      '「はい、当日の持ち物についてうかがってもよろしいでしょうか？」',
      '「はい、何を持っていけばいいですか？」',
      '「はい、持ち物をおっしゃってください。」',
      '「はい、持ち物を召し上がってもいいですか？」',
    ],
    explain: '『当日の持ち物についてうかがってもよろしいでしょうか？』と聞ければ中学生として満点です！',
  },
  {
    course: 'shop',
    tag: '🏢 職場体験の電話番',
    situation: '職場体験先の「さくら書店」で、かかってきた電話に出ることになりました。',
    prompt: 'お店の電話に出たときの最初の一言は？',
    hint: '「もしもし」はお店の電話では使わないよ！',
    choices: [
      '「お電話ありがとうございます。さくら書店でございます。」',
      '「もしもし、さくら書店ですけど。」',
      '「はい、こちら佐藤（自分の名前）です。」',
      '「こんにちは、さくら書店へようこそ！」',
    ],
    explain: 'お店や会社の電話では「もしもし」は使わず、『お電話ありがとうございます。〇〇でございます』と出ます！',
  },
  {
    course: 'shop',
    tag: '🏢 職場体験の電話番',
    situation: '職場体験先で電話に出ました。お客さまが店長を呼び出しましたが、店長は今いません。',
    prompt: 'お客さまへの伝え方として正しいのは？',
    hint: 'お店の店長は「身内（同じチーム）」なので、お客さまには「様」をつけず謙譲表現にするよ！',
    choices: [
      '「申し訳ありません。店長はただいま席を外しています。」',
      '「すみません、店長様はいらっしゃいません。」',
      '「店長は今トイレに行っています。」',
      '「店長はいません。またかけてください。」',
    ],
    explain: 'お客さまから見ると店長は自分側の人なので、尊敬語は使わず『店長はただいま席を外しています』と言います！',
  },
  {
    course: 'shop',
    tag: '📱 留守番電話',
    situation: '職場体験先に電話したら、留守番電話につながりました。メッセージを残します。',
    prompt: '留守番電話に残すメッセージとして一番よいのは？',
    hint: '「誰が・何の用件で・どうするか」を短くハッキリ伝えよう！',
    choices: [
      '「〇〇中学校の佐藤と申します。職場体験の件でお電話いたしました。またあらためてお電話いたします。」',
      '「あ、留守電だ…えっと、またかけます。」',
      '「佐藤です。折り返し電話してください。」',
      '何も言わずにすぐ切る',
    ],
    explain: '留守電では名前・用件・『またあらためてお電話いたします』を短くはっきり残すのがマナーです。',
  },
  {
    course: 'shop',
    tag: '🏪 電話の相づち',
    situation: 'お店の人から「では、土曜日の14時でお待ちしております」と案内されました。',
    prompt: '返事として一番丁寧なフレーズは？',
    hint: '「了解」や「わかりました」よりワンランク上の表現を選ぼう！',
    choices: [
      '「はい、かしこまりました。よろしくお願いいたします。」',
      '「了解です！じゃあその時間に。」',
      '「オッケーです、ありがとう。」',
      '「ご苦労さまです。」',
    ],
    explain: '『はい、かしこまりました。よろしくお願いいたします』は、どんな場面でも使える最強の丁寧フレーズです！',
  },
  {
    course: 'shop',
    tag: '🏪 電話の準備',
    situation: 'これから病院や職場体験先に大事な電話をかけようとしています。',
    prompt: '電話をかける前に手元に用意しておくと一番よいものは？',
    hint: '日時や担当者の名前を聞き逃さないために必要なものだよ！',
    choices: [
      'メモ帳とペン（日時や名前をすぐ書き留めるため）',
      'ゲーム機（待ち時間に遊ぶため）',
      'お菓子とジュース（飲みながら話すため）',
      '何もいらない（頭で全部覚える）',
    ],
    explain: '大事な電話の前には必ず「メモ帳とペン」を用意し、言われた日時や名前を復唱しながらメモするのが鉄則です！',
  },
  {
    course: 'shop',
    tag: '🏪 電話をかける時間帯',
    situation: 'レストラン（飲食店）に職場体験の問い合わせの電話をかけたいです。',
    prompt: 'お店にかける時間帯として一番配慮ができているのは？',
    hint: '飲食店が一番バタバタして忙しい時間帯をさけよう！',
    choices: [
      'お昼の混雑が終わった14時〜16時ごろ',
      'ランチで一番忙しい12時ちょうど',
      '夕食のピークの19時ごろ',
      '開店前の朝6時ごろ',
    ],
    explain: '飲食店はランチ（11:30〜13:30）やディナー帯が超多忙。アイドルタイム（14時〜16時ごろ）にかけるのが相手への思いやりです！',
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
  if (rate >= 0.95) return { grade: 'S', label: '電話敬語マスター！どこにかけても安心', color: '#4f46e5', bg: '#e0e7ff' };
  if (rate >= 0.8) return { grade: 'A', label: 'バッチリ！大人の受け答えができてるよ', color: '#059669', bg: '#d1fae5' };
  if (rate >= 0.6) return { grade: 'B', label: 'いい調子！あと一歩で完璧', color: '#d97706', bg: '#fef3c7' };
  return { grade: 'C', label: '電話敬語まとめを見て再挑戦しよう！', color: '#dc2626', bg: '#fee2e2' };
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
      max-width: 600px;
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
      grid-column: 1 / -1;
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
      font-size: 15.5px;
      font-weight: 900;
      color: #0f172a;
      line-height: 1.55;
    }
    .kgd-scene-label {
      display: inline-block;
      font-size: 11px;
      font-weight: 900;
      color: #4f46e5;
      background: #e0e7ff;
      padding: 2px 7px;
      border-radius: 6px;
      margin-bottom: 4px;
    }
    .kgd-prompt {
      margin: 0;
      font-size: 14.5px;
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
      grid-template-columns: 1fr;
      gap: 8px;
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
      font-size: 14px;
      font-weight: 800;
      color: #0f172a;
      cursor: pointer;
      line-height: 1.45;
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
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
      text-align: left;
    }
    .kgd-guide-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 11px 13px;
      font-size: 12.5px;
      line-height: 1.55;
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
    statusFlag = reason;
    combo = 0;
    const q = questions[qIndex];
    if (q) {
      const correctChoice = q.choices.find((c) => c.isCorrect);
      wrongLog.push({
        tag: q.tag,
        situation: q.situation,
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
        situation: q.situation,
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
            <span class="kgd-badge">📞 家庭で身につく電話マナー ／ 自宅・学校・お店・職場体験</span>
            <h1 class="kgd-title">中学生の敬語ドリル（電話編）</h1>
            <p class="kgd-sub">
              「自宅にパパ宛ての電話がきた！留守のとき何て言う？」<br>
              リアルな電話の場面に合わせて、とっさに言える正しい敬語フレーズを身につけよう！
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
              <button type="button" class="kgd-btn-secondary" data-action="guide">📖 1分でわかる電話敬語まとめ</button>
            </div>

            <div style="font-size:12px;font-weight:800;color:#64748b;">
              🏆 ${season}ベスト：${best.toLocaleString()} pts ／ 1問15秒・回答後は解説をじっくり読めます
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
            <span class="kgd-badge">📖 電話をかける前・出る前に1分で確認！</span>
            <h2 class="kgd-title">電話敬語のキホン 4つのルール</h2>

            <div class="kgd-guide-grid">
              <div class="kgd-guide-box">
                <div style="font-weight:900;color:#4f46e5;margin-bottom:4px;">👨‍👩‍👧 ① 自分の家族の呼び方</div>
                外の人には「パパ・お父さん・ママ」ではなく、<br>
                <b>父・母・兄・姉・弟・妹</b>と呼ぶ！<br>
                身内に尊敬語（「いらっしゃる」等）は使わない。
              </div>
              <div class="kgd-guide-box">
                <div style="font-weight:900;color:#059669;margin-bottom:4px;">📞 ② 出るとき・かけるときの第一声</div>
                ・家の電話に出る：<b>「はい、〇〇でございます」</b><br>
                ・お店・学校へかける：<b>「お忙しいところ恐れ入ります。〇〇と申します」</b>
              </div>
              <div class="kgd-guide-box">
                <div style="font-weight:900;color:#d97706;margin-bottom:4px;">✨ ③ 万能クッション＆敬語フレーズ</div>
                ・名前を聞く：<b>「どちら様でしょうか？」</b><br>
                ・質問する：<b>「〜についてうかがってもよろしいでしょうか？」</b><br>
                ・了解する：<b>「かしこまりました / 承知いたしました」</b>
              </div>
              <div class="kgd-guide-box">
                <div style="font-weight:900;color:#e11d48;margin-bottom:4px;">🛡️ ④ 留守番セキュリティの鉄則</div>
                ・知らない相手には<b>名前・帰宅時間・携帯番号・住所</b>を教えない！<br>
                ・<b>折り返しの約束はしない</b>（「伝言と連絡先を伝えます」だけ）。<br>
                ・営業電話は<b>「必要ありません／今は話せません」</b>で落ち着いて切り、<b>必ず父・母に共有</b>！
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
              <button type="button" class="kgd-btn-primary" data-action="start-home">🏠 自宅の電話コースから挑戦！</button>
              <button type="button" class="kgd-btn-secondary" data-action="back">← タイトルに戻る</button>
            </div>
          </section>
        </div>
      `;
      root.querySelector('[data-action="start-home"]').addEventListener('click', () => startCourse('home'));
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

            <div class="kgd-scene-box">
              <div class="kgd-scene-label">📞 状況</div>
              <div>${q.situation}</div>
            </div>
            <p class="kgd-prompt">${q.prompt}</p>

            ${hintOpen ? `<div class="kgd-hint-box">💡 ${q.hint}</div>` : ''}

            <div class="kgd-choices">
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
              <button type="button" class="kgd-btn-secondary" data-action="guide">📖 電話敬語まとめを見る</button>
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
                    <div style="color:#334155;margin-top:2px;">${w.situation}</div>
                    <div style="color:#059669;font-weight:800;margin-top:3px;">💡 ${w.explain}</div>
                  </div>
                `).join('')}
              </div>
            ` : '<div style="font-weight:900;color:#059669;font-size:14px;">✨ 全問正解パーフェクト！電話の受け答えもバッチリです！</div>'}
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
