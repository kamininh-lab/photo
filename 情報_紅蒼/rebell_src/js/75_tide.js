// 第3章 第2話（大浜海岸）: 月の満ち欠けで潮を動かす、パズルアクション。R.Tide（入口の形は 74_topdown.js の R.TopDown と同じ。50_game.js の R.shooterOf が S.shooter === 'tide' で選ぶ）。
//   2026-12-04 の要望:「第3章ステージ２は初めてルイが出てくるステージにしてください。ルイはまだ名前を明かさずに、青い月に関する人物であるようにふるまいます。
//     ゲーム内容としてはルイの設定にふさわしい斬新なゲームジャンルとして、一任するのでよろしくお願いします。」
//   ジャンル・決まり・地形・台詞はすべて私の解釈（一任された分）。
//   ・横から見た夜の海岸。↑ = 刃を月へかざして月を満たす（潮が満ちる）、↓ = 月を欠けさせる（潮が引く）。月は 新月 / 半月 / 満月 の 3 つ、潮の高さも 3 つ。
//   ・水の中では体が浮く（泳ぐ。もぐれない）。水面と同じ高さの岸には上がれる。→ 潮を上げれば、高い岩棚まで運んでもらえる。潮を下げれば、岩のアーチの下を歩ける。
//   ・いかだ（流木）は水面に浮く足場。上に立てば、ふつうに跳べる（水面より 3 マス高い所まで届く）。
//   ・ウニの床は、歩くと痛い。潮が満ちていれば、上を泳いで渡れる。クラゲは水の中をただよう（さわると痛い）。
//   ・機兵は、水につかると止まる。水が引いても、しばらくは再起動中で動けない（このあいだに斬れば一撃）。
//   ・月の道 = 満月のあいだだけかかる、光の橋。月のしるしの門 = 同じ形の月のときだけ開く。
//   ・月の祠 = チェックポイント。月のかけら 8 つ（前半 5 つ・後半 3 つ。評価に入る）。J = 攻撃、Space = 跳ぶ、L = ダッシュ、Q = 交代、1 = 回復薬。
//   ・ルイ（名前は「？？？」）は、水の上や月の道の上に立って、行く先々で待っている。近づくと花びらになって消える。
//   ・会話のキー: ohama（スタートの前。夕方 → 夜、ほのかが眠り、青い月が昇ってルイが現れる）/ ohama_end（月の門の前）。台詞の ev で場面を動かす（idle）。
//   画面: 480x270 の裏キャンバス 2 枚（下の層 = 空・遠景・地形・物 / 上の層 = 水・光・粒）。間に、細かい解像度で紅・蒼・ルイ・ほのかを描く。
//   2026-12-04 の 2 つめの要望:「第3章 第2話「大浜海岸 青い月の汀」を、もっとパズル要素を作りこみ、神秘的な世界観のステージにしてほしい」。
//   沖の遺跡のうしろに 4 つの場面を足した（中身はすべて私の解釈）。
//   ・軽石の入り江: 軽石は水に浮き、押して運べる。低い天井は引き潮でしかくぐれず、岩の壁は満ち潮でしか越えられない。満ち潮の軽石に乗って、高い崖へ。
//       水から跳んで、足が軽石の上の端に届けば、よじのぼれる。動かせなくなったら、入り江の灯ろうを J でたたくと、軽石がもとの場所へ戻る。
//   ・月影の洞: 天井の穴から月の光が差す（半月と満月のときだけ）。鏡は J で向きが変わる（足場か水面にいるときだけ）。光は水に入ると消える。
//       光を水晶に当てると、扉が開いて（開いたまま）、月のかけらが現れる。
//   ・星の海: 新月のあいだだけ、星が降りてきて足場になる（星の道）。満月の道と組み合わせて、沖の岩をつたって渡る。月の道の下へ落ちても、岩の段で崖へもどれる。
//   ・月の譜の祭壇: 碑文の順（新月 → 満月 → 半月 → 満月）に、月を「とどめる」（潮が止まってしばらく待つ）と、封印の扉が開く。途中の形でとどまると、やり直し。
//   ・古い碑文: 近づくと読める（言い伝えと、仕掛けのヒント）。夜光虫・水の中で光る遺跡の紋・月の光輪・月の帳・沖の立石・月の雫・月下の花で、神秘的な夜に。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270, T = 16, MW = 318, MH = 30;
  var SURF = [26 * T, 22 * T, 18 * T], PH_NAME = ['新月', '半月', '満月'], TIDE_T = 70;      // 潮の高さ（水面の y）。月ひとつぶん動くのに 70 コマ
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', rui: '#8fd0ff', honoka: '#ffc0dc', stone: '#c8d4ff' }, NM = { kurenai: '紅', aoi: '蒼', rui: '？？？', honoka: 'ほのか', stone: '古い碑文' };
  // 足した場面の左端のマス: A = 軽石の入り江、B = 月影の洞、C = 星の海、D = 月の譜の祭壇、E = 月の門
  var A = 176, B = 209, C = 243, D = 263, E = 286;
  var SEQ = [0, 2, 1, 2], SETTLE = 30, RG = 8;      // 月の譜（新月 → 満月 → 半月 → 満月）。とどまって 30 コマで「うたう」。RG = ゴールで待つルイの番号
  var MV_BEST = 34;      // かけらを全部取って通したときの、月を動かす回数の目安（評価に使う。確認用の自動操作で数えた値 = 34 回）
  var ST = { kurenai: { spd: 1.75, swim: 0.6, dmg: 14, len: 16, reach: 27 }, aoi: { spd: 2.05, swim: 0.74, dmg: 10, len: 12, reach: 24 } };
  var GRAV = 0.32, JUMP = -5.9, BOOT_T = 160, ROBOT_HP = 36;
  var M = null, Z = null, ckpt = 0, keep = null, seedN = null, rng = Math.random;
  var cvLo = null, gLo = null, cvHi = null, gHi = null, ruiImg = null, honImg = null, ART = null;
  if (window.REBELL_RUI) { ruiImg = new Image(); ruiImg.src = window.REBELL_RUI.img; }      // 絵は、読み込みに少しかかるので、ここで先に読んでおく
  if (window.REBELL_HONOKA) { honImg = new Image(); honImg.src = window.REBELL_HONOKA.img; }

  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function mix(c1, c2, u) { var o = [0, 0, 0], i; for (i = 0; i < 3; i++) o[i] = Math.round(lerp(c1[i], c2[i], u)); return 'rgb(' + o[0] + ',' + o[1] + ',' + o[2] + ')'; }

  // ================================================================ 地形
  // 地面の高さ: [左のマス, 右のマス, いちばん上の段, 材質（1 = 砂、2 = 岩礁、3 = 遺跡の石）]
  var GROUND = [[0, 13, 17, 1], [14, 15, 19, 1], [16, 17, 21, 1], [18, 19, 24, 2], [20, 40, 26, 2], [41, 50, 18, 2], [51, 66, 22, 2], [67, 71, 18, 2], [72, 90, 26, 2],
    [91, 98, 15, 2], [99, 100, 18, 2], [101, 118, 22, 2], [119, 142, 26, 2], [143, 152, 16, 3], [153, 154, 19, 3], [155, 175, 22, 3],
    [A, A + 6, 18, 3], [A + 7, B - 1, 27, 2],      // 軽石の入り江: 左の岩棚・深い入り江
    [B, B + 6, 15, 2], [B + 7, B + 10, 18, 3], [B + 11, C - 5, 26, 3], [C - 4, C - 1, 18, 3],      // 月影の洞: 入口の崖・鏡の段・洞の床・出口の岩棚
    [C, C + 9, 29, 2], [C + 10, C + 11, 12, 2], [C + 12, D - 5, 29, 2], [D - 4, D - 3, 18, 2], [D - 2, D - 1, 15, 2],      // 星の海: 深い海と、沖の岩（立神のような柱）。月の道の下に落ちても、岩の段で崖へもどれる
    [D, D + 3, 12, 3], [D + 4, D + 5, 14, 3], [D + 6, D + 7, 16, 3], [D + 8, MW - 1, 18, 3]];      // 月の譜の祭壇と、月の門
  var BOXES = [[28, 8, 33, 23, 2], [29, 6, 32, 7, 2], [30, 4, 31, 5, 2],      // 立神の岩（アーチ。下の 2 マスが通れる）
    [73, 6, 76, 23, 2], [74, 4, 75, 5, 2],      // 2 つめのアーチ
    [97, 3, 118, 8, 2], [103, 9, 118, 18, 2], [100, 2, 112, 2, 2], [104, 1, 109, 1, 2],      // 海食洞の岩かげ（下に機兵の通路）
    [160, 5, 160, 11, 3], [169, 5, 169, 11, 3], [159, 4, 161, 5, 3], [168, 4, 170, 5, 3],      // 遺跡の門の上
    [A + 12, 9, A + 18, 17, 2], [A + 27, 15, A + 28, 15, 2],      // 入り江の低い天井（満ち潮だと、軽石も人もつかえる）・かけらの岩だな
    [B + 6, 0, C - 5, 10, 3], [B + 19, 11, B + 19, 16, 3]];      // 月影の洞の天井（B + 9 に天窓）・つらら石（下に鏡）
  var PILLARS = [[36, 37, 22, 2], [125, 127, 16, 2], [140, 142, 16, 2], [133, 134, 22, 2],
    [A + 22, A + 23, 20, 2],      // 入り江の岩の壁（満ち潮でしか越えられない）
    [B + 19, B + 19, 21, 3], [B + 20, B + 22, 22, 3], [B + 27, B + 27, 21, 3]];      // 鏡の台・その横の段・水晶の台
  var CARVE = [[67, 19, 69, 21], [B + 9, 0, B + 9, 10]];      // 岩棚のよこ穴（月のかけら）・月影の洞の天窓
  function build() {
    var col = new Uint8Array(MW * MH), mat = new Uint8Array(MW * MH), x, y;
    function box(x0, y0, x1, y1, m) { for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { col[y * MW + x] = 1; mat[y * MW + x] = m; } }
    GROUND.concat(PILLARS).forEach(function (q) { box(q[0], q[2], q[1], MH - 1, q[3]); });
    BOXES.forEach(function (q) { box(q[0], q[1], q[2], q[3], q[4]); });
    CARVE.forEach(function (q) { for (y = q[1]; y <= q[3]; y++) for (x = q[0]; x <= q[2]; x++) { col[y * MW + x] = 0; mat[y * MW + x] = 0; } });
    M = {
      col: col, mat: mat, start: [6 * T, 17 * T], goalX: (E + 14) * T, goalY: 18 * T,
      urch: {},      // ウニのいる床（マスの x → 段）
      jelly: [[54, 58, 0], [58, 63, 1.7], [128.6, 132, 0.6], [C + 1, C + 9, 0.3], [C + 12.5, D - 5, 1.4]],      // クラゲ [左, 右, ずれ]
      rafts: [[87, 3], [122, 3], [136, 3]],      // いかだ [左のマス, 幅]
      robots: [[108, 105, 110, 22], [114, 111, 117, 22], [165, 162, 167, 22]],      // 機兵 [はじめの x, 左, 右, 段]
      // 月のしるしの門（need = 開く月の形）。key のある扉は、月ではなく仕掛けで開き、開いたまま
      gates: [{ x: 97, y0: 9, y1: 14, need: 1 }, { x: 160, y0: 12, y1: 21, need: 0 }, { x: 169, y0: 12, y1: 21, need: 2 },
        { x: C - 5, y0: 11, y1: 25, need: -1, key: 'crystal' }, { x: E - 1, y0: 7, y1: 17, need: -1, key: 'seal' }],
      // 月の道（満月のあいだだけ）と、星の道（新月のあいだだけ）。どちらも上から乗れる足場
      bridges: [{ x: 128 * T, w: 12 * T, y: 16 * T, bridge: true }, { x: (C + 12) * T, w: 8 * T, y: 12 * T, bridge: true }],
      stars: [{ x: (C + 1) * T, w: 2 * T, y: 16 * T, star: true }, { x: (C + 4) * T, w: 2 * T, y: 14 * T, star: true }, { x: (C + 7) * T, w: 2 * T, y: 12 * T, star: true }, { x: (C + 5) * T, w: 2 * T, y: 9 * T, star: true }],
      pumice: [[(A + 9) * T + 2, 27]],      // 軽石 [はじめの x, 段（の上に置く）]。幅 28・高さ 12
      lanterns: [[(A + 5.5) * T, 18 * T]],      // 潮見の灯ろう（J でたたくと、軽石がもとの場所へ）
      beam: B + 9,      // 天窓のマス（ここから月の光が真下へ）
      // 鏡 [マス x, 段, はじめの向き]。'/' = 下へ来た光を左へ、'\' = 右へ
      mirrors: [[B + 9, 17, '/'], [B + 19, 17, '/'], [B + 19, 20, '/']],
      crystal: [B + 27, 20],
      seal: { x0: D + 8, x1: E - 2 },      // 月の譜をうたう場所（この中にいるときだけ数える）
      // 古い碑文 [x, 立つ段の y, 文]
      tabs: [[150 * T, 16 * T, ['青き月　満つれば　海は　昇り', '欠くれば　海は　眠る']],
        [(A + 3.5) * T, 18 * T, ['海に浮く　白き石は　月の舟', '満ち潮に　乗りて　高きへ　至る']],
        [(B + 4.5) * T, 15 * T, ['月の光は　鏡にて　曲がり', '水に入りては　消ゆ']],
        [(C - 3.4) * T, 18 * T, ['月の隠るる夜　星　降りて　階となる']],
        [(D + 10.5) * T, 18 * T, ['月の譜　―　闇　満　半　満', 'とどまりし月のみ　うたう']],
        [(E + 3.5) * T, 18 * T, ['ふたつの月　ひとつの空に　並ぶ夜', '門は　見上げる者を　待つ']]],
      shards: [[37 * T, 22 * T - 14], [68.5 * T, 22 * T - 12], [88.5 * T, 245], [134 * T, 22 * T - 14], [164.5 * T, 266],
        [(A + 28) * T, 15 * T - 12], [(B + 27.5) * T, 18 * T + 2, 'crystal'], [(C + 6) * T, 9 * T - 12]],      // 3 つめの値 = 現れる合図（水晶が光ったら）
      shrines: [[44.5 * T, 18 * T], [93.5 * T, 15 * T], [146.5 * T, 16 * T], [(A + 1.5) * T, 18 * T], [(B + 2.5) * T, 15 * T], [(C - 2) * T, 18 * T], [(D + 1.5) * T, 12 * T]],
      // ルイの立つ場所: [x, y（null = 水の上）, 見える範囲の左, 右, その場のひとこと]
      rui: [[17.5 * T, null, -1, -1, null],
        [38.5 * T, null, 41 * T, 51 * T, ['欠けた月は、道をひらく。満ちた月は、道をかくす。', '……逆のことも、ある。']],
        [99.5 * T, 18 * T, 91 * T, 97 * T + 6, ['半分の月でしか、開かない門もある。', '鉄の人たちは、潮に弱い。水が引いた、すぐあとは、もっと。']],
        [134.5 * T, 16 * T, 119 * T, 131 * T, ['月の道。', '満ちた月の夜にだけ、かかる橋。']],
        [(A + 20.5) * T, null, (A + 7) * T, (A + 11) * T, ['軽い石は、潮と一緒に、のぼっていく。', 'くぐるときと、越えるとき。月の形は、ひとつじゃない。']],
        [(B + 21.5) * T, 22 * T, B * T, (B + 8) * T, ['月の光は、水の中までは、届かない。', '鏡は、向きを変えるだけ。……行き先を決めるのは、あなたたち。']],
        [(C + 10.5) * T, 12 * T, (C - 4) * T, (C + 6) * T, ['月が隠れると、星が、降りてくる。', '満ちた月と、欠けた月。どちらも、道になる。']],
        [(D + 18.5) * T, 18 * T, (D + 4) * T, (D + 14) * T, ['この扉は、月のうたで、ひらく。', '月は、とどまったところで、うたう。']],
        [(E + 19) * T, 18 * T, E * T, 99999, null]],
      weeds: [], glyph: [], flowers: [], honoka: [9.5 * T, 17 * T]
    };
    for (x = 53; x <= 63; x++) M.urch[x] = 22;
    for (x = 20; x < MW - 2; x++) { y = floorRow(x); if (y >= 22 && y < MH - 1 && hash(x * 7 + 3) < 0.3 && !M.urch[x]) M.weeds.push([x * T + 3 + (hash(x) * 10 | 0), y * T, 8 + (hash(x * 3) * 10 | 0)]); }
    for (y = 0; y < MH; y++) for (x = 0; x < MW; x++) if (mat[y * MW + x] === 3 && hash(x * 31 + y * 17) < 0.07) M.glyph.push([x, y]);      // 遺跡の石に刻まれた月の紋（水につかると光る）
    for (x = 20; x < MW - 2; x++) { y = topRow(x); if (y > 0 && y <= 20 && hash(x * 41 + 5) < 0.16) M.flowers.push([x * T + 4 + (hash(x * 9) * 8 | 0), y * T, hash(x * 13)]); }      // 月下の花（満月で開く）
    M.img = paintTerrain();
  }
  function floorRow(tx) { for (var y = MH - 1; y >= 0; y--) if (!M.col[y * MW + tx]) return y + 1; return 0; }      // その列の、いちばん下のかたまりの上の段（海の底）
  function topRow(tx) { for (var y = 0; y < MH; y++) if (M.col[y * MW + tx]) return y; return MH; }      // その列の、いちばん上のかたまりの段
  function tileSolid(tx, ty) { return tx < 0 || tx >= MW || ty >= MH ? true : ty < 0 ? false : M.col[ty * MW + tx] === 1; }
  function gateAt(tx, ty) { var L = Z.gates, i; for (i = 0; i < L.length; i++) if (L[i].x === tx && ty >= L[i].y0 && ty <= L[i].y1 && L[i].open < 0.85) return true; return false; }
  function solid(px, py) { var tx = Math.floor(px / T), ty = Math.floor(py / T); return tileSolid(tx, ty) || gateAt(tx, ty); }
  function pumAt(x0, y0, x1, y1, skip) {      // 長方形に重なる軽石（skip は除く）
    var L = Z.pum, i, p; for (i = 0; i < L.length; i++) { p = L[i]; if (p !== skip && x1 > p.x && x0 < p.x + p.w && y1 > p.y && y0 < p.y + p.h) return p; } return null;
  }
  function boxHit(x, y, noPum) {      // 主人公の体（幅 10・高さ 28。(x, y) = 足もとのまん中）が、かたい物（地形・閉じた門・軽石）に重なるか
    var xs = [x - 5, x + 4.99], ys = [y - 28, y - 14, y - 0.01], i, j;
    for (i = 0; i < 2; i++) for (j = 0; j < 3; j++) if (solid(xs[i], ys[j])) return true;
    return !noPum && !!pumAt(x - 5, y - 28, x + 5, y);
  }
  function rectHit(x, y, w, h) {      // 軽石の箱が、地形・閉じた門に重なるか
    var xs = [x + 0.01, x + w / 2, x + w - 0.01], ys = [y + 0.01, y + h - 0.01], i, j;
    for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) if (solid(xs[i], ys[j])) return true;
    return false;
  }
  function groundBelow(px, py) { var tx = Math.floor(px / T), ty; for (ty = Math.max(0, Math.floor(py / T)); ty < MH; ty++) if (tileSolid(tx, ty)) return ty * T; return MH * T; }
  function surfY() { return SURF[0] - (SURF[0] - SURF[2]) * Z.lv / 2; }

  // ================================================================ 絵の部品
  function mk(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  var PAL = {
    1: { cap: '#aab0d8', cap2: '#8088b8', body: '#565a8c', deep: '#3a3c68', dot: '#6c72a4' },
    2: { cap: '#4a86a0', cap2: '#356a86', body: '#2c3860', deep: '#1c2444', dot: '#44508a' },
    3: { cap: '#c4d2f6', cap2: '#93a4dc', body: '#6672ac', deep: '#48528c', dot: '#3a447a' }
  };
  // 2026-12-22: 地面の質感（61_paint.js）。砂 = 風のすじ → 深い所は地層、岩礁 = 割れた岩の面、遺跡 = 石積み
  function terTex() {
    var P = R.Paint;
    return {
      1: [P.tex('sand', ['#3c3e6c', '#4c5080', '#5e6496', '#7278aa', '#8a90be', '#aab0d8'], { seed: 11 }), P.tex('strata', ['#26284e', '#303460', '#3c4070', '#4a4f82', '#5c6296', '#7e86b4'], { seed: 12 })],
      2: [P.tex('rock', ['#131a36', '#1e2a4c', '#2a3a62', '#3a527c', '#52789a', '#7ab0c4'], { seed: 13 }), P.tex('rock', ['#0f1530', '#182244', '#222f58', '#2e426c', '#406084', '#5c8aa4'], { seed: 13 })],
      3: [P.tex('brick', ['#2a3264', '#3c4680', '#505c96', '#6672ac', '#808ec4', '#a6b6e4'], { seed: 14 }), P.tex('brick', ['#232a58', '#323b72', '#434e88', '#56629c', '#6c7ab2', '#8c9cd0'], { seed: 14 })]
    };
  }
  // 地面の奥ほど暗く: 空気に近いマスまでの遠さを 1 マス 1 点の小さな絵にして、ひきのばして重ねる
  function depthShade(g) {
    var c = R.mk(MW, MH), q = c.getContext('2d'), D = new Uint8Array(MW * MH), x, y, k, i, L = [0, 0.1, 0.24, 0.38, 0.5, 0.58];
    for (i = 0; i < MW * MH; i++) D[i] = M.col[i] ? 5 : 0;
    for (k = 0; k < 5; k++) for (y = 0; y < MH; y++) for (x = 0; x < MW; x++) {
      i = y * MW + x; if (!M.col[i]) continue;
      D[i] = Math.min(D[i], 1 + Math.min(y > 0 ? D[i - MW] : 0, y < MH - 1 ? D[i + MW] : 5, x > 0 ? D[i - 1] : 5, x < MW - 1 ? D[i + 1] : 5));
    }
    for (y = 0; y < MH; y++) for (x = 0; x < MW; x++) { k = D[y * MW + x]; if (!k) continue; q.fillStyle = 'rgba(6,9,32,' + L[Math.min(5, k - 1)] + ')'; q.fillRect(x, y, 1, 1); }
    g.save(); g.globalCompositeOperation = 'source-atop'; g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, MW, MH, 0, 0, MW * T, MH * T); g.restore(); g.imageSmoothingEnabled = false;
  }
  function paintTerrain() {
    var q = mk(MW * T, MH * T), c = q[0], g = q[1], x, y, m, P, d, n, k, i, TX = terTex();
    // 遺跡のうしろの柱と「月の門」（かたくない飾り）
    function colm(cx, top, bot, w) { g.fillStyle = '#3a4684'; g.fillRect(cx - w / 2, top, w, bot - top); g.fillStyle = '#56649e'; g.fillRect(cx - w / 2, top, 2, bot - top); g.fillStyle = '#2a3468'; g.fillRect(cx + w / 2 - 2, top, 2, bot - top); g.fillStyle = '#6a78b4'; g.fillRect(cx - w / 2 - 2, top, w + 4, 4); g.fillRect(cx - w / 2 - 2, bot - 4, w + 4, 4); for (var yy = top + 10; yy < bot - 8; yy += 12) { g.fillStyle = '#2a3468'; g.fillRect(cx - w / 2 + 2, yy, w - 4, 1); } }
    [146, 150, 157, 163, 166, 172, A + 2, D + 9, D + 13, E + 2, E + 6, E + 10, E + 27, E + 31].forEach(function (tx, j) { var f = floorRow(tx) * T; colm(tx * T + 8, f - 70 - (j % 3) * 14, f, 10); });
    var gx = E + 19;      // 月の門のまん中
    colm((gx - 3) * T, 18 * T - 120, 18 * T, 14); colm((gx + 3) * T, 18 * T - 120, 18 * T, 14);
    g.fillStyle = '#56649e'; g.fillRect((gx - 4) * T - 6, 18 * T - 132, 8 * T + 12, 12); g.fillStyle = '#7a88c4'; g.fillRect((gx - 4) * T - 6, 18 * T - 132, 8 * T + 12, 3);
    g.strokeStyle = '#3a4684'; g.lineWidth = 6; g.beginPath(); g.arc(gx * T, 18 * T - 120, 40, PI, 0); g.stroke(); g.strokeStyle = '#7a88c4'; g.lineWidth = 2; g.beginPath(); g.arc(gx * T, 18 * T - 120, 43, PI, 0); g.stroke();
    // 月の譜の祭壇: うしろの壁（かたくない）。月の形の円盤は、動く絵として draw で描く
    g.fillStyle = '#26306a'; g.fillRect((D + 14) * T, 4 * T, (E - D - 14) * T, 14 * T); g.fillStyle = '#323e80'; g.fillRect((D + 14) * T, 4 * T, (E - D - 14) * T, 3);
    for (y = 5; y < 18; y++) for (x = D + 14; x < E; x++) { g.fillStyle = '#1e2858'; g.fillRect(x * T, y * T + 15, T, 1); g.fillRect(x * T + ((y % 2) ? 7 : 15), y * T, 1, T); }
    g.fillStyle = '#3a4684'; g.fillRect((D + 13) * T + 4, 3 * T, 10, 15 * T); g.fillRect(E * T - 14, 3 * T, 10, 15 * T); g.fillStyle = '#56649e'; g.fillRect((D + 13) * T, 3 * T - 6, (E - D - 13) * T + 4, 8);
    // 月影の洞: 天窓のまわりの石組み（月の形の切りこみ）
    g.fillStyle = '#93a4dc'; for (y = 0; y < 11; y += 2) { g.fillRect((B + 9) * T - 1, y * T + 3, 1, 10); g.fillRect((B + 10) * T, y * T + 3, 1, 10); }
    // かたまり: まず面（質感の絵を貼る。上から 3 マスめより下は、深い所の絵。境目は、列ごとに高さを変えてぎざぎざに）
    for (y = 0; y < MH; y++) for (x = 0; x < MW; x++) {
      m = M.mat[y * MW + x]; if (!m) continue;
      for (d = 0; d < 4 && y - d - 1 >= 0 && M.col[(y - d - 1) * MW + x]; d++) { }
      var sx0 = (x * T) % 256, sy0 = (y * T) % 256;
      g.drawImage(TX[m][d >= 3 ? 1 : 0], sx0, sy0, T, T, x * T, y * T, T, T);
      if (d === 3 && m !== 3) for (i = 0; i < T; i += 2) { k = Math.round(6 + Math.sin((x * T + i) * 0.11) * 3 + hash(x * 17 + i) * 5); g.drawImage(TX[m][0], sx0 + i, sy0, 2, k, x * T + i, y * T, 2, k); }
      if (m === 3 && hash(x * 31 + y * 17) < 0.07) { g.strokeStyle = '#a6b6e4'; g.lineWidth = 1; g.beginPath(); g.arc(x * T + 8, y * T + 8, 4, 0.4, PI * 1.6); g.stroke(); g.fillStyle = '#a6b6e4'; g.fillRect(x * T + 6, y * T + 4, 2, 1); g.fillRect(x * T + 5, y * T + 6, 1, 4); g.fillRect(x * T + 6, y * T + 10, 2, 1); }
    }
    depthShade(g);
    // 潮のとどく高さより下の岩は、ぬれて色が濃い。満ち潮の線に、白い塩のすじ
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,40,70,0.2)'; g.fillRect(20 * T, SURF[2], (MW - 20) * T, MH * T - SURF[2]); g.restore();
    for (y = 0; y < MH; y++) for (x = 0; x < MW; x++) {
      m = M.mat[y * MW + x]; if (!m) continue; P = PAL[m];
      for (d = 0; d < 4 && y - d - 1 >= 0 && M.col[(y - d - 1) * MW + x]; d++) { }
      if (x > 20 && m !== 1 && y * T === SURF[2] && (!tileSolid(x - 1, y) || !tileSolid(x + 1, y) || !tileSolid(x - 1, y + 1) || !tileSolid(x + 1, y + 1))) { g.fillStyle = 'rgba(190,220,240,0.4)'; for (i = 0; i < T; i += 3) g.fillRect(x * T + i, y * T + (hash(x * 7 + i) * 3 | 0), 2, 1); }
      if (m === 2 && y * T >= SURF[2] && d < 2) for (i = 0; i < 4; i++) {      // フジツボと海藻のしみ
        n = hash(x * 53 + y * 97 + i * 11); k = hash(x * 13 + y * 29 + i * 7); if (n > 0.6) continue;
        if (i < 2) { g.fillStyle = '#8aa4c0'; g.fillRect(x * T + (k * 13 | 0), y * T + 4 + (n * 16 | 0), 2, 2); g.fillStyle = '#1a2444'; g.fillRect(x * T + (k * 13 | 0), y * T + 5 + (n * 16 | 0), 1, 1); }
        else { g.fillStyle = i % 2 ? '#2a8a72' : '#1e6a60'; g.fillRect(x * T + (k * 13 | 0), y * T + 3, 1 + (i % 2), 2 + (n * 6 | 0)); }
      }
      if (m === 3 && d === 0) for (i = 0; i < 5; i++) {      // 遺跡の石の、こけと、たれさがる草
        n = hash(x * 41 + y * 23 + i * 13); if (n > 0.62) continue;
        g.fillStyle = i % 2 ? '#3f8a86' : '#2c6a72'; g.fillRect(x * T + i * 3, y * T + 2, 3, 1 + (n * 5 | 0)); if (n < 0.12) { g.fillRect(x * T + i * 3 + 1, y * T + 4, 1, 8 + (n * 60 | 0)); g.fillStyle = '#6ac0ac'; g.fillRect(x * T + i * 3 + 1, y * T + 11 + (n * 60 | 0), 1, 2); }
      }
      if (!tileSolid(x - 1, y)) { g.fillStyle = P.cap2; g.fillRect(x * T, y * T, 1, T); }
      if (!tileSolid(x + 1, y)) { g.fillStyle = P.deep; g.fillRect(x * T + 15, y * T, 1, T); }
      if (y + 1 < MH && !M.col[(y + 1) * MW + x]) { g.fillStyle = P.deep; g.fillRect(x * T, y * T + 13, T, 3); g.fillStyle = '#0e1430'; g.fillRect(x * T, y * T + 15, T, 1); }
      if (d === 0) {      // いちばん上: 明るいふち
        g.fillStyle = P.cap; g.fillRect(x * T, y * T, T, 2); g.fillStyle = P.cap2; g.fillRect(x * T, y * T + 2, T, 2);
        for (i = 0; i < 3; i++) { n = hash(x * 19 + y * 5 + i * 3); g.fillStyle = i ? P.cap2 : P.cap; g.fillRect(x * T + (n * 13 | 0), y * T + 4, 2 + (i % 2), 1 + (n * 2 | 0)); }
        if (m === 2 && y >= 22 && !M.urch[x]) {      // 岩礁の上: サンゴ・貝・ヒトデ
          n = hash(x * 71 + 9);
          if (n < 0.16) coral(g, x * T + 8, y * T, n < 0.08 ? '#ff8ab0' : '#ffb070');
          else if (n < 0.24) { g.fillStyle = '#e8e0f0'; g.fillRect(x * T + 5, y * T - 2, 4, 2); g.fillStyle = '#b8a8d8'; g.fillRect(x * T + 6, y * T - 3, 2, 1); }
          else if (n < 0.3) { g.fillStyle = '#ffb060'; g.fillRect(x * T + 6, y * T - 1, 5, 1); g.fillRect(x * T + 8, y * T - 3, 1, 5 - 2); g.fillRect(x * T + 7, y * T - 2, 3, 1); }
        }
        if (M.urch[x] === y) for (i = 0; i < 2; i++) urchin(g, x * T + 4 + i * 8, y * T);
      }
    }
    // 浜の草（ハマヒルガオ）・流木・サンゴのかけら
    for (i = 0; i < 26; i++) { x = 6 + hash(i * 7 + 3) * 14 * T | 0; n = 2 + (hash(i * 5) * 5 | 0); g.fillStyle = i % 3 ? '#3a7a74' : '#2a5e64'; g.fillRect(x, 17 * T - n, 1, n); g.fillRect(x + 1, 17 * T - n + 1, 1, n - 1); if (i % 7 === 0) { g.fillStyle = '#f0b8e0'; g.fillRect(x - 1, 17 * T - n - 2, 3, 2); g.fillStyle = '#ffffff'; g.fillRect(x, 17 * T - n - 1, 1, 1); } }
    g.fillStyle = '#6a5c74'; g.fillRect(8 * T, 17 * T - 3, 22, 3); g.fillStyle = '#8c7c92'; g.fillRect(8 * T, 17 * T - 3, 21, 1); g.fillRect(8 * T + 16, 17 * T - 7, 2, 4); g.fillStyle = '#463c54'; g.fillRect(8 * T + 2, 17 * T - 1, 18, 1);
    adan(g, 2 * T, 17 * T, 1); adan(g, 11.5 * T, 17 * T, 0.8); shell(g, 5 * T, 17 * T); shell(g, 13 * T - 4, 17 * T);
    return c;
  }
  function coral(g, x, y, c) { g.fillStyle = c; g.fillRect(x, y - 7, 1, 7); g.fillRect(x - 3, y - 5, 1, 4); g.fillRect(x + 3, y - 6, 1, 5); g.fillRect(x - 3, y - 2, 7, 1); g.fillRect(x - 4, y - 6, 1, 1); g.fillRect(x + 4, y - 7, 1, 1); g.fillRect(x - 1, y - 8, 1, 1); g.fillStyle = '#ffffff'; g.fillRect(x, y - 8, 1, 1); }
  function shell(g, x, y) { g.fillStyle = '#e8e0f0'; g.fillRect(x, y - 3, 5, 3); g.fillStyle = '#b8a8d8'; g.fillRect(x + 1, y - 4, 3, 1); g.fillRect(x + 2, y - 2, 1, 2); }
  function urchin(g, x, y) {
    g.fillStyle = '#120a24'; g.fillRect(x - 3, y - 4, 6, 4); g.fillRect(x - 2, y - 5, 4, 1);
    g.fillStyle = '#6a3aa0'; g.fillRect(x - 4, y - 6, 1, 2); g.fillRect(x + 3, y - 6, 1, 2); g.fillRect(x - 1, y - 8, 1, 3); g.fillRect(x + 1, y - 7, 1, 2); g.fillRect(x - 5, y - 3, 2, 1); g.fillRect(x + 3, y - 3, 2, 1);
    g.fillStyle = '#c08aff'; g.fillRect(x - 1, y - 8, 1, 1); g.fillRect(x - 4, y - 6, 1, 1); g.fillRect(x + 3, y - 6, 1, 1);
  }
  function adan(g, x, y, k) {      // アダンの木（タコの足のような根・とがった葉・実）
    var i, a, j;
    g.fillStyle = '#3a2c48'; for (i = -2; i <= 2; i++) { g.fillRect(x + i * 3, y - 8, 1, 8); g.fillRect(x + i * 2, y - 12, 1, 5); }
    g.fillStyle = '#4a3a58'; g.fillRect(x - 2, y - 34 * k, 4, 34 * k - 8); g.fillStyle = '#2e2240'; g.fillRect(x + 1, y - 34 * k, 1, 34 * k - 8);
    for (i = 0; i < 11; i++) { a = -PI + i * PI / 10; for (j = 2; j < 20 * k; j++) { g.fillStyle = j > 13 * k ? '#2a6a70' : '#1e5058'; g.fillRect(Math.round(x + Math.cos(a) * j), Math.round(y - 34 * k + Math.sin(a) * j * 0.8 + j * j * 0.022), 1, j < 8 ? 2 : 1); } }
    g.fillStyle = '#e8963a'; g.fillRect(x + 4, y - 30 * k, 4, 5); g.fillStyle = '#ffc060'; g.fillRect(x + 5, y - 30 * k, 2, 2);
  }
  function art() {
    var q, g, i;
    ART = {};
    q = mk(48, 9); g = q[1];      // いかだ（流木を 3 本たばねたもの）
    g.fillStyle = '#5a3c2a'; g.fillRect(0, 1, 48, 7); g.fillStyle = '#7a5638'; g.fillRect(0, 1, 48, 2); g.fillStyle = '#3a2418'; g.fillRect(0, 6, 48, 2);
    for (i = 0; i < 48; i += 6) { g.fillStyle = '#3a2418'; g.fillRect(i + 5, 1, 1, 7); g.fillStyle = '#8a6844'; g.fillRect(i + 1, 3, 3, 1); }
    g.fillStyle = '#c8b890'; g.fillRect(10, 0, 2, 9); g.fillRect(36, 0, 2, 9); ART.raft = q[0];
    q = mk(18, 26); g = q[1];      // 月の祠（石の灯ろう）
    g.fillStyle = '#56649e'; g.fillRect(6, 14, 6, 10); g.fillRect(3, 23, 12, 3); g.fillRect(2, 10, 14, 4); g.fillStyle = '#7a88c4'; g.fillRect(1, 3, 16, 3); g.fillRect(4, 1, 10, 2); g.fillRect(8, 0, 2, 1); g.fillStyle = '#2a3468'; g.fillRect(4, 6, 10, 5); g.fillStyle = '#93a4dc'; g.fillRect(2, 10, 14, 1); g.fillRect(3, 23, 12, 1);
    ART.shrine = q[0];
    q = mk(11, 11); g = q[1];      // 月のかけら（三日月の形の石）
    g.fillStyle = '#dff2ff'; g.beginPath(); g.arc(5.5, 5.5, 5, 0, PI * 2); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(8, 4.5, 4.2, 0, PI * 2); g.fill(); g.globalCompositeOperation = 'source-over';
    ART.shard = q[0];
    q = mk(16, 18); g = q[1];      // クラゲ
    g.fillStyle = 'rgba(150,220,255,0.85)'; g.fillRect(3, 1, 10, 2); g.fillRect(1, 3, 14, 5); g.fillRect(2, 8, 12, 1); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(4, 2, 4, 1); g.fillRect(3, 4, 2, 2); g.fillStyle = 'rgba(255,150,220,0.8)'; g.fillRect(6, 5, 4, 2);
    g.fillStyle = 'rgba(150,220,255,0.6)'; for (i = 0; i < 4; i++) { g.fillRect(3 + i * 3, 9, 1, 4 + (i % 2) * 3); g.fillRect(4 + i * 3, 12 + (i % 2) * 2, 1, 3); }
    ART.jelly = q[0];
    q = mk(28, 12); g = q[1];      // 軽石（白っぽい、穴だらけの石）
    g.fillStyle = '#5a5e7a'; g.fillRect(1, 1, 26, 11); g.fillRect(0, 3, 28, 7); g.fillStyle = '#c8c8d8'; g.fillRect(2, 1, 24, 9); g.fillRect(1, 3, 26, 5); g.fillStyle = '#e8e8f2'; g.fillRect(3, 1, 20, 2); g.fillRect(2, 3, 6, 2);
    for (i = 0; i < 14; i++) { g.fillStyle = i % 3 ? '#8a8ca8' : '#6a6e8c'; g.fillRect(2 + (hash(i * 7 + 1) * 23 | 0), 3 + (hash(i * 5 + 2) * 6 | 0), 1 + (i % 2), 1); }
    g.fillStyle = '#9a9cb4'; g.fillRect(2, 9, 24, 1); ART.pumice = q[0];
    q = mk(14, 28); g = q[1];      // 潮見の灯ろう（たたくと、軽石を呼びもどす）
    g.fillStyle = '#56649e'; g.fillRect(5, 12, 4, 13); g.fillRect(2, 24, 10, 4); g.fillRect(1, 8, 12, 4); g.fillStyle = '#7a88c4'; g.fillRect(0, 2, 14, 3); g.fillRect(3, 0, 8, 2); g.fillStyle = '#2a3468'; g.fillRect(3, 5, 8, 4); g.fillStyle = '#93a4dc'; g.fillRect(1, 8, 12, 1); g.fillRect(2, 24, 10, 1);
    ART.lantern = q[0];
    q = mk(22, 30); g = q[1];      // 古い碑文（立てた石板）
    g.fillStyle = '#1c2450'; g.fillRect(1, 4, 20, 26); g.fillRect(3, 1, 16, 3); g.fillStyle = '#3a4684'; g.fillRect(2, 4, 18, 25); g.fillRect(4, 2, 14, 3); g.fillStyle = '#56649e'; g.fillRect(2, 4, 2, 25); g.fillRect(4, 2, 14, 1);
    g.fillStyle = '#26306a'; for (i = 0; i < 5; i++) g.fillRect(6, 9 + i * 4, 10 - (i % 2) * 3, 1);
    g.fillStyle = '#2a3468'; g.fillRect(0, 27, 22, 3); ART.tablet = q[0];
  }
  // 遠くの岬: 1 度だけ形を作り（900 x 60 の型）、毎コマは色を塗って貼る
  var RIDGE = null;
  function ridge(g, hy, off, k, col, t, lights) {
    var i, x, y, c, q;
    if (!RIDGE) {
      c = R.mk(900, 60); q = c.getContext('2d'); q.fillStyle = '#ffffff';
      for (x = 0; x < 900; x++) {
        var h0 = 0; for (i = 0; i < 6; i++) { var u = (x - (i * 190 + 60) % 900 + 900) % 900 / 170; if (u < 1) h0 = Math.max(h0, Math.sin(u * PI) * (18 + hash(i * 5 + 3) * 24) * (0.86 + 0.14 * Math.sin(u * 9 + i))); }
        if (h0 > 2) h0 += R.Paint.vn(x * 0.28, 9, 4, 4, 3) * 4 + hash(x >> 1) * 1.6; q.fillRect(x, 60 - Math.round(h0), 1, Math.round(h0));      // 木立のぎざぎざ
      }
      RIDGE = { shape: c, tint: R.mk(900, 60) };
    }
    q = RIDGE.tint.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 900, 60); q.drawImage(RIDGE.shape, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, 900, 60);
    x = -Math.round(((off % 900) + 900) % 900); y = Math.round(hy + 2); for (i = 0; i < 2; i++) g.drawImage(RIDGE.tint, 0, 0, 900, 60, x + i * 900, y - Math.round(60 * k), 900, Math.round(60 * k));
    if (lights > 0.05) for (i = 0; i < 34; i++) { var lx = (((hash(i * 13 + 5) * 900 - off) % 900) + 900) % 900; if (lx > W) continue; g.globalAlpha = lights * (0.35 + 0.4 * hash(i)) * (0.8 + 0.2 * Math.sin(t * 0.06 + i * 2)); g.fillStyle = i % 4 ? '#ffd890' : '#ffb0a0'; g.fillRect(lx | 0, hy - 1 - (hash(i * 3) * 4 | 0), 1, 1); }      // ふもとの家の灯り
    g.globalAlpha = 1;
  }
  // 水の中の光の網（満月ほど明るい）
  var CAUS = null;
  function caustic() {
    if (CAUS) return CAUS;
    var P = R.Paint, N = P.N, t = P.tex('rock', ['#000000', '#ffffff'], { seed: 21, cw: 32, ch: 256 / 11, crack: 1.1, di: 0 }), g = t.getContext('2d'), a = g.getImageData(0, 0, N, N).data, c = R.mk(N, N), q = c.getContext('2d'), x, y; q.fillStyle = '#bfe8ff';
    var tone = function (X, Y) { return a[(((Y + N) % N) * N + ((X + N) % N)) * 4]; };
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) if (!tone(x, y) && !(tone(x, y - 1) === 0 && tone(x, y + 1) === 0 && tone(x - 1, y) === 0 && tone(x + 1, y) === 0)) q.fillRect(x, y, 1, 1);
    CAUS = c; return c;
  }
  // 月（満ち欠けつき）。f = 0（新月）〜 1（満月）。右から満ちる
  function moonShape(g, cx, cy, r, f, lit, dark, darkA) {
    g.fillStyle = lit; g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.fill();
    g.fillStyle = 'rgba(110,160,220,0.55)'; [[-0.3, -0.2, 0.22], [0.28, 0.16, 0.16], [-0.1, 0.42, 0.13], [0.4, -0.38, 0.1], [-0.5, 0.25, 0.09]].forEach(function (q) { g.beginPath(); g.arc(cx + q[0] * r, cy + q[1] * r, q[2] * r, 0, PI * 2); g.fill(); });
    if (f >= 0.995) return;
    var rx = Math.max(0.01, r * Math.abs(1 - 2 * f));
    g.globalAlpha = darkA === undefined ? 0.92 : darkA; g.fillStyle = dark; g.beginPath(); g.arc(cx, cy, r + 0.6, -PI / 2, PI / 2, true); g.ellipse(cx, cy, rx, r + 0.6, 0, PI / 2, -PI / 2, f < 0.5); g.closePath(); g.fill(); g.globalAlpha = 1;
  }

  // ================================================================ 状態
  function newZ() {
    var p = G.pl, K = (ckpt && keep) || null, s = ckpt ? M.shrines[ckpt - 1] : M.start, ph = K ? K.phase : 2;      // 始まりは満月（会話の中で、青い月が満月で昇って、潮が満ちてくる）
    var z = {
      t: 0, idleT: 0, state: 'ready', x: s[0], y: s[1], vx: 0, vy: 0, face: 1, ground: true, swim: false, wet: false, on: null, moving: false, walkA: 0,
      atk: 0, atkLen: 1, atkHit: null, dashT: 0, dashCd: 0, inv: 60, hurtT: 0, bounceT: 0, swT: 0, moonT: 0, moonDir: 0, overA: 0, overT: 0, coyote: 0,
      phase: ph, lv: ph, moves: K ? K.moves : 0, hits: K ? K.hits : 0, got: K ? K.got : 0, kills: K ? K.kills : 0, finish: K ? K.finish : 0,
      crystal: !!(K && K.crystal), lit: 0, beam: null, beamA: 0, settleT: 999, seal: { k: K && K.sealDone ? 4 : 0, done: !!(K && K.sealDone), glow: [0, 0, 0, 0], bad: 0, open: 0 },
      gates: M.gates.map(function (q) { return { x: q.x, y0: q.y0, y1: q.y1, need: q.need, key: q.key || null, open: q.key ? ((q.key === 'crystal' && K && K.crystal) || (q.key === 'seal' && K && K.sealDone) ? 1 : 0) : q.need === ph ? 1 : 0 }; }),
      pum: M.pumice.map(function (q) { return { x: q[0], y: q[1] * T - 12, w: 28, h: 12, vx: 0, vy: 0, hx: q[0], hy: q[1] * T - 12, float: 0 }; }),
      mirrors: M.mirrors.map(function (q, i) { return { c: q[0], r: q[1], s: K && K.mirrors ? K.mirrors[i] : q[2], spin: 0, hitT: 0 }; }),
      stars: M.stars.map(function () { return 0; }), lantT: 0, tabT: M.tabs.map(function () { return 0; }),
      rafts: M.rafts.map(function (q) { return { x: q[0] * T, w: q[1] * T, rest: floorRow(q[0] + 1) * T - 7, y: 0 }; }),
      robots: M.robots.map(function (q, i) { return { x: q[0] * T, y: q[3] * T, x0: q[1] * T + 8, x1: q[2] * T + 8, face: -1, st: 'walk', t: 0, hp: ROBOT_HP, flash: 0, animT: i * 9, dead: !!(K && K.robots[i]), deadT: 0, boot: 0 }; }),
      jelly: M.jelly.map(function (q) { return { x0: q[0] * T, x1: q[1] * T, ph: q[2], x: q[0] * T, y: 0, live: false }; }),
      shards: M.shards.map(function (q, i) { return { x: q[0], y: q[1], got: !!(K && K.shards[i]), need: q[2] || null }; }),
      shrines: M.shrines.map(function (q, i) { return { x: q[0], y: q[1], on: i < ckpt }; }),
      fx: [], pops: [], petals: [], rings: [], camX: 0, camY: 0, shake: 0, flash: 0, banner: null, speech: null, speechCd: 0, paused: false, tut: {}, goalT: 0,
      dusk: 0, duskTo: 0, moonUp: 1, moonLow: 0, surge: 0, endBots: null,
      rui: { i: -1, a: 0, x: 0, y: 0, face: -1, mode: 'wait', t: 0, said: {} },
      hon: { x: M.honoka[0], y: M.honoka[1], mode: 'sleep', t: 0, face: -1 }
    };
    return z;
  }
  function save(i) {
    ckpt = i;
    keep = { phase: Z.phase, moves: Z.moves, hits: Z.hits, got: Z.got, kills: Z.kills, finish: Z.finish, robots: Z.robots.map(function (q) { return q.dead; }), shards: Z.shards.map(function (q) { return q.got; }),
      crystal: Z.crystal, sealDone: Z.seal.done, mirrors: Z.mirrors.map(function (m) { return m.s; }) };
  }

  // ================================================================ 文字・音・効果
  function say(who, text, dur, force) { if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: who, text: typeof text === 'string' ? [text] : text, t: dur || 150 }; Z.speechCd = (dur || 150) + 40; }
  function once(key, who, text, dur, soft) { if (Z.tut[key] || (soft && Z.speech)) return false; Z.tut[key] = 1; say(who, text, dur, true); return true; }      // soft = ほかのひとことが出ているあいだは待つ
  function pop(x, y, s, c, big) { Z.pops.push({ x: x, y: y, s: s, c: c || '#ffffff', t: 56, big: !!big }); }
  function banner(s, c, t) { Z.banner = { s: s, c: c || '#bfe4ff', t: t || 130, T: t || 130 }; }
  function spark(x, y, n, cols, sp, grav) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, v = (0.4 + rng()) * (sp || 1.6); Z.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: grav || 0, t: 18 + (rng() * 14 | 0), c: cols[i % cols.length] }); } }
  function petals(x, y, n) { for (var i = 0; i < n; i++) Z.petals.push({ x: x + (rng() - 0.5) * 22, y: y - rng() * 30, vx: (rng() - 0.3) * 1.2, vy: -0.3 - rng() * 0.8, t: 50 + (rng() * 40 | 0), s: rng() * 6 }); }
  function ring(x, y, c) { Z.rings.push({ x: x, y: y, t: 0, c: c || '#bfe4ff' }); }
  function splash(x, y, n) { spark(x, y, n || 8, ['#bfe4ff', '#ffffff', '#7ab8f0'], 1.5, 0.12); ring(x, y); }
  function stageBgm() { R.bgm((G.S && G.S.bgm) || 'moon'); }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return i < tk.i || tk.inT >= 30; return false; }

  // ================================================================ 月と潮
  function setPhase(d) {
    var n = Z.phase + d;
    if (n < 0 || n > 2) { R.snd('deny'); pop(Z.x, Z.y - 40, d > 0 ? 'もう満月' : 'もう新月', '#c8c0f0'); return; }
    Z.phase = n; Z.moves++; Z.moonT = 26; Z.moonDir = d; R.snd(d > 0 ? 'special_blue' : 'guard');
    banner(PH_NAME[n] + (d > 0 ? '　―　潮が満ちる' : '　―　潮が引く'), d > 0 ? '#bfe4ff' : '#9aa8e8', 70);
    spark(Z.x, Z.y - 40, 12, ['#bfe4ff', '#ffffff', COL[G.pl.who]], 1.8);
  }
  function updTide() {
    var d = Z.phase - Z.lv, st = 1 / TIDE_T;
    Z.lv = Math.abs(d) <= st ? Z.phase : Z.lv + (d > 0 ? st : -st);
    var sy = surfY() - Z.surge;
    if (Z.state === 'play' && Z.moonLow > 0) Z.moonLow = Math.max(0, Z.moonLow - 0.008);      // 会話のあいだは水平線の上の大きな月。遊びが始まると、空の高いところへ昇る
    Z.gates.forEach(function (gt) {
      var want = gt.key ? ((gt.key === 'crystal' && Z.crystal) || (gt.key === 'seal' && Z.seal.done) ? 1 : 0) : Z.phase === gt.need ? 1 : 0, was = gt.open;
      if (want === 0 && Math.abs(Z.x - (gt.x * T + 8)) < 12.5 && Z.y > gt.y0 * T && Z.y - 28 < (gt.y1 + 1) * T) want = 1;      // 門の真下に立っているあいだは、閉じない（となりで止められているだけなら、開かない）
      if (want === 0 && pumAt(gt.x * T, gt.y0 * T, gt.x * T + T, (gt.y1 + 1) * T)) want = 1;      // 軽石がはさまっているあいだも
      gt.open = clamp(gt.open + (want ? (gt.key ? 0.012 : 0.035) : -0.035), 0, 1);
      if (was < 0.85 && gt.open >= 0.85 && Z.state === 'play') { R.snd('checkpoint'); pop(gt.x * T + 8, (gt.key ? gt.y1 - 3 : gt.y0) * T - 6, gt.key === 'seal' ? '封印がとけた' : gt.key ? '扉が開いた' : '門が開いた', '#bfe4ff'); }
    });
    for (var k = 0; k < Z.stars.length; k++) Z.stars[k] = clamp(Z.stars[k] + (Z.lv <= 0.15 ? 0.06 : -0.06), 0, 1);      // 星の足場（新月のあいだ）
    Z.rafts.forEach(function (rf) { rf.y = Math.min(sy - 3, rf.rest); });
    if (Z.state !== 'play') Z.pum.forEach(function (p) { updPumice(p, sy); });      // 会話のあいだも、潮には合わせる（遊んでいるあいだは step で）
    Z.jelly.forEach(function (j) {
      var u = (Math.sin((Z.t + Z.idleT) * 0.012 + j.ph) + 1) / 2, fl; j.x = lerp(j.x0, j.x1, u); fl = groundBelow(j.x, sy);
      j.live = fl - sy >= 30; j.y = j.live ? sy + 15 + Math.sin((Z.t + Z.idleT) * 0.05 + j.ph * 3) * 3 : fl - 5;
    });
    return sy;
  }

  // ================================================================ 仕掛け（軽石・月の光と鏡・月の譜・碑文）
  function playerIn(x, y, w, h) { return Z.x + 5 > x && Z.x - 5 < x + w && Z.y > y && Z.y - 28 < y + h; }
  function updPumice(p, sy) {      // 水に浮く（上の端が水面より 4 上）。水がなければ落ちる。人が乗っていれば一緒に動かす
    var eq = sy - 4, carry = Z.on === p, s, n, k, ny, nx;
    if (p.y > eq + 0.6) { p.vy = Math.max(-1.4, p.vy - 0.12); }
    else if (p.y < eq - 0.6) p.vy = Math.min(5, p.vy + GRAV);
    else p.vy = (eq - p.y) * 0.3;
    p.float = p.y + p.h > sy + 1 ? 1 : 0;
    s = p.vy > 0 ? 1 : -1; n = Math.abs(p.vy);
    while (n > 0.001) {
      k = Math.min(1, n); ny = p.y + s * k;
      if (rectHit(p.x, ny, p.w, p.h) || pumAt(p.x, ny, p.x + p.w, ny + p.h, p)) { p.vy = 0; break; }
      if (carry) { if (boxHit(Z.x, Z.y + s * k, true)) { p.vy = 0; break; } }      // 乗っている人が天井につかえたら、軽石も止まる
      else if (playerIn(p.x, ny, p.w, p.h)) { p.vy = 0; break; }      // 人の上には、のしかからない
      p.y = ny; if (carry) Z.y += s * k; n -= k;
    }
    if (p.vx) {      // 押したあとの、すべり
      nx = p.x + p.vx;
      if (rectHit(nx, p.y, p.w, p.h) || playerIn(nx, p.y, p.w, p.h) || nx < T || nx + p.w > (MW - 1) * T) p.vx = 0; else { if (carry) { if (!boxHit(Z.x + p.vx, Z.y, true)) Z.x += p.vx; } p.x = nx; }
      p.vx *= p.float ? 0.86 : 0.5; if (Math.abs(p.vx) < 0.04) p.vx = 0;
    }
  }
  function pushPum(p, d) {      // 横へ押す。動けた分を返す
    var s = d > 0 ? 1 : -1, n = Math.abs(d), k, done = 0, nx;
    while (n > 0.001) { k = Math.min(0.5, n); nx = p.x + s * k; if (rectHit(nx, p.y, p.w, p.h) || pumAt(nx, p.y, nx + p.w, p.y + p.h, p) || nx < T || nx + p.w > (MW - 1) * T) break; p.x = nx; done += s * k; n -= k; }
    if (done && p.float) p.vx = done * 0.5;
    if (done && (Z.t & 15) === 0) { if (p.float) splash(p.x + (s > 0 ? p.w : 0), p.y + p.h - 4, 3); else R.snd('land'); }
    return done;
  }
  function calcBeam(sy) {      // 天窓から、月の光をたどる（半月から差しはじめ、満月でいちばん明るい）
    var a = clamp((Z.lv - 0.55) / 0.45, 0, 1), c = M.beam, r = 0, dc = 0, dr = 1, pts, n = 0, nc, nr, i, m, hit;
    Z.beamA = a; Z.beam = null; Z.lit = 0; Z.beamWet = null; Z.mirrors.forEach(function (q) { q.on = 0; });
    if (a <= 0.01) return;
    pts = [[c * T + 8, 0]];
    while (n++ < 90) {
      nc = c + dc; nr = r + dr;
      if (nc < 0 || nc >= MW || nr < 0 || nr >= MH) break;
      if (nr * T + 8 > sy) { var ey = dr > 0 ? Math.max(r * T + 8, sy) : r * T + 8; pts.push([c * T + 8 + dc * 8, ey]); if (dr > 0) Z.beamWet = [c * T + 8, ey]; Z.beam = pts; return; }      // 水に入ると、消える
      if (tileSolid(nc, nr) || gateAt(nc, nr)) { pts.push([c * T + 8 + dc * 8, r * T + 8 + dr * 8]); Z.beam = pts; return; }
      if (nc === M.crystal[0] && nr === M.crystal[1]) { pts.push([nc * T + 8, nr * T + 8]); Z.lit = 1; Z.beam = pts; return; }
      hit = null; for (i = 0; i < Z.mirrors.length; i++) { m = Z.mirrors[i]; if (m.c === nc && m.r === nr) hit = m; }
      c = nc; r = nr;
      if (hit) { pts.push([c * T + 8, r * T + 8]); hit.on = 1; var t0 = dc; if (hit.s === '/') { dc = -dr; dr = -t0; } else { dc = dr; dr = t0; } }
    }
    pts.push([c * T + 8, r * T + 8]); Z.beam = pts;
  }
  function useBlade() {      // J の一振りで、鏡を回す・灯ろうをたたく（1 回の振りに 1 つ）
    var i, m, mx, my, best = -1, bd = 1e9, d;
    for (i = 0; i < Z.mirrors.length; i++) {
      m = Z.mirrors[i]; mx = m.c * T + 8; my = m.r * T + 8; d = (mx - Z.x) * Z.face;
      if (d > -10 && d < 36 && Math.abs(my - (Z.y - 14)) < 30 && Math.abs(mx - Z.x) < bd) { bd = Math.abs(mx - Z.x); best = i; }
    }
    if (best >= 0) {
      m = Z.mirrors[best]; mx = m.c * T + 8; my = m.r * T + 8;
      if (!Z.ground && !Z.swim) { pop(mx, my - 14, '足場がないと、回せない', '#c8c0f0'); R.snd('deny'); return true; }
      m.s = m.s === '/' ? '\\' : '/'; m.spin = 12; m.hitT = 20; R.snd('mirror'); spark(mx, my, 10, ['#dff2ff', '#8fd0ff', '#ffffff'], 1.6);
      once('mir', other(G.pl.who), ['鏡が回った……！', '光の向きが、変わるのね。'], 160, true);
      return true;
    }
    var L = M.lanterns[0];
    if (L && Math.abs(L[0] - Z.x) < 30 && (L[0] - Z.x) * Z.face > -10 && Math.abs(L[1] - Z.y) < 20) {
      Z.lantT = 40; R.snd('checkpoint');
      Z.pum.forEach(function (p) {
        if (Z.on === p || playerIn(p.hx, p.hy, p.w, p.h)) return;
        petals(p.x + p.w / 2, p.y + 6, 10); p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; ring(p.x + p.w / 2, p.y + 10); spark(p.x + p.w / 2, p.y + 4, 12, ['#dff2ff', '#8fd0ff'], 1.4);
      });
      pop(L[0], L[1] - 40, '軽石が、もとの場所へ', '#dff2ff');
      return true;
    }
    return false;
  }
  function updSeal() {      // 月の譜: 祭壇の中で、月の形がとどまるたびに数える
    var S = Z.seal, inRoom = Z.x >= M.seal.x0 * T && Z.x <= (M.seal.x1 + 1) * T, p = Z.phase, i;
    if (Z.lv === Z.phase) Z.settleT++; else Z.settleT = 0;
    for (i = 0; i < 4; i++) S.glow[i] = clamp(S.glow[i] + (i < S.k ? 0.05 : -0.08), 0, 1);
    if (S.bad > 0) S.bad--;
    if (S.done || Z.settleT !== SETTLE || !inRoom) return;
    var snd = ['moon_new', 'moon_half', 'moon_full'];
    if (p === SEQ[S.k]) { S.k++; R.snd(snd[p]); sealNote(S.k - 1); }
    else if (S.k > 0 && p === SEQ[S.k - 1]) return;
    else {
      if (S.k > 0) { S.k = 0; S.bad = 50; R.snd('deny'); pop((E - 5) * T, 9 * T, '譜が乱れた', '#ff9ab0'); once('sealbad', 'kurenai', ['あれっ、消えちゃった……。', '途中の形で止まると、やり直しみたい。続けて動かそう！'], 220); }
      if (p === SEQ[0]) { S.k = 1; R.snd(snd[p]); sealNote(0); }
    }
    if (S.k >= SEQ.length) { S.done = true; R.snd('seal'); Z.shake = 5; Z.flash = 0; banner('月の譜　―　封印がとける', '#dff2ff', 150); spark((E - 1) * T + 8, 12 * T, 30, ['#dff2ff', '#8fd0ff', '#ffffff'], 2.4); }
  }
  function sealNote(i) { var x = sealDisk(i); pop(x[0], x[1] + 22, PH_NAME[SEQ[i]], '#dff2ff'); spark(x[0], x[1], 14, ['#dff2ff', '#8fd0ff', '#ffffff'], 1.8); ring(x[0], x[1] + 8, '#dff2ff'); }
  function sealDisk(i) { return [(D + 15.5 + i * 2) * T, 14.5 * T]; }      // 譜の円盤の位置（祭壇のうしろの壁。HUD に隠れない高さ）
  function readTabs() {      // 碑文に近づくと、読める
    M.tabs.forEach(function (q, i) {
      if (Z.tabT[i] > 0) Z.tabT[i]--;
      var near = Math.abs(q[0] - Z.x) < 20 && Math.abs(q[1] - Z.y) < 24;
      if (near && Z.tabT[i] <= 0 && !(Z.speech && Z.speech.who === 'stone')) { say('stone', q[2], 300, true); R.snd('select'); Z.tabT[i] = 900; }
      if (near) Z.tabNear = i;
    });
  }

  // ================================================================ 主人公
  function hurt(dmg, sx, quiet) {
    if (Z.inv > 0 || Z.state !== 'play' || R.Tide.debug.god) return false;
    var p = G.pl, c = p.chars[p.who], o = p.chars[other(p.who)];
    dmg = R.Ease.dmg(dmg); c.hp = Math.max(0, c.hp - dmg); Z.hits++; Z.inv = 80; Z.hurtT = 16; Z.shake = 6; Z.flash = 0.25; Z.atk = 0; Z.dashT = 0; R.snd('hurt');
    pop(Z.x, Z.y - 38, '-' + dmg, '#ff6a7a');
    Z.vx = (Z.x >= sx ? 1 : -1) * 2.2; Z.vy = -3.4; Z.ground = false; Z.on = null;
    if (c.hp <= 0) {
      c.down = true;
      if (!o.down && o.hp > 0) { var was = p.who; p.who = other(p.who); Z.inv = 120; Z.swT = 20; R.snd('switch'); say(p.who, was === 'kurenai' ? '紅……！　あとは、まかせてね。' : '蒼っ！？　ここからは、まかせて！', 110, true); }
      else { Z.state = 'over'; Z.overT = 80; Z.overA = 0; }
    }
    return true;
  }
  function moveX(dx) {
    var s = dx > 0 ? 1 : -1, n = Math.abs(dx), k, nx, p, mv;
    while (n > 0) {
      k = Math.min(1, n); nx = Z.x + s * k;
      if (boxHit(nx, Z.y, true) || nx < 6 || nx > MW * T - 6) { Z.vx = 0; return true; }
      p = pumAt(nx - 5, Z.y - 28, nx + 5, Z.y);
      if (p) {
        // 跳んで、足が軽石の上の端の少し下まで来ていれば、よじのぼる（水から跳んでも乗れるように）
        if (!Z.ground && Z.y - p.y > 0 && Z.y - p.y <= 8 && !boxHit(nx, p.y, true) && !pumAt(nx - 5, p.y - 28, nx + 5, p.y - 0.01)) { Z.y = p.y; Z.vy = Math.min(Z.vy, 0); Z.x = nx; n -= k; continue; }
        // 軽石を押す（水に浮いていれば軽く、底についていれば重い）
        mv = pushPum(p, s * k * (p.float ? 0.75 : 0.45));
        if (Math.abs(mv) < 0.01) { Z.vx = 0; return true; }
        if (!pumAt(Z.x + mv - 5, Z.y - 28, Z.x + mv + 5, Z.y)) Z.x += mv; n -= k; continue;
      }
      Z.x = nx; n -= k;
    }
    return false;
  }
  function platTop(x, y0, y1) {      // 上から乗れる足場（いかだ・月の道・星の道）。足が y0 → y1 へ下がるあいだに踏む高さがあれば、その足場
    var i, rf, b;
    for (i = 0; i < Z.rafts.length; i++) { rf = Z.rafts[i]; if (x > rf.x - 3 && x < rf.x + rf.w + 3 && y0 <= rf.y + 2.5 && y1 >= rf.y) return rf; }
    if (Z.lv >= 1.85) for (i = 0; i < M.bridges.length; i++) { b = M.bridges[i]; if (x > b.x - 3 && x < b.x + b.w + 3 && y0 <= b.y + 0.5 && y1 >= b.y) return b; }
    if (Z.lv <= 0.15) for (i = 0; i < M.stars.length; i++) { b = M.stars[i]; if (x > b.x - 3 && x < b.x + b.w + 3 && y0 <= b.y + 0.5 && y1 >= b.y) return b; }
    return null;
  }
  function moveY(dy) {
    var s = dy > 0 ? 1 : -1, n = Math.abs(dy), k, pl, pp;
    Z.ground = false; Z.on = null;
    while (n > 0) {
      k = Math.min(1, n);
      if (s > 0) { pl = platTop(Z.x, Z.y, Z.y + k); if (pl) { Z.y = pl.y; Z.vy = 0; Z.ground = true; Z.on = pl; return; } }
      if (boxHit(Z.x, Z.y + s * k)) {
        pp = s > 0 && !boxHit(Z.x, Z.y + s * k, true) ? pumAt(Z.x - 5, Z.y - 28 + s * k, Z.x + 5, Z.y + s * k) : null;
        if (pp) { Z.y = pp.y; Z.ground = true; Z.on = pp; }      // 軽石の上に乗る
        else if (s > 0) { Z.y = Math.round(Z.y); Z.ground = true; }
        Z.vy = 0; return;
      }
      Z.y += s * k; n -= k;
    }
  }
  function tryHit() {      // 目の前の機兵を斬る
    var p = G.pl, S0 = ST[p.who], lvK = 1 + 0.08 * ((p.lv || 1) - 1), hit = false;
    Z.robots.forEach(function (e, i) {
      if (e.dead || Z.atkHit[i]) return;
      var dx = (e.x - Z.x) * Z.face; if (dx < -8 || dx > S0.reach + 8 || Math.abs(e.y - Z.y) > 30) return;
      Z.atkHit[i] = 1; hit = true;
      if (e.st === 'stop' || e.st === 'boot') { e.hp = 0; Z.finish++; pop(e.x, e.y - 50, '一撃！', '#9dffb0', true); }
      else e.hp -= S0.dmg * lvK;
      e.flash = 10; spark(e.x, e.y - 22, 8, [COL[p.who], '#ffffff'], 1.8);
      if (e.hp <= 0) { e.dead = true; e.deadT = 0; Z.kills++; R.snd('enemy_die'); spark(e.x, e.y - 20, 16, ['#ffb060', '#ffffff', '#ff6a4a'], 2.2); if (p.chars[p.who]) p.chars[p.who].sp = Math.min(p.chars[p.who].maxsp, p.chars[p.who].sp + 8); }
      else { R.snd(p.who === 'kurenai' ? 'hit_heavy' : 'hit_red'); if (e.st === 'walk') { e.st = 'aim'; e.t = 0; } e.x = clamp(e.x + Z.face * 4, e.x0, e.x1); }
    });
    return hit;
  }
  function updPlayer(sy) {
    var p = G.pl, who = p.who, c = p.chars[who], o = p.chars[other(who)], S0 = ST[who], mx = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), tg = sy + 18, wasWet = Z.wet, i;
    if (Z.inv > 0) Z.inv--; if (Z.hurtT > 0) Z.hurtT--; if (Z.dashCd > 0) Z.dashCd--; if (Z.swT > 0) Z.swT--; if (Z.moonT > 0) Z.moonT--; if (Z.bounceT > 0) Z.bounceT--;
    // いかだに乗っているあいだは、いかだと一緒に上下する
    if (Z.on) { var pf = Z.on; if (!(Z.x > pf.x - 3 && Z.x < pf.x + pf.w + 3) || (pf.bridge && Z.lv < 1.85) || (pf.star && Z.lv > 0.15)) Z.on = null; else if (!boxHit(Z.x, pf.y)) { Z.y = pf.y; Z.ground = true; } }
    Z.wet = Z.y > sy + 8;
    if (Z.wet !== wasWet && Math.abs(Z.vy) > 1.2) { splash(Z.x, sy, 10); R.snd('land'); }
    Z.swim = Z.wet && !(Z.ground && Z.y <= tg + 1);
    // 交代・薬
    if (I.hit.switch && Z.atk <= 0) { if (o.down || o.hp <= 0) R.snd('deny'); else { p.who = other(who); Z.swT = 20; R.snd('switch'); spark(Z.x, Z.y - 16, 10, [COL[p.who], '#ffffff'], 1.6); return; } }
    if (I.hit.potion) {
      if (p.potions <= 0 || (c.hp >= c.max && !o.down)) R.snd('deny');
      else { p.potions--; R.snd('potion'); if (o.down) { o.down = false; o.hp = Math.round(o.max * 0.5); pop(Z.x, Z.y - 52, NM[other(who)] + ' が復帰！', '#9dffb0'); } c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.6)); pop(Z.x, Z.y - 40, '+HP', '#9dffb0'); spark(Z.x, Z.y - 16, 12, ['#9dffb0', '#ffffff'], 1.4); }
    }
    // 月（↑ 満ちる / ↓ 欠ける）
    if (I.hit.up) setPhase(1); else if (I.hit.down) setPhase(-1);      // 月は、いつでも動かせる（はね返されている最中でも）
    // 左右
    var spd = S0.spd * (Z.wet ? S0.swim : 1) * (Z.atk > 0 && Z.ground ? 0.35 : 1);
    if (Z.hurtT > 6) { Z.vx *= 0.94; }
    else if (Z.dashT > 0) { Z.dashT--; Z.vx = Z.face * 3.5; Z.vy = Math.min(Z.vy, 0.4); }
    else if (Z.bounceT > 0 && !mx) { }      // ウニに はね返された勢いのまま（左右を押せば、自分で動ける）
    else { Z.vx = mx * spd; if (mx) Z.face = mx; }
    Z.moving = !!mx && Z.hurtT <= 6; if (Z.moving) Z.walkA++;
    // 跳ぶ・ダッシュ・攻撃
    if (Z.ground) Z.coyote = 6; else if (Z.coyote > 0) Z.coyote--;
    if (I.hit.jump && Z.hurtT <= 0) {
      if (Z.swim && Z.y <= tg + 6) { Z.vy = -4.0; Z.ground = false; Z.on = null; splash(Z.x, sy, 6); R.snd('jump'); }
      else if (Z.coyote > 0 && !Z.swim) { Z.vy = JUMP * (who === 'aoi' ? 1.02 : 1); Z.ground = false; Z.on = null; Z.coyote = 0; R.snd('jump'); }
    }
    if (I.hit.dash && Z.dashCd <= 0 && !Z.wet && Z.hurtT <= 0) { Z.dashT = 11; Z.dashCd = 40; Z.inv = Math.max(Z.inv, 8); R.snd('dash'); }
    if (I.hit.attack && Z.atk <= 0 && Z.hurtT <= 0) { Z.atk = Z.atkLen = S0.len; Z.atkHit = {}; R.snd(who === 'kurenai' ? 'slash_red1' : 'slash_blue1'); }
    if (Z.atk > 0) { Z.atk--; if (Z.atk < Z.atkLen - 3 && Z.atk > 2) { tryHit(); if (!Z.atkHit.blade) { Z.atkHit.blade = 1; useBlade(); } } }
    // 上下: 水の中は浮く
    if (Z.wet && Z.dashT <= 0) {
      if (Z.y > tg) { Z.vy -= 0.26; if (Z.vy < -2.3) Z.vy = -2.3; if (Z.vy > 1.2) Z.vy *= 0.8; }
      else Z.vy += 0.12;
      Z.vy *= 0.93;
      if ((Z.t & 7) === 0 && (Z.moving || Math.abs(Z.vy) > 0.4)) Z.fx.push({ x: Z.x + (rng() - 0.5) * 12, y: Math.max(sy + 2, Z.y - rng() * 20), vx: (rng() - 0.5) * 0.3, vy: -0.1, g: 0, t: 26, c: rng() < 0.5 ? '#7af3ff' : '#bfffe8' });      // 夜光虫
    } else Z.vy = Math.min(6.5, Z.vy + GRAV);
    if (Z.vx) moveX(Z.vx);
    var wasG = Z.ground;
    moveY(Z.vy);
    if (Z.ground && !wasG && !Z.wet) R.snd('land');
    // ウニ
    if (Z.ground && !Z.on && M.urch[Math.floor(Z.x / T)] === Math.round(Z.y / T) && sy > Z.y - 10) {      // 無敵のあいだも、はね返される（歩いては渡れない）
      var ux = Math.floor(Z.x / T), ul = ux, ur = ux; while (M.urch[ul]) ul--; while (M.urch[ur]) ur++;
      var bd = (ux - ul <= ur - ux) ? -1 : 1;      // bd = はね返す向き。ウニの床の、近いほうの端へ（まん中に落ちても、2〜3 回はねれば外へ出る）
      if (hurt(10, Z.x - bd)) once('urch', other(G.pl.who), ['ウニの上は歩けないよ……！', '潮を満たして、上を泳ごう。'], 150);
      else { Z.vy = -3; Z.ground = false; }
      Z.vx = bd * 2.4; Z.bounceT = 20;
    }
    // クラゲ
    Z.jelly.forEach(function (j) { if (j.live && Math.abs(j.x - Z.x) < 10 && Math.abs(j.y - (Z.y - 12)) < 15) { if (hurt(8, j.x)) spark(j.x, j.y, 10, ['#7af3ff', '#ffffff', '#ff9ae0'], 1.6); } });
    // かけら・祠
    Z.shards.forEach(function (s) { if (!s.got && !(s.need === 'crystal' && !Z.crystal) && Math.hypot(s.x - Z.x, s.y - (Z.y - 14)) < 15) { s.got = true; Z.got++; R.snd('pickup'); pop(s.x, s.y - 12, '月のかけら ' + Z.got + ' / ' + Z.shards.length, '#dff2ff'); spark(s.x, s.y, 14, ['#dff2ff', '#8fd0ff', '#ffffff'], 1.8); if (c) c.sp = Math.min(c.maxsp, c.sp + 15); } });
    Z.shrines.forEach(function (s, i2) { if (!s.on && Z.ground && Math.abs(s.x - Z.x) < 16 && Math.abs(s.y - Z.y) < 6) { s.on = true; for (i = 0; i <= i2; i++) Z.shrines[i].on = true; save(i2 + 1); R.snd('checkpoint'); pop(s.x, s.y - 34, '月の祠（チェックポイント）', '#bfe4ff'); spark(s.x, s.y - 18, 16, ['#8fd0ff', '#ffffff'], 1.6); ['kurenai', 'aoi'].forEach(function (k) { var cc = p.chars[k]; if (!cc.down) cc.hp = Math.min(cc.max, cc.hp + Math.round(cc.max * 0.3)); }); } });
    // ゴール
    if (Z.ground && Z.x >= M.goalX - 4 && Math.abs(Z.y - M.goalY) < 4) { Z.state = 'goal'; Z.goalT = 0; Z.vx = 0; Z.atk = 0; Z.dashT = 0; Z.speech = null; }      // 碑文やひとことは、ここで消す（クリアの画面に残さない）
  }

  // ================================================================ 機兵
  function updRobot(e, sy) {
    if (e.dead) { e.deadT++; return; }
    e.animT++; if (e.flash > 0) e.flash--;
    var under = sy < e.y - 14, dx = Z.x - e.x, ad = Math.abs(dx), same = Math.abs(Z.y - e.y) < 26 && !Z.swim && Z.state === 'play';
    if (under) { if (e.st !== 'stop') { e.st = 'stop'; e.t = 0; if (Math.abs(e.x - Z.x) < 320) { pop(e.x, e.y - 52, 'ショート！', '#7af3ff'); R.snd('enemy_shot'); } } e.t++; if ((e.t & 15) === 0) Z.fx.push({ x: e.x + (rng() - 0.5) * 10, y: e.y - 30, vx: 0, vy: -0.5, g: 0, t: 30, c: '#bfe4ff' }); return; }
    if (e.st === 'stop') { e.st = 'boot'; e.boot = BOOT_T; e.t = 0; }
    if (e.st === 'boot') { e.t++; if ((e.t & 7) === 0) spark(e.x + (rng() - 0.5) * 12, e.y - 20 - rng() * 20, 1, ['#ffe04a', '#ffffff'], 1); if (--e.boot <= 0) { e.st = 'walk'; e.t = 0; if (ad < 300) pop(e.x, e.y - 52, '再起動', '#ff9a6a'); } return; }
    if (e.st === 'attack') {
      e.t++;
      if (e.t === 24) { R.snd('slam_red'); if (same && dx * e.face > -6 && dx * e.face < 30) hurt(12, e.x); }
      if (e.t >= 50) { e.st = 'walk'; e.t = 0; }
      return;
    }
    if (e.st === 'aim') { e.t++; e.face = dx >= 0 ? 1 : -1; if (e.t > 14) { e.st = same && ad < 34 ? 'attack' : 'walk'; e.t = 0; } return; }
    // 歩く: 主人公が同じ高さで近ければ寄ってくる。いなければ持ち場を行き来する
    var see = same && ad < 110 && Z.x > e.x0 - 30 && Z.x < e.x1 + 30;
    if (see) { e.face = dx >= 0 ? 1 : -1; if (ad < 26) { e.st = 'attack'; e.t = 0; return; } }
    else if (e.x <= e.x0) e.face = 1; else if (e.x >= e.x1) e.face = -1;
    e.x = clamp(e.x + e.face * (see ? 0.75 : 0.45), e.x0, e.x1);
  }

  // ================================================================ ルイ（水の上・月の道の上で待つ）
  function ruiSpot(i, sy) { var q = M.rui[i]; return [q[0], q[1] === null ? sy + 1 : q[1]]; }
  function updRui(sy, talking) {
    var r = Z.rui, i, q, want = -1, xy;
    if (r.mode === 'leave') {      // 会話のあと: 水の上を右へ歩いて、花びらになって消える
      r.t++; r.x += 0.7; r.face = 1; r.y = sy + 1; r.a = clamp(1 - (r.t - 50) / 40, 0, 1); if (r.t === 50) petals(r.x, r.y - 20, 16); if (r.t > 90) { r.mode = 'wait'; r.i = -1; r.a = 0; }
      return;
    }
    if (r.mode === 'hold') { xy = ruiSpot(r.i, sy); r.x = xy[0]; r.y = xy[1]; r.a = Math.min(1, r.a + 0.03); return; }      // 会話のあいだ
    if (r.mode === 'gone') { r.a = Math.max(0, r.a - 0.04); return; }
    for (i = 1; i < M.rui.length; i++) { q = M.rui[i]; if (Z.x >= q[2] && Z.x <= q[3] && !(i === 3 && Z.lv < 1.85)) want = i; }
    if (want >= 0 && Math.hypot(M.rui[want][0] - Z.x, ruiSpot(want, sy)[1] - Z.y) < 46 && want !== RG) want = -2;      // 近づくと消える
    r.out = r.i >= 0 && want !== r.i;      // 消えていくところ（ドット絵も、花びらになって消えるコマに）
    if (r.out) { r.a -= 0.05; if (r.a <= 0) { r.a = 0; r.i = -1; r.out = false; } else if (r.a > 0.9) petals(r.x, r.y - 20, 14); }
    else if (r.i < 0 && want >= 0) { r.i = want; r.a = 0; r.t = 0; }
    else if (r.i >= 0) {
      r.a = Math.min(1, r.a + 0.03); r.t++;
      q = M.rui[r.i]; if (q[4] && !r.said[r.i] && r.a >= 1 && !talking) { r.said[r.i] = 1; say('rui', q[4], 210, true); }
    }
    if (r.i >= 0) { xy = ruiSpot(r.i, sy); r.x = xy[0]; r.y = xy[1]; r.face = Z.x < r.x ? -1 : 1; }
  }

  // ================================================================ 進行
  function tips() {      // その場の気づき（紅と蒼のひとこと）
    var x = Z.x / T;
    if (Z.t === 40 && !ckpt) once('t0', 'aoi', ['刃を月へ……。↑ で月が満ちて、↓ で欠けるみたい。', '↓ で新月まで欠けさせて、あの岩の下を通ろう。'], 260);
    if (x > 34 && x < 36 && Z.phase === 0) once('t1', 'kurenai', ['岩の下、通れた！　……って、こんどは高くて登れないや。', '水に浮けば、上まで運んでもらえるかな？　↑ で満たそう！'], 240, true);
    if (x > 48.5 && x < 51) once('t2', 'aoi', ['下はウニだらけ……。潮が満ちているうちに、泳いで渡ろう。', 'クラゲには、さわらないでね。'], 220, true);
    if (x > 69 && x < 72) once('t3', 'kurenai', ['行き止まり……？　あ、下に岩のすきまがある！', '潮をぜんぶ引かせれば、通れそう！'], 220, true);
    if (x > 77 && x < 84 && Z.y > 22 * T) once('t4', 'aoi', ['いかだがある。あれに乗ってから潮を満たせば、', '高いところまで、届きそうだね。'], 220, true);
    if (x > 98.2 && x < 101) once('t5', 'aoi', ['機兵がいる……。水につかると、止まるみたい。', '水が引いた、すぐあとなら、動けないうちに斬れるよ。'], 240, true);
    if (x > 118.5 && x < 124) once('t6', 'kurenai', ['向こうの柱まで、道がないよ？', '……月が満ちたら、なにか起きるのかな。'], 220, true);
    if (x > 124.5 && x < 128 && Z.lv >= 1.85 && Z.y < 17 * T) once('t7', 'aoi', ['月の光が、橋になってる……！', '満月のあいだだけ、渡れるんだね。'], 200, true);
    if (x > 153 && x < 158) once('t8', 'aoi', ['門に、月のしるし……。', '同じ形の月のときだけ、開くみたい。'], 200, true);
    // 足した場面
    var pm = Z.pum[0];
    if (x > A + 7 && x < A + 12) once('t9', 'kurenai', ['白い石が浮いてる……軽石だ！　押して運べるよ。', 'でも満ち潮だと、あの低い天井につかえちゃうね。'], 240, true);
    if (x > A + 2 && x < A + 7 && pm && Math.abs(pm.x - pm.hx) > T * 2 && Z.tut.t9) once('lan', 'aoi', ['この灯ろう、波の模様……。', 'J でたたけば、軽石を呼びもどせるみたい。'], 220, true);
    if (x > A + 19 && x < A + 22) once('t10', 'aoi', ['この岩の壁は、満ち潮でないと越えられないね。', '軽石も、いっしょに連れていこう。'], 220, true);
    if (x > B + 4 && x < B + 11 && Z.beamA > 0.5) once('t11', 'aoi', ['天井の穴から、月の光……。', 'あの鏡、J で向きが変わりそう。'], 220, true);
    if (x > B + 11 && x < C - 5 && Z.beamWet && Z.mirrors[1].on) once('t12', 'kurenai', ['光が、水に入ったとたん、消えちゃう……！', '潮を引かせたら、もっと奥まで届くかな。'], 240, true);
    if (x > C - 4 && x < C) { if (Z.lv > 0.15) once('t13', 'kurenai', ['向こうの岩まで、道がないね……。', '月を欠けさせたら、星が出てくるかな？'], 220, true); else once('t14', 'aoi', ['星が……降りてきて、足場になってる……！', '新月のあいだだけ、なんだね。'], 220, true); }
    if (x > D + 8 && x < D + 13) once('t15', 'aoi', ['扉の上に、月の形が 4 つ……。', '碑文の順に、月をとどめるんだね。'], 220, true);
  }
  function step() {
    Z.t++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null; if (Z.speechCd > 0) Z.speechCd--;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    if (Z.shake > 0) Z.shake *= 0.85; if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03);
    updFx();
    var sy = updTide();
    if (Z.state === 'play') {
      Z.pum.forEach(function (p) { updPumice(p, sy); });
      updPlayer(sy); Z.robots.forEach(function (e) { updRobot(e, sy); }); updRui(sy, false);
      calcBeam(sy);
      if (Z.lit && Z.beamA >= 0.8 && !Z.crystal) { Z.crystal = true; R.snd('crystal'); banner('月の水晶が光った', '#dff2ff', 120); spark(M.crystal[0] * T + 8, M.crystal[1] * T + 8, 24, ['#dff2ff', '#8fd0ff', '#ffffff'], 2.2); once('cry', 'aoi', ['水晶が光った……！', '扉が開いていく。それに、かけらも。'], 180); }
      Z.mirrors.forEach(function (m) { if (m.spin > 0) m.spin--; if (m.hitT > 0) m.hitT--; });
      if (Z.lantT > 0) Z.lantT--;
      updSeal(); Z.tabNear = -1; readTabs();
      if (Z.state === 'play') tips();
    }
    else if (Z.state === 'goal') {
      Z.goalT++; Z.moving = false;
      if (Z.goalT === 30) { if (hasTalk('ohama_end')) { Z.rui.mode = 'hold'; Z.rui.i = RG; R.beginTalk('ohama_end', { mid: true, onEnd: clear }); } else clear(); }
    }
    else if (Z.state === 'over') { Z.overA++; Z.vy = Math.min(6, Z.vy + GRAV); moveY(Z.vy); if (--Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } }
    cam(false);
  }
  function cam(snap) {
    var tx = clamp(Z.x + Z.face * 30 - W / 2, 0, MW * T - W), ty = clamp(Z.y - 150, 0, MH * T - H), k = snap ? 1 : 0.1;
    if (Z.state === 'goal') tx = clamp(M.goalX + 24 - W / 2, 0, MW * T - W);
    Z.camX += (tx - Z.camX) * k; Z.camY += (ty - Z.camY) * k;
  }
  function updFx() {
    Z.fx = Z.fx.filter(function (f) { f.x += f.vx; f.y += f.vy; f.vy += f.g; f.vx *= 0.94; return --f.t > 0; });
    Z.pops = Z.pops.filter(function (q) { q.y -= 0.3; return --q.t > 0; });
    Z.rings = Z.rings.filter(function (q) { return ++q.t < 26; });
    Z.petals = Z.petals.filter(function (q) { q.x += q.vx + Math.sin((q.t + q.s * 9) * 0.15) * 0.4; q.y += q.vy; q.vy += 0.012; return --q.t > 0; });
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }

  // ================================================================ 絵
  function white(c) { return c._w || (c._w = R.tint(c, '#ffffff')); }
  function dark(c) { return c._d || (c._d = R.tint(c, '#1a2448')); }
  function spr(g, c, x, y, face, ox, oy) { x = Math.round(x); y = Math.round(y); if (face < 0) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(c, -ox, -oy); g.restore(); } else g.drawImage(c, x - ox, y - oy); }
  var SKY = { n0: [5, 10, 36], n1: [14, 30, 84], f0: [10, 20, 60], f1: [34, 78, 150], d0: [58, 42, 110], d1: [255, 150, 90] };
  function drawRobot(g, e) {
    var S = R.SPR.robotS || R.SPR.robot, c, x = e.x - Z.cx, y = e.y - Z.cy; if (!S) return;
    if (e.dead) { if (e.deadT > 40 || (e.deadT >> 1) % 2) return; g.globalAlpha = Math.max(0, 1 - e.deadT / 40); spr(g, white(S.hurt.frames[0]), x, y, e.face, S.ox, S.oy); g.globalAlpha = 1; return; }
    if (e.st === 'attack') c = S.attack.frames[e.t < 12 ? 0 : e.t < 24 ? 1 : e.t < 30 ? 2 : e.t < 42 ? 3 : 4];
    else if (e.st === 'stop' || e.st === 'boot') c = S.hurt.frames[0];
    else c = S.walk.frames[e.st === 'walk' ? Math.floor(e.animT / 7) % 6 : 0];
    if (e.st === 'stop') c = dark(c);
    else if (e.st === 'boot' && (e.t >> 3) % 2) c = dark(c);
    else if ((e.flash > 0 && (e.flash >> 1) % 2 === 0) || (e.st === 'attack' && e.t < 24 && (e.t >> 2) % 2)) c = white(c);
    spr(g, c, x, y, e.face, S.ox, S.oy);
    if (e.st === 'boot') { g.fillStyle = '#120a30'; g.fillRect(Math.round(x) - 11, Math.round(y) - 54, 22, 4); g.fillStyle = '#ffe04a'; g.fillRect(Math.round(x) - 10, Math.round(y) - 53, Math.round(20 * (1 - e.boot / BOOT_T)), 2); }
  }
  function draw() {
    var g = gLo, h = gHi, t = Z.t + Z.idleT, f = Z.lv / 2, dk = Z.dusk, i, x, y, sy = surfY() - Z.surge;
    var sh = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0;
    Z.cx = Math.round(Z.camX); Z.cy = Math.round(clamp(Z.camY + sh, 0, MH * T - H));
    var cx = Z.cx, cy = Z.cy, ss = Math.round(sy - cy);      // ss = 画面の中の水面
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    // 空（新月は暗く、満月は明るい。夕方は茜色）
    var gr = g.createLinearGradient(0, 0, 0, H), c0 = [0, 0, 0], c1 = [0, 0, 0];
    for (i = 0; i < 3; i++) { c0[i] = lerp(lerp(SKY.n0[i], SKY.f0[i], f), SKY.d0[i], dk); c1[i] = lerp(lerp(SKY.n1[i], SKY.f1[i], f), SKY.d1[i], dk); }
    gr.addColorStop(0, mix(c0, c0, 0)); gr.addColorStop(1, mix(c1, c1, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // 星
    for (i = 0; i < 90; i++) { x = (hash(i * 3 + 1) * 560 - cx * 0.02) % 520; y = hash(i * 7 + 2) * 190 - cy * 0.1; var tw = 0.5 + 0.5 * Math.sin(t * 0.04 + i); g.globalAlpha = (1 - dk) * (0.95 - 0.55 * f) * (0.4 + 0.6 * tw); g.fillStyle = i % 5 ? '#dfe8ff' : '#bfe4ff'; g.fillRect(x | 0, y | 0, i % 11 ? 1 : 2, 1); }
    g.globalAlpha = 1;
    // 天の川（新月ほど濃い）・流れ星
    var nw = (1 - f) * (1 - dk), k;
    if (nw > 0.05) {
      for (i = 0; i < 9; i++) { x = ((i * 70 - cx * 0.015) % 630 + 630) % 630 - 70; y = 96 - x * 0.16 - cy * 0.08; var hz2 = g.createRadialGradient(x, y, 2, x, y, 46); hz2.addColorStop(0, 'rgba(150,160,230,' + (0.13 * nw) + ')'); hz2.addColorStop(1, 'rgba(150,160,230,0)'); g.fillStyle = hz2; g.fillRect(x - 46, y - 46, 92, 92); }
      for (i = 0; i < 160; i++) { var u2 = hash(i * 17 + 5); x = ((u2 * 640 - cx * 0.015) % 560 + 560) % 560 - 40; y = 96 - x * 0.16 + (hash(i * 3 + 9) - 0.5) * (18 + 20 * hash(i)) - cy * 0.08; g.globalAlpha = nw * (0.3 + 0.5 * hash(i * 7)) * (0.6 + 0.4 * Math.sin(t * 0.05 + i)); g.fillStyle = i % 4 ? '#d8e2ff' : '#f0d8ff'; g.fillRect(x | 0, y | 0, 1, 1); }
      var ms = (t % 340); if (ms < 26 && nw > 0.6) { k = Math.floor(t / 340); x = 60 + hash(k * 3) * 320; y = 14 + hash(k * 5) * 50; g.globalAlpha = nw * (1 - ms / 26); g.strokeStyle = '#eef4ff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + ms * 4, y + ms * 1.6); g.lineTo(x + ms * 4 - 14, y + ms * 1.6 - 6); g.stroke(); }
      g.globalAlpha = 1;
    }
    // 月の帳（満月の夜にゆれる、青い光の幕）
    var fw = clamp((f - 0.55) / 0.45, 0, 1) * (1 - dk) * Z.moonUp;
    if (fw > 0.02) {
      for (k = 0; k < 3; k++) for (x = 0; x < W; x += 3) {
        var bb = 24 + k * 15 + Math.sin(x * 0.017 + t * 0.008 + k * 2.1) * 12 + Math.sin(x * 0.05 - t * 0.02 + k) * 3 - cy * 0.05, al = fw * (0.05 + 0.05 * Math.sin(x * 0.03 + t * 0.015 + k * 1.7));
        if (al <= 0) continue; g.globalAlpha = al; g.fillStyle = k === 1 ? '#a8f0ff' : '#9ab8ff'; g.fillRect(x, bb, 3, 22 + k * 6); g.globalAlpha = al * 1.6; g.fillRect(x, bb + 20 + k * 6, 3, 2);
      }
      g.globalAlpha = 1;
    }
    // 紅い月（小さく、左の水平線の近く）と、青い月（満ち欠けする）
    var hy = ss - 16;      // 水平線
    g.globalAlpha = 0.85 - 0.3 * dk; g.fillStyle = 'rgba(255,90,120,0.18)'; g.beginPath(); g.arc(70 - cx * 0.02, Math.min(hy - 26, 150 - cy * 0.3), 15, 0, PI * 2); g.fill(); g.fillStyle = '#ff5a7a'; g.beginPath(); g.arc(70 - cx * 0.02, Math.min(hy - 26, 150 - cy * 0.3), 8, 0, PI * 2); g.fill(); g.fillStyle = '#ff9ab0'; g.fillRect(66 - cx * 0.02 | 0, Math.min(hy - 26, 150 - cy * 0.3) - 4 | 0, 3, 2); g.globalAlpha = 1;
    var ml = Z.moonLow || 0; ml = ml * ml * (3 - 2 * ml);
    var mx = lerp(341, 300, ml), my = lerp(46 - cy * 0.06, hy - 17, ml) + (1 - Z.moonUp) * (ml > 0.5 ? 64 : 210); Z.moonX = mx; Z.moonY = my;      // ふだんは、画面の上の 2 つの枠のあいだ
    g.save(); g.beginPath(); g.rect(0, 0, W, hy + 1); g.clip();      // 水平線より下は描かない
    if (Z.moonUp > 0.02) {
      var hg = g.createRadialGradient(mx, my, 20, mx, my, 70 + 50 * f); hg.addColorStop(0, 'rgba(140,200,255,' + (0.1 + 0.3 * f) + ')'); hg.addColorStop(1, 'rgba(140,200,255,0)'); g.fillStyle = hg; g.fillRect(mx - 130, my - 130, 260, 260);
      moonShape(g, mx, my, 30, f, '#cfeaff', mix(c0, c1, 0.3), 0.9);
      g.strokeStyle = 'rgba(190,225,255,' + (0.35 + 0.3 * f) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(mx, my, 30.5, 0, PI * 2); g.stroke();
      var ha = clamp((f - 0.45) / 0.55, 0, 1) * Z.moonUp;      // 月の光輪（満ちるほど見える。古い紋が、ゆっくり回る）
      if (ha > 0.02) {
        g.globalAlpha = ha * 0.5; g.strokeStyle = '#bfe4ff'; g.beginPath(); g.arc(mx, my, 44, 0, PI * 2); g.stroke(); g.globalAlpha = ha * 0.22; g.beginPath(); g.arc(mx, my, 60, 0, PI * 2); g.stroke();
        for (i = 0; i < 16; i++) { var aa = i * PI / 8 + t * 0.003; g.globalAlpha = ha * (0.45 + 0.35 * Math.sin(t * 0.05 + i)); g.fillStyle = '#dff2ff'; x = mx + Math.cos(aa) * 44; y = my + Math.sin(aa) * 44; if (i % 4 === 0) { g.beginPath(); g.arc(x, y, 2.2, 0, PI * 2); g.fill(); } else if (i % 2) g.fillRect(x - 1, y - 1, 2, 2); else { g.fillRect(x - 2, y, 4, 1); g.fillRect(x, y - 2, 1, 4); } }
        g.globalAlpha = 1;
      }
    }
    g.restore();
    // 遠くの岬と、沖の遺跡の影（岬は 2 枚。木立のぎざぎざと、ふもとの灯り。うしろの 1 枚は、うすく遠く）
    ridge(g, hy, cx * 0.045 + 90, 0.62, mix(c1, [16, 26, 66], 0.5), t, 0);
    g.fillStyle = mix(c1, [6, 10, 34], 0.72);
    ridge(g, hy, cx * 0.08, 1, mix(c1, [6, 10, 34], 0.72), t, (1 - dk) * 0.9);
    g.fillStyle = mix(c1, [6, 10, 34], 0.72);
    x = 1150 - cx * 0.3; if (x > -120 && x < W + 40) { g.fillRect(x, hy - 46, 8, 48); g.fillRect(x + 40, hy - 46, 8, 48); g.fillRect(x - 6, hy - 52, 60, 7); g.fillRect(x + 70, hy - 30, 6, 32); g.fillRect(x - 30, hy - 22, 6, 24); }
    // 沖の立石（海に立つ石の環）。月が満ちると、刻まれた紋がかすかに光る
    for (k = 0; k < 3; k++) {
      x = ((k * 520 + 300 - cx * 0.12) % 1560 + 1560) % 1560 - 240; if (x < -120 || x > W + 120) continue;
      for (i = 0; i < 7; i++) {
        var sx2 = x + i * 15 - Math.abs(i - 3) * 2, sh2 = 12 + (3 - Math.abs(i - 3)) * 5 + hash(k * 9 + i) * 6, sw2 = i === 3 ? 7 : 5;
        g.fillStyle = mix(c1, [4, 8, 30], 0.8); g.fillRect(sx2, hy - sh2, sw2, sh2 + 2); g.fillRect(sx2 - 1, hy - sh2 + 2, sw2 + 2, 2);
        if (f > 0.4) { g.globalAlpha = (f - 0.4) * (0.6 + 0.4 * Math.sin(t * 0.04 + i + k)); g.fillStyle = '#8fd0ff'; g.fillRect(sx2 + (sw2 >> 1), hy - sh2 + 5, 1, 3); g.globalAlpha = 1; }
      }
      g.fillStyle = mix(c1, [4, 8, 30], 0.8); g.fillRect(x + 36, hy - 44, 4, 44); g.fillRect(x + 62, hy - 44, 4, 44); g.fillRect(x + 32, hy - 48, 38, 5);      // 環の中の、石の門
    }
    // 遠い海（水平線から手前の水面まで）と、月の光の道
    if (hy < H) {
      g.fillStyle = mix(c1, [10, 30, 90], 0.55); g.fillRect(0, hy, W, Math.max(0, ss - hy) + 2);
      g.fillStyle = 'rgba(190,225,255,0.5)'; g.fillRect(0, hy, W, 1);
      if (Z.moonUp > 0.5 && f > 0.05) for (i = 0; i < 26; i++) { var u = hash(i * 13 + (t >> 3) * 7); x = mx + (hash(i * 5 + (t >> 4)) - 0.5) * (10 + 36 * u); y = hy + 1 + u * 15; g.globalAlpha = (0.3 + 0.7 * hash(i + (t >> 2))) * f; g.fillStyle = '#dff2ff'; g.fillRect(x | 0, y | 0, 2 + (u * 5 | 0), 1); }
      if (nw > 0.2) for (i = 0; i < 60; i++) { x = ((hash(i * 3 + 1) * 560 - cx * 0.02) % 520); y = hy + 2 + hash(i * 11 + 4) * Math.max(4, ss - hy - 4); g.globalAlpha = nw * 0.5 * (0.4 + 0.6 * Math.sin(t * 0.06 + i * 1.3)); g.fillStyle = '#dfe8ff'; g.fillRect(x | 0, y | 0, 2, 1); }      // 星の海（新月の夜、水面に星が映る）
      g.globalAlpha = 1;
    }
    // 地形
    g.drawImage(M.img, cx, cy, W, H, 0, 0, W, H);
    // 遺跡の滝
    [[(E + 6) * T + 8, 18 * T - 84], [(E + 27) * T + 8, 18 * T - 70], [163 * T + 8, 22 * T - 70], [(D + 13) * T + 8, 18 * T - 98]].forEach(function (q, k) { x = q[0] - cx; if (x < -8 || x > W + 8) return; for (i = 0; i < 16; i++) { y = (t * 2.2 + i * 9 + k * 5) % (floorRow(Math.floor(q[0] / T)) * T - q[1]); g.fillStyle = i % 3 ? 'rgba(170,215,255,0.5)' : 'rgba(235,245,255,0.75)'; g.fillRect(x - 3 + (i % 3) * 2, q[1] - cy + y, 2, 5); } });
    // 海藻
    M.weeds.forEach(function (w) { x = w[0] - cx; if (x < -8 || x > W + 8) return; var wet = sy < w[1] - 6; for (i = 0; i < w[2]; i++) { g.fillStyle = i % 4 < 2 ? '#2a9a7a' : '#1e7a66'; g.fillRect(Math.round(x + (wet ? Math.sin(t * 0.05 + i * 0.4 + w[0]) * i * 0.18 : i * 0.5)), w[1] - cy - (wet ? i : Math.min(i, 3)) - 1, 2, 1); } });
    // 祠
    Z.shrines.forEach(function (s) { x = Math.round(s.x - cx); y = Math.round(s.y - cy); if (x < -20 || x > W + 20) return; g.drawImage(ART.shrine, x - 9, y - 26); g.fillStyle = s.on ? ((t >> 3) % 2 ? '#bfe4ff' : '#8fd0ff') : '#3a4684'; g.fillRect(x - 3, y - 19, 6, 4); if (s.on) { g.fillStyle = 'rgba(143,208,255,0.25)'; g.beginPath(); g.arc(x, y - 17, 9 + Math.sin(t * 0.1) * 2, 0, PI * 2); g.fill(); } });
    // 月下の花（満月に向かって開き、新月で閉じる）
    M.flowers.forEach(function (q) {
      x = Math.round(q[0] - cx); y = q[1] - cy; if (x < -6 || x > W + 6 || y < -10 || y > H + 6) return; var op = clamp(f * 1.4 - 0.3 + q[2] * 0.2, 0, 1);
      g.fillStyle = '#2a6a70'; g.fillRect(x, y - 5, 1, 5); g.fillRect(x - 2, y - 2, 2, 1);
      if (op < 0.2) { g.fillStyle = '#6a78b4'; g.fillRect(x - 1, y - 7, 3, 2); return; }
      g.globalAlpha = op * 0.35; g.fillStyle = '#bfe4ff'; g.beginPath(); g.arc(x + 0.5, y - 7, 4 + op * 2, 0, PI * 2); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#eef6ff'; g.fillRect(x - 2, y - 8, 5, 2); g.fillRect(x - 1, y - 9 - Math.round(op), 3, 4); g.fillStyle = '#8fd0ff'; g.fillRect(x, y - 8, 1, 1);
    });
    // 古い碑文（近づくと、刻まれた字が光る）
    M.tabs.forEach(function (q, n) {
      x = Math.round(q[0] - cx); y = Math.round(q[1] - cy); if (x < -24 || x > W + 24) return; g.drawImage(ART.tablet, x - 11, y - 30);
      var gl = Z.tabNear === n ? 1 : 0.35 + 0.15 * Math.sin(t * 0.05 + n); g.globalAlpha = gl; g.fillStyle = '#8fd0ff';
      for (i = 0; i < 5; i++) g.fillRect(x - 5, y - 21 + i * 4, 10 - (i % 2) * 3, 1);
      g.fillStyle = '#dff2ff'; g.beginPath(); g.arc(x, y - 25, 2.5, 0, PI * 2); g.fill(); g.globalAlpha = 1;
    });
    // 潮見の灯ろう
    M.lanterns.forEach(function (q) { x = Math.round(q[0] - cx); y = Math.round(q[1] - cy); if (x < -20 || x > W + 20) return; g.drawImage(ART.lantern, x - 7, y - 28); g.fillStyle = Z.lantT > 0 ? '#ffffff' : (t >> 4) % 2 ? '#8fd0ff' : '#6ab0f0'; g.fillRect(x - 3, y - 22, 6, 3); g.globalAlpha = 0.25 + (Z.lantT > 0 ? Z.lantT / 40 : 0); g.fillStyle = '#8fd0ff'; g.beginPath(); g.arc(x, y - 21, 8 + (Z.lantT > 0 ? (40 - Z.lantT) * 0.6 : 0), 0, PI * 2); g.fill(); g.globalAlpha = 1; });
    // 月の譜の円盤（祭壇のうしろの壁。とどめた順に光る）
    var SL = Z.seal;
    if ((E - 6) * T - cx > -60 && (D + 14) * T - cx < W + 60) {
      for (i = 0; i < 4; i++) {
        var dp = sealDisk(i), dx2 = Math.round(dp[0] - cx), dy2 = Math.round(dp[1] - cy), lg = SL.glow[i], bad = SL.bad > 0 && (SL.bad >> 3) % 2;
        g.fillStyle = '#141a44'; g.beginPath(); g.arc(dx2, dy2, 11, 0, PI * 2); g.fill(); g.strokeStyle = bad ? '#ff6a8a' : '#56649e'; g.lineWidth = 2; g.beginPath(); g.arc(dx2, dy2, 11, 0, PI * 2); g.stroke();
        moonShape(g, dx2, dy2, 8, SEQ[i] / 2, lg > 0.5 ? '#eef8ff' : '#6a78b4', '#141a44', 1);
        if (lg > 0) { g.globalAlpha = lg * (0.5 + 0.2 * Math.sin(t * 0.1 + i)); g.fillStyle = '#8fd0ff'; g.beginPath(); g.arc(dx2, dy2, 15, 0, PI * 2); g.fill(); g.globalAlpha = 1; moonShape(g, dx2, dy2, 8, SEQ[i] / 2, '#ffffff', '#141a44', 1); }
        if (i < 3) { g.fillStyle = SL.glow[i] > 0.5 ? '#8fd0ff' : '#3a4684'; g.fillRect(dx2 + 13, dy2, 6, 1); }
      }
      if (SL.done) { g.globalAlpha = 0.3 + 0.2 * Math.sin(t * 0.08); g.fillStyle = '#bfe4ff'; g.fillRect(Math.round((E - 1) * T - cx) - 2, 0, 20, Math.round(18 * T - cy)); g.globalAlpha = 1; }
    }
    // 月の水晶（台の上）
    x = Math.round(M.crystal[0] * T + 8 - cx); y = Math.round(M.crystal[1] * T + 8 - cy);
    if (x > -30 && x < W + 30) {
      var cg = Z.crystal ? 1 : Z.lit ? 0.6 : 0;
      if (cg > 0) { g.globalAlpha = cg * (0.35 + 0.15 * Math.sin(t * 0.12)); g.fillStyle = '#8fd0ff'; g.beginPath(); g.arc(x, y, 16, 0, PI * 2); g.fill(); g.globalAlpha = 1; }
      g.fillStyle = cg ? '#dff2ff' : '#6a78b4'; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 6, y - 1); g.lineTo(x + 3, y + 8); g.lineTo(x - 3, y + 8); g.lineTo(x - 6, y - 1); g.closePath(); g.fill();
      g.fillStyle = cg ? '#ffffff' : '#93a4dc'; g.fillRect(x - 2, y - 5, 2, 8); g.fillStyle = cg ? '#8fd0ff' : '#3a4684'; g.fillRect(x + 2, y - 1, 2, 8);
    }
    // 鏡（宙に浮く、石の縁の円い鏡。'/' か '\' に傾く）
    Z.mirrors.forEach(function (m) {
      x = Math.round(m.c * T + 8 - cx); y = Math.round(m.r * T + 8 - cy + Math.sin(t * 0.05 + m.c) * 1); if (x < -20 || x > W + 20) return;
      var ang = (m.s === '/' ? -PI / 4 : PI / 4) + (m.spin > 0 ? (m.spin / 12) * PI / 2 * (m.s === '/' ? 1 : -1) : 0);
      if (m.on) { g.globalAlpha = 0.4 * Z.beamA; g.fillStyle = '#bfe4ff'; g.beginPath(); g.arc(x, y, 11, 0, PI * 2); g.fill(); g.globalAlpha = 1; }
      g.save(); g.translate(x, y); g.rotate(ang);
      g.fillStyle = '#3a4684'; g.fillRect(-8, -3, 16, 6); g.fillStyle = m.on ? '#ffffff' : '#bfd8ff'; g.fillRect(-7, -2, 14, 3); g.fillStyle = '#7a88c4'; g.fillRect(-8, 2, 16, 1);
      g.restore();
      g.fillStyle = 'rgba(143,208,255,0.5)'; g.fillRect(x - 1, y + 9, 3, 1); g.fillRect(x, y + 11 + ((t >> 3) % 2), 1, 1);
    });
    // 軽石
    Z.pum.forEach(function (p) { x = Math.round(p.x - cx); y = Math.round(p.y - cy + (p.float && Z.on !== p ? Math.sin(t * 0.06 + p.x) * 0.8 : 0)); if (x < -40 || x > W + 10) return; g.drawImage(ART.pumice, x, y); });
    // 門（月のしるし）
    Z.gates.forEach(function (gt) {
      x = gt.x * T - cx; if (x < -20 || x > W + 4) return; var top = gt.y0 * T - cy, hh2 = (gt.y1 - gt.y0 + 1) * T, vis = Math.round(hh2 * (1 - gt.open)), ok = Z.phase === gt.need, ey = (gt.y1 + 1) * T - cy - 46;      // ey = 月のしるしの高さ（足もとから少し上。いつも画面に入るように）
      g.fillStyle = '#2a3468'; g.fillRect(x + 1, top, 14, vis); g.fillStyle = '#56649e'; g.fillRect(x + 1, top, 2, vis); g.fillStyle = '#1c2450'; g.fillRect(x + 13, top, 2, vis);
      for (i = 8; i < vis - 2; i += 10) { g.fillStyle = '#1c2450'; g.fillRect(x + 3, top + i, 10, 1); }
      if (vis > 2) { g.fillStyle = '#93a4dc'; g.fillRect(x, top + vis - 2, 16, 2); }
      if (gt.key) {      // 仕掛けの扉: 水晶のしるし / 4 つの月のしるし
        if (vis < 6) return; var on2 = gt.key === 'crystal' ? Z.crystal : Z.seal.done;
        g.fillStyle = '#10163a'; g.beginPath(); g.arc(x + 8, ey, 8, 0, PI * 2); g.fill(); g.fillStyle = on2 ? '#dff2ff' : '#7a88c4';
        if (gt.key === 'crystal') { g.beginPath(); g.moveTo(x + 8, ey - 6); g.lineTo(x + 12, ey); g.lineTo(x + 8, ey + 6); g.lineTo(x + 4, ey); g.closePath(); g.fill(); }
        else for (i = 0; i < 4; i++) { g.fillStyle = i < Z.seal.k ? '#dff2ff' : '#56649e'; g.fillRect(x + 4 + (i % 2) * 5, ey - 5 + (i >> 1) * 6, 3, 3); }
        return;
      }
      g.fillStyle = '#10163a'; g.beginPath(); g.arc(x + 8, ey, 8, 0, PI * 2); g.fill();
      moonShape(g, x + 8, ey, 6, gt.need / 2, ok ? '#dff2ff' : '#7a88c4', '#10163a', 1);
      if (ok) { g.strokeStyle = 'rgba(190,225,255,' + (0.5 + 0.4 * Math.sin(t * 0.12)) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(x + 8, ey, 8.5, 0, PI * 2); g.stroke(); }
    });
    // いかだ（つなぎ綱つき）
    Z.rafts.forEach(function (rf) { x = Math.round(rf.x - cx); y = Math.round(rf.y - cy + (rf.y < rf.rest - 1 ? Math.sin(t * 0.06 + rf.x) * 1 : 0)); if (x < -60 || x > W + 10) return; g.strokeStyle = '#8a7a5a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 24, y + 7); g.lineTo(x + 24 + Math.sin(t * 0.03 + rf.x) * 2, rf.rest + 7 - cy); g.stroke(); g.drawImage(ART.raft, x, y); });
    // かけら
    Z.shards.forEach(function (s) { if (s.got || (s.need === 'crystal' && !Z.crystal)) return; x = Math.round(s.x - cx); y = Math.round(s.y - cy + Math.sin(t * 0.07 + s.x) * 2); if (x < -12 || x > W + 12) return; g.fillStyle = 'rgba(143,208,255,' + (0.2 + 0.12 * Math.sin(t * 0.1 + s.x)) + ')'; g.beginPath(); g.arc(x, y, 9, 0, PI * 2); g.fill(); g.drawImage(ART.shard, x - 5, y - 5); });
    // 機兵・クラゲ
    Z.robots.forEach(function (e) { if (e.x - cx > -40 && e.x - cx < W + 40) drawRobot(g, e); });
    if (Z.endBots) Z.endBots.forEach(function (e) { drawRobot(g, e); });
    Z.jelly.forEach(function (j) { x = Math.round(j.x - cx); y = Math.round(j.y - cy); if (x < -12 || x > W + 12) return; if (!j.live) { g.globalAlpha = 0.5; g.drawImage(ART.jelly, 0, 0, 16, 9, x - 8, y - 3, 16, 6); g.globalAlpha = 1; return; } g.fillStyle = 'rgba(122,243,255,0.16)'; g.beginPath(); g.arc(x, y, 12, 0, PI * 2); g.fill(); g.drawImage(ART.jelly, x - 8, y - 7 + ((t >> 4) % 2)); });

    // ---- 上の層: 水・光・粒
    if (ss < H) {
      var top = Math.max(0, ss), wg = h.createLinearGradient(0, top, 0, top + 200);
      wg.addColorStop(0, 'rgba(40,110,210,' + (0.3 + 0.06 * f) + ')'); wg.addColorStop(1, 'rgba(8,20,80,0.62)'); h.fillStyle = wg; h.fillRect(0, top, W, H - top);
      var tx0 = Math.floor(cx / T), ty = Math.floor(sy / T);
      for (i = tx0; i <= tx0 + 30; i++) {      // 水面の線（岩の中には引かない）
        if (tileSolid(i, ty) || gateAt(i, ty)) continue;
        x = i * T - cx; var wv = Math.round(Math.sin(t * 0.06 + i * 0.9) * 0.8);
        h.fillStyle = 'rgba(210,235,255,0.85)'; h.fillRect(x, ss + wv, T, 1); h.fillStyle = 'rgba(90,160,235,0.6)'; h.fillRect(x, ss + wv + 1, T, 1);
        if (hash(i * 3 + (t >> 4)) < 0.2 * f + 0.05) { h.fillStyle = '#ffffff'; h.fillRect(x + (hash(i + (t >> 3)) * 12 | 0), ss + wv, 3, 1); }
      }
      // 月の光が水の中へさしこむ: 光の網（岩や砂の上でゆれる）と、斜めの光のすじ
      var lt = (0.25 + 0.75 * f) * (1 - dk * 0.6), cz = caustic();
      h.save(); h.beginPath(); h.rect(0, top + 3, W, H - top); h.clip(); h.globalCompositeOperation = 'lighter';
      for (k = 0; k < 2; k++) { h.globalAlpha = lt * (k ? 0.07 : 0.1); var ox = (cx + (k ? -1 : 1) * t * 0.12 + Math.sin(t * 0.01 + k) * 6), oy = (cy + (k ? 40 : 0) + Math.sin(t * 0.013 + k * 2) * 5); R.Paint.put(h, cz, 0, top, W, Math.min(H - top, 150), ox, top + oy); }
      for (i = 0; i < 6; i++) { x = ((i * 97 + 30 - cx * 0.6) % 620 + 620) % 620 - 70; h.globalAlpha = lt * (0.05 + 0.03 * Math.sin(t * 0.02 + i * 1.7)); h.fillStyle = '#9fd4ff'; h.beginPath(); h.moveTo(x, top); h.lineTo(x + 14 + i * 2, top); h.lineTo(x - 26 + i * 2, H); h.lineTo(x - 62, H); h.closePath(); h.fill(); }
      h.restore(); h.globalAlpha = 1;
      // 地面や岩の中には、水の色をほとんどかけない（前は、地面までまるごと青くなっていた）
      h.save(); h.globalCompositeOperation = 'destination-out'; h.fillStyle = 'rgba(0,0,0,0.78)';
      for (var ry = Math.floor((cy + top) / T); ry <= Math.floor((cy + H) / T); ry++) for (i = tx0; i <= tx0 + 30; i++) if (tileSolid(i, ry)) { k = i; while (i < tx0 + 30 && tileSolid(i + 1, ry)) i++; h.fillRect(k * T - cx, Math.max(top, ry * T - cy), (i - k + 1) * T, ry * T - cy + T - Math.max(top, ry * T - cy)); }
      h.restore();
      // 小さな魚の群れ（深い所だけ）
      if (H - top > 46) for (k = 0; k < 2; k++) { var fx0 = ((k * 410 + t * (k ? -0.35 : 0.5) - cx * 0.8) % 760 + 760) % 760 - 100, fy0 = ss + 34 + k * 22 + Math.sin(t * 0.02 + k) * 5; for (i = 0; i < 7; i++) { x = Math.round(fx0 + (i % 4) * 9 + hash(i + k * 9) * 5); y = Math.round(fy0 + (i >> 1) * 5 + Math.sin(t * 0.05 + i) * 1.2); if (x < 2 || x > W - 6 || y > H - 4 || tileSolid(Math.floor((x + cx) / T), Math.floor((y + cy) / T))) continue; h.fillStyle = i % 3 ? 'rgba(170,215,255,0.55)' : 'rgba(225,240,255,0.7)'; h.fillRect(x, y, 4, 2); h.fillRect(k ? x + 4 : x - 1, y - 1 + ((t >> 3) + i) % 2, 1, 2); } }
      // 岸に寄せる泡
      for (i = tx0; i <= tx0 + 30; i++) { if (tileSolid(i, ty) || gateAt(i, ty)) continue; for (k = -1; k < 2; k += 2) if (tileSolid(i + k, ty)) { var ex = k < 0 ? i * T - cx : i * T - cx + T - 1; for (var fo = 0; fo < 5; fo++) { h.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.09 + fo + i); h.fillStyle = '#f0f8ff'; h.fillRect(ex - k * Math.round(fo * 1.6 + Math.sin(t * 0.06 + fo) * 1.5), ss - 1 + (fo % 2), 2, 1); } } }
      h.globalAlpha = 1;
      if (Z.moonUp > 0.5) for (i = 0; i < 14; i++) { x = mx + (hash(i * 11 + (t >> 4)) - 0.5) * 60; y = ss + 4 + hash(i * 17 + (t >> 5)) * 50; h.globalAlpha = f * 0.5 * hash(i + (t >> 3)); h.fillStyle = '#bfe4ff'; h.fillRect(x | 0, y | 0, 3, 1); }
      // 夜光虫（波打ちぎわで青く光る。暗い夜ほど、よく見える）
      for (i = tx0; i <= tx0 + 30; i++) {
        if (tileSolid(i, ty) || gateAt(i, ty)) continue;
        for (k = 0; k < 2; k++) { var bl = hash(i * 7 + k * 31 + (t >> 4)); if (bl > 0.55) continue; h.globalAlpha = (0.35 + 0.45 * (1 - f)) * (0.5 + 0.5 * Math.sin(t * 0.13 + i * 2 + k)); h.fillStyle = k ? '#7af3ff' : '#bfffe8'; h.fillRect(i * T - cx + (hash(i * 3 + k + (t >> 5)) * 15 | 0), ss + 1 + (bl * 5 | 0), 1 + k, 1); }
      }
      // 水につかった遺跡の紋が、青く光る
      M.glyph.forEach(function (q) {
        var gx2 = q[0] * T + 8 - cx, gy2 = q[1] * T + 8 - cy; if (gx2 < -12 || gx2 > W + 12 || gy2 < ss || gy2 > H + 10) return;
        var ga = 0.35 + 0.3 * Math.sin(t * 0.06 + q[0] * 0.7 + q[1]); h.globalAlpha = ga * 0.5; h.fillStyle = '#7af3ff'; h.beginPath(); h.arc(gx2, gy2, 7, 0, PI * 2); h.fill();
        h.globalAlpha = ga + 0.3; h.strokeStyle = '#dffcff'; h.lineWidth = 1; h.beginPath(); h.arc(gx2, gy2, 4, 0.4, PI * 1.6); h.stroke();
      });
      h.globalAlpha = 1;
    }
    // 月の道（満月のあいだだけ、かたくなる）
    var ba = clamp((Z.lv - 1.3) / 0.55, 0, 1), on = Z.lv >= 1.85;
    if (ba > 0) M.bridges.forEach(function (b) {
      if (b.x + b.w - cx < 0 || b.x - cx > W) return;
      x = b.x - cx; y = b.y - cy; var bw = b.w;
      h.globalAlpha = ba * (on ? 1 : 0.4); var bg = h.createLinearGradient(0, y, 0, y + 14); bg.addColorStop(0, 'rgba(190,230,255,0.75)'); bg.addColorStop(1, 'rgba(120,190,255,0)'); h.fillStyle = bg; h.fillRect(x, y, bw, 14);
      h.fillStyle = '#eef8ff'; for (i = 0; i < bw; i += 4) if (on || (i >> 2) % 2) h.fillRect(x + i, y + Math.round(Math.sin(t * 0.08 + i * 0.3) * 0.6), 4, 2);
      for (i = 0; i < 12; i++) { h.fillStyle = '#ffffff'; h.fillRect(x + (hash(i * 7 + (t >> 3)) * bw | 0), y - 2 - (hash(i * 3 + (t >> 2)) * 10 | 0), 1, 1); }
      h.globalAlpha = 1;
    });
    // 星の道（新月のあいだだけ、星が降りてきて足場になる。ほかの月では、点線の影だけ）
    var sv = M.stars.some(function (s2) { return s2.x + s2.w - cx > -20 && s2.x - cx < W + 20; });
    if (sv) {
      M.stars.forEach(function (s2, n) {
        var a = Z.stars[n], sx3 = s2.x - cx, sy3 = s2.y - cy, j;
        if (a < 0.05) { h.globalAlpha = 0.25 + 0.1 * Math.sin(t * 0.07 + n); h.fillStyle = '#9ab0e8'; for (j = 0; j < s2.w; j += 4) h.fillRect(sx3 + j, sy3, 2, 1); h.globalAlpha = 1; return; }
        var fall = (1 - a) * 40;
        h.globalAlpha = a * 0.3; h.fillStyle = '#bfd8ff'; h.fillRect(sx3 - 2, sy3 - fall - 1, s2.w + 4, 6);
        for (j = 0; j < 5; j++) { var stx = sx3 + 2 + j * (s2.w - 4) / 4, sty = sy3 - fall + (j % 2) * 2, tw2 = 0.6 + 0.4 * Math.sin(t * 0.15 + j * 1.7 + n); h.globalAlpha = a * tw2; h.fillStyle = '#ffffff'; h.fillRect(stx | 0, sty | 0, 2, 2); h.fillStyle = '#dfe8ff'; h.fillRect((stx | 0) - 1, (sty | 0) + 0.5, 4, 1); h.fillRect((stx | 0) + 0.5, (sty | 0) - 1, 1, 4); }
        h.globalAlpha = a * 0.9; h.fillStyle = '#eef4ff'; h.fillRect(sx3, sy3 - fall, s2.w, 1);
        if (n > 0) { var p0 = M.stars[n - 1]; h.globalAlpha = a * 0.35; h.strokeStyle = '#bfd8ff'; h.lineWidth = 1; h.beginPath(); h.moveTo(p0.x + p0.w / 2 - cx, p0.y - cy - fall); h.lineTo(s2.x + s2.w / 2 - cx, sy3 - fall); h.stroke(); }      // 星座の線
      });
      h.globalAlpha = 1;
    }
    // 月の光（天窓から差しこみ、鏡で曲がる）
    if (Z.beam && Z.beamA > 0.01) {
      var BP = Z.beam;
      h.save(); h.globalCompositeOperation = 'lighter'; h.lineCap = 'round';
      [[11, 0.1], [6, 0.22], [3, 0.6]].forEach(function (L) {
        h.globalAlpha = Z.beamA * L[1] * (0.85 + 0.15 * Math.sin(t * 0.1)); h.strokeStyle = L[0] > 2 ? '#6ab0ff' : '#dff2ff'; h.lineWidth = L[0] * (0.6 + 0.4 * Z.beamA); h.beginPath(); h.moveTo(BP[0][0] - cx, BP[0][1] - cy); for (i = 1; i < BP.length; i++) h.lineTo(BP[i][0] - cx, BP[i][1] - cy); h.stroke();
      });
      for (i = 0; i < 10; i++) { var bi = (hash(i * 7 + (t >> 3)) * (BP.length - 1)) | 0, bu = hash(i * 5 + (t >> 2)); x = lerp(BP[bi][0], BP[bi + 1][0], bu) - cx; y = lerp(BP[bi][1], BP[bi + 1][1], bu) - cy; h.globalAlpha = Z.beamA * 0.8; h.fillStyle = '#ffffff'; h.fillRect(x | 0, y | 0, 1, 1); }
      if (Z.beamWet) { x = Z.beamWet[0] - cx; y = Z.beamWet[1] - cy; h.globalAlpha = Z.beamA * (0.4 + 0.2 * Math.sin(t * 0.2)); h.fillStyle = '#bfe4ff'; h.beginPath(); h.ellipse(x, y, 10, 3, 0, 0, PI * 2); h.fill(); }
      h.restore(); h.globalAlpha = 1;
    }
    // 月の雫（ゆっくり昇っていく光の粒）
    for (i = 0; i < 26; i++) {
      var mu = hash(i * 13 + 7), per = 420 + (mu * 300 | 0), ph2 = ((t + i * 97) % per) / per;
      x = ((hash(i * 29 + 1) * 1400 - cx * 0.9) % 560 + 560) % 560 - 40 + Math.sin(t * 0.02 + i) * 6; y = H + 10 - ph2 * (H + 40);
      h.globalAlpha = (0.25 + 0.5 * f) * Math.sin(ph2 * PI) * (0.6 + 0.4 * Math.sin(t * 0.1 + i)); h.fillStyle = i % 3 ? '#bfe4ff' : '#e8d8ff'; h.fillRect(x | 0, y | 0, i % 4 ? 1 : 2, i % 4 ? 1 : 2);
    }
    h.globalAlpha = 1;
    Z.rings.forEach(function (q) { h.strokeStyle = q.c; h.globalAlpha = 1 - q.t / 26; h.lineWidth = 1; h.beginPath(); h.ellipse(q.x - cx, q.y - cy, 3 + q.t * 0.8, 1 + q.t * 0.2, 0, 0, PI * 2); h.stroke(); }); h.globalAlpha = 1;
    Z.fx.forEach(function (q) { h.fillStyle = q.c; h.fillRect(Math.round(q.x - cx), Math.round(q.y - cy), q.t > 10 ? 2 : 1, q.t > 10 ? 2 : 1); });
    Z.petals.forEach(function (q) { h.globalAlpha = Math.min(1, q.t / 20); h.fillStyle = (q.t >> 2) % 2 ? '#e8d8ff' : '#c8a8ff'; h.fillRect(Math.round(q.x - cx), Math.round(q.y - cy), 3, 2); }); h.globalAlpha = 1;
    // 月へのびる光（月を動かしたとき）
    if (Z.moonT > 0) { h.globalAlpha = Z.moonT / 26 * 0.8; h.strokeStyle = '#dff2ff'; h.lineWidth = 2; h.beginPath(); h.moveTo(Z.x - cx + Z.face * 4, Z.y - cy - 44); h.lineTo(mx, my); h.stroke(); h.globalAlpha = 1; }
    // 夜の暗さ（新月ほど暗い）と、夕方の色
    h.fillStyle = 'rgba(2,4,24,' + (0.24 * (1 - f) * (1 - dk)) + ')'; h.fillRect(0, 0, W, H);
    if (dk > 0) { h.fillStyle = 'rgba(255,120,60,' + (0.2 * dk) + ')'; h.fillRect(0, 0, W, H); }
  }
  // 細かい層: 紅と蒼・ルイ・ほのか（2 倍の細かさのコマを 0.5 倍で）
  function heroFrame(who) {
    var S = R.SPR[who], t = Z.t + Z.idleT, u, L;
    if (Z.state === 'over' || Z.state === 'lost') return R.frame(who, 'down', Math.min(2, Z.overA >> 3));
    if (Z.hurtT > 0) return R.frame(who, 'hurt', 0);
    if (Z.moonT > 8 && S.stance) return R.frame(who, 'stance', Math.min(2, (26 - Z.moonT) >> 2));
    if (Z.atk > 0 && who === 'aoi' && (Z.ground || Z.wet)) return R.frame(who, 'atk', [1, 4, 3][Math.min(2, (1 - Z.atk / Z.atkLen) * 3 | 0)]);      // 2026-12-07: 蒼の atk の 2 コマめは鎌の絵なので、剣の 1・4・3 コマだけを使う
    if (Z.atk > 0) { u = 1 - Z.atk / Z.atkLen; L = Z.ground || Z.wet ? S.atk.length : S.airatk.length; return R.frame(who, Z.ground || Z.wet ? 'atk' : 'airatk', Math.min(L - 1, u * L | 0)); }
    if (Z.dashT > 0) return R.frame(who, 'dash', (t >> 2) % 3);
    if (Z.state === 'play' && !Z.ground && !Z.wet) return R.frame(who, 'jump', Z.vy < -3 ? 0 : Z.vy < -1 ? 1 : Z.vy < 1 ? 2 : Z.vy < 3 ? 3 : 4);
    if (Z.moving && Z.state === 'play') return R.frame(who, 'run', ((Z.walkA / (Z.wet ? 9 : 5)) | 0) % 4);
    return R.frame(who, 'idle', (t >> 4) % 4);
  }
  function ruiFrame() {
    var D = window.REBELL_RUI, Fr = D.frames, r = Z.rui, t = Z.t + Z.idleT, tk = G.talk, ln = tk && tk.lines && tk.lines[tk.i];
    // 2026-12-13: 作り直したドット絵（1 つの動き = 4 コマ）。所作は、台詞のはじめから順に見せて、最後のコマで止める（D.seq）
    var age = tk ? tk.t : 0, b = t % 200;
    if (r.mode === 'leave') return r.t < 50 ? D.loop('walk', t, 8) : D.seq('vanish', r.t - 50, 10);      // 水の上を歩いて、花びらになって消える
    if (r.mode === 'gone' || (r.mode === 'wait' && r.out)) return D.seq('vanish', (1 - r.a) * 4, 1);
    if (r.pose && Fr[r.pose]) return D.seq(r.pose, r.poseT || 0, 8);
    if (ln && ln.who === 'rui' && G.state === 'talk') {
      if (ln.rpose && Fr[ln.rpose]) return D.seq(ln.rpose, age, 8);
      if (ln.face === 'think') return D.seq('think', age, 8); if (ln.face === 'surprise') return D.seq('surprise', age, 5); if (ln.face === 'gentle') return D.seq('offer', age, 8);
      if (ln.face === 'warn') return D.seq('full', age, 8); if (ln.face === 'sad') return D.seq('chest', age, 9);
      return Fr.wind[[1, 2, 3, 2][(t >> 4) & 3]];      // ふだんの台詞: 髪が、風になびく
    }
    if (Z.moonT > 0 && Z.state === 'play') return Fr[Z.moonDir > 0 ? 'full' : 'crescent'][Math.min(3, 1 + ((26 - Z.moonT) >> 2))];
    return b < 4 ? Fr.idle[1] : b < 9 ? Fr.idle[2] : b < 13 ? Fr.idle[1] : Fr.idle[(t >> 6) & 1 ? 3 : 0];      // まばたき（1 = 半分、2 = 閉じる）
  }
  function drawRui(F) {
    var D = window.REBELL_RUI, r = Z.rui; if (!ruiImg || !D || r.a <= 0.01 || !ruiImg.complete) return;
    var f = ruiFrame(), X = r.x - Z.cx, Y = r.y - Z.cy, t = Z.t + Z.idleT, onWater = r.i >= 0 && M.rui[r.i][1] === null || r.mode === 'leave';
    if (X < -60 || X > W + 60) return;
    F.save(); F.globalAlpha = r.a * 0.5; var gl = F.createRadialGradient(X, Y - 16, 2, X, Y - 16, 34); gl.addColorStop(0, 'rgba(150,210,255,0.55)'); gl.addColorStop(1, 'rgba(150,210,255,0)'); F.fillStyle = gl; F.fillRect(X - 36, Y - 52, 72, 72);
    if (onWater) { F.globalAlpha = r.a * 0.7; F.strokeStyle = '#dff2ff'; F.lineWidth = 0.6; for (var i = 0; i < 2; i++) { var u = ((t * 0.02 + i * 0.5) % 1); F.globalAlpha = r.a * (1 - u) * 0.8; F.beginPath(); F.ellipse(X, Y + 1, 5 + u * 14, 1 + u * 3, 0, 0, PI * 2); F.stroke(); } }
    F.globalAlpha = r.mode === 'gone' || (r.mode === 'wait' && r.out) || (r.mode === 'leave' && r.t >= 50) ? Math.min(1, r.a * 2.2) : r.a;      // 消えていくコマ（花びら）は、しまいまで見えるように
    F.translate(X, Y + (onWater ? Math.sin(t * 0.05) * 0.6 : 0)); F.scale(r.face * 0.5, 0.5); F.drawImage(ruiImg, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore();
  }
  function drawHon(F) {
    var hn = Z.hon, D = window.REBELL_HONOKA; if (!honImg || !D || !D.frames || hn.mode === 'gone' || !honImg.complete) return;
    var Fr = D.frames, t = Z.t + Z.idleT, X = hn.x - Z.cx, Y = hn.y - Z.cy, f;
    if (X < -40 || X > W + 40) return;
    F.save();
    if (hn.mode === 'sleep') {      // アダンの木の下で、横になって寝ている
      f = Fr.idle[0]; F.translate(X + 10, Y - 5); F.rotate(-PI / 2); F.scale(0.5, 0.5); F.drawImage(honImg, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
    } else {
      f = hn.mode === 'walk' ? Fr.walk[(t >> 3) % Fr.walk.length] : hn.wave > 0 ? Fr.wave[(t >> 3) % Fr.wave.length] : Fr.idle[(t >> 5) % Fr.idle.length];
      F.fillStyle = 'rgba(0,0,0,0.26)'; F.beginPath(); F.ellipse(X, Y, 8, 2.5, 0, 0, PI * 2); F.fill();
      F.translate(X, Y); F.scale(hn.face * 0.5, 0.5); F.drawImage(honImg, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
    }
    F.restore();
  }
  function drawHero(F, SCALE) {
    var p = G.pl, who = p.who, X = Z.x - Z.cx, Y = Z.y - Z.cy, t = Z.t + Z.idleT, ow = other(who), bob = Z.swim && Z.state === 'play' ? Math.sin(t * 0.09) * 1.2 : 0;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.imageSmoothingEnabled = false;
    drawHon(F); drawRui(F);
    if ((Z.state === 'ready' || Z.state === 'goal') && R.SPR[ow] && !p.chars[ow].down) {      // 会話のあいだは、二人ならんで立つ
      F.fillStyle = 'rgba(0,0,0,0.26)'; F.beginPath(); F.ellipse(X - 18, Y, 8, 2.5, 0, 0, PI * 2); F.fill();
      R.drawFrame(F, R.frame(ow, 'idle', ((t >> 4) + 2) % 4), X - 18, Y, 0.5, Z.face);
    }
    if (!Z.wet) { F.fillStyle = 'rgba(0,0,0,0.28)'; F.beginPath(); F.ellipse(X, Math.min(Y + 60, groundBelow(Z.x, Z.y - 1) - Z.cy), 8, 2.5, 0, 0, PI * 2); F.fill(); }
    if (!(Z.inv > 0 && Z.hurtT <= 0 && Z.dashT <= 0 && (Z.inv >> 2) % 2 && Z.state === 'play')) {
      if (Z.dashT > 0) { F.globalAlpha = 0.3; R.drawFrame(F, heroFrame(who), X - Z.face * 10, Y, 0.5, Z.face, COL[who]); F.globalAlpha = 1; }
      R.drawFrame(F, heroFrame(who), X, Y + bob, 0.5, Z.face, Z.swT > 12 ? '#ffffff' : null);
    }
    if (Z.atk > 0) {      // 斬撃の弧
      var u = 1 - Z.atk / Z.atkLen, rr = ST[who].reach - 2;
      F.strokeStyle = COL[who]; F.globalAlpha = Math.max(0, 1 - u * 0.9); F.lineWidth = who === 'kurenai' ? 3 : 2; F.beginPath();
      if (Z.face > 0) F.arc(X, Y - 14, rr, -1.3 + u * 0.4, 0.2 + u * 1.0); else F.arc(X, Y - 14, rr, PI + 1.3 - u * 0.4, PI - 0.2 - u * 1.0, true);
      F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1; F.stroke(); F.globalAlpha = 1;
    }
    F.restore();
  }
  function drawTexts(F, SCALE) {      // 世界の中の文字
    var U = R.UI, k = SCALE / 4, t = Z.t + Z.idleT;
    F.save(); F.setTransform(k, 0, 0, k, 0, 0);
    U.pops(F, Z.pops, function (q) { return [(q.x - Z.cx) * 4, (q.y - Z.cy) * 4, q.big ? 44 : 30, q.c, q.t / 12]; });
    Z.robots.forEach(function (e) { if (e.dead) return; var x = (e.x - Z.cx) * 4, y = (e.y - Z.cy - 60) * 4; if (x < -200 || x > 2120) return; if (e.st === 'boot') U.T(F, '再起動中…', x, y, 26, (t >> 3) % 2 ? '#ffe04a' : '#ffffff', 'center', U.font, '#120a30', 5); else if (e.st === 'stop') U.T(F, '停止', x, y, 24, '#7af3ff', 'center', U.font, '#120a30', 5); });
    if (Z.hon.mode === 'sleep') { var hx = (Z.hon.x - Z.cx + 2) * 4, hy = (Z.hon.y - Z.cy - 16) * 4, u = (t % 120) / 120; if (hx > -100 && hx < 2020) { F.globalAlpha = 1 - u; U.T(F, u < 0.5 ? 'z' : 'Z', hx + u * 40, hy - u * 70, 26 + u * 16, '#ffffff', 'center', U.font, '#120a30', 5); F.globalAlpha = 1; } }
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function zoneName() { var x = Z.x / T; return x < 20 ? '大浜海岸の浜辺' : x < 41 ? '立神の岩' : x < 51 ? '岩棚' : x < 67 ? 'ウニの入り江' : x < 91 ? 'いかだの淵' : x < 101 ? '月の祠の岩棚' : x < 119 ? '海食洞' : x < 143 ? '月の道' : x < A ? '沖の遺跡' : x < B ? '軽石の入り江' : x < C - 4 ? '月影の洞' : x < D ? '星の海' : x < E ? '月の譜の祭壇' : '月の門'; }
  function objective() {
    var x = Z.x / T;
    return x < 34 ? '潮を引かせて、岩の下をくぐる' : x < 41 ? '潮を満たして、岩棚へ浮かび上がる' : x < 67 ? '満ち潮のうちに、入り江を泳いで渡る' : x < 77 ? '潮を引かせて、岩のすきまを抜ける' : x < 91 ? 'いかだに乗って、高い岩棚へ' : x < 98 ? '半月の門を開ける' : x < 119 ? '機兵のいる海食洞を抜ける' : x < 143 ? '満月の夜に、月の道を渡る' : x < 170 ? '月のしるしの門を、順に開ける' : x < A ? '満ち潮で、遺跡の岩棚へ'
      : x < B ? '軽石を運んで、高い崖へ' : x < C - 4 ? (Z.crystal ? '開いた扉の先へ' : '鏡で月の光を曲げて、水晶へ') : x < D ? '星の道と月の道で、沖の岩を渡る' : x < E ? (Z.seal.done ? '開いた封印の先へ' : '月の譜のとおりに、月をとどめる') : '月の門で待つ人のところへ';
  }
  // 操作の表（すること・キーボード・タッチのボタン・パッド。61_kit.js の U.keys）
  var KEYS = [['移動 / 泳ぐ', '← →', '◀ ▶', 'スティック ← →'], ['月を満たす（潮が満ちる）', '↑', '▲満', 'スティック ↑'], ['月を欠けさせる（潮が引く）', '↓', '▼欠', 'スティック ↓'], ['跳ぶ（水面からも）', 'Space', '跳ぶ', 'A'], ['攻撃 / 鏡を回す', 'J', '攻撃', 'X'], ['ダッシュ', 'L / Shift', 'ダッシュ', 'B / RT'], ['交代', 'Q', '交代', 'LB / RB'], ['回復薬', '1', '薬', '十字 ↑']];
  function drawHud(g2) {
    var U = R.UI, p = G.pl, i;
    if (G.state === 'talk') return;
    // 左上: 二人の体力
    g2.fillStyle = 'rgba(18,10,48,0.66)'; g2.fillRect(20, 20, 600, 200); g2.strokeStyle = COL[p.who]; g2.lineWidth = 3; g2.strokeRect(20, 20, 600, 200);
    ['kurenai', 'aoi'].forEach(function (k, n) {
      var c = p.chars[k], y = 34 + n * 76, on = p.who === k;
      g2.globalAlpha = on ? 1 : 0.6;
      if (U.drawFace) U.drawFace(g2, k, 'normal', 'hud', 32, y, 96, 64);
      U.T(g2, NM[k], 144, y + 30, 30, COL[k], 'left', U.MIN || U.font, '#120a30', 5); if (c.down) U.T(g2, 'DOWN', 144, y + 60, 22, '#ff6a7a', 'left', U.font, '#120a30', 4);
      bar(g2, 200, y + 8, 390, 20, c.hp / c.max, c.hp / c.max < 0.3 ? '#ff4a5e' : '#5aff8a', c.hp / c.max < 0.3 ? '#ff9a6a' : '#b8ffd0'); bar(g2, 200, y + 40, 300, 12, c.sp / c.maxsp, '#37a6ff', '#7af3ff');
      g2.globalAlpha = 1;
    });
    var sp = R.SPR && R.SPR.items; g2.imageSmoothingEnabled = false;
    if (sp && sp.potion) g2.drawImage(sp.potion, 36, 184, 22, 28); U.T(g2, '×' + (p.potions || 0), 66, 210, 26, '#ffffff', 'left', U.font, '#120a30', 5);
    U.T(g2, 'Lv.' + (p.lv || 1), 600, 210, 24, '#ffffff', 'right', U.font, '#120a30', 5);
    // 上のまん中: 月の満ち欠けと、潮の高さ
    g2.fillStyle = 'rgba(12,16,60,0.72)'; g2.fillRect(690, 20, 540, 132); g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 3; g2.strokeRect(690, 20, 540, 132);
    for (i = 0; i < 3; i++) {
      var mx = 800 + i * 160, on = Z.phase === i;
      if (on) { g2.fillStyle = 'rgba(143,208,255,0.22)'; g2.beginPath(); g2.arc(mx, 70, 44, 0, PI * 2); g2.fill(); }
      g2.globalAlpha = on ? 1 : 0.45; moonShape(g2, mx, 70, 30, i / 2, '#dff2ff', '#141c50', 1); g2.strokeStyle = on ? '#ffffff' : '#7a88c4'; g2.lineWidth = on ? 4 : 2; g2.beginPath(); g2.arc(mx, 70, 31, 0, PI * 2); g2.stroke(); g2.globalAlpha = 1;
      U.T(g2, PH_NAME[i], mx, 138, 26, on ? '#ffffff' : '#8a94c8', 'center', U.MIN || U.font, '#120a30', 5);
    }
    U.T(g2, '↓', 720, 84, 44, Z.phase > 0 ? '#bfe4ff' : '#4a5488', 'center', U.font, '#120a30', 6); U.T(g2, '↑', 1200, 84, 44, Z.phase < 2 ? '#bfe4ff' : '#4a5488', 'center', U.font, '#120a30', 6);
    g2.fillStyle = 'rgba(18,10,48,0.6)'; g2.fillRect(630, 160, 660, 44); U.T(g2, '目的: ' + objective(), 960, 192, 26, '#ffffff', 'center', U.font, '#120a30', 5);
    if (Z.x >= (D + 4) * T && Z.x < E * T && !Z.seal.done) {      // 月の譜: とどめた数と、いまの月がとどまるまで
      g2.fillStyle = 'rgba(12,16,60,0.72)'; g2.fillRect(760, 214, 400, 96); g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 2; g2.strokeRect(760, 214, 400, 96);
      U.T(g2, '月の譜', 790, 250, 24, '#bfe4ff', 'left', U.MIN || U.font, '#120a30', 4);
      for (i = 0; i < 4; i++) { var lit2 = i < Z.seal.k; g2.globalAlpha = lit2 ? 1 : 0.45; moonShape(g2, 920 + i * 60, 248, 18, SEQ[i] / 2, lit2 ? '#ffffff' : '#9aa8e8', '#141c50', 1); g2.strokeStyle = lit2 ? '#ffffff' : '#56649e'; g2.lineWidth = 2; g2.beginPath(); g2.arc(920 + i * 60, 248, 19, 0, PI * 2); g2.stroke(); g2.globalAlpha = 1; }
      var stl = Z.lv === Z.phase ? Math.min(1, Z.settleT / SETTLE) : 0; bar(g2, 790, 286, 340, 10, stl, '#8fd0ff', '#ffffff');
    }
    // 右上: 時間・かけら・月を動かした回数
    var sec = ((G.stg && G.stg.time) || 0) / 60, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    g2.fillStyle = 'rgba(18,10,48,0.66)'; g2.fillRect(1500, 20, 400, 190); g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 3; g2.strokeRect(1500, 20, 400, 190);
    U.T(g2, 'TIME', 1520, 62, 24, '#bfe4ff', 'left', U.SERIF || U.font, '#120a30', 5); U.T(g2, mm + ':' + ('0' + ss).slice(-2), 1880, 66, 38, '#ffffff', 'right', U.font, '#120a30', 6);
    U.T(g2, '月のかけら', 1520, 110, 26, '#dff2ff', 'left', U.font, '#120a30', 5); U.T(g2, Z.got + ' / ' + Z.shards.length, 1880, 110, 30, '#ffffff', 'right', U.font, '#120a30', 5);
    U.T(g2, '月の満ち欠け', 1520, 152, 26, '#dff2ff', 'left', U.font, '#120a30', 5); U.T(g2, Z.moves + ' 回', 1880, 152, 30, '#ffffff', 'right', U.font, '#120a30', 5);
    U.T(g2, zoneName(), 1880, 194, 24, '#ffe8a0', 'right', U.MIN || U.font, '#120a30', 5);
    // 題
    if (Z.banner) U.ribbon(g2, Z.banner, { y: 300, h: 110, px: 66, fill: 'rgba(6,10,40,0.62)' });
    // ひとこと
    if (Z.speech && !Z.paused) U.say(g2, { x: 360, y: 880, w: 1200, h: 120, nm: NM[Z.speech.who], c: COL[Z.speech.who], text: Z.speech.text, px: 34, npx: 32 });
    // 操作の説明（始めのうちと、ポーズのあいだ）
    if (Z.state === 'play' && Z.t < 900 && !ckpt && Z.x < 15 * T && !Z.moves && !Z.paused && !Z.banner) U.keys(g2, { x: 1300, y: 420, w: 600, rows: KEYS, px: 26, lh: 42, c: '#8fd0ff', kc: '#bfe4ff', t: { y: 230, px: 22, lh: 34 } });      // 動きだすか、月を動かしたら消える
    if (Z.paused) U.pause(g2, { rows: KEYS });
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,60,80,' + Z.flash * 0.5 + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }

  // ================================================================ 会話のあいだの場面（idle）
  function talkScene() {
    var tk = G.talk, r = Z.rui, hn = Z.hon, sy = surfY() - Z.surge, key = tk && tk.key;
    if (key === 'ohama') {
      // 夕方 → ほのかが眠る → 夜（青い月が昇る）→ ルイが水の上に現れる
      if (hn.mode !== 'sleep' && evDone(tk, 'sleep')) { hn.mode = 'sleep'; }
      if (evDone(tk, 'night')) { Z.duskTo = 0; Z.phase = 2; }      // 夜: 青い月が満月で昇り、潮が満ちてくる
      if (Z.duskTo === 0 && Z.dusk < 0.5) Z.moonUp = Math.min(1, Z.moonUp + 0.012);
      if (evDone(tk, 'rui')) { if (r.i !== 0) { r.i = 0; r.a = 0; } r.mode = 'hold'; r.face = -1; }
      r.pose = null;
    } else if (key === 'ohama_end') {
      r.mode = evDone(tk, 'vanish') && tk.lines[tk.i].ev !== 'vanish' ? 'gone' : 'hold'; r.i = RG; r.face = -1; r.pose = null;
      if (r.mode === 'gone' && !r.pet) { r.pet = 1; petals(r.x, r.y - 20, 26); R.snd('pickup'); }
      if (evDone(tk, 'robots') && !Z.endBots) { Z.endBots = [0, 1, 2, 3].map(function (i) { return { x: Z.camX + W + 20 + i * 26, y: M.goalY, tx: M.rui[RG][0] + 56 + i * 24, face: -1, st: 'walk', t: 0, animT: i * 5, flash: 0, dead: false, deadT: 0, boot: 0 }; }); R.snd('enemy_shot'); }
      if (Z.endBots) Z.endBots.forEach(function (e) { e.animT++; if (e.st === 'walk') { if (e.x > e.tx) e.x -= 0.9; else e.st = 'aim'; } else if (e.st === 'stop') { e.t++; if (e.t > 30) { e.x += 1.6; if (e.t > 80) { e.dead = true; e.deadT = 99; } } } });
      if (evDone(tk, 'surge')) {      // ルイが満月をかざす → 大きな波が、機兵をのみこむ
        Z.surgeT = (Z.surgeT || 0) + 1; if (Z.surgeT === 1) { R.snd('special_blue'); Z.shake = 6; }
        r.pose = Z.surgeT < 44 ? 'full' : Z.surgeT < 190 ? 'tide' : null; r.poseT = Z.surgeT < 44 ? Z.surgeT : Z.surgeT - 44;      // 満月をかかげて → 潮を呼ぶ（2026-12-13 の新しいコマ）
        var sk = Z.surgeT < 30 ? 0 : Z.surgeT < 70 ? (Z.surgeT - 30) / 40 : Z.surgeT < 150 ? 1 : Math.max(0, 1 - (Z.surgeT - 150) / 50);
        Z.surge = Math.max(0, surfY() - (M.goalY - 14)) * sk;      // 祭壇の床の上、ひざの高さまで（どの月の形で着いていても）
        if (Z.surgeT === 60 && Z.endBots) { Z.endBots.forEach(function (e) { if (e.st !== 'stop') { e.st = 'stop'; e.t = 0; pop(e.x, e.y - 52, 'ショート！', '#7af3ff'); spark(e.x, e.y - 24, 10, ['#7af3ff', '#ffffff'], 2); } }); R.snd('explosion'); }
      }
      if (evDone(tk, 'ebb')) { Z.phase = 0; Z.endBots = null; }      // 月が欠けて、潮が引いていく
      if (evDone(tk, 'honoka') && hn.mode === 'sleep') { hn.mode = 'walk'; hn.x = Z.camX - 16; hn.y = M.goalY; hn.face = 1; }
      if (hn.mode === 'walk') { hn.x += 1.0; if (hn.x >= Z.x - 62) { hn.mode = 'stand'; hn.wave = 60; } }
      if (hn.wave > 0) hn.wave--;
      Z.face = hn.mode !== 'sleep' ? -1 : 1;      // 二人は、ほのかが来たら そちらを向く
      r.face = Z.endBots && (Z.surgeT || 0) < 190 ? 1 : -1;      // ルイは、機兵のほうを向いて月をかざす
    }
  }

  // ================================================================ 入口
  R.Tide = {
    ckText: 'ENTER で月の祠から再開',      // ゲームオーバーの画面の案内（60_hud.js）
    pad: 'moon',      // タッチでは、▲（月を満たす）▼（月を欠けさせる）つきの十字と、跳ぶ・攻撃・ダッシュ・交代・薬を出す（90_main.js・template.html の #touch.moon）
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'tide'; },
    paused: function () { return !!(Z && Z.paused); },      // ポーズのメニュー（90_main.js）が読む。2026-12-12
    start: function (fromCheckpoint, talkKey) {
      if (!M) build();
      if (!ART) { art(); var a = mk(W, H), b = mk(W, H); cvLo = a[0]; gLo = a[1]; cvHi = b[0]; gHi = b[1]; }
      if (!ruiImg && window.REBELL_RUI) { ruiImg = new Image(); ruiImg.src = window.REBELL_RUI.img; }
      if (!honImg && window.REBELL_HONOKA) { honImg = new Image(); honImg.src = window.REBELL_HONOKA.img; }
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; keep = null; }
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ(); updTide(); cam(true);
      G.state = 'shoot'; G.stateT = 0;
      var go = function () {
        G.state = 'shoot'; Z.state = 'play'; Z.dusk = 0; Z.duskTo = 0; Z.moonUp = 1; Z.hon.mode = 'sleep'; stageBgm();
        if (!fromCk) Z.phase = 2;
        if (Z.rui.mode === 'hold') { Z.rui.mode = 'leave'; Z.rui.t = 0; Z.rui.pose = null; }
        banner(fromCk && ckpt ? '月の祠から' : '月の満ち欠けで、潮をあやつれ', '#bfe4ff', 140);
      };
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.state = 'ready'; Z.dusk = 1; Z.duskTo = 1; Z.moonUp = 0; Z.moonLow = 1; Z.hon.mode = 'stand'; Z.phase = Z.lv = 1; Z.gates.forEach(function (q) { q.open = q.need === 1 ? 1 : 0; }); updTide(); stageBgm(); R.beginTalk(talkKey, { mid: true, onEnd: go }); } else go();
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) return;
      step();
      if (G.state === 'shoot' && Z.state === 'play') { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () {      // 会話・クリア・ゲームオーバーのあいだ
      if (!Z) return; Z.idleT++; updFx();
      if (Z.shake > 0) Z.shake *= 0.85;
      Z.dusk += clamp(Z.duskTo - Z.dusk, -0.012, 0.012);
      talkScene();
      var sy = updTide();
      updRui(sy, true); calcBeam(sy);
      if (Z.state === 'goal' || Z.state === 'ready') cam(false);
    },
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvLo, 0, 0, W * SCALE, H * SCALE);
      drawHero(F, SCALE);
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false;
      F.drawImage(cvHi, 0, 0, W * SCALE, H * SCALE);
      drawTexts(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, n = Z ? Z.got : 0, mv = Z ? Z.moves : 0, h = Z ? Z.hits : 0, all = M ? M.shards.length : 5;
      var tp = sec <= 480 ? 3 : sec <= 600 ? 2 : sec <= 780 ? 1 : 0, np = n >= all ? 3 : n >= 5 ? 2 : n >= 2 ? 1 : 0, mp = mv <= MV_BEST + 4 ? 3 : mv <= MV_BEST + 12 ? 2 : mv <= MV_BEST + 24 ? 1 : 0;
      var hp = Math.max(0, (h <= 1 ? 3 : h <= 4 ? 2 : h <= 8 ? 1 : 0) - retry), total = tp + np + mp + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['月のかけら', n + ' / ' + all, np], ['月の満ち欠け', mv + ' 回', mp], ['被弾', h + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () { return Z ? { t: Z.t, state: Z.state, x: Math.round(Z.x), y: Math.round(Z.y), who: G.pl.who, phase: Z.phase, lv: Math.round(Z.lv * 100) / 100, ground: Z.ground, swim: Z.swim, wet: Z.wet, moves: Z.moves, hits: Z.hits, got: Z.got, kills: Z.kills, finish: Z.finish, ckpt: ckpt, robots: Z.robots.map(function (e) { return e.dead ? 'x' : e.st; }).join(','), gates: Z.gates.map(function (q) { return Math.round(q.open * 10) / 10; }).join(','), rui: Z.rui.i + ':' + Math.round(Z.rui.a * 10) / 10, crystal: Z.crystal, lit: Z.lit, beamA: Math.round(Z.beamA * 10) / 10, seal: Z.seal.k + (Z.seal.done ? '!' : ''), pum: Z.pum.map(function (p) { return Math.round(p.x / T * 10) / 10 + '/' + Math.round(p.y); }).join(','), mir: Z.mirrors.map(function (m) { return m.s; }).join(''), on: Z.on ? (Z.on.star ? 'star' : Z.on.bridge ? 'bridge' : Z.on.h ? 'pum' : 'raft') : '' } : null; },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: { god: false, hurt: function (n) { if (Z) hurt(n, Z.x - 1); }, z: function () { return Z; }, map: function () { if (!M) build(); return M; }, tp: function (x, y, ph) { if (Z) { Z.x = x; Z.y = y; Z.vx = Z.vy = 0; if (ph !== undefined) { Z.phase = ph; Z.lv = ph; } cam(true); } } }
  };
})();
