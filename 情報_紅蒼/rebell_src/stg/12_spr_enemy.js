// 敵とアイテムの絵（持ち主: B）: 帝国の機械 14 種（＋元のままの噴石）、アイテム（P・B・H と、ボムの玉 gem）、MEIBUTSU（名物）と pickMeibutsu
//   敵は、大きさ・コマ数・絵の名前を元のまま、中身だけ帝国の機械に描きかえた（設計書 B.1）。動き・当たり・得点は 60_enemies.js のまま。
//   敵弾（ふちの色の丸 ＋ 白い芯）と見まちがえないよう、角ばった形にして、ふち K = #160d2a を 1 ドット取る。丸い 1 色のかたまりにしない。
//   色のもと（本編）: 装甲 #ebe6fb / #b2aadc / #7b72b6、骨組み #241e50、橙 #f8b430、目 赤 #ff2036、ドローンの胴 #9d97c4 / #cfc9e4、目 水色 #37e6ff、噴射 桃 #ff4fb0、旗 紅 #a00a1e に金 #ffd36a
// 哨戒ドローン（grunt）: 四角い胴・左寄りに水色の目・右はしの噴射がコマで点滅
const EN_GRUNT_ROWS = [
  ".KKKKKK.",
  "KLLLLLLK",
  "KCCMMMdK",
  "KCCMMMdP",
  "KMMMMMdP",
  "KdddddDK",
  ".KKKKKK.",
  "..K..K..",
];
const EN_GRUNT_PAL = { K: "#160d2a", L: "#cfc9e4", M: "#9d97c4", d: "#7b72b6", D: "#241e50", C: "#37e6ff", P: "#ff4fb0" };
SPR.grunt0 = makeSprite(EN_GRUNT_ROWS, EN_GRUNT_PAL);
SPR.grunt1 = makeSprite(EN_GRUNT_ROWS, { K: "#160d2a", L: "#cfc9e4", M: "#9d97c4", d: "#7b72b6", D: "#241e50", C: "#37e6ff", P: "#ffd0ec" });

// 旋回ドローン（wavy。絵の名前は元の tengu のまま）: 紅い帯の胴・上のローターがコマで左右に入れかわる・赤い目
const EN_WAVY_PAL = { K: "#160d2a", W: "#ebe6fb", b: "#b2aadc", B: "#7b72b6", A: "#a00a1e", E: "#ff2036", Y: "#ffd36a" };
SPR.tengu0 = makeSprite([
  "WWWWWK.....",
  "...KKKKK...",
  "..KbbbbbK..",
  ".KEEBBBBBK.",
  ".KBBBBBBBK.",
  ".KAAAYAAAK.",
  "..KBBBBBK..",
  "...KKKKK...",
], EN_WAVY_PAL);
SPR.tengu1 = makeSprite([
  ".....KWWWWW",
  "...KKKKK...",
  "..KbbbbbK..",
  ".KEEBBBBBK.",
  ".KBBBBBBBK.",
  ".KAAAYAAAK.",
  "..KBBBBBK..",
  "...KKKKK...",
], EN_WAVY_PAL);

// 浮遊機雷（lantern）: 八角の本体・上下左右にとげ・まん中の警告灯が橙 ⇔ 赤
const EN_MINE_ROWS = [
  "....S....",
  "..FFFFF..",
  ".FDDDDDF.",
  ".FDDYDDF.",
  "SFDYWYDFS",
  "SFDYWYDFS",
  ".FDDYDDF.",
  ".FDDDDDF.",
  "..FFFFF..",
  "....S....",
];
SPR.lantern0 = makeSprite(EN_MINE_ROWS, { S: "#ebe6fb", F: "#7b72b6", D: "#241e50", Y: "#f8b430", W: "#fff0c0" });
SPR.lantern1 = makeSprite(EN_MINE_ROWS, { S: "#ebe6fb", F: "#7b72b6", D: "#241e50", Y: "#ff2036", W: "#ffb0b0" });

// 突撃ミサイル（charger）: 白い胴・紅い先（左）・うしろに橙の噴射
SPR.charger = makeSprite([
  "..KKKKKF.",
  ".AWWWWWKO",
  "aAWWBWWKY",
  ".AWWWWWKO",
  "..KKKKKF.",
], { K: "#160d2a", W: "#ebe6fb", B: "#7b72b6", A: "#a00a1e", a: "#ff5a6a", F: "#7b72b6", O: "#f8b430", Y: "#fff0c0" });
// 追尾機（jet）: 中ボスの後に出る。左向き基準で進行方向へ回して描く。暗くて見えにくかったので明るい白に
SPR.jet = makeSprite([
  "....KAA....",
  "..KWWWWK...",
  "WWCCWWWWbKP",
  "..KWWWWK...",
  "....KAA....",
], { K: "#160d2a", W: "#ebe6fb", b: "#b2aadc", C: "#37e6ff", A: "#a00a1e", P: "#ff4fb0" });

/* --- 海・空から来る帝国の機械（元は鹿児島ゆかりの敵。動きは元のまま） --- */
// トビウオ型の水中ドローン（kibi）: 海から跳ねる。左向き基準で進行方向へ回して描く
SPR.kibi = makeSprite([
  "..FFF...F",
  "SESSSSSFF",
  ".sssss..F",
], { S: "#cfc9e4", s: "#9d97c4", F: "#37e6ff", E: "#ff2036" });
// ドラム缶機雷（buta）: 海面をはねてくる。金の帯 2 本・暗い面に赤い目
SPR.buta = makeSprite([
  "..KKKKKKKK..",
  ".KaAAAAAAAK.",
  ".KYYYYYYYYK.",
  ".KDDDDDAAAK.",
  ".KDEDEDAAAK.",
  ".KaAAAAAAAK.",
  ".KYYYYYYYYK.",
  "..KKKKKKKK..",
  "..FF....FF..",
], { K: "#160d2a", A: "#a00a1e", a: "#d8284a", Y: "#ffd36a", D: "#241e50", E: "#ff2036", F: "#241e50" });
// 対空ミサイル（rocket）: 海岸から真上へ打ち上がる
SPR.rocket = makeSprite([
  "...A...",
  "..AAA..",
  "..AAA..",
  ".KWWWK.",
  ".KWWWK.",
  ".KOOOK.",
  ".KWWWK.",
  ".KWBWK.",
  ".KWWWK.",
  ".KOOOK.",
  "KFWWWFK",
  "FFWWWFF",
  "..DDD..",
], { K: "#160d2a", W: "#ebe6fb", A: "#a00a1e", O: "#f8b430", B: "#7b72b6", F: "#7b72b6", D: "#241e50" });
// 噴石: 桜島の噴火で降ってくる (2コマで赤熱の亀裂がまたたく)。元の絵のまま
const FUNSEKI_PAL = { D: "#74503f", d: "#a07a62", R: "#ff6a28", Y: "#ffd050" };
SPR.funseki0 = makeSprite([
  "..DDD..",
  ".DdDDD.",
  "DDDRDDD",
  "DRDDDdD",
  "DDDDRDD",
  ".DDYDD.",
  "..DDD..",
], FUNSEKI_PAL);
SPR.funseki1 = makeSprite([
  "..DDD..",
  ".DDDRD.",
  "DdDDDDD",
  "DDRDDDD",
  "DDDDdRD",
  ".DYDDD.",
  "..DDD..",
], FUNSEKI_PAL);
// 落下傘機兵（kasa）: 紅い傘に金の筋・ひも・下に小さな機兵（赤い目）
SPR.kasa = makeSprite([
  "...KKKKKK...",
  ".KKaAYYAaKK.",
  "KaAYAAAAYAaK",
  "KAYAAAAAAYAK",
  "KKKKKKKKKKKK",
  ".S........S.",
  "..S.KKKK.S..",
  "...SWWWWS...",
  "....EDDW....",
  "....WWWW....",
  "....DWWD....",
  "....D..D....",
], { K: "#160d2a", A: "#a00a1e", a: "#d8284a", Y: "#ffd36a", S: "#7b72b6", W: "#ebe6fb", D: "#241e50", E: "#ff2036" });
// 滑空爆雷機（tsuru）: 左向きのグライダー。2 コマで翼の上げ下げ
const TSURU_PAL = { K: "#160d2a", W: "#ebe6fb", B: "#7b72b6", A: "#a00a1e", C: "#37e6ff", F: "#b2aadc" };
SPR.tsuru0 = makeSprite([
  ".........AA.....",
  "........WWA.....",
  ".......WWWW.....",
  "..KKKKWWWWWKK...",
  "KCCBBBBBBBBBBKFF",
  "..KKKKKKKKKKK...",
  "................",
  "................",
], TSURU_PAL);
SPR.tsuru1 = makeSprite([
  "................",
  "................",
  "................",
  "..KKKKKKKKKKK...",
  "KCCBBBBBBBBBBKFF",
  "..KKKKWWWWWKK...",
  ".......WWWW.....",
  "........WAA.....",
], TSURU_PAL);
// 砲台ビット（kiriko。紅 / 藍）: 形は元のまま、色を帝国の色に。まん中に目を 1 ドット
const KIRIKO_MAP = [
  "....WWW....",
  "...WRRRW...",
  "..WRrWrRW..",
  ".WRrWRWrRW.",
  "WRrWRRRWrRW",
  "WRWRRKRRWRW",
  "WRrWRRRWrRW",
  ".WRrWRWrRW.",
  "..WRrWrRW..",
  "...WRRRW...",
  "....WWW....",
];
SPR.kirikoR = makeSprite(KIRIKO_MAP, { W: "#ffe9a0", R: "#a00a1e", r: "#ff5a6a", K: "#160d2a" });
SPR.kirikoB = makeSprite(KIRIKO_MAP, { W: "#e8f8ff", R: "#2a4ad8", r: "#37e6ff", K: "#160d2a" });
// 輸送コンテナ機（daikon）: 上にローター・横に旗の印・下に噴射。倒すと自爆子機が 3 つ飛び出す
SPR.daikon = makeSprite([
  "..WWWWWWWWWW..",
  "......KK......",
  ".KKKKKKKKKKKK.",
  "KLLLLLLLLLLLLK",
  "KBBBBBBBDBBDBK",
  "KBAAAABBDBBDBK",
  "KBAYAABBDBBDBK",
  "KBAAAABBDBBDBK",
  "KBBBBBBBDBBDBK",
  "KCCBBBBBDBBDBK",
  "KLLLLLLLLLLLLK",
  ".KKKKKKKKKKKK.",
  "..KK......KK..",
  "..PP......PP..",
  "..P........P..",
], { K: "#160d2a", W: "#ebe6fb", L: "#b2aadc", B: "#7b72b6", D: "#241e50", A: "#a00a1e", Y: "#ffd36a", C: "#37e6ff", P: "#ff4fb0" });
// 自爆子機（komikan）: ひし形（丸にしない。敵弾とまぎれる）。出るのは夜なので、枠は明るい装甲の色（敵弾は「色のふち ＋ 白い芯」、こちらは「白い枠 ＋ 橙の中身」）
SPR.komikan = makeSprite([
  "...D...",
  "..DoD..",
  ".DoOOD.",
  "DEEKOOD",
  ".DOOOD.",
  "..DOD..",
  "...D...",
], { D: "#ebe6fb", K: "#241e50", O: "#f8b430", o: "#ffe9a0", E: "#ff2036" });

// 帝国の飛行船 (大型敵): 元の絵のまま、船体を帝国の色に。旗の赤の中に金を 1 ドット。後部プロペラ (2コマで回転)
const AIRSHIP_PAL = { H: "#7b72b6", h: "#241e50", W: "#ffd88a", P: "#c8ccd8", G: "#8a92a2", R: "#e83030", Y: "#ffd36a" };
SPR.airship0 = makeSprite([
  "........R...........",
  "........YR..........",
  "........h...........",
  ".....hhhhhh.........",
  ".....hWWWWh.........",
  "..hhhhhhhhhhhh......",
  ".hHHHHHHHHHHHHh..P..",
  "hHWWHHWWHHWWHHHh.P..",
  "hHHHHHHHHHHHHHHhGGG.",
  ".hHHHHHHHHHHHHh..P..",
  "..hhHHHHHHHhh....P..",
  "....hhhhhh..........",
], AIRSHIP_PAL);
SPR.airship1 = makeSprite([
  "........R...........",
  "........YR..........",
  "........h...........",
  ".....hhhhhh.........",
  ".....hWWWWh.........",
  "..hhhhhhhhhhhh......",
  ".hHHHHHHHHHHHHh.....",
  "hHWWHHWWHHWWHHHh....",
  "hHHHHHHHHHHHHHHhPGGP",
  ".hHHHHHHHHHHHHh.....",
  "..hhHHHHHHHhh.......",
  "....hhhhhh..........",
], AIRSHIP_PAL);

// (中ボスと僚機ドローンの絵は 13_spr_boss.js — SPR.knight0/1・SPR.knightClone0/1)

SPR.itemP = makeSprite([
  "XXXXXXX",
  "XWWWXXX",
  "XWXXWXX",
  "XWWWXXX",
  "XWXXXXX",
  "XWXXXXX",
  "XXXXXXX",
], { X: "#e83c78", W: "#ffffff" });
SPR.itemB = makeSprite([
  "XXXXXXX",
  "XWWWXXX",
  "XWXXWXX",
  "XWWWXXX",
  "XWXXWXX",
  "XWWWXXX",
  "XXXXXXX",
], { X: "#3cb85c", W: "#ffffff" });
SPR.gem = makeSprite([
  "..C..",
  ".CCC.",
  "CCWCC",
  ".CCC.",
  "..C..",
], { C: "#58d8ff", W: "#ffffff" });
// 回復アイテム: 赤いハート
SPR.itemH = makeSprite([
  ".HH.HH.",
  "HWHHHHH",
  "HWHHHHH",
  "HHHHHHH",
  ".HHHHH.",
  "..HHH..",
  "...H...",
], { H: "#ff3856", W: "#ffc8d4" });
// 鹿児島名物 (得点アイテム): 集めた種類はクリア画面の名物図鑑に並ぶ。しろくまは珍しい
const MEIBUTSU = [
  { name: "さつまいも", pts: 300, w: 30, spr: makeSprite([
    "......YY",
    "....PPYY",
    "..PPPPP.",
    ".PPpPP..",
    "PPPPP...",
    ".PP.....",
  ], { P: "#b04888", p: "#d87ab0", Y: "#ffd85a" }) },
  { name: "桜島小みかん", pts: 400, w: 25, spr: makeSprite([
    "...g...",
    "..gG...",
    ".OOOO..",
    "OOoOOO.",
    "OOOOOO.",
    ".OOOO..",
  ], { O: "#ff9a2a", o: "#ffc86a", G: "#3cb85c", g: "#2a8a44" }) },
  { name: "知覧茶", pts: 500, w: 18, spr: makeSprite([
    ".s...s.",
    "..s.s..",
    "WGGGGGW",
    "WWWWWWW",
    "WWBWWWW",
    ".WWWWW.",
    "..WWW..",
  ], { W: "#f0ead8", G: "#7cc850", B: "#5a8ad8", s: "#d8e8f0" }) },
  { name: "ぢゃんぼ餅", pts: 800, w: 13, spr: makeSprite([
    ".....S.S",
    "....S.S.",
    ".MMMMMM.",
    "MMmMMMMM",
    "MMMMMmMM",
    ".MMMMMM.",
  ], { M: "#c87830", m: "#f0b060", S: "#e8d8a8" }) },
  { name: "黒豚", pts: 1200, w: 9, spr: makeSprite([
    "K.....K",
    "KKKKKKK",
    "KWKKKWK",
    "KKPPPKK",
    "KKpPpKK",
    ".KKKKK.",
  ], { K: "#4a4460", W: "#ffffff", P: "#ff9ab8", p: "#c85a80" }) },
  { name: "しろくま", pts: 2000, w: 5, spr: makeSprite([
    "..WWW..",
    ".WWWWW.",
    "WKWWWKW",
    "WWWRWWW",
    "WOWWWGW",
    ".BBBBB.",
    "..BBB..",
  ], { W: "#ffffff", K: "#3a2a30", R: "#ff4868", O: "#ff9a2a", G: "#7cc850", B: "#6ab8e8" }) },
];
for (const m of MEIBUTSU) m.dark = tintCanvas(m.spr, "#30264a"); // 図鑑の「まだ食べていない」シルエット
const MEIBUTSU_WSUM = MEIBUTSU.reduce((s, m) => s + m.w, 0);
function pickMeibutsu() {
  let r = rng() * MEIBUTSU_WSUM; // [REBELL] Math.random() → rng()
  for (let k = 0; k < MEIBUTSU.length; k++) {
    r -= MEIBUTSU[k].w;
    if (r < 0) return k;
  }
  return 0;
}
