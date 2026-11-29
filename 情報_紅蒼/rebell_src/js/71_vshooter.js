// 第2章 第4話（指宿）: 縦スクロールのシューティング。R.VShooter（入口の形は 70_shooter.js の R.Shooter と同じ）。
//   自機 = 大倉 咲が操る大きなマンタ。紅と蒼が背に乗り、切りかえ（Q・E）で前に出る子と弾が変わる（紅 = 広がる重い弾、蒼 = まっすぐ速い弾）。
//   たまりんは竜の姿で、ときどき上を横切って火を吐き、アイテムを落とす。ボム = 紅蒼交錯（ゲージ 100 で 1 回、二人そろって）。
//   体力は本編の紅と蒼の HP（G.pl.chars）。回復薬も使える。二人とも倒れたらゲームオーバー。中ボスを越えていれば、そこから再開。
//   画面: 480x270 のまん中に縦長の戦場（幅 FW = 192）、左右のあいた所に HUD。絵は本編と同じ細かさ（1 ドット = 本編の 1 ドット）。
//   舞台: 朝の指宿。夜明けの海 → 知林ヶ島への砂の道 → 砂むしの浜と湯けむりの町 → 菜の花畑 → 長崎鼻の灯台 → ボス「帝国機亀 アスピドケロン」（竜宮の亀の機械要塞）。
//   会話のキー: ibusuki（出撃の前。戦場の絵の上）/ ibusuki_boss（ボスが浮かび上がったとき）/ ibusuki_end（倒したあと）。R.TALKS に無ければ飛ばす。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp;
  var FW = 192, FH = 270, FX = 144;          // 戦場の幅・高さ・左はし（480x270 の中）
  var MID_AT = 62 * 60, BOSS_AT = 122 * 60;   // 中ボスとボスの出るコマ（道中の時計 Z.st。中ボスとボスがいる間は止まる）
  var LEN = 5600;                             // 背景の長さ（ドット）
  var SPEED = (5600 - 270) / BOSS_AT;         // 背景の流れる速さ（ドット / コマ）。ボスが出るときに、ちょうど背景のいちばん上（長崎鼻の先の外海）に着く
  var SEG = { sea: 0, sandbar: 1250, town: 2250, field: 3350, cape: 4350 };      // 背景の区間の始まり（下から数えた位置）
  var BOSS_NAME = '帝国機亀 アスピドケロン', BOSS_SUB = 'IMPERIAL MECHA TORTOISE  -  ASPIDOCHELONE';
  var MID_NAME = '帝国装甲艇 トリトン', MID_SUB = 'IMPERIAL GUNBOAT  -  TRITON';
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff', tamarin: '#48b762' };

  var Z = null;                // 中身（null = まだ始めていない）
  var cv = null, cx = null;    // 480x270 の裏キャンバス
  var BG = null;               // 背景の長い 1 枚（FW x LEN）
  var SP = null;               // 絵
  var rng = Math.random, seedN = null, ckpt = 0, snap = null, talked = {};

  // ---------------------------------------------------------------- 絵（はじめて使うときに 1 回だけ作る）
  function can(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  function hex(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  // 文字の行で描く（'.' = 透明）
  function rows(r, pal) {
    var w = 0, i; for (i = 0; i < r.length; i++) w = Math.max(w, r[i].length);
    var a = can(w, r.length), g = a[1];
    for (var y = 0; y < r.length; y++) for (var x = 0; x < r[y].length; x++) { var ch = r[y][x]; if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }
    return a[0];
  }
  // 1 ドットずつ塗る関数で描く。f(x, y) が色（なしは null）を返す
  function paint(w, h, f) {
    var a = can(w, h), g = a[1], im = g.createImageData(w, h), d = im.data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var c = f(x, y); if (!c) continue;
      var q = typeof c === 'string' ? hex(c) : c, k = (y * w + x) * 4;
      d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = q.length > 3 ? q[3] : 255;
    }
    g.putImageData(im, 0, 0); return a[0];
  }
  // ふちどり（透明でないドットのまわりに 1 ドット）
  function rim(src, col) {
    var w = src.width + 2, h = src.height + 2, a = can(w, h), g = a[1], s = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
    var q = hex(col), im = g.createImageData(w, h), d = im.data;
    function on(x, y) { return x >= 0 && y >= 0 && x < src.width && y < src.height && s[(y * src.width + x) * 4 + 3] > 0; }
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      if (on(x - 1, y - 1)) continue;
      if (on(x - 2, y - 1) || on(x, y - 1) || on(x - 1, y - 2) || on(x - 1, y)) { var k = (y * w + x) * 4; d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = 255; }
    }
    g.putImageData(im, 0, 0); g.drawImage(src, 1, 1); return a[0];
  }
  function white(src) { var a = can(src.width, src.height), g = a[1]; g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, src.width, src.height); return a[0]; }

  function buildSprites() {
    SP = {};
    // マンタ（上から見た形。頭が上）: 幅 44 x 高さ 30。しっぽは別に描く
    SP.manta = rim(paint(44, 30, function (x, y) {
      var cx0 = 21.5, dx = Math.abs(x - cx0), u = y / 29;
      // 翼の半幅: 前はとがり、まん中がいちばん広く、後ろへすぼむ
      var half = y < 4 ? 6 + y * 1.2 : y < 15 ? 10 + (y - 4) * 1.1 : 22 - (y - 15) * 1.25;
      if (y >= 25) half = Math.max(0, 6 - (y - 25) * 1.4);
      // 頭びれ（2 本の角のような）
      if (y < 5 && dx >= 5 && dx <= 8 && y >= (dx - 5)) return '#3c4a8a';
      if (dx > half) return null;
      var edge = half - dx;
      if (edge < 1.2) return '#9fb0e8';      // 翼のふちの明るい線
      var shade = (dx / 22) + u * 0.3;
      if (dx < 3 && y > 6 && y < 24) return '#2b356e';      // 背骨
      if ((x + y * 2) % 9 === 0 && dx > 6 && edge > 2) return '#4c5ca8';      // 斑点
      return shade < 0.45 ? '#38458a' : shade < 0.75 ? '#303c7c' : '#26306a';
    }), '#0c0a24');
    SP.tail = rows(['m', 'm', 'm', 'n', 'n', 'n', 'n', '.n', '.n'], { m: '#2b356e', n: '#1e2756' });
    // 乗り手（上から見た頭と肩）。紅 = 橙の髪・桃の服・大鎌、蒼 = 青い髪のポニーテール・紫の服・刀、咲 = 黒髪・紺の服
    SP.kurenai = rim(rows([
      '...hHh...',
      '..hHHHh..',
      '.hHHHHHh.',
      '.hHHhHHh.',
      '..hHHHh..',
      '.pPPPPPp.',
      'pPPpPpPPp',
      '.pP...Pp.'
    ], { h: '#c84a24', H: '#f0683a', p: '#a82c6a', P: '#e8408c' }), '#1a0a20');
    SP.aoi = rim(rows([
      '...bBb...',
      '..bBBBb..',
      '.bBBBBBb.',
      '.bBBbBBb.',
      '..bBBBb..',
      '.vVVbVVv.',
      'vVVVbVVVv',
      '.vV.b.Vv.',
      '....b....'
    ], { b: '#1f3cb0', B: '#2f5cf0', v: '#6a32a8', V: '#8a4ac8' }), '#0a0a24');
    SP.saki = rim(rows([
      '..kKKk..',
      '.kKKKKk.',
      '.kKKKKk.',
      '..kKKk..',
      '.nNNNNn.',
      'nNNwwNNn',
      '.nN..Nn.'
    ], { k: '#14121e', K: '#2c2838', n: '#1c2850', N: '#2e3c74', w: '#e8e8f4' }), '#06061a');
    SP.scythe = rows(['.www', 'w...', 'w...', '.k..', '.k..', '.k..'], { w: '#f4f4ff', k: '#5a3a2a' });
    SP.blade = rows(['w', 'w', 'w', 'w', 'g', 'k'], { w: '#dff4ff', g: '#ffd36a', k: '#3a2a4a' });
    // たまりんの竜（上から。頭が下 = 下へ向かって火を吐く）: 26 x 30
    SP.dragon = rim(rows([
      '..........gg..........',
      '.........gGGg.........',
      '.........gGGg.........',
      'w.......gGGGGg.......w',
      'ww......gGGGGg......ww',
      'wWw....gGGGGGGg....wWw',
      'wWWw..gGGGLLGGGg..wWWw',
      '.wWWwgGGGLLLLGGGgwWWw.',
      '..wWWGGGGLLLLGGGGWWw..',
      '...wWGGGGLLLLGGGGWw...',
      '....wgGGGLLLLGGGgw....',
      '......gGGGLLGGGg......',
      '......yGGGGGGGGy......',
      '.....yy.gGGGGg.yy.....',
      '........gGooGg........',
      '........GeGGeG........',
      '........gGGGGg........',
      '.........gppg.........',
      '..........rr..........'
    ], { g: '#1f8f5f', G: '#3fbf7f', L: '#8fefb8', w: '#2a7a54', W: '#58d08e', y: '#ffd23c', o: '#f9b905', e: '#102818', p: '#ff9fb0', r: '#b02c14' }), '#0a2014');
    // 敵: 帝国のドローン（本編のドローンの色）12x12
    SP.drone = [0, 1].map(function (f) {
      return rim(rows([
        f ? 'pp......pp' : '.pp....pp.',
        f ? '.pp....pp.' : 'pp......pp',
        '..aAAAAa..',
        '..AcccCA..',
        '..AcRRcA..',
        '..AcRRcA..',
        '..AcccCA..',
        '..aAAAAa..',
        f ? '.pp....pp.' : 'pp......pp',
        f ? 'pp......pp' : '.pp....pp.'
      ], { p: '#cfc9e4', a: '#6d6799', A: '#9d97c4', c: '#cfc9e4', C: '#e8e4f8', R: '#37e6ff' }), '#120c28');
    });
    // 戦闘機（下向き）14x14
    SP.jet = rim(rows([
      '......aa......',
      '......AA......',
      '.....aAAa.....',
      '.....AAAA.....',
      'r...aAAAAa...r',
      'Ra.aAAyyAAa.aR',
      'RAAAAAyyAAAAAR',
      '.aAAAAAAAAAAa.',
      '...aAAAAAAa...',
      '.....aAAa.....',
      '.....ARRA.....',
      '......RR......'
    ], { a: '#4a3a7a', A: '#7a64b8', y: '#37e6ff', r: '#a00a1e', R: '#ff2036' }), '#100822');
    // 警備艇（海の上。上から）16 x 26。砲台は別に描く
    SP.boat = rim(paint(16, 26, function (x, y) {
      var half = y < 6 ? 2 + y * 1.0 : y < 22 ? 7.5 : 7.5 - (y - 21) * 0.6, dx = Math.abs(x - 7.5);
      if (dx > half) return null;
      if (half - dx < 1) return '#c8c4dc';
      if (y >= 9 && y <= 11) return '#a00a1e';
      if (y >= 14 && y <= 19 && dx < 4) return '#6a6290';
      return '#8a84a8';
    }), '#100c22');
    // 機雷（海に浮く）11x11
    SP.mine = rim(paint(11, 11, function (x, y) {
      var dx = x - 5, dy = y - 5, d = Math.sqrt(dx * dx + dy * dy);
      if ((dx === 0 || dy === 0) && d <= 5.2 && d > 3.4) return '#c8c0dc';
      if (d > 3.6) return null;
      if (d < 1.3) return '#ff2036';
      return dx + dy < 0 ? '#5a5070' : '#3a3250';
    }), '#0c0a1c');
    // 砲台（陸の上。土台）14x14
    SP.turret = rim(paint(14, 14, function (x, y) {
      var dx = Math.abs(x - 6.5), dy = Math.abs(y - 6.5);
      if (dx + dy > 9) return null;
      if (dx + dy > 8) return '#c8c4dc';
      if (dx < 3 && dy < 3) return '#a00a1e';
      return (x + y) % 2 ? '#6a6290' : '#5c5482';
    }), '#100c22');
    // 戦車（砂の道。下へ進む）14x16
    SP.tank = rim(paint(14, 16, function (x, y) {
      if (x < 3 || x > 10) return (y % 3 === 0) ? '#2a2438' : '#4a4260';
      return y < 2 || y > 13 ? '#6a6290' : '#8a84a8';
    }), '#100c22');
    // 大型輸送機（P を落とす）34x26
    SP.carrier = rim(paint(34, 26, function (x, y) {
      var dx = Math.abs(x - 16.5);
      var half = y < 8 ? 4 + y * 0.6 : y < 14 ? 16.5 : y < 20 ? 6 : 4 - (y - 20) * 0.5;
      if (dx > half) return null;
      if (half - dx < 1) return '#c8c4dc';
      if (y >= 9 && y <= 12 && dx > 6) return (x % 4 < 2) ? '#a00a1e' : '#ffd36a';
      if (dx < 3 && y < 7) return '#37e6ff';
      return dx < 5 ? '#8a84a8' : '#6a6290';
    }), '#100c22');
    // 中ボス: 装甲艇トリトン（上から）52 x 64
    SP.triton = rim(paint(52, 64, function (x, y) {
      var dx = Math.abs(x - 25.5), half = y < 14 ? 6 + y * 1.2 : y < 54 ? 23 : 23 - (y - 53) * 2;
      if (dx > half) return null;
      if (half - dx < 1.2) return '#d8d4ec';
      if (y > 18 && y < 24) return x % 6 < 3 ? '#a00a1e' : '#7a0818';
      if (dx < 9 && y > 28 && y < 48) return (x + y) % 2 ? '#6a6290' : '#625a86';
      if (dx > 18) return '#4a4268';
      return '#8a84a8';
    }), '#0c0a1c');
    // ボス: 竜宮の亀の機械要塞（上から。頭が下 = 自機のほう）。甲羅 104 x 92、頭と足は別
    SP.shell = rim(paint(104, 92, function (x, y) {
      var dx = (x - 51.5) / 51.5, dy = (y - 45.5) / 45.5, d = dx * dx + dy * dy;
      if (d > 1) return null;
      if (d > 0.9) return '#c8b894';      // 甲羅のふち（真鍮）
      // 六角の甲板もよう
      var hx = Math.floor((x + (Math.floor(y / 16) % 2) * 9) / 18), hy = Math.floor(y / 16);
      var lx = (x + (Math.floor(y / 16) % 2) * 9) % 18, ly = y % 16;
      if (lx === 0 || ly === 0) return '#2a3a2e';
      if (d < 0.12) return '#a00a1e';      // まん中の紋の台
      var tone = ((hx * 7 + hy * 3) % 3);
      return tone === 0 ? '#5a6e4a' : tone === 1 ? '#4e6242' : '#62785a';
    }), '#0a1008');
    SP.crest = rows([
      '..yyy..',
      '.yRRRy.',
      'yRyRyRy',
      'yRRyRRy',
      'yRyRyRy',
      '.yRRRy.',
      '..yyy..'
    ], { y: '#ffd36a', R: '#a00a1e' });
    SP.head = rim(paint(26, 24, function (x, y) {
      var dx = (x - 12.5) / 12.5, dy = (y - 10) / 13; if (dx * dx + dy * dy > 1) return null;
      if (y > 14 && Math.abs(x - 12.5) < 6 && y < 19) return '#2a3a2e';      // あご
      if ((x === 7 || x === 18) && y === 12) return '#ff2036';      // 赤い目
      if ((x === 7 || x === 18) && y === 11) return '#ff9a9a';
      return y < 6 ? '#6a8456' : '#7c9866';
    }), '#0a1008');
    SP.flipper = rim(paint(22, 12, function (x, y) {
      var dx = (x - 11) / 11, dy = (y - 6) / 6; if (dx * dx + dy * dy > 1) return null;
      return x % 5 === 0 ? '#4e6242' : '#6a8456';
    }), '#0a1008');
    SP.gun = rim(paint(12, 12, function (x, y) {
      var dx = x - 5.5, dy = y - 5.5, d = Math.sqrt(dx * dx + dy * dy); if (d > 5.6) return null;
      if (d < 2) return '#ff2036';
      return d > 4.5 ? '#d8d4ec' : '#6a6290';
    }), '#0c0a1c');
    // アイテム
    SP.itemP = rim(rows(['.PPPP.', 'PPwwPP', 'PPwPwP', 'PPwwPP', 'PPwPPP', '.PPPP.'], { P: '#ff4fa0', w: '#ffffff' }), '#2a0a1a');
    SP.itemH = rim(rows(['.GGGG.', 'GGwGGG', 'GwwwGG', 'GGwGGG', 'GGGGGG', '.GGGG.'], { G: '#3ad070', w: '#ffffff' }), '#062a10');
    SP.itemC = rim(rows(['..cC..', '.cCCw.', 'cCCCCw', 'cCCCCC', '.cCCC.', '..cC..'], { c: '#ff4fb0', C: '#9a7aff', w: '#ffffff' }), '#160a2a');
    SP.star = rim(rows(['..y..', '.yYy.', 'yYYYy', '.yYy.', '..y..'], { y: '#ffb02a', Y: '#ffe98a' }), '#2a1600');
    // 敵弾（ふち + 芯）
    SP.eb = {};
    [['r', '#ff3c6a', '#ffe0ea'], ['o', '#ff9a2a', '#fff2b0'], ['v', '#b46aff', '#f0e0ff'], ['c', '#2ad0ff', '#e8fbff']].forEach(function (q) {
      SP.eb[q[0]] = [2, 3].map(function (r) {
        return paint(r * 2 + 1, r * 2 + 1, function (x, y) {
          var d = (x - r) * (x - r) + (y - r) * (y - r);
          if (d > r * r + 0.5) return null;
          return d <= (r * 0.55) * (r * 0.55) + 0.5 ? q[2] : d > (r - 0.7) * (r - 0.7) ? '#1a0a2a' : q[1];
        });
      });
    });
    // 自機の弾: 蒼 = 細い青い針、紅 = 桃の三日月
    SP.needle = rows(['w', 'C', 'C', 'c', 'c', 'c'], { w: '#ffffff', C: '#8af0ff', c: '#2a9cff' });
    SP.crescent = rows(['.pPPPp.', 'pPwwwPp', 'Pw...wP', 'p.....p'], { p: '#c02a7a', P: '#ff4fb0', w: '#ffe0f0' });
    SP.fire = [0, 1, 2].map(function (f) {
      return paint(9, 9, function (x, y) {
        var d = Math.sqrt((x - 4) * (x - 4) + (y - 4) * (y - 4)) + (f === 1 ? 0.5 : 0);
        if (d > 4.3 - f * 0.4) return null;
        return d < 1.6 ? '#fff6c0' : d < 3 ? '#ffb02a' : '#ff5a2a';
      });
    });
    SP.white = {};
    ['manta', 'drone0', 'jet', 'boat', 'mine', 'turret', 'tank', 'carrier', 'triton', 'shell', 'head', 'gun'].forEach(function (k) {
      var s = k === 'drone0' ? SP.drone[0] : SP[k]; SP.white[k] = white(s);
    });
  }

  // ---------------------------------------------------------------- 背景（長い 1 枚。下 = 0 ドット目 = スタート、上へ進む）
  function noise(x, y, s) { var n = Math.sin(x * 12.9898 + y * 78.233 + s * 37.719) * 43758.5453; return n - Math.floor(n); }
  function smooth(x, y, s) {
    var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    var a = noise(xi, yi, s), b = noise(xi + 1, yi, s), c = noise(xi, yi + 1, s), d = noise(xi + 1, yi + 1, s);
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 陸の形: 区間ごとに、x（0..FW）と位置 w（下から）で 「海 / 砂 / 草 / 町 / 畑 / 道 / 岩」を返す
  function landAt(x, w) {
    var j = smooth(x / 18, w / 18, 3) * 10 - 5, k = smooth(w / 40, 1, 7) * 16;
    if (w < SEG.sandbar - 120) {      // 夜明けの海。小島がいくつか
      var isl = smooth(x / 26, w / 26, 11);
      if (isl > 0.78 && w > 200) return isl > 0.84 ? 'grass' : 'sand';
      return 'sea';
    }
    if (w < SEG.town) {      // 知林ヶ島: まん中を砂の道が島へ向かい、左上に島（緑）
      var bar = Math.abs(x - (96 + Math.sin(w / 140) * 18)) - (12 + k * 0.4 + j * 0.3);
      var island = Math.pow((x - 60) / 70, 2) + Math.pow((w - (SEG.town - 180)) / 260, 2);
      if (island < 1) return island < 0.7 ? (smooth(x / 9, w / 9, 5) > 0.55 ? 'tree' : 'grass') : 'sand';
      if (bar < 0) return 'sand';
      if (bar < 4) return 'shallow';
      return 'sea';
    }
    if (w < SEG.field) {      // 砂むしの浜と湯けむりの町: 左と右に陸、まん中は湾
      var lshore = 46 + j + Math.sin(w / 90) * 10, rshore = FW - 42 + j - Math.sin(w / 110) * 12;
      if (x < lshore - 14 || x > rshore + 14) return 'town';
      if (x < lshore || x > rshore) return 'beach';
      if (x < lshore + 5 || x > rshore - 5) return 'shallow';
      return 'sea';
    }
    if (w < SEG.cape) {      // 菜の花畑（陸）。右に海
      var shore = FW - 46 + j;
      if (x > shore + 5) return 'sea';
      if (x > shore) return 'shallow';
      if (x > shore - 6) return 'beach';
      if (Math.abs((w % 260) - 130) < 4 || Math.abs(x - 70 - Math.sin(w / 80) * 6) < 3) return 'road';
      return (w % 16) < 10 ? 'flower' : 'field';
    }
    // 長崎鼻: 右からのびる岬と灯台、その先は外海（ボスの海）
    var cape = Math.pow((x - 150) / 44, 2) + Math.pow((w - (SEG.cape + 260)) / 220, 2);
    if (cape < 1) return cape < 0.5 ? (smooth(x / 6, w / 6, 17) > 0.6 ? 'rock' : 'grass') : 'rock';
    if (cape < 1.15) return 'shallow';
    return 'sea';
  }
  var LC = {
    sea: [38, 92, 150], deep: [22, 60, 118], shallow: [86, 170, 190], sand: [232, 214, 170], beach: [222, 200, 152], grass: [86, 160, 82], tree: [44, 112, 64],
    town: [150, 90, 80], field: [112, 168, 74], flower: [246, 214, 52], road: [190, 178, 150], rock: [120, 112, 104]
  };
  function buildBg() {
    var a = can(FW, LEN), g = a[1], im = g.createImageData(FW, LEN), d = im.data;
    for (var py = 0; py < LEN; py++) {
      var w = LEN - 1 - py;
      for (var x = 0; x < FW; x++) {
        var t = landAt(x, w), c = LC[t];
        if (t === 'sea') { var n = smooth(x / 14, w / 10, 1); c = mix(LC.deep, LC.sea, n); if (noise(x, w, 2) > 0.985) c = mix(c, [220, 240, 255], 0.6); }
        else if (t === 'flower') { c = noise(x, w, 4) > 0.55 ? [255, 236, 96] : noise(x, w, 5) > 0.8 ? [110, 160, 64] : [242, 206, 44]; if ((w % 16) === 9) c = [120, 150, 60]; }
        else if (t === 'grass' || t === 'field') { c = mix(c, [60, 120, 60], noise(x, w, 6) * 0.35); if (t === 'grass' && smooth(x / 4, w / 4, 22) > 0.72) c = [40, 104, 58]; }
        else if (t === 'tree') { c = mix(c, [24, 80, 44], noise(x >> 1, w >> 1, 8) * 0.6); }
        else if (t === 'sand' || t === 'beach') { c = mix(c, [200, 180, 140], noise(x, w, 9) * 0.3); }
        else if (t === 'town') {      // 家の屋根の並び（ます目）。道は明るい灰色、ところどころに露天ぶろ（水色）
          var bx = Math.floor(x / 13), by = Math.floor(w / 11), lx = x % 13, ly = w % 11, nh = noise(bx, by, 21);
          if (lx < 2 || ly < 2) c = [176, 168, 156];
          else {
            c = nh > 0.92 ? [120, 206, 214] : [[176, 76, 64], [120, 124, 150], [214, 204, 184], [98, 122, 98], [150, 100, 70]][Math.floor(nh * 5) % 5];
            if (lx === 12 || ly === 2) c = mix(c, [30, 24, 34], 0.35);
            else if (lx === 2 || ly === 10) c = mix(c, [255, 255, 255], 0.2);
          }
        }
        else if (t === 'rock') { c = mix(c, [80, 74, 70], noise(x, w, 10) * 0.5); }
        var k = (py * FW + x) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    // 灯台（長崎鼻）
    var ly = LEN - 1 - (SEG.cape + 300);
    g.fillStyle = '#2a2430'; g.beginPath(); g.arc(158, ly, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f4f4ff'; g.beginPath(); g.arc(158, ly, 5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ff3c3c'; g.fillRect(156, ly - 2, 4, 4);
    // 竜宮神社の赤い屋根（岬のつけ根）
    var sy = LEN - 1 - (SEG.cape + 120);
    g.fillStyle = '#c8282c'; g.fillRect(166, sy - 6, 14, 10); g.fillStyle = '#ffd36a'; g.fillRect(166, sy - 1, 14, 1);
    // 町に帝国の旗（紅に金）
    for (var fy = SEG.town + 80; fy < SEG.field - 60; fy += 170) {
      var yy = LEN - 1 - fy; g.fillStyle = '#a00a1e'; g.fillRect(14, yy, 8, 6); g.fillStyle = '#ffd36a'; g.fillRect(17, yy + 2, 2, 2);
      g.fillStyle = '#a00a1e'; g.fillRect(FW - 20, yy - 60, 8, 6); g.fillStyle = '#ffd36a'; g.fillRect(FW - 17, yy - 58, 2, 2);
    }
    BG = a[0];
  }

  // ---------------------------------------------------------------- 状態
  function newZ() {
    return {
      t: 0, st: 0, vs: 0, scroll: 0, state: 'play', paused: false, x: FW / 2, y: FH - 40, inv: 120, cd: 0, power: 1, score: 0, shown: 0,
      chain: 0, chainT: 0, maxChain: 0, kills: 0, hits: 0, shots: [], eb: [], foes: [], items: [], fx: [], pops: [],
      cross: 100, crossT: 0, crossX: 0, crossY: 0, swapCd: 0, swapT: 0, boss: null, mid: null, warnT: 0, introT: 170, flashT: 0,
      tam: null, tamNext: 25 * 60, endT: 0, overT: 0, speech: null, speechCd: 0, ev: 0, shake: 0, resumeT: 0, bossDone: false, midDone: false
    };
  }
  function say(who, text, dur, force) {
    if (!force && (Z.speechCd > 0 || Z.speech)) return;
    Z.speech = { who: who, text: text, t: dur || 70 }; Z.speechCd = (dur || 70) + 40;
  }
  function front() { return G.pl.chars[G.pl.who]; }
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function both() { return !G.pl.chars.kurenai.down && !G.pl.chars.aoi.down; }
  function pinch() { var c = front(); return c.hp <= c.max * 0.25 || G.pl.chars[other(G.pl.who)].down; }

  function fx(x, y, kind, col, n) {
    for (var i = 0; i < (n || 8); i++) { var a = rng() * Math.PI * 2, s = 0.5 + rng() * 2; Z.fx.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 16 + (rng() * 14 | 0), c: col || '#ffd36a', k: kind || 'spark' }); }
  }
  function boom(x, y, big) { Z.fx.push({ x: x, y: y, t: big ? 30 : 18, max: big ? 30 : 18, k: 'boom', r: big ? 22 : 10 }); fx(x, y, 'spark', '#ffb02a', big ? 18 : 8); }
  function pop(x, y, s, c) { Z.pops.push({ x: x, y: y, s: s, c: c || '#ffffff', t: 40 }); }

  // ---------------------------------------------------------------- 敵
  var DEF = {
    drone: { hp: 3, r: 6, pts: 100, spr: function () { return SP.drone[(Z.t >> 3) & 1]; } },
    jet: { hp: 5, r: 6, pts: 200, spr: function () { return SP.jet; } },
    boat: { hp: 16, r: 8, pts: 400, spr: function () { return SP.boat; }, ground: true },
    mine: { hp: 6, r: 5, pts: 150, spr: function () { return SP.mine; }, ground: true },
    turret: { hp: 22, r: 7, pts: 500, spr: function () { return SP.turret; }, ground: true },
    tank: { hp: 18, r: 7, pts: 450, spr: function () { return SP.tank; }, ground: true },
    carrier: { hp: 70, r: 15, pts: 2000, spr: function () { return SP.carrier; } }
  };
  function spawn(kind, x, y, o) {
    var d = DEF[kind], e = { kind: kind, x: x, y: y, hp: d.hp, max: d.hp, r: d.r, t: 0, flash: 0, vx: 0, vy: 0, cd: 40 + (rng() * 40 | 0) };
    for (var k in (o || {})) e[k] = o[k];
    Z.foes.push(e); return e;
  }
  function aim(x, y) { return Math.atan2(Z.y - y, Z.x - x); }
  function shoot(x, y, ang, sp, col, r) { Z.eb.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, c: col || 'r', r: r || 0 }); }
  function fan(x, y, ang, n, spread, sp, col, r) { for (var i = 0; i < n; i++) shoot(x, y, ang + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0), sp, col, r); }
  function ring(x, y, n, sp, col, off, r) { for (var i = 0; i < n; i++) shoot(x, y, (off || 0) + i * Math.PI * 2 / n, sp, col, r); }

  function updFoe(e) {
    e.t++;
    if (DEF[e.kind].ground) e.y += Z.vs;
    switch (e.kind) {
      case 'drone':
        e.y += e.vy || 1.1; e.x += Math.sin((e.t + (e.ph || 0)) / 20) * (e.amp || 0.8);
        if (--e.cd <= 0 && e.y < FH - 80) { e.cd = 70 + (rng() * 50 | 0); shoot(e.x, e.y, aim(e.x, e.y), 1.6, 'r'); }
        break;
      case 'jet':      // 上から速く入り、途中で横へ曲がって去る
        if (e.t < 50) e.y += 2.6; else { e.y += 0.6; e.x += e.dir * 2.2; }
        if (e.t === 40) fan(e.x, e.y, aim(e.x, e.y), 3, 0.5, 2.0, 'o');
        break;
      case 'boat':
        e.x += Math.sin(e.t / 40) * 0.3;
        if (--e.cd <= 0 && e.y > 10 && e.y < FH - 60) { e.cd = 100; fan(e.x, e.y, aim(e.x, e.y), 3, 0.42, 1.6, 'r'); }
        break;
      case 'mine': break;
      case 'turret':
        if (--e.cd <= 0 && e.y > 10 && e.y < FH - 70) { e.cd = 90; fan(e.x, e.y, aim(e.x, e.y), 5, 0.9, 1.4, 'v'); }
        break;
      case 'tank':
        e.y += 0.25;
        if (--e.cd <= 0 && e.y > 10 && e.y < FH - 60) { e.cd = 80; shoot(e.x, e.y, aim(e.x, e.y), 1.9, 'o'); }
        break;
      case 'carrier':
        e.y += e.y < 50 ? 0.8 : 0.12;
        if (--e.cd <= 0 && e.y > 20) { e.cd = 70; ring(e.x, e.y, 12, 1.3, 'c', e.t / 30); }
        break;
    }
    if (e.flash > 0) e.flash--;
    if (e.y > FH + 30 || e.y < -80 || e.x < -40 || e.x > FW + 40) e.gone = true;
  }
  function killFoe(e, byCross) {
    e.dead = true; Z.kills++; G.kills = (G.kills || 0) + 1;
    var d = DEF[e.kind], mult = 1 + Math.min(7, Math.floor(Z.chain / 8));
    Z.chain++; Z.chainT = 70; Z.maxChain = Math.max(Z.maxChain, Z.chain);
    Z.score += d.pts * mult; pop(e.x, e.y - 6, String(d.pts * mult), '#ffe98a');
    boom(e.x, e.y, e.kind === 'carrier' || e.kind === 'turret' || e.kind === 'boat');
    R.snd(e.kind === 'carrier' ? 'explosion' : 'enemy_die');
    if (!byCross) Z.cross = Math.min(200, Z.cross + (e.kind === 'carrier' ? 8 : 1.2));
    if (e.kind === 'mine') ring(e.x, e.y, 8, 1.2, 'o');      // 機雷は、こわすと弾がはじける
    if (e.drop) dropItem(e.x, e.y, e.drop);
    else if (rng() < (e.kind === 'drone' ? 0.06 : 0.18)) dropItem(e.x, e.y, 'star');
    if (R.GX && R.GX.gainExp) { var lv = G.pl.lv; R.GX.gainExp(e.kind === 'carrier' ? 6 : 1); G.toast = null; if (G.pl.lv > lv) pop(Z.x, Z.y - 22, 'LEVEL UP!', '#ffe04a'); }
    if (Z.chain > 0 && Z.chain % 20 === 0) say('tamarin', 'すごいすごい！', 50);
  }
  function hurtFoe(e, dmg) {
    if (e.dead || e.inv) return;
    e.hp -= dmg; e.flash = 3; Z.score += 2;
    if (e.hp <= 0) killFoe(e, Z.crossT > 0);
  }
  function dropItem(x, y, k) { Z.items.push({ x: x, y: y, k: k, vy: -1.2, t: 0 }); }

  // ---------------------------------------------------------------- 台本（道中の出来事。t = 秒）
  function line(kind, n, x0, dx, gap, o) { var L = []; for (var i = 0; i < n; i++) L.push([kind, x0 + dx * i, i * gap, o]); return L; }
  var SCRIPT = [];
  function at(sec, list) { list.forEach(function (q) { SCRIPT.push({ t: Math.round(sec * 60) + q[2], kind: q[0], x: q[1], o: q[3] || {} }); }); }
  (function () {
    at(3, line('drone', 5, 40, 28, 14, { amp: 0.6 }));
    at(8, line('drone', 5, 150, -28, 14, { amp: 0.6 }));
    at(13, [['boat', 50, 0], ['boat', 140, 30]]);
    at(17, line('mine', 6, 24, 29, 10));
    at(21, line('jet', 3, 30, 10, 18, { dir: 1 }).concat(line('jet', 3, 160, -10, 18, { dir: -1 })));
    at(27, line('drone', 8, 20, 22, 10, { amp: 1.2, vy: 1.3 }));
    at(32, [['carrier', 96, 0, { drop: 'P' }]]);
    at(38, [['boat', 30, 0], ['boat', 96, 20], ['boat', 162, 40]]);
    at(43, line('tank', 3, 88, 9, 60).concat(line('mine', 4, 40, 36, 20)));
    at(49, line('jet', 4, 20, 14, 14, { dir: 1 }));
    at(53, line('drone', 6, 96, 0, 16, { amp: 2.2 }));
    at(57, [['tank', 96, 0], ['tank', 100, 50]]);
    // 中ボス（MID_AT = 62 秒。中ボスがいる間は、この時計は止まる）
    at(64, [['turret', 22, 0], ['turret', 170, 0], ['drone', 96, 30]]);      // 湯けむりの町（左右が陸）
    at(69, line('drone', 6, 60, 14, 12, { amp: 1.6 }));
    at(74, [['turret', 26, 0], ['turret', 166, 40], ['boat', 96, 20]]);
    at(79, line('jet', 3, 170, -12, 16, { dir: -1 }).concat(line('jet', 3, 20, 12, 16, { dir: 1 })));
    at(84, [['carrier', 60, 0, { drop: 'H' }], ['drone', 140, 20], ['drone', 160, 30]]);      // 菜の花畑
    at(89, line('tank', 4, 30, 30, 30));
    at(95, line('drone', 10, 14, 18, 8, { amp: 1.0, vy: 1.4 }));
    at(100, [['turret', 40, 0], ['turret', 110, 0], ['drone', 96, 20], ['drone', 76, 40], ['drone', 116, 40]]);
    at(106, line('jet', 5, 30, 32, 10, { dir: 1 }));      // 長崎鼻
    at(111, [['carrier', 130, 0, { drop: 'C' }], ['boat', 40, 30], ['boat', 70, 60]]);
    at(116, line('drone', 6, 160, -24, 10, { amp: 0.8 }));
    SCRIPT.sort(function (a, b) { return a.t - b.t; });
  })();
  function runScript() {
    while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].t <= Z.st) {
      var q = SCRIPT[Z.ev++], o = {}; for (var k in q.o) o[k] = q.o[k];
      spawn(q.kind, q.x, DEF[q.kind].ground ? -16 : -12, o);
    }
  }

  // ---------------------------------------------------------------- たまりん（竜）の援護: 上を横切りながら、下へ火を吐き、アイテムを 1 つ落とす
  var TAM_LINES = [['ぼくもいるよー！', 'がおーっ！'], ['もえちゃえー！', 'えいっ！'], ['まかせて！', 'ふーっ！'], ['ぼくも てつだう！', 'がおーっ！']];
  function updTamarin() {
    if (!Z.tam && Z.t >= Z.tamNext && !Z.mid) {
      var dir = rng() < 0.5 ? 1 : -1, n = Z.tamCount = (Z.tamCount || 0) + 1;
      Z.tam = { x: dir > 0 ? -20 : FW + 20, y: 46, dir: dir, t: 0, dropped: false };
      Z.tamNext = Z.t + (Z.boss ? 14 : 24) * 60;
      var L = TAM_LINES[(n - 1) % TAM_LINES.length]; say('tamarin', L[0], 70, true);
    }
    var T = Z.tam; if (!T) return;
    T.t++; T.x += T.dir * 1.3; T.y = 46 + Math.sin(T.t / 14) * 5;
    if (T.t % 5 === 0 && T.x > 6 && T.x < FW - 6) Z.shots.push({ x: T.x, y: T.y + 12, vx: (rng() - 0.5) * 0.4, vy: 3.2, dmg: 1.4, k: 'fire', pierce: 1, tam: true });
    if (!T.dropped && Math.abs(T.x - FW / 2) < 4) { T.dropped = true; dropItem(T.x, T.y + 10, pinch() ? 'H' : Z.power < 4 ? 'P' : 'star'); }
    if (T.x < -30 || T.x > FW + 30) Z.tam = null;
  }

  // ---------------------------------------------------------------- 中ボス（装甲艇トリトン）とボス（機亀アスピドケロン）
  function startMid() {
    Z.mid = { x: FW / 2, y: -40, hp: 1200, max: 1200, t: 0, r: 20, flash: 0, leave: 0 };
    R.bgm('midboss'); say('kurenai', 'でっかい船！', 60, true);
  }
  function updMid() {
    var M = Z.mid; M.t++;
    if (M.y < 56 && !M.leave) M.y += 0.8;
    else if (!M.leave) {
      M.x = FW / 2 + Math.sin(M.t / 70) * 50;
      if (M.t % 50 === 0) fan(M.x, M.y + 20, aim(M.x, M.y + 20), 5, 0.8, 1.7, 'r');
      if (M.t % 120 === 60) ring(M.x, M.y, 16, 1.2, 'v', M.t / 40);
      if (M.t % 90 === 30) { fan(M.x - 16, M.y + 10, Math.PI / 2, 3, 0.6, 1.4, 'o'); fan(M.x + 16, M.y + 10, Math.PI / 2, 3, 0.6, 1.4, 'o'); }
      if (M.t > 25 * 60) M.leave = 1;
    } else M.y -= 1.2;
    if (M.flash > 0) M.flash--;
    if (M.hp <= 0 && !M.dead) {
      M.dead = true; Z.score += 20000; pop(M.x, M.y, '20000', '#ffe98a');
      for (var i = 0; i < 6; i++) boom(M.x + (rng() - 0.5) * 40, M.y + (rng() - 0.5) * 50, true);
      R.snd('boss_die'); Z.eb = []; dropItem(M.x - 10, M.y, 'P'); dropItem(M.x + 10, M.y, 'H');
      endMid();
    } else if (M.leave && M.y < -60) { dropItem(FW / 2, 20, 'P'); endMid(); }
  }
  function endMid() {
    Z.mid = null; Z.midDone = true; R.bgm((G.S && G.S.bgm) || 'city');
    ckpt = 1; snap = { score: Z.score, kills: Z.kills, maxChain: Z.maxChain, hits: Z.hits, st: Z.st, t: Z.t, scroll: Z.scroll };
    say('aoi', 'うん、抜けたね。', 60, true);
  }
  function startBoss() {
    Z.boss = { x: FW / 2, y: -70, hp: 3600, max: 3600, t: 0, phase: 0, flash: 0, rise: 0, guns: [{ dx: -30, dy: -16, hp: 60 }, { dx: 30, dy: -16, hp: 60 }, { dx: -26, dy: 20, hp: 60 }, { dx: 26, dy: 20, hp: 60 }], met: false };
    var ease = Math.max(0.6, 1 - 0.15 * ((G.stg && G.stg.retry) || 0));      // やり直すたび、ボスの体力 −15%（下限 60%）
    Z.boss.hp = Z.boss.max = Math.round(3600 * ease);
    Z.warnT = 200; R.bgm('boss');
  }
  function bossGunPos(B, g) { return { x: B.x + g.dx, y: B.y + g.dy }; }
  function updBoss() {
    var B = Z.boss; B.t++;
    if (Z.warnT > 0) return;
    if (B.y < 70) { B.y += 0.7; if (B.y >= 70 && !B.met) { B.met = true; if (!talked.boss && hasTalk('ibusuki_boss')) { talked.boss = true; Z.eb = []; Z.shots = []; talk('ibusuki_boss'); return; } } return; }
    var ph = B.hp > B.max * 0.6 ? 0 : B.hp > B.max * 0.3 ? 1 : 2;
    if (ph !== B.phase) { B.phase = ph; Z.eb = []; dropItem(B.x, B.y + 40, 'P'); Z.shake = 12; R.snd('roar'); if (ph === 2) say('tamarin', 'まけないもん！', 70, true); }
    B.x = FW / 2 + Math.sin(B.t / 120) * (ph === 2 ? 34 : 22);
    var t = B.t;
    // 甲羅の砲台（残っているもの）
    B.guns.forEach(function (g, i) {
      if (g.hp <= 0) return;
      var p = bossGunPos(B, g);
      if ((t + i * 23) % (ph === 0 ? 90 : 70) === 0) fan(p.x, p.y, aim(p.x, p.y), 3, 0.5, 1.5, 'r');
    });
    var hx = B.x, hy = B.y + 52;      // 頭（口）
    if (ph === 0) {
      if (t % 100 === 50) ring(hx, hy, 14, 1.2, 'c', t / 50);
    } else if (ph === 1) {
      if (t % 6 === 0) shoot(hx, hy, Math.PI / 2 + Math.sin(t / 25) * 1.0, 1.9, 'v');      // 首をふって、うずを吐く
      if (t % 110 === 0) ring(hx, hy, 20, 1.0, 'o', t / 40);
    } else {
      if (t % 5 === 0) { shoot(hx, hy, Math.PI / 2 + Math.sin(t / 18) * 1.2, 2.1, 'v'); shoot(hx, hy, Math.PI / 2 - Math.sin(t / 18) * 1.2, 2.1, 'c'); }
      if (t % 80 === 0) fan(hx, hy, aim(hx, hy), 7, 1.1, 1.8, 'r');
    }
    if (B.flash > 0) B.flash--;
    if (B.t > 100 * 60 && !B.dead) { B.timeout = true; B.hp = 0; }      // 時間切れ: 沈んでいく（クリアにはなる）
    if (B.hp <= 0 && !B.dead) {
      B.dead = true; B.deadT = 0; Z.eb = []; R.snd('boss_die');
      if (!B.timeout) { Z.score += 50000; pop(B.x, B.y, '50000', '#ffe98a'); }
      say('tamarin', 'やったぁー！', 90, true);
    }
  }
  function updBossDead() {
    var B = Z.boss; B.deadT++;
    if (B.deadT % 6 === 0 && B.deadT < 120) boom(B.x + (rng() - 0.5) * 90, B.y + (rng() - 0.5) * 80, true);
    B.y += 0.25; Z.shake = B.deadT < 120 ? 4 : 0;
    if (B.deadT === 150) { Z.boss = null; Z.bossDone = true; Z.endT = 90; R.bgm((G.S && G.S.bgm) || 'city'); }
  }

  // ---------------------------------------------------------------- 自機
  function fire() {
    var who = G.pl.who, p = Z.power, i;
    if (who === 'aoi') {      // 蒼: まっすぐ速い連射（針）
      if (Z.cd > 0) return; Z.cd = 4;
      var n = [1, 2, 3, 4][p - 1], gap = 5;
      for (i = 0; i < n; i++) Z.shots.push({ x: Z.x + (i - (n - 1) / 2) * gap, y: Z.y - 14, vx: 0, vy: -7.5, dmg: 1.5, k: 'needle' });
      if (Z.t % 8 === 0) R.snd('slash_blue1');
    } else {      // 紅: 広がる重い弾（三日月。貫通）
      if (Z.cd > 0) return; Z.cd = 10;
      var m = [3, 3, 5, 7][p - 1], sp = [0.28, 0.42, 0.62, 0.84][p - 1];
      for (i = 0; i < m; i++) { var a = -Math.PI / 2 + (i / (m - 1) - 0.5) * sp; Z.shots.push({ x: Z.x, y: Z.y - 12, vx: Math.cos(a) * 4.4, vy: Math.sin(a) * 4.4, dmg: i === (m - 1) / 2 ? 6 : 4, k: 'crescent', pierce: 2 }); }
      R.snd('slash_red1');
    }
  }
  function updPlayer() {
    var s = I.down.dash ? 1.1 : 2.2, mx = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), my = (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0);
    if (mx && my) { mx *= 0.7071; my *= 0.7071; }
    var dg = I.drag; if (dg && (dg.dx || dg.dy)) { Z.x += dg.dx / 4; Z.y += dg.dy / 4; dg.dx = 0; dg.dy = 0; }
    Z.x = clamp(Z.x + mx * s, 12, FW - 12); Z.y = clamp(Z.y + my * s, 20, FH - 16);
    if (Z.cd > 0) Z.cd--; if (Z.inv > 0) Z.inv--; if (Z.swapCd > 0) Z.swapCd--; if (Z.swapT > 0) Z.swapT--;
    if (I.down.attack || I.down.jump || I.down.shot || Z.auto) fire();
  }
  function hurtPlayer() {
    if (Z.inv > 0 || Z.crossT > 0 || (R.VShooter.debug && R.VShooter.debug.god)) return;
    var p = G.pl, c = front();
    c.hp = Math.max(0, c.hp - Math.ceil(c.max * 0.25)); Z.hits++; if (G.stg) { G.stg.hurts++; G.stg.dmg = (G.stg.dmg || 0) + 1; }
    Z.inv = 110; Z.eb = Z.eb.filter(function (b) { return Math.hypot(b.x - Z.x, b.y - Z.y) > 40; });
    Z.power = Math.max(Math.min(Z.power, 2), Z.power - 1); Z.shake = 8; Z.chain = 0;
    R.snd('hurt'); fx(Z.x, Z.y, 'spark', '#ffffff', 12);
    say(p.who, p.who === 'kurenai' ? 'いったぁ！' : 'っ……！', 50, true);
    if (c.hp <= 0) {
      c.down = true; var o = other(p.who);
      if (!p.chars[o].down) { p.who = o; Z.inv = 150; R.snd('switch'); say('saki', o === 'kurenai' ? '紅さん、お願いします！' : '蒼さん、お願いします！', 80, true); }
      else { Z.state = 'over'; Z.overT = 60; boom(Z.x, Z.y, true); R.snd('explosion'); }
    }
  }
  function useCross() {
    if (Z.cross < 100 || !both() || Z.crossT > 0) { R.snd('deny'); return; }
    Z.cross -= 100; Z.crossT = 90; Z.crossX = Z.x; Z.crossY = Z.y; Z.inv = Math.max(Z.inv, 150);
    R.snd('cross'); Z.eb = []; Z.shake = 10;
    Z.foes.forEach(function (e) { if (e.y > -10) hurtFoe(e, 40); });
    if (Z.mid) { Z.mid.hp -= 60; Z.mid.flash = 6; }
    if (Z.boss && !Z.boss.dead && Z.boss.y >= 70) { Z.boss.hp -= 90; Z.boss.flash = 6; }
    say('kurenai', '紅蒼――', 40, true);
  }
  function usePotion() {
    var p = G.pl, c = front(), ow = other(p.who), o = p.chars[ow];
    if (!(p.potions > 0) || (c.hp >= c.max && !o.down)) { R.snd('deny'); return; }
    p.potions--; R.snd('potion');
    if (o.down) { o.down = false; o.hp = Math.round(o.max * 0.5); say('tamarin', ow === 'kurenai' ? 'くれない！' : 'あおい！', 60, true); }
    c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.6)); pop(Z.x, Z.y - 14, 'HP+', '#9dffb0');
  }
  function swap() {
    var p = G.pl, to = other(p.who);
    if (p.chars[to].down) { R.snd('deny'); return; }
    if (Z.swapCd > 0) return;
    p.who = to; Z.swapCd = 30; Z.swapT = 12; R.snd('switch');
    say(to, to === 'kurenai' ? 'あたしの番！' : '私が撃つね', 50);
  }

  // ---------------------------------------------------------------- 1 コマ
  function step() {
    Z.t++; if (Z.speechCd > 0) Z.speechCd--; if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.introT > 0) Z.introT--; if (Z.flashT > 0) Z.flashT--; if (Z.resumeT > 0) Z.resumeT--; if (Z.shake > 0) Z.shake--;
    if (Z.crossT > 0) { Z.crossT--; if (Z.crossT === 70) say('aoi', '――交錯！', 40, true); }
    if (Z.chainT > 0 && --Z.chainT === 0) Z.chain = 0;
    Z.vs = 0;
    if (!Z.mid && !Z.boss && !Z.bossDone) { Z.st++; var s0 = Z.scroll; Z.scroll = Math.min(LEN - FH, Z.st * SPEED); Z.vs = Z.scroll - s0; }
    if (Z.st === MID_AT && !Z.midDone && !Z.mid) startMid();
    if (Z.st === BOSS_AT && !Z.boss && !Z.bossDone) startBoss();
    if (Z.warnT > 0) Z.warnT--;
    if (!Z.mid && !Z.boss) runScript();
    updTamarin();
    if (Z.state === 'play') updPlayer();
    var i, j, e, b, s;
    for (i = 0; i < Z.foes.length; i++) updFoe(Z.foes[i]);
    if (Z.mid) updMid();
    if (Z.boss) { if (Z.boss.dead) updBossDead(); else updBoss(); }
    if (G.state !== 'shoot') return;      // ボスの前の会話が始まった
    // 自機の弾
    for (i = 0; i < Z.shots.length; i++) {
      s = Z.shots[i]; s.x += s.vx; s.y += s.vy;
      if (s.y < -10 || s.y > FH + 10 || s.x < -10 || s.x > FW + 10) { s.dead = true; continue; }
      for (j = 0; j < Z.foes.length && !s.dead; j++) {
        e = Z.foes[j]; if (e.dead || e.y < -4) continue;
        if (Math.abs(s.x - e.x) < e.r + 3 && Math.abs(s.y - e.y) < e.r + 4) { if (s.hit === e) continue; hurtFoe(e, s.dmg); s.hit = e; if (!(s.pierce > 0) || --s.pierce < 0) s.dead = true; }
      }
      var M = Z.mid;
      if (!s.dead && M && !M.dead && Math.abs(s.x - M.x) < 22 && Math.abs(s.y - M.y) < 30) { M.hp -= s.dmg; M.flash = 3; Z.score += 5; s.dead = true; }
      var B = Z.boss;
      if (!s.dead && B && !B.dead && B.y >= 60) {
        for (j = 0; j < B.guns.length; j++) { var g = B.guns[j]; if (g.hp <= 0) continue; var gp = bossGunPos(B, g); if (Math.abs(s.x - gp.x) < 7 && Math.abs(s.y - gp.y) < 7) { g.hp -= s.dmg; s.dead = true; if (g.hp <= 0) { boom(gp.x, gp.y, true); Z.score += 3000; pop(gp.x, gp.y, '3000', '#ffe98a'); R.snd('explosion'); } break; } }
        if (!s.dead && Math.abs(s.x - B.x) < 14 && s.y > B.y + 36 && s.y < B.y + 66) { B.hp -= s.dmg * 1.3; B.flash = 3; Z.score += 5; s.dead = true; }      // 頭（弱点）
        else if (!s.dead && Math.pow((s.x - B.x) / 52, 2) + Math.pow((s.y - B.y) / 46, 2) < 1) { B.hp -= s.dmg * 0.35; B.flash = 2; s.dead = true; }      // 甲羅（かたい）
      }
    }
    Z.shots = Z.shots.filter(function (q) { return !q.dead; });
    // 敵弾
    for (i = 0; i < Z.eb.length; i++) {
      b = Z.eb[i]; b.x += b.vx; b.y += b.vy;
      if (b.x < -8 || b.x > FW + 8 || b.y < -8 || b.y > FH + 8) { b.dead = true; continue; }
      if (Z.state === 'play' && Math.abs(b.x - Z.x) < 3 + b.r && Math.abs(b.y - Z.y) < 3 + b.r && Math.hypot(b.x - Z.x, b.y - Z.y) < 2.2 + b.r + 1) { b.dead = true; hurtPlayer(); }
    }
    Z.eb = Z.eb.filter(function (q) { return !q.dead; });
    // 体当たり
    if (Z.state === 'play') for (i = 0; i < Z.foes.length; i++) { e = Z.foes[i]; if (!e.dead && Math.hypot(e.x - Z.x, e.y - Z.y) < e.r + 4) { hurtPlayer(); hurtFoe(e, 10); } }
    Z.foes = Z.foes.filter(function (q) { return !q.dead && !q.gone; });
    // アイテム
    for (i = 0; i < Z.items.length; i++) {
      var it = Z.items[i]; it.t++; it.vy = Math.min(1.0, it.vy + 0.05); it.y += it.vy;
      var d = Math.hypot(it.x - Z.x, it.y - Z.y);
      if (d < 36 && Z.state === 'play') { it.x += (Z.x - it.x) * 0.12; it.y += (Z.y - it.y) * 0.12; }
      if (d < 10 && Z.state === 'play') {
        it.dead = true; R.snd('pickup');
        if (it.k === 'P') { if (Z.power < 4) { Z.power++; pop(Z.x, Z.y - 16, Z.power === 4 ? 'PMAX!' : 'P+', '#ff9ab8'); } else Z.score += 2000; }
        else if (it.k === 'H') { var c = front(); c.hp = Math.min(c.max, c.hp + Math.ceil(c.max * 0.35)); pop(Z.x, Z.y - 16, 'HP+', '#9dffb0'); say('tamarin', 'ありがと！', 40); }
        else if (it.k === 'C') { Z.cross = Math.min(200, Z.cross + 50); pop(Z.x, Z.y - 16, '交錯+', '#ffb8e6'); }
        else { Z.score += 1000; pop(Z.x, Z.y - 16, '1000', '#ffe98a'); }
      }
      if (it.y > FH + 10) it.dead = true;
    }
    Z.items = Z.items.filter(function (q) { return !q.dead; });
    for (i = 0; i < Z.fx.length; i++) { var f = Z.fx[i]; f.t--; if (f.vx !== undefined) { f.x += f.vx; f.y += f.vy; f.vx *= 0.92; f.vy *= 0.92; } }
    Z.fx = Z.fx.filter(function (q) { return q.t > 0; });
    for (i = 0; i < Z.pops.length; i++) { Z.pops[i].t--; Z.pops[i].y -= 0.4; }
    Z.pops = Z.pops.filter(function (q) { return q.t > 0; });
    Z.shown += Math.ceil((Z.score - Z.shown) / 6);
    if (Z.state === 'over' && --Z.overT <= 0) { Z.state = 'done'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); }
    if (Z.endT > 0 && --Z.endT === 0) {
      var C = G.pl.chars; ['kurenai', 'aoi'].forEach(function (k) { if (C[k].down) { C[k].down = false; C[k].hp = 1; } });
      Z.state = 'done';
      if (hasTalk('ibusuki_end')) R.beginTalk('ibusuki_end', { mid: true, onEnd: clear }); else clear();
    }
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k], C = G.pl.chars; return !!(L && L.length && R.beginTalk && L.some(function (l) { return !(C[l.who] && C[l.who].down); })); }
  function talk(k, fn) {
    if (!hasTalk(k)) { if (fn) fn(); return; }
    R.beginTalk(k, { mid: true, onEnd: function () { G.state = 'shoot'; G.stateT = 0; Z.inv = Math.max(Z.inv, 60); if (fn) fn(); } });
  }

  // ---------------------------------------------------------------- 描く（480x270 の裏キャンバス）
  function spr(g, s, x, y, wht) { g.drawImage(wht || s, Math.round(x - s.width / 2), Math.round(y - s.height / 2)); }
  function drawField(g) {
    var sy = LEN - FH - Math.floor(Z.scroll);
    g.drawImage(BG, 0, sy, FW, FH, 0, 0, FW, FH);
    // 波のきらめきと、湯けむり（動くもの）
    var t = Z.t + (Z.idleT || 0);
    for (var i = 0; i < 26; i++) {
      var wx = (i * 53 + Math.floor(t / 3)) % FW, wy = (i * 97 + Math.floor(Z.scroll * 1.0) + i * i) % FH;
      if (landAt(wx, Z.scroll + (FH - wy)) === 'sea' && ((t >> 4) + i) % 3 === 0) { g.fillStyle = 'rgba(230,246,255,0.75)'; g.fillRect(wx, wy, 3, 1); }
    }
    var w0 = Z.scroll;
    if (w0 + FH > SEG.town && w0 < SEG.field) {      // 湯けむり（町の上をゆらゆら上る白いけむり）
      for (var k = 0; k < 10; k++) {
        var base = SEG.town + 60 + k * 105, yy = FH - (base - w0), xx = k % 2 ? 22 + (k * 7) % 14 : FW - 26 - (k * 5) % 14;
        if (yy < -30 || yy > FH + 10) continue;
        for (var q = 0; q < 4; q++) { var ph = (t / 40 + q / 4) % 1; g.fillStyle = 'rgba(255,255,255,' + (0.55 * (1 - ph)).toFixed(2) + ')'; g.beginPath(); g.arc(xx + Math.sin(t / 20 + q) * 3, yy - ph * 26, 3 + ph * 5, 0, Math.PI * 2); g.fill(); }
      }
    }
    // 朝の光（はじめは夜明けの青、すぐに朝の明るさへ）
    var dawn = clamp(1 - Z.t / (40 * 60), 0, 1);
    if (dawn > 0) { g.fillStyle = 'rgba(40,20,90,' + (0.45 * dawn).toFixed(3) + ')'; g.fillRect(0, 0, FW, FH); g.fillStyle = 'rgba(255,150,90,' + (0.18 * dawn).toFixed(3) + ')'; g.fillRect(0, 0, FW, 40); }
  }
  function drawBoss(g) {
    var B = Z.boss, w = false, wf = B.flash > 0 && Z.t % 4 < 2;
    if (B.y < -60) return;
    var x = B.x, y = B.y, t = Z.t;
    // 海面の波の輪（浮かび上がる）
    g.strokeStyle = 'rgba(220,240,255,0.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y + 4, 62 + Math.sin(t / 10) * 2, 54, 0, 0, Math.PI * 2); g.stroke();
    var fl = Math.sin(t / 18) * 3;
    spr(g, SP.flipper, x - 54, y - 26 + fl, w ? white(SP.flipper) : null); spr(g, SP.flipper, x + 54, y - 26 - fl, w ? white(SP.flipper) : null);
    spr(g, SP.flipper, x - 48, y + 30 - fl, w ? white(SP.flipper) : null); spr(g, SP.flipper, x + 48, y + 30 + fl, w ? white(SP.flipper) : null);
    spr(g, SP.head, x, y + 52 + (B.phase === 2 ? Math.sin(t / 4) : 0), w ? SP.white.head : null);
    spr(g, SP.shell, x, y, w ? SP.white.shell : null);
    if (wf) { g.globalAlpha = 0.4; spr(g, SP.white.shell, x, y); spr(g, SP.white.head, x, y + 52); g.globalAlpha = 1; }
    spr(g, SP.crest, x, y + 2);
    B.guns.forEach(function (gg) { var p = bossGunPos(B, gg); if (gg.hp > 0) { spr(g, SP.gun, p.x, p.y); var a = aim(p.x, p.y); g.strokeStyle = '#2a2438'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + Math.cos(a) * 8, p.y + Math.sin(a) * 8); g.stroke(); } else { g.fillStyle = '#2a2020'; g.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 3, 6, 6); } });
    if (B.phase === 2 && (t >> 2) % 2) { g.fillStyle = 'rgba(255,40,60,0.18)'; g.beginPath(); g.ellipse(x, y, 52, 46, 0, 0, Math.PI * 2); g.fill(); }
  }
  function drawPlayer(g) {
    if (Z.state === 'over' || Z.state === 'done' && Z.overT >= 0 && G.state === 'gameover') return;
    if (Z.inv > 0 && (Z.inv >> 2) % 2 && G.state === 'shoot') return;
    var x = Z.x, y = Z.y, t = Z.t + (Z.idleT || 0), fl = Math.sin(t / 10) * 0.6;
    // 航跡（白い波）
    g.fillStyle = 'rgba(230,246,255,0.55)'; for (var i = 1; i < 5; i++) g.fillRect(Math.round(x - 1 + Math.sin((t - i * 6) / 8) * 2), Math.round(y + 14 + i * 4), 2, 2);
    var tail = SP.tail; g.drawImage(tail, Math.round(x + Math.sin(t / 8) * 1.5), Math.round(y + 12));
    // 翼のはばたき（少しだけ横にのびちぢみ）
    var k = 1 + Math.sin(t / 9) * 0.05;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(k, 1); g.drawImage(SP.manta, -SP.manta.width / 2, -SP.manta.height / 2 + fl); g.restore();
    // 乗り手: 咲（いちばん前）・前の子・後ろの子
    var fw = G.pl.who, bw = other(fw), C = G.pl.chars;
    spr(g, SP.saki, x, y - 7 + fl);
    var sw = Z.swapT > 0 ? Z.swapT / 12 : 0;
    function rider(who, ry) { var s = SP[who]; if (C[who].down) { g.globalAlpha = 0.55; } spr(g, s, x + (who === 'kurenai' ? -1 : 1) * sw * 4, ry + fl); g.globalAlpha = 1; }
    rider(bw, y + 8); rider(fw, y + 1);
    if (fw === 'kurenai' && !C.kurenai.down) g.drawImage(SP.scythe, Math.round(x + 4), Math.round(y - 4 + fl));
    if (fw === 'aoi' && !C.aoi.down) g.drawImage(SP.blade, Math.round(x + 5), Math.round(y - 6 + fl));
    if (I.down.dash) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.fillStyle = '#ff2036'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }      // ゆっくり動くと、当たる所が見える
  }
  function drawTamarin(g) {
    var T = Z.tam; if (!T) return;
    var s = SP.dragon;
    g.save(); g.translate(Math.round(T.x), Math.round(T.y)); if (T.dir < 0) g.scale(-1, 1);
    var wing = Math.sin(T.t / 4) > 0 ? 1 : 0.86;
    g.scale(wing, 1); g.drawImage(s, -s.width / 2, -s.height / 2); g.restore();
  }
  function draw() {
    var g = cx;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    // 左右のあいた所（HUD の地）
    var gr = g.createLinearGradient(0, 0, 0, 270); gr.addColorStop(0, '#120a30'); gr.addColorStop(1, '#241450');
    g.fillStyle = gr; g.fillRect(0, 0, 480, 270);
    g.fillStyle = 'rgba(255,79,176,0.08)'; for (var i = 0; i < 270; i += 6) g.fillRect(0, i, FX, 1);
    g.fillStyle = 'rgba(55,230,255,0.08)'; for (i = 3; i < 270; i += 6) g.fillRect(FX + FW, i, 480 - FX - FW, 1);
    // 戦場
    var sx = Z.shake > 0 ? Math.round((rng() - 0.5) * Z.shake * 0.5) : 0, sy = Z.shake > 0 ? Math.round((rng() - 0.5) * Z.shake * 0.5) : 0;
    g.save(); g.beginPath(); g.rect(FX, 0, FW, FH); g.clip(); g.translate(FX + sx, sy);
    drawField(g);
    var j, e, s;
    for (j = 0; j < Z.foes.length; j++) {
      e = Z.foes[j]; var sp = DEF[e.kind].spr(), wh = e.flash > 0 && Z.t % 4 < 2 ? (e.kind === 'drone' ? SP.white.drone0 : SP.white[e.kind]) : null;
      if (e.kind === 'jet') { g.save(); g.translate(Math.round(e.x), Math.round(e.y)); if (e.t >= 50) g.rotate(-e.dir * 0.5); g.drawImage(wh || sp, -sp.width / 2, -sp.height / 2); g.restore(); }
      else spr(g, sp, e.x, e.y, wh);
      if (e.kind === 'turret' || e.kind === 'tank' || e.kind === 'boat') { var a = aim(e.x, e.y); g.strokeStyle = '#2a2438'; g.lineWidth = 2; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + Math.cos(a) * 8, e.y + Math.sin(a) * 8); g.stroke(); g.fillStyle = '#a00a1e'; g.fillRect(Math.round(e.x) - 1, Math.round(e.y) - 1, 3, 3); }
      if (e.kind === 'mine') { g.strokeStyle = 'rgba(230,246,255,0.5)'; g.beginPath(); g.ellipse(e.x, e.y + 1, 8, 6, 0, 0, Math.PI * 2); g.stroke(); }
    }
    if (Z.mid) { var M = Z.mid; spr(g, SP.triton, M.x, M.y); if (M.flash > 0 && Z.t % 4 < 2) { g.globalAlpha = 0.45; spr(g, SP.white.triton, M.x, M.y); g.globalAlpha = 1; } [-14, 0, 14].forEach(function (d) { spr(g, SP.gun, M.x + d, M.y + 26 - Math.abs(d)); }); g.fillStyle = '#ffd36a'; g.fillRect(Math.round(M.x) - 2, Math.round(M.y) - 22, 4, 4); }
    if (Z.boss) drawBoss(g);
    for (j = 0; j < Z.items.length; j++) { var it = Z.items[j]; if (it.t > 400 && (it.t >> 2) % 2) continue; spr(g, it.k === 'P' ? SP.itemP : it.k === 'H' ? SP.itemH : it.k === 'C' ? SP.itemC : SP.star, it.x, it.y); }
    for (j = 0; j < Z.shots.length; j++) {
      s = Z.shots[j];
      if (s.k === 'needle') spr(g, SP.needle, s.x, s.y);
      else if (s.k === 'fire') spr(g, SP.fire[(Z.t >> 2) % 3], s.x, s.y);
      else { g.save(); g.translate(Math.round(s.x), Math.round(s.y)); g.rotate(Math.atan2(s.vy, s.vx) + Math.PI / 2); g.drawImage(SP.crescent, -3, -2); g.restore(); }
    }
    drawPlayer(g);
    drawTamarin(g);
    for (j = 0; j < Z.fx.length; j++) {
      var f = Z.fx[j];
      if (f.k === 'boom') { var r = f.r * (1 - f.t / f.max) + 3; g.fillStyle = f.t > f.max * 0.6 ? '#fff6c0' : f.t > f.max * 0.3 ? '#ffb02a' : 'rgba(120,110,130,0.7)'; g.beginPath(); g.arc(f.x, f.y, r, 0, Math.PI * 2); g.fill(); }
      else { g.fillStyle = f.c; g.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }
    }
    for (j = 0; j < Z.eb.length; j++) { var b = Z.eb[j], q = SP.eb[b.c][b.r ? 1 : 0]; g.drawImage(q, Math.round(b.x - q.width / 2), Math.round(b.y - q.height / 2)); }
    // 紅蒼交錯の斬撃（X 字）
    if (Z.crossT > 0) {
      var ct = 90 - Z.crossT, L = Math.min(1, ct / 12) * 300, al = Z.crossT < 20 ? Z.crossT / 20 : 1;
      g.globalAlpha = al; g.lineWidth = 5;
      g.strokeStyle = '#ff4fb0'; g.beginPath(); g.moveTo(Z.crossX - L, Z.crossY - L); g.lineTo(Z.crossX + L, Z.crossY + L); g.stroke();
      g.strokeStyle = '#37e6ff'; g.beginPath(); g.moveTo(Z.crossX + L, Z.crossY - L); g.lineTo(Z.crossX - L, Z.crossY + L); g.stroke();
      g.lineWidth = 2; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(Z.crossX, Z.crossY, ct * 4, 0, Math.PI * 2); g.stroke();
      if (ct < 4) { g.fillStyle = 'rgba(255,240,250,0.8)'; g.fillRect(0, 0, FW, FH); }
      g.globalAlpha = 1;
    }
    if (Z.warnT > 0 && (Z.warnT >> 3) % 2) { g.fillStyle = 'rgba(255,20,40,0.22)'; g.fillRect(0, 100, FW, 50); }
    if (Z.flashT > 0) { g.fillStyle = 'rgba(255,255,255,' + (Z.flashT / 30).toFixed(2) + ')'; g.fillRect(0, 0, FW, FH); }
    if (pinch() && Z.state === 'play' && (Z.t >> 4) % 2) { g.strokeStyle = 'rgba(255,40,60,0.6)'; g.lineWidth = 3; g.strokeRect(1, 1, FW - 2, FH - 2); }
    g.restore();
    // 戦場のふち
    g.fillStyle = '#ff4fb0'; g.fillRect(FX - 2, 0, 1, 270); g.fillStyle = '#37e6ff'; g.fillRect(FX + FW + 1, 0, 1, 270);
    g.fillStyle = '#0a0620'; g.fillRect(FX - 1, 0, 1, 270); g.fillRect(FX + FW, 0, 1, 270);
  }

  // ---------------------------------------------------------------- HUD（1920x1080。ゲームの 1 ドット = 4）
  var SAKI_IMG = null, TAM_ICONS = null;
  function img(src) { var m = new Image(); m.src = src; return m; }
  function bar(g, x, y, w, h, v, c1, c2) {
    g.fillStyle = '#ffffff'; g.fillRect(x, y, w, h); g.fillStyle = '#15122e'; g.fillRect(x + 2, y + 2, w - 4, h - 4);
    var iw = Math.round((w - 6) * clamp(v, 0, 1)); if (iw <= 0) return;
    var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(x + 3, y + 3, iw, h - 6);
  }
  function hudChar(g, who, y) {
    var U = R.UI, c = G.pl.chars[who], K = who === 'kurenai', fr = G.pl.who === who;
    g.fillStyle = '#2e2170'; g.fillRect(40, y, 128, 88);
    if (U.drawFace) U.drawFace(g, who, c.down ? 'sad' : 'normal', 'hud', 40, y, 128, 88);
    g.imageSmoothingEnabled = false;
    if (c.down) { g.fillStyle = 'rgba(40,0,10,0.55)'; g.fillRect(40, y, 128, 88); } else if (!fr) { g.fillStyle = 'rgba(8,6,30,0.35)'; g.fillRect(40, y, 128, 88); }
    if (fr && !c.down) { g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.strokeRect(42, y + 2, 124, 84); }
    U.T(g, K ? '紅' : '蒼', 184, y + 40, 40, K ? '#ff4a5e' : '#37e6ff', 'left', U.MIN, '#120a30', 6);
    if (fr && !c.down) U.T(g, '前', 240, y + 36, 24, '#ffffff', 'left', U.font, '#120a30', 5);
    if (c.down) U.T(g, 'DOWN', 184, y + 80, 28, '#ff5a6a', 'left', U.font, '#120a30', 5);
    else bar(g, 184, y + 54, 340, 24, c.max ? c.hp / c.max : 0, '#ff7a86', '#d82c46');
  }
  function drawHud(g) {
    var U = R.UI, p = G.pl, blink = (G.t >> 4) % 2;
    if (G.state === 'shoot' || G.state === 'clear' || G.state === 'gameover' || G.state === 'talk') {
      // 左: 二人の顔と HP・交錯ゲージ・薬・Lv
      hudChar(g, 'kurenai', 40); hudChar(g, 'aoi', 160);
      U.T(g, '交錯', 40, 324, 30, '#ffb8e6', 'left', U.font, '#120a30', 5);
      bar(g, 120, 300, 196, 26, Math.min(100, Z.cross) / 100, '#ff4fb0', '#37e6ff'); bar(g, 328, 300, 196, 26, (Z.cross - 100) / 100, '#ff4fb0', '#37e6ff');
      if (Z.cross >= 100 && both() && blink) U.T(g, '[F] 紅蒼交錯！', 282, 372, 30, '#ffe04a', 'center', U.font, '#120a30', 6);
      else if (Z.cross >= 100 && !both()) U.T(g, '相棒が倒れている', 282, 372, 26, '#ffb8e6', 'center', U.font, '#120a30', 5);
      var sp = R.SPR && R.SPR.items;
      if (sp && sp.potion) g.drawImage(sp.potion, 40, 410, 34, 42);
      U.T(g, '×' + (p.potions || 0) + (pinch() && p.potions > 0 && blink ? '　[1] 薬！' : ''), 86, 444, 30, pinch() && p.potions > 0 ? '#9dffb0' : '#ffffff', 'left', U.font, '#120a30', 5);
      U.T(g, 'Lv.' + (p.lv || 1), 40, 510, 30, '#ffffff', 'left', U.font, '#120a30', 5);
      U.T(g, 'P', 200, 510, 32, '#ff9ab8', 'left', U.font, '#120a30', 5);
      for (var i = 0; i < 4; i++) { g.fillStyle = i < Z.power ? '#ff9ab8' : '#4a3050'; g.fillRect(232 + i * 30, 484, 24, 24); }
      // 操作の案内（左下）
      [['移動', '←→↑↓'], ['ショット', 'J / Z'], ['切りかえ', 'Q / E'], ['紅蒼交錯', 'F / V'], ['回復薬', '1 / R'], ['ゆっくり', 'Shift']].forEach(function (k, n) {
        U.T(g, k[0], 40, 800 + n * 40, 24, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g, k[1], 200, 800 + n * 40, 24, '#7af3ff', 'left', U.font, '#120a30', 4);
      });
      // 右: 得点・連鎖・咲・たまりん
      U.T(g, 'SCORE', 1392, 70, 26, '#c8b8ff', 'left', U.SERIF, '#120a30', 5);
      U.T(g, String(Z.state === 'done' ? Z.score : Z.shown), 1880, 116, 44, '#f0f0ff', 'right', U.font, '#120a30', 6);
      if (Z.chain >= 2) { U.T(g, 'CHAIN x' + Z.chain, 1880, 170, 34, Z.chain >= 40 ? '#ff5a3c' : '#ffe23c', 'right', U.font, '#120a30', 6); g.fillStyle = '#ffe23c'; g.fillRect(1600, 184, Math.round(280 * Z.chainT / 70), 5); }
      if (!SAKI_IMG && window.REBELL_SAKI && window.REBELL_SAKI.pics && window.REBELL_SAKI.pics.normal) SAKI_IMG = img(window.REBELL_SAKI.pics.normal);
      if (SAKI_IMG && SAKI_IMG.complete && SAKI_IMG.naturalWidth) { g.imageSmoothingEnabled = true; g.drawImage(SAKI_IMG, 60, 40, 330, 225, 1392, 240, 220, 150); g.imageSmoothingEnabled = false; }
      g.lineWidth = 3; g.strokeStyle = COL.saki; g.strokeRect(1392, 240, 220, 150);
      U.T(g, '大倉 咲', 1630, 296, 32, COL.saki, 'left', U.MIN, '#120a30', 5); U.T(g, 'マンタで進む', 1630, 340, 24, '#c8c0f0', 'left', U.font, '#120a30', 4);
      if (!TAM_ICONS && window.REBELL_TAMARIN && window.REBELL_TAMARIN.icons) TAM_ICONS = img(window.REBELL_TAMARIN.icons);
      var D = window.REBELL_TAMARIN;
      if (TAM_ICONS && TAM_ICONS.complete && TAM_ICONS.naturalWidth && D) {
        var nm = Z.tam ? 'fired_up' : Z.boss ? 'kiri' : Z.speech && Z.speech.who === 'tamarin' ? 'laugh' : 'normal', ix = Math.max(0, D.iconNames.indexOf(nm)), sz = D.iconSize;
        g.imageSmoothingEnabled = true; g.drawImage(TAM_ICONS, ix * sz[0], 0, sz[0], sz[1], 1392, 430, 114, 120); g.imageSmoothingEnabled = false;
      }
      U.T(g, 'たまりん', 1520, 480, 30, COL.tamarin, 'left', U.MIN, '#120a30', 5);
      U.T(g, Z.tam ? '援護中！' : '空で待機', 1520, 520, 24, '#c8c0f0', 'left', U.font, '#120a30', 4);
      // 進みぐあい（右下: 下から上へ）
      var prog = Z.bossDone ? 1 : Z.boss ? 0.98 : clamp(Z.scroll / (LEN - FH), 0, 0.97);
      g.fillStyle = '#241a44'; g.fillRect(1860, 620, 14, 400); g.fillStyle = '#37e6ff'; g.fillRect(1860, 620 + 400 * (1 - prog), 14, 400 * prog);
      [['海', 0], ['知林ヶ島', SEG.sandbar], ['温泉の町', SEG.town], ['菜の花', SEG.field], ['長崎鼻', SEG.cape]].forEach(function (q) {
        var yy = 1020 - 400 * clamp(q[1] / (LEN - FH), 0, 1); U.T(g, q[0], 1846, yy + 8, 22, '#c8c0f0', 'right', U.font, '#120a30', 4);
      });
    }
    if (G.state !== 'shoot') { fade(g); return; }
    // 戦場の上（字は HUD の層に）
    var fx0 = FX * 4;
    if (Z.mid && !Z.mid.dead) { bar(g, fx0 + 20, 16, FW * 4 - 40, 18, Z.mid.hp / Z.mid.max, '#ff7ab0', '#c02a7a'); U.T(g, MID_NAME, fx0 + 24, 64, 24, '#f0e0ff', 'left', U.font, '#120a30', 5); }
    if (Z.boss && !Z.boss.dead && Z.warnT <= 0 && Z.boss.y >= 40) { bar(g, fx0 + 20, 16, FW * 4 - 40, 18, Z.boss.hp / Z.boss.max, '#ff7ab0', '#c02a7a'); U.T(g, BOSS_NAME, fx0 + 24, 64, 24, '#f0e0ff', 'left', U.font, '#120a30', 5); }
    if (Z.warnT > 0 && (Z.warnT >> 3) % 2 === 0) { U.T(g, 'W A R N I N G', 960, 470, 64, '#ff2432', 'center', U.SERIF, '#2a0408', 8); U.T(g, '竜宮の亀、浮上ス', 960, 540, 30, '#ffb8c0', 'center', U.font, '#2a0408', 5); }
    if (Z.introT > 0 && !(Z.introT < 24 && Z.introT % 4 < 2)) {
      var S = G.S || {}, e2 = 170 - Z.introT; g.save(); g.globalAlpha = Math.min(1, e2 / 24);
      g.fillStyle = 'rgba(8,4,30,0.78)'; g.fillRect(fx0, 220, FW * 4, 220);
      U.T(g, '第4話', 960, 290, 40, '#ffe8a0', 'center', U.MIN, '#3a1470', 6);
      U.T(g, (S.title || '').replace('第4話　', ''), 960, 350, 40, '#ffffff', 'center', U.MIN, '#3a1470', 7);
      U.T(g, '― 指宿・朝の海 ―', 960, 404, 26, '#c8b8ff', 'center', U.font, '#120a30', 5); g.restore();
    }
    if (Z.resumeT > 0) U.T(g, 'つづきから', 960, 300, 44, '#ffffff', 'center', U.font, '#3a1470', 8);
    // 吹き出し（戦場の中。自機の上か、たまりんの下か、咲 = 自機の上）
    var spc = Z.speech;
    if (spc && !(spc.t < 8 && spc.t % 2 === 0)) {
      var ax = Z.x, ay = Z.y - 20;
      if (spc.who === 'tamarin' && Z.tam) { ax = Z.tam.x; ay = Z.tam.y + 22; }
      var w = Math.ceil((g.font = '30px ' + U.font, g.measureText(spc.text).width)) + 36, bx = clamp((FX + ax) * 4 - w / 2, fx0 + 6, fx0 + FW * 4 - 6 - w), by = clamp(ay * 4 - 70, 80, 1000);
      U.panel(g, bx, by, w, 52, 10, 'rgba(255,250,240,0.9)', COL[spc.who] || COL.tamarin, 4);
      U.T(g, spc.text, bx + w / 2, by + 37, 30, '#2a1a34', 'center', U.font);
    }
    for (var n = 0; n < Z.pops.length; n++) { var q2 = Z.pops[n]; U.T(g, q2.s, (FX + q2.x) * 4, q2.y * 4, q2.s.length > 5 ? 28 : 24, q2.c, 'center', U.font, '#120a30', 5); }
    if (Z.crossT > 0) {
      var ct = 90 - Z.crossT, sp2 = 120 + Math.max(0, 26 - ct) * 18, ch = ['紅', '蒼', '交', '錯'], cc = ['#ff4a5e', '#37e6ff', '#ffffff', '#ffffff'];
      g.save(); g.globalAlpha = clamp(ct / 10, 0, 1) * (ct > 68 ? clamp((90 - ct) / 22, 0, 1) : 1);
      for (var m = 0; m < 4; m++) U.T(g, ch[m], 960 + (m - 1.5) * sp2, 560, 120, cc[m], 'center', U.MIN, m < 2 ? '#ffffff' : cc[m - 2] || '#ffffff', 10);
      g.restore();
    }
    if (Z.paused) {
      g.fillStyle = 'rgba(6,3,22,0.66)'; g.fillRect(0, 0, 1920, 1080);
      U.T(g, 'PAUSE', 960, 300, 96, '#ffffff', 'center', U.SERIF, '#ff4fb0', 10);
      [['←→↑↓ / W A S D', '移動'], ['J / Z / Space', 'ショット（押したまま）'], ['Q / E', '前に出る子を切りかえ（紅: 広がる重い弾　蒼: まっすぐ速い弾）'], ['F / V（K / X でも）', '紅蒼交錯（ゲージ 1 本・二人そろって。敵の弾を消す）'], ['1 / R', '回復薬'], ['Shift / L / C', 'ゆっくり動く（当たる所が見える）'], ['Esc / P', 'ポーズ']].forEach(function (k, n2) {
        U.T(g, k[0], 880, 400 + n2 * 46, 28, '#7af3ff', 'right', U.font, '#120a30', 6); U.T(g, k[1], 910, 400 + n2 * 46, 28, '#ffffff', 'left', U.font, '#120a30', 6);
      });
      U.T(g, 'オート連射: ' + (Z.auto ? 'ON' : 'OFF') + '（J / Z で切りかえ）', 960, 780, 30, Z.auto ? '#7cd8a8' : '#ffffff', 'center', U.font, '#120a30', 6);
      U.T(g, '当たるのは、マンタのまん中の小さな点だけ', 960, 840, 26, '#c8c0f0', 'center', U.font, '#120a30', 5);
    }
    fade(g);
  }
  function fade(g) { if (G.fade > 0) { g.fillStyle = 'rgba(5,4,15,' + G.fade + ')'; g.fillRect(0, 0, 1920, 1080); } }

  // ---------------------------------------------------------------- 入口（R.Shooter と同じ形）
  var active = false;
  R.VShooter = {
    debug: { god: false },
    on: function () { return active && !!G.S && G.S.shooter === 'v'; },
    start: function (fromCheckpoint, talkKey) {
      if (!SP) buildSprites();
      if (!BG) buildBg();
      if (!cv) { var a = can(480, 270); cv = a[0]; cx = a[1]; }
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint, p = G.pl, C = p.chars;
      G.card = null; G.toast = null; G.flash = 0; G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; snap = null; talked = {}; ['kurenai', 'aoi'].forEach(function (k) { C[k].down = false; C[k].hp = C[k].max; }); if (!(p.potions > 0)) p.potions = 1; }
      else if (C.kurenai.down && C.aoi.down) { C.kurenai.down = C.aoi.down = false; C.kurenai.hp = C.kurenai.max; C.aoi.hp = C.aoi.max; }
      if (C[p.who].down) p.who = other(p.who);
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ(); active = true;
      if (fromCk && ckpt && snap) {
        Z.st = snap.st; Z.t = snap.t; Z.scroll = snap.scroll; Z.midDone = true; Z.ev = 0; while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].t <= Z.st) Z.ev++;
        Z.power = 3; Z.score = Z.shown = snap.score; Z.kills = snap.kills; Z.maxChain = snap.maxChain; Z.hits = snap.hits;
        Z.introT = 0; Z.resumeT = 90; Z.tamNext = Z.t + 6 * 60;
      }
      G.state = 'shoot'; G.stateT = 0;
      if (!fromCk && talkKey && hasTalk(talkKey)) {
        Z.state = 'ready'; Z.introT = 0;
        R.beginTalk(talkKey, { mid: true, onEnd: function () { G.state = 'shoot'; Z.state = 'play'; Z.introT = 170; Z.flashT = 30; Z.inv = 120; say('saki', 'マンタさん、お願いします！', 80, true); R.bgm((G.S && G.S.bgm) || 'city'); } });
      } else { Z.flashT = fromCk ? 0 : 30; R.bgm((G.S && G.S.bgm) || 'city'); if (!fromCk) say('saki', 'マンタさん、お願いします！', 80, true); }
    },
    stop: function () { active = false; Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (Z.state === 'ready') { G.state = 'shoot'; Z.state = 'play'; }
      if (I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); }
      else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      else if (Z.paused && I.hit.attack) { Z.auto = !Z.auto; R.snd('select'); }
      if (Z.paused) return;
      if (Z.state === 'play') {
        if (I.hit.switch) swap();
        if (I.hit.potion) usePotion();
        if (I.hit.cross || I.hit.special) useCross();
      }
      step();
      if (G.state === 'shoot' || G.state === 'talk') { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () { if (Z) { Z.idleT = (Z.idleT || 0) + 1; for (var i = 0; i < Z.fx.length; i++) Z.fx[i].t--; Z.fx = Z.fx.filter(function (q) { return q.t > 0; }); } },
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cv, 0, 0, 480 * SCALE, 270 * SCALE);
    },
    drawHud: function (g) { if (Z) drawHud(g); },
    drawOver: function (g) { if (G.state === 'clear' && G.stateT > 30) R.UI.T(g, 'SpecialThanks Green4', 1896, 1062, 24, '#c8c0f0', 'right', R.UI.font, '#120a30', 4); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, sc = Z ? Z.score : 0, mc = Z ? Z.maxChain : 0, h = Z ? Z.hits : 0;
      var tp = sec <= 185 ? 3 : sec <= 215 ? 2 : sec <= 255 ? 1 : 0, sp = sc >= 170000 ? 3 : sc >= 130000 ? 2 : sc >= 80000 ? 1 : 0;
      var cp = mc >= 25 ? 3 : mc >= 15 ? 2 : mc >= 8 ? 1 : 0, hp = Math.max(0, (h <= 2 ? 3 : h <= 5 ? 2 : h <= 9 ? 1 : 0) - retry);
      var total = tp + sp + cp + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['SCORE', String(sc), sp], ['MAX CHAIN', 'x' + mc, cp], ['被弾', h + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    state: function () { return Z ? { t: Z.t, scroll: Z.scroll, state: Z.state, x: Z.x, y: Z.y, power: Z.power, score: Z.score, kills: Z.kills, hits: Z.hits, cross: Z.cross, foes: Z.foes, eb: Z.eb, items: Z.items, mid: Z.mid, boss: Z.boss, midDone: Z.midDone, bossDone: Z.bossDone, ckpt: ckpt, tam: Z.tam, speech: Z.speech, paused: Z.paused, maxChain: Z.maxChain, warnT: Z.warnT } : null; },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; }
  };
})();
