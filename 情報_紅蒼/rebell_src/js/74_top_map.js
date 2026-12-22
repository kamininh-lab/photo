// 第3章 第1話（名瀬）の見下ろしマップ。R.TopMap.build() が、床の絵・当たり判定・置き物・敵の配置をまとめて返す（74_topdown.js が使う）。
//   2026-12-03 の要望「第3章の名瀬ステージのステルスステージを…見下ろしステージにしてください」。町の形・置き物・敵の配置は私の解釈。
//   1 マス 16 ドット、96 x 64 マス（1536 x 1024 ドット）。北が上。道のりは S 字:
//     名瀬港（下の段を右へ）→ 倉庫の門 → 魚市場（まん中の段の右）→ シャッター（市場の鍵）→ 商店街（まん中の段を左へ）→ 北への道 →
//     船だまり（上の段の左。桟橋を渡る）→ 石垣の門（水門のレバー）→ 石垣とガジュマルの道（上の段を右へ）→ 大浜海岸への標識（ゴール）
//   床の種類 fl / 当たり col（0 = 通れる / 1 = 高い物: 通れない・見通せない / 2 = 低い物: 通れない・見通せる / 3 = 水）/ 物陰 hide（1 = 隠れられる）
//   2026-12-08 の要望「見つかったらすぐにゲームオーバーに。…より複雑さと、ステルス要素をかなり作りこんで」で足したもの（配置と中身は私の解釈）:
//     魚市場の水たまり（PUDDLE。ふつうに歩くと「ピチャ」と音が出る）・重装機兵（heavy。背後からも倒せない。市場の鍵を持つ「市場の番」= keyGuard）・
//     機械の猟犬（hound。物陰にいても、近くではにおいで気づく）・探照灯（lights。沖の巡視艇や屋根の見張り台から、決まった道を照らしてまわる）・
//     商店街の配電盤（power。落とすと、そのあたりのカメラと赤外線がしばらく止まる）・庭 D の北の塀のすき間（大浜への 2 本目の道）・再開の台を 6 か所に
(function () {
  'use strict';
  var R = window.REBELL, T = 16, W = 96, H = 64;
  var GRASS = 0, CONC = 1, ROAD = 2, PAVE = 3, SAND = 4, PLANK = 5, SEA = 6, DIRT = 7, FOREST = 8, SWALL = 9, CWALL = 10, PUDDLE = 11;
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function mk(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, R.painter(g), g]; }

  // ================================================================ 置き物の絵
  var ROOF = { red: ['#cc5c3c', '#a8442c', '#e68660'], tin: ['#6e90ae', '#547490', '#94b6ce'], white: ['#e6e0d0', '#c6beaa', '#f8f4ea'], ware: ['#7c8a96', '#5e6c78', '#a0aeb8'] };
  var WALLC = { red: ['#f2ead8', '#d6ccb4'], tin: ['#d6c29c', '#b49c74'], white: ['#f6f2e6', '#d8d2c0'], ware: ['#b4bcc6', '#929aa6'] };
  var AWN = ['#e84a5a', '#2a9ad8', '#f0a030', '#3ab878', '#b060d8'];
  function bldArt(w, h, style, seed, shop) {
    var pw = w * T, fh = h >= 4 ? 28 : 20, ph = h * T + 8, rh = ph - fh, a = mk(pw, ph), P = a[1], r = R.rng(seed), RC = ROOF[style], WC = WALLC[style], x, y, i;
    P.rect(0, 0, pw, rh, RC[0]);
    if (style === 'red') { for (y = 2; y < rh; y += 4) { P.rect(0, y, pw, 1, RC[1]); for (x = (y % 8 ? 0 : 3); x < pw; x += 6) P.px(x, y - 1, RC[2]); } P.rect(0, (rh >> 1) - 1, pw, 2, RC[2]); P.rect(0, (rh >> 1) + 1, pw, 1, RC[1]); }
    else if (style === 'tin' || style === 'ware') { for (x = 1; x < pw; x += 3) P.rect(x, 0, 1, rh, RC[1]); P.rect(0, (rh >> 1) - 1, pw, 2, RC[2]); if (style === 'ware') for (x = 10; x < pw - 14; x += 34) { P.rect(x, 5, 12, 7, '#c8e4f0'); P.rect(x, 5, 12, 1, '#ffffff'); P.rect(x, rh - 16, 12, 7, '#c8e4f0'); } for (i = 0; i < w; i++) if (r() < 0.3) P.rect(4 + i * T + (r() * 6 | 0), 3 + (r() * (rh - 8) | 0), 3, 2, '#a86a4a'); }
    else { P.rect(0, 0, pw, 2, RC[2]); P.rect(0, rh - 3, pw, 1, RC[1]); P.rect(0, 0, 2, rh, RC[2]); P.rect(pw - 2, 0, 2, rh, RC[1]); for (i = 0; i < Math.max(1, w / 3 | 0); i++) { x = 6 + (r() * (pw - 22) | 0); y = 5 + (r() * Math.max(1, rh - 20) | 0); if (r() < 0.5) { P.rect(x, y, 10, 8, '#9aa8b4'); P.rect(x, y, 10, 2, '#c6d2dc'); P.rect(x + 2, y + 3, 6, 4, '#5e6c78'); } else { P.disc(x + 5, y + 5, 5, '#8ab0c8'); P.disc(x + 4, y + 4, 3, '#b4d4e6'); } } }
    P.rect(0, rh - 2, pw, 2, 'rgba(40,20,30,.45)');
    P.rect(0, rh, pw, fh, WC[0]); P.rect(0, rh, pw, 3, 'rgba(60,40,50,.3)'); P.rect(0, ph - 3, pw, 3, WC[1]);
    var bays = Math.max(1, Math.round(w / 2.5)), bw = pw / bays, door = (r() * bays) | 0;
    for (i = 0; i < bays; i++) {
      x = Math.round(i * bw);
      if (style === 'ware') { P.rect(x + 3, rh + 6, bw - 6, fh - 6, '#8c98a4'); for (y = rh + 8; y < ph; y += 3) P.rect(x + 3, y, bw - 6, 1, '#6e7a86'); P.rect(x + 3, rh + 5, bw - 6, 1, '#d0d8de'); continue; }
      if (shop) {
        var ac = AWN[(seed + i) % AWN.length];
        P.rect(x + 1, rh + 2, bw - 2, 6, ac); for (y = x + 3; y < x + bw - 2; y += 6) P.rect(y, rh + 2, 3, 6, '#fff6e8'); P.rect(x + 1, rh + 8, bw - 2, 1, 'rgba(40,20,30,.4)');
        P.rect(x + 4, rh + 11, bw - 8, fh - 13, '#5a4034'); P.rect(x + 5, rh + 12, bw - 10, fh - 16, i % 2 ? '#f4d890' : '#a8e0f0');
        P.rect(x + 5, rh + 19, bw - 10, 4, ['#e8a040', '#d84a4a', '#58b060', '#f0e060'][(seed + i * 3) % 4]);      // 店先にならぶ品
      } else if (i === door) { P.rect(x + (bw >> 1) - 5, rh + 9, 10, fh - 12, '#5c3c28'); P.rect(x + (bw >> 1) - 4, rh + 10, 8, fh - 14, '#7a5238'); P.px(x + (bw >> 1) + 2, rh + 18, '#f0d060'); }
      else { P.rect(x + (bw >> 1) - 6, rh + 8, 12, 10, '#5a6a78'); P.rect(x + (bw >> 1) - 5, rh + 9, 10, 8, '#8ad0ea'); P.rect(x + (bw >> 1) - 5, rh + 9, 10, 2, '#d8f4fc'); P.rect(x + (bw >> 1), rh + 9, 1, 8, '#5a6a78'); }
    }
    var wg = a[2]; wg.save(); wg.globalCompositeOperation = 'overlay'; wg.globalAlpha = 0.62; R.Paint.put(wg, R.Paint.tex('flat', ['#30303c', '#5c5c68', '#808088', '#a4a4ac', '#dcdce4'], { seed: 21, a: 0.7, b: 0.3, st: 0.4 }), 0, 0, pw, rh, seed * 37, seed * 11); wg.globalAlpha = 0.34; R.Paint.put(wg, R.Paint.tex('flat', ['#30303c', '#5c5c68', '#808088', '#a4a4ac', '#dcdce4'], { seed: 21, a: 0.7, b: 0.3, st: 0.4 }), 0, rh, pw, ph - rh, seed * 53, seed * 29); wg.restore();      // 雨と潮のよごれ
    P.rect(0, 0, pw, 1, 'rgba(30,16,30,.55)'); P.rect(0, 0, 1, ph, 'rgba(30,16,30,.55)'); P.rect(pw - 1, 0, 1, ph, 'rgba(30,16,30,.55)'); P.rect(0, ph - 1, pw, 1, 'rgba(30,16,30,.6)');
    return a[0];
  }
  var CONTC = [['#d8503c', '#a83426'], ['#3a80c8', '#285c98'], ['#3aa870', '#28784e'], ['#e89a30', '#b46e1c']];
  function contArt(w, h, seed) {      // 積んだコンテナ
    var pw = w * T, ph = h * T + 14, a = mk(pw, ph), P = a[1], C = CONTC[seed % 4], x;
    P.rect(0, 0, pw, ph - 18, C[0]); P.rect(0, 0, pw, 2, '#ffffff'); P.rect(0, 0, pw, ph - 18, 'rgba(255,255,255,.14)');
    for (x = 3; x < pw; x += 4) P.rect(x, 2, 1, ph - 22, C[1]);
    P.rect(0, ph - 18, pw, 18, C[1]); for (x = 2; x < pw; x += 4) P.rect(x, ph - 17, 2, 16, C[0]);
    P.rect(4, ph - 13, 12, 7, '#f4f0e0'); P.rect(6, ph - 11, 8, 1, C[1]); P.rect(6, ph - 9, 5, 1, C[1]);
    var rh = ph;
    var wg = a[2]; wg.save(); wg.globalCompositeOperation = 'overlay'; wg.globalAlpha = 0.62; R.Paint.put(wg, R.Paint.tex('flat', ['#30303c', '#5c5c68', '#808088', '#a4a4ac', '#dcdce4'], { seed: 21, a: 0.7, b: 0.3, st: 0.4 }), 0, 0, pw, rh, seed * 37, seed * 11); wg.globalAlpha = 0.34; R.Paint.put(wg, R.Paint.tex('flat', ['#30303c', '#5c5c68', '#808088', '#a4a4ac', '#dcdce4'], { seed: 21, a: 0.7, b: 0.3, st: 0.4 }), 0, rh, pw, ph - rh, seed * 53, seed * 29); wg.restore();      // 雨と潮のよごれ
    P.rect(0, 0, pw, 1, '#2a1c2c'); P.rect(0, 0, 1, ph, '#2a1c2c'); P.rect(pw - 1, 0, 1, ph, '#2a1c2c'); P.rect(0, ph - 1, pw, 1, '#2a1c2c'); P.rect(0, ph - 19, pw, 1, '#2a1c2c');
    return a[0];
  }
  function simple(kind, seed) {
    var a, P, i, x, y, r = R.rng(seed || 7);
    if (kind === 'crate') { a = mk(16, 24); P = a[1]; P.rect(0, 0, 16, 10, '#d0a060'); P.rect(0, 10, 16, 14, '#a87840'); P.rect(0, 0, 16, 1, '#f0cc90'); P.rect(2, 12, 12, 1, '#7a5428'); P.rect(2, 20, 12, 1, '#7a5428'); P.rect(7, 10, 2, 14, '#7a5428'); P.rect(0, 0, 1, 24, '#3a2418'); P.rect(15, 0, 1, 24, '#3a2418'); P.rect(0, 23, 16, 1, '#3a2418'); P.rect(0, 0, 16, 1, '#3a2418'); P.rect(0, 10, 16, 1, '#3a2418'); }
    else if (kind === 'box') { a = mk(16, 16); P = a[1]; var bc = seed % 2 ? ['#58a8e0', '#3a78b0'] : ['#f0f0f0', '#b8c0c8']; P.rect(1, 3, 14, 7, bc[0]); P.rect(1, 10, 14, 5, bc[1]); P.rect(2, 4, 12, 5, '#e8f6fc'); for (i = 0; i < 3; i++) { P.rect(3 + i * 4, 5 + (i % 2), 4, 2, '#8ab4c8'); P.px(6 + i * 4, 5 + (i % 2), '#ff7a8a'); } P.rect(1, 3, 14, 1, '#2a3440'); P.rect(1, 15, 14, 1, '#2a3440'); P.rect(0, 4, 1, 11, '#2a3440'); P.rect(15, 4, 1, 11, '#2a3440'); }
    else if (kind === 'boll') { a = mk(16, 16); P = a[1]; P.ell(8, 13, 5, 2, 'rgba(0,0,0,.3)'); P.rect(6, 6, 4, 7, '#4a4a58'); P.rect(4, 4, 8, 3, '#6a6a7a'); P.rect(4, 4, 8, 1, '#9a9aa8'); P.rect(5, 9, 6, 1, '#d8c080'); }
    else if (kind === 'net') { a = mk(32, 36); P = a[1]; P.rect(2, 4, 1, 32, '#7a5a3a'); P.rect(29, 4, 1, 32, '#7a5a3a'); P.rect(2, 5, 28, 1, '#7a5a3a'); for (y = 7; y < 32; y += 3) for (x = 4 + ((y / 3 | 0) % 2) * 2; x < 29; x += 4) { P.px(x, y, '#2a9a98'); P.px(x + 1, y + 1, '#2a9a98'); P.px(x - 1, y + 1, '#1a7a80'); } for (i = 0; i < 5; i++) P.disc(6 + i * 5, 31 + (i % 2), 2, i % 2 ? '#ff9a3a' : '#ffd060'); }
    else if (kind === 'bush') { a = mk(18, 22); P = a[1]; a[2].drawImage(R.Paint.bush(18, 20, GR, (seed || 1) % 7 + 1), 0, 1); for (i = 0; i < 4; i++) { x = 3 + (r() * 12 | 0); y = 4 + (r() * 12 | 0); P.rect(x, y, 2, 2, '#ff4a6a'); P.px(x, y, '#ffd0d8'); } P.rect(2, 20, 14, 2, 'rgba(0,0,0,.25)'); }
    else if (kind === 'table') { a = mk(48, 20); P = a[1]; P.rect(1, 2, 46, 8, '#e8f4fa'); P.rect(1, 10, 46, 8, '#8a6a48'); P.rect(1, 2, 46, 1, '#ffffff'); for (i = 0; i < 7; i++) { x = 3 + i * 6; P.rect(x, 4 + (i % 2), 5, 3, ['#ff8a7a', '#8ab4d8', '#ffd060', '#c0d8e8'][(seed + i) % 4]); P.px(x + 4, 5 + (i % 2), '#2a3440'); } P.rect(1, 2, 46, 1, '#2a3440'); P.rect(0, 3, 1, 15, '#2a3440'); P.rect(47, 3, 1, 15, '#2a3440'); P.rect(1, 18, 46, 1, '#2a3440'); P.rect(3, 12, 12, 4, '#f4e8c0'); }
    else if (kind === 'awning') { a = mk(52, 40); P = a[1]; var ac = AWN[seed % AWN.length]; for (x = 0; x < 52; x += 8) { P.rect(x, 2, 4, 32, ac); P.rect(x + 4, 2, 4, 32, '#fff6e8'); } P.rect(0, 2, 52, 1, '#ffffff'); P.rect(0, 30, 52, 4, 'rgba(40,20,30,.25)'); for (x = 0; x < 52; x += 4) P.rect(x, 34, 3, 2, x % 8 ? '#fff6e8' : ac); P.rect(1, 34, 1, 6, '#6a5a4a'); P.rect(50, 34, 1, 6, '#6a5a4a'); }
    else if (kind === 'truck') { a = mk(48, 58); P = a[1]; P.ell(24, 54, 22, 4, 'rgba(0,0,0,.28)'); P.rect(4, 4, 40, 30, '#3a78b8'); P.rect(6, 6, 36, 26, '#285a90'); for (i = 0; i < 3; i++) { P.rect(8 + i * 11, 8, 10, 10, '#e8f4fa'); P.rect(8 + i * 11, 20, 10, 10, i % 2 ? '#58a8e0' : '#f0f0f0'); } P.rect(4, 34, 40, 18, '#f4f4f0'); P.rect(8, 37, 32, 8, '#3a4a5a'); P.rect(9, 38, 30, 3, '#8ad0ea'); P.rect(6, 48, 6, 3, '#ffe890'); P.rect(36, 48, 6, 3, '#ffe890'); P.rect(4, 52, 8, 4, '#1a1a22'); P.rect(36, 52, 8, 4, '#1a1a22'); P.rect(4, 4, 40, 1, '#1a2430'); P.rect(3, 5, 1, 47, '#1a2430'); P.rect(44, 5, 1, 47, '#1a2430'); }
    else if (kind === 'trunk') { a = mk(24, 34); P = a[1]; P.ell(12, 31, 10, 3, 'rgba(0,0,0,.28)'); P.rect(8, 0, 9, 30, '#8a6a4a'); P.rect(9, 0, 3, 30, '#a8845c'); for (i = 0; i < 5; i++) { x = 3 + i * 4; P.rect(x, 12 + (i * 5) % 9, 1, 19 - (i * 5) % 9, '#7a5a3c'); } P.rect(5, 28, 15, 3, '#6a4c32'); }
    else if (kind === 'canopy') { a = mk(72, 52); P = a[1]; a[2].drawImage(R.Paint.bush(72, 50, LF, (seed || 1) % 7 + 1), 0, 1); }
    else if (kind === 'palm') { a = mk(44, 60); P = a[1]; P.ell(22, 57, 8, 2, 'rgba(0,0,0,.28)'); R.Paint.palm(a[2], 22, 59, 36, 17, PALMP, seed || 1); }
    else if (kind === 'ferry') {      // 港のフェリー（右が へさき）: 船体・甲板・客室 2 段・操舵室・煙突・救命艇
      a = mk(352, 84); P = a[1]; var fg = a[2], q = R.Paint; function lerpEdge(yy) { return yy < 48 ? 328 + (yy - 20) * 0.79 : 350 - (yy - 48) * 0.79; }
      for (y = 20; y < 76; y++) { var xe = Math.round(lerpEdge(y)); P.rect(6, y, xe - 6, 1, y < 54 ? '#8fb4a8' : y < 57 ? '#ffffff' : y < 60 ? '#e84a4a' : y < 68 ? '#f2f5f8' : y < 74 ? '#2a5aa0' : '#8e2c34'); if (y >= 57) { P.rect(xe - 14, y, 14, 1, y < 60 ? '#ff7a70' : y < 68 ? '#ffffff' : y < 74 ? '#4a7cc4' : '#b04048'); P.rect(6, y, 5, 1, 'rgba(20,24,60,.22)'); } }
      fg.save(); fg.globalAlpha = 0.5; fg.globalCompositeOperation = 'overlay'; q.put(fg, q.tex('flat', ['#30303c', '#5c5c68', '#808088', '#a4a4ac', '#dcdce4'], { seed: 21, a: 0.7, b: 0.3, st: 0.4 }), 6, 20, 322, 56); fg.restore();
      for (x = 10; x < 330; x += 7) P.rect(x, 21, 1, 33, 'rgba(40,80,70,.22)'); for (x = 22; x < 320; x += 16) { P.rect(x, 62, 4, 4, '#28405e'); P.px(x + 1, 63, '#8ad0ea'); }      // 甲板の目地・丸窓
      P.rect(28, 4, 244, 18, '#dfe5ec'); P.rect(28, 4, 244, 1, '#ffffff'); for (x = 40; x < 266; x += 22) { P.rect(x, 8, 12, 7, '#c2ccd6'); P.rect(x, 8, 12, 1, '#f4f8fc'); P.rect(x + 1, 15, 12, 1, 'rgba(40,50,80,.3)'); }      // 客室の屋根と、空調の箱
      P.rect(28, 22, 244, 28, '#f8fafc'); P.rect(28, 22, 244, 2, 'rgba(50,60,100,.4)'); P.rect(28, 35, 244, 1, '#b4c0cc'); P.rect(28, 36, 244, 1, '#ffffff'); P.rect(28, 48, 244, 2, '#c4ced8'); P.rect(266, 22, 6, 28, '#d4dce6');
      for (x = 34; x < 262; x += 11) { P.rect(x, 26, 8, 6, '#28587e'); P.rect(x, 26, 8, 2, '#8ad4f0'); P.px(x + 1, 29, '#d8f4fc'); P.rect(x, 39, 8, 6, '#28587e'); P.rect(x, 39, 8, 2, '#8ad4f0'); }
      for (x = 48; x < 250; x += 62) { P.rect(x, 17, 26, 7, '#ff8a2a'); P.rect(x, 17, 26, 2, '#ffc07a'); P.rect(x + 1, 24, 24, 1, '#a04a10'); P.rect(x + 3, 14, 1, 4, '#8a94a0'); P.rect(x + 22, 14, 1, 4, '#8a94a0'); }      // 救命艇
      P.rect(246, 0, 40, 30, '#f4f8fc'); P.rect(246, 0, 40, 1, '#ffffff'); P.rect(280, 0, 6, 30, '#d0d8e2'); P.rect(248, 8, 36, 7, '#1c3c5a'); P.rect(248, 8, 36, 2, '#78c4e4'); for (x = 255; x < 284; x += 8) P.rect(x, 8, 1, 7, '#f4f8fc'); P.rect(262, 0, 2, 5, '#6a7480');      // 操舵室
      P.rect(116, 0, 46, 22, '#e84a4a'); P.rect(116, 0, 46, 6, '#2a2a34'); P.rect(116, 6, 46, 1, '#ffffff'); P.rect(116, 12, 46, 4, '#ffffff'); P.rect(116, 0, 6, 22, 'rgba(255,255,255,.24)'); P.rect(152, 0, 10, 22, 'rgba(30,10,30,.28)'); P.rect(114, 22, 50, 2, 'rgba(40,40,70,.35)');      // 煙突
      P.rect(296, 34, 14, 10, '#5a6a78'); P.rect(296, 34, 14, 2, '#a8b4c0'); P.rect(316, 40, 6, 6, '#e8c030'); P.rect(14, 28, 10, 18, '#c84a3a'); P.rect(14, 28, 10, 2, '#ff9a80');      // へさきの巻きあげ機・ともの箱
      for (x = 12; x < 330; x += 9) { P.rect(x, 49, 1, 5, '#ffffff'); } P.rect(8, 49, 330, 1, '#ffffff'); P.rect(8, 51, 334, 1, 'rgba(255,255,255,.55)'); P.rect(6, 20, 322, 1, '#2a3440'); P.rect(5, 21, 1, 54, '#2a3440'); P.rect(6, 76, 322, 1, '#12203a');
      for (y = 20; y < 76; y++) P.px(Math.round(lerpEdge(y)), y, '#2a3440'); for (x = 0; x < 350; x += 3) if (r() < 0.6) P.rect(x, 78 + (r() * 3 | 0), 2 + (r() * 5 | 0), 1, r() < 0.5 ? '#e8fffc' : '#a8ecec');      // 船ばたの波
    }
    else if (kind === 'boat') {      // 漁船（上から）: 甲板の板・操舵室・いけすのふた・うき・ロープ
      a = mk(80, 42); P = a[1]; var hc = seed % 2 ? ['#2a6ea8', '#3a8ac8', '#7ac0ec'] : ['#b84a30', '#e86a4a', '#ffa88a'];
      P.poly([[4, 13], [62, 9], [79, 22], [62, 38], [4, 36]], 'rgba(8,50,80,.36)'); P.poly([[6, 9], [62, 7], [78, 20], [62, 34], [6, 33]], hc[0]); P.poly([[6, 9], [62, 7], [78, 20], [62, 30], [6, 29]], '#f6f8fa'); P.poly([[6, 27], [62, 28], [76, 21], [62, 32], [6, 31]], hc[1]); P.rect(8, 28, 52, 1, hc[2]);
      P.poly([[9, 12], [60, 10], [73, 20], [60, 26], [9, 26]], '#c89a62'); for (y = 13; y < 26; y += 3) P.rect(9, y, 55, 1, '#a87c48'); P.rect(9, 25, 52, 1, '#7a5630');
      P.rect(20, 8, 20, 15, '#dfe5ec'); P.rect(20, 8, 20, 1, '#ffffff'); P.rect(20, 17, 20, 7, '#f8fafc'); P.rect(22, 18, 16, 4, '#28587e'); P.rect(22, 18, 16, 1, '#8ad4f0'); P.rect(38, 9, 2, 15, '#b8c2cc'); P.rect(21, 24, 20, 1, 'rgba(40,20,30,.4)');
      P.rect(45, 13, 12, 9, '#2a9a98'); P.rect(45, 13, 12, 2, '#6ad0c8'); P.rect(46, 16, 3, 3, '#ffd060'); P.rect(52, 18, 3, 3, '#ff9a3a'); P.disc(14, 17, 3, '#ff8a3a'); P.px(13, 16, '#ffe0b0'); P.disc(13, 22, 2, '#ffd060'); P.rect(63, 17, 4, 4, '#d8c8a0'); P.rect(64, 18, 2, 2, '#8a7a58');
      P.rect(29, 0, 1, 9, '#5a4a3a'); P.rect(30, 1, 7, 4, '#e84a4a'); P.rect(30, 1, 7, 1, '#ff9a8a'); P.poly([[6, 9], [62, 7], [62, 8], [6, 10]], '#2a3440'); for (x = 0; x < 76; x += 3) if (r() < 0.5) P.rect(x, 36 + (r() * 3 | 0), 2 + (r() * 4 | 0), 1, '#e0fcf8');
    }
    else if (kind === 'sign') { a = mk(40, 30); P = a[1]; P.rect(8, 18, 2, 12, '#6a5a4a'); P.rect(30, 18, 2, 12, '#6a5a4a'); P.rect(1, 2, 38, 17, '#2a6a4a'); P.rect(2, 3, 36, 15, '#3a8a5e'); P.rect(1, 2, 38, 1, '#f4f0e0'); P.rect(1, 18, 38, 1, '#1a3a2a'); }
    else if (kind === 'power') {      // 配電盤（灰色の箱に、黄色い稲妻の札）
      a = mk(16, 26); P = a[1]; P.ell(8, 24, 7, 2, 'rgba(0,0,0,.3)'); P.rect(1, 2, 14, 21, '#7c8794'); P.rect(1, 2, 14, 5, '#a4aebb'); P.rect(1, 2, 14, 1, '#d4dce4');
      P.rect(3, 9, 10, 12, '#66707c'); P.rect(4, 10, 8, 10, '#5a636e'); P.poly([[9, 10], [5, 15], [8, 15], [6, 20], [11, 14], [8, 14], [10, 10]], '#ffd23a');
      P.rect(12, 14, 1, 3, '#2a3038'); P.rect(1, 22, 14, 1, '#3a424c'); P.rect(0, 2, 1, 21, '#2a3038'); P.rect(15, 2, 1, 21, '#2a3038'); P.rect(1, 1, 14, 1, '#2a3038');
      P.rect(4, 4, 2, 1, '#5aff8a'); P.rect(8, 4, 2, 1, '#ff5a6a');
    }
    else if (kind === 'tower') {      // 屋根の上の見張り台（探照灯）
      a = mk(20, 30); P = a[1]; P.rect(4, 12, 2, 18, '#5a5a6a'); P.rect(14, 12, 2, 18, '#5a5a6a'); for (y = 14; y < 30; y += 6) { P.line(5, y, 15, y + 5, 1, '#7a7a8a'); P.line(15, y, 5, y + 5, 1, '#7a7a8a'); }
      P.rect(1, 8, 18, 5, '#3a3a4a'); P.rect(1, 8, 18, 1, '#8a8a9a'); P.rect(6, 1, 8, 8, '#4a4a5a'); P.rect(7, 2, 6, 5, '#fff6c0'); P.rect(8, 3, 4, 3, '#ffffff');
    }
    else if (kind === 'arch') { a = mk(84, 30); P = a[1]; P.rect(0, 6, 3, 24, '#c84a5a'); P.rect(81, 6, 3, 24, '#c84a5a'); P.rect(0, 2, 84, 6, '#e85a6a'); P.rect(0, 2, 84, 1, '#ffb0b8'); P.rect(0, 8, 84, 1, '#8a2a3a'); for (i = 0; i < 9; i++) { P.rect(6 + i * 9, 9, 6, 7, AWN[i % 5]); P.rect(6 + i * 9, 16, 6, 1, 'rgba(0,0,0,.3)'); } }
    return a[0];
  }

  // ================================================================ 床の 1 マスを描く
  // 2026-12-22: 床・海・桟橋・壁に質感をつけた（部品は 61_paint.js の R.Paint）。マスの種類と当たり判定は、そのまま
  var TX = null, GR = ['#2f8242', '#409a4e', '#54b05c', '#6ec470', '#94da8c', '#c8f2ac'], LF = ['#123a26', '#1c5432', '#296c3e', '#3a864c', '#56a65e', '#8cce80'], PALMP = ['#1c6a3a', '#2a8446', '#3aa052', '#5cc068', '#9ae08a'];
  function texs() {
    var q = R.Paint, h = q.hash, v = q.vn; TX = [];
    TX[GRASS] = q.tex('grass', GR, { seed: 4, n: 2400, h: 3, flower: ['#fff6a0', '#ffd0e0', '#ffffff'], fn: 34 });
    TX[CONC] = TX[PUDDLE] = q.tex('flat', ['#969080', '#aaa494', '#bcb6a6', '#ccc6b8', '#dedaca'], { seed: 11, a: 0.36, b: 0.22 });
    TX[ROAD] = q.tex('flat', ['#565662', '#64646f', '#72727e', '#80808c', '#9494a0'], { seed: 12, a: 0.26, b: 0.42 });
    TX[PAVE] = q.tex('flat', ['#bca67a', '#ceb88c', '#decaa0', '#eadab6', '#f8ecd0'], { seed: 13, a: 0.3, b: 0.2 });
    TX[SAND] = q.tex('sand', ['#c2a66c', '#d8be86', '#e8d4a2', '#f2e4be', '#faf1d8', '#fffdf0'], { seed: 3 });
    TX[DIRT] = q.tex('flat', ['#a27e50', '#ba9666', '#ceac7c', '#dec094', '#f0d8b0'], { seed: 14, a: 0.46, b: 0.34, cell: 32 });
    TX[FOREST] = q.tex('leaf', LF, { seed: 2, r: 8, n: 760 });
    TX[SWALL] = q.tex('rock', ['#6e6450', '#8c826a', '#a89e84', '#c2b89e', '#dad2ba', '#f2ecd8'], { seed: 5, cw: 256 / 28, ch: 256 / 34, crack: 0.8 });
    TX[CWALL] = q.tex('flat', ['#7c828a', '#949aa2', '#a8aeb6', '#bcc2c8', '#d2d6da'], { seed: 15, a: 0.3, b: 0.2, st: 0.6 });
    TX[PLANK] = q.bake(256, 256, ['#5c3e20', '#7c562e', '#98703e', '#b48a50', '#cea668', '#e6c68c'], function (x, y) {      // 桟橋の板（4 点ごと）
      var bd = y >> 2, k = y & 3, off = (h(bd, 1, 5) * 64) | 0, sg = ((x + off) & 255) >> 6, u = (x + off) & 63; if (k === 3 || u === 0) return 0.06;
      return 0.52 + (h(bd, sg, 6) - 0.5) * 0.34 + (v(x, y, 32, 4, 7) - 0.5) * 0.36 + (k === 0 ? 0.16 : 0) + ((u === 2 || u === 61) && k === 1 ? -0.4 : 0);
    }, 0.8);
    return TX;
  }
  function tile(P, t, x, y, n, fl) {
    var px = x * T, py = y * T, h = hash(x * 131 + y * 977), i, up = y > 0 ? fl[(y - 1) * W + x] : t, dn = y < H - 1 ? fl[(y + 1) * W + x] : t, g = P.ctx, X = TX[t];
    function wet(q) { return q === SEA || q === PLANK; }
    if (t !== SEA) g.drawImage(X, px & 255, py & 255, T, T, px, py, T, T);
    if (t === CONC || t === PUDDLE) {
      if (x % 4 === 0) { P.rect(px, py, 1, T, '#8e8878'); P.rect(px + 1, py, 1, T, '#d8d2c4'); } if (y % 4 === 0) { P.rect(px, py, T, 1, '#8e8878'); P.rect(px, py + 1, T, 1, '#d8d2c4'); }      // 打ちつぎの目地
      if (h < 0.05) for (i = 0; i < 9; i++) P.px(px + 3 + i, py + 5 + Math.round(Math.sin(i * 0.9 + x) * 2), '#8a8474'); else if (h > 0.965) { P.ell(px + 8, py + 8, 5, 3, 'rgba(60,60,72,.16)'); P.ell(px + 6, py + 7, 2, 1, 'rgba(60,60,72,.2)'); }      // ひび・油のしみ
    }
    if (t === PAVE) { P.rect(px, py, 8, 8, 'rgba(150,112,56,.2)'); P.rect(px + 8, py + 8, 8, 8, 'rgba(150,112,56,.2)'); for (i = 0; i < 16; i += 8) { P.rect(px, py + i, T, 1, 'rgba(112,82,40,.42)'); P.rect(px + i, py, 1, T, 'rgba(112,82,40,.42)'); P.rect(px + 1, py + i + 1, T - 1, 1, 'rgba(255,250,226,.4)'); } }
    else if (t === PUDDLE) {      // 魚市場の水たまり（コンクリートの上の、ぬれた所）
      var lt = x > 0 && fl[y * W + x - 1] === PUDDLE, rt = x < W - 1 && fl[y * W + x + 1] === PUDDLE, ut = up === PUDDLE, dt = dn === PUDDLE, k;
      for (i = 0; i < T; i++) { var a0 = lt ? 0 : 2 + Math.round(1.6 * Math.sin(i * 0.7 + x)), a1 = rt ? T : T - 2 - Math.round(1.6 * Math.cos(i * 0.6 + y)); if (!ut && i < 3) { a0 = Math.max(a0, 8 - i * 2); a1 = Math.min(a1, 8 + i * 2 + 2); if (!i) continue; } if (!dt && i > 12) { a0 = Math.max(a0, 3 + (i - 12) * 2); a1 = Math.min(a1, 13 - (i - 12) * 2); }
        if (a1 <= a0) continue; P.rect(px + a0, py + i, a1 - a0, 1, '#7690a2'); if (a1 - a0 > 3) P.rect(px + a0 + (lt ? 0 : 1), py + i, a1 - a0 - (lt ? 0 : 1) - (rt ? 0 : 1), 1, (i + y) % 5 === 1 ? '#a8c8d8' : '#90b0c2'); }
      P.rect(px + 4, py + 6, 5, 1, '#e4f4fc'); if (h > 0.5) P.rect(px + 9, py + 10, 3, 1, '#d4ecf8');
    }
    else if (t === DIRT) { if (h < 0.16) { P.rect(px + 4, py + 9, 4, 2, '#8c6c44'); P.rect(px + 4, py + 8, 3, 2, '#dcc8a4'); P.px(px + 4, py + 8, '#fff2d6'); } }
    else if (wet(t)) {
      if (!wet(up)) {      // 岸壁の側面と、波打ちぎわ
        g.drawImage(TX[CWALL], px & 255, 0, T, 7, px, py, T, 7); P.rect(px, py, T, 1, '#5a5650'); P.rect(px, py + 1, T, 3, 'rgba(70,58,44,.2)'); P.rect(px, py + 4, T, 3, 'rgba(24,60,52,.46)'); P.rect(px, py + 7, T, 1, '#1a5a70');
        for (i = 0; i < T; i += 2) if (hash(px + i + py * 3) < 0.7) P.rect(px + i, py + 8 + (hash(px + i) < 0.3 ? 1 : 0), 2, 1, '#e8fffc');
      }
      if (t === SEA) { if (x > 0 && !wet(fl[y * W + x - 1])) { P.rect(px, py, 1, T, '#1a5a70'); for (i = 0; i < T; i += 2) if (hash(px * 3 + py + i) < 0.6) P.rect(px + 1, py + i, 1, 2, '#d8f8f4'); } if (x < W - 1 && !wet(fl[y * W + x + 1])) for (i = 0; i < T; i += 2) if (hash(px * 5 + py + i) < 0.6) P.rect(px + T - 2, py + i, 1, 2, '#d8f8f4'); if (!wet(dn)) for (i = 0; i < T; i += 2) if (hash(px * 7 + py + i) < 0.6) P.rect(px + i, py + T - 2, 2, 1, '#d8f8f4'); if (up === PLANK) { P.rect(px, py, T, 4, 'rgba(6,40,70,.42)'); P.rect(px, py + 4, T, 2, 'rgba(6,40,70,.2)'); } }
      else {
        g.drawImage(X, px & 255, py & 255, T, T, px, py, T, T); if (up !== PLANK) P.rect(px, py, T, 1, '#f4d8a4'); if (fl[y * W + x - 1] !== PLANK) P.rect(px, py, 1, T, '#5c3e20'); if (fl[y * W + x + 1] !== PLANK) P.rect(px + T - 1, py, 1, T, '#5c3e20');
        if (dn !== PLANK) { P.rect(px, py + T - 3, T, 3, '#5a3e22'); P.rect(px, py + T - 3, T, 1, '#8a6438'); if (x % 3 === 0) { P.rect(px + 2, py + T - 5, 4, 5, '#4a3018'); P.rect(px + 2, py + T - 5, 4, 1, '#a07a4a'); } }
      }
    }
    else if (t === FOREST) { if (dn !== FOREST) { P.rect(px, py + T - 3, T, 3, 'rgba(6,24,20,.4)'); } }
    else if (t === SWALL || t === CWALL) {      // 石垣（サンゴの石を積んだ壁）／コンクリートの塀: 上の面と、手前の面
      var wl = function (q) { return q === t; }, same = wl(dn);
      P.rect(px, py, T, same ? T : 7, 'rgba(255,252,236,.3)'); if (!same) { P.rect(px, py + 7, T, 1, 'rgba(50,40,30,.5)'); P.rect(px, py + 8, T, 8, 'rgba(50,40,50,.2)'); P.rect(px, py + T - 1, T, 1, '#4a4038'); }
      if (!wl(up)) P.rect(px, py, T, 1, '#fffdf0'); if (!(x > 0 && wl(fl[y * W + x - 1]))) P.rect(px, py, 1, T, 'rgba(255,252,236,.5)'); if (!(x < W - 1 && wl(fl[y * W + x + 1]))) P.rect(px + T - 1, py, 1, T, 'rgba(50,40,30,.5)');
      if (t === SWALL && !same && h < 0.4) { P.rect(px + (h * 30 | 0), py + 9, 3, 4, '#4a9a50'); P.px(px + (h * 30 | 0) + 1, py + 13, '#3a8444'); }      // 石のすきまの草
    }
  }
  // 床のふち: 草は、となりの道へ少しはみ出す。高い物の右と下には、影が落ちる
  function edges(P, fl, col) {
    var x, y, i, d, k, h, g = P.ctx; function soft(t) { return t === CONC || t === ROAD || t === PAVE || t === DIRT || t === PUDDLE; } function at(a, xx, yy) { return xx < 0 || yy < 0 || xx >= W || yy >= H ? -1 : a[yy * W + xx]; }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var t = fl[y * W + x], px = x * T, py = y * T;
      if (t === GRASS || t === FOREST) for (d = 0; d < 4; d++) {
        if (!soft(at(fl, x + [1, -1, 0, 0][d], y + [0, 0, 1, -1][d]))) continue;
        for (i = 0; i < T; i++) { h = hash(px * 7 + py * 13 + i * 31 + d * 101); k = h < 0.25 ? 0 : 1 + (h * 4 | 0); if (!k) continue; var C = t === GRASS ? GR : LF, c0 = C[1 + (h * 37 % 3 | 0)];
          if (d === 0) P.rect(px + T, py + i, k, 1, c0); else if (d === 1) P.rect(px - k, py + i, k, 1, c0); else if (d === 2) { P.rect(px + i, py + T, 1, k, c0); } else { P.rect(px + i, py - k, 1, k, c0); P.px(px + i, py - k, C[4]); } }
      }
      if (col[y * W + x] === 1 || t === SEA || t === SWALL || t === CWALL || t === FOREST) continue;
      if (at(col, x - 1, y) === 1) { g.fillStyle = 'rgba(20,22,60,.2)'; g.fillRect(px, py, 6, T); g.fillStyle = 'rgba(20,22,60,.14)'; g.fillRect(px, py, 3, T); g.fillStyle = 'rgba(20,22,60,.1)'; for (i = 0; i < T; i += 2) g.fillRect(px + 6, py + i, 1, 1); }
      if (at(col, x, y - 1) === 1) { g.fillStyle = 'rgba(20,22,60,.22)'; g.fillRect(px, py, T, 3); g.fillStyle = 'rgba(20,22,60,.12)'; g.fillRect(px, py + 3, T, 2); }
    }
  }

  // ================================================================ マップを組み立てる
  function build() {
    var fl = new Uint8Array(W * H), col = new Uint8Array(W * H), hide = new Uint8Array(W * H), props = [], over = [], seed = 11;
    var x, y, i;
    function F(x0, y0, x1, y1, t) { for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) fl[yy * W + xx] = t; }
    function C(x0, y0, x1, y1, k) { for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) col[yy * W + xx] = k; }
    function HD(x0, y0, x1, y1) { for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) hide[yy * W + xx] = 1; }
    function put(img, px, base, alpha) { props.push({ img: img, x: px, y: base - img.height, by: base, a: alpha || 1 }); }      // by = 手前・奥を決める足もとの y
    function top(img, px, py, rect) { over.push({ img: img, x: px, y: py, r: rect || null }); }      // いつも主人公の上に描く物（rect の中に主人公がいると、すける）
    function bld(bx, by, w, h, style, shop) { C(bx, by, bx + w - 1, by + h - 1, 1); put(bldArt(w, h, style, ++seed, shop), bx * T, (by + h) * T); }
    function cont(cx, cy, w, h) { C(cx, cy, cx + w - 1, cy + h - 1, 1); put(contArt(w, h, ++seed), cx * T, (cy + h) * T); }
    function crate(cx, cy) { col[cy * W + cx] = 1; put(simple('crate'), cx * T, (cy + 1) * T); }
    function box(cx, cy) { col[cy * W + cx] = 2; put(simple('box', ++seed), cx * T, (cy + 1) * T); }
    function wall(x0, y0, x1, y1, t) { F(x0, y0, x1, y1, t || SWALL); C(x0, y0, x1, y1, 1); }
    function bush(cx, cy) { hide[cy * W + cx] = 1; put(simple('bush', ++seed), cx * T - 1, (cy + 1) * T + 2, 0.92); }
    function net(cx, cy) { HD(cx, cy, cx + 1, cy + 1); put(simple('net'), cx * T, (cy + 2) * T + 2, 0.9); }
    function tree(cx, cy) { col[cy * W + cx] = 1; put(simple('trunk'), cx * T - 4, (cy + 1) * T); top(simple('canopy', ++seed), cx * T - 28, cy * T - 44, [cx * T - 24, cy * T - 40, 64, 44]); }
    function stall(sx, sy) { C(sx, sy, sx + 2, sy, 2); HD(sx, sy + 1, sx + 2, sy + 1); put(simple('table', ++seed), sx * T, (sy + 1) * T + 2); top(simple('awning', seed), sx * T - 2, sy * T - 8, [sx * T, sy * T, 48, 34]); }

    F(0, 0, W - 1, H - 1, GRASS);
    // ---- 北のはしの森、左右のはし
    F(0, 0, W - 1, 2, FOREST); C(0, 0, W - 1, 2, 1); F(0, 0, 1, H - 1, FOREST); C(0, 0, 1, H - 1, 1); F(94, 7, 95, H - 1, FOREST); C(94, 0, 95, H - 1, 1); C(94, 3, 95, 5, 0);
    // ================= 名瀬港（下の段）
    F(0, 58, W - 1, H - 1, SEA); F(0, 46, 3, H - 1, SEA); F(4, 46, 93, 57, CONC); F(94, 46, 95, H - 1, SEA);
    bld(2, 42, 10, 4, 'ware'); bld(12, 42, 9, 4, 'ware'); bld(21, 42, 10, 4, 'white'); bld(31, 42, 9, 4, 'ware'); bld(40, 42, 10, 4, 'ware'); bld(50, 42, 8, 4, 'white'); bld(58, 42, 10, 4, 'ware'); bld(68, 42, 8, 4, 'ware'); bld(76, 42, 6, 4, 'white'); bld(86, 42, 8, 4, 'ware');
    F(82, 38, 85, 47, ROAD);
    cont(16, 49, 4, 3); cont(24, 53, 4, 3); cont(33, 48, 3, 3); cont(41, 52, 5, 3); cont(52, 48, 3, 4); cont(60, 53, 4, 3); cont(70, 49, 3, 3); cont(76, 54, 3, 2);
    [[12, 51], [13, 51], [21, 56], [29, 49], [30, 49], [38, 56], [47, 49], [48, 49], [48, 50], [57, 56], [66, 48], [67, 56], [74, 53]].forEach(function (q) { box(q[0], q[1]); });
    for (x = 8; x < 92; x += 6) { col[57 * W + x] = 2; put(simple('boll'), x * T, 58 * T); }
    [10, 34, 58, 88].forEach(function (px2) { col[47 * W + px2] = 2; put(simple('palm'), px2 * T - 14, 48 * T); });
    net(13, 47); net(46, 55); net(56, 46); net(72, 55);
    put(simple('ferry'), 3 * T, 63 * T + 14); put(simple('boat', 1), 40 * T, 61 * T + 6); put(simple('boat', 2), 64 * T, 62 * T); put(simple('boat', 3), 86 * T, 61 * T + 4);
    // ================= 魚市場（まん中の段の右）
    F(50, 24, 93, 41, CONC);
    [28, 33, 38].forEach(function (sy) { [54, 58, 62, 66, 70, 74].forEach(function (sx) { if (sy === 38 && sx === 74) return; stall(sx, sy); }); });
    C(78, 25, 80, 27, 1); put(simple('truck'), 78 * T, 28 * T + 4);
    bld(87, 24, 6, 4, 'white');
    [[52, 25], [53, 25], [52, 40], [76, 36], [77, 36], [51, 36], [86, 33], [86, 34]].forEach(function (q) { box(q[0], q[1]); });
    crate(60, 25); crate(61, 25); crate(72, 41); crate(88, 37); crate(89, 37);
    wall(48, 24, 49, 41, CWALL); F(48, 31, 49, 33, PAVE); C(48, 31, 49, 33, 0);
    // 水たまり（屋台のあいだの通路。ふつうに歩くと音が出る）
    [[61, 31], [61, 32], [62, 32], [69, 35], [69, 36], [70, 36], [57, 36], [57, 37], [65, 30], [66, 30], [73, 31], [73, 32], [64, 40], [65, 40], [65, 41], [81, 33], [82, 33], [81, 34]].forEach(function (q) { if (!col[q[1] * W + q[0]]) fl[q[1] * W + q[0]] = PUDDLE; });
    // ================= 商店街（まん中の段の左）
    F(2, 30, 47, 34, PAVE); F(4, 17, 7, 29, ROAD);
    bld(2, 24, 2, 6, 'white'); bld(8, 24, 7, 6, 'red', true); bld(17, 24, 7, 6, 'white', true); bld(24, 24, 6, 6, 'tin', true); bld(32, 24, 7, 6, 'red', true); bld(39, 24, 9, 6, 'white', true);
    F(15, 26, 16, 29, PAVE); wall(15, 24, 16, 25, CWALL); F(30, 26, 31, 29, PAVE); wall(30, 24, 31, 25, CWALL);
    bush(15, 26); bush(16, 26); bush(30, 26); bush(31, 26); bush(46, 34); bush(47, 34);      // 46〜47 = シャッターわきの再開の台のそばの茂み
    col[28 * W + 31] = 1; put(simple('power'), 31 * T, 29 * T);      // 配電盤（路地の奥。落とすと商店街のカメラと赤外線が止まる）
    bld(2, 35, 8, 7, 'tin'); bld(10, 38, 2, 4, 'white'); bld(12, 35, 9, 7, 'red'); bld(21, 35, 7, 7, 'white'); bld(28, 38, 2, 4, 'tin'); bld(30, 35, 9, 7, 'tin'); bld(39, 35, 9, 7, 'red');
    F(10, 35, 11, 37, PAVE); F(28, 35, 29, 37, PAVE); bush(10, 37); bush(11, 37); bush(28, 37); bush(29, 37);
    crate(41, 30); crate(33, 34); crate(34, 34); crate(26, 30); crate(18, 34); crate(11, 30);
    [12, 22, 32, 42].forEach(function (ax) { top(simple('arch'), ax * T - 2, 30 * T - 22, null); });
    // ================= 北へ抜ける道と、段のあいだの家なみ
    bld(2, 20, 2, 4, 'white'); bld(8, 20, 10, 4, 'red'); bld(18, 20, 9, 4, 'tin'); bld(27, 20, 10, 4, 'white'); bld(37, 20, 11, 4, 'red'); bld(48, 20, 9, 4, 'tin'); bld(57, 20, 10, 4, 'white'); bld(67, 20, 9, 4, 'red'); bld(76, 20, 9, 4, 'tin'); bld(85, 20, 9, 4, 'white');
    // ================= 船だまり（上の段の左）
    F(2, 3, 46, 5, CONC); F(2, 17, 46, 19, CONC); F(2, 6, 46, 16, SEA); F(4, 17, 7, 19, ROAD);
    bld(30, 16, 7, 4, 'tin');
    F(14, 9, 15, 16, PLANK); F(14, 9, 26, 10, PLANK); F(24, 8, 27, 11, PLANK); F(28, 9, 30, 10, PLANK); F(31, 6, 32, 10, PLANK);
    F(20, 11, 21, 14, PLANK); F(19, 13, 22, 15, PLANK); F(8, 12, 13, 13, PLANK); F(6, 11, 8, 14, PLANK);
    box(25, 8); box(27, 11); box(19, 15); bush(9, 19); bush(10, 19); bush(23, 19); bush(24, 19); bush(36, 3); bush(37, 3); net(11, 17);
    put(simple('boat', 4), 23 * T + 4, 16 * T); put(simple('boat', 5), 34 * T, 13 * T); put(simple('boat', 6), 38 * T, 9 * T); put(simple('boat', 7), 3 * T, 9 * T); put(simple('boat', 8), 40 * T, 15 * T + 8);
    [12, 22, 42].forEach(function (px3) { col[3 * W + px3] = 2; put(simple('palm'), px3 * T - 14, 4 * T); });
    wall(47, 3, 48, 19, SWALL); F(47, 3, 48, 5, DIRT); C(47, 3, 48, 5, 0);
    // ================= 石垣とガジュマルの道（上の段の右）
    F(49, 3, 60, 5, DIRT); F(59, 3, 60, 15, DIRT); F(59, 13, 74, 15, DIRT); F(73, 3, 74, 15, DIRT); F(73, 3, 95, 5, DIRT);
    wall(49, 6, 58, 6); wall(58, 6, 58, 19); wall(49, 19, 58, 19); F(58, 9, 58, 9, GRASS); col[9 * W + 58] = 0;      // 庭 A（茂みと宝箱。入口は右の壁）
    bld(50, 13, 7, 5, 'red'); bush(52, 8); bush(53, 8); bush(56, 10); bush(57, 10); tree(50, 8);
    wall(61, 3, 61, 12); wall(61, 12, 72, 12); wall(72, 3, 72, 12); F(61, 10, 61, 10, GRASS); col[10 * W + 61] = 0;      // 庭 B
    bld(63, 4, 8, 4, 'white'); bush(62, 10); bush(63, 10); bush(64, 11); tree(69, 10);
    top(simple('tower'), 66 * T, 3 * T - 18, null);      // 屋根の上の見張り台（探照灯）
    wall(59, 16, 93, 16); bld(61, 17, 9, 3, 'tin'); bld(70, 17, 8, 3, 'red'); bld(78, 17, 8, 3, 'white'); bld(86, 17, 8, 3, 'tin'); C(59, 17, 60, 19, 1); F(59, 17, 60, 19, FOREST);
    wall(75, 6, 75, 15); wall(75, 6, 93, 6); F(75, 11, 75, 11, GRASS); col[11 * W + 75] = 0;      // 庭 D
    F(91, 6, 92, 6, DIRT); C(91, 6, 92, 6, 0);      // 庭 D の北の塀のすき間（大浜へのもう 1 本の道。猟犬が庭を見まわっている）
    bld(79, 8, 9, 5, 'red'); bush(76, 10); bush(77, 10); bush(76, 12); tree(90, 10); tree(78, 14);
    bush(53, 3); bush(54, 3); bush(59, 9); bush(59, 10); bush(66, 13); bush(67, 13); bush(73, 8); bush(73, 9); bush(82, 3); bush(83, 3);
    // 水は通れない（桟橋は通れる）
    for (i = 0; i < W * H; i++) if (fl[i] === SEA && !col[i]) col[i] = 3;

    // ---- 床の絵を 1 枚に
    var a = mk(W * T, H * T), P = a[1];
    texs();
    R.Paint.sea(P.ctx, W * T, H * T, function (X, Y) { var q = fl[(Y >> 4) * W + (X >> 4)]; return q === SEA || q === PLANK; }, [[0, 46 * T, 4 * T, 18 * T], [4 * T, 58 * T, 90 * T, 6 * T], [94 * T, 46 * T, 2 * T, 18 * T], [2 * T, 6 * T, 45 * T, 11 * T]], ['#7ce0dc', '#4accd0', '#2cb2c6', '#1c98ba', '#147eaa', '#0f6696'], 70, 61);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) tile(P, fl[y * W + x], x, y, 0, fl);
    edges(P, fl, col);
    // 道の白い線・港の黄色い線・市場の区画
    for (y = 38; y < 48; y += 2) P.rect(83 * T + 15, y * T + 4, 2, 10, '#f0ece0');
    for (x = 5; x < 92; x++) if (x < 82 || x > 85) P.rect(x * T, 46 * T + 10, 12, 2, '#f0c840');
    for (x = 5; x < 93; x++) P.rect(x * T, 57 * T + 2, 16, 2, '#f0c840');
    props.sort(function (p1, p2) { return p1.by - p2.by; });

    // ---- 小さい地図（1 マス 1 点）
    var m = mk(W, H), MP = m[1], MC = ['#5cb864', '#c6c0b2', '#8a8a94', '#e2d2ac', '#f0e2b4', '#b98c52', '#22aec4', '#d8bc8c', '#2a7a40', '#9a9078', '#8e949c', '#8ec8e0'];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) MP.px(x, y, col[y * W + x] === 1 && fl[y * W + x] < SWALL && fl[y * W + x] !== FOREST ? '#6a4a5a' : MC[fl[y * W + x]]);

    function c(tx, ty) { return [tx * T + 8, ty * T + 8]; }
    return {
      T: T, W: W, H: H, fl: fl, col: col, hide: hide, floor: a[0], mini: m[0], props: props, over: over, SEA: SEA, PLANK: PLANK, PUDDLE: PUDDLE,
      start: c(7, 54), honoka: c(10, 53), goalX: 90 * T + 8, goalSign: [88 * T, 7 * T + 12], honokaEnd: [94 * T + 4, 4 * T + 8],
      // 見張り: [種類, 巡回の点…]（マス）。点が 1 つなら、その場で見回す（3 つめの数 = まん中の向き。度。右 0・下 90）
      //   robot = 巡回の機兵 / heavy = 重装機兵（背後からも倒せない。少し遠くまで見る）/ hound = 機械の猟犬（近くでは、物陰にいても においで気づく）/ drone = ドローン（足もとの光の輪）
      guards: [
        // 名瀬港（0〜5）
        ['robot', [20, 52], [31, 52], [31, 56], [20, 56]], ['robot', [38, 47], [50, 47], [50, 51], [38, 51]], ['robot', [66, 51], [80, 51]], ['drone', [56, 47], [68, 47], [68, 56], [56, 56]],
        ['robot', [54, 56], [36, 56]], ['heavy', [83, 48, 90]],
        // 魚市場（6〜11。6 = 鍵を持つ「市場の番」）
        ['heavy', [56, 31], [75, 31], [75, 36], [56, 36]], ['robot', [84, 30], [92, 30], [92, 34], [84, 34]], ['robot', [52, 27], [52, 39]], ['drone', [64, 26], [80, 30], [64, 40], [54, 34]],
        ['robot', [64, 26], [76, 26]], ['robot', [78, 40], [56, 40]],
        // 商店街（12〜14）
        ['robot', [38, 31], [10, 31]], ['hound', [9, 33], [38, 33]], ['robot', [5, 32, 0]],
        // 船だまり（15〜18）
        ['robot', [15, 10], [25, 10]], ['robot', [33, 4], [45, 4]], ['robot', [9, 18], [27, 18]], ['drone', [12, 8], [29, 8], [27, 12], [12, 11]],
        // 石垣の道（19〜25）
        ['robot', [57, 4, 180]], ['hound', [60, 5], [60, 14]], ['robot', [62, 14], [72, 14]], ['robot', [74, 12], [74, 6]], ['heavy', [77, 4], [88, 4]], ['drone', [78, 4], [90, 4]], ['hound', [77, 14], [92, 14], [92, 8], [89, 13]]
      ],
      keyGuard: 6,
      // 監視カメラ: [x, y（ドット）, まん中の向き（ラジアン）, 首を振る幅]
      cams: [[81 * T + 8, 46 * T + 2, Math.PI / 2, 0.8], [27 * T + 8, 30 * T + 2, Math.PI / 2, 0.9], [13 * T + 8, 34 * T + 12, -Math.PI / 2, 0.9], [86 * T + 8, 5 * T + 14, -Math.PI / 2, 0.8],
        [89 * T + 8, 28 * T + 2, Math.PI / 2, 0.7], [47 * T + 2, 6 * T + 4, Math.PI, 0.5]],
      // 赤外線の柵: [x0, y0, x1, y1（ドット）, 周期, ずれ]
      lasers: [[36 * T + 8, 30 * T, 36 * T + 8, 35 * T, 170, 0], [21 * T + 8, 30 * T, 21 * T + 8, 35 * T, 170, 80], [73 * T, 9 * T + 8, 75 * T, 9 * T + 8, 150, 30], [4 * T, 28 * T + 8, 8 * T, 28 * T + 8, 200, 60]],
      // 探照灯: 光のもと src（ドット）から、path（マス）を順にめぐる光の輪（半径 r、速さ spd）
      lights: [
        { src: [40 * T + 40, 61 * T + 12], path: [[12, 50], [30, 49], [44, 55], [22, 56]], spd: 0.45, r: 26 },
        { src: [64 * T + 40, 62 * T + 8], path: [[52, 50], [74, 48], [78, 55], [58, 56]], spd: 0.5, r: 26 },
        { src: [38 * T + 40, 9 * T + 14], path: [[16, 9], [26, 9], [21, 13], [9, 12]], spd: 0.4, r: 22 },
        { src: [66 * T + 10, 3 * T - 14], path: [[62, 14], [73, 14], [73, 4], [66, 9]], spd: 0.45, r: 24 }
      ],
      // 配電盤: 立つ所 (x, y)（ドット）と、止まるカメラ・赤外線の範囲（マス）
      power: { x: 30 * T + 8, y: 28 * T + 10, bx: 31 * T + 8, by: 28 * T, area: [2, 24, 47, 42] },
      // 門: [x, y, w, h（マス）, 開けるもの, 向き]
      gates: [{ x: 48, y: 31, w: 2, h: 3, key: 'market', name: '市場のシャッター' }, { x: 47, y: 3, w: 2, h: 3, key: 'lever', name: '石垣の門' }],
      lever: c(21, 14),
      // 宝箱: smoke = 煙玉、can = 空き缶
      chests: [[7, 12, 'smoke'], [53, 9, 'can'], [15, 28, 'smoke'], [77, 11, 'can'], [90, 30, 'smoke'], [87, 55, 'can']],
      // 再開の台（主人公は台の 10 ドット下に立つ）。見張りの通り道や探照灯の正面に置かない。6 つめは庭 B の茂みの中
      checks: [c(83, 44), c(45, 32), c(5, 23), c(20, 13), c(47, 4), c(62, 9)],
      crystals: [[12, 54], [22, 50], [28, 57], [36, 52], [44, 48], [50, 55], [58, 51], [66, 54], [74, 47], [80, 56], [84, 44], [84, 39], [72, 30], [64, 31], [56, 36], [60, 40], [80, 34], [88, 31],
      [44, 32], [38, 33], [30, 27], [26, 32], [16, 28], [14, 33], [10, 36], [6, 26], [6, 19], [16, 18], [14, 13], [20, 10], [26, 9], [10, 12], [32, 8], [38, 4], [44, 5], [52, 4], [60, 8], [64, 14], [70, 14], [74, 10], [80, 4], [86, 5]],
      cans: [[70, 26], [3, 32], [26, 11], [60, 14]],      // 落ちている空き缶（拾える）
      signs: [[5 * T, 49 * T, '名瀬港'], [79 * T, 38 * T, '魚市場'], [43 * T, 30 * T + 12, '商店街'], [16 * T, 18 * T + 4, '船だまり'], [54 * T + 8, 7 * T + 12, '石垣の道']]      // 上の段の道の標識は、石垣の手前（道の上に立てると、画面の上の枠にかくれて読めない）
    };
  }
  R.TopMap = { build: build };
})();
