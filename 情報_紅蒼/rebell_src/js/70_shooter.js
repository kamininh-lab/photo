// このファイルは make_shooter.py が作る。直すときは rebell_src/stg の中を直す（ここを直しても、次のビルドで上書きされる）。
// 第2章 第3話（喜入）のシューティング。元の作品「玉龍 -GYOKURYU-」を、REBELL の状態 'shoot' として動かす（R.Shooter。つなぎは stg/90_rebell.js）。
(function () {
'use strict';
// ==== stg/00_head.js ====
// 頭・定数・小物（元の 89〜148 行）。画面の DOM（#wrap・#scan・#schoolBtn・fitScreen とそのリスナー）は外した。
// 元の作品は 龍\gyokuryushot3x.html「玉龍 -GYOKURYU-」。直した行には [REBELL] の印（R( → rnd( の改名 156 か所だけは印なし）

/* ============================================================
   玉龍 -GYOKURYU-  和風弾幕横スクロールSTG (SFC風ドット絵版)
   移動: 矢印 / WASD   ショット: Z / Space   ボム: X
   低速: Shift   ポーズ: Esc / P   ミュート: M   走査線: V
   ============================================================ */
// [REBELL] ↑ は元の作品の操作。REBELL では RB.input から読む（35_input.js・90_rebell.js）: 移動 = 矢印 / WASD、
//   ショット = Z / J / Space / U / I / G、ボム = X / K / F / V、低速 = Shift / L / C、ポーズ = Esc / P。ミュート（M）は REBELL が受ける。走査線は無い

// [REBELL] REBELL 本体。この関数の中では R という名前を定義しない（元の R = Math.round は rnd に改名した。下）
const RB = window.REBELL, G = RB.game;
const DEBUG = { god: false }; // [REBELL] 確認用の旗（RB.Shooter.debug）。god = true なら被弾しない

const canvas = document.createElement("canvas"); // [REBELL] 元は画面の #game。320x180 の裏キャンバスに描き、RB.Shooter.draw が表示用へ映す
canvas.width = 320; canvas.height = 180;         // [REBELL]
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
// [REBELL] ここにあった #scan・#wrap・fitScreen と画面まわりのリスナー、#schoolBtn（外のページへ飛ぶボタン）とそのラベル作りは外した
const W = 320, H = 180;
const STEP = 1 / 60;
const TAU = Math.PI * 2;

/* ---------------- ユーティリティ ---------------- */
// [REBELL] 乱数の元を 1 つにまとめた。ふだんは Math.random。RB.Shooter.seed(n) で、固定の種の乱数に替えられる（90_rebell.js）
let rngSrc = Math.random;
function rng() { return rngSrc(); }
const rand = (a, b) => a + rng() * (b - a); // [REBELL] Math.random() → rng()
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist2 = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; };
const hit = (ax, ay, ar, bx, by, br) => dist2(ax, ay, bx, by) < (ar + br) * (ar + br);
const rnd = Math.round; // [REBELL] 元の名前は R。REBELL 本体の R（window.REBELL）とまぎれないよう改名した（呼び出しも全部 rnd(）
// ==== stg/05_tools.js ====
// 文字と絵の道具（元の 150〜265 行）: 3x5 の数字フォント drawText、makeSprite、pixCircle、bulletSprite、blit、blitScaled、trailPush、tintCanvas（75_update_hud.js から移した）
/* ---------------- ビットマップフォント (3x5) ---------------- */
const FONT = {
  "0": "111101101101111", "1": "010110010010111", "2": "111001111100111",
  "3": "111001111001111", "4": "101101111001001", "5": "111100111001111",
  "6": "111100111101111", "7": "111001010010010", "8": "111101111101111",
  "9": "111101111001111", "U": "101101101101111", "P": "111101111100100",
  "M": "101111111101101", "A": "111101111101101", "X": "101101010101101",
  "H": "101101111101101", "I": "111010010010111", "!": "010010010000010",
  "+": "000010111010000", "x": "000101010101000", "-": "000000111000000",
  "B": "110101110101110",
};
function drawText(str, x, y, color, scale) {
  scale = scale || 1;
  ctx.fillStyle = color;
  let cx = rnd(x);
  const cy = rnd(y);
  for (const ch of str) {
    const g = FONT[ch];
    if (g) {
      for (let i = 0; i < 15; i++) {
        if (g[i] === "1") ctx.fillRect(cx + (i % 3) * scale, cy + Math.floor(i / 3) * scale, scale, scale);
      }
    }
    cx += 4 * scale;
  }
  return cx - rnd(x);
}
const textW = (str, scale) => str.length * 4 * (scale || 1) - (scale || 1);

/* ---------------- スプライト工房 ---------------- */
function makeSprite(rows, pal) {
  const h = rows.length;
  let w = 0;
  for (const r of rows) w = Math.max(w, r.length);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < rows[y].length; x++) {
      const col = pal[rows[y][x]];
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
  }
  return c;
}
function pixCircle(r, main, shade) {
  const s = r * 2 + 1;
  const c = document.createElement("canvas");
  c.width = s; c.height = s;
  const g = c.getContext("2d");
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r + 0.4) {
        g.fillStyle = (shade && x + y > r * 0.7) ? shade : main;
        g.fillRect(x + r, y + r, 1, 1);
      }
    }
  }
  return c;
}
const bulletCache = {};
// 敵弾の絵: ふちの色の丸 ＋ 白い芯。[喜入] ふちの外がわに、もう 1 ドットの暗い輪を足した（夕焼けの空に、赤・桃・橙のふちがとけて見えなかったため）。
//   絵は (2r+1) 角 → (2r+3) 角になる。ふちと芯の形・色、当たりの半径は元のまま（blit はまん中を合わせるので、位置も変わらない）
const BULLET_HALO = "#1a0a2a";
function bulletSprite(rim, core, r) {
  const key = rim + "|" + core + "|" + r;
  if (bulletCache[key]) return bulletCache[key];
  const q = r + 1;
  const s = q * 2 + 1;
  const c = document.createElement("canvas");
  c.width = s; c.height = s;
  const g = c.getContext("2d");
  for (let y = -q; y <= q; y++) {
    for (let x = -q; x <= q; x++) {
      const d = x * x + y * y;
      if (d <= r * r + 0.4) {
        g.fillStyle = d <= (r * 0.55) * (r * 0.55) + 0.4 ? core : rim;
        g.fillRect(x + q, y + q, 1, 1);
      } else if (d <= q * q + 0.4) {
        g.fillStyle = BULLET_HALO;
        g.fillRect(x + q, y + q, 1, 1);
      }
    }
  }
  bulletCache[key] = c;
  return c;
}
function blit(spr, x, y) {
  ctx.drawImage(spr, rnd(x - spr.width / 2), rnd(y - spr.height / 2));
}
function blitScaled(spr, x, y, sc) {
  ctx.drawImage(spr, rnd(x - spr.width * sc / 2), rnd(y - spr.height * sc / 2), spr.width * sc, spr.height * sc);
}
// [喜入] ここにあった dotLabel（かな・漢字を絵の中に描く道具。MS Gothic 頼み）は外した。字はぜんぶ HUD の層（85_hud.js）
// 龍の軌跡を記録する。止まっていても向かい風で体としっぽが後ろ (左) へたなびく
function trailPush(trail, x, y, cap) {
  const prev = trail[0];
  const drift = Math.max(0, 1.2 - (prev ? x - prev.x : 0));
  if (drift > 0) for (const p of trail) p.x -= drift;
  trail.unshift({ x, y });
  if (trail.length > cap) trail.length = cap;
}
/* --- 絵を 1 色で塗った複製を作る（スプライト作りが読みこみ時に使う） --- */ // [REBELL] 元の見出しは「書道風タイトル」。この先にあったタイトルの絵は外した
function tintCanvas(src, color) {
  const c = document.createElement("canvas");
  c.width = src.width; c.height = src.height;
  const g = c.getContext("2d");
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}
// ==== stg/10_sprites.js ====
// スプライトの共通の部分（元の 267〜921 行のうち）: SPR の入れ物、HUD のハート（heart・heartE）、EMO（感情アイコン）、scaleSprite、EXP_FRAMES（爆発）。持ち主: 共通（だれも直さない）
//   絵そのものは持ち主ごとの断片に分けた: 11_spr_player.js（A 自機）/ 12_spr_enemy.js（B 敵・アイテム・名物）/ 13_spr_boss.js（C ボス）/ 14_spr_helper.js（D お助け）
//   tintCanvas は 05_tools.js にある
/* --- 各種スプライト定義 --- */
const SPR = {};
// HUD のハート。感情アイコン EMO.heart が読みこみ時に使うので、ここ（共通）に置く（元は、アイテムの絵のならびにあった）
SPR.heart = makeSprite([
  ".H.H.",
  "HWHHH",
  "HHHHH",
  ".HHH.",
  "..H..",
], { H: "#ff4868", W: "#ffb8c8" });
SPR.heartE = makeSprite([
  ".H.H.",
  "HHHHH",
  "HHHHH",
  ".HHH.",
  "..H..",
], { H: "#412136" });
// 感情アイコン (幼竜の頭の上にぴょこっと出る)
const EMO_PAL = { R: "#ff4858", Y: "#ffe23c", W: "#ffffff", B: "#8ad8ff" };
const EMO = {
  excl: makeSprite(["RR", "RR", "RR", "RR", "..", "RR"], EMO_PAL),
  heart: SPR.heart,
  note: makeSprite(["..YYY", "..Y.Y", "..Y..", "YYY..", "YYY.."], EMO_PAL),
  sweat: makeSprite([".B.", ".B.", "BBB", "BWB", "BBB", ".B."], EMO_PAL),
  anger: makeSprite([".R.R.", "RR.RR", ".....", "RR.RR", ".R.R."], EMO_PAL),
  star: makeSprite(["..Y..", "..Y..", "YYWYY", "..Y..", "..Y.."], EMO_PAL),
  zs: makeSprite(["WWW", ".W.", "WWW"], EMO_PAL),
  zb: makeSprite(["WWWW", "..W.", ".W..", "WWWW"], EMO_PAL),
};
const EMO_SHADOW = {};
for (const k in EMO) EMO_SHADOW[k] = tintCanvas(EMO[k], "#1a1024");
function scaleSprite(src, k) {
  const c = document.createElement("canvas");
  c.width = src.width * k; c.height = src.height * k;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

/* --- 爆発アニメ (5フレーム, 手続き生成) --- */
const EXP_FRAMES = (() => {
  const frames = [];
  const cols = ["#fff8e0", "#ffd23c", "#ff8a2a", "#e04020"];
  for (let f = 0; f < 5; f++) {
    const rr = 4 + f * 3;
    const s = rr * 2 + 1;
    const c = document.createElement("canvas");
    c.width = s; c.height = s;
    const g = c.getContext("2d");
    const inner = f < 2 ? 0 : (f - 1) * 2.5;
    for (let y = -rr; y <= rr; y++) {
      for (let x = -rr; x <= rr; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= rr && d >= inner) {
          const band = d / rr;
          const density = (1 - f * 0.14) * (1.15 - band * 0.55);
          if (rng() < density) { // [REBELL] Math.random() → rng()
            const ci = Math.min(3, Math.floor(band * 2.2 + f * 0.5));
            g.fillStyle = cols[ci];
            g.fillRect(x + rr, y + rr, 1, 1);
          }
        }
      }
    }
    frames.push(c);
  }
  return frames;
})();
// ==== stg/11_spr_player.js ====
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
// ==== stg/12_spr_enemy.js ====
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
// ==== stg/13_spr_boss.js ====
// ボスの絵（持ち主: C）: 帝国の機械竜の頭（bossHead・暴走の bossHeadRun）、竜の背の機兵（knight）、中ボスの機兵長（dknight）、僚機ドローン（knightClone）、体節（bSeg）
//   絵の名前（SPR.◯◯）は元の作品のまま。中身だけ、帝国の機械に描きかえた（設計書 C.1〜C.3）
//   順番に意味があるのは「bossHead → bossHeadBig」だけ（scaleSprite は 10_sprites.js の関数宣言なので、先に呼べる）
// ボスの名前の表（担当の間の約束）。名前を替えるときは、ここ 1 か所だけ直す（口上と会話の文には名前を入れていない）。
//   mid = 中ボス / boss = ボス / rage = 暴走（第二形態）/ warn = WARNING の副題（F が HUD の層に描く）
const BOSS_NAMES = {
  mid:  "帝国機兵長 グリフォン",
  boss: "帝国機竜 リヴァイアサン",
  rage: "暴走機竜 リヴァイアサン",
  warn: "―― 帝国機竜、錦江湾ヨリ来タル ――"
};
// 帝国の機械の色（中ボス・背の機兵・機竜で同じ表を使う。同じ部隊に見えるように）
// A 明るい装甲 / B 中の装甲 / D 暗い装甲 / K 骨組み / U ふち / O 橙（肩・角・放熱板）/ J 噴射 / j 噴射の弱い所 / F 赤い旗 / f 旗の影 / E 目（消えているときの色）/ r 目（機竜）/ W 目の光 / H 赤い熱
const BOSS_PAL = {
  A: "#ebe6fb", B: "#b2aadc", D: "#7b72b6", K: "#241e50", U: "#160d2a",
  O: "#f8b430", J: "#ff4fb0", j: "#ffb0dc", F: "#a00a1e", f: "#6c0614",
  E: "#8a1428", r: "#ff2036", W: "#ffd0d0", H: "#ff5a3a",
};
// 帝国機竜の頭（16x11・左向き）。装甲の上あご・骨組みの下あご・赤い目 2x1・橙の角（アンテナ）
SPR.bossHead = makeSprite([
  "............O..O",
  ".........UUUOOO.",
  "......UUUAAAUO..",
  "...UUUAKKKABBU..",
  ".UUAAAArrKABBDU.",
  "UAAAAAAAKKABDDU.",
  "UABAAAAAAABBDDU.",
  ".UAUAUAUKKBDDU..",
  "..KKKKKKKKDDU...",
  "..UDADADDDDU....",
  "...UUUUUUUU.....",
], BOSS_PAL);
// 暴走した機竜の頭: 目が 3x2 に開き、装甲にひび（骨組みの色）と赤い熱
SPR.bossHeadRun = makeSprite([
  "............O..O",
  ".........UUUOOO.",
  "......UUUAKAUO..",
  "...UUUAKKKHKBU..",
  ".UUAAAArrrKBHDU.",
  "UAAKAAArrrKHDDU.",
  "UABAKAAAAKBBDKU.",
  ".UAUAUAUKKBHDU..",
  "..KHHHHHHKDDU...",
  "..UDADADDKDU....",
  "...UUUUUUUU.....",
], BOSS_PAL);

// 竜の背の機兵（16x15・2 コマ）。中ボスと同じ機兵に見える色。長いライフルを左へ（銃口は絵のまん中から (-9, -2)。drawBoss がそこを光らせる）
SPR.knight0 = makeSprite([
  "......O.........",
  ".....KAK........",
  "....KAAAK..F....",
  "....KABAK.FFF...",
  "...KrrKAK.FFFF..",
  "....KBAKOOfFFFF.",
  "ABBBBBBKAOOfFF..",
  "...OABBBAKfFFF..",
  "...KABBBAK.fF...",
  "...KDBBBDK..F...",
  "....KDBDK.......",
  "....KAKAK.......",
  "...KAK.KAK......",
  "...KDK.KDK......",
  "....K...K.......",
], BOSS_PAL);
SPR.knight1 = makeSprite([
  "......O.........",
  ".....KAK........",
  "....KAAAK.......",
  "....KABAK..FF...",
  "...KrrKAK.FFFF..",
  "....KBAKOOfFFFFF",
  "ABBBBBBKAOOfFFF.",
  "...OABBBAKfFF...",
  "...KABBBAK.fFF..",
  "...KDBBBDK...F..",
  "....KDBDK.......",
  "....KAKAK.......",
  "...KAK.KAK......",
  "...KDK.KDK......",
  "....K...K.......",
], BOSS_PAL);
// 中ボス: 帝国の機兵長（20x18・2 コマ）。空を飛ぶ大きめの機兵。背に噴射つきの翼（コマで噴射が点滅）、肩に橙、赤い旗（背の機兵と同じ印）、左へライフル。
//   目は絵のまん中から (-7, -4) に 2x1（drawBoss が、そこに赤を明滅させる）
SPR.dknight0 = makeSprite([
  "....O...........DD..",
  "....OO.........DBD..",
  "...KAAK.......DBBDJ.",
  "..KAAAAK.....DBBDJJj",
  "..KABBAK....DBBDKJj.",
  "..KEEKAKK..DBBDK....",
  "...KBBAKOODBBDK.....",
  "..KKAAAOOOOKKFF.....",
  "ABBBBBBBKAOOKfFFF...",
  "..KOABBBBAKKfFFFFF..",
  "...KABBBBAK.fFFFF...",
  "...KDBBBBDK..fFFF...",
  "....KDBBDKK...fFF...",
  "....KAAKAAK....fF...",
  "....KBK.KBK.....F...",
  "....KBK.KBK.........",
  "...KDDK.KDDK........",
  "....Jj...Jj.........",
], BOSS_PAL);
SPR.dknight1 = makeSprite([
  "....O...........DD..",
  "....OO.........DBD..",
  "...KAAK.......DBBDj.",
  "..KAAAAK.....DBBDJ..",
  "..KABBAK....DBBDKj..",
  "..KEEKAKK..DBBDK....",
  "...KBBAKOODBBDK.....",
  "..KKAAAOOOOKKF......",
  "ABBBBBBBKAOOKfFF....",
  "..KOABBBBAKKfFFFF...",
  "...KABBBBAK.fFFFFF..",
  "...KDBBBBDK..fFFFF..",
  "....KDBBDKK...fFFF..",
  "....KAAKAAK....fFF..",
  "....KBK.KBK.....fF..",
  "....KBK.KBK.........",
  "...KDDK.KDDK........",
  "....j....j..........",
], BOSS_PAL);
// 僚機ドローン（12x12・2 コマ）。中ボスの体力が半分になると 2 機来る（敵の種類の名前は kclone のまま。60_enemies.js が描く）。
//   敵弾（丸くて芯が明るい）と見まちがえないよう、上下にひれのある角ばった形。色は本編のドローン（胴は藤色・目は水色・噴射は桃色）
// L 明るい胴 / M 胴 / C 目 / c 目の光
const BOSS_DRONE_PAL = { K: "#241e50", L: "#cfc9e4", M: "#9d97c4", C: "#37e6ff", c: "#d8fbff", J: "#ff4fb0", j: "#ffb0dc", O: "#f8b430" };
SPR.knightClone0 = makeSprite([
  "......KKKK..",
  ".....KLLMK..",
  "....KLMMK...",
  ".KKKKLMMKKK.",
  "KLLLLLMMMMKJ",
  "KcCKLMMMMMKJ",
  "KCCKLMMMMMKj",
  "KLLLLMMMMMK.",
  ".KKKKLMMKKK.",
  "....KOMMK...",
  ".....KMMMK..",
  "......KKKK..",
], BOSS_DRONE_PAL);
SPR.knightClone1 = makeSprite([
  "......KKKK..",
  ".....KLLMK..",
  "....KLMMK...",
  ".KKKKLMMKKK.",
  "KLLLLLMMMMKj",
  "KcCKLMMMMMKJ",
  "KCCKLMMMMMKJ",
  "KLLLLMMMMMK.",
  ".KKKKLMMKKK.",
  "....KOMMK...",
  ".....KMMMK..",
  "......KKKK..",
], BOSS_DRONE_PAL);

// 機竜の体節（半径 7 → 2 の円 12 個）。元の暗い紫は夜空にとけたので、明るい藤色に
SPR.bSeg = [7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 2].map(r => pixCircle(r, "#7b72b6", "#241e50"));
// 暴走の赤い点滅に使う、赤く焼けた体節（drawBoss が、6f ごとに 3 つおきの体節をこれに替える → 赤い熱が体を流れて見える）
SPR.bSegHot = [7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 2].map(r => pixCircle(r, "#ff5a3a", "#a00a1e"));
// 元の裏ボス（2 倍の大きさ）の絵。暴走は大きくしないので、いまは使わない（boss.big を true にしたときだけ drawBoss が使う）
SPR.bSegBig = [14, 12, 12, 10, 10, 8, 8, 6, 6, 4, 4, 4].map(r => pixCircle(r, "#7b72b6", "#241e50"));
SPR.bossHeadBig = scaleSprite(SPR.bossHeadRun, 2);
// ==== stg/14_spr_helper.js ====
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
// ==== stg/20_background.js ====
// 背景（元の 923〜1902 行を、喜入の石油基地の沖に作り替えた。持ち主: D）: updateBg / drawBg / dayProgress / resetBg(fromCkpt) / INTRO_CAPTION
//   元のまま: 空と海・夕日・月・星・流れ星・桜島と開聞岳（絵）・噴煙と噴火・雲・鳥・光の道・さざ波・クジラ・背景のイルカ・漁船・灰・花火・稲妻
//   替えた:   海岸線（鳥居・松・西郷像・駅ビルの観覧車 → 岸壁・タンクの列・配管・管理棟・炎の塔・帝国の旗）、桜の花びら → 火の粉
//   足した:   探照灯（夜）、沖の桟橋とタンカー、基地の灯り・炎・煙・旗のはためき、漁船の贈り物（元は列車が投げた回復）
//   外した:   列車と市電・蛍・雨、タイトル用の枝。会社の名前やマークは描かない
//   新しく足した最上位の名前は bgK… / BGK_…（設計書 0.3）
/* ---------------- 背景の事前描画 ---------------- */
// 海岸線の層の幅（元は、でこぼこの稜線の刻みから決めていた。幅 656 はそのまま）
const RIDGE_STEP = 8;
const RIDGE_N = Math.ceil(W / RIDGE_STEP) * 2 + 2;
const LAYER_W = RIDGE_N * RIDGE_STEP;

/* --- 錦江湾と桜島（喜入の沖から見る） --- */
const HORIZON = 128;      // 水平線
const VOLC_W = 640;       // 桜島レイヤー幅 (ループ)
const CRATER = { x: 208, y: 81 };

SPR.boat = makeSprite([
  "....L....",
  "....M....",
  "....M....",
  "BBBBBBBBB",
  ".BBBBBBB.",
], { B: "#150d24", M: "#2a1a34", L: "#ffd23c" });

// 桜島 (北岳〜南岳の稜線 + リムライト + 海面への映り込み)
// 夕焼け版と夜版を作り、ステージ進行でクロスフェードする
function makeVolcano(bodyColor, rimColor, reflColor, farColor) {
  const c = document.createElement("canvas");
  c.width = VOLC_W; c.height = H;
  const g = c.getContext("2d");
  const pts = [
    [0, 127], [46, 127], [76, 117], [108, 103], [138, 92], [162, 84],
    [182, 86], [200, 79], [214, 83], [228, 90], [246, 87], [262, 93],
    [288, 105], [318, 117], [348, 124], [382, 127], [VOLC_W, 127],
  ];
  const yAt = (x) => {
    for (let k = 0; k < pts.length - 1; k++) {
      if (x >= pts[k][0] && x <= pts[k + 1][0]) {
        const t = (x - pts[k][0]) / ((pts[k + 1][0] - pts[k][0]) || 1);
        return pts[k][1] * (1 - t) + pts[k + 1][1] * t;
      }
    }
    return 127;
  };
  for (let x = 0; x < VOLC_W; x++) {
    const y = Math.round(yAt(x));
    if (y >= HORIZON - 1) continue;
    g.fillStyle = rimColor;
    g.fillRect(x, y, 1, 1);
    g.fillStyle = bodyColor;
    g.fillRect(x, y + 1, 1, HORIZON - (y + 1));
    // 山裾の霞 (ディザ)
    if ((x + HORIZON) % 2 === 0) g.clearRect(x, HORIZON - 2, 1, 1);
    if (x % 3 === 0) g.clearRect(x, HORIZON - 3, 1, 1);
    // 湾への映り込み (ディザ反転)
    const rh = Math.min(Math.floor((HORIZON - y) * 0.4), 20);
    g.fillStyle = reflColor;
    for (let ry = 0; ry < rh; ry++) {
      if ((x + ry) % 2 === 0) g.fillRect(x, HORIZON + 1 + ry, 1, 1);
    }
  }
  // 開聞岳 (薩摩富士): 湾のずっと奥に、きれいな円錐形が小さく霞む
  const kx = 524, kh = 17, kw = 36;
  for (let x = kx - kw; x <= kx + kw; x++) {
    const t = 1 - Math.abs(x - kx) / kw;
    const y = Math.round(HORIZON - 1 - kh * Math.pow(t, 1.3));
    if (y >= HORIZON - 1) continue;
    g.fillStyle = farColor;
    g.fillRect(x, y, 1, HORIZON - y);
    if ((x + HORIZON) % 2 === 0) g.clearRect(x, HORIZON - 1, 1, 1); // 裾の霞
    for (let ry = 0; ry < 4; ry++) {
      if ((x + ry) % 2 === 0) g.fillRect(x, HORIZON + 1 + ry, 1, 1); // 海への映り込み
    }
  }
  return c;
}
const volcanoSunset = makeVolcano("#3a1c3c", "#e06848", "#2a1438", "#8a3c4c");
const volcanoNight = makeVolcano("#2c1838", "#6e3a5e", "#1a0f2e", "#3c2450");

// 手前の海岸線: 喜入の石油基地（岸壁・タンクの列・配管・管理棟・炎の塔・旗ざお）。影絵の色は元と同じ #0b0518。
//   夜の海は影絵とほぼ同じ暗さなので、ふちの線の色だけがちがう 2 枚（夕 = 桜島の夕のふち #e06848 / 夜 = 夜のふち #6e3a5e）を作り、
//   空と同じく nightT で重ねる。
//   海面を使う敵（水中ドローン y 158・ドラム缶機雷 147・噴石 152〜168）やお助け（咲 150）と取りちがえないよう、
//   タンク・建物・岸壁の上端は y 160 まで。それより上に出るのは、炎の塔・旗・アンテナ・積み出しの腕のような細い物だけ
const BGK_QY = 170;       // 岸壁の上の面
const bgKLamps = [], bgKReds = [], bgKFlags = [], bgKFlares = [], bgKBeams = [];      // 動く飾りの位置（海岸線の層の座標。1 枚目を作るときに集める）
function bgKMakeShore(rim, edge, collect) {
  const c = document.createElement("canvas");
  c.width = LAYER_W; c.height = H;
  const g = c.getContext("2d");
  const QY = BGK_QY, DARK = "#0b0518", BACK = "#1a0f2e", STEEL = "#24163a";
  const px = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  // 岸壁（上の面にふちの線、下に杭の影）
  px(DARK, 0, QY, LAYER_W, H - QY);
  px(edge, 0, QY, LAYER_W, 1);
  for (let x = 6; x < LAYER_W; x += 16) px(STEEL, x, QY + 3, 1, H - QY - 3);
  // 丸いタンク（横から見た形。平たい胴に、ゆるい丸屋根）。top = 屋根のてっぺんの y。back = 奥の列（少し明るい色で、1 ドット高い）
  function tank(x, w, top, back) {
    const col = back ? BACK : DARK;
    px(col, x, top + 2, w, QY - top - 2);               // 胴
    px(col, x + 2, top + 1, w - 4, 1);                  // 屋根の肩
    px(rim, x + 7, top, w - 14, 1);                     // 屋根のふくらみ（ふちの線）
    px(rim, x + 2, top + 1, 5, 1); px(rim, x + w - 7, top + 1, 5, 1);
    px(rim, x, top + 2, 2, 1);                          // 左の肩
    px(rim, x, top + 3, 1, back ? 1 : 3);
    if (!back) {
      for (let k = 0; k < 3; k++) px(STEEL, x + w - 6 - k * 4, QY - 2 - k * 2, 3, 1);      // らせん階段
      px(STEEL, x + w - 1, top + 3, 1, QY - top - 3);   // 右の影
      if (collect) { bgKLamps.push([x + w - 4, top + 4]); bgKReds.push([x + (w >> 1), top - 1]); }
    }
  }
  function row(x0, n, pitch) {
    for (let i = 0; i < n - 1; i++) tank(x0 + 20 + i * pitch, 30, 160, true);
    for (let i = 0; i < n; i++) tank(x0 + i * pitch, 32, 161, false);
  }
  // 炎の出る塔（骨組みの塔）。tip = 炎のいちばん上の y。塔そのものは tip + 4 から岸壁まで
  function stack(x, tip) {
    const top = tip + 4;
    for (let y = top; y < QY; y++) {
      px(edge, x - 1, y, 1, 1);
      px(DARK, x + 1, y, 1, 1);
      if ((y - top) % 3 === 0) px(DARK, x, y, 1, 1);    // 筋かい
    }
    px(DARK, x - 1, top, 3, 2);
    for (let y = top + 9; y < QY - 14; y += 10) px(DARK, x - 2, y, 5, 1);                  // 踊り場
    for (let k = 0; k <= 13; k++) {                     // すそ
      px(edge, x - 1 - Math.round(k / 3), QY - 13 + k, 1, 1);
      px(DARK, x + 1 + Math.round(k / 3), QY - 13 + k, 1, 1);
    }
    px(DARK, x - 5, QY - 5, 11, 1);
    if (collect) { bgKFlares.push([x, tip]); bgKReds.push([x + 3, top + 9]); }
  }
  function flagPole(x) {
    px(edge, x, QY - 13, 1, 13);
    if (collect) bgKFlags.push([x, QY - 13]);
  }
  // A: タンクの列（x 6〜198）
  row(6, 5, 40);
  flagPole(201);
  // B: 配管・高い炎の塔・管理棟（x 204〜308）
  for (let x = 204; x < 308; x += 10) px(DARK, x, QY - 6, 1, 6);
  px(edge, 204, QY - 6, 104, 1); px(DARK, 204, QY - 5, 104, 1); px(STEEL, 204, QY - 3, 104, 1);
  stack(250, 126);
  px(DARK, 272, QY - 8, 26, 8); px(DARK, 276, QY - 10, 10, 2);
  px(rim, 276, QY - 10, 10, 1); px(rim, 272, QY - 8, 4, 1); px(rim, 286, QY - 8, 12, 1);
  px(edge, 280, QY - 19, 1, 9); px(edge, 279, QY - 16, 3, 1);                              // アンテナ
  if (collect) {
    for (let k = 0; k < 6; k++) if (k !== 2) bgKLamps.push([275 + k * 4, QY - 6 + (k % 2) * 3]);
    bgKReds.push([280, QY - 20]);
  }
  flagPole(301);
  // C: タンクの列（x 312〜464）
  row(312, 4, 40);
  flagPole(467);
  // D: 積み出しの配管・腕・低い炎の塔（x 470〜568）
  for (let x = 470; x < 568; x += 10) px(DARK, x, QY - 5, 1, 5);
  px(edge, 470, QY - 5, 98, 1); px(DARK, 470, QY - 4, 98, 1);
  stack(524, 140);
  for (let i = 0; i < 3; i++) {
    const ax = 484 + i * 10;
    for (let k = 0; k < 9; k++) px(edge, ax + (k >> 1), QY - 6 - k, 1, 1);
    for (let k = 0; k < 6; k++) px(edge, ax + 4 + k, QY - 14 + (k >> 1), 1, 1);
  }
  flagPole(556);
  // E: タンクの列（x 572〜644）
  row(572, 2, 40);
  if (collect) bgKBeams.push([81, 160], [387, 160]);      // 探照灯（奥のタンクの屋根から）
  return c;
}
const shoreLayer = bgKMakeShore("#e06848", "#24163a", true);
const bgKShoreNight = bgKMakeShore("#6e3a5e", "#3a2450", false);

// 沖のタンカー（100x18 ＋ 映りこみ。左がへさき。喫水線は絵の y 17 = 画面の y 150）と、桟橋（高さ 6 の骨組み）。夕 / 夜の 2 枚ずつ
const BGK_TK_LOOP = 960, BGK_TK_SPD = 0.25, BGK_TK_X = 260, BGK_TK_Y = 133, BGK_PIER_X = 366, BGK_PIER_Y = 136;
function bgKMakeTanker(rim, edge) {
  const c = document.createElement("canvas");
  c.width = 100; c.height = 22;
  const t = c.getContext("2d");
  const HULL = "#0b0518";
  const px = (col, x, y, w, h) => { t.fillStyle = col; t.fillRect(x, y, w, h); };
  for (let y = 10; y <= 17; y++) {
    const k = y - 10;
    px(HULL, Math.round(k * 0.7), y, 100 - Math.round(k * 0.7) - Math.round(k * 0.4), 1);
  }
  px(rim, 0, 10, 100, 1);                               // 甲板のふち
  px("#a00a1e", 5, 16, 92, 1);                          // 喫水の紅い帯（帝国の色）
  px(edge, 8, 9, 64, 1);                                // 甲板の配管
  for (let x = 12; x < 70; x += 8) px(edge, x, 7, 1, 2);
  px(edge, 36, 4, 1, 5); px(edge, 33, 4, 7, 1);         // 中央のクレーン
  px(edge, 4, 4, 1, 6);                                 // へさきのマスト
  px(HULL, 76, 1, 14, 9); px(HULL, 74, 4, 18, 1);       // 船橋
  px(rim, 76, 1, 14, 1); px(rim, 76, 2, 1, 2);
  px(HULL, 92, 2, 4, 8);                                // 煙突
  px("#a00a1e", 92, 3, 4, 3); px("#ffd36a", 93, 4, 2, 1);
  for (let ry = 0; ry < 4; ry++) for (let x = 6; x < 98; x++) if ((x + ry) % 2 === 0) px("#1a0f2e", x, 18 + ry, 1, 1);      // 映りこみ
  return c;
}
function bgKMakePier(rim, edge) {
  const c = document.createElement("canvas");
  c.width = 150; c.height = 14;
  const t = c.getContext("2d");
  const DARK = "#0b0518";
  const px = (col, x, y, w, h) => { t.fillStyle = col; t.fillRect(x, y, w, h); };
  px(rim, 0, 8, 150, 1); px(DARK, 0, 9, 150, 1);        // 台（上の面 = 画面の y 144）
  for (let x = 3; x < 150; x += 12) {                   // 杭と筋かい
    px(DARK, x, 10, 1, 4);
    if (x + 12 < 150) for (let k = 0; k < 4; k++) px(DARK, x + 1 + k * 3, 10 + k, 2, 1);
  }
  px(DARK, 0, 5, 14, 3); px(rim, 0, 5, 14, 1);          // 先の小屋
  for (let i = 0; i < 2; i++) {                         // 積み出しの腕
    const ax = 20 + i * 12;
    for (let k = 0; k < 7; k++) px(edge, ax + (k >> 1), 7 - k, 1, 1);
    for (let k = 0; k < 5; k++) px(edge, ax - 1 - k, 1 + (k >> 1), 1, 1);
  }
  px(edge, 60, 7, 90, 1);                               // 配管
  for (let x = 64; x < 150; x += 14) px(edge, x, 6, 1, 1);
  return c;
}
const bgKTanker = [bgKMakeTanker("#e06848", "#24163a"), bgKMakeTanker("#6e3a5e", "#3a2450")];
const bgKPier = [bgKMakePier("#e06848", "#24163a"), bgKMakePier("#6e3a5e", "#3a2450")];

// 探照灯（夜。基地から空へ 2 本。雲より奥・桜島より手前）。弾の見やすさのため、うすく
function bgKDrawBeams(nightT) {
  if (nightT <= 0.3) return;
  const a0 = Math.min(1, (nightT - 0.3) / 0.3), so = rnd(bg.shore.off), L = 170, sp = 0.05;
  for (let i = 0; i < bgKBeams.length; i++) {
    const b = bgKBeams[i];
    for (const sx of [b[0] - so, b[0] - so + LAYER_W]) {
      if (sx < -70 || sx > W + 70) continue;
      const a = -Math.PI / 2 + (i ? -0.12 : 0.12) + 0.25 * Math.sin(bgT * TAU / 240 + i * 2.1);      // 首ふり ±0.25 rad・周期 240 コマ
      const gr = ctx.createLinearGradient(sx, b[1], sx + Math.cos(a) * L, b[1] + Math.sin(a) * L);
      gr.addColorStop(0, "rgba(255,255,255," + (0.34 * a0).toFixed(3) + ")");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(sx, b[1]);
      ctx.lineTo(sx + Math.cos(a - sp) * L, b[1] + Math.sin(a - sp) * L);
      ctx.lineTo(sx + Math.cos(a + sp) * L, b[1] + Math.sin(a + sp) * L);
      ctx.closePath();
      ctx.fill();
    }
  }
}
// 沖の桟橋とタンカー。幅 BGK_TK_LOOP でくり返す
function bgKDrawOffshore(nightT) {
  const o = rnd(bgKTkOff);
  const lit = nightT > 0.3 ? Math.min(1, (nightT - 0.3) / 0.3) : 0;
  for (const base of [-o, -o + BGK_TK_LOOP]) {
    const px0 = base + BGK_PIER_X, tx0 = base + BGK_TK_X;
    if (px0 > -150 && px0 < W) {
      ctx.drawImage(bgKPier[0], px0, BGK_PIER_Y);
      if (nightT > 0.004) { ctx.globalAlpha = nightT; ctx.drawImage(bgKPier[1], px0, BGK_PIER_Y); ctx.globalAlpha = 1; }
      if (lit) {
        ctx.globalAlpha = lit; ctx.fillStyle = "#ffd88a";
        for (let x = 40; x < 150; x += 28) ctx.fillRect(px0 + x, BGK_PIER_Y + 6, 1, 1);
        ctx.fillRect(px0 + 3, BGK_PIER_Y + 6, 2, 1);
        ctx.globalAlpha = 1;
      }
      if ((bgT >> 5) % 2) { ctx.fillStyle = "#ff2036"; ctx.fillRect(px0 + 1, BGK_PIER_Y + 3, 1, 1); }
    }
    if (tx0 > -100 && tx0 < W) {
      ctx.drawImage(bgKTanker[0], tx0, BGK_TK_Y);
      if (nightT > 0.004) { ctx.globalAlpha = nightT; ctx.drawImage(bgKTanker[1], tx0, BGK_TK_Y); ctx.globalAlpha = 1; }
      if (lit) {
        ctx.globalAlpha = lit; ctx.fillStyle = "#ffd88a";
        for (let k = 0; k < 6; k++) ctx.fillRect(tx0 + 77 + k * 2, BGK_TK_Y + 3, 1, 1);      // 船橋の窓
        for (let x = 12; x < 70; x += 16) ctx.fillRect(tx0 + x, BGK_TK_Y + 6, 1, 1);         // 甲板の灯り
        ctx.globalAlpha = 1;
      }
      if ((bgT >> 5) % 2 === 0) { ctx.fillStyle = "#ff2036"; ctx.fillRect(tx0 + 4, BGK_TK_Y + 3, 1, 1); }      // へさきの赤い灯
    }
  }
}
// 基地に固定した動く飾り（元の観覧車の灯りと同じやり方: 層の座標 − 流れた量、と ＋LAYER_W の 2 か所を見る）
function bgKDrawShoreFx(nightT, so) {
  const at = (x, fn) => {
    let v = x - so;
    if (v > -40 && v < W + 40) fn(v);
    v += LAYER_W;
    if (v > -40 && v < W + 40) fn(v);
  };
  // 窓と通路の灯り（暗くなると、ぽつぽつ灯る）
  if (nightT > 0.3) {
    ctx.globalAlpha = Math.min(1, (nightT - 0.3) / 0.3);
    ctx.fillStyle = "#ffd88a";
    for (const l of bgKLamps) at(l[0], (x) => ctx.fillRect(x, l[1], 1, 1));
    ctx.globalAlpha = 1;
  }
  // タンクと塔の赤い灯（60 コマで点滅。位相をずらす）
  ctx.fillStyle = "#ff2036";
  for (let i = 0; i < bgKReds.length; i++) {
    if ((bgT + i * 23) % 60 >= 30) continue;
    at(bgKReds[i][0], (x) => ctx.fillRect(x, bgKReds[i][1], 1, 1));
  }
  // 帝国の旗（7x5。2 コマではためく）
  const wv = (bgT >> 4) % 2;
  for (const f of bgKFlags) at(f[0], (x) => {
    ctx.fillStyle = "#a00a1e";
    ctx.fillRect(x + 1, f[1], 4, 5);
    ctx.fillRect(x + 5, f[1] + wv, 3, 5);
    ctx.fillStyle = "#ffd36a";
    ctx.fillRect(x + 3, f[1] + 1, 2, 2);
  });
  // 炎の塔の煙
  for (const s of bgKSmoke) {
    const fr = s.t / s.max, size = 1 + Math.min(2, Math.floor(fr * 3));
    ctx.fillStyle = fr < 0.15 ? "#8a4838" : fr < 0.5 ? "#453a54" : "#332a42";
    at(s.lx, (x) => ctx.fillRect(rnd(x), rnd(s.ly), size, size));
  }
  // 炎（3x4・2 コマ。敵弾と見まちがえないよう小さく、暗いふちは付けない）
  const fl = (bgT >> 3) % 2;
  for (const f of bgKFlares) at(f[0], (x) => {
    if (nightT > 0.3) { ctx.fillStyle = "rgba(255,122,32,0.12)"; ctx.fillRect(x - 3, f[1] - 2, 7, 7); }
    ctx.fillStyle = "#ff7a20";
    ctx.fillRect(x - 1, f[1] + 1, 3, 3);
    ctx.fillRect(x - 1 + fl, f[1], 2, 1);
    ctx.fillStyle = "#ffd23c";
    ctx.fillRect(x, f[1] + 2 - fl, 1, 2 + fl);
  });
}

const bg = {
  volcano: { off: 0, spd: 0.05 },
  shore: { off: 0, spd: 0.5 },
};

// 空+水面: 夕焼け版と夜版の2枚を作り、進行に合わせてクロスフェード
function makeSky(skyBands, waterBands, horizA, horizB) {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const fillBands = (bands, endY) => {
    for (let i = 0; i < bands.length; i++) {
      const y0 = bands[i][0];
      const y1 = i + 1 < bands.length ? bands[i + 1][0] : endY;
      g.fillStyle = bands[i][1];
      g.fillRect(0, y0, W, y1 - y0);
      if (i + 1 < bands.length) {
        g.fillStyle = bands[i + 1][1];
        for (let x = 0; x < W; x++) {
          if ((x + y1) % 2 === 0) g.fillRect(x, y1 - 1, 1, 1);
          if (x % 3 === 0) g.fillRect(x, y1 - 2, 1, 1);
        }
      }
    }
  };
  fillBands(skyBands, HORIZON);
  fillBands(waterBands, H);
  g.fillStyle = horizA;
  g.fillRect(0, HORIZON, W, 1);
  g.fillStyle = horizB;
  for (let x = 0; x < W; x += 3) g.fillRect(x, HORIZON + 1, 1, 1);
  return c;
}
// エモい夕焼け (ステージ序盤)
const skySunset = makeSky(
  [[0, "#241448"], [24, "#3a1c54"], [50, "#6e2a50"], [76, "#a83c4a"], [100, "#d85838"], [114, "#f08038"], [123, "#ffb04e"]],
  [[HORIZON, "#c05a48"], [140, "#8a3850"], [154, "#54244a"], [168, "#2c1440"]],
  "#ffd06e", "#c07848"
);
// 夜 (ラスボス戦)
const skyNight = makeSky(
  [[0, "#0a0616"], [30, "#120b28"], [56, "#1c1240"], [82, "#2c1b54"], [102, "#43245a"], [114, "#5e2e56"], [122, "#7c3c50"]],
  [[HORIZON, "#221650"], [142, "#1b1142"], [156, "#150c36"], [169, "#10082a"]],
  "#8a4e62", "#5e3450"
);
// 月 (夜が更けると昇る)
SPR.moon = (() => {
  const c = document.createElement("canvas");
  c.width = 36; c.height = 36;
  const g = c.getContext("2d");
  const mr = 14, mx = 18, my = 18;
  for (let y = -mr - 2; y <= mr + 2; y++) {
    for (let x = -mr - 2; x <= mr + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d <= mr) {
        g.fillStyle = "#ffedca";
        g.fillRect(mx + x, my + y, 1, 1);
      } else if (d <= mr + 2 && (x + y) % 2 === 0) {
        g.fillStyle = "#a08668";
        g.fillRect(mx + x, my + y, 1, 1);
      }
    }
  }
  g.fillStyle = "#e0c8a0";
  g.fillRect(mx - 5, my - 4, 3, 3);
  g.fillRect(mx + 4, my + 3, 2, 2);
  g.fillRect(mx - 1, my + 6, 2, 2);
  return c;
})();
// 夕日 (序盤に錦江湾へ沈む)
SPR.sun = (() => {
  const c = document.createElement("canvas");
  c.width = 40; c.height = 40;
  const g = c.getContext("2d");
  const r0 = 16, cx = 20, cy = 20;
  for (let y = -r0 - 2; y <= r0 + 2; y++) {
    for (let x = -r0 - 2; x <= r0 + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d <= r0) {
        g.fillStyle = d < 8 ? "#fff4d0" : d < 13 ? "#ffd25e" : "#ff9040";
        g.fillRect(cx + x, cy + y, 1, 1);
      } else if (d <= r0 + 2 && (x + y) % 2 === 0) {
        g.fillStyle = "#d06030";
        g.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }
  return c;
})();

const CLOUD0_MAP = [
  ".....cccccc.........",
  "..cccCCCCCCccc......",
  ".cCCCCCCCCCCCCcc....",
  "cCCCCCCCCCCCCCCCCc..",
  ".ccCCCCCCCCCCCCcc...",
  "....cccccccccc......",
];
const CLOUD1_MAP = [
  "....cccc......",
  ".ccCCCCCcc....",
  "cCCCCCCCCCCc..",
  ".ccCCCCCCcc...",
  "....cccc......",
];
SPR.cloud0 = makeSprite(CLOUD0_MAP, { C: "#33245e", c: "#2a1c50" });
SPR.cloud1 = makeSprite(CLOUD1_MAP, { C: "#33245e", c: "#2a1c50" });
// 夕焼けに照らされた雲
SPR.cloudS0 = makeSprite(CLOUD0_MAP, { C: "#d86a54", c: "#a84a4c" });
SPR.cloudS1 = makeSprite(CLOUD1_MAP, { C: "#d86a54", c: "#a84a4c" });

// クジラ (浮上→潮吹き→潜水の4フレーム)
const WHALE_PAL = { B: "#2a3450", L: "#48587c" };
SPR.whale = [
  makeSprite([
    "......LLBB......",
    "....BBBBBBBBB...",
  ], WHALE_PAL),
  makeSprite([
    ".....LLBBBBB....",
    "...BBBBBBBBBBB..",
    "..BBBBBBBBBBBBB.",
  ], WHALE_PAL),
  makeSprite([
    "BB.....LBBBBB...",
    ".BB..BBBBBBBBBB.",
    "..B.BBBBBBBBBBBB",
  ], WHALE_PAL),
  makeSprite([
    ".BB..BB.........",
    "..BBBB..........",
    "...BB...........",
  ], WHALE_PAL),
];

// 飛び跳ねるイルカ (上昇と下降で弧の向きが変わる)
const DOLPHIN_PAL = { D: "#54749f", L: "#9ec2e8" };
SPR.dolphin0 = makeSprite([
  ".....D..",
  "..DDDD..",
  ".DLDDDD.",
  "DDD...DD",
  "D.......",
], DOLPHIN_PAL);
SPR.dolphin1 = makeSprite([
  "D.......",
  "DDD...DD",
  ".DLDDDD.",
  "..DDDD..",
  ".....D..",
], DOLPHIN_PAL);

// [REBELL] 星・雲・さざ波・蛍の置き方を、関数にした（中の式は元のまま）。読みこみ時に 1 回呼ぶのは元と同じ。
//   そのあと RB.Shooter.start のたびに、resetBg()（この断片の最後）から呼んで置き直す
const stars = [];
function initStars() { // [REBELL]
  stars.length = 0; // [REBELL]
  for (let i = 0; i < 46; i++) {
    let sx, sy;
    do {
      sx = Math.floor(rand(0, W));
      sy = Math.floor(rand(0, 96));
    } while ((sx - 262) * (sx - 262) + (sy - 32) * (sy - 32) <= 17 * 17); // 月と重ねない
    stars.push({ x: sx, y: sy, tw: Math.floor(rand(0, 60)) });
  }
} // [REBELL]
initStars(); // [REBELL]
const clouds = [];
function initClouds() { // [REBELL]
  clouds.length = 0; // [REBELL]
  for (let i = 0; i < 5; i++) clouds.push({ x: rand(0, W), y: rand(18, 78), spr: i % 2, spd: rand(0.1, 0.28) });
} // [REBELL]
initClouds(); // [REBELL]
const waves = [];
function initWaves() { // [REBELL]
  waves.length = 0; // [REBELL]
  for (let i = 0; i < 16; i++) waves.push({ x: rand(0, W), y: 131 + Math.floor(rand(0, 44)), len: 3 + Math.floor(rand(0, 6)) });
} // [REBELL]
initWaves(); // [REBELL]
const boats = [{ x: 90, y: 146, spd: 0.05, ph: 0 }, { x: 240, y: 158, spd: 0.08, ph: 40 }];
let smoke = [];
let bgT = 0;
// 遊び心の環境ギミック
let ambBirds = [];
let birdTimer = 400;
let whale = null;
let whaleTimer = 1100;
let shootingStar = null;
let starTimer = 500;
let petals = [];        // [喜入] 桜の花びら → 基地の火の粉（動きは元のまま。色だけ）
let petalTimer = 900;
let dolphins = [];       // 海から跳ねるイルカの群れ
let dolphinTimer = 600;
// [喜入] 基地の動く飾りと、沖のタンカー（resetBg で戻す）
let bgKSmoke = [];       // 炎の塔の煙（海岸線の層の座標）
let bgKTkOff = 70;       // 沖の桟橋とタンカーが流れた量（幅 BGK_TK_LOOP でくり返す。速さ 0.25）
let bgKGiftT = 900;      // 漁船の贈り物（回復）までのコマ数。遊んでいる間だけ減る
// 裏ボス戦の嵐 (雨・雷)
let storm = 0;           // 0..1 嵐の強さ
let lightning = null;
let lightningTimer = 90;
// 桜島の噴火 (どかん! と噴き上がり、しばらく灰が降る)
let eruptT = 0;          // 噴火の残りフレーム
let eruptTimer = 1300;   // 次の噴火まで
let eruptMsgT = 0;       // 「桜島 噴火!」の表示
let eruptRocks = false;  // 噴石が降ってくる噴火か (ステージ演出)
let lava = [];           // 火口から飛ぶ溶岩片 (桜島レイヤー座標)
let ash = [];            // 降灰
let ashT = 0;
function startEruption(rocks) {
  eruptT = 230;
  ashT = 720;
  eruptTimer = 2600 + Math.floor(rand(0, 2400));
  eruptRocks = !!rocks;
  if (state === "play") {
    eruptMsgT = 130;
    if (!boss) shake = Math.max(shake, 2.5); // ボス戦中は画面を揺らさない
  }
  sfx.erupt();
}
// 錦江湾の花火 (クリア画面のお祝い / タイトルの夜空)
let fireworks = [];
let fwTimer = 40;
const FW_COLS = [["#ff5a6a", "#ffd0d8"], ["#ffd23c", "#fff8d0"], ["#7cffb0", "#e0ffee"], ["#58d8ff", "#e0f8ff"], ["#c86fff", "#f0e0ff"]];
function launchFirework(x, ty, big) {
  const c = FW_COLS[Math.floor(rand(0, FW_COLS.length))];
  fireworks.push({
    x, y: HORIZON + 8, ty, t: 0, boom: false, c0: c[0], c1: c[1],
    n: big ? 16 : 10, r: big ? rand(12, 17) : rand(6, 9),
  });
}
function updateFireworks() {
  if (state === "clear") {
    // 討伐のお祝い: 画面の左右で次々と打ち上がる
    if (--fwTimer <= 0) {
      fwTimer = 24 + Math.floor(rand(0, 40));
      launchFirework(rng() < 0.5 ? rand(14, 56) : rand(264, 306), rand(20, 62), true); // [REBELL] Math.random() → rng()
    }
  } // [REBELL] 夜のタイトルの小さな花火大会（state === "title" の枝）は外した
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const f = fireworks[i];
    f.t++;
    if (!f.boom) {
      f.y -= 2.2;
      if (f.y <= f.ty) { f.boom = true; f.t = 0; if (state === "clear") sfx.firework(); }
    } else if (f.t > 54) fireworks.splice(i, 1);
  }
}
function drawFireworks() {
  for (const f of fireworks) {
    if (!f.boom) { // 打ち上がる火の玉と尾
      ctx.fillStyle = "#ffe8b0";
      ctx.fillRect(rnd(f.x), rnd(f.y), 1, 2);
      ctx.fillStyle = "#a08050";
      ctx.fillRect(rnd(f.x), rnd(f.y) + 2, 1, 2);
      continue;
    }
    const p = f.t / 54;
    if (p > 0.72 && f.t % 2) continue; // 消え際はちらちら
    const e = Math.min(1, p * 1.7);
    const rr = f.r * (1 - (1 - e) * (1 - e));
    const fall = p * p * 7;
    ctx.fillStyle = p < 0.3 ? f.c1 : f.c0;
    for (let k = 0; k < f.n; k++) {
      const a = k / f.n * TAU;
      ctx.fillRect(rnd(f.x + Math.cos(a) * rr), rnd(f.y + Math.sin(a) * rr + fall), 1, 1);
      if (k % 2 === 0) ctx.fillRect(rnd(f.x + Math.cos(a + 0.2) * rr * 0.55), rnd(f.y + Math.sin(a + 0.2) * rr * 0.55 + fall), 1, 1);
    }
    if (p < 0.12) { ctx.fillStyle = "#ffffff"; ctx.fillRect(rnd(f.x) - 1, rnd(f.y) - 1, 3, 3); }
  }
}

function updateBg() {
  bgT++;
  bg.volcano.off = (bg.volcano.off + bg.volcano.spd) % VOLC_W;
  bg.shore.off = (bg.shore.off + bg.shore.spd) % LAYER_W;
  for (const c of clouds) {
    c.x -= c.spd;
    if (c.x < -30) { c.x = W + 30; c.y = rand(18, 78); }
  }
  // さざ波
  for (const wv of waves) {
    wv.x -= 0.25 + (wv.y - HORIZON) * 0.012;
    if (wv.x < -8) { wv.x = W + rand(0, 16); wv.y = 131 + Math.floor(rand(0, 44)); wv.len = 3 + Math.floor(rand(0, 6)); }
  }
  // 漁船
  for (const bt of boats) {
    bt.x -= bt.spd;
    if (bt.x < -12) bt.x = W + 12;
  }
  // [喜入] 漁船の贈り物: 元は海岸線の列車が、30% の割合で車窓から回復を投げてくれた。列車を出さないので、漁船に付けかえた。
  //   画面の中（x 30〜290）に漁船がいなければ、次の回まで待つ。放物線は咲のイルカと同じ
  if (state === "play" && --bgKGiftT <= 0) {
    bgKGiftT = 1200 + Math.floor(rand(0, 1500));
    if (rng() < 0.3) {
      const gb = (boats[1].x >= 30 && boats[1].x <= 290) ? boats[1] : (boats[0].x >= 30 && boats[0].x <= 290) ? boats[0] : null;      // 手前の船から先に見る
      if (gb) {
        items.push({ x: gb.x, y: gb.y - 4, type: "H", t: 0, vx: 0.3, vy: -1.9, thrown: true, kind: 0 });
        spark(gb.x, gb.y - 4, "#7cffb0", 4, 0.7);
        sfx.item();
      }
    }
  }
  // [喜入] 沖の桟橋とタンカー
  bgKTkOff = (bgKTkOff + BGK_TK_SPD) % BGK_TK_LOOP;
  // [喜入] 炎の塔の煙（海岸線の層の座標で持ち、流れに付いていく）
  if (bgT % 8 === 0) {
    for (const fl of bgKFlares) bgKSmoke.push({ lx: fl[0] + rand(-1, 1), ly: fl[1] - 2, t: 0, max: 70 + rand(0, 30), vx: rand(0.03, 0.14), vy: -rand(0.18, 0.3) });
  }
  for (let i = bgKSmoke.length - 1; i >= 0; i--) {
    const s = bgKSmoke[i];
    s.t++; s.lx += s.vx; s.ly += s.vy;
    if (s.t >= s.max) bgKSmoke.splice(i, 1);
  }
  // 噴煙 (桜島レイヤー座標で保持し、スクロールに追従)
  if (bgT % 14 === 0 && smoke.length < 28) {
    smoke.push({ lx: CRATER.x + rand(-2, 2), ly: CRATER.y - 1, t: 0, max: 150 + rand(0, 40) });
  }
  // 噴火: 噴煙が太く高く上がり、赤い溶岩片が飛ぶ。そのあと灰が降る
  if (eruptT > 0) {
    eruptT--;
    if (eruptT % 2 === 0 && smoke.length < 110) {
      smoke.push({
        lx: CRATER.x + rand(-3, 3), ly: CRATER.y - 1, t: 0, max: 170 + rand(0, 70), big: true,
        vx: 0.08 + rand(0, 0.16), vy: -(0.28 + rand(0, 0.3)),
      });
    }
    if (eruptT > 60 && eruptT % 3 === 0 && lava.length < 46) {
      lava.push({ lx: CRATER.x + rand(-2, 2), ly: CRATER.y - 1, vx: rand(-0.75, 0.75), vy: -rand(0.9, 2.1), life: 64 });
    }
  } else if (storm < 0.3 && --eruptTimer <= 0) {
    startEruption();
  }
  for (let i = lava.length - 1; i >= 0; i--) {
    const l = lava[i];
    l.lx += l.vx; l.ly += l.vy; l.vy += 0.055;
    // 山肌に落ちたら消える
    if (--l.life <= 0 || (l.vy > 0 && l.ly > CRATER.y + 2 + Math.abs(l.lx - CRATER.x) * 0.4)) lava.splice(i, 1);
  }
  if (ashT > 0) {
    ashT--;
    if (ashT % 6 === 0 && ash.length < 44) {
      ash.push({ x: rand(0, W + 50), y: -2, vx: -rand(0.12, 0.4), vy: rand(0.28, 0.6), ph: rand(0, TAU) });
    }
  }
  for (let i = ash.length - 1; i >= 0; i--) {
    const a = ash[i];
    a.x += a.vx + Math.sin(a.ph + bgT * 0.04) * 0.1;
    a.y += a.vy;
    if (a.y > H + 2 || a.x < -3) ash.splice(i, 1);
  }
  for (let i = smoke.length - 1; i >= 0; i--) {
    const s = smoke[i];
    s.t++;
    s.lx += s.vx || 0.16;
    s.ly += s.vy || -0.2;
    if (s.t >= s.max) smoke.splice(i, 1);
  }
  // 鳥の群れ
  birdTimer--;
  if (birdTimer <= 0) {
    birdTimer = 600 + Math.floor(rand(0, 700));
    const n = 2 + Math.floor(rand(0, 4));
    const by = rand(18, 70), spd = rand(0.5, 0.8);
    for (let i = 0; i < n; i++) {
      ambBirds.push({ x: W + 10 + i * 7, y: by + (i % 2) * 4 + rand(-2, 2), vx: spd, ph: Math.floor(rand(0, 12)) });
    }
  }
  for (let i = ambBirds.length - 1; i >= 0; i--) {
    ambBirds[i].x -= ambBirds[i].vx;
    if (ambBirds[i].x < -8) ambBirds.splice(i, 1);
  }
  // クジラ
  if (!whale) {
    whaleTimer--;
    if (whaleTimer <= 0) whale = { x: rand(60, 250), t: 0 };
  } else {
    whale.t++;
    whale.x -= 0.1;
    if (whale.t > 360) { whale = null; whaleTimer = 1800 + Math.floor(rand(0, 1800)); }
  }
  // 流れ星
  if (!shootingStar) {
    starTimer--;
    if (starTimer <= 0) shootingStar = { x: rand(80, 310), y: rand(4, 38), vx: -2.6, vy: 1.1, life: 26 };
  } else {
    shootingStar.x += shootingStar.vx;
    shootingStar.y += shootingStar.vy;
    if (--shootingStar.life <= 0) { shootingStar = null; starTimer = 800 + Math.floor(rand(0, 1600)); }
  }
  // イルカの群れ (穏やかな海でだけ跳ねる)
  if (storm < 0.3) dolphinTimer--;
  if (dolphinTimer <= 0) {
    dolphinTimer = 1100 + Math.floor(rand(0, 1200));
    const baseX = rand(70, 250);
    const n = 2 + Math.floor(rand(0, 2));
    for (let i = 0; i < n; i++) {
      dolphins.push({ x: baseX + i * 13, y: 152, vy: 0, delay: i * 20, jumped: false });
    }
  }
  for (let i = dolphins.length - 1; i >= 0; i--) {
    const d = dolphins[i];
    if (d.delay > 0) { d.delay--; continue; }
    if (!d.jumped) {
      d.jumped = true;
      d.vy = -1.75;
      if (particles.length < 400) spark(d.x, 152, "#cfe0f8", 3, 0.7); // 飛び出しの飛沫
    }
    d.x -= 0.5;
    d.y += d.vy;
    d.vy += 0.055;
    if (d.y >= 152 && d.vy > 0) {
      if (particles.length < 400) spark(d.x, 152, "#cfe0f8", 5, 0.9); // 着水の飛沫
      dolphins.splice(i, 1);
    }
  }
  // [喜入] 蛍と、海岸線の列車は出さない（列車の「回復の贈り物」は、上の漁船へ付けかえた）
  // 嵐 (暴走のとき): 雷
  if (storm > 0.01) {
    // [喜入] 雨は降らせない（稲妻・暗い色・赤い脈は元のまま）
    if (!lightning) {
      if (--lightningTimer <= 0) {
        // 稲妻を生成 (ジグザグの折れ線)
        const pts = [];
        let bx = rand(50, 300), by = 8;
        pts.push([bx, by]);
        while (by < 100 + rand(0, 30)) {
          by += 8 + rand(0, 9);
          bx += rand(-11, 11);
          pts.push([bx, by]);
        }
        lightning = { pts, t: 10 };
        sfx.thunder();
        shake = Math.max(shake, 3);
      }
    } else if (--lightning.t <= 0) {
      lightning = null;
      lightningTimer = 100 + Math.floor(rand(0, 220));
    }
  }
  // 火の粉（元の桜の花びら）
  petalTimer--;
  if (petalTimer <= 0) {
    petalTimer = 1500 + Math.floor(rand(0, 1500));
    for (let i = 0; i < 7; i++) petals.push({ x: W + rand(0, 60), y: rand(8, 120), ph: rand(0, TAU), life: 700 });
  }
  for (let i = petals.length - 1; i >= 0; i--) {
    const p = petals[i];
    p.x -= 0.55 + Math.sin(p.ph + bgT * 0.05) * 0.2;
    p.y += 0.12 + Math.sin(p.ph + bgT * 0.03) * 0.25;
    if (p.x < -5 || p.y > H || --p.life <= 0) petals.splice(i, 1);
  }
}
// ステージ進行 0(夕焼け)→1(夜) : ラスボスに近づくほど夜が更ける
// タイトル画面では時間がゆっくり巡る (夕焼け→夜→夕焼け / 約65秒)
function dayProgress() {
  // [REBELL] タイトル画面で時間が巡る枝（state === "title"）は外した
  if (typeof DEBUG.bgKDay === "number") return clamp(DEBUG.bgKDay, 0, 1);      // 確認用: 時刻を止める（RB.Shooter.debug.bgKDay = 0〜1。ふだんは無い）
  return clamp((stageFrame || 0) / (BOSS_AT * 60), 0, 1);
}
let moonNow = { x: 262, y: 32, up: false }; // 現在の月の位置 (drawBgで更新)
function drawBg() {
  const p0 = dayProgress();
  const nightT = p0 * p0 * (3 - 2 * p0); // smoothstep
  const waterOver = () => {
    ctx.drawImage(skySunset, 0, HORIZON, W, H - HORIZON, 0, HORIZON, W, H - HORIZON);
    if (nightT > 0.004) {
      ctx.globalAlpha = nightT;
      ctx.drawImage(skyNight, 0, HORIZON, W, H - HORIZON, 0, HORIZON, W, H - HORIZON);
      ctx.globalAlpha = 1;
    }
  };
  // 空と水面 (夕焼け→夜のクロスフェード)
  ctx.drawImage(skySunset, 0, 0);
  if (nightT > 0.004) {
    ctx.globalAlpha = nightT;
    ctx.drawImage(skyNight, 0, 0);
    ctx.globalAlpha = 1;
  }
  // 沈む夕日 (序盤)
  let sunX = 66, sunUp = false;
  if (nightT < 0.5) {
    const su = nightT / 0.5;
    sunX = 66 - su * 12;
    blit(SPR.sun, sunX, 112 + su * 36);
    waterOver(); // 水面に沈む
    sunUp = su < 0.7;
  }
  // 昇る月 (夜が近づくと)
  moonNow.up = false;
  if (nightT > 0.42) {
    const mu = (nightT - 0.42) / 0.58;
    moonNow.x = 270 - mu * 8;
    moonNow.y = 140 - mu * 108;
    blit(SPR.moon, moonNow.x, moonNow.y);
    waterOver();
    moonNow.up = mu > 0.3;
  }
  // 星 (夜になるほど現れる)
  if (nightT > 0.15) {
    ctx.globalAlpha = Math.min(1, (nightT - 0.15) / 0.7);
    for (const s of stars) {
      if ((bgT + s.tw) % 90 < 70) {
        ctx.fillStyle = (s.tw % 3 === 0) ? "#fff4d8" : "#b8a8d8";
        ctx.fillRect(s.x, s.y, 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }
  // 流れ星 (夜のみ)
  if (shootingStar && nightT > 0.55) {
    const s = shootingStar;
    const cols = ["#ffffff", "#e8e0ff", "#b8a8e0", "#8a7ab8", "#5a4a88"];
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = cols[k];
      ctx.fillRect(rnd(s.x - s.vx * k * 1.4), rnd(s.y - s.vy * k * 1.4), k < 2 ? 2 : 1, 1);
    }
  }
  // 桜島 (夕/夜クロスフェード, ループ2枚)
  const vo = rnd(bg.volcano.off);
  ctx.drawImage(volcanoSunset, -vo, 0);
  ctx.drawImage(volcanoSunset, -vo + VOLC_W, 0);
  if (nightT > 0.004) {
    ctx.globalAlpha = nightT;
    ctx.drawImage(volcanoNight, -vo, 0);
    ctx.drawImage(volcanoNight, -vo + VOLC_W, 0);
    ctx.globalAlpha = 1;
  }
  // 火口の赤い明滅
  if ((bgT >> 2) % 3 !== 0) {
    for (const base of [CRATER.x - vo, CRATER.x - vo + VOLC_W]) {
      if (base > -4 && base < W + 4) {
        ctx.fillStyle = "#ff5028";
        ctx.fillRect(rnd(base) - 1, CRATER.y, 2, 1);
        if ((bgT >> 3) % 2 === 0) { ctx.fillStyle = "#ff9a40"; ctx.fillRect(rnd(base), CRATER.y - 1, 1, 1); }
      }
    }
  }
  // 噴煙 (噴火中は太く、火口付近が赤く照らされる)
  for (const s of smoke) {
    const fr = s.t / s.max;
    const size = 1 + Math.min(3, Math.floor(fr * 4)) + (s.big ? 1 : 0);
    if (s.big) ctx.fillStyle = fr < 0.1 ? "#c8603c" : fr < 0.35 ? "#7a6070" : fr < 0.7 ? "#62546c" : "#4a4058";
    else ctx.fillStyle = fr < 0.12 ? "#6e4050" : fr < 0.4 ? "#564a66" : fr < 0.75 ? "#453a54" : "#332a42";
    for (const base of [s.lx - vo, s.lx - vo + VOLC_W]) {
      if (base > -6 && base < W + 6) {
        ctx.fillRect(rnd(base), rnd(s.ly), size, size);
        if (size > 1) ctx.fillRect(rnd(base) - 1, rnd(s.ly) + 1, size, size - 1);
      }
    }
  }
  // 噴火の溶岩片と火口の輝き
  if (eruptT > 0 || lava.length) {
    for (const base of [CRATER.x - vo, CRATER.x - vo + VOLC_W]) {
      if (eruptT > 0 && base > -6 && base < W + 6) {
        ctx.fillStyle = (bgT >> 1) % 2 ? "#ffd060" : "#ff7030";
        ctx.fillRect(rnd(base) - 2, CRATER.y - 1, 4, 2);
        ctx.fillStyle = "#fff0c0";
        ctx.fillRect(rnd(base) - 1, CRATER.y - 2, 2, 1);
      }
    }
    for (const l of lava) {
      ctx.fillStyle = l.life > 44 ? "#ffe890" : l.life > 22 ? "#ff8a30" : "#c83820";
      for (const base of [l.lx - vo, l.lx - vo + VOLC_W]) {
        if (base > -3 && base < W + 3) ctx.fillRect(rnd(base), rnd(l.ly), 1, 1);
      }
    }
  }
  // [REBELL] タイトルの夜の花火（state === "title" のとき drawFireworks()）は外した
  bgKDrawBeams(nightT);
  // 雲 (夕焼け色→夜色にクロスフェード)
  for (const c of clouds) {
    if (nightT < 0.996) { ctx.globalAlpha = 1 - nightT; blit(SPR["cloudS" + c.spr], c.x, c.y); }
    if (nightT > 0.004) { ctx.globalAlpha = nightT; blit(SPR["cloud" + c.spr], c.x, c.y); }
  }
  ctx.globalAlpha = 1;
  // 鳥の群れ (2コマの羽ばたき / 夕焼けには影絵になる)
  for (const b of ambBirds) {
    const f = Math.floor((bgT + b.ph) / 8) % 2;
    const x = rnd(b.x), y = rnd(b.y);
    ctx.fillStyle = nightT < 0.5 ? "#4a2438" : "#8a84a8";
    ctx.fillRect(x, y, 1, 1);
    if (f === 0) {
      ctx.fillRect(x - 2, y - 1, 1, 1); ctx.fillRect(x - 1, y, 1, 1);
      ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x + 2, y - 1, 1, 1);
    } else {
      ctx.fillRect(x - 2, y + 1, 1, 1); ctx.fillRect(x - 1, y, 1, 1);
      ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x + 2, y + 1, 1, 1);
    }
  }
  // 光の道 (夕日または月が水面に落とす反射)
  if (sunUp || moonNow.up) {
    const gx = sunUp ? rnd(sunX) : rnd(moonNow.x);
    for (let y = HORIZON + 2; y < H - 4; y += 2) {
      const h1 = (y * 31 + bgT) % 13;
      if (h1 < 4) {
        const ox = ((y * 53 + (bgT >> 2) * 7) % 11) - 5;
        ctx.fillStyle = h1 === 0
          ? (sunUp ? "#ffd07a" : "#e8c890")
          : (sunUp ? "#c87848" : "#8a6858");
        ctx.fillRect(gx + ox, y, 2, 1);
      }
    }
  }
  // さざ波 (夕焼けの海は暖色にきらめく)
  for (const wv of waves) {
    ctx.fillStyle = nightT < 0.5
      ? (wv.y < 145 ? "#d87a58" : "#e8945e")
      : (wv.y < 145 ? "#3c2c62" : "#4a3a72");
    ctx.fillRect(rnd(wv.x), wv.y, wv.len, 1);
  }
  // クジラ (浮上→潮吹き→潜水)
  if (whale) {
    const wt = whale.t;
    const f = wt < 60 ? 0 : wt < 220 ? 1 : wt < 300 ? 2 : 3;
    blit(SPR.whale[f], whale.x, 153);
    if (f === 1) {
      // 潮吹き
      const h = Math.min(9, Math.floor((wt - 60) / 6));
      ctx.fillStyle = "#cfe0f8";
      for (let k = 0; k < h; k++) ctx.fillRect(rnd(whale.x) + 2, 149 - k, 1, 1);
      if (h >= 6) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(rnd(whale.x) + 1, 149 - h, 3, 1);
        ctx.fillRect(rnd(whale.x), 148 - h, 1, 1);
        ctx.fillRect(rnd(whale.x) + 4, 148 - h, 1, 1);
      }
    }
    // 波紋
    if (wt % 24 < 12) {
      ctx.fillStyle = "#4a3a72";
      const spread = Math.floor(wt / 40);
      ctx.fillRect(rnd(whale.x) - 10 - spread, 156, 3, 1);
      ctx.fillRect(rnd(whale.x) + 8 + spread, 156, 3, 1);
    }
  }
  // 飛び跳ねるイルカ
  for (const d of dolphins) {
    if (d.delay > 0) continue;
    blit(d.vy < 0 ? SPR.dolphin0 : SPR.dolphin1, d.x, d.y);
  }
  // 漁船 (1pxの上下揺れ)
  for (const bt of boats) {
    blit(SPR.boat, bt.x, bt.y + (Math.sin((bgT + bt.ph) * 0.05) > 0 ? 0 : 1));
  }
  // [喜入] 沖の桟橋とタンカー（さざ波・漁船より手前、海岸線より奥）
  bgKDrawOffshore(nightT);
  // 手前の海岸線: 石油基地。夕のふちの絵に、夜のふちの絵を重ねる（空と同じクロスフェード）
  const so = rnd(bg.shore.off);
  ctx.drawImage(shoreLayer, -so, 0);
  ctx.drawImage(shoreLayer, -so + LAYER_W, 0);
  if (nightT > 0.004) {
    ctx.globalAlpha = nightT;
    ctx.drawImage(bgKShoreNight, -so, 0);
    ctx.drawImage(bgKShoreNight, -so + LAYER_W, 0);
    ctx.globalAlpha = 1;
  }
  // 基地に固定した動く飾り（炎・煙・赤い灯・窓・旗）
  bgKDrawShoreFx(nightT, so);
  // 火の粉 (最前面をひらひらと。元の桜の花びら)
  for (const p of petals) {
    ctx.fillStyle = Math.sin(p.ph + bgT * 0.06) > 0 ? "#ff9a4a" : "#ffd23c";
    ctx.fillRect(rnd(p.x), rnd(p.y), Math.sin(p.ph * 2 + bgT * 0.04) > 0 ? 2 : 1, 1);
  }
  // 降灰 (噴火のあと、灰がはらはら降ってくる)
  for (const a of ash) {
    ctx.fillStyle = a.ph > 3.1 ? "#8a8494" : "#6a6474";
    ctx.fillRect(rnd(a.x), rnd(a.y), 1, 1);
  }
  // ―― 嵐 (暴走のときの禍々しい空。雨は無い) ――
  if (storm > 0.01) {
    // 闇と血の色調
    ctx.fillStyle = "rgba(10,2,22," + (0.42 * storm).toFixed(3) + ")";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(130,12,26," + (storm * (0.06 + 0.05 * Math.sin(bgT * 0.05))).toFixed(3) + ")";
    ctx.fillRect(0, 0, W, H);
    // 稲妻
    if (lightning) {
      if (lightning.t > 7) {
        ctx.fillStyle = "rgba(235,235,255," + (lightning.t === 9 ? 0.4 : 0.22) + ")";
        ctx.fillRect(0, 0, W, H);
      }
      if (lightning.t > 4) {
        ctx.fillStyle = lightning.t % 2 ? "#f0f0ff" : "#b8a8ff";
        const pts = lightning.pts;
        for (let k = 0; k < pts.length - 1; k++) {
          const steps = 6;
          for (let s2 = 0; s2 < steps; s2++) {
            const lx = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * s2 / steps;
            const ly = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * s2 / steps;
            ctx.fillRect(rnd(lx), rnd(ly), 1, 2);
          }
        }
      }
    }
  }
}

// [REBELL] 背景の動くものを「はじめの状態」に戻す（RB.Shooter.start のたびに呼ぶ）。
//   前の回のつづきが次の回に出ないように、また、種を固定した確認（RB.Shooter.seed）で毎回同じ動きになるように、全部戻す。
//   乱数を使う順: 星 → 雲 → さざ波。絵そのもの（基地・タンカー・爆発のコマ）は作り直さない
//   fromCkpt = 再開の地点（中ボスの後）から。桜島とタンカーだけ、そのころの位置（3600 コマぶん流れた所）から始める
//   桜島の層は 570 から: 火口（層の x 208）が画面の x 278 に見える所。噴石の回（約 69 秒）で x 71、開聞岳はボスのころに右から入ってくる
function resetBg(fromCkpt) {
  bgT = 0;
  bg.volcano.off = fromCkpt ? 110 : 570; bg.shore.off = 0;
  initStars(); initClouds(); initWaves();
  boats[0].x = 90; boats[1].x = 240;
  smoke = [];
  ambBirds = []; birdTimer = 400;
  whale = null; whaleTimer = 1100;
  shootingStar = null; starTimer = 500;
  petals = []; petalTimer = 900;
  dolphins = []; dolphinTimer = 600;
  bgKSmoke = []; bgKTkOff = fromCkpt ? 10 : 70; bgKGiftT = 900;
  storm = 0; lightning = null; lightningTimer = 90;
  eruptT = 0; eruptTimer = 1300; eruptMsgT = 0; eruptRocks = false; lava = []; ash = []; ashT = 0;
  fireworks = []; fwTimer = 40;
  moonNow.x = 262; moonNow.y = 32; moonNow.up = false;
}
// 開幕の地名（担当の間の約束。F が HUD の層に描く）。会社の名前は出さない
const INTRO_CAPTION = "― 喜入・石油基地 上空 ―";
// 確認用: 背景の中身を数で読む口（RB.Shooter.debug.bgK()。読むだけ）
DEBUG.bgK = function () {
  return { volcano: bg.volcano.off, shore: bg.shore.off, tanker: bgKTkOff, giftT: bgKGiftT, smoke: bgKSmoke.length, boats: [boats[0].x, boats[1].x],
    day: dayProgress(), petals: petals.length, lightning: !!lightning, eruptT: eruptT, storm: storm, craterX: (CRATER.x - bg.volcano.off + VOLC_W) % VOLC_W };
};
// ==== stg/30_audio.js ====
// 音（元の 1904〜1981 行）: WebAudio の合成音。initAudio / tone / noise と、効果音の表 sfx（30 種）。曲は無い（曲は REBELL の RB.bgm。90_rebell.js）
/* ---------------- サウンド (WebAudio 合成) ---------------- */
// [REBELL] 合成音（tone / noise と、効果音の表 sfx の 30 種）は、元のまま。変えたのは、鳴らす前の関門だけ:
//   ・AudioContext は、最初に音を鳴らすときに作る（元は最初のキーやタッチで作っていた）。作れなければ、黙って無音
//   ・REBELL のミュート（M キー。window.REBELL_AUDIO.isMuted()）に合わせる。元の M キーの切りかえは無い
//   ・REBELL の音量（REBELL_AUDIO.setVolume）は、いまの値を読む口が無いので、合わせていない
//   ・この音は REBELL の音のモジュールを通らない（LAN 協力の子には届かない）
let actx = null, master = null, muted = false, noiseBuf = null;
let audioFailed = false; // [REBELL] AudioContext を作れなかった（以後は試さない）
let audioWait = 0;       // [REBELL] まだ動きだしていない AudioContext に予約した音の数
function initAudio() {
  if (actx) { // [REBELL] resume の失敗（まだ何も操作していない、など）は黙って流す
    if (actx.state === "suspended") { try { const p = actx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    return;
  }
  if (audioFailed) return; // [REBELL]
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    actx = new AC();
    master = actx.createGain();
    master.gain.value = 0.45;
    master.connect(actx.destination);
    noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.5, actx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; // [REBELL] ここだけ Math.random のまま（雑音の中身。音を出せるかどうかで、ゲームの乱数 rng() の順番を変えないため）
  } catch (e) { actx = null; audioFailed = true; } // [REBELL]
}
// [REBELL] REBELL のミュートを muted に写す（元の HUD の「MUTE」の表示にも使う。90_rebell.js が毎フレーム呼ぶ）
function syncMuted() {
  try { muted = !!(window.REBELL_AUDIO && window.REBELL_AUDIO.isMuted()); } catch (e) { muted = false; }
  return muted;
}
// [REBELL] いま音を鳴らしてよいか（tone / noise の最初に見る）
function audioReady() {
  if (syncMuted()) return false;
  initAudio();
  if (!actx) return false;
  if (actx.state === "running") { audioWait = 0; return true; }
  return ++audioWait <= 6; // 作った直後の数個だけは予約する（動きだしたら鳴る）。止まったままの AudioContext に、音を積みつづけない
}
function tone(freq, dur, type, vol, slide) {
  if (!audioReady()) return; // [REBELL] 元は if (!actx || muted) return;
  try {
    const t0 = actx.currentTime;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  } catch (e) {}
}
function noise(dur, vol, freq) {
  if (!audioReady() || !noiseBuf) return; // [REBELL] 元は if (!actx || muted || !noiseBuf) return;
  try {
    const t0 = actx.currentTime;
    const src = actx.createBufferSource();
    src.buffer = noiseBuf;
    const f = actx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = freq;
    const g = actx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.02);
  } catch (e) {}
}
let shotSfxT = -4;
const sfx = {
  shot()     { if (frameCount - shotSfxT < 4) return; shotSfxT = frameCount; tone(420, 0.07, "sawtooth", 0.014, -200); noise(0.05, 0.012, 2600); },
  enemyDie() { noise(0.2, 0.14, 1500); tone(200, 0.16, "sawtooth", 0.05, -120); },
  bigDie()   { noise(0.5, 0.26, 900); tone(110, 0.45, "sawtooth", 0.12, -70); tone(55, 0.5, "sine", 0.16, -15); },
  playerDie(){ noise(0.6, 0.26, 800); tone(400, 0.6, "sawtooth", 0.12, -360); },
  playerHit(){ noise(0.28, 0.18, 900); tone(320, 0.28, "sawtooth", 0.08, -200); },
  bomb()     { noise(0.9, 0.32, 500); tone(65, 0.9, "sine", 0.22, -28); },
  item()     { tone(880, 0.08, "square", 0.05, 0); tone(1320, 0.12, "square", 0.05, 0); },
  graze()    { tone(1900, 0.03, "square", 0.018, 200); },
  hitBoss()  { if (frameCount % 4 === 0) tone(320, 0.04, "square", 0.02, -60); },
  extend()   { tone(660, 0.1, "square", 0.08, 0); tone(990, 0.16, "square", 0.08, 0); tone(1320, 0.26, "square", 0.08, 0); },
  warn()     { tone(180, 0.4, "sawtooth", 0.08, 60); },
  ferryHorn(){ tone(150, 0.55, "triangle", 0.14, -12); tone(198, 0.55, "triangle", 0.11, -14); },
  thunder()  { noise(0.7, 0.3, 300); tone(58, 0.7, "sine", 0.16, -18); },
  warp()     { tone(760, 0.14, "sine", 0.06, -420); tone(1140, 0.1, "sine", 0.04, -600); },
  omen()     { tone(88, 1.3, "sawtooth", 0.16, -42); noise(1.1, 0.22, 380); tone(44, 1.4, "sine", 0.2, -10); },
  chain(n)   { tone(380 + Math.min(n, 30) * 35, 0.07, "square", 0.045, 40); },
  cancel()   { tone(520, 0.12, "square", 0.05, 500); },
  erupt()    { noise(1.4, 0.3, 220); tone(52, 1.2, "sine", 0.2, -12); },
  rocket()   { noise(0.7, 0.1, 1400); tone(130, 0.7, "sawtooth", 0.035, 240); },
  alarm()    { tone(880, 0.07, "square", 0.04, 0); },
  splash()   { noise(0.14, 0.05, 3200); },
  oink()     { tone(170, 0.08, "square", 0.045, 70); },
  glass()    { tone(2093, 0.25, "sine", 0.06, 0); tone(2637, 0.3, "sine", 0.05, 0); tone(3136, 0.36, "sine", 0.04, 0); },
  pop()      { tone(600, 0.06, "square", 0.05, 320); },
  talk()     { tone(980, 0.04, "square", 0.03, 140); },
  munch()    { tone(260, 0.04, "square", 0.035, -60); },
  firework() { noise(0.22, 0.07, 2400); tone(820, 0.2, "sine", 0.03, -480); },
};
// ==== stg/35_input.js ====
// 入力（元の 1983〜2126 行は、ほぼ全部が差しかえ。持ち主: F）。元は window のキーと canvas のタッチのリスナーで keys[e.code] を書いていた。
//   REBELL では、keys を毎フレーム RB.input から作り直す（pollKeys。90_rebell.js の update が呼ぶ）。自機のコード（50_player.js）は元のまま keys.◯◯ を読む
/* ---------------- 入力 ---------------- */
const keys = {}; // [REBELL] リスナーが書く表 → 毎フレーム作り直す小さな入れ物
// [REBELL] 移動 = left / right / up / down、ショット = attack・jump・shot、低速 = dash。
//   切りかえ・薬・結晶・交錯（押した瞬間）は 51_party.js の partyInput、ポーズ（pause）は 90_rebell.js の update が RB.input.hit から読む
//   タッチ: REBELL 側（js\00_core.js）が RB.input.drag = { on, dx, dy } を用意していれば、指のドラッグの量（320x180 のドット）を受けとる。
//     元の作品と同じ「ドラッグで動く・さわっている間は自動で連射」が、元のコード（50_player.js の touchDX / touchDY / touchActive）のまま働く。
//     drag が無いとき（キーボードだけ・REBELL 側がまだ足していないとき）は、何もしない
function pollKeys() {
  const d = RB.input.down;
  keys.ArrowLeft = !!d.left; keys.ArrowRight = !!d.right; keys.ArrowUp = !!d.up; keys.ArrowDown = !!d.down;
  keys.KeyZ = !!(d.attack || d.jump || d.shot);
  keys.ShiftLeft = !!d.dash;
  const dg = RB.input.drag;
  if (dg) {
    touchDX = +dg.dx || 0; touchDY = +dg.dy || 0;      // このコマまでにたまった分を、ぜんぶ受けとる（50_player.js が使って 0 に戻す）
    dg.dx = 0; dg.dy = 0;
    touchActive = !!dg.on;
  }
}
// [REBELL] 元は blur のとき。始まり・stop・会話の終わりに呼ぶ。たまったドラッグの量も捨てる（再開のコマに自機が飛ばないように）
function clearKeys() {
  for (const k in keys) keys[k] = false;
  touchActive = false; touchDX = 0; touchDY = 0;
  const dg = RB.input.drag;
  if (dg) { dg.dx = 0; dg.dy = 0; }
}
// [REBELL] 外したもの: キー・タッチ・マウス・blur のリスナー、onKeyEdge（M ミュート・V 走査線・F オート連射・開始・リスタート・タイトルへ）、
//   全画面と横向き固定、タイトルの隠し操作 titleSecretTap。ミュートとポーズは REBELL のキーで動く

// オート連射。元は F キーで切りかえた。REBELL では F は「交錯」なので、ポーズの画面で切りかえる（J / Z。切りかえの行は 90_rebell.js の update）。
//   連射の条件（50_player.js）は元のまま kbAutoFire を読む。やり直しても消えない（resetGame では戻さない）
let kbAutoFire = false;

/* ---------------- タッチ操作 (スマホ対応) ---------------- */
// [REBELL] 指の動きは REBELL 側が RB.input.drag に入れる（リスナーは断片に書けない決まり）。ここは、元のコードが読む変数だけ
let touchActive = false;      // さわっている間 true（自動で連射）
let touchDX = 0, touchDY = 0; // このコマに動かす量（ドット）
// [REBELL] 元のボムのボタン（BOMB_BTN・bombBtnDisc）は外した（描く所が無くなった）
// ==== stg/40_state.js ====
// 状態・自機の定数・台詞・開始（元の 2128〜2265 行）: state・得点・player・SATSUMA（台詞）・say / emote・弾や敵の入れ物・resetGame / startGame
/* ---------------- ゲーム状態 ---------------- */
let state = "idle";        // [REBELL] 中の旗: idle（始めていない）| ready（始まる前の会話）| play | gameover | clear。元は title | play | gameover | clear。画面の切りかえは REBELL の G.state が決める
let stateT = 0;
let paused = false;
let frameCount = 0;
let animT = 0;             // 仕草アニメ用の時計 (クリア画面などゲームが止まっていても進む)

let score = 0, hiScore = 0, displayScore = 0;
// [REBELL] 最高点 hiScore は、メモリーの中だけ（ページを開いている間）。ブラウザーへの保存と saveHi() は外した
function addScore(n) { score += n; if (score > hiScore) hiScore = score; }

let power, stageFrame, evIdx, killCount, extendIdx;
// [喜入] 元の残機 lives・ボムの数 bombs・ハート playerHP / maxHP() / PLAYER_MAX_HP・かくしハードモード hardMode は無くした。体力 = 紅と蒼の HP、ボム = 交錯ゲージ（51_party.js）
let bombT = 0, shake = 0, warnT = 0, clearBonus = 0;
let chain = 0, chainT = 0, maxChain = 0, freezeT = 0;
let omenT = 0; // 暴走の前の口上（字は 85_hud.js）
// [REBELL] 討伐日時のスタンプ（clearStamp / makeClearStamp）は外した
const CHAIN_WINDOW = 130;
const EXTENDS = [50000, 100000, 180000]; // [喜入] 得点の節目（3 分・95 体の数に合わせた。元は 20 万・50 万・120 万）。節目の報酬は 75_update.js
function chainMult() { return 1 + Math.min(7, Math.floor(chain / 4)); }

const player = {
  x: 40, y: H / 2, r: 1.3, alive: true, inv: 0, respawnT: 0,
  shotCd: 0, orbCd: 0, trail: [], optPos: [], muzzleT: 0, // [喜入] orbCd = 子龍の連射の時計（主弾と分けて、いつも 4f に 1 回）
  // 表情・仕草
  happyT: 0, hurtT: 0, blinkT: 120, blinking: 0, idleT: 0,
  surpriseT: 0, angryT: 0, sparkleT: 0, dizzyT: 0, munchT: 0, reliefT: 0,
  startleT: 0, startleCd: 0, restT: 0, sleepy: false,
  lookX: 1, lookY: 0, mdx: 0, mdy: 0, emote: null,
};
function resetMood() {
  player.happyT = 0; player.hurtT = 0; player.blinkT = 120; player.blinking = 0; player.idleT = 0;
  player.surpriseT = 0; player.angryT = 0; player.sparkleT = 0; player.dizzyT = 0; player.munchT = 0;
  player.reliefT = 0; player.startleT = 0; player.startleCd = 0; player.restT = 0; player.sleepy = false;
  player.lookX = 1; player.lookY = 0; player.mdx = 0; player.mdy = 0; player.emote = null;
}
// [喜入] たまりんのひとこと（元は鹿児島弁の幼竜のセリフ）。キーの名前は元のまま。全角 10 文字まで（吹き出しは F が HUD の層に描く）
//   たまりん = 子どもっぽい・語尾ふつう・一人称「ぼく」・「くれない」「あおい」「さき」
const SATSUMA = {
  go: "いっくよー！",        // 出撃
  wow: "すごいすごい！",     // 連鎖 10 の倍数
  good: "つよくなった！",    // パワー最大
  yum: "おいしーい！",       // 名物
  ouch: "いたたっ！",        // 被弾
  omg: "おっきいの…！",      // WARNING
  never: "まけないもん！",   // 暴走の登場
  tired: "ねむい……",        // 居眠り
};
// [喜入] ひとこと: { who, text, t, dur }。who = 'tamarin' | 'kurenai' | 'aoi' | 'saki'。描くのは F（HUD の層。根もとは speechAnchor(who)。51_party.js）
let speech = null;
let speechCd = 0;
// 話し手つきのひとこと。force なしは、前のひとことから 170f の間は出ない。force ありは、いつでも上書きする
function sayAs(who, text, dur, force) {
  if (!force && speechCd > 0) return;
  speech = { who: who, text: text, t: dur || 70, dur: dur || 70 };
  speechCd = 170;
  sfx.talk();
}
// 元の呼び出し（たまりんのひとこと）は、そのまま使える
function say(text, dur, force) { sayAs('tamarin', text, dur, force); }
function emote(kind, dur) {
  player.emote = { kind, t: dur || 46, max: dur || 46 };
}
let meibutsuGot = MEIBUTSU.map(() => 0); // 名物図鑑 (今回のプレイで食べた数)
let marks = [];        // 出現予告 (きびなごの水しぶき / ロケットの発射警告)
let introT = 0;        // 開幕の地名テロップ
let pBullets = [];   // 自機弾
let eBullets = [];   // 敵弾
let enemies = [];
let items = [];
let particles = [];
let exps = [];       // 爆発アニメ
let popups = [];     // スコアポップアップ
let boss = null;
let ferry = null;        // お助けキャラ: 咲とマンタとイルカ（54_helper.js。変数の名前は元のまま）
let ferryTimer = 900;    // 初回は約15秒後に来る

function resetGame() {
  score = 0; displayScore = 0;
  power = 1;
  stageFrame = 0; evIdx = 0; killCount = 0; extendIdx = 0;
  bombT = 0; shake = 0; warnT = 0; clearBonus = 0;
  chain = 0; chainT = 0; maxChain = 0; freezeT = 0;
  omenT = 0; storm = 0; lightning = null; lightningTimer = 90;
  // [REBELL] clearStamp = null; は外した（討伐日時のスタンプが無い）
  paused = false; stateT = 0;
  player.x = 40; player.y = H / 2;
  player.alive = true; player.inv = 120; player.respawnT = 0;
  player.shotCd = 0; player.orbCd = 0; player.optPos = []; player.muzzleT = 0;
  // [喜入] 体の軌跡を、最初から後ろ（左）へのばしておく（元は空。始まりと再開の直後に、体と背の二人が頭に重ならないように）
  player.trail = [];
  for (let k = 0; k < 80; k++) player.trail.push({ x: player.x - k * 1.2, y: player.y });
  partyReset(); // [喜入] 切りかえの時計など（51_party.js）。二人の HP と交錯ゲージは partyStart が決める（ここでは変えない）
  resetMood();
  speech = null; speechCd = 0;
  meibutsuGot = MEIBUTSU.map(() => 0);
  marks = []; introT = 0; fireworks = [];
  // 噴火もいったん鎮める (ステージ演出の噴火と、開幕直後の不意の噴火がかぶらないように)
  eruptT = 0; eruptMsgT = 0; eruptRocks = false; ashT = 0; ash = []; lava = [];
  eruptTimer = 1500 + Math.floor(rand(0, 1500));
  pBullets = []; eBullets = []; enemies = []; items = []; particles = [];
  exps = []; popups = [];
  delayed = [];
  touchDX = 0; touchDY = 0;
  boss = null;
  ferry = null; ferryTimer = 900;
}
// 出撃! (タイトル / リスタート共通)
function startGame() {
  resetGame();
  state = "play";
  introT = 170;             // 題のカード（85_hud.js）
  player.angryT = 80;       // きりっ
  say(SATSUMA.go, 80, true);
}
// ==== stg/45_fx_bullets.js ====
// 粒・爆発・ポップアップ・敵弾（元の 2267〜2459 行）: spark / ringFx / explosion / popup、eBullet / nWay / ring / clearEBullets、updateEBullets（被弾とかすり）
/* ---------------- パーティクル / 爆発 / ポップアップ ---------------- */
const SPARK_COLS = ["#fff8e0", "#ffd23c", "#ff8a2a", "#c03020"];
function spark(x, y, c, n, spd) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), s = rand(spd * 0.3, spd);
    particles.push({ type: "spark", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(14, 30), max: 30, c });
  }
}
function ringFx(x, y, r0, c) {
  particles.push({ type: "ring", x, y, r0, life: 14, max: 14, c });
}
function absorbFx(x, y) {
  if (particles.length > 400) return;
  particles.push({ type: "absorb", x, y, life: 45, max: 45 });
}
function explosion(x, y, size) {
  const scale = size >= 3 ? 3 : size >= 1.6 ? 2 : 1;
  exps.push({ x, y, t: 0, scale });
  spark(x, y, null, 5 + scale * 3, 1.2 * scale);
}
function popup(x, y, str, color) {
  if (popups.length > 30) popups.shift();
  popups.push({ x, y, str, color: color || "#ffffff", t: 42 });
}
// かな・漢字のポップアップ (名物の名前など)。[喜入] 字は HUD の層に F が描く（320x180 の絵の中に日本語を描かない）。
//   ここは場所と時計だけ持つ: popups の中の { x, y, text, color, t: 70 → 0, vy, label: true }。x・y は 320x180 のドット（名札の上のまん中）
function popupLabel(x, y, text, color) {
  if (popups.length > 30) popups.shift();
  // 同時に出た名札は重ならないよう下へ積む。数字のポップと違い、ゆっくり下へ流れる
  let n = 0;
  for (const p of popups) if (p.label && p.t > 36) n++;
  // [まとめ] 少し前に出た名札（t が 36 以下で、上の数に入らないもの）が同じ所に残っていたら、その下へずらす（HUD の層の字は高さ 4.3 ドット）
  let yy = y + n * 12;
  for (let k = 0; k < 8 && popups.some(p => p.label && Math.abs(p.x - x) < 64 && Math.abs(p.y - yy) < 6); k++) yy += 7;
  popups.push({ x, y: yy, text, color, t: 70, vy: -0.08, label: true });
}
function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.type === "absorb") {
      if (player.alive) {
        const a = Math.atan2(player.y - p.y, player.x - p.x);
        p.x += Math.cos(a) * 3.4;
        p.y += Math.sin(a) * 3.4;
        if (dist2(p.x, p.y, player.x, player.y) < 25) p.life = 0;
      } else {
        p.y -= 0.5;
      }
    } else if (p.type === "spark") {
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.94; p.vy *= 0.94;
    }
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = exps.length - 1; i >= 0; i--) {
    exps[i].t++;
    if (exps[i].t >= 15) exps.splice(i, 1);
  }
  for (let i = popups.length - 1; i >= 0; i--) {
    popups[i].t--;
    popups[i].y -= popups[i].vy === undefined ? 0.25 : popups[i].vy;
    if (popups[i].t <= 0) popups.splice(i, 1);
  }
}
function drawParticles() {
  for (const p of particles) {
    const fr = p.life / p.max;
    if (p.type === "spark") {
      ctx.fillStyle = p.c || SPARK_COLS[Math.min(3, Math.floor((1 - fr) * 4))];
      const s = fr > 0.5 ? 2 : 1;
      ctx.fillRect(rnd(p.x), rnd(p.y), s, s);
    } else if (p.type === "ring") {
      const rr = p.r0 * (1.2 - fr);
      ctx.fillStyle = p.c;
      for (let k = 0; k < 20; k++) {
        const a = k / 20 * TAU;
        ctx.fillRect(rnd(p.x + Math.cos(a) * rr), rnd(p.y + Math.sin(a) * rr), 1, 1);
      }
    } else { // absorb
      ctx.fillStyle = "#58d8ff";
      ctx.fillRect(rnd(p.x) - 1, rnd(p.y) - 1, 2, 2);
      if (p.life % 4 < 2) { ctx.fillStyle = "#ffffff"; ctx.fillRect(rnd(p.x), rnd(p.y), 1, 1); }
    }
  }
}
function drawExps() {
  for (const e of exps) {
    const f = Math.min(4, Math.floor(e.t / 3));
    blitScaled(EXP_FRAMES[f], e.x, e.y, e.scale);
  }
}
function drawPopups() {
  for (const p of popups) {
    if (p.label) continue; // 名札の字は HUD の層（F）
    if (p.t < 8 && p.t % 2 === 0) continue;
    const scl = p.t > 36 ? 2 : 1; // 出た瞬間は大きくポップ
    const px = p.x - textW(p.str, scl) / 2;
    drawText(p.str, px + 1, p.y + 1, "#100c1c", scl); // 影で視認性アップ
    drawText(p.str, px, p.y, p.color, scl);
  }
}

/* ---------------- 弾 ---------------- */
// [直し] 橙の敵弾（哨戒ドローンの輪・砲台の 5 way・機竜の輪）の芯の色。元は白っぽい "#fff0d0" で、紅の炎の弾（橙 → 黄 → 白）が画面を埋めると、敵弾の列がまぎれて見えた。
//   ふちの橙は残して、芯だけ黄緑にする（形・大きさ・当たりは同じ）
const EB_ORANGE_CORE = "#b8ff6a";
function eBullet(x, y, ang, spd, opt) {
  opt = opt || {};
  eBullets.push({
    x, y, ang, spd,
    vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
    r: opt.r || 2, c: opt.c || "#f04858", core: opt.core || "#ffe0e6",
    spin: opt.spin || 0, accel: opt.accel || 0, grazed: false,
  });
}
function aimAng(x, y) { return Math.atan2(player.y - y, player.x - x); }
function nWay(x, y, n, spread, spd, opt, baseAng) {
  const base = (baseAng === undefined) ? aimAng(x, y) : baseAng;
  for (let i = 0; i < n; i++) {
    const a = n === 1 ? base : base - spread / 2 + spread * i / (n - 1);
    eBullet(x, y, a, spd, opt);
  }
}
function ring(x, y, n, spd, opt, baseAng) {
  const base = baseAng || 0;
  for (let i = 0; i < n; i++) eBullet(x, y, base + TAU * i / n, spd, opt);
}
function clearEBullets(reward) {
  for (let i = 0; i < eBullets.length; i++) {
    if (reward) addScore(10);
    if (i < 150) absorbFx(eBullets[i].x, eBullets[i].y);
  }
  eBullets = [];
}
// 撃破時の弾消し (爽快ポイント)
function cancelBulletsAround(x, y, rad, mult) {
  let n = 0;
  for (let i = eBullets.length - 1; i >= 0; i--) {
    const b = eBullets[i];
    if (dist2(b.x, b.y, x, y) < rad * rad) {
      addScore(10 * mult);
      absorbFx(b.x, b.y);
      eBullets.splice(i, 1);
      n++;
    }
  }
  if (n > 0) sfx.cancel();
  return n;
}

function updateEBullets() {
  for (let i = eBullets.length - 1; i >= 0; i--) {
    const b = eBullets[i];
    if (b.spin) {
      b.ang += b.spin;
      b.vx = Math.cos(b.ang) * b.spd;
      b.vy = Math.sin(b.ang) * b.spd;
    }
    if (b.accel) {
      b.spd += b.accel;
      b.vx = Math.cos(b.ang) * b.spd;
      b.vy = Math.sin(b.ang) * b.spd;
    }
    b.x += b.vx; b.y += b.vy;
    if (b.x < -14 || b.x > W + 14 || b.y < -14 || b.y > H + 14) { eBullets.splice(i, 1); continue; }

    if (player.alive && player.inv <= 0) {
      const d2 = dist2(b.x, b.y, player.x, player.y);
      const hitR = b.r + player.r;
      if (d2 < hitR * hitR) {
        killPlayer('bullet');
        if (!DEBUG.god) return; // [REBELL] 元は return; だけ。確認用の無敵のときは敵弾を消さないので、残りの弾も進める
      }
      const gr = b.r + player.r + 5;
      if (!b.grazed && d2 < gr * gr) {
        b.grazed = true;
        addScore(300);
        crossAdd(0.5); // [喜入] かすりで交錯ゲージ（1 発 1 回）
        spark(player.x, player.y, "#ffffff", 2, 0.8);
        sfx.graze();
        // びくっ! かすめた弾に幼竜もびっくりして、あわてて羽ばたく
        if (player.startleCd <= 0) {
          player.startleT = 14;
          player.startleCd = 90;
          emote("sweat", 26);
        }
      }
    }
  }
}
function drawEBullets() {
  for (const b of eBullets) {
    blit(bulletSprite(b.c, b.core, b.r + 1), b.x, b.y);
  }
}
// ==== stg/50_player.js ====
// 自機（元の 2461〜2928 行）: updatePlayer（移動・ショット・表情）、firePlayerShot、updatePBullets、killPlayer、tryBomb / updateBomb、
//   drawDragon（自機とボスで共用）、drawFace、playerFace、drawEmote、drawPlayer、drawPBullets、drawBombFx（75_update_hud.js から移した）
// [喜入] 作り替え（設計書の章 A）: 体力 = 竜の背の紅と蒼の HP（51_party.js）、前の席の子でショットが変わる（蒼 = まっすぐ速い連射 / 紅 = 広がる重い弾）、
//   ボム = 紅蒼交錯（ゲージ制）、背に二人を描く。幼竜の動き・表情・子龍・当たり判定（頭の中心・半径 1.3）は元のまま
/* ---------------- 自機 ---------------- */
function updatePlayer() {
  partyTick(); // [喜入] 切りかえの時計・薬の案内（51_party.js）
  if (!player.alive) {
    player.respawnT--;
    if (player.respawnT <= 0) {
      // [喜入] 残機は無い（二人とも倒れたら終わり）
      state = "gameover"; stateT = 0;
      rebellGameOver(); // [REBELL] REBELL のゲームオーバーの画面へ（90_rebell.js）
    }
    return;
  }
  if (player.inv > 0) player.inv--;
  if (player.muzzleT > 0) player.muzzleT--;
  // 表情・仕草のタイマー
  if (player.happyT > 0 && player.happyT < 9000) player.happyT--;
  if (player.hurtT > 0) player.hurtT--;
  if (player.surpriseT > 0) player.surpriseT--;
  if (player.angryT > 0) player.angryT--;
  if (player.sparkleT > 0) player.sparkleT--;
  if (player.dizzyT > 0) player.dizzyT--;
  if (player.munchT > 0) { player.munchT--; if (player.munchT % 10 === 9) sfx.munch(); }
  if (player.reliefT > 0) player.reliefT--;
  if (player.startleT > 0) player.startleT--;
  if (player.startleCd > 0) player.startleCd--;
  if (player.emote && --player.emote.t <= 0) player.emote = null;
  if (player.blinking > 0) {
    player.blinking--;
  } else if (--player.blinkT <= 0) {
    player.blinking = 6;
    player.blinkT = 120 + Math.floor(rand(0, 240));
  }
  // 視線: 近くのアイテム > いちばん近い敵やボス を目で追う
  if (frameCount % 6 === 0) {
    let tx = null, ty = 0, best = 60 * 60;
    for (const it of items) {
      const d = dist2(it.x, it.y, player.x, player.y);
      if (d < best) { best = d; tx = it.x; ty = it.y; }
    }
    if (tx === null) {
      const tg = nearestEnemyTo(player.x, player.y);
      if (tg) { tx = tg.x; ty = tg.y; }
    }
    if (tx === null) { player.lookX = 1; player.lookY = 0; }
    else {
      player.lookX = tx < player.x - 8 ? -1 : 1;
      player.lookY = ty < player.y - 12 ? -1 : ty > player.y + 12 ? 1 : 0;
    }
  }
  const px0 = player.x, py0 = player.y;

  const slow = keys.ShiftLeft || keys.ShiftRight;
  const spd = slow ? 0.8 : 1.8;
  let dx = 0, dy = 0;
  if (keys.ArrowLeft || keys.KeyA) dx -= 1;
  if (keys.ArrowRight || keys.KeyD) dx += 1;
  if (keys.ArrowUp || keys.KeyW) dy -= 1;
  if (keys.ArrowDown || keys.KeyS) dy += 1;
  if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
  player.x = clamp(player.x + dx * spd, 7, W - 7);
  player.y = clamp(player.y + dy * spd, 8, H - 7);

  // タッチのドラッグ移動 (相対)
  let touched = false;
  if (touchDX !== 0 || touchDY !== 0) {
    player.x = clamp(player.x + touchDX, 7, W - 7);
    player.y = clamp(player.y + touchDY, 8, H - 7);
    touchDX = 0; touchDY = 0;
    touched = true;
  }
  // 何もしていないとゆったり浮遊 (描画のみ・当たり判定は不変)
  if (dx === 0 && dy === 0 && !touched) player.idleT++;
  else player.idleT = 0;
  player.mdx = player.x - px0;
  player.mdy = player.y - py0;
  // ずっと何もしないと、うとうと居眠り (動くか撃つと「はっ!」と起きる)
  const wantFire = keys.KeyZ || keys.Space || touchActive || kbAutoFire;
  if (player.idleT > 0 && !wantFire) {
    if (++player.restT === 420) {
      player.sleepy = true;
      say(SATSUMA.tired, 70);
    }
  } else {
    if (player.sleepy) { player.surpriseT = 22; emote("excl", 30); }
    player.sleepy = false;
    player.restT = 0;
  }
  if (player.sleepy && frameCount % 50 === 0) emote("zzz", 48);

  trailPush(player.trail, player.x, player.y, 80);

  // 子龍オプション位置
  player.optPos = [];
  const optN = power >= 4 ? 2 : power >= 3 ? 1 : 0;
  for (let k = 0; k < optN; k++) {
    const idx = Math.min((k + 1) * 12, player.trail.length - 1);
    const p = player.trail.length ? player.trail[Math.max(0, idx)] : { x: player.x - 8, y: player.y };
    player.optPos.push({ x: p.x, y: p.y + (k === 0 ? -8 : 8) });
  }

  // ショット [喜入] 前の席の子で間隔が変わる（蒼 3f・紅 8f。元は 4f）。子龍は主弾と分けて、いつも 4f に 1 回（元の威力のまま）
  if (player.shotCd > 0) player.shotCd--;
  if (player.orbCd > 0) player.orbCd--;
  if (keys.KeyZ || keys.Space || touchActive || kbAutoFire) {
    if (player.shotCd <= 0) {
      player.shotCd = partyShotCd();
      firePlayerShot();
      player.muzzleT = player.shotCd + 2; // 連射中は口を開けっぱなしにする
      sfx.shot();
    }
    if (player.orbCd <= 0) { player.orbCd = 4; partyFireOrbs(); }
  }
}
// [喜入] 主弾の間隔: 蒼 = 3f（1 秒 20 回）、紅 = 8f（1 秒 7.5 回）
function partyShotCd() { return G.pl && G.pl.who === 'aoi' ? 3 : 8; }
// [喜入] 主弾。位置は (player.x + 6, player.y) からのずれ。kind: 'a' = 蒼（青い炎）/ 'k' = 紅（大きい炎）
//   蒼 = 一点に速く（速さ 6.0・r 1.6・貫通なし）。1 回の威力 P1 1.5 / P2 3 / P3 4 / P4 6
//   紅 = 広く重く（速さ 3.6・r 2.6・貫通 1 / 1 / 2 / 3）。P1 から 3 方向。1 回の威力 P1 6 / P2 9 / P3 16 / P4 20
function firePlayerShot() {
  const x = player.x + 6, y = player.y;
  if (G.pl && G.pl.who === 'aoi') {
    const mk = (ox, oy, dmg) => pBullets.push({
      x: x + ox, y: y + oy, vx: 6.0, vy: 0, r: 1.6, dmg, pierce: 0, hitSet: null, opt: false, kind: 'a',
    });
    if (power === 1) { mk(0, 0, 1.5); }
    else if (power === 2) { mk(0, -2, 1.5); mk(0, 2, 1.5); }
    else if (power === 3) { mk(0, -2.5, 1.5); mk(0, 2.5, 1.5); mk(1, 0, 1.0); }
    else { mk(1, -1.5, 1.5); mk(1, 1.5, 1.5); mk(0, -4.5, 1.5); mk(0, 4.5, 1.5); }
    return;
  }
  const pierce = power >= 4 ? 3 : power >= 3 ? 2 : 1;
  const mk = (ox, oy, ang, dmg) => pBullets.push({
    x: x + ox, y: y + oy, vx: Math.cos(ang) * 3.6, vy: Math.sin(ang) * 3.6, r: 2.6, dmg,
    pierce, hitSet: null, opt: false, kind: 'k',
  });
  if (power === 1) { mk(0, 0, 0, 4); mk(-1.5, 0, -0.16, 1); mk(-1.5, 0, 0.16, 1); }
  else if (power === 2) { mk(0, 0, 0, 5); mk(-1.5, 0, -0.16, 2); mk(-1.5, 0, 0.16, 2); }
  else if (power === 3) { mk(0, 0, 0, 6); mk(-1.5, 0, -0.14, 3); mk(-1.5, 0, 0.14, 3); mk(-1.5, 0, -0.28, 2); mk(-1.5, 0, 0.28, 2); }
  else { mk(0, -3, 0, 5); mk(0, 3, 0, 5); mk(-1.5, 0, -0.14, 3); mk(-1.5, 0, 0.14, 3); mk(-1.5, 0, -0.28, 2); mk(-1.5, 0, 0.28, 2); }
}
// 子龍も一緒に撃つ（元のまま: r 1.4・威力 1・速さ 4.5・まっすぐ）
function partyFireOrbs() {
  for (const o of player.optPos) {
    pBullets.push({ x: o.x + 3, y: o.y, vx: 4.5, vy: 0, r: 1.4, dmg: 1, pierce: 0, hitSet: null, opt: true });
  }
}
function updatePBullets() {
  for (let i = pBullets.length - 1; i >= 0; i--) {
    const b = pBullets[i];
    // [喜入] 蒼の弾（速さ 6）は、1 コマを 2 回に分けて当たりを見る（速い敵をすり抜けないように）。1 回目で当たれば 2 回目はしない
    const steps = b.kind === 'a' ? 2 : 1;
    let gone = false;
    for (let st = 0; st < steps && !gone; st++) {
      b.x += b.vx / steps; b.y += b.vy / steps;
      if (b.x > W + 10 || b.x < -12 || b.y < -8 || b.y > H + 8) gone = true;
      else gone = partyBulletHit(b);
    }
    if (gone) { pBullets.splice(i, 1); continue; }
    // 炎の残り火
    if (!b.opt && !b.ferry && particles.length < 350 && rng() < 0.07) { // [REBELL] Math.random() → rng()
      particles.push({ type: "spark", x: b.x - 3, y: b.y + rand(-1, 1), vx: -0.4, vy: rand(-0.2, 0.2), life: rand(6, 14), max: 14, c: b.kind === 'a' ? "#37a8ff" : "#ff7a20" });
    }
  }
}
// 自機弾 1 発の当たり（元の updatePBullets の中身）。弾が消えるなら true
function partyBulletHit(b) {
  let consumed = false;
  // 敵ヒット
  for (let j = enemies.length - 1; j >= 0; j--) {
    const e = enemies[j];
    if (b.hitSet && b.hitSet.has(e)) continue;
    if (hit(b.x, b.y, b.r, e.x, e.y, e.r)) {
      e.hp -= b.dmg;
      e.hitT = 2; // 被弾フラッシュ
      spark(b.x + 2, b.y, "#ffe8a0", 2, 0.8);
      if (e.hp <= 0) killEnemy(e, j);
      if (b.pierce > 0) {
        b.pierce--;
        (b.hitSet || (b.hitSet = new Set())).add(e);
      } else {
        consumed = true;
      }
      break;
    }
  }
  if (!consumed && boss && !boss.dying && !boss.entering && !boss.leaving) {
    if (hit(b.x, b.y, b.r, boss.x, boss.y, boss.r)) {
      if (boss.invul <= 0) {
        boss.hp -= b.dmg;
        boss.hitT = 2;
        sfx.hitBoss();
      }
      spark(b.x + 2, b.y, "#e0c0ff", 2, 0.8);
      consumed = true;
    } else {
      // 長い体にも当たる [喜入] 紅の弾は体でもそのまま、ほかは半分（元は「威力 − 1、最低 1」）。紅 = 体をけずる、蒼 = 頭をねらう
      for (const bp of bossBodyPoints(boss)) {
        if (hit(b.x, b.y, b.r, bp.x, bp.y, bp.r)) {
          if (boss.invul <= 0) { boss.hp -= b.kind === 'k' ? b.dmg : b.dmg * 0.5; boss.hitT = 2; }
          spark(b.x + 2, b.y, "#e0c0ff", 2, 0.8);
          consumed = true;
          break;
        }
      }
    }
  }
  return consumed;
}
// [喜入] 被弾。kind = 'bullet'（敵弾。省くとこれ）/ 'body'（雑魚の体）/ 'boss'（ボスの頭と体節）。
//   前の席の子の HP を「最大 HP の割合」で引く（敵弾・体当たり 25% = 4 発目で倒れる / ボス 34% = 3 回目で倒れる）。
//   前の子が倒れたら相棒に交代、二人とも倒れたら終わり（60f 後に REBELL のゲームオーバーへ）
function killPlayer(kind) {
  if (!player.alive || player.inv > 0) return;
  if (DEBUG.god) return; // [REBELL] 確認用の無敵（RB.Shooter.debug.god）
  const p = G.pl, c = p.chars[p.who], ow = partyOther(p.who), o = p.chars[ow];
  const dmg = RB.Ease.dmg(Math.ceil(c.max * (kind === 'boss' ? 0.34 : 0.25))); // [REBELL] 負けると少しやさしく（58_ease.js）
  rebellHit(); // [REBELL] 被弾をかぞえる（クリアの評価。90_rebell.js）
  chain = 0; chainT = 0;
  clearEBullets(false);
  if (G.stg) G.stg.dmg = (G.stg.dmg || 0) + dmg;
  c.hp = Math.max(0, Math.round(c.hp - dmg));
  player.happyT = 0; player.munchT = 0; player.sleepy = false; player.restT = 0;
  popup(player.x, player.y - 10, "-" + dmg, "#ff5868");
  if (c.hp > 0) {
    // 被弾 (まだ耐える)
    if (power > 2) power--; // [喜入] 被弾ではパワーは 2 までしか下がらない（1 まで落ちるのは、前の子が倒れて交代したときだけ）
    player.inv = 110;
    player.hurtT = 45; // 痛がり顔
    player.dizzyT = 110; // そのあと目を回す
    sayAs('tamarin', SATSUMA.ouch, 56, true);
    explosion(player.x, player.y, 1.2);
    spark(player.x, player.y, "#80ffd0", 10, 1.4);
    shake = 4;
    freezeT = Math.max(freezeT, 3);
    sfx.playerHit();
    return;
  }
  c.hp = 0; c.down = true;
  if (!o.down) {
    // 前の子が倒れた → 相棒が前へ
    p.who = ow;
    power = Math.max(1, power - 1);
    player.inv = 150;
    player.hurtT = 45; player.dizzyT = 110;
    riderSwapT = 12; riderCd = 0;
    RB.snd('switch');
    ringFx(player.x, player.y, 12, RIDER_COL[ow]);
    explosion(player.x, player.y, 1.2);
    spark(player.x, player.y, "#80ffd0", 10, 1.4);
    shake = 5;
    freezeT = Math.max(freezeT, 4);
    sfx.playerHit();
    sayAs('tamarin', 'おきて…！', 50, true);
    setTimeoutFrames(50, function () {
      if (state === "play" && player.alive && G.pl.who === ow) sayAs(ow, ow === 'aoi' ? '紅……！' : '蒼っ！', 60, true);
    });
    return;
  }
  // 二人とも倒れた
  player.alive = false;
  player.respawnT = 60;
  player.optPos = [];
  explosion(player.x, player.y, 2.2);
  spark(player.x, player.y, "#80ffd0", 16, 1.8);
  shake = 5;
  freezeT = Math.max(freezeT, 4);
  sfx.playerDie();
}
// [喜入] ボム = 紅蒼交錯。ゲージ 100 で 1 回・二人そろっているときだけ（CROSS_SOLO が true なら一人でも。威力は半分）。
//   効果は元のボムの数字のまま: 90f の間 敵弾を消す・無敵 150f 以上・敵ぜんぶ −40・ボス −60、12f ごと（8 回）に敵 −4・ボス −6。
//   交錯で倒した敵のぶんは、ゲージをためない（crossMute）。連鎖と得点は元のまま入る
function tryBomb() {
  if (!player.alive || bombT > 0) return;
  const p = G.pl, both = partyBoth();
  if (crossGauge < 100) { RB.snd('deny'); sayAs(p.who, 'まだ、たまってない', 50); return; }
  if (!both && !CROSS_SOLO) { RB.snd('deny'); sayAs('tamarin', 'ふたりで やるの！', 60); return; }
  crossGauge -= 100;
  crossHalf = !both;
  crossX = player.x; crossY = player.y;
  bombT = 90;
  player.inv = Math.max(player.inv, 150);
  player.dizzyT = 0; player.sleepy = false; player.restT = 0;
  if (both) {
    sayAs('kurenai', '紅蒼――', 40, true);
    setTimeoutFrames(20, function () { if (state === "play" && player.alive) sayAs('aoi', '――交錯！', 50, true); });
  } else sayAs(p.who, '交錯！', 50, true);
  crossMute = true;
  for (const e of enemies) e.hp -= crossHalf ? 20 : 40;
  for (let j = enemies.length - 1; j >= 0; j--) {
    if (enemies[j].hp <= 0) killEnemy(enemies[j], j);
  }
  crossMute = false;
  if (boss && !boss.dying && !boss.entering && !boss.leaving && boss.invul <= 0) boss.hp -= crossHalf ? 30 : 60;
  shake = 6;
  sfx.bomb();
  RB.snd('cross');
}
function updateBomb() {
  if (bombT <= 0) return;
  bombT--;
  clearEBullets(true);
  if (bombT % 12 === 0) {
    crossMute = true;
    for (const e of enemies) e.hp -= crossHalf ? 2 : 4;
    for (let j = enemies.length - 1; j >= 0; j--) {
      if (enemies[j].hp <= 0) killEnemy(enemies[j], j);
    }
    crossMute = false;
    if (boss && !boss.dying && !boss.entering && !boss.leaving && boss.invul <= 0) boss.hp -= crossHalf ? 3 : 6;
  }
}

const BODY_LINK = 4.6; // 幼竜の体節どうしの間隔 (px)
/* 龍の描画 (自機・ボス共用, スプライト) */
function drawDragon(trail, headX, headY, segs, headSpr, gap, finColor, yOff, wag, link) {
  yOff = yOff || 0;
  // link 指定時 (幼竜): 軌跡に沿って一定間隔 (px) で体節を並べる → 速く動いても体がちぎれない
  // [喜入] 道のりをたどる所は trailAt（51_party.js）に出した。軌跡が足りないときは、いちばん古い点から まっすぐ左へのばす（元は、最後の点に重ねていた）
  let pts = null;
  if (link) {
    pts = [];
    for (let i = 0; i < segs.length; i++) pts.push(trailAt(trail, link * (i + 1)));
  }
  for (let i = segs.length - 1; i >= 0; i--) {
    const idx = Math.min((i + 1) * gap, trail.length - 1);
    const p = pts ? pts[i] : trail.length ? trail[Math.max(0, idx)] : { x: headX, y: headY };
    // うれしいときは、しっぽの先ほど大きくふりふり (描画のみ)
    const wy = wag && i >= 2 ? Math.round(Math.sin(animT * 0.45 + i * 0.9) * wag * (i - 1) / 4) : 0;
    blit(segs[i], p.x, p.y + yOff + wy);
    // 後方へ流れる背びれ
    if (i % 2 === 0 && i < segs.length - 2) {
      const top = rnd(p.y + yOff + wy) - Math.floor(segs[i].height / 2);
      ctx.fillStyle = finColor || "#8fefb8";
      ctx.fillRect(rnd(p.x), top - 1, 1, 1);
      ctx.fillRect(rnd(p.x) - 1, top - 2, 1, 1);
    }
  }
  blit(headSpr, headX, headY + yOff);
}
/* 幼竜の表情づくり
   kind: look(ふだん・視線が動く) / blink / happy(^) / hurt(><) / wide(びっくり) / sparkle(キラキラ)
         uru(うるうる) / angry(きりっ) / dizzy(ぐるぐる) / sleepy(とろん) / cry(しくしく)
   ex, ey は瞳 (2x2) の左上。頭スプライトの上に数ドットだけ描き足す */
function drawFace(ex, ey, kind, lx, ly, open, blush) {
  const J = "#8fefb8", K = "#102818", WH = "#ffffff", LID = "#1f8f5f", BROW = "#0c5a3a", TEAR = "#8ad8ff";
  const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(ex + x, ey + y, 1, 1); };
  if (kind === "look") {
    // 黒目が気になる方 (敵・アイテム) を向く
    ctx.fillStyle = WH;
    ctx.fillRect(ex, ey, 2, 2);
    px(lx < 0 ? 0 : 1, ly < 0 ? 0 : 1, K);
  } else {
    ctx.fillStyle = J;
    ctx.fillRect(ex - 1, ey - 1, 4, 4); // 目のまわりを肌色でならしてから描く
    switch (kind) {
      case "hurt":    // ><
        px(-1, -1, K); px(2, -1, K); px(0, 0, K); px(1, 0, K); px(-1, 1, K); px(2, 1, K); break;
      case "happy":   // ^ にっこり
        px(0, 0, K); px(1, 0, K); px(-1, 1, K); px(2, 1, K); break;
      case "blink":   // 閉じたまぶた
        px(0, 1, LID); px(1, 1, LID); break;
      case "sleepy":  // とろんとした半目
        px(0, 0, LID); px(1, 0, LID); px(0, 1, WH); px(1, 1, K); break;
      case "wide":    // まんまるの目
        ctx.fillStyle = WH; ctx.fillRect(ex - 1, ey - 1, 3, 3);
        px(0, 0, K); break;
      case "sparkle": // キラキラおめめ
        ctx.fillStyle = K; ctx.fillRect(ex - 1, ey - 1, 3, 3);
        px(-1, -1, WH); px(1, 1, animT % 14 < 7 ? "#9ad8ff" : WH); break;
      case "uru":     // うるうる (大きな黒目に涙)
        ctx.fillStyle = WH; ctx.fillRect(ex - 1, ey - 1, 3, 3);
        ctx.fillStyle = K; ctx.fillRect(ex, ey, 2, 2);
        px(0, 0, animT % 10 < 5 ? WH : "#9ad8ff"); px(-1, 2, TEAR); break;
      case "angry":   // きりっ (つり眉)
        ctx.fillStyle = WH; ctx.fillRect(ex, ey, 2, 2);
        px(1, 1, K); px(-1, -1, BROW); px(0, -1, BROW); px(1, 0, BROW); break;
      case "dizzy": { // 目がぐるぐる
        ctx.fillStyle = WH; ctx.fillRect(ex, ey, 2, 2);
        const q = Math.floor(animT / 3) % 4;
        px(q === 1 || q === 2 ? 1 : 0, q >= 2 ? 1 : 0, K);
        // 頭の上を星がくるくる
        const a = animT * 0.25;
        px(2 + rnd(Math.cos(a) * 5), -5 + rnd(Math.sin(a) * 1.5), "#ffe23c");
        px(2 - rnd(Math.cos(a) * 5), -5 - rnd(Math.sin(a) * 1.5), "#fff8c0");
        break;
      }
      case "cry":     // しくしく (涙がぽろぽろ)
        px(0, 1, LID); px(1, 1, LID);
        px(0, 2 + Math.floor(animT / 6) % 3, TEAR); break;
    }
  }
  // ほっぺがぽっと染まる
  if (blush || kind === "happy" || kind === "sparkle" || kind === "uru") {
    ctx.fillStyle = "#ff9ab8";
    ctx.fillRect(ex + 4, ey + 2, 2, 1);
  }
  // 口 (開いた頭スプライトのときは描かない)
  if (!open) {
    if (kind === "happy") { ctx.fillStyle = "#b02c14"; ctx.fillRect(ex + 6, ey + 4, 2, 1); }       // にぱっ
    else if (kind === "wide") { ctx.fillStyle = "#b02c14"; ctx.fillRect(ex + 7, ey + 4, 1, 1); }  // ぽかん
  }
}
// いまの気持ち → 顔 (優先度順)
function playerFace() {
  if (state === "clear") return "happy"; // 討伐完了はいつでも笑顔
  if (player.hurtT > 0) return "hurt";
  if (player.startleT > 0 || player.surpriseT > 0) return "wide";
  if (player.dizzyT > 0) return "dizzy";
  if (player.reliefT > 0) return "uru";
  if (state === "clear" || player.happyT > 0) return "happy";
  if (player.sleepy) return animT % 130 < 104 ? "blink" : "sleepy";
  if (boss && boss.dying) return "sparkle";
  if (bombT > 0 || player.angryT > 0) return "angry";
  if (player.sparkleT > 0) return "sparkle";
  if (player.blinking > 0) return "blink";
  if (boss && !boss.entering && !boss.leaving) return "angry"; // ボス戦は真剣な顔
  return "look";
}
// 感情アイコン (x, y = アイコンの左下)
function drawEmo(kind, x, y) {
  const s = EMO[kind];
  ctx.drawImage(EMO_SHADOW[kind], x + 1, y - s.height + 1);
  ctx.drawImage(s, x, y - s.height);
}
function drawEmote(em, hx, hy) {
  const age = em.max - em.t;
  const ix = rnd(hx) + 3, iy = rnd(hy) - 8 - Math.min(3, age >> 1);
  if (em.t < 6 && em.t % 2 === 0) return;
  if (em.kind === "zzz") {
    drawEmo("zs", ix, iy + 1);
    if (age > 16) drawEmo("zb", ix + 5, iy - 3);
  } else {
    drawEmo(em.kind, ix, iy);
  }
}
// 幼竜の感情アイコン (敵弾より下・自機より上のレイヤー) [喜入] セリフの吹き出しは描かない（F が HUD の層に、speech と speechAnchor で描く）
function drawPlayerTalk() {
  if (!player.alive) return;
  if (player.emote) drawEmote(player.emote, player.x, player.y);
}
// [喜入] 竜の背の二人。席は riderPos（前 = 体を 8 ドットたどった所、後ろ = 15 ドット）。絵の下のまん中を席に合わせる。
//   切りかえの 12f は、席を入れかわる（前へ出る子は高さ 6 の弧、下がる子は高さ 3 の弧）。倒れた子は、うつぶせで後ろの席
function riderBlit(spr, x, y) {
  ctx.drawImage(spr, rnd(x) - Math.floor(spr.width / 2), rnd(y) - spr.height + 1);
}
function riderDraw(yOff) {
  const p = G.pl;
  if (!p || !p.chars) return;
  const fw = p.who, bw = partyOther(fw), s0 = riderPos(0), s1 = riderPos(1), u = riderSwapT / 12;
  let fx = s0.x, fy = s0.y, bx = s1.x, by = s1.y;
  if (u > 0) {
    const arc = Math.sin(Math.PI * u);
    fx = s0.x + (s1.x - s0.x) * u; fy = s0.y + (s1.y - s0.y) * u - arc * 6;
    bx = s1.x + (s0.x - s1.x) * u; by = s1.y + (s0.y - s1.y) * u - arc * 3;
  }
  const kb = bw === 'kurenai' ? 'riderK' : 'riderA', kf = fw === 'kurenai' ? 'riderK' : 'riderA';
  riderBlit(SPR[kb + (p.chars[bw].down ? 'd' : 'b')], bx, by + yOff);
  riderBlit(SPR[kf + (Math.floor(animT / 8) % 2)], fx - (player.hurtT > 0 ? 1 : 0), fy + yOff); // 被弾のコマは 1 ドット後ろへ
}
function drawPlayer() {
  if (!player.alive) return;
  // 子龍オプション
  for (const o of player.optPos) {
    if (frameCount % 6 < 5 || G.state === 'talk') blit(SPR.option, o.x, o.y); // [直し] 会話の間は中の時計が止まるので、消えているコマで止まらないよう、いつも描く
  }
  // 無敵中の点滅 (クリア画面では止まった瞬間に消えっぱなしにならないよう常に描く)
  // [直し] 遊んでいる途中の会話（ボスの前 kiire_boss）の間も、いつも描く。frameCount が止まるので、消えているコマで会話に入ると、竜と二人が会話の間ずっと見えなかった
  if (state === "play" && G.state !== 'talk' && player.inv > 0 && Math.floor(frameCount / 3) % 2 === 0) return;
  const joyful = player.happyT > 0 || state === "clear";
  // アイドル浮遊 (描画のみ・±1px) / うれしいと小さくぴょんぴょん
  let yOff = player.idleT > 45 ? Math.round(Math.sin((player.idleT - 45) * 0.07)) : 0;
  if (joyful && Math.floor(animT / 5) % 2 === 0) yOff -= 1;
  const firing = player.muzzleT > 0 || bombT > 70; // ボムの咆哮でも口を開ける
  const munching = player.munchT > 0 && Math.floor(player.munchT / 5) % 2 === 0; // 名物をもぐもぐ
  const open = firing || munching;
  const wag = joyful ? 2 : 0; // うれしいとしっぽをふりふり
  drawDragon(player.trail, player.x, player.y, SPR.pSeg,
    open ? SPR.playerHeadOpen : SPR.playerHead, 4, "#b8ffd0", yOff, wag, BODY_LINK);
  if (state !== "ready") riderDraw(yOff); // [喜入] 背の二人（後ろ → 前）。始まる前の空の会話の間は、まだ乗せない
  // ぱたぱた羽ばたく翼 (付け根が背中 x-6, y-2 に付く)
  // 上昇中・びっくり・うれしい時は速く、下降中はゆったり、居眠り中はのんびり
  const wingP = (player.startleT > 0 || joyful || player.mdy < -0.1) ? 3
    : player.sleepy ? 12 : player.mdy > 0.1 ? 9 : 6;
  const wingF = Math.floor(animT / wingP) % 2;
  blit(wingF ? SPR.wing1 : SPR.wing0, player.x - 8, player.y - 3 + yOff);
  // ピンチ! 赤く点滅 [喜入] 前の子の HP が 25% 以下か、相棒が倒れているとき（元は HP 残り 1）
  const pinch = state === "play" && partyPinch();
  // 口元の炎バースト (吐く瞬間) [喜入] 撃ってから 3 コマ（元は muzzleT > 3。主弾の間隔が子で変わるので、間隔から数える）
  if (player.muzzleT > partyShotCd() - 1 || bombT > 70) {
    blit(frameCount % 4 < 2 ? SPR.burst0 : SPR.burst1, player.x + 10, player.y + yOff);
  }
  // 表情 (大きな瞳・ほっぺ・口のオーバーレイ)
  const ex = rnd(player.x) - 3, ey = rnd(player.y) - 2 + yOff; // 瞳の左上
  drawFace(ex, ey, playerFace(), player.lookX, player.lookY, open, player.munchT > 0);
  // [喜入] 赤い点滅は、顔を描いたあとに重ねる（元は顔の前。目のまわりの緑の四角が、赤い頭の上に残って見えた。ピンチの間が長くなったので直した）
  if (pinch && frameCount % 36 < 10) {
    ctx.globalAlpha = 0.5;
    drawDragon(player.trail, player.x, player.y, SPR.pSegRed,
      open ? SPR.playerHeadOpenRed : SPR.playerHeadRed, 4, "#ff4050", yOff, wag, BODY_LINK);
    blit(wingF ? SPR.wingRed1 : SPR.wingRed0, player.x - 8, player.y - 3 + yOff);
    ctx.globalAlpha = 1;
  }
  // ピンチのときは冷や汗
  if (pinch && frameCount % 50 < 30) {
    ctx.fillStyle = "#8ad8ff";
    ctx.fillRect(rnd(player.x) + 4, rnd(player.y) - 7 + yOff, 1, 2);
    ctx.fillStyle = "#d8f4ff";
    ctx.fillRect(rnd(player.x) + 4, rnd(player.y) - 6 + yOff, 1, 1);
  }
  // 低速時・タッチ操作中: 当たり判定表示
  if (keys.ShiftLeft || keys.ShiftRight || touchActive) {
    ctx.fillStyle = "#ff4060";
    ctx.fillRect(rnd(player.x) - 2, rnd(player.y), 1, 1);
    ctx.fillRect(rnd(player.x) + 2, rnd(player.y), 1, 1);
    ctx.fillRect(rnd(player.x), rnd(player.y) - 2, 1, 1);
    ctx.fillRect(rnd(player.x), rnd(player.y) + 2, 1, 1);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(rnd(player.x), rnd(player.y), 1, 1);
  }
}
function drawPBullets() {
  for (let i = 0; i < pBullets.length; i++) {
    const b = pBullets[i];
    // [喜入] 咲の水鉄砲の弾は D の絵（SPR.helperShot）。まだ無い間（null）は元の絵
    if (b.ferry) { blit(SPR.helperShot || bulletSprite("#ffb03c", "#fff8e0", 1), b.x, b.y); continue; }
    const f = Math.floor((frameCount + i * 3) / 4) % 2; // 弾ごとにゆらめく
    if (b.opt) blit(f ? SPR.optFlame1 : SPR.optFlame0, b.x, b.y);
    else if (b.kind === 'a') blit(f ? SPR.flameA1 : SPR.flameA0, b.x, b.y);   // 蒼: 青い炎
    else blit(f ? SPR.flameK1 : SPR.flameK0, b.x, b.y);                        // 紅: 大きい炎
  }
}
// [喜入] 紅蒼交錯の絵（元は緑の輪）: (i) 撃った場所を通る 2 本の斬撃（紅 = 左上 → 右下、蒼 = 左下 → 右上。12f で画面のはしまで伸びる X 字）
//   (ii) 元と同じ広がる点の輪を、紅と蒼の色を 1 つおきに (iii) 撃った瞬間の白い閃光（元のまま）。題字は F が HUD の層に描く
function drawBombFx() {
  if (bombT <= 0) return;
  const t = 90 - bombT, prog = 1 - bombT / 90;
  if (t < 22 && !(t >= 12 && t % 2 === 1)) {      // 伸びきったあと 10f、点滅しながら消える
    const n = 190, kEnd = -n + Math.ceil(2 * n * Math.min(1, (t + 1) / 12));      // 画面の外のはしから、自機を通って、向こうのはしへ
    const slash = (sx, sy, col) => {
      for (let k = -n; k <= kEnd; k++) {
        const x = rnd(crossX + sx * k * 2), y = rnd(crossY + sy * k * 2);
        if (x < -3 || x > W + 3 || y < -3 || y > H + 3) continue;
        ctx.fillStyle = col; ctx.fillRect(x - 1, y - 1, 3, 3);
      }
      ctx.fillStyle = "#ffffff";
      for (let k = -n; k <= kEnd; k++) ctx.fillRect(rnd(crossX + sx * k * 2), rnd(crossY + sy * k * 2), 2, 1);
    };
    slash(0.82, 0.57, RIDER_COL.kurenai);
    if (!crossHalf) slash(0.82, -0.57, RIDER_COL.aoi);
  }
  const rr = 20 + prog * 300;
  for (let k = 0; k < 48; k++) {
    const a = k / 48 * TAU;
    ctx.fillStyle = k % 2 ? RIDER_COL.aoi : RIDER_COL.kurenai;
    ctx.fillRect(rnd(player.x + Math.cos(a) * rr), rnd(player.y + Math.sin(a) * rr), 2, 2);
  }
  ctx.fillStyle = "#ffffff";
  for (let k = 0; k < 32; k++) {
    const a = k / 32 * TAU + 0.05;
    ctx.fillRect(rnd(player.x + Math.cos(a) * rr * 0.82), rnd(player.y + Math.sin(a) * rr * 0.82), 1, 1);
  }
  if (bombT > 87) {
    ctx.fillStyle = "#fff0fa";
    ctx.fillRect(0, 0, W, H);
  }
}
// ==== stg/51_party.js ====
// 竜の背の二人（新規。持ち主: A）: 紅と蒼の HP・切りかえ・薬・結晶・交錯ゲージ・ひとことの根もと・席の位置。
//   体力は REBELL の G.pl.chars.kurenai / aoi（{ hp, max, sp, maxsp, down }）をそのまま使う。前の席 = G.pl.who。
//   交錯ゲージ crossGauge は、シューティングの中だけの値（0〜200 = 2 回ぶん）。本編の G.pl.cross は読まないし書かない。
//   ほかの担当が呼ぶ名前（設計書 0.5）: B = partyHeal・partyExp・crossAdd・crossFull / C = partyStart・partyInput・crossBars /
//     D = partyHurt / F = partyPinch・crossReady・crossBars・speechAnchor・riderPos
/* ---------------- 竜の背の二人 ---------------- */
const CROSS_SOLO = false;      // true にすると、相棒が倒れていても一人で交錯を撃てる（威力は半分）。既定は本編と同じ「二人そろって」
const RIDER_COL = { kurenai: "#ff4fb0", aoi: "#37e6ff" };
let crossGauge = 0;            // 交錯ゲージ 0〜200。100 で 1 回
let crossMute = false;         // 交錯で倒している最中（その撃破ではゲージをためない）
let crossHalf = false;         // いまの交錯が一人ぶん（CROSS_SOLO のとき。威力は半分・斬撃は 1 本）
let crossX = 0, crossY = 0;    // 交錯を撃った場所（斬撃の絵のまん中）
let riderCd = 0;               // 切りかえの待ち（30 → 0）
let riderSwapT = 0;            // 席を入れかわる動き（12 → 0）
let partyPleaOn = false;       // 「くすり、つかって！」の条件に入っているか（入ったコマに 1 回だけ言う）
let partyPleaWait = false;     //   言うのを待っている（ほかのひとことの後で）

function partyOther(who) { return who === 'kurenai' ? 'aoi' : 'kurenai'; }
function partyFront() { return G.pl.chars[G.pl.who]; }
function partyBack() { return G.pl.chars[partyOther(G.pl.who)]; }
// resetGame（40_state.js）から: 時計だけ戻す。二人の HP・薬・交錯ゲージは変えない
function partyReset() {
  crossMute = false; crossHalf = false; crossX = 0; crossY = 0;
  riderCd = 0; riderSwapT = 0; partyPleaOn = false; partyPleaWait = false;
}
// 始まり・再開のとき（RB.Shooter.start の頭から）。fromCkpt = ゲームオーバーからの「つづける」（R.continueGame が二人を全回復・薬を 2 個以上にしている）
function partyStart(fromCkpt) {
  const p = G.pl;
  if (!p || !p.chars) return;
  const k = p.chars.kurenai, a = p.chars.aoi;
  if (!fromCkpt) {
    // 最初から: 二人とも全回復（ものさしがちがう本編の残り HP を持ちこまない）。薬が無ければ 1 個
    k.down = false; k.hp = k.max; a.down = false; a.hp = a.max;
    if (!(p.potions > 0)) p.potions = 1;
    crossGauge = 100;
  } else {
    if (k.down && a.down) { k.down = false; k.hp = k.max; a.down = false; a.hp = a.max; }      // 念のため（二人とも倒れたままでは始めない）
    crossGauge = Math.max(crossGauge, 100);
  }
  if (p.chars[p.who].down) p.who = partyOther(p.who);
  partyReset();
}
// 毎コマ 1 回（RB.Shooter.update。tick の前。ヒットストップ中も）。inp = RB.input。切りかえ・薬・結晶・交錯の「押した瞬間」を読む
function partyInput(inp) {
  if (state !== "play" || !player.alive) return;
  const h = inp.hit;
  if (h.switch) partySwitch();
  if (h.potion) partyPotion();
  if (h.crystal) partyCrystal();
  if (h.cross || h.special) tryBomb();
}
// 毎コマ 1 回（updatePlayer の頭から。ヒットストップ・ポーズの間は進まない）: 時計と、薬の案内のひとこと
function partyTick() {
  if (riderCd > 0) riderCd--;
  if (riderSwapT > 0) riderSwapT--;
  const want = player.alive && partyPinch() && G.pl.potions > 0;
  if (want && !partyPleaOn) partyPleaWait = true;
  if (!want) partyPleaWait = false;
  partyPleaOn = want;
  if (partyPleaWait && speechCd <= 0 && !speech) { partyPleaWait = false; sayAs('tamarin', 'くすり、つかって！', 70); }
}
// 切りかえ（Q・E）。無敵は付けない
function partySwitch() {
  const p = G.pl, to = partyOther(p.who);
  if (p.chars[to].down) { RB.snd('deny'); return; }
  if (riderCd > 0) return;
  p.who = to; riderCd = 30; riderSwapT = 12;
  RB.snd('switch');
  ringFx(player.x, player.y, 10, RIDER_COL[to]);
  if (to === 'kurenai') sayAs('kurenai', 'あたしの番！', 50); else sayAs('aoi', '私が撃つね', 50);
}
// 回復薬（1・R）。中身は本編の useItems と同じ: 前の子 +60%、相棒が倒れていれば 50% で起きる
function partyPotion() {
  const p = G.pl, c = partyFront(), ow = partyOther(p.who), o = p.chars[ow];
  if (p.potions <= 0 || (c.hp >= c.max && !o.down)) { RB.snd('deny'); return; }
  p.potions--; RB.snd('potion');
  const woke = o.down;
  if (woke) { o.down = false; o.hp = Math.round(o.max * 0.5); }
  c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.6));
  ringFx(player.x, player.y, 10, "#9dffb0");
  spark(player.x - 8, player.y - 6, "#9dffb0", 8, 1.1);
  popup(player.x, player.y - 10, "HP+", "#9dffb0");
  player.reliefT = 26; player.dizzyT = 0;
  if (woke) sayAs('tamarin', ow === 'kurenai' ? 'くれない！' : 'あおい！', 60, true);
  else if (p.who === 'kurenai') sayAs('kurenai', 'へへっ、復活！', 60);
  else sayAs('aoi', 'ありがとう。', 60);
}
// 結晶（2・T）: 数は本編と合わせる（SP +50）。ここでは交錯ゲージ +12
function partyCrystal() {
  const p = G.pl, c = partyFront();
  if (!(p.crystals > 0) || crossFull()) { RB.snd('deny'); return; }
  p.crystals--; c.sp = Math.min(c.maxsp, c.sp + 50);
  crossAdd(12);
  RB.snd('pickup');
  ringFx(player.x, player.y, 10, "#7af3ff");
  popup(player.x, player.y - 10, "+", "#7af3ff");
}
// 経験値（B の killEnemy・C のボス撃破から）。レベルが上がると、本編の決まりで HP が少し戻る
function partyExp(n) {
  const p = G.pl;
  if (!p || !RB.GX || !RB.GX.gainExp) return;
  const lv0 = p.lv;
  RB.GX.gainExp(n);
  G.toast = null;      // 本編の「LEVEL UP!」の知らせは、ここでは時計が進まず次のステージに残るので消す（F が HUD の層に出す）
  p.joyT = 0; p.joyAll = false;
  p.chars.kurenai.hp = Math.round(p.chars.kurenai.hp); p.chars.aoi.hp = Math.round(p.chars.aoi.hp);
  if (p.lv > lv0 && player.alive) { ringFx(player.x, player.y, 14, "#ffe04a"); player.happyT = Math.max(player.happyT, 50); emote("star", 56); }
}
// 回復（B の H アイテムから。ratio = 0.35）。前の子（満タンなら、立っている後ろの子）を max * ratio 戻す。戻せたら true。倒れた子は起きない
function partyHeal(ratio) {
  if (!G.pl) return false;
  const c = partyFront(), o = partyBack();
  const t = c.hp < c.max ? c : (!o.down && o.hp < o.max) ? o : null;
  if (!t) return false;
  t.hp = Math.min(t.max, Math.round(t.hp + Math.ceil(t.max * ratio)));
  return true;
}
// 交錯ゲージ（0〜200）に足す（B: 撃破・かすり・B アイテム・連鎖 / C: 得点の節目）。交錯で倒している最中は足さない
function crossAdd(n) { if (!crossMute) crossGauge = Math.min(200, crossGauge + n); }
// ゲージが 200（2 本とも満タン）か
function crossFull() { return crossGauge >= 200; }
// 交錯を撃てるか（ゲージ 100 以上、かつ二人とも立っている）。F が「[F] 紅蒼交錯！」の点滅に使う
function crossReady() { return crossGauge >= 100 && (CROSS_SOLO || partyBoth()); }
// ゲージの値 0〜200（F: ゲージの絵 / C: クリアボーナス）
function crossBars() { return crossGauge; }
function partyBoth() { return !!G.pl && !G.pl.chars.kurenai.down && !G.pl.chars.aoi.down; }
// 弱っているか（D: H の出やすさ）: 前の子の HP が 60% 未満か、相棒が倒れている
function partyHurt() { if (!G.pl) return false; const c = partyFront(); return c.hp < c.max * 0.6 || partyBack().down; }
// ピンチか（F: 画面のふちの赤い脈・薬の案内 / A: 竜の赤い点滅と冷や汗）: 前の子が 25% 以下か、相棒が倒れている
function partyPinch() { if (!G.pl) return false; const c = partyFront(); return c.hp <= c.max * 0.25 || partyBack().down; }
// 軌跡 trail（[0] が頭）を dist ドットたどった点。軌跡が足りないときは、いちばん古い点から、まっすぐ左へ足りない分。空なら自機の頭から左
function trailAt(trail, dist) {
  if (!trail.length) return { x: player.x - dist, y: player.y };
  let cx = trail[0].x, cy = trail[0].y, left = dist;
  for (let k = 1; k < trail.length; k++) {
    const q = trail[k], d = Math.hypot(q.x - cx, q.y - cy);
    if (d >= left) { const t = d > 0 ? left / d : 0; return { x: cx + (q.x - cx) * t, y: cy + (q.y - cy) * t }; }
    left -= d; cx = q.x; cy = q.y;
  }
  return { x: cx - left, y: cy };
}
// 席の位置（絵の下のまん中）。k = 0 前・1 後ろ。浮き沈み（drawPlayer の yOff）は入っていない
function riderPos(k) {
  const q = trailAt(player.trail, k ? 15 : 8);
  return { x: q.x, y: q.y - (k ? 2 : 3) };
}
// 吹き出しの根もと（ドット）。出せないとき null。たまりん = 頭の上、紅・蒼 = その子の席の上、咲 = D の helperAnchor()
function speechAnchor(who) {
  if (who === 'saki') return helperAnchor();
  if (!player.alive) return null;
  if (who === 'kurenai' || who === 'aoi') {
    if (!G.pl) return null;
    const q = riderPos(G.pl.who === who ? 0 : 1);
    return { x: q.x, y: q.y - 12 };
  }
  return { x: player.x + 2, y: player.y - 8 };
}
// ==== stg/54_helper.js ====
// お助け: 咲とマンタとイルカ（元の桜島フェリー。元の 2944〜3013 行。持ち主: D）: updateFerry / drawFerry / helperAnchor
//   変数 ferry・ferryTimer と関数の名前は元のまま（ほかの断片が使う）。nearestEnemyTo は 56_items.js にある
//   来る時機・動き・援護の弾（45 コマごと・速さ 2.6・威力 2）・アイテムの割合は元のまま。
//   変えた所: 絵（マンタに座った咲 ＋ イルカ 2 頭）、アイテムはイルカが打ち上げる、名札と声援は消してひとこと（sayAs）に、音
//   当たり判定は無い
// 来たときの合図: 汽笛 → イルカの声（高い音 2 つ）
sfx.ferryHorn = function () { tone(1500, 0.1, "sine", 0.06, 900); tone(2100, 0.16, "sine", 0.045, -500); };
function updateFerry() {
  if (!ferry) {
    ferryTimer--;
    if (ferryTimer <= 0) {
      // hopT = イルカがはねている残りコマ、waveT = 咲が手をふっている残りコマ、said = この回の「イルカさん、今です！」を言ったか
      ferry = { x: W + 24, y: 150, t: 0, fireT: 0, itemT: 120, hopT: 0, waveT: 0, said: false };
      sfx.ferryHorn();
    }
    return;
  }
  const f = ferry;
  f.t++;
  f.x -= 0.35;
  f.y = 150 + Math.sin(f.t * 0.04) * 1.2;
  if (f.hopT > 0) f.hopT--;
  if (f.waveT > 0) f.waveT--;
  if (f.x < -30) {
    ferry = null;
    ferryTimer = 1500 + Math.floor(rand(0, 900)); // 次に来るのは 25〜40 秒後
    return;
  }
  // ひとこと（設計書 A.8）: 来たコマに たまりん、画面に入ったころ（x = 305）に咲
  if (f.t === 1) sayAs("tamarin", "さきだ！", 60, true);
  if (f.t === 110) sayAs("saki", "まかせてください！", 110, true);
  // 援護: マンタの水鉄砲。最も近い敵 (またはボス) を狙う
  f.fireT++;
  if (f.fireT >= 45 && f.x > 10 && f.x < W - 5) {
    const tgt = nearestEnemyTo(f.x, f.y - 8);
    if (tgt) {
      f.fireT = 0;
      const a = Math.atan2(tgt.y - (f.y - 8), tgt.x - f.x);
      pBullets.push({
        x: f.x, y: f.y - 8, vx: Math.cos(a) * 2.6, vy: Math.sin(a) * 2.6,
        r: 1.8, dmg: 2, pierce: 0, hitSet: null, opt: false, ferry: true,
      });
      spark(f.x, f.y - 9, "#9fe8ff", 3, 0.8);
      sfx.splash();
    }
  }
  // アイテム: 前を泳ぐイルカが、鼻先で打ち上げる (放物線は元のまま)
  f.itemT--;
  if (f.itemT <= 0 && f.x > 20 && f.x < W - 10) {
    f.itemT = 240;
    const r2 = rng(); // [REBELL] Math.random() → rng()
    let type;
    const hChance = partyHurt() ? 0.25 : 0.08; // 回復はまれ (二人が弱っていると少し出やすい)
    if (r2 < hChance) type = "H";
    else {
      const r3 = (r2 - hChance) / (1 - hChance);
      type = r3 < 0.55 ? "G" : r3 < 0.9 ? "P" : "B";
    }
    items.push({ x: f.x - 16, y: f.y + 2, type, t: 0, vx: 0.3, vy: -1.9, thrown: true, kind: type === "G" ? pickMeibutsu() : 0 });
    spark(f.x - 16, f.y + 1, "#7cffb0", 4, 0.7);
    spark(f.x - 16, f.y + 3, "#cfe0f8", 3, 0.7);
    sfx.item();
    f.hopT = 20; f.waveT = 30;
    // [直し] 出せたときだけ said を立てる。1 個めは「まかせてください！」（force・そのあと 170f は force なしのひとことが出ない）の間に投げるので、
    //   出せなければ、次のアイテム（240f あと）で言う（60_enemies.js の enHint と同じやり方）
    if (!f.said) { const before = speech; sayAs("saki", "イルカさん、今です！", 90); if (speech !== before) f.said = true; }
  }
}
function drawFerry() {
  if (!ferry) return;
  const f = ferry;
  const fr = Math.floor(frameCount / 8) % 2;
  // イルカ 2 頭（前と後ろ。8 コマごとに 0/1 を入れかえ、後ろは逆の位相）。前のイルカは、アイテムを打ち上げるとき 20 コマはねる
  const hop = f.hopT > 0 ? Math.sin((20 - f.hopT) / 20 * Math.PI) * 7 : 0;
  blit(f.hopT > 0 ? (f.hopT > 10 ? SPR.dolphin0 : SPR.dolphin1) : (fr ? SPR.dolphin1 : SPR.dolphin0), f.x - 16, f.y + 2 - hop - (fr ? 0 : 1));
  blit(fr ? SPR.dolphin0 : SPR.dolphin1, f.x + 15, f.y + 3 - (fr ? 1 : 0));
  // マンタ（12 コマごとに、ひれの先が上下）と、その背の咲
  blit(Math.floor(frameCount / 12) % 2 ? SPR.manta1 : SPR.manta0, f.x, f.y);
  const wave = (f.t >= 110 && f.t < 220) || f.waveT > 0;
  blit(wave && Math.floor(frameCount / 8) % 2 ? SPR.sakiR1 : SPR.sakiR0, f.x - 1, f.y - 8);
  // 波しぶき
  ctx.fillStyle = "#8a9ac8";
  if (Math.floor(frameCount / 6) % 2 === 0) ctx.fillRect(rnd(f.x) - 18, rnd(f.y) + 5, 2, 1);
  else ctx.fillRect(rnd(f.x) + 16, rnd(f.y) + 5, 2, 1);
}

// お助けの頭の上の点（担当の間の約束。A の speechAnchor と F が使う）。いないとき・画面の外（来たコマは x 344）のとき null
function helperAnchor() { return ferry && ferry.x <= 312 ? { x: ferry.x - 1, y: ferry.y - 14 } : null; }
// 確認用: お助けの中身を数で読む口（RB.Shooter.debug.helper()。読むだけ）
DEBUG.helper = function () { return { timer: ferryTimer, anchor: helperAnchor(), ferry: ferry ? { x: ferry.x, y: ferry.y, t: ferry.t, itemT: ferry.itemT, hopT: ferry.hopT, waveT: ferry.waveT, said: ferry.said } : null }; };
// ==== stg/56_items.js ====
// アイテム（元の 2932〜2943・3015〜3119 行。55_ferry_items.js から。持ち主: B）: nearestEnemyTo、dropItem、updateItems（P・B・H・名物 G）、drawItems
function nearestEnemyTo(x, y) {
  let best = null, bd = Infinity;
  for (const e of enemies) {
    const d = dist2(e.x, e.y, x, y);
    if (d < bd) { bd = d; best = e; }
  }
  if (boss && !boss.dying && !boss.entering && !boss.leaving) {
    const d = dist2(boss.x, boss.y, x, y);
    if (d < bd) { bd = d; best = boss; }
  }
  return best;
}
/* ---------------- アイテム ---------------- */
function dropItem(x, y, type) {
  // 得点アイテム (G) は鹿児島名物のどれかになる
  items.push({ x, y, type, t: rand(0, 60), vx: -0.37, kind: type === "G" ? pickMeibutsu() : 0 });
}
function updateItems() {
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    it.t++;
    if (player.alive && dist2(it.x, it.y, player.x, player.y) < 36 * 36) {
      const a = Math.atan2(player.y - it.y, player.x - it.x);
      it.x += Math.cos(a) * 2.0;
      it.y += Math.sin(a) * 2.0;
      player.sparkleT = 8; // アイテムが近づくと目がキラキラ
    } else if (it.thrown) {
      // フェリーからの投擲: 放物線で上がり、頂点を過ぎたら漂いに移行
      it.vy += 0.04;
      it.x += it.vx;
      it.y += it.vy;
      if (it.vy >= 0.2) { it.thrown = false; it.vx = -0.37; }
    } else {
      it.x += it.vx;
      it.y += Math.sin(it.t * 0.06) * 0.17;
    }
    if (it.x < -10) { items.splice(i, 1); continue; }
    if (player.alive && hit(it.x, it.y, 5, player.x, player.y, 3)) {
      if (it.type === "P") {
        if (power < 4) {
          power++;
          // [直し] 「PMAX!」は 2 倍の字で幅 40 ドットあり、自機の真上に出すと竜と二人が隠れた。自機の下（画面の下のはしに近いときは上）へ出して、自機から離れるほうへ流す
          if (power >= 4) { const up = player.y > 150; popups.push({ x: player.x, y: player.y + (up ? -30 : 9), str: "PMAX!", color: "#ff9ab8", t: 42, vy: up ? 0.25 : -0.25 }); }
          else popup(player.x, player.y - 8, "P+", "#ff9ab8");
          if (power >= 4) { say(SATSUMA.good, 70, true); emote("star", 56); } // 「よかど!」
          else emote("note", 44);
        } else { addScore(1000); popup(player.x, player.y - 8, "+1000", "#ff9ab8"); }
      } else if (it.type === "B") {
        // [喜入] ボムの数 → 交錯ゲージ +50（2 本とも満タンなら、元どおり +2000 点）
        if (crossFull()) { addScore(2000); popup(player.x, player.y - 8, "+2000", "#7ce88f"); }
        else { crossAdd(50); popup(player.x, player.y - 8, "B+", "#7ce88f"); }
        emote("star", 44);
      } else if (it.type === "H") {
        // [喜入] ハート 1 つ → 前の子（満タンなら後ろの子）の HP を 35% 戻す。二人とも満タンなら、元どおり +2000 点
        if (partyHeal(0.35)) {
          popup(player.x, player.y - 8, "HP+", "#ff8aa0");
          ringFx(player.x, player.y, 10, "#ff8aa0");
          player.reliefT = 26; // うるうる → にぱっ
          player.dizzyT = 0;
        } else {
          addScore(2000);
          popup(player.x, player.y - 8, "+2000", "#ff8aa0");
        }
        emote("heart", 56);
      } else {
        // 鹿児島名物をぱくっ (もぐもぐ)
        const k = it.kind || 0, m = MEIBUTSU[k];
        addScore(m.pts);
        player.munchT = 32;
        if (meibutsuGot[k]++ === 0) {
          // はじめて食べた名物は名前が出る
          popupLabel(player.x, player.y + 9, m.name, "#ffe8a0");
          if (meibutsuGot.every(n => n > 0)) {
            // 全6種類を食べたら名物コンプリート!
            addScore(10000);
            popupLabel(player.x, player.y + 9, "名物コンプリート! +10000", "#7cffb0");
            ringFx(player.x, player.y, 16, "#ffe23c");
            sfx.extend();
            say(SATSUMA.yum, 84, true);
            emote("star", 60);
          } else if (k >= 4) {
            say(SATSUMA.yum, 64); // 黒豚としろくまは格別「うんまか!」
          }
        }
      }
      spark(it.x, it.y, "#ffe080", 5, 1);
      player.happyT = 40; // アイテムでにっこり
      sfx.item();
      items.splice(i, 1);
    }
  }
}
function drawItems() {
  for (const it of items) {
    // 画面外に消えそうなアイテムは点滅で警告
    if (it.x < 26 && Math.floor(it.t / 4) % 2 === 0) continue;
    const bob = rnd(Math.sin(it.t * 0.1) * 1.5);
    if (it.type === "P") blit(SPR.itemP, it.x, it.y + bob);
    else if (it.type === "B") blit(SPR.itemB, it.x, it.y + bob);
    else if (it.type === "H") {
      // 赤いハート (定期的にきらめいて目立つ)
      blit(SPR.itemH, it.x, it.y + bob);
      if (it.t % 30 < 6) {
        ctx.globalCompositeOperation = "lighter";
        blit(SPR.itemH, it.x, it.y + bob);
        ctx.globalCompositeOperation = "source-over";
      }
    }
    else {
      // 鹿児島名物 (しろくまはきらっと光って珍しさを主張)
      const m = MEIBUTSU[it.kind || 0];
      blit(m.spr, it.x, it.y + bob);
      if (it.kind === 5 && it.t % 24 < 5) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(rnd(it.x) + 3, rnd(it.y) + bob - 5, 1, 3);
        ctx.fillRect(rnd(it.x) + 2, rnd(it.y) + bob - 4, 3, 1);
      }
    }
  }
}
// ==== stg/60_enemies.js ====
// 敵（元の 3121〜3595 行。持ち主: B）: 動き・弾・当たり・得点は元のまま。名前と絵だけ帝国の機械に（type の名前は元のまま。対応は下の表）
//   grunt 哨戒ドローン / wavy 旋回ドローン / lantern 浮遊機雷 / charger 突撃ミサイル / heavy 帝国の飛行船 / jet 追尾機 / kclone 僚機ドローン / kibi 水中ドローン
//   buta ドラム缶機雷 / rocket 対空ミサイル / funseki 桜島の噴石（元のまま）/ kasa 落下傘機兵 / tsuru 滑空爆雷機 / kiriko 砲台ビット / daikon 輸送コンテナ機 / komikan 自爆子機
// spawnEnemy（16 種）、出かたの演出（kibiSchool / rocketAt / eruptWave / kasaDrop）、出現予告 marks、
//   killEnemy、updateEnemies、drawEnemySpr / drawEnemies。敵の種類を足すときは spawnEnemy・updateEnemies・drawEnemySpr の 3 か所
/* ---------------- 敵 ---------------- */
function spawnEnemy(type, x, y, opt) {
  opt = opt || {};
  const e = {
    type, x, y, t: 0, fireT: 0, hitT: 0,
    baseY: y, phase: rand(0, TAU),
    drop: opt.drop || null,
  };
  switch (type) {
    case "grunt":   e.hp = 6;  e.r = 4; e.score = 200; e.vx = -0.87; e.vy = 0; break;
    case "wavy":    e.hp = 12; e.r = 4; e.score = 300; e.vx = -0.73; e.vy = 0; break;
    case "lantern": e.hp = 30; e.r = 5; e.score = 600; e.vx = -0.33; e.vy = 0; break;
    case "charger": e.hp = 5;  e.r = 3.5; e.score = 150; e.vx = -2.5; e.vy = 0; break;
    case "heavy":   e.hp = 220; e.r = 8; e.score = 2000; e.vx = -0.6; e.vy = 0; e.stopX = opt.stopX || 240; break;
    case "jet":     e.hp = 8;  e.r = 4; e.score = 400; e.vx = -1.6; e.vy = 0; e.spd = 1.6; e.ang = Math.PI; break;
    case "kclone":  e.hp = opt.hp || 60; e.r = 6; e.score = 800; e.vx = 0; e.vy = 0; e.homeX = 238; break;
    // --- 鹿児島ゆかりの敵 ---
    case "kibi":    e.hp = 2;  e.r = 3; e.score = 120; e.vx = opt.vx || -0.9; e.vy = opt.vy || -2.8; break;
    case "buta":    e.hp = 20; e.r = 5; e.score = 500; e.vx = -0.62; e.vy = 0; e.floorY = 147; break;
    case "rocket":  e.hp = 16; e.r = 4; e.score = 600; e.vx = 0; e.vy = -0.35; e.apex = opt.apex || 40; break;
    case "funseki": e.hp = 6;  e.r = 4; e.score = 250; e.vx = rand(-0.55, 0.1); e.vy = 0.45; e.seaY = 152 + rand(0, 16); break;
    case "kasa":    e.hp = 24; e.r = 5; e.score = 600; e.vx = -0.3; e.vy = 0; e.restY = opt.restY || 70; e.landT = 0; break;
    case "tsuru":   e.hp = 10; e.r = 4; e.score = 450; e.vx = -1.0; e.vy = 0; e.dip = opt.dip || 42; break;
    case "kiriko":  e.hp = 44; e.r = 6; e.score = 900; e.vx = -0.5; e.vy = 0; e.blue = !!opt.blue; e.stopX = opt.stopX || 248; e.rot = rand(0, TAU); e.burst = 0; e.holdT = 0; break;
    case "daikon":  e.hp = 70; e.r = 7; e.score = 1200; e.vx = -0.36; e.vy = 0; break;
    case "komikan": e.hp = 4;  e.r = 3; e.score = 150; e.vx = opt.vx || 0; e.vy = opt.vy || 0; e.ang = Math.PI; e.spd = 0; break;
  }
  enemies.push(e);
  return e;
}
// 水しぶき (きびなご・黒豚・噴石の着水)
function splashFx(x, y, n) {
  if (particles.length > 380) return;
  for (let k = 0; k < n; k++) {
    particles.push({ type: "spark", x: x + rand(-2, 2), y, vx: rand(-0.7, 0.7), vy: -rand(0.4, 1.3), life: rand(8, 16), max: 16, c: "#cfe0f8" });
  }
}
/* --- 鹿児島の敵の出現演出 --- */
// きびなごの群れ: 水面がざわついたあと、次々に海から跳ねる
function kibiSchool(x0, n) {
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 13 + rand(-4, 4);
    setTimeoutFrames(1 + i * 9, () => marks.push({ kind: "ripple", x, y: 158, t: 42, max: 42 }));
    setTimeoutFrames(43 + i * 9, () => {
      spawnEnemy("kibi", x, 158, { vx: -rand(0.7, 1.1), vy: -rand(2.5, 3.1) });
      splashFx(x, 158, 4);
      if (i % 3 === 0) sfx.splash();
    });
  }
}
// 種子島ロケット: 約1秒の発射警告のあと、海岸から真上へ打ち上がる
function rocketAt(x, apex) {
  x = clamp(rnd(x), 30, W - 20);
  marks.push({ kind: "launch", x, t: 62, max: 62 });
  sfx.alarm();
  setTimeoutFrames(62, () => { spawnEnemy("rocket", x, H + 8, { apex }); sfx.rocket(); });
}
// 桜島が噴火して、噴石が降ってくる
function eruptWave(n) {
  startEruption(true);
  for (let i = 0; i < n; i++) {
    setTimeoutFrames(80 + i * 24, () => spawnEnemy("funseki", rand(60, 305), -8));
  }
}
// 降る灰のなかを、灰よけ傘がふわふわ降りてくる
function kasaDrop(n) {
  for (let i = 0; i < n; i++) {
    setTimeoutFrames(1 + i * 40, () => spawnEnemy("kasa", 215 + rand(0, 85), -10, { restY: 38 + (i % 3) * 44 + rand(-6, 6) }));
  }
}
function updateMarks() {
  for (let i = marks.length - 1; i >= 0; i--) {
    if (--marks[i].t <= 0) marks.splice(i, 1);
  }
}
function drawMarks() {
  for (const m of marks) {
    const x = rnd(m.x);
    if (m.kind === "ripple") {
      // きびなごが跳ねる直前の、水面のざわめき
      const k = (m.max - m.t) >> 3;
      ctx.fillStyle = m.t % 6 < 3 ? "#ffffff" : "#9ac0e8";
      ctx.fillRect(x - 3 - k, m.y, 2, 1);
      ctx.fillRect(x + 2 + k, m.y, 2, 1);
      ctx.fillRect(x - 1, m.y - 1 - (k & 1), 2, 1);
    } else if (m.t % 10 < 6) {
      // ロケット発射警告: 画面下の▲と、打ち上げコースの点線
      ctx.fillStyle = "#ff5a3c";
      ctx.fillRect(x, H - 12, 1, 1);
      ctx.fillRect(x - 1, H - 11, 3, 1);
      ctx.fillRect(x - 2, H - 10, 5, 1);
      ctx.fillRect(x - 3, H - 9, 7, 1);
      ctx.fillStyle = "rgba(255,110,70,0.55)";
      for (let y = 16; y < H - 16; y += 6) ctx.fillRect(x, y, 1, 2);
    }
  }
  // 上昇中のロケット: これから通るコースと、弾ける位置の目印
  for (const e of enemies) {
    if (e.type !== "rocket") continue;
    const x = rnd(e.x);
    ctx.fillStyle = "rgba(255,110,70,0.4)";
    for (let y = e.apex + 4; y < e.y - 10; y += 6) ctx.fillRect(x, y, 1, 2);
    if (frameCount % 8 < 5) {
      ctx.fillStyle = "#ffd23c";
      ctx.fillRect(x - 2, e.apex, 5, 1);
      ctx.fillRect(x, e.apex - 2, 1, 5);
    }
  }
}
// [喜入] 切りかえのヒントのひとこと（1 回ずつ。force なしなので、ほかのひとことの直後は出ない → 出るまで次の機会を待つ）
//   A: かたい敵（飛行船・浮遊機雷）が画面に入ったとき、紅が前なら、蒼「かたいのは、私が。」
//   K: 突撃ミサイルの群れ（18.5 秒の回）のとき、蒼が前なら、紅「まとめて、あたしが！」
//   はじめから遊ぶたびに戻す（台本の最初の出来事 enHintReset）。中ボスの後からの再開では戻さない（もう聞いたひとことをくり返さない）
let enHintA = false, enHintK = false;
function enHintReset() { enHintA = false; enHintK = false; }
function enHint(k) {
  const who = G.pl ? G.pl.who : "kurenai", before = speech;
  if (k === "A" && who === "kurenai") { sayAs("aoi", "かたいのは、私が。", 70); if (speech !== before) enHintA = true; }
  if (k === "K" && who === "aoi") { sayAs("kurenai", "まとめて、あたしが！", 70); if (speech !== before) enHintK = true; }
}
function killEnemy(e, idx) {
  chain++;
  chainT = CHAIN_WINDOW;
  if (chain > maxChain) maxChain = chain;
  // チェイン10刻みのお祝い
  if (chain % 10 === 0) {
    popup(e.x, e.y - 10, "x" + chain + "!", "#ffe23c");
    ringFx(e.x, e.y, 18, "#ffe23c");
    freezeT = Math.max(freezeT, 2);
    player.happyT = 50; // チェイン節目でにっこり
    say(SATSUMA.wow, 60); // 「わっぜ!」(すごい!)
    sfx.extend();
    crossAdd(3); // [喜入] 連鎖の節目で交錯ゲージ
  }
  // [喜入] 交錯ゲージ（かたい敵は多め）と経験値。交錯で倒している間は、A の crossAdd が足さない
  crossAdd(e.score >= 900 ? 3 : 0.8);
  partyExp(e.score <= 250 ? 1 : e.score <= 600 ? 2 : e.score <= 1200 ? 4 : 8);
  const mult = chainMult();
  const pts = e.score * mult;
  addScore(pts);
  killCount++;
  popup(e.x, e.y - 4, "+" + pts, mult >= 4 ? "#ffd23c" : "#ffffff");
  // チェインが乗るほど爆発が派手になる
  explosion(e.x, e.y, e.r / 4.7 + (mult >= 4 ? 0.9 : 0));
  ringFx(e.x, e.y, 7 + mult * 2, mult >= 4 ? "#ffd23c" : "#ffffff");
  if (mult >= 6) shake = Math.max(shake, 1.5); // 高チェインは画面が唸る
  const big = e.type === "daikon" || e.type === "kiriko";
  const canceled = cancelBulletsAround(e.x, e.y, e.type === "heavy" ? 40 : big ? 30 : 22, mult);
  if (canceled >= 6) popup(e.x, e.y + 7, "+" + canceled * 10 * mult, "#58d8ff"); // 大量弾消しの報酬表示
  if (e.type === "heavy") freezeT = Math.max(freezeT, 2);
  sfx[e.r >= 8 ? "bigDie" : "enemyDie"]();
  sfx.chain(chain);
  const small = e.type === "kibi" || e.type === "komikan" || e.type === "funseki"; // 群れる小物は落とし物控えめ
  if (e.drop) {
    dropItem(e.x, e.y, e.drop);
  } else if (killCount % 9 === 0) {
    dropItem(e.x, e.y, "P");
  } else if (rng() < (small ? 0.25 : 0.55)) { // [REBELL] Math.random() → rng()
    dropItem(e.x, e.y, "G");
  }
  if (e.type === "kiriko") {
    // 切子が砕けて、名物がざくざくこぼれる
    for (let k = 0; k < 3; k++) dropItem(e.x + rand(-9, 9), e.y + rand(-9, 9), "G");
    spark(e.x, e.y, e.blue ? "#9ac0ff" : "#ff9ab0", 14, 1.8);
    sfx.glass();
  } else if (e.type === "daikon") {
    // 大根が割れて、桜島小みかんが3つ ぽぽぽんっ と飛び出す
    for (const k of [-1, 0, 1]) {
      spawnEnemy("komikan", e.x - 2, e.y + k * 5, { vx: -0.9 + Math.abs(k) * 0.5, vy: k * 1.5 });
    }
    sfx.pop();
  }
  enemies.splice(idx, 1);
}
function updateEnemies() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.t++;
    if (e.hitT > 0) e.hitT--;
    if (!enHintA && (e.type === "heavy" || e.type === "lantern") && e.x < W - 8) enHint("A");
    // 新しい敵の射撃条件: 画面に入ってから撃つ / 自機のすぐそばでは不意打ちしない
    const canFire = player.alive && e.x < W - 8 && e.x > player.x + 32;
    if (e.fled) {
      // ボスの登場で退散中: 撃たずに画面外へ逃げていく
      if (e.type === "kasa") e.y -= 1.5;
      else { e.x += 1.7; e.y += Math.sin(e.t * 0.3) * 0.6; }
      if (e.x > W + 30 || e.y < -20) { enemies.splice(i, 1); continue; }
      if (player.alive && player.inv <= 0 && hit(e.x, e.y, e.r * 0.8, player.x, player.y, player.r)) killPlayer('body');
      continue;
    }
    switch (e.type) {
      case "kibi":
        // きびなご: 海面から弧を描いて跳ね、また海へ帰る (弾は撃たない)
        e.x += e.vx; e.y += e.vy; e.vy += 0.045;
        if (e.vy > 0 && e.y > 158) {
          splashFx(e.x, 158, 3);
          enemies.splice(i, 1);
          continue;
        }
        break;
      case "buta":
        // 黒豚だるま: 海面を水切りのようにぽよんぽよん跳ね、着水のたびに3方向弾
        e.x += e.vx; e.vy += 0.062; e.y += e.vy;
        if (e.y >= e.floorY && e.vy > 0) {
          e.y = e.floorY;
          e.vy = -(3.0 + rand(0, 0.5));
          splashFx(e.x, e.floorY + 5, 4);
          if (canFire && e.t > 20) {
            nWay(e.x - 5, e.y - 2, 3, 0.5, 1.15, { c: "#ff7aa8", core: "#ffe4f0" });
            sfx.oink();
          }
        }
        break;
      case "rocket":
        // 種子島ロケット: ゆっくり離昇して加速。頂点で花火のように弾ける (撃ち落とせば不発)
        e.vy = Math.max(-1.5, e.vy - 0.012);
        e.y += e.vy;
        if (e.t % 2 === 0 && particles.length < 380) {
          particles.push({
            type: "spark", x: e.x + rand(-1, 1), y: e.y + 9, vx: rand(-0.2, 0.2), vy: rand(0.6, 1.2),
            life: rand(8, 16), max: 16, c: rng() < 0.5 ? "#ffd23c" : "#ff7a20", // [REBELL] Math.random() → rng()
          });
        }
        if (e.y <= e.apex) {
          ring(e.x, e.y, 12, 1.05, { c: "#ff9a2a", core: EB_ORANGE_CORE }, rand(0, TAU));
          explosion(e.x, e.y, 1.6);
          ringFx(e.x, e.y, 12, "#ffd23c");
          sfx.enemyDie();
          enemies.splice(i, 1);
          continue;
        }
        break;
      case "funseki":
        // 噴石: 重力で加速しながら降ってくる。海に落ちると じゅっ と消える
        e.vy = Math.min(1.7, e.vy + 0.018);
        e.x += e.vx; e.y += e.vy;
        if (e.t % 4 === 0 && particles.length < 380) {
          particles.push({
            type: "spark", x: e.x, y: e.y - 4, vx: rand(-0.1, 0.1), vy: -0.2,
            life: rand(8, 16), max: 16, c: rng() < 0.4 ? "#ff7a20" : "#6a5a62", // [REBELL] Math.random() → rng()
          });
        }
        if (e.y > e.seaY) {
          splashFx(e.x, e.seaY, 5);
          sfx.splash();
          enemies.splice(i, 1);
          continue;
        }
        break;
      case "kasa":
        // 灰よけ傘: ふわふわ降りてきて、左向きの扇弾をぱらりと撃ち、やがて空へ帰る
        if (!e.landT) {
          e.y += 0.55;
          e.x += Math.sin(e.t * 0.06) * 0.35 - 0.12;
          if (e.y >= e.restY) e.landT = e.t;
        } else if (e.t - e.landT < 430) {
          const lt = e.t - e.landT;
          e.x += e.vx;
          e.y = e.restY + Math.sin(lt * 0.03) * 6;
          if (canFire && lt % 110 === 40) {
            nWay(e.x - 5, e.y + 1, 5, 0.9, 0.95, { c: "#f05890", core: "#ffe4f0" }, Math.PI);
          }
        } else {
          e.y -= 1.1;
        }
        break;
      case "tsuru":
        // 出水のツル: 浅いU字で滑空し、ゆっくり加速する置き弾を3つ残していく
        e.x += e.vx;
        e.y = e.baseY + Math.sin(Math.min(e.t, 150) / 150 * Math.PI) * e.dip;
        if (canFire && e.t >= 60 && e.t <= 100 && e.t % 20 === 0) {
          eBullet(e.x - 6, e.y, Math.PI, 0.35, { c: "#7ac8ff", core: "#ffffff", accel: 0.007 });
        }
        break;
      case "kiriko":
        // 薩摩切子: 定位置でゆらめき、カット模様のような幾何学弾を撃つ
        if (e.x > e.stopX && e.t < 620) {
          e.x += e.vx;
        } else if (e.t < 620) {
          e.holdT++;
          e.y = e.baseY + Math.sin(e.holdT * 0.025) * 15;
          e.fireT++;
          if (e.blue) {
            // 藍: 速さの違う8方向リングを重ねた格子模様
            if (canFire && e.fireT >= 100) {
              e.fireT = 0;
              e.rot += 0.2;
              ring(e.x, e.y, 8, 0.95, { c: "#4a8aff", core: "#e0ecff" }, e.rot);
              ring(e.x, e.y, 8, 0.62, { c: "#7ab8ff", core: "#ffffff" }, e.rot + TAU / 16);
              sfx.hitBoss();
            }
          } else {
            // 紅: 少しずつ回る十字を3連射する風車模様
            if (canFire && e.fireT >= 84) { e.fireT = 0; e.burst = 3; }
            if (e.burst > 0 && e.fireT % 9 === 0) {
              e.burst--;
              e.rot += 0.26;
              ring(e.x, e.y, 4, 1.1, { c: "#ff4868", core: "#ffe0e8" }, e.rot);
            }
          }
        } else {
          e.x -= 0.6; // 撃ち尽くしたら去っていく
        }
        break;
      case "daikon":
        // 桜島大根: どっしり進み、葉っぱのように弧を描いて曲がる弾を左右に撃つ
        e.x += e.vx;
        e.y = e.baseY + Math.sin(e.t * 0.02 + e.phase) * 8;
        e.fireT++;
        if (canFire && e.t > 50 && e.fireT >= 100) {
          e.fireT = 0;
          for (const side of [-1, 1]) {
            for (let k = 0; k < 3; k++) {
              eBullet(e.x - 6, e.y, Math.PI + side * (0.25 + k * 0.3), 0.95,
                { c: "#6ad84a", core: "#f0ffe0", spin: -side * 0.0035 });
            }
          }
        }
        break;
      case "komikan":
        // 桜島小みかん: ぽんっ と飛び出し、ひと呼吸おいて自機めがけて突進
        if (e.t < 28) {
          e.x += e.vx; e.y += e.vy;
          e.vx *= 0.93; e.vy *= 0.93;
          if (e.t === 27) e.ang = player.alive ? aimAng(e.x, e.y) : Math.PI;
        } else {
          e.spd = Math.min(2.3, e.spd + 0.09);
          e.x += Math.cos(e.ang) * e.spd;
          e.y += Math.sin(e.ang) * e.spd;
        }
        break;
      case "grunt":
        e.x += e.vx;
        e.fireT++;
        if (e.t > 30 && e.fireT >= 60 && e.x > 20) {
          e.fireT = rand(-20, 0);
          nWay(e.x, e.y, 3, 0.35, 1.2, { c: "#f05868" });
        }
        break;
      case "wavy":
        e.x += e.vx;
        e.y = e.baseY + Math.sin(e.t * 0.05 + e.phase) * 23;
        e.fireT++;
        if (e.t > 30 && e.fireT >= 82 && e.x > 20) {
          e.fireT = rand(-20, 0);
          nWay(e.x, e.y, 5, 0.9, 1.08, { c: "#ff9a2a", core: EB_ORANGE_CORE });
        }
        break;
      case "lantern":
        e.x += e.vx;
        e.y = e.baseY + Math.sin(e.t * 0.02 + e.phase) * 10;
        e.fireT++;
        if (e.t > 40 && e.fireT >= 100 && e.x > 13) {
          e.fireT = 0;
          ring(e.x, e.y, 22, 0.8, { c: "#ffd23c", core: "#fffbe0" }, e.phase + e.t * 0.01);
          sfx.hitBoss();
        }
        break;
      case "charger":
        e.x += e.vx;
        e.y += e.vy;
        break;
      case "jet":
        // 約3.3秒間は自機をホーミング追跡、その後は直進して離脱
        if (e.t < 200 && player.alive) {
          const ta = Math.atan2(player.y - e.y, player.x - e.x);
          let da = ta - e.ang;
          while (da > Math.PI) da -= TAU;
          while (da < -Math.PI) da += TAU;
          e.ang += clamp(da, -0.035, 0.035);
          e.spd = Math.min(2.0, e.spd + 0.008);
        }
        e.vx = Math.cos(e.ang) * e.spd;
        e.vy = Math.sin(e.ang) * e.spd;
        e.x += e.vx;
        e.y += e.vy;
        // アフターバーナー
        if (e.t % 3 === 0 && particles.length < 380) {
          particles.push({
            type: "spark",
            x: e.x - Math.cos(e.ang) * 6, y: e.y - Math.sin(e.ang) * 6,
            vx: -Math.cos(e.ang) * 0.5, vy: -Math.sin(e.ang) * 0.5,
            life: rand(5, 10), max: 10, c: rng() < 0.5 ? "#ff9a3a" : "#38e0e8", // [REBELL] Math.random() → rng()
          });
        }
        // 追跡中は進行方向へ機銃を撃つ
        e.fireT++;
        if (e.t > 30 && e.t < 180 && e.fireT >= 90) {
          e.fireT = 0;
          eBullet(e.x, e.y, e.ang, 1.9, { c: "#38e0e8", core: "#e0ffff" });
        }
        break;
      case "kclone":
        // 騎士の影分身: 定位置でゆらめきながら狙い撃つ
        e.x += (e.homeX - e.x) * 0.04;
        e.y = e.baseY + Math.sin(e.t * 0.045 + e.phase) * 26;
        e.fireT++;
        if (e.t > 30 && e.fireT >= 80) {
          e.fireT = rand(-15, 0);
          eBullet(e.x - 6, e.y, aimAng(e.x, e.y), 1.25, { c: "#b8a8e8", core: "#f0eaff" });
        }
        break;
      case "heavy":
        // 飛空艇: 後部プロペラの排気煙
        if (e.t % 6 === 0 && particles.length < 380) {
          particles.push({ type: "spark", x: e.x + 10, y: e.y + 2 + rand(-2, 2), vx: 0.5, vy: rand(-0.1, 0.1), life: rand(8, 14), max: 14, c: "#8a92a2" });
        }
        if (e.x > e.stopX) e.x += e.vx;
        else {
          e.y = e.baseY + Math.sin(e.t * 0.03 + e.phase) * 13;
          e.fireT++;
          if (e.fireT >= 55) {
            e.fireT = 0;
            nWay(e.x - 7, e.y, 7, 0.95, 1.1, { c: "#ff5090", core: "#ffe0f0" });
          }
          if (e.t > 480) { e.vx = 0.85; e.x += e.vx; e.stopX = -999; }
        }
        break;
    }
    if (e.x < -27 || e.x > W + 53 || e.y < -33 || e.y > H + 33) {
      enemies.splice(i, 1);
      continue;
    }
    if (player.alive && player.inv <= 0 && hit(e.x, e.y, e.r * 0.8, player.x, player.y, player.r)) {
      killPlayer('body');
    }
  }
}
const drawEnemySpr = {
  grunt: (e, f) => blit(f ? SPR.grunt1 : SPR.grunt0, e.x, e.y),
  wavy: (e, f) => blit(f ? SPR.tengu1 : SPR.tengu0, e.x, e.y),
  lantern: (e, f) => blit(f ? SPR.lantern1 : SPR.lantern0, e.x, e.y),
  charger: (e) => blit(SPR.charger, e.x, e.y),
  heavy: (e) => blit(Math.floor(frameCount / 4) % 2 ? SPR.airship1 : SPR.airship0, e.x, e.y), // プロペラ回転
  jet: (e) => {
    ctx.save();
    ctx.translate(rnd(e.x), rnd(e.y));
    ctx.rotate(e.ang - Math.PI); // スプライトは左向き基準
    ctx.drawImage(SPR.jet, -6, -3);
    ctx.restore();
  },
  // 僚機ドローン（絵は C の SPR.knightClone0/1）。[喜入] 影分身の半透明はやめた（実体のある機械なので）
  kclone: (e) => blit(Math.floor(frameCount / 8) % 2 ? SPR.knightClone1 : SPR.knightClone0, e.x, e.y),
  // --- 鹿児島ゆかりの敵 ---
  kibi: (e) => {
    ctx.save();
    ctx.translate(rnd(e.x), rnd(e.y));
    ctx.rotate(Math.atan2(e.vy, e.vx) - Math.PI); // スプライトは左向き基準
    ctx.drawImage(SPR.kibi, -4, -1);
    ctx.restore();
  },
  buta: (e) => blit(SPR.buta, e.x, e.y + (e.vy > 2.3 ? 1 : 0)),
  rocket: (e) => {
    blit(SPR.rocket, e.x, e.y);
    ctx.fillStyle = frameCount % 4 < 2 ? "#ffd23c" : "#ff7a20"; // 噴射炎
    ctx.fillRect(rnd(e.x) - 1, rnd(e.y) + 7, 3, 2 + frameCount % 3);
  },
  funseki: (e, f) => blit(f ? SPR.funseki1 : SPR.funseki0, e.x, e.y),
  kasa: (e) => blit(SPR.kasa, e.x, e.y),
  tsuru: (e) => blit(Math.floor((frameCount + e.phase * 9) / 7) % 2 ? SPR.tsuru1 : SPR.tsuru0, e.x, e.y),
  kiriko: (e) => {
    blit(e.blue ? SPR.kirikoB : SPR.kirikoR, e.x, e.y);
    // カット面を走るきらめき
    const tw = (frameCount + (e.blue ? 20 : 0)) % 44;
    if (tw < 8) {
      const sx = rnd(e.x) - 3 + (tw >> 1) * 2, sy = rnd(e.y) - 3 + (tw >> 1) * 2;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx - 1, sy, 3, 1);
      ctx.fillRect(sx, sy - 1, 1, 3);
    }
  },
  daikon: (e) => blit(SPR.daikon, e.x, e.y),
  komikan: (e) => blit(SPR.komikan, e.x, e.y),
};
function drawEnemies() {
  const f = Math.floor(frameCount / 8) % 2;
  for (const e of enemies) {
    drawEnemySpr[e.type](e, f);
    // 被弾フラッシュ (加算合成で白く光らせる)
    if (e.hitT > 0) {
      ctx.globalCompositeOperation = "lighter";
      drawEnemySpr[e.type](e, f);
      drawEnemySpr[e.type](e, f);
      ctx.globalCompositeOperation = "source-over";
    }
  }
}
// ==== stg/65_boss.js ====
// ボス 3 体（元の 3597〜3988 行を作りかえた。持ち主: C）: spawnBoss（中ボス = 帝国の機兵長・ボス = 帝国の機械竜と背の機兵）、spawnTrueBoss（暴走 = 第二形態）、
//   bossBodyPoints、bossPhase、updateBoss（撃破 → 次へ / クリア）、drawBoss、drawBossBar、bossWarn（WARNING の前ぶれ）
//   動きの式と攻撃の表は、元の作品のまま（色だけ変えた）。変えたのは、体力・時間切れ・落とす物・名前・絵・暴走の作り（大きくしない・形態は 1 つ）
//   曲の切りかえ（city / midboss / boss）は、ここではなく 90_rebell.js の rebellBgm が boss と omenT を見て行う
/* ---------------- ボス / 中ボス ---------------- */
// 体力と、時間切れまでのコマ数（中ボスは逃げる・ボスと暴走は自滅）。元は 650 / 2800 / 3600 と 1560 / 7200 / 7200
const BOSS_HP = { mid: 420, boss: 2000, rage: 1200 };
const BOSS_TIME = { mid: 1500, boss: 5400, rage: 1500 };
const BOSS_CLONE_HP = 40;      // 僚機ドローン 1 機の体力（元の影分身は 60）
// やり直しの手かげん: ゲームオーバーからつづけるたびに、ボスと暴走の体力を 15% ずつ下げる（下は 60% まで）。中ボスと、弾の出かたは変えない
function bossEase() { return Math.max(0.6, 1 - 0.15 * ((G.stg && G.stg.retry) || 0)); }
// クリアボーナス: 5 万 + 二人の残り HP の割合（平均）× 16000 + 交錯ゲージ 1 本につき 5000
function bossClearBonus() {
  const C = G.pl && G.pl.chars, k = C && C.kurenai, a = C && C.aoi;
  const hpK = k && k.max > 0 && !k.down ? clamp(k.hp / k.max, 0, 1) : 0, hpA = a && a.max > 0 && !a.down ? clamp(a.hp / a.max, 0, 1) : 0;
  return 50000 + Math.round(16000 * (hpK + hpA) / 2) + Math.floor(crossBars() / 100) * 5000;
}
function spawnBoss(isMid) {
  const hp0 = isMid ? BOSS_HP.mid : Math.round(BOSS_HP.boss * bossEase());
  boss = {
    isMid,
    x: W + 34, y: H / 2,
    targetX: isMid ? 253 : 247,
    hp: hp0,
    maxHp: hp0,
    r: isMid ? 9 : 10,
    t: 0, entering: true, invul: 0,
    dying: false, deathT: 0,
    spiralAng: 0, phase: 0, hitT: 0, cloned: false,
    trail: [], timeout: isMid ? BOSS_TIME.mid : BOSS_TIME.boss,
    leaving: false, timedOut: false,
    name: isMid ? BOSS_NAMES.mid : BOSS_NAMES.boss,      // 名前は 13_spr_boss.js の BOSS_NAMES（F が HUD の層に描く）
  };
  if (!isMid) sfx.warn();
  // 強敵の登場に幼竜もびっくり
  player.surpriseT = 46;
  emote("excl", 50);
  // 居座るタイプの敵 (輸送コンテナ機・砲台ビット・落下傘機兵) は退散する (ボス弾幕との重なり防止。ボスの前は、bossWarn が 4 秒早く逃がしている)
  for (const e of enemies) {
    if (e.type === "daikon" || e.type === "kiriko" || e.type === "kasa") e.fled = true;
  }
}
// 第二形態（暴走）: 背の機兵を失い、操縦信号が切れた機竜が暴れだす。元の裏ボスの作りを使うが、大きくはしない（big: false）。
//   形態は 1 つだけ = 元の裏ボスの形態 2（phase: 2 で作る。0 で作ると、登場の直後に「形態の切りかえ」の無敵と弾消しが 1 回走ってしまう）
function spawnTrueBoss() {
  const hp0 = Math.round(BOSS_HP.rage * bossEase());
  boss = {
    isMid: false, isTrue: true, big: false,
    x: W + 34, y: H / 2,
    targetX: 247,
    hp: hp0, maxHp: hp0,
    r: 10,
    t: 0, entering: true, invul: 0, hitT: 0,
    dying: false, deathT: 0,
    spiralAng: 0, phase: 2,
    trail: [], timeout: BOSS_TIME.rage,
    leaving: false, timedOut: false,
    name: BOSS_NAMES.rage,
  };
  sfx.warn();
  // それでも幼竜はひるまない「まけないもん！」（SATSUMA.never。文は 40_state.js）
  say(SATSUMA.never, 84, true);
  emote("anger", 64);
  player.angryT = 140;
}
// 中ボスの僚機ドローンを消す (撃破・離脱時)
function clearClones(poof) {
  for (let i = enemies.length - 1; i >= 0; i--) {
    if (enemies[i].type === "kclone") {
      if (poof) spark(enemies[i].x, enemies[i].y, "#cfc9e4", 8, 1.2);
      enemies.splice(i, 1);
    }
  }
}
// 背の機兵の位置 (頭のすぐ後ろの背中の上)
function knightPos(b) {
  const p = b.trail.length ? b.trail[Math.min(4, b.trail.length - 1)] : { x: b.x, y: b.y };
  return { x: p.x + 2, y: p.y - 10 };
}
// 機竜の体節の当たり判定点 (描画と同じサンプリング / 巨大化時は大きく。いまの暴走は big: false なので、ボスと同じ)
function bossBodyPoints(b) {
  if (b.isMid || !b.trail.length) return [];
  const gap = b.big ? 14 : 6;
  const br = b.big ? 10 : 5;
  const pts = [];
  for (const k of [2, 5, 8]) {
    const idx = Math.min((k + 1) * gap, b.trail.length - 1);
    const p = b.trail[Math.max(0, idx)];
    pts.push({ x: p.x, y: p.y, r: br });
  }
  return pts;
}
function bossPhase() {
  if (boss.isTrue) return 2;      // 暴走は形態 1 つ（元の裏ボスの形態 2）
  if (boss.isMid) return 0;
  const r2 = boss.hp / boss.maxHp;
  if (r2 > 0.66) return 0;
  if (r2 > 0.33) return 1;
  return 2;
}
function updateBoss() {
  if (!boss) return;
  const b = boss;
  b.t++;
  if (b.invul > 0) b.invul--;
  if (b.hitT > 0) b.hitT--;

  if (b.dying) {
    b.deathT++;
    if (b.deathT % 8 === 0) {
      explosion(b.x + rand(-13, 13), b.y + rand(-13, 13), 1.7);
      shake = Math.max(shake, 2);
    }
    b.x += 0.1; b.y += Math.sin(b.deathT * 0.2) * 0.5;
    b.trail.unshift({ x: b.x, y: b.y });
    const tcap = b.big ? 220 : 90;
    if (b.trail.length > tcap) b.trail.length = tcap;
    if (b.deathT >= 130) {
      explosion(b.x, b.y, 4);
      spark(b.x, b.y, "#c0a0ff", 30, 2.4);
      ringFx(b.x, b.y, 40, "#e8d8ff");
      shake = 7;
      freezeT = Math.max(freezeT, 8);
      sfx.bigDie();
      if (b.isMid) {
        dropItem(b.x, b.y, "B");
        dropItem(b.x - 10, b.y - 7, "P");
        dropItem(b.x - 10, b.y + 7, "P");
        dropItem(b.x - 18, b.y, "H");
        addScore(8000);
        popup(b.x, b.y, "+8000", "#ffd23c");
        clearClones(true); // 本体が堕ちれば僚機も消える
        partyExp(30);
        boss = null;
        checkpointSet();      // 中ボスがいなくなった = 再開の地点（90_rebell.js）
      } else if (!b.isTrue && !b.timedOut) {
        // ボス撃破 → 背の機兵は落ちたが… 操縦信号の切れた機竜が暴走する（口上 150f → spawnTrueBoss。75_update.js）
        addScore(30000);
        partyExp(60);
        dropItem(b.x - 10, b.y - 6, "P");      // 口上の間に取れる（パワーと体力の立て直し）
        dropItem(b.x - 10, b.y + 6, "H");
        boss = null;
        omenT = 150;
        shake = 6;
        sfx.omen();
        player.surpriseT = 70; // 不穏な気配にびくっ
        emote("sweat", 70);
        sayAs('kurenai', 'まだ動くの！？', 70, true);
      } else {
        if (b.isTrue && !b.timedOut) { addScore(50000); partyExp(30); } // 暴走の撃破ボーナス（時間切れの自滅では無し）
        clearBonus = bossClearBonus();
        addScore(clearBonus);
        boss = null;
        player.happyT = 9999; // 勝利の笑顔
        state = "clear"; stateT = 0;
        rebellEnd(); // 90f の間をおいて、クリアの前の会話（kiire_end）→ REBELL のクリアの評価の画面へ（90_rebell.js）
      }
      return;
    }
    return;
  }

  if (b.entering) {
    b.x -= 1;
    b.trail.unshift({ x: b.x, y: b.y });
    const tcap = b.big ? 220 : 90;
    if (b.trail.length > tcap) b.trail.length = tcap;
    if (b.x <= b.targetX) {
      b.entering = false; b.invul = 30;
      if (!b.isMid && !b.isTrue) rebellBossMeet();      // ボスが定位置に着いたコマ: 会話 kiire_boss（初回だけ。90_rebell.js）
    }
    return;
  }

  // 時間切れ: 中ボスは離脱、機竜は力尽きる (撃破ボーナスなし)
  if (b.t > b.timeout) {
    if (b.isMid) {
      if (!b.leaving) {
        b.leaving = true;
        // 逃げられても、立て直しの P と H は置いていく（B と +8000 は、撃破のごほうびのまま）
        dropItem(b.x - 10, b.y - 6, "P");
        dropItem(b.x - 16, b.y + 6, "H");
      }
    } else if (!b.dying) {
      b.timedOut = true;
      b.dying = true;
      b.deathT = 0;
      clearEBullets(true);
    }
  }
  if (b.leaving) {
    b.x += 1.4; b.y -= 0.5;
    b.trail.unshift({ x: b.x, y: b.y });
    const tcap = b.big ? 220 : 90;
    if (b.trail.length > tcap) b.trail.length = tcap;
    if (b.x > W + 40) {
      clearClones(true); // 離脱時は僚機も引き上げる
      boss = null;
      checkpointSet();      // 逃げられても、中ボスの後 = 再開の地点（90_rebell.js）
    }
    return;
  }

  // 撃破チェック (フェーズ遷移より先に判定し、HPが尽きたまま居座るのを防ぐ)
  if (b.hp <= 0 && !b.dying) {
    b.hp = 0;
    b.dying = true;
    b.deathT = 0;
    clearEBullets(true);
    player.happyT = Math.max(player.happyT, 60); // やった!
    return;
  }

  // フェーズ遷移
  const ph = bossPhase();
  if (ph !== b.phase) {
    b.phase = ph;
    b.invul = 50;
    clearEBullets(true);
    ringFx(b.x, b.y, 30, "#e0c8ff");
    freezeT = Math.max(freezeT, 3);
    sfx.warn();
    if (!b.isMid && !b.isTrue) dropItem(b.x - 12, b.y, "P");      // 形態が変わるたびに P を 1 個（ボス戦の間にパワーを戻す入り口）
  }

  // 中ボスの機兵長: ブースト移動 (元のワープ。橙の噴射)
  if (b.isMid && b.t > 90 && b.t % 150 === 0) {
    spark(b.x, b.y, "#f8b430", 10, 1.5);
    ringFx(b.x, b.y, 12, "#f8b430");
    b.x = b.targetX + rand(-34, 18);
    b.y = rand(28, H - 28);
    b.invul = Math.max(b.invul, 20);
    spark(b.x, b.y, "#ffd36a", 10, 1.5);
    ringFx(b.x, b.y, 12, "#ffd36a");
    sfx.warp();
    // 移動の直後の不意打ち 3 連
    nWay(b.x - 9, b.y, 3, 0.4, 1.35, { c: "#c86fff", core: "#f0e0ff" });
  }
  // HP半分で僚機ドローンを 2 機呼ぶ (挟み撃ち。敵の種類の名前は元の kclone のまま)
  if (b.isMid && !b.cloned && b.hp <= b.maxHp / 2) {
    b.cloned = true;
    spawnEnemy("kclone", W + 20, clamp(b.y - 45, 25, H - 25), { hp: BOSS_CLONE_HP });
    spawnEnemy("kclone", W + 20, clamp(b.y + 45, 25, H - 25), { hp: BOSS_CLONE_HP });
    ringFx(b.x, b.y, 16, "#b08fe8");
    popup(b.x, b.y - 14, "!!", "#b8a8e8");
    freezeT = Math.max(freezeT, 3);
    sfx.warn();
  }

  // 移動 (目標点を追従してテレポートを防ぐ)
  let tx = b.targetX, ty;
  if (b.isMid) {
    // 縦横に揺れるウィービング
    ty = H / 2 + Math.sin(b.t * 0.021) * 52;
    tx = b.targetX + Math.sin(b.t * 0.013) * 30;
  } else if (b.isTrue) {
    if (b.phase === 0) {
      ty = H / 2 + Math.sin(b.t * 0.011) * 52;
    } else if (b.phase === 1) {
      ty = H / 2 + Math.sin(b.t * 0.009) * 40;
      tx = b.targetX + Math.sin(b.t * 0.016) * 26;
    } else {
      ty = H / 2 + Math.sin(b.t * 0.022) * 58;
      tx = b.targetX + Math.sin(b.t * 0.012) * 36;
    }
  } else if (b.phase === 0) {
    ty = H / 2 + Math.sin(b.t * 0.012) * 43;
  } else if (b.phase === 1) {
    ty = H / 2 + Math.sin(b.t * 0.008) * 30;
    tx = b.targetX + Math.sin(b.t * 0.017) * 17;
  } else {
    ty = H / 2 + Math.sin(b.t * 0.024) * 53;
    tx = b.targetX + Math.sin(b.t * 0.011) * 27;
  }
  b.x += (tx - b.x) * 0.045;
  b.y += (ty - b.y) * 0.045;
  b.trail.unshift({ x: b.x, y: b.y });
  const tcap2 = b.big ? 220 : 90;
  if (b.trail.length > tcap2) b.trail.length = tcap2;

  // 攻撃 (無敵中は撃たない)
  if (b.invul > 0) return;
  const mx = b.x - (b.big ? 16 : 8), my = b.y;
  if (b.isMid) {
    // 機兵長の射撃 (弾の色は元のまま: 紫と緋)
    if (b.t % 5 === 0 && particles.length < 380) {
      // 立ちのぼる噴射の余熱
      particles.push({ type: "spark", x: b.x + rand(-9, 9), y: b.y + rand(-6, 10), vx: rand(-0.15, 0.15), vy: -0.45, life: rand(10, 22), max: 22, c: rng() < 0.5 ? "#b2aadc" : "#ff4fb0" }); // [REBELL] Math.random() → rng()
    }
    if (b.t % 36 === 0) nWay(mx, my, 5, 0.7, 1.15, { c: "#c86fff", core: "#f0e0ff" });
    if (b.t % 80 === 40) ring(mx, my, 22, 0.85, { c: "#e85868", core: "#ffd8dc" }, b.t * 0.02);
  } else if (b.isTrue) {
    // 暴走した機竜 (体から煙と火花。弾は元の裏ボスの形態 2)
    if (b.t % 4 === 0 && particles.length < 380) {
      const ap = b.trail[Math.floor(rand(0, Math.min(54, b.trail.length)))] || b;
      particles.push({ type: "spark", x: ap.x + rand(-9, 9), y: ap.y + rand(-9, 9), vx: rand(-0.2, 0.2), vy: -0.5, life: rand(12, 26), max: 26, c: rng() < 0.5 ? "#3a3048" : "#f8b430" }); // [REBELL] Math.random() → rng()
    }
    if (b.phase === 0) {
      if (b.t % 28 === 0) nWay(mx, my, 9, 1.0, 1.35, { c: "#a02cf0", core: "#ecd8ff" });
      if (b.t % 76 === 38) ring(mx, my, 36, 0.85, { c: "#ff3838", core: "#ffd0d0" }, b.t * 0.011);
    } else if (b.phase === 1) {
      if (b.t % 3 === 0) {
        b.spiralAng += 0.26;
        for (let k = 0; k < 4; k++) {
          eBullet(mx, my, b.spiralAng + k * TAU / 4, 1.05, { c: k % 2 ? "#c060ff" : "#ff4858", core: "#ffe4ec" });
        }
      }
      if (b.t % 60 === 30) nWay(mx, my, 5, 0.5, 1.6, { c: "#ffffff", core: "#ffc8c8", r: 3 });
    } else {
      if (b.t % 2 === 0) eBullet(mx + rand(-10, 10), my + rand(-10, 10), rand(0, TAU), rand(0.6, 1.5), { c: "#ff5040", core: "#ffe0d8" });
      if (b.t % 26 === 0) nWay(mx, my, 11, 1.2, 1.4, { c: "#a02cf0", core: "#ecd8ff" });
      if (b.t % 110 === 55) ring(mx, my, 40, 0.95, { c: "#ffd23c", core: "#fffbe0" }, b.t * 0.009);
    }
  } else if (b.phase === 0) {
    if (b.t % 32 === 0) nWay(mx, my, 7, 0.8, 1.25, { c: "#f04858", core: "#ffe0e0" });
    if (b.t % 88 === 44) ring(mx, my, 32, 0.8, { c: "#ff9a2a", core: EB_ORANGE_CORE }, b.t * 0.013);
  } else if (b.phase === 1) {
    if (b.t % 3 === 0) {
      b.spiralAng += 0.24;
      const armC = [["#c060ff", "#f0e0ff"], ["#6080ff", "#e0e8ff"], ["#e858c8", "#ffe0f4"]];
      for (let k = 0; k < 3; k++) {
        eBullet(mx, my, b.spiralAng + k * TAU / 3, 1.0, { c: armC[k][0], core: armC[k][1] });
      }
    }
    if (b.t % 68 === 34) nWay(mx, my, 5, 0.5, 1.55, { c: "#ffffff", core: "#c0f0ff", r: 3 });
  } else {
    if (b.t % 3 === 0) eBullet(mx + rand(-7, 7), my + rand(-7, 7), rand(0, TAU), rand(0.55, 1.4), { c: "#40d8e8", core: "#e0ffff" });
    if (b.t % 30 === 0) nWay(mx, my, 9, 1.0, 1.35, { c: "#f03050", core: "#ffd0d0" });
    if (b.t % 130 === 65) ring(mx, my, 36, 0.9, { c: "#ffd23c", core: "#fffbe0" }, b.t * 0.01);
  }
  // 背の機兵のライフル (元の騎士の槍。乗っている間だけ・高速の狙い撃ち)
  if (!b.isMid && !b.isTrue && b.t % 60 === 30) {
    const kp = knightPos(b);
    nWay(kp.x - 6, kp.y, 2, 0.12, 1.9, { c: "#d8e4f4", core: "#ffffff" });
  }

  // 自機との接触 (頭と体節)
  if (player.alive && player.inv <= 0) {
    if (hit(b.x, b.y, b.r * 0.85, player.x, player.y, player.r)) {
      killPlayer('boss');
    } else {
      for (const bp of bossBodyPoints(b)) {
        if (hit(bp.x, bp.y, bp.r * 0.8, player.x, player.y, player.r)) {
          killPlayer('boss');
          break;
        }
      }
    }
  }
}
function drawBoss() {
  if (!boss) return;
  const b = boss;
  if (b.invul > 0 && !b.entering && Math.floor(frameCount / 2) % 2 === 0) return;
  if (b.dying && Math.floor(b.deathT / 3) % 2 === 1) return;
  if (b.isMid) {
    // 中ボス: 帝国の機兵長 (噴射で浮いている)
    const kSpr = Math.floor(frameCount / 8) % 2 ? SPR.dknight1 : SPR.dknight0;
    // 足もとの噴射のしぶき
    ctx.fillStyle = Math.floor(frameCount / 6) % 2 ? "#ff4fb0" : "#a02a70";
    for (let k = -7; k <= 7; k += 2) {
      ctx.fillRect(rnd(b.x) + k + ((frameCount >> 3) % 2), rnd(b.y) + 10, 1, 1);
    }
    blit(kSpr, b.x, b.y);
    // 赤眼の明滅と眼光
    if (Math.floor(frameCount / 5) % 3 !== 0) {
      ctx.fillStyle = "#ff2036";
      ctx.fillRect(rnd(b.x) - 7, rnd(b.y) - 4, 2, 1);
      if (Math.floor(frameCount / 10) % 2 === 0) {
        ctx.fillStyle = "rgba(255,32,32,0.45)";
        ctx.fillRect(rnd(b.x) - 8, rnd(b.y) - 5, 4, 3);
      }
    }
    if (b.hitT > 0) {
      ctx.globalCompositeOperation = "lighter";
      blit(kSpr, b.x, b.y);
      ctx.globalCompositeOperation = "source-over";
    }
  } else if (b.isTrue) {
    // 暴走した機竜: 背の機兵はいない。頭はひびの入った絵。体節は 3 つおきに赤く焼け、その赤が 6f ごとに 1 つずつ後ろへ流れる
    //   （big = 元の裏ボスの 2 倍の大きさ。いまは使わない）
    const head = b.big ? SPR.bossHeadBig : SPR.bossHeadRun, hotAt = Math.floor(frameCount / 6);
    const segs = b.big ? SPR.bSegBig : SPR.bSeg.map((s, i) => (i - hotAt) % 3 === 0 ? SPR.bSegHot[i] : s);
    drawDragon(b.trail, b.x, b.y, segs, head, b.big ? 14 : 6, "#f8b430");
    if (b.hitT > 0) {
      ctx.globalCompositeOperation = "lighter";
      blit(head, b.x, b.y);
      ctx.globalCompositeOperation = "source-over";
    }
    // 開ききった目の明滅（頭の絵の目の位置: 左上から (7, 4) に 3x2）
    if (Math.floor(frameCount / 4) % 2 === 0) {
      ctx.fillStyle = "#ffd0d0";
      if (b.big) ctx.fillRect(rnd(b.x - 16) + 14, rnd(b.y - 11) + 8, 6, 4);
      else ctx.fillRect(rnd(b.x - 8) + 7, rnd(b.y - 5.5) + 4, 3, 2);
    }
  } else {
    drawDragon(b.trail, b.x, b.y, SPR.bSeg, SPR.bossHead, 6, "#f8b430");
    if (b.hitT > 0) {
      ctx.globalCompositeOperation = "lighter";
      blit(SPR.bossHead, b.x, b.y);
      ctx.globalCompositeOperation = "source-over";
    }
    // 背に乗って機竜を操る機兵（中ボスと同じ機兵に見える絵）
    const kp = knightPos(b);
    blit(Math.floor(frameCount / 8) % 2 ? SPR.knight1 : SPR.knight0, kp.x, kp.y);
    // ライフルの予告: 発射の直前に銃口が光る
    const cyc = b.t % 60;
    if (!b.entering && !b.dying && !b.leaving && cyc >= 20 && cyc < 30 && frameCount % 4 < 2) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(rnd(kp.x) - 9, rnd(kp.y) - 2, 2, 2);
      ctx.fillStyle = "#40e0ff";
      ctx.fillRect(rnd(kp.x) - 10, rnd(kp.y) - 1, 1, 1);
      ctx.fillRect(rnd(kp.x) - 7, rnd(kp.y) - 3, 1, 1);
    }
  }
}
function drawBossBar() {
  if (!boss || boss.entering) return;
  const ratio = clamp(boss.hp / boss.maxHp, 0, 1);
  ctx.fillStyle = "#000000";
  ctx.fillRect(26, 12, 268, 4);
  ctx.fillStyle = boss.isMid ? "#5a6478" : boss.isTrue ? "#7a1420" : "#5f2a8f";
  ctx.fillRect(27, 13, 266, 2);
  ctx.fillStyle = boss.isMid ? "#d8e4f4" : boss.isTrue ? "#ff3838" : "#e858c8";
  ctx.fillRect(27, 13, Math.round(266 * ratio), 1);
  ctx.fillStyle = boss.isMid ? "#ffffff" : boss.isTrue ? "#ffc0b0" : "#ffc8f0";
  ctx.fillRect(27, 14, Math.round(266 * ratio), 1);
  // 名前（boss.name）は、ここでは描かない。F が HUD の層に描く（320x180 の絵の中に日本語を描かない決まり）
}
// ボスの前ぶれ（担当の間の約束。B が台本の 76.0 秒 = ボスの 4 秒前に呼ぶ）: 居すわる敵を逃がして、WARNING。会話はここでは出さない（ボスが定位置に着いてから）
function bossWarn() {
  for (const e of enemies) {
    if (e.type === "daikon" || e.type === "kiriko" || e.type === "kasa") e.fled = true;      // WARNING の大きな字の間に撃たれないよう、ボスの登場より 4 秒早く
  }
  warnT = 200; sfx.warn();
  say(SATSUMA.omg, 90, true);
  player.surpriseT = 60;
  emote("excl", 60);
}
// ==== stg/70_stage.js ====
// 台本と遅延実行（元の 3990〜4085 行。持ち主: B）: MID_AT・BOSS_AT、stageEvents = buildStage()（at(秒, 出来事)）、delayed / setTimeoutFrames / updateDelayed
//   buildStage は読みこみ時に 1 回だけ動く。その場で setTimeoutFrames や sayAs を呼ぶ行を足すと、delayed の初期化より前なのでエラーになる（出来事の関数の中なら大丈夫）
//   [喜入] 約 3 分に合わせて、元の 35 件・232 体（132 秒）を 22 件・95 体（80 秒）に組みなおした（設計書 0.4）。それぞれの出来事の中身（高さ・数・間隔）は元の行のまま。
//   中ボスがいる間、台本の時計は止まる（75_update.js）。なので実時間では、44 秒より後ろは中ボスの長さぶん遅れる
/* ---------------- ステージ進行 ---------------- */
const BOSS_AT = 80; // ボス登場の秒数 (夕焼け→夜の進み具合もこれに合わせる。20_background.js の dayProgress)
const MID_AT = 44;  // 中ボス登場の秒数（C の再開・D の景色が読む）
const stageEvents = buildStage();
function buildStage() {
  const ev = [];
  const at = (sec, fn) => ev.push({ t: Math.round(sec * 60), fn });

  const gruntRow = (y, n, dy) => {
    for (let i = 0; i < n; i++) {
      const yy = y + (dy || 0) * i;
      setTimeoutFrames(i * 16, () => spawnEnemy("grunt", W + 10, yy));
    }
  };

  // 滑空爆雷機の編隊 (U字に滑空 / dip が負なら上へふくらむ)
  const tsuruFlock = (n, y, dip) => {
    for (let i = 0; i < n; i++) {
      setTimeoutFrames(1 + i * 26, () => spawnEnemy("tsuru", W + 12, y + (i % 2) * 14, { dip }));
    }
  };
  // 追尾機の編隊 (時間差で出撃)
  const spawnJets = (n, y) => {
    for (let i = 0; i < n; i++) {
      setTimeoutFrames(i * 18, () => spawnEnemy("jet", W + 10, clamp(y + (i % 2 ? 26 : -26) + rand(-8, 8), 16, H - 16)));
    }
  };

  // ―― 前半（2〜37.5 秒・11 件・54 体）: 帝国の機械が 1 種類ずつ顔を出す ――
  at(2,    () => { enHintReset(); gruntRow(40, 5, 0); });                 // ★哨戒ドローン（はじめから遊ぶたびに、ヒントのひとことを戻す）
  at(5,    () => gruntRow(140, 5, 0));
  at(8.5,  () => { for (let i = 0; i < 4; i++) setTimeoutFrames(i * 22, () => spawnEnemy("wavy", W + 10, 53 + i * 23)); }); // ★旋回ドローン
  at(12,   () => { spawnEnemy("lantern", W + 10, 50); spawnEnemy("lantern", W + 10, 130); gruntRow(90, 3, 0); });           // ★浮遊機雷
  at(15.5, () => kibiSchool(196, 6));                                   // ★水中ドローンの群れ
  at(18.5, () => {                                                      // ★突撃ミサイル
    for (let i = 0; i < 6; i++) setTimeoutFrames(i * 12, () => spawnEnemy("charger", W + 10, player.y + rand(-20, 20)));
    if (!enHintK) enHint("K");
  });
  at(22,   () => tsuruFlock(3, 40, 44));                                // ★滑空爆雷機
  at(25,   () => { spawnEnemy("heavy", W + 13, 90, { drop: "P" }); gruntRow(33, 3, 0); gruntRow(147, 3, 0); });             // ★帝国の飛行船（P）
  at(30.5, () => { spawnEnemy("buta", W + 12, 70); setTimeoutFrames(55, () => spawnEnemy("buta", W + 12, 50)); });          // ★ドラム缶機雷
  at(33.5, () => { for (let i = 0; i < 6; i++) setTimeoutFrames(i * 18, () => spawnEnemy("wavy", W + 10, 33 + (i % 3) * 53)); });
  at(37.5, () => { rocketAt(170, 44); setTimeoutFrames(50, () => rocketAt(240, 66)); gruntRow(60, 3, 0); });                // ★対空ミサイル

  // ―― 中ボス（いる間、台本は止まる。いなくなった所が再開の地点）――
  at(MID_AT, () => spawnBoss(true));

  // ―― 後半（47〜72.5 秒・8 件・41 体）――
  at(47,   () => { dropItem(W + 7, 67, "P"); gruntRow(100, 5, 0); spawnJets(2, 45); });                                    // ★追尾機
  at(49,   () => spawnEnemy("daikon", W + 14, 90, { drop: "H" }));                                                        // ★輸送コンテナ機（H。再開のすぐ後に回復が来る）
  at(51,   () => { eruptWave(5); setTimeoutFrames(150, () => kasaDrop(2)); });                                            // ★桜島噴火 → 噴石と落下傘機兵
  at(56.5, () => {
    for (let i = 0; i < 8; i++) setTimeoutFrames(i * 10, () => spawnEnemy("charger", W + 10, rand(20, H - 20)));
    if (!enHintK) enHint("K");
  });
  at(60,   () => { spawnEnemy("kiriko", W + 12, 62); kibiSchool(214, 5); });                                              // ★砲台ビット (紅)
  at(64.5, () => spawnEnemy("heavy", W + 13, 90, { drop: "B" }));                                                         // 飛行船（B）
  at(68,   () => { gruntRow(27, 4, 10); gruntRow(153, 4, -10); });
  at(72.5, () => spawnJets(3, 90));

  // ―― ボス ――
  at(BOSS_AT - 4, () => bossWarn()); // 居すわる敵を逃がす → WARNING（中身は C の 65_boss.js）
  at(BOSS_AT, () => spawnBoss(false));

  ev.sort((a, b) => a.t - b.t);
  return ev;
}
// フレーム遅延実行 (ポーズ中は進まない)
let delayed = [];
function setTimeoutFrames(frames, fn) { delayed.push({ left: frames, fn }); }
function updateDelayed() {
  for (let i = delayed.length - 1; i >= 0; i--) {
    delayed[i].left--;
    if (delayed[i].left <= 0) {
      const fn = delayed[i].fn;
      delayed.splice(i, 1);
      fn();
    }
  }
}
// ==== stg/75_update.js ====
// 1 コマぶんの更新の順番（元の 4087〜4148 行。75_update_hud.js から。持ち主: C）: updateGame。順番（お助け → 自機 → ボム → 自機弾 → 敵 → ボス → 敵弾 → アイテム → 粒）は元のまま
/* ---------------- 更新 ---------------- */
function updateGame() {
  frameCount++;
  updateBg();
  if (warnT > 0) warnT--;
  // 暴走（第二形態）の前の口上 150f（「操縦信号 途絶」→「機竜、暴走」。字は F が HUD の層に描く）。その間に、空が暗くなる（storm 0 → 1。雨は降らせない。20_background.js）
  if (omenT > 0) {
    omenT--;
    storm = Math.min(1, storm + 1 / 150);
    if (omenT === 50) sfx.thunder();
    if (omenT <= 0) spawnTrueBoss();
  }

  // チェイン維持タイマー
  if (chainT > 0) {
    chainT--;
    if (chainT === 0) chain = 0;
  }

  // タイムライン (ボス戦中は停止)
  if (!boss) {
    stageFrame++;
    while (evIdx < stageEvents.length && stageEvents[evIdx].t <= stageFrame) {
      stageEvents[evIdx].fn();
      evIdx++;
    }
  }
  updateDelayed();
  updateMarks();
  // セリフ・テロップのタイマー
  if (speech && --speech.t <= 0) speech = null;
  if (speechCd > 0) speechCd--;
  if (introT > 0) introT--;
  if (eruptMsgT > 0) eruptMsgT--;
  updateFerry();
  updatePlayer();
  updateBomb();
  updatePBullets();
  updateEnemies();
  updateBoss();
  updateEBullets();
  updateItems();
  updateParticles();
  if (shake > 0.3) shake *= 0.88; else shake = 0;

  // スコア報酬: 得点の節目（EXTENDS。40_state.js）ごとに、交錯ゲージを半分（50）足す。満タンなら +2000 点
  while (state === "play" && extendIdx < EXTENDS.length && score >= EXTENDS[extendIdx]) {
    extendIdx++;
    if (crossFull()) addScore(2000);
    else crossAdd(50);
    sfx.extend();
    ringFx(player.x, player.y, 14, "#7cffb0");
    popup(player.x, player.y - 10, "B+", "#7cffb0");
  }

  displayScore += Math.ceil((score - displayScore) * 0.2);
  if (displayScore > score) displayScore = score;
  if (state !== "play") { // [REBELL] ここにあった saveHi();（最高点の保存）は外した
    fwTimer = 24; // クリア画面の花火はひと呼吸おいてから
  }
}

// ==== stg/76_hud.js ====
// 絵の中の HUD と演出（元の 4149〜4267 行。75_update_hud.js から。持ち主: F）: drawHUD（320x180 の絵の中に残すもの）、drawWarning（WARNING の帯）
//   字（得点・連鎖・パワー・ボスの名前・字幕・WARNING・口上・吹き出し）は、ぜんぶ HUD の層（85_hud.js の hudDraw。1920x1080）へ移した。
//   320x180 の絵の中には日本語を描かない（元は MS Gothic 頼みで、広げるとにじむ）。ここに残すのは、帯と線と脈だけ
//   drawBombFx は 50_player.js、tintCanvas は 05_tools.js へ移した
/* ---------------- HUD / 画面 ---------------- */
function drawHUD() {
  // 上の黒い帯（y 0〜9。HUD の層の y 0〜60 と同じ所。中身は hudDraw が描く）
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, 0, W, 10);
  // ピンチのときは画面の縁が赤く脈動する（元は「ハート残り 1」。いまは 51_party.js の partyPinch: 前の子が 25% 以下か、相棒が倒れている）
  if (partyPinch() && player.alive) {
    const a = 0.15 + 0.13 * Math.sin(frameCount * 0.18);
    ctx.fillStyle = "rgba(255,24,40," + a.toFixed(3) + ")";
    ctx.fillRect(0, 0, W, 3);
    ctx.fillRect(0, H - 3, W, 3);
    ctx.fillRect(0, 3, 3, H - 6);
    ctx.fillRect(W - 3, 3, 3, H - 6);
  }
  // ボスの体力の線（65_boss.js。名前の字は HUD の層）
  drawBossBar();
  // [REBELL] 外したもの: SC・HI の数字、ハート、HARD、ボムの玉、P の棒、連鎖「xN」と残りの棒、MUTE / AUTO、スマホ用のボムのボタン
  //   （連鎖・得点・パワー・AUTO は HUD の層へ。HI は保存しないので出さない）
}
// [REBELL] ここにあった drawCaptions（開幕の地名・桜島の噴火速報）は外した。地名は題のカードに入り、噴火の速報は HUD の層に出る（85_hud.js）
// WARNING の帯（敵弾より下のレイヤー）。字（W A R N I N G とボスの名前）は HUD の層
function drawWarning() {
  if (warnT <= 0) return;
  // シネマ風の帯
  ctx.fillStyle = "rgba(10,4,18,0.72)";
  ctx.fillRect(0, H / 2 - 26, W, 46);
  const hot = Math.floor(warnT / 15) % 2 === 0;
  ctx.fillStyle = hot ? "#ff2432" : "#701018";
  ctx.fillRect(0, H / 2 - 26, W, 1);
  ctx.fillRect(0, H / 2 + 19, W, 1);
}
// ==== stg/80_screen.js ====
// 画面の合成と 1 コマの進め方（元の 4516〜4526・4658〜4754 行。持ち主: F）: drawMiniDragon、drawFrozenGame（止まった戦場）、drawGame、tick、draw
//   外したもの: タイトル（元の 4301〜4514 行）、ゲームオーバーとクリアの画面（4528〜4657。REBELL の画面を使う）、自前のループ（4756〜4768）
//   drawMiniDragon は、外した結果の画面だけが使っていた（いまは呼ぶ所が無い。泣く・喜ぶ小さな幼竜。あとの演出用に残した）
// 画面演出用のミニ幼竜 (クリア・ゲームオーバー画面で感情たっぷりに動く)
function drawMiniDragon(x, y, face, opt) {
  opt = opt || {};
  const tr = [];
  for (let k = 0; k < 30; k++) {
    tr.push({ x: x - k * 1.2, y: y + Math.sin(k * 0.22 - animT * 0.12) * (opt.wave || 1.2) * Math.min(1, k / 8) });
  }
  drawDragon(tr, x, y, SPR.pSeg, opt.open ? SPR.playerHeadOpen : SPR.playerHead, 4, "#b8ffd0", 0, opt.wag || 0, BODY_LINK);
  blit(Math.floor(animT / (opt.flap || 6)) % 2 ? SPR.wing1 : SPR.wing0, x - 8, y - 3);
  drawFace(rnd(x) - 3, rnd(y) - 2, face, 1, 0, !!opt.open, false);
}

function drawFrozenGame() {
  drawBg();
  drawFerry();
  drawItems();
  drawEnemies();
  drawBoss();
  drawPlayer();
  drawPBullets();
  drawExps();
  drawParticles();
  drawPopups();
  drawEBullets(); // 敵弾は常に最前面 (視認性最優先)
}

function drawGame() {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H); // シェイク時の画面端の残像を防ぐ
  ctx.save();
  if (shake > 0.3 && !paused && G.state !== 'talk') ctx.translate(rnd(rand(-shake, shake)), rnd(rand(-shake, shake)));
  drawBg();
  drawFerry();
  drawMarks();
  drawItems();
  drawEnemies();
  drawBoss();
  drawPlayer();
  drawPlayerTalk();      // 感情アイコン（吹き出しは HUD の層。85_hud.js）
  drawPBullets();
  drawExps();
  drawParticles();
  drawPopups();
  // [REBELL] ここにあった drawCaptions()（地名・噴火の速報）は外した。字は HUD の層
  drawWarning();         // WARNING の帯だけ（字は HUD の層）
  drawBombFx();
  drawEBullets(); // 敵弾は常に最前面 (視認性最優先)
  ctx.restore();
  // ボスが倒れたあとの口上（「操縦信号 途絶」→「機竜、暴走」）: 暗幕だけ、絵の中に描く。字は HUD の層（85_hud.js の hudOmen）
  //   [REBELL] 元は omenT 220 → 0 で「これで終わると思うな。。。」。いまは 150 → 0（入れるのは 65_boss.js）。150 より大きい値が入っていても、暗幕は 0 から始まる
  if (omenT > 0) {
    const oa = 0.55 * clamp((1 - omenT / 150) * 3, 0, 1);
    if (oa > 0) {
      ctx.fillStyle = "rgba(6,0,10," + oa.toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }
  drawHUD();
  // [REBELL] ここにあった一時停止の暗幕と文字は外した。ポーズの表示は hudDraw（85_hud.js）が、REBELL の細かい層に描く
}

/* ---------------- メインループ ---------------- */
function tick() {
  stateT++;
  if (!(state === "play" && paused)) animT++;
  if (state === "play") {
    if (!paused) {
      if (freezeT > 0) freezeT--; // ヒットストップ
      else updateGame();
    }
  } else {
    updateBg();
    updateParticles();
    if (G.state === 'clear') updateFireworks();      // [REBELL] 花火は、REBELL のクリアの画面の間だけ上げる（クリアの後の会話の間は上げない）
    // [REBELL] ここにあった「タイトルなら updateTitle()」は外した
  }
}
function draw() {
  // [REBELL] 元は title / play / gameover / clear で 4 つの画面を振り分けていた。タイトルは無い。
  //   play 以外（始まる前の会話・ゲームオーバー・クリア）は、止まった戦場（クリアの画面なら花火も）だけを描く。その上に REBELL の画面が重なる
  if (state === "play") drawGame();
  else {
    drawFrozenGame();
    if (G.state === 'clear') drawFireworks();
  }
  // 白い幕（rbFlashT。入れるのと減らすのは 90_rebell.js）。絵の中に描くのは、空の会話の間（hudDraw が呼ばれない）にも、白が引くところを見せるため
  if (rbFlashT > 0) {
    ctx.fillStyle = "rgba(255,255,255," + clamp(rbFlashT / 40, 0, 1).toFixed(3) + ")";
    ctx.fillRect(0, 0, W, H);
  }
}
// [REBELL] ここにあった自前のメインループ（loop）は外した。RB.Shooter.update / idle / draw を、REBELL のループ（90_main.js）が呼ぶ
// ==== stg/85_hud.js ====
// HUD の層（新規。持ち主: F）: 1920x1080 の仮想座標（ゲームの 1 ドット = 6）に、RB.UI.T で描く。クリアの評価もここ。
//   口は 4 つ（90_rebell.js が呼ぶ）: hudDraw(g)・hudOver(g)・hudGrade()・hudReset(fromCkpt)。
//   上の帯は y 0〜60（= 絵の中の黒い帯 10 ドット）。字は 24px 以上（HUD の層は SCALE / 4 倍で映るので、SCALE 2 では半分の大きさになる）。
//   帯の外（y 60 より下）に出すのは、ボスの名前と、出ている間だけの知らせ（題のカード・WARNING・噴火の速報・吹き出し・名物の名前・口上・交錯の題字・LEVEL UP）だけ。
//   HUD の層は絵のぜんぶより上に重なるので、字を描いた四角を hudRects に入れておき、最後に、その上の敵弾だけを 6 倍で描きなおす（元の作品は、字を敵弾より下に描いていた）。
//   ほかの担当の関数（partyPinch・crossBars・crossReady・speechAnchor ほか）は、「からの関数」のままでも落ちない形で読む
/* ---------------- HUD の層 ---------------- */
let hudRects = [];             // このコマに字を描いた四角 [x, y, w, h]（px）。hudDraw のたびに作りなおす
let hudLv = 0;                 // 覚えているレベル（G.pl.lv が増えたコマに「LEVEL UP!」を出す）
let hudLvAt = -9999;           // 「LEVEL UP!」を出しはじめた frameCount
let hudHpSeen = { kurenai: -1, aoi: -1 };          // 前に見た HP（減ったコマから 55f、顔を「ダメージ」にする）
let hudHurtAt = { kurenai: -9999, aoi: -9999 };
const HUD_CHAIN_COLS = ["#ffffff", "#ffe23c", "#ffb02a", "#ff7a2a", "#ff5a3c", "#ff3c5a", "#ff2a7a", "#ff28a0"];      // 連鎖の倍率ごとの色（元の HUD のまま）
// 吹き出しのふちの色と名前（咲の名前は、会話の帯の名札「大倉」にそろえる。たまりんは名前を出さない）
const HUD_WHO = {
  tamarin: { col: "#48b762", name: "" },
  kurenai: { col: "#ff4fb0", name: "紅" },
  aoi: { col: "#37e6ff", name: "蒼" },
  saki: { col: "#7ad8ff", name: "大倉" }
};
// ポーズの画面の操作の表（キーは js\00_core.js の KEYMAP）
const HUD_KEYS = [      // すること・キーボード・タッチ・パッド（61_kit.js の U.keys）
  ["移動", "← → ↑ ↓ / W A S D", "画面をなぞる", "スティック"],
  ["ショット（押したまま）", "J / Z / Space", "さわっている間", "X / A"],
  ["前に出る子を切りかえ", "Q / E", "交代", "LB / RB"],
  ["紅蒼交錯（敵の弾を消す）", "F / V / K", "交錯", "Y"],
  ["ゆっくり動く（当たる所が見える）", "Shift / L / C", "ゆっくり", "B / RT"],
  ["回復薬（倒れた相棒も起きる）", "1 / R", "薬", "十字 ↑"],
  ["結晶（交錯ゲージ +12）", "2 / T", null, "十字 ↓"]
];

// 字の幅（px）
function hudTextW(g, s, size, font) { g.font = size + "px " + (font || RB.UI.font); return g.measureText(s).width; }
// 字を描いて、その四角を hudRects に入れる（中央寄せ。y はベースライン）
function hudTextRect(g, s, x, y, size, col, font, stroke, sw) {
  const w = hudTextW(g, s, size, font);
  RB.UI.T(g, s, x, y, size, col, "center", font, stroke, sw);
  hudRects.push([x - w / 2, y - size, w, size * 1.25]);
}
// 細い棒（白いふち 2px）。v = 0〜1。c1 → c2 → c1 の縦のグラデーション。横のグラデーション（交錯）のときは horiz = [色, 色, 色]
function hudBar(g, x, y, w, h, v, c1, c2, horiz) {
  g.fillStyle = "#ffffff"; g.fillRect(x, y, w, h);
  g.fillStyle = "#15122e"; g.fillRect(x + 2, y + 2, w - 4, h - 4);
  const iw = Math.round((w - 6) * clamp(v, 0, 1));
  if (iw <= 0) return;
  let gr;
  if (horiz) { gr = g.createLinearGradient(x + 3, 0, x + w - 3, 0); gr.addColorStop(0, horiz[0]); gr.addColorStop(0.5, horiz[1]); gr.addColorStop(1, horiz[2]); }
  else { gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, c1); }
  g.fillStyle = gr; g.fillRect(x + 3, y + 3, iw, h - 6);
}

// 上の帯: 一人ぶん（顔 64x44 ＋ 名前 ＋ HP の棒 176x18）。x = 顔の左はし
function hudChar(g, who, x) {
  const U = RB.UI, p = G.pl, c = p.chars[who], K = who === "kurenai", front = p.who === who;
  if (hudHpSeen[who] >= 0 && c.hp < hudHpSeen[who] - 0.01) hudHurtAt[who] = frameCount;
  hudHpSeen[who] = c.hp;
  const expr = c.down ? "sad" : (frameCount - hudHurtAt[who] < 55 && frameCount >= hudHurtAt[who]) ? "damage" : "normal";
  g.fillStyle = "#2e2170"; g.fillRect(x, 8, 64, 44);
  if (U.drawFace) U.drawFace(g, who, expr, "hud", x, 8, 64, 44);
  g.imageSmoothingEnabled = false;
  if (c.down) { g.fillStyle = "rgba(40,0,10,0.55)"; g.fillRect(x, 8, 64, 44); }
  else if (!front) { g.fillStyle = "rgba(8,6,30,0.3)"; g.fillRect(x, 8, 64, 44); }      // 後ろの子は 70% の明るさ
  if (front && !c.down) { g.lineWidth = 3; g.strokeStyle = "#ffffff"; g.strokeRect(x + 1.5, 9.5, 61, 41); }      // 前にいる子は白い枠
  U.T(g, K ? "紅" : "蒼", x + 72, 43, 26, K ? "#ff4a5e" : "#37e6ff", "left", U.MIN, "#120a30", 5);
  if (c.down) U.T(g, "DOWN", x + 108, 41, 24, "#ff5a6a", "left", U.font, "#120a30", 5);
  else hudBar(g, x + 108, 22, 176, 18, c.max > 0 ? c.hp / c.max : 0, "#ff7a86", "#d82c46");
}
// 上の帯（y 0〜60）。fin = クリアの前の 90f（得点は score そのもの。displayScore は止まっている）
function hudBand(g, fin) {
  const U = RB.UI, p = G.pl, blink = Math.floor(G.t / 24) % 2 === 1, ok = !!(p && p.chars && p.chars.kurenai && p.chars.aoi);
  g.save();
  if (fin) { g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, 0, 1920, 60); }      // 止まった戦場（drawFrozenGame）は絵の中の黒い帯を描かないので、ここで敷く
  if (!fin && player.alive && player.y < 22) g.globalAlpha = 0.45;      // 自機が帯の近くにいるときは、中身をうすくする
  if (ok) {
    hudChar(g, "kurenai", 12);
    hudChar(g, "aoi", 316);
    // 交錯ゲージ（0〜200 = 2 本）
    const cb = clamp(+crossBars() || 0, 0, 200), down = p.chars.kurenai.down || p.chars.aoi.down;
    if (cb >= 100 && down) U.T(g, "相棒が倒れている", 730, 41, 24, "#ffb8e6", "center", U.font, "#120a30", 5);
    else if (crossReady() && blink) U.T(g, "[F] 紅蒼交錯！", 730, 41, 24, "#ffe04a", "center", U.font, "#120a30", 5);
    else {
      U.T(g, "交錯", 624, 41, 24, "#ffb8e6", "left", U.font, "#120a30", 5);
      hudBar(g, 690, 22, 70, 18, Math.min(100, cb) / 100, null, null, ["#ff4fb0", "#ffffff", "#37e6ff"]);
      hudBar(g, 766, 22, 70, 18, (cb - 100) / 100, null, null, ["#ff4fb0", "#ffffff", "#37e6ff"]);
    }
    // 薬（ピンチで薬があるときは、案内「[1] 薬」と入れかえる）と結晶
    const spr = RB.SPR && RB.SPR.items;
    if (partyPinch() && p.potions >= 1 && blink) U.T(g, "[1] 薬", 1084, 41, 24, "#9dffb0", "left", U.font, "#120a30", 5);
    else {
      if (spr && spr.potion) g.drawImage(spr.potion, 1084, 14, 26, 32);
      U.T(g, "×" + (p.potions || 0), 1116, 41, 24, "#ffffff", "left", U.font, "#120a30", 5);
    }
    if (p.crystals > 0) {
      if (spr && spr.crystal && spr.crystal[0]) g.drawImage(spr.crystal[0], 1186, 15, 24, 30);
      U.T(g, "×" + p.crystals, 1216, 41, 24, "#ffffff", "left", U.font, "#120a30", 5);
    }
    U.T(g, "Lv." + (p.lv || 1), 1720, 41, 24, "#ffffff", "left", U.font, "#120a30", 5);
    // レベルが上がったコマ（hudReset のあと、最初に見た値からは出さない）
    if (hudLv > 0 && p.lv > hudLv) hudLvAt = frameCount;
    hudLv = p.lv || 1;
  }
  // 連鎖（2 から）
  if (chain >= 2) {
    const c = chainT > CHAIN_WINDOW - 6 ? "#ffffff" : HUD_CHAIN_COLS[Math.min(7, chainMult() - 1)];
    U.T(g, "x" + chain, 960, 44, 44, c, "center", U.font, "#120a30", 7);
    g.fillStyle = "#241a34"; g.fillRect(882, 52, 156, 4);
    g.fillStyle = c; g.fillRect(882, 52, Math.round(156 * clamp(chainT / CHAIN_WINDOW, 0, 1)), 4);
  }
  // パワー
  U.T(g, "P", 1280, 43, 26, "#ff9ab8", "left", U.font, "#120a30", 5);
  for (let i = 0; i < 4; i++) { g.fillStyle = i < power ? "#ff9ab8" : "#4a3050"; g.fillRect(1304 + i * 22, 21, 18, 18); }
  if (kbAutoFire) U.T(g, "AUTO", 1396, 41, 24, "#7cd8a8", "left", U.font, "#120a30", 5);
  // 得点（「SCORE」の字は出さない）
  U.T(g, String(fin ? score : displayScore), 1700, 44, 30, "#f0f0ff", "right", U.font, "#120a30", 6);
  g.restore();
}

// 題のカード（introT 170 → 0）: 本編の題の出し方を、上のほう（y 150〜330）に
function hudIntro(g) {
  if (introT <= 0 || (introT < 24 && introT % 4 < 2)) return;
  const U = RB.UI, e = Math.max(0, 170 - introT), S = G.S || {};
  g.save();
  g.globalAlpha = Math.min(1, e / 24);
  g.fillStyle = "rgba(8,4,30,0.75)"; g.fillRect(0, 150, 1920, 180);
  g.fillStyle = "#ff4fb0"; g.fillRect(0, 150, 1920 * Math.min(1, e / 30), 4);
  g.fillStyle = "#37e6ff"; g.fillRect(1920 - 1920 * Math.min(1, e / 30), 326, 1920, 4);
  if (S.title) U.T(g, S.title, 960, 215, 60, "#ffffff", "center", U.MIN, "#3a1470", 9);
  if (S.sub) U.T(g, S.sub, 960, 262, 26, "#c8b8ff", "center", U.SERIF, "#120a30", 5);
  U.T(g, INTRO_CAPTION, 960, 304, 26, "#ffe8a0", "center", U.font, "#100c1c", 5);
  g.restore();
  hudRects.push([0, 150, 1920, 180]);
}
// WARNING の字（帯は絵の中。76_hud.js の drawWarning）。15f ごとの明滅は元のまま
function hudWarning(g) {
  if (warnT <= 0 || Math.floor(warnT / 15) % 2 !== 0) return;
  const U = RB.UI;
  hudTextRect(g, "W A R N I N G", 960, 500, 90, "#ff2432", U.SERIF, "#2a0408", 10);
  if (BOSS_NAMES && BOSS_NAMES.warn) hudTextRect(g, BOSS_NAMES.warn, 960, 590, 32, "#ffb8c0", U.font, "#2a0408", 6);
}
// 桜島の噴火の速報
function hudErupt(g) {
  if (!(eruptMsgT > 0 && eruptMsgT % 16 < 11)) return;
  hudTextRect(g, eruptRocks ? "桜島 噴火！　噴石に注意" : "桜島 噴火！", 960, 184, 30, "#ffb060", RB.UI.font, "#100c1c", 6);
}
// 名物の名前など（popups の label: true。45_fx_bullets.js の popupLabel が入れる。入れていない間は、何も描かない）
function hudLabels(g) {
  for (const p of popups) {
    if (!p.label || !p.text) continue;
    if (p.t < 8 && p.t % 2 === 0) continue;
    const w = hudTextW(g, p.text, 26), x = clamp(p.x * 6, 12 + w / 2, 1908 - w / 2);
    hudTextRect(g, p.text, x, Math.round(p.y * 6) + 26, 26, p.color || "#ffffff", RB.UI.font, "#100c1c", 6);
  }
}
// 吹き出し（speech = { who, text, t, dur }。40_state.js の sayAs が入れる）。1 個だけ
function hudSpeech(g) {
  const sp = speech;
  if (!sp || !sp.text || paused) return;      // ポーズ中は出さない（ほかのステージと同じ。2026-12-22）
  if (sp.t < 8 && sp.t % 2 === 0) return;      // 消えぎわは点滅
  const who = HUD_WHO[sp.who] ? sp.who : "tamarin", inf = HUD_WHO[who];
  if (who !== "saki" && !player.alive) return;
  const an = speechAnchor(who);
  if (!an) return;
  const U = RB.UI, ax = an.x * 6, ay = an.y * 6, h = 50, w = Math.ceil(hudTextW(g, sp.text, 30)) + 32;
  const bx = clamp(Math.round(ax - w / 2 + 36), 12, 1920 - 12 - w);
  const above = ay - 78 >= 66;      // 上の帯にかかるときは、下に出す
  const by = Math.round(above ? ay - 78 : ay + 114);
  const nw = inf.name ? Math.ceil(hudTextW(g, inf.name, 20)) + 14 : 0;      // 名札（板の左上のふちに乗せる小さな札）の幅
  const txMin = !above && nw && w >= nw + 70 ? bx + nw + 36 : bx + 22;      // 下に出たときは、しっぽ（上向き）が名札に重ならないように
  const tx = clamp(Math.round(ax + 18), txMin, bx + w - 22);
  const fill = "rgba(255,250,240,0.85)";
  U.panel(g, bx, by, w, h, 10, fill, inf.col, 4);
  // しっぽ（上に出たときは下向き、下に出たときは上向き）
  const ty = above ? by + h : by, dir = above ? 1 : -1;
  g.fillStyle = "#fffaf0"; g.beginPath(); g.moveTo(tx - 11, ty - dir * 2); g.lineTo(tx + 11, ty - dir * 2); g.lineTo(tx, ty + dir * 18); g.closePath(); g.fill();
  g.strokeStyle = inf.col; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath(); g.moveTo(tx - 11, ty + dir * 2); g.lineTo(tx, ty + dir * 18); g.lineTo(tx + 11, ty + dir * 2); g.stroke();
  U.T(g, sp.text, bx + w / 2, by + 36, 30, "#2a1a34", "center", U.font);
  if (nw) {
    g.fillStyle = "#120a30"; g.fillRect(bx + 12, by - 16, nw, 26);
    g.fillStyle = inf.col; g.fillRect(bx + 12, by + 8, nw, 2);
    U.T(g, inf.name, bx + 19, by + 4, 20, inf.col, "left", U.font);
  }
  hudRects.push(nw ? [bx, by - 16, w, h + 16] : [bx, by, w, h]);
}
// 交錯の題字（bombT 90 → 0。本編の合体技の題字と同じ見た目。顔の帯は出さない）
function hudCross(g) {
  if (bombT <= 0) return;
  const U = RB.UI, t = 90 - bombT, sp = 150 + Math.max(0, 26 - t) * 24;
  const ch = ["紅", "蒼", "交", "錯"], cc = ["#ff4a5e", "#37e6ff", "#ffffff", "#ffffff"], st = ["#ffffff", "#ffffff", "#ff4a5e", "#37e6ff"];
  g.save();
  g.globalAlpha = clamp(t / 10, 0, 1) * (t > 68 ? clamp((90 - t) / 22, 0, 1) : 1);
  // [まとめ] 画面の上半分で撃ったとき（crossY。51_party.js）は、題字を下へ出す。二人の「紅蒼――」「――交錯！」の吹き出し（自機の上）と重ならないように
  const by = crossY < 90 ? 800 : 330;
  for (let i = 0; i < 4; i++) U.T(g, ch[i], 960 + (i - 1.5) * sp, by, 150, cc[i], "center", U.MIN, st[i], 10);
  U.T(g, "C R O S S   R E B E L L I O N", 960, by + 62, 30, "#ffffff", "center", U.SERIF, "#120a30", 6);
  g.restore();
}
// 口上の字（omenT 130 → 0。暗幕は絵の中。80_screen.js）。ふるえの乱数は、描くとき用の rbDrawRng（ゲームの乱数の順番を変えない）
function hudOmen(g) {
  if (!(omenT > 0 && omenT < 130)) return;
  const msg = omenT >= 70 ? "―― 操縦信号 途絶 ――" : "機竜、暴走";
  const jit = function (n) { return Math.round((rbDrawRng() * 2 - 1) * n) * 6; };
  const jx = jit(1), jy = jit(1);
  g.font = "bold 64px " + RB.UI.MIN; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.fillStyle = "rgba(200,20,30,0.35)";      // 赤い残像
  g.fillText(msg, 960 + jx + jit(2), 552 + jy + jit(2));
  g.fillStyle = "#000000";
  g.fillText(msg, 960 + jx + 6, 552 + jy + 6);
  g.fillText(msg, 960 + jx - 6, 552 + jy - 6);
  g.fillStyle = Math.floor(frameCount / 3) % 5 === 0 ? "#ff4838" : "#c01828";
  g.fillText(msg, 960 + jx, 552 + jy);
}
// 「つづきから」（rbResumeT）と「LEVEL UP!　HP かいふく」（90f）。題のカードや噴火の速報が出ている間は、その下へずらす
function hudNotice(g) {
  const U = RB.UI;
  let y = introT > 0 ? 384 : eruptMsgT > 0 ? 246 : 200;
  if (rbResumeT > 0 && !(rbResumeT < 16 && rbResumeT % 4 < 2)) { hudTextRect(g, "つづきから", 960, y, 40, "#ffffff", U.font, "#3a1470", 8); y += 52; }
  const lt = frameCount - hudLvAt;
  if (lt >= 0 && lt < 90 && !(lt > 74 && lt % 4 < 2)) hudTextRect(g, "LEVEL UP!　HP かいふく", 960, y, 40, lt % 8 < 4 ? "#ffe04a" : "#ffffff", U.font, "#120a30", 8);
}
// 字の四角（まわり 18px を足す）の上にいる敵弾を、6 倍で描きなおす（位置決めは 05_tools.js の blit と同じ丸め）。帯（y 0〜60）は対象にしない
function hudBullets(g) {
  if (!hudRects.length || !eBullets.length) return;
  g.imageSmoothingEnabled = false;
  for (const b of eBullets) {
    const cx = b.x * 6, cy = b.y * 6;
    let on = false;
    for (const r of hudRects) {
      if (cx >= r[0] - 18 && cx <= r[0] + r[2] + 18 && cy >= r[1] - 18 && cy <= r[1] + r[3] + 18) { on = true; break; }
    }
    if (!on) continue;
    const s = bulletSprite(b.c, b.core, b.r + 1);
    g.drawImage(s, rnd(b.x - s.width / 2) * 6, rnd(b.y - s.height / 2) * 6, s.width * 6, s.height * 6);
  }
}
// ポーズの画面
function hudPause(g) {
  const U = RB.UI;
  const b = U.pause(g, { rows: HUD_KEYS });
  U.T(g, "紅: 広がる重い弾　　蒼: まっすぐ速い連射　　紅蒼交錯は、ゲージ 1 本・二人そろって", 960, b + 54, 28, "#ffffff", "center", U.font, "#120a30", 5);
  U.T(g, "当たるのは、竜の頭の小さな点だけ", 960, b + 100, 28, "#ffe8a0", "center", U.font, "#120a30", 5);
  if (!RB.input.touchOn) U.T(g, "オート連射: " + (kbAutoFire ? "ON" : "OFF") + "（J で切りかえ）", 960, b + 146, 28, kbAutoFire ? "#7cd8a8" : "#c8c0f0", "center", U.font, "#120a30", 5);
}

// RB.Shooter.drawHud から。G.state が 'shoot'・'clear'・'gameover' の間、毎コマ（会話の間は呼ばれない）
function hudDraw(g) {
  hudRects = [];
  if (G.state === 'shoot' && state === "play") {
    hudBand(g, false);
    if (boss && !boss.entering && boss.name) RB.UI.T(g, boss.name, 162, 132, 24, "#e8d8f8", "left", RB.UI.font, "#120a30", 5);      // ボスの名前（体力の線の下）
    hudLabels(g);
    hudErupt(g);
    hudWarning(g);
    hudIntro(g);
    hudSpeech(g);
    hudCross(g);
    hudOmen(g);
    hudNotice(g);
    hudBullets(g);
  } else if (G.state === 'shoot' && state === "clear") hudBand(g, true);      // クリアの前の 90f: 上の帯だけ
  g.globalAlpha = 1;
  if (G.fade > 0) { g.fillStyle = 'rgba(5,4,15,' + G.fade + ')'; g.fillRect(0, 0, 1920, 1080); }
  if (paused && state === "play" && G.state === 'shoot') hudPause(g);
}
// RB.Shooter.drawOver から（90_main.js が、ゲームオーバーとクリアの画面の「上」に描くために呼ぶ）。クリアの画面にだけ、名物図鑑と謝辞を足す
function hudOver(g) {
  if (G.state !== 'clear') return;
  const U = RB.UI, t = G.stateT;
  g.save();
  if (t > 110) {      // 名物図鑑（今回食べた種類。まだの物は影絵）
    let n = 0;
    for (const v of meibutsuGot) if (v > 0) n++;
    g.globalAlpha = Math.min(1, (t - 110) / 12);
    U.T(g, "鹿児島名物 " + n + "/" + MEIBUTSU.length, 960, 880, 26, "#ffe8a0", "center", U.font, "#120a30", 5);
    g.imageSmoothingEnabled = false;
    const x0 = 960 - (MEIBUTSU.length * 64 - 16) / 2;
    for (let k = 0; k < MEIBUTSU.length; k++) {
      const m = MEIBUTSU[k], s = meibutsuGot[k] > 0 ? m.spr : m.dark, sc = Math.max(1, Math.floor(48 / Math.max(s.width, s.height)));
      g.drawImage(s, Math.round(x0 + k * 64 + (48 - s.width * sc) / 2), Math.round(900 + (48 - s.height * sc) / 2), s.width * sc, s.height * sc);
    }
  }
  if (t > 30) {      // 元の作品の作者への謝辞（消えずに出しておく）
    g.globalAlpha = 0.8;
    U.T(g, "SpecialThanks Green4", 1896, 1062, 24, "#c8c0f0", "right", U.font, "#120a30", 4);
  }
  g.restore();
}
// クリアの評価（RB.Shooter.grade から。クリアの画面の間、毎フレーム呼ばれる。何度呼んでも同じ値）。4 つの項目を 0〜3 点で数える（合計 12 点）
//   TIME（G.stg.time。会話とポーズの間は進まない）: 160 秒まで 3 点、190 秒まで 2 点、225 秒まで 1 点
//   SCORE: 30 万点から 3 点、20 万点から 2 点、10 万点から 1 点　　MAX CHAIN: 30 から 3 点、15 から 2 点、8 から 1 点
//   被弾: 2 回まで 3 点、5 回まで 2 点、9 回まで 1 点。そこから、やり直した回数（G.stg.retry）を引く
//   ランク: 合計 11 以上 S・8 以上 A・5 以上 B・3 以上 C・ほか D（本編と同じ）
function hudGrade() {
  const s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0;
  const tp = sec <= 160 ? 3 : sec <= 190 ? 2 : sec <= 225 ? 1 : 0;
  const sp = score >= 300000 ? 3 : score >= 200000 ? 2 : score >= 100000 ? 1 : 0;
  const cp = maxChain >= 30 ? 3 : maxChain >= 15 ? 2 : maxChain >= 8 ? 1 : 0;
  const hp = Math.max(0, (rbHits <= 2 ? 3 : rbHits <= 5 ? 2 : rbHits <= 9 ? 1 : 0) - retry);
  const total = tp + sp + cp + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
  return {
    rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['SCORE', String(score), sp], ['MAX CHAIN', 'x' + maxChain, cp], ['被弾', rbHits + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]],
    total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D'
  };
}
// 始まり・再開のとき（RB.Shooter.start の頭から）: F が持つ時計（LEVEL UP! の表示・覚えているレベル・顔の「ダメージ」）を始めに戻す
function hudReset(fromCkpt) {
  hudRects = [];
  hudLv = (G.pl && G.pl.lv) || 0; hudLvAt = -9999;
  hudHpSeen.kurenai = -1; hudHpSeen.aoi = -1;
  hudHurtAt.kurenai = -9999; hudHurtAt.aoi = -9999;
}
// ==== stg/90_rebell.js ====
// REBELL へのつなぎ（新規。元の作品には無い）: RB.Shooter = 90_main.js・50_game.js から呼ばれる口。
//   元の殻（タイトル・自前のループ・キーとタッチのリスナー・最高点の保存・結果の画面）の代わりを、ここに置く。
//   G.state: 'shoot' = 遊んでいる間（update）。'talk' / 'clear' / 'gameover' の間は idle（背景・粒・花火だけ進める）。描くのはどの間も draw
//   流れ（設計書 C.5・C.6）: start →（地上の会話 kiire = 本編の絵。rbActive は false のまま）→ rebellFly（空の会話 kiire_fly = 止まった戦場の上）→ rebellBegin（出撃）
//     → 中ボスがいなくなる（checkpointSet = 再開の地点）→ ボスが定位置に着く（rebellBossMeet = 会話 kiire_boss）→ 暴走を倒す（rebellEnd → 90f → 会話 kiire_end → rebellClear）
//   会話のキー（kiire / kiire_fly / kiire_boss / kiire_end）は名前だけ使う。RB.TALKS に無ければ、会話なしで先へ進む
/* ---------------- REBELL へのつなぎ ---------------- */
let rbActive = false;          // start から stop まで true（RB.Shooter.on()）
let rbHits = 0;                // 被弾の数（クリアの評価）
let rbBgm = null;              // いま鳴らしている曲の名前（city / midboss / boss）
let rbDrawRng = Math.random;   // 描くときだけ使う乱数（画面ゆれ・口上の文字のふるえ）。ゲームの乱数 rng() の順番を、描いた回数で変えないため
let rbSeed = null;             // 確認用の乱数の種（RB.Shooter.seed）。null = ふだんの Math.random
let rbMid = null, rbMidCtx = null;   // SCALE が 3・5 のときの中間キャンバス（320x180 を整数倍に広げたもの）
// 担当の間の約束の入れ物（設計書 0.5）。入れるのは、この断片（と 65_boss.js から呼ぶ checkpointSet）だけ
let rbFlashT = 0, rbResumeT = 0, rbCkpt = 0;   // 白い幕の残りコマ（F が絵の中に描く）/「つづきから」の残りコマ（F）/ 再開の地点（0 = 最初から、1 = 中ボスの後）
let rbTalked = {};             // 見おわった会話（{ boss: true } など。A がひとことを出すかどうかにも使う）。start(false) でだけ消す
let rbSnap = null;             // 再開の地点で覚えた成績 { score, killCount, maxChain, extendIdx, hits, got }
let rbEndT = 0;                // 暴走を倒してから、クリアの前の会話までの残りコマ（90 → 0）
// ---- 切りかえられる決まり（ここの定数を直すだけ）----
// 始めの HP の決まり。true = ステージの頭で二人とも全回復（倒れていた子も起きる）/ false = 前のステージの HP を持ち越す（倒れている子は倒れたまま）。
//   A の partyStart(false) が何をしても、ここの決まりが勝つ（true なら先に全回復しておき、false なら partyStart のあとで元の値に戻す）。
//   ゲームオーバーからの「つづける」は、どちらでも全回復（本編の R.continueGame がやる）
const RB_START_FULL = true;
// 再開の地点から始めるときのパワー（中ボスが P を落とすぶん）
const RB_CKPT_POWER = 3;

// 乱数の元を決める。種があれば、その種の列の頭から（start のたびに呼ぶので、やり直しても同じ出かたになる）
function rebellSeed() {
  if (rbSeed === null) { rngSrc = Math.random; rbDrawRng = Math.random; return; }
  rngSrc = RB.rng(rbSeed); rbDrawRng = RB.rng((rbSeed ^ 0x5bd1e995) >>> 0);
}

// 結果の画面にするコマに、ひとこと（speech）と名物の名前のポップ（label）を消す。中の時計が止まるので、消さないと結果の画面の下にずっと残る
function rebellHush() { speech = null; popups = popups.filter(p => !p.label); }
// やられた（updatePlayer から。50_player.js）: REBELL のゲームオーバーの画面へ。決定 → R.continueGame → R.startStage(番号, true) → RB.Shooter.start(true)（中ボスを越えていれば、その後から）
function rebellGameOver() { rebellHush(); G.state = 'gameover'; G.stateT = 0; RB.bgm('gameover'); rbBgm = null; }
// クリア（クリアの前の会話のあと。会話が無ければ rebellEndTalk からすぐ）: REBELL の評価の画面へ。決定 → R.stageGrade（= RB.Shooter.grade）→ 第2章のマップ
function rebellClear() { RB.bgm('clear'); G.state = 'clear'; G.stateT = 0; rbBgm = null; }
// 暴走（または時間切れのボス）の爆発が終わったコマ（updateBoss から。65_boss.js。中の旗 state は、呼ぶ側が "clear" にしてある）:
//   曲を道中の曲へ戻し（ボスの曲のまま会話にしない）、90f 待つ。待つのは RB.Shooter.update の「中が play でない」枝（G.state は 'shoot' のまま）
//   [まとめ] 飛んでいる途中の弾は消す（止まった戦場に、弾の列が残ったまま会話とクリアの画面になるので）
function rebellEnd() { rebellHush(); pBullets = []; eBullets = []; rbEndT = 90; rbBgm = null; RB.bgm((G.S && G.S.bgm) || 'city'); }
// 90f たったコマ: 倒れている子を HP 1 で起こして（会話は、倒れている子の台詞を抜いてしまうので。クリアボーナスの計算は済んでいる）、会話 kiire_end → rebellClear
function rebellEndTalk() {
  const C = G.pl && G.pl.chars;
  if (C) for (const k of ['kurenai', 'aoi']) { const c = C[k]; if (c && c.down) { c.down = false; c.hp = Math.max(1, c.hp || 0); } }
  if (rebellHasTalk('kiire_end')) RB.beginTalk('kiire_end', { mid: true, onEnd: rebellClear });      // 会話の終わり（finish）は G.state を 'play' にしてから onEnd を呼ぶ。rebellClear が 'clear' にする
  else rebellClear();
}
// その会話が RB.TALKS にあって、いま出せる台詞が 1 つ以上あるか（倒れている子の台詞は R.beginTalk が抜く。全部抜けると会話が落ちるので、先に確かめる）
function rebellHasTalk(key) {
  const L = RB.TALKS && RB.TALKS[key], C = (G.pl && G.pl.chars) || {};
  if (!L || !L.length || !RB.beginTalk) return false;
  return L.some(ln => !(C[ln.who] && C[ln.who].down) && ln.who !== 'mako');
}
// 遊んでいる途中の会話（ボスの前）。無ければ、すぐ fn。ある間は G.state が 'talk' で、RB.Shooter.idle が「中が play なら何もしない」ので、弾も敵も止まる。
//   絵はシューティングの画面のまま、上に会話の帯が出る。終わったら 'shoot' に戻して fn
function rebellTalk(key, fn) {
  if (!rebellHasTalk(key)) { if (fn) fn(); return false; }
  RB.beginTalk(key, { mid: true, onEnd: function () { G.state = 'shoot'; G.stateT = 0; clearKeys(); if (fn) fn(); } });
  return true;
}
// ボスが定位置に着いたコマ（updateBoss から。65_boss.js）: 初回だけ会話 kiire_boss（機竜と背の機兵が画面にいる所で話す）。
//   もう見ている（やり直し）か、会話が無いときは、紅のひとことだけ
function rebellBossMeet() {
  let talked = false;
  if (!rbTalked.boss) {
    rbTalked.boss = true; clearEBullets(false);
    // 会話の間は中の時計が止まる。登場直後の無敵（30f の点滅）のままだと、点滅の「消えているコマ」で止まって機竜が見えなくなるので、
    //   無敵は会話のあとに付けなおす（会話が無いときは、すぐ付けなおすので元と同じ）
    const b = boss; if (b) b.invul = 0;
    // [直し] 会話に入るコマに、止まったまま残って見えるものを片づける: 飛んでいる途中の自機弾の列、被弾の画面ゆれ（shake は updateGame でしか減らない）、ヒットストップ、
    //   交錯の光（bombT）、席を入れかわる途中の二人。粒・爆発・数字のポップは、会話の間も idle が進める（下の RB.Shooter.idle）
    if (rebellHasTalk('kiire_boss')) { pBullets = []; shake = 0; freezeT = 0; bombT = 0; riderSwapT = 0; player.muzzleT = 0; }
    talked = rebellTalk('kiire_boss', function () { player.inv = Math.max(player.inv, 60); if (b && boss === b) b.invul = 30; });
  }
  if (!talked) sayAs('kurenai', 'また あの機械兵！', 70, true);
}
// 再開の地点（updateBoss から。中ボスを倒したコマ・中ボスが画面の外へ逃げたコマ）: ここまでの成績を覚える
function checkpointSet() {
  rbCkpt = 1;
  rbSnap = { score: score, killCount: killCount, maxChain: maxChain, extendIdx: extendIdx, hits: rbHits, got: meibutsuGot.slice() };
}
// 被弾（killPlayer から。50_player.js）
function rebellHit() { rbHits++; if (G.stg) G.stg.hurts++; }
// 曲: 道中 = city（ステージのデータの bgm。40_stage.js）、中ボス = midboss、ボスと裏ボス（口上の間も）= boss。
//   REBELL が知っている名前だけを使う（知らない名前は無視されて、前の曲が鳴りつづける）
function rebellBgm() {
  if (state !== "play") return;
  const want = boss ? (boss.isMid ? 'midboss' : 'boss') : omenT > 0 ? 'boss' : ((G.S && G.S.bgm) || 'city');
  if (want !== rbBgm) { rbBgm = want; RB.bgm(want); }
}
// 空の場面（地上の会話 kiire の終わりから）: ここからシューティングの絵（止まった戦場 = 夕焼けの空と幼竜）。白い幕が 40f で引き、その上で会話 kiire_fly → 出撃
function rebellFly() {
  rbActive = true; rbFlashT = 40;
  if (rebellHasTalk('kiire_fly')) RB.beginTalk('kiire_fly', { mid: true, onEnd: function () { rebellBegin(false); } });
  else rebellBegin(false);
}
// 出撃（G.state を 'shoot' にするのは、いつもここ）。fromCkpt = 再開の地点（中ボスの後）から。
//   はじめから: 元の startGame（全部を初期値へ → play → 地名のテロップ → 出撃のひとこと）。
//   再開: 全部を初期値にしてから、台本・パワー・成績だけを再開の地点の値にする。題のカード・白い幕・出撃のひとことは出さない（F が「つづきから」を出す）
function rebellBegin(fromCkpt) {
  const tr = state === "ready" ? player.trail : null;      // 始まる前の会話の間にたなびかせた体（idle）を、そのまま引きつぐ（絵だけ。出撃の瞬間に体が消えないように）
  // 会話の間の idle は、背景を進め、ゲームと同じ乱数も使う。種を決めてある（確認の）ときは、ここで頭出しと背景をやり直して、
  //   会話を何コマ見たかで先の出かたが変わらないようにする（会話なしの始まり方と同じ中身になる）。ふだん（種なし）は何も変えない（背景は会話の間の続きのまま）
  if (tr && rbSeed !== null) { rebellSeed(); resetBg(false); }
  if (fromCkpt && rbCkpt && rbSnap) {
    resetGame(); state = "play";      // 敵・敵弾・自機弾・アイテム・粒・予約・印・ボス・お助け・口上・嵐を空に。自機は (40, 90)・無敵 120f
    stageFrame = MID_AT * 60 + 1;      // 中ボスの出来事（MID_AT 秒）の次のコマ
    evIdx = 0; while (evIdx < stageEvents.length && stageEvents[evIdx].t <= MID_AT * 60) evIdx++;
    power = RB_CKPT_POWER;
    score = rbSnap.score; displayScore = score; killCount = rbSnap.killCount; maxChain = rbSnap.maxChain; extendIdx = rbSnap.extendIdx; chain = 0; chainT = 0;
    meibutsuGot = rbSnap.got.slice();
    rbHits = rbSnap.hits;      // 被弾の数は、再開の地点の値へ戻す（評価を下げるのは、やり直しの回数 G.stg.retry だけ）
    ferryTimer = 120;          // 2 秒で咲が来る
    introT = 0; speech = null; speechCd = 0; rbFlashT = 0;
    rbResumeT = 90;
  } else {
    startGame();
    rbFlashT = Math.max(rbFlashT, 16);      // 出撃の短い白い幕（空の会話のあとなら、40f の幕の残りのまま）
  }
  if (tr) player.trail = tr;
  G.state = 'shoot'; G.stateT = 0;
  rebellBgm();
}

// 遊んでいないコマ（会話・ポーズ・結果の前の間）は、タッチのなぞり（RB.input.drag。G が 00_core.js に足す）のたまった動きを捨てる。無ければ何もしない
function rebellDragDrop() { const d = RB.input && RB.input.drag; if (d) { d.dx = 0; d.dy = 0; } }
// [まとめ] 会話の間、幼竜を「会話の帯にかくれない所」へ、すべるように動かす（止まった戦場の上の会話で、顔のカットイン（上）や台詞の枠（下）の後ろに自機が入ってしまうので）。
//   カットインの下のはしは 73 ドット、台詞の枠の上のはしは 133 ドットあたり（SCALE によらない）。体の軌跡と子龍も一緒に動かす。ゲームの乱数は使わない
function rebellGlide(tx, ty) {
  if (!player.alive) return;
  const dx = (tx - player.x) * 0.08, dy = (ty - player.y) * 0.08;
  player.x += dx; player.y += dy;
  for (const o of player.optPos) { o.x += dx; o.y += dy; }
  trailPush(player.trail, player.x, player.y, 80);
}
// 確認用: [紅の hp, 蒼の hp]
function rebellHpPair() { const C = G.pl && G.pl.chars; return C ? [C.kurenai.hp, C.aoi.hp] : null; }

DEBUG.hurt = function () { if (state === "play") { player.inv = 0; killPlayer('bullet'); } };      // 確認用: 1 発ぶんの傷を受ける
RB.Shooter = {
  hudOnResult: true,      // 結果の画面でも呼ぶ（暗転 G.fade だけを描く。遊んでいる間の表示は、hudDraw が外す）
  debug: DEBUG,      // 確認用。debug.god = true なら被弾しない
  // シューティングの画面を出している間 true（compose と update が見る）。マップなどへ出ると、90_main.js が stop() を呼んで false になる
  spot: function () { return rbCkpt; },      // いまの再開の地点（58_ease.js）
  on: function () { return rbActive && !!G.S && !!G.S.shooter; },
  paused: function () { return rbActive && paused && state === "play"; },      // ポーズのメニュー（90_main.js）が読む。2026-12-12
  // R.startStage の最後から。
  //   start(false, talk) = マップから。はじめから。talk = ステージの前の会話の名前（RB.TALKS にあるときだけ。地上の場面 → 空の場面 → 出撃）
  //   start(true) = ゲームオーバーからの「つづける」（R.continueGame。会話なし。二人は全回復ずみ）。中ボスを越えていれば（rbCkpt が 1）、その後から。まだなら最初から
  start: function (fromCheckpoint, talk) {
    const fromCk = !!fromCheckpoint;
    rbBgm = null; rbFlashT = 0; rbResumeT = 0; rbEndT = 0;
    frameCount = 0; animT = 0; shotSfxT = -4;      // resetGame が戻さない時計（元の作品は、やり直しても進んだまま）
    // ゲームオーバーから「つづける」で最初からやり直すときは、クリアの評価の TIME（G.stg.time）も 0 から。
    //   R.startStage は、つづけるとき G.stg を残す（やり直しの回数 retry を数えるため）ので、前の回の時間が足されたままになる。
    //   再開の地点（rbCkpt が 1）からのときは、引きつぐ
    if (fromCk && !rbCkpt && G.stg) G.stg.time = 0;
    clearKeys();
    rebellSeed();   // 種を決めてあれば、その列の頭から（ふだんは何も変わらない）
    G.card = null; G.toast = null; G.flash = 0; G.cam.shake = 0;      // 前のステージの知らせ・白い幕・画面ゆれを持ちこまない
    // 始めの HP の決まり（RB_START_FULL。この断片の頭）
    const C = G.pl && G.pl.chars, pair = C ? [C.kurenai, C.aoi] : [];
    let keep = null;
    if (!fromCk && RB_START_FULL) pair.forEach(function (c) { if (c) { c.down = false; c.hp = c.max; } });
    else if (!fromCk) keep = { who: G.pl.who, v: pair.map(function (c) { return c ? [c.hp, c.down] : null; }) };
    partyStart(fromCk); hudReset(fromCk);      // 二人の HP・薬・交錯ゲージ（51_party.js）と、HUD の時計（85_hud.js）を始めの値へ
    if (keep) { pair.forEach(function (c, i) { if (c && keep.v[i]) { c.hp = keep.v[i][0]; c.down = keep.v[i][1]; } }); G.pl.who = keep.who; }
    if (!fromCk) {
      rbCkpt = 0; rbSnap = null; rbTalked = {}; rbHits = 0;
      resetBg(false);      // 背景の動くもの（20_background.js）
      if (talk && rebellHasTalk(talk)) {
        // 地上の場面: rbActive を false のままにする → on() が false → 90_main.js は本編の絵（喜入の岸壁と立ち姿）を描く。
        //   mid = 章の題と曲（R.openStage）を出さない。終わったら rebellFly（空の場面）
        rbActive = false;
        resetGame(); state = "ready";      // 敵・敵弾・遅延実行の予約・印・ボス・台本の位置などを空に（40_state.js）
        RB.beginTalk(talk, { mid: true, onEnd: rebellFly });
      } else { rbActive = true; rbFlashT = 40; rebellBegin(false); }
    } else {
      rbActive = true;
      if (rbCkpt && rbSnap) { resetBg(true); rebellBegin(true); }      // 中ボスの後から
      else { rbCkpt = 0; rbSnap = null; rbHits = 0; resetBg(false); rebellBegin(false); }      // 最初から（題のカードも出る）
    }
  },
  // シューティングを止めて、中身を捨てる。次の start まで on() は false。再開の地点（rbCkpt・rbSnap）と見おわった会話（rbTalked）は残す（次の start(false) が消す）
  stop: function () {
    rbActive = false; state = "idle"; paused = false; rbBgm = null; rbFlashT = 0; rbResumeT = 0; rbEndT = 0;
    G.toast = null;      // 経験値で出た本編の「LEVEL UP!」の知らせを、次のステージへ持ちこまない
    delayed = []; marks = []; enemies = []; eBullets = []; pBullets = []; items = []; particles = []; exps = []; popups = []; fireworks = [];
    boss = null; ferry = null; speech = null;
    clearKeys();
  },
  // G.state === 'shoot' の間、毎フレーム 1 回（90_main.js の update。I.poll() のあと）。ポーズも、ここで扱う
  update: function () {
    const inp = RB.input;
    if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }      // R.startStage が暗幕を 1 にしている。自分で明ける
    G.t++;
    syncMuted();
    if (rbFlashT > 0) rbFlashT--;      // 白い幕（F が絵の中に描く）
    if (rbResumeT > 0) rbResumeT--;    // 「つづきから」（F が HUD の層に描く）
    if (state !== "play") {      // 中がもう終わっている（暴走を倒したあとの 90f）・まだ始まっていない: 背景・粒・花火だけ進む
      rebellDragDrop();
      if (state === "clear" && rbEndT > 0) rebellGlide(56, 100);      // クリアの前の会話にそなえて、左のまん中へ
      tick();
      if (state === "clear" && rbEndT > 0 && --rbEndT === 0) rebellEndTalk();      // クリアの前の会話 → REBELL のクリアの画面
      return;
    }
    if (inp.hit.pause) { paused = !paused; RB.snd('select'); }
    else if (paused && inp.hit.ok) { paused = false; RB.snd('select'); }
    else if (paused && inp.hit.attack) { kbAutoFire = !kbAutoFire; RB.snd('select'); }      // ポーズ中のショットのキー: オート連射の切りかえ（表示は F）
    if (paused) { rebellDragDrop(); tick(); return; }      // ポーズ中: 元の tick は stateT だけを進める（中の時間・G.time は止まる）
    pollKeys();
    const k0 = killCount;      // ボムを押した瞬間の一撃（tryBomb の中の killEnemy）で倒した敵も G.kills に入るよう、partyInput より前で覚える
    partyInput(inp);      // 「押した瞬間」の操作（51_party.js。いまは元のボムだけ）。ヒットストップ（freezeT）で更新を飛ばすコマでも取りこぼさないよう、tick より先に読む
    tick();      // 元の 1 コマ: ヒットストップ（freezeT）か updateGame
    G.time++; if (G.stg) G.stg.time++;
    if (killCount > k0) G.kills = (G.kills || 0) + (killCount - k0);
    rebellBgm();
  },
  // 会話・クリア・ゲームオーバーの間、毎フレーム 1 回（90_main.js の update）: 背景と粒と花火だけ進める（元の tick の、play でない枝）
  idle: function () {
    syncMuted();
    if (rbFlashT > 0) rbFlashT--;      // 白い幕は、会話の間も引いていく（空の場面 kiire_fly の頭）
    rebellDragDrop();
    if (state === "play") { if (G.state === 'talk') { rebellGlide(player.x, clamp(player.y, 88, 120)); updateParticles(); } return; }      // 遊んでいる途中の会話（ボスの前 kiire_boss）: 弾も敵も止めたまま（自機だけ、帯にかくれない高さへ）
    if (state === "clear" && G.state === 'talk') rebellGlide(56, 100);
    tick();
    if (state === "ready") trailPush(player.trail, player.x, player.y, 80);      // 始まる前の会話の間も、幼竜の体としっぽを後ろへたなびかせる（絵だけ。出撃のとき resetGame が作り直す）
  },
  // 表示用のキャンバス F（480 * SCALE x 270 * SCALE）の全面に描く。320x180 の裏キャンバスを 1.5 * SCALE 倍で映す。
  //   SCALE 2・4 = 3 倍・6 倍: 最近傍のまま（ドットがそろう）。
  //   SCALE 3・5 = 4.5 倍・7.5 倍: 先に 4 倍・7 倍へ最近傍で広げた中間キャンバスを作り、そこから なめらかに伸ばす（ドットの太さをふぞろいにしない）。
  //   SCALE は遊んでいる途中で変わりうる（窓の大きさ）ので、毎回見る。終わりに F の変換・不透明度・合成・補間を戻す（このあと HUD や会話が描かれる）
  draw: function (F, SCALE) {
    const keep = rngSrc; rngSrc = rbDrawRng;
    try { draw(); } finally { rngSrc = keep; }
    const k = 1.5 * SCALE, ki = Math.floor(k), dw = RB.W * SCALE, dh = RB.H * SCALE;
    F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over';
    if (k === ki) { F.imageSmoothingEnabled = false; F.drawImage(canvas, 0, 0, dw, dh); }
    else {
      if (!rbMid || rbMid.width !== W * ki) { rbMid = document.createElement('canvas'); rbMid.width = W * ki; rbMid.height = H * ki; rbMidCtx = rbMid.getContext('2d'); }
      rbMidCtx.imageSmoothingEnabled = false; rbMidCtx.drawImage(canvas, 0, 0, W * ki, H * ki);
      const q = F.imageSmoothingQuality;      // 'low' = となりどうしをまぜるだけの補間。'high' にすると、明るいドットのふちに暗いにじみが出た（確認ずみ）
      F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'low'; F.drawImage(rbMid, 0, 0, dw, dh);
      F.imageSmoothingQuality = q;
    }
    F.imageSmoothingEnabled = false;
  },
  // HUD の層（1920x1080 の仮想座標）。中身は 85_hud.js の hudDraw
  drawHud: function (g) { hudDraw(g); },
  // ゲームオーバーとクリアの画面（REBELL のもの）の「上」に描く口。90_main.js が、その 2 つを描いたあとで呼ぶ。中身は 85_hud.js の hudOver
  drawOver: function (g) { hudOver(g); },
  // クリアの評価（R.stageGrade から。クリアの画面の間、毎フレーム呼ばれる。何度呼んでも同じ値）。中身は 85_hud.js の hudGrade
  grade: function () { return hudGrade(); },
  // 確認用: いまの中身（配列やオブジェクトは、生の参照。呼ぶたびに取りなおすこと。敵弾などの配列は入れかわる）
  state: function () {
    return {
      on: rbActive, state: state, paused: paused, stateT: stateT, frameCount: frameCount, animT: animT, stageFrame: stageFrame, evIdx: evIdx,
      score: score, hiScore: hiScore, displayScore: displayScore, power: power,
      hp: rebellHpPair(), who: G.pl ? G.pl.who : null, cross: crossBars(),      // 体力 = [紅の hp, 蒼の hp]、前の子、交錯ゲージ 0〜200
      ckpt: rbCkpt, snap: rbSnap, talked: rbTalked, flashT: rbFlashT, resumeT: rbResumeT, endT: rbEndT, ease: bossEase(), autoFire: kbAutoFire,
      chain: chain, chainT: chainT, maxChain: maxChain, killCount: killCount, hits: rbHits, clearBonus: clearBonus,
      freezeT: freezeT, bombT: bombT, omenT: omenT, warnT: warnT, introT: introT, shake: shake, storm: storm, bgT: bgT, bgm: rbBgm, muted: muted,
      audio: actx ? actx.state : audioFailed ? 'failed' : 'none', seed: rbSeed,      // audio = 合成音の AudioContext のようす（none = まだ作っていない）
      player: player, enemies: enemies, eBullets: eBullets, pBullets: pBullets, items: items, particles: particles, exps: exps, popups: popups,
      boss: boss, ferry: ferry, speech: speech, delayed: delayed, marks: marks, fireworks: fireworks, meibutsuGot: meibutsuGot, keys: keys, canvas: canvas
    };
  },
  // 確認用: 乱数を固定の種に替える（同じ操作なら、同じ結果になる）。引数なしで、ふだんの Math.random に戻す。
  //   種は覚えておき、start のたびにその列の頭から始めなおす（やり直しても同じ出かた）。別の出かたにしたいときは、別の種で呼びなおす
  seed: function (n) { rbSeed = (n === undefined || n === null) ? null : n; rebellSeed(); }
};
})();
