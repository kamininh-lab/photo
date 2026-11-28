// お助けの絵（持ち主: D）: 咲を乗せたマンタ manta0/1、咲 sakiR0/1、水鉄砲の弾 helperShot
//   元の桜島フェリー（SPR.ferry）の置きかえ。イルカは 20_background.js の SPR.dolphin0/1 をそのまま使う
// マンタ（30x8・左向き。上の面は平らで、咲が座る。2 コマ = ひれの先が上下）。背 #3a4a78・腹とふち #9ec2e8・目 #ffffff
const helperPalManta = { B: "#3a4a78", D: "#2a3560", L: "#9ec2e8", W: "#ffffff" };
SPR.manta0 = makeSprite([
  "..L..BBBBBBBBBBBBBBBBB........",
  ".LBBBBBBBBBBBBBBBBBBBBBBB.....",
  "LBWBBBBBBBBBBBBBBBBBBBBBBBB...",
  ".LLDDBBBBBBBBBBBBBBBBDDDLLLLLL",
  "...LLLDDDBBBBBBBBDDDLLL.......",
  "......LLLDDDBBDDDLLL..........",
  ".........LLLDDLLL.............",
  "............LL................",
], helperPalManta);
SPR.manta1 = makeSprite([
  "..L..BBBBBBBBBBBBBBBBB........",
  ".LBBBBBBBBBBBBBBBBBBBBBBB.....",
  "LBWBBBBBBBBBBBBBBBBBBBBBBBB...",
  ".LLDDBBBBBBBBBBBBBBBBDDDLLLLLL",
  "..LLLLDDDDDDDDDDDDDDLLLL......",
  ".....LLLLLLLLLLLLLLLL.........",
  "..............................",
  "..............................",
], helperPalManta);
// 咲（8x10・左向き。0 = 座る、1 = 手をふる）。色は立ち姿（js/09_saki_art.js の idle）から: 髪 #302850（ふちの明るい所 #6a5c90。夜の海に頭がとけないように）・肌 #f8e8e0・上着 #384870、ふち #160d2a
const helperPalSaki = { H: "#302850", h: "#6a5c90", S: "#f8e8e0", E: "#160d2a", J: "#384870", j: "#202850", T: "#c03040", K: "#160d2a", W: "#f8f8f8" };
SPR.sakiR0 = makeSprite([
  "..hhhh..",
  ".hHHHHh.",
  ".SSHHHh.",
  ".ESSHHh.",
  ".SSSHH..",
  "..TJJj..",
  ".SJJJj..",
  "..JJJj..",
  ".KKKKK..",
  "WWKKK...",
], helperPalSaki);
SPR.sakiR1 = makeSprite([
  "..hhhh.S",
  ".hHHHHhS",
  ".SSHHHhJ",
  ".ESSHHhJ",
  ".SSSHHJ.",
  "..TJJj..",
  ".SJJJj..",
  "..JJJj..",
  ".KKKKK..",
  "WWKKK...",
], helperPalSaki);
// 水鉄砲の弾（3x3。担当の間の約束: A の drawPBullets が b.ferry の弾に使う）。水色 #9fe8ff・芯 #ffffff
SPR.helperShot = makeSprite([
  ".C.",
  "CWC",
  ".C.",
], { C: "#9fe8ff", W: "#ffffff" });
