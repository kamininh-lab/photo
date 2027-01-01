'use strict';
// ============================================================
//  k_codec.js : 四角との通信（放送室の卓と、校内の内線）。いつでも開ける。開いているあいだ、学園の時間は止まる
//    話題 = いまの作戦・敵のこと・道具のこと・学園のこと・おしゃべり。聞いた話は CLS.cdc に残る
//    応援 = おとりの放送・チャイム（10 秒、物音が消える）・監視の灯を止める（15 秒）。区切りごとに 2 回（放送部の心得で 3 回）
//    学園のことは、学校の公式サイトなどで確かめた事だけ。言いまわしは、このゲームのための案
// ============================================================
const CDC = { L: null, i: 0, n: 0, t: 0, cur: 0, left: 2, vu: [], seen: {}, wv: 0 };
const cdcMax = () => 2 + (CLB.hoso ? 1 : 0);
// いまの作戦（場面の id → 話）
const CDC_NOW = {
  gate: [['S', 'serious', 'まず、目の前の二体を。\n青白い輪が見えたら、受けて。'], ['K', 'resolve', 'まかせて！']],
  gym: [['S', 'smile', '体育館は、校庭の東。\n床の光のつぶを、たどって。'], ['A', 'smile', 'うん。ありがとう。']],
  sneak: [['S', 'serious', '右下の丸い地図を見て。\n水色が、よろいの見ている所。'], ['K', 'wonder', 'しゃがむと、小さくなるね！'], ['S', 'smile', '壁ぎわで、壁をたたくと、\n音の方を見に来るみたい。'], ['A', 'cool', '……そのすきに、奥へ。']],
  drill: [['S', 'serious', '輪が青白くちぢむ時に、受けて。\nはじき返せる。'], ['A', 'awaken', 'うん。見えてるよ。']],
  hall: [['S', 'serious', '戸の前に、見はりがいる。\nうしろから、そっと近づいて。'], ['A', 'smile', '胸の火を、小さくするんだね。'], ['S', 'smile', '眠ったら、用具入れへ。\n見つかると、起こされるから。']],
  arena: [['S', 'serious', '灯のまわりは、広い。\n背中を、あずけあって。'], ['K', 'grin', 'いつもどおりってことだね！']],
  bow: [['S', 'smile', '弓道場に、光の弓がある。\nあと、写真部の忘れ物も。'], ['K', 'surprise', '写真部？　なんで弓道場に？'], ['S', 'smile', '……的を撮ってたんだ、ぼくが。']],
  mato: [['S', 'smile', '目もりひとつで、二十五メートル。\n遠いほど、上をねらって。'], ['A', 'cool', '風は、横の目もりで見るんだね。'], ['S', 'smile', '息を止めると、ゆれが止まるよ。']],
  tera: [['S', 'serious', '校庭のよろいを、上からねらって。\n一体ずつ、はしから。'], ['A', 'cool', '仲間の目がない相手からだね。'], ['S', 'smile', '音のする矢で、集めてもいい。\nその間に、うしろがあくから。']],
  toschool: [['S', 'serious', '首をふる灯がある。照らされると、\nよろいに知られる。'], ['K', 'wonder', '射っちゃっても、いい？'], ['S', 'smile', 'うん。止めるだけなら、\nぼくの卓からも、できるよ。']],
  cor1: [['S', 'serious', '廊下に、光の糸が張ってある。\n粉をまくと、よく見えるはず。'], ['A', 'smile', 'レンズごしでも、見えるみたい。'], ['S', 'smile', '教室の、下の小さな窓。\nしゃがめば、くぐれるよ。']],
  lamp2: [['S', 'serious', '三年三組に、大きいのが眠ってる。\n……静かに、灯だけを。'], ['K', 'silly', 'しーっ、だね。しーっ。']],
  chase: [['S', 'shout', '走って！　本館へ！'], ['K', 'surprise', '走ってるー！']],
  chime: [['S', 'serious', '職員室に、かぎがある。\n見はりは三体。'], ['S', 'smile', '保健室の方で、放送を鳴らすよ。\n合図は、机の内線から。']],
  lib: [['S', 'serious', '図書室は、音に気をつけて。\n走ると、すぐ聞こえる。'], ['A', 'cool', 'しゃがんで、棚のかげを、ね。']],
  shiori: [['S', 'smile', 'しおりは、三つ。\n本の色と、同じ棚だよ。'], ['A', 'smile', '図書室らしい、謎だね。']],
  yane: [['S', 'serious', '中庭をわたる方を、屋上から守って。\n先に、灯と見はりを。'], ['K', 'resolve', '下は、まかせて！　上は、おねがい！']],
  ikki: [['S', 'serious', '向こうの屋上に、遠見の兵がいる。\nきらっと光ったら、かくれて。'], ['A', 'cool', '光ってから、二つ数えるくらい。'], ['S', 'smile', '相棒に、おとりをたのめる。\n顔を出したら、そこをねらって。']],
  yard: [['S', 'serious', '機兵の弱い所は、胸の火。\n矢なら、遠くからとどくよ。'], ['K', 'resolve', '近くに来たら、はじき返す！'], ['S', 'smile', '……うん。無理は、しないで。']],
  chem: [['S', 'serious', '東の廊下に、見はりがいる。\n背中を見せたら、外から眠りの矢を。'], ['A', 'cool', '遠くから、そっと、だね。'], ['S', 'smile', '三つの炎の色は、黒板の表と、\nくらべてみて。'], ['K', 'wry', 'リチウムが……えーと。']],
  phys: [['S', 'serious', '灯のまわりに、とばりが張られてる。\nフラスコの光が、きくはず。'], ['A', 'smile', 'ためしてみるね。']],
  piloti: [['S', 'serious', '隊長が、階段の前を ふさいでる。\n……荷物は、通してると思う。'], ['K', 'grin', '箱の出番かな！'], ['S', 'smile', '二階は、家庭科室。\nその札なら、あやしまれないよ。']],
  oto: [['S', 'smile', '四枚の絵の色が、音になるんだ。\n左から、順に。'], ['A', 'smile', 'やさしい音だね。']],
  nest: [['S', 'serious', '大機兵の楔は、四つ。\n屋上からなら、とどく。'], ['A', 'awaken', '光っている所を、ひとつずつ。'], ['S', 'serious', '下のよろいも、上がってくる。\n背中にも、気をつけて。']],
  field: [['S', 'serious', '校庭だよ。……二人とも、\n気をつけて。'], ['K', 'smile', 'うん。いってくる！']],
  boss: [['S', 'serious', '足もとの輪を見て、かわして。\nひざをついたら、胸を。'], ['K', 'resolve', 'わかった！　見てて、四角！']],
};
// 敵のこと（種類 → 話のならび）
const CDC_FOE = {
  h: [[['S', 'serious', 'よろいの中は、からっぽだ。\n胸の火が、動かしてるみたい。'], ['K', 'surprise', 'え、だれも入ってないの！？'], ['A', 'smile', '……それなら、えんりょはいらないね。']], [['S', 'smile', '見つかると、一体が、\nのろしを上げて仲間を呼ぶ。'], ['A', 'cool', '上げきる前に、止めればいいんだね。'], ['S', 'smile', '矢でも、粉のけむりでも。']]],
  c: [[['S', 'serious', '旗のあるのが、隊長。\n正面からは、かたいよ。'], ['A', 'cool', 'はじき返すか、うしろから、だね。']]],
  m: [[['S', 'serious', '大きいのは、よろいが厚い。\nでも、胸の火は、外に出てる。'], ['K', 'grin', 'そこを、ばーん！　だね！']]],
  l: [[['S', 'serious', '浮いてるのは、灯の見はり。\n光の玉を、打ち返せるよ。'], ['K', 'joy', '打ち返せるの！？　野球部だ！']]],
  k: [[['S', 'serious', '首をふる灯は、照らした所を\nよろいに知らせる。'], ['A', 'smile', '光の外を、歩けばいいんだね。'], ['S', 'smile', 'うん。うしろは、見えてない。']]],
  s: [[['S', 'serious', '遠見の兵は、大きな眼鏡で見てる。\nねらう前に、きらっと光る。'], ['A', 'cool', '光が筋になったら、もう来る。'], ['K', 'resolve', 'その前に、かくれる！']]],
  b: [[['S', 'serious', '大機兵は、五つの灯を\n吸ってる。……大きいね。'], ['K', 'smile', 'だいじょうぶ。二人だもん。']]],
};
// 道具のこと（[id, 出る条件, 話]）
const CDC_ITEM = [
  ['radar', () => 1, [['S', 'smile', '丸い地図の水色が、見られる所。\nかくれ場所は、緑の四角。'], ['A', 'smile', '足音の輪も、見えるんだね。']]],
  ['wall', () => 1, [['S', 'smile', 'しゃがんで、壁におしつけると、\n張りつける。角から、のぞけるよ。'], ['K', 'grin', '忍者みたい！']]],
  ['hide', () => 1, [['S', 'smile', '用具入れの中で、しゃがむを\nおし続けると、心がしずまる。'], ['A', 'smile', '黙想だね。……すこし、元気になる。']]],
  ['smoke', () => SH.smoke > 0, [['S', 'smile', '黒板消しの粉は、よくけむる。\n光の糸も、うかび上がるよ。'], ['K', 'silly', '黒板消しって、すごいんだね……。']]],
  ['dan', () => SH.dan, [['S', 'smile', '箱の札と、場所を合わせて。\n「図書」なら、図書室や教室。'], ['K', 'wonder', '体育館で「図書」だと？'], ['S', 'smile', '……あやしい、と思うよ。']]],
  ['bow', () => SH.hasB, [['S', 'smile', '光の矢は、気づいていない相手なら、\n頭か胸に、一本で足りる。'], ['A', 'cool', 'うん。落ちついて、ねらうね。']]],
  ['lens', () => SH.lens, [['S', 'smile', '手すりに寄ると、ひじがのって、\nゆれが小さくなる。'], ['A', 'smile', 'しゃがむと、もっと、ね。'], ['S', 'smile', '……写真も、同じなんだ。']]],
  ['duo', () => SH.lens, [['S', 'smile', 'のぞいたまま、入れかわるの合図で、\nもう一人にも、ねらってもらえる。'], ['K', 'grin', 'せーの、で射るんだね！']]],
  ['nemu', () => SH.nemu > 0, [['S', 'smile', '眠りの矢は、頭ならすぐ。\n体だと、少しかかる。'], ['A', 'smile', '音もしないし、やさしい矢だね。']]],
  ['kabu', () => SH.kabu > 0, [['S', 'smile', '鏑矢は、鳴りながら飛ぶ。\n落ちた所へ、よろいが集まる。'], ['K', 'joy', 'かけっこの、よーいドンだ！']]],
  ['flask', () => SH.flask > 0, [['S', 'smile', '光るフラスコは、とばりを消す。\nよろいも、目がくらむよ。'], ['A', 'smile', '理科棟の、たからものだね。']]],
  ['club', () => CLS.got.size > 0, [['S', 'smile', '入部届、いくつ集めた？'], ['K', 'joy', '{n} 個！　いそがしいよー。'], ['S', 'smile', '……ほんとに、ぜんぶ入る気？']]],
];
// 学園のこと（確かめた事だけ）
const CDC_GAK = [
  ['kokun', [['S', 'smile', '校訓は、潑溂・躍進・玲瓏。'], ['K', 'blank', 'れいろう？'], ['S', 'smile', '玉どうしがふれあって、\n冴えた音でひびくこと。'], ['A', 'smile', '……きれいな言葉だね。']]],
  ['tera', [['S', 'smile', 'ここは昔、玉龍山 福昌寺という、\nお寺だったんだ。'], ['A', 'smile', 'だから、玉龍なんだね。'], ['S', 'smile', '五百年、つづいたんだって。\n学問の寺としても、有名だった。']]],
  ['ishi', [['S', 'smile', '体育館を建てる時に、土の中から\n大きな石が出たんだ。'], ['K', 'wonder', 'たからの地図！？'], ['S', 'smile', 'お寺の、踏み石。まん中が、\nすりへって、へこんでる。'], ['A', 'smile', 'たくさんの人が、歩いたんだね。']]],
  ['kosho', [['S', 'smile', '校章の三つの葉は、龍舌蘭。\n知・徳・体なんだって。'], ['K', 'joy', 'あたしは、体！'], ['A', 'tease', '……知ってた。']]],
  ['monrei', [['S', 'smile', '朝と帰りは、門で立ち止まって、\n一礼する。門礼っていうんだ。'], ['K', 'smile', 'あたしたちも、さっきした！'], ['S', 'smile', 'うん。……見てた。']]],
  ['mm', [['S', 'smile', '朝の M&M は、十分間。\n火曜と木曜は、数学。'], ['A', 'smile', '水曜と金曜は、英語だね。'], ['K', 'tehe', '……あたし、金曜だけ元気。']]],
  ['mokuso', [['S', 'smile', '授業の二分前に、席について、\n一分前から、黙想する。'], ['A', 'cool', '静かになる、あの時間が好き。'], ['K', 'tehe', 'あたし、たまに寝てる……。']]],
  ['seiso', [['S', 'smile', '清掃は、心磨きの時間。\nいすは、机に上げて運ぶ。'], ['K', 'grin', 'じゃあ今は、学園まるごと\n大そうじ中だね！']]],
  ['hiryu', [['S', 'smile', '自学ノートの名前は、「飛龍」。'], ['A', 'smile', '一ページずつ、飛んでいくんだね。'], ['S', 'smile', '……その言い方、いいな。']]],
  ['taiiku', [['S', 'smile', '体育祭は、六月。\n應援團の声が、校庭じゅうに響く。'], ['K', 'joy', '紅組なら、まかせて！'], ['A', 'tease', '……そのままだね。']]],
  ['shoryu', [['S', 'smile', '文化祭は、昇龍祭。ステージに、\n展示に、中学生の合唱。'], ['K', 'smile', 'あの看板、かっこよかった！'], ['S', 'smile', '……ありがとう。塗ったの、ぼくだ。']]],
  ['kangaku', [['S', 'smile', '五月の開校記念日は、勧学祭。\n福昌寺の若いお坊さんたちが、'], ['S', 'smile', '修行と学問に、はげんだこと。\nそれが、名前のもとなんだ。'], ['A', 'smile', '学ぶことを、すすめる日だね。']]],
  ['gyokuchu', [['S', 'smile', '春には、玉中戦がある。\nほかの高校との、運動部の勝負。'], ['K', 'resolve', '燃えるやつだ！']]],
  ['reiro', [['S', 'smile', '冬の玲瓏戦は、クラス対抗の、\nごみ拾い。量と種類で、点がつく。'], ['K', 'surprise', '勝負なの！？'], ['S', 'smile', 'うん。けっこう、本気だよ。']]],
  ['tako', [['S', 'smile', '中学の生徒会が、受験の三年生に、\n小さなタコを贈るんだ。'], ['K', 'wonder', 'タコ？'], ['S', 'smile', 'オクトパス。……「置くと、パス」。'], ['A', 'smile', 'ふふっ。すてきなお守りだね。']]],
  ['naigote', [['S', 'smile', '高一の探究の発表会は、\n「ないごてフェス」。'], ['A', 'smile', 'ないごて。……「なぜ」だね。'], ['S', 'smile', 'うん。なぜ、から始まるんだ。']]],
  ['tosho', [['S', 'smile', '図書室には、二万冊より多く、\n本があるんだ。'], ['A', 'puzzled', '全部読んだら、何年かかるかな。'], ['K', 'surprise', '読む気なの！？']]],
  ['kyudo', [['S', 'smile', '弓道場は、二階建て。\n雨の日も、引けるんだって。'], ['A', 'smile', 'いいな。……音が、きれいそう。']]],
  ['gakushoku', [['S', 'smile', '学食は、昼休みに開く。\nアイスは、高校生だけなんだ。'], ['K', 'sad', 'えー！　中学生、かわいそう！']]],
  ['ayumi', [['S', 'smile', 'もとは、市立の中学校と、\n高等女学校だったんだって。'], ['A', 'smile', '今は、中学と高校が、いっしょ。'], ['S', 'smile', '六年かけて、通える所なんだ。']]],
];
// おしゃべり
const CDC_CHAT = [
  ['c1', [['S', 'smile', '……その服、あつくない？'], ['K', 'grin', '衣装だから！　気合い！'], ['A', 'wry', '……演劇部だからね。']]],
  ['c2', [['K', 'smile', '四角は、お昼たべた？'], ['S', 'smile', 'パンを一口。……止まったから、\nまだ、口の中にある気がする。'], ['A', 'puzzled', 'それは……たいへんだね。']]],
  ['c3', [['A', 'smile', 'その放送室、一人で平気？'], ['S', 'smile', 'うん。機械が、たくさんあるから。\nにぎやかだよ。'], ['K', 'wry', '……にぎやか、かなあ。']]],
  ['c4', [['S', 'smile', '二人は、けんかする？'], ['K', 'tehe', 'する。プリンのこととかで。'], ['A', 'cool', '……あれは、私のプリンだった。']]],
  ['c5', [['K', 'wonder', '眼鏡、だれが選んだの？'], ['S', 'smile', 'ぼく。よく見えれば、\nなんでもよかったんだけど。'], ['A', 'smile', 'にあってるよ。']]],
  ['c6', [['S', 'smile', '望遠レンズで、何を見る？'], ['A', 'smile', '桜島。……天気のいい日に。'], ['K', 'joy', '学食の、アイスの残り！']]],
  ['c7', [['S', 'smile', '写真は、止まった時間なんだ。'], ['A', 'cool', '……今の学園みたいに？'], ['S', 'serious', 'うん。でも、写真は見たあと、\nまた動けるから、いいんだ。']]],
  ['c8', [['K', 'smile', '箱の中って、けっこう落ちつく。'], ['A', 'smile', 'ほんと。……ちょっと、せまいけど。'], ['S', 'smile', '……二人とも、かわってるね。']]],
  ['c9', [['S', 'smile', '足音で、どっちか分かるように\nなってきたよ。'], ['K', 'surprise', 'え、どうちがうの！？'], ['S', 'smile', '元気な方と、静かな方。']]],
  ['c10', [['A', 'smile', '四角は、将来なにになりたい？'], ['S', 'smile', '……役に立つものを、作る人。\nだれかが、笑うようなの。'], ['K', 'smile', '……うん。なれるよ。']]],
  ['c11', [['S', 'smile', 'そのかけ声、だれが考えたの？'], ['K', 'joy', 'あたし！'], ['A', 'tease', '……もうすこし、短いのもあるよ？']]],
  ['c12', [['K', 'wonder', 'ねえ、四角って本名？'], ['S', 'smile', 'うん。よく聞かれる。'], ['A', 'smile', 'すてきな名前だよ。角があって。'], ['S', 'smile', '……それ、ほめてる？']]],
  ['c13', [['S', 'smile', '今日のこと、だれかに話しても、\n信じてもらえないだろうな。'], ['K', 'grin', 'じゃあ、三人のひみつ！'], ['S', 'smile', '……三人か。いいね。']]],
  ['c14', [['A', 'smile', 'その機械、自分で直したの？'], ['S', 'smile', '半分くらい。あとは……\nたたくと、直る。'], ['K', 'joy', 'わかる！']]],
  ['c15', [['S', 'smile', '紅さんは、いつも走ってるね。'], ['K', 'grin', 'とまると、考えちゃうから！'], ['A', 'smile', '……考えるのは、私がするね。']]],
  ['c16', [['S', 'smile', '昼休みって、いちばん音が多い。'], ['S', 'smile', '……ないと、分かるんだ。\nあれは、いい音だったって。'], ['A', 'smile', 'とりもどそうね。すぐに。']]],
];
const CDC_T = ['いまの作戦', '敵のこと', '道具のこと', '学園のこと', 'おしゃべり'];
function cdcPick(L, key) { const v = CDC.seen; let q = L.find(x => !CLS.cdc.has(key + x[0])) || L.find(x => !v[key + x[0]]); if (!q) { for (const x of L) delete v[key + x[0]]; q = L[0]; } v[key + q[0]] = 1; CLS.cdc.add(key + q[0]); return q[1]; }
function cdcLines(k) {
  if (k === 0) { const id = MIS.on ? 'mis' : SM.s ? SM.s.id : 'gate', L = MIS.on ? MIS.m.cdc : CDC_NOW[id]; CLS.cdc.add('n' + (MIS.on ? MIS.m.id : id)); return L || [['S', 'smile', '光のつぶの方へ、進んで。\n……ここから、見てる。']]; }
  if (k === 1) { const K = [...new Set(FOES.filter(f => foeAlive(f)).map(f => f.k))], P0 = K.length ? K : ['h'], L = []; for (const q of P0) (CDC_FOE[q] || []).forEach((x, i) => L.push([q + i, x])); return cdcPick(L.length ? L : [['h0', CDC_FOE.h[0]]], 'f'); }
  if (k === 2) return cdcPick(CDC_ITEM.filter(q => q[1]()).map(q => [q[0], q[2]]), 'i'); return cdcPick(k === 3 ? CDC_GAK : CDC_CHAT, k === 3 ? 'g' : 'c');
}
function codecOpen() {
  if (ST.mode !== 'story' || KE.on || ST.cine || ST.panel || bothDown() || PL.box && PL.sp > 0.3) { sfx('no'); return; } if (PL.scope) lensOut(true); vqClear(); CDC.L = null; CDC.cur = 0; const f = (w, n) => '<div class="cf ' + n + '"><img alt="" id="cd' + n + '"><span>' + WHO[w].nm + '</span></div>', me = ACT ? 'A' : 'K';
  panelOpen('<div class="cd"><div class="cdh"><b>校内放送　卓</b><i id="cdL"></i><span>内線</span></div><div class="cdm">' + f('S', 's') + '<canvas id="cdV" width="300" height="150"></canvas><div class="cf m"><img alt="" id="cdm"><span id="cdn">' + WHO[me].nm + '</span></div></div><div class="cdt"><b id="cdw"></b><p id="cdp"></p></div><div class="cdb">' + CDC_T.map((s, i) => '<button data-k="' + i + '" type="button"><small>' + (i + 1) + '</small>' + s + '</button>').join('') + '</div><div class="cdb ou"><em id="cdr"></em>' + ['おとりの放送', 'チャイム（10 秒）', '監視の灯を止める'].map((s, i) => '<button data-k="' + (5 + i) + '" type="button"><small>' + (6 + i) + '</small>' + s + '</button>').join('') + '<button data-k="8" type="button" class="x">切る</button></div></div>', { tick: cdcTick, key: cdcKey, pad: cdcPad, cdc: 1 });
  for (const b of document.querySelectorAll('.cdb button')) b.onclick = () => cdcHit(+b.dataset.k); $('panel').querySelector('.cdm').onclick = cdcNext; $('panel').querySelector('.cdt').onclick = cdcNext; cdcFace('S', 'smile'); cdcFace(me, ACT ? 'smile' : 'smile'); sfx('codec'); cdcLeft(); cdcCur(); cdcSay([['S', 'smile', once('cdc0') ? '……聞こえてる。\n何でも、きいて。' : ['うん。どうしたの？', '……聞こえてるよ。', '放送室です。……なんてね。'][Math.floor(Math.random() * 3)]]]);
}
function cdcLeft() { const e = $('cdr'); if (e) e.textContent = '応援　あと ' + CDC.left + ' 回'; document.querySelectorAll('.cdb.ou button:not(.x)').forEach(b => b.classList.toggle('no', CDC.left <= 0 || !AL.on)); }
function cdcCur() { document.querySelectorAll('.cdb button').forEach(b => b.classList.toggle('cur', +b.dataset.k === CDC.cur && IN.kind !== 'touch')); }
function cdcFace(w, f) { const im = $(w === 'S' ? 'cds' : 'cdm'); if (!im) return; const u = faceOf(w, f); if (im.src !== u) im.src = u; if (w !== 'S') { $('cdn').textContent = WHO[w].nm; im.parentNode.style.setProperty('--c', WHO[w].c); } document.querySelectorAll('.cf').forEach(e => e.classList.toggle('on', e.contains(im))); }
function cdcSay(L) { CDC.L = L; CDC.i = -1; cdcNext(true); }
function cdcNext(st) {
  const C = CDC; if (!C.L) return; const l = C.L[C.i]; if (st !== true && l && C.n < C.len) { C.n = C.len; cdcType(); return; } C.i++; if (C.i >= C.L.length) { C.L = null; $('cdw').textContent = ''; $('cdp').textContent = '話題を、えらんでね。'; $('cdp').className = 'q'; return; }
  const q = C.L[C.i]; C.tx = q[2].replace('{n}', CLS.got.size); C.len = C.tx.length; C.n = 0; C.w = q[0]; cdcFace(q[0], q[1]); $('cdw').textContent = WHO[q[0]].nm; $('cdw').style.color = WHO[q[0]].c; $('cdp').className = ''; cdcType(); if (st !== true) sfx('tynx');
}
function cdcType() { const p = $('cdp'); if (p) p.textContent = CDC.tx.slice(0, Math.floor(CDC.n)); }
function cdcHit(k) {
  if (k === 8) { sfx('codec2'); panelClose(); save(); return; } CDC.cur = k; cdcCur(); if (k < 5) { sfx('btn'); cdcSay(cdcLines(k)); return; } if (CDC.left <= 0) { sfx('no'); cdcSay([['S', 'serious', 'ごめん。卓が、熱くなってて……。\n次の区切りまで、待って。']]); return; } if (!AL.on) { sfx('no'); cdcSay([['S', 'smile', 'ここは、いらないと思う。\n……とっておくね。']]); return; }
  CDC.left--; if (ST.story) ST.story.sup = (ST.story.sup || 0) + 1; if (k === 5) { panelClose(); decoyAsk(); return; } panelClose(); if (k === 6) { AL.chime = 10; sfx('chime'); if (typeof auChime === 'function') auChime(false); say([['S', 'smile', 'チャイムを、鳴らすよ。\n十秒だけ、足音が消える。']], { pr: 2 }); } else { AL.off = 15; sfx('camoff'); say([['S', 'smile', '監視の灯、止めた。\n十五秒だけ、だよ。']], { pr: 2 }); } storyEvt('sup', k);
}
// おとりの放送：いちばん近い敵たちから見て、二人と反対がわの部屋で鳴らす
function decoyAsk() {
  let b = null, bs = -1e9; for (const r of ROOMS) { if (isOut(r) || r.pass || Math.abs(r.y - P.y) > 1.6) continue; const x = clamp(P.x, r.x0 + 1, r.x1 - 1), z = clamp(P.z, r.z0 + 1, r.z1 - 1), d = Math.hypot(x - P.x, z - P.z); if (d < 9 || d > 34) continue; let n = 0; for (const f of FOES) if (foeAlive(f) && !f.K.fly && !f.lock && Math.abs(f.y - P.y) < 2) { const e = Math.hypot(f.x - x, f.z - z); if (e < 24) n += 1 - e / 40; } const s = n * 3 - Math.abs(d - 18) * 0.05; if (s > bs) { bs = s; b = [x, r.y, z, r]; } }
  if (!b) { const a = P.yaw + Math.PI * 0.5; b = [P.x + Math.sin(a) * 18, P.y, P.z - Math.cos(a) * 18, null]; } sfx('decoy', b[0], b[1] + 2, b[2]); noise(b[0], b[1], b[2], 28, 'call'); alRing(b[0], b[1], b[2], 16, 'call'); say([['S', 'smile', (b[3] ? '「' + b[3].name + '」の方' : 'はなれた所') + 'で、\n放送を鳴らした。いまのうちに。']], { pr: 2 }); storyEvt('sup', 5);
}
const cdcMove = d => { const K = [0, 1, 2, 3, 4, 5, 6, 7, 8], i = K.indexOf(CDC.cur); CDC.cur = K[(i + d + K.length) % K.length]; cdcCur(); sfx('tyN'); };
function cdcKey(e) { const k = e.code, n = /^(Digit|Numpad)([1-8])$/.exec(k); if (n) cdcHit(+n[2] - 1); else if (k === 'KeyT' || k === 'Escape' || k === 'Backspace') cdcHit(8); else if (k === 'Enter' || k === 'NumpadEnter' || k === 'KeyE' || k === 'Space') { if (CDC.L) cdcNext(); else cdcHit(CDC.cur); } else if (k === 'ArrowRight' || k === 'KeyD') cdcMove(1); else if (k === 'ArrowLeft' || k === 'KeyA') cdcMove(-1); else if (k === 'ArrowDown' || k === 'KeyS') cdcMove(CDC.cur < 5 ? 5 : 1); else if (k === 'ArrowUp' || k === 'KeyW') cdcMove(CDC.cur > 4 ? -5 : -1); }
function cdcPad(i) { if (i === 0 || i === 2 || i === 3) { if (CDC.L) cdcNext(); else cdcHit(CDC.cur); } else if (i === 1 || i === 9 || i === 11) cdcHit(8); else if (i === 15) cdcMove(1); else if (i === 14) cdcMove(-1); else if (i === 13) cdcMove(CDC.cur < 5 ? 5 : 1); else if (i === 12) cdcMove(CDC.cur > 4 ? -5 : -1); }
function cdcTick(dt) {
  const C = CDC; C.t += dt; let v = 0; if (C.L && C.n < C.len) { const o = Math.floor(C.n / 3); C.n = Math.min(C.len, C.n + dt * 40); if (Math.floor(C.n / 3) !== o) sfx('ty' + C.w); cdcType(); v = 1; } C.wv += (v - C.wv) * Math.min(1, dt * 9); const c = $('cdV'); if (!c) return; const cw = Math.round((c.clientWidth || 300) * 1.5), ch = Math.round((c.clientHeight || 150) * 1.5); if (Math.abs(c.width - cw) > 2 || Math.abs(c.height - ch) > 2) { c.width = cw; c.height = ch; } const g = c.getContext('2d'), sc = c.height / 150, W = c.width / sc, H0 = 150; g.setTransform(sc, 0, 0, sc, 0, 0); g.clearRect(0, 0, W, H0);
  // 音の大きさの針と、棒
  const n = 15; for (let i = 0; i < n; i++) { const a = Math.max(0.05, C.wv * (0.35 + 0.65 * Math.abs(Math.sin(C.t * (5 + i * 0.7) + i * 2.1))) * (1 - Math.abs(i - 7) / 11)), h = Math.round(a * 9); for (let j = 0; j < 9; j++) { g.fillStyle = j < h ? (j > 6 ? '#ff7d6a' : j > 4 ? '#ffd76a' : '#7fe0b8') : 'rgba(160,185,235,.13)'; const bw = (W - 22) / n; g.fillRect(11 + i * bw, H0 - 32 - j * 12, bw * 0.76, 9); } } g.fillStyle = 'rgba(200,215,250,.55)'; g.font = '700 11px sans-serif'; g.textAlign = 'center'; g.fillText('放 送 室　⇄　' + (ST.room ? ST.room.name : '校内'), W / 2, H0 - 9, W - 12);
  const l = $('cdL'); if (l) l.className = Math.sin(C.t * 6) > 0 ? 'on' : '';
}
