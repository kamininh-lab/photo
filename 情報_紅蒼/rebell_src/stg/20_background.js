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
