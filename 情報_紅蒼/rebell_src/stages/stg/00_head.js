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
