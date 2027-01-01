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
