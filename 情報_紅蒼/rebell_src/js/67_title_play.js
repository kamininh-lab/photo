// 題の画面の右下、城壁の上の、ドット絵の小さな舞台（2026-12-29 に作りなおした。ユーザーの要望「ドット絵のキャラクターは一人ずつ出てくるイメージである。」）。
//   見る人に感じてほしいこと = つぎは、だれが出てくるのだろう。出てきた一人の、いちばんいい所が、ひと目で分かる。
//   舞台に立つのは、いつも一人だけ。登場 → 決め技 → その人らしいひとこま → 去る、で 12 拍（7.5 秒）。去ってから、つぎの一人が出る。たまりんの召喚獣と、三ノ宮先生・レオナのドローンは、その人の技の一部。
//   はじめの要望「今まで作成して導入できそうなキャラのドット絵をすべて出演させてほしい」は、そのまま。24 人が、3 分で一まわりする。
//   同じ日の夜の要望「タイトル画面のドット絵は少しゆっくりで、三ノ宮先生のドット絵を更新したので変更を願いします。」で、一人 8 拍から 12 拍へ、技や身ぶりの 1 枚も、およそ 1.5 倍の長さにした（歩く・走る足だけは、すべって見えないように、もとの速さに近い）。三ノ宮先生は、新しいシートで見せ場を作りなおした。
//   題の曲の拍（1 拍 = 0.625 秒）で動き、決め技は、どの人も 6 拍め（曲の小節の頭）に当たる。月の影（67_title_dragon.js、32 拍で一まわり）と同じ時計なので、最後の玉龍は、紅い月の龍の影と、同時にほえる。
//   絵は 07_title_cast.js（tools/make_title_cast.py が、キャラごとのシートから、ここで使うコマだけを集めた物）と、本編のドット絵（R.SPR・REBELL_DRAGON）。
//   題だけのお披露目で、物語の中の出来事ではない。名前は出さない（四角・蒼木卿は兜のまま）。
//   R.Play.draw(g, s, k) … s = 舞台が始まってからの拍（負のあいだは、風だけ）、k = 大きさ（1 = そのまま。メニューとかさなる画面では小さく）。R.Play.enter(first) … 題に来たとき。first でなければ、前に見た人の、つぎの人から始める
//   R.Play.load() … 絵の用意を一人ぶん進める（全員がそろったら true）。R.Play.free() … 手ばなす
(function () {
  'use strict';
  var R = window.REBELL, PI = Math.PI, K = 4, MOON = 18, ROUND = 32, HOLD = 1.7, LEN = 0;      // K = シートの 1 ドット → 画面の何ドットか。MOON = 舞台の 0 拍のときの、月の影の拍。ROUND = 月の影の一まわりの拍。HOLD = ひと続きの動きの、終わりの 1 枚を、ほかの何倍長く見せるか。LEN = 舞台の一まわり（筋書きから数える）
  // 立つ高さ: 0 城壁の手前 / 1 門の屋根 / 2 城壁の後ろ（玉龍）
  var FLOOR = [1010, 721, 1036], L0 = 1046, L1 = 1126;      // L0〜L1 = 左のはしで、点々と現れる・消える所
  // 城壁の上で、見える所と、城壁より後ろにいる物（玉龍）が見える所。右のはしは、手前へ張り出した見張り台の形（上の線は、ふちの石・青い水晶の灯・左の角のとがり）。人は台より背が高いので、頭は台の上に見えたまま、画面の右の外へ走りぬける
  //   OFF = 右の外（体がすっかり出る所）、SIDE = 台のいちばん左
  var EDGE = [[940, 250], [1960, 250], [1960, 865], [1915, 865], [1915, 852], [1901, 853], [1903, 865], [1886, 865], [1884, 848], [1880, 855], [1868, 855], [1870, 842], [1863, 840], [1873, 818], [1850, 778], [1832, 820], [1844, 842], [1842, 852], [1838, 844], [1836, 855], [1832, 858], [1836, 868], [1818, 868],
    [1818, 855], [1806, 856], [1809, 868], [1791, 868], [1793, 857], [1787, 856], [1785, 848], [1779, 835], [1776, 823], [1770, 861], [1747, 911], [1755, 936], [1749, 952], [1764, 967], [1764, 1021], [940, 1021]], SIDE = 1747, OFF = 2130;
  var BEHIND = [[1000, 480], [1776, 480], [1776, 976], [1420, 986], [1418, 966], [1346, 966], [1341, 974], [1056, 984], [1054, 978], [1000, 978]];
  var calm = false;
  function mid(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function out(t, p) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - Math.pow(1 - t, p || 3); }
  function rnd(q) { q = Math.sin(q * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // ---------------------------------------------------------------- 役者: c = まわりの光の色。i 待つ・w 歩く・r 走る（シートのコマの番号）
  var WHO = {
    kurenai: { c: '#ff4fb0' }, aoi: { c: '#37e6ff' }, rui: { c: '#8fb4ff', w: '4-7', r: '8-11' }, tamarin: { c: '#7dff7a', i: '0-3' }, beasts: { c: '#5aa0ff' }, hinata: { c: '#3ff0d0' }, himari: { c: '#ff8ac8' }, leona: { c: '#8a9cff' },
    idachi: { c: '#3aa8ff' }, saki: { c: '#4fd8ff' }, mako: { c: '#6affc0' }, honoka: { c: '#ffb45a' }, chizuru: { c: '#ffb060' }, kinji: { c: '#ff5a78' }, sannomiya: { c: '#5ab4ff' }, kurose: { c: '#a878ff' },
    teio: { c: '#ff3a4a', w: '12-15', r: '19,20,19,20' }, shikaku: { c: '#2fd6e0', i: '36,68,36,69', w: '40-43', r: '65-67,66' }, aoki: { c: '#ff3a90', i: '36,64,36,64', w: '40-43', r: '40-43' }, kado: { c: '#d06aff', w: '4-7', r: '8-11' }, noma: { c: '#ff4a7a' },
    knight: { c: '#9a50ff' }, kknight: { c: '#ffb43a' }, robot: { c: '#ff5a64', i: '0', w: '0-5', r: '0-5' }, guard: { c: '#5a8cff', i: '0', w: '0-5', r: '0-5' }, drone: { c: '#ff6a8a', i: '0,1,0,1' }, dragon: { c: '#e03cff', i: '0-3', w: '4-7' },
    sdrone: { c: '#48c8ff', i: '0,1' }
  };
  // まだ出さない人。筋書きには書いてあるが、舞台にも、ページの絵にも入れない。赤髪の近侍 = 2026-12-23 のユーザーの指示「このキャラクターは脱出ゲームにまだ出さないように」。
  //   出すと決まったら、ここから消して、tools/make_title_cast.py と build.py を流す。一まわりが 32 拍の倍数でなくなるので、ほかの人の長さも見なおす（玉龍と月の龍が、同時にほえるように）
  var LATER = ['kinji'];
  function list(s) { var o = []; s.split(',').forEach(function (q) { var m = q.split('-'), a = +m[0], b = m[1] === undefined ? a : +m[1]; for (; a <= b; a++) o.push(a); }); return o; }
  Object.keys(WHO).forEach(function (k) { var w = WHO[k]; w.I = list(w.i || '0,1,0,3'); w.W = list(w.w || '8-11'); w.R = list(w.r || '12-15'); });

  // ---------------------------------------------------------------- 筋書き。[長さ（拍）, 主役の行, 技で出る物の行 …]。前の人の長さが過ぎてから、つぎの人が始まる
  //   1 行 = [だれ, 立つ高さ（3 より大きければ、城壁の手前から、それだけ浮いて始まる）, その人の番が始まってからの拍, そのときの x, 動き, { k: 大きさ, sc: 技の光の大きさ, behind: 城壁の後ろ, wall: 影の立つ x, air: 左のはしで点々にしない, hub: この x を中心に、舞台の大きさに合わせて寄せる（ほかの人の手もとから飛びたつ物） }]
  //   動き = 空白で区切った一歩ずつ: [L/R 向き] 動き [xくり返し] [@行き先の x（OFF = 右の外）] [^跳ぶ高さ] [_浮く高さ] [|落ちてくる高さ（_ と いっしょに | とだけ書けば、その高さへ、速まりながら落ちる）] [~0 消える / ~1 現れる] [*残像] [!合図 …] /拍の長さ
  //     動きの字: r 走る・w 歩く・i 待つ・72-75 シートのコマ（長さの中で等分）
  //     合図: !字[何枚目のコマで（9 = 終わり）][:前へ[,上へ]]。字の意味は FX の表（長さは、1 ドット = 2 と数える）。例 !h2:46,60 = 3 枚目のコマになったとき、前へ 46・上へ 60 の所に、当たりの光
  //     !Z = 決め技の光で、城壁に大きく立ちあがる影（!Z0:76,79 = 本人に合わせず、76〜79 の動きをして 79 で止まる）。!L = 影なしの、光だけ。どの人も、どちらか一つを 6 拍めに置く
  var SHOW = [
    // 紅: まっすぐ走ってきて、大鎌で三度。まっすぐ駆けぬける
    [12, ['kurenai', 0, 0, 1010, 'r@1230/0.65 28,29!d@1268/0.45 64,65!i0:40,84/0.75 66,67/0.5 72-75!h2:62,46/1.1 76-79!h2:64,84/1.1 88!d0/0.4 89,90@1316^120/1.05 75!H0:52,16!g0!B0:52!Z0:76,79/0.85 92,93/0.75 94/0.4 95!♪0/1.95 r@OFF/1.85']],
    // 蒼: 右から来て、目を閉じる。一瞬で斬りぬけ、ひと呼吸おくれて、斬った跡がひらく。ふり返って、静かに去る
    [12, ['aoi', 0, 0, OFF, 'Lr@1440/1.45 L28,29!d@1404/0.45 L64,65!i0:40,84/0.7 L66,67/0.45 L80/0.5 L81-83!g0/1.05 L84/0.4 L86*@1196/0.25 L87!s0/0.35 L92/0.4 L92!q0!Z0/1.1 L93,94/0.95 R95!i1:40,112/2.1 Lw@985/1.7']],
    // 快晴: 拳と蹴りを休みなくつなぎ、地面を打つ
    [12, ['idachi', 0, 0, 1010, 'r@1200/0.6 56-59!h1:44,72@1236/0.95 60-63!h1:50,88/0.95 84-87*@1340!h3:62,70/0.8 68-71!h2:60,84/0.95 80-83!g3/0.95 88,89^70/0.8 90!H0:20,8!B0!Z0:68,70/0.3 91/1.05 26,27/0.6 92,93/0.75 94,95!♪0/1.35 r@OFF/1.8']],
    // ひなた: ころがって来て、蹴って、海の守りをひらく。うれしくて、とびはねる
    [12, ['hinata', 0, 0, OFF, 'Lr@1600/1.12 L28-31x2!d0@1330/1.3 L56-59!h2:62,84/0.95 L60-63!h3:58,96/0.95 L80,81/0.6 L82/1.08 L83!W0!g0!L0/1.45 L88-91x2!w2/1.7 R76-79!♥1/1.7 Lr@985/1']],
    // 咲: 魚の群れ、くらげ、かめ。イルカが跳ねて、最後はペンギンをなでる
    [12, ['saki', 0, 0, 1010, 'r@1210/0.6 w@1290/0.5 80-83!y1:46,60/1.1 84-87/1.1 88-91/1.05 92/0.6 93!w0:80,10/1.05 94!W0:84,0!Z0/0.45 95/1.2 56-58/1.05 59!♥0:0,150/1.25 r@OFF/1.9']],
    // ほのか: 道案内に出てきて、いきなり転ぶ。気を取りなおして、旗を立てる
    [12, ['honoka', 0, 0, 1010, 'r@1200/0.55 72,73!！0@1262/0.55 74!d0@1310^26/0.45 78!D0!q0/0.35 78!…0:0,172/0.9 79/1.15 65,66/0.7 67/0.75 88,89/0.6 90!g0:34,2!i0:36,90!r0!Z0/0.45 91/1.45 24-27x2!♥1/2 r@OFF/1.95']],
    // レオナ: 本をひらき、陣を組み、しのびよるドローンを、光の矢で射ぬく
    [12, ['leona', 0, 0, OFF, 'Lr@1540/1.25 Lw@1415/0.8 L52-55/0.95 L56-59!g3/1.2 L88,89/0.75 L90/1.05 L91!j0:58,104!Z0/1.3 L84-87/0.95 L44-47/1.1 R92-95/1 Rr@OFF/1.5'], ['drone', 238, 2.25, 1010, 'i_238@1122/2.2 i_208@1112/1.82 i~0!b0:0,0/0.02']],
    // 茉子: 手当ての光が、小さな十字から、大きな輪へ
    [12, ['mako', 0, 0, 1010, 'r@1220/0.6 w@1290/0.5 64-67/1 68-71!a3/1.1 76-79!h3:50,60/0.95 88/0.5 89/1.35 90!A0!g0!L0/0.7 91,90,91/1.35 92-94/0.95 95!♥0/1 r@OFF/1.9']],
    // たまりん: 四つの召喚獣を、つぎつぎに呼ぶ
    [12, ['tamarin', 0, 0, 1010, 'w@1156/0.8 64-67!w3/0.9 68-71/0.9 72-75/0.95 76-78/0.95 79/3.4 86,87x2!♪0/1.8 12-15x3*@OFF/2'], ['beasts', 40, 1.35, 1250, '0-3@1408^110/1.6 3@1480_10~0/0.45'], ['beasts', 0, 2.35, 1230, '4-7~1@1330/0.45 4-7x3*@OFF/1.65'], ['beasts', 0, 3.5, 1260, '8~1/0.4 8-10/0.7 11!h0:50,90/0.55 11~0/0.4'],
      ['beasts', 0, 4.8, 1322, '12~1/0.6 13,14/0.6 15!o0:52,104!q0!L0/2.2 14,13/0.5 12~0!m0/0.8', { k: 5, sc: 2.5 }]],
    // ひまり: 青い月を見つけて、ひざをつき、息を止めて、一枚
    [12, ['himari', 0, 0, OFF, 'Lr@1370/1.6 L27!d0@1334/0.4 L80-82/0.9 L83!！0/0.75 L56,57/0.7 L58/1.65 L59!f0:54,64!Z0:58/0.55 L58/0.4 L59!f0:54,64/0.6 L60-63!P0/1.5 L79/1.15 Rr@OFF/1.7', { wall: 1462 }]],
    // 三ノ宮先生: 落ちてきたドローンを、ひざをついて直し、空へ返す。片手で守りの壁をひらき、もう大丈夫だと親指を立てる
    [12, ['sannomiya', 0, 0, 1010, 'w@1240/1.15 0/0.2 56-59/1.05 56-59/1.05 60-63/1.5 68-70/1.05 71!X0:26,76!g0!q0!L0/0.55 88-91x2/1.75 92-94/0.9 95/0.9 16/0.2 17-19x3@2190/1.6'], ['sdrone', 452, 0.05, 2010, 'i_410@1450!x0!h9:0,12/0.8 i_0|@1336!D9/0.5', { hub: 1240, air: true }], ['sdrone', 236, 4.95, 1352, 'i_352@1214/1 i_338@1206/1.2 i_350@1218/1.2 i_304@1336/0.9 i_312@1342/1.1 i_330@2400/1.5', { hub: 1240, air: true }]],
    // 千鶴: 扇をかざし、花札を舞わせる
    [12, ['chizuru', 0, 0, 1010, 'w@1236/1.4 60-63/1 64-67/1 68-71!k2/1.3 76,77/1.3 78!K0!L0/0.8 79/1.75 24-27/0.8 28-31/1.05 Lw@985/1.45']],
    // ルイ: 月の光の中に降りてきて、てのひらから三日月を上げ、花びらになって消える
    [12, ['rui', 0, 0, 1290, '12~1_70/1 13-15,12_46/1.35 56-59_24/1.25 64-66_0/1.5 67/0.9 67!M0:34,104!g0!L0/1.35 70/0.6 71/1.75 60,61!p0/1.05 62_20/0.45 63_60~0!p0/0.75']],
    // 黒瀬: ゆっくり歩いてきて、打ち、蹴り、地をくだく。腕を組み、ふり返らずに去る
    [12, ['kurose', 0, 0, 1010, 'w@1208/1.25 4-7/0.6 68-71!h1:56,82!h3:58,80/1.05 72-75!h2:62,72/0.9 76-79!h2:66,98/0.95 88/0.4 89@1300^70/0.85 90!H0:24,4!B0!D0!Z0:88,89/0.3 91/1.05 92,93!d0/0.95 94,95/1.65 Lw@985/1.9']],
    // 帝国騎士: 突進、回転、瘴気。剣を地に突き立て、敬礼する
    [12, ['knight', 0, 0, OFF, 'L24-27x2*@1392/1.25 L28,29!d0@1346/0.45 L64-67!h2:60,64/0.95 L76-79!h2:50,60/1 L88-91!g1/1.3 L92,93/1.05 L94!H0:22,8!B0!Z0:64,66/0.9 L95/0.8 L80-83/1.3 L83/1.3 Lr@985/1.45']],
    // 機兵: 重い足どりで来て、目の光で城壁をなぎはらい、空へ飛び去る
    [12, ['robot', 0, 0, 1010, 'w@1222/1.75 11,12/0.8 13!D0!q0/0.5 14,15/0.65 6,7/0.85 7!i0:30,78/1.45 8!l0!Z0/2.1 9,10,0/0.8 0/0.6 13!D0!J0/0.5 0_360~0/1.8', { k: 5, sc: 2 }]],
    // 大きな機兵: 空から落ちてくる。力まかせに地を打ちすぎて、自分がこわれる
    [12, ['guard', 0, 0.9, 1238, '0|236/0.5 13!D0!g0!q0/0.85 14,15/0.65 0-3/0.95 6-10!h2:56,62/1.05 11,12/1.1 13!H0:44,6!B0:44!D0!Z0:8,9/1.1 14,15/0.95 0/0.5 16,0,16,0,16!？0:0,160!z0/1.7 16!z0/0.6 16~0!b0/0.3', { k: 6, sc: 2.5 }]],
    // 野間舌卿: その煙の中から出てきて、手もとの記録を見る。薬を光らせ、高笑い
    [12, ['noma', 0, 0, 1010, 'w@1246/1.5 84-86/0.95 87!！0/0.85 80-83!m3:40,110/1.5 72,73/1.2 74!H0:66,70!v0:66,70!q0!Z0:72,74/0.5 75/0.65 36-39x2/1.9 92-94/0.8 95/0.45 Lw@985/1.55']],
    // 角崎卿: 花びらから現れ、札と月、龍の気を舞わせて、花びらへ帰る
    [12, ['kado', 0, 0, 1316, '79~1!p0/0.45 78,77/0.6 0-3/0.6 24-27/1.05 64-67/0.95 68-71/0.95 72/0.55 73/0.85 74!Z0/0.2 75!o0:96,108!q0/1.7 48-51!h2:56,60/0.95 52-55!h1:60,80/0.95 32-35/0.75 77,78!p0/0.8 79~0/0.6']],
    // 四角（兜のまま）: すべりこんで二発。浮きあがり、大きく斬りおろす
    [12, ['shikaku', 0, 0, OFF, 'L64-67*@1420/1.1 L68!d0/0.3 L69-71!j2:64,92/1 L69-71!j2:64,92/0.9 L76-78_64!g0/1.05 L79_84/0.75 L72,73_60/0.9 L74_0!S0!q0!Z0:79/0.45 L75!d0/0.9 L68/0.45 L36/1.7 L40-43@1320/1.05 L64-67*@985/1.3']],
    // 蒼木卿（兜のまま）: 盾で押し、斬り、ひと突き。背中の紋を見せて、闇へ消える
    [12, ['aoki', 0, 0, 1010, '40-43x2@1216/1.5 48-51/0.8 52-55@1290!h3:56,60/0.85 64-67/0.8 68-71!h2:60,50/0.9 72,73!h1:60,90/0.45 76,77/0.55 78*@1392/0.15 79!H0:76,64!v0:76,64!q0!Z0:78,79!g0/1.1 60/0.5 48/0.5 36/1.1 37,38/0.85 38/0.75 38~0!m0/1.1']],
    // 金の騎士: ひざをつかずに、前だけを見て去る
    [12, ['kknight', 0, 0, 1010, 'w@1204/1.25 80-82/0.8 44-47@1264!h2:50,60/0.9 72-75!h2:64,20/0.9 88-91!g0/1 16!d0/0.25 18,69,70@1340^120/0.9 71!H0:40,6!B0!G0!Z0:69,70/1 22,23/0.65 84,85/1.25 0-3/1.05 r@OFF/1.85']],
    // 赤髪の近侍（まだ出さない）
    [12, ['kinji', 0, 0, 1290, 'L0~1/1.05 L0-3/1.2 L28-31/1.95 L48-51/1.8 L52-55!g0!Z0/2.1 L32-35/1.8 L0,1/1 L1~0!m0/1.05']],
    // 帝王: 門の屋根の玉座から立ち、金の龍をまとう。背中の龍と紅い月を見せて、消える
    [12, ['teio', 1, 0, 1207, '48~1/1 52-55/1.7 60-62/1.1 63/0.6 63~0/0.35 88~1/0.35 89,90/0.9 91!R0!q0!L0/1.8 92,93/0.9 94!g0/0.6 95/1.6 95~0!m0/1', { k: 3 }]],
    // 玉龍: 城壁の後ろから身を起こし、翼をひらいて、月の龍の影と同時にほえる
    [12, ['dragon', 2, 0, 1450, 'L0_-230/0.01 L0-3_0/1.8 L0-2/0.75 L8,9/0.75 L26,27/1.5 L28/1.19 L29!O0:85,115!L0/0.9 L28,29x3/2.2 L28/0.45 L27/0.45 L0-2_-230~0/1.9', { k: 2.5, behind: true }]]
  ];
  function parse(s) {
    return s.trim().split(/\s+/).map(function (w) {
      var m = /^([LR]?)([rwi]|[\d,\-]+)(?:x(\d+))?(.*)$/.exec(w), o = { d: m[1] === 'L' ? -1 : m[1] === 'R' ? 1 : 0, m: m[2], n: 1, fx: [] }, f, i;
      if (!/[rwi]/.test(o.m)) { f = list(o.m); o.f = []; for (i = 0; i < (+m[3] || 1); i++) o.f = o.f.concat(f); o.hold = m[3] ? 1 : HOLD; }
      m[4].replace('OFF', OFF).replace(/([@^_|~*\/])(-?[\d.]*)|!([^\d:!\/@^_|~*])(\d*)(?::(-?\d+)(?:,(-?\d+))?)?/g, function (_, k, v, c, n, x, y) { if (c) o.fx.push([c, +n || 0, x, y]); else o[k] = v === '' ? 1 : +v; }); o.n = o['/'] || 1; return o;
    });
  }
  var ACT = [], TURN = [], cues = [], looms = [], quakes = [];      // ACT = 舞台に出る人と物を、出る順にならべた物。TURN = それぞれの出番の始まり。cues = 合図、looms = 城壁に立ちあがる影
  function when(p, i) { return p.f ? Math.min(1, i / (p.f.length - 1 + p.hold)) : Math.min(1, i); }      // その動きの中で、i 枚目のコマが始まる時（0〜1）。終わりの 1 枚は長く見せる（キャラごとの動作プレビューと同じ、溜めと決めのある間）。くり返す動き（x の付いた物）と、歩く・走るコマは、等分
  function build() {
    SHOW.forEach(function (T) {
      var L = T.slice(1).filter(function (q) { return LATER.indexOf(q[0]) < 0; }); if (!L.length) return; TURN.push(LEN);
      L.forEach(function (q, i) {
        var t = LEN + q[2], P = parse(q[4]), e = t, o = q[5] || {}, W = WHO[q[0]], A; P.forEach(function (p) { e += p.n; if (p.f && p.f.every(function (n) { return W.W.indexOf(n) >= 0 || W.R.indexOf(n) >= 0; })) p.hold = 1; });
        A = { w: q[0], y: FLOOR[q[1]] || FLOOR[0], up: q[1] > 2 ? q[1] : 0, t: t, e: e, x: q[3], P: P, k: o.k || K, sc: o.sc || 1.5, behind: o.behind, wall: o.wall, hub: o.hub, star: !i, turn: LEN, len: T[0] }; A.lane = A.y === FLOOR[0]; A.edge = A.lane && !o.air; ACT.push(A);
        P.forEach(function (p) { p.fx.forEach(function (c) { cue(A, p, t, c); }); t += p.n; });
      });
      LEN += T[0];
    });
  }
  function cue(A, p, t, c) {      // 場所は、足もと（bx, by）から数える。合図の数字は、その人の 1 ドット = 2 の長さ。技の光は、体ほど大きくすると、メニューの字にかかるので、sc 倍までにおさえる（FX の s が付いた小さな物だけは、体のドットにそろえる）
    var F = FX[c[0]], n, at0 = t + when(p, c[1]) * p.n, q = at(A, Math.min(at0 + 0.001, A.e - 0.001)), k = A.k / 2, z, e, i; if (!F) { if (window.console) console.warn('舞台の合図が無い: ' + c[0]); return; }
    z = F.sc || (F.s ? k : Math.min(k, A.sc)); e = { t: at0, L: F.L, bx: q.x, by: A.y, x: q.d * (c[2] === undefined ? F.x : +c[2]) * k / z, y: -(q.z + (c[3] === undefined ? F.y : +c[3]) * k) / z, d: q.d, c: WHO[A.w].c, r: rnd(at0 * 3.7 + q.x), f: F.f, A: A, n: F.n, go: F.go, back: F.back, both: F.both, low: F.low, lone: F.lone, pose: c[2] === undefined ? null : [+c[2], c[3] === undefined ? +c[2] : +c[3]], sc: z, z: z / k, up: c[3] === undefined ? F.y : +c[3] };
    if (F.go) for (n = t, i = A.P.indexOf(p); i < A.P.length; i++) { if (A.P[i].m === 'r' && n > at0) { e.L = Math.min(e.L, n + 0.06 - at0); break; } n += A.P[i].n; }      // ふき出しは、走りだすときに消える
    if (F.q) quakes.push([at0, F.q]); (F.loom ? looms : cues).push(e);
  }
  // ある拍の、役者のようす → { f コマ, x, y, z 浮いた高さ, d 向き, a 濃さ, v 1 拍に進む幅 }
  function at(A, s) {
    var t = s - A.t, x = A.x, d = 1, z = A.up, a = 1, i, p, u, to, W = WHO[A.w], f, q, run = 0;
    if (t < 0 || s >= A.e) return null;
    for (i = 0; i < A.P.length; i++) {
      p = A.P[i]; to = p['@'] === undefined ? x : p['@']; d = p.d || (to > x ? 1 : to < x ? -1 : d); if (p._ !== undefined && t >= p.n) z = p._;
      if (t < p.n || i === A.P.length - 1) break; if (to !== x) run += Math.abs(to - x); x = to; if (p['~'] !== undefined) a = p['~']; t -= p.n;
    }
    u = Math.min(1, t / p.n); q = Math.abs(to - x) * u + run;
    if (p.m === 'r') f = W.R[Math.floor(to !== x ? q / (19 * A.k) : t * 8) % W.R.length]; else if (p.m === 'w') f = W.W[Math.floor(to !== x ? q / (12 * A.k) : t * 4) % W.W.length];
    else if (p.m === 'i') f = W.I[Math.floor((s + A.x * 0.013) * 2) % W.I.length]; else f = p.f[Math.min(p.f.length - 1, Math.floor(u * (p.f.length - 1 + p.hold)))];
    if (p['~'] !== undefined) a = p['~'] ? u : a * (1 - u); if (p._ !== undefined) z += (p._ - z) * (p['|'] ? u * u : mid(u));
    if (p['^']) z += p['^'] * 4 * u * (1 - u); if (p['|'] && p._ === undefined) { z += p['|'] * (1 - u * u); a *= Math.min(1, u * 3.4); }      // 落ちてくる物は、空中に現れながら
    return { f: f, x: x + (to - x) * u, y: A.y - z, z: z, d: d, a: a, v: (to - x) / p.n, g: p['*'], run: p.m === 'r' && to !== x ? q : 0 };
  }

  // ---------------------------------------------------------------- 絵: { だれ: { img, glow, f: { 番号: [x, y, 幅, 高さ, 基準 x, 基準 y] } } }（glow = 同じ並びの、ぼかした光）
  var CAST = window.REBELL_CAST, art = {}, pics = null, todo = [], scr = null, sg, net = [], SW = 1024, SH = 512, GP = 6, GAP = 14;
  function uses(w) {      // この舞台で使うコマの番号（筋書きから）
    var o = {}; ACT.forEach(function (A) { if (A.w === w) A.P.forEach(function (p) { (p.f || (p.m === 'r' ? WHO[w].R : p.m === 'w' ? WHO[w].W : WHO[w].I)).forEach(function (n) { o[n] = 1; }); }); }); return Object.keys(o).map(Number);
  }
  function due(w) { var m = LEN; ACT.forEach(function (A) { if (A.w === w) m = Math.min(m, (A.turn - base + LEN) % LEN); }); return m; }      // その人の出番まで、あと何拍か
  function soon(a, b) { return due(a) - due(b); }
  function load() {      // 一人ぶんずつ、出番の早い人から用意する（まとめてすると、起動のロゴが引っかかる）。全員そろったら true
    var w, D, i, q; if (!CAST) return true;
    if (!pics) {
      pics = {}; todo = Object.keys(WHO).sort(soon);
      todo.forEach(function (k) { var u = k === 'dragon' ? (window.REBELL_DRAGON || {}).img : CAST[k] && CAST[k].img, im; if (!u) return; im = pics[k] = new Image(); im.onload = function () { (im.decode ? im.decode().catch(function () { }) : Promise.resolve()).then(function () { im.ok = true; }); }; im.src = u; });
    }
    for (i = 0; i < todo.length; i++) { w = todo[i]; if (pics[w] && !pics[w].ok) continue; q = gather(w); if (!q) continue; todo.splice(i, 1); D = CAST[w]; if (q.length || pics[w]) { art[w] = sheet(w, w === 'dragon' ? null : pics[w], D && D.f, q); art[w].dark = shades(w, art[w]); } delete pics[w]; break; }
    return !todo.length;
  }
  function free() { art = {}; pics = null; todo = []; }
  function gather(w) {      // 本編のドット絵から借りるコマ [番号, 絵, その中の x, y, 幅, 高さ, 基準 x, 基準 y]。まだ届いていなければ null
    var m = CAST[w] && CAST[w].map, S = R.SPR[w === 'knight' ? 'kcap' : w], o = [], n, f, L, D = window.REBELL_DRAGON;
    if (w === 'dragon') { if (!D) return []; L = []; ['idle', 'walk', 'roar', 'claw', 'breath', 'hurt', 'wing', 'fall'].forEach(function (k) { L = L.concat(D.frames[k]); }); uses(w).forEach(function (n) { f = L[n]; o.push([n, pics[w], f[0], f[1], f[2], f[3], f[4], f[5]]); }); return o; }
    if (w === 'robot' || w === 'guard' || w === 'drone') { if (!S) return null; L = []; ['walk', 'attack', 'slam', 'hurt', 'fly'].forEach(function (k) { if (S[k]) L = L.concat(S[k].frames); }); uses(w).forEach(function (n) { f = L[n]; o.push([n, f, 0, 0, f.width, f.height, S.ox, S.oy]); }); return o; }
    if (m) { if (!S) return null; for (n in m) { f = S[m[n][0]][m[n][1]]; o.push([+n, f.c, 0, 0, f.w, f.h, f.ox, f.oy]); } }
    return o;
  }
  function sheet(w, im, f0, L) {      // 1 枚に並べて、まわりの光も作っておく（毎コマ ぼかすと重い）
    var W = im && !L.length ? im.width : 512, H = im ? im.height : 0, x = GAP / 2, y = H + GAP / 2, h = 0, f = {}, n, c, g, l, q; for (n in f0) f[n] = f0[n];
    L.sort(function (a, b) { return b[5] - a[5]; }).forEach(function (o) { if (o[4] + GAP > W) W = o[4] + GAP; }); L.forEach(function (o) { if (x + o[4] + GAP / 2 > W) { x = GAP / 2; y += h + GAP; h = 0; } f[o[0]] = [x, y, o[4], o[5], o[6], o[7]]; x += o[4] + GAP; h = Math.max(h, o[5]); });
    c = mk(W, L.length ? y + h + GAP / 2 : H); g = c.getContext('2d'); if (im) g.drawImage(im, 0, 0); L.forEach(function (o) { q = f[o[0]]; g.drawImage(o[1], o[2], o[3], o[4], o[5], q[0], q[1], o[4], o[5]); });
    l = mk(c.width, c.height); g = l.getContext('2d'); g.shadowColor = WHO[w].c; g.shadowBlur = GP; g.shadowOffsetX = c.width + 40; g.drawImage(c, -c.width - 40, 0); g.drawImage(c, -c.width - 40, 0); return { img: c, glow: l, f: f };
  }
  function m0(g) { var m = g.__m; g.setTransform(m.a, m.b, m.c, m.d, m.e, m.f); }
  function sieve(L) {      // 点々と欠けて消える・現れる人（16 段）を、下書きの 1 枚にまとめて並べる。使いまわす下書きに 1 コマの中で何度も描き直すと、そのたびに描画が止まる。
    //   16 段め（何も欠けない）は、ここに入れない。何も描いていない絵を模様にすると、ユーザーの PC では、使うたびに 15 ミリ秒ほど止まる
    var B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], x = 0, y = 0, h = 0; if (!L.length) return;
    if (!scr) { scr = mk(SW, SH); sg = scr.getContext('2d'); }
    L.forEach(function (o) { var f = o.F; if (x + f[2] > SW) { x = 0; y += h; h = 0; } o.sx = x; o.sy = y; x += f[2] + 7 & ~3; h = Math.max(h, f[3] + 7 & ~3); });
    sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, SW, y + h); L.forEach(function (o) { var f = o.F; sg.drawImage(o.S.img, f[0], f[1], f[2], f[3], o.sx, o.sy, f[2], f[3]); });
    sg.globalCompositeOperation = 'destination-out'; L.forEach(function (o) {
      var l = Math.round(o.e * 16), p, q, i; if (!net[l]) { p = mk(4, 4); q = p.getContext('2d'); for (i = 0; i < 16; i++) if (B[i] >= l) q.fillRect(i % 4, i >> 2, 1, 1); net[l] = sg.createPattern(p, 'repeat'); }
      sg.fillStyle = net[l]; sg.fillRect(o.sx, o.sy, o.F[2], o.F[3]);
    });
  }
  function put(g, w, n, x, y, d, a, k, ghost, o) {      // o = 点々になっている人（下書きの中の場所）
    var A = art[w], f = A && A.f[n], p = GP; if (!f) { if (R.Play.miss) R.Play.miss(w, n); return; }
    m0(g); g.translate(x, y); g.scale(d * k, k);
    if (A.glow && !ghost) { g.globalAlpha = a; g.imageSmoothingEnabled = true; g.drawImage(A.glow, f[0] - p, f[1] - p, f[2] + 2 * p, f[3] + 2 * p, -f[4] - p, -f[5] - p, f[2] + 2 * p, f[3] + 2 * p); }
    g.imageSmoothingEnabled = false;
    if (o) { g.globalAlpha = 1; g.drawImage(scr, o.sx, o.sy, f[2], f[3], -f[4], -f[5], f[2], f[3]); } else { g.globalAlpha = a; g.drawImage(A.img, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); }
  }

  // ---------------------------------------------------------------- 光とほこり。どれも四角（1 ドット = 2）で描く。(0, 0) = 合図のときの足もと、上がマイナス
  //   L = 続く拍、x・y = 役者からのずれ（前へ・上へ）、s = 体のドットにそろえる、q = 揺れ、go = 役者について動く、back = 役者の後ろ、both = 後ろと前の 2 回（e.pass = 0, 1）、low = 城壁の上だけに描く、f(g, u 過ぎた拍, e)
  function dot(g, x, y, w, h) { g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, w, h || w); }
  function disc(g, x, y, r) {      // まるい点。小さい物は十字の形で足りる
    r = Math.round(r); if (r < 1) return; if (r < 2) { dot(g, x - 1, y - 1, 2); return; } if (r < 7) { dot(g, x - r, y - r / 2, r * 2, Math.max(2, r)); dot(g, x - r / 2, y - r, Math.max(2, r), r * 2); return; }
    for (var h = r < 16 ? 2 : 4, j = -r, w; j < r; j += h) { w = Math.sqrt(Math.max(0, r * r - (j + h / 2) * (j + h / 2))); dot(g, x - w, y + j, Math.round(w) * 2, h); }
  }
  function ball(g, x, y, r) { for (var j = -r; j < r; j += 2) { var w = Math.sqrt(r * r - (j + 1) * (j + 1)); dot(g, x - w, y + j, Math.round(w) * 2, 2); } }      // まるい月
  function ray(g, x, y, an, l, w) { var c = Math.cos(an), s = Math.sin(an), j, p; for (j = -l; j <= l; j += 4) { p = (1 - Math.abs(j) / l) * w; if (p > 0.7) dot(g, x + c * j - 2, y + s * j - p / 2, 4, Math.max(2, Math.round(p / 2) * 2)); } }      // 両はしの細い光のすじ
  function burst(g, u, e, k) {      // 当たりの光: 八方の針と、飛びちる火花
    var q = u / (0.3 + 0.1 * k), i, r, an, v, s, j;
    if (q < 1) for (j = 0; j < 2; j++) {
      g.fillStyle = j ? '#ffffff' : e.c; g.globalAlpha = 1;
      for (i = 0; i < 8; i++) { an = i * PI / 4 + (e.r - 0.5) * 0.7; v = (i % 2 ? 0.58 : 1) * 62 * k * (j ? 0.72 : 1); for (r = v * q * q * 0.9; r < v * (0.3 + 0.7 * out(q, 2)); r += 4) { s = (r < v * 0.45 ? 8 : 4) - (j ? 2 : 0) - (q > 0.6 ? 2 : 0); if (s > 0) dot(g, e.x + Math.cos(an) * r - s / 2, e.y + Math.sin(an) * r - s / 2, s); } }
      if (q < 0.45) disc(g, e.x, e.y, (j ? 12 : 18) * k * (1 - q));
    }
    g.fillStyle = e.c; g.globalAlpha = 1; q = u / (0.8 * Math.sqrt(k)); if (q < 1) for (i = 0; i < 9 * k; i++) { if (i === 5) g.fillStyle = '#ffffff'; an = rnd(e.r * 50 + i) * PI * 2; v = (60 + 90 * rnd(e.r * 70 + i)) * k; s = q > 0.6 ? 2 : 4; dot(g, e.x + Math.cos(an) * v * out(q, 2), e.y + Math.sin(an) * v * out(q, 2) * 0.8 + 60 * q * q, s); }
  }
  function glare(g, x, y, r, c, a) { if (a < 0.01) return; if (calm) a *= 0.5; var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + c + ',' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
  function hoop(g, q, x, y, rx, ry, c, n, half) { if (q <= 0 || q >= 1) return; var i, a, r = out(q, 2), s = q > 0.65 ? 2 : 4; g.globalAlpha = 1 - q * 0.6; g.fillStyle = c; n = Math.min(230, Math.max(n || 44, Math.ceil(Math.sqrt((rx * rx + ry * ry) / 2) * 0.86))); for (i = 0; i < n; i++) { a = i / n * PI * 2; if (half !== undefined && (a < PI) !== !!half) continue; dot(g, x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, s, s > 2 ? 4 : 2); } }
  function dust(g, u, e, k) { var i, q, r, h; g.fillStyle = '#b8a8d8'; for (i = 0; i < 6 * k; i++) { r = rnd(e.r * 90 + i); q = u / (0.5 + 0.4 * r); if (q >= 1) continue; h = i % 2 ? 1 : -1; g.globalAlpha = 0.62 * (1 - q); disc(g, e.x + h * (8 + (20 + 46 * r) * k * out(q, 2)), -3 - (8 + 14 * r) * q * k, (7 - 5 * q) * (0.6 + 0.5 * r) * Math.sqrt(k)); } }
  function drift(g, u, e, n, C, L, wind, up) {      // 花びら・火の粉・光のつぶ: C = 色の並び、wind = 横へ、up = 上へ
    var i, r, q, x, y, f; for (i = 0; i < n; i++) { r = rnd(e.r * 31 + i * 1.7); q = (u - r * 0.5) / (L - 0.5); if (q <= 0 || q >= 1) continue; f = rnd(i * 7.3 + e.r); x = e.x + (f - 0.5) * 90 + wind * q * (0.5 + f) + Math.sin(q * 7 + i) * 12; y = e.y + (rnd(i * 3.1 + e.r) - 0.5) * 110 - up * q * (0.6 + r) + (up < 0 ? 0 : 20 * q * q); g.globalAlpha = Math.min(1, (1 - q) * 2.4); g.fillStyle = C[i % C.length]; if (Math.sin(q * 16 + i * 2) > 0) dot(g, x, y, 6, 2); else dot(g, x + 1, y - 1, 2, 4); }
  }
  function cross(g, u, e, n, w, h) { var i, r, q, x, y; for (i = 0; i < n; i++) { r = rnd(e.r * 20 + i); q = (u - r * 0.7) / 1.1; if (q <= 0 || q >= 1) continue; x = e.x + (rnd(i * 2.3 + e.r) - 0.5) * w; y = e.y + 30 - h * q; g.globalAlpha = Math.min(1, 3 * (1 - q)); g.fillStyle = i % 3 ? '#7dffc4' : '#ffffff'; r = r > 0.6 ? 4 : 2; dot(g, x - r / 2, y - r * 2.5, r, r * 5); dot(g, x - r * 2.5, y - r / 2, r * 5, r); } }      // のぼる十字
  function star(g, x, y, r) { for (var i = 0; i < r; i += 2) { var w = Math.max(2, Math.round((r - i) * (r - i) / r / 7) * 2); dot(g, x + i, y - w / 2, 2, w); dot(g, x - i - 2, y - w / 2, 2, w); dot(g, x - w / 2, y + i, w, 2); dot(g, x - w / 2, y - i - 2, w, 2); } }      // 四方へとがった、きらめき
  function sign(g, u, e, rows, col) {      // 頭の上の、小さなふき出し（音の代わりの記号だけ）
    var x = e.x, y, i, j, A = art[e.A.w], q; if (!e.up) { q = at(e.A, Math.min(e.t + 0.01, e.A.e - 0.001)); q = q && A && A.f[q.f]; e.up = (q ? q[5] * 2 : 156) + 48 / e.A.k * 2; } y = -e.up / e.z + (u < 0.24 ? -8 : 0); g.globalAlpha = 1; if (u < 0.1 || u * e.n > e.L - 0.1) { g.fillStyle = '#ffffff'; disc(g, x, y + 8, 8); return; }
    g.fillStyle = '#140a2c'; dot(g, x - 24, y - 18, 48, 36); dot(g, x - 20, y - 22, 40, 44); dot(g, x - 6, y + 20, 12, 8); dot(g, x - 2, y + 28, 4, 4); g.fillStyle = '#ffffff'; dot(g, x - 20, y - 16, 40, 32); dot(g, x - 18, y - 18, 36, 36); dot(g, x - 4, y + 18, 8, 6); g.fillStyle = col;
    for (j = 0; j < 7; j++) for (i = 0; i < 7; i++) if (rows[j].charAt(i) === '#') dot(g, x - 14 + i * 4, y - 14 + j * 4, 4);
  }
  var SIGN = {
    '！': ['...#...', '..###..', '..###..', '...#...', '...#...', '.......', '...#...'], '？': ['..###..', '.#...#.', '.....#.', '...##..', '...#...', '.......', '...#...'], '♪': ['...##..', '...#.#.', '...#..#', '...#...', '.###...', '####...', '.##....'],
    '…': ['.......', '.......', '.......', '#..#..#', '.......', '.......', '.......'], '♥': ['.......', '.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
  };
  // 花札（千鶴）。1 枚 12×18 ドット。月・鶴・桜・紅葉・鳳凰・菊
  var DECK = null, INK = { r: '#d8283c', w: '#fff8ec', k: '#241420', y: '#f3dfae', p: '#ff9ac0', q: '#e0508a', v: '#6a3aa0', g: '#2f7a4a', o: '#ffa52c', b: '#8a4a24' };
  var CARD = [
    'rrrrrrrrrr rrrrrrrrrr rrrwwwwrrr rrwwwwwwrr rrwwwwwwrr rrwwwwwwrr rrwwwwwwrr rrrwwwwrrr rrrrrrrrrr rrrrrrrrrr rrrrrkkkkk rrrkkkkkkk rkkkkkkkkk kkkkkkkkkk kkkkkkkkkk kkkkkkkkkk',
    'yyyyyyrrry yyyyyrrrrr yyyyyrrrrr ykkyyyrrry yrkyyyyyyy yywyyyyyyy yywwyyyyyy yywwwwyyyy yywwwwwkyy yyywwwwwkk yyyywwwkky yyyyykyyyy ygggykyggy gggggkgggg gkgggggggk gggggggggg',
    'ppypppyypp ppppqpppyp pqpppppqpp ppppppppyp yppqpppppp yypppyypqp yyypyyyypy yyyyyyyyyy vvvvvvvvvv wwwwwwwwww rrrrrrrrrr wwwwwwwwww rrrrrrrrrr wwwwwwwwww vvvvvvvvvv vvvvvvvvvv',
    'rryrrryyrr rrrrorrrry orrryrrorr yrrrrrrryy yyorryyrry yyyyyyyyyy yyyyybybyy yyyyyybbyy yyyyyybbby yybbbbbyyy yybbbbbyyy yybbbbbyyy yybyybyyyy yybyybyyyy gggggggggg gggggggggg',
    'yyyvyyyvyy yvyvvyvvyy yvvvvvvvvy yyvvvvvvyy yyggggggyy yggggggggy yygggggggy oyyyyyyyyy ooyyorryyy oooooorryy yooooooyyy yyooorryyy yyyyoorryy ooooooooor oooooooooo oooooooooo',
    'yyyyyyyyyy yyoooyyyyy yoorooyrry yorrroyrrr yoorooyrry yyoooyygyy yyygyygyyy yggyggyggy yygggggyyy yyyygyyyyy yyyyyyyyyy yyrrrrrryy yyrrrrrryy yyyrrrryyy yyyyrryyyy yyyrrrryyy'
  ];
  function deck() {
    DECK = mk(12 * CARD.length, 18); var g = DECK.getContext('2d'); CARD.forEach(function (c, n) { g.fillStyle = '#3a0c18'; g.fillRect(n * 12, 0, 12, 18); c.split(' ').forEach(function (r, j) { for (var i = 0; i < 10; i++) { g.fillStyle = INK[r.charAt(i)]; g.fillRect(n * 12 + 1 + i, 1 + j, 1, 1); } }); }); return DECK;
  }
  function card(g, n, x, y, an, f, a) { var D = DECK || deck(); g.save(); g.translate(x, y); g.rotate(an); g.scale(2 * (Math.abs(f) < 0.12 ? 0.12 : f), 2); g.globalAlpha = a; g.imageSmoothingEnabled = false; if (f > 0) g.drawImage(D, n % CARD.length * 12, 0, 12, 18, -6, -9, 12, 18); else { g.fillStyle = '#3a0c18'; g.fillRect(-6, -9, 12, 18); g.fillStyle = '#c0283c'; g.fillRect(-5, -8, 10, 16); } g.restore(); }
  function crescent(g, x, y, r, c0, c1) {      // 右に口をあけた三日月。c0 = 外、c1 = 内側のふち
    var j, w, q, n = r * 0.86, x1; for (j = -r; j < r; j += 2) { w = Math.sqrt(Math.max(0, r * r - (j + 1) * (j + 1))); q = j + 1 + r * 0.1; x1 = Math.abs(q) < n ? Math.min(w, r * 0.44 - Math.sqrt(n * n - q * q)) : w; if (x1 + w < 1.5) continue; g.fillStyle = c0; dot(g, x - w, y + j, Math.max(2, Math.round((x1 + w) / 2) * 2), 2); if (x1 + w > 7) { g.fillStyle = c1; dot(g, x + x1 - 4, y + j, 4, 2); } }
  }
  function spout(g, x, y, l, w, u, r, n, C) {      // 一点から上へ、扇の形に噴きあがる光の針。C = [外の色, 内の色]
    var q = u / 0.95, i, j, z, an, c, v, len, h, up; if (q >= 1) return; g.globalAlpha = 1;
    for (z = 0; z < 2; z++) { g.fillStyle = C[z]; for (i = 0; i < n; i++) {
      an = -PI / 2 + ((i + 0.5) / n - 0.5) * 2.7 + (rnd(i + r) - 0.5) * 0.16; c = Math.cos(an); v = Math.sin(an); up = Math.abs(v) > 0.6; len = l * (0.5 + 0.5 * rnd(i * 2.3 + r)) * (1 - 0.84 * Math.abs(i / (n - 1) - 0.5)) * (z ? 0.74 : 1);
      for (j = len * q * q; j < len * out(q * 3.2, 2); j += 6) { h = Math.round((1 - j / len) * w * (1 - q * 0.75) * (z ? 0.5 : 1) / 2) * 2; if (h > 0) dot(g, x + c * j - (up ? h : 8) / 2, y + v * j - (up ? 8 : h) / 2, up ? h : 8, up ? 8 : h); }
    } }
  }
  function stream(g, x, y, vx, vy, u, L, w, c0, c1) {      // 弧をえがいて飛ぶ、水のすじ。先とすそが細く、まん中が太い
    var k, q, h; g.globalAlpha = 1; for (k = 15; k >= 0; k--) { q = (u / L) - k * 0.022; if (q <= 0 || q >= 1) continue; h = Math.max(2, Math.round(w * Math.sin(PI * (k + 1.5) / 18) * (1 - q * 0.7) / 2) * 2); g.fillStyle = k < 3 ? c1 : c0; dot(g, x + vx * q - h / 2, y - vy * 4 * q * (1 - q) - 3, h, 6); if (h > 5) { g.fillStyle = c1; dot(g, x + vx * q - h / 2, y - vy * 4 * q * (1 - q) - 3, 2, 6); } }
  }
  function blade(g, x, y, r, d, C) {      // 飛ぶ斬撃: 三日月。C = [尾, 腹, 刃]
    for (var j = -r, o, i, t; j < r; j += 2) { o = Math.sqrt(r * r - (j + 1) * (j + 1)); i = Math.sqrt(r * r * 1.21 - (j + 1) * (j + 1)) - r * 0.52; t = o - i; if (t < 1.5) continue; [[0, 0.4], [0.32, 0.86], [0.74, 1]].forEach(function (b, n) { g.fillStyle = C[n]; var a = i + t * b[0] - (n ? 0 : 12 * rnd(j * 1.7 + r)), w = i + t * b[1] - a; dot(g, x + (d > 0 ? a : -a - w), y + j, Math.max(2, Math.round(w / 2) * 2), 2); }); }
  }
  function beam(g, x0, y0, x1, y1, w) { var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 3), i; for (i = 0; i <= n; i++) dot(g, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, Math.max(2, Math.round(w / 2) * 2)); }
  function heat(q) { return q < 0.2 ? '#ffffff' : q < 0.45 ? '#ffe27a' : q < 0.75 ? '#ff9a2c' : '#ff3a3a'; }
  var HEX = null;
  function comb() {      // 守りの壁の六角形 1 つ分（11 × 13 ドット）を、ふだん・光りはじめ・白、の 3 通り
    var F = ['.....#.....', '...##o##...', '.##ooooo##.', '#ooooooooo#', '#ooooooooo#', '#ooooooooo#', '#ooooooooo#', '#ooooooooo#', '#ooooooooo#', '#ooooooooo#', '.##ooooo##.', '...##o##...', '.....#.....'], C = [['rgba(120,240,255,.62)', 'rgba(0,150,200,.3)'], ['rgba(200,252,255,.9)', 'rgba(40,200,235,.6)'], ['#ffffff', 'rgba(110,232,255,.78)']], g;
    HEX = mk(33, 13); g = HEX.getContext('2d'); C.forEach(function (c, n) { F.forEach(function (r, j) { for (var i = 0; i < 11; i++) { if (r.charAt(i) === '.') continue; g.fillStyle = c[r.charAt(i) === '#' ? 0 : 1]; g.fillRect(n * 11 + i, j, 1, 1); } }); }); return HEX;
  }
  var FISH = ['c..ccc..', 'ccccwcc.', '.ccccckc', 'ccccccc.', 'c..cc...'];
  var FX = {
    h: { s: true, L: 0.9, x: 52, y: 62, f: function (g, u, e) { burst(g, u, e, 1); } },      // 当たり
    H: { L: 1.3, x: 52, y: 62, q: 6, f: function (g, u, e) { burst(g, u, e, 1.9); hoop(g, u / 0.6, e.x, e.y, 126, 108, e.c, 40); } },      // 重い当たり
    d: { s: true, L: 0.9, x: 0, y: 0, low: true, f: function (g, u, e) { dust(g, u, e, 1); } }, D: { s: true, L: 1.2, x: 0, y: 0, low: true, f: function (g, u, e) { dust(g, u, e, 2.2); } },      // 土ぼこり
    g: { L: 1, x: 0, y: 0, both: true, f: function (g, u, e) { hoop(g, u / 0.95, e.x, e.y, 136, 17, e.c, 52, e.pass); hoop(g, (u - 0.14) / 0.75, e.x, e.y, 92, 12, '#ffffff', 34, e.pass); } },      // 足もとに広がる輪
    q: { L: 0.1, x: 0, y: 0, q: 8, f: function () { } },      // 揺れるだけ
    i: { s: true, L: 0.8, x: 40, y: 84, f: function (g, u, e) { var r = Math.sin(Math.min(1, u / 0.8) * PI); g.globalAlpha = 1; g.fillStyle = e.c; star(g, e.x, e.y, 34 * r + 4); g.fillStyle = '#ffffff'; star(g, e.x, e.y, 24 * r + 2); } },      // きらめき
    s: { L: 2, x: 0, y: 70, f: function (g, u, e) {      // 居合: 細い線が走り、半拍おくれて、斬った跡がひらく
      var v = u - 0.5, i, j, p, a, l = 320 * out(u / 0.1, 2), x = e.x - e.d * 92; g.globalAlpha = 1;
      if (v < 0) { g.fillStyle = '#ffffff'; for (j = -l; j < l; j += 8) dot(g, x + j, e.y + j * 0.06, 8, 2); return; }
      for (i = 0; i < 8; i++) { p = (v - i * 0.045) / 0.75; if (p <= 0 || p >= 1) continue; a = 0.42 + i * 0.83 + (e.r - 0.5) * 0.3; j = 11 * Math.pow(1 - p, 1.3); l = [x + (i % 4 - 1.5) * 86 + (rnd(i + e.r) - 0.5) * 30, e.y + (i % 2 ? 24 : -26) + (rnd(i * 5.1 + e.r) - 0.5) * 26]; g.fillStyle = i % 2 ? '#ff6ab0' : e.c; ray(g, l[0], l[1], a, 112, j * 2); g.fillStyle = '#ffffff'; ray(g, l[0], l[1], a, 96, j); }
      j = 34 * Math.exp(-v * 3.4); g.fillStyle = e.c; ray(g, x, e.y, 0.06, 340, j); g.fillStyle = '#ffffff'; ray(g, x, e.y, 0.06, 320, j * 0.5);
      for (i = 0; i < 16; i++) { p = v / (0.6 + 0.7 * rnd(i + e.r)); if (p >= 1) continue; a = i % 2 ? 1 : -1; g.fillStyle = i % 3 ? e.c : '#ffffff'; dot(g, x + (i / 15 - 0.5) * 520, e.y + a * (20 + 90 * rnd(i * 2.7 + e.r)) * out(p, 2) + 40 * p * p, p > 0.55 ? 2 : 6, p > 0.55 ? 2 : 4); }
    } },
    S: { L: 1.4, x: 30, y: 78, q: 4, low: true, f: function (g, u, e) {      // 地を走る、三日月の斬撃
      var q = u / 1.2, x = e.x + e.d * 300 * out(q, 1.7), a = 1 - mid((q - 0.55) / 0.45), i, p; if (q < 1) { g.globalAlpha = 0.34 * a; blade(g, x - e.d * 46, e.y, 74, e.d, ['#3a2aff', '#2a6cff', '#37c8ff']); g.globalAlpha = a; blade(g, x, e.y, 80, e.d, ['#4a34ff', '#1fc4d8', '#f2ffff']); }
      for (i = 0; i < 14; i++) { p = (u - i * 0.032) / 0.6; if (p <= 0 || p >= 1) continue; g.globalAlpha = 1 - p; g.fillStyle = i % 3 ? '#5ff0f0' : '#ffffff'; r = 14 + 46 * rnd(i + e.r); dot(g, e.x + e.d * (50 + i * 26), -r * Math.sin(p * PI) - 2, 4, Math.round(r * 0.4 / 2) * 2); } var r;
    } },
    v: { L: 1.3, x: 70, y: 70, low: true, f: function (g, u, e) {      // 突きぬける衝撃
      var q = u / 0.75, l = 330 * out(u / 0.2, 2), i, j, p, w; if (q < 1) for (i = 0; i < 2; i++) { g.fillStyle = i ? '#ffffff' : e.c; g.globalAlpha = 1; for (j = l * q * q; j < l * (i ? 0.86 : 1); j += 6) { w = (i ? 14 : 30) * (1 - q) * Math.sqrt(Math.max(0, 1 - j / (l + 1))); if (w > 1) dot(g, e.x + e.d * j - 3, e.y - w / 2, 6, Math.max(2, Math.round(w / 2) * 2)); } }
      for (i = 0; i < 3; i++) { p = (u - i * 0.1) / 0.8; hoop(g, p, e.x + e.d * (40 + 84 * i + 60 * out(p, 2)), e.y, 15 - i * 2, 74 - i * 15, i % 2 ? '#ffffff' : e.c, 40); }
      for (i = 0; i < 10; i++) { p = (u - rnd(i + e.r) * 0.2) / 0.6; if (p <= 0 || p >= 1) continue; g.globalAlpha = 1 - p; g.fillStyle = i % 2 ? '#ffffff' : e.c; dot(g, e.x + e.d * (30 + 330 * out(p, 2)) - 13, e.y + (rnd(i * 3.3 + e.r) - 0.5) * 130, 26, 2); }
    } },
    r: { L: 2.6, x: 40, y: 0, low: true, f: function (g, u, e) {      // 道しるべ: 足もとから、矢じりの光が先へ先へとともる
      for (var i = 0, j, p, a; i < 9; i++) { p = u - i * 0.085; if (p <= 0) continue; a = Math.min(1, p * 12) * (1 - mid((u - 1.7 - i * 0.06) / 0.4)) * (0.62 + 0.38 * Math.cos((u * 2 - i * 0.24) * PI * 2)); if (a <= 0.02) continue; g.globalAlpha = a; g.fillStyle = p < 0.12 ? '#ffffff' : i % 3 ? e.c : '#ffe08a'; for (j = -5; j <= 5; j++) dot(g, e.x + e.d * (i * 34 + 14 - Math.abs(j) * 2.6), -14 + j * 2, 8, 2); }
    } },
    j: { L: 0.75, x: 62, y: 72, low: true, f: function (g, u, e) {      // 光の矢・光の弾
      var i, v, w; for (i = 0; i < 24; i++) { v = 620 * u - i * 8; if (v < 0) break; w = i < 3 ? 4 + i * 4 : Math.max(2, 11 - i * 0.42); g.globalAlpha = 1 - i / 24; g.fillStyle = i < 6 ? '#ffffff' : e.c; dot(g, e.x + e.d * v - 4, e.y - w / 2, 8, Math.max(2, Math.round(w / 2) * 2)); if (i === 5) { g.globalAlpha = 0.6; g.fillStyle = e.c; dot(g, e.x + e.d * v - 30, e.y - 9, 60, 2); dot(g, e.x + e.d * v - 30, e.y + 8, 60, 2); } }
      hoop(g, u / 0.4, e.x, e.y, 12, 44, '#ffffff', 22); hoop(g, (u - 0.06) / 0.5, e.x + e.d * 26, e.y, 9, 30, e.c, 18); g.globalAlpha = 1; if (u < 0.2) { g.fillStyle = e.c; disc(g, e.x, e.y, 18 * (1 - u / 0.2)); g.fillStyle = '#ffffff'; disc(g, e.x, e.y, 10 * (1 - u / 0.2)); }
    } },
    l: { L: 2.1, x: 30, y: 78, q: 5, low: true, f: function (g, u, e) {      // 目からの光。手前から先へなぎはらい、なぞった所から火が立つ
      var T = 1.1, p = Math.min(1, u / T), W = Math.min(330, (SIDE - 10 - e.bx) / e.sc - 36 - Math.abs(e.x)), x = e.x + e.d * (36 + W * p * p * (1.6 - 0.6 * p)), i, j, v, q, h, w; glare(g, e.x, e.y, 90, '255,90,110', u < T ? 0.7 : 0);
      for (i = 0; i < 15; i++) { q = i / 14; v = (u - T * Math.sqrt(q) * (1 - 0.14 * Math.sqrt(q)) - 0.03) / 0.9; if (v <= 0 || v >= 1) continue; h = (34 + 34 * rnd(i + e.r)) * Math.sin(Math.min(1, v * 1.5) * PI * 0.5) * (1 - v * v); g.globalAlpha = 1; for (j = 0; j < h; j += 4) { w = ((1 - j / h) * 20 + 2) * (1 - 0.5 * v); g.fillStyle = heat(0.1 + j / h * 0.75 + v * 0.35); dot(g, e.x + e.d * (36 + W * q) - w / 2 + Math.sin(j * 0.16 - u * 22 + i) * 4, -j - 4, Math.round(w / 2) * 2, 4); } }
      if (u < T) { v = 3 * Math.sin(u * 70); g.globalAlpha = 0.55; g.fillStyle = '#ff2a4a'; beam(g, e.x, e.y, x, 0, 13 + v); g.globalAlpha = 1; g.fillStyle = '#ff8a9a'; beam(g, e.x, e.y, x, 0, 7 + v * 0.5); g.fillStyle = '#ffffff'; beam(g, e.x, e.y, x, 0, 3); disc(g, x, -4, 12 + v); disc(g, e.x, e.y, 9); }
    } },
    J: { s: true, L: 1.5, x: 0, y: 0, go: true, f: function (g, u, e) { var i, j, h = 78 * out(u / 0.2, 2) * (0.85 + 0.15 * Math.sin(u * 60)) * (1 - mid((u - 0.7) / 0.8)), w; for (i = -1; i < 2; i += 2) for (j = 0; j < h; j += 4) { w = (1 - j / h) * 20 + 2; g.globalAlpha = 1; g.fillStyle = heat(j / h); dot(g, i * 17 - w / 2 + Math.sin(j * 0.2 + u * 50) * 2, j - 4, Math.round(w / 2) * 2, 4); } } },      // 足の裏からの噴射
    f: { L: 0.9, x: 54, y: 64, both: true, f: function (g, u, e) { if (!e.pass) { glare(g, e.x, e.y, 300, '225,235,255', 0.95 * Math.exp(-u * 5)); return; } var r = 84 * (1 - u / 0.45); if (r > 3) { g.globalAlpha = 1; g.fillStyle = '#ffffff'; star(g, e.x, e.y, r); disc(g, e.x, e.y, r * 0.24); } } },      // カメラの光
    P: { L: 1.7, x: 0, y: 188, go: true, sc: 1.5, f: function (g, u, e) {      // とれた写真: 青い月
      var y = -e.up / e.z + 16 * (1 - out(u / 0.25, 3)), h = u < 0.12 ? 8 : 0; g.globalAlpha = 1; g.fillStyle = '#140a2c'; dot(g, -34, y - 30 + h, 68, 62 - h * 2); g.fillStyle = '#fffaf0'; dot(g, -32, y - 28 + h, 64, 58 - h * 2); if (h) return;
      g.fillStyle = '#101a4a'; dot(g, -26, y - 22, 52, 40); g.fillStyle = '#2f8cff'; ball(g, 0, y - 2, 16); g.fillStyle = '#a8dcff'; ball(g, -2, y - 4, 12); g.fillStyle = '#5ab0ff'; dot(g, -8, y - 8, 6, 4); dot(g, 2, y, 6, 4); dot(g, -4, y + 4, 4, 2); g.fillStyle = '#ffffff'; dot(g, -20, y - 16, 2); dot(g, 18, y + 8, 2); dot(g, 16, y - 18, 2); if (u < 0.6) { g.globalAlpha = 1 - u / 0.6; dot(g, -26, y - 22, 52, 40); }
    } },
    X: { s: true, L: 3, x: 26, y: 76, back: true, f: function (g, u, e) {      // 守りの壁: てのひらの先の壁と同じ六角形が、外へひらいて、大きな弧になる。(x, y) = 弧の中心、R = 弧の半径
      var H = HEX || comb(), R = 120, end = 1.3, i, j, x, y, r, a, q, v, w = 1 - mid((u - 1.95) / 0.8), n = end * out(u / 0.55, 2); glare(g, e.x + e.d * 50, e.y, 260, '60,220,255', 0.55 * w * Math.min(1, u * 6)); g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'lighter';
      for (j = -8; j <= 4; j++) for (i = 0; i < 8; i++) {
        x = (i + (j & 1) / 2) * 16; y = j * 16; r = Math.sqrt(x * x + y * y); a = Math.abs(Math.atan2(y, x)); if (r > R - 5 || (x + 90) * (x + 90) + y * y < 27800 || e.y + y > -10) continue;
        q = u - 0.05 - a * 0.36 - (r - 76) / 420; if (q <= 0) continue; v = Math.max(0, 1 - q / 0.3); g.globalAlpha = Math.max(0, w * Math.min(1, 0.62 + 0.38 * Math.sin(u * 5 - x * 0.05 - y * 0.03) + v)); g.drawImage(H, v > 0.4 && !calm ? 22 : v > 0 ? 11 : 0, 0, 11, 13, e.x + e.d * x - 11, e.y + y - 13, 22, 26);
      }
      g.globalCompositeOperation = 'source-over'; for (j = 0; j < 2; j++) { g.fillStyle = j ? '#ffffff' : '#35e4ff'; for (a = -n; a <= n; a += 0.034) { y = e.y + Math.sin(a) * R; if (y > -4) continue; r = 1 - Math.abs(a) / end; g.globalAlpha = w * (j ? 0.95 : 0.8); v = j ? 2 + 2 * r : 5 + 4 * r; dot(g, e.x + e.d * Math.cos(a) * R - v / 2, y - 2, Math.round(v / 2) * 2, 4); } }      // ふちの光
      for (i = 0; i < 3; i++) { q = (u - 0.35 - i * 0.5) / 0.9; if (q <= 0 || q >= 1) continue; r = R + 46 * out(q, 2); g.globalAlpha = 0.6 * (1 - q); g.fillStyle = '#8ff4ff'; for (a = -0.9; a <= 0.9; a += 0.05) { y = e.y + Math.sin(a) * r; if (y < -4) dot(g, e.x + e.d * Math.cos(a) * r, y, 2, 4); } }      // 外へ渡っていく波
      for (i = 0; i < 22; i++) { v = rnd(i * 3.1 + e.r); q = (u - 0.25 - v * 1.9) / 0.8; if (q <= 0 || q >= 1) continue; a = (rnd(i * 5.7 + e.r) - 0.62) * 2.2; r = R - 6 + (22 + 30 * v) * q; y = e.y + Math.sin(a) * r - 16 * q; if (y > -6) continue; g.globalAlpha = 1 - q; g.fillStyle = i % 3 ? '#37d8ff' : '#e8fdff'; v = i % 2 ? 6 : 4; dot(g, e.x + e.d * Math.cos(a) * r, y, v); }      // 壁からこぼれる、四角い光
    } },
    x: { L: 2, x: 0, y: 0, f: function (g, u, e) {      // こわれた機械の、けむりと火花の尾。通った所に残る
      for (var i = 0, t, v, p, r, x, y, n = e.A.k / 2 / e.sc; i < 26; i++) { t = i * 0.055; if (t > u || e.t + t >= e.A.e) break; v = (u - t) / 0.85; if (v >= 1) continue; p = at(e.A, e.t + t); r = rnd(i * 3.7 + e.r); x = (near(e.A, p.x, e.m) - near(e.A, e.bx, e.m)) / (e.sc * e.m); y = -(p.z + 22) / e.sc; g.globalAlpha = 0.62 * (1 - v) * Math.min(1, v * 8); g.fillStyle = i % 3 ? '#6a5a90' : '#9484b8'; disc(g, x + (r - 0.5) * 20 * v, y - 24 * v, (5 + 9 * v) * n); if (i % 2 === 0 && v < 0.6) { g.globalAlpha = 1; g.fillStyle = v < 0.2 ? '#ffffff' : v < 0.4 ? '#ffd66a' : '#ff8a3a'; dot(g, x + (r - 0.3) * 60 * v, y + 90 * v * v, v < 0.35 ? 6 : 4); } }
    } },
    k: { s: true, L: 1.7, x: 44, y: 92, f: function (g, u, e) { for (var i = 0, q; i < 5; i++) { q = (u - i * 0.12) / 1.2; if (q > 0 && q < 1) card(g, i, e.x + e.d * (12 + (96 + i * 10) * out(q, 1.5)), e.y - (74 - i * 6) * Math.sin(q * PI * 0.8) + 64 * q * q, e.d * (0.3 + q * 3.2), Math.cos(q * 9), Math.min(1, (1 - q) * 4)); } } },      // 扇から舞う花札
    K: { L: 2.9, x: 0, y: 76, back: true, f: function (g, u, e) {      // 花札が、扇の形にひらき、散っていく
      for (var i = 0, q, a, r, o; i < 9; i++) { q = u - i * 0.055; if (q <= 0) continue; a = (i - 4) * 0.36 * out(q / 0.35, 3); r = 60 + 66 * out(q / 0.3, 3); o = Math.max(0, q - 1.35 - 0.05 * i); card(g, i, Math.sin(a) * r * 1.12 + 54 * o * o * (i - 4.4), e.y - Math.cos(a) * r - 46 * o + 30 * o * o, a + o * (i - 4) * 0.7, o > 0 ? Math.cos(o * 8 + i) : q < 0.22 ? -Math.cos(q / 0.22 * PI) : 1, Math.min(1, Math.max(0, 1.25 - o) * 2.4)); }
    } },
    M: { L: 2.9, x: 34, y: 104, both: true, f: function (g, u, e) {      // てのひらから、三日月がのぼる
      var q = out(u / 1.2, 2.4), r = 5 + 41 * q, y = e.y - 74 * q + 3 * Math.sin(u * 3), a = 1 - mid((u - 2.1) / 0.8), x = e.x + e.d * 6 * q; if (!e.pass) { glare(g, x, y, r * 4, '110,180,255', 0.7 * a * Math.min(1, u * 5)); return; } g.globalAlpha = a; crescent(g, x, y, r, '#eef8ff', '#8cc8ff'); hoop(g, (u - 0.3) / 1.1, x, y, 118, 118, '#8fc4ff', 60); hoop(g, (u - 0.55) / 1.1, x, y, 88, 88, '#ffffff', 44); drift(g, Math.max(0, u - 0.5), { x: x, y: y, r: e.r }, 16, ['#bfe0ff', '#ffffff', '#7db8ff'], 2.4, 60, 50);
    } },
    w: { s: true, L: 1.1, x: 40, y: 20, low: true, f: function (g, u, e) { var i, r, q, n = 14; for (i = 0; i < n; i++) { r = rnd(e.r * 40 + i); q = u / (0.6 + 0.5 * r); if (q >= 1) continue; g.globalAlpha = 1; g.fillStyle = i % 3 ? '#4fd8ff' : '#e8fbff'; dot(g, e.x + (i / n - 0.5) * 150 * out(q, 1.6), e.y - (60 + 90 * r) * q * (1 - q) * 2.4 + 20 * q, q > 0.6 ? 2 : 4); } } },      // 小さな水しぶき
    W: { L: 1.7, x: 0, y: 0, q: 4, both: true, f: function (g, u, e) {      // 大きな水しぶき。王冠の形に上がって、雨になる
      var i, r, q, n = 15; for (i = e.pass; i < n; i += 2) { r = rnd(e.r * 40 + i); q = (i / (n - 1) - 0.5) * 2; stream(g, e.x + q * 30, e.y, q * (170 + 70 * r), (136 - 50 * Math.abs(q)) * (0.7 + 0.42 * r), u, 1.05 + 0.4 * r, 11, i % 3 ? '#2f9cff' : '#4fd8ff', '#eafcff'); }
      if (e.pass) { hoop(g, u / 0.85, e.x, e.y - 2, 170, 15, '#dff8ff', 54, 1); hoop(g, (u - 0.2) / 0.9, e.x, e.y - 2, 120, 11, '#4fd8ff', 40, 1); } else hoop(g, u / 0.85, e.x, e.y - 2, 170, 15, '#dff8ff', 54, 0);
      for (i = e.pass; i < 30; i += 2) { r = rnd(e.r * 40 + i * 1.7); q = u / (0.9 + 0.7 * r); if (q >= 1) continue; g.globalAlpha = 1; g.fillStyle = i % 3 ? i % 4 ? '#4fd8ff' : '#2f9cff' : '#f0fcff'; dot(g, e.x + (i / 29 - 0.5) * 420 * q, e.y - (150 + 190 * r) * q * (1 - q) * 2 - 4, q > 0.7 ? 2 : 4); }
    } },
    y: { s: true, L: 1.7, x: 46, y: 74, f: function (g, u, e) {      // 魚の群れ
      for (var n = 0, i, j, q, x, y, c; n < 6; n++) { q = (u - n * 0.09) / 1.2; if (q <= 0 || q >= 1) continue; x = e.x + e.d * (200 * q + (n % 3) * 8); y = e.y + (n - 2.5) * 15 * Math.min(1, q * 3) - 34 * Math.sin(q * PI) + 7 * Math.sin(q * 16 + n); g.globalAlpha = Math.min(1, q * 9, (1 - q) * 4); for (j = 0; j < 5; j++) for (i = 0; i < 8; i++) { c = FISH[j].charAt(i); if (c === '.') continue; g.fillStyle = c === 'k' ? '#0a1a3c' : c === 'w' ? '#ffffff' : n % 2 ? '#4fd8ff' : '#9af0ff'; dot(g, x + e.d * (i - 4) * 2, y + (j - 2) * 2, 2); } }
    } },
    a: { s: true, L: 1.8, x: 0, y: 50, f: function (g, u, e) { cross(g, u, e, 9, 210, 100); } },      // いやしの光
    A: { L: 2.6, x: 0, y: 0, both: true, f: function (g, u, e) {      // 大きないやし: やわらかな光の柱と、のぼる十字
      var a = Math.min(1, u * 5) * (1 - mid((u - 1.6) / 0.9)), i; if (!e.pass) { light(g, e.A.w, e.x, -60, 150, 380, 0.75 * a); light(g, e.A.w, e.x, -40, 70, 330, 0.75 * a); }
      for (i = 0; i < 3; i++) hoop(g, (u - i * 0.42) / 1.2, e.x, e.y, 150, 20, i % 2 ? '#ffffff' : '#7dffc4', 56, e.pass); if (e.pass) cross(g, u, { x: e.x, y: e.y - 60, r: e.r }, 20, 300, 190);
    } },
    B: { L: 1.5, x: 26, y: 0, q: 8, low: true, both: true, f: function (g, u, e) {      // 地をくだき、光が噴きあがる
      var i, j, v, n; if (!e.pass) { spout(g, e.x, 0, 250, 26, u, e.r, 11, [e.c, '#ffffff']); return; } v = u / 1.4; g.globalAlpha = Math.max(0, 1 - v * v); g.fillStyle = v < 0.3 ? '#ffffff' : e.c; n = 190 * out(u / 0.25, 2); for (i = -1; i < 2; i += 2) for (j = 8; j < n; j += 6) dot(g, e.x + i * j, 2 + 3 * Math.sin(j * 0.23 + e.r * 9) + (j % 18 < 6 ? 3 : 0), 6, j < n * 0.5 ? 4 : 2);      // 地面のひび
      for (i = 0; i < 11; i++) { v = u / (0.7 + 0.6 * rnd(i * 4 + e.r)); if (v >= 1) continue; g.globalAlpha = 1; g.fillStyle = i % 3 ? '#54466e' : '#8a7aac'; n = (i / 10 - 0.5) * 2.4; dot(g, e.x + Math.sin(n) * 210 * v, -Math.cos(n) * (200 + 120 * rnd(i + e.r)) * v * (1 - v) * 1.5 - 4, v > 0.7 ? 2 : 6, v > 0.7 ? 2 : 4); }      // 飛ぶ石
    } },
    G: { L: 2.3, x: 26, y: 0, q: 5, both: true, f: function (g, u, e) {      // 金の光が、二度に分けて噴きあがる
      if (!e.pass) { light(g, e.A.w, e.x, -40, 190, 330, 0.8 * Math.exp(-u * 1.2)); spout(g, e.x, 0, 330, 26, u, e.r, 13, ['#ffb02c', '#fff6d8']); spout(g, e.x, 0, 250, 18, Math.max(0, u - 0.4), e.r + 5, 15, ['#ff8a2c', '#ffe08a']); }
      hoop(g, u / 1, e.x, e.y, 230, 20, '#ffd86a', 70, e.pass); if (e.pass) drift(g, u, { x: e.x, y: -70, r: e.r }, 26, ['#ffe9a0', '#ffc83c', '#ffffff'], 2.3, 0, 130);
    } },
    R: { L: 2.6, x: 0, y: 96, back: true, f: function (g, u, e) {      // 帝王の後光: 金の光のすじが、ひらいて、ゆっくり回る
      var a = Math.min(1, u * 5) * (1 - mid((u - 1.5) / 1.1)), l = 330 * out(u / 0.5, 3), i, an, w, G = g.createRadialGradient(e.x, e.y, 0, e.x, e.y, 330); G.addColorStop(0, 'rgba(255,220,130,.62)'); G.addColorStop(0.35, 'rgba(255,165,64,.34)'); G.addColorStop(1, 'rgba(255,70,50,0)');
      glare(g, e.x, e.y, 210, '255,120,50', 0.4 * a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (calm ? 0.5 : 1); g.fillStyle = G; g.beginPath(); for (i = 0; i < 18; i++) { an = i * PI / 9 + u * 0.09; w = (i % 2 ? 0.032 : 0.07) * (1 + 0.25 * Math.sin(u * 5 + i * 2.4)); g.moveTo(e.x, e.y); g.lineTo(e.x + Math.cos(an - w) * l, e.y + Math.sin(an - w) * l); g.lineTo(e.x + Math.cos(an + w) * l, e.y + Math.sin(an + w) * l); g.closePath(); } g.fill(); g.globalCompositeOperation = 'source-over';
      hoop(g, u / 0.7, e.x, e.y, 200, 200, '#fff0b8', 90); drift(g, u, { x: e.x, y: e.y + 30, r: e.r }, 34, ['#ffe9a0', '#ff6a4a', '#ffc83c'], 2.6, 0, 150);
    } },
    z: { s: true, L: 0.7, x: 0, y: 84, f: function (g, u, e) {      // 火花
      var i, j, x, y, n = Math.floor(u * 14); for (i = 0; i < 4; i++) { if (rnd(i * 3.1 + n + e.r) < 0.35) continue; x = e.x + (rnd(i * 7 + e.r) - 0.5) * 90; y = e.y + (rnd(i * 5 + e.r) - 0.5) * 110; for (j = 0; j < 9; j++) { x += (rnd(i * 13 + j + n) - 0.5) * 22; y += (rnd(i * 17 + j * 2 + n) - 0.4) * 14; g.globalAlpha = 1; g.fillStyle = j % 3 ? '#ffe27a' : '#ffffff'; dot(g, x, y, j < 4 ? 4 : 2); } }
    } },
    b: { L: 2.4, x: 0, y: 70, q: 10, f: function (g, u, e) { var i, v, o = e.A.star; glare(g, e.x, e.y, o ? 330 : 190, '255,150,60', (o ? 0.8 : 0.6) * Math.exp(-u * 3.2)); for (i = 0; i < 9; i++) { v = (u - 0.1 - i * 0.05) / 2; if (v <= 0 || v >= 1) continue; o = rnd(i * 3 + e.r); g.globalAlpha = 0.6 * (1 - v); g.fillStyle = i % 2 ? '#4a3a6a' : '#2a1c44'; disc(g, e.x + (o - 0.5) * 170 * out(v * 1.6, 2), e.y + 40 - 120 * o - 70 * v, (16 + 18 * o) * (1 - v * 0.5)); } for (i = 0; i < 5; i++) { v = u - i * 0.13; if (v < 0) continue; o = { x: e.x + (i ? (rnd(i * 9 + e.r) - 0.5) * 110 : 0), y: e.y + (i ? (rnd(i * 5 + e.r) - 0.5) * 110 : 0), c: i % 2 ? '#ff5a3c' : '#ffc83c', r: rnd(i + e.r) }; burst(g, v, o, i ? 1.1 : 2.4); } hoop(g, u / 0.7, e.x, e.y, 190, 150, '#ffd9a0', 60); } },      // こわれる
    p: { s: true, L: 2.6, x: 0, y: 70, f: function (g, u, e) { drift(g, u, e, 26, [e.c, '#ffd8ec', '#ff6aa8'], 2.6, 130, 40); } },      // 花びら
    m: { s: true, L: 2, x: 0, y: 60, f: function (g, u, e) { drift(g, u, e, 18, [e.c, '#ffffff', e.c], 2, 20, 90); } },      // 消えるときの光のつぶ
    o: { L: 1.9, x: 0, y: 0, q: 10, f: function (g, u, e) { var j, i, r, a, q, n; for (j = 0; j < 4; j++) { q = (u - j * 0.2) / 0.9; if (q <= 0 || q >= 1) continue; r = 30 + 270 * out(q, 1.6); g.globalAlpha = 0.9 * (1 - q); g.fillStyle = j % 2 ? '#ffffff' : '#ff7ae0'; n = Math.ceil(0.76 * r / 6); for (i = -n; i <= n; i++) { a = i * 6 / r; dot(g, e.x + e.d * Math.cos(a) * r, e.y + Math.sin(a) * r - 10 * q, q > 0.6 ? 2 : 4, 6); } } } },      // ほえ声
    O: { L: 2.8, x: 0, y: 150, q: 13, both: true, f: function (g, u, e) { var j; if (!e.pass) { glare(g, e.x, e.y, 380, '255,60,190', 0.7 * Math.min(1, u * 5) * (1 - mid((u - 1.5) / 0.9))); return; } for (j = 0; j < 7; j++) hoop(g, (u - j * 0.24) / 1.15, e.x, e.y, 350, 270, j % 2 ? '#ffffff' : '#ff7ae0', 78); } },      // 正面へのほえ声
    Z: { L: 2.5, x: 0, y: 0, loom: true }, L: { L: 2.5, x: 0, y: 0, loom: true, lone: true }      // 決め技の光が城壁を照らし、その人の大きな影が立ちあがる（loom）。L = 光だけ
  };
  // 技の光の、のばし方（表の L と、中の動きの両方にかける）。体の動きに合わせて、ゆっくりにした分。小さな当たりは歯切れよく短いまま、大きな光ほど長く残す
  var LONG = { h: 1.15, H: 1.2, j: 1.1, f: 1.2, i: 1.2, z: 1.2, O: 1.2, v: 1.2, B: 1.2, s: 1.5, J: 1.5, l: 1.35, y: 1.4, P: 1.4, r: 1.4, M: 1.4, A: 1.35, K: 1.35, R: 1.35, G: 1.3, W: 1.3, k: 1.3, a: 1.3, p: 1.3, m: 1.3, b: 1.35, Z: 1.35, L: 1.35, X: 1, x: 1 };
  Object.keys(SIGN).forEach(function (c) { FX[c] = { L: 1.3, x: 0, y: 0, go: true, sc: 1.5, f: function (g, u, e) { sign(g, u, e, SIGN[c], c === '！' ? '#e0204a' : c === '♥' ? '#ff4f8a' : c === '♪' ? '#1c8ad8' : '#3a2a5c'); } }; });
  Object.keys(FX).forEach(function (c) { var F = FX[c]; F.n = LONG[c] || 1.25; F.L *= F.n; });

  // ---------------------------------------------------------------- 舞台の明かり: その人の色の光が、いつも一人だけを照らし、拍に合わせて息をする
  var LIT = {};
  function rgb(c) { return LIT[c] || (LIT[c] = [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }).join(',')); }
  function light(g, w, x, y, rx, ry, a) {
    var A = art[w], q, r; if (!A || a < 0.01) return; if (calm) a *= 0.75;
    if (!A.halo) { A.halo = mk(128, 128); q = A.halo.getContext('2d'); r = q.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [0.22, 0.62], [0.5, 0.24], [0.76, 0.06], [1, 0]].forEach(function (s) { r.addColorStop(s[0], 'rgba(' + rgb(WHO[w].c) + ',' + s[1] + ')'); }); q.fillStyle = r; q.fillRect(0, 0, 128, 128); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.imageSmoothingEnabled = true; g.drawImage(A.halo, x - rx, y - ry, rx * 2, ry * 2); g.globalCompositeOperation = 'source-over';
  }
  function lamp(g, A, q, e, s, k) { var b = Math.exp(-(s - Math.floor(s)) * 3), h = Math.max(0, 1 - q.z / 300); m0(g); k *= Math.min(1.5, A.k / 3); light(g, A.w, q.x, q.y - 112 * k, 250 * k, 230 * k, (0.17 + 0.08 * b) * e); light(g, A.w, q.x, A.y - 1, (190 + 24 * b) * k, 24 * k, (0.6 + 0.3 * b) * e * h); }
  function shades(w, A) {      // 影になるコマを、暗い色にぬって並べておく
    var L = {}, x = 0, h = 0, c, g; looms.forEach(function (e) { if (e.A.w !== w || e.lone) return; var t, q; if (e.pose) { for (t = e.pose[0]; t <= e.pose[1]; t++) L[t] = 1; return; } for (t = 0.01; t < e.L; t += 0.04) { q = at(e.A, e.t + t); if (q) L[q.f] = 1; } });
    Object.keys(L).forEach(function (n) { var f = A.f[n]; if (!f) { delete L[n]; return; } L[n] = x + 2; x += f[2] + 4; h = Math.max(h, f[3] + 4); }); if (!x) return null;
    c = mk(x, h); g = c.getContext('2d'); Object.keys(L).forEach(function (n) { var f = A.f[n]; g.drawImage(A.img, f[0], f[1], f[2], f[3], L[n], 2, f[2], f[3]); }); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#060216'; g.fillRect(0, 0, x, h); return { img: c, x: L };
  }
  function loom(g, e, t, k) {      // 決め技の光が城壁を照らし、大きな影が立ちあがる（題の二つの月の影と、同じ見せ方）。影は、その人の前のほうへずらす。本人は明るい壁の前に立ち、技の光は暗い影の上で光る
    var A = art[e.A.w], S = A && A.dark, q = at(e.A, Math.min(e.t + t, e.A.e - 0.001)), u = t / e.n, n, f, a, z, x, y, P = e.pose; if (!A || !q) return; m0(g); a = Math.max(Math.exp(-u * 3.2), 0.62 * (1 - mid((u - 0.4) / 1.9)));
    x = e.lone ? e.bx : e.A.wall || Math.max(1330, Math.min(1470, e.bx + e.d * 140)); y = e.by; if (!e.A.lane && !e.A.behind) { a *= 0.42; y += 90; } light(g, e.A.w, x, y - 200 * k, 720 * k, 540 * k, a); light(g, e.A.w, x, y - 130 * k, 430 * k, 340 * k, 0.66 * a); if (e.lone || !S) return;
    n = P ? P[0] + Math.min(P[1] - P[0], Math.floor(u / 0.5 * (P[1] - P[0] + 1))) : q.f; f = A.f[n]; if (!f || S.x[n] === undefined) return; z = e.A.k * k * (e.A.k > 4 ? 1.4 + 0.1 * u : e.A.k > 3 ? 1.6 + 0.16 * u : 2 + 0.2 * u); a = 0.86 * Math.min(1, u * (calm ? 4 : 14)) * (1 - mid((u - 0.8) / 1.4));      // 動きを少なくする設定でも、影の濃さは変えない（ゆっくり現れるだけ）
    g.save(); g.beginPath(); g.rect(986, 200, 940, 822); g.clip(); g.translate(Math.round(x), Math.round(y + 40 * k)); g.scale(e.d * z, z); g.imageSmoothingEnabled = true; g.globalAlpha = a; g.drawImage(S.img, S.x[n] - 1, 1, f[2] + 2, f[3] + 2, -f[4] - 1, -f[5] - 1, f[2] + 2, f[3] + 2); g.restore();
  }
  function motes(g, A, s, k) {      // 通った所に、その人の色の光のつぶが舞い上がる
    var i, b = Math.floor(s * 3), t, u, q, r; m0(g); for (i = 0; i < 9; i++) { t = (b - i) / 3; u = (s - t) / 3; if (t < A.t || u <= 0 || u >= 1) continue; q = at(A, t); if (!q || q.a < 0.5 || (A.lane && (q.x < L0 + 20 || q.x > SIDE))) continue; r = rnd(t * 5.3 + A.t); g.globalAlpha = Math.sin(u * PI) * 0.95; g.fillStyle = i % 3 ? WHO[A.w].c : '#ffffff'; t = A.k * k * (r > 0.6 ? 2 : 1); g.fillRect(Math.round(q.x + ((r - 0.5) * 190 + 16 * Math.sin(u * 6 + r * 9)) * k), Math.round(A.y - (12 + 190 * u * (0.5 + r)) * k), t, t); }
  }
  function wind(g, s) {      // 左の紅い月で、龍がほえ、翼で打った風が、城壁まで吹いてくる
    var w = R.MoonDragon ? Math.min(1.3, R.MoonDragon.gust(s + MOON - 0.5)) : 0, i, q, r, x, y, l; w = (w - 0.45) * (calm ? 0.5 : 1); if (w <= 0.02) return; m0(g);
    for (i = 0; i < 22; i++) { r = rnd(i * 3.7); q = s * (0.55 + 0.5 * r) + rnd(i * 9.1); y = Math.floor(q); q -= y; x = 960 + 960 * q; y = 640 + 370 * rnd(i * 5.3 + y * 1.9) - 26 * Math.sin(q * 3 + i); if (i < 13) { l = Math.round((36 + 130 * r) * Math.min(1, w + 0.3)); g.globalAlpha = Math.min(0.5, 0.55 * w) * Math.sin(q * PI); g.fillStyle = i % 4 ? '#d8ccff' : '#ff9ac0'; g.fillRect(Math.round(x), Math.round(y), l, 3); } else { g.globalAlpha = Math.min(1, 1.6 * w) * Math.sin(q * PI); g.fillStyle = i % 2 ? '#ff5a7c' : '#ffb0c8'; if (Math.sin(q * 21 + i) > 0) g.fillRect(Math.round(x), Math.round(y), 9, 3); else g.fillRect(Math.round(x) + 3, Math.round(y) - 1, 3, 6); } }
  }

  // ---------------------------------------------------------------- 切り抜き方 z: 0 切り抜かない / 1 城壁の後ろ / 2 城壁の上（四角）/ 3 城壁の上（見張り台の形どおり）。
  //   多角形で切り抜くと、その中に描く点の一つずつが重くなる（ユーザーの PC の Intel の GPU で、500 点が 10 ミリ秒。四角で切り抜けば、ほぼ 0）。だから 3 は、右のはしに届く人の絵だけに使う。点をたくさん打つ光やほこりは、いつも四角（2）で切り抜く
  function cut(g, z0, z) {
    if (z0 === z) return z; if (z0) g.restore(); if (!z) return z; g.save(); g.__m = g.__n; m0(g); g.beginPath();
    if (z === 2) g.rect(EDGE[0][0], EDGE[0][1], SIDE + 5 - EDGE[0][0], 1021 - EDGE[0][1]); else (z === 1 ? BEHIND : EDGE).forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); g.clip(); return z;
  }
  function wide(o, k) {      // その人の絵が、右へどこまで届くか（光・影・足もとのほこり・残像もこみ）
    var q = o.q, f = o.F, w = f ? (Math.max(f[4], f[2] - f[4]) + GP) * o.A.k * k : 0; return q.x + Math.max(w, (q.run ? 72 : 37) * o.A.k * k) + (q.g ? Math.abs(q.v) * 0.17 : 0);
  }
  // ---------------------------------------------------------------- 舞台の人と、技で出る物をならべる
  function stage(g, s, k) {
    var L = [], N = [], i, o, A, q, j, e, z = 0, r, c;
    for (i = 0; i < ACT.length; i++) {      // いま舞台にいる人と、その様子
      A = ACT[i]; if (s < A.t || s >= A.e) continue; q = at(A, s); if (!q || q.a <= 0) continue; if (k !== 1) { q.z *= k; q.y = A.y - q.z; q.x = near(A, q.x, k); }
      e = q.a * (A.edge ? mid((q.x - L0) / (L1 - L0)) : 1); if (e <= 0.02) continue; o = { A: A, q: q, e: e, S: art[A.w] }; o.F = o.S && o.S.f[q.f]; L.push(o); if (o.F && e < 0.968) { o.dots = o; N.push(o); }
    }
    sieve(N); L.forEach(function (o) { if (o.A.star) lamp(g, o.A, o.q, o.e, s, k); });
    for (i = 0; i < L.length; i++) {
      o = L[i]; A = o.A; q = o.q; e = o.e; c = A.k * k; z = cut(g, z, A.behind ? 1 : !A.lane ? 0 : wide(o, k) > SIDE ? 3 : 2);
      if (A.w === 'dragon') { gloom(g, q, e, c); put(g, A.w, q.f, Math.round(q.x), Math.round(q.y), -q.d, e, c, false, o.dots); continue; }
      if (q.z < 60 && A.star) { m0(g); g.globalAlpha = 0.5 * e * (1 - q.z / 60); g.fillStyle = '#05020d'; r = (A.w === 'guard' ? 26 : 16) * c; g.fillRect(Math.round(q.x - r), A.y - 3, Math.round(r * 2), 9); g.fillRect(Math.round(q.x - r + 4 * c), A.y - 6, Math.round(r * 2 - 8 * c), 15); }
      if (q.run) { m0(g); g.translate(Math.round(q.x), A.y); g.scale(c / 2, c / 2); g.fillStyle = '#b8a8d8'; for (j = 0; j < 3; j++) { r = q.run - q.run % (38 * A.k) - j * 38 * A.k; r = (q.run - r) / (38 * A.k); if (r < 1.7 && q.run >= r * 38 * A.k) { g.globalAlpha = 0.5 * e * (1 - r / 1.7); disc(g, -q.d * (18 + r * 70), -4 - r * 5, 5.4 - r * 2.4); } } }      // 走る足もとの、小さなほこり
      if (q.g) for (j = 3; j > 0; j--) put(g, A.w, q.f, Math.round(q.x - q.v * 0.05 * j), Math.round(q.y), q.d, e * (0.44 - 0.11 * j) * Math.min(1, (A.e - s) * 4), c, true);
      put(g, A.w, q.f, Math.round(q.x), Math.round(q.y), q.d, e, c, false, o.dots);
    }
    cut(g, z, 0); L.forEach(function (o) { if (o.A.star && !o.A.behind) motes(g, o.A, s, k); });
  }
  function gloom(g, q, e, k) {      // 玉龍の後ろの、暗い気
    m0(g); var gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, 'rgba(10,0,26,.88)'); gr.addColorStop(0.55, 'rgba(18,0,40,.62)'); gr.addColorStop(1, 'rgba(18,0,40,0)'); g.globalAlpha = e; g.translate(q.x + q.d * 14 * k, q.y - 52 * k); g.scale(150 * k, 74 * k); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2);
  }

  // ---------------------------------------------------------------- 描く
  var base = 0, early = 0, last = -1;      // base = 舞台の始まりを、筋書きの何拍めにするか。early = 舞台を何拍早く始めるか（月の影との合わせ方を、くずさないため）
  function near(A, x, k) { if (!A.hub || k === 1) return x; var d = x - A.hub; return x - Math.max(-200, Math.min(200, d)) * (1 - k); }      // 小さい舞台では、hub から 200 までの間だけ、大きさに合わせて寄せる（遠くへ飛び去る先は、そのまま）
  function past(e, q, s) { var u = q - e.t; if (u < 0) u += LEN; return u < e.L && u <= s ? u : -1; }      // 合図から何拍すぎたか。終わったか、舞台が始まる前の物なら -1
  function effects(g, q, s, k, pass) {      // pass: 0 = 役者の後ろ、1 = 前
    var i, e, u, z = 0, p, x, y; for (i = 0; i < cues.length; i++) {
      e = cues[i]; if (e.both ? false : (e.back ? 0 : 1) !== pass) continue; u = past(e, q, s); if (u < 0) continue; x = e.bx; y = e.by; if (e.go) { p = at(e.A, Math.min(q, e.A.e - 0.001)); if (p && q >= e.t) { x = p.x; y = e.A.y - p.z * k; } } x = near(e.A, x, k);
      z = cut(g, z, e.low && e.A.lane ? 2 : 0); m0(g); g.translate(Math.round(x), Math.round(y)); g.scale(e.sc * k, e.sc * k); e.pass = e.both ? pass : undefined; e.m = k; e.f(g, u / e.n, e);
    } cut(g, z, 0);
  }
  function draw(g, s, k) {
    var i, u, y = 0, q, moon = s; if (!CAST) return; s += early; g.save(); g.__m = g.getTransform(); q = s < 0 ? -1 : (s + base) % LEN; if (s >= 0) last = q;
    if (!calm && s >= 0) for (i = 0; i < quakes.length; i++) { u = q - quakes[i][0]; if (u >= 0 && u < 1.4 && u <= s) y += quakes[i][1] * Math.exp(-u * 4) * Math.sin(u * 46); }
    if (y) { g.translate(0, Math.round(y)); g.__m = g.getTransform(); } g.__n = g.__m;
    if (s >= 0) { looms.forEach(function (e) { var u = past(e, q, s); if (u >= 0) loom(g, e, u, k); }); effects(g, q, s, k, 0); stage(g, q, k); effects(g, q, s, k, 1); }
    wind(g, moon); g.restore(); g.globalAlpha = 1;
  }
  function enter(first) {      // ほかの画面から戻ったら、前に見た人たちの、つぎの人から（いつも紅から始まると、うしろの人に会えない）。玉龍と月の龍が同時にほえるのは、舞台と月の影の拍のずれが、いつも同じだから。だから始めてよいのは、月の影の一まわり（ROUND）の頭と、出番の頭が、4 拍とずれない所だけ（1・6・9・14・17・22 人め）。ずれている分は、舞台のほうを早く始める
    var m = 0, t = 0; if (!first && last >= 0) for (m = Math.floor(last / ROUND) * ROUND; ;) { m = (m + ROUND) % LEN; t = TURN.filter(function (q) { return q <= m; }).pop(); if (m - t <= 4) break; }
    base = t; early = m - t; last = -1; todo.sort(soon);
  }
  build();
  R.Play = { LEN: LEN, MOON: MOON, draw: draw, load: load, free: free, calm: function (v) { calm = v; }, enter: enter, WHO: WHO, SHOW: SHOW, uses: uses, at: at, all: function () { return ACT; }, cues: function () { return cues.concat(looms); }, art: function (a) { if (a) art = a; return art; }, from: function (v) { if (v !== undefined) { base = v; early = 0; } return base; }, early: function () { return early; } };      // WHO より後ろは確認用
})();
