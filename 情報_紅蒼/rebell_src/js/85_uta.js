// 第4章 第5話「百合ヶ浜」（STAGES[21]。2026-12-13）: 角崎卿との「歌合（うたあわせ）」= リズムアクション（音ゲー風の一騎討ち）。
//   ユーザーの依頼:「第4章第5話も作成してください。内容は、今までのステージで採用のないゲームジャンルにしてください。
//     なお、ここで初めてボスとして角崎卿が出てきます。角崎卿は古文呪術と剣術で戦います。」
//   ユーザーの答え（1 回め）: ジャンル = リズムアクション ／ 古文呪術 = 和歌（実在の古い歌）・係り結び・助動詞・枕詞と掛詞 ／ 問いの深さ = ヒントつきで問う ／
//     百合ヶ浜 = 潮が満ちるまでの決闘・帝国の儀式の場・星砂の言い伝え・月詠ルイの約束。
//   ユーザーの答え（2 回め）: 月の話 = 少しだけ明かす ／ 角崎卿の結末 = 余裕を残して退く ／ 出る人 = 中橋姉妹（ヒント役）・大倉 咲・与論島の子（名前を明かす）／
//     角崎卿の戦うコマ = 切り出して公開してよい（09_imperial2_art.js の REBELL_KADO.battle。tools/make_imperial2.py）。
//   ここから下の中身（決まり・譜面・問い・数字・台詞）は、私の解釈。
//
//   画面: 上の段 = 紅（J）、下の段 = 蒼（K）。角崎卿の太刀と呪が、音符になって右から流れてくる。左の輪に重なる拍で、その段のキーを押して斬る。
//     金の音符 = J と K を同時に（掛詞 = 一つの音に二つの意味）／ 帯 = 押したまま（つばぜり合い・係り結びの「ぞ」「こそ」から結びまで）／
//     黒い「ず」= 打消。斬ってはいけない（見送る）／「む」= 推量。近づくまで、どちらの段か分からない ／「けり」= 過ぎた太刀が、おそく見えて もう一度来る ／「べし」= 外すと痛い。
//   番: ぜんぶで十番（序 3・破 3・急 4）。番の前に「札」が出る（時間は止まっている。← → で音のずれを直せる）。
//     剣の番 = 6 割より多く斬れば、太刀を返す。呪の番 = 角崎卿が古い歌（百人一首）を詠む。札の問い（2 択）の答えを、歌の終わりの「結び」で、その段のキーで斬る
//     （正しければ、呪い返し。斬った数は問わない）。問いには、ひまり（歌の意味・掛詞）とレオナ（文法）が、毎回ヒントを出す。まちがえた番は、同じ歌の別の問いで やり直し。
//   潮: 番を始めるたびに 1 つ満ちる（やり直しでも満ちる）。満ちきると、歌が結ばれて浜が沈む → その幕の初めから。
//   星砂: 「良」で集まり、その番を取ると手に入る（取られた番のぶんは、波にさらわれる）。たまったら Space で「星砂の願い」= 潮を 2 つ押し戻して、二人を少し回復。1 = 回復薬。番を取るたびに、咲が手当てをする。
//   時計: 曲の位置（10_codex_audio.js の REBELL_AUDIO.bgmClock）。音が無いとき（確認用の dev.html・ボット）は、コマの数で数える。
//   百人一首の歌と、古文の決まり（枕詞・係り結び・打消「ず」・掛詞・詠嘆「けり」）は、教科書どおりのもの。
//   絵は 85_uta_draw.js。確認は dev/uta_bot.js。
//   2026-12-16（「第4章の角崎戦をもっと古文や和風っぽい雰囲気にして、エモくしてください」。中身は私の解釈。譜面・判定の幅・潮・星砂・体力の数字は、変えていない）:
//     歌合の形 = 紅と蒼が「左方」、角崎卿が「右方」。番を取ると判「左勝」、取られると「右勝」の印（絵は 85_uta_draw.js）。幕開きに拍子木。
//     曲 = 序の幕は雅楽ふう（uta_jo）→ 破は都節（uta）→ 急は都節を速く（uta_kyu）。どれも拍の速さは前と同じ。
//     呪の番の音符に、歌の何拍めかを持たせる（li）。上の句 = はじめの 10 拍（5・7・5）、下の句 = そのあと。画面に「上の句」「下の句」の目じるしと、歌の短冊を出す。
//     決着の余韻（finish）= 曲が消え、十番の歌（小町）が夜空に浮かんで、潮へ溶けていく。判「十番　左の勝ち」。角崎卿が「……花の色は、移りにけりな。」とつぶやく。
//   2026-12-16（ユーザーの言葉:「最後にやられるシーンで俳句を詠むシーンを入れてほしい」）: 余韻の歌が溶けたあと、片ひざの角崎卿が「小町への返し」に一句詠む（KU。句と見せ方は私の解釈）。
//     角崎卿から花びらが寄って色紙になり、筆が一行ずつ書く → 名と落款 → 句は花びらになって、月へ。そのあと、前と同じ終わりの会話（yurigahama_end）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var TIDE_MAX = 16, WISH = 40, KHP = 10, ACTS = [0, 3, 6, 10], ACTN = ['序', '破', '急'], SONG = ['uta_jo', 'uta', 'uta_kyu'], BPM = { uta_jo: 112, uta: 112, uta_kyu: 132 };
  var SHIMO = 10;      // 下の句が始まる拍（歌の 10 拍め。上の句 5・7・5 を、どの歌も 10 拍で詠む譜面にしてある）
  var YO = { col0: 112, colGap: 16, murmur: 196, han: 240, melt: 280, meltEnd: 340, getup: 316,      // 決着の余韻のコマ（Z.seq）。歌は「紅蒼交錯」の札が消えてから。絵（85_uta_draw.js）も同じ数字を見る
    ku0: 322, kuPaper: 350, kuW: 392, kuCh: 9, kuGap: 18 };      // 2026-12-16: 角崎卿の一句（ku0 = 「一句つかまつる」・kuPaper = 花びらが寄って色紙に・kuW = 筆が書きはじめる。1 字 kuCh コマ、行のあいだ kuGap コマ）
  // 角崎卿の一句（2026-12-16。ユーザーの言葉:「角崎卿との戦いのシーンでは、最後にやられるシーンで俳句を詠むシーンを入れてほしい」。句は新しく作った。中身は私の解釈）
  //   「移ろはぬ　月ぞ宿れる　負けの手に」（季語 = 月・秋）: 十番の小町の歌「花の色は　移りにけりな」への返し。移ろわない月が、負けた者の手にも宿っている。
  //   係り結び（ぞ → 宿れる）と打消（ぬ）は、破の幕で問うた文法。「手」は、手のひらと、碁や将棋の「一手」をかける（終わりの会話の「次の一手」「手のひら一つぶんの光」へつながる）。
  var KU = { cols: ['移ろはぬ', '月ぞ宿れる', '負けの手に'], sign: '角崎', head: '……小町への返し、一句つかまつる。' };
  (function () { var s = YO.kuW, i; YO.kuCol = []; for (i = 0; i < KU.cols.length; i++) { YO.kuCol.push(s); s += KU.cols[i].length * YO.kuCh + YO.kuGap; } YO.kuSign = s - 4; YO.kuSeal = YO.kuSign + KU.sign.length * 7 + 10; YO.kuChiru = YO.kuSeal + 76; YO.end = YO.kuChiru + 64; })();      // 行の書きはじめ・名・落款・花びらになる・会話へ
  var KEY = ['attack', 'special'], NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  var ADJ = 0;      // 音のずれの補正（ミリ秒。札の画面の ← →）
  try { ADJ = clamp(parseInt(localStorage.getItem('rebell_uta_adj') || '0', 10) || 0, -200, 200); } catch (e) { }

  // ---------------------------------------------------------------- 十番の中身
  // chart = [紅の段, 蒼の段]。1 字 = 8 分音符、「|」= 小節の区切り。o 斬る / O 押し始め（= が続くあいだ押したまま）/ x 同時（両方の段に書く）/
  //   z 打消（斬らない）/ b べし（外すと 2 倍）/ m む（段が直前まで分からない）/ e けり（おそく見える）。lab = 音符にのせる字（時間の順。同時は 1 つ）
  var RD = [
    { kind: 'ken', name: '序の太刀', sub: '剣', tip: ['kurenai', ['上の段は、あたし（J）！', '下の段は、蒼（K）だよ！']],
      chart: ['o...o...|........|o...o...|o...x...', '........|o...o...|..o...o.|..o.x...'] },
    { kind: 'ju', name: 'ちはやぶる', sub: '呪・歌の心', who: 'himari', by: '在原業平', poem: ['ちはやぶる', '神代もきかず', '竜田川', 'からくれなゐに', '水くくるとは'],
      chart: ['o...o...|..o...o.|o...o...|o.o.....|..o...o.', '..o.....|o...o...|..o.....|....o.o.|o...o...'], lab: 'ちは,やぶ,る,かみ,よも,きか,ず,たつ,たが,は,から,くれ,なゐ,に,みづ,くく,ると,は',
      qs: [{ q: '「からくれなゐに 水くくる」とは？', a: ['紅葉が、川を紅くそめる', '氷が、川を白くとざす'], ok: 0, hint: ['竜田川は、紅葉の名所です。', '「からくれなゐ」は、あざやかな紅色。'], why: ['川いちめんの紅葉を、紅い', 'しぼり染めに見立てた歌です。'] },
        { q: '「神代もきかず」とは？', a: ['神さまが、聞いてくれない', '神々の時代にも、聞いたことがない'], ok: 1, hint: ['「きかず」は「聞かない」。', '「神代」は、神さまの時代のことです。'], why: ['神々の時代にも聞いたことがない', 'ほど、ふしぎな景色だ、という歌です。'] }] },
    { kind: 'ju', name: 'ひさかたの', sub: '呪・枕詞', who: 'leona', by: '紀友則', poem: ['ひさかたの', '光のどけき', '春の日に', 'しづ心なく', '花の散るらむ'],
      chart: ['..o.....|o...o...|o.o.....|..o...o.|o...o...', 'o...o...|..o...o.|....o...|o...o...|..o...o.'], lab: 'ひさ,かた,の,ひか,りの,どけ,き,はる,のひ,に,しづ,ごこ,ろな,く,はな,のち,るら,む',
      qs: [{ q: '枕詞「ひさかたの」が みちびく言葉は？', a: ['山', '光'], ok: 1, hint: ['枕詞は、決まった言葉を呼び出す かざりよ。', '「ひさかたの」は、空にかかわる言葉。'], why: ['「ひさかたの」は、天・空・光・月など、', '空のものを呼び出す枕詞よ。'] },
        { q: '枕詞「ちはやぶる」が みちびく言葉は？', a: ['神', '川'], ok: 0, hint: ['さっきの歌を、思い出して。', '「ちはやぶる 神代も……」だったわ。'], why: ['「ちはやぶる」は「神」を呼び出す枕詞。', '荒々しい力、という意味があるの。'] }] },
    { kind: 'ken', name: '破の太刀', sub: '剣', tip: ['aoi', ['長い太刀筋は、つばぜり合い。', '帯が終わるまで、押したままでね。']],
      chart: ['o...o.o.|..o.....|O===....|..o...o.|o.o...o.|x...x...', '..o.....|o...o.o.|....o.o.|O===....|..o.o...|x...x...'] },
    { kind: 'ju', name: '奥山に', sub: '呪・係り結び', who: 'leona', by: '猿丸大夫', poem: ['奥山に', '紅葉踏み分け', '鳴く鹿の', '声聞く時ぞ', '秋は悲しき'], gim: '「ぞ」の帯は、押したまま（係りから、結びまで）',
      chart: ['o...o...|..o...o.|o...o...|..o...O=|=====...', '..o.....|o...o...|..o.....|o...o...|o.o.o...'], lab: 'おく,やま,に,もみ,ぢふ,みわ,け,なく,しか,の,こゑ,きく,とき,ぞ,あき,はか,なし',
      qs: [{ mask: [4, 4], q: '「声聞く時ぞ 秋は悲し□」　結びは？', a: ['き（連体形）', 'し（終止形）'], ok: 0, hint: ['文の中に「ぞ」があるわ。', '「ぞ・なむ・や・か」は、連体形で結ぶの。'], why: ['「ぞ」があるから、文末は連体形の', '「悲しき」。これが係り結びよ。'] },
        { q: '係り結びで、已然形で結ぶのは？', a: ['こそ', 'なむ'], ok: 0, hint: ['「ぞ・なむ・や・か」は連体形。', 'ひとつだけ、仲間はずれがあるわ。'], why: ['「こそ」だけが、已然形で結ぶ。', '「ぞ・なむ・や・か」は連体形よ。'] }] },
    { kind: 'ju', name: '来ぬ人を', sub: '呪・打消の「ず」', who: 'leona', by: '藤原定家', poem: ['来ぬ人を', 'まつほの浦の', '夕なぎに', '焼くや藻塩の', '身もこがれつつ'], gim: '黒い「ず」は打消。斬らずに、見送る',
      chart: ['o...o.z.|o...o...|z.o...z.|o.z.o...|..o.z.o.', '..o.....|..o.z.o.|o...o...|..o...o.|o.z.o...'], lab: 'こぬ,ひと,を,まつ,ほの,うら,の,ゆふ,なぎ,に,やく,やも,しほ,の,みも,こが,れつ,つ',
      qs: [{ q: '「来ぬ人」とは、どんな人？', a: ['来ない人', '来てしまった人'], ok: 0, hint: ['「来ぬ」は「こぬ」と読むわ。', '未然形につく「ぬ」は、打消の「ず」よ。'], why: ['「こぬ」の「ぬ」は、打消「ず」の連体形。', '待っても来ない人、という意味よ。'] },
        { q: '打消の助動詞「ず」は、何形につく？', a: ['連用形', '未然形'], ok: 1, hint: ['「聞かず」「見えず」「来（こ）ず」。', '「ず」の上の形を、よく見て。'], why: ['「ず」は未然形につく。', '「聞か・ず」「見え・ず」「来（こ）・ず」ね。'] }] },
    { kind: 'ken', name: '玉龍閃', sub: '剣', tip: ['kurenai', ['速い……！　でも、', '拍は同じ。見えるよ！']],
      chart: ['o.o.o...|.o.o..o.|O===..o.|o.o.....|oo..oo..|x...x.x.', '...o.o.o|o.o.o...|..o.o...|O===.o.o|..oo..oo|x...x.x.'] },
    { kind: 'ju', name: '立ち別れ', sub: '呪・掛詞', who: 'himari', by: '在原行平', poem: ['立ち別れ', 'いなばの山の', '峰に生ふる', 'まつとし聞かば', '今帰り来む'], gim: '金の音符は掛詞。J と K を同時に ／「む」は、近づくまで段が見えない',
      chart: ['o...o...|x.o.....|o...o...|x...o...|m...m...', '..o.....|x...o.o.|..o.....|x.o...o.|..m...m.'], lab: 'たち,わか,れ,いなば,の,やま,の,みね,にお,ふる,まつ,とし,きか,ば,いま,かへ,りこ,む',
      qs: [{ q: '「まつ」に掛けられた、二つの意味は？', a: ['松 と 待つ', '松 と 末'], ok: 0, hint: ['掛詞は、一つの音に二つの意味。', '峰に生える木と、もう一つは……。'], why: ['峰に生える「松」と、あなたが「待つ」。', '待つと聞いたら すぐ帰ります、の歌です。'] },
        { q: '「いなば」に掛けられた、二つの意味は？', a: ['稲葉 と 稲場', '因幡 と 往なば'], ok: 1, hint: ['行平は、因幡の国へ旅立つところです。', '「往ぬ」は、「行ってしまう」という意味。'], why: ['国の名の「因幡」と、「往なば」', '（行ってしまっても）の掛詞です。'] }] },
    { kind: 'ju', name: '八重むぐら', sub: '呪・こそ と けり', who: 'leona', by: '恵慶法師', poem: ['八重むぐら', 'しげれる宿の', 'さびしきに', '人こそ見えね', '秋は来にけり'], gim: '「こそ」の帯は、押したまま ／「けり」は、過ぎた太刀が もう一度来る',
      chart: ['o...o...|..o...o.|o...o...|o...o...|o...o...|e...e...', '..o.....|o...o...|..o.....|..O===..|..o...o.|..e...e.'], lab: 'やへ,むぐ,ら,しげ,れる,やど,の,さび,しき,に,ひと,こそ,みえ,あき,はき,にけ,り',
      qs: [{ mask: [3, 5], q: '「人こそ見え□」　結びは？', a: ['ず（終止形）', 'ね（已然形）'], ok: 1, hint: ['こんどは「こそ」。', '「こそ」だけは、已然形で結ぶわ。'], why: ['打消「ず」の已然形は「ね」。', '「こそ……見えね」で、係り結びよ。'] },
        { q: '「秋は来にけり」の「けり」は？', a: ['気づいた感動（……たのだなあ）', '打消（……ない）'], ok: 0, hint: ['歌の中の「けり」は、', '「はっと気づく」気持ちを表すことが多いわ。'], why: ['詠嘆の「けり」。「秋は来ていたのだなあ」', 'と、気づいた感動を表すの。'] }] },
    { kind: 'ju', name: '奥義　玉龍滅穿', sub: '呪と剣', who: 'himari', by: '小野小町', poem: ['花の色は', '移りにけりな', 'いたづらに', 'わが身世にふる', 'ながめせしまに'], gim: '歌のあとに、太刀が続く。「べし」は、外すと痛い',
      chart: ['o...o...|..o...o.|o...o...|o...x...|x...o...|b.o.b.o.|oo..x...', '..o.....|o...o...|..o.....|..o.x...|x.o.....|.o.b.o.b|..oox...'], lab: 'はな,のい,ろは,うつ,りに,けり,な,いた,づら,に,わが,みよ,にふる,ながめ,せし,まに',
      qs: [{ q: '「ながめ」に掛けられた、二つの意味は？', a: ['長雨 と 眺め', '長目 と 流れ'], ok: 0, hint: ['春の雨が降りつづくあいだに、花は色あせて……。', '「もの思いにふける」という意味も。'], why: ['「長雨」と「眺め」（もの思い）の掛詞。', '「ふる」も「降る」と「経る」です。'] },
        { q: '「ふる」に掛けられた、二つの意味は？', a: ['古 と 振る', '降る と 経る'], ok: 1, hint: ['長雨が「ふる」。', 'そして、月日が「ふる」……。'], why: ['雨が「降る」と、時が「経る」。', '「ながめ」も「長雨」と「眺め」です。'] }] }
  ];
  function parse(def) {
    var a = def.chart[0].replace(/\|/g, ''), b = def.chart[1].replace(/\|/g, ''), n = a.length, labs = def.lab ? def.lab.split(',') : [], li = 0, out = [], i, L, s, c, len, tp, k0;
    for (i = 0; i < n; i++) {
      if (a[i] === 'x') { out.push({ b: i, lane: 2, type: 'tap', len: 0, lab: labs[li] || '', li: labs.length ? li : -1, st: 0, got: [null, null] }); li++; continue; }
      for (L = 0; L < 2; L++) {
        s = L ? b : a; c = s[i]; if (c === '.' || c === '=' || c === 'x') continue;
        tp = c === 'z' ? 'no' : c === 'b' ? 'heavy' : c === 'm' ? 'mu' : c === 'e' ? 'echo' : c === 'O' ? 'hold' : 'tap';
        len = 0; if (tp === 'hold') while (s[i + len + 1] === '=') len++;
        k0 = (tp === 'no' || tp === 'echo' || !labs.length) ? -1 : li;      // li = 歌の何拍めか（呪の番だけ。「ず」「けり」は数えない）
        out.push({ b: i, lane: L, type: tp, len: len, lab: tp === 'no' ? 'ず' : tp === 'echo' ? 'けり' : tp === 'heavy' ? (labs[li++] || 'べし') : (labs[li++] || ''), li: k0, st: 0 });      // st: 0 これから / 1 斬った（見送った）/ 2 外した / 3 押している
      }
    }
    var kami = -1, shimo = -1, last = -1;      // 上の句・下の句の、はじめの音符の拍。歌の最後の字の拍（太刀だけの音符は数えない）
    out.forEach(function (q) { if (q.li < 0 || q.li >= labs.length) return; if (q.li === 0 && kami < 0) kami = q.b; if (q.li >= SHIMO && shimo < 0) shimo = q.b; last = Math.max(last, q.b); });
    return { notes: out, len: n, kamiB: kami, shimoB: shimo, lastB: last };
  }

  // ---------------------------------------------------------------- 状態
  var Z = null, ckpt = 0, keep = null, seedN = null, rng = Math.random, god = false;
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function actOf(i) { return i >= ACTS[2] ? 2 : i >= ACTS[1] ? 1 : 0; }
  function E() { return 30 / (BPM[Z.song] || 112); }      // 8 分音符の長さ（秒）
  function now() { return Z.clk - ADJ / 1000; }
  function win() { return (Z.song === 'uta_kyu' ? 0.115 : 0.13) * (1 + 0.1 * R.Ease.level()); }      // 「可」までの幅（秒）
  function newZ() {
    return { t: 0, idleT: 0, state: 'ready', paused: false, pre: false, song: 'uta_jo', clk: 0, src: 'f', ri: 0, act: 0, rd: null, cardT: 0, res: null, seq: 0,
      tide: 0, tideV: 0, star: 0, combo: 0, maxCombo: 0, cnt: { ryo: 0, ka: 0, miss: 0 }, fails: 0, miss: 0, first: 0, wishes: 0, qi: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], tried: {},
      kado: { hp: KHP, a: 1, show: true, leave: false, pose: 'idle', pt: 0, flash: 0, k: 0 }, hero: { kurenai: { atk: 0, hurt: 0 }, aoi: { atk: 0, hurt: 0 } },
      gate: 1, gateOn: true, ebb: false, dawn: 0, dawnOn: false, rui: { on: false, a: 0 }, npc: { himari: { pose: null, t: 0 }, leona: { pose: null, t: 0 }, saki: { pose: null, t: 0 }, hinata: { pose: null, t: 0 } },
      speech: null, banner: null, pops: [], fx: [], rings: [], judge: null, shake: 0, flash: 0, white: 0, fade: 0, fadeTo: 0, overT: 0, overA: 0, why: null, lanePress: [0, 0], sndT: {} };
  }
  function say(who, text, dur) { Z.speech = { who: who, text: typeof text === 'string' ? [text] : text, t: dur || 240 }; }
  function banner(s, c, t, kind) { Z.banner = { s: s, c: c || '#e0b8ff', t: t || 110, T: t || 110, kind: kind || '' }; }      // kind: 'act' 幕開き（和紙に墨）/ 'win' 判「左勝」/ 'lose' 判「右勝」
  function pop(L, s, c) { Z.judge = { L: L, s: s, c: c, t: 26 }; }
  function spark(x, y, n, cols, sp, grav) { for (var i = 0; i < n; i++) { var a = rng() * Math.PI * 2, v = (0.4 + rng()) * (sp || 1.6); Z.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.4, g: grav === undefined ? 0.05 : grav, t: 18 + rng() * 18, c: cols[(rng() * cols.length) | 0] }); } }
  function pose(k, p, t) { var n = Z.npc[k]; if (n) { n.pose = p; n.t = t || 90; } }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return true; return false; }
  function setSong(act) { Z.song = SONG[act]; R.bgm(Z.song); }
  function alive(k) { return !G.pl.chars[k].down; }
  function heal(f, revive) { ['kurenai', 'aoi'].forEach(function (k) { var c = G.pl.chars[k]; if (c.down) { if (!revive) return; c.down = false; c.hp = 0; } c.hp = Math.min(c.max, c.hp + Math.round(c.max * f)); }); }

  // ---------------------------------------------------------------- 番の流れ
  function newRound(i) {
    var def = RD[i], P = parse(def), q = def.qs ? def.qs[Z.qi[i] % def.qs.length] : null, tot = 0;
    P.notes.forEach(function (n) { if (n.type !== 'no') tot++; });
    return { i: i, def: def, notes: P.notes, len: P.len, q: q, t0: null, cnt0: null, cn: 0, musB: P.len + 4, endB: P.len + (q ? 8 : 3), ans: null, ansT: 0, star: 0, ryo: 0, ka: 0, miss: 0, tot: tot, swing: 0, kamiB: P.kamiB, shimoB: P.shimoB, lastB: P.lastB };
  }
  function toCard(i) {
    var def = RD[i];
    if (!(Z.res && !Z.res.win && Z.ri === i)) Z.why = null;
    Z.ri = i; Z.act = actOf(i); Z.rd = newRound(i); Z.state = 'card'; Z.cardT = 0; Z.res = null; Z.judge = null;
    if (def.kind === 'ju') { say(def.who, Z.rd.q.hint, 99999); pose(def.who, def.who === 'himari' ? 'talk' : 'device', 99999); }
    else if (def.tip) say(def.tip[0], def.tip[1], 99999);
    Z.kado.pose = def.kind === 'ju' ? 'charge' : 'guard'; Z.kado.pt = 0;
  }
  function beginRound() {
    Z.banner = null;      // 幕の札が、流れてくる問いに重ならないように
    var rd = Z.rd, bar = E() * 8, nb = Math.ceil((Z.clk + 0.35) / bar - 1e-6) * bar;
    if (Z.tide + 1 >= TIDE_MAX && !god) { Z.tide = TIDE_MAX; flood(); return; }
    Z.tide++; rd.cnt0 = nb; rd.t0 = nb + bar; rd.cn = 0; Z.state = 'play'; Z.combo = 0; Z.speech = null;
    pose('himari', null, 1); pose('leona', null, 1);
    if (!Z.tried[rd.i]) Z.tried[rd.i] = 1; else Z.tried[rd.i]++;
    R.snd('select');
  }
  function hurtLane(L, k) {      // 外した段の子が、斬られる（倒れている子のぶんは、もう一人が受ける）
    if (god) return;
    var p = G.pl, list = L === 2 ? [['kurenai', 0.6], ['aoi', 0.6]] : [[L ? 'aoi' : 'kurenai', 1]];
    list.forEach(function (q) {
      var w = alive(q[0]) ? q[0] : other(q[0]), c = p.chars[w]; if (c.down) return;
      c.hp -= Math.max(1, Math.round(c.max * 0.035 * k * q[1] * R.Ease.k())); Z.hero[w].hurt = 14;
      if (c.hp <= 0) { c.hp = 0; c.down = true; }
    });
    Z.flash = 0.35; Z.shake = Math.max(Z.shake, 3);
    if (p.chars.kurenai.down && p.chars.aoi.down) over();
    else if (p.chars[p.who].down) p.who = other(p.who);
  }
  function over() { if (Z.state === 'over') return; Z.state = 'over'; Z.overT = 80; Z.overA = 0; R.snd('hurt'); }
  function good(n, d) {
    var ryo = d <= (Z.song === 'uta_kyu' ? 0.055 : 0.06), rd = Z.rd, L = n.lane;
    n.st = 1; n.j = ryo ? 'ryo' : 'ka'; rd[n.j]++; Z.cnt[n.j]++; Z.combo++; if (Z.combo > Z.maxCombo) Z.maxCombo = Z.combo;
    rd.star += ryo ? 1 : 0.5;
    pop(L, ryo ? '良' : '可', ryo ? '#fff0a0' : '#bfe4ff'); Z.rings.push({ L: L, t: 0, c: ryo ? '#fff0a0' : '#bfe4ff' });
    if (L !== 1) Z.hero.kurenai.atk = 12; if (L !== 0) Z.hero.aoi.atk = 10;
    if (L === 2) R.snd('just'); Z.kado.k = 12;
  }
  function bad(n, word) {
    var rd = Z.rd; n.st = 2; rd.miss++; Z.cnt.miss++; Z.combo = 0;
    pop(n.lane, word || '不可', '#ff6a7a'); R.snd(n.type === 'no' ? 'uta_curse' : 'hurt'); Z.kado.k = 12;
    hurtLane(n.lane, n.type === 'heavy' ? 2 : 1);
  }
  function press(L) {      // その段のキーを押した
    var rd = Z.rd, t = now(), e = E(), w = win(), best = null, bd = 9, i, n, d, mt = rd.t0 + rd.musB * e;
    Z.lanePress[L] = 8; R.snd(L ? 'uta_ka' : 'uta_don');
    if (rd.q && rd.ans === null && Math.abs(t - mt) <= w + 0.05) { rd.ans = L; rd.ansT = t; musubi(); return; }
    if (rd.q && rd.ans === (1 - L) && t - rd.ansT < 0.15) { rd.ans = 2; musubi(); return; }      // 結びで両方の段を押した: どちらか一つだけ
    for (i = 0; i < rd.notes.length; i++) {
      n = rd.notes[i]; if (n.st !== 0 || (n.lane !== L && n.lane !== 2) || (n.lane === 2 && n.got[L] !== null)) continue;
      d = Math.abs(t - (rd.t0 + n.b * e)); if (d <= w && d < bd) { bd = d; best = n; }
    }
    if (!best) return;
    n = best;
    if (n.type === 'no') { bad(n, '打消！'); return; }
    if (n.lane === 2) { n.got[L] = t; if (n.got[0] !== null && n.got[1] !== null) good(n, Math.max(Math.abs(n.got[0] - (rd.t0 + n.b * e)), Math.abs(n.got[1] - (rd.t0 + n.b * e)))); return; }
    if (n.type === 'hold') { n.st = 3; n.d0 = bd; if (L) Z.hero.aoi.atk = 10; else Z.hero.kurenai.atk = 12; return; }
    good(n, bd);
  }
  function musubi() {      // 結びの一太刀
    var rd = Z.rd, okk = rd.ans === rd.q.ok;
    if (okk) { R.snd('uta_bind'); Z.white = 0.35; pop(rd.ans, '結び！', '#fff0a0'); rd.star += 3; Z.hero[rd.ans ? 'aoi' : 'kurenai'].atk = 14; }
    else { R.snd('uta_curse'); pop(rd.ans < 0 ? 2 : rd.ans, rd.ans < 0 ? '見のがした' : rd.ans === 2 ? 'どちらか一つ！' : 'ちがう……！', '#ff6a7a'); Z.shake = 6; }
  }
  function scan() {      // 押さなかった音符・押している帯
    var rd = Z.rd, t = now(), e = E(), w = win(), i, n, nt, et;
    for (i = 0; i < rd.notes.length; i++) {
      n = rd.notes[i]; nt = rd.t0 + n.b * e;
      if (n.st === 0) {
        if (n.lane === 2 && (n.got[0] !== null || n.got[1] !== null) && t - (n.got[0] !== null ? n.got[0] : n.got[1]) > 0.12) { bad(n, '片方だけ'); continue; }
        if (t > nt + w) { if (n.type === 'no') { n.st = 1; n.j = 'ryo'; rd.ryo++; Z.cnt.ryo++; rd.star++; pop(n.lane, '見切り', '#c8a0ff'); } else bad(n); }
      } else if (n.st === 3) {
        et = nt + n.len * e;
        if (t >= et) good(n, n.d0);
        else if (!I.down[KEY[n.lane]]) { if (t >= et - 0.14) good(n, n.d0); else bad(n, '切れた'); }
        else if (Z.t % 6 === 0) Z.rings.push({ L: n.lane, t: 8, c: n.lane ? '#37e6ff' : '#ff4fb0' });
      }
      if (Z.state !== 'play') return;
    }
    if (rd.q && rd.ans === null && t > rd.t0 + rd.musB * e + w + 0.05) { rd.ans = -1; musubi(); }
  }
  function finishRound() {
    var rd = Z.rd, def = rd.def, acc = rd.tot ? (rd.ryo + rd.ka * 0.6) / rd.tot : 1, ok = def.kind === 'ju' ? rd.ans === rd.q.ok : acc >= 0.6;
    if (god) ok = true;
    Z.state = 'result'; Z.res = { win: ok, t: 0, acc: acc };
    if (ok) {
      Z.kado.hp--; Z.kado.pose = Z.kado.hp <= 0 ? 'hitbig' : 'hit'; Z.kado.pt = 0; Z.kado.flash = 10; Z.shake = 6; R.snd('hit_heavy'); R.snd('special_red');
      Z.hero.kurenai.atk = 16; Z.hero.aoi.atk = 16;
      banner(def.kind === 'ju' ? '呪い返し！' : '太刀を返した！', '#fff0a0', 100, 'win');
      if (Z.tried[rd.i] === 1 && def.kind === 'ju') Z.first++;
      Z.star = Math.min(WISH * 2, Z.star + rd.star); rd.star = 0;      // 星砂は、番を取ったときだけ手に入る（取られた番のぶんは、波にさらわれる）
      heal(0.12, true); pose('saki', 'heal', 80);
      ['himari', 'leona', 'hinata'].forEach(function (k) { pose(k, 'victory', 80); });
      if (def.kind === 'ju') say(def.who, rd.q.why, 200);
    } else {
      rd.star = 0; Z.fails++; Z.kado.pose = 'counter'; Z.kado.pt = 0; R.snd('uta_curse'); Z.shake = 7;
      banner(def.kind === 'ju' ? (rd.ans < 0 ? '結びを、返せなかった' : '結びを、まちがえた') : '受けきれなかった……', '#ff8aa8', 100, 'lose');
      if (!god) ['kurenai', 'aoi'].forEach(function (k) { var c = G.pl.chars[k]; if (c.down) return; c.hp = Math.max(1, c.hp - Math.round(c.max * (def.kind === 'ju' ? 0.1 : 0.08) * R.Ease.k())); Z.hero[k].hurt = 24; });
      Z.flash = 0.5; ['himari', 'leona'].forEach(function (k) { pose(k, 'surprise', 80); });
      if (def.kind === 'ju') { Z.why = [def.who, rd.q.why]; say(def.who, rd.q.why, 260); Z.qi[rd.i]++; }
    }
  }
  function afterResult() {
    var rd = Z.rd, i = rd.i;
    if (!Z.res.win) { toCard(i); return; }      // やり直し（呪の番は、同じ歌の別の問い。さっきの答えの解説 Z.why は、札に出す）
    if (i + 1 >= RD.length) { Z.state = 'finish'; Z.seq = 0; Z.speech = null; return; }
    if (actOf(i + 1) !== actOf(i)) { midTalk(actOf(i + 1)); return; }
    toCard(i + 1);
  }
  function save(act) { ckpt = act; keep = { tide: Z.tide, cnt: { ryo: Z.cnt.ryo, ka: Z.cnt.ka, miss: Z.cnt.miss }, fails: Z.fails, miss: Z.miss, first: Z.first, star: Z.star, qi: Z.qi.slice(), maxCombo: Z.maxCombo, wishes: Z.wishes }; }
  function load(act) {      // 幕の初めへ（潮は、進みすぎていたら戻す）
    if (keep) { Z.cnt = { ryo: keep.cnt.ryo, ka: keep.cnt.ka, miss: keep.cnt.miss }; Z.fails = keep.fails; Z.miss = keep.miss; Z.first = keep.first; Z.star = keep.star; Z.qi = keep.qi.slice(); Z.maxCombo = keep.maxCombo; Z.wishes = keep.wishes; }
    Z.tide = Math.min(keep ? keep.tide : 0, ACTS[act] + 2); Z.tideV = Z.tide; Z.kado.hp = KHP - ACTS[act]; Z.act = act;
  }
  function startAct(act, again) {
    G.state = 'shoot'; Z.pre = false; Z.kado.show = true; Z.kado.a = 1; Z.gateOn = true; setSong(act); toCard(ACTS[act]);
    banner(again ? 'もう一度　――　' + ACTN[act] + 'の幕' : ACTN[act] + 'の幕', '#e0b8ff', 130, 'act'); R.snd('uta_hyoshi');      // 幕開きの拍子木
  }
  function midTalk(act) {
    var key = 'yurigahama_mid' + act;
    save(act); Z.speech = null; Z.state = 'between';
    if (hasTalk(key)) R.beginTalk(key, { mid: true, onEnd: function () { startAct(act, false); } }); else startAct(act, false);
  }
  function flood() {      // 潮が満ちきった: 歌が結ばれて、浜が沈む → その幕の初めから
    Z.state = 'flood'; Z.seq = 0; Z.speech = null; R.snd('uta_curse'); R.snd('splash'); banner('潮が、満ちた　――', '#8fd0ff', 110);
  }
  function wish() {      // 星砂の願い
    if (Z.star < WISH) { R.snd('deny'); return; }
    Z.star -= WISH; Z.tide = Math.max(0, Z.tide - 2); Z.wishes++; heal(0.15, true); R.snd('crystal'); Z.white = 0.3; banner('星砂の願い　――　潮が引く', '#fff0a0', 90); pose('hinata', 'victory', 90);
    spark(240, 215, 26, ['#fff6c0', '#ffffff', '#ffd36a'], 2.4, -0.03);
  }
  function potion() {
    var p = G.pl, a = p.chars.kurenai, b = p.chars.aoi;
    if (!(p.potions > 0) || (a.hp >= a.max && b.hp >= b.max && !a.down && !b.down)) { R.snd('deny'); return; }
    p.potions--; R.snd('potion'); heal(0.35, true);
  }

  // ---------------------------------------------------------------- 時計
  function shift(d) { if (Z.rd && Z.rd.t0 !== null && Z.state === 'play') { Z.rd.t0 += d; Z.rd.cnt0 += d; Z.rd.notes.forEach(function (n) { if (n.got) { if (n.got[0] !== null) n.got[0] += d; if (n.got[1] !== null) n.got[1] += d; } }); } }
  function tick() {
    var AU = window.REBELL_AUDIO, c = AU && AU.bgmClock ? AU.bgmClock() : null, d, bar = E() * 8;
    if (c && c.name === Z.song) {
      d = c.t - Z.clk;
      if (Z.src !== 'a') { Z.src = 'a'; shift(d); }
      else if (d < -0.05) shift(d);
      else if (d > 0.25) shift(Math.ceil(d / bar - 0.02) * bar);      // 画面が止まっていた（タブを切り替えた）: 音符を、小節の単位で後ろへ
      Z.clk = c.t;
    } else { Z.src = 'f'; Z.clk += 1 / 60; }
  }
  function setPause(on) {
    var AU = window.REBELL_AUDIO, bar;
    Z.paused = on; R.snd('select');
    if (!AU || !AU.bgmClock) AU = null;      // 音の無い確認用（dev.html）でも、再開の 1 小節は同じ
    if (on) { if (AU) AU.stopBgm(0.06); }
    else {
      if (AU) AU.playBgm(Z.song, Math.max(0, Z.clk));
      if (Z.state === 'play' && Z.rd) { bar = E() * 8; shift(bar); Z.rd.notes.forEach(function (n) { if (n.st === 3) { n.st = 0; good(n, n.d0); } }); }      // 再開: 残りの音符を 1 小節おくらせて、拍を取り直す間を作る
    }
  }

  // ---------------------------------------------------------------- 進行
  function common() {
    var k;
    if (Z.shake > 0) Z.shake *= 0.85; if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03); if (Z.white > 0) Z.white = Math.max(0, Z.white - 0.03);
    Z.fade += clamp(Z.fadeTo - Z.fade, -0.05, 0.05); Z.tideV += clamp((Z.ebb ? 0 : Z.tide) - Z.tideV, -0.06, 0.04);
    Z.gate += clamp((Z.gateOn ? 1 : 0) - Z.gate, -0.02, 0.02); Z.dawn += clamp((Z.dawnOn ? 1 : 0) - Z.dawn, -0.01, 0.006);
    Z.kado.a += clamp(((Z.kado.show && !Z.kado.leave) ? 1 : 0) - Z.kado.a, -0.012, 0.025); Z.kado.pt++; if (Z.kado.flash > 0) Z.kado.flash--; if (Z.kado.k > 0) Z.kado.k--;
    Z.rui.a += clamp((Z.rui.on ? 1 : 0) - Z.rui.a, -0.02, 0.02);
    if ((Z.kado.leave && Z.kado.a > 0.02) || (Z.kado.show && Z.kado.a < 0.98 && !Z.kado.leave)) if ((Z.t + Z.idleT) % 2 === 0) Z.fx.push({ x: 388 + (rng() - 0.5) * 26, y: 234 - rng() * 56, vx: -0.3 - rng() * 0.9, vy: -0.5 - rng() * 0.5, g: 0.012, t: 40 + rng() * 30, c: ['#ff9ad8', '#ffd0ee', '#c070ff'][(rng() * 3) | 0] });
    Z.fx = Z.fx.filter(function (f) { f.x += f.vx; f.y += f.vy; f.vy += f.g; f.vx *= 0.97; return --f.t > 0; });
    Z.rings = Z.rings.filter(function (q) { return ++q.t < 16; });
    if (Z.judge && --Z.judge.t <= 0) Z.judge = null;
    for (k in Z.hero) { if (Z.hero[k].atk > 0) Z.hero[k].atk--; if (Z.hero[k].hurt > 0) Z.hero[k].hurt--; }
    for (k in Z.npc) if (Z.npc[k].t > 0 && --Z.npc[k].t <= 0) Z.npc[k].pose = null;
    if (Z.lanePress[0] > 0) Z.lanePress[0]--; if (Z.lanePress[1] > 0) Z.lanePress[1]--;
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function step() {
    var rd = Z.rd, t, e, i;
    Z.t++; tick();
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    common();
    if (Z.state === 'card' || Z.state === 'play') { if (I.hit.jump) wish(); if (I.hit.potion) potion(); }
    if (Z.state === 'card') {
      Z.cardT++;
      if (I.hit.left || I.hit.right) { ADJ = clamp(ADJ + (I.hit.right ? 10 : -10), -200, 200); R.snd('select'); try { localStorage.setItem('rebell_uta_adj', '' + ADJ); } catch (er) { } }
      if (Z.cardT > 24 && (I.hit.ok || I.hit.attack || I.hit.special)) beginRound();
    } else if (Z.state === 'play') {
      t = now(); e = E();
      while (rd.cn < 4 && t >= rd.cnt0 + rd.cn * 2 * e) { rd.cn++; R.snd('uta_clap'); }
      if (I.hit.attack) press(0); if (Z.state === 'play' && I.hit.special) press(1);
      if (Z.state === 'play') scan();
      if (Z.state === 'play' && now() > rd.t0 + rd.endB * e) finishRound();
    } else if (Z.state === 'result') {
      Z.res.t++;
      if (Z.res.t >= (Z.res.win ? 120 : 150) || (Z.res.t > 50 && (I.hit.ok || I.hit.attack || I.hit.special))) afterResult();
    } else if (Z.state === 'flood') {
      Z.seq++; Z.tide = TIDE_MAX; Z.gateOn = true;
      if (Z.seq === 80) Z.fadeTo = 1;
      if (Z.seq >= 120) { R.Ease.lost(); Z.miss++; if (keep) keep.miss = Z.miss; heal(0.6, true); load(ckpt); Z.fadeTo = 0; startAct(ckpt, true); }
    } else if (Z.state === 'finish') {      // 十番を取った → 紅蒼交錯 → 余韻（2026-12-16。YO のコマで進む。絵は 85_uta_draw.js の yoin）
      Z.seq++;
      if (Z.seq === 20) { banner('紅蒼交錯', '#ffffff', 100); R.snd('cross'); Z.white = 0.7; Z.shake = 8; Z.hero.kurenai.atk = 20; Z.hero.aoi.atk = 20; }
      if (Z.seq === 38) {      // 2026-12-13: 門は消さずに、半ば開いたまま残す（角崎卿が「ごらんなさい」と指すとき、見えるように）。消えるのは、咲の「潮が、引いていきます」（ev: 'ebb'）
        R.snd('finish'); R.snd('boss_die'); Z.white = 0.5; Z.kado.pose = 'down'; Z.kado.pt = 0; Z.gateHold = 0.5;
        var AU = window.REBELL_AUDIO; if (AU && AU.stopBgm) AU.stopBgm(1.8);      // 曲は、ゆっくり消える（このあとの静けさが余韻）
      }
      if (Z.seq > 38 && Z.seq < 110 && Z.seq % 2 === 0) spark(388 + (rng() - 0.5) * 30, 214 - rng() * 30, 3, ['#c070ff', '#7af3ff', '#ff8ad0', '#ffffff'], 2.2, -0.04);
      if (Z.seq === 58) R.snd('uta_yoin');      // 箏の流し爪と笙と鈴
      if (Z.seq === YO.murmur) say('kado', ['……花の色は、移りにけりな。'], YO.ku0 - YO.murmur - 6);      // 十番に詠んだ小町の歌を、ひとりごとのように（だれに向けたのかは、言わない）
      if (Z.seq === YO.han) R.snd('uta_han');      // 判「十番　左の勝ち」の印
      if (Z.seq >= YO.murmur && Z.seq < YO.end - 20 && Z.seq % 7 === 0) Z.fx.push({ x: 300 + rng() * 170, y: 60 + rng() * 60, vx: -0.35 - rng() * 0.35, vy: 0.25 + rng() * 0.25, g: 0.002, t: 110 + rng() * 60, c: ['#ff9ad8', '#ffd0ee', '#f4c8ff'][(rng() * 3) | 0] });      // 花びらが、ゆっくり舞う
      if (Z.seq === YO.getup) { Z.kado.pose = 'getup'; Z.kado.pt = 0; }
      // 2026-12-16: 角崎卿の一句（片ひざのまま）。下の帯は、詠んだところまで。色紙と筆の字は 85_uta_draw.js の haiku
      if (Z.seq === YO.ku0) say('kado', [KU.head], YO.kuW - YO.ku0 + 2);
      if (Z.seq === YO.kuPaper) R.snd('uta_ku');      // 花びらが寄って、色紙になる
      for (i = 0; i < KU.cols.length; i++) if (Z.seq === YO.kuCol[i]) { R.snd('uta_fude'); say('kado', [KU.cols.slice(0, i + 1).join('　')], YO.kuChiru + 40 - Z.seq); }
      if (Z.seq === YO.kuSign) R.snd('uta_fude');      // 名
      if (Z.seq === YO.kuSeal) R.snd('uta_han');      // 落款
      if (Z.seq === YO.kuChiru) R.snd('uta_chiru');      // 句が花びらになって、月へ
      if (Z.seq === YO.end) { Z.state = 'goal'; Z.kado.pose = 'idle'; R.bgm('moon'); R.bgmPrep('umi'); if (hasTalk('yurigahama_end')) R.beginTalk('yurigahama_end', { mid: true, onEnd: clear }); else clear(); }
    } else if (Z.state === 'over') { Z.overA++; if (--Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } }
  }
  function talkScene() {
    var tk = G.talk, key = tk && tk.key;
    if (key === 'yurigahama') { if (evDone(tk, 'gate')) Z.gateOn = true; if (evDone(tk, 'kado')) Z.kado.show = true; }
    else if (key === 'yurigahama_end') {
      if (evDone(tk, 'drop') && !Z.evDrop) { Z.evDrop = true; R.snd('crystal'); for (var qi = 0; qi < 14; qi++) Z.fx.push({ x: 300 + (rng() - 0.5) * 10, y: 150 + (rng() - 0.5) * 8, vx: 1.9 + rng() * 0.5, vy: 0.5 + rng() * 0.4, g: 0.004, t: 34 + rng() * 8, c: ['#bfe4ff', '#ffffff', '#e0b8ff'][(rng() * 3) | 0] }); }      // 門の光が、ひとしずく角崎卿の手へ
      if (evDone(tk, 'hold') && !Z.evHold) { Z.evHold = true; R.snd('cross'); Z.white = 0.45; Z.gateHold = 0.32; for (var qj = 0; qj < 40; qj++) Z.fx.push({ x: 300 + (rng() - 0.5) * 70, y: 150 + (rng() - 0.5) * 16, vx: (rng() - 0.5) * 0.9, vy: 0.5 + rng() * 0.9, g: 0.01, t: 50 + rng() * 40, c: ['#8fd0ff', '#ffffff', '#bfe4ff', '#ffd0ee'][(rng() * 4) | 0] }); }      // 二人が手をつなぐ: 残りの光は、海へ帰る
      if (evDone(tk, 'petal')) Z.kado.leave = true;
      if (evDone(tk, 'ebb')) { Z.ebb = true; Z.gateOn = false; }
      if (evDone(tk, 'rui')) { Z.rui.on = !evDone(tk, 'vanish'); if (!Z.evRui) { Z.evRui = true; R.bgm('umi'); } }      // ルイの曲「海」（会話の終わりまで）
      if (evDone(tk, 'dawn')) Z.dawnOn = true;
    }
  }

  // ---------------------------------------------------------------- 入口
  R.Uta = {
    ckText: 'ENTER でこの幕から再開',
    pad: 'uta',      // タッチでは「紅」「蒼」「願い」と、薬・Ⅱ だけ出す（90_main.js・template.html の #touch.uta）
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'uta'; },
    paused: function () { return !!(Z && Z.paused); },
    start: function (fromCheckpoint, talkKey) {
      var fromCk = !!fromCheckpoint, D = R.UtaDraw;
      if (D && D.setup) D.setup();
      rng = seedN === null ? Math.random : R.rng(seedN);
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; keep = null; }
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ(); G.state = 'shoot'; G.stateT = 0;
      if (fromCk) { load(ckpt); startAct(ckpt, true); return; }
      if (talkKey && hasTalk(talkKey)) { Z.state = 'ready'; Z.pre = true; Z.kado.show = false; Z.kado.a = 0; Z.gateOn = false; Z.gate = 0; R.bgm('moon'); R.beginTalk(talkKey, { mid: true, onEnd: function () { save(0); startAct(0, false); } }); }
      else { save(0); startAct(0, false); }
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause) setPause(!Z.paused); else if (Z.paused && I.hit.ok) setPause(false);
      if (Z.paused) return;
      step();
      if (G.state === 'shoot' && Z && (Z.state === 'play' || Z.state === 'result')) { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () { if (!Z) return; Z.idleT++; common(); talkScene(); },
    draw: function (F, SCALE) { if (Z && R.UtaDraw) R.UtaDraw.draw(F, SCALE); },
    drawHud: function (g2) { if (Z && R.UtaDraw) R.UtaDraw.hud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, c = Z ? Z.cnt : { ryo: 0, ka: 0, miss: 0 }, n = c.ryo + c.ka + c.miss, acc = n ? (c.ryo + c.ka * 0.6) / n : 0, f = Z ? Z.fails + Z.miss * 2 : 0, fi = Z ? Z.first : 0;
      var tp = sec <= 240 ? 3 : sec <= 320 ? 2 : sec <= 420 ? 1 : 0, ap = acc >= 0.9 ? 3 : acc >= 0.75 ? 2 : acc >= 0.6 ? 1 : 0, fp = f === 0 ? 3 : f <= 1 ? 2 : f <= 3 ? 1 : 0;
      var qp = Math.max(0, (fi >= 7 ? 3 : fi >= 5 ? 2 : fi >= 3 ? 1 : 0) - retry), total = tp + ap + fp + qp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['斬った拍', Math.round(acc * 100) + ' %', ap], ['取られた番', f + ' 回', fp], ['一度で返した歌', fi + ' / 7 首' + (retry ? '（やり直し ' + retry + '）' : ''), qp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 絵（85_uta_draw.js）と確認用
    core: { z: function () { return Z; }, RD: RD, E: function () { return E(); }, now: function () { return now(); }, win: function () { return win(); }, adj: function () { return ADJ; }, TIDE_MAX: TIDE_MAX, WISH: WISH, KHP: KHP, ACTS: ACTS, ACTN: ACTN, NUM: NUM, alive: alive, SHIMO: SHIMO, YO: YO, KU: KU },
    state: function () {
      if (!Z) return null;
      var p = G.pl, rd = Z.rd, e = E();
      return { t: Z.t, state: Z.state, ri: Z.ri, act: Z.act, kind: rd ? rd.def.kind : '', song: Z.song, src: Z.src, clk: Z.clk, now: now(), e: e, win: win(), tide: Z.tide, star: Z.star, pend: rd ? rd.star : 0, combo: Z.combo, kado: Z.kado.hp, cnt: Z.cnt, fails: Z.fails, miss: Z.miss, first: Z.first, ckpt: ckpt,
        hp: [p.chars.kurenai.hp, p.chars.aoi.hp], max: [p.chars.kurenai.max, p.chars.aoi.max], down: [!!p.chars.kurenai.down, !!p.chars.aoi.down], potions: p.potions || 0, speech: Z.speech ? Z.speech.who : '', res: Z.res ? Z.res.win : null,
        t0: rd ? rd.t0 : null, mus: rd && rd.q && rd.t0 !== null ? rd.t0 + rd.musB * e : null, ok: rd && rd.q ? rd.q.ok : null, ans: rd ? rd.ans : null,
        notes: rd && rd.t0 !== null ? rd.notes.map(function (n) { return { t: rd.t0 + n.b * e, end: rd.t0 + (n.b + n.len) * e, lane: n.lane, type: n.type, st: n.st }; }) : [] };
    },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: {
      god: function (v) { god = !!v; },
      round: function (i) { if (Z) { save(actOf(i)); Z.kado.hp = KHP - i; Z.act = actOf(i); setSong(Z.act); toCard(i); } },
      win: function () { if (Z && (Z.state === 'play' || Z.state === 'card')) { var g0 = god; god = true; if (Z.state === 'card') { Z.rd.t0 = Z.clk; Z.rd.cnt0 = Z.clk; } finishRound(); god = g0; } },
      tide: function (n) { if (Z) Z.tide = n; }, star: function (n) { if (Z) Z.star = n; },
      hurt: function (L, k) { if (Z) hurtLane(L, k || 1); }
    }
  };

  // ステージの登録（STAGES[21]）。第4章のマップの 5 マス目「百合ヶ浜」（62_map.js の CH[3].stages）
  R.STAGES.push({
    id: 'yurigahama', ch: 4, shooter: 'uta', title: '第5話　百合ヶ浜　まぼろしの浜の歌合', sub: 'STAGE 5  -  YURIGAHAMA : DUEL OF VERSES', bgm: 'moon', len: 480,
    talk: 'yurigahama', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
