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
