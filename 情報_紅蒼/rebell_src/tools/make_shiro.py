# -*- coding: utf-8 -*-
"""第6章 第3話「城山」（沈まない夕日）の sunset_ride.html を作る（index.html のとなり）。

  第2話（rebell_src/stages/sora/）の、本物の鹿児島の地図・街・空を描く部品を、そのまま読む。この話のための部品は rebell_src/stages/shiro/（si_ で始まる名前）。
  第2話の部品のうち、夕方の色や、けずった山道のために変える所は、下の EDITS で、決まった文を 1 か所ずつ置きかえる（第2話のファイルは変えない）。
  紅と蒼の 3D モデル（stages/sora/data。無ければ sky_wind.html から取り出す）と兵士は、第2話と同じ物（make_sora.py と同じ読みかた）。会話の顔（si_face.js）は make_shiro_faces.py が作る。

使い方:  python rebell_src/tools/make_shiro.py [書き出し先]
"""
import base64, io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_sora as SO  # モデルと兵士の読みかた

SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'shiro'))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
LIMIT = 16 * 1024 * 1024
JS = ['kv', 'face', 'fx', 'chara', 'up_base', 'so_base', 'so_chizu', 'so_toku', 'so_map', 'si_road', 'si_slope', 'up_mesh', 'up_atlas', 'up_atlas2', 'so_mon', 'so_ground', 'so_kabe', 'so_ie', 'so_ki', 'so_kata', 'so_nori', 'so_kit', 'so_mark', 'so_mark2', 'so_mark3',
      'si_sora', 'so_sora', 'so_city', 'so_yama', 'si_mieru', 'si_matome', 'so_land', 'si_course', 'si_prop', 'si_bike', 'si_heishi', 'si_life', 'up_relief', 'up_depth', 'si_view',
      'up_input', 'up_sound', 'si_sound', 'up_spark', 'si_fx', 'si_body', 'si_race', 'si_cam', 'si_crew', 'si_face', 'si_talk', 'si_hud', 'si_scene', 'si_flow', 'si_main']
SHAPES = ['so_land', 'si_prop', 'si_bike', 'si_heishi', 'si_life', 'si_scene']      # 絵（アトラス）の名前を使うファイル

# (第2話のファイル, もとの文, 新しい文)。もとの文は、そのファイルに 1 か所だけあること
EDITS = [
    # ---- 地面：けずった山道の まわりは、細かい地面に入れかえる ----
    ('so_city', 'function hill(g, lo, hi, low) {', 'function hill(g, lo, hi, low, hole) {'),
    ('so_city', 'if (m < lo || m > hi || Math.max(h(i, j), h(i + 1, j), h(i, j + 1), h(i + 1, j + 1)) < 0.25) continue;', 'if (m < lo || m > hi || hole && hole(i, j) || Math.max(h(i, j), h(i + 1, j), h(i, j + 1), h(i + 1, j + 1)) < 0.25) continue;'),
    ('so_city', 'hill(Q.h1, 0, 1595);', 'hill(Q.h1, 0, 1595, null, UP.CO.hole); UP.CO.patch(v, I);'),
    ('so_city', 'c = UP.newPlan(N, 3000, { solid: 1 });', 'c = UP.CO.paint(UP.newPlan(N, 3000, { solid: 1 }), 3000);'),
    # ---- 軽い絵（スマホ）でも、橋まで細かい道を出す。道の近くの ますだけにする（si_view.js） ----
    ('so_city', 'road: LO ? 700 : 1000,', 'road: 1000,'),
    # ---- 街の灯：日が沈むと、窓と店が 1 つずつ ともる（uNi = UP.night。0 なら、もとの絵のまま） ----
    ('so_city', 'flat in ivec3 vK; flat in vec3 vC; out vec4 o; uniform sampler2DArray uK;', 'flat in ivec3 vK; flat in vec3 vC; out vec4 o; uniform float uNi; uniform sampler2DArray uK;'),
    ('so_city', 'o = vec4(lit(b, g, normalize(vN.xyz), vP, vN.w, rr), 1.0); }', 'vec3 cc = lit(b, g, normalize(vN.xyz), vP, vN.w, rr); if (uNi > 0.0 && g > 0.25 && (lu < 27 || gr) && rr.x < uNi * (gr ? 0.92 : 0.44)) { vec3 wc = rr.y < 0.70 ? vec3(1.00, 0.72, 0.38) : rr.y < 0.90 ? vec3(1.00, 0.90, 0.68) : vec3(0.74, 0.88, 1.00); cc = mix(cc, wc * (0.78 + 0.40 * dot(t.rgb, vec3(0.333))), 0.90 * g); } o = vec4(cc, 1.0); }'),
    ('so_city', 'gl.uniform1f(U.uTm, t); gl.uniform1f(U.uHk, UP.HAZE);', 'gl.uniform1f(U.uTm, t); if (U.uNi) gl.uniform1f(U.uNi, UP.night || 0); gl.uniform1f(U.uHk, UP.HAZE);'),
    # ---- 空：夕方の色。見える太陽（s.sun）と、影の向き（s.L）を分ける ----
    ('so_sora', re.compile(r"  var DAY = \{.*?\}, SUN = \[Math\.atan2\(DAY\.L\[0\], DAY\.L\[2\]\), Math\.asin\(DAY\.L\[1\]\)\];"), '  var SUN = UP.eveSun;'),
    ('so_sora', re.compile(r"UP\.skyAt = function \(\) \{ var o = \{\}, k; for \(k in DAY\).*?return o; \};"), 'UP.skyAt = UP.eveAt;'),
    ('so_sora', 'UP.sunRay = function (cam, s, k) { var L = s.L,', 'UP.sunRay = function (cam, s, k) { var L = s.sun,'),
    ('so_sora', 'gl.uniform3fv(u.uSun, s.L); gl.uniform3f(u.uSunC, s.lit[0] * 0.62, s.lit[1] * 0.58, s.lit[2] * 0.50);', 'gl.uniform3fv(u.uSun, s.sun); gl.uniform3fv(u.uSunC, s.suc);'),
    ('so_sora', 'gl.uniform3f(u.uSea0, 0.040, 0.235, 0.440); gl.uniform3f(u.uSea1, 0.095, 0.520, 0.690);', 'gl.uniform3fv(u.uSea0, s.se0); gl.uniform3fv(u.uSea1, s.se1);'),
    # 太陽の円を、大きめに
    ('so_sora', 'smoothstep(0.99925, 0.99965, sd) * 2.4', 'smoothstep(0.99868, 0.99912, sd) * 1.6'),
    # ---- 木の影：日が低いので、葉のかたまりの丸みどおりの高さで落とす（もとは、まん中の高さの平らな板。隣の木に、よこ一直線の影が出る） ----
    ('so_ki', "'uniform vec3 uL; uniform vec4 uSr; out vec2 vE; flat out float vS; void main(){ vec3 b = aP.xyz / 50.0 + uO;", "'uniform vec3 uL; uniform vec4 uSr; out vec2 vE; flat out float vS; flat out vec3 vH; void main(){ vec3 b = aP.xyz / 50.0 + uO;"),
    ('so_ki', 'vE = aV.xy; vS = aK.y; gl_Position = vec4((q - uSr.xy) * uSr.z,', 'vE = aV.xy; vS = aK.y; vH = vec3(c.y, ry, atan(length(k) * ry, r)); gl_Position = vec4((q - uSr.xy) * uSr.z,'),
    ('so_ki', "HD + 'in vec2 vE; flat in float vS; void main(){ float a = atan(vE.y, vE.x);", "HD + 'in vec2 vE; flat in float vS; flat in vec3 vH; void main(){ float w = sqrt(max(1.0 - vE.y * vE.y, 0.02)), t = acos(clamp(vE.x / w, -1.0, 1.0)), y = vH.x + vH.y * w * 0.94 * max(sin(t - vH.z), sin(-t - vH.z)); gl_FragDepth = 1.0 - (y + 20.0) / 420.0; float a = atan(vE.y, vE.x);"),
    # ---- 展望所から夕日を見る側の木を、低くする ----
    ('so_ki', "S.wall(v) + dd > 392 ? 0.72 : 1); L.push([p[0], p[1], r, Math.min(r * (1.5 + 0.5 * hs(w, 9)), 105.2 - S.hy(p[0], p[1])), hs(w, 10) < 0.2 ? 0 : 4, w]); }\n      return L;", "S.wall(v) + dd > 392 ? 0.72 : 1); L.push([p[0], p[1], r, Math.min(r * (1.5 + 0.5 * hs(w, 9)), 105.2 - S.hy(p[0], p[1])), hs(w, 10) < 0.2 ? 0 : 4, w]); }\n      return UP.CO.trim(L);"),
    # ---- 面の うら返しを直す：展望所の茶屋（屋根の瓦と、その下の板・うしろの三角の壁）と、止まった車のタイヤ、街灯の根もとのふた。この坂では、すぐそばを通る ----
    ('so_land', "M.quad([14.4, 3.0, -7], [14.4, 3.0, -23], [20.5, 5.7, -23], [20.5, 5.7, -7], 'kawara', { c: kw });", "M.quad([14.4, 3.0, -23], [14.4, 3.0, -7], [20.5, 5.7, -7], [20.5, 5.7, -23], 'kawara', { c: kw }); M.quad([14.4, 2.93, -7], [14.4, 2.93, -23], [20.5, 5.63, -23], [20.5, 5.63, -7], 'wood', { c: [0.50, 0.38, 0.30] });"),
    ('so_land', "M.quad([26.6, 3.0, -23], [26.6, 3.0, -7], [20.5, 5.7, -7], [20.5, 5.7, -23], 'kawara', { c: kw });", "M.quad([26.6, 3.0, -7], [26.6, 3.0, -23], [20.5, 5.7, -23], [20.5, 5.7, -7], 'kawara', { c: kw }); M.quad([26.6, 2.93, -23], [26.6, 2.93, -7], [20.5, 5.63, -7], [20.5, 5.63, -23], 'wood', { c: [0.50, 0.38, 0.30] });"),
    ('so_land', "M.quad([14.4, 2.92, -23], [14.4, 2.92, -7], [16.2, 3.2, -7], [16.2, 3.2, -23], 'wood', { c: [0.55, 0.42, 0.33] });", "M.quad([14.4, 2.92, -7], [14.4, 2.92, -23], [16.2, 3.2, -23], [16.2, 3.2, -7], 'wood', { c: [0.55, 0.42, 0.33] });"),
    ('so_land', "M.tri([16, 3.1, z - s], [25, 3.1, z - s], [20.5, 5.3, z - s], 'white',", "M.tri([i ? 25 : 16, 3.1, z - s], [i ? 16 : 25, 3.1, z - s], [20.5, 5.3, z - s], 'white',"),
    ('so_kata', "if (s > 0) I.push(b[i], a[i], a[e], b[i], a[e], b[e]); else I.push(b[i], a[e], a[i], b[i], b[e], a[e]);", "if (s < 0) I.push(b[i], a[i], a[e], b[i], a[e], b[e]); else I.push(b[i], a[e], a[i], b[i], b[e], a[e]);"),
    ('so_kata', "tube([[0, 0, 0], [0, 0.9, 0]], 0.13, 7); tube([[0, 0.9, 0],", "tube([[0, 0, 0], [0, 0.9, 0]], 0.13, 7, 1); tube([[0, 0.9, 0],"),
    # ---- 止まった車：うしろから近づいて、すぐ横をぬけるので、48 m より近くでは、灯・窓わく・ドアの線・バンパーなどを足した形（名前 + '+'。中身は si_prop.js の UP.carMore など）に ----
    ('so_kata', "R = {}, ox = 0, oy = 0, oz = 0;", "R = {}, ox = 0, oy = 0, oz = 0, fine = 0;"),
    ('so_kata', "g[4] + 0.18, z + 0.06); });\n    }\n    var CAR = {", "g[4] + 0.18, z + 0.06); }); if (fine) UP.carMore({ quad: quad, box: box, col: col, nor: nor }, S, g, w, o, m);\n    }\n    var CAR = {"),
    ('so_kata', "quad([-b, y1, g[1]], [b, y1, g[1]], [b, y1, g[2]], [-b, y1, g[2]]);", "if (fine) UP.carRoof(quad, b, y1, g[1], g[2]); else quad([-b, y1, g[1]], [b, y1, g[1]], [b, y1, g[2]], [-b, y1, g[2]]);"),
    ('so_kata', "col(0.86, 0.10, 0.09, 3); quad([r, yr - 0.12, z], [l, yr - 0.12, z], [l, yr + 0.12, z], [r, yr + 0.12, z]);", "if (!fine) { col(0.86, 0.10, 0.09, 3); quad([r, yr - 0.12, z], [l, yr - 0.12, z], [l, yr + 0.12, z], [r, yr + 0.12, z]); }"),
    ('so_kata', "var i, m = 10, s = x > 0 ? 1 : -1, a = [], b = [];", "var i, m = fine ? 18 : 10, s = x > 0 ? 1 : -1, a = [], b = [];"),
    ('so_kata', "disc(x + s * (w / 2 + 0.012), y, z, r * 0.62, 8, s); }", "disc(x + s * (w / 2 + 0.012), y, z, r * 0.62, fine ? 14 : 8, s); if (fine) UP.carWheel(disc, tri, col, x + s * w / 2, y, z, r, s); col(0.07, 0.07, 0.08); disc(x - s * w / 2, y, z, r, m, -s); }"),
    ('so_kata', "[B[1] * 0.955, B[3], B[0]], [-B[1] * 0.955, B[3], B[0]]);\n      if (g) {", "[B[1] * 0.955, B[3], B[0]], [-B[1] * 0.955, B[3], B[0]]); [1, -1].forEach(function (s) { [[A, -1], [B, 1]].forEach(function (q) { var a = q[0], p = [s * a[1], a[2], a[0]], u = [s * a[1] * 1.025, a[2] * 0.42 + a[3] * 0.58, a[0]], e = [s * a[1] * 0.955, a[3], a[0]]; if (s * q[1] > 0) tri(p, u, e); else tri(p, e, u); }); });\n      if (g) {"),
    ('so_kata', "var x = s * (g[6] + 0.10), z = g[0] - 0.18;", "var x = s * (g[6] + 0.015), z = g[0] - 0.18;"),
    ('so_kata', "if (far) return; col(0.16, 0.14, 0.12); quad([-0.86, 2.54, 5.13]", "if (far) return; if (fine) UP.busMore({ quad: quad, box: box, col: col, nor: nor }); col(0.16, 0.14, 0.12); quad([-0.86, 2.54, 5.13]"),
    ('so_kata', "col(0.86, 0.12, 0.10, 3); box(s * 1.0 - 0.12, 0.70, -5.24, s * 1.0 + 0.12, 1.02, -5.2);", "if (!fine) { col(0.86, 0.12, 0.10, 3); box(s * 1.0 - 0.12, 0.70, -5.24, s * 1.0 + 0.12, 1.02, -5.2); }"),
    ('so_kata', "col(0.2, 0.2, 0.24); box(-0.8, 0.50, -3.0, 0.8, 0.86, 1.3); } }", "col(0.2, 0.2, 0.24); box(-0.8, 0.50, -3.0, 0.8, 0.86, 1.3); if (fine) UP.trkMore({ quad: quad, box: box, col: col, nor: nor }); } }"),
    ('so_kata', "col(0.30, 0.50, 0.62); box(0.12, 0.66, -1.20, 0.56, 0.98, -0.60); } }", "col(0.30, 0.50, 0.62); box(0.12, 0.66, -1.20, 0.56, 0.98, -0.60); if (fine) UP.ktrMore({ quad: quad, box: box, col: col, nor: nor }); } }"),
    ('so_kata', "add('bus', function () { bus(0); });", "add('bus', function () { bus(0); }); fine = 1; ['kei', 'hat', 'sed', 'van', 'taxi'].forEach(function (q) { var a = CAR[q] || CAR.sed; add(q + '+', function () { car(a[0], a[1], a[2], a[3]); if (q === 'taxi') { col(1.0, 0.93, 0.62, 3); box(-0.26, 1.47, -0.30, 0.26, 1.63, -0.12, { x: 0.04 }); } }); }); add('ktr+', function () { bed(0); }); add('trk+', function () { lorry(0); }); add('bus+', function () { bus(0); }); fine = 0;"),
    ('so_nori', "man: [0.20, 0.13, 1.6], dent: [0.75, 7.0, 2.8] };", "man: [0.20, 0.13, 1.6], dent: [0.75, 7.0, 2.8] }; Object.keys(EXT).forEach(function (q) { EXT[q + '+'] = EXT[q]; }); function fineK(k, d, e) { return d < (LO ? 30 : 48) && N.R[k + '+'] ? k + '+' : d < e ? k : k + '_'; }"),
    ('so_nori', "push(o.d < ne * (c.L > 6 ? 1.5 : 1) ? c.k : c.k + '_',", "push(fineK(c.k, o.d, ne * (c.L > 6 ? 1.5 : 1)),"),
    ('so_nori', "push(d < ne ? q[0] : q[0] + '_', q[1],", "push(fineK(q[0], d, ne), q[1],"),
    # ---- 木の葉：夕方の色。昼の みずみずしい緑を、金とオリーブへ寄せる ----
    ('so_ki', "if (y > 0.93) vC = mix(vC, vec3(0.55, 0.62, 0.30), 0.5);", "vC = mix(vC, vec3(0.50, 0.43, 0.24) * (0.55 + 0.9 * dot(vC, vec3(0.333))), 0.34); if (y > 0.93) vC = mix(vC, vec3(0.62, 0.56, 0.28), 0.5);"),
    # ---- 人物：バイクに乗る姿（si_body.js）を、手を合わせる前に入れる。にぎる指の形を、持ち手ごとに変えられるように ----
    ('chara', 'if (g.arms) hands(g.arms); fn.s[0]', 'if (g.ride) g.ride(); if (g.arms) hands(g.arms); fn.s[0]'),
    ('chara', 'hold(by, e[0], Hq, Fw, Pw, Tw, k); return; }', 'hold(by, e[0], Hq, Fw, Pw, Tw, k, q.g); return; }'),
    ('chara', "function hold(by, e, Hq, Fw, Pw, Tw, k) {", "function hold(by, e, Hq, Fw, Pw, Tw, k, GR) { GR = GR || GRIP;"),
    ('chara', "Object.keys(GRIP).forEach(function (n) {", "Object.keys(GR).forEach(function (n) {"),
    ('chara', "var Qp = Hq; GRIP[n].forEach(function (v, i) {", "var Qp = Hq; GR[n].forEach(function (v, i) {"),
    # ---- 橋のむこうの店の看板（結びの場面の うしろに、大きく うつる） ----
    ('so_kabe', "band('居酒屋', '#3a2a1e', '#f8deb0');", "band('お食事', '#3a2a1e', '#f8deb0');"),
    # ---- 城山の上の鉄塔と大きなホテルは、この話には出さない（鉄塔が建つまえの、緑の丘。夕日の真下なので） ----
    ('so_mark3', 'UP.mark(-431.7, -337, function (P) {', 'if (0) UP.mark(-431.7, -337, function (P) {'),
    ('so_mark2', 'UP.mark(-500, -190, function (P) {', 'if (0) UP.mark(-500, -190, function (P) {'),
    # ---- 見える物だけを、まとめて描く（si_matome.js）：中の形と、描く式をわたす。表が使えない所では、もとの描き方のまま ----
    ('so_city', 'C.look = function (cam) { planes(cam.vp); pick(cam.eye); };', 'C.look = function (cam) { planes(cam.vp); pick(cam.eye); }; C.core = function () { return { A: A, GR: GR, RD: RD, BX: BX, PW: PW, PB: PB, PZ: PZ, PG: PG, PR: PR }; };'),
    ('so_city', 'g.v = gl.createVertexArray(); gl.bindVertexArray(g.v); buf(q.V);', 'g.V = q.V; g.v = gl.createVertexArray(); gl.bindVertexArray(g.v); buf(q.V);'),
    ('so_city', 'if (q.nb) { q.X = buf(q.X);', 'if (q.nb) { g.B = q.X; q.X = buf(q.X);'),
    ('so_city', 'GR = { v: gl.createVertexArray(), n: q.I.length, t: q.t };', 'GR = { v: gl.createVertexArray(), n: q.I.length, t: q.t, I: q.I };'),
    ('so_city', 'RD.v = gl.createVertexArray();', 'RD.I = I; RD.v = gl.createVertexArray();'),
    ('so_city', 'vis = [], nw = 0; C.calls = C.drawn = 0;', 'vis = [], nw = 0; C.calls = C.drawn = 0; if (C.fast && C.fast(cam, s, t)) return;'),
    ('so_ki', 'gl.bufferData(gl.ARRAY_BUFFER, t.b, gl.STATIC_DRAW); t.b = b;', 'gl.bufferData(gl.ARRAY_BUFFER, t.b, gl.STATIC_DRAW); t.B = t.b; t.b = b;'),
    ('so_ki', "T.tiles.forEach(function (g) { var d = Math.hypot(g.x - e[0],", "if (T.fast && T.fast(ac, d0, d1)) return; T.tiles.forEach(function (g) { var d = Math.hypot(g.x - e[0],"),
    ('so_ki', 'T.draw = function (cam, s, t, ac) {', 'T.core = function () { return { P: P, TX: TX, VB: VB, IB: IB, d: [D0, D1, DF] }; }; T.draw = function (cam, s, t, ac) {'),
    ('so_yama', 'F.draw = function (cam, s, t) {', 'F.core = function () { return { X: X, PX: PX, PJ: PJ, PY: PY, VJ: VJ, VY: VY, QJ: QJ, QY: QY }; }; F.shapes = shapes; F.draw = function (cam, s, t) { if (F.fast && F.fast(cam, s, t)) return;'),
    ('so_yama', 'gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); buf(B);', 'gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); g.B = B; buf(B);'),
    ('so_yama', 'gl.bindVertexArray(VJ); gl.drawElements(gl.TRIANGLES, QJ, gl.UNSIGNED_INT, 0); set(PY, cam, s, t, pv); gl.bindVertexArray(VY); gl.drawElements(gl.TRIANGLES, QY, gl.UNSIGNED_INT, 0);', 'gl.bindVertexArray(VJ); if (!(F.no & 1)) gl.drawElements(gl.TRIANGLES, QJ, gl.UNSIGNED_INT, 0); if (!(F.no & 2)) { set(PY, cam, s, t, pv); gl.bindVertexArray(VY); gl.drawElements(gl.TRIANGLES, QY, gl.UNSIGNED_INT, 0); }'),
    # ---- 影の絵：f.old の人は、前のこまの絵を、体に合わせて動かして使う（si_main.js が、かわりばんこに決める） ----
    ('kv', 'gl.bindFramebuffer(gl.FRAMEBUFFER, sm.b); gl.viewport(0, 0, SN, SN); gl.clear(gl.DEPTH_BUFFER_BIT); gl.polygonOffset(1.5, 2);', 'if (!f.old) { gl.bindFramebuffer(gl.FRAMEBUFFER, sm.b); gl.viewport(0, 0, SN, SN); gl.clear(gl.DEPTH_BUFFER_BIT); gl.polygonOffset(1.5, 2); }'),
    ('kv', 'K.shown.forEach(function (e) { var d = e.mid || [e.x, e.y + 0.8, e.z]; if (e !== f &&', 'if (!f.old) K.shown.forEach(function (e) { var d = e.mid || [e.x, e.y + 0.8, e.z]; if (e !== f &&'),
    ('kv', 'gl.bindFramebuffer(gl.FRAMEBUFFER, f.hm.b); gl.viewport(0, 0, HN, HN); gl.clear(gl.DEPTH_BUFFER_BIT); if (f.far) return;', 'if (f.old || f.far && f.hc) return; f.hc = f.far; gl.bindFramebuffer(gl.FRAMEBUFFER, f.hm.b); gl.viewport(0, 0, HN, HN); gl.clear(gl.DEPTH_BUFFER_BIT); if (f.far) return;'),
    # ---- 遠い陸：桜島の絵も、夕日にそめる ----
    ('so_yama', 'vec3 c = texture(uT, vU).rgb; float n = texture(uNz, vP.xz / 97.0).g;', 'vec3 c = texture(uT, vU).rgb * mix(uSc, uLc, 0.66); float n = texture(uNz, vP.xz / 97.0).g;'),
]


def read(name):
    d = SRC if name.startswith('si_') or name == 'page.html' else SO.SRC
    with io.open(os.path.join(d, name if '.' in name else name + '.js'), 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def used(src):
    """使う絵の名前だけを拾う（描く時間と、画像の場所を減らす）"""
    names = set(re.findall(r"add\('([a-z0-9]+)', *[0-9.]+, *[0-9.]+", src['up_atlas'] + src['up_atlas2']))
    word = set(re.findall(r"'([a-z0-9]+)'", ''.join(src[n] for n in SHAPES if n in src)))
    return sorted((names & word) | {'white'})


def edited(src):
    for name, a, b in EDITS:
        s = src[name]
        n = len(a.findall(s)) if hasattr(a, 'findall') else s.count(a)
        if n != 1: sys.exit('%s.js の置きかえる文が %d か所あります: %s' % (name, n, (a.pattern if hasattr(a, 'pattern') else a)[:80]))
        src[name] = a.sub(lambda m: b, s) if hasattr(a, 'sub') else s.replace(a, b)
    return src


def build(names=JS, page=None, more=None):
    """1 枚の HTML（文字列）を返す。names・page・more は、試しの組み立てで、一部だけを入れるときに使う"""
    src = edited({n: read(n) for n in names})
    if more: src.update(more); names = list(names) + [n for n in more if n not in names]
    if 'si_talk' in src and 'si_face' in src:
        need = set(('kurenai_' if w == 'k' else 'aoi_') + f for w, f in re.findall(r"(?<![\w.])([ka])\('(\w+)'", src['si_talk']))
        lack = sorted(n for n in need if '  %s: ' % n not in src['si_face'])
        if lack: sys.exit('会話の顔が足りません。make_shiro_faces.py を先に: ' + ', '.join(lack))
    src['up_atlas'] = 'window.UP = window.UP || {}; UP.USE = {%s};\n' % ', '.join("'%s': 1" % k for k in used(src)) + src['up_atlas']
    src['up_atlas2'] += '\nUP.USE = null;\n'
    src['so_land'] += '\nUP.LAND.splice(2);      // 糸車の番の荷物と、天文館公園の糸まきは、第2話だけの物\n'
    if 'si_heishi' in src: src['si_heishi'] = SO.heishi() + src['si_heishi']
    js = '\n'.join(src[n] for n in names)
    if '</script' in js.lower(): sys.exit('JS の中に </script があります')
    glb = ['<script type="application/octet-stream" id="glb-%s">%s</script>' % (n, base64.b64encode(SO.model(n)).decode('ascii')) for n in ('kurenai', 'aoi')]
    html = page or read('page.html')
    for mark, s in (('<!--GLB-->', '\n'.join(glb)), ('<!--JS-->', '<script>\n' + js + '\n</script>')):
        if html.count(mark) != 1: sys.exit('置きかえる印が 1 つではありません: ' + mark)
        html = html.replace(mark, s)
    return html


def main():
    dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'sunset_ride.html')
    import page_data; out = page_data.slim_page(build()).encode('utf-8')      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    if len(out) > LIMIT: sys.exit('sunset_ride.html が %d MB をこえました' % (LIMIT >> 20))
    if len(out) < 8 << 20: sys.exit('sunset_ride.html が小さすぎます（モデルが入っていない）')
    if b'\r' in out: sys.exit('CR が入っています')
    with open(dst, 'wb') as f: f.write(out)
    print('wrote', dst, len(out) // 1024, 'KB')


if __name__ == '__main__':
    main()
