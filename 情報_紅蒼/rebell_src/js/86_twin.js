// 第4章の外伝「月が分かたれた夜」（STAGES[22]。2026-12-13）: 二柱の月の神を同時に動かす、見下ろしのアクション。
//   ユーザーの依頼（1）:「与論ステージの外伝マップを作成してほしい。内容は、月詠ルイが青の月の女神であり、赤い月の神は玉龍の帝王の正体である。
//     その回想シーンとして、二人が協力して、ステージをクリアする外伝であるが、ジャンルはまた質問してほしい。
//     この外伝のエピソードで、青い月と赤い月の女神と神である帝王が仲違いとなり、現在に至る。」
//   ユーザーの答え（1 回目）: ジャンル = 二人同時操作のアクション（左手で女神、右手で神。近いほど強く、離れると弱い）／ 仲違いのきっかけ = 守り方のちがい
//     （神「数えて管理すれば、だれも失わない」／女神「光も人も、帰る所へ帰すもの」）／ だれが知るか = プレイヤーだけが見る（紅と蒼は、まだ知らない）／
//     帝王の絵 = 若い姿のシート・公開してよい（09_kougetsu_art.js。tools/make_kougetsu.py）。
//   ユーザーの依頼（2。同じ日）:「この外伝ストーリのゲームをより戦略的なものに深め、クオリティを上げてください。また、二つの月の神なので、
//     ステージ自体、エモく、神々しい演出にして、神話のような作りにしてください。……なお、実在の神話を絡ませてもかまいません。」
//   ユーザーの答え（2 回目）: 戦略の柱 = 「祈りと囲い石」「月の満ち欠けと月食」「影との相性」／ 実在の神話 = 与論・琉球の神話 ／
//     名前の出し方 = 形だけ借りる（神の名前は出さない。舟の舵・数えあう別れ・若返りの水などの形だけ）／ 長さ = 段を増やして 10 分ほど（序〔島建て〕・四つの段・終〔別れ〕）。
//   ここから下の中身（決まり・段の組み立て・影の種類・数字・台詞・語り・呼び名「紅月」「月詠」「夜喰み」）は、私の解釈。
//
//   操作: 女神（月詠）= W A S D ／ 左スティック ／ 画面の左半分。神（紅月）= 矢印キー ／ 右スティック ／ 画面の右半分。ボタンは使わない（二人で遊ぶなら、一人ずつ持てる）。
//     動けば戦い、立ち止まれば祈る:
//       女神 = 動いているあいだ、月の光を放つ（軽い・遠くへ届く）。立ち止まると「送りの輪」= 足もとから青い輪がひろがり、中の影を海へ帰す。
//       神　 = 動いているあいだ、近くの影を剣で払う（重い）。立ち止まると「囲い石」を打つ（三つまで。四つめで、いちばん古い石が消える。石のそばで祈ると、石を直す）。
//     囲い = 石のそば ／ 近い石どうしをむすぶ縄のそば ／ 三つの石の内がわ。そこの影は「留められる」（とても遅い・人をさらえない・撃てない）。闇の弾も、通さない。
//       留めた影は、青い光（月の光・送りの輪）で 3 倍、月の緒で 1.5 倍はやく祓える。留めた影を青い光で祓うと「帰した」（ゲージが 2 倍たまる・二人が 2 ずつ癒える・評価の行。
//       帰した光は、沖に灯って残る）。石は、留めたぶんだけ傷む。
//     月の緒 = 二人をむすぶ光の糸。ふれた影を切り、闇の弾を消す。近いほど強く、離れすぎる（150 点）と ほどける（寄れば、また結ばれる）。寄りそうと、少しずつ癒える。
//     ゲージが満ちたら、二人を重ねる → 紅蒼交錯（まわりの影を、相性にかまわず一度に払い、二人を少し癒やす）。倒れた相手は、寄りそうと起こせる。二人とも倒れたら、その段の初めから。
//   影との相性（色と形で見分ける）:
//       殻の影 = 月の緒でしか切れない ／ 紅い影 = 青い光でしか祓えない（囲いをすり抜け、石をこわしに来る）／ 青い影 = 剣でしか祓えない（女神をねらう）／
//       朧（おぼろ）= 囲いに留めたときだけ祓える ／ 闇の根 = 剣で断つ ／ ほかの影（影・走り影・飛び影・さらう影）= 何でも効く。
//   刻（とき。三の段から）: 夜が進むと、二つの月が満ち欠けする。青の刻（女神が強く、神が弱い）→ 重なりの刻（二人とも強い・ゲージが 2 倍）→ 紅の刻（逆）→ 重なりの刻 → …
//   月食（四の段）: 夜喰みが、月を喰う。青い月を喰われると 女神の光と祈りが封じられる（神の剣で「影の腕」を断って、取り返す）。
//       紅い月を喰われると 神の剣と囲い石が封じられる（女神の光で「影の眼」を祓って、取り返す）。最後は二つとも喰われ、光るのは月の緒だけ ―― 紅蒼交錯で、とどめ。
//       月がかえるたび、闇の弾と なぎはらいは消え、二人が 18 ずつ癒える。月を喰われているあいだ、夜喰みの攻めは ゆるむ（取り返すことに 手を使えるように）。
//   段: 序 島建て（絵巻の語り 4 枚 → 浜。台座で緒を結ぶ・緒の練習）→ 一の段 祈り（干瀬。送りの輪・囲い石・留めて帰す・殻の影・朧・紅蒼交錯）
//     → 二の段 数え（集落。あかりのついた家へ 女神が迎えに行くと、三人ずつ出てくる。島の人 12 人を、道なりに御願の火まで。さらう影・紅い影・青い影）
//     → 三の段 渡り（川。女神だけが渡れる。灯籠 3 つ〔祈りをやめても、たまった光は消えない〕と闇の根 2 つ。刻）
//     → 四の段 蝕（岬。夜喰み）→ 終 別れ（仲違いの会話 → プレイヤーの手で二人を引きはなす →「こうして、月は、分かたれた。」→ それから 7 枚）。
//     段の初めに、段の札と、語りの一行（ACT の nar）。夜喰みは、その札のあとから上がる。
//   ポーズ: 手引きの札（操作・月の緒・影との相性・刻・月蝕。86_twin_draw.js の guide）を出す。メニューは、ほかのステージと同じ（90_main.js）。
//   評価（grade）: TIME 420 / 540 / 720 秒 ・ 受けた傷 30 / 55 / 85 ・ さらわれた人 0 / 1 / 3 ・ 留めて帰した影 30 / 18 / 8。合計 11 以上で S、8 以上 A、5 以上 B、3 以上 C。
//   借りた神話の形（名前は出さない）: 舟の舵が浅い瀬にかかって島ができる（与論の島建ての話）／ 月の若返りの水（南の島々の月の話）／ 別れに数を言いあう（千と、千五百）。
//   絵は 86_twin_draw.js。確認は dev/twin_bot.js（種 7〜14 を通して、段ごとの秒と傷・評価を測る。結果は、そのファイルの末尾）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var W = 480, X0 = 14, X1 = 466, Y0 = 98, Y1 = 258, LMAX = 150, PARTD = 250, RIV0 = 226, RIV1 = 254, FIRE = { x: 432, y: 178 };
  var PRAY = 34, OKURI = 54, ISHI_R = 34, NAWA = 104, ISHI_HP = 100, VILLAGE = 2, RIVER = 3;
  var NM = ['tsuku', 'kou'], KANJI = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
  //   hp 体力 / sp 速さ / r 大きさ / dmg ふれたときの痛さ / only = それでしか祓えない（thr 月の緒・blue 青い光・red 剣・held 囲いの中）/
  //   slip = 囲いをすり抜ける / pass = 青い光が すり抜ける / fix = 動かない / shoot = 撃つ間隔 / grab = 島の人をさらう
  var EN = {
    kage: { hp: 14, sp: 0.42, r: 6, dmg: 7 },
    hashi: { hp: 8, sp: 1.1, r: 5, dmg: 6 },
    tobi: { hp: 12, sp: 0.5, r: 6, dmg: 5, shoot: 140, near: 70, far: 104 },
    sarai: { hp: 16, sp: 0.52, r: 6, dmg: 5, grab: true },
    oni: { hp: 72, sp: 0.27, r: 10, dmg: 12, only: 'thr' },
    aka: { hp: 24, sp: 0.44, r: 6, dmg: 8, only: 'blue', slip: true },
    ao: { hp: 30, sp: 0.5, r: 6, dmg: 8, only: 'red', pass: true },
    oboro: { hp: 22, sp: 0.36, r: 7, dmg: 8, only: 'held', pass: true },
    root: { hp: 170, sp: 0, r: 9, dmg: 8, only: 'red', fix: true },
    ude: { hp: 80, sp: 0, r: 9, dmg: 10, only: 'red', fix: true },
    me: { hp: 64, sp: 0.34, r: 8, dmg: 8, only: 'blue', slip: true, shoot: 120, near: 58, far: 92 }
  };
  // はじめて出たときの、ひとこと案内（段ごとに一度）
  var TIP = {
    oni: '殻の影 ―― 月の緒でしか切れない。二人ではさむ',
    aka: '紅い影 ―― 青い光でしか祓えない。囲い石を、こわしに来る',
    ao: '青い影 ―― 剣でしか祓えない。女神を、ねらう',
    oboro: '朧（おぼろ）―― 囲いに留めたときだけ、祓える',
    sarai: 'さらう影 ―― 島の人を、海へ引いていく。囲いの縄は、通れない',
    ude: '影の腕 ―― 剣でしか断てない。ふり上げたら、はなれる',
    me: '影の眼 ―― 青い光でしか祓えない'
  };
  // 刻: b = 青い光の強さ / r = 剣の強さ / len = 長さ（コマ）
  var KOKU = [
    { n: '青の刻', b: 1.5, r: 0.65, len: 560, c: '#8fd0ff' },
    { n: '重なりの刻', b: 1.3, r: 1.3, len: 180, c: '#fff4c8' },
    { n: '紅の刻', b: 0.65, r: 1.5, len: 560, c: '#ff6a8a' },
    { n: '重なりの刻', b: 1.3, r: 1.3, len: 180, c: '#fff4c8' }
  ];
  var HINT_BOSS = '夜喰みを、二人ではさむ。月の緒を、体に通す';
  // 段ごとの台本。nar = 段の札の下に出る、語りの一行（絵巻と同じ声）/ say = ひとこと / hint = 下の案内 / sp = [種類, 数, 出る所] / wait = 'clear'（影がいなくなるまで）か コマ数 / fn = 仕掛け / talk = 会話 / next = 次の段
  var ACT = [
    { name: '序', sub: '島建て', nar: 'その夜、海の底から、影があがってきた。', bgm: 'kamiyo', q: [
      { hint: '青い台座に女神、紅い台座に神を立たせる' }, { fn: 'pedestal' },
      { say: ['kou', '……結んだぞ、月詠。'], d: 90 }, { hint: '二人のあいだの「月の緒」に、影を通す' }, { sp: [['kage', 6, 'sea']] }, { wait: 'clear' },
      { say: ['tsuku', '速いものも、来るわ。……緒を、張って。'], d: 110 }, { hint: '二人が近いほど、緒は強い。離れすぎると、ほどける' }, { sp: [['hashi', 5, 'side'], ['kage', 5, 'sea']] }, { wait: 'clear' },
      { talk: 'gaiden3_a' }, { next: true }] },
    { name: '一の段', sub: '祈り', nar: '女神が祈ると、影は、しずかに海へ帰った。', bgm: 'kamiyo_ikusa', q: [
      { say: ['tsuku', '……祈るわ。見ていて、紅月。'], d: 100 }, { hint: '女神を立ち止まらせる（手をはなす）と、祈る ―― 「送りの輪」' }, { fn: 'needRing' },
      { hint: '送りの輪の中の影は、海へ帰っていく。祈るあいだ、光は撃てない' }, { sp: [['kage', 7, 'sea']] }, { wait: 'clear' },
      { say: ['kou', 'わたしは、石を打つ。……留めるぞ。'], d: 100 }, { hint: '神を立ち止まらせると、「囲い石」を打つ（三つまで。そばで祈ると、石を直す）' }, { fn: 'needStone' },
      { hint: '石のそばの影は、留められて、動けない。闇の弾も、通さない' }, { sp: [['hashi', 6, 'side'], ['kage', 4, 'sea'], ['tobi', 2, 'sea']] }, { wait: 'clear' },
      { say: ['tsuku', 'あなたが留めて、私が帰す。……ね。'], d: 110 }, { hint: '留めた影は、青い光で 三倍はやく帰せる（帰すたび、二人が少し癒える）。石と石のあいだには、縄がわたる' }, { sp: [['kage', 10, 'sea'], ['hashi', 4, 'side']] }, { wait: 'clear' },
      { say: ['kou', '朧（おぼろ）だ。……石の輪に入れねば、斬れん。'], d: 120 }, { hint: '朧は、囲いに留めたときだけ祓える。石のそば・縄・三つの石の内がわへ、さそいこむ' }, { sp: [['oboro', 3, 'sea'], ['kage', 4, 'side']] }, { wait: 'clear' },
      { say: ['kou', '殻のあるものだ。剣が、通らん。'], d: 110 }, { hint: '殻の影は、月の緒でしか切れない。留めてから緒を通すと、なお速い' }, { sp: [['oni', 2, 'sea'], ['kage', 5, 'side']] }, { wait: 'clear' },
      { fn: 'gaugeFull' }, { say: ['tsuku', '紅月、こっちへ。……重なれば、もっと光る。'], d: 110 }, { hint: 'ゲージが満ちたら、二人を重ねる ―― 紅蒼交錯' }, { sp: [['kage', 12, 'any'], ['oni', 1, 'sea'], ['hashi', 4, 'side']] }, { wait: 'clear' },
      { talk: 'gaiden3_b' }, { next: true }] },
    { name: '二の段', sub: '数え', nar: '神は灯を数え、女神は、その手を引いた。', bgm: 'kamiyo_ikusa', q: [
      // 一組ずつ: あかりのついた家へ 女神が迎えに行くと、三人が出てくる（それまでは、影も上がらない。神が石を打って、道をととのえる間になる）
      { fn: 'folk', n: 3 }, { sp: [['kage', 6, 'sea'], ['sarai', 2, 'sea']] }, { fn: 'folkDone' },
      { fn: 'folk', n: 3 }, { sp: [['aka', 3, 'sea'], ['sarai', 2, 'sea'], ['hashi', 4, 'side']] }, { say: ['kou', '……紅い影だ。剣を、はじく。'], d: 110 }, { fn: 'folkDone' },
      { fn: 'count' }, { wait: 100 },
      { fn: 'folk', n: 3 }, { sp: [['ao', 3, 'sea'], ['sarai', 3, 'sea'], ['tobi', 2, 'side'], ['kage', 4, 'sea']] }, { say: ['tsuku', '青い影……。私の光が、すり抜ける。'], d: 110 }, { fn: 'folkDone' },
      { fn: 'folk', n: 3, hint: 'だれが送り、だれが守るか ―― 影の色を見て、受け持ちを決める' }, { sp: [['sarai', 3, 'sea'], ['aka', 2, 'side'], ['ao', 2, 'side'], ['oni', 1, 'sea'], ['kage', 5, 'any']] }, { fn: 'folkDone' }, { wait: 'clear' },
      { talk: 'gaiden3_c' }, { next: true }] },
    { name: '三の段', sub: '渡り', nar: '月はうつろい、青の刻と紅の刻が、めぐった。', bgm: 'kamiyo_ikusa', q: [
      { fn: 'kokuOn' }, { hint: '女神は川を渡れる。灯籠のそばで祈ると、灯がともる ／ 神は、闇の根を断つ' }, { fn: 'river' }, { wait: 90 },
      { talk: 'gaiden3_d' }, { next: true }] },
    { name: '四の段', sub: '蝕', nar: 'そして ―― 月を喰うものが、来た。', bgm: 'shoku', q: [
      { hint: HINT_BOSS }, { fn: 'boss' }] }
  ];
  // 最後の場面（二人を引きはなす）: 緒がのびるほど、ひとことずつ。数を言いあって別れる（千と、千五百）
  var PARTL = [[74, 'kou', '……行くのか、月詠。'], [118, 'tsuku', 'あなたが、囲いを作るなら。'], [162, 'kou', 'わたしは、夜ごと、千の灯を数えよう。'], [206, 'tsuku', '……なら私は、夜ごと、千と五百の光を、送るわ。']];
  // はじまりの絵巻（絵は 86_twin_draw.js）。舟の舵が浅い瀬にかかって、島ができる
  var EMAKI = [
    { bg: 'fune', lines: ['むかし、空には、月が二つあった。', '紅い月と、青い月。', '二柱（ふたはしら）の月の神は、ひとつの舟で、夜の海をわたっていた。'] },
    { bg: 'se', lines: ['あるとき、舟の舵（かじ）が、浅い瀬にかかった。', '二柱が、瀬におりると ――'] },
    { bg: 'shima', lines: ['足もとの珊瑚（さんご）が盛りあがり、ひとつの島になった。', 'やがて人が住み、夜には、灯がともった。'] },
    { bg: 'futa', lines: ['紅い月の神は、灯を数えた。ひとつも、欠けぬように。', '青い月の女神は、光を送った。迷わず、帰れるように。', '二柱は、ひとすじの緒（お）でむすばれ ―― 二つで、ひとつの月だった。'] }
  ];
  // それから（絵は 86_twin_draw.js）。本編では、紅い月が ずっと空にあり、青い月は 特別な夜にだけ昇る（大浜海岸・古仁屋・百合ヶ浜）
  //   2026-12-15: 「島をはなれ」→「島づたいに」。紅い月の神も、のちに「道の島」と呼ばれる島々の道を北へ渡った（ユーザーの答え。百合ヶ浜の終わりの、ルイの昔話と同じ道）
  var EPI = [
    { bg: 'sky', lines: ['紅い月の神は、島づたいに、北の大きな地へ渡った。', '人の姿で、人を数え、囲いを築いた。', '囲いは、やがて、国と呼ばれた。'] },
    { bg: 'sky', lines: ['青い月の女神は、名を変えて、島々の浜を歩いた。', '帰る光を、海へ送りつづけた。'] },
    { bg: 'sea', lines: ['切れた月の緒は、二すじの光になって、海へ沈んだ。', '―― いつか、だれかが、結びなおす日まで。'] },
    { bg: 'one', lines: ['それから、夜の空には、紅い月だけが残った。', '青い月は、空をおりて、', '帰る光のある夜にだけ、島々の浜にのぼる。'] },
    { bg: 'beach', cap: '―― そして、いま ――', who: 'ルイ', col: '#8fd0ff', lines: ['「……紅月。」', '「あなたは、まだ、数えているのね。」'] },
    { bg: 'throne', who: '帝王', col: '#ff6a7a', lines: ['「……数は、合っている。」', '「ひとつを、のぞいて。」'] },
    { bg: 'end', lines: ['外伝　月が分かたれた夜', '―― 完 ――'] }
  ];
  var Z = null, ckpt = 0, keep = null, rng = Math.random, seedN = null, god = false, openKey = null;

  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return true; return false; }
  function hyp(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }
  function segDist(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, u = l ? clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0, x = ax + dx * u - px, y = ay + dy * u - py; return Math.sqrt(x * x + y * y); }
  function inTri(p, a, b, c) { var d1 = (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y), d2 = (p.x - c.x) * (b.y - c.y) - (b.x - c.x) * (p.y - c.y), d3 = (p.x - a.x) * (c.y - a.y) - (c.x - a.x) * (p.y - a.y); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); }
  function mkP(i) { return { i: i, x: i ? 268 : 212, y: 196, hp: 100, max: 100, down: false, face: i ? -1 : 1, mv: false, wt: 0, at: 0, cd: 30, inv: 0, rev: 0, aim: 0, kx: 0, ky: 0, pray: 0, ring: 0, mend: false }; }
  function newZ() {
    var k = keep || { lost: 0, crossN: 0, unties: 0, sent: 0 };
    return { t: 0, idleT: 0, act: 0, state: 'ready', paused: false, q: [], qi: 0, qs: 0, qw: 0, P: [mkP(0), mkP(1)], tied: false, linkOn: false, link: 0, pw: 0, gauge: 0,
      en: [], shots: [], fx: [], rings: [], texts: [], motes: [], steps: [], folk: [], lamps: [], roots: 0, ped: null, boss: null, sweeps: [],
      stones: [], ropes: [], tri: false, ishiCd: 0, canPray: false, didRing: false, didStone: false, koku: null, kokuT: 0, kB: 1, kR: 1, mb: 1, mr: 1, eb: 0, er: 0, ecl: null, eatP: 0, pillar: 0, px: 240, py: 180,
      speech: null, later: [], hint: '', tips: [], tip: null, seen: {}, banner: null, shake: 0, white: 0, fade: 0, fadeTo: 0, dark: 0, darkOn: false, safe: 0, lost: 0, lostAll: k.lost, crossN: k.crossN, unties: k.unties, sent: k.sent,
      bridge: 0, bridgeOn: false, moonGap: 0, dawn: 0, seq: 0, part: null, epi: null, emaki: null, said: {}, overT: 0, river: null, call: null, name: '', sub: '', nar: '', nameX: 0, nameT: 0, nameD: 190 };
  }
  function say(i, text, d) { Z.speech = { who: typeof i === 'number' ? NM[i] : i, text: text, t: d || 120, d: d || 120 }; }
  function later(n, i, text, d) { Z.later.push([n, i, text, d]); }
  function banner(text, col, d) { Z.banner = { text: text, col: col || '#ffffff', t: d || 90, d: d || 90 }; }
  function tip(s, now) { if (now) { Z.tip = { text: s, t: 380, d: 380 }; return; } if ((Z.tip && Z.tip.text === s) || Z.tips.indexOf(s) >= 0) return; Z.tips.push(s); }
  function spark(x, y, n, cols, v) { for (var i = 0; i < n; i++) { var a = rng() * 6.283, s = (0.3 + rng()) * (v || 1.2); Z.fx.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.3, t: 14 + rng() * 14, c: cols[(rng() * cols.length) | 0] }); } }
  function text(x, y, s, col) { Z.texts.push({ x: x, y: y, s: s, c: col, t: 70 }); }
  function targets() { return Z.boss && Z.boss.hp > 0 && Z.boss.st !== 'rise' ? Z.en.concat([Z.boss]) : Z.en; }
  function gain(n) { Z.gauge = Math.min(100, Z.gauge + n * (Z.kB > 1.2 && Z.kR > 1.2 ? 2 : 1)); }      // 重なりの刻は、2 倍たまる
  function count(k) { var n = 0; Z.en.forEach(function (e) { if (e.k === k && !e.dead) n++; }); return n; }

  // ---------------------------------------------------------------- 囲い石
  function holdOf(e) {      // その場所を留めている囲い石（なければ null）: 石のそば ／ 縄のそば ／ 三つの石の内がわ
    var S = Z.stones, i, d, bd = 1e9, best = null, q, r = e.r || 0;
    if (!S.length) return null;
    for (i = 0; i < S.length; i++) { d = hyp(S[i], e); if (d < bd) { bd = d; best = S[i]; } }
    if (bd < ISHI_R + r * 0.5) return best;
    for (i = 0; i < Z.ropes.length; i++) { q = Z.ropes[i]; if (segDist(e.x, e.y, q[0].x, q[0].y, q[1].x, q[1].y) < 8 + r * 0.3) return best; }
    if (Z.tri && inTri(e, S[0], S[1], S[2])) return best;
    return null;
  }
  function placeStone(x, y) {
    var S = Z.stones, o;
    if (S.length >= 3) { o = S.shift(); spark(o.x, o.y - 6, 8, ['#8088a0', '#c0c4d8', '#ff8aa8'], 1.2); }
    x = clamp(x, X0 + 4, X1 - 4); y = clamp(y, Y0 + 4, Y1 - 2);
    S.push({ x: x, y: y, hp: ISHI_HP, t: 0, n: 0, cnt: 0 }); Z.ishiCd = 40; Z.didStone = true;
    R.snd('ishi'); Z.shake = Math.max(Z.shake, 3); Z.rings.push({ x: x, y: y, t: 0, k: 'ishi' });
  }
  function breakStone(i, quiet) {
    var s = Z.stones[i]; Z.stones.splice(i, 1); spark(s.x, s.y - 6, 10, ['#8088a0', '#c0c4d8', '#ff8aa8'], 1.5); Z.ishiCd = 70;
    if (quiet) return;
    R.snd('hit_heavy'); if (!Z.said.ishi) { Z.said.ishi = 1; say(1, '……石が、割れた。打ちなおす。', 110); }
  }
  function crumbleAll() { while (Z.stones.length) breakStone(0, true); Z.ropes = []; Z.tri = false; }
  function stonesUpd() {
    var S = Z.stones, i, j;
    if (Z.ishiCd > 0) Z.ishiCd--;
    for (i = S.length - 1; i >= 0; i--) { S[i].t++; S[i].cnt = S[i].n; S[i].n = 0; if (S[i].hp <= 0) breakStone(i); }
    Z.ropes = [];
    for (i = 0; i < S.length; i++) for (j = i + 1; j < S.length; j++) if (hyp(S[i], S[j]) <= NAWA) Z.ropes.push([S[i], S[j]]);
    Z.tri = S.length === 3 && Z.ropes.length === 3;
  }
  // 祈り: 立ち止まって PRAY コマで、祈りはじめる（月を喰われているあいだは、祈れない）
  function pray() {
    var a = Z.P[0], b = Z.P[1], s = null, i, d, bd = 22;
    Z.P.forEach(function (p) {
      var sealed = p.i ? Z.kR <= 0 : Z.kB <= 0;
      if (!Z.canPray || p.down || p.mv || sealed || Math.abs(p.kx) + Math.abs(p.ky) > 0.4) p.pray = 0; else p.pray++;
    });
    if (a.pray >= PRAY) {      // 女神: 送りの輪
      if (a.pray === PRAY) { R.snd('inori'); a.ring = 14; }
      a.ring = Math.min(OKURI + (Z.kB > 1.2 ? 8 : 0), a.ring + 1.4); if (a.ring >= 40) Z.didRing = true;
      targets().forEach(function (e) { if (!(e.app > 0) && !e.dead && hyp(e, a) < a.ring + e.r * 0.5) hurtE(e, 0.14, 'blue'); });
    } else a.ring = Math.max(0, a.ring - 5);
    b.mend = false;
    if (b.pray >= PRAY) {      // 神: 囲い石（そばに石があれば、直す）
      for (i = 0; i < Z.stones.length; i++) { d = hyp(Z.stones[i], b); if (d < bd) { bd = d; s = Z.stones[i]; } }
      if (s) { if (s.hp < ISHI_HP) { s.hp = Math.min(ISHI_HP, s.hp + 0.6); b.mend = true; } }
      else if (Z.ishiCd <= 0) placeStone(b.x, b.y + 2);
    }
  }

  // ---------------------------------------------------------------- 影
  function spawnAt(k, x, y) {
    var T = EN[k], e = { k: k, x: x, y: y, hp: T.hp, max: T.hp, r: T.r, t: (rng() * 90) | 0, hit: 0, deny: 0, glow: 0, held: 0, app: 34, vx: 0, vy: 0, sgn: rng() < 0.5 ? 1 : -1, hold: null, ph: rng() * 6.283 };
    Z.en.push(e); if (TIP[k] && !Z.seen[k]) { Z.seen[k] = 1; tip(TIP[k]); }
    return e;
  }
  function spawn(k, side, i, n) {
    var x, y, s = side === 'any' ? ['sea', 'side', 'bottom'][(rng() * 3) | 0] : side;
    if (s === 'sea') { x = X0 + 20 + (i + 0.5) / n * (X1 - X0 - 40) + (rng() - 0.5) * 20; y = Y0 - 4 + rng() * 6; }
    else if (s === 'bottom') { x = X0 + 30 + rng() * (X1 - X0 - 60); y = Y1 + 2; }
    else if (s === 'L') { x = X0 + rng() * 180; y = rng() < 0.5 ? Y0 : Y1; }
    else if (s === 'R') { x = RIV1 + 20 + rng() * 180; y = rng() < 0.5 ? Y0 : Y1; }
    else { x = (i % 2) ? X1 + 4 : X0 - 4; y = Y0 + 20 + rng() * (Y1 - Y0 - 30); }
    return spawnAt(k, x, y);
  }
  // 相性: その攻め方（src = blue 青い光 / red 剣 / thr 月の緒 / cross 紅蒼交錯 / all 確認用）が、効くか
  function can(e, src) {
    var o;
    if (src === 'all') return true;
    if (e.boss) return e.st === 'last' ? src === 'cross' : e.st !== 'rise' && e.st !== 'eat' && e.st !== 'hold';      // 月を喰っているあいだは、何も通らない。皆既のあいだは、紅蒼交錯だけ
    if (src === 'cross') return true;
    o = EN[e.k].only;
    if (!o) return true;
    if (o === 'held') return e.held > 0;
    return o === src;
  }
  function deny(e) {      // 効かなかった: はじかれた ／ すり抜けた
    if (Z.t - (e.denyT || -99) < 50) return;
    e.denyT = Z.t; text(e.x, e.y - 16, !e.boss && EN[e.k].pass ? 'すり抜けた' : 'はじかれた', '#c8c8d8'); R.snd('guard');
  }
  function hurtE(e, dmg, src) {
    var m = 1;
    if (e.dead || e.hp <= 0) return false;
    if (!can(e, src)) { e.deny = 6; return false; }
    if (src === 'blue') m = Z.kB * (e.held > 0 ? 3 : 1); else if (src === 'red') m = Z.kR; else if (src === 'thr') m = (e.held > 0 ? 1.5 : 1) * (Z.kB > 1.2 && Z.kR > 1.2 ? 1.3 : 1);
    if (e.boss) m *= (src === 'blue' ? 0.16 : src === 'red' ? 0.17 : 1) * (e.st === 'stun' ? 2 : 1);
    e.hp -= dmg * m; if (src === 'blue' && dmg < 1) e.glow = 5; else e.hit = 5;
    if (e.boss) { bossGate(e); return true; }
    if (e.hp <= 0) kill(e, src);
    return true;
  }
  function kill(e, src) {
    var sent = src === 'blue' && e.held > 0, big = e.k === 'oni' || e.k === 'root' || e.k === 'ude' || e.k === 'me';
    if (big) R.Feel.hit(5);      // 小さい影は、つぎつぎに祓うので止めない
    e.dead = true; if (e.hold) { e.hold.st = 'walk'; e.hold = null; }
    gain(sent ? 6 : 3);
    if (src === 'blue') Z.motes.push({ x: e.x, y: e.y - 5, t: 0, tx: 150 + rng() * 180, big: sent });      // 青い光で祓った影は、光になって海へ帰る
    if (sent) {      // 留めて帰した: 帰る光が、二人を少し癒やす
      Z.sent++; spark(e.x, e.y - 5, 6, ['#bfe4ff', '#ffffff', '#ffe9a8'], 1.2); if (Z.t - (Z.sendT || 0) > 6) { Z.sendT = Z.t; R.snd('kaeru'); }
      Z.P.forEach(function (p) { if (!p.down) p.hp = Math.min(p.max, p.hp + 2); });
    }
    else spark(e.x, e.y - 5, big ? 16 : 7, src === 'blue' ? ['#bfe4ff', '#8fd0ff', '#ffffff'] : ['#b070ff', '#6a3aa8', '#ffffff'], 1.6);
    if (e.k === 'root') { Z.roots--; R.snd('explosion'); say(1, Z.roots > 0 ? '根を、ひとつ断った。' : '根は、すべて断った。', 100); }
    else if (e.k === 'ude' || e.k === 'me') { R.snd('explosion'); Z.shake = Math.max(Z.shake, 5); }
    else if (!sent && Z.t - (Z.dieT || 0) > 5) { Z.dieT = Z.t; R.snd('enemy_die'); }
  }
  function shotE(x, y, vx, vy) { Z.shots.push({ x: x, y: y, vx: vx, vy: vy, pl: false, t: 420 }); }
  function nearestE(x, y, rmax, src) {      // いちばん近い影（効くものを先に。効くものが無ければ、効かないものでも）
    var best = null, bd = rmax, alt = null, ad = rmax, L = targets(), i, d, q = { x: x, y: y };
    for (i = 0; i < L.length; i++) {
      if (L[i].app > 0 || L[i].dead) continue;
      d = hyp(L[i], q) - L[i].r;
      if (src && !can(L[i], src)) { if (d < ad) { ad = d; alt = L[i]; } continue; }
      if (d < bd) { bd = d; best = L[i]; }
    }
    return best || alt;
  }
  function nearestP(x, y) { var a = Z.P[0], b = Z.P[1], q = { x: x, y: y }; if (a.down) return b.down ? null : b; if (b.down) return a; return hyp(a, q) < hyp(b, q) ? a : b; }
  function safeFolk(f) { var g = Z.P[0]; return (!g.down && hyp(g, f) < Math.max(42, g.ring)) || !!holdOf({ x: f.x, y: f.y, r: 0 }); }      // 女神のそば・囲いの中の人は、さらえない
  function touchP(e, T) { Z.P.forEach(function (p) { if (hyp(e, p) < T.r + 5) hurtP(p, T.dmg, e.x, e.y); }); }
  function updEn() {
    var g = Z.P[0], b = Z.P[1];
    Z.en.forEach(function (e) {
      var T = EN[e.k], tg = null, dx, dy, d, sp, ph, f = null, st, held, bd, k;
      if (e.dead) return;      // このコマに倒された影は、もう動かない（倒れたあとで島の人をつかむと、その人が置き去りになる）
      e.t++; if (e.hit > 0) e.hit--; if (e.deny > 0) e.deny--; if (e.glow > 0) e.glow--;
      if (e.app > 0) { e.app--; return; }
      st = T.fix || T.slip ? null : holdOf(e);      // 囲いに、留められているか
      if (st) { if (!e.held) spark(e.x, e.y - 4, 3, ['#ff8aa8', '#ffffff'], 0.8); e.held = 8; st.hp -= e.k === 'oni' ? 0.07 : 0.03; st.n++; } else if (e.held > 0) e.held--;
      held = e.held > 0; sp = T.sp * (held ? 0.25 : 1); k = held ? 0.25 : 1;
      if (e.k === 'root') { if (e.t % 200 === 60 && Z.en.length < 15) spawnAt('kage', e.x + (rng() - 0.5) * 24, e.y + (rng() - 0.5) * 16); touchP(e, T); return; }
      if (e.k === 'ude') {      // 影の腕: ふり上げて（40 コマ）、たたきつける
        ph = e.t % 170; e.slamT = ph >= 100 && ph < 140 ? (ph - 100) / 40 : 0;
        if (ph === 100) R.snd('lock');
        if (ph === 140) { R.snd('slam_red'); Z.shake = Math.max(Z.shake, 4); Z.rings.push({ x: e.x, y: e.y, t: 0, k: 'slam' }); Z.P.forEach(function (p) { if (hyp(e, p) < 30) hurtP(p, 12, e.x, e.y); }); }
        touchP(e, T); return;
      }
      if (T.grab) {
        if (e.hold) {
          if (held) { e.hold.st = 'walk'; e.hold = null; R.snd('pickup'); }      // 縄にかかった: つかんでいた人を、はなす
          else {      // 島の人を、海へ引いていく
            e.y -= 0.27; e.hold.x = e.x; e.hold.y = e.y + 4;
            if (e.y < Y0 - 6) { e.hold.st = 'lost'; e.hold = null; e.dead = true; Z.lost++; Z.lostAll++; R.snd('deny'); say(1, ['……ひとり、足りない。', '……また、欠けた。', '数が、合わない……！'][Math.min(2, Z.lost - 1)], 130); }
            return;
          }
        }
        if (!held) Z.folk.forEach(function (q) { if ((q.st === 'walk' || q.st === 'fear') && q.t >= 0 && !safeFolk(q) && (!f || hyp(q, e) < hyp(f, e))) f = q; });
      }
      if (e.k === 'aka') {      // 紅い影: いちばん近い囲い石へ。石が無ければ、神へ
        bd = 1e9; Z.stones.forEach(function (q) { var dd = hyp(q, e); if (dd < bd) { bd = dd; tg = q; } });
        if (tg && bd < 9) { tg.hp -= 0.5; e.gnaw = 6; if (e.t % 14 === 0) spark(tg.x, tg.y - 6, 2, ['#ff6a8a', '#c0c4d8'], 1); touchP(e, T); return; }
        if (!tg) tg = b.down ? g : b;
      } else if (e.k === 'ao') tg = g.down ? b : g;      // 青い影: 女神へ
      else if (e.k === 'me') tg = b.down ? g : b;      // 影の眼: 神をにらむ
      else tg = f || nearestP(e.x, e.y);
      if (e.gnaw > 0) e.gnaw--;
      if (!tg) return;
      dx = tg.x - e.x; dy = tg.y - e.y; d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (e.k === 'hashi') {      // 止まって、ねらって、突っこむ
        ph = e.t % 96; if (ph < 44) { e.vx = 0; e.vy = 0; } else if (ph === 44) { e.vx = dx / d * 2.3; e.vy = dy / d * 2.3; } else if (ph > 70) { e.vx *= 0.9; e.vy *= 0.9; }
        e.x += e.vx * k; e.y += e.vy * k;
      } else if (T.shoot) {      // 間合いを取って撃つ（留められているあいだは、撃てない）
        if (d > T.far) { e.x += dx / d * sp; e.y += dy / d * sp; } else if (d < T.near) { e.x -= dx / d * sp; e.y -= dy / d * sp; } else { e.x -= dy / d * sp * 0.6 * e.sgn; e.y += dx / d * sp * 0.6 * e.sgn; }
        if (!held && e.t % T.shoot === T.shoot - 50) { shotE(e.x, e.y - 4, dx / d * 1.05, dy / d * 1.05); R.snd('enemy_shot'); }
      } else { e.x += dx / d * sp + Math.sin(e.t * 0.07 + e.ph) * 0.12 * k; e.y += dy / d * sp; }
      e.x = clamp(e.x, X0 - 8, X1 + 8); e.y = clamp(e.y, Y0 - 8, Y1 + 6);
      if (f) {
        if (safeFolk(f)) { if (!g.down) { dx = e.x - g.x; dy = e.y - g.y; d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < 40) { e.x += dx / d * 1.1; e.y += dy / d * 1.1; } } }
        else if (d < 8) { e.hold = f; f.st = 'held'; R.snd('whoosh'); }
        return;
      }
      touchP(e, T);
    });
    Z.en = Z.en.filter(function (e) { return !e.dead; });
  }
  function updShots() {
    Z.shots.forEach(function (s) {
      var e, d;
      s.x += s.vx; s.y += s.vy; s.t--;
      if (s.x < 0 || s.x > W || s.y < Y0 - 30 || s.y > 276 || s.t <= 0) { s.dead = true; return; }
      if (s.pl) {
        e = nearestE(s.x, s.y, 3, 'blue'); if (!e) return;
        if (hurtE(e, 5, 'blue')) { s.dead = true; spark(s.x, s.y - 5, 2, ['#bfe4ff', '#ffffff'], 0.8); }
        else if (!e.boss && EN[e.k].pass) deny(e);      // すり抜ける
        else { s.dead = true; deny(e); spark(s.x, s.y - 5, 2, ['#c8c8d8', '#8088a0'], 0.8); }
      } else if (holdOf({ x: s.x, y: s.y, r: 0 })) { s.dead = true; spark(s.x, s.y, 3, ['#ff8aa8', '#ffffff'], 0.9); }      // 囲いは、闇の弾を通さない
      else Z.P.forEach(function (p) { d = hyp(s, { x: p.x, y: p.y - 5 }); if (!s.dead && !p.down && d < 6) { hurtP(p, 6, s.x - s.vx * 4, s.y - s.vy * 4); if (p.inv === 50) s.dead = true; } });
    });
    Z.shots = Z.shots.filter(function (s) { return !s.dead; });
  }

  // ---------------------------------------------------------------- 二人
  function other(p) { return Z.P[1 - p.i]; }
  function hurtP(p, dmg, fx, fy) {
    var dx, dy, d, q;
    if (god || p.inv > 0 || p.down || Z.state !== 'play') return;
    dmg = R.Ease.dmg(dmg); p.hp -= dmg; p.inv = 50; Z.shake = 4; R.snd('hurt'); R.Feel.hit(5, true); if (G.stg) { G.stg.hurts++; G.stg.dmg += dmg; }
    dx = p.x - fx; dy = p.y - fy; d = Math.sqrt(dx * dx + dy * dy) || 1; p.kx = dx / d * 2.6; p.ky = dy / d * 2.6;
    if (p.hp > 0) return;
    p.hp = 0; p.down = true; p.rev = 0; p.pray = 0; q = other(p);
    if (q.down) { Z.state = 'over'; Z.overT = 100; Z.hint = ''; Z.tip = null; return; }
    say(q.i, q.i ? '月詠！　……いま行く。' : '紅月……！　いま、そばへ。', 120);
    tip(Z.act === RIVER && !Z.bridgeOn && p.i === 0 && p.x > RIV0 ? '倒れた女神を、川の岸から呼んで起こす' : '倒れた相手に、寄りそって起こす', true);
  }
  function move(p, ix, iy, sp) {
    var nx, ny;
    if (p.down) { p.mv = false; return; }
    nx = clamp(p.x + ix * sp + p.kx, X0, X1); ny = clamp(p.y + iy * sp + p.ky, Y0, Y1); p.kx *= 0.8; p.ky *= 0.8;
    if (Z.act === RIVER && p.i === 1 && Z.bridge < 0.99 && p.x <= RIV0 - 4) nx = Math.min(nx, RIV0 - 4);      // 神は、川を渡れない（橋がかかるまで）
    p.mv = Math.abs(ix) + Math.abs(iy) > 0.1;
    if (p.mv) { p.wt++; if (Math.abs(ix) > 0.25) p.face = ix > 0 ? 1 : -1; if (p.wt % 7 === 0 && Z.steps.length < 40) Z.steps.push({ x: p.x, y: p.y + 1, i: p.i, t: 46 }); }      // 光の足あと
    p.x = nx; p.y = ny;
  }
  // 動いているあいだの攻め（祈っているあいだ・月を喰われているあいだは、攻めない）
  function attack() {
    var a = Z.P[0], b = Z.P[1], d = hyp(a, b), k = Z.linkOn ? 0.75 + 0.55 * (1 - clamp((d - 40) / (LMAX - 40), 0, 1)) : 0.6, e, an;
    Z.P.forEach(function (p) { if (p.at > 0) p.at--; });
    if (!a.down && Z.kB > 0 && a.pray < PRAY) {      // 女神: 月の光（遠くへ届く・軽い）
      a.cd -= k;
      if (a.cd <= 0 && (e = nearestE(a.x, a.y, 132, 'blue'))) { an = Math.atan2(e.y - a.y, e.x - a.x); a.cd = 26; a.at = 10; a.aim = an; if (Math.abs(e.x - a.x) > 4) a.face = e.x > a.x ? 1 : -1; Z.shots.push({ x: a.x + Math.cos(an) * 6, y: a.y + Math.sin(an) * 6, vx: Math.cos(an) * 3.1, vy: Math.sin(an) * 3.1, pl: true, t: 60 }); }
    }
    if (!b.down && Z.kR > 0 && b.pray < PRAY) {      // 神: 剣で払う（近い・重い）
      b.cd -= k;
      if (b.cd <= 0 && (e = nearestE(b.x, b.y, 30, 'red'))) {
        an = Math.atan2(e.y - b.y, e.x - b.x); b.cd = 32; b.at = 12; b.aim = an; if (Math.abs(e.x - b.x) > 4) b.face = e.x > b.x ? 1 : -1; R.snd('slash_red1');
        targets().forEach(function (q) { var da; if (q.app > 0 || hyp(q, b) > 34 + q.r) return; da = Math.atan2(q.y - b.y, q.x - b.x) - an; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; if (Math.abs(da) < 1.35 && !hurtE(q, 12, 'red') && !q.dead) deny(q); });
      }
    }
  }
  function thread() {
    var a = Z.P[0], b = Z.P[1], d = hyp(a, b), on = Z.tied && !a.down && !b.down && (Z.linkOn ? d <= LMAX : d < LMAX - 24), hitN = 0;
    if (on !== Z.linkOn) {
      Z.linkOn = on;
      if (on) { R.snd('crystal'); spark((a.x + b.x) / 2, (a.y + b.y) / 2 - 8, 8, ['#ff8aa8', '#8fd0ff', '#ffffff'], 1.2); }
      else if (!a.down && !b.down) {
        Z.unties++; R.snd('deny'); text((a.x + b.x) / 2, (a.y + b.y) / 2 - 16, 'ほどけた', '#c8b8ff');
        if (!Z.said.untie) { Z.said.untie = 1; say(1, '……遠いな、月詠。', 110); Z.untieT = 100; }
      }
    }
    if (Z.untieT > 0 && --Z.untieT === 0) say(0, 'すぐ、戻るわ。', 100);
    Z.link += clamp((on ? 1 : 0) - Z.link, -0.12, 0.12);
    Z.pw = on ? 1.6 - 1.1 * clamp((d - 40) / (LMAX - 40), 0, 1) : 0;
    if (!on) return;
    targets().forEach(function (e) { if (e.app > 0 || e.dead || segDist(e.x, e.y, a.x, a.y, b.x, b.y) > e.r + 3) return; if (!hurtE(e, 0.22 * Z.pw, 'thr')) return; hitN++; gain(0.05 * Z.pw); if ((Z.t + (e.t | 0)) % 5 === 0) spark(e.x, e.y - 6, 1, ['#ff8aa8', '#8fd0ff', '#ffffff'], 1); });
    Z.shots.forEach(function (s) { if (!s.pl && segDist(s.x, s.y + 4, a.x, a.y, b.x, b.y) < 5) { s.dead = true; gain(0.6); spark(s.x, s.y, 3, ['#ffffff', '#c8b8ff'], 1); } });
    if (hitN && Z.t % 14 === 0) R.snd('hit');
    if (d < 46) { a.hp = Math.min(a.max, a.hp + 0.025); b.hp = Math.min(b.max, b.hp + 0.025); }      // 寄りそうと、少しずつ癒える
    if (Z.gauge >= 100 && d < 14 && targets().some(function (e) { return !(e.app > 0); })) cross((a.x + b.x) / 2, (a.y + b.y) / 2);
  }
  function cross(cx, cy) {
    Z.gauge = 0; Z.crossN++; banner('紅蒼交錯', '#ffffff', 80); R.snd('cross'); Z.white = 0.6; Z.shake = 8; Z.rings.push({ x: cx, y: cy, t: 0 }); Z.pillar = 1; Z.px = cx; Z.py = cy;
    targets().forEach(function (e) { if (hyp(e, { x: cx, y: cy }) < 140 + e.r) hurtE(e, e.boss ? (e.st === 'last' ? 99999 : 90) : 60, 'cross'); });
    Z.shots = Z.shots.filter(function (s) { return s.pl; }); Z.sweeps = [];
    Z.P.forEach(function (p) { p.hp = Math.min(p.max, p.hp + 15); p.inv = 70; });
  }
  function revive() {
    Z.P.forEach(function (p) {
      var q = other(p); if (!p.down) return;
      var far = Z.act === RIVER && !Z.bridgeOn && p.i === 0 && p.x > RIV0 && q.x > RIV0 - 18;      // 川の段: 向こう岸で倒れた女神を、神が岸から呼ぶ（神は川を渡れない）
      if (!q.down && (hyp(p, q) < 18 || far)) { if (++p.rev >= (far ? 140 : 80)) { p.down = false; p.hp = 35; p.inv = 90; p.rev = 0; R.snd('potion'); spark(p.x, p.y - 8, 12, ['#ffffff', '#ffe9a8'], 1.4); if (Z.tip && Z.tip.text.indexOf('倒れた') === 0) Z.tip = null; } }
      else p.rev = Math.max(0, p.rev - 1);
    });
  }
  // 刻: 月の満ち欠けで、二人の強さが入れかわる（月を喰われているあいだは、喰われたほうが 0）
  function updKoku() {
    var k = Z.koku, K;
    if (Z.ecl) { Z.kB = Z.ecl === 'red' ? 1.3 : 0; Z.kR = Z.ecl === 'blue' ? 1.3 : 0; return; }
    if (!k) { Z.kB = Z.kR = 1; return; }
    if (++k.t >= KOKU[k.ph].len) {
      k.t = 0; k.ph = (k.ph + 1) % 4; Z.kokuT = 130; R.snd('koku');
      if (!Z.said['koku' + k.ph]) { Z.said['koku' + k.ph] = 1; if (k.ph === 1) say(0, '月が、重なる……。いまなら、二人とも。', 120); else if (k.ph === 2) say(1, '紅の刻だ。……わたしが、前に出る。', 120); else if (k.ph === 0) say(0, '青の刻。……私の番ね。', 110); }
    }
    K = KOKU[k.ph]; Z.kB = K.b; Z.kR = K.r;
  }

  // ---------------------------------------------------------------- 仕掛け（台本の fn。true を返すと、次へ）
  var HINT_ONI = '大きな影は、緒でしか切れない。女神を呼びもどして、二人ではさむ';
  var HINT_CALL = 'あかりのついた家へ、女神が迎えに行く ―― 島の人が、出てくる', HINT_SEND = '御願（うがん）の火まで送る。女神のそば・囲いの中では、こわがらず、さらわれない';
  var FN = {
    pedestal: function () {
      var a = Z.P[0], b = Z.P[1];
      if (!Z.ped) Z.ped = { a: { x: 132, y: 206 }, b: { x: 348, y: 206 }, t: 0 };
      Z.ped.t = hyp(a, Z.ped.a) < 10 && hyp(b, Z.ped.b) < 10 ? Z.ped.t + 1 : 0;
      if (Z.ped.t < 36) return false;
      Z.tied = true; Z.ped.done = true; Z.white = 0.5; R.snd('musubi'); banner('月の緒', '#ffe9f4', 90); return true;
    },
    needRing: function () { return Z.didRing; },
    needStone: function () { return Z.didStone; },
    gaugeFull: function () { Z.gauge = 100; R.snd('levelup'); return true; },
    kokuOn: function () {
      Z.koku = { t: 0, ph: 0 }; Z.kokuT = 150; R.snd('koku'); say(0, '月が、うつっていく……。いまは、青の刻。', 120);
      tip('夜が進むと、刻（とき）がうつる ―― 青の刻は女神、紅の刻は神が強い。重なりの刻は、二人とも'); return true;
    },
    folk: function (s) {      // 一組は、同じ家から。女神が戸口まで迎えに行くと、出てくる
      var H = [[36, 122], [30, 182], [40, 238]], i, h, g = Z.P[0], q = Z.call;
      if (!q) { h = H[((Z.folk.length / 3) | 0) % 3]; q = Z.call = { x: h[0] + 6, y: h[1], t: 0 }; Z.hint = HINT_CALL; R.snd('lock'); }
      q.t++;
      if (g.down || hyp(g, q) > 44) return false;
      for (i = 0; i < s.n; i++) Z.folk.push({ x: q.x, y: q.y + (i - 1) * 5, st: 'walk', t: -i * 30, c: (Z.folk.length * 5 + 2) % 6, off: (rng() - 0.5) * 16, calm: 0 });
      Z.call = null; Z.hint = s.hint || HINT_SEND; R.snd('pickup');
      if (!Z.said.call) { Z.said.call = 1; say(0, 'こわくないわ。……さあ、火のそばまで。', 120); }
      return true;
    },
    count: function () { say(1, '……数える。' + KANJI[Z.safe] + '。あと、' + KANJI[12 - Z.safe - Z.lost] + '。', 110); return true; },
    folkDone: function () { return Z.folk.every(function (f) { return f.st === 'safe' || f.st === 'lost'; }); },
    river: function () {
      var q = Z.river, g = Z.P[0], done, oni, n, lit;
      if (!q) {
        q = Z.river = { t: 0, w: 0, litN: 0, cutN: 0 }; Z.lamps = [{ x: 300, y: 136, v: 0, need: 190, lit: false }, { x: 396, y: 226, v: 0, need: 190, lit: false }, { x: 444, y: 124, v: 0, need: 190, lit: false }];
        spawnAt('root', 76, 126); spawnAt('root', 150, 234); Z.roots = 2;
      }
      q.t++;
      Z.lamps.forEach(function (L) {      // 灯籠: 女神が、そばで祈ると、ともる（青の刻は はやく、紅の刻は おそい。祈りをやめても、たまった光は消えない）
        if (L.lit) return;
        if (!g.down && g.pray >= PRAY && hyp(g, L) < 22) L.v = Math.min(L.need, L.v + Z.kB);
        if (L.v >= L.need) { L.lit = true; R.snd('checkpoint'); Z.white = 0.3; Z.rings.push({ x: L.x, y: L.y, t: 0, k: 'lamp' }); Z.en.forEach(function (e) { if (hyp(e, L) < 64) hurtE(e, 24, 'blue'); }); say(0, ['灯が、ひとつ。', '灯が、ふたつ。', '……みっつ。道が、見える。'][Z.lamps.filter(function (x) { return x.lit; }).length - 1], 100); }
      });
      lit = Z.lamps.filter(function (x) { return x.lit; }).length; done = lit === 3 && Z.roots <= 0;
      // 相性のある影は、できごとに合わせて一体ずつ: 灯がともるたび、右の岸に青い影（女神には祓えない → 神の岸まで連れていく）。根を断つたび、左の岸に紅い影（神には祓えない → 女神が光を送る）
      if (lit > q.litN) { q.litN = lit; if (lit < 3) { spawn('ao', 'R', 0, 1); if (!Z.said.ao) { Z.said.ao = 1; later(110, 0, '青い影……。紅月の岸まで、連れていくわ。', 130); } } }
      if (2 - Z.roots > q.cutN) { q.cutN = 2 - Z.roots; if (!done) { spawn('aka', 'L', 0, 1); if (!Z.said.aka) { Z.said.aka = 1; later(110, 1, '紅い影が、石を喰う。……月詠、光を。', 130); } } }
      if (!done && q.t % 260 === 60 && Z.en.length < 12) {      // 右の岸（女神のほう）と、左の岸（神のほう）に、影が上がる
        n = q.w++;
        if (lit < 3) { spawn('kage', 'R', 0, 1); if (n % 2) spawn(n % 4 === 1 ? 'tobi' : 'hashi', 'R', 0, 1); }
        spawn(n % 2 ? 'oboro' : 'kage', 'L', 0, 1); if (n % 2 === 0) spawn('hashi', 'L', 0, 1);
        if (n % 2 && !Z.said.oboro) { Z.said.oboro = 1; say(1, '朧が来る。……石の輪へ、さそいこむ。', 130); }
      }
      oni = Z.en.some(function (e) { return e.k === 'oni'; });      // 大きな影は、一度だけ。緒でしか切れないので、女神を呼びもどして、二人ではさむ（「戻ってきたでしょう」の場面）
      if (!done && !oni && !q.oniN && q.t > 900) { q.oniN = 1; spawn('oni', 'L', 0, 1); say(1, '大きな影だ。……月詠、戻れるか。', 130); Z.hint = HINT_ONI; }
      else if (!oni && Z.hint === HINT_ONI) Z.hint = ACT[RIVER].q[1].hint;
      if (!done) return false;
      if (!Z.bridgeOn) { Z.bridgeOn = true; R.snd('musubi'); Z.white = 0.4; banner('光の橋', '#bfe4ff', 90); Z.en.forEach(function (e) { hurtE(e, 9999, 'all'); }); Z.shots = []; Z.hint = ''; }
      return Z.bridge >= 0.99;
    },
    boss: function () {
      if (!Z.boss && Z.nameT > 24) return false;      // 段の札と語り（「月を喰うものが、来た。」）を見せてから、上がってくる
      if (!Z.boss) { Z.boss = { boss: true, k: 'boss', x: 240, y: 62, hp: 1000, max: 1000, r: 20, t: 0, st: 'rise', stT: 0, hit: 0, deny: 0, pat: 0, la: 0, l2: 0, a: 0, ecl1: 0, ecl2: 0, eatK: '' }; R.snd('roar'); Z.shake = 6; Z.name = '月を喰うもの'; Z.sub = '夜喰み'; Z.nar = ''; Z.nameX = 470; Z.nameT = Z.nameD = 200; }      // 名の札は右へ（まん中から上がってくる体に、かぶせない）
      return false;
    }
  };
  function updFolk() {
    var g = Z.P[0];
    if (Z.act === VILLAGE && Z.t % 210 === 0 && Z.en.length < 9 && Z.folk.some(function (f) { return f.st === 'walk' || f.st === 'fear'; })) { spawn('kage', 'sea', (rng() * 4) | 0, 4); if (Z.t % 420 === 0) spawn('sarai', 'sea', (rng() * 4) | 0, 4); }      // 送っているあいだ、海から影が上がりつづける
    Z.folk.forEach(function (f) {
      var dx, dy, d, scared, nearG, inK, sp;
      if (f.st === 'safe' || f.st === 'lost' || f.st === 'held') return;
      if (++f.t < 0) return;
      nearG = !g.down && hyp(g, f) < Math.max(42, g.ring); inK = !nearG && !!holdOf({ x: f.x, y: f.y, r: 0 });
      scared = !nearG && !inK && Z.en.some(function (e) { return !(e.app > 0) && Math.abs(e.x - f.x) < 28 && Math.abs(e.y - f.y) < 22; });
      f.st = scared ? 'fear' : 'walk'; f.calm = nearG ? 1 : inK ? 2 : 0; if (scared) return;
      sp = nearG ? 0.52 : inK ? 0.44 : 0.3;
      if (f.x < 232) { dx = 240 - f.x; dy = 178 + f.off * 0.5 - f.y; } else { dx = FIRE.x - f.x; dy = FIRE.y + f.off - f.y; }      // 道なりに: 三つの道が合わさる所まで → 御願の火へ
      d = Math.sqrt(dx * dx + dy * dy) || 1; f.x += dx / d * sp; f.y += dy / d * sp; if (f.x < 232) d = 99;
      if (d < 22) { f.st = 'safe'; Z.safe++; R.snd('pickup'); text(FIRE.x - 4, FIRE.y - 30, KANJI[Z.safe], '#ff8aa8'); }
    });
  }

  // ---------------------------------------------------------------- 夜喰み（四の段）
  function setB(st) { var b = Z.boss; b.st = st; b.stT = 0; }
  function ringShot(b, n, sp, off) { var i, an; for (i = 0; i < n; i++) { an = i / n * 6.283 + off; shotE(b.x, b.y - 6, Math.cos(an) * sp, Math.sin(an) * sp); } R.snd('enemy_shot'); }
  // 体力が 7 割・4 割・1 割で止まり、月を喰う（青 → 紅 → 二つとも）
  function bossGate(b) {
    var L;
    if (b.st === 'last') { if (b.hp <= 0) bossDown(); return; }
    L = b.max * (!b.ecl1 ? 0.7 : !b.ecl2 ? 0.4 : 0.1);
    if (b.hp > L) return;
    b.hp = L; if (!b.ecl1) eat('blue'); else if (!b.ecl2) eat('red'); else lastPhase();
  }
  function eat(kind) {
    var b = Z.boss;
    if (kind === 'blue') b.ecl1 = 1; else b.ecl2 = 1;
    b.eatK = kind; setB('eat'); Z.eatP = 0; Z.sweeps = []; Z.shots = Z.shots.filter(function (s) { return s.pl; }); Z.hint = ''; R.snd('shoku'); R.snd('roar'); Z.shake = 8;
  }
  function holdStart() {
    var b = Z.boss, k = b.eatK;
    Z.ecl = k; Z.eatP = 0; setB('hold'); Z.white = 0.3; banner('月蝕', '#c8b8ff', 100);
    if (k === 'blue') {
      spawnAt('ude', 150, 182); spawnAt('ude', 330, 182);
      say(0, '……光が、出ない。月を、喰われた……。', 130); later(140, 1, '取り返す。影の腕を、断つ。――月詠、わたしのそばに。', 140);
      Z.hint = '青い月が喰われた ―― 女神の光と祈りは、封じられた。神の剣で、影の腕を断つ';
    } else {
      crumbleAll(); spawnAt('me', 170, 150); spawnAt('me', 310, 150);
      say(1, '……剣が、にぶい。石も、立たん。', 130); later(140, 0, 'こんどは、私が。……影の眼を、祓うわ。', 140);
      Z.hint = '紅い月が喰われた ―― 神の剣と囲い石は、封じられた。女神の光と祈りで、影の眼を祓う';
    }
  }
  function freeMoon() {
    var k = Z.ecl;
    Z.ecl = null; setB('stun'); Z.white = 0.7; Z.shake = 8; R.snd('musubi'); banner('月、還る', k === 'blue' ? '#bfe4ff' : '#ffc8d4', 100); Z.later = [];
    Z.en.forEach(function (e) { if (e.k === 'ao' || e.k === 'aka') hurtE(e, 9999, 'all'); }); Z.shots = Z.shots.filter(function (s) { return s.pl; }); Z.sweeps = [];
    Z.P.forEach(function (p) { if (!p.down) { p.hp = Math.min(p.max, p.hp + 18); spark(p.x, p.y - 10, 8, k === 'blue' ? ['#bfe4ff', '#ffffff'] : ['#ffc8d4', '#ffffff'], 1.2); } });      // かえった月の光が、二人を癒やす
    say(k === 'blue' ? 0 : 1, k === 'blue' ? '……戻った。ありがとう、紅月。' : '……借りが、できたな。月詠。', 120);
    Z.hint = '月がかえった。夜喰みが、ひるんでいる ―― いまのうちに、緒を通す';
  }
  function lastPhase() {
    var b = Z.boss;
    b.ecl3 = 1; Z.ecl = 'both'; setB('last'); crumbleAll(); Z.sweeps = []; Z.shots = []; Z.later = [];
    Z.en.forEach(function (e) { spark(e.x, e.y - 5, 5, ['#b070ff', '#1a0838'], 1.4); }); Z.en = [];
    R.snd('shoku'); R.snd('roar'); Z.shake = 10; banner('皆既', '#c8b8ff', 110);
    say(1, '月が、二つとも……。', 110); later(120, 0, '緒は、まだ、光ってる。……紅月、重なって。', 160);
    Z.hint = '二つの月が喰われた。光るのは、月の緒だけ ―― ゲージが満ちたら、二人を重ねる';
  }
  function updBoss() {
    var b = Z.boss, ph2, tg, mx, my, n, i, an, live, part, hk, lv;
    if (!b || b.hp <= 0) return;
    b.t++; b.stT++; if (b.hit > 0) b.hit--; if (b.deny > 0) b.deny--; b.a = Math.min(1, b.a + 0.02);
    ph2 = b.hp < b.max * 0.45; live = Z.P.filter(function (p) { return !p.down; }); if (!live.length) return;
    if (ph2 && !Z.said.ph2 && b.st === 'idle') { Z.said.ph2 = 1; say(0, '……怒ってる。紅月、気をつけて。', 110); R.snd('roar'); Z.shake = 6; }
    if (b.st === 'rise') { b.y += (136 - b.y) * 0.035; if (b.stT > 110) setB('idle'); }
    else if (b.st === 'eat') {      // 月を喰う: 空へ、のび上がる
      b.x += (240 - b.x) * 0.05; b.y += (126 - b.y) * 0.05; Z.eatP = clamp(b.stT / 130, 0, 1);
      if (b.stT >= 150) holdStart();
    } else if (b.st === 'hold') {      // 月を喰ったまま: 腕（眼）を、すべて祓われると、月がかえる
      b.x += (240 - b.x) * 0.02; b.y += (126 - b.y) * 0.02;
      part = Z.ecl === 'blue' ? 'ude' : 'me'; hk = Z.ecl === 'blue' ? 'ao' : 'aka';
      if (b.stT > 40 && !count(part)) { freeMoon(); return; }
      if (b.stT % 300 === 150 && count(hk) < 2) spawnAt(hk, b.x + (rng() - 0.5) * 60, b.y + 26);
      if (b.stT % 300 === 290) { tg = live[(rng() * live.length) | 0]; Z.sweeps.push({ h: true, v: tg.y, t: 0 }); R.snd('lock'); }      // 月を喰っているあいだは、なぎはらいだけ（腕と眼が、主役）
    } else if (b.st === 'stun') { if (b.stT > 210) { setB('idle'); Z.hint = HINT_BOSS; } }
    else if (b.st === 'last') {      // 皆既: 緒が光っているあいだ、ゲージが満ちていく
      b.x += (240 - b.x) * 0.02; b.y += (150 - b.y) * 0.02;
      if (Z.linkOn) Z.gauge = Math.min(100, Z.gauge + 0.3);
      if (b.stT % 130 === 70) ringShot(b, 12, 0.9, b.stT * 0.03);
    } else if (b.st === 'idle') {      // 二人のまん中へ、ゆっくり寄る
      mx = (Z.P[0].x + Z.P[1].x) / 2; my = (Z.P[0].y + Z.P[1].y) / 2; an = Math.atan2(my - b.y, mx - b.x); n = ph2 ? 0.3 : 0.22;
      if (Math.abs(mx - b.x) + Math.abs(my - b.y) > 6) { b.x += Math.cos(an) * n; b.y += Math.sin(an) * n; }
      if (b.stT > (ph2 ? 84 : 124)) setB(['ring', 'sweep', 'spawn', 'lunge'][b.pat++ % 4]);
    } else if (b.st === 'ring') {
      if (b.stT === 20 || b.stT === 52 || (ph2 && b.stT === 84)) ringShot(b, ph2 ? 16 : 11, 0.95, b.stT * 0.04);
      if (b.stT > 108) setB('idle');
    } else if (b.st === 'sweep') {
      if (b.stT === 1) { tg = live[(rng() * live.length) | 0]; Z.sweeps.push({ h: true, v: tg.y, t: 0 }); if (ph2) Z.sweeps.push({ h: false, v: other(tg).down ? tg.x : other(tg).x, t: -18 }); R.snd('lock'); }
      if (b.stT > 92) setB('idle');
    } else if (b.st === 'spawn') {      // 影を呼ぶ（月を喰うたびに、相性のある影がまじる）
      if (b.stT === 20) {
        lv = !b.ecl1 ? ['kage', 'kage', 'kage', 'kage'] : !b.ecl2 ? ['kage', 'aka', 'kage', 'ao'] : ['kage', 'oboro', 'hashi', 'oboro', 'kage'];
        n = lv.length; for (i = 0; i < n; i++) spawnAt(lv[i], b.x + Math.cos(i / n * 6.283) * 30, clamp(b.y + Math.sin(i / n * 6.283) * 22, Y0, Y1));
        if (ph2) { spawn('hashi', 'side', 0, 2); spawn('hashi', 'side', 1, 2); } R.snd('roar');
      }
      if (b.stT > 64) setB('idle');
    } else if (b.st === 'lunge') {
      if (b.stT === 1) { tg = live[(rng() * live.length) | 0]; b.la = Math.atan2(tg.y - b.y, tg.x - b.x); R.snd('lock'); }
      else if (b.stT === 38) R.snd('dash');
      if (b.stT >= 38 && b.stT < 70) { b.x = clamp(b.x + Math.cos(b.la) * 4.2, X0 + 14, X1 - 14); b.y = clamp(b.y + Math.sin(b.la) * 4.2, Y0 + 6, Y1 - 6); }
      if (ph2 && !b.l2 && b.stT === 84) { b.l2 = 1; b.stT = 0; } else if (b.stT > 100) { b.l2 = 0; setB('idle'); }
    }
    if (b.st !== 'stun' && b.st !== 'eat') Z.P.forEach(function (p) { if (hyp(b, p) < b.r + 4) hurtP(p, b.st === 'lunge' ? 16 : 10, b.x, b.y); });
  }
  function updSweeps() {
    Z.sweeps.forEach(function (s) { s.t++; if (s.t === 56) { R.snd('slam_red'); Z.shake = 5; } if (s.t >= 56 && s.t < 68) Z.P.forEach(function (p) { if (Math.abs((s.h ? p.y : p.x) - s.v) < 11) hurtP(p, 16, s.h ? p.x : s.v, s.h ? s.v : p.y); }); });
    Z.sweeps = Z.sweeps.filter(function (s) { return s.t < 76; });
  }
  function bossDown() {
    var b = Z.boss; b.hp = 0; Z.state = 'finish'; Z.seq = 0; Z.hint = ''; Z.speech = null; Z.later = []; Z.tip = null; Z.tips = [];
    Z.en.forEach(function (e) { if (e.hold) e.hold.st = 'walk'; spark(e.x, e.y - 5, 6, ['#b070ff', '#ffffff'], 1.4); }); Z.en = []; Z.shots = []; Z.sweeps = []; crumbleAll();
    Z.P.forEach(function (p) { if (p.down) { p.down = false; p.hp = 35; } p.inv = 0; p.kx = p.ky = 0; p.pray = 0; p.ring = 0; });      // inv は 0 に（点滅したままだと、このあとの会話で二人が見えない。state が play でなければ、傷は受けない）
    R.snd('finish');
  }

  // ---------------------------------------------------------------- 進行
  function save(act) { ckpt = act; keep = { lost: Z.lostAll, crossN: Z.crossN, unties: Z.unties, sent: Z.sent }; }
  function startAct(act, again) {
    var A = ACT[act], k = { lost: Z.lostAll, crossN: Z.crossN, unties: Z.unties, sent: Z.sent }, a, b;
    if (again && keep) k = keep;
    keep = k; Z = newZ(); Z.act = act; Z.q = A.q; Z.state = 'play'; Z.tied = act > 0; Z.linkOn = act > 0; Z.link = act > 0 ? 1 : 0; Z.fade = 1; Z.fadeTo = 0; Z.name = A.name; Z.sub = A.sub; Z.nar = A.nar || ''; Z.nameT = Z.nameD = 250;      // 段の札と、語りの一行
    Z.canPray = act > 0; Z.dark = 1; Z.darkOn = true; a = Z.P[0]; b = Z.P[1];
    if (act === 0) { a.x = 222; b.x = 258; } else if (act === 1) { a.x = 200; a.y = 204; b.x = 280; b.y = 204; } else if (act === RIVER) { a.x = 150; a.y = 180; b.x = 110; b.y = 180; } else if (act === 4) { a.x = 190; a.y = 214; b.x = 290; b.y = 214; }
    save(act); G.state = 'shoot'; G.stateT = 0; R.bgm(A.bgm);
  }
  function nextAct() { Z.state = 'between'; Z.seq = 0; Z.fadeTo = 1; Z.hint = ''; Z.tip = null; Z.tips = []; }
  function midTalk(key) {
    if (!hasTalk(key)) return;
    Z.en = []; Z.shots = []; Z.later = []; Z.P.forEach(function (p) { p.pray = 0; p.ring = 0; }); R.bgm('kamiyo');
    R.beginTalk(key, { mid: true, onEnd: function () { G.state = 'shoot'; G.stateT = 0; } });
  }
  function run() {
    var s;
    while (Z.state === 'play' && G.state === 'shoot' && (s = Z.q[Z.qi])) {
      if (s.say) { if (!Z.qs) { say(s.say[0], s.say[1], s.d || 110); Z.qs = 1; Z.qw = 60; } if (--Z.qw > 0) return; Z.qs = 0; }
      else if (s.hint !== undefined) Z.hint = s.hint;
      else if (s.sp) s.sp.forEach(function (a) { for (var n = 0; n < a[1]; n++) spawn(a[0], a[2], n, a[1]); });
      else if (s.wait === 'clear') { if (Z.en.length) return; }
      else if (s.wait) { if (!Z.qs) { Z.qs = 1; Z.qw = s.wait; } Z.qw--; if (Z.qw > 0 && !(s.skip && !Z.en.length && Z.qw < s.wait - 90)) return; Z.qs = 0; }
      else if (s.fn) { if (!FN[s.fn](s)) return; }
      else if (s.talk) { Z.qi++; midTalk(s.talk); return; }
      else if (s.next) { Z.qi++; nextAct(); return; }
      Z.qi++;
    }
  }
  function common() {
    var a = Z.P[0], b = Z.P[1], K, tb, tr, q;
    if (Z.shake > 0) Z.shake *= 0.85; if (Z.white > 0) Z.white = Math.max(0, Z.white - 0.03); if (Z.pillar > 0) Z.pillar = Math.max(0, Z.pillar - 0.018);
    Z.fade += clamp(Z.fadeTo - Z.fade, -0.04, 0.04); Z.dark += clamp((Z.darkOn ? 1 : 0) - Z.dark, -0.01, 0.01);
    Z.bridge += clamp((Z.bridgeOn ? 1 : 0) - Z.bridge, -0.02, 0.02); Z.moonGap += clamp((Z.part && Z.part.snap ? 1 : 0) - Z.moonGap, -0.01, 0.004);
    if (Z.nameT > 0) Z.nameT--; if (Z.kokuT > 0) Z.kokuT--;
    // 空の月: 満ち欠け（mb・mr = 0.3〜1）と、喰われぐあい（eb・er = 0〜1）
    tb = Z.ecl === 'blue' || Z.ecl === 'both' ? 1 : Z.boss && Z.boss.st === 'eat' && Z.boss.eatK === 'blue' ? Z.eatP : 0;
    tr = Z.ecl === 'red' || Z.ecl === 'both' ? 1 : Z.boss && Z.boss.st === 'eat' && Z.boss.eatK === 'red' ? Z.eatP : 0;
    Z.eb += clamp(tb - Z.eb, -0.03, 0.03); Z.er += clamp(tr - Z.er, -0.03, 0.03);
    K = Z.koku ? KOKU[Z.koku.ph] : null;
    Z.mb += clamp((K && K.b < 1 ? 0.3 : 1) - Z.mb, -0.006, 0.006); Z.mr += clamp((K && K.r < 1 ? 0.3 : 1) - Z.mr, -0.006, 0.006);
    Z.fx = Z.fx.filter(function (f) { f.x += f.vx; f.y += f.vy; f.vy += f.g === undefined ? 0.03 : f.g; f.vx *= 0.96; return --f.t > 0; });
    Z.rings = Z.rings.filter(function (r) { return ++r.t < 34; });
    Z.texts = Z.texts.filter(function (r) { r.y -= 0.25; return --r.t > 0; });
    Z.motes = Z.motes.filter(function (m) { return ++m.t < 80; });
    Z.steps = Z.steps.filter(function (s) { return --s.t > 0; });
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.later.length) { Z.later.forEach(function (r) { r[0]--; }); while (Z.later.length && Z.later[0][0] <= 0) { q = Z.later.shift(); say(q[1], q[2], q[3]); } }
    if (Z.tip) { if (--Z.tip.t <= 0) Z.tip = null; } else if (Z.tips.length) Z.tip = { text: Z.tips.shift(), t: 300, d: 300 };
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    a.inv = Math.max(0, a.inv - 1); b.inv = Math.max(0, b.inv - 1);
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function beginOpen() { Z.state = 'ready'; Z.emaki = null; Z.fade = 1; Z.fadeTo = 0; R.beginTalk(openKey, { mid: true, onEnd: function () { startAct(0, false); } }); }
  function updEmaki() {
    var q = Z.emaki, c = EMAKI[q.i], full = 60 + c.lines.length * 80;
    q.t++;
    if ((q.t > full && (I.hit.ok || I.hit.attack || I.hit.jump)) || q.t > full + 420) { if (q.i + 1 >= EMAKI.length) { beginOpen(); return; } q.i++; q.t = 0; R.snd('select'); }
  }
  function startPart() {
    var a = Z.P[0], b = Z.P[1];
    G.state = 'shoot'; G.stateT = 0; Z.state = 'part'; Z.part = { t: 0, said: 0, gate: 0, snap: 0, auto: false }; Z.hint = ''; Z.speech = null; Z.tip = null; Z.tips = [];
    if (!Z.riftOn) { a.x = 216; a.y = 192; b.x = 264; b.y = 192; b.face = -1; }      // 仲違いの会話のあとは、そのままの立ち位置から（神は、背を向けたまま）
    a.face = 1; b.mv = false; a.down = b.down = false; Z.tied = true; Z.linkOn = true; Z.link = 1; Z.gauge = 0; Z.ecl = null; R.bgm('wakare');
  }
  function updPart() {
    var q = Z.part, tw = I.twin(), a = Z.P[0], b = Z.P[1], d0 = hyp(a, b), d, ax = a.x, ay = a.y, bx = b.x, by = b.y, cap, k;
    q.t++; if (q.gate > 0) q.gate--;
    if (!q.snap) {
      if (q.t === 80) Z.hint = '…… 二人を、はなす';
      if (q.t > 1500 && !q.auto) { q.auto = true; say(1, '……答えは、もう、出ている。', 130); }      // 手を動かせないまま、時がたった: 神のほうから、歩きだす
      k = 0.7 * (1 - 0.45 * clamp((d0 - 56) / 200, 0, 1));      // 緒がのびるほど、足が重くなる
      move(a, tw.lx, tw.ly, k); if (q.auto) move(b, 1, 0, 0.5); else move(b, tw.rx, tw.ry, k);
      d = hyp(a, b); cap = q.gate > 0 && q.said > 0 ? PARTL[q.said - 1][0] + 14 : 999;      // ひとことを聞き終わるまで、それ以上は のびない
      if (d > cap && d > d0) { a.x = ax; a.y = ay; b.x = bx; b.y = by; d = d0; }
      if (q.said < PARTL.length && d >= PARTL[q.said][0]) { say(PARTL[q.said][1], PARTL[q.said][2], 170); q.said++; q.gate = 140; R.snd('lock'); }
      Z.pw = 0.5; Z.link = 1;
      if (d >= PARTD && q.said >= PARTL.length && q.gate <= 0) {
        q.snap = 1; Z.tied = false; Z.linkOn = false; Z.link = 0; Z.white = 0.95; Z.shake = 10; Z.hint = ''; Z.speech = null; R.snd('crash'); R.snd('thunder');
        q.cx = (a.x + b.x) / 2; q.cy = (a.y + b.y) / 2;
        for (k = 0; k < 40; k++) { Z.fx.push({ x: q.cx + (rng() - 0.5) * d * 0.8, y: q.cy - 8 + (rng() - 0.5) * 6, vx: (rng() - 0.5) * 1.6, vy: -0.6 - rng() * 1.2, g: 0.02, t: 50 + rng() * 50, c: ['#ff8aa8', '#8fd0ff', '#ffffff'][(rng() * 3) | 0] }); }
      }
    } else {
      q.snap++;
      if (q.snap > 70) { b.x += (b.x >= a.x ? 1 : -1) * 0.42; b.face = b.x >= a.x ? 1 : -1; b.mv = true; b.wt++; } else b.mv = false;      // 神は、ふり返らずに去る
      a.mv = false; if (q.snap === 150) a.face = a.x <= b.x ? -1 : 1;      // 女神は、背を向ける
      if (q.snap === 260) Z.fadeTo = 1;
      if (q.snap >= 320) { Z.state = 'epi'; Z.epi = { i: 0, t: 0 }; Z.fadeTo = 0; Z.fade = 0; }
    }
  }
  function updEpi() {
    var q = Z.epi, c = EPI[q.i], full = 50 + c.lines.length * 70;
    q.t++;
    if (q.t === 2 && c.bg === 'throne') R.snd('rumble');
    if ((q.t > full && (I.hit.ok || I.hit.attack || I.hit.jump)) || q.t > full + 300) { if (q.i + 1 >= EPI.length) { clear(); return; } q.i++; q.t = 0; R.snd('select'); }
  }
  function step() {
    var tw, a = Z.P[0], b = Z.P[1], i, k = 0;
    Z.t++; common();
    if (Z.state === 'play') {
      tw = I.twin(); move(a, tw.lx, tw.ly, 1.25); move(b, tw.rx, tw.ry, 1.05);
      updKoku(); stonesUpd(); pray(); attack(); thread(); updEn(); updShots(); updFolk(); updBoss(); updSweeps(); revive(); run();
    } else if (Z.state === 'emaki') updEmaki();
    else if (Z.state === 'between') {
      Z.seq++; if (Z.fade >= 0.99 && Z.seq > 30) startAct(Z.act + 1, false);
    } else if (Z.state === 'finish') {      // 夜喰みが たおれる → 月がかえる → さらわれた光が帰る → 仲違いの会話
      Z.seq++; i = Z.boss;
      if (Z.seq > 6 && Z.seq < 120 && Z.seq % 2 === 0) spark(i.x + (rng() - 0.5) * 40, i.y - rng() * 30, 3, ['#b070ff', '#8fd0ff', '#ff8aa8', '#ffffff'], 2.2);
      if (Z.seq === 46) { Z.ecl = null; R.snd('musubi'); Z.white = 0.85; banner('月、還る', '#ffffff', 110); }
      if (Z.seq === 60) R.snd('boss_die');
      if (Z.seq > 24) i.a = Math.max(0, i.a - 0.012);
      if (Z.seq === 130) { Z.darkOn = false; if (Z.lostAll > 0) { say(0, 'さらわれた人たちの光が……帰ってくる。', 140); for (i = 0; i < Z.lostAll * 6; i++) Z.fx.push({ x: 60 + rng() * 360, y: Y0 - 10, vx: -0.6 - rng() * 0.6, vy: 0.5 + rng() * 0.5, g: 0, t: 120 + rng() * 60, c: '#ffe9a8' }); } }
      if (Z.seq > 130) {      // 二人は、岬のまん中へ歩いて、向かいあう（会話の札や吹き出しに、かくれない所）
        k = 0; [[216, 192], [264, 192]].forEach(function (m, n) { var p = Z.P[n], dx = m[0] - p.x, dy = m[1] - p.y, d = Math.sqrt(dx * dx + dy * dy); if (d > 1.6) { p.x += dx / d * 1.5; p.y += dy / d * 1.5; p.mv = true; p.wt++; if (Math.abs(dx) > 2) p.face = dx > 0 ? 1 : -1; k++; } else { p.x = m[0]; p.y = m[1]; p.mv = false; p.face = n ? -1 : 1; } });
      }
      if (Z.seq >= 290 && !k && !Z.riftOn) { Z.riftOn = 1; Z.boss = null; R.bgm('wakare'); if (hasTalk('gaiden3_rift')) R.beginTalk('gaiden3_rift', { mid: true, onEnd: startPart }); else startPart(); }
    } else if (Z.state === 'part') updPart();
    else if (Z.state === 'epi') updEpi();
    else if (Z.state === 'over') { if (--Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } }
  }
  function talkScene() {
    var tk = G.talk, key = tk && tk.key;
    if (key === 'gaiden3') Z.darkOn = evDone(tk, 'dark');
    else if (key === 'gaiden3_rift') { if (evDone(tk, 'dawn')) Z.dawn = Math.min(1, Z.dawn + 0.004); if (evDone(tk, 'turn')) { Z.P[1].face = 1; Z.P[1].mv = Z.P[1].x < 290; if (Z.P[1].mv) { Z.P[1].x += 0.3; Z.P[1].wt++; } } }      // turn: 神が背を向けて、数歩はなれる
  }
  // 会話の need（gaiden3_c・gaiden3_rift）: 島の人を、一人でも さらわれたか
  var prevNeed = R.talkNeed;
  R.talkNeed = function (k) {
    if (k === 'twin_lost' || k === 'twin_none') return (k === 'twin_lost') === !!(Z && Z.lostAll > 0);
    return prevNeed ? prevNeed(k) : true;
  };

  // ---------------------------------------------------------------- 入口
  R.Twin = {
    hudOnResult: true,      // クリアのとき、巻物の絵の上を黒く塗る（86_twin_draw.js の hud。遊んでいる間の表示は、そこで外す）
    ckText: 'ENTER でこの段から再開',
    pad: 'twin',      // タッチでは、Ⅱ だけ出す（画面の左半分・右半分が、そのままスティックになる。template.html の #touch.twin）
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'twin'; },
    paused: function () { return !!(Z && Z.paused); },
    start: function (fromCheckpoint, talkKey) {
      var fromCk = !!fromCheckpoint, D = R.TwinDraw;
      if (D && D.setup) D.setup();
      rng = seedN === null ? Math.random : R.rng(seedN);
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0; I.twinOn = true;
      if (!fromCk) { ckpt = 0; keep = null; }
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ(); G.state = 'shoot'; G.stateT = 0;
      if (fromCk) { startAct(ckpt, true); return; }
      openKey = talkKey && hasTalk(talkKey) ? talkKey : null;
      if (openKey) { Z.state = 'emaki'; Z.emaki = { i: 0, t: 0 }; Z.P[0].x = 222; Z.P[1].x = 258; R.bgm('kamiyo'); }      // はじまりの絵巻 → はじまりの会話 → 序
      else startAct(0, false);
    },
    stop: function () { Z = null; I.twinOn = false; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause && Z.state !== 'epi' && Z.state !== 'emaki') { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) return;
      step();
      if (G.state === 'shoot' && Z && Z.state === 'play') { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () { if (!Z) return; Z.idleT++; common(); talkScene(); },
    draw: function (F, SCALE) { if (Z && R.TwinDraw) R.TwinDraw.draw(F, SCALE); },
    drawHud: function (g2) { if (Z && R.TwinDraw) R.TwinDraw.hud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, h = s.hurts || 0, lo = Z ? Z.lostAll : 0, se = Z ? Z.sent : 0, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      var tp = sec <= 420 ? 3 : sec <= 540 ? 2 : sec <= 720 ? 1 : 0, hp = h <= 30 ? 3 : h <= 55 ? 2 : h <= 85 ? 1 : 0, lp = lo === 0 ? 3 : lo === 1 ? 2 : lo <= 3 ? 1 : 0, sp = se >= 30 ? 3 : se >= 18 ? 2 : se >= 8 ? 1 : 0;
      var total = Math.max(0, tp + hp + lp + sp - (s.retry || 0));
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['受けた傷', h + ' 回', hp], ['さらわれた人', lo + ' 人', lp], ['留めて帰した影', se + (s.retry ? '（やり直し ' + s.retry + '）' : ''), sp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 絵（86_twin_draw.js）と確認用
    core: { z: function () { return Z; }, EN: EN, EPI: EPI, EMAKI: EMAKI, KOKU: KOKU, KANJI: KANJI, LMAX: LMAX, PARTD: PARTD, RIV0: RIV0, RIV1: RIV1, FIRE: FIRE, X0: X0, X1: X1, Y0: Y0, Y1: Y1, PRAY: PRAY, OKURI: OKURI, ISHI_R: ISHI_R, NAWA: NAWA, ISHI_HP: ISHI_HP,
      targets: function () { return targets(); }, can: function (e, src) { return can(e, src); }, holdOf: function (e) { return holdOf(e); } },
    state: function () {
      if (!Z) return null;
      var a = Z.P[0], b = Z.P[1];
      return { t: Z.t, act: Z.act, state: Z.state, qi: Z.qi, ckpt: ckpt, tied: Z.tied, link: Z.linkOn, pw: Z.pw, gauge: Z.gauge, d: hyp(a, b), en: Z.en.length, shots: Z.shots.length, safe: Z.safe, lost: Z.lost, lostAll: Z.lostAll, unties: Z.unties, crossN: Z.crossN, sent: Z.sent,
        stones: Z.stones.length, koku: Z.koku ? Z.koku.ph : null, ecl: Z.ecl, kB: Z.kB, kR: Z.kR,
        P: Z.P.map(function (p) { return { x: p.x, y: p.y, hp: p.hp, down: p.down, pray: p.pray }; }), boss: Z.boss ? { hp: Z.boss.hp, st: Z.boss.st, x: Z.boss.x, y: Z.boss.y } : null, lamps: Z.lamps.map(function (L) { return L.lit ? 1 : 0; }), roots: Z.roots, bridge: Z.bridge,
        part: Z.part ? { t: Z.part.t, said: Z.part.said, snap: Z.part.snap } : null, epi: Z.epi ? Z.epi.i : null, emaki: Z.emaki ? Z.emaki.i : null, speech: Z.speech ? Z.speech.who + ':' + Z.speech.text : '', hint: Z.hint, tip: Z.tip ? Z.tip.text : '' };
    },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: {
      god: function (v) { god = !!v; },
      hurt: function (n, i) { if (Z) { var p = Z.P[i || 0]; p.inv = 0; hurtP(p, n, p.x - 1, p.y); } },
      act: function (i) { if (Z) startAct(i, false); },
      kill: function () { if (Z) Z.en.slice().forEach(function (e) { hurtE(e, 9999, 'all'); }); },
      boss: function (hp) { if (Z && Z.boss) Z.boss.hp = hp; },
      gauge: function (n) { if (Z) Z.gauge = n; },
      spawn: function (k, x, y) { if (Z) return spawnAt(k, x, y); },
      stone: function (x, y) { if (Z) placeStone(x, y); },
      koku: function (ph) { if (Z) { Z.koku = { t: 0, ph: ph || 0 }; } },
      ecl: function (k) { if (Z && Z.boss) { if (k === 'last') lastPhase(); else eat(k); } },
      part: function () { if (Z) startPart(); },
      emaki: function (i) { if (Z) { Z.state = 'emaki'; Z.emaki = { i: i || 0, t: 0 }; } },
      epi: function (i) { if (Z) { Z.state = 'epi'; Z.epi = { i: i || 0, t: 0 }; Z.fade = 0; Z.fadeTo = 0; } }
    }
  };

  // ステージの登録（STAGES[22]）。第4章のマップの外伝のマス（62_map.js の CH[3].GAI）。gaiden3 = クリアしたら、そのマスへ戻る（90_main.js）
  R.STAGES.push({
    id: 'twinMoon', ch: 4, gaiden3: true, shooter: 'twin', title: '外伝　月が分かたれた夜', sub: 'SIDE STORY  -  THE NIGHT THE MOONS PARTED', bgm: 'kamiyo', len: 480,
    talk: 'gaiden3', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
