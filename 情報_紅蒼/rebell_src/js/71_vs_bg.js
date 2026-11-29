// 第2章 第4話（指宿）の背景。R.VSBg（約束は 71_vshooter.js の頭に書いてある）。
//   指宿の東の海岸を、北（今和泉）から南（長崎鼻）へたどる。画面では、下が北・上が南・右が陸（薩摩半島）・左が鹿児島湾の沖。
//   位置は「w = 下から数えたドット」（0 = スタートの画面の下はし、LEN - 1 = いちばん上）。
//   作り: 背景ぜんぶを「色番号の表」（幅 FW x 長さ LEN）で持ち、毎コマ、見えている所だけを「色番号 → 色」の表で写す。
//         波・波うちぎわ・きらめきは色の入れかえ（パレットサイクル）、夜明け → 日の出 → 朝は色の表の補間で作る。
//         小物（木・家・船など）は、文字の行で描いた小さなドット絵を、決まった規則と固定の乱数で置く。光は画面の左上から、影は右下へ。
//   作る順: 背景を 640 行ずつの帯に分けて作る（上下に 192 行ののりしろ。どの帯も、同じ決まりから同じ絵になる）。
//         build は、はじめの帯だけを作る。のこりは、そのあとの draw で 1 コマに 1 帯ずつ（出撃の前の会話の間に終わる）。
(function () {
  'use strict';
  var R = window.REBELL;
  var FW = 224, FH = 270, LEN = 5600, MID_W = 2708, N = 0, SEED = 7;
  var BAND = 640, MARG = 192, NB = 0, DONE = null, LEFT = 0;      // 帯の行数・のりしろ・帯の数・できた帯・まだの帯の数
  var GI = null;       // できあがった色番号の表（背景ぜんぶ。上の行 = 南）。下 8 けた = 色番号、その上 = 旗（影・朝の長い影・夜の灯り）
  var GK = null;       // できあがった地形の種類の表
  // いま作っている窓（帯 ＋ のりしろ）。y = 窓の中の行、gy = Y0 + y = 背景ぜんぶの中の行、w = WTOP - y
  var Y0 = 0, WH = 0, WN = 0, WTOP = 0, WBOT = 0;
  var IDX = null, KND = null, M = null, HT = null, BH = null, DD = null, NP = null, EL = null, SHV = null, SHJ = 0;      // 窓の表: 色番号・種類・素材・高さ・地面の高さ・岸までの遠さ（3 = 1 ドット）・いちばん近い岸のドット・標高・浅瀬の幅
  var CO = null, CR = null, KA = null, RD = null, RL = null;      // 本土の岸・岬の西がわの岸・開聞岳のすそ野の岸・海ぞいの道・線路（w ごとの x）
  var KNAME = ['sea', 'shallow', 'sand', 'land', 'rock', 'road'];
  var SHF = 0x100, LSF = 0x200, LMF = 0x400;                      // 旗: 影・朝の長い影・夜の灯りに照らされた所
  var TUN0 = 1752, TUN1 = 1908;                                   // 魚見岳のトンネル（道と線路）
  var TM = {}, FLOAT = [], GLOW = [];                             // 作るのにかかった時間・浮いた物の影・灯りの置き場所

  // ---------------------------------------------------------------- 色（色番号ごとに、朝・日の出・夜明けの 3 つの色を持つ）
  var PD = [], PS = [], PN = [];
  function hex(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  // 陸の色の、夜明け（暗い藍の影絵。明るい色ほど、東の空の桃色を拾う）と日の出（金色の光）
  function nightOf(c) {
    var l = (c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2) / 255, m = (c[0] + c[1] + c[2]) / 3;
    return [10 + l * 44 + l * l * 34 + (c[0] - m) * 0.10, 8 + l * 36 + (c[1] - m) * 0.10, 30 + l * 64 + (c[2] - m) * 0.10];
  }
  function riseOf(c) {
    var l = (c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2) / 255;
    return [Math.min(255, c[0] * 0.98 + l * l * 40), Math.min(255, c[1] * 0.86 + l * l * 14), c[2] * 0.66];
  }
  function C(day, night, rise) {
    var i = PD.length, d = hex(day);
    PD.push(d); PN.push(night ? hex(night) : nightOf(d)); PS.push(rise ? hex(rise) : riseOf(d));
    return i;
  }
  function RP(list) { var i0 = PD.length; for (var i = 0; i < list.length; i++) C(list[i]); return i0; }
  function blank(n) { var i0 = PD.length; for (var i = 0; i < n; i++) C('#000000'); return i0; }
  // 海（暗い順）: 波の谷・沖の深い所 … 岸の浅瀬。ST + 0 〜 ST + 7
  var ST = PD.length;
  C('#0c2a5e', '#0a0720', '#1a2456'); C('#103670', '#0e0a2c', '#1f2f68'); C('#154584', '#140f3a', '#27407c'); C('#1c5898', '#1b1549', '#33548e');
  C('#2a70a8', '#251d5a', '#486c9c'); C('#3d8cb2', '#33296c', '#6a8aa4'); C('#5aa8b6', '#45377e', '#90a6a4'); C('#86c2be', '#5c4a92', '#bcbca0');
  var FOAM = C('#dceee8', '#9886c4', '#ffe9c4');
  // 波の光（深さ 4 段ごとに、中くらい・明るい）と、きらめき
  var HB = PD.length;
  C('#1a5090', '#2a1a54', '#4a5088'); C('#22629e', '#33205e', '#5a6090'); C('#3078ae', '#3e2868', '#70749a'); C('#4690b8', '#4c3274', '#8c8ca0');
  var HA = PD.length;
  C('#3a78b4', '#6a3a78', '#b08878'); C('#4888be', '#7c4480', '#c49a78'); C('#5c9cc8', '#8e4e88', '#d8ac7c'); C('#74b0d0', '#a05a90', '#e8bc84');
  var SPK = C('#e6f4fa', '#ffae8c', '#fff2cc');
  // 色の入れかえ用の番号（色は毎コマ cycle が入れる）
  var WV = blank(24);      // 波のすじ（深さ 4 段 x 6 相）
  var SP = blank(24);      // きらめき（深さ 4 段 x 6 相）
  var SFB = blank(15);     // 砂浜の波うちぎわ（3 組 x 岸から 5 段）
  var SFR = blank(9);      // 岩場の波うちぎわ（3 組 x 3 段）
  var SFC = blank(2);      // 港の中の、静かな水ぎわ（2 段）
  // 陸（どれも暗い順）
  var GR = RP(['#2a5a30', '#3a7436', '#4c8c3e', '#66a24c']);                  // 草
  var FO = RP(['#0e2a1e', '#16402a', '#225a32', '#33783a', '#539a48']);       // 照葉樹の森
  var FO2 = RP(['#16361a', '#265024', '#40702c', '#629236', '#84ae48']);      // 森の中の、明るい木
  var PI = RP(['#102a28', '#1a4438', '#2a6046']);                             // 松
  var PA = RP(['#1a4c2c', '#35863a', '#78b84a', '#5c4430']);                  // ヤシ・ソテツ（暗・葉・葉先・幹）
  var SA = RP(['#9a8660', '#b8a274', '#d2be90', '#e2d2a6']);                  // 砂
  var DS = RP(['#38343a', '#4e4a4c', '#666060', '#807870']);                  // 黒っぽい火山の砂
  var RK = RP(['#2c2830', '#48424a', '#686062', '#8a827c', '#a8a094']);       // 岩
  var LV = RP(['#100e16', '#201e28', '#33313b', '#4c4a54']);                  // 溶岩
  var AS = RP(['#34363f', '#454752', '#565864']);                             // アスファルト
  var LN = C('#bcbcb0');                                                      // 道の白線
  var TW = RP(['#6e6a60', '#878276', '#9c968a']);                             // 町の地面
  var PT = RP(['#7a6040', '#967a52', '#b0966a']);                             // 土の道
  var RLC = RP(['#3c322c', '#6a5e52', '#a6a6ae']);                            // 線路（枕木・砂利・レール）
  var CN = RP(['#5c5e68', '#787a82', '#94969a', '#aeb0ae']);                  // コンクリート
  var WD = RP(['#3e2a1e', '#5e4230', '#7e5c3c', '#9c7a50']);                  // 木の板
  var WL = RP(['#827868', '#beb29a', '#d6d0c2']);                             // かべ（影・クリーム・白）
  var WINL = C('#2c3652', '#ffd36a', '#b89a70');                              // 窓（夜明けは灯りがついている）
  var WIND = C('#2c3652', '#16142e');                                         // 窓（暗いまま）
  var LAMP = C('#b4b4b0', '#fff0b4', '#e8d8a8');                              // 街灯・船の灯り
  var BLK = C('#14121c', '#06050e');                                          // まっ暗（トンネルの口など）
  // 屋根（ふち・影の面・光の面・棟）: いぶし瓦・灰・赤茶・青・緑青・黄土
  var RF = [RP(['#1c2030', '#2e3448', '#454e68', '#6a7690']), RP(['#3c3e48', '#5a5c66', '#7c7e88', '#a2a4aa']), RP(['#4a1c14', '#7a3020', '#a44a30', '#cc7450']),
    RP(['#142a5c', '#1e4488', '#2e62b4', '#5a8ed8']), RP(['#143a34', '#1e584c', '#2e7a66', '#58a88a']), RP(['#6a3a14', '#96581e', '#c07c30', '#e0a454'])];
  var NA = RP(['#7c8a2c', '#cfa91e', '#e6c430', '#f5de60']);                  // 菜の花（うねの間の緑・こい黄・黄・光）
  var SO = RP(['#5c4832', '#7c6242', '#987c54']);                             // たがやした土
  var CRP = RP(['#2c6632', '#48883a', '#6ca848']);                            // 畑の緑（そらまめ・オクラ）
  var GH = RP(['#8a96a6', '#c2ccd6', '#eef2f6']);                             // ビニールハウス
  var POOL = RP(['#2a86b4', '#56bcd6', '#a6e6f0']);                           // プール・露天ぶろ
  var SHR = RP(['#64120e', '#a01e16', '#d43628', '#ffd36a']);                 // 神社（ふち・影の面・光の面・金の棟）
  var FLG = RP(['#5a0410', '#a00a1e', '#ffd36a']);                            // 帝国の旗（影・紅・金）
  var PRS = [C('#d43a3a'), C('#3a68d4'), C('#eebc2c'), C('#f2f2ee'), C('#38b474'), C('#e676ac')];      // 日がさ
  var CAR = [C('#c43030'), C('#e6e6e6'), C('#2a4896'), C('#deae20'), C('#2e323a')];                    // 車
  var HUL = RP(['#38404e', '#c6cad2', '#f0f2f4']);                            // 船（ふち・白・光）
  var YEL = C('#f0c020', '#8a7a30');                                          // 黄色いポスト・黄色い列車
  var NC = 0, PDa = null, PSa = null, PNa = null;
  function packPal() {
    NC = PD.length; PDa = new Float32Array(768); PSa = new Float32Array(768); PNa = new Float32Array(768);
    for (var i = 0; i < NC; i++) for (var k = 0; k < 3; k++) { PDa[i * 3 + k] = PD[i][k]; PSa[i * 3 + k] = PS[i][k]; PNa[i * 3 + k] = PN[i][k]; }
  }

  // ---------------------------------------------------------------- 色の表を作る（毎コマ）
  var LUT = new Uint32Array(2048), CUR = new Float32Array(768);
  var ARC = [1, 0.5, 0, 0, 0, 0.5], TWK = [1, 0.3, 0, 0, 0, 0.3];
  function mix(dst, a, b, f) {
    dst *= 3; a *= 3; b *= 3;
    CUR[dst] = CUR[a] + (CUR[b] - CUR[a]) * f; CUR[dst + 1] = CUR[a + 1] + (CUR[b + 1] - CUR[a + 1]) * f; CUR[dst + 2] = CUR[a + 2] + (CUR[b + 2] - CUR[a + 2]) * f;
  }
  function frac(v) { return v - Math.floor(v); }
  // 色の入れかえ: 波のすじ・きらめき・波うちぎわ
  function cycle(t) {
    var s = t / 10, s0 = Math.floor(s), f = s - s0, b, p, k, lv, g, d, ph, pos, st, I;
    for (p = 0; p < 6; p++) {
      k = (((s0 - p) % 6) + 6) % 6;
      lv = ARC[k] + (ARC[(k + 1) % 6] - ARC[k]) * f;
      for (b = 0; b < 4; b++) { if (lv <= 0.5) mix(WV + b * 6 + p, ST + 1 + b, HB + b, lv * 2); else mix(WV + b * 6 + p, HB + b, HA + b, lv * 2 - 1); }
      lv = TWK[k] + (TWK[(k + 1) % 6] - TWK[k]) * f;
      for (b = 0; b < 4; b++) { if (lv <= 0.3) mix(SP + b * 6 + p, ST + 1 + b, HA + b, lv / 0.3); else mix(SP + b * 6 + p, HA + b, SPK, (lv - 0.3) / 0.7); }
    }
    // 砂浜: 白い線が沖から寄せて、岸で広がり、うすれながら引く
    for (g = 0; g < 3; g++) {
      ph = frac(t / 150 + g / 3);
      for (d = 0; d < 5; d++) {
        I = 0;
        if (ph < 0.5) { pos = 4.6 - ph / 0.5 * 4.6; st = 0.5 + ph; I = st * Math.max(0, 1 - Math.abs(d - pos) / 1.1); }
        else if (ph < 0.82) { st = 1 - (ph - 0.5) / 0.32; pos = (1 - st) * 2.6; I = Math.max(d === 0 ? 0.5 + 0.5 * st : d === 1 ? 0.75 * st : 0, 0.4 * st * Math.max(0, 1 - Math.abs(d - pos) / 1.0)); }
        if (d === 0 && I < 0.45) I = 0.45;
        mix(SFB + g * 5 + d, ST + 7, FOAM, I);
      }
      // 岩場: 速く寄せて、白くくだける
      ph = frac(t / 104 + g / 3 + 0.17);
      for (d = 0; d < 3; d++) {
        I = 0;
        if (ph < 0.35) { pos = 2.4 - ph / 0.35 * 2.4; I = Math.max(0, 1 - Math.abs(d - pos) / 1.0); }
        else if (ph < 0.72) { st = 1 - (ph - 0.35) / 0.37; I = d === 0 ? 1 : d === 1 ? 0.85 * st : 0.35 * st; }
        if (d === 0 && I < 0.6) I = 0.6; if (d === 1 && I < 0.12) I = 0.12;
        mix(SFR + g * 3 + d, d < 2 ? ST + 6 : ST + 5, FOAM, I);
      }
    }
    mix(SFC, ST + 6, FOAM, 0.38); mix(SFC + 1, ST + 5, FOAM, 0.06);
  }
  function makeLut(t, day) {
    var i, v, a, b, f, r, g, bl, n3 = NC * 3;
    day = day < 0 ? 0 : day > 1 ? 1 : day;
    if (day < 0.45) { a = PNa; b = PSa; f = day / 0.45; } else { a = PSa; b = PDa; f = (day - 0.45) / 0.55; }
    for (i = 0; i < n3; i++) CUR[i] = a[i] + (b[i] - a[i]) * f;
    cycle(t);
    var sun = day < 0.15 ? 0 : day < 0.45 ? (day - 0.15) / 0.3 : 1;                                          // 日が出ているほど、影がこい
    var lng = day < 0.2 ? 0 : day < 0.45 ? (day - 0.2) / 0.25 : day < 0.95 ? 1 - (day - 0.45) / 0.5 : 0;     // 日の出のころの長い影
    var lamp = day < 0.28 ? 1 : day < 0.55 ? 1 - (day - 0.28) / 0.27 : 0;                                    // 灯り
    var k = 0.3 + 0.7 * sun;
    for (v = 0; v < 8; v++) {
      var mr = 1, mg = 1, mb = 1;
      if (v & 1) { mr *= 1 - 0.42 * k; mg *= 1 - 0.40 * k; mb *= 1 - 0.24 * k; }
      if (v & 2) { mr *= 1 - 0.36 * lng; mg *= 1 - 0.34 * lng; mb *= 1 - 0.18 * lng; }
      var la = (v & 4) ? lamp * 0.72 : 0;
      for (i = 0; i < NC; i++) {
        r = CUR[i * 3] * mr; g = CUR[i * 3 + 1] * mg; bl = CUR[i * 3 + 2] * mb;
        if (la > 0) { r += (PDa[i * 3] * 0.98 + 14 - r) * la; g += (PDa[i * 3 + 1] * 0.80 + 6 - g) * la; bl += (PDa[i * 3 + 2] * 0.52 - bl) * la; }
        LUT[(v << 8) | i] = 0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5);
      }
    }
  }

  // ---------------------------------------------------------------- 乱数とノイズ（どれも seed と場所だけで決まる）
  function hs(x, y) { var h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + SEED) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  var NT = null;      // なめらかなノイズ用の、256x256 の決まった数の表
  function makeNoise() { var r = R.rng(SEED ^ 0x5bd1e995); NT = new Float32Array(65536); for (var i = 0; i < 65536; i++) NT[i] = r(); }
  function vn(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, i0 = (xi & 255) | ((yi & 255) << 8), i1 = (xi & 255) | (((yi + 1) & 255) << 8), j = ((xi + 1) & 255) - (xi & 255);
    var a = NT[i0], b = NT[i0 + j], c = NT[i1], d = NT[i1 + j];
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 粗いノイズ（4 ドットごとに作っておき、間をなめらかにつなぐ）。行は、いる所だけ作る。x と gy で読む
  var LOW = 0, LOH = 0, LO = null, LO2 = null, LOD = null;
  function loRows() {
    for (var j = Y0 >> 2; j <= ((Y0 + WH) >> 2) + 1 && j < LOH; j++) {
      if (LOD[j]) continue; LOD[j] = 1;
      for (var i = 0; i < LOW; i++) {
        LO[j * LOW + i] = vn(i / 9, j / 9) * 0.65 + vn(i / 3.3 + 40, j / 3.3) * 0.35;
        LO2[j * LOW + i] = vn(i / 6 + 91, j / 6 + 17) * 0.7 + vn(i / 2.6 + 140, j / 2.6 + 55) * 0.3;
      }
    }
  }
  function lo(x, gy) {
    var fx = x / 4, fy = gy / 4, xi = fx | 0, yi = fy | 0, a = yi * LOW + xi; fx -= xi; fy -= yi;
    return (LO[a] * (1 - fx) + LO[a + 1] * fx) * (1 - fy) + (LO[a + LOW] * (1 - fx) + LO[a + LOW + 1] * fx) * fy;
  }
  function lo2(x, gy) {
    var fx = x / 4, fy = gy / 4, xi = fx | 0, yi = fy | 0, a = yi * LOW + xi; fx -= xi; fy -= yi;
    return (LO2[a] * (1 - fx) + LO2[a + 1] * fx) * (1 - fy) + (LO2[a + LOW] * (1 - fx) + LO2[a + LOW + 1] * fx) * fy;
  }
  var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];      // 4x4 の決まった模様（色の変わり目のディザ）
  function bayer(x, gy) { return (BAY[(x & 3) | ((gy & 3) << 2)] + 0.5) / 16 - 0.5; }

  // ---------------------------------------------------------------- 素材
  var SEA = 0, SAND = 1, SBAR = 2, DSAND = 3, GRASS = 4, WOODS = 5, ROCK = 6, LAVA = 7, CLIFF = 8, ROAD = 9, PATH = 10, RAIL = 11, CONC = 12, PLANK = 13, TOWN = 14, FIELD = 15, BLD = 16, TETRA = 17, LANE = 18, RIVER = 19;
  var MK = [0, 2, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 5, 5, 3, 3, 3, 4, 5, 1];             // 素材 → 地形の種類
  var SHELF = [0, 11, 34, 12, 8, 6, 6, 5, 5, 5, 5, 5, 4, 4, 6, 6, 5, 4, 5, 5];       // 素材 → その岸の浅瀬の幅
  var SURFK = [0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 2, 3, 3];          // 素材 → 波うちぎわの種類（1 = 砂浜、2 = 岩、3 = 静か）
  function tab(list) { var t = new Uint8Array(32); for (var i = 0; i < list.length; i++) t[list[i]] = 1; return t; }
  var OK_SOFT = tab([GRASS, TOWN, SAND, DSAND, FIELD, WOODS]);                       // 川や小道を通してよい地面
  var OK_LINE = tab([GRASS, TOWN, SAND, DSAND, FIELD, WOODS, RIVER, CONC, LANE, PATH, CLIFF, ROCK]);
  var OK_TREE = tab([GRASS, TOWN, SAND, DSAND, FIELD, WOODS, PATH]);
  var IS_LAND = (function () { var t = new Uint8Array(32); for (var i = 0; i < 32; i++) t[i] = i !== SEA && i !== RIVER ? 1 : 0; return t; })();
  function setM(x, w, m) { x = Math.round(x); var y = WTOP - Math.round(w); if (x >= 0 && x < FW && y >= 0 && y < WH) M[y * FW + x] = m; }
  function getM(x, w) { var y = WTOP - w; return x >= 0 && x < FW && y >= 0 && y < WH ? M[y * FW + x] : 255; }
  function inWin(w0, w1) { return w1 >= WBOT && w0 <= WTOP; }                        // 窓にかかるか
  function fullIn(w0, w1) { return w0 >= WBOT + 24 && w1 <= WTOP - 24; }             // 窓にすっぽり入るか（街区など、まとまりで作る物。24 = 岸の帯が正しく出ている所まで）
  // だ円（jag = ふちのごつごつ）。ok = 塗ってよい素材の表（省くと、どこでも）
  function blob(cx, cw, rx, rw, m, jag, ok) {
    if (!inWin(cw - rw - 3, cw + rw + 3)) return;
    for (var w = Math.floor(cw - rw - 3); w <= cw + rw + 3; w++) for (var x = Math.floor(cx - rx - 3); x <= cx + rx + 3; x++) {
      var dx = (x - cx) / rx, dw = (w - cw) / rw, n = jag ? (vn(x / 2.7 + cx, w / 2.7 + cw) - 0.5) * jag : 0, g = getM(x, w);
      if (dx * dx + dw * dw < 1 + n && g !== 255 && (!ok || ok[g])) setM(x, w, m);
    }
  }
  // 太い線（両はしで太さを変えられる）
  function capsule(x0, w0, x1, w1, r0, r1, m, ok) {
    var rr = Math.max(r0, r1) + 1, vx = x1 - x0, vw = w1 - w0, L2 = vx * vx + vw * vw || 1;
    if (!inWin(Math.min(w0, w1) - rr, Math.max(w0, w1) + rr)) return;
    for (var w = Math.floor(Math.min(w0, w1) - rr); w <= Math.max(w0, w1) + rr; w++) for (var x = Math.floor(Math.min(x0, x1) - rr); x <= Math.max(x0, x1) + rr; x++) {
      var t = ((x - x0) * vx + (w - w0) * vw) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      var dx = x - (x0 + vx * t), dw = w - (w0 + vw * t), r = r0 + (r1 - r0) * t, g = getM(x, w);
      if (dx * dx + dw * dw <= r * r && g !== 255 && (!ok || ok[g])) setM(x, w, m);
    }
  }
  function rect(x0, w0, x1, w1, m, ok) { if (!inWin(w0, w1)) return; for (var w = w0; w <= w1; w++) for (var x = x0; x <= x1; x++) { var g = getM(x, w); if (g !== 255 && (!ok || ok[g])) setM(x, w, m); } }
  // なめらかな線（[w, x] の点をつなぐ）
  function curve(pts, out) {
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)], d = p2[0] - p1[0];
      var m1 = (p2[1] - p0[1]) / ((p2[0] - p0[0]) || 1), m2 = (p3[1] - p1[1]) / ((p3[0] - p1[0]) || 1);
      for (var w = Math.max(0, p1[0]); w <= Math.min(LEN - 1, p2[0]); w++) {
        var t = (w - p1[0]) / d, t2 = t * t, t3 = t2 * t;
        out[w] = (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 * d + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2 * d;
      }
    }
  }
  function along(pts, w) {      // 折れ線の表 [[w, 値], …] を、まっすぐつないで読む
    if (w <= pts[0][0]) return pts[0][1];
    for (var i = 1; i < pts.length; i++) if (w <= pts[i][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (w - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
    return pts[pts.length - 1][1];
  }
  // w ごとに x が決まる線（道・線路）を、太さをつけて塗る
  function strokeW(arr, w0, w1, hw, m, ok) {
    for (var w = Math.max(w0, WBOT); w <= w1 && w <= WTOP; w++) {
      var c = arr[w], ca = arr[Math.min(w1, w + 1)], cb = arr[Math.max(w0, w - 1)]; if (c < 0 || ca < 0 || cb < 0) continue;
      var sl = (ca - cb) / 2, k = Math.sqrt(1 + sl * sl);
      for (var x = Math.round(c - hw * k); x <= Math.round(c + hw * k); x++) { var g = getM(x, w); if (g !== 255 && ok[g]) setM(x, w, m); }
    }
  }

  // ---------------------------------------------------------------- 背景ぜんぶに通じる決まりごと（岸の線・道・線路）
  var ISL = { x: 58, w: 1150, rx: 66, rw: 150, x1: 150, w0: 955, w1: 1345 }, ISR = null;      // 知林ヶ島（ISR = 島のまん中からの遠さ。1 = 岸）
  var HILL = { x: 200, w: 1830, rx: 64, rw: 88 };                                             // 魚見岳
  var LANES = [];                                                                             // 横の小道（[x0, w0, x1, w1]）
  var CAPE_PATH = [[4364, 160], [4420, 152], [4520, 146], [4640, 139], [4740, 135], [4840, 131], [4912, 129]];      // 長崎鼻の小道（[w, x]）
  function capeX(w) { return along(CAPE_PATH, w); }
  function islandIn(x, w) {
    var dx = (x - ISL.x) / ISL.rx, dw = (w - ISL.w) / ISL.rw, th = Math.atan2(dw, dx);
    var r = 1 + 0.09 * Math.cos(th - 0.6) + 0.07 * Math.cos(2 * th + 1.1) + 0.05 * Math.cos(3 * th + 2.0) + 0.03 * Math.cos(5 * th + 0.7) + (vn(x / 8 + 3, w / 8) - 0.5) * 0.10;
    return Math.sqrt(dx * dx + dw * dw) / r;
  }
  function islandR(x, w) { return x >= 0 && x < ISL.x1 && w >= ISL.w0 && w < ISL.w1 ? ISR[(w - ISL.w0) * ISL.x1 + x] : 9; }
  function barX(w) { var s = (w - 1300) / 400; return 100 + 75 * s + 14 * Math.sin(Math.PI * 2 * s); }      // 砂州のまん中（ゆるい S 字）
  function plan() {
    var w;
    CO = new Float32Array(LEN); CR = new Float32Array(LEN); KA = new Float32Array(LEN); RD = new Float32Array(LEN); RL = new Float32Array(LEN);
    for (w = 0; w < LEN; w++) { CO[w] = 999; CR[w] = 999; KA[w] = 999; RD[w] = RL[w] = -1; }
    curve([[0, 199], [70, 199], [140, 196], [200, 188], [245, 178], [290, 168], [340, 160], [400, 152], [452, 145], [500, 150], [560, 160], [640, 163], [720, 158], [800, 163], [880, 172],
      [960, 180], [1060, 185], [1200, 186], [1350, 186], [1500, 184], [1600, 181], [1660, 177], [1700, 172], [1735, 171], [1770, 160], [1800, 151], [1840, 147], [1880, 150], [1915, 156],
      [1945, 160], [1960, 160], [2290, 160], [2305, 160], [2345, 152], [2400, 146], [2480, 140], [2560, 136], [2700, 134], [2850, 134], [2980, 137], [3050, 141], [3110, 136], [3170, 134],
      [3230, 138], [3262, 140], [3492, 140], [3560, 134], [3650, 130], [3800, 128], [3950, 132], [4100, 128], [4200, 120], [4300, 110], [4400, 104], [4520, 102], [4650, 105], [4780, 110],
      [4880, 117], [4950, 122], [4990, 126], [5006, 129]], CO);
    curve([[4322, 232], [4360, 215], [4420, 196], [4500, 180], [4600, 166], [4700, 156], [4800, 148], [4880, 142], [4940, 137], [4985, 132], [5006, 129]], CR);
    curve([[4640, 232], [4700, 216], [4780, 206], [4900, 198], [5050, 193], [5200, 197], [5330, 205], [5450, 207], [5599, 205]], KA);
    var AMP = [[0, 0.4], [150, 0.4], [260, 1], [420, 1], [440, 1.6], [520, 1.6], [560, 1], [1680, 1], [1700, 0.6], [1740, 0.6], [1760, 1.5], [1920, 1.5], [1945, 0], [2305, 0], [2330, 0.7],
      [3030, 0.7], [3050, 1.3], [3240, 1.3], [3262, 0.5], [3492, 0.5], [3520, 1.4], [4300, 1.4], [5006, 1.5]];
    for (w = 0; w < LEN; w++) {
      var a = along(AMP, w);
      if (CO[w] < 900) CO[w] += ((vn(w / 31, 3.7) - 0.5) * 6 + (vn(w / 9, 9.1) - 0.5) * 2.4) * a;
      if (CR[w] < 900) CR[w] += ((vn(w / 27, 13.7) - 0.5) * 6 + (vn(w / 8, 19.1) - 0.5) * 2.4) * 1.4;
      if (KA[w] < 900) { KA[w] += (vn(w / 29, 23.7) - 0.5) * 5 + (vn(w / 8, 29.1) - 0.5) * 2; if (w >= 5300 && KA[w] < 202) KA[w] = 202; }
    }
    // 海ぞいの道（国道）と、JR 指宿枕崎線
    curve([[0, 217], [100, 216], [170, 212], [245, 197], [290, 187], [340, 179], [400, 171], [452, 166], [500, 168], [560, 177], [640, 181], [720, 176], [800, 181], [880, 190], [960, 198], [1060, 203],
      [1200, 204], [1500, 203], [1650, 200], [1720, 199], [1752, 207], [1830, 209], [1908, 207], [1930, 194], [1955, 179], [1975, 176], [2290, 176], [2320, 172], [2345, 169], [2400, 166], [2480, 163],
      [2560, 160], [2700, 158], [2850, 158], [2980, 160], [3050, 163], [3110, 160], [3170, 161], [3210, 170], [3240, 194], [3262, 228]], RD);
    curve([[3512, 228], [3545, 200], [3575, 172], [3610, 154], [3650, 148], [3800, 146], [3950, 150], [4100, 146], [4200, 142], [4300, 138], [4372, 152]], RD);
    curve([[205, 228], [245, 212], [290, 200], [340, 191], [400, 183], [452, 178], [500, 180], [560, 189], [640, 193], [720, 188], [800, 193], [880, 202], [960, 210], [1060, 215], [1200, 216], [1500, 215],
      [1740, 214], [1925, 214], [2300, 213], [2700, 214], [3000, 215], [3200, 214], [3420, 214], [3480, 208], [3540, 196], [3600, 187], [3640, 185], [4080, 185], [4140, 190], [4200, 202], [4250, 218], [4272, 230]], RL);
    LANES = [[181, 322, 226, 318], [168, 432, 226, 440], [178, 566, 226, 560], [178, 684, 226, 690], [186, 852, 226, 848], [200, 1004, 226, 1008], [205, 1160, 226, 1156], [205, 1320, 226, 1326], [204, 1470, 226, 1466], [201, 1612, 226, 1618],
      [177, 2012, 226, 2020], [177, 2086, 226, 2080], [177, 2166, 226, 2174], [177, 2242, 226, 2236], [166, 2418, 226, 2428], [163, 2502, 226, 2494], [160, 2586, 226, 2598], [159, 2672, 226, 2666], [158, 2756, 226, 2764],
      [158, 2842, 226, 2834], [160, 2926, 226, 2936], [162, 3012, 226, 3006], [160, 3092, 226, 3100], [161, 3160, 226, 3154]];
    LOW = (FW >> 2) + 2; LOH = (LEN >> 2) + 3; LO = new Float32Array(LOW * LOH); LO2 = new Float32Array(LOW * LOH); LOD = new Uint8Array(LOH);
    ISR = null;
  }

  // ---------------------------------------------------------------- 地形の骨組み（海岸線・島・砂州・港・岬）
  function shape() {
    var w, x, y, p;
    for (y = 0; y < WH; y++) {
      w = WTOP - y; p = y * FW;
      var xa = Math.ceil(CO[w]), xb = Math.ceil(CR[w]), xc = Math.ceil(KA[w]);
      for (x = xa < 0 ? 0 : xa; x < xb && x < FW; x++) M[p + x] = GRASS;
      for (x = xc < 0 ? 0 : xc; x < FW; x++) M[p + x] = GRASS;
    }
    // 山川港: 岸が右へ丸くえぐれる（火口の入り江）
    for (w = Math.max(3264, WBOT); w <= 3490 && w <= WTOP; w++) {
      var u = Math.abs(w - 3377) / 113, bx = 140 + 56 * Math.pow(1 - Math.pow(u, 2.5), 0.4) + (vn(w / 14, 41) - 0.5) * 3;
      for (x = Math.floor(CO[w]) - 3; x < bx; x++) setM(x, w, SEA);
    }
    capsule(147, 3498, 131, 3438, 12, 5, GRASS);      // 入り江の南の口（火口のふちの岬）
    // 知林ヶ島と小島
    if (inWin(ISL.w0, ISL.w1)) {
      if (!ISR) {
        ISR = new Float32Array(ISL.x1 * (ISL.w1 - ISL.w0));
        for (w = ISL.w0; w < ISL.w1; w++) for (x = 0; x < ISL.x1; x++) { var qx = (x - ISL.x) / ISL.rx, qw = (w - ISL.w) / ISL.rw; ISR[(w - ISL.w0) * ISL.x1 + x] = qx * qx + qw * qw > 1.7 ? 9 : islandIn(x, w); }
      }
      for (w = Math.max(ISL.w0, WBOT); w < ISL.w1 && w <= WTOP; w++) for (x = 0; x < ISL.x1; x++) if (ISR[(w - ISL.w0) * ISL.x1 + x] < 1) setM(x, w, WOODS);
    }
    blob(110, 1392, 11, 10, WOODS, 0.5);
    // 砂州（干潮のときだけ現れる砂の道）
    for (w = Math.max(1286, WBOT); w <= 1712 && w <= WTOP; w++) {
      var cx = barX(w), hw = 7 + 1.6 * Math.sin(w / 37) + (vn(w / 13, 77) - 0.5) * 2.2;
      if (w < 1300) hw *= (w - 1284) / 16; if (w > 1700) hw *= 1.4;
      for (x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) if (getM(x, w) === SEA) setM(x, w, SBAR);
    }
    // スタートの漁港: 防波堤（外がわに消波ブロック）と桟橋
    capsule(148, 238, 148, 124, 2, 2, TETRA); capsule(186, 240.5, 150, 240.5, 2, 2, TETRA);
    capsule(186, 236, 152, 236, 2.6, 2.6, CONC); capsule(152, 236, 152, 122, 2.6, 2.6, CONC);
    rect(150, 92, FW - 1, 100, PLANK);
    // 指宿港: 2 本の防波堤（口は左 = 東に開く）
    capsule(95, 1962, 95, 2098, 2.4, 2.4, TETRA); capsule(160, 1959, 97, 1959, 2.4, 2.4, TETRA);
    capsule(107, 2294, 107, 2168, 2.4, 2.4, TETRA); capsule(160, 2297, 109, 2297, 2.4, 2.4, TETRA);
    capsule(162, 1964, 100, 1964, 3, 3, CONC); capsule(100, 1964, 100, 2098, 3, 3, CONC);
    capsule(162, 2292, 112, 2292, 3, 3, CONC); capsule(112, 2292, 112, 2168, 3, 3, CONC);
    // 山川港の北の口の防波堤
    capsule(138, 3290, 124, 3346, 2, 2, TETRA); capsule(142, 3290, 128, 3346, 2.6, 2.6, CONC);
    // 沖の岩
    var RX = [[128, 470, 5, 4], [118, 492, 3, 3], [135, 446, 4, 3], [108, 463, 2.5, 2], [141, 1800, 4, 3], [137, 1848, 3, 3], [18, 985, 5, 4], [36, 972, 3, 2.5], [128, 1218, 3.5, 3], [124, 3122, 4, 3], [117, 3098, 2.5, 2],
      [120, 3640, 3, 3], [116, 3905, 4, 3], [112, 4150, 3, 2.5]];
    for (p = 0; p < RX.length; p++) blob(RX[p][0], RX[p][1], RX[p][2], RX[p][3], ROCK, 0.6);
    var LX = [[120, 5022, 5, 4], [134, 5031, 3, 3], [112, 4984, 3, 2.5], [141, 5010, 3.5, 3], [127, 5048, 2.5, 2], [96, 4420, 3, 3], [94, 4560, 4, 3], [98, 4700, 3, 2.5], [170, 4760, 3, 3], [186, 4600, 4, 3], [158, 4900, 3, 2.5], [104, 4850, 3, 3]];
    for (p = 0; p < LX.length; p++) blob(LX[p][0], LX[p][1], LX[p][2], LX[p][3], LAVA, 0.7);
  }

  // 遠さの表（3 = となり、4 = ななめ）: 陸のドットには「水までの遠さ」、水のドットには「陸までの遠さ」が入る。NP = そのいちばん近い相手のドット
  function dist() {
    var x, y, p, q, v, s, c, k, BIG = 60000, W = FW;
    for (y = 0; y < WH; y++) for (x = 0, p = y * W; x < W; x++, p++) {
      k = M[p] === SEA; v = BIG; s = p;
      if (x > 0) { q = p - 1; if ((M[q] === SEA) !== k) { v = 3; s = q; } else { c = DD[q] + 3; if (c < v) { v = c; s = NP[q]; } } }
      if (y > 0) {
        q = p - W; if ((M[q] === SEA) !== k) { if (3 < v) { v = 3; s = q; } } else { c = DD[q] + 3; if (c < v) { v = c; s = NP[q]; } }
        if (x > 0) { q = p - W - 1; if ((M[q] === SEA) !== k) { if (4 < v) { v = 4; s = q; } } else { c = DD[q] + 4; if (c < v) { v = c; s = NP[q]; } } }
        if (x < W - 1) { q = p - W + 1; if ((M[q] === SEA) !== k) { if (4 < v) { v = 4; s = q; } } else { c = DD[q] + 4; if (c < v) { v = c; s = NP[q]; } } }
      }
      DD[p] = v; NP[p] = s;
    }
    for (y = WH - 1; y >= 0; y--) for (x = W - 1, p = y * W + W - 1; x >= 0; x--, p--) {
      k = M[p] === SEA; v = DD[p]; s = NP[p]; if (v <= 3) continue;
      if (x < W - 1) { q = p + 1; if ((M[q] === SEA) !== k) { v = 3; s = q; } else { c = DD[q] + 3; if (c < v) { v = c; s = NP[q]; } } }
      if (y < WH - 1) {
        q = p + W; if ((M[q] === SEA) !== k) { if (3 < v) { v = 3; s = q; } } else { c = DD[q] + 3; if (c < v) { v = c; s = NP[q]; } }
        if (x < W - 1) { q = p + W + 1; if ((M[q] === SEA) !== k) { if (4 < v) { v = 4; s = q; } } else { c = DD[q] + 4; if (c < v) { v = c; s = NP[q]; } } }
        if (x > 0) { q = p + W - 1; if ((M[q] === SEA) !== k) { if (4 < v) { v = 4; s = q; } } else { c = DD[q] + 4; if (c < v) { v = c; s = NP[q]; } } }
      }
      DD[p] = v; NP[p] = s;
    }
  }

  // ---------------------------------------------------------------- 岸の帯（砂浜・岩・崖・岸壁）と、区間ごとの地面
  // 本土の岸の種類: [ここから（w）, 素材, 幅, そのうしろの素材, そのうしろの幅]
  var SHORE = [[0, SAND, 9, 0, 0], [98, CONC, 7, 0, 0], [240, SAND, 9, 0, 0], [424, ROCK, 5, 0, 0], [520, SAND, 9, 0, 0], [1690, SAND, 13, 0, 0], [1745, CLIFF, 9, 0, 0], [1914, CONC, 10, 0, 0], [2312, SAND, 6, 0, 0],
    [2470, DSAND, 15, 0, 0], [3022, ROCK, 5, 0, 0], [3255, CONC, 7, 0, 0], [3440, CLIFF, 6, 0, 0], [3560, DSAND, 6, CLIFF, 5], [3720, CLIFF, 6, 0, 0], [4300, LAVA, 7, 0, 0]];
  function shoreAt(w) { var s = 0; while (s < SHORE.length - 1 && SHORE[s + 1][0] <= w) s++; return SHORE[s]; }
  function shoreBands() {
    var x, y, gy, w, p, d, jag, q, sw;
    for (y = 0; y < WH; y++) {
      w = WTOP - y; gy = Y0 + y;
      var S = shoreAt(w), soft = S[1] === SAND || S[1] === DSAND || S[1] === CONC;
      sw = S[2] + (S[1] === CONC ? 0 : (vn(w / 17, 51) - 0.5) * 4);
      for (x = 0; x < FW; x++) {
        p = y * FW + x; if (M[p] !== GRASS && M[p] !== WOODS) continue;
        d = DD[p] / 3; jag = d < 16 ? (hs(x >> 1, gy >> 1) - 0.5) * 3 : 0;
        if (M[p] === WOODS) {      // 島: 岩の岸。右上（砂州のつけ根）だけ、小さな浜
          if (d > 16) continue;
          if (w > 1345) { if (d < 3 + jag) M[p] = ROCK; continue; }
          var th = Math.atan2(w - ISL.w, x - ISL.x), near = Math.abs(th - 1.27);
          if (near < 0.42) { if (d < 11 * (1 - near / 0.42) + 3) M[p] = SAND; else if (d < 14 + jag) M[p] = GRASS; }
          else if (d < 5.5 + jag) M[p] = ROCK;
          continue;
        }
        if (x >= KA[w] - 1 && w > 4600) { M[p] = d < 4.5 + jag ? ROCK : WOODS; continue; }
        if (soft) { if (d < sw) { M[p] = S[1]; continue; } }
        else if (d < S[2] + jag) { M[p] = S[1]; continue; }
        if (S[3] && d < S[2] + S[4] + jag) { M[p] = S[3]; continue; }
        // 区間ごとの地面
        if (w > 1738 && w < 1922) { q = (x - HILL.x) / HILL.rx; d = (w - HILL.w) / HILL.rw; if (q * q + d * d < 1 + (vn(x / 7, w / 7) - 0.5) * 0.14) { M[p] = WOODS; continue; } }
        if (w >= 1908 && w < 3252) M[p] = TOWN;
        else if (w > 3436 && w < 3545) { q = (x - 140) / 36; d = (w - 3490) / 53; if (q * q + d * d < 1 + (vn(x / 7, w / 7) - 0.5) * 0.2) M[p] = WOODS; }
      }
    }
  }

  // ---------------------------------------------------------------- 道・線路・川
  function lines() {
    var i;
    // 二反田川（指宿港の南）
    capsule(226, 2339, 196, 2334, 4.6, 4.6, CONC, OK_SOFT); capsule(196, 2334, 172, 2329, 4.6, 5, CONC, OK_SOFT); capsule(172, 2329, 150, 2326, 5, 6.5, CONC, OK_SOFT);
    capsule(226, 2339, 196, 2334, 3.1, 3.1, RIVER, IS_LAND); capsule(196, 2334, 172, 2329, 3.1, 3.5, RIVER, IS_LAND); capsule(172, 2329, 150, 2326, 3.5, 5, RIVER, IS_LAND);
    // 線路 → 小道 → 国道の順に塗る（踏切では、道の上にレールだけを描く）
    strokeW(RL, 0, TUN0, 2, RAIL, OK_LINE); strokeW(RL, TUN1, LEN - 1, 2, RAIL, OK_LINE);
    for (i = 0; i < LANES.length; i++) { var L = LANES[i], mx = (L[0] + L[2]) / 2 + (hs(i, 801) - 0.5) * 12, mw = (L[1] + L[3]) / 2 + (hs(i, 802) - 0.5) * 7; capsule(L[0], L[1], mx, mw, 1.3, 1.3, LANE, OK_LINE); capsule(mx, mw, L[2], L[3], 1.3, 1.3, LANE, OK_LINE); }
    strokeW(RD, 0, TUN0, 2.3, ROAD, OK_LINE); strokeW(RD, TUN1, 3262, 2.3, ROAD, OK_LINE); strokeW(RD, 3512, 4372, 2.3, ROAD, OK_LINE);
    // 長崎鼻: 駐車場と、神社・灯台への小道
    rect(153, 4330, 178, 4364, ROAD, OK_SOFT);
    for (i = 0; i < CAPE_PATH.length - 1; i++) capsule(CAPE_PATH[i][1], CAPE_PATH[i][0], CAPE_PATH[i + 1][1], CAPE_PATH[i + 1][0], 1.4, 1.4, PATH, OK_SOFT);
    // 西大山駅のホーム
    rect(188, 3990, 190, 4010, CONC, OK_SOFT);
  }
  // 線路の模様（砂利・枕木・2 本のレール）と、国道のまん中の白い点線。道と重なる所（踏切）は、レールだけ
  function drawLines() {
    var w, x, x0, y, dx, p, m, on;
    for (y = 0; y < WH; y++) {
      w = WTOP - y;
      if (RD[w] >= 0 && !(w > TUN0 && w < TUN1) && w % 7 < 3) { x = Math.round(RD[w]); if (x >= 0 && x < FW && M[y * FW + x] === ROAD) IDX[y * FW + x] = LN; }
      if (RL[w] < 0 || (w > TUN0 && w < TUN1)) continue;
      x0 = Math.round(RL[w]);
      for (dx = -2; dx <= 2; dx++) {
        x = x0 + dx; if (x < 0 || x >= FW) continue;
        p = y * FW + x; m = M[p]; on = m === ROAD || m === LANE; if (m !== RAIL && !on) continue;
        if (dx === -1 || dx === 1) IDX[p] = RLC + 2; else if (!on) IDX[p] = (w & 1) ? RLC : RLC + 1;
      }
    }
  }

  // ---------------------------------------------------------------- 標高（丘・台地・崖）。森の明るさと、影の高さに使う
  function elevAll() {
    var x, y, w, p, e, r, th, q, d, m, b0;
    for (y = 0; y < WH; y++) {
      w = WTOP - y;
      var plat = w > 3440 && w < 4310 ? Math.min(1, (w - 3440) / 60, (4310 - w) / 60) * 15 : 0, S = shoreAt(w);
      b0 = S[3] ? S[2] : 0;
      for (x = 0; x < FW; x++) {
        p = y * FW + x; m = M[p]; if (m === SEA || m === RIVER || m === SBAR || m === SAND || m === DSAND || m === PLANK || m === TETRA) continue;
        e = 0; d = DD[p] / 3;
        if (x < ISL.x1 && w >= ISL.w0 && w < ISL.w1) {      // 知林ヶ島: まん中が高い。尾根が 5 本
          r = islandR(x, w);
          if (r < 1) { th = Math.atan2(w - ISL.w, x - ISL.x); q = (x - 38) * (x - 38) + (w - 1085) * (w - 1085); e = 30 * (1 - Math.pow(r, 1.8)) + 9 * Math.exp(-q / 900) + 3.2 * Math.cos(5 * th + 1.3) * Math.sin(Math.PI * r); }
        } else if (x >= KA[w] - 1 && w > 4600) {      // 開聞岳のすそ野: 山のいただき（画面の右の外）から、尾根のひだが広がる
          th = Math.atan2(w - 5480, x - 420);
          e = (x - KA[w]) * 0.55 + 4 + 5 * Math.cos(36 * th + 3 * vn(x / 40, w / 40));
        } else if (x >= CO[w] - 2) {
          if (w > 1738 && w < 1922) { q = (x - HILL.x) / HILL.rx; r = (w - HILL.w) / HILL.rw; r = q * q + r * r; if (r < 1) { th = Math.atan2(w - HILL.w, x - HILL.x); e = 36 * Math.pow(1 - r, 0.8) + 3 * Math.cos(6 * th + 0.5) * r; } }
          else if (plat > 0) {
            e = plat;
            if (w < 3545) { q = (x - 140) / 36; r = (w - 3490) / 53; r = q * q + r * r; if (r < 1) e = Math.max(e, 20 * (1 - r) + 6); }
          }
          d -= b0;
        }
        if (m === CONC) e = 6; else if (m === ROCK || m === LAVA) e = Math.max(e * Math.min(1, d / 5), 3); else e *= d < 0 ? 0 : d < 5 ? d / 5 : 1;
        EL[p] = e; BH[p] = (e / 3 + 0.5) | 0;
      }
    }
  }

  // ---------------------------------------------------------------- 海を塗る
  function blurGrid(a, gw, gh, r) {      // 箱ぼかし（横 → 縦）
    var x, y, p, s, t = new Float32Array(Math.max(gw, gh)), n = 2 * r + 1;
    for (y = 0; y < gh; y++) {
      p = y * gw; s = 0;
      for (x = -r; x <= r; x++) s += a[p + (x < 0 ? 0 : x >= gw ? gw - 1 : x)];
      for (x = 0; x < gw; x++) { t[x] = s / n; s += a[p + (x + r + 1 < gw ? x + r + 1 : gw - 1)] - a[p + (x - r > 0 ? x - r : 0)]; }
      for (x = 0; x < gw; x++) a[p + x] = t[x];
    }
    for (x = 0; x < gw; x++) {
      s = 0;
      for (y = -r; y <= r; y++) s += a[(y < 0 ? 0 : y >= gh ? gh - 1 : y) * gw + x];
      for (y = 0; y < gh; y++) { t[y] = s / n; s += a[(y + r + 1 < gh ? y + r + 1 : gh - 1) * gw + x] - a[(y - r > 0 ? y - r : 0) * gw + x]; }
      for (y = 0; y < gh; y++) a[y * gw + x] = t[y];
    }
  }
  // 浅瀬の幅（いちばん近い岸の素材で決まる。4 ドットごとの粗い表にして、ぼかす。砂州のまわりは広く、岩場や岸壁はせまい）。表の行は、背景ぜんぶの 4 行ごと（SHJ = 窓のはじめの行）
  function makeShelf() {
    var i, j, p, k, y, gh = (WH >> 2) + 3, wt = new Float32Array(LOW * gh);
    SHJ = Y0 >> 2; SHV = new Float32Array(LOW * gh);
    for (j = 0; j < gh; j++) for (i = 0; i < LOW; i++) {
      y = (SHJ + j) * 4 - Y0; y = y < 0 ? 0 : y >= WH ? WH - 1 : y;
      p = y * FW + Math.min(FW - 1, i * 4); k = j * LOW + i;
      if (M[p] === SEA) { SHV[k] = SHELF[M[NP[p]]]; wt[k] = 1; }
    }
    blurGrid(SHV, LOW, gh, 2); blurGrid(wt, LOW, gh, 2); blurGrid(SHV, LOW, gh, 1); blurGrid(wt, LOW, gh, 1);
    for (k = 0; k < LOW * gh; k++) SHV[k] = wt[k] > 0.001 ? SHV[k] / wt[k] : 8;
  }
  // 波のすじの形（上の行から順に光る）
  var WAVES = [['..11..', '11..11'], ['...111...', '.11...11.', '1.......1'], ['111'], ['.111.', '1...1'], ['1111'], ['..1111..', '11....11'], ['.11.', '1..1'], ['11111']];
  function paintSea() {
    var x, y, gy, p, w, d, sh, tc, tone, e, n, sk, d0, g, deep, fx, fy, xi, yi, a, i, j, k, v, b, ph;
    makeShelf();
    for (y = 0; y < WH; y++) {
      w = WTOP - y; gy = Y0 + y; deep = w > 5060 ? 1.7 : w > 4960 ? 1 + (w - 4960) / 100 * 0.7 : 1;
      for (x = 0; x < FW; x++) {
        p = y * FW + x; if (M[p] !== SEA) continue;
        d = DD[p] / 3; n = lo(x, gy);
        fx = x / 4; fy = gy / 4 - SHJ; xi = fx | 0; yi = fy | 0; a = yi * LOW + xi; fx -= xi; fy -= yi;
        sh = ((SHV[a] * (1 - fx) + SHV[a + 1] * fx) * (1 - fy) + (SHV[a + LOW] * (1 - fx) + SHV[a + LOW + 1] * fx) * fy) * (0.75 + 0.5 * n);
        if (d < sh) { tc = 7.9 - 2.9 * d / sh; if (tc > 6.99) tc = 6.99; KND[p] = 1; }
        else {
          e = (d - sh + (n - 0.5) * Math.min(16, d * 0.5)) * deep; if (e < 0) e = 0;
          tc = e < 9 ? 4.99 - e / 9 : e < 24 ? 3.99 - (e - 9) / 15 : e < 50 ? 2.99 - (e - 24) / 26 : 1.99 - (e - 50) / 40;
          KND[p] = 0;
        }
        tone = Math.floor(tc + bayer(x, gy) * 0.5); tone = tone < 1 ? 1 : tone > 6 ? 6 : tone;
        IDX[p] = ST + tone;
        // 波うちぎわ
        if (DD[p] < 21) {
          sk = SURFK[M[NP[p]]]; d0 = ((DD[p] - 3) / 3) | 0;
          if (sk === 1 && d0 < 3 + ((n * 3.4) | 0)) { g = (lo2(x, gy) * 5.99) | 0; IDX[p] = SFB + (g % 3) * 5 + (d0 > 4 ? 4 : d0); KND[p] = 1; }
          else if (sk === 2 && d0 < 3) { g = (lo2(x, gy) * 5.99) | 0; IDX[p] = SFR + (g % 3) * 3 + d0; KND[p] = 1; }
          else if (sk === 3 && d0 < 2) { IDX[p] = SFC + d0; }
        }
      }
    }
    // 沖の波のすじ（14x9 のます目に 1 つ、位置をずらして。色の入れかえで、上から下へ光が走る）と、きらめき
    for (j = (Y0 / 9) | 0; j <= ((Y0 + WH) / 9) | 0; j++) for (i = 0; i < FW / 14; i++) {
      v = hs(i + 4000, j); if (v > 0.62) continue;
      var S = WAVES[(hs(i, j + 4000) * WAVES.length) | 0], x0 = i * 14 + ((hs(i + 4100, j) * 7) | 0), y0 = j * 9 + ((hs(i, j + 4100) * 6) | 0) - Y0, under = hs(i + 4200, j) < 0.55;
      ph = (hs(i + 4300, j) * 6) | 0;
      for (k = 0; k < S.length; k++) for (a = 0; a < S[k].length; a++) {
        if (S[k].charAt(a) !== '1') continue;
        x = x0 + a; y = y0 + k; if (x >= FW || y < 0 || y >= WH - 1) continue;
        p = y * FW + x; b = IDX[p] - ST - 1; if (b < 0 || b > 3) continue;
        IDX[p] = WV + b * 6 + (ph + k) % 6;
        if (under) { b = IDX[p + FW] - ST; if (b >= 1 && b <= 4) IDX[p + FW] = ST + b - 1; }
      }
    }
    for (j = (Y0 / 11) | 0; j <= ((Y0 + WH) / 11) | 0; j++) for (i = 0; i < FW / 11; i++) {
      v = hs(i + 5000, j); if (v > 0.5) continue;
      x = i * 11 + ((hs(i + 5100, j) * 11) | 0); y = j * 11 + ((hs(i, j + 5100) * 11) | 0) - Y0; if (x >= FW - 1 || y < 0 || y >= WH) continue;
      p = y * FW + x; b = IDX[p] - ST - 1; if (b < 0 || b > 3) continue;
      ph = (hs(i + 5200, j) * 6) | 0; IDX[p] = SP + b * 6 + ph;
      if (v < 0.2) { b = IDX[p + 1] - ST - 1; if (b >= 0 && b <= 3) IDX[p + 1] = SP + b * 6 + (ph + 1) % 6; }
    }
  }

  // ---------------------------------------------------------------- 陸を塗る（素材ごとの模様）
  // 岩のかたまり（ます目ごとに少しずらした中心。いちばん近い中心の、左上が光・右下が影・となりとの間がすきま）。戻り: 0 = すきま、1 = 影、2 = 地、3 = 光
  function boulder(x, y, cs) {
    var gx = Math.floor(x / cs), gy = Math.floor(y / cs), best = 1e9, second = 1e9, bx = 0, by = 0, i, j, cx, cy, d;
    for (j = -1; j <= 1; j++) for (i = -1; i <= 1; i++) {
      cx = (gx + i + 0.5 + (hs(gx + i, gy + j + 500) - 0.5) * 0.8) * cs; cy = (gy + j + 0.5 + (hs(gx + i + 300, gy + j) - 0.5) * 0.8) * cs;
      d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d < best) { second = best; best = d; bx = x - cx; by = y - cy; } else if (d < second) second = d;
    }
    if (Math.sqrt(second) - Math.sqrt(best) < 0.9) return 0;
    d = bx + by;
    return d < -cs * 0.3 ? 3 : d > cs * 0.3 ? 1 : 2;
  }
  function sandTex(x, gy, p, rp, bar) {
    var d = DD[p] / 3, c = 2, n, t;
    if (d < 2.6) c = 1;
    else if (d < 3.7) c = ((x + gy) & 1) ? 1 : 2;
    else {
      n = lo2(x, gy);
      if (bar) {
        c = d > 4.2 ? 3 : 2;
        if (frac((d + n * 5) / 3.3) < 0.3 && hs(x >> 2, (gy >> 2) + 77) > 0.22) c--;      // 砂のうね（岸に沿ったすじ）
      } else {
        if (d > 5.5 && n + bayer(x, gy) * 0.2 > 0.6) c = 3;
        t = d + (lo(x, gy) - 0.5) * 3;
        if (t > 5 && t < 5.9 && hs(x >> 1, gy + 31) < 0.5) c = 1;                          // 波が運んだ、もくずの線
      }
      if (hs(x + 11, gy) < 0.007) c = 0;
    }
    return rp + c;
  }
  function grassTex(x, gy) {
    var c = lo2(x, gy) + bayer(x, gy) * 0.16 > 0.6 ? 3 : 2;
    var cx = (x / 6) | 0, cy = (gy / 5) | 0, h = hs(cx + 900, cy), k = hs(cx, cy + 900);
    if (k < 0.5) {      // 草のかたまり（6x5 のます目に 1 つ、位置をずらして）
      var lx = x - cx * 6 - ((h * 4) | 0), ly = gy - cy * 5 - ((frac(h * 31) * 3) | 0);
      if (k < 0.24) { if (ly === 1 && (lx === 0 || lx === 1)) c -= 1; else if (ly === 0 && lx === 1) c = 3; }
      else if (k < 0.4) { if (ly === 0 && lx === 0) c -= 1; }
      else if ((ly === 0 && (lx === 0 || lx === 2)) || (ly === 1 && lx === 1)) c -= 1;
    }
    return GR + c;
  }
  function roadish(m) { return m === ROAD || m === LANE || m === RAIL; }
  function paintLand() {
    var x, y, gy, p, m, c, b, lit, up, dn, lf, rt;
    for (y = 0; y < WH; y++) for (x = 0, gy = Y0 + y; x < FW; x++) {
      p = y * FW + x; m = M[p]; if (m === SEA) continue;
      KND[p] = MK[m]; HT[p] = BH[p];
      up = y > 0 ? M[p - FW] : m; dn = y < WH - 1 ? M[p + FW] : m; lf = x > 0 ? M[p - 1] : m; rt = x < FW - 1 ? M[p + 1] : m;
      switch (m) {
        case SAND: c = sandTex(x, gy, p, SA, false); break;
        case SBAR: c = sandTex(x, gy, p, SA, true); break;
        case DSAND: c = sandTex(x, gy, p, DS, false); break;
        case GRASS: case FIELD: c = grassTex(x, gy); break;
        case WOODS: c = FO + 1; break;
        case ROCK: b = boulder(x, gy, 4.2); c = RK + b + (b === 3 && hs(x, gy + 5) < 0.25 ? 1 : 0); if ((dn === SEA || rt === SEA) && b > 0) c--; break;
        case LAVA: b = boulder(x, gy, 3.4); c = LV + (b === 0 ? 0 : b === 3 ? (hs(x, gy + 9) < 0.3 ? 3 : 2) : b === 2 ? 1 : 0); break;
        case TETRA: b = boulder(x, gy, 3.1); c = CN + b; HT[p] = 2; break;
        case CLIFF:
          b = boulder(x, gy, 5.2); lit = (EL[p + 1] - EL[p - 1]) + (EL[p + FW] - EL[p - FW]) > 0;
          c = RK + b + (lit ? 1 : 0); if (!lit && b > 1) c--;
          if (lit && (rt !== CLIFF && rt !== SEA && rt !== DSAND && rt !== SAND && rt !== ROCK) && b > 0) c = RK + 4;      // 崖の上のふち
          break;
        case ROAD: c = AS + 1; if (!roadish(lf) || !roadish(up)) c = AS + 2; if (!roadish(rt) || !roadish(dn)) c = AS; break;
        case LANE: c = AS + 2; if (!roadish(rt) || !roadish(dn)) c = AS + 1; break;
        case PATH: c = PT + 1; if (rt !== PATH || dn !== PATH) c = PT; else if (hs(x, gy + 3) < 0.12) c = PT + 2; break;
        case RAIL: c = RLC + 1; break;
        case CONC:
          c = CN + 2;
          if (dn === SEA || rt === SEA || dn === RIVER || dn === TETRA) c = CN; else if (up === SEA || lf === SEA || up === RIVER || lf === TETRA || up === TETRA) c = CN + 3;
          else if ((x & 7) === 3 || (gy & 7) === 5) c = CN + 1;
          break;
        case PLANK: c = up !== PLANK ? WD + 3 : dn !== PLANK ? WD : x % 3 === 0 ? WD + 1 : hs((x / 3) | 0, 7) < 0.3 ? WD + 3 : WD + 2; HT[p] = 2; break;
        case TOWN: c = TW + 1; if (lo2(x, gy) + bayer(x, gy) * 0.16 > 0.62) c = TW + 2; else if (hs(x >> 1, (gy >> 1) + 40) < 0.05) c = TW; break;
        case RIVER: c = ST + 5; if (up !== RIVER || lf !== RIVER) c = ST + 4; else if (hs(x >> 2, gy + 60) < 0.2) c = ST + 6; break;
        default: c = TW + 1;
      }
      IDX[p] = c;
    }
  }

  // ---------------------------------------------------------------- 小物（文字の行で描いたドット絵）
  function SPR(rows) {
    var h = rows.length, w = 0, i, j, c;
    for (i = 0; i < h; i++) w = Math.max(w, rows[i].length);
    var d = new Uint8Array(w * h);
    for (j = 0; j < h; j++) for (i = 0; i < rows[j].length; i++) { c = rows[j].charCodeAt(i); d[j * w + i] = c === 46 || c === 32 ? 0 : c; }
    return { w: w, h: h, d: d };
  }
  // 文字 → 色番号。pal('abc', FO) は a = FO、b = FO + 1、c = FO + 2
  function pal() { var t = new Uint16Array(128); for (var i = 0; i < arguments.length; i += 2) for (var k = 0; k < arguments[i].length; k++) t[arguments[i].charCodeAt(k)] = arguments[i + 1] + k; return t; }
  // ドット絵を置く。(cx, w) = まん中、hgt = 高さ（影の長さ）、lift = 地面から浮いている高さ（影が離れて落ちる）、mat = 素材を書きかえるなら
  function put(S, T, cx, w, hgt, lift, mat) {
    var x0 = Math.round(cx - S.w / 2), y0 = Math.round(WTOP - w - S.h / 2), i, j, c, x, y, p;
    if (y0 >= WH || y0 + S.h <= 0) return;
    for (j = 0; j < S.h; j++) for (i = 0; i < S.w; i++) {
      c = S.d[j * S.w + i]; if (!c || !T[c]) continue;
      x = x0 + i; y = y0 + j; if (x < 0 || x >= FW || y < 0 || y >= WH) continue;
      p = y * FW + x; IDX[p] = T[c];
      if (mat !== undefined) { M[p] = mat; KND[p] = MK[mat]; }
      if (!lift && hgt) HT[p] = BH[p] + hgt;
    }
    if (lift) FLOAT.push([S, x0, y0, lift]);
  }
  // 丸いこずえ。(cx, cy) = まん中（窓の中の行）、rp = 色の段（5 段）、sh = 明るさのずらし
  function crown(cx, cy, r, rp, sh, hgt) {
    var x, y, dx, dy, dd, t, c, p, r2 = r * r, ri = Math.ceil(r), q = (r - 1.1) * (r - 1.1);
    for (dy = -ri; dy <= ri; dy++) for (dx = -ri; dx <= ri; dx++) {
      dd = dx * dx + dy * dy; if (dd > r2) continue;
      x = cx + dx; y = cy + dy; if (x < 0 || x >= FW || y < 0 || y >= WH) continue;
      p = y * FW + x; if (!OK_TREE[M[p]]) continue;
      t = (dx + dy) / r;
      c = (dd > q && t > 0.3 ? 0 : t < -0.55 ? 3 : t < 0.5 ? 2 : 1) + sh;
      IDX[p] = rp + (c < 0 ? 0 : c > 4 ? 4 : c); HT[p] = BH[p] + hgt;
    }
    if (r > 3.3 && sh >= 0) { x = cx - Math.round(r * 0.4); y = cy - Math.round(r * 0.4); if (x >= 0 && y >= 0 && y < WH && OK_TREE[M[y * FW + x]]) IDX[y * FW + x] = rp + 4; }
  }
  // 森: 丸いこずえを、左上から右下へ重ねていく。斜面の向きで明るさを変える（山の形が出る）
  function forest() {
    var gx, j, cx, cy, p, s, sh;
    for (j = Y0 >> 2; j <= (Y0 + WH) >> 2; j++) for (gx = 0; gx <= FW / 5; gx++) {
      cx = gx * 5 + 1 + ((hs(gx + 2000, j) * 4) | 0); cy = j * 4 + ((hs(gx, j + 2000) * 4) | 0) - Y0;
      if (cx >= FW || cy >= WH - 2 || cy < 2) continue;
      p = cy * FW + cx; if (M[p] !== WOODS) continue;
      s = (EL[p + 2] - EL[p - 2]) + (EL[p + 2 * FW] - EL[p - 2 * FW]);
      sh = s > 1.5 ? 1 : s < -4.5 ? -2 : s < -1.5 ? -1 : 0;
      crown(cx, cy, 2.5 + hs(gx + 77, j + 77) * 2.0, hs(gx, j + 555) < 0.1 ? FO2 : FO, sh, 5);
    }
  }
  // ---- ここから下の小物は、あとから足したもの（町・浜・港・畑・岬）----
  function tmap(o) { var t = new Uint16Array(128); for (var k in o) t[k.charCodeAt(0)] = o[k]; return t; }
  function rot(S) { var d = new Uint8Array(S.w * S.h), i, j; for (j = 0; j < S.h; j++) for (i = 0; i < S.w; i++) d[i * S.h + (S.h - 1 - j)] = S.d[j * S.w + i]; return { w: S.h, h: S.w, d: d }; }
  function lcg(seed) { var v = (Math.imul(seed | 0, 2654435761) ^ SEED) >>> 0 || 1; return function () { v ^= v << 13; v >>>= 0; v ^= v >>> 17; v ^= v << 5; v >>>= 0; return v / 4294967296; }; }
  // 四角を塗る（(x0, w0)〜(x1, w1) をふくむ。w0 <= w1）。hgt = 高さ（影の長さ）、mat = 素材を書きかえるなら
  function box(x0, w0, x1, w1, c, hgt, mat) {
    if (!inWin(w0, w1)) return;
    for (var w = w0; w <= w1; w++) {
      var y = WTOP - w; if (y < 0 || y >= WH) continue;
      for (var x = x0 < 0 ? 0 : x0; x <= x1 && x < FW; x++) { var p = y * FW + x; IDX[p] = c; if (hgt !== undefined) HT[p] = BH[p] + hgt; if (mat !== undefined) { M[p] = mat; KND[p] = MK[mat]; } }
    }
  }
  // 四すみ・辺のまん中・まん中が、ぜんぶその素材か（窓の外は、だめ）
  function matAll(x0, w0, x1, w1, m) {
    var xs = [x0, x1, (x0 + x1) >> 1], ws = [w0, w1, (w0 + w1) >> 1], i, j;
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) if (getM(xs[i], ws[j]) !== m) return false;
    return true;
  }
  // 切妻の屋根の家。rf = 屋根の色の段（ふち・影の面・光の面・棟）。長いほうに棟が走る。光は左上から
  function house(x0, w0, x1, w1, rf, hgt) {
    if (!inWin(w0, w1)) return;
    var vert = (w1 - w0) > (x1 - x0), mx = (x0 + x1) / 2, mw = (w0 + w1) / 2, x, w, c;
    for (w = w0; w <= w1; w++) for (x = x0; x <= x1; x++) {
      if (vert) c = Math.abs(x - mx) < 0.6 ? rf + 3 : x < mx ? rf + 2 : rf + 1;
      else c = Math.abs(w - mw) < 0.6 ? rf + 3 : w > mw ? rf + 2 : rf + 1;
      if (x === x1 || w === w0) c = rf;
      else if (c !== rf + 3 && ((vert ? w : x) & 1) && hs(x, w + 700) < 0.3) c = c === rf + 2 ? rf + 1 : rf;      // 瓦のすじ
      box(x, w, x, w, c, hgt, BLD);
    }
  }
  // 平らな屋根の建物。base = 色の段（影・地・光）
  function flatB(x0, w0, x1, w1, base, hgt) {
    box(x0, w0, x1, w1, base + 1, hgt, BLD);
    box(x0, w1, x1, w1, base + 2, hgt); box(x0, w0, x0, w1, base + 2, hgt);
    box(x0, w0, x1, w0, base, hgt); box(x1, w0, x1, w1, base, hgt);
    if (x1 - x0 >= 6 && w1 - w0 >= 6) { var cx = x0 + 2 + ((hs(x0, w0 + 71) * (x1 - x0 - 4)) | 0), cw = w0 + 2 + ((hs(x0 + 5, w0 + 72) * (w1 - w0 - 4)) | 0); box(cx, cw, cx + 1, cw + 1, AS, hgt + 1); box(cx, cw + 1, cx, cw + 1, CN + 3, hgt + 1); }
  }
  // 大きなホテル・旅館: 手前の壁に窓がならび（夜明けは灯りがつく）、屋上に塔屋と室外機と帝国の旗
  function hotel(x0, w0, x1, w1, kind) {
    if (!inWin(w0 - 4, w1 + 8)) return;
    var base = kind ? CN : WL, hgt = 9, x;
    box(x0, w0 - 4, x1, w0 - 1, kind ? CN : WL, hgt, BLD);
    for (x = x0 + 1; x < x1; x += 2) { box(x, w0 - 2, x, w0 - 2, hs(x, w0 + 1) < 0.7 ? WINL : WIND, hgt); box(x, w0 - 4, x, w0 - 4, hs(x, w0 + 2) < 0.5 ? WINL : WIND, hgt); }
    flatB(x0, w0, x1, w1, base, hgt);
    if (!kind) { var mw = (w0 + w1) >> 1; box(x0 + 1, mw, x1 - 1, mw + 1, RF[3] + 2, hgt); box(x0 + 1, mw, x1 - 1, mw, RF[3] + 1, hgt); }
    box(x0 + 3, w1 - 7, x0 + 9, w1 - 3, base, hgt + 3); box(x0 + 3, w1 - 3, x0 + 9, w1 - 3, base + 2, hgt + 3); box(x0 + 3, w1 - 7, x0 + 3, w1 - 3, base + 2, hgt + 3);
    for (x = x1 - 10; x <= x1 - 4; x += 3) { box(x, w0 + 3, x + 1, w0 + 4, AS, hgt + 1); box(x, w0 + 4, x, w0 + 4, CN + 3, hgt + 1); }
    put(S_FLAG, T_FLAG, x1 - 4, w1 - 6, hgt + 7);
  }
  function pool(x0, w0, x1, w1) {
    box(x0 - 1, w0 - 1, x1 + 1, w1 + 1, WL + 2, 0, BLD); box(x0, w0, x1, w1, POOL + 1, 0);
    box(x0, w1, x1, w1, POOL, 0); box(x0, w0, x0, w1, POOL, 0);
    for (var x = x0 + 1; x < x1; x += 3) box(x, w0 + 1 + ((x >> 1) & 1), x + 1, w0 + 1 + ((x >> 1) & 1), POOL + 2, 0);
  }
  // 駐車場（白い線と車）
  function parking(x0, w0, x1, w1) {
    var x, k;
    box(x0, w0, x1, w1, AS + 1, 0, BLD);
    for (x = x0 + 1; x <= x1; x += 4) { box(x, w0, x, w0 + 3, LN, 0); box(x, w1 - 3, x, w1, LN, 0); }
    for (x = x0 + 2; x + 1 <= x1; x += 4) {
      k = hs(x, w0 + 90); if (k < 0.55) car(x, w0 + 1, (k * 9) | 0, true);
      k = hs(x, w1 + 91); if (k < 0.45) car(x, w1 - 3, (k * 11) | 0, true);
    }
  }
  function car(x, w, k, vert) {
    var c = CAR[k % 5];
    if (vert) { box(x, w, x + 1, w + 2, c, 1); box(x, w + 2, x + 1, w + 2, WIND, 1); }
    else { box(x, w, x + 2, w + 1, c, 1); box(x + 2, w, x + 2, w + 1, WIND, 1); }
  }
  function tree(x, w, r, light) { var y = WTOP - w; if (y >= 2 && y < WH - 2) crown(x, y, r, light ? FO2 : FO, 0, 4); }
  // 街灯: 灯りの点と、夜明けに照らされる地面
  function lamp(x, w, r) { if (!inWin(w - 8, w + 8)) return; box(x, w, x, w, LAMP, 3); GLOW.push([x, w, r || 5]); }
  function glows() {
    for (var k = 0; k < GLOW.length; k++) {
      var G = GLOW[k], r = G[2], dx, dy, x, y, p, d;
      for (dy = -r; dy <= r; dy++) for (dx = -r; dx <= r; dx++) {
        d = dx * dx + dy * dy; if (d > r * r) continue;
        x = G[0] + dx; y = WTOP - G[1] + dy; if (x < 0 || x >= FW || y < 0 || y >= WH) continue;
        if (d > (r - 1.5) * (r - 1.5) && ((x + y) & 1)) continue;
        p = y * FW + x; IDX[p] |= LMF;
      }
    }
  }
  // 砲台の台座（コンクリートの八角形。帝国の砲台が、この上に出る）
  function pad(cx, cw) {
    if (!inWin(cw - 10, cw + 10)) return;
    for (var dw = -7; dw <= 7; dw++) for (var dx = -7; dx <= 7; dx++) {
      var a = Math.abs(dx), b = Math.abs(dw), d = a + b; if (d > 10) continue;
      var c = d > 8 || a === 7 || b === 7 ? (dx + (-dw) > 0 ? CN : CN + 3) : (a === 4 && b <= 4) || (b === 4 && a <= 4) ? CN + 1 : CN + 2;
      box(cx + dx, cw + dw, cx + dx, cw + dw, c, 1, CONC);
    }
    box(cx - 6, cw + 6, cx - 6, cw + 6, FLG + 1, 2); box(cx + 6, cw - 6, cx + 6, cw - 6, FLG + 1, 2);
  }
  var S_PALM = SPR(['..b.b..', 'b.bcb.b', '.bcccb.', 'bbcdcbb', '.bcccb.', 'b.bcb.b', '..b.b..']), T_PALM = pal('abc', PA, 'd', PA + 3);
  var S_CYC = SPR(['.b.b.', 'bbcbb', '.cac.', 'bbcbb', '.b.b.']), T_CYC = pal('abc', PA);
  var S_BOAT = SPR(['..a..', '.aba.', '.aca.', 'abcba', 'abdba', 'abdba', 'abcba', 'abbba', '.aaa.']), T_BOAT = pal('abc', HUL, 'd', WIND), S_BOATH = rot(S_BOAT);
  var S_PRS = SPR(['.pp.', 'pwpp', 'pppp', '.pp.']), T_PRS = [];
  var S_FLAG = SPR(['a....', 'abbbb', 'abcbb', 'abbbb', 'a....', 'a....', 'a....']), T_FLAG = pal('a', CN, 'bc', FLG + 1);
  var S_TORII = SPR(['rrrrrrr', '.rsssr.', '.r...r.', '.r...r.']), T_TORII = pal('sr', SHR + 1);
  var S_LIGHT = SPR(['..aaa..', '.abbba.', 'abbcbba', 'abcdcba', 'abbcbba', '.abbba.', '..aaa..']);
  var S_TOWER = SPR(['aaaaa', 'abbba', 'abcba', 'abbba', 'aaaaa']);
  function plm(x, w) { if (inWin(w - 6, w + 6) && OK_TREE[getM(x, w)]) put(S_PALM, T_PALM, x, w, 0, 3); }
  function boat(x, w, horiz) { if (inWin(w - 8, w + 8) && getM(x, w) === SEA) put(horiz ? S_BOATH : S_BOAT, T_BOAT, x, w, 1); }

  // ---- 指宿の温泉街（w 1930〜3240）: 小道で区切った街区に、家をならべる。大きなホテルは決まった所に
  var TB = [1930, 2014, 2084, 2168, 2240, 2322, 2346, 2420, 2500, 2588, 2670, 2758, 2840, 2928, 3010, 3094, 3158, 3240];
  var HOTELS = [[183, 2108, 208, 2134, 0], [172, 2440, 199, 2462, 1], [167, 2608, 196, 2638, 0], [169, 2862, 198, 2888, 1], [171, 3110, 196, 3134, 0]];
  function roofOf(r) { return RF[r < 0.34 ? 0 : r < 0.6 ? 1 : r < 0.78 ? 2 : r < 0.88 ? 3 : r < 0.94 ? 4 : 5]; }
  function town() {
    var b, w, ww, x, rh, bw, xl, xr, r, r2, rnd, i, H;
    for (i = 0; i < HOTELS.length; i++) {
      H = HOTELS[i]; hotel(H[0], H[1], H[2], H[3], H[4]);
      if (inWin(H[1] - 20, H[3] + 20)) { box(H[0], H[3] + 3, H[2], H[3] + 11, TW + 2, 0, BLD); pool(H[0] + 2, H[3] + 5, H[0] + 11, H[3] + 9); plm(H[0] + 15, H[3] + 7); plm(H[2] - 3, H[3] + 6); tree(H[2] - 9, H[3] + 6, 2.6, true); }
    }
    for (b = 0; b < TB.length - 1; b++) {
      var wa = TB[b] + 5, wb = TB[b + 1] - 5; if (!inWin(wa, wb)) continue;
      rnd = lcg(b * 7919 + 13); w = wa;
      while (w < wb - 5) {
        rh = 6 + ((rnd() * 5) | 0); if (w + rh > wb) rh = wb - w; if (rh < 5) break;
        xl = 0; xr = FW - 2;
        for (ww = w; ww <= w + rh; ww++) { if (RD[ww] >= 0) xl = Math.max(xl, RD[ww] + 4); if (RL[ww] >= 0) xr = Math.min(xr, RL[ww] - 4); }
        x = Math.ceil(xl);
        while (x < xr - 5) {
          bw = 6 + ((rnd() * 7) | 0); r = rnd(); r2 = rnd(); if (x + bw > xr) bw = Math.floor(xr - x); if (bw < 5) break;
          if (matAll(x, w, x + bw - 1, w + rh - 1, TOWN)) {
            if (r < 0.66) house(x, w, x + bw - 1, w + rh - 2, roofOf(r2), 3 + ((r2 * 9) & 1));
            else if (r < 0.78) { tree(x + 2, w + 2, 2.4 + r2, r2 < 0.4); if (bw > 8) tree(x + bw - 3, w + rh - 3, 2.2 + r2 * 0.8, r2 > 0.6); if (r2 < 0.3) pool(x + 1, w + rh - 3, x + 4, w + rh - 2); }
            else if (r < 0.90) flatB(x, w, x + bw - 1, w + rh - 2, r2 < 0.5 ? WL : CN, 4 + ((r2 * 7) & 1));
            else if (bw >= 7 && rh >= 8) parking(x, w, x + bw - 1, w + rh - 1);
            else house(x, w, x + bw - 1, w + rh - 2, roofOf(r2), 3);
          }
          x += bw + 1 + (rnd() < 0.35 ? 1 : 0);
        }
        w += rh + 2;
      }
    }
    // 線路の右の細い帯: 木と小さな家
    for (w = 1934; w < 3236; w += 6) {
      if (!inWin(w - 6, w + 6) || RL[w] < 0) continue;
      x = Math.round(RL[w] + 6 + hs(w, 311) * 2); if (x > FW - 3 || getM(x, w) !== TOWN) continue;
      if (hs(w, 312) < 0.3 && x + 5 < FW) { if (matAll(x - 1, w - 2, x + 4, w + 3, TOWN)) house(x - 1, w - 2, x + 4, w + 2, roofOf(hs(w, 313)), 3); }
      else tree(x, w, 2.3 + hs(w, 314), hs(w, 315) < 0.3);
    }
    // 海ぞいのヤシ並木と街灯（国道の海がわ）
    for (w = 1975; w < 3200; w += 11) {
      if (!inWin(w - 8, w + 8) || RD[w] < 0 || (w > 2318 && w < 2348)) continue;
      x = Math.round(RD[w] - 5);
      if (w > 2300) plm(x, w); else if (hs(w, 320) < 0.5) plm(x, w);
      if (((w / 11) | 0) % 3 === 0) lamp(Math.round(RD[w] + 3), w + 5, 5);
    }
  }
  // ---- 摺ヶ浜の砂むし温泉（黒っぽい砂の浜。w 2470〜3022）: 日がさの列と、砂むしの屋根
  function beach() {
    var w, x, k;
    if (!T_PRS.length) for (k = 0; k < PRS.length; k++) T_PRS.push(tmap({ p: PRS[k], w: PRS[3] === PRS[k] ? PRS[0] : PRS[3] }));
    for (w = 2482; w < 3016; w += 7) {
      if (!inWin(w - 6, w + 6) || (w > 2690 && w < 2790)) continue;
      for (k = 0; k < 2; k++) {
        if (hs(w, 330 + k) < 0.3) continue;
        x = Math.round(CO[w] + 6 + k * 6 + hs(w, 340 + k) * 2);
        if (getM(x, w) === DSAND && getM(x + 2, w) === DSAND) { put(S_PRS, T_PRS[(hs(w, 350 + k) * 6) | 0], x, w, 0, 2); if (hs(w, 360 + k) < 0.6) box(x - 2, w - 3, x - 2, w - 2, hs(w, 361) < 0.5 ? WL + 2 : PRS[5], 0); }
      }
    }
    // 砂むしの屋根（青と白のしまの日よけ。2 棟）と、砂むし会館への階段
    for (k = 0; k < 2; k++) {
      var w0 = 2700 + k * 46, x0 = Math.round(CO[w0 + 14] + 5);
      if (!inWin(w0 - 4, w0 + 34)) continue;
      for (w = w0; w <= w0 + 30; w++) for (x = x0; x <= x0 + 8; x++) box(x, w, x, w, x === x0 + 8 || w === w0 ? RF[3] : ((w - w0) % 4 < 2 ? WL + 2 : RF[3] + 2), 3, BLD);
    }
  }
  // ---- 港の船・街灯（スタートの漁港・指宿港・山川港）
  function bayEdge(w) { var u = Math.abs(w - 3377) / 113; return u >= 1 ? CO[w] : 140 + 56 * Math.pow(1 - Math.pow(u, 2.5), 0.4); }
  function harbors() {
    var w, x, k;
    boat(162, 150, false); boat(171, 176, false); boat(162, 204, false); boat(178, 222, true); boat(170, 108, true);
    lamp(152, 96, 6); lamp(186, 96, 6); lamp(152, 122, 5); lamp(186, 236, 5); lamp(206, 150, 5); lamp(204, 210, 5);
    for (w = 1980; w < 2290; w += 26) { if (w > 2090 && w < 2176) continue; boat(150 - ((w / 26) & 1) * 14, w, false); boat(126, w + 12, true); }
    boat(112, 2130, false); boat(132, 2060, false); boat(140, 2230, true);
    for (w = 1970; w < 2296; w += 30) lamp(Math.round(CO[w] + 8), w, 5);
    lamp(100, 2098, 5); lamp(112, 2168, 5); lamp(100, 1964, 4); lamp(112, 2292, 4);
    // 山川港: 岸壁の船と、港の小屋、かつお節工場
    for (w = 3284; w < 3474; w += 19) {
      if (!inWin(w - 12, w + 12)) continue;
      x = Math.round(bayEdge(w));
      boat(x - 5, w, false);
      if (x + 15 < RL[w] - 3 && matAll(x + 9, w - 4, x + 15, w + 4, GRASS)) house(x + 9, w - 4, x + 15, w + 3, RF[1 + ((w / 19) & 1)], 4);
      else if (hs(w, 371) < 0.6) tree(x + 10, w, 2.4, false);
      if (((w / 19) | 0) % 2 === 0) lamp(x + 4, w + 8, 5);
    }
    if (inWin(3262, 3300)) { flatB(186, 3268, 204, 3282, CN, 6); box(189, 3274, 190, 3275, AS, 12); box(199, 3277, 200, 3278, AS, 12); }
    if (inWin(3440, 3500)) { flatB(195, 3452, 208, 3466, CN, 6); box(198, 3458, 199, 3459, AS, 12); box(204, 3461, 205, 3462, AS, 12); }
  }
  // ---- 畑（区画ごとに、菜の花・緑の畑・土・ビニールハウス・農家）
  function parcel(x0, w0, x1, w1, kind, o) {
    var x, w, c, p, y, v, hrz = o < 0.5, k;
    if (!inWin(w0, w1) || x1 - x0 < 6 || w1 - w0 < 6) return;
    if (kind === 5) return;
    if (kind === 4) {      // 農家: 家と木、のこりは土の畑
      house(x0 + 1, w0 + 2, x0 + 8, w0 + 7, roofOf(o), 3); tree(x0 + 12 < x1 ? x0 + 12 : x1 - 2, w0 + 5, 2.6, o < 0.4); tree(x0 + 3, w1 - 3, 2.4, false);
      if (x1 - x0 > 16) box(x0 + 11, w0 + 9, x0 + 12, w0 + 11, CAR[((o * 20) | 0) % 5], 1);
      kind = 2; w0 += 11; if (w1 - w0 < 5) return;
    }
    for (w = w0; w <= w1; w++) {
      y = WTOP - w; if (y < 0 || y >= WH) continue;
      for (x = x0; x <= x1; x++) {
        p = y * FW + x; if (M[p] !== GRASS) continue;
        v = hrz ? w : x;
        if (kind === 0) { k = ((v % 3) + 3) % 3; c = k === 2 ? NA : hs(x, w + 400) < 0.16 ? NA + 3 : hs(x + 9, w + 401) < 0.10 ? NA + 1 : NA + 2; }
        else if (kind === 1) { k = ((v % 3) + 3) % 3; c = k === 0 ? SO + 1 : hs(x, w + 410) < 0.22 ? CRP + 2 : hs(x, w + 411) < 0.2 ? CRP : CRP + 1; }
        else if (kind === 2) { k = ((v % 3) + 3) % 3; c = k === 0 ? SO : hs(x, w + 420) < 0.12 ? SO + 2 : SO + 1; }
        else {      // ビニールハウス: 長い半円の屋根がならぶ
          k = ((v - (hrz ? w0 : x0)) % 6 + 6) % 6;
          c = k === 5 ? SO : k === 0 ? GH + 2 : k === 1 || k === 2 ? GH + 1 : k === 4 ? GH : GH + 1;
          if ((hrz ? x : w) === (hrz ? x0 : w0) || (hrz ? x : w) === (hrz ? x1 : w1)) c = k === 5 ? SO : GH;
          HT[p] = BH[p] + (k === 5 ? 0 : 2);
        }
        IDX[p] = c; M[p] = FIELD;
      }
    }
  }
  function fieldCol(seed, w0, w1, fl, fr, prob) {
    var rnd = lcg(seed), w = w0, h, a, b, ww, r, kind, mid;
    while (w < w1 - 8) {
      h = 18 + ((rnd() * 20) | 0); r = rnd(); var q1 = rnd(), q2 = rnd(), q3 = rnd(), q4 = rnd(), q5 = rnd();      // 乱数は、窓に入っていてもいなくても、同じ数だけ引く（帯のつなぎ目で絵が変わらないように）
      if (w + h > w1) h = w1 - w;
      if (inWin(w, w + h)) {
        a = 0; b = FW - 1;
        for (ww = w; ww < w + h; ww++) { a = Math.max(a, fl(ww)); b = Math.min(b, fr(ww)); }
        a = Math.ceil(a); b = Math.floor(b);
        kind = r < prob[0] ? 0 : r < prob[1] ? 1 : r < prob[2] ? 2 : r < prob[3] ? 3 : r < prob[4] ? 4 : 5;
        if (b - a > 26 && q1 < 0.7) { mid = a + 10 + ((q2 * (b - a - 20)) | 0); parcel(a, w, mid - 1, w + h - 3, kind, q3); parcel(mid + 1, w, b, w + h - 3, q4 < prob[0] ? 0 : q4 < prob[1] ? 1 : q4 < prob[2] ? 2 : q4 < prob[3] ? 3 : q4 < prob[4] ? 4 : 5, q5); }
        else parcel(a, w, b, w + h - 3, kind, q3);
      }
      w += h;
    }
  }
  function fields() {
    var PL = [0.46, 0.66, 0.76, 0.88, 0.95], PG = [0.14, 0.40, 0.54, 0.58, 0.74];      // 区画の種類の割合（菜の花・緑・土・ハウス・農家・のこりは草地）。PL = 台地、PG = 北の田園
    // 台地（山川〜長崎鼻のつけ根）: 国道と線路の間、線路の右、国道の海がわ
    fieldCol(101, 3626, 4296, function (w) { return RD[w] >= 0 ? RD[w] + 4 : CO[w] + 14; }, function (w) { return RL[w] >= 0 ? RL[w] - 4 : FW - 2; }, PL);
    fieldCol(102, 3560, 4250, function (w) { return RL[w] >= 0 ? RL[w] + 4 : FW; }, function (w) { return FW - 1; }, PL);
    // 北の田園（今和泉〜魚見岳の手前）: 線路の右
    fieldCol(104, 262, 1690, function (w) { return RL[w] >= 0 ? RL[w] + 4 : FW; }, function (w) { return FW - 1; }, PG);
  }
  // ---- 西大山駅・トンネルの口・長崎鼻（駐車場・神社・灯台・ソテツ・見張り台）
  function landmarks() {
    var w, x, i;
    // トンネルの口（魚見岳）
    for (i = 0; i < 2; i++) {
      w = i ? TUN1 : TUN0;
      if (inWin(w - 6, w + 6)) { x = Math.round(RD[i ? w + 1 : w - 1]); box(x - 3, w - 2, x + 3, w + 2, CN + 1, 3); box(x - 2, w - 1, x + 2, w + 1, BLK, 3); x = Math.round(RL[i ? w + 1 : w - 1]); box(x - 3, w - 2, x + 3, w + 2, CN + 1, 3); box(x - 2, w - 1, x + 2, w + 1, BLK, 3); }
    }
    // 西大山駅（JR 最南端の駅）: ホームの屋根と、黄色いポスト
    if (inWin(3980, 4024)) { house(191, 3996, 195, 4003, RF[1], 3); box(189, 4014, 189, 4015, YEL, 2); box(188, 4010, 190, 4010, CN + 3, 1); lamp(189, 3992, 4); tree(196, 4012, 2.4, true); }
    // 長崎鼻の駐車場
    if (inWin(4326, 4368)) {
      for (x = 155; x <= 176; x += 4) { box(x, 4332, x, 4336, LN, 0); box(x, 4358, x, 4362, LN, 0); }
      box(157, 4338, 159, 4344, CAR[1], 2); box(157, 4344, 159, 4344, WIND, 2); box(162, 4338, 164, 4344, CAR[1], 2); box(162, 4344, 164, 4344, WIND, 2);
      car(168, 4356, 0, true); car(172, 4356, 2, true); car(156, 4356, 3, true);
      put(S_TOWER, tmap({ a: CN, b: CN + 2, c: FLG + 1 }), 181, 4350, 8); put(S_FLAG, T_FLAG, 184, 4360, 8); lamp(166, 4348, 6);
    }
    // 竜宮神社（赤い社と鳥居）
    if (inWin(4716, 4770)) {
      house(141, 4744, 152, 4752, SHR, 5); box(141, 4743, 152, 4743, WL, 5); box(145, 4739, 148, 4742, PT + 2, 0);
      put(S_TORII, T_TORII, Math.round(capeX(4726)), 4726, 4); box(139, 4738, 139, 4738, CN + 3, 2); box(154, 4738, 154, 4738, CN + 3, 2);
      tree(156, 4756, 3, false); tree(137, 4760, 2.6, true);
    }
    // 灯台（白い塔）
    if (inWin(4890, 4950)) { put(S_LIGHT, tmap({ a: CN, b: WL + 2, c: WL + 1, d: LAMP }), 129, 4922, 13); box(127, 4914, 131, 4915, CN + 2, 1); }
    // みやげ物屋（駐車場の先）
    if (inWin(4366, 4400)) { house(164, 4372, 172, 4378, RF[2], 3); house(175, 4372, 182, 4378, RF[0], 3); house(166, 4384, 176, 4390, RF[5], 3); lamp(161, 4381, 5); tree(181, 4388, 2.6, true); }
    // 小道ぞいの花だん（ハイビスカスの赤と、菜の花の黄色を、たがいちがいに）と、ヤシ
    for (w = 4404; w < 4900; w += 22) {
      if (!inWin(w - 10, w + 16)) continue;
      var px = Math.round(capeX(w)), side = ((w / 22) | 0) & 1, bx = side ? px + 8 : px - 8, fw, fx, fd;
      if (getM(bx - 4, w) === GRASS && getM(bx + 4, w) === GRASS && getM(bx, w + 3) === GRASS && getM(bx, w - 3) === GRASS) {
        // 花のしげみ（丸く、ふちは濃い葉。中は、こい色とうすい色の市松に、葉の緑を少し）
        for (fw = w - 3; fw <= w + 3; fw++) for (fx = bx - 4; fx <= bx + 4; fx++) {
          fd = (fx - bx) * (fx - bx) * 0.62 + (fw - w) * (fw - w) + hs(fx, fw + 480) * 2.4;
          if (fd > 10.4) continue;
          box(fx, fw, fx, fw, fd > 7 ? GR : hs(fx, fw + 481) < 0.2 ? GR + 1 : side ? (((fx + fw) & 1) ? SHR + 2 : SHR + 1) : (((fx + fw) & 1) ? NA + 3 : NA + 2), 0);
        }
      }
      plm(side ? px - 7 : px + 7, w + 11);
    }
    // ソテツの林（かたまって生える）と、草地の木
    for (w = 4380; w < 4996; w += 4) {
      if (!inWin(w - 6, w + 6)) continue;
      for (i = 0; i < 7; i++) {
        x = Math.round(CO[w] + 9 + hs(w, 450 + i) * Math.max(4, Math.min(CR[w], KA[w]) - CO[w] - 18));
        if (getM(x, w) !== GRASS || getM(x + 3, w) !== GRASS || getM(x - 3, w) !== GRASS || getM(x, w + 3) !== GRASS || getM(x, w - 3) !== GRASS) continue;
        var grove = vn(x / 13 + 7, w / 13), q = hs(w, 460 + i);
        if (grove > 0.6 && q < 0.6) put(S_CYC, T_CYC, x, w, 2);
        else if (grove < 0.3 && q < 0.035) plm(x, w);
        else if (q > 0.985) tree(x, w, 2.4 + hs(w, 470 + i), q > 0.993);
      }
    }
    if (inWin(4960, 5000)) { put(S_TOWER, tmap({ a: CN, b: CN + 2, c: FLG + 1 }), 126, 4972, 8); put(S_FLAG, T_FLAG, 132, 4980, 8); }
    // 帝国の旗（港・岬・砂州のつけ根）
    var FL = [[204, 128], [170, 1712], [165, 1975], [166, 2286], [196, 3300], [150, 3500], [194, 4020]];
    for (i = 0; i < FL.length; i++) if (inWin(FL[i][1] - 8, FL[i][1] + 8)) put(S_FLAG, T_FLAG, FL[i][0], FL[i][1], 7);
  }
  // ---- 地上の敵の置き場所（w の小さい順でなくてよい。本体が並べなおす）
  function sitesPlan() {
    var S = [];
    function at(kind, x, w, drop) { var o = { kind: kind, x: Math.round(x), w: w }; if (drop) o.drop = drop; S.push(o); }
    at('mine', 72, 452); at('mine', 96, 470);
    at('boat', 96, 560, 'P'); at('turret', CO[700] + 8, 700);
    at('boat', 58, 810); at('mine', 118, 900); at('mine', 136, 918); at('mine', 104, 936);
    at('boat', 152, 1060); at('turret', 86, 1296);
    at('tank', barX(1400), 1400); at('tank', barX(1500), 1500); at('tank', barX(1610), 1610);
    at('turret', CO[1708] + 9, 1708); at('turret', 178, 1826, 'H');
    at('boat', 56, 1990); at('boat', 70, 2150); at('turret', CO[2040] + 7, 2040);
    at('mine', 56, 2390); at('mine', 80, 2408); at('mine', 104, 2392);
    at('boat', 88, 2530); at('turret', CO[2600] + 9, 2600);
    at('boat', 74, 3070); at('mine', 100, 3130); at('mine', 120, 3150);
    at('boat', 160, 3377, 'P'); at('turret', 140, 3486);
    at('turret', RD[3640] + 11, 3640); at('tank', RD[3730], 3730); at('boat', 66, 3770); at('tank', RD[3900], 3900);
    at('mine', 58, 3980); at('mine', 82, 4000); at('mine', 70, 4024);
    at('turret', RD[4160] + 11, 4160, 'H'); at('tank', capeX(4540), 4540); at('boat', 60, 4560);
    at('turret', 126, 4690); at('mine', 66, 4800); at('mine', 90, 4826);
    at('turret', 123, 4830, 'C'); at('boat', 72, 5070); at('mine', 150, 5110);
    return S;
  }
  var SITE_LIST = [];

  var S_PINE = [SPR(['..a.b..', '.abbba.', 'abcbbaa', '.bcbba.', 'abbbbaa', '.abaa..', '..a.a..']), SPR(['.ab.a.', 'abcba.', '.bcbba', 'abbba.', '.abaa.', '..a...']), SPR(['.aba.', 'abcba', '.bbba', 'abba.', '.a.a.'])];
  var T_PINE = pal('abc', PI);
  function objects() {
    var w, i, x;
    // 松並木（今和泉・宮ヶ浜の岸ぞい）
    for (w = 250; w < 1690; w += 7) {
      if ((w > 420 && w < 525) || !inWin(w - 8, w + 8)) continue;
      i = (hs(w, 61) * 3) | 0; x = Math.round(CO[w] + 12 + (hs(w, 62) - 0.5) * 3);
      if (OK_TREE[getM(x, w)]) put(S_PINE[i], T_PINE, x, w + ((hs(w, 63) * 3) | 0), 5);
    }
    fields(); town(); beach(); harbors(); landmarks();
    // 砲台の台座
    for (i = 0; i < SITE_LIST.length; i++) if (SITE_LIST[i].kind === 'turret') pad(SITE_LIST[i].x, SITE_LIST[i].w);
  }

  // ---------------------------------------------------------------- 影（光は左上から。高さの分だけ、右下へのびる）
  function shadows() {
    var x, y, p, q, a, b, s1 = new Int16Array(FW + 1), s2 = new Int16Array(FW + 1), n1 = new Int16Array(FW + 1), n2 = new Int16Array(FW + 1), t;
    for (y = 1; y < WH; y++) {
      for (x = 1; x < FW; x++) {
        p = y * FW + x; q = p - FW - 1;
        a = HT[q] * 3; b = s1[x - 1]; a = (a > b ? a : b) - 3; n1[x] = a > 0 ? a : 0;      // ふつうの影（1 ドットで 1 下がる）
        a = HT[q] * 3; b = s2[x - 1]; a = (a > b ? a : b) - 1; n2[x] = a > 0 ? a : 0;      // 朝の長い影（1 ドットで 1/3 下がる）
        t = HT[p] * 3;
        if (n1[x] > t) IDX[p] |= SHF; else if (n2[x] > t + 1) IDX[p] |= LSF;
      }
      t = s1; s1 = n1; n1 = t; t = s2; s2 = n2; n2 = t;
    }
    // 浮いた物（ヤシの葉・日がさ・街灯）の影は、高さの分だけ離れた所に落ちる
    for (var k = 0; k < FLOAT.length; k++) {
      var F = FLOAT[k], S = F[0], i, j;
      for (j = 0; j < S.h; j++) for (i = 0; i < S.w; i++) {
        if (!S.d[j * S.w + i]) continue;
        x = F[1] + i + F[3]; y = F[2] + j + F[3]; if (x < 0 || x >= FW || y < 0 || y >= WH) continue;
        p = y * FW + x; if (HT[p] < BH[p] + F[3]) IDX[p] |= SHF;
      }
    }
  }

  // ---------------------------------------------------------------- 帯を 1 つ作る
  function lap(name, t0) { var t = performance.now(); TM[name] = (TM[name] || 0) + Math.round((t - t0) * 10) / 10; return t; }
  function band(k) {
    var c0 = Math.max(0, LEN - (k + 1) * BAND), c1 = LEN - k * BAND, y1 = Math.min(LEN, c1 + MARG), t = performance.now(), n;
    Y0 = Math.max(0, c0 - MARG); WH = y1 - Y0; WN = WH * FW; WTOP = LEN - 1 - Y0; WBOT = WTOP - WH + 1;
    if (!IDX) {
      n = Math.min(LEN, BAND + 2 * MARG) * FW;
      IDX = new Uint16Array(n); KND = new Uint8Array(n); M = new Uint8Array(n); HT = new Uint8Array(n); BH = new Uint8Array(n); DD = new Uint16Array(n); NP = new Int32Array(n); EL = new Float32Array(n);
    } else { IDX.fill(0); KND.fill(0); M.fill(0); HT.fill(0); BH.fill(0); EL.fill(0); }
    FLOAT = []; GLOW = [];
    loRows(); shape(); t = lap('shape', t);
    dist(); t = lap('dist', t);
    shoreBands(); lines(); t = lap('shore', t);
    elevAll(); t = lap('elev', t);
    paintSea(); t = lap('sea', t);
    paintLand(); drawLines(); t = lap('land', t);
    forest(); objects(); t = lap('objects', t);
    shadows(); glows(); t = lap('shadows', t);
    GI.set(IDX.subarray((c0 - Y0) * FW, (c1 - Y0) * FW), c0 * FW); GK.set(KND.subarray((c0 - Y0) * FW, (c1 - Y0) * FW), c0 * FW);
    DONE[k] = 1; LEFT--;
    if (LEFT === 0) { IDX = KND = M = HT = BH = DD = NP = EL = SHV = LO = LO2 = ISR = null; }      // ぜんぶできたら、作るときの表は捨てる
    if (thumbCv) thumbFill();
  }
  function bandOf(w) { var k = (w / BAND) | 0; return k < 0 ? 0 : k >= NB ? NB - 1 : k; }
  function need(k) { if (!DONE[k]) band(k); }
  function nextBand() { if (!LEFT) return; for (var k = 0; k < NB; k++) if (!DONE[k]) { band(k); return; } }

  // ---------------------------------------------------------------- 写す
  var cv = null, cg = null, img = null, buf = null, thumbCv = null;
  function blit(top, h, d32) { for (var i = 0, j = top * FW, n = FW * h; i < n; i++) d32[i] = LUT[GI[j + i]]; }
  // 地図用の小さい絵。まだ作っていない帯は、岸の線から大まかに塗っておく（できしだい、塗りなおす）
  function thumbFill() {
    var c = thumbCv, w = c.width, h = c.height, g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, x, y, k, xx, yy, ww, c32;
    makeLut(0, 1);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var r = 0, gg = 0, b = 0, n = 0, x0 = Math.floor(x * FW / w), x1 = Math.floor((x + 1) * FW / w), y0 = Math.floor(y * LEN / h), y1 = Math.floor((y + 1) * LEN / h);
      for (yy = y0; yy < y1; yy += 3) for (xx = x0; xx < x1; xx += 2) {
        ww = LEN - 1 - yy;
        if (DONE[bandOf(ww)]) c32 = LUT[GI[yy * FW + xx] & 255];
        else c32 = LUT[((xx >= CO[ww] && xx < CR[ww]) || xx >= KA[ww] || (ww >= ISL.w0 && ww < ISL.w1 && islandIn(xx, ww) < 1)) ? (ww > 1908 && ww < 3252 ? TW + 1 : GR + 2) : xx > CO[ww] - 40 ? ST + 3 : ST + 1];
        r += c32 & 255; gg += (c32 >> 8) & 255; b += (c32 >> 16) & 255; n++;
      }
      k = (y * w + x) * 4; d[k] = r / n; d[k + 1] = gg / n; d[k + 2] = b / n; d[k + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }
  // ---------------------------------------------------------------- 動くもの（地形の上・敵の下）。色は、いまの色の表から取る（時刻の色に合う）
  function css(i) { var v = LUT[i]; return 'rgb(' + (v & 255) + ',' + ((v >> 8) & 255) + ',' + ((v >> 16) & 255) + ')'; }
  var STEAM = null;      // 湯けむりの出る所 [x, w, 種類]（0 = 白い湯けむり、1 = 工場の煙）
  function steamPlan() {
    var S = [], w, i;
    for (w = 2492; w < 3016; w += 36) S.push([Math.round(CO[w] + 2 + hs(w, 501) * 3), w, 0]);      // 摺ヶ浜の波うちぎわ
    for (w = 3572; w < 3716; w += 30) S.push([Math.round(CO[w] + 3), w, 0]);                         // 伏目海岸
    for (i = 0; i < HOTELS.length; i++) S.push([HOTELS[i][0] + 6, HOTELS[i][3] + 7, 0]);              // 露天ぶろ
    S.push([190, 3275, 1]); S.push([200, 3278, 1]); S.push([199, 3459, 1]); S.push([205, 3462, 1]);  // かつお節工場
    return S;
  }
  function drawSteam(g, scroll, t) {
    var i, k, q, y, ph, r, x, sc = Math.floor(scroll), col = css(FOAM), col2 = css(CN + 1);
    for (i = 0; i < STEAM.length; i++) {
      q = STEAM[i]; y = FH - (q[1] - sc); if (y < -30 || y > FH + 6) continue;
      g.fillStyle = q[2] ? col2 : col;
      for (k = 0; k < 4; k++) {
        ph = frac(t / (q[2] ? 150 : 110) + k / 4 + hs(i, 600));
        r = 1 + ((ph * 3.2) | 0);
        x = q[0] + Math.round(Math.sin(t / 37 + k * 2 + i) * (1 + ph * 2.5) + ph * 3);
        g.globalAlpha = (1 - ph) * (q[2] ? 0.55 : 0.5);
        g.fillRect(x - r, Math.round(y - 2 - ph * (q[2] ? 22 : 15)) - r, r * 2, r * 2);
      }
    }
    g.globalAlpha = 1;
  }
  // 列車（黄色い 2 両。線路を北へ走る。画面では下へ）
  function drawTrains(g, scroll, t) {
    var n, c, w, x, y, head, sc = Math.floor(scroll), yel = css(YEL), win = css(WINL), dark = css(AS), lite = css(WL + 2);
    for (n = 0; n < 3; n++) {
      head = LEN + 300 - ((t * 1.5 + n * 2067) % (LEN + 600));
      for (c = 0; c < 2; c++) {
        w = Math.round(head + 7 + c * 15); if (w < 212 || w > 4264 || (w > TUN0 - 9 && w < TUN1 + 9)) continue;
        x = Math.round(RL[w]); y = FH - (w - sc); if (y < -10 || y > FH + 10) continue;
        g.fillStyle = dark; g.fillRect(x - 2, y - 7, 5, 14);
        g.fillStyle = yel; g.fillRect(x - 2, y - 6, 5, 12);
        g.fillStyle = lite; g.fillRect(x - 1, y - 5, 3, 10);
        g.fillStyle = win; g.fillRect(x - 1, y - 4, 1, 8); g.fillRect(x + 1, y - 4, 1, 8);
      }
    }
  }
  // カモメ（海の上を、ななめに横切る 4 羽）
  function drawBirds(g, t) {
    var k, i, tt, x, y, fl, col = css(FOAM), col2 = css(CN);
    for (k = 0; k < 2; k++) {
      tt = (t + k * 760) % 1500; if (tt > 440) continue;
      for (i = 0; i < 4; i++) {
        x = Math.round(-12 + tt * 0.6 - i * 9 + Math.sin(tt / 23 + i) * 3); y = Math.round(40 + k * 96 + tt * 0.16 + i * 6 + Math.sin(tt / 17 + i * 2) * 4);
        if (x < -4 || x > FW * 0.62) continue;
        fl = ((tt + i * 5) >> 3) & 1;
        g.fillStyle = col2; g.fillRect(x, y + 1, 1, 1);
        g.fillStyle = col; g.fillRect(x - 2, y - fl, 2, 1); g.fillRect(x + 1, y - fl, 2, 1); g.fillRect(x, y, 1, 1);
      }
    }
  }
  R.VSBg = {
    sites: [],
    marks: [{ name: '今和泉', w: 150 }, { name: '知林ヶ島', w: 1150 }, { name: '指宿温泉', w: 2450 }, { name: '山川港', w: 3380 }, { name: '西大山', w: 4000 }, { name: '長崎鼻', w: 4800 }],
    pier: { x: 150, w: 96 },
    build: function (env) {
      FW = env.FW; FH = env.FH; LEN = env.LEN; MID_W = env.MID_W; SEED = (env.seed || 7) | 0; N = FW * LEN;
      BAND = env.band || 640; MARG = env.band >= LEN ? 0 : 192;      // env.band は確認用（LEN 以上にすると、帯に分けずに 1 度で作る）
      NB = Math.ceil(LEN / BAND); DONE = new Uint8Array(NB); LEFT = NB;
      var t = performance.now(), k; for (k in TM) delete TM[k];
      GI = new Uint16Array(N); GK = new Uint8Array(N); IDX = null; thumbCv = null;
      packPal(); makeNoise(); plan(); t = lap('plan', t);
      SITE_LIST = sitesPlan(); this.sites = SITE_LIST;
      band(0);
      cv = R.mk(FW, FH); cg = cv.getContext('2d'); img = cg.createImageData(FW, FH); buf = new Uint32Array(img.data.buffer);
    },
    kindAt: function (x, w) { if (!DONE[(w / BAND) | 0] && w >= 0 && w < LEN) band((w / BAND) | 0); return KNAME[GK[(LEN - 1 - w) * FW + x]] || 'sea'; },
    draw: function (g, scroll, t, day) {
      var top = LEN - FH - Math.floor(scroll); top = top < 0 ? 0 : top > LEN - FH ? LEN - FH : top;
      if (LEFT) { need(bandOf(LEN - 1 - top)); need(bandOf(LEN - FH - top)); nextBand(); }
      makeLut(t, day); blit(top, FH, buf);
      cg.putImageData(img, 0, 0); g.drawImage(cv, 0, 0);
    },
    drawOver: function (g, scroll, t, day) {
      if (!STEAM) STEAM = steamPlan();
      drawTrains(g, scroll, t); drawSteam(g, scroll, t); drawBirds(g, t);
    },
    thumb: function (w, h) { thumbCv = R.mk(w, h); thumbFill(); return thumbCv; },
    debug: {
      times: TM,
      all: function () { while (LEFT) nextBand(); },
      strip: function (day) {
        while (LEFT) nextBand();
        var c = R.mk(FW, LEN), g = c.getContext('2d'), im = g.createImageData(FW, LEN);
        makeLut(0, day === undefined ? 1 : day); blit(0, LEN, new Uint32Array(im.data.buffer));
        g.putImageData(im, 0, 0); return c;
      }
    }
  };
})();
