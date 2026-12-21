// ===== hana_talk.js =====
// 寄り道「桜島桟橋」（花札・こいこい）の会話。
//   2026-12-22 のユーザーの答え: 物語は「出会いと花札の勝負だけ」（月の片割れは、におわせるだけ。照明塔・灯台の子・中ボスの話は本編に残す）/
//     「勝ったら名乗る」（負けたら「？？？」のまま、何度でも挑める）。
//   PV（第 47 版）の台詞は、そのまま使う:「ふふ。こんな夜更けに、舟をお探しかしら？」「わっ！？　い、いつからそこに！？」
//     「……帝国の人じゃ、ないみたいね。」「ふふ。名乗るのは、勝ってからね。」。信条「誰を渡すかは、私が決める。」は、ユーザーの設定シートから。
//   場所の名前「錦江湾・桜島桟橋」も、設定シートの「拠点」から。実在の場所のことは言わない（絵に見えるものだけ: 赤い月・桜・灯ろう・煙を上げる山・舟）。
//   そのほかの台詞・二人だけで来たわけ・帯の破れた札に蒼が気づくこと・名乗ったあとの台詞は、私の解釈。
//   口調: 紅は明るく元気（あたし・へへっ・よーし）、蒼は落ち着いてかわいらしい（うん・〜ね・ふふっ）、千鶴は大人びて少しからかう（ふふ・〜かしら・〜なさい）。
//   1 行 29 字・2 行まで（rebell_src/dev/hana_test.js が確かめる）。
//   who = chizuru / kurenai / aoi。face = 顔（hana_art.js の face_c_・face_k_・face_a_ のうしろの名前）。cap = 字幕。
//   ev = 合図（hana_game.js が見る）: meetArt 出会いの絵を出す（それまで千鶴は画面にいない）/ artOff 絵を下げる / torn 帯の破れた札 / name 名乗る（名札が変わる）/ bow 一礼 / leave 見送り
var HANA_TALK = {
  // はじめて会う
  meet: [
    { who: 'kurenai', face: 'wonder', cap: '―― 夜　錦江湾・桜島桟橋 ――', text: ['わあ……。赤い月と、桜と、灯ろう。', 'きれいな桟橋だね、蒼！'] },
    { who: 'aoi', face: 'smile', text: ['うん。出発は、夜明けだものね。', '少しだけ、寄り道していこう。'] },
    { who: 'chizuru', face: 'tease', ev: 'meetArt', text: ['ふふ。こんな夜更けに、', '舟をお探しかしら？'] },
    { who: 'kurenai', face: 'surprise', text: ['わっ！？　い、いつからそこに！？'] },
    { who: 'aoi', face: 'cool', ev: 'artOff', text: ['……帝国の人じゃ、ないみたいね。'] },
    { who: 'chizuru', face: 'smile', text: ['ええ。私は、ここの渡し守。', '誰を渡すかは、私が決める。'] },
    { who: 'kurenai', face: 'grin', text: ['渡し守さん！　あたしは紅、こっちは蒼。', 'お姉さんの、お名前は？'] },
    { who: 'chizuru', face: 'tease', text: ['ふふ。名乗るのは、勝ってからね。'] },
    { who: 'chizuru', face: 'normal', text: ['花札は、ご存じ？　こいこいで、三局。', '文を多く取ったほうの、勝ちよ。'] },
    { who: 'kurenai', face: 'cheer', text: ['おもしろそう！　よーし、', 'その勝負、受けて立つよ！'] },
    { who: 'aoi', face: 'tease', text: ['ふふっ。紅ったら。', '……札を読むのは、わたしも手伝うね。'] },
    { who: 'aoi', face: 'puzzled', ev: 'torn', text: ['（……帯に、やぶれた札が一枚。', '　芒に、月……？）'] },
    { who: 'chizuru', face: 'smile', text: ['さあ、お座りなさい。', '月が沈むまで、遊びましょう。'] }
  ],
  // もう一度（まだ名前を聞けていない）
  meetAgain: [
    { who: 'chizuru', face: 'tease', cap: '―― 夜　錦江湾・桜島桟橋 ――', text: ['あら、また来たのね。', '今夜こそ、名前を聞けるかしら？'] },
    { who: 'kurenai', face: 'resolve', text: ['もちろん！　今度こそ、勝つよ！'] },
    { who: 'chizuru', face: 'smile', text: ['ふふ。では、三局。お座りなさい。'] }
  ],
  // もう一度（名前を聞いたあと）
  meetNamed: [
    { who: 'chizuru', face: 'smile', cap: '―― 夜　錦江湾・桜島桟橋 ――', text: ['いらっしゃい。紅、蒼。', '今夜も、一勝負いかが？'] },
    { who: 'kurenai', face: 'grin', text: ['千鶴さん、こんばんは！', '今日は、もっと高い役をねらうよ！'] },
    { who: 'aoi', face: 'smile', text: ['ふふっ。お手やわらかにね、千鶴さん。'] },
    { who: 'chizuru', face: 'tease', text: ['手加減は、しない主義なの。', 'さあ、お座りなさい。'] }
  ],
  // 局と局のあいだ（lead = 紅と蒼が勝っている / behind = 負けている / even = 同じ / draw = いまの局が流れた）
  between: {
    lead: [
      { who: 'chizuru', face: 'think', text: ['あら、やるわね。', '……少し、本気を出そうかしら。'] },
      { who: 'kurenai', face: 'grin', text: ['へへっ、この調子、この調子！'] }
    ],
    behind: [
      { who: 'chizuru', face: 'tease', text: ['ふふ。まだ、始まったばかりよ。', 'あきらめるには、早いわ。'] },
      { who: 'aoi', face: 'cool', text: ['うん。落ち着いて、紅。', 'まだ、取り返せるよ。'] }
    ],
    even: [
      { who: 'chizuru', face: 'smile', text: ['五分と五分。', '……いい夜に、なってきたわね。'] },
      { who: 'kurenai', face: 'resolve', text: ['よーし、次で、差をつけるよ！'] }
    ],
    draw: [
      { who: 'chizuru', face: 'normal', text: ['流れね。札が、迷っているみたい。', 'もう一局、いきましょう。'] }
    ]
  },
  // 勝った（はじめて）: 名乗る
  win: [
    { who: 'chizuru', face: 'surprise', text: ['……あら。負けたのは、', 'ひさしぶりだわ。'] },
    { who: 'kurenai', face: 'joy', text: ['やったー！　勝った、勝った！', 'ねえねえ、約束だよ。お名前は？'] },
    { who: 'chizuru', face: 'smile', ev: 'name', text: ['約束は、守るわ。', '私は、花小路 千鶴。'] },
    { who: 'chizuru', face: 'normal', text: ['この桟橋の、渡し守よ。', 'おぼえておいて、損はないわ。'] },
    { who: 'aoi', face: 'smile', text: ['千鶴さん。……いい勝負を、', 'ありがとう。'] },
    { who: 'chizuru', face: 'relief', ev: 'bow', text: ['こちらこそ。いい札を、打つのね。', '……また、いつでもいらっしゃい。'] },
    { who: 'kurenai', face: 'cheer', text: ['うん！　また来るね、千鶴さん！'] },
    { who: 'chizuru', face: 'smile', ev: 'leave', text: ['ふふ。夜明けが近いわ。', '気をつけて、お行きなさい。'] }
  ],
  // 勝った（名前を聞いたあと）
  winNamed: [
    { who: 'chizuru', face: 'laugh', text: ['ふふ、また負けたわ。', '腕を上げたのね、二人とも。'] },
    { who: 'kurenai', face: 'tehe', text: ['へへっ。千鶴さんが、', '強いからだよ！'] },
    { who: 'chizuru', face: 'smile', ev: 'bow', text: ['また、いつでもいらっしゃい。', '札は、いつでも切っておくわ。'] }
  ],
  // 負けた（名前は聞けない）
  lose: [
    { who: 'chizuru', face: 'tease', text: ['ふふ。今夜は、私の勝ちね。'] },
    { who: 'kurenai', face: 'regret', text: ['くう～、くやしい！', 'もう一回、もう一回！'] },
    { who: 'aoi', face: 'wry', text: ['紅、もう夜明けが近いよ。', '……また、来ようね。'] },
    { who: 'chizuru', face: 'smile', ev: 'bow', text: ['いつでもいらっしゃい。', '名乗るのは、勝ってからね。'] }
  ],
  // 引き分け（名前は聞けない）
  tie: [
    { who: 'chizuru', face: 'think', text: ['あら、引き分け。', '名乗るには、あと一歩ね。'] },
    { who: 'kurenai', face: 'wry', text: ['ええー、あとちょっとだったのに！'] },
    { who: 'aoi', face: 'smile', text: ['うん。次は、きっと勝てるね。'] },
    { who: 'chizuru', face: 'smile', ev: 'bow', text: ['ふふ。いつでもいらっしゃい。'] }
  ],
  // 負けた・引き分けた（名前を聞いたあと）
  loseNamed: [
    { who: 'chizuru', face: 'tease', text: ['ふふ。今夜は、私がもらったわ。'] },
    { who: 'kurenai', face: 'wry', text: ['うう、千鶴さん、強い……。', 'でも、次は負けないよ！'] },
    { who: 'chizuru', face: 'smile', ev: 'bow', text: ['また、いつでもいらっしゃい。', '札は、いつでも切っておくわ。'] }
  ],
  // 勝負のあいだの ひとこと（千鶴。ふきだしで出る。16 字まで）
  say: {
    start: 'では、参りましょう。', yakuHers: 'ふふ、役ができたわ。', koikoiHers: 'こいこい。', agariHers: '上がりよ。',
    yakuMine: 'あら、いい手ね。', koikoiMine: 'あら、強気ね。', agariMine: '……お見事。', bigMine: 'まあ……！', flow: '流れ、ね。',
    crane: '松に、鶴。', moon: '芒に、月。', curtain: '桜に、幕。'
  },
  // 遊び方（はじめての回と、メニューから）
  howto: [
    { title: 'こいこいの遊び方　1 / 4', lines: ['花札は、12 の月（花）の札が 4 枚ずつ、ぜんぶで 48 枚。', '同じ月の札どうしを合わせて、取っていきます。', '取った札で「役」を作ると、文（点）がもらえます。', '札の左上の数字が月。同じ数字の札が、合う札です。'] },
    { title: 'こいこいの遊び方　2 / 4', lines: ['手番では、まず手札から 1 枚を場に出します。', '場に同じ月の札があれば、いっしょに取れます。', '次に、山から 1 枚めくります。これも合えば取れます。', '合う札がなければ、出した札は場に残ります。'] },
    { title: 'こいこいの遊び方　3 / 4', lines: ['役ができたら、「上がり」か「こいこい」を選びます。', '上がり　　＝ いまの文をもらって、その局はおしまい。', 'こいこい　＝ 局を続けて、もっと高い役をねらう。', 'こいこいのあと、相手が先に上がると、相手の文が 2 倍。', '7 文以上で上がったときも、文が 2 倍になります。'] },
    { title: 'こいこいの遊び方　4 / 4', lines: ['勝負は 3 局。文の合計が多いほうの勝ちです。', 'スコア ＝ 文 × 100 ＋ こいこいで上がった回数 × 300', '　　　　 ＋ 勝ったら 1000', '札を えらぶ: クリック・タップ、または ← → と Z', 'メニュー（役の一覧・遊び方）: 左の「≡ メニュー」か Esc', '音のオン・オフ: M'] }
  ]
};
if (typeof module !== 'undefined') module.exports = HANA_TALK;
