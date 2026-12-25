'use strict';
// ============================================================
//  e3_boards.js : 黒板の板書（教科ごとの公式や、授業で書きそうな内容）と、どの部屋にどれを書くかの割りあて
//  絵は e2_seishun.js の ART に足す（1 枚 600×200。右はしは「日付・日直」らん）。板書は専用のアトラス bb に並べる。
//  式や事実は、教科書にある標準的なものだけを書く。足すときは、必ず正しさを確かめること（学校の広報物なので、誤りは出せない）。
//  卒業した人には「あったあった」と思える書きこみ（テストに出る、宿題、日直）を、これから入学する人には授業のようすが伝わる内容を。
// ============================================================
const CW = '#ffffff', CY = '#ffe9a8', CP = '#ffb9c8', CB = '#bfe0ff', CG = '#c8f0c0';     // チョークの色：白・黄・赤・青・緑
const board = (key, d) => { ART[key] = { w: BBW, h: BBH, d, bb: 1 }; };
for (const k in ART) if (/^bb/.test(k)) ART[k].bb = 1;                                     // e2_seishun.js で先に作った板書も、同じアトラスへ

// ---------- 式や図を書く道具 ----------
// 式を書く：^ のあとの 1 文字（または {…}）は上つき、_ は下つき。返り値は、書きおえた位置の x
function fm(g, s, x, y, px, c, al) {
  const seg = []; let i = 0, cur = '';
  while (i < s.length) {
    const ch = s[i];
    if (ch === '^' || ch === '_') {
      if (cur) seg.push([cur, 0]); cur = '';
      let t; if (s[i + 1] === '{') { const e = s.indexOf('}', i); t = s.slice(i + 2, e); i = e + 1; } else { t = s[i + 1]; i += 2; }
      seg.push([t, ch === '^' ? 1 : -1]);
    } else { cur += ch; i++; }
  }
  if (cur) seg.push([cur, 0]);
  const font = k => 'bold ' + (k ? px * 0.62 : px) + 'px ' + F_CH;
  let w = 0; for (const [t, k] of seg) { g.font = font(k); w += g.measureText(t).width; }
  let xx = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = c || CW;
  for (const [t, k] of seg) {
    g.font = font(k); const yy = y - k * px * 0.34;
    g.globalAlpha = 0.3; g.fillText(t, xx + 1.5, yy + 1); g.globalAlpha = 0.95; g.fillText(t, xx, yy); g.globalAlpha = 1;
    xx += g.measureText(t).width;
  }
  return xx;
}
// 分数：(x, y) を左はし・横線の高さとして書く。返り値は右はしの x
function fr(g, num, den, x, y, px, c) {
  const plain = s => s.replace(/[\^_{}]/g, ''); g.font = 'bold ' + px + 'px ' + F_CH;
  const w = Math.max(g.measureText(plain(num)).width, g.measureText(plain(den)).width) + 8;
  fm(g, num, x + w / 2, y - px * 0.62, px, c, 'center'); fm(g, den, x + w / 2, y + px * 0.66, px, c, 'center');
  g.strokeStyle = c || CW; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke();
  return x + w + 4;
}
function ul(g, x0, x1, y, c, lw) { g.strokeStyle = c || CY; g.lineWidth = lw || 2; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + 1); g.stroke(); }        // 下線
function bx(g, x, y, w, h, c) { g.strokeStyle = c || CY; g.lineWidth = 2; g.strokeRect(x, y, w, h); }                                                          // 囲み
function arw(g, x0, y0, x1, y1, c) {                                                                                                                         // 矢印
  const a = Math.atan2(y1 - y0, x1 - x0); g.strokeStyle = c || CW; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1);
  g.moveTo(x1 - 8 * Math.cos(a - 0.45), y1 - 8 * Math.sin(a - 0.45)); g.lineTo(x1, y1); g.lineTo(x1 - 8 * Math.cos(a + 0.45), y1 - 8 * Math.sin(a + 0.45)); g.stroke();
}
// 文を書いて、その中の語句に下線を引く
function ckU(g, s, x, y, px, c, word, uc) {
  ck(g, s, x, y, px, c); const i = s.indexOf(word); if (i < 0) return;
  g.font = 'bold ' + px + 'px ' + F_CH; const a = g.measureText(s.slice(0, i)).width, b = g.measureText(word).width;
  ul(g, x + a, x + a + b, y + px * 0.62, uc || CP, 2.5);
}
function axes(g, x0, y0, x1, y1, ox, oy) { g.strokeStyle = CW; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, oy); g.lineTo(x1, oy); g.moveTo(ox, y0); g.lineTo(ox, y1); g.stroke(); }   // 座標軸

// ---------- 数学 ----------
board('bbTrig', (g, w, h) => {            // 高校：三角関数の加法定理
  bbBase(g, w, h, 31); ck(g, '三角関数　加法定理', 18, 24, 21, CY);
  fm(g, 'sin(α+β) = sinα cosβ + cosα sinβ', 18, 62, 19, CW); fm(g, 'cos(α+β) = cosα cosβ − sinα sinβ', 18, 96, 19, CW);
  fm(g, 'sin^2θ + cos^2θ = 1', 30, 158, 23, CP); bx(g, 20, 136, 246, 44, CP); ck(g, '← 基本！', 276, 160, 15, CY);
  g.strokeStyle = CW; g.lineWidth = 2; g.beginPath(); g.arc(462, 128, 38, 0, 7); g.stroke(); axes(g, 414, 80, 510, 176, 462, 128);       // 単位円
  g.strokeStyle = CY; g.lineWidth = 2.5; g.beginPath(); g.moveTo(462, 128); g.lineTo(462 + 38 * 0.766, 128 - 38 * 0.643); g.stroke();
  ck(g, 'θ', 476, 119, 12, CY); ck(g, 'P', 496, 98, 13, CP); ck(g, '1', 504, 139, 11, CW); ck(g, 'O', 451, 139, 11, CW);
});
board('bbCalc', (g, w, h) => {            // 高校：微分と積分
  bbBase(g, w, h, 32); ck(g, '微分と積分', 18, 24, 21, CY);
  fm(g, "(x^n)' = nx^{n−1}", 18, 62, 25, CW);
  let x = fm(g, '∫x^n dx = ', 18, 110, 25, CW); x = fr(g, 'x^{n+1}', 'n+1', x, 110, 19, CW); x = fm(g, ' + C', x, 110, 25, CW); ck(g, '（n ≠ −1）', x + 8, 112, 14, CB);
  ck(g, '例) y = x² − 4x + 3', 18, 156, 17, CW); ck(g, "y' = 2x − 4 → x = 2 で最小", 18, 182, 16, CP);
  axes(g, 356, 26, 508, 192, 380, 150);
  g.strokeStyle = CY; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = -0.15 + i * 4.3 / 40, X = 380 + t * 30, Y = 150 - 30 * (t * t - 4 * t + 3); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke();
  ck(g, '1', 410, 162, 12, CW, 'center'); ck(g, '3', 470, 162, 12, CW, 'center'); ck(g, 'O', 370, 162, 12, CW);
});
board('bbSeq', (g, w, h) => {             // 高校：数列
  bbBase(g, w, h, 33); ck(g, '数列', 18, 24, 21, CY);
  ck(g, '等差', 18, 66, 17, CB); fm(g, 'a_n = a + (n−1)d', 66, 66, 21, CW); let x = fm(g, 'S_n = ', 300, 66, 21, CW); x = fr(g, 'n(a+l)', '2', x, 66, 18, CW); ck(g, '（l は末項）', x + 4, 68, 13, CB);
  ck(g, '等比', 18, 126, 17, CP); fm(g, 'a_n = ar^{n−1}', 66, 126, 21, CW); x = fm(g, 'S_n = ', 300, 126, 21, CW); x = fr(g, 'a(r^n−1)', 'r−1', x, 126, 18, CW); ck(g, '（r ≠ 1）', x + 4, 128, 13, CP);
  fm(g, '例) 1, 3, 5, 7, …　a = 1, d = 2 → a_{10} = 19', 18, 178, 16, CY);
});
board('bbJ1', (g, w, h) => {              // 中学 1 年：方程式
  bbBase(g, w, h, 34); ck(g, '方程式を解こう', 18, 24, 21, CY);
  ck(g, '3x + 5 = 20', 40, 62, 25, CW); ck(g, '3x = 20 − 5', 80, 99, 25, CW); ck(g, '3x = 15', 80, 136, 25, CW); ck(g, 'x = 5', 98, 174, 27, CP); ul(g, 94, 178, 190, CP, 2.5);
  ck(g, '移項すると', 300, 74, 17, CY); ck(g, '符号が変わる！', 300, 98, 17, CY); arw(g, 294, 90, 238, 100, CY);
  ck(g, '答えは もとの式に代入して', 286, 150, 15, CB); ck(g, 'たしかめよう', 286, 172, 15, CB);
});
board('bbJ2', (g, w, h) => {              // 中学 2 年：連立方程式と一次関数
  bbBase(g, w, h, 35); ck(g, '連立方程式（加減法）', 18, 24, 20, CY);
  ck(g, 'x + y = 7　…①', 32, 60, 22, CW); ck(g, '2x − y = 2　…②', 20, 92, 22, CW); ul(g, 18, 232, 110, CW);
  ck(g, '① + ②　3x = 9', 20, 132, 20, CP); ck(g, 'x = 3,  y = 4', 62, 170, 24, CP);
  ck(g, '一次関数 y = ax + b', 290, 32, 17, CB); axes(g, 300, 58, 506, 192, 380, 150);
  g.strokeStyle = CY; g.lineWidth = 3; g.beginPath(); g.moveTo(320, 178); g.lineTo(486, 78); g.stroke();
  ck(g, 'b（切片）', 388, 132, 13, CY); ck(g, '傾き a', 440, 92, 13, CY); ck(g, 'O', 368, 162, 12, CW);
});
board('bbJ3', (g, w, h) => {              // 中学 3 年：展開・因数分解・三平方の定理
  bbBase(g, w, h, 36); ck(g, '展開と因数分解', 18, 24, 20, CY);
  fm(g, '(x+a)(x+b) = x^2 + (a+b)x + ab', 18, 58, 21, CW); fm(g, 'x^2 + 5x + 6 = (x+2)(x+3)', 18, 92, 21, CP);
  ck(g, '※ たして 5、かけて 6 になる 2 つの数', 18, 118, 13, CY);
  ck(g, '三平方の定理', 18, 148, 18, CY); fm(g, 'a^2 + b^2 = c^2', 150, 150, 24, CW); fm(g, '例) 3^2 + 4^2 = 5^2', 30, 182, 17, CB);
  g.strokeStyle = CW; g.lineWidth = 2.5; g.beginPath(); g.moveTo(372, 180); g.lineTo(500, 180); g.lineTo(500, 84); g.closePath(); g.stroke(); g.strokeRect(488, 168, 12, 12);
  ck(g, '4', 436, 192, 13, CW, 'center'); ck(g, '3', 508, 132, 13, CW, 'center'); ck(g, '5', 424, 122, 13, CY, 'center');
});
// ---------- 理科 ----------
board('bbPhys', (g, w, h) => {            // 高校：等加速度直線運動と運動方程式
  bbBase(g, w, h, 37); ck(g, '等加速度直線運動', 18, 24, 20, CY);
  fm(g, 'v = v_0 + at', 18, 60, 23, CW); let x = fm(g, 'x = v_0t + ', 18, 104, 23, CW); x = fr(g, '1', '2', x, 104, 17, CW); fm(g, 'at^2', x, 104, 23, CW);
  fm(g, 'v^2 − v_0^2 = 2ax', 18, 150, 23, CW); ck(g, 'v-t グラフの面積 = 変位 x', 18, 184, 14, CB);        // 「移動距離」ではなく「変位」（向きが変わる運動では、ふたつは一致しない）
  ck(g, '運動方程式', 250, 56, 16, CB); fm(g, 'ma = F', 262, 94, 28, CP); bx(g, 250, 72, 118, 44, CP); ck(g, '← テストに出る', 252, 136, 14, CY);
  axes(g, 396, 56, 508, 184, 404, 176); g.strokeStyle = CY; g.lineWidth = 3; g.beginPath(); g.moveTo(404, 148); g.lineTo(500, 82); g.stroke();
  ck(g, 'v', 392, 60, 13, CW); ck(g, 't', 500, 188, 13, CW); ck(g, '傾き a', 440, 136, 13, CY);
});
board('bbPend', (g, w, h) => {            // 高校：単振り子の周期と、力学的エネルギーの保存
  bbBase(g, w, h, 38); ck(g, '単振り子の周期', 18, 24, 20, CY);
  let x = fm(g, 'T = 2π', 30, 76, 30, CW); const x0 = fm(g, '√', x, 78, 44, CW); x = fr(g, 'l', 'g', x0 + 2, 76, 22, CW);
  g.strokeStyle = CW; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 - 3, 46); g.lineTo(x + 2, 46); g.stroke();
  ck(g, '※ 振れ幅が小さいとき、おもりの質量や', 18, 118, 13, CP); ck(g, '　 振れ幅によらない', 18, 136, 13, CP);
  ck(g, '力学的エネルギーの保存', 18, 160, 15, CB); x = fr(g, '1', '2', 24, 184, 12, CW); fm(g, 'mv^2 + mgh = 一定', x, 184, 19, CW);
  g.strokeStyle = CW; g.lineWidth = 2; g.beginPath(); g.moveTo(396, 30); g.lineTo(506, 30); g.moveTo(450, 30); g.lineTo(488, 140); g.stroke();
  g.setLineDash([5, 5]); g.beginPath(); g.moveTo(450, 30); g.lineTo(450, 156); g.stroke(); g.setLineDash([]);
  g.fillStyle = CY; g.beginPath(); g.arc(488, 140, 10, 0, 7); g.fill(); ck(g, 'l', 480, 82, 15, CY); ck(g, 'θ', 456, 66, 12, CW);
});
board('bbWave', (g, w, h) => {            // 高校：波の基本式
  bbBase(g, w, h, 39); ck(g, '波の基本式', 18, 24, 20, CY);
  fm(g, 'v = fλ', 34, 66, 30, CP); bx(g, 22, 44, 132, 44, CP); let x = fm(g, 'f = ', 190, 66, 24, CW); fr(g, '1', 'T', x, 66, 18, CW);
  ck(g, 'v 速さ[m/s]　f 振動数[Hz]　λ 波長[m]　T 周期[s]', 18, 106, 13, CB);
  g.strokeStyle = CW; g.lineWidth = 1.5; g.beginPath(); g.moveTo(20, 158); g.lineTo(506, 158); g.stroke();
  g.strokeStyle = CY; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 240; i++) { const X = 30 + i * 1.9, Y = 158 - Math.sin(i / 240 * Math.PI * 5) * 24; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke();
  arw(g, 150, 126, 78, 126, CP); arw(g, 186, 126, 258, 126, CP); ck(g, 'λ', 168, 126, 15, CP, 'center');
});
board('bbElec', (g, w, h) => {            // 中学 2 年：オームの法則
  bbBase(g, w, h, 40); ck(g, 'オームの法則', 18, 24, 20, CY);
  fm(g, 'V = RI', 34, 66, 30, CP); bx(g, 22, 44, 136, 44, CP); ck(g, '電圧[V] = 抵抗[Ω] × 電流[A]', 176, 68, 15, CW);
  ck(g, '直列', 18, 116, 16, CB); fm(g, 'R = R_1 + R_2', 66, 116, 21, CW);
  ck(g, '並列', 18, 164, 16, CB); let x = fr(g, '1', 'R', 66, 164, 16, CW); x = fm(g, ' = ', x, 164, 21, CW); x = fr(g, '1', 'R_1', x, 164, 16, CW); x = fm(g, ' + ', x, 164, 21, CW); fr(g, '1', 'R_2', x, 164, 16, CW);
  ck(g, '電力 P = VI', 300, 112, 17, CY);
  g.strokeStyle = CW; g.lineWidth = 2; g.beginPath(); g.moveTo(340, 156); g.lineTo(340, 140); g.lineTo(396, 140); g.moveTo(446, 140); g.lineTo(500, 140); g.lineTo(500, 190); g.lineTo(340, 190); g.lineTo(340, 168); g.stroke();   // 回路
  g.strokeRect(396, 132, 50, 16); g.beginPath(); g.moveTo(326, 156); g.lineTo(354, 156); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(333, 168); g.lineTo(347, 168); g.stroke();
  ck(g, 'R', 421, 122, 13, CW, 'center'); ck(g, '＋', 316, 152, 11, CW, 'center'); ck(g, 'I →', 468, 130, 12, CP, 'center');
});
board('bbMol', (g, w, h) => {             // 高校：物質量
  bbBase(g, w, h, 41); ck(g, '物質量（mol）', 18, 24, 20, CY);
  fm(g, '1 mol = 6.0 × 10^{23} 個の粒子の集まり', 18, 60, 23, CW);                                       // 粒子の数（個）と、アボガドロ定数（/mol）は分けて書く
  let x = fm(g, 'n = ', 30, 108, 26, CP); fr(g, 'm', 'M', x, 108, 19, CP); ck(g, 'n 物質量[mol]　m 質量[g]', 150, 98, 14, CW); ck(g, 'M モル質量[g/mol]', 150, 120, 14, CW);
  ck(g, 'アボガドロ定数', 352, 98, 13, CB); fm(g, 'N_A = 6.0 × 10^{23} /mol', 352, 120, 13, CB);
  fm(g, '例) 水 H_2O 18 g → 1 mol', 18, 154, 17, CY);
  fm(g, '2H_2 + O_2 → 2H_2O', 18, 184, 19, CW); ck(g, '← 係数の比 = 物質量の比', 240, 185, 13, CB);
});
board('bbAcid', (g, w, h) => {            // 高校：酸と塩基
  bbBase(g, w, h, 42); ck(g, '酸と塩基・中和', 18, 24, 20, CY);
  fm(g, 'HCl + NaOH → NaCl + H_2O', 18, 60, 23, CW); ck(g, '酸 + 塩基 → 塩 + 水', 44, 88, 16, CY);
  fm(g, 'pH = −log_{10}[H^+]', 18, 122, 22, CP);
  g.strokeStyle = CW; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 168); g.lineTo(460, 168); for (let i = 0; i <= 14; i++) { g.moveTo(40 + i * 30, 162); g.lineTo(40 + i * 30, 174); } g.stroke();
  ck(g, '0', 40, 188, 12, CW, 'center'); ck(g, '7', 250, 188, 12, CY, 'center'); ck(g, '14', 460, 188, 12, CW, 'center');
  ck(g, '酸性', 130, 150, 14, CP, 'center'); ck(g, '中性', 250, 150, 14, CY, 'center'); ck(g, '塩基性', 370, 150, 14, CB, 'center');
});
board('bbFeS', (g, w, h) => {             // 中学 2 年：化学変化と化学反応式
  bbBase(g, w, h, 43); ck(g, '化学変化と化学反応式', 18, 24, 20, CY);
  ck(g, '鉄 + 硫黄 → 硫化鉄', 18, 62, 20, CW); fm(g, 'Fe + S → FeS', 270, 62, 23, CP);
  ck(g, '銅 + 酸素 → 酸化銅', 18, 102, 20, CW); fm(g, '2Cu + O_2 → 2CuO', 270, 102, 23, CP);
  ck(g, '質量保存の法則', 18, 146, 18, CB); ul(g, 18, 150, 158, CB); ck(g, '反応の前後で、物質全体の質量は変わらない', 18, 178, 15, CW);
});
board('bbLamp', (g, w, h) => {            // 中学：アルコールランプの使い方
  bbBase(g, w, h, 44); ck(g, 'アルコールランプの使い方', 18, 24, 20, CY);
  ['① アルコールの量をたしかめる（7〜8 分目）', '② しんの長さをたしかめる', '③ マッチの火は、横から近づける', '④ 消すときは、ふたを ななめ上からかぶせる'].forEach((s, i) => ck(g, s, 18, 58 + i * 28, 16, i === 3 ? CP : CW));
  ck(g, '※ 火をつけたまま 持ち歩かない！', 18, 180, 15, CY);
  g.strokeStyle = CW; g.lineWidth = 2; g.beginPath(); g.ellipse(456, 150, 38, 26, 0, 0, 7); g.stroke(); g.strokeRect(446, 108, 20, 18);
  g.strokeStyle = CB; g.lineWidth = 3; g.beginPath(); g.moveTo(456, 106); g.quadraticCurveTo(444, 90, 456, 72); g.quadraticCurveTo(468, 90, 456, 106); g.stroke();
});
board('bbPhoto', (g, w, h) => {           // 中学 2 年：光合成（言葉の式と、ヨウ素液でたしかめる実験。化学反応式は高校の内容なので書かない）
  bbBase(g, w, h, 45); ck(g, '光合成', 18, 24, 21, CY); ck(g, '葉緑体で行われる', 100, 26, 14, CG);
  ck(g, '水 + 二酸化炭素', 18, 70, 19, CW); arw(g, 186, 70, 250, 70, CY); ck(g, '光', 218, 54, 14, CY, 'center'); ck(g, 'デンプンなど + 酸素', 260, 70, 19, CW);
  ul(g, 18, 470, 100, 'rgba(255,255,255,.4)', 1.5); ck(g, '実験：一部をおおった葉に光を当て、ヨウ素液につける', 18, 118, 14, CB);
  ck(g, '・光が当たった部分 → 青紫色（デンプン）', 18, 146, 16, CW);
  ck(g, '・おおいをした部分 → 変化なし', 18, 178, 16, CW); ck(g, '← 光が必要！', 275, 178, 14, CP);
  g.strokeStyle = CG; g.lineWidth = 2.5; g.beginPath(); g.moveTo(440, 190); g.quadraticCurveTo(398, 150, 452, 116); g.quadraticCurveTo(506, 150, 440, 190); g.moveTo(440, 190); g.lineTo(450, 124); g.stroke();
});
board('bbDNA', (g, w, h) => {             // 高校：DNA の構造
  bbBase(g, w, h, 46); ck(g, 'DNA の構造', 18, 24, 20, CY);
  ck(g, '・二重らせん構造', 18, 58, 17, CW); ck(g, '・塩基の相補性', 18, 88, 17, CW); ck(g, 'A − T', 184, 76, 23, CP); ck(g, 'G − C', 184, 108, 23, CB);
  ck(g, 'DNA', 18, 160, 20, CY); arw(g, 70, 160, 124, 160, CW); ck(g, '転写', 97, 142, 13, CW, 'center'); ck(g, 'RNA', 132, 160, 20, CY); arw(g, 184, 160, 238, 160, CW); ck(g, '翻訳', 211, 142, 13, CW, 'center'); ck(g, 'タンパク質', 246, 160, 20, CY);
  for (const [ph, c] of [[0, CP], [Math.PI, CB]]) { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 80; i++) { const X = 372 + i * 1.6, Y = 92 + Math.sin(i / 80 * Math.PI * 3 + ph) * 26; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); }
  g.strokeStyle = CW; g.lineWidth = 1.5; g.beginPath(); for (let i = 4; i < 80; i += 7) { const X = 372 + i * 1.6, d = Math.sin(i / 80 * Math.PI * 3) * 26; g.moveTo(X, 92 + d); g.lineTo(X, 92 - d); } g.stroke();
});
// ---------- 国語 ----------
board('bbKanbun', (g, w, h) => {          // 高校：漢文の返り点（論語）
  bbBase(g, w, h, 47); ck(g, '漢文　返り点', 18, 24, 20, CY);
  ck(g, '・レ点　すぐ上の一字に返る', 18, 62, 15, CW); ck(g, '・一二点　二字以上へだてて返る', 18, 88, 15, CW);
  ck(g, '※ 書き下し文は', 18, 128, 14, CB); ck(g, '　 歴史的仮名遣いで書く', 18, 148, 14, CB); ck(g, '音読 3 回 → 宿題', 18, 182, 15, CP);
  vt(g, '論語', 492, 26, 20, CY, F_CH);
  const C1 = '子曰、学而時習之、', C2 = '不亦説乎。';
  vt(g, C1, 452, 20, 18, CW, F_CH); vt(g, C2, 416, 20, 18, CW, F_CH);
  const kt = (s, x, y) => tx(g, s, x, y, 10, CP, F_CH, 'center');                               // 返り点（字の左下に小さく）
  kt('レ', 440, 20 + 6 * 19.8 + 11); kt('二', 404, 20 + 0 * 19.8 + 11); kt('一', 404, 20 + 2 * 19.8 + 11);
  ['子曰はく、', '学びて時に', '之を習ふ、', '亦説ばしから', 'ずや。'].forEach((s, i) => vt(g, s, 372 - i * 26, 22, 16, CY, F_CH));
});
board('bbHeike', (g, w, h) => {           // 高校：平家物語の冒頭
  bbBase(g, w, h, 48); ck(g, '古文　音読しよう', 18, 24, 20, CY);
  ck(g, '・七五調のリズム', 18, 64, 16, CW); ck(g, '・対句に線を引く', 18, 92, 16, CW); ck(g, '無常観', 30, 136, 26, CP); bx(g, 20, 116, 112, 40, CP);
  ck(g, '※ 暗唱テスト 来週！', 18, 182, 15, CY);
  vt(g, '平家物語', 496, 24, 19, CY, F_CH);
  ['祇園精舎の鐘の声、', '諸行無常の響きあり。', '沙羅双樹の花の色、', '盛者必衰の理を', 'あらはす。'].forEach((s, i) => vt(g, s, 458 - i * 36, 16, 17, CW, F_CH));
  g.strokeStyle = CP; g.lineWidth = 2; g.beginPath(); g.moveTo(472, 8); g.lineTo(472, 176); g.moveTo(400, 8); g.lineTo(400, 158); g.stroke();
});
// ---------- 英語 ----------
board('bbEng2', (g, w, h) => {            // 高校 3 年：文法の基礎の総復習（3 つとも中学 3 年〜高校 1 年で習う内容なので、復習と分かる題にする）
  bbBase(g, w, h, 49); ck(g, 'Grammar', 18, 20, 19, CY); ck(g, '― 基礎の総復習 ―', 114, 21, 13, CP);
  ck(g, '現在完了（継続）　have / has + 過去分詞', 18, 46, 14, CB); ckU(g, 'I have lived here for three years.', 30, 70, 20, CW, 'have lived');
  ck(g, '関係代名詞', 18, 100, 14, CB); ckU(g, 'This is the school which I love.', 30, 124, 20, CW, 'which');
  ck(g, '仮定法過去', 18, 154, 14, CB); ckU(g, 'If I were a bird, I could fly.', 30, 178, 20, CW, 'were');
});
board('bbEng3', (g, w, h) => {            // 中学 1 年：be 動詞と一般動詞
  bbBase(g, w, h, 50); ck(g, 'be 動詞 と 一般動詞', 18, 24, 20, CY);
  ckU(g, 'I am a student.', 18, 60, 20, CW, 'am', CB); ckU(g, 'You are my friend.', 18, 92, 20, CW, 'are', CB); ckU(g, 'He is from Kagoshima.', 18, 124, 20, CW, 'is', CB);
  ck(g, 'I play tennis.', 290, 60, 19, CW); ckU(g, 'He plays tennis.', 290, 92, 19, CW, 'plays'); ck(g, '↑ 三単現の s を忘れずに！', 290, 120, 13, CP);
  ck(g, 'Do you like music?  — Yes, I do.', 18, 170, 19, CY);
});
// ---------- 社会 ----------
board('bbHist2', (g, w, h) => {           // 日本史の年表と、鹿児島の歴史
  bbBase(g, w, h, 51); ck(g, '日本史　年表でつかむ', 18, 24, 20, CY);
  g.strokeStyle = CW; g.lineWidth = 2.5; g.beginPath(); g.moveTo(24, 70); g.lineTo(504, 70); g.stroke();
  [[80, '794', '平安京'], [270, '1603', '江戸幕府'], [430, '1868', '明治維新']].forEach(([x, y1, s]) => { g.beginPath(); g.moveTo(x, 62); g.lineTo(x, 78); g.stroke(); ck(g, y1, x, 50, 16, CY, 'center'); ck(g, s, x, 92, 15, CW, 'center'); });
  ck(g, '「鳴くよ うぐいす 平安京」', 250, 26, 13, CB);
  ck(g, '鹿児島の歴史', 18, 122, 17, CP);
  ['1549　ザビエルが 鹿児島に上陸', '1863　薩英戦争', '1877　西南戦争'].forEach((s, i) => ck(g, s, 30, 146 + i * 20, 15, CW));
  ck(g, '※ 年号は 流れで覚える', 330, 182, 14, CB);
});
board('bbCivics', (g, w, h) => {          // 中学 3 年：三権分立
  bbBase(g, w, h, 52); ck(g, '三権分立', 18, 24, 21, CY);
  const N = [[262, 50, '国会', '立法権'], [120, 162, '内閣', '行政権'], [404, 162, '裁判所', '司法権']];
  for (const [x, y, s, t] of N) { bx(g, x - 52, y - 20, 104, 40, CW); ck(g, s, x, y - 5, 17, CW, 'center'); ck(g, t, x, y + 12, 12, CY, 'center'); }
  g.strokeStyle = CP; g.lineWidth = 2; for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) { const A = N[a], B = N[b], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; arw(g, A[0] + ux * 62, A[1] + uy * 30, B[0] - ux * 62, B[1] - uy * 30, CP); arw(g, B[0] - ux * 62, B[1] - uy * 30, A[0] + ux * 62, A[1] + uy * 30, CP); }
  ck(g, '国民', 262, 122, 17, CB, 'center'); ck(g, 'たがいに抑制し、', 18, 86, 13, CB); ck(g, '均衡を保つ', 18, 104, 13, CB);
});
board('bbGeoTime', (g, w, h) => {         // 中学：時差の求め方
  bbBase(g, w, h, 53); ck(g, '時差の求め方', 18, 24, 20, CY);
  ck(g, '経度 15°で 1 時間', 30, 62, 23, CP); bx(g, 20, 42, 232, 40, CP); ck(g, '（360°÷ 24 時間）', 262, 64, 14, CW);
  ck(g, '日本の標準時子午線：東経 135°（兵庫県明石市）', 18, 106, 15, CW);
  ck(g, '例) ロンドン（経度 0°）との時差', 18, 142, 16, CY); ck(g, '135 ÷ 15 = 9 時間', 60, 172, 21, CW); ck(g, '← 東にあるほど 時刻は進む', 262, 174, 13, CB);
});
// ---------- 情報・家庭・技術・芸術 ----------
board('bbInfo', (g, w, h) => {            // 情報：2 進数
  bbBase(g, w, h, 54); ck(g, '2 進数', 18, 24, 21, CY);
  fm(g, '1011_{(2)} = 8 + 0 + 2 + 1 = 11_{(10)}', 18, 76, 24, CW);
  ['2^3', '2^2', '2^1', '2^0'].forEach((s, i) => fm(g, s, 25 + i * 14.6, 46, 11, CP, 'center'));
  ck(g, '1 バイト = 8 ビット', 18, 126, 19, CB); fm(g, '8 ビットで 2^8 = 256 通り', 18, 162, 19, CW); ck(g, '← 0 と 1 だけで表す', 290, 128, 14, CY);
});
board('bbNutri', (g, w, h) => {           // 家庭科：五大栄養素
  bbBase(g, w, h, 55); ck(g, '五大栄養素', 18, 24, 21, CY);
  ['炭水化物', '脂質', 'たんぱく質', '無機質', 'ビタミン'].forEach((s, i) => { bx(g, 18 + i * 99, 42, 92, 32, [CY, CY, CP, CB, CG][i]); ck(g, s, 64 + i * 99, 59, 15, CW, 'center'); });
  ['・おもに エネルギーになる …… 炭水化物、脂質', '・おもに 体をつくる …… たんぱく質、無機質', '・おもに 体の調子を整える …… ビタミン、無機質'].forEach((s, i) => ck(g, s, 18, 104 + i * 28, 16, CW));
  ck(g, '※ 朝ごはんを食べよう！', 330, 186, 13, CY);
});
board('bbTech', (g, w, h) => {            // 技術：のこぎりびき
  bbBase(g, w, h, 56); ck(g, '木材加工　のこぎりびき', 18, 24, 20, CY);
  ['・縦びき … 繊維の方向に そって切る', '・横びき … 繊維の方向を 切断する', '・引くときに 力を入れる'].forEach((s, i) => ck(g, s, 18, 62 + i * 30, 17, CW));
  ck(g, '安全第一！', 30, 166, 24, CP); bx(g, 20, 146, 150, 40, CP); ck(g, '刃の進む先に 手を置かない', 186, 168, 15, CY);
});
board('bbCook', (g, w, h) => {            // 調理実習
  bbBase(g, w, h, 57); ck(g, '調理実習　だし巻き卵', 18, 24, 20, CY);
  ['① 卵を割りほぐし、だしと調味料を混ぜる', '② 卵焼き器を熱して、油をなじませる', '③ 3 回に分けて流し入れ、手前に巻く'].forEach((s, i) => ck(g, s, 18, 60 + i * 28, 16, CW));
  ck(g, '火加減に注意！（こがさない）', 18, 152, 18, CP); ck(g, '身じたく：エプロン・三角きん・手洗い', 18, 182, 14, CB);
});
board('bbSewing', (g, w, h) => {          // 被服：ボタンつけ
  bbBase(g, w, h, 58); ck(g, '被服　ボタンつけ', 18, 24, 20, CY);
  ['① 玉結びをして、布の裏から針を出す', '② ボタンの穴に 3〜4 回 糸を通す', '③ 糸を 3〜4 回 巻いて、足をつくる', '④ 布の裏で 玉どめ'].forEach((s, i) => ck(g, s, 18, 58 + i * 28, 16, CW));
  ck(g, '※ ボタンと布のあいだに すきまをつくる', 18, 180, 14, CY);
  g.strokeStyle = CW; g.lineWidth = 2.5; g.beginPath(); g.arc(456, 96, 34, 0, 7); g.stroke(); g.fillStyle = CW; for (const [x, y] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) { g.beginPath(); g.arc(456 + x, 96 + y, 4, 0, 7); g.fill(); }
});
board('bbColor', (g, w, h) => {           // 美術：色の三原色と光の三原色
  bbBase(g, w, h, 59); ck(g, '色の三原色 と 光の三原色', 18, 24, 20, CY);
  const tri = (cx, cy, C) => { g.lineWidth = 3; C.forEach((c, i) => { const a = -1.5708 + i * 2.0944; g.strokeStyle = c; g.beginPath(); g.arc(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, 27, 0, 7); g.stroke(); }); };
  tri(84, 104, ['#8fe8f4', '#ff9ad8', '#fff07a']); tri(336, 104, ['#ff8a80', '#9af09a', '#9ab8ff']);
  ck(g, '色料：シアン・マゼンタ・イエロー', 18, 166, 13, CW); ck(g, '混ぜると 暗くなる（減法混色）', 18, 186, 13, CB);
  ck(g, '光：赤・緑・青', 270, 166, 13, CW); ck(g, '混ぜると 明るくなる（加法混色）', 270, 186, 13, CB);
  ck(g, '黒に近づく', 144, 104, 13, CY); ck(g, '白になる', 396, 104, 13, CY);
});
board('bbPers', (g, w, h) => {            // 美術：一点透視図法
  bbBase(g, w, h, 60); ck(g, '遠近法　一点透視図法', 18, 24, 20, CY);
  g.strokeStyle = CW; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 96); g.lineTo(506, 96); g.stroke(); ck(g, '水平線（目の高さ）', 24, 82, 12, CB);
  g.fillStyle = CP; g.beginPath(); g.arc(268, 96, 5, 0, 7); g.fill(); ck(g, '消失点', 268, 78, 13, CP, 'center');
  g.strokeStyle = CW; g.lineWidth = 2.5; g.strokeRect(70, 128, 96, 58); g.strokeRect(372, 122, 80, 64);
  g.strokeStyle = 'rgba(255,233,168,.75)'; g.lineWidth = 1.5; g.setLineDash([6, 4]); g.beginPath(); for (const [x, y] of [[70, 128], [166, 128], [166, 186], [372, 122], [452, 122], [372, 186]]) { g.moveTo(x, y); g.lineTo(268, 96); } g.stroke(); g.setLineDash([]);
  ck(g, '奥へ向かう線は 消失点に集まる', 268, 192, 12, CY, 'center');
});
board('bbEiji', (g, w, h) => {            // 書道：永字八法
  bbBase(g, w, h, 61); ck(g, '永字八法', 18, 24, 21, CY);
  tx(g, '永', 96, 118, 124, CW, F_BR, 'center');
  ck(g, '「永」の一字に、', 190, 56, 16, CW); ck(g, '八つの基本の筆づかいがある', 190, 80, 16, CW);
  ['点', '横画', '縦画', 'はね', '右上がりの横画', '左はらい', '短い左はらい', '右はらい'].forEach((s, i) => ck(g, (i + 1) + ' ' + s, 190 + (i % 2) * 150, 112 + Math.floor(i / 2) * 20, 14, i % 2 ? CB : CY));
  ck(g, '※ 筆を立てて、ゆっくり', 190, 192, 12, CP);
});
// ト音記号：ソの線（下から 2 本目。y0）を巻く渦から、右上へのぼり、五線の上で輪をつくって、まっすぐ下へおり、左へはねる。s = 線の間隔。
// 点は [横, 上] を線の間隔で数えたもの。文字（𝄞）は入っていない端末があるので、線で描く
function gclef(g, cx, y0, s, c) {
  const P = [[-0.30, -0.10], [-0.10, 0.50], [0.45, 0.62], [0.95, 0.10], [0.85, -0.65], [0.15, -1.00], [-0.75, -0.72], [-1.15, 0.05], [-0.90, 0.95], [-0.25, 1.90], [0.45, 2.85],
    [0.80, 3.70], [0.55, 4.40], [0.15, 4.20], [0.00, 3.30], [0.08, 1.50], [0.20, 0.00], [0.33, -1.50], [0.25, -2.35], [-0.15, -2.72], [-0.60, -2.45]].map(([x, y]) => [cx + x * s, y0 - y * s]);
  g.strokeStyle = c; g.lineWidth = 2.2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < P.length - 1; i++) {                  // 点をなめらかにつなぐ
    const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)];
    g.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
  g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(cx - 0.56 * s, y0 + 2.36 * s, 0.2 * s, 0, 7); g.fill();       // はねの先の玉
}
board('bbMusic', (g, w, h) => {           // 音楽：音階と強弱記号
  bbBase(g, w, h, 62); ck(g, '音階と強弱記号', 18, 22, 20, CY);
  g.strokeStyle = CW; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(14, 62 + i * 10); g.lineTo(340, 62 + i * 10); } g.stroke();
  gclef(g, 31, 92, 10, CW);                                 // ト音記号（ソの線 = 下から 2 本目 = y 92）
  'ドレミファソラシド'.replace('ファ', 'F').split('').forEach((s, i) => {                   // ト音譜表で、下のドから上のドまで（下のドは加線の上）
    const x = 60 + i * 36, y = 112 - i * 5; g.fillStyle = CW; g.beginPath(); g.ellipse(x, y, 7, 5, -0.35, 0, 7); g.fill();
    g.strokeStyle = CW; g.lineWidth = 1.8; g.beginPath();                                   // 符尾（ぼう）：第 3 線より下の音は右から上へ、第 3 線から上の音（シ・高いド）は左から下へ
    if (i < 6) { g.moveTo(x + 6.5, y - 1); g.lineTo(x + 6.5, y - 30); } else { g.moveTo(x - 6.5, y + 1); g.lineTo(x - 6.5, y + 30); } g.stroke();
    if (i === 0) { g.beginPath(); g.moveTo(x - 12, 112); g.lineTo(x + 12, 112); g.stroke(); }
    ck(g, s === 'F' ? 'ファ' : s, x, 136, 13, CY, 'center');
  });
  ck(g, 'ト音譜表', 352, 82, 13, CB);
  tx(g, 'pp ＜ p ＜ mp ＜ mf ＜ f ＜ ff', 18, 164, 22, CW, '"Times New Roman",serif', 'left', 'italic bold'); ck(g, '弱く', 20, 187, 12, CB); ck(g, '強く', 322, 187, 12, CP);
  ck(g, 'crescendo だんだん強く', 370, 146, 13, CY);
});
board('bbBrass', (g, w, h) => {           // 吹奏楽部の練習メニュー
  bbBase(g, w, h, 63); ck(g, 'きょうの練習', 18, 24, 21, CY);
  ['① ロングトーン', '② スケール（音階）', '③ パート練習', '④ 合奏 17:00〜'].forEach((s, i) => ck(g, s, 18, 60 + i * 30, 18, CW));
  ck(g, '本番まで', 320, 58, 20, CW); ck(g, 'あと', 300, 112, 20, CW); tx(g, '14', 394, 106, 76, '#ffe36a', F_CH, 'center'); ck(g, '日', 444, 114, 24, CW);
  ck(g, '♪ まわりの音を よく聴こう', 290, 176, 14, CP);
});
// ---------- 行事 ----------
board('bbOpen', (g, w, h) => {            // 学校説明会：これから入学する人へ
  const R = bbBase(g, w, h, 64, '○月○日'); ck(g, 'ようこそ！', 258, 50, 44, CP, 'center');   // 実際の行事の日どりと受けとられないよう、日付は入れない ck(g, '学校説明会', 258, 104, 34, CW, 'center');
  ck(g, '在校生が 校内を ご案内します', 258, 148, 18, CY, 'center'); ck(g, '質問コーナーは うしろです →', 258, 180, 15, CB, 'center');
  for (let i = 0; i < 7; i++) star(g, 24 + R() * 470, 14 + R() * 60, 5 + R() * 5, i % 2 ? '#ffe36a' : '#ffd9e6');
});
board('bbHome', (g, w, h) => {            // 同窓会：卒業した人へ
  const R = bbBase(g, w, h, 65, '○月○日'); ck(g, 'おかえりなさい！', 258, 52, 44, CY, 'center'); ck(g, '卒業生のみなさん', 258, 104, 26, CW, 'center');
  ck(g, '同窓会 受付', 120, 152, 20, CP, 'center'); ck(g, 'あのころの席に どうぞ', 370, 152, 17, CB, 'center'); ck(g, '校歌、まだ歌えますか？', 258, 184, 14, CW, 'center');
  petals(g, R, 16, 8, 8, w - 90, 40);
});

// ---------- どの部屋に、どの板書を書くか ----------
// ふつうの教室（キーは「建物|階|部屋名」）。場面のある部屋（相合傘・文化祭・卒業まで・ありがとう・合唱・掃除の時間の 1-1）は、その板書のまま
// 板書の内容は、その教室の学年に合わせる（1号館 1 階 = 中学 1 年、2号館 2 階 = 中学 2 年、2号館 3 階 = 中学 3 年、1号館 4 階 = 高校 1 年、2 階 = 高校 2 年、3 階 = 高校 3 年）
Object.assign(BB_ROOM, {
  '1号館|1|1-D': 'bbJ1', '1号館|1|1-C': 'bbEng3', '1号館|1|1-B': 'bbGeoTime', '1号館|1|1-A': 'bbEnter',
  '1号館|2|2-6': 'bbTrig', '1号館|2|2-5': 'bbAi', '1号館|2|2-4': 'bbFes', '1号館|2|2-3': 'bbSeq', '1号館|2|2-2': 'bbHeike', '1号館|2|2-1': 'bbPhys',
  '1号館|3|3-6': 'bbGrad', '1号館|3|3-5': 'bbCalc', '1号館|3|3-4': 'bbThanks', '1号館|3|3-3': 'bbExam', '1号館|3|3-2': 'bbEng2', '1号館|3|3-1': 'bbHist',
  '1号館|4|1-6': 'bbMath', '1号館|4|1-5': 'bbMol', '1号館|4|1-4': 'bbKanbun', '1号館|4|1-3': 'bbJpn', '1号館|4|1-2': 'bbEnter', '1号館|4|1-1': 'bbClean',
  '2号館|2|2-C': 'bbJ2', '2号館|2|2-B': 'bbElec', '2号館|2|2-A': 'bbPhoto',
  '2号館|3|3-C': 'bbJ3', '2号館|3|3-B': 'bbChorus', '2号館|3|3-A': 'bbCivics',
});
// 特別教室など：[建物, 階, 部屋名, 板書, 黒板の長さ(m)]。黒板は西の壁のまんなかにある（furnish と同じ）
const BB_SPECIAL = [
  ['1号館', 2, '外国語教室', 'bbEng', 3.0], ['1号館', 3, '講義室B', 'bbAcid', 3.0], ['1号館', 4, '講義室A', 'bbMath', 3.0], ['1号館', 4, 'パソコン室', 'bbInfo', 3.0],
  ['1号館', 1, '調理室', 'bbCook', 3.2], ['1号館', 1, '被服室', 'bbSewing', 3.2], ['1号館', 2, '技術室', 'bbTech', 3.2], ['1号館', 3, '書道室', 'bbEiji', 3.2],
  ['2号館', 1, '生物講義室', 'bbDNA', 3.0], ['2号館', 4, '物理・地学講義室', 'bbWave', 3.0], ['2号館', 1, '化学実験室', 'bbSci', 3.2], ['2号館', 2, '生物実験室', 'bbBio', 3.2],
  ['2号館', 3, '中学理科室', 'bbLamp', 3.2], ['2号館', 4, '物理地学実験室', 'bbPend', 3.2],
  ['本館', 3, '地歴・公民科講義室', 'bbHist2', 3.0],
  ['3号館', 2, '理科室', 'bbFeS', 3.2], ['3号館', 2, '家庭科室', 'bbNutri', 3.2], ['3号館', 3, '音楽室', 'bbMusic', 3.0], ['3号館', 3, '美術室', 'bbColor', 3.2],
  ['3号館', 4, '多目的教室Ⅰ', 'bbOpen', 3.0], ['3号館', 4, '多目的教室Ⅱ', 'bbHome', 3.0],
  ['芸術棟', 1, '美術室', 'bbPers', 3.2], ['芸術棟', 2, '音楽室', 'bbChorus', 3.0], ['部室', 1, '吹奏楽部 部室', 'bbBrass', 3.0],
];
