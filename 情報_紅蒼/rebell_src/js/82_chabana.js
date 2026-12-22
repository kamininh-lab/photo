// 第4章 第2話「茶花」（STAGES[18]。2026-12-09 の要望「第4章ステージ２を作成してほしい。このステージは、横スクロールアクションにしてください。ステージは結構広大なマップにしてください。」）
//   ユーザーの答え（2026-12-09）:
//     広さ … 横に長く、上下に分かれ道（基本は右へ。ところどころで上の道（屋根・崖）と下の道（浜・洞くつ）に分かれ、どちらでも進める。地図はなし）
//     ボス … 新キャラの子と手合わせ（二人をよそ者とまちがえて挑んでくる。戦ったあと誤解がとける）→ 82_chabana_boss.js
//     新キャラ … 出す（名前は「？？？」のまま。会話に顔つきで登場）
//     物語 … 港で見かけたハイビスカスの子を追って、茶花の町から浜・崖へ。帝国の部隊ともぶつかる。最後にその子と向きあう
//   ここから下は、すべて私の解釈（区間・数字・仕掛け・絵・会話）:
//     長さ 12000（これまでの横スクロールでいちばん長い。谷山・平川は 5400）。区間は 6 つ。
//       港のはずれ（〜1300）→ 茶花の町（〜4200。上 = 赤がわらの屋根づたい / 下 = 通り）→ 浜と崖（〜7000。上 = 崖の上 / 下 = 崖の下の浜と入り江）
//       → ガジュマルの森（〜9200。上 = 枝の道 / 下 = 森の地面）→ 岬の崖（〜11000。上 = 尾根 / 下 = 波打ちぎわ）→ 岬の白い浜（ボス）
//     上の道は、宙に浮いた板（dunSolids = 屋根・崖の上）と足場（plats = 枝）。上がり口は木箱・岩の段・バネ。分かれた道は、広場（待ち伏せ）でいったん合わさる。
//     入り江（地面の切れ目）に落ちても、やり直しにはしない: 波にさらわれて、少し体力が減り、岸へ戻る（update）。入り江には、岩か漁船がある。
//     あちこちで、あの子が先に立っている（S.story の会話のあと、走って逃げる。NPCS）。追いかける話なので、行き先がいつも見える。
//     待ち伏せ 3 回（町の広場・森の広場・岬の手前）。敵は、機兵とドローンだけ（新しい敵は入れていない）。
//   2026-12-09 の要望「木のつるとかをたどっていく…木を登っていくステージにして。アクション要素を存分増やして。」で、つるの仕掛け（82_chabana_vine.js）と大ガジュマル（TREE）を足した:
//     森の地面はイバラ（とげ）にして、ゆれるつるからつるへ渡る道に。森の奥の大ガジュマルは、幹が壁になっていて、つると枝をたどって登らないと越えられない（てっぺんは世界の y = -108、こずえのつるは -276）。
//     ほかに、町の壁のつた・屋根からすべるつる・広場のつる・入り江の上のつる。置き場所と数字は、私の解釈。
//   2026-12-10 の要望「第4章ステージ２をよりトリッキーなステージにしてほしい」で、だましの足場・びっくり箱・切れるつる・突風・スイッチの謎解き・島の門・あの子のいたずら・回る足場を足した（82_chabana_trick.js）:
//     森の入口（6905）は「島の門」がふさぐ（灯りの順に石を踏む）。最後の入り江は広げて、太鼓のスイッチで出る足場で渡る。崖の切れ目の足場は、ゆれる岩と回る足場に。
//   地形の絵は build（40_stage.js の R.buildStages から）。高い所も描くので、絵の上端は世界の y = -340（S.top）。遠景と中景は R.BG.yoronFar / yoronMid（40_stage.js の R.drawDay から）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, GY = R.GY, clamp = R.clamp, rand = R.rand;
  var TOP = -340, LEN = 12000, TREE = [8470, 90, 300],      // TREE = 大ガジュマルの幹 [x, 幅, 高さ]（越えるには、登るしかない。2026-12-09）
      WY = GY + 16;      // WY = 入り江の水面
  // 上の道の板 [x, y, 幅, 種類]（roof = 赤がわらの屋根 / cliff = 崖の上）。厚さは 14
  var SLABS = [
    [1460, 116, 270, 'roof'], [1800, 116, 260, 'roof'], [2130, 116, 300, 'roof'], [3230, 116, 240, 'roof'], [3540, 92, 200, 'roof'], [3810, 116, 300, 'roof'],
    [4400, 108, 480, 'cliff'], [4960, 108, 560, 'cliff'], [5650, 76, 500, 'cliff'], [6320, 132, 380, 'cliff'],
    [9640, 112, 290, 'cliff'], [10000, 88, 250, 'cliff']
  ];
  // あの子が立っている所（S.story と同じ順番）
  var NPCS = [{ x: 940, y: GY - 44 }, { x: 4440, y: 108 }, { x: 9435, y: GY - 40 }];
  var ITEMS = (function () {
    var L = [], i, x;
    function row(x0, x1, y, step) { for (x = x0; x <= x1; x += step || 56) L.push(['crystal', x, y]); }
    row(420, 700, 150, 70); row(1500, 1700, 92); row(1840, 2020, 92); row(2170, 2400, 92); row(1560, 1760, 160, 100); row(2620, 2980, 150, 90);
    row(3270, 3440, 92); row(3570, 3710, 68, 70); row(3850, 4080, 92); row(3300, 3800, 160, 125);
    row(4450, 4840, 84, 65); row(5000, 5480, 84, 60); row(5700, 6100, 52, 80); row(6360, 6660, 108, 75); row(4560, 5360, 160, 160); row(5600, 6150, 160, 110);
    row(7290, 7420, 118, 65); row(7690, 7810, 114, 60); row(7545, 7595, 86, 50); row(7920, 8400, 160, 120); row(8620, 9100, 160, 120);
    for (i = 0; i < 3; i++) L.push(['crystal', 8330, 160 - i * 22], ['crystal', 8432, 30 - i * 24], ['crystal', 8285, -100 - i * 22]);      // 大ガジュマル: 登るつるに沿って
    row(8378, 8622, -186, 61); L.push(['crystal', 8880, -110], ['crystal', 8960, -26], ['crystal', 9040, 58]);      // てっぺんのつると、すべるつるに沿って
    row(9680, 9900, 88, 55); row(10040, 10220, 64, 60); row(9860, 9980, 160, 60); row(11000, 11160, 150, 80);
    L.push(['potion', 2470, GY - 16], ['potion', 4215, GY - 16], ['potion', 7030, GY - 16], ['potion', 8540, -124], ['potion', 9260, GY - 16], ['potion', 11110, GY - 16]);
    L.push(['chest', 3640, 44], ['chest', 5960, 76], ['chest', 8760, -180], ['chest', 10180, 88]);
    L.push(['chest', 2580, 22], ['chest', 5288, -20]);      // 2026-12-10: 見えない足場の上・鐘のスイッチの上（82_chabana_trick.js）
    L.push(['crystal', 2467, 62], ['crystal', 2517, 30], ['crystal', 3576, 38], ['crystal', 7642, 92], ['crystal', 8219, -54], ['crystal', 5110, 54], ['crystal', 5158, 24], ['crystal', 5208, -8]);      // 見えない足場の目じるし・にせの足場のえさ・赤と青の足場
    return L;
  })();

  R.STAGES.push({
    id: 'chabana', ch: 4, day: true, top: TOP, title: '第2話　茶花　ハイビスカスの子を追って', sub: 'STAGE 2  -  CHABANA  /  CHASE THE ISLAND GIRL', bgm: 'gull', len: LEN,
    talk: 'chabana', withSaki: true,      // withSaki = 咲も一緒に来ている（会話のあいだ、蒼の右に立つ。37_saki.js）
    ground: [[0, 4700], [4800, 5400], [5520, 6200], [6320, 9700], [9800, 10020], [10250, LEN]],      // 最後の入り江は、2026-12-10 に広げた（太鼓のスイッチの足場で渡る。82_chabana_trick.js）
    blocks: [[520, 60, 30], [900, 80, 44], [1340, 40, 36], [1380, 40, 72], [4260, 50, 40], [4310, 50, 80], [7150, 50, 24], TREE,
      [9400, 70, 40], [9500, 50, 36], [9550, 50, 72]],
    dunSolids: SLABS.map(function (s) { return [s[0], s[1], s[2], 14]; }),
    spikes: [[1880, 40], [3560, 40], [4520, 36], [5120, 36], [5920, 48], [7230, 300], [7620, 230]],
    springs: [3190, 4920, 7040],
    movers: [[5406, GY, 44, 64, 0, 170, 'boat'], [6206, GY, 44, 64, 0, 150, 'boat'], [9704, GY, 40, 52, 0, 150, 'boat']],
    crumbles: [[1740, 116, 44], [2072, 116, 44], [3752, 104, 40], [4886, 108, 32], [4924, 108, 32]],
    lasers: [[2240, 181, 40, 150, 0], [3440, 181, 40, 150, 60], [3900, 181, 40, 150, 0], [5330, 181, 40, 150, 30], [6600, 181, 40, 150, 0], [9890, 181, 40, 150, 0]],
    plats: [[3486, 104, 40], [3610, 44, 60], [4732, 184, 36],      // 崖の切れ目の岩（5545・5598）と足場（6176・6246）は、ゆれる岩・回る足場に（82_chabana_trick.js）
      [7080, 140, 50], [7160, 120, 60], [7530, 110, 80], [7880, 116, 70], [8040, 108, 70], [8150, 96, 110],      // 森: イバラの上は、つるからつるへ（82_chabana_vine.js）
      [8290, 100, 80], [8400, 56, 66], [8390, -40, 76], [8270, -76, 80], [8245, -170, 100], [8590, -150, 60], [8710, -180, 100],      // 大ガジュマルの枝（下から順に）
      [9950, 100, 36], [10056, 184, 30]],
    enemies: [['robot', 640], ['drone', 1010, 120], ['robot', 1150],
      ['robot', 1640], ['robot', 2010], ['robot', 2330], ['robot', 3330], ['robot', 3680], ['robot', 4020],
      ['drone', 1580, 84], ['drone', 1930, 84], ['robot', 2280, 116], ['drone', 3340, 84], ['drone', 3640, 64], ['robot', 3960, 116], ['drone', 4080, 84],
      ['robot', 4620], ['robot', 5020], ['robot', 5260], ['drone', 5460, 150], ['robot', 5760], ['robot', 6060], ['robot', 6520],
      ['drone', 4560, 74], ['robot', 4700, 108], ['drone', 5010, 60], ['robot', 5300, 108], ['drone', 5600, 50], ['robot', 5900, 76], ['drone', 6050, 44], ['drone', 6480, 100],
      ['drone', 7500, 70], ['drone', 7760, 60], ['drone', 8350, 10], ['drone', 8340, -120], ['robot', 8515, -108], ['drone', 8580, -230], ['drone', 8900, -70], ['drone', 8990, 10], ['robot', 8700], ['robot', 9020], ['drone', 9060, 80],
      ['robot', 9900], ['drone', 9760, 150], ['drone', 9820, 80], ['robot', 9780, 112], ['drone', 10120, 56]],
    ambushes: [
      { trigger: 2640, arena: [2500, 3100], msg: '広場に、帝国の機兵が！ ― 倒しきるまで、先へ進めない', waves: [[['robot', 2560], ['robot', 3040], ['drone', 2800, 132]], [['robot', 2550], ['robot', 3050], ['drone', 2700, 132], ['drone', 2900, 132]]] },
      { trigger: 8060, arena: [7900, 8440], msg: '森の中で、囲まれた！ ― 倒しきるまで、先へ進めない', waves: [[['robot', 7950], ['robot', 8390], ['drone', 8170, 132]], [['robot', 7940], ['robot', 8400], ['drone', 8060, 132], ['drone', 8280, 132]]] },
      { trigger: 10440, arena: [10290, 10850], msg: '岬の手前に、封鎖の部隊！ ― 倒しきるまで、先へ進めない', waves: [[['robot', 10340], ['robot', 10800], ['drone', 10570, 132]], [['robot', 10330], ['robot', 10560], ['robot', 10810], ['drone', 10450, 132], ['drone', 10690, 132]]] }
    ],
    story: [{ x: 800, key: 'chabana_see' }, { x: 4225, key: 'chabana_beach' }, { x: 9240, key: 'chabana_cape' }],
    items: ITEMS,
    checkpoints: [150, 1300, 2460, 3130, 4215, 5560, 6760, 7925, 8215, [8515, -108], 9250, 10270, 11090],
    signs: [[300, '茶花', 'CHABANA  TOWN  →'], [1240, '屋根と通り', 'ROOFTOPS ↑  /  STREET →'], [4050, '崖と浜', 'CLIFF ↑  /  BEACH →'], [6960, 'ガジュマルの森', 'BANYAN  FOREST  →'], [8085, '大ガジュマル', 'GREAT  BANYAN  ↑'], [9090, '岬', 'CAPE  →']],
    boss: { type: 'hibi', x: 11660, arena: [11180, 11840], trigger: 11300, name: '？？？', sub: 'GUARDIAN  OF  YORON  (SELF-STYLED)', banner: '手合わせ ― 気持ちを、力で伝えろ！' }
  });

  // ================= 絵 =================
  var ROCK = ['#d8d0bc', '#b8ae98', '#f0ead8', '#8a8270', '#6a6456'], GRASS = ['#5cb85a', '#8ad86a', '#3a8a48', '#2a6a3a'];
  // 2026-12-22: 砂・石・土・草・葉の質感と、ヤシ・丘・海を描きこんだ（部品は 61_paint.js の R.Paint）
  var SANDP = ['#c2a66c', '#d8be86', '#e8d4a2', '#f2e4be', '#faf1d8', '#fffdf0'], TOWNP = ['#948a74', '#aca28c', '#c2b8a2', '#d2c9b4', '#e2dac6', '#f4eedd'], DIRTP = ['#38261a', '#4e3622', '#66482e', '#7e5c3c', '#987250', '#b89068'],
    LIMEP = ['#5e584a', '#7e7664', '#a0967f', '#beb49c', '#d6ceb8', '#f0ead8'], GRP = ['#1c5230', '#2a6e3c', '#3c8e4a', '#5cb45a', '#8ad86a', '#c0f090'], LEAFP = ['#134028', '#1e5834', '#2c7442', '#449452', '#6cb866', '#a4e084'], DEEPP = ['#0e3020', '#17442c', '#215a38', '#2f7246', '#478c54', '#6cae66'], PALMP = ['#1c6a3a', '#2a8446', '#3aa052', '#5cc068', '#9ae08a'];
  function lawn(P, r, a, w, y) {      // 草のふち: 高さのちがう葉と、下へたれる草
    for (var i = a; i < a + w; i++) { var k = r(), h = 1 + (k * 4 | 0), dn = 3 + (r() * 4 | 0); P.rect(i, y, 1, dn + 1, GRP[2]); P.rect(i, y, 1, dn - 1, GRP[3]); P.rect(i, y, 1, 1, GRP[4]); if (k > 0.35) { P.rect(i, y - h + 1, 1, h, GRP[k > 0.7 ? 4 : 3]); if (k > 0.86) P.px(i, y - h + 1, GRP[5]); } }
  }
  function zone(x) { return x < 1300 ? 'port' : x < 4200 ? 'town' : x < 7000 ? 'beach' : x < 9200 ? 'forest' : x < 11000 ? 'cape' : 'shore'; }
  function palm(P, r, x, base, th) { r(); R.Paint.palm(P.ctx, x + 2, base, th, 27, PALMP, Math.round(x / 7)); }
  function hibiscus(P, r, x, base, w) {      // ハイビスカスの生け垣
    var i, k; for (i = 0; i < w; i += 24) { var bw = 34 + (r() * 12 | 0), bh = 17 + (r() * 6 | 0); P.ctx.drawImage(R.Paint.bush(bw, bh, i % 48 ? LEAFP : GRP, (r() * 9 | 0) + 1), Math.round(x + i - 8), base - Math.round(bh * 0.9)); }
    for (i = 0; i < w; i += 9) { k = r(); if (k > 0.7) continue; var fx = Math.round(x + i + r() * 6), fy = Math.round(base - 5 - r() * 8); P.rect(fx - 2, fy - 1, 5, 3, '#c81c34'); P.rect(fx - 1, fy - 2, 3, 5, '#e8344a'); P.px(fx - 1, fy - 1, '#ff8a96'); P.px(fx, fy, '#8a1024'); P.px(fx + 1, fy, '#ffd84a'); }
  }
  function adan(P, r, x, base) {      // アダン（とがった葉の低い木と、だいだいの実）
    var k, y;
    P.rect(x, base - 14, 3, 14, '#7a6a4a');
    for (k = 0; k < 9; k++) { var an = -Math.PI / 2 + (k - 4) * 0.36; for (y = 0; y < 14; y++) P.rect(x + 1 + Math.cos(an) * y, base - 14 + Math.sin(an) * y * 0.8, 2, 1, y % 3 ? '#4a9a58' : '#7ac878'); }
    P.disc(x + 5, base - 10, 3, '#f09030'); P.px(x + 4, base - 11, '#ffd36a');
  }
  function stone(P, r, x, y, w, h) {      // サンゴの石垣
    var c = P.ctx, bx;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    R.Paint.put(c, R.Paint.tex('rock', LIMEP, { seed: 5, cw: 16, ch: 12.8, crack: 1 }), x, y, w, h);      // サンゴの石を積んだ壁
    c.restore();
    P.rect(x, y, w, 2, '#f8f2e0'); P.rect(x, y, 1, h, ROCK[2]); P.rect(x + w - 1, y, 1, h, ROCK[3]);
    for (bx = x + 2; bx < x + w - 4; bx += 7) if (r() < 0.6) { P.rect(bx, y - 2, 4, 3, GRP[2]); P.rect(bx + 1, y - 3, 1, 3, GRP[3]); P.px(bx + 2, y - 3, GRP[4]); }      // 上に生えた草
  }
  function crate(P, x, y, w, h) {      // 町の木箱（上がり口）
    P.rect(x, y, w, h, '#b88a50'); P.rect(x, y, w, 2, '#e0b878'); P.rect(x, y, 2, h, '#d0a060'); P.rect(x + w - 2, y, 2, h, '#8a6030');
    for (var k = y + 36; k < y + h; k += 36) P.rect(x, k, w, 2, '#8a6030');
    for (k = y; k < y + h; k += 36) { P.line(x + 3, k + 4, x + w - 4, k + Math.min(33, y + h - k - 3), 1, '#8a6030'); P.rect(x + w / 2 - 5, k + 12, 10, 7, '#f4e8c8'); P.rect(x + w / 2 - 3, k + 14, 6, 1, '#c8283c'); }
  }
  function house(P, r, s, n) {      // 赤がわらの家（板 s の下に、壁を描く。通りは、のきの下を通る）
    var x = s[0] + 12, w = s[2] - 24, y = s[1] + 14, h = GY - y, i, wall = ['#f6efe0', '#f0e4d0', '#e8f0e8'][n % 3];
    P.rect(x, y, w, h, wall); P.rect(x, y, w, 5, 'rgba(60,40,20,.22)'); P.rect(x, y, 2, h, '#ffffff'); P.rect(x + w - 3, y, 3, h, 'rgba(60,40,20,.14)');
    stone(P, r, x - 4, GY - 12, w + 8, 12);      // 石の土台
    for (i = x + 14; i + 30 < x + w; i += 62) {
      if (((i - x) / 62 | 0) % 3 === 1) {      // 引き戸
        P.rect(i, GY - 54, 30, 42, '#6a4a30'); P.rect(i + 2, GY - 52, 12, 38, '#9a7a50'); P.rect(i + 16, GY - 52, 12, 38, '#8a6a44'); P.rect(i + 14, GY - 36, 2, 4, '#ffd36a');
        P.rect(i - 2, GY - 58, 34, 4, '#3a4a8a'); for (var q = 0; q < 4; q++) P.rect(i - 1 + q * 9, GY - 54, 7, 9, q % 2 ? '#3a4a8a' : '#4a5aa0');      // のれん
      } else {      // 窓（木の雨戸と、鉢植え）
        P.rect(i, GY - 50, 30, 22, '#5a4028'); P.rect(i + 2, GY - 48, 26, 18, '#7ac8e0'); P.rect(i + 2, GY - 48, 26, 5, '#bfeaf4'); P.rect(i + 14, GY - 48, 2, 18, '#5a4028');
        P.rect(i - 2, GY - 28, 34, 3, '#8a6a44'); if (r() < 0.7) { P.rect(i + 4, GY - 33, 6, 5, '#c86a40'); P.disc(i + 7, GY - 36, 3, '#3aa050'); P.px(i + 7, GY - 37, '#e8283c'); }
      }
    }
    if (n % 2 === 0) { var bx = x + w - 40; P.rect(bx, GY - 30, 30, 18, '#3a6a9a'); P.rect(bx, GY - 30, 30, 2, '#7ab0d8'); P.rect(bx + 4, GY - 26, 22, 3, '#ffffff'); }      // 青いベンチ
  }
  function roof(P, r, s) {      // 赤がわらの屋根（板）: かわらと、白いしっくい。上にシーサー
    var x = s[0], y = s[1], w = s[2], i;
    P.rect(x, y, w, 14, '#c2503a'); P.rect(x, y, w, 2, '#f8f2e4'); P.rect(x, y + 2, w, 1, '#e8785a'); P.rect(x, y + 12, w, 2, '#7a2a1c');
    for (i = x + 2; i < x + w - 2; i += 8) { P.rect(i, y + 3, 5, 9, '#d8644a'); P.rect(i, y + 3, 1, 9, '#f08a68'); P.rect(i + 5, y + 3, 3, 9, '#f4ece0'); P.rect(i + 5, y + 11, 3, 1, '#c8bca8'); }
    P.rect(x, y, 3, 14, '#f8f2e4'); P.rect(x + w - 3, y, 3, 14, '#f8f2e4');
    var sx = x + (w / 2 | 0);      // シーサー（屋根の飾り。板の上にのる。当たり判定はない）
    P.rect(sx - 5, y - 9, 10, 9, '#b8623a'); P.rect(sx - 6, y - 14, 12, 7, '#c8724a'); P.rect(sx - 4, y - 12, 2, 2, '#ffffff'); P.rect(sx + 2, y - 12, 2, 2, '#ffffff'); P.rect(sx - 3, y - 9, 6, 2, '#7a2a1c'); P.rect(sx - 7, y - 15, 3, 3, '#a8522a'); P.rect(sx + 4, y - 15, 3, 3, '#a8522a');
  }
  function cliff(P, r, s) {      // 崖の上（板）: 草の上面・石灰岩・下に垂れるつる
    var x = s[0], y = s[1], w = s[2], i, c = P.ctx;
    R.Paint.put(c, R.Paint.tex('rock', LIMEP, { seed: 7, cw: 256 / 14, ch: 256 / 25, crack: 1 }), x, y, w, 14);
    P.rect(x, y + 11, w, 3, 'rgba(60,54,40,.45)'); P.rect(x, y + 13, w, 1, ROCK[4]); lawn(P, r, x, w, y);
    for (i = x + 8; i < x + w - 8; i += 14 + (r() * 16 | 0)) { var len = 4 + (r() * 14 | 0); for (var vl = 0; vl < len; vl++) { P.px(i + (vl % 5 === 3 ? 1 : 0), y + 14 + vl, GRP[1]); if (vl % 3 === 1) P.rect(i + (vl % 2 ? 1 : -2), y + 14 + vl, 2, 1, GRP[vl % 2 ? 3 : 2]); } }      // つる
    c.clearRect(x, y + 10, 2, 4); c.clearRect(x + w - 2, y + 10, 2, 4);      // 端の角を落とす
  }
  function cave(P, r, s) {      // 崖の下の浜: 奥の暗い岩壁と、ところどころの岩の柱（絵だけ）
    var x = s[0], y = s[1] + 14, w = s[2], h = GY - y, i, c = P.ctx, gr = c.createLinearGradient(0, y, 0, GY);
    gr.addColorStop(0, 'rgba(40,60,80,.62)'); gr.addColorStop(0.7, 'rgba(60,90,110,.36)'); gr.addColorStop(1, 'rgba(80,120,130,.12)');
    var fd = Math.min(24, (w - 8) >> 1); c.fillStyle = gr; c.fillRect(x + 4 + fd, y, w - 8 - fd * 2, h);      // 両はしは、だんだん明るくする（縦にすぱっと切れて見えないように）
    for (i = 0; i < fd; i++) { c.globalAlpha = (i + 0.5) / fd; c.fillRect(x + 4 + i, y, 1, h); c.fillRect(x + w - 5 - i, y, 1, h); } c.globalAlpha = 1;
    for (i = x + 4; i < x + w - 16; i += 9 + (r() * 10 | 0)) { var bw = 8 + (r() * 12 | 0), bh = 3 + (r() * 7 | 0); P.poly([[i, y], [i + bw, y], [i + bw * 0.7, y + bh], [i + bw * 0.25, y + bh * 0.8]], ROCK[3]); P.rect(i + 1, y, bw - 2, 1, ROCK[4]); }      // 岩の裏のでこぼこ
    for (i = x + 10; i < x + w - 10; i += 17 + (r() * 22 | 0)) { var l = 4 + (r() * 10 | 0); P.poly([[i, y], [i + 6, y], [i + 3, y + l]], '#7a7260'); P.rect(i + 1, y, 1, l - 2, ROCK[1]); }      // つらら石
    for (i = x + 70; i < x + w - 60; i += 150 + (r() * 40 | 0)) {      // 岩の柱（奥）
      var pw = 18 + (r() * 12 | 0), k, ph = r() * 6;
      for (k = y; k < GY; k++) {      // くびれた石灰岩の柱（上と下が太い）
        var u = (k - y) / h, ww = pw * (0.62 + 0.75 * Math.pow(Math.abs(u - 0.45) * 1.7, 2)) + Math.sin(k * 0.35 + ph) * 1.6, xl = Math.round(i + pw / 2 - ww / 2);
        P.rect(xl, k, ww, 1, '#a89e88'); P.rect(xl, k, 3, 1, '#c8bea6'); P.rect(xl + ww - 4, k, 4, 1, '#7a7260');
      }
      for (k = y + 5; k < GY - 4; k += 7) P.rect(i + 4 + (r() * (pw - 10) | 0), k, 4 + (r() * 3 | 0), 2, r() < 0.5 ? '#b8ae98' : '#8a8270');
    }
  }
  function branch(P, r, x, y, w) {      // ガジュマルの枝（足場）と、葉
    var i;
    P.rect(x, y, w, 6, '#6a4a2c'); P.rect(x, y, w, 1, '#a8845c'); P.rect(x, y + 1, w, 1, '#8a6a44'); P.rect(x, y + 5, w, 1, '#3a2814');
    for (i = x + 6; i < x + w - 4; i += 10) P.rect(i, y + 2, 3, 1, '#4a3420');
    for (i = x - 10; i < x + w - 6; i += 19) { var k = r(), bw = 28 + (k * 12 | 0), bh = 13 + (k * 5 | 0); P.ctx.drawImage(R.Paint.bush(bw, bh, k < 0.5 ? LEAFP : GRP, (k * 9 | 0) + 1), Math.round(i), Math.round(y - bh * 0.84)); }
    for (i = x + 6; i < x + w - 6; i += 13 + (r() * 12 | 0)) { var l = 6 + (r() * 18 | 0); P.rect(i, y + 6, 1, l, '#7a5a38'); }      // 気根
  }
  function ledge(P, r, x, y, w, kind) {      // そのほかの足場: 町 = 木のひさし / 浜・岬 = 岩の出っぱり / 入り江 = 水から出た岩
    var i;
    if (kind === 'town') {
      P.rect(x, y, w, 5, '#9a7a50'); P.rect(x, y, w, 1, '#e0c088'); P.rect(x, y + 4, w, 1, '#5a4028');
      for (i = x + 3; i < x + w - 2; i += 7) P.rect(i, y + 1, 1, 3, '#7a5a38');
      P.rect(x + 2, y + 5, 2, 8, '#7a5a38'); P.rect(x + w - 4, y + 5, 2, 8, '#7a5a38');
    } else if (y >= GY - 12) {      // 水から出た岩
      P.rect(x + 2, y, w - 4, 3, ROCK[0]); P.rect(x, y + 3, w, WY + 12 - y, '#a89e88'); P.rect(x + 2, y, w - 4, 1, ROCK[2]); P.rect(x, y + 3, 2, WY + 12 - y, '#c8bea6'); P.rect(x + w - 3, y + 3, 3, WY + 12 - y, '#7a7260');
      for (i = x + 3; i < x + w - 4; i += 6) P.rect(i, y + 6 + (r() * 8 | 0), 3, 2, '#8a8270');
      P.rect(x - 1, WY - 1, w + 2, 2, '#e8fffa');      // 岩にあたる波
    } else {
      P.rect(x, y, w, 7, ROCK[0]); P.rect(x, y, w, 2, GRASS[0]); P.rect(x, y, w, 1, GRASS[1]); P.rect(x, y + 5, w, 2, ROCK[3]);
      for (i = x + 2; i < x + w - 3; i += 5) P.rect(i, y + 3, 3, 1, ROCK[1]);
      P.poly([[x + 3, y + 7], [x + w - 3, y + 7], [x + w / 2, y + 15]], ROCK[3]); P.poly([[x + 6, y + 7], [x + w / 2, y + 7], [x + w / 2 - 2, y + 12]], ROCK[1]);
    }
  }
  function urchin(P, r, x, w) {      // ウニ（とげ）: 岩場に並ぶ
    for (var i = x + 6; i + 5 <= x + w; i += 12) {
      var k;
      for (k = 0; k < 9; k++) { var an = Math.PI + k * Math.PI / 8; P.line(i, GY - 3, i + Math.cos(an) * 8, GY - 3 + Math.sin(an) * 9, 1, k % 2 ? '#2a2038' : '#4a3a5a'); }
      P.disc(i, GY - 3, 4, '#1e1628'); P.px(i - 1, GY - 5, '#8a7aa0');
    }
    P.rect(x, GY - 1, w, 1, '#6a6456');
  }
  // 幹の木はだ（たてにねじれた、からみあう筋）。wd(y) = その高さの太さ
  function bark(P, x, y0, y1, wd) {
    var q = R.Paint, w = 0, y; for (y = y0; y < y1; y++) w = Math.max(w, wd(y)); w = Math.ceil(w) + 4;
    P.ctx.drawImage(q.bake(w, Math.max(1, Math.ceil(y1 - y0)), ['#2a1c12', '#3e2c1e', '#54402c', '#6c543c', '#886c4e', '#a88a68'], function (X, Y) {
      var hw = wd(y0 + Y) / 2, dx = X - w / 2; if (Math.abs(dx) > hw) return null; var u = dx / hw, wx = X + Math.sin(Y * 0.045 + x) * 5 + (q.vn(X, Y, 16, 64, 7) - 0.5) * 9, t = 0.56 - u * 0.34 + (q.vn(wx * 2 + 512, Y, 8, 128, 8) - 0.5) * 0.9 + (q.hash(X, Y, 3) - 0.5) * 0.1; return Math.abs(u) > 0.94 ? t - 0.2 : t;
    }, 0.8), Math.round(x - w / 2), Math.round(y0));
  }
  function gajumaru(P, r, x, top) {      // ガジュマルの大きな幹（奥）
    var w = 30 + (r() * 16 | 0), y, i;
    bark(P, x, top, GY, function (y2) { var k = (y2 - top) / (GY - top); return w * (0.7 + 0.5 * k * k); });
    for (i = 0; i < 7; i++) { var bx = x - w / 2 + r() * w; P.rect(bx, top + r() * 30, 1, GY - top - 20 - r() * 20, i % 2 ? '#3a2a1c' : '#8a7054'); }
    for (i = -3; i <= 3; i++) { P.line(x + i * 6, GY - 16, x + i * 15, GY, 3, '#54402c'); P.line(x + i * 6, GY - 17, x + i * 15, GY - 2, 1, '#886c4e'); }      // 根
    for (i = 0; i < 5; i++) { var ax = x - 50 + r() * 100; P.rect(ax, top - 6, 1, 30 + r() * (GY - top - 60), '#6a5238'); }      // 気根
  }
  function thorns(P, r, x, w) {      // イバラ（森のとげ）
    var i, h;
    for (i = x + 2; i < x + w - 2; i += 5) { h = 6 + (r() * 9 | 0); P.line(i, GY, i + (r() * 10 - 5), GY - h, 2, r() < 0.5 ? '#4a2e44' : '#5e3a52'); }
    for (i = x + 3; i < x + w - 2; i += 6) { h = 5 + (r() * 9 | 0); var tx = i + (r() * 6 - 3); P.poly([[i - 2, GY], [i + 2, GY], [tx, GY - h - 3]], r() < 0.5 ? '#7a4a68' : '#8a5878'); P.px(tx, GY - h - 3, '#f4e0ec'); }
    for (i = x + 6; i < x + w - 6; i += 17 + (r() * 9 | 0)) { P.disc(i, GY - 5 - (r() * 6 | 0), 2, '#c8284a'); }      // 赤い実
    P.rect(x, GY - 1, w, 1, '#3a2434');
  }
  // 大ガジュマル（TREE）: 奥の葉むら・幹・太い枝。幹は当たりのある壁（S.blocks）、枝は S.plats、つるは 82_chabana_vine.js
  function bigTree(P, r) {
    var x0 = TREE[0], w = TREE[1], top = GY - TREE[2], cx = x0 + w / 2, y, i, x, c = P.ctx, LV = ['#1c5230', '#246236', '#2a6e3c', '#1f5a34'];
    var sh = R.mk(1210, 150 - TOP), sg = sh.getContext('2d'), sm = sg.createLinearGradient(0, 0, 1210, 0);      // 木の中の暗がり（高い所で、遠くの浜が見えないように）。左右のはしは、だんだんうすく
    for (y = TOP; y < 150; y++) { sg.fillStyle = 'rgba(22,66,40,' + (y < 20 ? 1 : Math.max(0, 1 - (y - 20) / 130)).toFixed(3) + ')'; sg.fillRect(0, y - TOP, 1210, 1); }
    sm.addColorStop(0, 'rgba(0,0,0,0)'); sm.addColorStop(0.1, '#000'); sm.addColorStop(0.9, '#000'); sm.addColorStop(1, 'rgba(0,0,0,0)'); sg.globalCompositeOperation = 'destination-in'; sg.fillStyle = sm; sg.fillRect(0, 0, 1210, 150 - TOP); c.drawImage(sh, 8030, TOP);
    var LH0 = Math.max(360, 60 - TOP), LW = 1190; R.Paint.inShape(c, R.Paint.tex('leaf', DEEPP, { seed: 2, r: 9, n: 700 }), LW, LH0, function (g) {      // 左右のふちと、奥の葉むら（空をかくす）
      for (i = 0; i < 90; i++) { y = r() * 330; g.beginPath(); g.ellipse((r() < 0.5 ? 0 : 1100) + 30 + r() * 30, y, 30 + r() * 26, 14 + r() * 10, 0, 0, Math.PI * 2); g.fill(); }
      for (i = 0; i < 520; i++) { x = 60 + r() * 1080; y = r() * (TOP * -1 + 10) * (0.55 + 0.45 * Math.sin((x - 60) / 1080 * Math.PI)); g.beginPath(); g.ellipse(x, y, 26 + r() * 30, 12 + r() * 12, 0, 0, Math.PI * 2); g.fill(); }
    }, 3, 8040, TOP);
    for (i = 0; i < 60; i++) { x = 8130 + r() * 1020; y = TOP + 20 + r() * 300; c.fillStyle = 'rgba(255,255,200,.10)'; c.fillRect(x, y, 2 + r() * 3, 30 + r() * 60); }      // こもれび
    [[-1, -60, 190, 30], [1, -90, 230, 40], [-1, -150, 240, 36], [1, -170, 260, 30], [-1, 30, 150, 22], [1, 10, 120, 18]].forEach(function (b) {      // 奥の太い枝（絵だけ）
      for (i = 0; i < b[2]; i++) { var u = i / b[2], th = Math.max(3, 15 * (1 - u)); P.rect(cx + b[0] * (w / 2 - 4 + i), b[1] - u * b[3] - Math.sin(u * 3) * 6, 1, th, '#4a3826'); P.rect(cx + b[0] * (w / 2 - 4 + i), b[1] - u * b[3] - Math.sin(u * 3) * 6, 1, 2, '#6a5238'); }
    });
    bark(P, cx, top, GY, function (y2) { return w + 26 * Math.pow((y2 - top) / (GY - top), 6); });      // 幹
    for (i = 0; i < 16; i++) { x = x0 + 8 + r() * (w - 18); y = top + r() * 60; P.rect(x, y, 1 + (r() < 0.3 ? 1 : 0), GY - y - 10 - r() * 80, r() < 0.5 ? '#3e2e20' : '#6e563c'); }      // 縦のすじ（からみあった気根）
    for (i = 0; i < 9; i++) { x = x0 + 10 + r() * (w - 24); y = top + 30 + r() * (TREE[2] - 70); P.ell(x, y, 5 + r() * 4, 7 + r() * 5, '#3e2e20'); P.ell(x - 1, y - 1, 3 + r() * 2, 4 + r() * 3, '#4a3826'); }      // うろ
    for (i = -4; i <= 4; i++) P.line(cx + i * 9, GY - 22, cx + i * 22, GY, 4, i % 2 ? '#5a4430' : '#4a3826');      // 板根
    P.rect(x0 - 5, top, w + 10, 5, '#7a6046'); P.rect(x0 - 5, top, w + 10, 2, GRASS[0]); P.rect(x0 - 5, top, w + 10, 1, GRASS[1]);      // 幹のてっぺん（こけ）
    for (i = x0 - 4; i < x0 + w + 4; i += 4) if (r() < 0.6) P.rect(i, top - 1 - (r() * 2 | 0), 1, 2, GRASS[1]);
    for (i = 0; i < 26; i++) { x = x0 - 30 + r() * (w + 60); y = top + 8 + r() * (TREE[2] - 30); if (x < x0 + 4 || x > x0 + w - 6) c.drawImage(R.Paint.bush(18, 11, r() < 0.5 ? LEAFP : GRP, i % 5 + 1), Math.round(x - 9), Math.round(y - 5)); }      // 幹にからむ葉
  }
  function flag(P, x, base) {      // 帝国の旗（立てた棒）
    P.rect(x, base - 52, 2, 52, '#5a5e6a'); P.rect(x + 2, base - 52, 18, 12, '#a00a1e'); P.rect(x + 2, base - 52, 18, 1, '#e0405a'); P.rect(x + 9, base - 49, 4, 6, '#1a0a12'); P.rect(x + 7, base - 47, 8, 2, '#1a0a12');
    P.rect(x - 2, base - 2, 6, 2, '#3a3e4c');
  }
  function barricade(P, x) {      // 帝国の柵
    P.rect(x, GY - 16, 40, 4, '#e8c030'); for (var i = 0; i < 40; i += 8) P.rect(x + i, GY - 16, 4, 4, '#2a2a30');
    P.rect(x + 3, GY - 16, 2, 16, '#5a5e6a'); P.rect(x + 35, GY - 16, 2, 16, '#5a5e6a'); P.rect(x + 16, GY - 24, 8, 8, '#a00a1e'); P.rect(x + 18, GY - 22, 4, 4, '#ffffff');
  }

  // 遠景（960x270）: エメラルドの海と、水平線の島かげ・リーフの白い波
  function buildFar() {
    var cv = R.mk(960, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(4301), x, i, q = R.Paint, T = Math.PI * 2 / 960;
    c.drawImage(q.peak(960, 24, ['#8cbcd8', '#9ccae2', '#b0d8ea', '#c6e6f2'], function (X) { return 24 - Math.max(0, 5 + 4 * Math.sin(X * T * 3 + 1) + 3 * Math.sin(X * T * 7) + (X > 520 && X < 800 ? 9 * Math.sin((X - 520) / 280 * Math.PI) : 0)); }, 6), 0, 126);      // 遠い島かげ
    // 沖の藍 → リーフ → 浅いエメラルド
    c.drawImage(q.bake(960, R.H - 150, ['#1f7cc0', '#2a96d0', '#38b4d8', '#50ccd4', '#74e0d0', '#a4f0de', '#dcfcf0'], function (X, Y) {
      var rf = 14 + 2 * Math.sin(X * T * 5) + 1.5 * Math.sin(X * T * 11), t = Y < rf ? 0.1 + Y * 0.012 : 0.42 + Math.min(0.34, (Y - rf) * 0.006), m = q.fbm(X, Y * 2.2, 64, 32, 14);
      t += (q.vn(X, Y, 32, 4, 11) - 0.5) * 0.26 + (q.vn(X, Y, 16, 2, 12) - 0.5) * 0.16; if (Y > rf + 6 && m > 0.6) t -= 0.2; return t;      // 浅い海の底の、サンゴのかげ
    }, 1), 0, 150);
    for (x = 0; x < 960; x += 3) { var y = 164 + Math.round(2 * Math.sin(x * T * 5)); if (r() < 0.8) P.rect(x, y, 3, 1, '#ffffff'); if (r() < 0.45) P.rect(x, y + 1, 2, 1, '#e4fff8'); if (r() < 0.25) P.rect(x, y - 1, 2, 1, '#ffffff'); }      // リーフの白波
    for (i = 0; i < 110; i++) { x = r() * 960 | 0; var yy = 170 + (r() * 90 | 0); P.rect(x, yy, 2 + (r() * 7 | 0), 1, r() < 0.5 ? '#d8fff4' : '#ffffff'); }
    for (i = 0; i < 2; i++) { x = 200 + i * 430; P.rect(x, 157, 12, 3, '#f4f8ff'); P.rect(x + 3, 154, 5, 3, '#d8e4f4'); }      // 沖の船
    return cv;
  }
  // 中景（左右がつながる 960x270）: 低い丘・さとうきび畑・白い砂浜・赤がわらの家・ヤシ
  function buildMid() {
    var cv = R.mk(960, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(4302), x, y, i, T = Math.PI * 2 / 960;
    var q = R.Paint, MID = ['#2c7a4c', '#3c9054', '#54a860', '#74c06c', '#9cd884', '#c8f0a0'], top = function (X) { return 30 + 12 * Math.sin(X * T * 2) + 7 * Math.sin(X * T * 5 + 2) + 3 * Math.sin(X * T * 11); };
    q.inShape(c, q.tex('leaf', MID, { seed: 1, r: 5, n: 1500 }), 960, 180, function (g) { for (x = 0; x < 960; x++) g.fillRect(x, 176 - top(x), 1, 60); }, 3);      // 林におおわれた低い丘
    c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.34; c.drawImage(q.bake(960, 60, ['#1c5a48'], function (X, Y) { return q.fbm(X + 300, Y * 1.6, 64, 64, 9) < 0.42 ? 0 : null; }, 0), 0, 116); c.restore();
    for (i = 0; i < 11; i++) {      // さとうきび畑・牧草地（丘の上の、明るい四角。うねのすじ）
      x = i * 88 + (r() * 34 | 0); y = 152 + (i % 3) * 6; var fw = 44 + (r() * 26 | 0), fh = 7 + (i % 2) * 4, C0 = i % 3 === 1 ? ['#c8a86a', '#b08c50', '#dcc48a'] : ['#94d468', '#6cb450', '#c4f08c'];
      for (var k = 0; k < fh; k++) { P.rect(x - k * 0.7, y + k, fw + k * 1.4, 1, C0[k % 2]); } P.rect(x, y, fw, 1, C0[2]); for (k = 0; k < fw; k += 5) P.rect(x + k, y + 1, 1, fh - 1, C0[1]);
    }
    q.put(c, q.tex('sand', SANDP, { seed: 3 }), 0, 174, 960, R.H - 174); P.rect(0, 174, 960, 2, '#fffdf0');
    for (x = 0; x < 960; x += 20) if (r() < 0.8) c.drawImage(q.bush(26 + (r() * 14 | 0), 14, r() < 0.5 ? LEAFP : GRP, (x / 20 | 0) % 6 + 1), x - 6, 163);      // 浜のうしろの、しげみ
    for (i = 0; i < 9; i++) {      // 赤がわらの家
      x = 30 + i * 106 + (r() * 30 | 0); y = 158 + (r() * 8 | 0);
      P.rect(x, y, 26, 176 - y, '#f4ecdc'); P.rect(x + 20, y, 6, 176 - y, '#d2c6ae'); P.rect(x, y + 1, 26, 1, '#b0a48c'); for (k = 0; k < 8; k++) { P.rect(x - 3 + k, y - k, 32 - k * 2, 1, k % 2 ? '#c8553c' : '#a84430'); } for (k = 0; k < 8; k++) P.rect(x + 1 + k * 3, y - 6, 1, 6, '#e07a5a'); P.rect(x + 4, y - 8, 18, 1, '#fff6e6'); P.rect(x - 3, y, 32, 1, '#fff6e6'); P.rect(x + 5, y + 5, 5, 5, '#7ab8d0'); P.rect(x + 15, y + 4, 6, 176 - y - 4, '#8a6a44');
    }
    for (i = 0; i < 10; i++) {      // ヤシ
      x = 20 + i * 96 + (r() * 40 | 0); var th = 30 + (r() * 18 | 0);
      q.palm(c, x, 177, th, 17, PALMP, i);
    }
    return cv;
  }

  function build(S, BG) {
    var cv = R.mk(S.len, (R.ChabMaze ? R.ChabMaze.BOT : R.H) - TOP), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(4182), x, i, k, z;
    c.translate(0, -TOP);      // ここから先は、世界の座標でそのまま描ける
    // ---- 奥の飾り ----
    for (x = 60; x < 1280; x += 170) { if (r() < 0.6) palm(P, r, x + (r() * 40 | 0), GY, 70 + (r() * 30 | 0)); adan(P, r, x + 80 + (r() * 30 | 0), GY); }
    stone(P, r, 0, GY - 14, 500, 14); hibiscus(P, r, 60, GY - 14, 120); hibiscus(P, r, 330, GY - 14, 90);
    flag(P, 700, GY); flag(P, 1190, GY);
    // 茶花の町
    SLABS.forEach(function (s, n) { if (s[3] === 'roof') house(P, r, s, n); });
    [[1300, 30], [1788, 10], [2075, 40], [3150, 60], [3478, 50], [3748, 50], [4185, 24]].forEach(function (q) { hibiscus(P, r, q[0], GY, q[1]); });
    palm(P, r, 2090, GY, 96); palm(P, r, 3500, GY, 104); palm(P, r, 4212, GY, 90);
    // 広場: 大きなガジュマルと、井戸、帝国の旗と柵
    gajumaru(P, r, 2790, 60);
    c.drawImage(R.Paint.bush(210, 84, DEEPP, 3), 2690, 12); for (i = 0; i < 9; i++) c.drawImage(R.Paint.bush(70 + (r() * 30 | 0), 38, i % 3 ? LEAFP : GRP, i % 6 + 1), Math.round(2690 + (i % 5) * 34 + r() * 14), Math.round(10 + (i / 5 | 0) * 26 + r() * 10));
    P.rect(2600, GY - 18, 34, 18, ROCK[1]); P.rect(2598, GY - 20, 38, 4, ROCK[2]); P.rect(2602, GY - 44, 3, 26, '#7a5a38'); P.rect(2629, GY - 44, 3, 26, '#7a5a38'); P.poly([[2596, GY - 44], [2638, GY - 44], [2617, GY - 56]], '#c2503a'); P.rect(2616, GY - 44, 1, 14, '#5a4028'); P.rect(2613, GY - 30, 7, 6, '#8a6a44');
    flag(P, 2520, GY); flag(P, 3070, GY); barricade(P, 2930); barricade(P, 2460);
    // 浜と崖
    SLABS.forEach(function (s) { if (s[3] === 'cliff') cave(P, r, s); });
    for (x = 4210; x < 7000; x += 210) { z = x + (r() * 80 | 0); if (S.ground.some(function (g) { return z > g[0] + 20 && z < g[1] - 20; }) && !SLABS.some(function (s) { return z > s[0] - 30 && z < s[0] + s[2] + 30; })) palm(P, r, z, GY, 80 + (r() * 30 | 0)); }
    for (x = 6720; x < 6990; x += 90) adan(P, r, x + (r() * 30 | 0), GY);
    flag(P, 5560, GY);
    // ガジュマルの森（奥の幹と、こもれび）
    bigTree(P, r);
    for (x = 7060; x < 9180; x += 150 + (r() * 60 | 0)) { k = -20 + (r() * 40 | 0); if (x < 8380 || x > 8650) gajumaru(P, r, x, k); }
    for (i = 0; i < 56; i++) { x = 6990 + i * 39.4 + r() * 16; c.drawImage(R.Paint.bush(104, 58, i % 3 ? DEEPP : LEAFP, i % 9 + 1), Math.round(x - 30), Math.round(-78 + (i % 4) * 22 + r() * 12)); }
    for (i = 0; i < 16; i++) { x = 7040 + i * 136 + (r() * 50 | 0); var gr = c.createLinearGradient(x, 20, x + 40, GY); gr.addColorStop(0, 'rgba(255,255,200,.22)'); gr.addColorStop(1, 'rgba(255,255,200,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(x, 10); c.lineTo(x + 14, 10); c.lineTo(x + 60, GY); c.lineTo(x + 26, GY); c.closePath(); c.fill(); }
    for (x = 7020; x < 9180; x += 34 + (r() * 40 | 0)) { for (k = 0; k < 5; k++) { var an = -Math.PI / 2 + (k - 2) * 0.5; P.line(x, GY, x + Math.cos(an) * 10, GY + Math.sin(an) * 12, 1, k % 2 ? GRASS[0] : GRASS[2]); } }      // シダ
    flag(P, 7940, GY); flag(P, 8450, GY);
    // 岬
    for (x = 9220; x < 11000; x += 130) { z = x + (r() * 60 | 0); if (S.ground.some(function (g) { return z > g[0] + 20 && z < g[1] - 20; })) { if (r() < 0.5) adan(P, r, z, GY); else hibiscus(P, r, z, GY, 30); } }
    flag(P, 10300, GY); flag(P, 10840, GY); barricade(P, 10600);
    // 岬の白い浜: ハイビスカスと、岬の標柱
    for (x = 11020; x < 11980; x += 110) hibiscus(P, r, x + (r() * 30 | 0), GY, 24 + (r() * 30 | 0));
    palm(P, r, 11140, GY, 100); palm(P, r, 11900, GY, 110);
    P.rect(11930, GY - 60, 10, 60, '#f4f0e4'); P.rect(11930, GY - 60, 2, 60, '#ffffff'); P.rect(11938, GY - 60, 2, 60, '#c8c0b0'); P.rect(11927, GY - 64, 16, 5, '#c2503a'); P.rect(11926, GY - 3, 18, 3, ROCK[1]);
    // ---- 入り江（水）----
    for (i = 0; i + 1 < S.ground.length; i++) {
      var x0 = S.ground[i][1], x1 = S.ground[i + 1][0];
      c.drawImage(R.Paint.bake(x1 - x0, R.H - WY, ['#0e5c8c', '#1a7eac', '#2a9ec4', '#40bed0', '#68dcd4', '#a8f4e4'], function (X, Y) { return 0.86 - Y / (R.H - WY) * 0.7 + (R.Paint.vn(X, Y, 32, 8, i + 5) - 0.5) * 0.4 + (R.Paint.vn(X, Y, 16, 4, i + 6) - 0.5) * 0.24; }, 1), x0, WY);
      P.rect(x0, WY, x1 - x0, 1, '#e8fffa'); P.rect(x0, WY + 1, x1 - x0, 1, '#a8f4ec'); for (k = 0; k < 10; k++) P.rect(x0 + (r() * (x1 - x0 - 8) | 0), WY + 4 + (r() * 44 | 0), 3 + (r() * 6 | 0), 1, '#c8fff4');
    }
    // ---- 地面 ----
    S.ground.forEach(function (g) {
      var a = g[0], b = g[1], xx, col, q;
      var pt = R.Paint, HG = R.H - GY;
      for (xx = a; xx < b; xx += 20) {
        var w = Math.min(20, b - xx); z = zone(xx);
        if (z === 'town') { pt.put(c, pt.tex('brick', TOWNP, { bw: 256 / 13, bh: 256 / 20, seed: 3 }), xx, GY, w, HG); P.rect(xx, GY, w, 1, '#fffbf0'); P.rect(xx, GY + 1, w, 1, '#eee6d4'); }      // 石だたみ
        else if (z === 'forest') { pt.put(c, pt.tex('strata', DIRTP, { band: 32, seed: 6 }), xx, GY, w, HG); if (r() < 0.24) { q = GY + 10 + (r() * 30 | 0); for (col = 0; col < 14; col++) P.px(xx + 3 + col * 0.6 + Math.sin(col) * 1.5, q + col, '#a4825c'); } lawn(P, r, xx, w, GY); }      // 草と土（木の根）
        else if (z === 'cape') { pt.put(c, pt.tex('rock', LIMEP, { seed: 9, cw: 32, ch: 256 / 11, crack: 1.3 }), xx, GY, w, HG); lawn(P, r, xx, w, GY); }      // 草ののった石灰岩
        else {      // 砂
          pt.put(c, pt.tex('sand', SANDP, { seed: 3 }), xx, GY, w, HG); P.rect(xx, GY, w, 1, '#fffdf4'); P.rect(xx, GY + 1, w, 1, '#fbf3da');
          if (r() < 0.12) { q = xx + (r() * 12 | 0); P.rect(q, GY + 3, 3, 2, '#ffd0d8'); P.px(q + 1, GY + 2, '#ff9ab0'); } else if (r() < 0.12) { q = xx + (r() * 8 | 0); P.rect(q, GY + 5, 6, 2, '#b8a888'); P.rect(q, GY + 5, 6, 1, '#f4ecd8'); P.rect(q + 2, GY + 4, 1, 1, '#f4ecd8'); }      // 貝がら・白いサンゴのかけら
        }
      }
      var dg = c.createLinearGradient(0, GY + 10, 0, R.H); dg.addColorStop(0, 'rgba(50,34,20,0)'); dg.addColorStop(1, 'rgba(50,34,20,.3)'); c.fillStyle = dg; c.fillRect(a, GY + 10, b - a, HG - 10);
      if (b < S.len) { P.rect(b - 5, GY, 5, R.H - GY, ROCK[3]); P.rect(b - 5, GY, 5, 2, ROCK[2]); for (q = GY + 6; q < R.H; q += 8) P.rect(b - 4, q, 3, 2, ROCK[4]); }      // 入り江のふちの岩
      if (a > 0) { P.rect(a, GY, 5, R.H - GY, ROCK[3]); P.rect(a, GY, 5, 2, ROCK[2]); for (q = GY + 4; q < R.H; q += 8) P.rect(a + 1, q, 3, 2, ROCK[4]); }
    });
    if (R.ChabMaze) R.ChabMaze.paint(P, c, R.rng(4190), S);      // 地下の洞くつ・道の穴・地底の川・石碑（82_chabana_maze.js）
    // ---- 段・板・足場・とげ・立て札 ----
    S.blocks.forEach(function (b) { if (b === TREE) return; if (zone(b[0]) === 'town') crate(P, b[0], GY - b[2], b[1], b[2]); else if (zone(b[0]) === 'forest') { stone(P, r, b[0], GY - b[2], b[1], b[2]); P.rect(b[0], GY - b[2], b[1], 3, GRASS[0]); P.rect(b[0], GY - b[2], b[1], 1, GRASS[1]); } else stone(P, r, b[0], GY - b[2], b[1], b[2]); });
    SLABS.forEach(function (s) { if (s[3] === 'roof') roof(P, r, s); else cliff(P, r, s); });
    S.plats.forEach(function (p) { z = zone(p[0]); if (p[1] > GY && R.ChabMaze) R.ChabMaze.ledge(P, r, p); else if (z === 'forest') branch(P, r, p[0], p[1], p[2]); else ledge(P, r, p[0], p[1], p[2], z); });
    S.spikes.forEach(function (q) { if (zone(q[0]) === 'forest') thorns(P, r, q[0], q[1]); else urchin(P, r, q[0], q[1]); });
    S.signs.forEach(function (q) { P.rect(q[0] + 4, GY - 44, 3, 44, '#7a5a38'); P.rect(q[0] + 55, GY - 44, 3, 44, '#7a5a38'); P.rect(q[0], GY - 72, 62, 30, '#5a4028'); P.rect(q[0] + 2, GY - 70, 58, 26, '#fbf4e0'); P.rect(q[0] + 2, GY - 70, 58, 2, '#e8283c'); P.disc(q[0] + 56, GY - 72, 3, '#e8283c'); P.px(q[0] + 56, GY - 72, '#ffd36a'); });
    return cv;
  }

  // ================= 進行 =================
  function st() { return G.chb || (G.chb = { flee: [], hint: {}, friend: null, splash: 0 }); }
  function start(fromCheckpoint) {
    var keep = fromCheckpoint && G.chb ? G.chb.hint : {}, oldK = G.chb ? G.chb.k : null, oldM = G.chb ? G.chb.m : null;
    G.chb = { flee: [], hint: keep, friend: null, splash: 0 };
    if (R.ChabMaze) { R.ChabMaze.init(G.S); R.ChabMaze.start(fromCheckpoint, oldM); }      // 迷路: 地下の洞くつ・鍵と大門・抜け道（82_chabana_maze.js）
    if (R.ChabTrick) R.ChabTrick.start(fromCheckpoint, oldK);      // トリッキーな仕掛け（82_chabana_trick.js）
    for (var i = 0; i < NPCS.length; i++) G.chb.flee[i] = G.storyDone && G.storyDone[i] ? 999 : 0;      // もう会った所には、立っていない
    if (!fromCheckpoint) { G.hibiMet = false; G.hibiHint = null; }
  }
  function hint(key, str, col) { var Z = st(); if (Z.hint[key]) return; Z.hint[key] = 1; G.toast = { str: str, col: col || '#ffe9a8', t: 0 }; }
  function overWater(x) { var g = G.S.ground; for (var i = 0; i < g.length; i++) if (x >= g[i][0] && x <= g[i][1]) return false; return true; }
  function update(X) {
    var Z = st(), p = G.pl, i;
    if (G.state !== 'play') return;
    if (R.ChabVine) R.ChabVine.update(X);      // つるの仕掛け（82_chabana_vine.js）
    if (R.ChabTrick) R.ChabTrick.update(X);      // トリッキーな仕掛け（82_chabana_trick.js）
    if (R.ChabMaze) R.ChabMaze.update(X);      // 迷路（82_chabana_maze.js）
    // 入り江に落ちた: 波にさらわれて、岸へ戻る（やり直しにはしない）
    if (p.y > WY + 14 && overWater(p.x) && !G.bossDefeated) {
      var c = p.chars[p.who];
      X.burst(p.x, WY + 2, 18, ['#a8f4ec', '#ffffff', '#5fe0d0'], 3.2, 26, 0.12);
      c.hp = Math.max(1, c.hp - 10); p.hurtFlash = 8; p.hurtFaceT = 50; if (G.stg) { G.stg.dmg += 10; G.stg.hurts++; }
      p.x = p.safeX; p.y = GY; p.vx = 0; p.vy = 0; p.ground = true; p.inv = 90; p.flipT = 0; p.jumps = 0; p.airDashed = 0; p.kusari = null; if (!G.cross) p.st = 'free'; if (Z.v) Z.v.on = null;
      X.text(p.x, p.y - 40, '-10', '#7ad8ff'); X.toast('波にさらわれた…… 岸へ戻った', '#7ad8ff'); R.snd('hurt'); X.shake(3);
      X.fx({ type: 'ring', x: p.x, y: p.y - 14, life: 20, r: 30, col: '#a8f4ec' });
    }
    // あの子: 会話が済んだら、走って逃げる
    for (i = 0; i < NPCS.length; i++) if (G.storyDone[i] && Z.flee[i] < 999) { if (Z.flee[i] === 0) R.snd('dash'); Z.flee[i]++; if (Z.flee[i] > 90) Z.flee[i] = 999; }
    // 道の案内（はじめの 1 回だけ）
    if (p.x > 1330 && p.x < 1500) hint('town', '上の屋根づたいでも、下の通りでも進める ― 好きな道で、あの子を追え');
    if (p.x > 4250 && p.x < 4400) hint('beach', '崖の上と、崖の下の浜 ― 入り江に落ちると、波にさらわれる');
  }
  // あの子の、いまの立ち位置（82_chabana_boss.js の drawHi が描く）。いなければ null
  function npc() {
    var Z = st(), i, q, u, tk = G.talk;
    if (Z.friend) return { x: Z.friend.x, y: Z.friend.y, face: Z.friend.face, st: 'friend', t: G.t };
    var pr = R.ChabTrick ? R.ChabTrick.npc() : null; if (pr) return pr;      // いたずら中（82_chabana_trick.js）
    for (i = 0; i < NPCS.length; i++) {
      q = NPCS[i]; u = Z.flee[i];
      if (u >= 999) continue;
      if (Math.abs(q.x - G.cam.x - R.W / 2) > R.W) continue;
      if (u > 0) return { x: q.x + u * 3.6, y: q.y - Math.abs(Math.sin(u * 0.16)) * 30 - u * 0.5, face: 1, st: 'run', t: u };
      var speak = !!(tk && G.state === 'talk' && tk.lines[tk.i] && tk.lines[tk.i].who === 'hibi');
      return { x: q.x, y: q.y, face: G.pl.x < q.x ? -1 : 1, st: speak ? 'speak' : 'wait', t: G.t };
    }
    return null;
  }
  // 入り江のきらめき（55_render.js の renderMid から。地形の絵の上に、少しだけ動くものを足す）
  function draw(fg, cam) {
    var g = G.S.ground, i, k, x0, x1, x;
    if (R.ChabMaze) R.ChabMaze.draw(fg, cam);      // 迷路: 花びら・鍵・抜け道・大門（82_chabana_maze.js）
    if (R.ChabTrick) R.ChabTrick.draw(fg, cam);      // トリッキーな仕掛け（82_chabana_trick.js）
    if (R.ChabVine) R.ChabVine.draw(fg, cam);      // つる・木の実（82_chabana_vine.js）
    for (i = 0; i + 1 < g.length; i++) {
      x0 = g[i][1]; x1 = g[i + 1][0]; if (x1 < cam - 10 || x0 > cam + R.W + 10) continue;
      fg.fillStyle = 'rgba(255,255,255,.75)';
      for (k = 0; k < 6; k++) { x = x0 + 4 + ((k * 23 + (G.t >> 2)) % (x1 - x0 - 12)); fg.fillRect(Math.round(x - cam), WY + (k % 2), 5, 1); }
      fg.fillStyle = 'rgba(168,244,236,.6)';
      for (k = 0; k < 5; k++) { x = x0 + 4 + ((k * 37 + 200 - (G.t >> 3) % 200) % (x1 - x0 - 12)); fg.fillRect(Math.round(x - cam), WY + 8 + k * 9, 6, 1); }
    }
  }
  R.Chabana = { build: build, far: buildFar, mid: buildMid, start: start, update: update, draw: draw, npc: npc, st: st, hint: hint, SLABS: SLABS, NPCS: NPCS, TOP: TOP };
})();
