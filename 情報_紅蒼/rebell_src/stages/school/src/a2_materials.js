'use strict';
// ============================================================
//  a2_materials.js : マテリアルと手続き生成テクスチャ
//  m = [鏡面の強さ, つや(0..1), 凹凸の強さ] は描画シェーダーで使う質感パラメータ
// ============================================================
const MAT = {};
// g_tex.js が GPU で描く材料は、ここでは描かない（起動を速くするため）。ただし、草・道・森の絵が使っていた乱数の数だけは進めておく（あとの木や机の並びを、もとの版と同じにするため）
const GENRND = { grass: 18200, asph: 70, forest: 2600 };
function defMat(name, scale, kind, size, draw, extra) {
  const cv = document.createElement('canvas'), gen = !!TEXGEN[name]; cv.width = cv.height = gen ? 4 : size;
  if (gen) for (let i = GENRND[name] || 0; i > 0; i--) rnd(); else draw(cv.getContext('2d'), size);
  MAT[name] = Object.assign({ name, cv, scale, kind, batch: new Batch(), m: [0.06, 0.25, 0.6] }, extra || {});
}
// ---------- タイル可能なノイズ ----------
function hash2(i, j, s) {
  let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, px, py, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
  const a = hash2(x0, y0, s), b = hash2(x1, y0, s), c = hash2(x0, y1, s), d = hash2(x1, y1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// u,v は 0..1。px,py が最初のオクターブの周期（整数）
function fb(u, v, px, py, s, oct) {
  let f = 0, amp = 0.5, n = 0;
  for (let o = 0; o < oct; o++) { f += amp * vnoise(u * px, v * py, px, py, s + o * 17); n += amp; px *= 2; py *= 2; amp *= 0.5; }
  return f / n;
}
function paintPx(g, s, fn) {
  const im = g.createImageData(s, s), d = im.data;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const c = fn(x / s, y / s, x, y), o = (y * s + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = c.length > 3 ? c[3] : 255;
  }
  g.putImageData(im, 0, 0);
}
const sh3 = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
function lines(g, s, n, col, w, horiz, vert) {
  g.strokeStyle = col; g.lineWidth = w; g.beginPath();
  for (let i = 0; i < n; i++) {
    const p = Math.round(i * s / n) + w / 2;
    if (horiz) { g.moveTo(0, p); g.lineTo(s, p); }
    if (vert) { g.moveTo(p, 0); g.lineTo(p, s); }
  }
  g.stroke();
}
function white(g, s) { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); }

function defineMaterials() {
  defMat('plain', 1, 'opaque', 4, white, { m: [0.08, 0.3, 0] });
  defMat('lamp', 1, 'opaque', 4, white, { emissive: 1 });
  defMat('winlit', 1, 'opaque', 4, white, { emissive: 2 });
  defMat('line', 1, 'decal', 4, white, { m: [0.02, 0.1, 0] });
  // 漆喰の内壁
  defMat('wall', 3, 'opaque', 256, (g, s) => paintPx(g, s, (u, v) => sh3([243, 240, 230], 0.93 + 0.09 * fb(u, v, 4, 4, 1, 4) + 0.04 * (fb(u, v, 48, 48, 7, 2) - 0.5))), { m: [0.04, 0.12, 0.5] });
  // 外壁（塗装コンクリート）：雨だれの筋と目地
  defMat('ext', 4, 'opaque', 256, (g, s) => paintPx(g, s, (u, v) => {
    const st = fb(u, v, 24, 2, 13, 3), jt = (v % 0.5 < 0.008) ? 0.84 : 1;
    return sh3([238, 229, 208], (0.88 + 0.13 * fb(u, v, 3, 3, 11, 4) - 0.10 * Math.max(0, st - 0.55) + 0.03 * (fb(u, v, 64, 64, 5, 1) - 0.5)) * jt);
  }), { m: [0.05, 0.18, 0.9] });
  // 打ち放しコンクリート
  defMat('conc', 3, 'opaque', 256, (g, s) => paintPx(g, s, (u, v, x, y) => {
    let k = 0.80 + 0.26 * fb(u, v, 4, 4, 21, 5) + 0.06 * (fb(u, v, 64, 64, 23, 1) - 0.5);
    if (hash2(x, y, 31) > 0.9965) k *= 0.72;
    if (y % 64 === 0) k *= 0.90;
    return sh3([180, 177, 169], k);
  }), { m: [0.05, 0.22, 1.2] });
  defMat('ceil', 1.2, 'opaque', 128, (g, s) => paintPx(g, s, (u, v, x, y) => {
    let k = 0.97 + 0.03 * fb(u, v, 8, 8, 41, 2);
    if (x % 64 < 2 || y % 64 < 2) k *= 0.86; else if (x % 8 === 4 && y % 8 === 4) k *= 0.90;
    return sh3([242, 242, 238], k);
  }), { m: [0.03, 0.1, 0.5] });
  // 廊下のリノリウム：細かいチップ模様とタイルの継ぎ目（つやあり）
  defMat('corr', 2, 'opaque', 256, (g, s) => paintPx(g, s, (u, v, x, y) => {
    const tile = hash2(x >> 6, y >> 6, 51), chip = hash2(x, y, 53);
    let k = 0.90 + 0.06 * tile + 0.08 * fb(u, v, 6, 6, 55, 3) + (chip > 0.93 ? 0.07 : chip < 0.06 ? -0.08 : 0);
    if (x % 64 === 0 || y % 64 === 0) k *= 0.78;
    return sh3([184, 198, 178], k);
  }), { m: [0.5, 0.78, 0.35] });
  // 教室のフローリング
  defMat('woodf', 2, 'opaque', 256, (g, s) => paintPx(g, s, (u, v, x, y) => {
    const row = y >> 5, xx = (x + (row % 2) * 64) % s, pl = hash2(xx >> 7, row, 61);
    let k = 0.80 + 0.30 * pl + 0.16 * (fb(u, v, 4, 96, 63 + row, 3) - 0.5);
    if (y % 32 === 0 || xx % 128 === 0) k *= 0.62;
    return [198 * k, 148 * k, 98 * k];
  }), { m: [0.38, 0.62, 0.8] });
  defMat('gymf', 2.4, 'opaque', 256, (g, s) => paintPx(g, s, (u, v, x, y) => {
    const row = y >> 4, xx = (x + (row % 3) * 85) % s;
    let k = 0.90 + 0.14 * hash2(xx >> 7, row, 71) + 0.08 * (fb(u, v, 4, 128, 73, 2) - 0.5);
    if (y % 16 === 0 || xx % 128 === 0) k *= 0.80;
    return [226 * k, 184 * k, 126 * k];
  }), { m: [0.6, 0.85, 0.4] });
  defMat('tatami', 1.8, 'opaque', 256, (g, s) => paintPx(g, s, (u, v, x, y) => {
    if (y < 7 || (y >= 125 && y < 132) || x < 5) return [52, 62, 40];
    const k = 0.90 + 0.10 * Math.sin(y * 2.1) * 0.5 + 0.08 * fb(u, v, 8, 64, 81, 2) + 0.03 * (hash2(x, y, 83) - 0.5);
    return [190 * k, 198 * k, 136 * k];
  }), { m: [0.05, 0.15, 1.0] });
  defMat('tile', 1.2, 'opaque', 128, (g, s) => paintPx(g, s, (u, v, x, y) => {
    const tx = x % 32, ty = y % 32;
    if (tx < 2 || ty < 2) return [150, 166, 170];
    const k = 0.94 + 0.05 * hash2(x >> 5, y >> 5, 91) + (tx < 4 || ty < 4 ? 0.05 : tx > 29 || ty > 29 ? -0.06 : 0);
    return sh3([226, 236, 238], k);
  }), { m: [0.55, 0.82, 0.9] });
  defMat('dirt', 6, 'opaque', 256, (g, s) => paintPx(g, s, (u, v, x, y) => {
    const h = hash2(x, y, 103);
    return sh3([214, 196, 157], 0.84 + 0.22 * fb(u, v, 6, 6, 101, 5) + (h > 0.992 ? -0.16 : h < 0.008 ? 0.10 : 0.03 * (h - 0.5)));
  }), { m: [0.02, 0.06, 1.2] });
  defMat('grass', 5, 'opaque', 256, (g, s) => {
    paintPx(g, s, (u, v) => { const k = 0.70 + 0.5 * fb(u, v, 6, 6, 111, 4); return [96 * k, 146 * k, 66 * k]; });
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * s, y = rnd() * s, l = 3 + rnd() * 5;
      g.strokeStyle = 'hsla(' + (82 + rnd() * 34).toFixed(0) + ',' + (38 + rnd() * 28).toFixed(0) + '%,' + (26 + rnd() * 34).toFixed(0) + '%,.55)';
      g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - l); g.stroke();
    }
  }, { m: [0.03, 0.1, 1.4] });
  defMat('asph', 5, 'opaque', 256, (g, s) => {
    paintPx(g, s, (u, v, x, y) => { const h = hash2(x, y, 123); return sh3([126, 126, 122], 0.80 + 0.26 * fb(u, v, 8, 8, 121, 4) + (h > 0.975 ? 0.16 : h < 0.02 ? -0.14 : 0)); });
    g.strokeStyle = 'rgba(40,40,40,.35)'; g.lineWidth = 1;
    for (let i = 0; i < 5; i++) { let x = rnd() * s, y = rnd() * s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 34; y += (rnd() - 0.5) * 34; g.lineTo(x, y); } g.stroke(); }
  }, { m: [0.08, 0.3, 1.3] });
  const rib = (base) => (g, s) => paintPx(g, s, (u, v, x) => sh3(base, 0.86 + 0.14 * Math.abs(Math.sin(x * Math.PI / 32)) + 0.04 * fb(u, v, 4, 4, 131, 2) - (x % 32 === 0 ? 0.18 : 0)));
  defMat('roof', 2, 'opaque', 128, rib([150, 152, 156]), { m: [0.25, 0.5, 1.0] });
  defMat('roofb', 2, 'opaque', 128, rib([162, 206, 208]), { m: [0.3, 0.55, 1.0] });
  defMat('roofw', 2, 'opaque', 128, rib([228, 232, 236]), { m: [0.25, 0.5, 1.0] });      // 白っぽい屋根（色は頂点カラーで付ける）
  defMat('wood', 1, 'opaque', 128, (g, s) => paintPx(g, s, (u, v) => sh3([202, 164, 108], 0.86 + 0.26 * (fb(u, v, 3, 64, 141, 3) - 0.3))), { m: [0.2, 0.5, 0.6] });
  defMat('metal', 1, 'opaque', 64, (g, s) => paintPx(g, s, (u, v) => sh3([164, 169, 174], 0.92 + 0.14 * (fb(u, v, 2, 48, 151, 2) - 0.5))), { m: [0.5, 0.65, 0.3] });
  defMat('board', 4, 'opaque', 1024, (g, s) => {
    paintPx(g, s, (u, v) => sh3([46, 92, 74], 0.90 + 0.22 * fb(u, v, 3, 3, 161, 3) + 0.05 * fb(u, v, 60, 60, 163, 2)));
    for (let i = 0; i < 26; i++) {                          // 黒板消しで、ふいたあと（粉の帯が、弧をえがいて残る）
      const x = rnd() * s, y = rnd() * s, r = 90 + rnd() * 190, a = rnd() * 6.28, w = 26 + rnd() * 34;
      for (let k = 0; k < 7; k++) { g.strokeStyle = 'rgba(226,240,230,' + (0.010 + rnd() * 0.022).toFixed(3) + ')'; g.lineWidth = 2 + rnd() * 5; g.beginPath(); g.arc(x, y, r + (k - 3) * w / 7, a, a + 0.9 + rnd() * 0.9); g.stroke(); }
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(240,248,240,' + (rnd() * 0.10).toFixed(3) + ')'; g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 2, 1); }
  }, { m: [0.12, 0.35, 0.3] });
  // 本棚：1 段 0.4m が 4 段。背表紙の色はおさえて、題の字と、図書室のラベル（白地に赤い線）を付ける
  defMat('books', 1.6, 'opaque', 1024, (g, s) => {
    const C = [[56, 74, 104], [112, 52, 48], [58, 88, 70], [150, 118, 66], [206, 196, 170], [120, 118, 112], [64, 104, 112], [98, 72, 50], [172, 88, 60], [88, 78, 108], [190, 170, 120], [44, 56, 66], [140, 60, 72], [218, 212, 198], [94, 118, 84]];
    const R = mkRnd(5521), H = s / 4;
    g.fillStyle = '#2c2015'; g.fillRect(0, 0, s, s);
    for (let r = 0; r < 4; r++) {
      const y0 = r * H, by = y0 + H - 18, gr = g.createLinearGradient(0, y0, 0, y0 + H * 0.5); gr.addColorStop(0, 'rgba(8,5,2,.75)'); gr.addColorStop(1, 'rgba(8,5,2,0)');
      let x = 2, lean = 0, left = 0, c = null, h = 0, w = 0, set = 0;
      while (x < s - 12) {
        if (left <= 0) { c = C[Math.floor(R() * C.length)]; h = 128 + R() * 74; w = 11 + R() * 22; set = R() < 0.3 ? 1 : 0; left = set ? 3 + Math.floor(R() * 7) : 1; }      // 全集は、同じ背がつづく
        left--; if (!set && R() < 0.045) { x += 14 + R() * 34; continue; }                  // すき間
        const W2 = Math.min(w, s - 4 - x), k = 0.88 + R() * 0.24, col = f => 'rgb(' + c.map(q => Math.max(0, Math.min(255, q * k * f)) | 0).join(',') + ')';
        lean = !set && R() < 0.06 ? 0.07 + R() * 0.08 : 0;
        g.save(); g.translate(x, by); if (lean) { g.translate(W2, 0); g.rotate(-lean); g.translate(-W2, 0); }
        const gg = g.createLinearGradient(0, 0, W2, 0); gg.addColorStop(0, col(0.62)); gg.addColorStop(0.22, col(1.12)); gg.addColorStop(0.75, col(0.96)); gg.addColorStop(1, col(0.55)); g.fillStyle = gg; g.fillRect(0, -h, W2, h);
        const li = c[0] + c[1] + c[2] > 480, ink = li ? 'rgba(50,36,24,.72)' : 'rgba(236,222,180,.78)';
        g.fillStyle = ink; if (R() < 0.6) { g.fillRect(1, -h + 9, W2 - 2, 2); g.fillRect(1, -h + 14, W2 - 2, 1); }
        if (W2 > 13) { const n = 3 + Math.floor(R() * 5), tx = W2 / 2, cw = Math.min(9, W2 * 0.46); for (let q = 0; q < n; q++) { const yy = -h + 26 + q * (cw + 3); g.fillRect(tx - cw / 2, yy, cw, 1.6); g.fillRect(tx - cw / 2 + (q % 2) * 2, yy + cw * 0.42, cw - 2, 1.4); g.fillRect(tx - 0.8, yy - 1, 1.6, cw * 0.86); if (q % 3) g.fillRect(tx - cw * 0.4, yy + cw * 0.74, cw * 0.8, 1.4); } }
        if (R() < 0.82) { const lh = 24; g.fillStyle = '#f4efe2'; g.fillRect(1, -40, W2 - 2, lh); g.strokeStyle = 'rgba(178,48,44,.9)'; g.lineWidth = 1.5; g.strokeRect(2, -39, W2 - 4, lh - 2); g.fillStyle = 'rgba(178,48,44,.75)'; g.fillRect(2, -32, W2 - 4, 1); g.fillRect(2, -24, W2 - 4, 1); }
        g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(0, -h, W2, 2); g.restore(); x += W2 + (lean ? h * lean * 0.75 : 0.8);
      }
      g.fillStyle = gr; g.fillRect(0, y0, s, H * 0.5);
      const wd = g.createLinearGradient(0, by, 0, y0 + H); wd.addColorStop(0, '#c79a62'); wd.addColorStop(0.35, '#a87a46'); wd.addColorStop(1, '#6a4826'); g.fillStyle = wd; g.fillRect(0, by, s, 18);
    }
  }, { m: [0.1, 0.35, 0.5] });
  // 扉つきのロッカー：1 枚 0.3m 四方。ふち・風ぬき・名札・取っ手
  defMat('locker', 1.2, 'opaque', 1024, (g, s) => {
    const R = mkRnd(7731), n = 4, w = s / n;
    paintPx(g, s, (u, v) => sh3([222, 214, 194], 0.94 + 0.07 * fb(u, v, 5, 5, 171, 3)));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = i * w, y = j * w, m = 9, L = R() * 10 - 5;
      g.fillStyle = 'rgba(38,32,26,.92)'; g.fillRect(x, y, w, 5); g.fillRect(x, y, 5, w); g.fillRect(x + w - 5, y, 5, w); g.fillRect(x, y + w - 5, w, 5);
      g.fillStyle = 'rgba(' + (L > 0 ? '255,250,236,' : '92,80,60,') + (Math.abs(L) * 0.018).toFixed(3) + ')'; g.fillRect(x + m, y + m, w - 2 * m, w - 2 * m);
      g.strokeStyle = 'rgba(255,253,244,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + m, y + w - m); g.lineTo(x + m, y + m); g.lineTo(x + w - m, y + m); g.stroke();
      g.strokeStyle = 'rgba(96,84,64,.65)'; g.beginPath(); g.moveTo(x + w - m, y + m); g.lineTo(x + w - m, y + w - m); g.lineTo(x + m, y + w - m); g.stroke();
      for (let k = 0; k < 3; k++) { const vy = y + 34 + k * 13; g.fillStyle = 'rgba(48,42,34,.8)'; g.fillRect(x + w * 0.30, vy, w * 0.40, 4); g.fillStyle = 'rgba(255,252,240,.8)'; g.fillRect(x + w * 0.30, vy + 4, w * 0.40, 2); }
      g.fillStyle = '#fbf9f0'; g.fillRect(x + w * 0.33, y + 84, w * 0.34, 26); g.strokeStyle = 'rgba(80,70,54,.7)'; g.lineWidth = 2; g.strokeRect(x + w * 0.33, y + 84, w * 0.34, 26);
      g.fillStyle = 'rgba(40,44,60,.75)'; g.font = 'bold 19px "Yu Gothic","Meiryo",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(j * n + i + 1), x + w * 0.5, y + 98);
      const hx = x + w * 0.80, hy = y + w * 0.56; g.fillStyle = 'rgba(60,52,40,.45)'; g.fillRect(hx - 6, hy - 14, 17, 44); g.fillStyle = '#8f959a'; g.fillRect(hx - 8, hy - 18, 15, 42); g.fillStyle = '#d6dadd'; g.fillRect(hx - 8, hy - 18, 4, 42); g.fillStyle = '#3c4044'; g.beginPath(); g.arc(hx, hy + 13, 3.6, 0, 7); g.fill();
      for (let k = 0; k < 5; k++) { g.strokeStyle = 'rgba(110,96,74,' + (0.10 + R() * 0.16).toFixed(2) + ')'; g.lineWidth = 1; const a = x + 16 + R() * (w - 40), b = y + 120 + R() * (w - 150); g.beginPath(); g.moveTo(a, b); g.lineTo(a + R() * 34, b + R() * 12 - 6); g.stroke(); }
    }
  }, { m: [0.25, 0.5, 0.5] });
  defMat('shoji', 0.9, 'opaque', 128, (g, s) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, s, s); lines(g, s, 4, '#8a6a42', 4, true, true); }, { m: [0.03, 0.1, 0.4] });
  // 山の森：樹冠が重なって見えるように
  defMat('forest', 30, 'opaque', 256, (g, s) => {
    g.fillStyle = '#2c4a27'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 520; i++) {
      const x = rnd() * s, y = rnd() * s, r = 5 + rnd() * 10, hue = 88 + rnd() * 40, l = 20 + rnd() * 20;
      for (const [ox, oy] of [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]]) {
        const gr = g.createRadialGradient(x + ox - r * 0.3, y + oy - r * 0.3, 1, x + ox, y + oy, r);
        gr.addColorStop(0, 'hsla(' + hue.toFixed(0) + ',36%,' + (l + 14).toFixed(0) + '%,.95)'); gr.addColorStop(1, 'hsla(' + hue.toFixed(0) + ',40%,' + (l - 8).toFixed(0) + '%,.9)');
        g.fillStyle = gr; g.beginPath(); g.arc(x + ox, y + oy, r, 0, 7); g.fill();
      }
    }
  }, { m: [0.02, 0.06, 1.5], noShadow: 1 });
  // 木の葉（色は頂点カラーで付ける：緑や桜色）。leafh は山の木用で、敷地に影を落とさない
  const leafTex = (g, s) => {
    g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 700; i++) {
      const x = rnd() * s, y = rnd() * s, r = 2 + rnd() * 5, l = 130 + rnd() * 125;
      g.fillStyle = 'rgba(' + l.toFixed(0) + ',' + l.toFixed(0) + ',' + l.toFixed(0) + ',.8)';
      for (const [ox, oy] of [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * 0.6, rnd() * 3, 0, 7); g.fill(); }
    }
  };
  defMat('leaf', 2.2, 'opaque', 128, leafTex, { m: [0.06, 0.25, 1.3], leafy: 1 });
  defMat('leafh', 2.2, 'opaque', 128, leafTex, { m: [0.06, 0.25, 1.3], leafy: 1, noShadow: 1 });
  defMat('glass', 1, 'blend', 128, (g, s) => {
    g.clearRect(0, 0, s, s); g.fillStyle = 'rgba(190,220,235,.16)'; g.fillRect(0, 0, s, s);
    g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(10, s); g.lineTo(60, 0); g.lineTo(84, 0); g.lineTo(34, s); g.fill();
    g.fillStyle = '#dfe2e5'; g.fillRect(0, 0, s, 7); g.fillRect(0, s - 7, s, 7); g.fillRect(0, 0, 5, s); g.fillRect(s - 5, 0, 5, s);
    g.fillRect(0, 38, s, 4);
  }, { m: [1.0, 0.96, 0], glassy: 1 });
  defMat('water', 3, 'blend', 64, (g, s) => { g.fillStyle = 'rgba(38,120,170,.80)'; g.fillRect(0, 0, s, s); }, { m: [1.0, 0.92, 0], water: 1 });
  defMat('net', 1, 'blend', 64, (g, s) => { g.clearRect(0, 0, s, s); g.fillStyle = 'rgba(40,140,90,.16)'; g.fillRect(0, 0, s, s); lines(g, s, 8, 'rgba(30,120,75,.85)', 1.5, true, true); }, { m: [0, 0, 0] });
  defMat('fence', 1, 'blend', 64, (g, s) => { g.clearRect(0, 0, s, s); g.fillStyle = 'rgba(120,130,125,.08)'; g.fillRect(0, 0, s, s); lines(g, s, 8, 'rgba(95,110,105,.80)', 1.2, true, true); }, { m: [0, 0, 0] });
  // 草むらと野の花（ファンタジー調のときだけ描く）。横に 4 種類の絵柄を並べた抜き型テクスチャで、4 列目が花
  defMat('tuft', 1, 'tuft', 256, (g, s) => {
    const R = mkRnd(7411), cw = s / 4;
    g.clearRect(0, 0, s, s); g.lineCap = 'round';
    const blade = (bx, len, lean, w, hue, li) => {             // 根元から先へ細くなる、しなった葉を 1 枚描く
      const x0 = bx, y0 = s + 2, x1 = bx + lean * 0.25, y1 = s - len * 0.6, x2 = bx + lean, y2 = s - len;
      const qx = t => (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2, qy = t => (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2;
      for (let i = 0; i < 14; i++) {
        const t0 = i / 14, t1 = (i + 1) / 14;
        g.strokeStyle = 'hsl(' + hue.toFixed(0) + ',40%,' + (li + 22 * t0).toFixed(0) + '%)';
        g.lineWidth = Math.max(1.4, w * (1 - t0 * 0.85));
        g.beginPath(); g.moveTo(qx(t0), qy(t0)); g.lineTo(qx(t1), qy(t1)); g.stroke();
      }
      return [x2, y2];
    };
    const FL = [['#ffffff', '#ffd84a'], ['#ffe36a', '#f2a23a'], ['#ffc0d6', '#ffe9a0'], ['#cfe0ff', '#fff3b0'], ['#ffffff', '#ffd84a']];
    for (let c = 0; c < 4; c++) {
      const cx = c * cw + cw / 2, n = c === 3 ? 8 : 11;
      g.save(); g.beginPath(); g.rect(c * cw + 1.5, 0, cw - 3, s); g.clip();
      for (let i = 0; i < n; i++) {
        const fl = c === 3 && i < 5, len = s * (fl ? 0.30 + i * 0.14 : c === 3 ? 0.30 + R() * 0.25 : 0.45 + R() * 0.50);
        const tip = blade(cx + (R() - 0.5) * cw * 0.5, len, (R() - 0.5) * cw * (fl ? 0.45 : 0.75), fl ? 4.5 : 5 + R() * 4, 84 + R() * 28, 26 + R() * 8);
        if (!fl) continue;
        // 花。この絵柄は横 0.6m × 縦 0.48m の板に貼るので、縦に 5 倍引き伸ばして描いておく（貼ったときに丸く見える）
        const x = clamp(tip[0], c * cw + 9, (c + 1) * cw - 9), y = Math.max(tip[1], 42), V = 5;
        g.fillStyle = FL[i][0]; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + i; g.beginPath(); g.ellipse(x + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4 * V, 3.4, 3.4 * V, 0, 0, 7); g.fill(); }
        g.fillStyle = FL[i][1]; g.beginPath(); g.ellipse(x, y, 2.6, 2.6 * V, 0, 0, 7); g.fill();
      }
      g.restore();
    }
    // 透明な画素にも草の色を入れておく（縮小されたときに、ふちが黒ずまないように）。Canvas は透明部分の色を保てないので配列で渡す
    const d = g.getImageData(0, 0, s, s).data, px = new Uint8Array(d.length);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) { px[i] = 118; px[i + 1] = 168; px[i + 2] = 78; } else { px[i] = d[i]; px[i + 1] = d[i + 1]; px[i + 2] = d[i + 2]; px[i + 3] = d[i + 3]; }
    }
    defMat.px = px;
  }, { m: [0, 0, 0], tuft: 1, noShadow: 1, fant: 1 });
  MAT.tuft.px = defMat.px;
  // 草むらの下に敷く、ふちがぼけた草地（ファンタジー調のときだけ。1 枚の板いっぱいに引き伸ばして使う）
  defMat('meadow', 1, 'under', 128, (g, s) => paintPx(g, s, (u, v) => {
    const r = Math.hypot(u * 2 - 1, v * 2 - 1), k = 0.80 + 0.36 * fb(u, v, 8, 8, 213, 3);
    const a = clamp((1.0 - r - 0.30 * (fb(u, v, 6, 6, 211, 3) - 0.5)) / 0.35, 0, 1);
    return [104 * k, 150 * k, 66 * k, 235 * a * a * (3 - 2 * a)];
  }), { m: [0.03, 0.1, 0], fant: 1 });
  // ファンタジー調で、細かい模様をどれだけぼかすか（ミップマップの段数）。看板や本棚など、絵柄が要るものは 0 のまま
  const SOFT = { wall: 1.6, ext: 1.6, conc: 2.2, ceil: 1.2, corr: 1.3, woodf: 0.7, gymf: 0.7, tatami: 0.5, tile: 0.5, dirt: 2.4, grass: 1.4, asph: 2.4,
    roof: 0.8, roofb: 0.8, roofw: 0.8, wood: 1.5, metal: 1.5, forest: 0.9, leaf: 1.2, leafh: 1.2 };
  for (const k in SOFT) MAT[k].soft = SOFT[k];
  // 表札・看板用のアトラス（中身は signUV で描き足す）
  const cv = document.createElement('canvas'); cv.width = cv.height = 2048;
  const g = cv.getContext('2d'); g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, 2048, 2048);
  MAT.sign = { name: 'sign', cv, scale: 1, kind: 'opaque', batch: new Batch(), m: [0.1, 0.35, 0], noShadow: 1, g, x: 6, y: 6, rowH: 0, map: new Map() };
  // 絵を貼るためのアトラス（中身は e2_seishun.js の artUV が描き足す）
  //  art = 黒板の書きこみ・掲示物・横断幕など（不透明）、fx = 空中に浮かぶ描き文字（すきとおる）
  const atlas = (name, w, h, kind) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const gg = c.getContext('2d'); if (kind === 'opaque') { gg.fillStyle = '#ffffff'; gg.fillRect(0, 0, w, h); }
    MAT[name] = { name, cv: c, scale: 1, kind, batch: new Batch(), m: [0.05, 0.2, 0], noShadow: 1, g: gg, x: 4, y: 4, rowH: 0, map: new Map() };
  };
  atlas('art', 2048, 2048, 'opaque'); atlas('fx', 1024, 512, 'blend'); MAT.fx.cullBack = 1;
  atlas('bb', 2048, 4096, 'opaque');     // 黒板の板書（1 枚 600×200 を 3 列に並べて、57 枚まで。中身は e3_boards.js）
}
// シェーダーで使う汎用ノイズ（R:大きな雲むら G:中くらい B:白色雑音 A:細かいむら）。256x256 でタイル可能
function makeNoiseData() {
  const s = 256, d = new Uint8Array(s * s * 4);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const u = x / s, v = y / s, o = (y * s + x) * 4;
    d[o] = 255 * fb(u, v, 4, 4, 301, 5); d[o + 1] = 255 * fb(u, v, 8, 8, 302, 4); d[o + 2] = 255 * hash2(x, y, 303); d[o + 3] = 255 * fb(u, v, 16, 16, 304, 3);
  }
  return d;
}
