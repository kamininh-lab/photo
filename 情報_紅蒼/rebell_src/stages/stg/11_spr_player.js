// 自機の絵（元の 10_sprites.js から。持ち主: A）: BABY_PAL・playerHead・playerHeadOpen、option・flame・optFlame・burst、pSeg・wing・ピンチ用の赤い写し
//   順番に意味があるのは「playerHead・pSeg・wing → 赤い写し」だけ
// 主人公: 幼竜の玉龍 (まんまるの頭・大きな瞳・ちっちゃな角・ほっぺ・額の宝玉)
const BABY_PAL = { G: "#3fbf7f", J: "#8fefb8", D: "#1f8f5f", W: "#ffffff", K: "#102818", C: "#ffefc0", O: "#ffd23c", R: "#ff9ab8", w: "#d8ffe8", I: "#b02c14" };
SPR.playerHead = makeSprite([
  "..C.....C.......",
  "..GC...CG.......",
  ".GGGGGGGGG......",
  "GGJJJJJJJOG.....",
  "GJJJJWWJJJGG....",
  "GJJJJWKJJJJGG...",
  "GJJJJJJJJRJJG...",
  ".GJJJJJJJJJJGG..",
  ".GGJJJJJJJGGw...",
  "..GGGGGGGGG.....",
  "...DDDDDDD......",
  "................",
], BABY_PAL);
// 口を開けて火を吐く顔 (口内は赤熱)
SPR.playerHeadOpen = makeSprite([
  "..C.....C.......",
  "..GC...CG.......",
  ".GGGGGGGGG......",
  "GGJJJJJJJOG.....",
  "GJJJJWWJJJGG....",
  "GJJJJWKJJJJGG...",
  "GJJJJJJJJRJJG...",
  ".GJJJJJJJJJGGC..",
  ".GGJJJJJIIII....",
  "..GGGGGGGGII....",
  "...DDDDDDD......",
  "................",
], BABY_PAL);

SPR.option = makeSprite([
  ".GGG.",
  "GJJJG",
  "GJWKG",
  "GJJJG",
  ".GGG.",
], { G: "#2f9f6f", J: "#8fefb8", W: "#ffffff", K: "#102818" });
// 火炎ブレス (2コマでゆらめく / 先端が明るい)
const FLAME_PAL = { R: "#e03818", O: "#ff7a20", Y: "#ffd23c", W: "#fff8e0" };
SPR.flame0 = makeSprite([
  "..OYYWW.",
  ".ROYWWWW",
  "..OYYWW.",
], FLAME_PAL);
SPR.flame1 = makeSprite([
  ".R.OYWW.",
  "R.OYWWWW",
  ".R.OYWW.",
], FLAME_PAL);
SPR.optFlame0 = makeSprite(["OYWW"], FLAME_PAL);
SPR.optFlame1 = makeSprite(["RYWW"], FLAME_PAL);
// 口元の炎バースト
SPR.burst0 = makeSprite([
  ".YW...",
  "YWWW..",
  "OWWWW.",
  "YWWW..",
  ".YW...",
], FLAME_PAL);
SPR.burst1 = makeSprite([
  "..YW..",
  ".YWWW.",
  "YOWWWW",
  ".YWWW.",
  "..YW..",
], FLAME_PAL);

// 体節 (自機: 幼竜の短いしっぽ / ボス: 黒紫)
SPR.pSeg = [4, 4, 3, 3, 2, 2].map(r => pixCircle(r, "#3fbf7f", "#1f8f5f"));
// ぱたぱた羽ばたく翼 (2コマ / 付け根は右下寄り(7,5)で固定し背中に接続)
const WING_PAL = { G: "#2f9f6f", J: "#b8ffd0" };
SPR.wing0 = makeSprite([
  ".GG......",
  "GJJG.....",
  "GJJJG....",
  ".GJJJG...",
  "..GJJJG..",
  "....GJJG.",
  ".........",
  ".........",
], WING_PAL);
SPR.wing1 = makeSprite([
  ".........",
  ".........",
  ".........",
  ".........",
  "....GGGG.",
  ".GGJJJJG.",
  "GJJJJGG..",
  ".GGG.....",
], WING_PAL);
// ピンチ (HP1) の赤点滅用
SPR.pSegRed = SPR.pSeg.map(c => tintCanvas(c, "#ff2838"));
SPR.playerHeadRed = tintCanvas(SPR.playerHead, "#ff2838");
SPR.playerHeadOpenRed = tintCanvas(SPR.playerHeadOpen, "#ff2838");
SPR.wingRed0 = tintCanvas(SPR.wing0, "#ff2838");
SPR.wingRed1 = tintCanvas(SPR.wing1, "#ff2838");

// ---- ここから下は新規（喜入のシューティング。持ち主: A）----
// 蒼の弾（青い炎）: 元の flame0/1 と同じドットで、色の表だけ替える
const FLAME_A_PAL = { R: "#1858e0", O: "#37a8ff", Y: "#9fe8ff", W: "#ffffff" };
SPR.flameA0 = makeSprite([
  "..OYYWW.",
  ".ROYWWWW",
  "..OYYWW.",
], FLAME_A_PAL);
SPR.flameA1 = makeSprite([
  ".R.OYWW.",
  "R.OYWWWW",
  ".R.OYWW.",
], FLAME_A_PAL);
// 紅の弾（大きい炎。先が三日月）: 色は元の炎のまま
SPR.flameK0 = makeSprite([
  ".....OYW..",
  ".R..OOYYW.",
  "R.ROOYYWWW",
  ".R..OOYYW.",
  ".....OYW..",
], FLAME_PAL);
SPR.flameK1 = makeSprite([
  "....ROYW..",
  "..R.OOYYW.",
  ".R.ROOYWWW",
  "..R.OOYYW.",
  "....ROYW..",
], FLAME_PAL);

// 竜の背の二人。色は本編の立ち絵（kurenai-sprites / aoi-sprites）の髪と服から拾った
//   o ふち / H 髪 / h 髪の明るい所 / d 髪の影 / S 肌 / K 目 / P 服 / p 服の明るい所 / D 手ぶくろ・くつ / B 刃 / W 刃の光 / b 柄・つば
const RIDER_K_PAL = { o: "#160d2a", H: "#f0683a", h: "#ffa25a", d: "#b83a2a", S: "#ffd9b8", K: "#3a1430", P: "#e8408c", p: "#ff8ac0", D: "#2a1438", B: "#e8e4f4", W: "#ffffff", b: "#8a6a5a" };
const RIDER_A_PAL = { o: "#160d2a", H: "#2f5cf0", h: "#6a9cff", d: "#10249c", S: "#ffd9b8", K: "#1a1440", P: "#8a4ac8", p: "#c88aff", D: "#1a1a3a", B: "#e8f4ff", W: "#ffffff", b: "#37e6ff" };
// 前の席（11x11。体は 2〜8 列・2〜10 行。基準は体の下のまん中 = 5 列めの下）。紅 = 大鎌を上へかまえる（刃は頭の上）
SPR.riderK0 = makeSprite([
  "....WBBB...",
  "...b...BB..",
  "...bhHHh.B.",
  "..HbHHHHH..",
  "..HHHSSKS..",
  "...HHSSSS..",
  "...SPPPp...",
  "...bPPPSS..",
  "..b.PPP....",
  "....PDDP...",
  "...DD..DD..",
], RIDER_K_PAL);
SPR.riderK1 = makeSprite([
  "....WBBB...",
  "...b...BB..",
  "..hbHHHh.B.",
  ".H.bHHHHH..",
  "..HHHSSKS..",
  "..H.HSSSS..",
  "...SPPPp...",
  "...bPPPSS..",
  "..b.PPP....",
  "....PDDP...",
  "...DD..DD..",
], RIDER_K_PAL);
// 蒼 = 刀を前へ（刃先は体から 2 ドット）。うしろ髪（ポニーテール）が風になびく
SPR.riderA0 = makeSprite([
  "...........",
  "...........",
  "..d.hHHh...",
  ".dHHHHHHH..",
  ".dH.HSSKS..",
  "..d.HSSSS..",
  "....PPPp...",
  "....PPPSbBW",
  "....PPP....",
  "....PDDP...",
  "...DD..DD..",
], RIDER_A_PAL);
SPR.riderA1 = makeSprite([
  "...........",
  "...........",
  ".d..hHHh...",
  "dHHHHHHHH..",
  ".d..HSSKS..",
  "....HSSSS..",
  "....PPPp...",
  "....PPPSbBB",
  "....PPP....",
  "....PDDP...",
  "...DD..DD..",
], RIDER_A_PAL);
// 後ろの席（7x8。前かがみでつかまる。基準は下のまん中 = 3 列めの下）
SPR.riderKb = makeSprite([
  "..hHH..",
  "BHHHHH.",
  "BHHSKS.",
  ".bHSSS.",
  "b.PPPSS",
  "..PPP..",
  "..PDP..",
  ".DD.DD.",
], RIDER_K_PAL);
SPR.riderAb = makeSprite([
  "..hHH..",
  "dHHHHH.",
  "dHHSKS.",
  ".d.SSS.",
  "..PPPSS",
  ".bPPP..",
  "b.PDP..",
  ".DD.DD.",
], RIDER_A_PAL);
// 倒れている（8x6。うつぶせで後ろの席に乗せたまま。基準は下のまん中 = 4 列めの下）
SPR.riderKd = makeSprite([
  "........",
  ".....HH.",
  "..PPHHHH",
  "DDPPPHHS",
  ".S....S.",
  "........",
], RIDER_K_PAL);
SPR.riderAd = makeSprite([
  "........",
  ".....HH.",
  ".dPPHHHH",
  "DDPPPHHS",
  ".S....S.",
  "........",
], RIDER_A_PAL);
