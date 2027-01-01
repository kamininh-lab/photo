// 会話・ひとこと・案内・貝の願いごと。台詞はぜんぶ「私の解釈」（ユーザーの「指宿で。作業は一任する」を受けて、第2章 指宿のあとの、ひと休みの朝として書いた）
//   会話 TALK[名前] = [{ who, face（会話の顔 = 本体の face_k_○○・face_a_○○）, text: [1 行（29 字まで）, 2 行め], act: { kurenai: 動き, aoi: 動き } } | { cap: '字幕' }]
//     行の数と順番は、Unity の側（Director.cs）のカメラと合わせてある。行を足し引きしたら、あちらも直す
//   ひとこと CHAT[名前] = [[だれ, 言葉（20 字まで）], …]。{ k: […], a: […] } のときは、いま泳いでいる人で選ぶ
//   案内 HINT[名前] = 字。{stick}{look}{stroke}{act}{swap}{up}{down} は、使っている道具の押す所の名前に替わる
(function (G) {
  'use strict';
  var R = G.RYUGU = G.RYUGU || {};
  function k(face, x, y, act) { return { who: 'kurenai', face: face, text: y ? [x, y] : [x], act: act }; }
  function a(face, x, y, act) { return { who: 'aoi', face: face, text: y ? [x, y] : [x], act: act }; }

  R.TALK = {
    // 朝。岬の沖にうかんで、ひと休み。流れてきた貝に、字が書いてある
    start: [
      k('cheer', 'ぷはーっ！　朝の海、さいこう！', '', { kurenai: 'joy' }),
      a('smile', 'ふふっ。貸し切りだね。', '', { aoi: 'gentle' }),
      a('surprise', '……あれ。紅、見て。', 'この貝、字が書いてある。', { aoi: 'point' }),
      k('wonder', '『レギュラーに　なれますように』……？'),
      a('normal', '咲さんに聞いたことがある。', '岬の神社に、みんなが願いを納めた貝だよ。', { aoi: 'talk' }),
      k('regret', 'じゃあ、きのうの大波で……。', '……それ、あたしたちの戦いのせいだ。', { kurenai: 'sad' }),
      a('normal', 'うん。……拾いに行こう。', '願いごとは、届けなくちゃ。', { aoi: 'nod' }),
      k('resolve', 'よーし！', 'ぜーんぶ、拾うよ！', { kurenai: 'resolve' })
    ],
    // 網にからまったウミガメ
    net: [
      k('surprise', 'あっ、カメさんが……！', '', { kurenai: 'surprise' }),
      a('puzzled', '待って。網が、からまってる。', '', { aoi: 'think' }),
      a('normal', 'ひれを、いためないように……。', 'ゆっくり、ほどいてあげなきゃ。'),
      k('wry', 'あたしだと、力まかせになっちゃう。', '蒼、お願い！', { kurenai: 'trouble' })
    ],
    // 助けたカメが、ふり返る
    ride: [
      k('wonder', 'ふり返って、待ってる。', '……ついて来いって？', { kurenai: 'hatena' }),
      a('smile', '背中に、つかまっていいみたい。', '', { aoi: 'gentle' }),
      a('surprise', 'わ……。この子のまわり、息ができるよ。', '泡に、つつまれてる。', { aoi: 'surprise' }),
      k('grin', 'じゃあ、代わりばんこだ！', 'ひとりが泳いで、ひとりが休む！', { kurenai: 'joy', aoi: 'nod' })
    ],
    // 沈んだ機亀。きのうの敵が、まだ動いている
    wreck: [
      k('serious', '……ねえ、あれ。', '', { kurenai: 'point' }),
      a('fluster', 'きのうの、機械の亀……。'),
      k('surprise', 'まだ、動いてる。', '……潮を、吸ってるんだ。', { kurenai: 'startle' }),
      a('sad', 'だから、海が止まってたんだね。', '魚も、いなかった。', { aoi: 'sad' }),
      k('serious', '置いてけないよ。', 'あたしたちが、沈めたんだもん。', { kurenai: 'resolve' }),
      a('normal', 'うん。', '……ちゃんと、眠らせてあげよう。', { aoi: 'nod' })
    ],
    // 入口がくずれて、中と外に。むかえに行くのが紅のとき
    split_k: [
      k('damage', '蒼っ！　……蒼、返事して！', '', { kurenai: 'call' }),
      k('surprise', '…………いま、たたいた。', '中から、こん、こんって。', { kurenai: 'listen' }),
      k('serious', '上が、われてる。', '……あそこから、入れる。'),
      k('resolve', '待ってて。', 'ぜったい、行くから。', { kurenai: 'resolve' })
    ],
    // むかえに行くのが蒼のとき
    split_a: [
      a('fluster', '紅……？', '紅、聞こえる……？', { aoi: 'call' }),
      a('surprise', '……うん。聞こえた。', 'いま、中からたたいたね。', { aoi: 'listen' }),
      a('normal', '上の、ひび……。', 'あそこなら、通れそう。'),
      a('cool', 'ひとりには、しないよ。', '……私が、むかえに行く。', { aoi: 'resolve' })
    ],
    hand_k: [
      k('warm', '……つかまえた。'),
      a('relief', 'うん。', '……つかまった。')
    ],
    hand_a: [
      a('smile', '……つかまえた。'),
      k('tehe', '……へへっ。', 'つかまっちゃった。')
    ],
    // カメが、小さな箱を運んできた。開けるかどうかは、遊んでいる人が決める
    box: [
      k('blank', '……箱だ。'),
      a('puzzled', 'お話だと、開けちゃだめな箱だよね。'),
      k('wonder', 'でも、だれが決めたんだろ。', 'それ。', { kurenai: 'hatena' }),
      a('normal', '…………。', 'どうする？')
    ],
    // 水面。字の無い貝
    end: [
      k('cheer', 'ぷはっ！', '', { kurenai: 'joy' }),
      a('relief', '……まぶしい。', '', { aoi: 'relief' }),
      k('smile', '……ありがとー！', 'またねーっ！', { kurenai: 'wave', aoi: 'wave' }),
      k('blank', 'ねえ、この貝。', '……なんにも、書いてない。', { kurenai: 'talk' }),
      a('smile', 'ふふっ。', '……なんて、書く？', { aoi: 'gentle' }),
      k('warm', '……いまは、いい。', '', { kurenai: 'gentle' })
    ]
  };

  // 会話のあいだの、3D の顔。FEEL[会話の顔] = 3D の表情（stages/hiroba/face.js の名前）、MOOD[会話の名前] = 話しはじめる前の [紅, 蒼]。聞いている人は、前に自分が話したときの顔のまま
  R.FEEL = {
    kurenai: { cheer: 'joy', wonder: 'hatena', regret: 'sad', resolve: 'resolve', surprise: 'surprise', wry: 'awkward', grin: 'laugh', serious: 'serious', damage: 'tight', warm: 'gentle', tehe: 'wink', blank: 'dots', smile: 'smile' },
    aoi: { smile: 'gentle', surprise: 'surprise', normal: 'normal', puzzled: 'hatena', fluster: 'trouble', sad: 'sad', cool: 'serious', relief: 'relief' }
  };
  R.MOOD = { start: ['smile', 'smile'], net: ['normal', 'normal'], ride: ['smile', 'smile'], wreck: ['serious', 'serious'], split_k: ['trouble', 'trouble'], split_a: ['trouble', 'trouble'], hand_k: ['gentle', 'relief'], hand_a: ['relief', 'gentle'], box: ['normal', 'normal'], end: ['smile', 'relief'] };

  R.CHAT = {
    gate: [['k', 'うわ、門だ……！　海の中に！'], ['a', '溶けた岩が、固まったんだね。']],
    stream: [['a', '流れがあるね。のっていこう。'], ['k', 'わっ、はやいはやい！']],
    cave: [['k', 'わき道だ。カメさんは、入れないね。'], ['a', '息がもつうちに……行ってみる？']],
    cave_in: [['a', '……奥に、だれかいる。']],
    head_k: [['k', 'うわっ、押しもどされる！'], ['a', '弱まったときに、かいてみて。']],
    head_a: [['a', 'わ……。すごい、むかい潮。'], ['k', '弱まった時に、いっきにいこう！']],
    door: [['k', 'あいた！'], ['a', 'せまい……。入れるのは、ひとりだね。']],
    inside: { k: [['k', '……まっかだ。心臓みたい。']], a: [['a', '……まだ、動いてるんだね。']] },
    tide: [['k', 'いっけえええ！'], ['a', 'ふふっ。はやい、はやい！']],
    fall: [['k', 'お、落ちるーっ！'], ['a', '紅、つかまって……！']],
    deep: [['k', '……わ。ひかってる。'], ['a', 'きれい……。夜の空みたい。']],
    hush: [['k', '……しゃべっちゃ、だめな気がする。'], ['a', 'うん。']],
    saved: { k: [['k', 'ご、ごめん！　息、わすれてた！']], a: [['a', 'カメさん……。ありがとう。']] }
  };

  R.HINT = {
    move: '{stick} 泳ぐ　{look} 見まわす',
    stroke: '{stroke} ひとかき。のびて、輪がとじたら、もうひとかき',
    shell: '光っている貝に、近づこう',
    swap: '{swap} 蒼に、かわる',
    untie: '{act} おしつづけて、網をほどく',
    listen: '蒼は {act} で、貝の声を聞く。光の糸の先に、貝がある',
    rider: 'カメについて行こう。休む人は、カメの背で息をする',
    breath: '息がへったら、カメのそばで {swap} かわろう',
    match: 'ふたりの息が、そろった！　いま {swap}',
    smash: '{act} 岩へつっこんで、くだく',
    smash_k: '岩をくだくのは、紅。{swap} かわろう',
    untie_a: '網をほどくのは、蒼。{swap} かわろう',
    untie_far: '網をほどくのは、蒼。カメの所へ、もどろう',
    valves: '赤く光る弁を、ふたつ開けよう',
    enter: '開いた口から、中へ',
    core_k: '{act} 赤い芯へ、つっこむ',
    core_a: '{act} おしつづけて、芯をしずめる',
    lid: '背中のひびへ、まわりこもう',
    meet: 'この下に、いる',
    rings: '赤い輪は紅、青い輪は蒼。{swap} かわりながら、くぐろう',
    look: 'カメが、門の奥へ……',
    box: '箱のそばへ'
  };

  R.ZONE = [['朝の草原', '浅い海'], ['溶岩の門', '開聞岳の足もと'], ['沈んだ機亀', '光のとどかない底'], ['大潮', '動きだした海'], ['竜宮', 'いちばん深い所']];

  // 願いの貝 24（0 番は、はじめに流れてきた貝）。だれの願いかは書かない
  R.WISH = [
    'レギュラーに\nなれますように', '妹の熱が\n下がりますように', '数学 赤点だけは\nかんべん', 'となりの席に\nなれますように', 'ばあちゃんが\n長生きしますように', '声変わり\nはやく終われ',
    'けんかした友だちと\n仲直りできますように', '逆上がりが\nできますように', '来年も\nこの三人で 来る', '志望校\n受かれ', '父ちゃんの船が\nぶじに帰りますように', '給食に あげパン\n増やして',
    '自分のことを すこし\n好きになれますように', '犬のシロが また\n走れますように', 'ピアノの発表会で 手が\nふるえませんように', '背が あと五センチ\nのびますように', '転校しても\n忘れないで', 'お母さんが\n笑ってくれますように',
    'だれとも くらべない\n一日が ほしい', '好きって\n言えますように', '言えました。ふられました。\nでも 言えました。', 'この海が ずっと\nこのまま ありますように', 'なにを 願えばいいか\nわからない', 'きみの願いが\nかないますように'
  ];
  // しゃべる口：かなの母音（a i u e o、ん = n）を、1 秒に 8 つの速さで。漢字は読みが分からないので、2 つぶん動かす（もとは stages/climb/up_talk.js の UP.speech と同じ）。at(t) で、t 秒めの口（'' = とじる）
  var VW = {}, HUSH = { '…': 0.14, '。': 0.30, '、': 0.20, '！': 0.25, '？': 0.25, '　': 0.08, 'っ': 0.09, 'ッ': 0.09, '\n': 0.22, '「': 0, '」': 0 }; [['a', 'あかさたなはまやらわがざだばぱぁゃ'], ['i', 'いきしちにひみりぎじぢびぴぃ'], ['u', 'うくすつぬふむゆるぐずづぶぷぅゅ'], ['e', 'えけせてねへめれげぜでべぺぇ'], ['o', 'おこそとのほもよろをごぞどぼぽぉょ'], ['n', 'ん']].forEach(function (v) { v[1].split('').forEach(function (c) { VW[c] = v[0]; }); });
  R.speech = function (t) {
    var L = [], s = 0, v = 'a'; t.split('').forEach(function (c) { var n = c.charCodeAt(0), d = 0.125; if (HUSH[c] !== undefined) { L.push([s, '']); s += HUSH[c]; return; } if (n > 0x30a0 && n < 0x30f7) c = String.fromCharCode(n - 96); if (/[ぁぃぅぇぉゃゅょ]/.test(c) && L.length) { v = L[L.length - 1][1] = VW[c]; return; } if (c !== 'ー') v = VW[c] || 'aiueo'.charAt(n % 5); L.push([s, v]); s += d; if (!VW[c] && c !== 'ー') { v = 'aoeiu'.charAt((n >> 3) % 5); L.push([s, v]); s += d; } });
    return { len: s, at: function (q) { if (q >= s || !L.length) return ''; for (var k = 0; k + 1 < L.length && L[k + 1][0] <= q;) k++; return L[k][1]; } };
  };

  R.KIND = { Turtle: 'ウミガメ', School: '小さな魚の群れ', Ray: 'エイ', BigFish: '大きな魚', Dolphin: 'イルカ' };
})(window);
