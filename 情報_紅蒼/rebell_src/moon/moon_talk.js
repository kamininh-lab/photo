// 志布志「紅い月へ」: 会話と無線。M.TALK.<場面> = [{who, face, text: [1 行, 2 行], cap, ev, need}]、M.RADIO.<id> = [[who, face, 1 行, 2 行], …]
//   ユーザーの答え（2026-12-23）: 先生がひなたの艇を宇宙船に改造 / 紅と蒼が 1 機、咲とひなたは僚機 / 最後は帝国の月面要塞 / 光を取り返し「君」は帝王と分かる / 千鶴は出すが動画は使わない。
//   そのほか（星砂号の名前・翼の布・光を煮つめる炉・角崎卿の花の壁・千鶴の助太刀・無線の一声・朝の港）は私の解釈。
//   実在のこと（出典で確かめたものだけ）: 志布志の名の由来の言い伝え（内閣府の地域再生計画の資料）/ 枇榔島はビロウの林（環境省）/ 志布志港。
//   need: 'met' = 花札の寄り道で千鶴が名乗っている / 'new' = まだ。ev は moon_main.js が見る合図
//   字数: 場面は 1 行 29 字・2 行まで、無線は 1 行 22 字・2 行まで
(function (root) {
  'use strict';
  var M = root.MOON;
  M.WHO = {
    kurenai: { name: '紅', kana: 'くれない', c: '#ff5a86', side: 0 }, aoi: { name: '蒼', kana: 'あおい', c: '#58b8ff', side: 1 }, saki: { name: '大倉', kana: 'おおくら', c: '#7ad8ff', side: 1 }, hinata: { name: 'ひなた', kana: '', c: '#ffc24a', side: 1 },
    sannomiya: { name: '三ノ宮', kana: 'さんのみや', c: '#9cc0ff', side: 1 }, tamarin: { name: 'たまりん', kana: '', c: '#7dffb0', side: 0 }, kado: { name: '角崎卿', kana: 'かどさききょう', c: '#d8a8ff', side: 1 }, chizuru: { name: '千鶴', kana: 'ちづる', c: '#ff9a9a', side: 0 }, voice: { name: '――', kana: '', c: '#ff4a4a', side: 1 }
  };
  M.TALK = {
    port: [
      { who: 'hinata', face: 'surprise', cap: '―― 夜　志布志の港 ――', ev: 'ship', text: ['これ……ほんとに、あたしの艇？', '翼が、はえてるんだけど！'] },
      { who: 'sannomiya', face: 'confident', ev: 'front', text: ['内之浦の光を見て、部品を積んでかけつけた。', 'きみの浮き艇を、宇宙船に組みかえたんだ。'] },
      { who: 'tamarin', face: 'smile', text: ['ぼくも てつだったよ！', 'ねじ、いーっぱい まわしたの！'] },
      { who: 'hinata', face: 'cheer', text: ['すっごい……！　ねえ、名前つけていい？', '島の砂から――「星砂号」！'] },
      { who: 'kurenai', face: 'joy', text: ['星砂号！　いいね、それ！'] },
      { who: 'aoi', face: 'puzzled', ev: 'wing', text: ['この翼、いろんな布が縫ってある……。', '先生、これは？'] },
      { who: 'sannomiya', face: 'smile', text: ['港の人たちが、持ちよってくれたんだ。', '帆に、のれんに、大漁旗。どれも宝物だよ。'] },
      { who: 'saki', face: 'smile', text: ['志布志の名は、布をささげた人の「志」を', 'たたえて付いた、という言い伝えがあるんです。'] },
      { who: 'kurenai', face: 'cheer', text: ['じゃあ、みんなの志で飛ぶんだね！'] },
      { who: 'hinata', face: 'grin', ev: 'wings', text: ['紅と蒼は、星砂号。あたしは、こっち！', '帝国の艇、もう一つ借りてきちゃった。'] },
      { who: 'saki', face: 'resolve', text: ['私は、マンタさんと行きます。', '先生の守りの膜で、宇宙まで飛べるんです。'] },
      { who: 'aoi', face: 'cool', ev: 'moon', text: ['月のふちの青が、まだ見えるね。', '……光は、あそこで待ってる。'] },
      { who: 'tamarin', face: 'surprise', ev: 'kado', text: ['……あれ？', 'うみのほうに、だれか いるよ！'] },
      { who: 'kado', face: 'elegant', text: ['――よい船ですね。', 'ですが、月は、思うよりも遠い。'] },
      { who: 'kurenai', face: 'anger', text: ['角崎卿！', '光を、返して！'] },
      { who: 'kado', face: 'pleased', text: ['月には、炉がございます。', '青い光を煮つめ、一しずくにする炉が。'] },
      { who: 'aoi', face: 'surprise', text: ['光を、煮つめる……？', 'そんなことをしたら、光は……！'] },
      { who: 'kado', face: 'scheme', ev: 'wall', text: ['しずくが満ちるのは、今夜。', 'あなた方は、ここで月見でも、なさいませ。'] },
      { who: 'hinata', face: 'panic', text: ['うそ、港の出口が、花でふさがれた！', 'これじゃ、飛び立てないよ！'] },
      { who: 'chizuru', face: 'tease', ev: 'boat', text: ['――あら。出航のじゃまは、', '渡し守が、ゆるさないわ。'] },
      { who: 'kurenai', face: 'surprise', need: 'met', text: ['千鶴さん！？'] },
      { who: 'kurenai', face: 'surprise', need: 'new', text: ['えっ、だれ！？', '……きれいな、舟の人！'] },
      { who: 'kado', face: 'surprise', text: ['花札の、渡し守……。', '桜島から、ここまで舟を出しましたか。'] },
      { who: 'chizuru', face: 'smile', ev: 'cards', text: ['ええ。今夜の渡しは、月まで。', 'お代はもう、港の人たちにいただいたの。'] },
      { who: 'chizuru', face: 'resolve', text: ['お行きなさい、二人とも。', '花見のお相手は、私がするわ。'] },
      { who: 'aoi', face: 'smile', need: 'met', text: ['ありがとう、千鶴さん。', '……必ず、もどるね。'] },
      { who: 'aoi', face: 'smile', need: 'new', text: ['ありがとう。……あなたの、名前は？'] },
      { who: 'chizuru', face: 'tease', need: 'new', text: ['ふふ。それは、', '帰ってきてからのお楽しみ。'] },
      { who: 'sannomiya', face: 'determined', ev: 'engine', text: ['エンジン、点火。', '――行っておいで、星砂号！'] },
      { who: 'kurenai', face: 'resolve', text: ['よーし！　紅い月まで、', 'ひとっとびだよ！'] }
    ],
    route: [{ who: 'sannomiya', face: 'think', cap: '―― 月への道 ――', text: ['月へ行く道は、二つある。', '石の帯を抜けるか、光の道を通るかだ。'] }],
    route_open: [{ who: 'aoi', face: 'smile', text: ['小びんが、青い道をさしてる。', '……今なら、通れるよ。'] }],
    route_shut: [{ who: 'aoi', face: 'puzzled', text: ['青い道は、まだうすくて通れないね。', '光のかけらが、もっといるみたい。'] }],
    core: [
      { who: 'aoi', face: 'surprise', cap: '―― 月面要塞　炉の間 ――', text: ['……あれが、炉。', '青い光が、とじこめられてる。'] },
      { who: 'kado', face: 'elegant', ev: 'noise', text: ['「月読の　持てるをち水」……。', 'まもなく、若返りのしずくが満ちます。'] },
      { who: 'kurenai', face: 'anger', text: ['光は、だれかが飲むためのものじゃない！', '海と島に、返してもらうよ！'] },
      { who: 'kado', face: 'dark', text: ['どうぞ、お手並みを。', '……炉は、花のように閉じますゆえ。'] },
      { who: 'aoi', face: 'cool', ev: 'pair', text: ['紅。横へ動くと、部屋がまわるみたい。', '炉のうらがわにも、回りこめるね。'] },
      { who: 'kurenai', face: 'resolve', text: ['うん！　いっしょに、行こう！'] }
    ],
    home1: [
      { who: 'kurenai', face: 'joy', cap: '―― 月からの帰り道 ――', text: ['見て！　光が、ぜんぶ、', 'あたしたちに ついてくる！'] },
      { who: 'aoi', face: 'relief', text: ['小びんが、呼んでるんだね。', '……いっしょに、帰ろう。'] },
      { who: 'kado', face: 'think', ev: 'noise', text: ['……しずくは、満ちませんでしたか。', 'みごとなものです。'] },
      { who: 'hinata', face: 'anger', text: ['角崎卿！？', 'まだ、つながってるの！？'] },
      { who: 'aoi', face: 'puzzled', text: ['教えて。歌の「君」って、', 'だれのことなの。'] },
      { who: 'kado', face: 'elegant', text: ['あれは、願いの歌。', '「君よ、どうか、若返ってください」と。'] },
      { who: 'kado', face: 'dark', text: ['――わが君、', '帝王陛下に。'] },
      { who: 'kurenai', face: 'surprise', text: ['帝王の、ために……！？'] },
      { who: 'voice', face: '', ev: 'voice', text: ['……数が、合わぬ。'] },
      { who: 'saki', face: 'trouble', ev: 'cut', text: ['通信が、切れました……。', 'いまの声は、いったい……？'] },
      { who: 'aoi', face: 'cool', text: ['……わからない。でも、この光は、', 'もう、だれにもわたさないよ。'] }
    ],
    home2: [
      { who: 'hinata', face: 'surprise', cap: '―― 夜明け　大隅の海 ――', ev: 'flow', text: ['あっ……光が、', 'ひとりでに、南へ流れてく！'] },
      { who: 'aoi', face: 'smile', text: ['大隅から、道の島をたどって。', '……海へ、帰っていくんだね。'] },
      { who: 'hinata', face: 'cry', text: ['あたしの島まで……', 'ちゃんと、とどくかな。'] },
      { who: 'saki', face: 'joy', ev: 'high', text: ['とどきます。きっと、もう、', '島の海も光っていますよ。'] },
      { who: 'kurenai', face: 'cheer', text: ['おかえりー！　みんなの光！'] }
    ],
    home3: [
      { who: 'tamarin', face: 'smile', cap: '―― 朝　志布志の港 ――', ev: 'harbor', text: ['おかえりー！', 'みんな、おかえりなさーい！'] },
      { who: 'sannomiya', face: 'smile', ev: 'ship', text: ['よく帰ってきたね。', '翼の布も、一枚も欠けていないよ。'] },
      { who: 'chizuru', face: 'relief', ev: 'boat', text: ['おかえりなさい。', '……帰りの舟は、いらなかったわね。'] },
      { who: 'kurenai', face: 'grin', need: 'met', text: ['千鶴さん！　ありがとう！', '……あれ、角崎卿は？'] },
      { who: 'kurenai', face: 'wonder', need: 'new', text: ['舟のお姉さん！　ねえ、', '名前、教えて！'] },
      { who: 'chizuru', face: 'tease', need: 'new', text: ['ふふ。桜島の桟橋へ、いらっしゃい。', '花札で勝ったら、教えてあげる。'] },
      { who: 'aoi', face: 'puzzled', need: 'new', text: ['うん、きっと行くね。', '……角崎卿は、どうしたの？'] },
      { who: 'chizuru', face: 'think', text: ['月の青が消えるのを見て、帰っていったわ。', '負けたのに、少し、うれしそうだった。'] },
      { who: 'aoi', face: 'puzzled', ev: 'moon', text: ['紅い月は、まだ、あそこにあるね。', '……帝王は、なにを数えていたんだろう。'] },
      { who: 'saki', face: 'smile', text: ['わからないことは、まだあります。', 'でも、光は、みんなの所へ帰りました。'] },
      { who: 'kurenai', face: 'resolve', text: ['うん！　帝王が、なにをしようとしてても、', 'あたしたちは、負けないよ！'] },
      { who: 'hinata', face: 'grin', text: ['じゃ、まずは朝ごはん！', '港のおばちゃんたちが、呼んでるよ！'] },
      { who: 'kurenai', face: 'cheer', ev: 'end', text: ['へへっ、さんせーい！'] }
    ]
  };
  // 無線（飛んでいるあいだ、左下に出る）
  var K = 'kurenai', A = 'aoi', S = 'saki', H = 'hinata', T = 'sannomiya', B = 'tamarin', D = 'kado';
  M.RADIO = {
    // 区間① 志布志湾の空
    bay1: [[T, 'calm', '聞こえるかい。まずは、湾の上で', '機体に慣れるんだ。'], [K, 'grin', '了解、先生！', 'よーし、いくよー！']],
    bay2: [[A, 'cool', '前から、編隊だね。', 'かたい敵は紅、速い敵は私が得意。']],
    ship: [[T, 'serious', '帝国の警備艇だ。装甲の厚い相手には、', '紅の砲がよく効くよ。']],
    ram: [[H, 'panic', 'つっこんでくる！', 'くるっと回って、はじいて！']],
    isle: [[S, 'smile', '右の島は、枇榔島です。', 'ビロウの林が、きれいですね。']],
    climb: [[T, 'confident', 'よし、上昇だ。', '雲の上まで、一気に上がるよ。'], [A, 'relief', 'うん。……空の色が、', '変わっていくね。']],
    stealer: [[B, 'surprise', 'あっ！　あのこ、ひかりを', 'すいとる きかいだよ！']],
    missile: [[S, 'resolve', 'ミサイル艇です！', '追ってくる弾は、撃ち落とせます。']],
    heavy: [[A, 'cool', '重い砲艇……。', '紅、おねがい。'], [K, 'cheer', 'まかせて！']],
    space1: [[T, 'calm', '空気が、ほとんど無くなった。', 'ここはもう、宇宙の入り口だ。']],
    harpy0: [[S, 'surprise', '上から、大きな影……！', '気をつけてください！']],
    harpy1: [[T, 'serious', '迎撃艦ハルピュイアだ。', '左右のエンジンをねらうんだ！']],
    harpy2: [[A, 'surprise', 'エンジンは、止まったよ。', '……おなかの砲が、開く！']],
    harpy3: [[K, 'joy', 'やったぁ！', 'これで、空は晴れたね！']],
    exit: [[T, 'determined', '大気の外へ出るよ。', '翼の布を信じて、まっすぐだ。']],
    earth: [[S, 'surprise', '……地球って、', 'こんなに、青いんですね。'], [H, 'cheer', 'あっ、あたしの島、見える！', '……ちっちゃいなあ。'], [A, 'puzzled', '月のふちの青が、さっきより', 'うすくなってる……。'], [K, 'resolve', '光が、消えちゃう前に。', '……いそごう！']],
    // 区間② 帝国の艦隊
    run1: [[A, 'cool', '帝国の艦隊……。', '道が、ぜんぶ ふさがれてる。'], [K, 'resolve', 'だったら、艦と艦の', 'あいだを、ぬけるよ！']],
    runfire: [[S, 'surprise', '細い光が見えたら、砲が来ます！', '光と光の、あいだへ！']],
    runger: [[T, 'serious', '装甲戦艦、ゲリュオンだ。', '三つの体で、道をふさいでいる。'], [K, 'grin', 'だいじょうぶ！　まん中に、', 'すき間が、あいてるもん！']],
    runwreck: [[H, 'surprise', 'うわあ、こわれた艦だらけ！', 'ぶつからないようにね！']],
    runhold: [[A, 'cool', '輸送艦のおなかを、ぬけよう。', '扉が動くよ。よく見てね。']],
    runlast: [[K, 'surprise', '出たっ！　……うわ、', 'まだ、こんなにいる！'], [S, 'resolve', '旗艦を守る、さいごの列です！', 'すきまが、どんどん動きます！']],
    runend: [[K, 'cheer', 'ぬけるよーっ！', '……見えた、あれが旗艦だね！']],
    fleet1: [[T, 'serious', '艦隊の、まん中へ出た。', '大きいのが、旗艦ケートスだよ。']],
    fleet2: [[T, 'confident', '盾の発生機が、甲板に三つある。', '印のついた所を、ねらうんだ。']],
    fleet3: [[H, 'grin', 'ここは、どこへでも飛べるよ！', '下を入れて加速で、宙返り！']],
    fleethint: [[S, 'resolve', '画面のふちの矢印が、', '発生機のある方向です！']],
    // ② の三つの幕（白帆の船団・ゲリュオン・総攻撃）
    ally1: [[T, 'smile', '間に合ったね。つかまえた船を直して、', '港の白い布を、翼にしたんだ。'], [K, 'joy', 'わあ、白い帆が、いっぱい！', 'みんなの志、来てくれた！']],
    ally2: [[T, 'calm', '船に、人は乗っていない。', 'ここから、私が動かすよ。']],
    relay1: [[K, 'surprise', 'でっか……！', 'あれ、どうやって止めるの？'], [A, 'cool', '盾に光を送ってる艦が、いるよ。', 'あれを、先にしずめようね。']],
    relay2: [[A, 'surprise', '光を送る艦が、まだいるよ。', '横と、うしろも見てね。']],
    farfire: [[S, 'surprise', '赤い線は、ねらわれている合図です！', '線から、はなれてください！']],
    farmis: [[H, 'panic', '遠くから、ミサイル！', '撃ち落としちゃって！']],
    ally_help: [[T, 'worry', '味方の船が、おそわれている！', '印の敵を、追いはらってくれ！']],
    ally_help2: [[H, 'surprise', 'また、船がねらわれてる！', '印の敵を、おねがい！']],
    ally_ok: [[T, 'smile', '助かったよ、ありがとう。', 'あの船も、いっしょに戦うよ。']],
    ally_ok2: [[A, 'relief', 'うん、まにあったね。', 'あの船も、無事だよ。']],
    ally_lost: [[A, 'sad', '……船が、しずんでいく。', '残りの船は、守ろうね。']],
    ally_hurt: [[T, 'determined', 'だいぶ、やられた。でも、', 'まだ飛べる。布の翼は強いよ。']],
    ger1: [[T, 'serious', '装甲戦艦、ゲリュオン……。', '三つの体をもつ、巨人の名だ。']],
    ger2: [[K, 'surprise', 'でっかい！　でも、近くなら', 'ねらいほうだいだね！'], [A, 'cool', '横の砲を、ぜんぶ止めよう。', '船にそって、飛んでね。']],
    ger_eng: [[T, 'confident', '砲は、止まった！　次は、', 'うしろのエンジンだ。']],
    ger_bri: [[A, 'surprise', '艦橋の守りが、消えたよ。', 'いまだね、紅。']],
    ger_end: [[K, 'joy', '折れた……！　やったよ、蒼！', 'あとは、旗艦だけだね！']],
    all1: [[T, 'determined', '全部の船で、前へ出る！', '旗艦の盾を、消してくれ！']],
    horn: [[H, 'cheer', '無線から、汽笛が聞こえるよ！', 'みんなの船が、鳴らしてる！']],
    // ほかの区間の戦い（① 巡洋艦・③A 待ちぶせ・③B 高速艦・④ 谷の空・脱出の追っ手）
    cru1: [[H, 'panic', 'うわ、下！　雲の中から、', 'でっかい船が来るよ！']],
    cru2: [[T, 'confident', '巡洋艦だ。甲板の砲を止めれば、', '艦橋の守りが消えるよ。']],
    cru_end: [[K, 'joy', 'やった！　雲の中へ、', 'しずんでいくよ！']],
    cru_go: [[A, 'cool', '……はなれていくね。', '先を、急ごう。']],
    amb1: [[A, 'surprise', '石のかげに、いる……！', '左右から、来るよ！']],
    amb2: [[T, 'serious', '駆逐艦の待ちぶせだ。赤い線が', '止まったら、よけるんだ！']],
    amb_ally: [[T, 'smile', '白帆の船が、追いついたよ。', 'いっしょに、撃とう！']],
    amb_end: [[H, 'grin', 'へへん、かくれても', '見つけちゃうもんね！']],
    par1: [[S, 'surprise', '左に、船が……！', '同じ速さで、ついてきます！']],
    par2: [[K, 'grin', 'よーし、かけっこだね！', 'まず、甲板の砲から！']],
    par_eng: [[A, 'cool', '砲は止まったよ。次は、', 'うしろのエンジンだね。']],
    par_end: [[K, 'joy', 'へへっ、', '置いてっちゃうよ！']],
    par_go: [[A, 'relief', '……曲がっていったね。', 'このまま、行こう。']],
    sky1: [[T, 'determined', '上の空は、船団にまかせてくれ。', '二人は、谷を行くんだ！']],
    fall1: [[H, 'panic', '上！　船が、落ちてくる！', '右へ、よけて！']],
    pur1: [[H, 'panic', 'うしろから、でっかいのが', '追いかけてくるよー！']],
    pur2: [[T, 'determined', '船団、前へ！　みんなで、', 'あの艦を止めるぞ！']],
    pur_end: [[K, 'cheer', '割れた……！　まん中を、', 'つっきるよ！']],
    stealth: [[A, 'cool', 'すがたを消す機体だね。', '近づくと、見えるよ。']],
    gen2: [[T, 'smile', '一つめ！　その調子だ。', 'あと、二つだよ。']], gen1: [[H, 'cheer', '二つめ！', 'あと一つだよ！']],
    shield: [[A, 'surprise', '盾が、消えた！', '船の下の、炉が見えるよ。']],
    cetus_end: [[K, 'joy', '旗艦、とめたよー！', 'みんな、ぶじ？'], [S, 'joy', 'はい！　マンタさんも、', '元気です！']],
    // 区間③A 紅い石の帯
    belt1: [[H, 'surprise', 'わあ、石だらけ！', 'これ、紅い月のかけら？'], [T, 'think', '帝国が、月を掘ったあとの石だ。', 'ぶつからないようにね。']],
    belt2: [[A, 'cool', '石は、撃つと割れるよ。', '道を、つくろうね。']],
    miner: [[T, 'serious', '採掘機だ。石を投げてくるよ。', '紅の砲で、こわすんだ。']],
    mines: [[S, 'resolve', '機雷です！　一つ撃つと、', 'となりも、つられて爆発します。']],
    rocktur: [[H, 'pout', '石の上に、砲台がある！', 'ずるいなあ、もう！']],
    shieldp: [[A, 'cool', '盾を持った機兵だね。', '紅、盾をこわして。'], [K, 'grin', 'はーい！']],
    gorge: [[T, 'calm', 'この先は、石がつまっている。', 'すきまを、抜けるんだ。']],
    crab0: [[B, 'think', 'なんか……', 'おっきいのが、いるよ。']],
    crab1: [[T, 'serious', '採掘機械カルキノスだ。', '左右のハサミから、こわすんだ！']],
    crab2: [[A, 'surprise', '甲羅が、開くよ。', '中の光を、ねらって！']],
    crab3: [[K, 'joy', 'へへっ、', 'カニさん、おやすみ！']],
    belt_end: [[H, 'surprise', 'ぬけたー！　……うわ、', '月、でっかい！']],
    // 区間③B 青い光の道
    light1: [[A, 'relief', '青い光の道……。', '小びんの砂が、さしてくれてる。'], [H, 'smile', '島の砂が、道を', '教えてくれてるんだね！']],
    light2: [[T, 'confident', '輪をくぐるほど、速くなる。', '止まらずに行くんだ！']],
    light3: [[S, 'resolve', '速い……！　マンタさん、', 'がんばって！']],
    ring10: [[K, 'joy', 'すっごい！', '十こ、つづけてくぐったよ！']],
    hydra0: [[A, 'puzzled', '道の先に、', '……何かいるよ。']],
    hydra1: [[T, 'serious', '機械蛇ヒュドラだ。', '五つの首を、落としていくんだ！']],
    hydra2: [[A, 'surprise', '首は、ぜんぶ落ちた。', '……目が、開いたよ！']],
    hydra3: [[K, 'joy', 'おしまいっ！', '道は、ゆずってもらうよ！']],
    light_end: [[A, 'smile', '見えたよ。', '……紅い月。']],
    // 区間④ 月の谷と要塞
    valley1: [[T, 'calm', '月の谷だ。低く飛べば、', '要塞から見つかりにくい。'], [K, 'grin', '低く、速くだね！']],
    walker: [[H, 'surprise', '足のついた戦車！', '足もとに、気をつけて！']],
    trench: [[T, 'serious', '要塞へつづく、みぞに入るよ。', 'はりと門に、気をつけて。']],
    trench2: [[S, 'resolve', '門が閉まります！　減速すると、', 'すきまを見きわめやすいです。']],
    fort: [[A, 'surprise', 'あれが……', '帝国の、月面要塞。'], [T, 'worry', '名は、ベヒーモス。', '……怪物の名だ。']],
    fort2: [[H, 'grin', '外の兵隊は、あたしたちが引きつける！', '二人は、奥へ！'], [S, 'resolve', 'かならず、', 'もどってきてくださいね。']],
    core0: [[K, 'serious', 'この先に、光がある。', '……行こう、蒼。'], [A, 'cool', 'うん。いっしょに。']],
    // 炉
    fur1: [[T, 'serious', '炉を守る砲が、四つある。', '横へ動いて、回りこむんだ！']],
    fur2: [[D, 'pleased', '……炉は、花のように', '閉じるのです。'], [A, 'cool', '花びらを、一枚ずつはがそう。', '紅の砲が、よく効くよ。']],
    fur3: [[A, 'cool', '守りの玉が、まわってるね。', '速い相手は、私にまかせて。']],
    fur4: [[K, 'resolve', '炉が、開いた！', 'いまだよ、蒼！']],
    fur5: [[D, 'surprise', '……これは。', '光が、あばれている。'], [A, 'relief', 'ちがうよ。', '……帰りたがってるんだ。']],
    fur6: [[K, 'resolve', 'これで、おわりっ！', '――さあ、帰ろう！']],
    // 脱出
    esc1: [[T, 'determined', '要塞が、くずれるぞ！', '来た道を、もどるんだ！']],
    esc2: [[K, 'surprise', 'うしろ、火！　火！', '蒼、とばすよ！']],
    esc3: [[A, 'cool', 'はりが、落ちてくる。', '上と下、よく見てね。']],
    esc4: [[H, 'cheer', '出口、あいてるよ！', 'まっすぐ、まっすぐ！']],
    esc5: [[A, 'relief', '……見て、紅。', '光が、ついてくる。'], [K, 'joy', '小びんが、', '呼んでるんだね！']],
    hurry: [[S, 'trouble', '炎が、すぐうしろです！', '加速してください！']],
    // よけたとき・ぶつかったとき（1 回の旅で 1 度だけ。moon_dodge.js の tip）
    graze1: [[T, 'smile', 'いまの すれすれ、いいぞ。', 'ぎりぎりをぬけると、速くなる。']],
    crash1: [[A, 'surprise', 'わっ……！　紅、だいじょうぶ？', '早めに、すきまを見つけようね。']],
    slowtip: [[T, 'calm', 'あわてなくていい。減速すると、', 'すきまを見きわめやすいよ。']],
    flowmax: [[K, 'joy', 'いきおい、いっぱい！', 'このまま、つっきるよー！']],
    // いつでも
    low: [[A, 'surprise', 'バリアが、もう少ない……！', '修理を使って、紅。']],
    edge: [[T, 'calm', 'そっちは外だ。', 'もどっておいで。']],
    back: [[K, 'grin', 'へへっ、かけら、', '取り返したよ！']],
    steal: [[A, 'surprise', 'かけらを、取られた！', 'たおせば、取り返せるよ。']],
    fled: [[A, 'sad', '……逃げられちゃった。', '次は、守ろうね。']],
    frag1: [[A, 'relief', '青い光のかけら……。', '小びんが、よろこんでる。']],
    frag8: [[A, 'smile', '小びんが、すごく光ってる。', '……青い道が、見えるよ！']],
    tired: [[T, 'confident', '敵の装甲が、ゆるんできた！', 'いまなら、よく効くよ。']],
    saki_help: [[S, 'surprise', 'うしろに、敵が……！', 'だれか、お願いします！']], hina_help: [[H, 'panic', 'うわっ、ついてくる！', 'だれか、追いはらって！']],
    saki_thanks: [[S, 'relief', '助かりました……！', 'ありがとうございます。']], hina_thanks: [[H, 'wink', 'サンキュー！', 'たよりになるね！']],
    saki_out: [[S, 'trouble', 'ごめんなさい、少し下がります。', 'すぐ、もどりますから！']], hina_out: [[H, 'fluster', '艇が、言うこと聞かない！', 'ちょっと下がるね！']],
    saki_heal: [[S, 'resolve', '回復の光を、送ります！', '受けとってください！']]
  };
  // 負けたあとの一言
  M.LOST = [[A, 'cool', '……まだ、飛べるよ。', 'もう一度、いこう。'], [K, 'regret', 'うう、くやしい！', '次は、ぜったい抜けるよ！'], [S, 'relief', 'だいじょうぶです。', 'マンタさんが、受けとめました。'], [T, 'calm', 'あわてなくていい。', '機体は、直しておいたよ。']];
  // ---- 無線の順番と長さ（絵は持たない。moon_hud.js が出し、dev/moon_radio_test.js が全部の区間で確かめる）
  //   R.push(id) で行列へ、R.step(dt) は 新しく出す行 { l: [話し手, 顔, 1 行め, 2 行め], id, t, T } か null。急ぎの一声（URG）は前へ割りこむ。行列が長いときは、少し早く次へ
  M.URG = { runfire: 1, amb1: 1, fall1: 1, pur1: 1, farfire: 1, ally_help: 1, ally_help2: 1, low: 1, steal: 1, saki_help: 1, hina_help: 1, hurry: 1, tired: 1, edge: 1 };
  M.radioT = function (l) { return Math.max(2.3, 1.15 + (l[2] + (l[3] ? '\n' + l[3] : '')).length * 0.082); };
  M.newRadio = function () {
    var R = { q: [], cur: null, w: 0 };
    R.push = function (id) {
      var L = M.RADIO[id], j = 0; if (!L || (id === 'edge' && R.q.length)) return; var a = L.map(function (l) { return { l: l, id: id }; });
      if (M.URG[id]) { while (j < R.q.length && M.URG[R.q[j].id]) j++; R.q.splice.apply(R.q, [j, 0].concat(a)); } else R.q = R.q.concat(a); if (R.q.length > 7) R.q.length = 7;
    };
    R.step = function (dt) {
      if (R.cur) { R.cur.t += dt; if (R.cur.t >= R.cur.T * (R.q.length > 2 ? 0.72 : 1)) { R.cur = null; R.w = R.q.length ? 0.12 : 0; } return null; }
      R.w -= dt; if (!R.q.length || R.w > 0) return null; var q = R.q.shift(); R.cur = { l: q.l, id: q.id, t: 0, T: M.radioT(q.l) }; return R.cur;
    };
    R.busy = function () { return !!R.cur || R.q.length > 0; }; R.clear = function () { R.q = []; R.cur = null; R.w = 0; }; return R;
  };
  // その人に見せる会話。met = 花札の寄り道で、千鶴の名前を聞いている。まだなら、千鶴の名札は「？？？」にする（寄り道の「勝ったら名乗る」をくずさない）
  M.talkFor = function (id, met) {
    return (M.TALK[id] || []).filter(function (p) { return !p.need || (p.need === 'met') === !!met; }).map(function (p) { if (met || p.who !== 'chizuru') return p; var q = {}, k; for (k in p) q[k] = p[k]; q.name = '？？？'; return q; });
  };
})(typeof window !== 'undefined' ? window : globalThis);
