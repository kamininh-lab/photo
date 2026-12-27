// 題の画面の右下、城壁の上の、ドット絵の小さな劇（2026-12-28。ユーザーの要望「右下のドット絵は主人公二人のモーションのみなので、これに今まで作成して導入できそうなキャラのドット絵をすべて出演させてほしい」）。
//   見る人に感じてほしいこと = こんなに大勢が、この世界で生きている。敵も味方も、一枚の写真の中だけは、いっしょ。
//   題の曲の拍（1 拍 = 0.625 秒）で動き、96 拍（1 分）で一まわりする。月の影（67_title_dragon.js、32 拍で一まわり）と同じ時計なので、月の龍がほえると、ここにも風が吹く。
//   絵は 07_title_cast.js（tools/make_title_cast.py が、キャラごとの 96 コマのシートから、ここで使うコマだけを集めた物）と、本編のドット絵（R.SPR・REBELL_DRAGON）。
//   題の画面だけの、お祭りの場面（集合写真など）で、物語の中の出来事ではない。名前は出さない（四角・蒼木卿は兜のまま）。
//   R.Play.draw(g, s) … s = 劇が始まってからの拍。R.Play.load() … 絵の用意を一人ぶん進める（全員がそろったら true）。R.Play.free() … 手ばなす
(function () {
  'use strict';
  var R = window.REBELL, PI = Math.PI, K = 2, LEN = 96, SHOT = 86, WIND = 92.4, MOON = 16;      // K = シートの 1 ドット → 画面の何ドットか。SHOT = 写真をとる拍、WIND = 月の龍がほえて風が来る拍、MOON = 劇の 0 拍のときの、月の影の拍
  // 立つ高さ: 0 城壁の上 / 1 そのすぐ手前 / 2 門の屋根 / 3 右の見張り台。数字が 100 より大きければ、その高さそのもの
  var FLOOR = [984, 1012, 721, 864], L0 = 996, L1 = 1050;
  // 城壁の上で、見える所（右のはしは、手前へ張り出した見張り台の形。SIDE = そのいちばん左）と、城壁より後ろにいる物（玉龍）が見える所
  var EDGE = [[940, 480], [1776, 480], [1776, 825], [1770, 861], [1747, 911], [1755, 936], [1749, 952], [1764, 967], [1764, 1021], [940, 1021]], SIDE = 1747;
  var BEHIND = [[900, 480], [1776, 480], [1776, 976], [1420, 986], [1418, 966], [1346, 966], [1341, 974], [1056, 984], [1054, 978], [996, 978], [990, 1000], [900, 1000]];
  var calm = false;
  function mid(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function out(t, p) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - Math.pow(1 - t, p || 3); }
  function rnd(q) { q = Math.sin(q * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // ---------------------------------------------------------------- 役者: c = まわりの光の色。i 待つ・w 歩く・r 走る（シートのコマの番号）
  var WHO = {
    kurenai: { c: '#ff4fb0' }, aoi: { c: '#37e6ff' }, rui: { c: '#8fb4ff', w: '4-7', r: '8-11' }, tamarin: { c: '#7dff7a', i: '0-3' }, beasts: { c: '#5aa0ff' }, hinata: { c: '#3ff0d0' }, himari: { c: '#ff8ac8' }, leona: { c: '#8a9cff' },
    idachi: { c: '#3aa8ff' }, saki: { c: '#4fd8ff' }, mako: { c: '#6affc0' }, honoka: { c: '#ffb45a' }, chizuru: { c: '#ffb060' }, kinji: { c: '#ff5a78' }, sannomiya: { c: '#5ab4ff', i: '0,1,0,1' }, kurose: { c: '#a878ff' },
    teio: { c: '#ff3a4a', w: '12-15', r: '19,20,19,20' }, shikaku: { c: '#a35aff', i: '36,68,36,69', w: '40-43', r: '65-67,66' }, aoki: { c: '#ff3a90', i: '36,64,36,64', w: '40-43', r: '40-43' }, kado: { c: '#d06aff', w: '4-7', r: '8-11' }, noma: { c: '#ff4a7a' },
    knight: { c: '#9a50ff' }, kknight: { c: '#ffb43a' }, robot: { c: '#ff5a64', i: '0', w: '0-5', r: '0-5' }, guard: { c: '#5a8cff', i: '0', w: '0-5', r: '0-5' }, drone: { c: '#48e0ff', i: '0,1,0,1' }, dragon: { c: '#e03cff', i: '0-3', w: '4-7' }
  };
  // まだ出さない人。筋書きには書いてあるが、劇にも、ページの絵にも入れない。赤髪の近侍 = 2026-12-23 のユーザーの指示「このキャラクターは脱出ゲームにまだ出さないように」（帝王のそばに立たせると、だれなのかが題で分かってしまう）。
  //   出すと決まったら、ここから消して、tools/make_title_cast.py と build.py を流す
  var LATER = ['kinji'];
  function list(s) { var o = []; s.split(',').forEach(function (q) { var m = q.split('-'), a = +m[0], b = m[1] === undefined ? a : +m[1]; for (; a <= b; a++) o.push(a); }); return o; }
  Object.keys(WHO).forEach(function (k) { var w = WHO[k]; w.I = list(w.i || '0,1,0,3'); w.W = list(w.w || '8-11'); w.R = list(w.r || '12-15'); });

  // ---------------------------------------------------------------- 筋書き。1 行 = 一人: [だれ, 立つ高さ, 出てくる拍, そのときの x, 動き, { k: 大きさ, behind: 城壁の後ろ }]
  //   動き = 空白で区切った一歩ずつ: [L/R 向き] 動き [xくり返し] [@行き先の x] [^跳ぶ高さ] [_浮く高さ] [|落ちてくる高さ] [~0 消える / ~1 現れる] [*残像] [!合図 …] /拍の長さ
  //     動きの字: r 走る・w 歩く・i 待つ・72-75 シートのコマ（長さの中で等分）
  //     合図: !字[何枚目のコマで（9 = 終わり）][:前へ[,上へ]]。字の意味は FX の表。例 !h2:46,60 = 3 枚目のコマになったとき、前へ 46・上へ 60 の所に、当たりの光
  var ACT = [
    // 1 大行進（-2〜9.5 拍）: 月の龍がほえた風の中を、二人を先頭に、仲間が駆けぬける。そのあとを、帝国が追う
    ['kurenai', 1, -2, 985, 'r@1800/2.9'], ['aoi', 0, -1.6, 985, 'r@1800/2.9'], ['hinata', 1, -1.1, 985, 'r@1800/2.9'], ['idachi', 0, -0.7, 985, 'r@1800/2.9'], ['saki', 1, -0.2, 985, 'r@1800/2.9'], ['himari', 0, 0.2, 985, 'r@1800/2.9'],
    ['mako', 1, 0.7, 985, 'r@1800/2.9'], ['leona', 0, 1.1, 985, 'r@1800/2.9'], ['chizuru', 1, 1.6, 985, 'r@1800/2.9'], ['tamarin', 0, 2, 985, 'r_16@1800/2.9'], ['rui', 1, 2.4, 985, '12-15x2_24@1800/3.2'], ['honoka', 0, 2.9, 985, 'r@1400/1.5 72-75!！1!d2@1480/0.8 r@1800/1.1'],
    ['sannomiya', 886, 1.2, 960, 'i@1960/3.9'], ['drone', 887, 1.2, 960, 'i_-18/0.01 i@1960/3.89'],
    ['kurose', 0, 3.7, 985, 'r@1500/1.8 L28,29!d@1520/0.4 L68-71!h2:62@1500/0.8 L76-79!h2:56/0.8 R12-15@1800/1.1'],
    ['knight', 1, 4.3, 985, 'r@1430/1.6 52-55!d9@1330^40/0.8 55~0!m/0.5'], ['knight', 0, 5, 985, 'r@1420/1.5 48-51/0.6 r@1800/1.3'], ['robot', 1, 5.1, 985, 'w@1800/3'], ['shikaku', 0, 5.6, 985, '64/0.2 65,66,67,66,65,67,66,67*@1800/2.2'], ['kado', 1, 5.9, 985, 'r@1800/2.9'], ['noma', 0, 6.2, 985, 'r@1800/2.9'],
    ['robot', 1, 6.5, 985, 'w@1800/3'], ['knight', 0, 6.8, 985, 'r@1800/2.8'], ['aoki', 1, 6.9, 985, 'w@1800/3'],
    ['teio', 2, 3.4, 1207, 'R40~1/0.6 40-43/1 43/1.4 36-39/1.6 39~0/0.6'], ['kinji', 2, 3.8, 1300, 'L0~1/0.6 48-51/1.6 0,1/1.4 1~0/0.6'],
    // 2 紅蒼交錯（9.2〜22.6 拍）: 騎士をけちらす → 空から機兵 → 二人が入れちがいに斬りぬける → 静けさ → 小節の頭（20 拍）で、背中の後ろの爆発
    ['kurenai', 0, 9.2, 985, 'r@1270/1.3 72-75!h2:64/1 76-79@1300!H2:64/1 28,29!d@1250/0.5 4-7/1 32,33/0.5 4-7/1 88-91@1340^90!h2:50,40/1 20-23!d1@1285/0.5 80-83!g/1 84-87*@1570/0.4 21/1.6 92-95/1.4 r@1800/1'],
    ['aoi', 0, 9.6, 1800, 'r@1590/0.9 72-75!h2:64/1 76-79@1560!H2:64/1 L28,29!d@1610/0.5 L4-7/1 L32,33/0.5 L4-7/1 L88-91@1510^90!h2:50,40/1 L20-23!d1@1560/0.5 L80-83!g/1 L84-87*@1275/0.4 L21/1.6 L92-95/1.4 r@985/1.1'],
    ['knight', 0, 8.3, 985, 'r@1360/1.5 L4,5/0.5 L64,65/0.7 L48,49@1368/1 L52-55!d9@1440^40/0.8 55~0!m/0.5'], ['knight', 0, 8.7, 985, 'r@1490/1.6 64,65/0.7 48,49@1482/1 52-55!d9@1405^40/0.8 55~0!m/0.5'],
    ['guard', 0, 13.3, 1420, 'L0|340!q9!D9!g9/0.7 L0-5/0.8 L11-15!q3!D3:80/1.1 L16@1426/1.1 L6,7/1 L16,16,16,16,16,16,16,16!x1/2 L16~0!b0/0.25'],
    // 3 こぶしの二人（21.8〜30.6 拍）
    ['idachi', 0, 21.8, 985, 'r@1150/1 56-59@1180/0.8 80-83!g/0.9 84-87*@1330/0.5 87!H/0.5 L40,41!d@1290/0.5 R68-71@1310!h2/1 88-91/1 92-95!♪1/1 r@1800/1.6'],
    ['hinata', 0, 22, 1800, 'r@1500/1 56-59/0.9 80,81/0.6 82,83/0.5 83/0.6 84-87/0.8 88-91x2/1.3 76-79!♪1/1.3 r@985/1.6'],
    // 4 海と、いやし（29.4〜39 拍）
    ['saki', 0, 29.4, 985, 'w@1100/1.5 92-95!w1!w3/1.5 95/0.5 80-83/1.1 84-87/1.1 56-59/1.3 59!♥/0.6 r@1800/2'],
    ['mako', 0, 29.6, 1800, 'r@1400/1.4 R64-67/0.9 68-71!a/1 88-91!a1/1.3 90,91x2/1.1 92-95/1.3 95/0.4 r@1800/1.2'],
    ['leona', 0, 30, 1800, 'L8-11@1630/1.3 L56-59/1.2 80-83!g/1 84-87/1.1 87/0.4 88-91/1 60-63!！1/1.1 R12-15@1800/0.8'],
    // 5 道案内と、たまりん（37.2〜46 拍）
    ['honoka', 0, 37.2, 985, 'r@1240/1.4 72-75!！1!d2@1310/1 57-59/0.6 R24-27/1 L40-43/1.2 R44-47@1480/1.2 88-91/1.4 91/0.4 r@1800/1.4'],
    ['tamarin', 0, 38.4, 985, 'w@1130/1.5 64-67/1 68-71/1 72-75/1 76-79/1 79/0.8 36-39!♪/1 w@1000~0/1.2'],
    ['beasts', 930, 40.7, 1160, '0-3@1330^90/1.4 3@1390~0/0.4'], ['beasts', 0, 41.6, 1200, '4-7x3@1810/2.2'], ['beasts', 0, 43.2, 1080, 'L12~1/0.4 R12-15/1 15/0.6 15~0/0.6'],
    ['himari', 0, 38, 1800, 'w@1650/1.4 L56-59/1.2 59/0.4 58,59/0.6 58,59/0.6 60-63/1.2 L24-27@1560/0.6 L56-59/0.8 R12-15@1800/1.2'],
    ['sannomiya', 3, 37.6, 1846, 'L0~1/0.6 i/7 0~0/0.6'], ['drone', 770, 37.8, 1960, 'i@1806/1.2 i_-16@1700/2 Li_10@1760/2 i@1960/1.6'],
    // 6 花札と、月（45〜55 拍）: 静かな場面
    ['chizuru', 0, 45, 985, 'w@1170/2 60-63/1 64-67/1 68-71/1 76-79x2!p/2.4 28-31/1.2 w@1000/1.4'],
    ['rui', 0, 46.2, 1560, 'L12~1_26/1 12-15x2_30/1.6 56-59x2_18!w1!w5/1.8 64-67_10/1 68-71_6/1.4 71/0.4 60-63_40!p/1.4 63_70~0!p/0.6'],
    // 7 帝国の貴族（53.6〜62 拍）
    ['noma', 0, 53.6, 985, 'w@1160/1.3 36-39/0.7 38,39x3/1 72-75!d3@1220/0.9 76-79/1 81-83/0.8 r@1800/1.7'],
    ['shikaku', 0, 54.6, 1800, 'L64-67*@1590/0.7 72-75/0.9 68-71/0.9 76-79_24/0.9 79_30/0.7 76_0/0.4 64-67*@1800/0.9'],
    ['kado', 0, 55.6, 1800, 'L8-11@1440/1.1 44-47*@1330/0.6 48-51/0.9 52-55/0.9 72-75/1 75/0.3 77-79!p/1 79~0!p/0.4'],
    // 9 帝王（59.8〜71 拍）: 月の龍がほえ（60.3〜63.4）、月から飛び出し（64〜68.2）、城に降りて、もう一度ほえる（68 拍 = 小節の頭）。金の騎士だけは、ひざをつかずに去る
    ['teio', 2, 59.8, 1207, 'R4~1/0.7 0-3/0.9 28-31/1.1 31/0.9 84-87/1.2 87/0.6 88-91/1.3 91/0.7 80-83/1 92-95/1.2 95/1.4 95~0/0.5'],
    ['kinji', 2, 60.6, 1300, 'L0~1/0.7 0-3/1.2 28-31/1.3 0,1/1 R24,25/0.6 R52-55/1.3 55/3.2 55~0/0.5'],
    ['dragon', 1036, 66.6, 1357, 'L0-3~1/1 L8,9/0.4 L10,11x4!o0:300,190/1.7 L12/0.4 L0-3~0!m/0.9', { k: 3, behind: true }],
    ['knight', 0, 60.2, 985, 'r@1100/0.9 R80-83/1.3 83/0.8 57/3.4 60-63/0.8 88-91x2/2 91~0!m/0.6'], ['knight', 0, 60, 980, 'r@1210/1.3 R80-83/1.3 83/0.8 57/3.4 60-63/0.8 88-91x2/2 91~0!m/0.6'],
    ['knight', 0, 60, 1800, 'r@1500/1.2 L80-83/1.3 83/0.8 57/3.4 60-63/0.8 88-91x2/2 91~0!m/0.6'], ['knight', 0, 60.3, 1800, 'r@1620/0.8 L80-83/1.3 83/0.8 57/3.4 60-63/0.8 88-91x2/2 91~0!m/0.6'],
    ['kknight', 0, 60.4, 985, 'r@1355/1.2 L0-3/1.8 L0,1/0.8 R0,1/0.7 w@1800/3.2'],
    // 8 黒瀬と、兜の騎士（70〜79 拍）: 盾にはじかれ、横なぎを跳びこえて地を打ち、小節の頭（76 拍）で、拳と剣が正面からぶつかる。引きわけ
    ['kurose', 0, 70.2, 985, 'r@1240/1.3 4-7/0.5 68-71@1316!h2:64,82/1 76-79!h2:66,98/1 48-50@1214!H0:0,60/0.4 17-19,89@1330^130/0.6 90,91!g0!D0!q0!h0:44,16/0.55 81,82/0.45 83@1368!c0:46,74*/0.3 83/0.6 28,30@1286!d0/0.5 92,93/0.8 94,95/0.6 4,5!？/0.8 L12-15@1190/0.5 L16-19@1118^40_62/0.7'],
    ['aoki', 0, 70.2, 1800, 'L40-43@1440/1.4 64-67/0.6 48-51@1422/0.5 50,51@1432/0.9 52-55@1376/0.5 68-71/0.75 71/0.15 58,59@1490!d0/0.5 76,77/0.5 78,79@1452*/0.3 79/0.6 56,60@1530!d0/0.5 60/0.6 48/0.4 L36/0.9 L40-43@1288_62/1.7'],
    // 10 記念写真（77.6〜96 拍）: 自動でとるカメラの合図に、ひまりが飛びこむ。光のあと、残るのは一枚の写真と、ひまりだけ。その写真も、月の龍の風にさらわれていく
    ['himari', 0, 77.6, 985, 'r@1120/0.6 32-35!♪1/1.2 r@1660/1.7 R56,57/0.4 R57/1.1 L32-35!♪1/1 R57/0.7'], ['himari', 1, 84.3, 1660, 'L12-15!！@1490/0.8 L16@1478/0.2 L17,18!d9@1446^52/1.1 L20-23/0.6 L28-31/0.9 L0,1@1400/0.7 L92-95!p1:150,250/1.8 L95!p0:60,120/1.6 L88-91@1360/1.3 L36-39!！/0.5 R12-15@1800/1.6'],
    ['saki', 1, 80.4, 985, 'r@1046/0.4 R56-59x3/4.4 57/0.8 59/1 59~0!m/0.9'],
    ['tamarin', 1, 80, 985, 'w@1124/1.4 84-87x3/4.4 86/1.2 86~0!m/0.9'],
    ['honoka', 1, 80.8, 985, 'r@1204/1.1 40-43x2/2.2 L40-43/1 R78,79/0.8 79/1.1 79~0!m/0.9'],
    ['kurenai', 1, 81.4, 985, 'r@1288/1.4 44-47x2/1.7 92-95/1 95/1.5 95~0!m/0.9'],
    ['aoi', 1, 81.8, 985, 'r@1368/1.6 32-35/0.7 36-39/1 92-95/0.8 95/1.1 95~0!m/0.9'],
    ['hinata', 1, 81.2, 985, 'r@1536/1.7 L44-47/1 76-79x2/2 78/1.1 78~0!m/0.9'],
    ['rui', 1, 82.4, 1614, 'L15_60~1/0.8 13_0/0.8 52,51/0.7 L53/1.2 53/1.1 53~0!p/0.9'],
    ['mako', 966, 80.6, 985, 'r@1084/0.6 40-43/0.8 92-95x2/3.4 95/1.6 95~0!m/0.9'],
    ['chizuru', 966, 80.8, 985, 'w@1164/1.5 40-43x2/3 43/1.7 43~0!m/0.9'],
    ['idachi', 966, 81, 985, 'r@1246/1.4 92-95/1.4 94,95x2/2 95/1.2 95~0!m/0.9'],
    ['leona', 966, 81.6, 985, 'r@1328/1.5 48-51/1 32-35/1.4 35/1.5 35~0!m/0.9'],
    ['kado', 966, 80.8, 1800, 'L4-7@1512/1.5 R36-39/1.4 32-35/1.6 35/1.7 35~0!p/0.9'],
    ['robot', 922, 81.6, 1800, 'L0-5x2@1634/1.2 L6,0/0.6 0/3.6 0~0!m/0.9'],
    ['kurose', 922, 80.8, 1118, 'R22,23/0.4 0-3/1.2 4,5/0.8 R94,95/1 95/2.8 95~0!m/0.9'],
    ['sannomiya', 922, 81.4, 1202, 'R0_60~1/0.6 0_0/0.5 i/3.4 0/1.1 0~0!m/0.9'],
    ['aoki', 922, 81, 1288, 'L36/0.6 R36/5.4 36~0!m/0.9'],
    ['knight', 922, 81.8, 1378, 'R0~1/0.5 80-83/1 83/3.7 83~0!m/0.9'],
    ['noma', 922, 81.2, 1800, 'L8-11@1470/1.6 R36-39/1 38,39x2/2 77/1.2 77~0!m/0.9'],
    ['shikaku', 922, 82, 1800, 'L64-67*@1556/0.8 R36/4.2 36~0!m/0.9'],
    ['drone', 826, 81.4, 1960, 'Li@1668/1.4 L0/4.2 i@1800_90~0/1.4'],
    ['teio', 2, 80.6, 1207, 'R48~1/0.8 48-51/1.4 52-55/1.4 56-59/1.4 58/1.4 58~0/0.9'],
    ['kinji', 2, 81, 1310, 'L0~1/0.8 32-35/1.4 0,1/1 L28,29/0.4 R52-55/0.8 55/1.6 55~0/0.9'],
    ['dragon', 934, 84, 1238, 'L0-3~1/0.8 L0-3/0.8 L1/1.4 L1~0/0.9', { k: 2, behind: true }],
  ];

  function parse(s) {
    return s.trim().split(/\s+/).map(function (w) {
      var m = /^([LR]?)([rwi]|[\d,\-]+)(?:x(\d+))?(.*)$/.exec(w), o = { d: m[1] === 'L' ? -1 : m[1] === 'R' ? 1 : 0, m: m[2], n: 1, fx: [] }, f, i;
      if (!/[rwi]/.test(o.m)) { f = list(o.m); o.f = []; for (i = 0; i < (+m[3] || 1); i++) o.f = o.f.concat(f); }
      m[4].replace(/([@^_|~*\/])(-?[\d.]*)|!([^\d:!\/@^_|~*])(\d*)(?::(-?\d+)(?:,(-?\d+))?)?/g, function (_, k, v, c, n, x, y) { if (c) o.fx.push([c, +n || 0, x, y]); else o[k] = v === '' ? 1 : +v; }); o.n = o['/'] || 1; return o;
    });
  }
  var cues = [], quakes = [];
  function build(l) {
    cues = []; quakes = [];
    var L = l.map(function (q) {
      var t = q[2], P = parse(q[4]), e = t, o = q[5] || {}, A; P.forEach(function (p) { e += p.n; });
      A = { w: q[0], y: FLOOR[q[1]] === undefined ? q[1] : FLOOR[q[1]], t: t, e: e, x: q[3], P: P, k: o.k || K, behind: o.behind }; A.lane = A.y > 890 && !A.behind;
      P.forEach(function (p) { p.fx.forEach(function (c) { cue(A, p, t, c); }); t += p.n; }); return A;
    });
    return L.concat(SET).sort(function (a, b) { return (a.behind ? 880 : a.y) - (b.behind ? 880 : b.y); });
  }
  function cue(A, p, t, c) {
    var F = FX[c[0]], n = p.f ? p.f.length : 1, at0 = t + Math.min(c[1], n) / n * p.n, q = at(A, Math.min(at0 + 0.001, A.e - 0.001)), k = A.k / K; if (!F) { if (window.console) console.warn('劇の合図が無い: ' + c[0]); return; }
    var e = { t: at0, L: F.L, x: q.x + q.d * (c[2] === undefined ? F.x : +c[2]), y: q.y - (c[3] === undefined ? F.y * k : +c[3]), fy: A.y, d: q.d, c: WHO[A.w].c, r: rnd(at0 * 3.7 + q.x), f: F.f, s: F.s, A: A, go: F.go }; if (F.q) quakes.push([at0, F.q]); cues.push(e);
  }
  // ある拍の、役者のようす → { f コマ, x, y, z 浮いた高さ, d 向き, a 濃さ, v 1 拍に進む幅 }
  function at(A, s) {
    var t = s - A.t, x = A.x, d = 1, z = 0, a = 1, i, p, u, to, W = WHO[A.w], f, q, run = 0;
    if (t < 0 || s >= A.e) return null;
    for (i = 0; i < A.P.length; i++) {
      p = A.P[i]; to = p['@'] === undefined ? x : p['@']; d = p.d || (to > x ? 1 : to < x ? -1 : d); if (p._ !== undefined && t >= p.n) z = p._;
      if (t < p.n || i === A.P.length - 1) break; if (to !== x) run += Math.abs(to - x); x = to; if (p['~'] !== undefined) a = p['~']; t -= p.n;
    }
    u = Math.min(1, t / p.n); q = Math.abs(to - x) * u + run;
    if (p.m === 'r') f = W.R[Math.floor(to !== x ? q / 38 : t * 8) % W.R.length]; else if (p.m === 'w') f = W.W[Math.floor(to !== x ? q / 24 : t * 4) % W.W.length];
    else if (p.m === 'i') f = W.I[Math.floor((s + A.x * 0.013) * 2) % W.I.length]; else f = p.f[Math.min(p.f.length - 1, Math.floor(u * p.f.length))];
    if (p['~'] !== undefined) a = p['~'] ? u : a * (1 - u); if (p._ !== undefined) z += (p._ - z) * mid(u);
    if (p['^']) z += p['^'] * 4 * u * (1 - u); if (p['|']) { z += p['|'] * (1 - u * u); a *= Math.min(1, u * 3.4); }      // 落ちてくる物は、空中に現れながら
    return { f: f, x: x + (to - x) * u, y: A.y - z, z: z, d: d, a: a, v: (to - x) / p.n, g: p['*'], run: p.m === 'r' && to !== x ? q : 0 };
  }

  // ---------------------------------------------------------------- 絵: { だれ: { img, glow, f: { 番号: [x, y, 幅, 高さ, 基準 x, 基準 y] } } }（glow = 同じ並びの、ぼかした光）
  var CAST = window.REBELL_CAST, art = {}, pics = null, todo = [], scr = null, sg, net = [], SW = 1024, SH = 512, GP = 6, GAP = 14;
  function uses(w) {      // この劇で使うコマの番号（筋書きから）
    var o = {}; ACT.forEach(function (A) { if (A.w === w) A.P.forEach(function (p) { (p.f || (p.m === 'r' ? WHO[w].R : p.m === 'w' ? WHO[w].W : WHO[w].I)).forEach(function (n) { o[n] = 1; }); }); }); return Object.keys(o).map(Number);
  }
  function load() {      // 一人ぶんずつ用意する（まとめてすると、起動のロゴが引っかかる）。全員そろったら true
    var w, D, i, q; if (!CAST) return true;
    if (!pics) {
      pics = {}; todo = Object.keys(WHO);
      todo.concat('photo').forEach(function (k) { var u = k === 'photo' ? CAST.photo : k === 'dragon' ? (window.REBELL_DRAGON || {}).img : CAST[k] && CAST[k].img, im; if (!u) return; im = pics[k] = new Image(); im.onload = function () { (im.decode ? im.decode().catch(function () { }) : Promise.resolve()).then(function () { im.ok = true; }); }; im.src = u; });
    }
    for (i = 0; i < todo.length; i++) { w = todo[i]; if (pics[w] && !pics[w].ok) continue; q = gather(w); if (!q) continue; todo.splice(i, 1); D = CAST[w]; if (q.length || pics[w]) art[w] = sheet(w, w === 'dragon' ? null : pics[w], D && D.f, q); delete pics[w]; break; }
    if (pics.photo && pics.photo.ok) { art.photo = pics.photo; delete pics.photo; }
    return !todo.length;
  }
  function free() { art = {}; pics = card = back = null; todo = []; }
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
  function sieve(L) {      // 点々と欠けて消える・現れる人（16 段）を、下書きの 1 枚にまとめて並べる。一人ごとに下書きを使いまわすと、そのたびに描画が止まり、全員が光になって消える所で重くなる。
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

  // ---------------------------------------------------------------- 光とほこり。どれも 2 px の四角（ドットの大きさ）で描く。L = 続く拍、x・y = 役者からのずれ（前へ・上へ）、s = 横への広がり、q = 揺れ、f(g, u 過ぎた拍, e)
  function dot(g, x, y, w, h) { g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, w, h || w); }
  function disc(g, x, y, r) { r = Math.round(r); if (r < 1) return; if (r < 2) { dot(g, x - 1, y - 1, 2); return; } dot(g, x - r, y - r / 2, r * 2, Math.max(2, r)); dot(g, x - r / 2, y - r, Math.max(2, r), r * 2); }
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
  function hoop(g, q, x, y, rx, ry, c, n) { if (q <= 0 || q >= 1) return; var i, a, r = out(q, 2), s = q > 0.65 ? 2 : 4; g.globalAlpha = 1 - q * 0.6; g.fillStyle = c; n = n || 44; for (i = 0; i < n; i++) { a = i / n * PI * 2; dot(g, x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, s, s > 2 ? 4 : 2); } }
  function dust(g, u, e, k) { var i, q, r, h; g.fillStyle = '#b8a8d8'; for (i = 0; i < 6 * k; i++) { r = rnd(e.r * 90 + i); q = u / (0.5 + 0.4 * r); if (q >= 1) continue; h = i % 2 ? 1 : -1; g.globalAlpha = 0.62 * (1 - q); disc(g, e.x + h * (8 + (20 + 46 * r) * k * out(q, 2)), e.fy - 3 - (8 + 14 * r) * q * k, (7 - 5 * q) * (0.6 + 0.5 * r) * Math.sqrt(k)); } }
  function drift(g, u, e, n, C, L, wind, up) {      // 花びら・火の粉・光のつぶ: C = 色の並び、wind = 横へ、up = 上へ
    var i, r, q, x, y, f; for (i = 0; i < n; i++) { r = rnd(e.r * 31 + i * 1.7); q = (u - r * 0.5) / (L - 0.5); if (q <= 0 || q >= 1) continue; f = rnd(i * 7.3 + e.r); x = e.x + (f - 0.5) * 90 + wind * q * (0.5 + f) + Math.sin(q * 7 + i) * 12; y = e.y + (rnd(i * 3.1 + e.r) - 0.5) * 110 - up * q * (0.6 + r) + (up < 0 ? 0 : 20 * q * q); g.globalAlpha = Math.min(1, (1 - q) * 2.4); g.fillStyle = C[i % C.length]; if (Math.sin(q * 16 + i * 2) > 0) dot(g, x, y, 6, 2); else dot(g, x + 1, y - 1, 2, 4); }
  }
  function sign(g, u, e, rows, col) {      // 頭の上の、小さなふき出し（音の代わりの記号だけ）。役者について動く
    var q = at(e.A, Math.min(e.t + u, e.A.e - 0.001)), x = q ? q.x : e.x, y = (q ? q.y : e.y + 168) - 164 - (u < 0.24 ? 8 : 0), i, j; g.globalAlpha = 1; if (u < 0.1) { g.fillStyle = '#ffffff'; disc(g, x, y + 8, 8); return; }
    g.fillStyle = '#140a2c'; dot(g, x - 24, y - 18, 48, 36); dot(g, x - 20, y - 22, 40, 44); dot(g, x - 6, y + 20, 12, 8); dot(g, x - 2, y + 28, 4, 4); g.fillStyle = '#ffffff'; dot(g, x - 20, y - 16, 40, 32); dot(g, x - 18, y - 18, 36, 36); dot(g, x - 4, y + 18, 8, 6); g.fillStyle = col;
    for (j = 0; j < 7; j++) for (i = 0; i < 7; i++) if (rows[j].charAt(i) === '#') dot(g, x - 14 + i * 4, y - 14 + j * 4, 4);
  }
  var SIGN = {
    '！': ['...#...', '..###..', '..###..', '...#...', '...#...', '.......', '...#...'], '？': ['..###..', '.#...#.', '.....#.', '...##..', '...#...', '.......', '...#...'], '♪': ['...##..', '...#.#.', '...#..#', '...#...', '.###...', '####...', '.##....'],
    '…': ['.......', '.......', '.......', '#..#..#', '.......', '.......', '.......'], '♥': ['.......', '.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
  };
  var FX = {
    h: { L: 0.9, x: 52, y: 62, s: 170, f: function (g, u, e) { burst(g, u, e, 1); } },      // 当たり
    H: { L: 1.3, x: 52, y: 62, q: 4, s: 280, f: function (g, u, e) { burst(g, u, e, 1.8); hoop(g, u / 0.6, e.x, e.y, 120, 104, e.c, 40); } },      // 重い当たり
    d: { L: 0.9, x: 0, y: 0, s: 90, f: function (g, u, e) { dust(g, u, e, 1); } }, D: { L: 1.2, x: 0, y: 0, s: 180, f: function (g, u, e) { dust(g, u, e, 2.2); } },      // 土ぼこり
    g: { L: 0.8, x: 0, y: 2, s: 140, f: function (g, u, e) { hoop(g, u / 0.8, e.x, e.fy, 130, 15, e.c); hoop(g, (u - 0.12) / 0.6, e.x, e.fy, 86, 10, '#ffffff', 30); } },      // 足もとに広がる輪
    q: { L: 0.1, x: 0, y: 0, q: 7, s: 0, f: function () { } },      // 揺れるだけ
    c: { L: 2, x: 46, y: 74, q: 11, s: 360, f: function (g, u, e) { var i, r, q, v; glare(g, e.x, e.y, 330, '255,110,220', 0.8 * Math.exp(-u * 2.8)); hoop(g, u / 0.7, e.x, e.y, 230, 150, '#ff6ac8', 66); hoop(g, (u - 0.1) / 0.7, e.x, e.y, 160, 104, '#b48aff', 50); hoop(g, (u - 0.05) / 0.9, e.x, e.fy, 290, 22, '#ffffff', 70); for (i = 0; i < 26; i++) { r = rnd(e.r * 60 + i); q = u / (0.5 + 0.5 * r); if (q >= 1) continue; v = (i % 2 ? 1 : -1) * (70 + 230 * rnd(i * 3.7 + e.r)) * out(q, 2.4); g.globalAlpha = 1; g.fillStyle = i % 3 ? (i % 2 ? '#c8a0ff' : '#ff8ad8') : '#ffffff'; dot(g, e.x + v - 8 * (1 - q), e.y + (r - 0.5) * 70 * out(q, 2) + 46 * q * q, Math.max(2, 18 * (1 - q)), q > 0.5 ? 2 : 4); } burst(g, u, e, 2.3); } },      // 正面からのぶつかりあい
    x: { L: 1.6, x: 0, y: 70, q: 3, s: 200, f: function (g, u, e) { [['#ff3a86', '#ffc0dc', -1], ['#2fb8ff', '#c8f2ff', 1]].forEach(function (c, i) { var v = u - i * 0.06, l, w, j, p; if (v <= 0) return; l = 190 * out(v / 0.16, 2); w = 9 * (1 - mid((v - 0.2) / 1.3)); for (j = -l; j <= l; j += 4) { p = Math.max(0, 1 - Math.abs(j) / 190) * w; if (p < 0.6) continue; g.globalAlpha = 1; g.fillStyle = c[0]; dot(g, e.x + j - 2, e.y + c[2] * j * 0.5 - p, 4, Math.max(2, Math.round(p) * 2)); if (p > 2.6) { g.fillStyle = v < 0.5 ? '#ffffff' : c[1]; dot(g, e.x + j - 2, e.y + c[2] * j * 0.5 - p * 0.4, 4, Math.max(2, Math.round(p * 0.8))); } } }); } },      // 紅と蒼の、交わる刃
    b: { L: 2.4, x: 0, y: 70, q: 9, s: 370, f: function (g, u, e) { var i, v, o; glare(g, e.x, e.y, 330, '255,150,60', 0.8 * Math.exp(-u * 3.2)); for (i = 0; i < 9; i++) { v = (u - 0.1 - i * 0.05) / 2; if (v <= 0 || v >= 1) continue; o = rnd(i * 3 + e.r); g.globalAlpha = 0.6 * (1 - v); g.fillStyle = i % 2 ? '#4a3a6a' : '#2a1c44'; disc(g, e.x + (o - 0.5) * 170 * out(v * 1.6, 2), e.y + 40 - 120 * o - 70 * v, (16 + 18 * o) * (1 - v * 0.5)); } for (i = 0; i < 5; i++) { v = u - i * 0.13; if (v < 0) continue; o = { x: e.x + (i ? (rnd(i * 9 + e.r) - 0.5) * 110 : 0), y: e.y + (i ? (rnd(i * 5 + e.r) - 0.5) * 110 : 0), c: i % 2 ? '#ff5a3c' : '#ffc83c', r: rnd(i + e.r) }; burst(g, v, o, i ? 1.1 : 2.4); } hoop(g, u / 0.7, e.x, e.y, 190, 150, '#ffd9a0', 60); dust(g, u * 0.6, e, 3.4); } },      // こわれる
    p: { L: 2.6, x: 0, y: 70, s: 260, f: function (g, u, e) { drift(g, u, e, 22, [e.c, '#ffd8ec', '#ff6aa8'], 2.6, 130, 40); } },      // 花びら
    m: { L: 2, x: 0, y: 60, s: 100, f: function (g, u, e) { drift(g, u, e, 14, [e.c, '#ffffff', e.c], 2, 20, 90); } },      // 消えるときの光のつぶ
    w: { L: 1.1, x: 40, y: 20, s: 90, f: function (g, u, e) { var i, r, q, n = 14; for (i = 0; i < n; i++) { r = rnd(e.r * 40 + i); q = u / (0.6 + 0.5 * r); if (q >= 1) continue; g.globalAlpha = 1; g.fillStyle = i % 3 ? '#4fd8ff' : '#e8fbff'; dot(g, e.x + (i / n - 0.5) * 150 * out(q, 1.6), e.y - (60 + 90 * r) * q * (1 - q) * 2.4 + 20 * q, q > 0.6 ? 2 : 4); } } },      // 水しぶき
    a: { L: 1.8, x: 0, y: 50, s: 120, f: function (g, u, e) { var i, r, q, x, y; for (i = 0; i < 9; i++) { r = rnd(e.r * 20 + i); q = (u - r * 0.7) / 1.1; if (q <= 0 || q >= 1) continue; x = e.x + (rnd(i * 2.3 + e.r) - 0.5) * 210; y = e.y + 30 - 100 * q; g.globalAlpha = Math.min(1, 3 * (1 - q)); g.fillStyle = i % 3 ? '#7dffc4' : '#ffffff'; dot(g, x - 1, y - 5, 2, 10); dot(g, x - 5, y - 1, 10, 2); } } },      // いやしの光
    o: { L: 1.9, x: 0, y: 0, q: 10, s: 300, f: function (g, u, e) { var j, i, r, a, q; glare(g, e.x - e.d * 40, e.y + 10, 170, '255,80,190', 0.4 * Math.min(1, u * 6) * (1 - mid((u - 1.3) / 0.6))); for (j = 0; j < 4; j++) { q = (u - j * 0.2) / 0.9; if (q <= 0 || q >= 1) continue; r = 30 + 250 * out(q, 1.6); g.globalAlpha = 0.9 * (1 - q); g.fillStyle = j % 2 ? '#ffffff' : '#ff7ae0'; for (i = -9; i <= 9; i++) { a = i * 0.085; dot(g, e.x + e.d * Math.cos(a) * r, e.y + Math.sin(a) * r - 10 * q, q > 0.6 ? 2 : 4, 6); } } } }      // ほえ声
  };
  Object.keys(SIGN).forEach(function (c) { FX[c] = { L: 1.3, x: 0, y: 168, s: 30, go: true, f: function (g, u, e) { sign(g, u, e, SIGN[c], c === '！' ? '#e0204a' : c === '♥' ? '#ff4f8a' : c === '♪' ? '#1c8ad8' : '#3a2a5c'); } }; });

  // ---------------------------------------------------------------- 舞台の道具: ひな壇と、三脚のカメラ
  var STEP = [922, 966], CAM = [1716, 986];
  function stand(g, s) {
    var o = 110 * (1 - out((s - 79.4) / 0.7, 3)) + 120 * mid((s - 87.3) / 0.7) - 6 * Math.sin(Math.max(0, Math.min(1, (s - 80.1) / 0.3)) * PI), i;
    m0(g); g.globalAlpha = 1;
    [[1026, 612, STEP[0]], [1004, 656, STEP[1]]].forEach(function (b, j) {
      var x = b[0], w = b[1], y = b[2] + Math.round(o / 2) * 2, h = 1020 - y; if (h <= 0) return;
      g.fillStyle = '#12061c'; g.fillRect(x - 2, y - 10, w + 4, h + 10); g.fillStyle = j ? '#d02848' : '#b01e40'; g.fillRect(x, y - 8, w, 8); g.fillStyle = '#ff6a7c'; g.fillRect(x, y - 8, w, 2);
      g.fillStyle = j ? '#6a0c26' : '#560a22'; g.fillRect(x, y + 2, w, h - 2); g.fillStyle = '#ffcf6a'; g.fillRect(x, y, w, 2); g.fillStyle = '#c8862c'; g.fillRect(x, y + 4, w, 2);
      g.fillStyle = 'rgba(20,2,14,.5)'; for (i = 14; i < w; i += 26) g.fillRect(x + i, y + 8, 4, h - 8);
    });
  }
  var CAMERA = ['......kkkkk.....', '..kkkkkgggkkkk..', 'kkkggggggggggk..', 'kcckgwwggggrgk..', 'kcckggggggggggk.', 'kcckggggggggggk.', 'kkkkkkkkkkkkkkk.', '.......kk.......'], INK = { k: '#120a22', g: '#5a5478', w: '#d8e4ff', c: '#48e0ff', r: '#ff3050' };
  function tripod(g, s) {
    var a = mid((s - 81.6) / 0.3) * (1 - mid((s - 87.4) / 0.6)), x = CAM[0], y = CAM[1], i, j, c, on; if (a <= 0) return; m0(g); g.globalAlpha = a;
    g.fillStyle = '#120a22'; for (i = 0; i < 48; i++) { dot(g, x - i * 0.36 - 1, y - 62 + i * 1.3, 4); dot(g, x + i * 0.36 - 1, y - 62 + i * 1.3, 4); dot(g, x - 1, y - 62 + i * 1.2, 4); } g.fillStyle = '#8a84b0'; for (i = 0; i < 48; i++) { dot(g, x - i * 0.36, y - 62 + i * 1.3, 2); dot(g, x + i * 0.36, y - 62 + i * 1.3, 2); }
    on = s > 82.4 && s < SHOT && (s > SHOT - 1 ? (s * 4) % 1 < 0.5 : s % 1 < 0.35);      // 自動でとるまでの合図。最後の 1 拍は速くなる
    for (j = 0; j < CAMERA.length; j++) for (i = 0; i < 16; i++) { c = CAMERA[j].charAt(i); if (c === '.') continue; g.fillStyle = c === 'r' && !on ? '#5a1430' : INK[c]; g.fillRect(x - 16 + i * 2, y - 78 + j * 2, 2, 2); }
    if (on) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * a; g.fillStyle = '#ff3050'; disc(g, x + 7, y - 71, 6); g.globalCompositeOperation = 'source-over'; }
  }
  var SET = [{ y: 915, t: 79.3, e: 88.2, draw: stand, lane: true }, { y: 990, t: 81.5, e: 88.2, draw: tripod, lane: true }];

  // ---------------------------------------------------------------- 切り抜き方 z: 0 切り抜かない / 1 城壁の後ろ / 2 城壁の上 / 3 城壁の上で、右のはしに届く物。
  //   多角形で切り抜くと、その中に描く点の一つずつが重くなる（ユーザーの PC の Intel の GPU で、500 点が 10 ミリ秒。四角で切り抜けば、ほぼ 0）。だから、右のはしに届かない物は、ただの四角（2）で切り抜く
  function cut(g, z0, z) {
    if (z0 === z) return z; if (z0) g.restore(); if (!z) return z; g.save(); g.__m = g.__n; m0(g); g.beginPath();
    if (z === 2) g.rect(EDGE[0][0], EDGE[0][1], EDGE[1][0] - EDGE[0][0], EDGE[9][1] - EDGE[0][1]); else (z === 1 ? BEHIND : EDGE).forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); g.clip(); return z;
  }
  function wide(o) {      // その人の絵が、右へどこまで届くか（光・影・足もとのほこり・残像もこみ）
    var q = o.q, f = o.F, w = f ? (Math.max(f[4], f[2] - f[4]) + GP) * o.A.k : 0; return q.x + Math.max(w, q.run ? 146 : 76) + (q.g ? Math.abs(q.v) * 0.17 : 0);
  }
  // ---------------------------------------------------------------- 全員をならべる。snap = 写真の中（足もとの影と残像だけ、光やほこりは無し）
  function stage(g, s, snap) {
    var L = [], N = [], i, o, A, q, j, e, z = 0, r;
    for (i = 0; i < ACT.length; i++) {      // いま舞台にいる人と、その様子
      A = ACT[i]; j = s; if (s < A.t || s >= A.e) { if (A.t < 0 && s - LEN >= A.t && s - LEN < A.e) j = s - LEN; else continue; }
      if (A.draw) { L.push({ A: A, j: j }); continue; }
      q = at(A, j); if (!q || q.a <= 0) continue; e = q.a * (A.lane ? mid((q.x - L0) / (L1 - L0)) : 1); if (e <= 0.02) continue;
      o = { A: A, q: q, e: e, S: art[A.w] }; o.F = o.S && o.S.f[q.f]; L.push(o); if (o.F && e < 0.968) { o.dots = o; N.push(o); }
    }
    sieve(N);
    for (i = 0; i < L.length; i++) {
      o = L[i]; A = o.A; q = o.q; e = o.e;
      z = cut(g, z, A.behind ? 1 : !A.lane ? 0 : !A.draw && wide(o) > SIDE ? 3 : 2);
      if (A.draw) { A.draw(g, o.j); continue; }
      if (A.w === 'dragon') { gloom(g, q, e, A.k); put(g, A.w, q.f, Math.round(q.x), Math.round(q.y), -q.d, e, A.k, false, o.dots); continue; }
      if (q.z < 60 && A.w !== 'beasts' && A.w !== 'drone') { m0(g); g.globalAlpha = 0.42 * e * (1 - q.z / 60); g.fillStyle = '#05020d'; r = A.w === 'guard' ? 74 : 34; dot(g, q.x - r, A.y - 2, r * 2, 6); dot(g, q.x - r + 8, A.y - 4, r * 2 - 16, 10); }
      if (q.run && !snap) for (j = 0; j < 3; j++) { r = q.run - q.run % 76 - j * 76; r = (q.run - r) / 76; if (r < 1.7 && q.run >= r * 76) { m0(g); g.fillStyle = '#b8a8d8'; g.globalAlpha = 0.5 * e * (1 - r / 1.7); disc(g, q.x - q.d * (18 + r * 70), A.y - 4 - r * 5, 5.4 - r * 2.4); } }      // 走る足もとの、小さなほこり
      if (q.g && !snap) for (j = 3; j > 0; j--) put(g, A.w, q.f, Math.round(q.x - q.v * 0.055 * j), Math.round(q.y), q.d, e * (0.42 - 0.11 * j), A.k, true);
      put(g, A.w, q.f, Math.round(q.x), Math.round(q.y), q.d, e, A.k, false, o.dots);
    }
    cut(g, z, 0);
  }
  function gloom(g, q, e, k) {      // 玉龍の後ろの、暗い気
    m0(g); var gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, 'rgba(10,0,26,.88)'); gr.addColorStop(0.55, 'rgba(18,0,40,.62)'); gr.addColorStop(1, 'rgba(18,0,40,0)'); g.globalAlpha = e; g.translate(q.x - q.d * -40 * k / 3, q.y - 52 * k); g.scale(150 * k, 74 * k); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2);
  }

  // ---------------------------------------------------------------- 写真: その瞬間の全員を、一度だけ小さな紙に焼く。ふくらんで見えたあと、月の龍の風にさらわれて、青い月の方へ飛んでいく
  var card = null, back = null, SEE = [1204, 642], BIG = 1.12, FRAME = [988, 560], CW = 372, CH = 288;
  function develop() {
    var p = mk(340, 230), q = p.getContext('2d'), c = mk(CW, CH), g = c.getContext('2d'), i, gr; q.imageSmoothingEnabled = true;
    if (art.photo) q.drawImage(art.photo, 0, 0, 340, 230); else { gr = q.createLinearGradient(0, 0, 0, 230); gr.addColorStop(0, '#2a1a66'); gr.addColorStop(1, '#8a2a7a'); q.fillStyle = gr; q.fillRect(0, 0, 340, 230); }
    q.setTransform(0.5, 0, 0, 0.5, -FRAME[0] / 2, -FRAME[1] / 2); q.__m = q.__n = q.getTransform(); stage(q, SHOT, true); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1;
    q.globalCompositeOperation = 'screen'; gr = q.createRadialGradient(300, 150, 0, 300, 150, 380); gr.addColorStop(0, 'rgba(255,214,180,.2)'); gr.addColorStop(1, 'rgba(255,150,170,.05)'); q.fillStyle = gr; q.fillRect(0, 0, 340, 230);      // フラッシュの、あたたかい光
    g.fillStyle = '#f7f1e6'; g.fillRect(0, 0, CW, CH); g.fillStyle = '#e4d8c6'; g.fillRect(0, CH - 2, CW, 2); g.fillRect(CW - 2, 0, 2, CH); g.drawImage(p, 16, 16); g.strokeStyle = 'rgba(40,10,50,.35)'; g.lineWidth = 1; g.strokeRect(15.5, 15.5, 341, 231);
    g.lineCap = 'round'; g.lineWidth = 3.4; [['#e8284e', 312], ['#2a7ce0', 327]].forEach(function (m) { g.strokeStyle = m[0]; g.beginPath(); for (i = 0; i <= 24; i++) g.lineTo(m[1] + Math.cos(i / 22 * PI * 2 - 1.2) * (10.5 + i * 0.05), 267 + Math.sin(i / 22 * PI * 2 - 1.2) * (9.6 + i * 0.06)); g.stroke(); });      // すみに、手がきの二つの月
    card = c; back = mk(CW, CH); g = back.getContext('2d'); g.fillStyle = '#e9e0d0'; g.fillRect(0, 0, CW, CH);
  }
  function photo(g, s) {
    var t = s - SHOT - 0.4, u, x, y, k, r, f = 1, a = 1, w, i; if (t < 0 || s > WIND + 2.6) return; if (!card) develop();
    u = out(t / 1.3, 3); x = CAM[0] + (SEE[0] - CAM[0]) * u; y = CAM[1] - 84 + (SEE[1] - CAM[1] + 84) * u - 60 * Math.sin(u * PI); k = 0.1 + (BIG - 0.1) * u; r = 0.9 * (1 - u) - 0.075 + 0.02 * Math.sin((s - SHOT) * PI / 2) * u; y += 4 * Math.sin((s - SHOT) * PI / 4) * u;
    w = (s - WIND) / 2.5; if (w > 0) { u = w * w * (1.7 - 0.7 * w); x += 150 * Math.sin(w * PI * 1.15) * (1 - w) - 300 * u; y -= 330 * u - 30 * Math.sin(w * 9) * (1 - w); k *= 1 - 0.86 * mid(w * 1.1); r -= 2.2 * u; f = Math.cos(w * w * 13); a = 1 - mid((w - 0.78) / 0.22); }
    m0(g); g.globalAlpha = a; g.translate(x, y); g.rotate(r); g.scale(k * (Math.abs(f) < 0.06 ? 0.06 : f), k); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.fillStyle = 'rgba(6,0,20,.4)'; g.fillRect(-CW / 2 + 8, -CH / 2 + 10, CW, CH); g.drawImage(f > 0 ? card : back, -CW / 2, -CH / 2);
    u = 1 - mid((t - 0.9) / 1.3); if (u > 0) { g.globalAlpha = u; g.fillStyle = '#fff6ee'; g.fillRect(-170, -128, 340, 230); }      // 紙から、少しずつ浮かび上がる
    if (w > 0.45) { m0(g); for (i = 0; i < 12; i++) { u = (w - 0.45 - i * 0.03) / 0.5; if (u <= 0 || u >= 1) continue; g.globalAlpha = 1 - u; g.fillStyle = i % 3 ? '#bfe0ff' : '#ffffff'; dot(g, x + (rnd(i) - 0.5) * 120 + 60 * u, y + (rnd(i + 40) - 0.5) * 90 + 50 * u, i % 2 ? 4 : 2); } }
  }
  function flash(g, s) {      // シャッターの光
    var u = s - SHOT, a, gr, i; if (u < 0 || u > 1.2) return; m0(g); a = Math.exp(-u * 4.2) * (calm ? 0.4 : 0.95); g.globalCompositeOperation = 'lighter'; gr = g.createRadialGradient(CAM[0], CAM[1] - 70, 0, CAM[0], CAM[1] - 70, 760); gr.addColorStop(0, 'rgba(255,250,240,' + a.toFixed(3) + ')'); gr.addColorStop(0.5, 'rgba(255,240,240,' + (a * 0.62).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,220,240,0)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(CAM[0] - 760, CAM[1] - 830, 1920 - CAM[0] + 760, 924);
    g.fillStyle = '#ffffff'; g.globalAlpha = Math.max(0, 1 - u * 2.4); for (i = 0; i < 60; i += 4) { a = (60 - i) / 12 * (1 - u); if (a < 1) continue; dot(g, CAM[0] - 18 - i, CAM[1] - 70 - a, 4, a * 2); dot(g, CAM[0] - 10 + i, CAM[1] - 70 - a, 4, a * 2); dot(g, CAM[0] - 14 - a, CAM[1] - 70 - i, a * 2, 4); dot(g, CAM[0] - 14 - a, CAM[1] - 70 + i, a * 2, 4); } g.globalCompositeOperation = 'source-over';
  }

  function draw(g, s) {
    var i, e, u, y = 0, z = 0; if (!CAST) return; if (s >= LEN) s %= LEN; g.save(); g.__m = g.getTransform();      // はじめの一まわりだけは、負の拍から（走りこんでくる所だけが出る）
    if (!calm) for (i = 0; i < quakes.length; i++) { u = s - quakes[i][0]; if (u >= 0 && u < 1.4) y += quakes[i][1] * Math.exp(-u * 4) * Math.sin(u * 46); }
    if (y) { g.translate(0, Math.round(y)); g.__m = g.getTransform(); } g.__n = g.__m;
    stage(g, s, false);
    for (i = 0; i < cues.length; i++) {
      e = cues[i]; u = s - e.t; if (e.t < 0 && u > LEN / 2) u -= LEN; if (u < 0 || u >= e.L) continue;
      z = cut(g, z, e.fy <= 890 ? 0 : (e.go ? (at(e.A, Math.min(s, e.A.e - 0.001)) || e).x : e.x) + e.s > SIDE ? 3 : 2); m0(g); e.f(g, u, e);
    }
    cut(g, z, 0); g.__m = g.__n; flash(g, s); photo(g, s); g.restore(); g.globalAlpha = 1;
  }
  ACT = build(ACT.filter(function (q) { return LATER.indexOf(q[0]) < 0; }));
  R.Play = { LEN: LEN, SHOT: SHOT, MOON: MOON, draw: draw, load: load, free: free, calm: function (v) { calm = v; }, WHO: WHO, uses: uses, at: at, all: function () { return ACT; }, cues: function () { return cues; }, art: function (a) { if (a) art = a; return art; } };      // calm より後ろは確認用
})();
