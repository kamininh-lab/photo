// 第5章の外伝「月の裏側」: 仕掛け・敵・弾の絵。
//   絵のもとは mb_art_props.js・mb_art_men.js・mb_art_sk.js（1 枚に並べたコマと、表 MB_ATLAS）。MB.fr('束.名前', 番号) = コマ、MB.put(g, コマ, x, y, 向き, {…}) = 描く
//   g は「px の単位」（1 px = 2.5 ドット）。位置はドットにそろえる。遊びの側（mb_gim.js・mb_foe.js・mb_elite.js・mb_shikaku.js）の数字だけを読み、変えない
//   かまえ（e.wt）の間は、ふちが光る。見えている形 = 当たる形
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, MB = window.MB, T = MB.T, D = MB.D, clamp = R.clamp, F = {}, Q = 1 / D, glow = function (g, x, y, r, c, a, ry) { MB.glow(g, x, y, r, c, a, ry); };

  if (window.REBELL_DRONE) (window.MB_PICS = window.MB_PICS || []).push(['drone', window.REBELL_DRONE.src || window.REBELL_DRONE]);
  // ---- コマ ----
  MB.prep = (MB.prep || []).concat([function () {
    var A = window.MB_ATLAS || {}, s, n; for (s in A) for (n in A[s]) F[s + '.' + n] = A[s][n].map(function (q) { return { set: 'at_' + s, x: q[0], y: q[1], w: q[2], h: q[3], ox: q[4], oy: q[5], tint: {} }; });
    window.MB_ATLAS = null;
  }]);
  MB.fr = function (name, i) { var a = F[name]; return a ? a[i == null ? 0 : clamp(i | 0, 0, a.length - 1)] : null; };
  MB.frN = function (name) { return F[name] ? F[name].length : 0; };
  function tinted(f, col) { var c = f.tint[col], k; if (c) return c; c = f.tint[col] = R.mk(f.w, f.h); k = c.getContext('2d'); k.drawImage(MB.IM[f.set], f.x, f.y, f.w, f.h, 0, 0, f.w, f.h); k.globalCompositeOperation = 'source-in'; k.fillStyle = col; k.fillRect(0, 0, f.w, f.h); return c; }
  // o: col ぬりつぶす色／rot 回す（向きをかけた後）／k 大きさ／a 濃さ／dy 高さのずれ（ドット）／vf 上下を返す
  function put(g, f, x, y, face, o) {
    if (!f) return; o = o || put; var im = MB.IM[f.set], X = Math.round(x * D) * Q, Y = Math.round(y * D + (o.dy || 0)) * Q, k = (o.k || 1) * Q; if (!im) return;
    g.save(); g.translate(X, Y); if (o.rot) g.rotate(o.rot); g.scale((face < 0 ? -1 : 1) * k, (o.vf ? -1 : 1) * k); if (o.a != null) g.globalAlpha *= o.a;
    if (o.edge) { im = tinted(f, o.edge); g.globalAlpha *= o.ea; g.drawImage(im, -f.ox - 1, -f.oy); g.drawImage(im, -f.ox + 1, -f.oy); g.drawImage(im, -f.ox, -f.oy - 1); g.drawImage(im, -f.ox, -f.oy + 1); g.globalAlpha /= o.ea; im = MB.IM[f.set]; }
    if (o.col) g.drawImage(tinted(f, o.col), -f.ox, -f.oy); else g.drawImage(im, f.x, f.y, f.w, f.h, -f.ox, -f.oy, f.w, f.h); g.restore();
  }
  MB.put = put;
  function P(name, i) { return MB.fr('props.' + name, i); }
  function box(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(R.dot(x), R.dot(y), R.dot(w), R.dot(h)); }
  function shade(g, x, y, r) { g.fillStyle = 'rgba(8,3,24,.34)'; g.beginPath(); g.ellipse(x, y + 0.6, r, r * 0.17 + 0.6, 0, 0, 6.3); g.fill(); }
  function off(o, x, m) { return x < -(m || 60) || x > R.W + (m || 60); }
  var sin = Math.sin, cos = Math.cos, PI = Math.PI;

  // ==== 仕掛け・置き物 ====
  // BACK = 明かりより前（地形といっしょに暗くなる）　PAINT = 明かりのあと（光る物・さわれる物）　LIT = 明かりを置く
  var BACK = {}, PAINT = MB.PAINT = {}, LIT = {};
  BACK.deco = function (g, o, x) {
    var t = G.t, i, k; if (off(o, x, 150)) return;
    if (o.kind === 'ship') { shade(g, x, o.y, 58); [-34, -2, 26].forEach(function (q) { box(g, x + q, o.y - 9, 2.4, 9, '#2a2840'); box(g, x + q, o.y - 9, 0.8, 9, '#6a6690'); box(g, x + q - 2.4, o.y - 1.2, 7.2, 1.6, '#3a3658'); }); put(g, P('ship'), x, o.y - 5, 1); }
    else if (o.kind === 'light') put(g, P('p_light'), x, o.y, 1); else if (o.kind === 'rock') put(g, P('p_rock'), x, o.y, 1); else if (o.kind === 'crate') put(g, P('p_crate'), x, o.y, o.i % 2 ? 1 : -1);
  };
  LIT.deco = function (o, x, y) { if (o.kind === 'light') { MB.lamp(x + 9, y - 38, 96, '#ffd99a', 0.85); MB.lamp(x + 9, y - 6, 62, '#ffcf8a', 0.4); } if (o.kind === 'ship') { MB.lamp(x, y - 22, 92, '#8fb4ff', 0.5); MB.lamp(x + 60, y - 14, 60, '#ff9ad8', 0.3); } if (o.kind === 'relay') MB.lamp(x, y - 52, 60, '#7af3ff', 0.4); };
  PAINT.deco = function (g, o, cam) {
    var x = o.x - cam, t = G.t, y, i, k, im = MB.IM.drone; if (off(o, x, 150)) return;
    if (o.kind === 'light') glow(g, x + 8.8, o.y - 37, 15, '#ffe2a0', 0.8 + 0.06 * sin(t * 0.3));
    if (o.kind === 'ship') { glow(g, x - 32, o.y - 19, 12, '#6cc6ff', 0.32 + 0.1 * sin(t * 0.06)); if (t % 90 < 40) { k = (t % 90) / 40; g.globalAlpha = 0.18 * (1 - k); g.fillStyle = '#dfe6ff'; g.beginPath(); g.ellipse(x - 44 - k * 10, o.y - 8 + k * 3, 4 + k * 9, 2 + k * 4, 0, 0, 7); g.fill(); g.globalAlpha = 1; } }
    if (o.kind === 'relay') {      // 中継ぎのドローン
      y = o.y - 54 + sin(t * 0.04) * 2.4; for (i = 0; i < 3; i++) { k = ((t * 0.012 + i / 3) % 1); g.globalAlpha = 0.5 * (1 - k); g.strokeStyle = '#7af3ff'; g.lineWidth = 0.6; g.beginPath(); g.arc(x, y - 9, 6 + k * 24, -2.5, -0.64); g.stroke(); } g.globalAlpha = 1;
      if (im) g.drawImage(im, R.dot(x - im.width * 0.2), R.dot(y - im.height * 0.2), im.width * 0.4, im.height * 0.4); glow(g, x, y + 6, 12, '#ff9ad8', 0.35);
    }
  };
  BACK.lamp = function (g, o, x) { if (off(o, x)) return; shade(g, x, o.y, 11); put(g, P('p_lamp' + (o.lit ? 1 : 0)), x, o.y, 1); };
  LIT.lamp = function (o, x, y) { if (o.lit) { MB.lamp(x, y - 19, 108 + 3 * sin(G.t * 0.13), '#ffcf86', 1); MB.lamp(x, y - 19, 40, '#fff0c8', 0.5); } else MB.lamp(x, y - 19, 44, '#8f9ad8', 0.35); };
  PAINT.lamp = function (g, o, cam) {
    var x = o.x - cam, k; if (off(o, x) || !o.lit) return; k = 0.8 + 0.1 * sin(G.t * 0.31) + 0.08 * sin(G.t * 0.17); glow(g, x, o.y - 18.5, 22, '#ffc76a', k); glow(g, x, o.y - 18.5, 8, '#fff6d8', k);
    if (MB.every(16)) R.GX.part(o.x + MB.vr(-3, 3), o.y - 22, MB.vr(-0.1, 0.1), -0.45, 40, '#ffd98a', 1, -0.004);
  };
  PAINT.stone = function (g, o, cam) {
    var x = o.x - cam, y, t = G.t + o.i * 40; if (!o.show || off(o, x)) return; y = o.y - 5 + sin(t * 0.05) * 1.6; glow(g, x, y - 7, 24, '#9fb4ff', 0.6 + 0.14 * sin(t * 0.08)); put(g, P('p_stone'), x, y, 1, { edge: '#dfe9ff', ea: 0.45 + 0.3 * sin(t * 0.09) });
    if (t % 46 < 12) star(g, x + 3.4, y - 11, 1 + 3 * sin((t % 46) / 12 * PI), '#ffffff'); if (MB.every(20, t)) R.GX.part(o.x + MB.vr(-6, 6), o.y - 4, 0, -0.3, 44, '#cfe0ff', 1, -0.002);
  };
  function star(g, x, y, r, c) { g.fillStyle = c; g.fillRect(R.dot(x - r), R.dot(y), R.dot(r * 2) + Q, Q); g.fillRect(R.dot(x), R.dot(y - r), Q, R.dot(r * 2) + Q); }
  LIT.stone = function (o, x, y) { if (o.show) MB.lamp(x, y - 12, 62, '#9fb4ff', 0.8); };
  BACK.rec = function (g, o, x) { if (off(o, x)) return; shade(g, x, o.y, 9); put(g, P('p_rec'), x, o.y, 1); };
  LIT.rec = function (o, x, y) { MB.lamp(x, y - 20, 52, '#7af3ff', 0.55); };
  PAINT.rec = function (g, o, cam) {      // 読んでいない札は、紙のような光が浮く
    var x = o.x - cam, y = o.y - 25 + sin(G.t * 0.05) * 1.2, n = MB.P.got[o.id]; if (off(o, x)) return; glow(g, x, o.y - 15, 13, '#7af3ff', 0.45); g.globalAlpha = n ? 0.34 : 0.85; box(g, x - 4, y - 8, 8, 9.6, 'rgba(18,60,88,.72)'); g.strokeStyle = n ? '#5a90a8' : '#9ff6ff'; g.lineWidth = Q; g.strokeRect(R.dot(x - 4) + 0.2, R.dot(y - 8) + 0.2, 7.6, 9.2); for (var i = 0; i < 4; i++) box(g, x - 2.8, y - 6.4 + i * 1.8, i === 3 ? 3.2 : 5.6, Q * 1.5, n ? '#5a90a8' : '#cffcff'); g.globalAlpha = 1;
  };
  BACK.desk = function (g, o, x) { if (off(o, x, 80)) return; shade(g, x, o.y, 28); put(g, P('p_desk'), x, o.y, 1); };
  LIT.desk = function (o, x, y) { MB.lamp(x - 6, y - 22, 74, '#6cd8ff', 0.8); MB.lamp(x + 14, y - 20, 44, '#ff8ad0', 0.5); };
  PAINT.desk = function (g, o, cam) { var x = o.x - cam; if (off(o, x, 80)) return; glow(g, x - 6, o.y - 21, 26, '#6cd8ff', 0.36 + 0.05 * sin(G.t * 0.4)); glow(g, x + 11, o.y - 20, 15, '#ff8ad0', 0.3); };
  BACK.pow = function (g, o, x) { if (off(o, x, 80)) return; shade(g, x, o.y, 24); put(g, P('p_pow'), x, o.y, 1); };
  LIT.pow = function (o, x, y) { MB.lamp(x, y - 26, 116, '#7fc8ff', 1); };
  PAINT.pow = function (g, o, cam) {      // 祭壇の上に浮く、青い月の光のかけら
    var x = o.x - cam, t = G.t, y = o.y - 32 + sin(t * 0.045) * 2.2, i, a, c = { k: '#ff8ac0', a: '#8fd0ff', r: '#c8a8ff' }[o.pow]; if (off(o, x, 80)) return;
    glow(g, x, y, 44, '#5fb4ff', 0.55 + 0.08 * sin(t * 0.07)); glow(g, x, y, 17, '#e8f6ff', 0.95); g.save(); g.translate(R.dot(x), R.dot(y)); g.rotate(t * 0.012);
    for (i = 0; i < 3; i++) { a = t * (0.02 + i * 0.006) + i * 2.1; g.strokeStyle = i ? 'rgba(190,226,255,.75)' : c; g.lineWidth = 0.6; g.beginPath(); g.ellipse(0, 0, 13 + i * 3, 4 + i, a, 0, 6.3); g.stroke(); } g.restore();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 3.6, y); g.lineTo(x, y + 7); g.lineTo(x - 3.6, y); g.fill(); g.fillStyle = 'rgba(120,190,255,.75)'; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 3.6, y); g.lineTo(x, y + 7); g.fill();
    if (MB.every(5)) { a = MB.vr(0, 6.28); R.GX.part(o.x + cos(a) * 20, o.y - 32 + sin(a) * 20, -cos(a) * 0.5, -sin(a) * 0.5, 34, i % 2 ? c : '#cfeaff', 1, 0); }
  };

  // ---- 閉じる戸・格子・扉 ----
  function emit(g, x, y, up, n) { put(g, P(n), x, y, 1, up ? null : { vf: true }); }
  function veil(g, o, x, col, core, k, y0, y1) {      // 光の幕
    var t = G.t, i, w = o.w - 7, h = y1 - y0, n; if (h <= 0) return; g.globalAlpha = 0.24 * k; g.fillStyle = col; g.fillRect(x - w / 2, y0, w, h); g.globalAlpha = 1;
    for (i = 0; i < w / 2; i++) { n = 0.5 + 0.5 * sin(t * 0.11 + i * 1.9); g.globalAlpha = k * (0.2 + 0.5 * n); g.fillStyle = i % 3 ? col : core; g.fillRect(R.dot(x - w / 2 + i * 2 + 0.4), y0, Q * (1 + (i % 2)), h); } for (i = 0; i < 4; i++) { n = ((t * 0.9 + i * h / 4) % h); g.globalAlpha = 0.5 * k; g.fillStyle = core; g.fillRect(x - w / 2, R.dot(y0 + h - n), w, Q); } g.globalAlpha = 1; glow(g, x, (y0 + y1) / 2, w * 1.5, col, 0.4 * k, h * 0.66);
  }
  PAINT.shut = function (g, o, cam) { var x = o.x + o.w / 2 - cam, h = o.h * o.kk; if (off(o, x) || o.kk <= 0) return; emit(g, x, o.y + o.h, true, 'p_emit2'); emit(g, x, o.y, false, 'p_emit2'); veil(g, o, x, '#ff3a5e', '#ffd0d8', o.kk, o.y + o.h - h + 5, o.y + o.h - 5); };
  LIT.shut = function (o, x, y) { if (o.kk > 0) MB.lamp(x + o.w / 2, y + o.h / 2, 90, '#ff4a6a', 0.7 * o.kk); };
  PAINT.grid = function (g, o, cam) {
    var x = o.x + o.w / 2 - cam, y, i, k = o.open ? 0.25 : 1, t = G.t, r = MB.has('a'); if (off(o, x)) return; emit(g, x, o.y + o.h, true, 'p_emit2b'); emit(g, x, o.y, false, 'p_emit2b'); veil(g, o, x, '#3aa8ff', '#dff4ff', k, o.y + 5, o.y + o.h - 5);
    g.globalAlpha = 0.75 * k; g.strokeStyle = '#9fe0ff'; g.lineWidth = 0.6; for (y = o.y + 10; y < o.y + o.h - 8; y += 8) { i = sin(t * 0.05 + y) * 1.2; g.beginPath(); g.moveTo(x - 8.5, y + i); g.lineTo(x, y + 4 + i); g.lineTo(x + 8.5, y + i); g.stroke(); } g.globalAlpha = 1;
    if (r && G.pl.who === 'aoi' && Math.abs(G.pl.x - o.x - o.w / 2) < 90) glow(g, x, clamp(G.pl.y - 18, o.y + 12, o.y + o.h - 12), 24, '#e8faff', 0.4 + 0.2 * sin(t * 0.15));
  };
  LIT.grid = function (o, x, y) { for (var q = 24; q < o.h; q += 60) MB.lamp(x + o.w / 2, y + q, 76, '#4ab0ff', 0.62); };
  function clipBox(g, x, y, w, h, f) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(); g.restore(); }
  function text(g, s, x, y, px, col, al) { g.font = '700 ' + px + 'px "Consolas","DotGothic16",monospace'; g.textAlign = al || 'center'; g.lineWidth = px * 0.28; g.strokeStyle = 'rgba(6,4,24,.9)'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; }
  MB.bitText = text;
  function door(g, o, cam, lit) {
    var x = o.x - cam, w = o.w, h = o.h, u = R.ease ? R.ease(o.kk) : o.kk; if (off(o, x, 40 + w) || o.kk >= 1) return;
    if (o.flat) clipBox(g, x, o.y - 2, w, h + 6, function () { put(g, P('p_gatef' + (lit ? 1 : 0)), x + w / 2 - u * w, o.y + h, 1); });
    else clipBox(g, x - 1, o.y, w + 2, h, function () { put(g, P('p_gate' + (lit ? 1 : 0)), x + w / 2, o.y + h - u * h, 1); });
  }
  PAINT.gate = function (g, o, cam) {
    var x = o.x + o.w / 2 - cam, y = o.flat ? o.y - 20 : o.y - 9, w = o.cond.length * 3.5 + 8; if (off(o, x)) return; door(g, o, cam, o.v || o.kk > 0);
    g.fillStyle = 'rgba(10,10,38,.88)'; g.fillRect(R.dot(x - w / 2), y - 7, R.dot(w), 10); g.strokeStyle = o.v ? '#7af3ff' : '#ff6a86'; g.lineWidth = Q; g.strokeRect(R.dot(x - w / 2) + 0.2, y - 6.8, R.dot(w) - 0.4, 9.6); text(g, o.cond, x, y + 0.4, 5.6, o.v ? '#9ff8ff' : '#ffc0cc'); glow(g, x, y - 2, w * 0.7, o.v ? '#5fe8ff' : '#ff5a7a', 0.22, 12);
  };
  LIT.gate = function (o, x, y) { if (o.kk < 1) MB.lamp(x + o.w / 2, y + o.h / 2, 66, o.v ? '#5fe8ff' : '#ff5a7a', 0.6); };
  PAINT.numgate = function (g, o, cam) { var x = o.x + o.w / 2 - cam; if (off(o, x)) return; door(g, o, cam, o.kk > 0); if (o.kk < 0.5) { text(g, o.num.toString(2), x, o.y - 5, 8, '#ffe04a'); text(g, '= ' + o.num, x, o.y + 12, 6, '#ffb0c0'); } };
  LIT.numgate = LIT.gate;
  // 部屋の出入り口: 光のもれる口と、鍵のかかった戸
  var DOORC = { moon: '#ff9a8a', lock: '#8fc8ff', cave: '#9a7aff', bamboo: '#8fffc0', forge: '#ff9a5a', library: '#7fb0ff', ice: '#bfe8ff', tower: '#b8a0ff', hall: '#ff7ad1' };
  MB.drawDoors = function (g, cam) {
    var d = MB.room.d.doors, k, q, x, y, r, lock, i; for (k in d) {
      q = d[k]; if (k[0] !== 'L' && k[0] !== 'R') continue; r = k[0] === 'R'; x = (r ? MB.room.W : 0) - cam; y = q.y * T; if (x < -40 || x > R.W + 40) continue; lock = q.lock && !MB.P.sw[q.lock];
      if (lock) { g.save(); g.translate(x + (r ? -T / 2 : T / 2), 0); emitV(g, y, '#ffb84a'); g.restore(); continue; }
glow(g, x, y - 30, 26, DOORC[MB.room.d.theme] || '#9fb4ff', 0.42 + 0.05 * sin(G.t * 0.05), 46); if (MB.every(24)) R.GX.part((r ? MB.room.W : 0) + (r ? -2 : 2), y - MB.vr(6, 54), r ? -0.35 : 0.35, 0, 26, DOORC[MB.room.d.theme] || '#9fb4ff', 1, 0);
    }
  };
  function emitV(g, y, c) { var i; for (i = 0; i < 6; i++) { g.globalAlpha = 0.85; box(g, -5, y - 8 - i * 10, 10, 2.4, '#3a3456'); box(g, -5, y - 8 - i * 10, 10, Q, c); } g.globalAlpha = 1; box(g, -4, y - 34, 8, 7, '#ffcf6a'); box(g, -2.4, y - 38, 4.8, Q * 2, '#ffcf6a'); box(g, -2.4, y - 38, Q * 2, 4, '#ffcf6a'); box(g, 1.6, y - 38, Q * 2, 4, '#ffcf6a'); box(g, -0.6, y - 32, 1.2, 3, '#4a2a10'); glow(g, 0, y - 30, 22, c, 0.4); }
  BACK.lift_e = function (g, o, x) { if (off(o, x)) return; put(g, P('p_lifte'), x, o.y, 1); };
  LIT.lift_e = function (o, x, y) { MB.lamp(x, y - 30, 80, '#8fe8ff', 0.7); };
  PAINT.lift_e = function (g, o, cam) { var x = o.x - cam, i, k; if (off(o, x)) return; if(MB.room.id==='a1'){g.fillStyle='#170f2bed';g.fillRect(x-26,o.y-80,52,14);text(g,'↑ 旧聖堂区',x,o.y-70,8,'#ffdf94');} glow(g, x, o.y - 48, 9, '#bff8ff', 0.7); for (i = 0; i < 3; i++) { k = (G.t * 0.02 + i / 3) % 1; g.globalAlpha = sin(k * PI) * 0.8; g.fillStyle = '#9ff6ff'; g.beginPath(); g.moveTo(x, o.y - 56 - k * 8); g.lineTo(x + 3, o.y - 53 - k * 8); g.lineTo(x - 3, o.y - 53 - k * 8); g.fill(); } g.globalAlpha = 1; };

  // ---- こわせる床・竹 ----
  PAINT.brk = function (g, o, cam) {
    var x = o.x - cam, sx = o.shk > 0 ? (o.shk % 4 < 2 ? 0.8 : -0.8) : 0, i, k, t = G.t; if (off(o, x, 40 + o.w)) return;
    if (o.kind === 'bamboo') { put(g, P('p_fence'), x + o.w / 2 + sx, o.y + o.h, 1); k = 0.5 + 0.3 * sin(t * 0.07); glow(g, x + o.w / 2, o.y + o.h - 34, 26, '#b8ffb0', k * 0.7, 44); if (o.n < 2) crack(g, x + o.w / 2, o.y + o.h - 34, 9, 3); if (MB.every(14)) R.GX.part(o.x + MB.vr(2, o.w - 2), o.y + o.h - MB.vr(10, 60), 0, -0.3, 40, '#dcffb0', 1, 0); return; }
    x += sx + o.w / 2; k = LEAK[o.id] || '#c8b0ff'; glow(g, x, o.y + 7, 25, k, 0.34 + 0.1 * sin(t * 0.06)); g.drawImage(rift(k, o.n < 2 ? 7 : 5), R.dot(x) - 48 * Q, R.dot(o.y) - 2 * Q, 96 * Q, 56 * Q);
    if (MB.every(o.n < 2 ? 9 : 22)) R.GX.part(o.x + MB.vr(5, o.w - 5), o.y - 1, 0, -0.4, 34, k, 1, 0.003);
  };
  // ひびの床: 下の部屋の光が、ひびからもれる（絵が床と同じ続きなので、ひびが読めないと気づけない）。はじめは 5 本、1 度斬ると 7 本
  var LEAK = { ax: '#a690ff', crypt: '#c79cff', vault: '#84dcff' }, RIFT = [[[-1, 0], [2, 4], [-2, 8], [1, 13], [-2, 19]], [[-12, 0], [-9, 4], [-13, 8], [-8, 12]], [[11, 0], [8, 3], [12, 7], [9, 12], [12, 16]], [[2, 4], [8, 3]], [[-2, 8], [-9, 4]], [[-6, 0], [-4, 5], [-8, 12], [-6, 17]], [[5, 0], [6, 6], [1, 13]]];
  var rifts = {};
  function rift(c, n) {      // ひびの絵。1 ドットずつ置く（先へ行くほど、細く暗く）。96 × 56 ドットで、床の面のまん中が (48, 2)
    var o = rifts[c + n], k; if (o) return o; o = rifts[c + n] = R.mk(96, 56); k = o.getContext('2d');
    [0, 1].forEach(function (lit) { RIFT.slice(0, n).forEach(function (L, q) {
      var N = L.length - 1, i, j, m, u, x, y, w, a, b; k.fillStyle = lit ? c : '#09030e';
      for (i = 0; i < N; i++) for (a = L[i], b = L[i + 1], m = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * D), j = 0; j < m; j++) {
        u = (i + j / m) / N; x = 48 + Math.round((a[0] + (b[0] - a[0]) * j / m) * D) + (i * 7 + (j >> 2) * 5 + q * 3) % 3 - 1; y = 2 + Math.round((a[1] + (b[1] - a[1]) * j / m) * D); w = (u < 0.45 ? 2 : u < 0.8 ? 1 : 0) + (n > 5 ? 1 : 0);
        if (lit) { k.globalAlpha = 1 - 0.65 * u; k.fillRect(x, y, u < 0.4 || n > 5 ? 2 : 1, 1); } else { k.globalAlpha = 0.92; k.fillRect(x - w, y - 1, w * 2 + 1, 3); }
      }
    }); });
    return o;
  }
  function crack(g, x, y, w, n) { var i, a, px, py, j; for (i = 0; i < n; i++) { a = i * 1.9 + 0.4; px = x; py = y; g.strokeStyle = 'rgba(18,6,20,.9)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(px, py); for (j = 0; j < 3; j++) { px += cos(a + sin(i * 7 + j * 3) * 0.7) * w * 0.36; py += Math.abs(sin(a + j)) * 5; g.lineTo(px, py); } g.stroke(); } }

  // ---- 動く床・くずれる床・押し型 ----
  function slab(g, th, x, y, w) { g.save(); g.scale(Q, Q); MB.slab(g, th, Math.round(x * D), Math.round(y * D), Math.round(w * D)); g.restore(); }
  function lifts(g, cam) {
    G.movers.forEach(function (m) { var x = m.x - cam, i, k; if (m.kind === 'rew' || x > R.W + 20 || x + m.w < -20) return; for (i = 0; i < 2; i++) { k = x + (i ? m.w - 11 : 11); glow(g, k, m.y + 11, 9, '#6cd8ff', 0.7 + 0.2 * sin(G.t * 0.5 + i), 14); box(g, k - 1.6, m.y + 7, 3.2, 3 + (G.t >> 1) % 3, '#dffaff'); } slab(g, 'lock', x, m.y, m.w); box(g, x + 4, m.y + 3.2, m.w - 8, Q, '#7af3ff'); });
    G.crumbles.forEach(function (c) { var x = c.x - cam, s = c.t > 0 && !c.gone ? (G.t % 4 < 2 ? 0.6 : -0.6) : 0, k; if (x > R.W + 20 || x + c.w < -20) return; if (c.gone) { g.globalAlpha = 0.24 + 0.1 * sin(G.t * 0.1); g.setLineDash([2, 2]); g.strokeStyle = '#cfe8ff'; g.lineWidth = Q; g.strokeRect(R.dot(x) + 0.2, R.dot(c.y0) + 0.2, c.w - 0.4, 5); g.setLineDash([]); g.globalAlpha = 1; return; } slab(g, MB.room.d.theme, x + s, c.y, c.w); g.globalAlpha = 0.55; crack(g, x + c.w * 0.3 + s, c.y + 1, 9, 2); crack(g, x + c.w * 0.72 + s, c.y + 1, 8, 2); g.globalAlpha = 1; });
  }
  PAINT.press = function (g, o, cam) {
    var x = o.x + o.w / 2 - cam, y = o.y + o.h, s = o.warn ? (G.t % 4 < 2 ? 0.8 : -0.8) : 0, k; if (off(o, x, 60)) return; box(g, x - 9 + s, -40, 18, o.y - 10 + 40, '#1c1a30'); box(g, x - 9 + s, -40, 1.6, o.y - 10 + 40, '#46406a'); box(g, x + 5 + s, -40, 1.2, o.y - 10 + 40, '#2e2a4a'); for (k = -30; k < o.y - 12; k += 12) box(g, x - 9 + s, k, 18, 1.2, '#0c0a1a');
    put(g, P(o.w > 50 ? 'p_press5' : 'p_press4'), x + s, y, 1, o.warn ? { edge: '#ff5a4a', ea: 0.5 + 0.5 * sin(G.t * 0.5) } : null); glow(g, x + s, y - 31, o.w * 0.5, '#ffb04a', o.warn ? 0.75 : 0.35, 8);
    if (o.warn) { k = R.GX.floorAt(o.x + o.w / 2, y + 2); g.globalAlpha = 0.35 + 0.25 * sin(G.t * 0.4); g.fillStyle = '#ff4a4a'; k = o.y0 + o.travel + o.h; g.fillRect(R.dot(x - o.w / 2 + 2), k - 1.6, o.w - 4, 1.6); g.globalAlpha = 0.10; g.fillRect(R.dot(x - o.w / 2 + 2), y, o.w - 4, k - y); g.globalAlpha = 1; }
  };
  LIT.press = function (o, x, y) { MB.lamp(x + o.w / 2, y + o.h - 30, 60, '#ff9a4a', 0.6); };

  // ---- 昼と夜の灯・葉 ----
  BACK.sun = function (g, o, x) { if (off(o, x)) return; shade(g, x, o.y, 9); };
  LIT.sun = function (o, x, y) { MB.lamp(x, y - 25, MB.day() ? 128 : 96, MB.day() ? '#fff0b0' : '#7f9cff', 0.95); };
  PAINT.sun = function (g, o, cam) { var x = o.x - cam, d = MB.day(), u = o.lock > G.time ? (o.lock - G.time) / 20 : 0, i = u > 0 ? 1 + Math.floor((1 - u) * 2.9) : 0; if (off(o, x)) return; put(g, P((d ? 'p_sund' : 'p_sunn') + i), x, o.y, 1); glow(g, x, o.y - 23.4, d ? 26 : 21, d ? '#ffe9a0' : '#8fa8ff', 0.6 + 0.08 * sin(G.t * 0.06)); };
  PAINT.leaf = function (g, o, cam) {
    var x = o.x + o.w / 2 - cam, n = 'p_leaf' + Math.round(o.w / T) + (o.when === 'day' ? 'd' : 'n'), k = o.kk, w = o.w * 0.5, c = o.when === 'day' ? '#9dff9a' : '#8fa8ff'; if (off(o, x, 50)) return;
    if (k > 0.02) { g.save(); g.translate(R.dot(x), R.dot(o.y)); g.scale(0.25 + 0.75 * k, 0.5 + 0.5 * k); put(g, P(n), 0, 0, 1, { dy: Math.round((1 - k) * 8), a: 0.35 + 0.65 * k }); g.restore(); if (o.when === 'night') glow(g, x, o.y + 3, 17, '#ffeaa0', 0.5 * k); }
    if (k < 0.5) { g.globalAlpha = (0.5 - k) * (0.7 + 0.2 * sin(G.t * 0.06)); g.strokeStyle = c; g.lineWidth = Q; g.setLineDash([1.6, 1.6]); g.beginPath(); g.moveTo(x - w, o.y + 0.4); g.lineTo(x + w, o.y + 0.4); g.stroke(); g.setLineDash([]); g.globalAlpha = 0.8 - k; g.fillStyle = o.when === 'day' ? '#4c9a5a' : '#5a6ad0'; g.beginPath(); g.ellipse(x, o.y + 3, 3.4, 5.4, 0, 0, 7); g.fill(); box(g, x - 0.6, o.y + 8, 1.2, 9, '#2c5a38'); g.globalAlpha = 1; }
  };
  LIT.leaf = function (o, x, y) { if (o.when === 'night' && o.kk > 0.3) MB.lamp(x + o.w / 2, y + 2, 56, '#7f9cff', 0.7 * o.kk); };

  PAINT.hop = function (g, o, cam) {      // はねる葉: つぶれて → のびて → ゆれながら もどる
    var x = o.x - cam, t = o.sp.t, i = t > 9 ? 1 : t > 4 ? 2 : t > 0 ? 3 : 0, k = 0.55 + 0.12 * sin(G.t * 0.07); if (off(o, x)) return; shade(g, x, o.y, 15); put(g, P('p_hop' + i), x, o.y, 1); glow(g, x, o.y - (i === 1 ? 4 : i === 2 ? 11 : 8), 25, '#b8ff5a', t > 0 ? 0.9 : k * 0.7, 12);
    for (i = 0; i < 2; i++) { k = (G.t * 0.016 + i / 2) % 1; g.globalAlpha = sin(k * PI) * 0.75; g.strokeStyle = '#dcff9a'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 4, o.y - 17 - k * 16); g.lineTo(x, o.y - 21 - k * 16); g.lineTo(x + 4, o.y - 17 - k * 16); g.stroke(); } g.globalAlpha = 1;
  };
  LIT.hop = function (o, x, y) { MB.lamp(x, y - 10, 60, '#c8ff7a', 0.62); };

  // ---- 輪・橋・柱（刻戻し）・重力の柱 ----
  PAINT.ring = function (g, o, cam) {
    var x = o.x - cam, on = o.on, near = on && G.pl.who === 'kurenai' && R.ringFor && R.ringFor() === o.r0, t = G.t; if (off(o, x)) return; box(g, x - 0.4, o.y - 40, Q * 2, 24, '#3a3658');
    if (on) glow(g, x, o.y, near ? 30 : 20, near ? '#ff9ad0' : '#8fd8ff', near ? 0.95 : 0.55 + 0.12 * sin(t * 0.08)); put(g, P('p_ring' + (on ? 1 : 0)), x, o.y, 1, near ? { edge: '#ffd0ea', ea: 1 } : null); if (near) { g.strokeStyle = '#ffb0dc'; g.lineWidth = 0.6; g.globalAlpha = 0.8; g.beginPath(); g.arc(x, o.y, 11 + sin(t * 0.2) * 1.4, 0, 6.3); g.stroke(); g.globalAlpha = 1; }
  };
  LIT.ring = function (o, x, y) { if (o.on) MB.lamp(x, y, 58, '#8fd8ff', 0.7); };
  function shaft(g, o, cam) {      // 昇降機: 2 本のレールと滑車は残っていて、かごだけが、こわれて下に落ちている
    var x = o.x - cam, cx = x + o.w / 2, top = o.y - o.rise, k = o.kk, u = 1 - k, y = o.m.y - u * 2.4, i, q, t = G.t, r = MB.has('r'); if (x > R.W + 30 || x + o.w < -30) return;
    for (i = 0; i < 2; i++) { q = i ? x + o.w - 4 : x + 2; box(g, q, top - 27, 2, o.rise + 27, '#17152c'); box(g, q, top - 27, Q, o.rise + 27, '#4a4670'); for (var j = top - 18; j < o.y - 6; j += 24) box(g, q - 1.2, j, 4.4, 1.6, '#2c2948'); }
    put(g, P('p_pul'), cx, top - 26, 1); g.strokeStyle = k > 0.5 ? '#8a86b8' : 'rgba(96,90,140,.8)'; g.lineWidth = Q * 1.5;
    if (k > 0.5) for (i = 0; i < 2; i++) { q = i ? x + o.w - 6.6 : x + 6.6; g.beginPath(); g.moveTo(q, top - 24); g.lineTo(q, y - 22); g.stroke(); }
    else { g.beginPath(); g.moveTo(x + 6.6, top - 24); g.quadraticCurveTo(x + 9 + sin(t * 0.03) * 2, top + 6, x + 5 + sin(t * 0.03) * 3, top + 26); g.moveTo(x + o.w - 6.6, top - 24); g.lineTo(x + o.w - 7.6 + sin(t * 0.027) * 1.5, top - 2); g.stroke(); }      // 切れた綱
    if (r && k < 0.6 || k > 0 && k < 0.95) { g.globalAlpha = 0.5 + 0.25 * sin(t * 0.07); g.strokeStyle = '#c8a8ff'; g.lineWidth = Q; g.setLineDash([3, 2]); g.strokeRect(R.dot(x) + 0.2, R.dot(top) + 0.2, o.w - 0.4, 7); g.setLineDash([]); g.globalAlpha = 1; }
    if (k > 0.02 && k < 1) for (i = 0; i < 6; i++) { q = (i * 0.618 + 0.1) % 1; g.globalAlpha = u * 0.9; box(g, x + q * o.w + sin(i * 5) * u * 16, y - 4 - (i * 7) % 20 - u * (10 + i * 4), 1.6, 1.6, i % 2 ? '#c8a8ff' : '#8a86b8'); } g.globalAlpha = 1;
    put(g, P('p_car'), cx + u * 1.5, y + u * 1.2, 1, u > 0.02 ? { rot: -0.10 * u } : null);
    if (o.left > 0) { q = o.left / MB.REW_T; g.globalAlpha = o.left < 90 && t % 8 < 4 ? 0.4 : 0.9; box(g, x + 2, y + 3.0, (o.w - 4) * q, Q * 2, '#e8d8ff'); g.globalAlpha = 1; glow(g, cx, y + 5, o.w * 0.55, '#c8a8ff', 0.5, 9); }
  }
  function flick() { return MB.flick > 0 ? clamp(sin(MB.flick / 54 * PI) * 1.25, 0, 1) * (MB.t % 7 < 5 ? 1 : 0.7) : 0; }      // 力を取ったとき、こわれた橋が一瞬だけ元の形にちらつく
  PAINT.rew = function (g, o, cam) {
    if (o.kind === 'lift') { shaft(g, o, cam); return; }
    var x = o.x - cam, fl = flick(), k = Math.max(o.kk, fl), th = MB.room.d.theme, i, n = Math.round(o.w / T), u, q, t = G.t; if (o.kind !== 'bridge' || x > R.W + 20 || x + o.w < -20) return;
    for (i = 0; i < n; i++) {      // 1 ますずつ、落ちたかけらが戻ってくる
      q = clamp(k * 1.7 - (i % 2 ? n - i : i) / n * 0.7, 0, 1); u = 1 - q; if (q > 0.01) { g.globalAlpha = 0.25 + 0.75 * q; g.save(); g.translate(R.dot(x + i * T + T / 2 + sin(i * 7) * u * 14), R.dot(o.y + u * (26 + (i * 13) % 20))); g.rotate(u * (i % 2 ? 1.4 : -1.1)); slab(g, th, -T / 2, 0, T); g.restore(); }
    }
    g.globalAlpha = 1; if (k < 0.99) { g.globalAlpha = (1 - k) * (0.4 + 0.2 * sin(t * 0.07)); g.strokeStyle = '#c8a8ff'; g.lineWidth = Q; g.setLineDash([3, 2]); g.strokeRect(R.dot(x) + 0.2, R.dot(o.y) + 0.2, o.w - 0.4, 7); g.setLineDash([]); g.globalAlpha = 1; for (i = 0; i < 2; i++) { q = i ? x + o.w : x; slab(g, th, i ? q - 5 : q, o.y + (i ? 1 : 0), 5); } }
    if (fl > 0.05) { g.globalAlpha = fl * 0.95; box(g, x, o.y - 0.8, o.w, Q * 2, '#f0e6ff'); g.globalAlpha = 1; for (i = 0; i <= n; i += 3) glow(g, x + i * T, o.y, 26, '#c8a8ff', fl * 0.75, 11); }
    if (o.left > 0) { u = o.left / MB.REW_T; g.globalAlpha = o.left < 90 && t % 8 < 4 ? 0.4 : 0.9; box(g, x, o.y - 2.4, o.w * u, Q * 2, '#c8a8ff'); g.globalAlpha = 1; glow(g, x + o.w * u, o.y - 2, 8, '#dcc8ff', 0.9); }
  };
  LIT.rew = function (o, x, y) { if (o.kind === 'lift') { MB.lamp(x + o.w / 2, y + (o.m.y - o.y) - 8, 78, '#b89cff', 0.35 + 0.45 * o.kk); MB.lamp(x + o.w / 2, y - o.rise - 24, 44, '#c8a8ff', 0.4); return; } var k = Math.max(o.kk, flick()); if (k > 0.1) for (var q = 20; q < o.w; q += 60) MB.lamp(x + q, y, 60, '#b89cff', 0.7 * k); };
  BACK.rewc = function (g, o, x) { if (off(o, x)) return; shade(g, x, o.y, 10); };
  PAINT.rewc = function (g, o, cam) { var x = o.x - cam, r = MB.has('r'), k = o.of.left / MB.REW_T, i, a; if (off(o, x)) return; if (r) glow(g, x, o.y - 15, 24, '#c8a8ff', 0.5 + 0.12 * sin(G.t * 0.08)); put(g, P('p_rewc'), x, o.y, 1, r && o.of.left < 60 ? { edge: '#e8d8ff', ea: 0.4 + 0.3 * sin(G.t * 0.1) } : r ? null : { a: 0.6 }); if (k > 0) { g.strokeStyle = '#e8d8ff'; g.lineWidth = 1; g.beginPath(); g.arc(x, o.y - 40, 5, -PI / 2, -PI / 2 + PI * 2 * k); g.stroke(); } };
  LIT.rewc = function (o, x, y) { MB.lamp(x, y - 16, 62, '#b89cff', MB.has('r') ? 0.75 : 0.3); };
  PAINT.up = function (g, o, cam) {
    var x = o.x - cam, i, n, y, t = G.time, a = o.on ? 1 : o.warn ? 0.35 + 0.25 * sin(G.t * 0.5) : 0.12, q; if (x > R.W + 10 || x + o.w < -10) return; q = g.createLinearGradient(x, 0, x + o.w, 0); q.addColorStop(0, 'rgba(120,200,255,0)'); q.addColorStop(0.18, 'rgba(120,200,255,' + 0.30 * a + ')'); q.addColorStop(0.5, 'rgba(160,140,255,' + 0.20 * a + ')'); q.addColorStop(0.82, 'rgba(120,200,255,' + 0.30 * a + ')'); q.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = q; g.fillRect(x, o.y, o.w, o.h);
    for (i = 0; i < 46; i++) { n = (i * 0.61803) % 1; y = o.y + o.h - ((t * (o.on ? 3.4 + n * 2.6 : 0.5 + n) + i * 97) % o.h); if (y + 14 < -MB.view.oy || y > -MB.view.oy + R.H) continue; g.globalAlpha = a * (0.35 + 0.5 * n); g.fillStyle = i % 3 ? '#bfe6ff' : '#dcc8ff'; g.fillRect(R.dot(x + 5 + n * (o.w - 10)), R.dot(y), Q, o.on ? 9 + n * 9 : 2); }
    g.globalAlpha = 1; for (i = 0; i < 3; i++) { y = o.y + o.h - ((t * (o.on ? 1.6 : 0.3) + i * o.h / 3) % o.h); g.globalAlpha = 0.5 * a; g.strokeStyle = '#dff0ff'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(x + o.w / 2, y, o.w / 2 - 4, 7, 0, 0, 6.3); g.stroke(); } g.globalAlpha = 1; put(g, P('p_emit3'), x + o.w * 0.28, o.y + o.h, 1, { a: 1 }); put(g, P('p_emit3'), x + o.w * 0.72, o.y + o.h, 1);
  };
  LIT.up = function (o, x, y) { var q, a = o.on ? 0.55 : 0.14; for (q = 40; q < o.h; q += 90) MB.lamp(x + o.w / 2, y + q, 100, '#9fb8ff', a); };

  // ---- 書庫: レバー・数・2 進数の足場 ----
  PAINT.tablet=function(g,o,cam){
    var x=Math.round(o.x-cam),y=o.y;
    if(off(o,x))return;
    shade(g,x,y,14);
    g.fillStyle='#211833';g.fillRect(x-9,y-25,18,24);g.fillRect(x-12,y-4,24,4);
    g.fillStyle='#ac8a68';g.fillRect(x-7,y-27,14,24);g.fillRect(x-10,y-4,20,1);
    g.fillStyle='#383048';g.fillRect(x-6,y-26,12,22);
    g.fillStyle='#ffda85';g.fillRect(x-1,y-24,2,7);g.fillRect(x-3,y-22,6,2);
    for(var i=0;i<3;i++)g.fillRect(x-4,y-14+i*3,8-i,1);
    glow(g,x,y-21,11,'#ffc862',.55);
  };
  LIT.tablet=function(o,x,y){MB.lamp(x,y-18,42,'#fabe6a',.62);};
  var jewels={bone:'#edfcff',rose:'#ff5296',glass:'#43eaff'};
  LIT.seal=function(o,x,y){if(!o.gone)MB.lamp(x,y-23,78,jewels[o.id],.9);};
  PAINT.seal=function(g,o,cam){
    var x=o.x-cam,y=o.y-24+2*sin(G.t*.06),i;
    if(o.gone||off(o,x))return;
    glow(g,x,y,28,jewels[o.id],.65);g.save();g.translate(x,y);
    for(i=0;i<8;i++){
      g.rotate(PI/4);g.fillStyle='#ffe49a';g.fillRect(-.6,10,1.2,i%2?6:3);
      g.fillRect(-2,8,4,1);g.fillStyle='#fff';g.fillRect(0,16+3*sin(G.t*.07+i),1,1);
    }
    g.rotate(PI/4);g.fillStyle='#4e293d';g.fillRect(-6,-6,12,12);
    g.fillStyle='#ffda74';g.fillRect(-5,-5,10,10);g.fillStyle=jewels[o.id];g.fillRect(-4,-4,8,8);
    g.fillStyle='#fff';g.fillRect(-3,-2,2,4);g.restore();
  };
  PAINT.lever = function (g, o, cam) { var x = o.x - cam, on = MB.sw(o.id), n = o.id.length < 2; if (off(o, x)) return; shade(g, x, o.y, 8); put(g, P('p_lever' + (on ? 1 : 0)), x, o.y, 1); if (n) { g.fillStyle = 'rgba(10,10,38,.86)'; g.fillRect(R.dot(x - 9), o.y - 38, 18, 10); g.strokeStyle = on ? '#7af3ff' : '#8a86b8'; g.lineWidth = Q; g.strokeRect(R.dot(x - 9) + 0.2, o.y - 37.8, 17.6, 9.6); text(g, o.id + '=' + on, x, o.y - 30.6, 6.2, on ? '#9ff8ff' : '#c0bce0'); } glow(g, x + (on ? 7 : -7), o.y - 13, 10, on ? '#7af3ff' : '#ff8ac0', 0.5); };
  LIT.lever = function (o, x, y) { MB.lamp(x, y - 16, 54, MB.sw(o.id) ? '#6ce8ff' : '#ff8ac0', 0.6); };
  PAINT.stop = function (g, o, cam) { var x = o.x - cam, d = !o.can(); if (off(o, x)) return; shade(g, x, o.y, 8); put(g, P(d ? 'p_lever1' : 'p_lever2'), x, o.y, 1); glow(g, x, o.y - 14, 10, d ? '#7af3ff' : '#ffe04a', 0.5); };
  LIT.stop = function (o, x, y) { MB.lamp(x, y - 16, 54, '#ffe04a', 0.5); };
  PAINT.count = function (g, o, cam) {      // 壁の大きな数字。下に、次の数までの目もり
    var x = o.x - cam, n = MB.count(), s = ('000' + n.toString(2)).slice(-4), i, on, f = MB.frozen > 0, u = (MB.cntT % MB.CNT) / MB.CNT; if (off(o, x, 60)) return;
    g.fillStyle = 'rgba(8,10,38,.80)'; g.fillRect(R.dot(x - 40), o.y - 22, 80, 38); g.strokeStyle = f ? '#ffe04a' : '#4a78c8'; g.lineWidth = 0.8; g.strokeRect(R.dot(x - 40) + 0.4, o.y - 21.6, 79.2, 37.2);
    for (i = 0; i < 4; i++) { on = s[i] === '1'; if (on) glow(g, x - 27 + i * 18, o.y - 6, 14, '#5fe8ff', 0.55); text(g, s[i], x - 27 + i * 18, o.y - 0.5, 16, on ? '#9ff8ff' : '#4c5a8c'); text(g, String(8 >> i), x - 27 + i * 18, o.y + 7, 5, on ? '#ffe9a8' : '#5a628c'); }
    box(g, x - 34, o.y + 10, 68, 1.6, '#1c2450'); box(g, x - 34, o.y + 10, 68 * u, 1.6, f ? '#ffe04a' : '#7af3ff');
  };
  LIT.count = function (o, x, y) { MB.lamp(x, y - 4, 84, '#5f9cff', 0.7); };
  PAINT.bit = function (g, o, cam) {
    var x = o.x + o.w / 2 - cam, on = o.on, w = o.warn && G.t % 8 < 4; if (off(o, x, 40)) return;
    if (on) { glow(g, x, o.y + 6, 32, '#5fd8ff', 0.4, 16); put(g, P('p_bit'), x, o.y, 1, w ? { edge: '#ff8a9a', ea: 1 } : null); g.font = '700 7px "Consolas",monospace'; } else { g.globalAlpha = 0.5; g.strokeStyle = '#6a86d8'; g.lineWidth = Q; g.setLineDash([2, 2]); g.strokeRect(R.dot(x - o.w / 2) + 0.2, o.y + 0.2, o.w - 0.4, 10); g.setLineDash([]); g.globalAlpha = 0.8; }
    text(g, String(o.b), x, o.y + 8, 6.4, on ? '#e8fdff' : '#7a8ad0'); g.globalAlpha = 1;
  };
  LIT.bit = function (o, x, y) { if (o.on) MB.lamp(x + o.w / 2, y + 6, 52, '#5fd8ff', 0.7); };

  // ==== 部屋の物をまとめて ====
  MB.drawProps = function (g, cam, oy) {      // 明かりの前
    var i, o, x; g.save(); g.translate(0, oy); for (i = 0; i < MB.things.length; i++) { o = MB.things[i]; if (BACK[o.k]) BACK[o.k](g, o, o.x - cam); } g.restore();
    for (i = 0; i < MB.things.length; i++) { o = MB.things[i]; if (LIT[o.k]) LIT[o.k](o, o.x - cam, o.y + oy); } MB.poolLight(cam, oy);
    for (i = 0; i < G.shots.length; i++) { o = G.shots[i]; if (o.col && !o.soft) MB.lamp(o.x - cam, o.y + oy, 40, o.col, 0.6); }
    for (i = 0; i < G.items.length; i++) { o = G.items[i]; if (!o.dead) MB.lamp(o.x - cam, o.y + oy, 34, o.type === 'potion' ? '#ff8ac0' : '#8f9cff', 0.5); }
    o = G.pl; MB.lamp(o.x - cam, o.y - 18 + oy, 78, '#c8c0f0', 0.34);
  };
  MB.drawThings = function (g, cam) { var i, o; MB.drawDoors(g, cam); lifts(g, cam); for (i = 0; i < MB.things.length; i++) { o = MB.things[i]; if (PAINT[o.k]) PAINT[o.k](g, o, cam); } MB.mist(g, cam); };

  // ==== 敵 ====
  var FOE = {}, WIND = /^(crouch|aim|thrustw|throww|smashw|chargew|swell|spark|spin|lean|slw|load|petw|swingw|hang|sweepw|arc|laser|call|rushw|boltw|hopw|divew|pushw|shw|hexw|cubew|runw|beamw)$/;
  function look(e, col) {      // かまえのふち・白い点滅
    var o = {}, u; if (e.flash > 0 && (e.flash >> 1) % 2 === 0) o.col = '#ffffff';
    if (WIND.test(e.st) && e.stT <= e.wt + 2) { u = clamp(e.stT / Math.max(1, e.wt), 0, 1); o.edge = u > 0.7 ? '#fff0c0' : col || '#ff5a78'; o.ea = u > 0.7 ? 1 : 0.35 + 0.65 * u; } return o;
  }
  function loop(e, n, sp) { return Math.floor(e.animT / sp) % n; }
  function kf(e, L) { for (var i = 0; i < L.length; i += 2) if (e.stT < L[i]) return L[i + 1]; return L[L.length - 1]; }      // [ここまで, コマ, …]
  function bar(g, e, x, y) {      // 体力の細い帯。傷ついてから、しばらく
    if (e.elite) return; if (e.lhp == null) e.lhp = e.hp; if (e.hp < e.lhp) { e.lhp = e.hp; e.barT = 110; } if (!(e.barT > 0)) return; e.barT--; var w = clamp(e.w * 1.3, 18, 40); g.globalAlpha = Math.min(1, e.barT / 20); box(g, x - w / 2 - 0.4, y - 0.4, w + 0.8, 2.4, '#120a24'); box(g, x - w / 2, y, w, 1.6, '#4a2038'); box(g, x - w / 2, y, w * clamp(e.hp / e.max, 0, 1), 1.6, '#ff5a86'); box(g, x - w / 2, y, w * clamp(e.hp / e.max, 0, 1), Q, '#ffc0d0'); g.globalAlpha = 1;
  }
  function aimLine(g, x, y, a, e, col) { var u = clamp(e.stT / e.wt, 0, 1), L = 210, lock = e.stT >= e.wt - 14; g.globalAlpha = lock ? 0.9 : 0.16 + 0.3 * u; g.strokeStyle = lock ? '#ffffff' : col; g.lineWidth = lock ? 0.8 : 0.5; if (!lock) g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x + cos(a) * 9, y + sin(a) * 9); g.lineTo(x + cos(a) * L, y + sin(a) * L); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; glow(g, x + cos(a) * 9, y + sin(a) * 9, 5 + u * 9, col, 0.4 + 0.6 * u); }
  function stars(g, x, y, n) { for (var i = 0; i < 3; i++) { var a = n * 0.1 + i * 2.09; star(g, x + cos(a) * 12, y + sin(a) * 3.4, 1.8, '#ffe04a'); } }
  function mark(g, x, y, t) { var u = Math.min(1, t / 6); g.save(); g.translate(R.dot(x), R.dot(y - u * 4)); box(g, -1.2, -9, 2.4, 6, '#ff3a5e'); box(g, -1.2, -2, 2.4, 2, '#ff3a5e'); box(g, -0.8, -9, 0.8, 6, '#ffd0d8'); g.restore(); }

  MB.paintFoe = function (g, e, cam) { var x = e.x - cam, f = FOE[e.k]; if (!f || e.gone || x < -170 || x > R.W + 170) return; if (e.ground && e.k !== 'zarm' && e.k !== 'zerotype') shade(g, x, e.y, e.w * 0.62); f(g, e, x); bar(g, e, x, e.y - e.h - 12 - (e.k === 'usagi' ? 14 : 0)); };
  FOE.usagi = function (g, e, x) { var s = e.st, n = s === 'crouch' ? 'c' : s === 'hop' ? 'j' : s === 'leap' ? (e.vy < -0.6 ? 'j' : 'f') : s === 'pound' ? 'p' : s === 'hurt' ? 'h' : 'i' + loop(e, 2, 20), sh = s === 'crouch' && e.stT > e.wt * 0.6 ? (e.stT % 4 < 2 ? Q : -Q) : 0; put(g, MB.fr('foes.f_usagi_' + n), x + sh, e.y, e.face, look(e)); };
  FOE.me = function (g, e, x) { var y = e.y - 9, a = e.aim, o = look(e), n = e.st === 'hurt' ? '_h' : e.st === 'aim' ? (e.stT > e.wt - 14 ? 2 : 1) : 0; if (e.st === 'aim' && a != null) { aimLine(g, x, y, a, e, '#ff4a6a'); o.rot = clamp(e.face > 0 ? a : Math.atan2(sin(a), -cos(a)) * -1, -0.6, 0.6); } put(g, MB.fr('foes.f_me' + n), x, y, e.face, o); glow(g, x + e.face * 5, y, 9, '#ff4a6a', e.st === 'hurt' ? 0 : 0.35); };
  FOE.hodai = function (g, e, x) {
    var y = e.y - 16, a = e.aim, l = cos(a) < 0, o = look(e), k = (e.kick || 0) * 0.6, hot = e.st === 'fire' && (e.stT < 6 || (e.stT > 14 && e.stT < 21)); if (e.st === 'aim') aimLine(g, x, y, a, e, '#ff8a4a');
    put(g, MB.fr('foes.f_hodai_g'), x - cos(a) * k, y - sin(a) * k, 1, { rot: a, vf: l, col: o.col, edge: o.edge, ea: o.ea }); if (hot) { glow(g, x + cos(a) * 19, y + sin(a) * 19, 18, '#ffc06a', 1); star(g, x + cos(a) * 19, y + sin(a) * 19, 5, '#ffffff'); } put(g, MB.fr('foes.f_hodai'), x, e.y, 1, { col: o.col });
  };
  FOE.guard = function (g, e, x) {
    var s = e.st, t = e.stT, n = 'idle', i = loop(e, 2, 34), o = look(e), a, u, mv = Math.abs(e.vx) > 0.3, f = e.face;
    if (s === 'idle') { if (mv) { n = 'walk'; i = loop(e, 6, 8); } else if (e.rest > 12) { n = 'look'; i = loop(e, 2, 26); } } else if (s === 'alert') { n = 'alert'; i = 0; } else if (s === 'chase') { n = mv ? 'run' : 'thrustw'; i = mv ? loop(e, 6, 5) : 0; } else if (s === 'thrustw') { n = 'thrustw'; i = t < e.wt * 0.5 ? 0 : 1; } else if (s === 'thrust') { n = 'thrust'; i = kf(e, [5, 0, 12, 1, 24, 2, 99, 3]); } else if (s === 'throww') { n = 'throww'; i = 0; } else if (s === 'throw') { n = 'throw'; i = 0; } else if (s === 'hurt') { n = 'hurt'; i = e.ground ? 1 : 0; }
    put(g, MB.fr('men.guard_' + n, i), x, e.y, f, o); if (s === 'alert') mark(g, x, e.y - 46, t);
    if (s === 'thrust' && t < 12) { u = 1 - t / 12; lance(g, x + f * 14, e.y - 22, f, 44, 3.4 * u + 0.6, '#ff8a4a', u); }
    if (s === 'throww') glow(g, x + f * 11, e.y - 35, 8 + 14 * clamp(t / e.wt, 0, 1), '#ffb040', 0.9); else if (s !== 'throw') { a = s === 'idle' && n === 'look' ? 35 : 20; glow(g, x + f * 9, e.y - a, 12, '#ffb040', 0.45); }
  };
  function lance(g, x, y, f, L, h, col, a) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h * 0.5); g.lineTo(x + f * L * 0.75, y - h); g.lineTo(x + f * L, y); g.lineTo(x + f * L * 0.75, y + h); g.lineTo(x, y + h * 0.5); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, y - h * 0.16); g.lineTo(x + f * L * 0.96, y); g.lineTo(x, y + h * 0.16); g.fill(); g.restore(); }
  FOE.mech = function (g, e, x) {
    var s = e.st, t = e.stT, n = 'idle', i = loop(e, 2, 30), o = look(e), f = e.face; if (s === 'walk' || (s === 'idle' && Math.abs(e.vx) > 0.15)) { n = Math.abs(e.vx) > 0.1 ? 'walk' : 'idle'; i = n === 'walk' ? loop(e, 6, 9) : i; } else if (s === 'smashw') { n = 'smashw'; i = t < e.wt * 0.45 ? 0 : 1; } else if (s === 'smash') { n = 'smash'; i = kf(e, [3, 0, 24, 1, 40, 2, 99, 3]); } else if (s === 'chargew') { n = 'chargew'; i = 0; } else if (s === 'charge') { n = 'charge'; i = loop(e, 6, 4); } else if (s === 'daze') { n = 'daze'; i = 0; }
    if (s === 'charge' || s === 'chargew') { glow(g, x - f * 17, e.y - 38, s === 'charge' ? 26 : 8 + t * 0.3, '#ff7a3a', 0.9, 11); if (s === 'charge') { g.globalAlpha = 0.5; g.fillStyle = '#ffd0a0'; for (i = 0; i < 4; i++) g.fillRect(R.dot(x - f * (26 + (e.animT * 7 + i * 13) % 34)), R.dot(e.y - 12 - i * 11), 10, Q); g.globalAlpha = 1; n = 'charge'; i = loop(e, 6, 4); } }
    put(g, MB.fr('men.mech_' + n, i), x + (s === 'daze' ? sin(t * 0.5) * 0.6 : 0), e.y, f, o); if (s === 'daze') stars(g, x + f * 4, e.y - 62, G.t); if (s === 'smash' && t < 9) { i = 1 - t / 9; slashArc(g, x + f * 6, e.y - 30, 34, f, -1.9, 0.9, 9 * i, '#ff9a5a', i); }
  };
  function slashArc(g, x, y, r, f, a0, a1, w, col, a) {      // 太い弧（外がわが広い三日月）
    var i, n = 14, u, q; if (a <= 0) return; g.save(); g.translate(R.dot(x), R.dot(y)); g.scale(f, 1); g.globalCompositeOperation = 'lighter';
    for (q = 0; q < 2; q++) { g.globalAlpha = a * (q ? 1 : 0.6); g.fillStyle = q ? '#ffffff' : col; g.beginPath(); for (i = 0; i <= n; i++) { u = a0 + (a1 - a0) * i / n; g.lineTo(cos(u) * r, sin(u) * r); } for (i = n; i >= 0; i--) { u = a0 + (a1 - a0) * i / n; g.lineTo(cos(u) * (r - w * (q ? 0.4 : 1) * sin(i / n * PI)), sin(u) * (r - w * (q ? 0.4 : 1) * sin(i / n * PI))); } g.fill(); } g.restore();
  }
  MB.slashArc = slashArc;
  FOE.toge = function (g, e, x) { var s = e.st, i = s === 'sleep' ? 0 : s === 'swell' ? (e.stT % 8 < 4 ? 3 : 2) : s === 'spit' ? (e.stT < 14 ? 4 : 1) : 2; put(g, MB.fr('foes.f_toge' + i), x + (s === 'swell' ? (e.stT % 4 < 2 ? Q : -Q) : 0), e.y, 1, look(e, '#9dffb0')); if (i > 1) glow(g, x, e.y - 18, 14, '#7fb8ff', 0.5); };
  FOE.mushi = function (g, e, x) { var s = e.st, y = e.y - 7, o = look(e, '#ffd36a'), n = s === 'spark' || s === 'dive' ? '_s' : [0, 1, 2, 1][loop(e, 4, 2)]; if (s === 'dive') o.rot = e.face > 0 ? e.aim : PI - e.aim; if (s === 'dive' && e.face < 0) o.rot = -o.rot; glow(g, x - e.face * 4, y, s === 'spark' ? 12 + e.stT * 0.4 : 12, '#ff9a3a', s === 'spark' || s === 'dive' ? 1 : 0.45); put(g, MB.fr('foes.f_mushi' + n), x, y, e.face, o); if (s === 'spark' && MB.every(3, e.stT)) R.GX.part(e.x, e.y - 7, MB.vr(-1.6, 1.6), MB.vr(-1.6, 1), 14, '#ffe9a0', 1, 0.06); };
  FOE.zero = function (g, e, x) {
    var s = e.st, y = e.y - 13, o = look(e, '#7af3ff'), a = s === 'roll' ? e.x * 0.085 : s === 'spin' ? e.stT * e.stT * 0.02 * e.face : sin(e.animT * 0.03) * 0.3, i; if (s === 'roll') for (i = 1; i < 4; i++) put(g, MB.fr('foes.f_zero_r'), x - e.vx * i * 2.2, y, 1, { rot: a - i * 0.3, a: 0.26 / i, col: '#7af3ff' });
    put(g, MB.fr('foes.f_zero_r'), x, y, 1, { rot: a, col: o.col, edge: o.edge, ea: o.ea }); glow(g, x, y, 13, '#5fe0ff', 0.3); put(g, MB.fr('foes.f_zero_' + (s === 'spin' || s === 'roll' ? 'f' : 'e')), x, y, e.face, { col: o.col });
  };
  FOE.one = function (g, e, x) {
    var s = e.st, t = e.stT, o = look(e, '#ff8aa0'), u; o.rot = s === 'lean' ? -0.30 * e.face * Math.min(1, t / 12) : s === 'stab' ? 0.92 * e.face * Math.min(1, t / 5) : s === 'rec' ? 0.92 * e.face * Math.max(0, 1 - t / 22) : s === 'hurt' ? -0.4 * e.face : 0;
    put(g, MB.fr('foes.f_one' + (s === 'lean' || s === 'stab' ? 1 : 0)), x, e.y - (Math.abs(e.vx) > 0.3 && s === 'idle' ? Math.abs(sin(e.animT * 0.25)) * 3 : 0), e.face, o); if (s === 'stab' && t < 15) { u = 1 - t / 15; lance(g, x + e.face * 6, e.y - 21, e.face, 34, 5 * u + 0.6, '#ff6a8a', u); }
  };
  FOE.knight = function (g, e, x) {
    var s = e.st, t = e.stT, c = e.combo || 0, n = 'idle', i = loop(e, 4, 13), o = look(e, '#9fe0ff'), mv = Math.abs(e.vx) > 0.25, f = e.face, u; if (s === 'idle' && mv) { n = 'walk'; i = loop(e, 4, 9); } else if (s === 'guard') { n = mv ? 'step' : 'guard'; i = mv ? loop(e, 4, 8) : 1; if (e.flash > 0) { n = 'hit'; i = e.flash > 3 ? 1 : 0; o.col = null; } } else if (s === 'slw') n = 'slw'; else if (s === 'sl') { n = 'sl' + c; i = kf(e, c === 1 ? [7, 0, 15, 1, 99, 2] : [8, 0, 99, 1]); } else if (s === 'rec') { n = 'rec'; i = t < 26 ? 0 : 1; } else if (s === 'daze') { n = 'daze'; i = loop(e, 3, 10); } else if (s === 'hurt') { n = 'hurt'; i = 1; }
    put(g, MB.fr('men.knight_' + n, i), x, e.y, f, o); if (s === 'daze') stars(g, x, e.y - 48, G.t); if (s === 'sl' && t < 9) { u = 1 - t / 9; slashArc(g, x + f * 4, e.y - 20, 42, f, c === 1 ? 0.46 : -1.7, c === 1 ? -1.1 : 0.46, 12 * u + 2, '#5fc0ff', u); } if (s === 'guard' || s === 'idle') glow(g, x + f * 6, e.y - 36, 6, '#7fd8ff', 0.5);
  };
  FOE.hexa = function (g, e, x) {
    var s = e.st, y = e.y - 14, o = look(e, '#7af3ff'), k = e.sh ? 1 : e.brk < 50 ? (50 - e.brk) / 60 : 0, a = s === 'hurt' ? 0.3 : 0; put(g, MB.fr('foes.f_hexa' + (s === 'load' || s === 'fire' ? 1 : 0)), x, y, e.face, { rot: a, col: o.col, edge: o.edge, ea: o.ea }); glow(g, x, y, s === 'load' ? 10 + e.stT * 0.4 : 12, '#7af3ff', 0.5);
    if (k > 0) { put(g, MB.fr('foes.f_hexa_s'), x + e.face * 14, y, e.face, { a: k, edge: '#bff8ff', ea: 0.3 + 0.2 * sin(G.t * 0.1) }); glow(g, x + e.face * 14, y, 20, '#4ab8ff', 0.4 * k, 26); }
  };
  FOE.dron = function (g, e, x) { var y = e.y - 7, o = look(e, '#7af3ff'); if (e.st === 'aim' && e.aim != null) aimLine(g, x, y, e.aim, e, '#7af3ff'); put(g, MB.fr('sk.dron', loop(e, 2, 5)), x, y + sin(e.animT * 0.1), e.face, o); glow(g, x - e.face * 8, y, 10, '#5fe8ff', 0.7); };

  // ---- 強敵 ----
  FOE.mochi = function (g, e, x) {
    var s = e.st, t = e.stT, n = 'i' + loop(e, 2, 22), o = look(e), sh = 0, u; if (s === 'roar') { n = t < 12 ? 'c' : 'r'; sh = t % 4 < 2 ? 0.8 : -0.8; } else if (s === 'crouch') { n = 'c'; sh = t > e.wt * 0.5 ? (t % 4 < 2 ? 0.8 : -0.8) : 0; } else if (s === 'leap') n = e.vy < 1.2 ? 'j' : e.vy < 5 ? 'f' : 's'; else if (s === 'petw') n = t < e.wt * 0.4 ? 'u' : 'w'; else if (s === 'pet') n = 'p'; else if (s === 'swingw') n = 'r'; else if (s === 'swing') n = t < 4 ? 't' : t < 12 ? 's' : 'd'; else if (s === 'throww') n = 'u'; else if (s === 'throw') n = t < 14 ? 't' : 'i0'; else if (s === 'rec') n = 'd'; else if (s === 'daze' || s === 'die') { n = 'h'; sh = t % 6 < 3 ? 0.6 : -0.6; }
    if (e.rage && !e.dying) { glow(g, x, e.y - 40, 60, '#ff4a5a', 0.26 + 0.08 * sin(G.t * 0.15)); if (MB.every(5)) R.GX.part(e.x + MB.vr(-22, 22), e.y - MB.vr(20, 66), 0, -0.9, 26, '#ff8a9a', 1, 0); }
    put(g, MB.fr('big.f_mochi_' + n), x + sh, e.y, e.face, o); if (s === 'daze') stars(g, x + e.face * 6, e.y - 84, G.t);
    if (s === 'pet' && t < 9) { u = 1 - t / 9; slashArc(g, x + e.face * 6, e.y - 26, 50, e.face, -2.2, 0.52, 15 * u + 2, '#ffd0a0', u); } if (s === 'swing' && t < 12) { u = 1 - t / 12; g.save(); g.translate(x + e.face * 14, e.y - 26); g.scale(1, 0.42); slashArc(g, 0, 0, 56, e.face, -2.6, 0.8, 18 * u + 2, '#ffd0a0', u); g.restore(); }
  };
  FOE.zerotype = function (g, e, x) {
    var s = e.st, t = e.stT, n = 0, o = look(e, '#ffd36a'), sh = 0; if (e.dying) { n = 4; sh = t % 4 < 2 ? 0.8 : -0.8; } else if (s === 'hurtarm') { n = 3; sh = t < 40 && t % 4 < 2 ? 0.8 : 0; } else if (e.open) n = s === 'wake' && t < 30 ? 1 : 2; else if (e.stT < 3) n = 0;
    if (e.open && !e.dying) { glow(g, x, e.y - 71, 34 + 4 * sin(G.t * 0.12), '#ffe07a', 0.85); glow(g, x, e.y - 71, 12, '#ffffff', 0.9); } put(g, MB.fr('big.f_zt' + n), x + sh, e.y, 1, o); if (e.open && !e.dying) glow(g, x, e.y - 71, 26, '#ffd05a', 0.5 + 0.2 * sin(G.t * 0.2));
    e.arms.forEach(function (a) { if (a.dead || a.gone) return; var bx = x + a.side * 32, by = e.y - 78, ax = a.x - (e.x - x), ay = a.y - 24, i, u, px, py; for (i = 1; i < 7; i++) { u = i / 7; px = bx + (ax - bx) * u; py = by + (ay - by) * u + sin(u * PI) * 12; g.fillStyle = '#140c1e'; g.beginPath(); g.arc(px, py, 5.4 - u, 0, 7); g.fill(); g.fillStyle = i % 2 ? '#4a4668' : '#7a4a2a'; g.beginPath(); g.arc(px, py, 4.4 - u, 0, 7); g.fill(); g.fillStyle = i % 2 ? '#7f7aa8' : '#d8944a'; g.fillRect(R.dot(px - 2.4), R.dot(py - 3), 2.4, 1.2); } });
  };
  FOE.zarm = function (g, a, x) { var s = a.st, f = /hang|slam|stay/.test(s) ? 'f_zh1' : /sweep/.test(s) ? 'f_zh2' : 'f_zh0', o = look(a), sw = f === 'f_zh2'; if (s === 'hang') { var y = R.GX.floorAt(a.x, 100); if (y == null) y = a.body.y0; g.globalAlpha = 0.5; g.fillStyle = '#ff4a5a'; g.beginPath(); g.ellipse(x, y, 20 * clamp(a.stT / a.wt, 0.3, 1), 3.4, 0, 0, 7); g.fill(); g.globalAlpha = 0.12; g.fillRect(x - 16, a.y, 32, y - a.y); g.globalAlpha = 1; } put(g, MB.fr('big.' + f), x, a.y - 17, sw ? -a.side : a.side, o); if (a.noTouch === false || s === 'stay') glow(g, x, a.y - 26, 16, '#ffb04a', 0.4); };

  // ---- 四角 ----
  function sk(e) {      // [束の名前, 番号, 回す]
    var s = e.st, t = e.stT, h = e.phase === 1 && !e.bare, mv = Math.abs(e.vx) > 0.4;
    if (e.pose) { if (e.pose === 'glasses') return ['glasses', kf(e, [8, 0, 16, 1, 24, 2, 99, 3])]; if (e.pose === 'think') return ['think', kf(e, [8, 0, 16, 1, 24, 2, 99, 3])]; if (e.pose === 'helmet') return ['helmet', kf(e, [12, 0, 24, 1, 40, 2, 99, 3])]; if (e.pose === 'kneel') return ['up', 0]; if (e.pose === 'shock') return ['shock', 3]; if (e.pose === 'side') return ['side', 0]; }
    switch (s) {
      case 'stand': return ['idle', loop(e, 4, 14)]; case 'near': return h ? ['hwalk', loop(e, 4, 5)] : ['run', loop(e, 4, 5)];
      case 'slw': return ['sl', t < e.wt * 0.6 ? 0 : 1]; case 'sl': return ['sl', t < 8 ? 2 : 3]; case 'rushw': return ['glitch', 0]; case 'rush': return ['glitch', 2 + (t >> 2) % 2];
      case 'boltw': return ['bolt', t < e.wt * 0.4 ? 0 : t < e.wt * 0.75 ? 1 : 2]; case 'bolt': return ['bolt', t % 24 < 8 ? 3 : 2]; case 'hopw': return ['hover', 0]; case 'hover': return ['hover', t < 14 ? 1 : 2 + (t >> 4) % 2]; case 'divew': return ['hover', 3]; case 'dive': return ['glitch', 3, 0.85];
      case 'rec': return h ? (t < e.rt * 0.6 ? ['hover', 0] : ['hidle', 0]) : t < e.rt * 0.6 ? ['up', 1] : ['up', 2]; case 'flinch': return h ? ['hwalk', 3, -0.16] : ['hurt', t < 10 ? 1 : 2]; case 'daze': return h ? ['hover', 0] : ['hurt', 3];
      case 'holo': return ['holo', kf(e, [8, 0, 16, 1, 26, 2, 999, 3])]; case 'term': return ['term', kf(e, [8, 0, 16, 1, 26, 2, 999, 3])]; case 'depl': return ['depl', kf(e, [10, 0, 24, 1, 36, 2, 99, 3])]; case 'pushw': return t < e.wt ? ['over', Math.min(3, (t / 7) | 0)] : ['over', 3]; case 'shw': return ['shield', kf(e, [8, 0, 16, 1, 24, 2, 99, 3])]; case 'hexw': return ['shield', 3];
      case 'cubew': return t < e.wt ? ['cast', t < 12 ? 0 : 1] : ['cast', 1]; case 'runw': return ['run', 1]; case 'run': return ['run', loop(e, 4, 4)]; case 'beamw': return t < e.wt - 22 ? ['over', 1 + (t >> 3) % 3] : t < e.wt ? ['cast', 2] : ['cast', 3];
      case 'change': return e.nx === 2 ? ['unhelm', kf(e, [16, 0, 32, 1, 48, 2, 999, 3])] : ['over', kf(e, [14, 0, 24, 1, 34, 2, 999, 2 + (t >> 3) % 2])]; case 'rewind': return t < 90 ? ['glasses', kf(e, [12, 0, 24, 1, 40, 2, 99, 3])] : ['idle', 0]; case 'fail': return t < 92 ? ['glasses', kf(e, [12, 0, 24, 1, 40, 2, 99, 3])] : t < 150 ? ['shock', kf(e, [100, 1, 112, 2, 999, 3])] : ['hurt', 3]; case 'kneel': return ['up', 0];
    }
    if (e.sh > 0) return ['shield', 3]; if (s === 'idle' && mv) return h ? ['hwalk', loop(e, 4, 8)] : ['walk', loop(e, 4, 7)]; return h ? ['hidle', 0] : ['idle', loop(e, 4, 14)];
  }
  MB.skFrame = sk; MB.ghosts = [];
  FOE.shikaku = function (g, e, x) {
    var q = sk(e), f = MB.fr('sk.' + q[0], q[1]), o = look(e, e.phase === 1 ? '#7af3ff' : e.phase === 2 ? '#7af3ff' : '#ff5ac8'), t = e.stT, i, n, h, u, s = e.st, y = e.y, fa = e.face, L = MB.ghosts; if (q[2]) o.rot = q[2] * fa; if (s === 'gone') return; if (e.fade > 0) { o.a = Math.max(0, 1 - e.fade); }
    for (i = L.length - 1; i >= 0; i--) { n = L[i]; n.t = G.t - n.b; if (n.t > 14 || n.t < 0) { L.splice(i, 1); continue; } u = sk(n); put(g, MB.fr('sk.' + u[0], u[1]), x + n.x - e.x, n.y, n.face, { a: 0.5 * (1 - n.t / 14), col: n.phase === 3 ? '#ff5ac8' : '#4ac8ff', rot: u[2] ? u[2] * n.face : 0 }); }
    if (e.phase === 3 && !e.dying && s !== 'fail') { glow(g, x, y - 20, 34, '#ff4ac0', 0.34 + 0.08 * sin(G.t * 0.2)); if (MB.every(4)) R.GX.part(e.x + MB.vr(-10, 10), e.y - MB.vr(0, 36), 0, -0.8, 22, '#ff8ae0', 1, 0); }
    if (s === 'glitch') { u = t < 12 ? 1 - t / 12 : (t - 12) / 12; n = f.h; g.globalAlpha = 0.35 + 0.65 * u; for (i = 0; i < n; i += 6) { h = Math.min(6, n - i); g.drawImage(MB.IM[f.set], f.x, f.y + i, f.w, h, R.dot(x) - f.ox * Q + sin(i * 3.7 + t * 2.3) * (1 - u) * 16, R.dot(y) + (i - f.oy) * Q, f.w * Q, h * Q); } g.globalAlpha = 1; for (i = 0; i < 5; i++) box(g, x + sin(i * 9 + t) * 14, y - 4 - ((i * 13 + t * 5) % 40), 6, Q * 2, i % 2 ? '#7af3ff' : '#ff7ad1'); return; }
    if (e.sh > 0 && e.sh < 90 && G.t % 8 < 4) o.a = 0.8; put(g, f, x, y, fa, o);
    if (e.sh > 0) glow(g, x + fa * 15, y - 20, 24, '#4ae0ff', 0.5, 32); if (s === 'daze' || (s === 'fail' && t > 150)) stars(g, x, y - 46, G.t);
    if (s === 'sl' && t < 10) { u = 1 - t / 10; slashArc(g, x + fa * 6, y - 20, 46, fa, e.n ? 0.42 : -1.8, e.n ? -1.3 : 0.42, 15 * u + 2, '#4ae8ff', u); } if ((s === 'rush' || s === 'run') && t % 2 === 0) lance(g, x - fa * 4, y - 18, fa, 26, 5, e.phase === 3 ? '#ff5ac8' : '#4ae8ff', 0.6);
    if (s === 'boltw') glow(g, x + fa * 15, y - 18, 4 + 10 * t / e.wt, '#7af3ff', 1); if (s === 'cubew') { u = Math.min(1, t / e.wt); glow(g, x, y - 34, 30 * u, '#ff5ac8', 0.5); for (i = 0; i < 6; i++) if (t < e.wt + i * 9) { n = i / 6 * PI * 2; MB.cube(g, x + cos(n) * 30 * u, y - 34 + sin(n) * 18 * u, 5 * u, G.t * 0.05 + i, '#ff7ad8'); } }
    if (s === 'beamw' && t < e.wt) { u = t / e.wt; glow(g, x + fa * 20, y - 22, 6 + 26 * u, '#ff5ac8', 0.9); glow(g, x + fa * 20, y - 22, 3 + 10 * u, '#ffffff', 1); }
    if (s === 'fail' && t > 92) { for (i = 0; i < 3; i++) if ((G.t + i * 11) % 34 < 8) zap(g, x + sin(i * 5) * 16, y - 40 + i * 10, x + sin(i * 3 + 1) * 24, y - 6 - i * 6, '#c8a8ff', 0.8); }
  };
  MB.cube = function (g, x, y, r, a, col) { var P3 = [], i, X, Y, Z, u, c = cos(a), s = sin(a), c2 = cos(a * 0.7 + 0.6), s2 = sin(a * 0.7 + 0.6); for (i = 0; i < 8; i++) { X = i & 1 ? r : -r; Y = i & 2 ? r : -r; Z = i & 4 ? r : -r; u = X * c - Z * s; Z = X * s + Z * c; X = u; u = Y * c2 - Z * s2; Y = u; P3.push([x + X * 0.72, y + Y * 0.72]); } g.strokeStyle = col; g.lineWidth = 0.7; g.beginPath(); [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(function (q) { g.moveTo(P3[q[0]][0], P3[q[0]][1]); g.lineTo(P3[q[1]][0], P3[q[1]][1]); }); g.stroke(); };
  function zap(g, x0, y0, x1, y1, col, a) { var i, n = 7, u; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = 1.6; for (var q = 0; q < 2; q++) { g.beginPath(); g.moveTo(x0, y0); for (i = 1; i < n; i++) { u = i / n; g.lineTo(x0 + (x1 - x0) * u + sin(i * 91 + G.t * 7) * 5, y0 + (y1 - y0) * u + cos(i * 57 + G.t * 5) * 3); } g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.6; } g.restore(); }
  MB.zap = zap;

  // ==== 弾 ====
  var SHOT = {};
  MB.paintShot = function (g, s, cam) { var x = s.x - cam; if (x < -60 || x > R.W + 60) return; (SHOT[s.look] || SHOT.ray)(g, s, x, s.y); };
  function spin(g, x, y, a, f) { g.save(); g.translate(R.dot(x), R.dot(y)); g.rotate(a); f(); g.restore(); }
  SHOT.ray = function (g, s, x, y) { var a = Math.atan2(s.vy, s.vx); glow(g, x, y, 13, s.col, 0.8); spin(g, x, y, a, function () { box(g, -9, -1.6, 14, 3.2, s.col); box(g, -5, -0.8, 11, 1.6, '#ffffff'); }); };
  SHOT.shell = function (g, s, x, y) { for (var i = 1; i < 4; i++) glow(g, x - s.vx * i * 2, y - s.vy * i * 2, 8 - i * 1.4, '#ff8a3a', 0.6 - i * 0.12); glow(g, x, y, 14, '#ffb04a', 0.9); g.fillStyle = '#ff9a3a'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); };
  SHOT.lantern = function (g, s, x, y) { glow(g, x, y, 18, '#ffb040', 0.9); spin(g, x, y, s.t * 0.22, function () { box(g, -2.8, -3.6, 5.6, 7.2, '#3a2a30'); box(g, -2, -2.4, 4, 4.8, '#ffd36a'); box(g, -0.4, -2.4, 0.8, 4.8, '#8a4a20'); box(g, -1.2, -5, 2.4, 1.2, '#8a7a70'); }); };
  SHOT.flame = function (g, s, x, y) { var i, h, k = Math.min(1, s.t / 8) * Math.min(1, (s.life - s.t) / 16), b = y + 8, t = G.t; glow(g, x, y + 2, 24, '#ff7a2a', 0.75 * k); for (i = -5; i <= 5; i++) { h = (12 - Math.abs(i) * 1.5 + sin(t * 0.4 + i * 2.1) * 3 + sin(t * 0.23 + i) * 2) * k; box(g, x + i * 2 - 1, b - h, 2, h, '#ff5a2a'); box(g, x + i * 2 - 1, b - h * 0.62, 2, h * 0.62, '#ffb23a'); if (i % 2) box(g, x + i * 2 - 1, b - h * 0.32, 2, h * 0.32, '#fff2b0'); } };
  SHOT.thorn = function (g, s, x, y) { glow(g, x, y, 9, '#9dffb0', 0.6); spin(g, x, y, Math.atan2(s.vy, s.vx), function () { g.fillStyle = '#4a9a5a'; g.beginPath(); g.moveTo(6, 0); g.lineTo(-5, -2.6); g.lineTo(-3, 0); g.lineTo(-5, 2.6); g.fill(); g.fillStyle = '#e8ffd8'; g.beginPath(); g.moveTo(6, 0); g.lineTo(-4, -1); g.lineTo(-4, 0.2); g.fill(); }); };
  SHOT.wave = function (g, s, x, y) {      // 床を走る波。丈は当たる箱と同じ
    var h = s.bh, b = y + h / 2, f = s.vx > 0 ? 1 : -1, k = Math.min(1, (s.life - s.t) / 10), c = MB.fight === 'shikaku' ? ['#2aa0e8', '#7af3ff'] : ['#d87a3a', '#ffd9a0'], i; glow(g, x, b - h * 0.4, h * 1.1, c[0], 0.7 * k); g.save(); g.globalAlpha = k; g.translate(R.dot(x), R.dot(b)); g.scale(f, 1);
    for (i = 0; i < 2; i++) { g.fillStyle = c[i]; g.beginPath(); g.moveTo(-9 + i * 3, 0); g.quadraticCurveTo(-2 + i, -h * 0.35, 3 + i, -h * (1.04 - i * 0.16)); g.quadraticCurveTo(9, -h * 0.5, 7 - i * 2, 0); g.fill(); } g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(1, 0); g.quadraticCurveTo(3, -h * 0.35, 4, -h * 0.66); g.quadraticCurveTo(6, -h * 0.3, 4, 0); g.fill(); g.restore(); if (MB.every(3, s.t)) R.GX.part(s.x, b, MB.vr(-0.5, 0.5), -MB.vr(0.6, 1.6), 16, c[1], 1, 0.08);
  };
  SHOT.hex = function (g, s, x, y) { glow(g, x, y, 14, s.col, 0.8); spin(g, x, y, s.t * 0.14, function () { var i; g.strokeStyle = '#eaffff'; g.fillStyle = 'rgba(80,220,255,.55)'; g.lineWidth = 0.8; g.beginPath(); for (i = 0; i < 6; i++) g.lineTo(cos(i * PI / 3) * 5, sin(i * PI / 3) * 5); g.closePath(); g.fill(); g.stroke(); g.beginPath(); for (i = 0; i < 6; i++) g.lineTo(cos(i * PI / 3) * 2.2, sin(i * PI / 3) * 2.2); g.closePath(); g.stroke(); }); };
  SHOT.mochi = function (g, s, x, y) { var v = clamp(Math.abs(s.vy) * 0.06, 0, 0.3); glow(g, x, y, 14, '#fff0d8', 0.4); spin(g, x, y, Math.atan2(s.vy, s.vx), function () { g.fillStyle = '#2a1a30'; g.beginPath(); g.ellipse(0, 0, 7.6 * (1 + v), 7.6 * (1 - v), 0, 0, 7); g.fill(); g.fillStyle = '#efe2d4'; g.beginPath(); g.ellipse(0, 0, 7 * (1 + v), 7 * (1 - v), 0, 0, 7); g.fill(); }); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - 1.6, y - 2, 3.6, 2.8, 0, 0, 7); g.fill(); };
  SHOT.puddle = function (g, s, x, y) { var k = Math.min(1, s.t / 8) * Math.min(1, (s.life - s.t) / 24), b = s.fy; g.fillStyle = '#2a1a30'; g.beginPath(); g.ellipse(x, b - 1.4, 17.6 * k, 4 * k, 0, PI, 0); g.fill(); g.fillStyle = '#efe2d4'; g.beginPath(); g.ellipse(x, b - 0.8, 17 * k, 3.8 * k, 0, PI, 0); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - 4 * k, b - 2.6 * k, 6 * k, 1 * k, 0, 0, 7); g.fill(); };
  SHOT.drop = function (g, s, x, y) { glow(g, x, y, 12, '#ff9a3a', 0.8); spin(g, x, y, Math.atan2(s.vy, s.vx), function () { g.fillStyle = '#ff7a2a'; g.beginPath(); g.moveTo(-7, 0); g.lineTo(0, -3); g.lineTo(3.4, 0); g.lineTo(0, 3); g.fill(); g.fillStyle = '#fff0b0'; g.beginPath(); g.arc(0.6, 0, 1.7, 0, 7); g.fill(); }); };
  SHOT.arc = function (g, s, x, y) {      // 雷の柱。先に、落ちる所が光る
    var y0 = y - s.bh / 2, y1 = y + s.bh / 2, u = clamp(s.t / s.arm, 0, 1), i, k; if (s.t < s.arm) { g.globalAlpha = 0.10 + 0.20 * u; g.fillStyle = '#ffd36a'; g.fillRect(x - 10, y0, 20, y1 - y0); g.globalAlpha = 0.5 + 0.5 * sin(G.t * (0.2 + u * 0.5)); g.strokeStyle = '#ffe9a0'; g.lineWidth = 0.8; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(x - 10, y0); g.lineTo(x - 10, y1); g.moveTo(x + 10, y0); g.lineTo(x + 10, y1); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; glow(g, x, y1 - 2, 10 + 10 * u, '#ffd36a', 0.8); return; }
    k = 1 - (s.t - s.arm) / Math.max(1, s.life - s.arm); glow(g, x, y, 34, '#fff0a0', 0.8 * k, s.bh * 0.62); for (i = 0; i < 2; i++) zap(g, x + (i ? 4 : -4), y0, x + (i ? -3 : 3), y1, '#ffd36a', k); glow(g, x, y1 - 3, 26, '#ffffff', k);
  };
  SHOT.bolt = function (g, s, x, y) { var f = s.vx > 0 ? 1 : -1, i; for (i = 1; i < 4; i++) glow(g, x - f * i * 7, y, 9 - i * 2, '#3ac8ff', 0.5); glow(g, x, y, 17, '#5fe8ff', 0.9, 11); g.save(); g.translate(R.dot(x), R.dot(y)); g.scale(f, 1); g.fillStyle = '#4ad8ff'; g.beginPath(); g.moveTo(10, 0); g.lineTo(0, -4.4); g.lineTo(-13, -1); g.lineTo(-13, 1); g.lineTo(0, 4.4); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(9, 0); g.lineTo(0, -1.8); g.lineTo(-9, 0); g.lineTo(0, 1.8); g.fill(); g.restore(); };
  SHOT.cube = function (g, s, x, y) { glow(g, x, y, 17, '#ff5ac8', 0.8); g.fillStyle = 'rgba(255,90,200,.35)'; g.fillRect(x - 3.4, y - 3.4, 6.8, 6.8); MB.cube(g, x, y, 6, s.t * 0.16, '#ffd0f0'); };

  // ==== 四角の技の予告（mb_shikaku.js の数字から）====
  MB.EQ = ['#ffe04a', '#7ff0ff', '#ff9ee4', '#b8ff8a'];      // 式の色。線と、上に並ぶ式の札（mb_hud.js の eqs）が、同じ色
  PAINT.graph = function (g, o, cam) {
    var S = MB.SK, U = S.U, x0 = S.X0 - cam, y0 = S.Y0, x, i, py, u = clamp(o.t / o.wt, 0, 1), a = Math.min(1, o.t / 14) * (o.t > o.wt + o.RUN - 8 ? Math.max(0, (o.wt + o.RUN - o.t) / 8) : 1), hd = o.hd; g.save(); g.globalAlpha = 0.30 * a; g.strokeStyle = '#3a9ad8'; g.lineWidth = Q; g.beginPath(); for (i = -11; i <= 11; i++) { g.moveTo(R.dot(x0 + i * U) + 0.2, 12); g.lineTo(R.dot(x0 + i * U) + 0.2, 180); } for (i = -1; i <= 5; i++) { g.moveTo(0, R.dot(y0 - i * U) + 0.2); g.lineTo(R.W, R.dot(y0 - i * U) + 0.2); } g.stroke();
    g.globalAlpha = 0.8 * a; g.strokeStyle = '#7af3ff'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, y0); g.lineTo(R.W, y0); g.moveTo(x0, 12); g.lineTo(x0, 180); g.stroke(); for (i = -8; i <= 8; i += 2) if (i) text(g, String(i), x0 + i * U, y0 + 6, 4.6, '#7ab8e0');
    g.globalAlpha = a * (0.45 + 0.5 * u); g.strokeStyle = u > 0.72 && G.t % 6 < 3 ? '#ffffff' : MB.EQ[o.ci % 4]; g.lineWidth = 1.2; g.setLineDash([3, 2.4]); g.lineDashOffset = -G.t * 0.4; g.beginPath(); for (x = -11; x <= 11.01; x += 0.25) { py = y0 - o.q.f(x) * U; if (py < 4 || py > 184) { g.moveTo(x0 + x * U, clamp(py, 4, 184)); continue; } g.lineTo(x0 + x * U, py); } g.stroke(); g.setLineDash([]); g.restore();
    if (o.t < o.wt || hd == null) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (i = 0; i < 3; i++) { g.strokeStyle = ['#2a9aff', '#7af3ff', '#ffffff'][i]; g.globalAlpha = [0.5, 0.8, 1][i]; g.lineWidth = [9, 4.4, 1.8][i]; g.beginPath(); u = 0; for (x = hd - o.TAIL; x <= hd; x += 0.2) { if (x < -11 || x > 11) continue; py = y0 - o.q.f(x) * U; if (u++) g.lineTo(x0 + x * U, py); else g.moveTo(x0 + x * U, py); } g.stroke(); } g.restore(); if (hd > -11 && hd < 11) glow(g, x0 + hd * U, y0 - o.q.f(hd) * U, 26, '#bff8ff', 1);
  };
  PAINT.bits = function (g, o, cam) {
    if (o.t < o.from) return; var S = MB.SK, W = S.COL, i, x, on, u = clamp((o.t - o.from) / (o.wt - o.from), 0, 1), f = o.t >= o.wt ? 1 - (o.t - o.wt) / 24 : 0, a = Math.min(1, (o.t - o.from) / 8), by = R.input.touchOn ? 90 : 58;      // 上の札（mb_hud.js の eqs）の下。指の画面では、無線の窓のぶんも下へ
    for (i = 0; i < 8; i++) { x = S.L0 + i * W - cam; on = (o.n >> (7 - i)) & 1; if (x > R.W || x + W < 0) continue; if (on) { g.globalAlpha = a * (f > 0 ? 0.75 * f : 0.07 + 0.17 * u * (0.7 + 0.3 * sin(G.t * 0.4))); g.fillStyle = f > 0 ? '#dffcff' : '#ff4a7a'; g.fillRect(x + 1, 0, W - 2, 180); if (f > 0) { g.globalAlpha = f; g.fillStyle = '#ffffff'; g.fillRect(x + W * 0.28, 0, W * 0.44, 180); glow(g, x + W / 2, 176, 44, '#7af3ff', f); } else { g.globalAlpha = a * (0.5 + 0.5 * u); g.fillStyle = '#ff7a9a'; g.fillRect(x + 1, 178.4, W - 2, 1.6); } } g.globalAlpha = a * 0.5; g.fillStyle = '#7af3ff'; g.fillRect(R.dot(x), 24, Q, 156); g.globalAlpha = a; text(g, String(on), x + W / 2, by, 20, on ? '#ff9ab4' : '#6a8ad0'); g.globalAlpha = 1; }
  };
  PAINT.beam = function (g, o, cam) {
    var x0 = o.x + o.d * 14 - cam, x1 = (o.end == null ? (o.d > 0 ? G.arena[1] : G.arena[0]) : o.end) - cam, u = clamp(o.t / o.wt, 0, 1), l = Math.min(x0, x1), w = Math.abs(x1 - x0), k, i, h = o.y1 - o.y0, y = (o.y0 + o.y1) / 2, m = clamp((l + w / 2), 0, R.W); if (w < 2) return;
    if (o.t < o.wt) { g.globalAlpha = 0.08 + 0.14 * u * (0.6 + 0.4 * sin(G.t * 0.5)); g.fillStyle = '#ff4ab0'; g.fillRect(l, o.y0, w, h); g.globalAlpha = 0.7; g.fillStyle = '#ff8ad8'; g.fillRect(l, o.y0, w, Q * 2); g.fillRect(l, o.y1 - Q * 2, w, Q * 2); for (i = 0; i < 6; i++) { k = ((G.t * 3 + i * 57) % 340) / 340; g.globalAlpha = 0.6 * u; g.fillRect(l + (o.d > 0 ? 1 - k : k) * w, o.y0 + 8 + i * 15, 16, Q); } g.globalAlpha = 1; return; }
    k = Math.min(1, (o.t - o.wt) / 4) * Math.min(1, (o.wt + o.T - o.t) / 8); h *= 0.5 + 0.5 * k; g.save(); g.globalCompositeOperation = 'lighter'; for (i = 0; i < 4; i++) { g.globalAlpha = k * [0.42, 0.5, 0.7, 1][i]; g.fillStyle = ['#a0208a', '#ff3ab0', '#ff9ae0', '#ffffff'][i]; u = h * [1, 0.82, 0.56, 0.3][i] + sin(G.t * 0.9 + i) * 2; g.fillRect(l, y - u / 2, w, u); } g.globalAlpha = 0.8 * k; g.fillStyle = '#ffd0f4'; for (i = 0; i < 16; i++) g.fillRect(l + ((i * 71 + G.t * 15 * (o.d > 0 ? 1 : -1)) % w + w) % w, o.y0 + 6 + (i * 37) % (h - 10), 24, Q * 2); g.restore(); glow(g, x1, y, 50, '#ffd0f4', k); glow(g, x0, y, 44, '#ffffff', k);
  };
  LIT.beam = function (o, x, y) { if (o.t >= o.wt && G.arena) for (var i = 0; i < 6; i++) MB.lamp(x + o.d * (30 + i * 60), y, 120, '#ff5ac8', 0.8); };
  BACK.pillar = function (g, o, x) { if (off(o, x, 60)) return; if (o.kk < 1) put(g, P('p_pilbrk'), x, o.y, 1); };
  PAINT.pillar = function (g, o, cam) {
    var x = o.x - cam, k = o.kk, p3 = MB.sk && MB.sk.phase === 3 && o.can(), h = 162 * k; if (off(o, x, 60)) return;
    if (k > 0) { clipBox(g, x - 20, o.y - h, 40, h + 3, function () { put(g, P('p_pillar'), x, o.y, 1); }); if (k < 1) { glow(g, x, o.y - h, 30, '#c8a8ff', 1); box(g, x - 16, o.y - h, 32, Q * 2, '#ffffff'); } g.globalAlpha = 0.16 + 0.1 * sin(G.t * 0.12); g.fillStyle = '#b89cff'; g.fillRect(x - 13, o.y - h, 26, h); g.globalAlpha = 1; if (o.left > 0) { g.strokeStyle = '#e8d8ff'; g.lineWidth = 1; g.beginPath(); g.arc(x, o.y - 52, 5, -PI / 2, -PI / 2 + PI * 2 * Math.min(1, o.left / 420)); g.stroke(); } }
    else if (p3) { glow(g, x, o.y - 12, 26, '#c8a8ff', 0.6 + 0.2 * sin(G.t * 0.12)); g.globalAlpha = 0.24 + 0.12 * sin(G.t * 0.1); g.strokeStyle = '#d8c0ff'; g.lineWidth = Q; g.setLineDash([3, 3]); g.strokeRect(R.dot(x - 9), o.y - 158, 18, 156); g.setLineDash([]); g.globalAlpha = 1; }
  };
  LIT.pillar = function (o, x, y) { if (o.kk > 0.1) MB.lamp(x, y - 60, 90, '#b89cff', 0.6 * o.kk); };
  PAINT.pushring = function (g, o, cam) { var x = o.x - cam, u = clamp(o.t / o.wt, 0, 1), f = o.t >= o.wt ? 1 - (o.t - o.wt) / 16 : 0; g.strokeStyle = '#ff8ad8'; g.lineWidth = 0.8; g.globalAlpha = f > 0 ? 0 : 0.35 + 0.5 * u; g.setLineDash([4, 3]); g.beginPath(); g.arc(x, o.y, o.rad, 0, 6.3); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; if (f > 0) { glow(g, x, o.y, o.rad * 1.25, '#7af3ff', f); g.globalAlpha = f; g.strokeStyle = '#ffffff'; g.lineWidth = 3 * f; g.beginPath(); g.arc(x, o.y, o.rad * (1.1 - f * 0.3), 0, 6.3); g.stroke(); g.globalAlpha = 1; } else glow(g, x, o.y, o.rad * u, '#ff5ac8', 0.35 * u); };
  PAINT.again = function (g, o, cam) { var x = o.x - cam, y = o.y - 34 + sin(G.t * 0.04) * 3; if (!o.can()) return; glow(g, x, y, 34, '#c77dff', 0.7); MB.cube(g, x, y, 11, G.t * 0.03, '#ffd0ff'); MB.cube(g, x, y, 6, -G.t * 0.05, '#7af3ff'); };
  PAINT.laser = function (g, o, cam) { var x = o.x - cam, u = o.t / o.wt, tx = (o.tx == null ? o.x0 : o.tx) - cam, ty = o.ty || 180; glow(g, x, o.y, 9 + 8 * Math.min(1, u), '#ff4a6a', 1); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; if (o.t < o.wt) { g.globalAlpha = 0.3 + 0.5 * u; g.strokeStyle = '#ff5a78'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, o.y); g.lineTo(tx, ty); g.stroke(); g.globalAlpha = 0.35; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(o.x0 - cam, 179); g.lineTo(o.x1 - cam, 179); g.stroke(); } else for (var i = 0; i < 3; i++) { g.globalAlpha = [0.5, 0.8, 1][i]; g.strokeStyle = ['#ff2a4a', '#ff8a9a', '#ffffff'][i]; g.lineWidth = [8, 4, 1.6][i] + sin(G.t) * 0.4; g.beginPath(); g.moveTo(x, o.y); g.lineTo(tx, ty); g.stroke(); } g.restore(); if (o.t >= o.wt) glow(g, tx, ty, 28, '#ffc0c8', 1); };
  LIT.laser = function (o, x, y) { if (o.tx != null) MB.lamp(o.tx - (o.x - x), 180, 90, '#ff5a78', 0.9); };
})();
