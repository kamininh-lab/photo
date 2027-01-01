// 絵を描く道具。紙（e.png）の部品、字（g.png）、窓。すべて、小さい画面の点に そろえて置く
(function (G) {
  'use strict'; var nai = {};
  var T = G.EFUDA, D = G.document, E = T.E = {}, im = {}, S, GL, iro = {}, g = null;
  E.load = function () {
    var n = Object.keys(T.EZU), k = 0; S = T.EHYO.S; GL = T.EHYO.G; return Promise.all(n.map(function (q) { return new Promise(function (ok, ng) { var i = new Image(); i.onload = function () { im[q] = i; E.susumi = ++k / n.length; ok(); }; i.onerror = function () { ng(new Error('絵が読めない ' + q)); }; i.src = T.EZU[q]; }); }));
  };
  E.ctx = function (c) { g = c; g.imageSmoothingEnabled = false; }; E.im = im; E.hyo = function (n) { return S[n]; };
  /** 部品を置く。o = { f 左右を返す, a こさ, s 大きさ, c 色（形だけ使って、この色でぬる）, sx 横のつぶれ（札がかえる時。まん中が軸） } */
  E.s = function (n, x, y, o) {
    var q = S[n]; if (!q) { if (!nai[n]) { nai[n] = 1; G.console.error('部品が無い ' + n); } return; } var f = o && o.f, a = o && o.a !== undefined ? o.a : 1, s = o && o.s || 1, src = o && o.c ? some('e', o.c) : im.e; if (a <= 0 || !q[2]) return; if (a < 1) g.globalAlpha = a;
    if (o && o.sx !== undefined) { var wx = Math.max(1, Math.round(q[2] * o.sx * s)), hx = Math.round(q[3] * s); g.drawImage(src, q[0], q[1], q[2], q[3], Math.round(x - wx / 2), Math.round(y - q[5] * s), wx, hx); } else if (f) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(-1, 1); g.drawImage(src, q[0], q[1], q[2], q[3], Math.round(-q[4] * s), Math.round(-q[5] * s), Math.round(q[2] * s), Math.round(q[3] * s)); g.restore(); } else g.drawImage(src, q[0], q[1], q[2], q[3], Math.round(x - q[4] * s), Math.round(y - q[5] * s), Math.round(q[2] * s), Math.round(q[3] * s)); if (a < 1) g.globalAlpha = 1;
  };
  function some(p, c) { var k = p + c; if (iro[k]) return iro[k]; var v = D.createElement('canvas'); v.width = im[p].width; v.height = im[p].height; var q = v.getContext('2d'); q.drawImage(im[p], 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, v.width, v.height); return iro[k] = v; }
  E.nagasa = function (s, z) { var t = GL[z || 16], n = 0, i; for (i = 0; i < s.length; i++) n += (t[s[i]] || [0, 0, 0, 0, 0, 0, z || 16])[6]; return n; };
  /** 字。o = { z 12 か 16, c 色, h ふちの色, k 寄せ（0 左 .5 中 1 右）, n 何文字まで, a こさ } */
  E.t = function (s, x, y, o) {
    o = o || {}; s = String(s); var z = o.z || 16, t = GL[z], i, q, X; x = Math.round(x - (o.k ? E.nagasa(s, z) * o.k : 0)); y = Math.round(y); if (o.a !== undefined) g.globalAlpha = o.a;
    function one(c, dx, dy) { var v = some('g', c); X = x; for (i = 0; i < s.length && (o.n === undefined || i < o.n); i++) { q = t[s[i]]; if (!q) { if (!E.nai) E.nai = ''; if (E.nai.indexOf(s[i]) < 0) E.nai += s[i]; X += z; continue; } if (q[2]) g.drawImage(v, q[0], q[1], q[2], q[3], X + q[4] + dx, y + q[5] + dy, q[2], q[3]); X += q[6]; } }
    if (o.h) { one(o.h, 1, 0); one(o.h, -1, 0); one(o.h, 0, 1); one(o.h, 0, -1); one(o.h, 1, 1); } one(o.c || '#3a2418', 0, 0); g.globalAlpha = 1;
  };
  /** 折りかえし。空白（ことばの切れめ）で折る。入らなければ、字で折る */
  E.oru = function (s, w, z) { var L = [], l = ''; s.split(/(?<= )|(?<=　)|(?<=。)|(?<=、)/).forEach(function (p) { if (l && E.nagasa((l + p).trimEnd(), z) > w) { L.push(l.trimEnd()); l = ''; } while (E.nagasa(p.trimEnd(), z) > w) { var n = 1; while (E.nagasa(p.slice(0, n + 1), z) <= w) n++; L.push(p.slice(0, n)); p = p.slice(n); } l += p; }); if (l.trim()) L.push(l.trimEnd()); return L; };
  /** 9 つに分けて のばす窓 */
  E.mado = function (n, x, y, w, h, a) { var q = S['mado_' + n], b = 8, m = 16, X = [0, b, w - b], Y = [0, b, h - b], W = [b, w - 2 * b, b], H = [b, h - 2 * b, b], U = [0, b, 24], i, j; x = Math.round(x); y = Math.round(y); if (a !== undefined) g.globalAlpha = a; for (j = 0; j < 3; j++) for (i = 0; i < 3; i++) g.drawImage(im.e, q[0] + U[i], q[1] + U[j], i === 1 ? m : b, j === 1 ? m : b, x + X[i], y + Y[j], W[i], H[j]); g.globalAlpha = 1; };
  E.r = function (x, y, w, h, c, a) { if (a !== undefined) g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); g.globalAlpha = 1; };
})(window);
