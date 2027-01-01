// 遊びの流れ：題 → 番をえらぶ → （話）→ 勝負 → 結果 → … → 結び。枠組みは stages/kura/app.js を土台にした
(function (G) {
  'use strict';
  var T = G.EFUDA, E = T.E, g, N, W = 640, H = 360, NB = 5, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], MU = ['ue', 'migi', 'sita', 'hidari'], SIRO = '#f6ecdc', SUMI = '#3a2418', USU = '#8a6a50', K = '#0d0a22', KIN = '#ffce48', jikan = 0;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; } function ya(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); } function ran(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  // ================= 覚え書き: "1|結びを見た|見た話|星の印（5）|つづけて負けた回数（5）" =================
  var sav = { mita: 0, han: 0, h: [], m: [] }; function yomidasi() { var a = T.yomu('makura').split('|'), i, ok = a[0] === '1'; sav = { mita: ok ? +a[1] || 0 : 0, han: ok ? +a[2] || 0 : 0, h: (a[3] || '').split(','), m: (a[4] || '').split(',') }; for (i = 0; i < NB; i++) { sav.h[i] = ok ? (+sav.h[i] || 0) & 7 : 0; sav.m[i] = ok ? +sav.m[i] || 0 : 0; } }
  function kaku() { T.kaku('makura', ['1', sav.mita, sav.han, sav.h.slice(0, NB).join(','), sav.m.slice(0, NB).join(',')].join('|')); }
  function hosi() { return sav.h.reduce(function (a, v) { return a + (v & 1) + (v >> 1 & 1) + (v >> 2 & 1); }, 0); } function aiteru(i) { return G.EFUDA_ZEN || i === 0 || !!(sav.h[i - 1] & 1) || !!sav.mita; } function kekka() { return { rank: T.hyouka(hosi()), hosi: hosi() }; }

  // ================= 幕（えんじの布） =================
  var maku = null; function iku(f, yami) { if (maku && !maku.hiraku) return; maku = { t: 0, f: f, yami: yami }; if (!yami) T.oto('maku'); }
  function makuKaku(dt) {
    if (!maku) return; maku.t += dt; var d = maku.yami ? .8 : .34, p = maku.t / d, y, i; if (!maku.hiraku && p >= 1) { maku.f(); maku.hiraku = 1; maku.t = 0; p = 0; } else if (maku.hiraku && p >= 1) { maku = null; return; } p = maku.hiraku ? 1 - p : p;
    if (maku.yami) { E.r(0, 0, W, H, '#07061a', ya(p)); return; } y = Math.round(ya(p) * (H + 14)) - 14; for (i = 0; i < W; i += 24) { var z = Math.round(2 * Math.sin(i * .09 + jikan * 9)); E.r(i, 0, 24, y + z, '#641e3c'); E.r(i, 0, 7, y + z, '#842c44'); E.r(i + 7, 0, 2, y + z, '#a4444c'); E.r(i + 20, 0, 4, y + z, '#441430'); E.r(i, y + z, 24, 3, '#e8b068'); E.r(i, y + z + 3, 24, 4, '#842c44'); E.r(i, y + z + 7, 24, 1, K); for (var j = 3; j < 24; j += 6) E.r(i + j, y + z + 8, 2, 5, '#e8b068'); }
  }

  // ================= 押す物 =================
  var B = { mae: [], ima: [], aku: null, mado: null, narabi: 0, px: 0, py: 0 }, M0;
  /** 押せる札。押されたら true */
  function osu(id, x, y, w, h, ji, o) {
    o = o || {}; x = Math.round(x); y = Math.round(y); var r = { id: id, x: x, y: y, w: w, h: h }, in_ = M0.x >= x && M0.x < x + w && M0.y >= y && M0.y < y + h, ok = !maku && !o.dame, on, f = false; if (!o.dame) B.ima.push(r);
    if (ok && M0.osu && in_) B.aku = id; if (ok && M0.hanasu && in_ && B.aku === id) f = true; if (ok && o.key && M0.k[o.key]) f = true; if (ok && B.narabi && B.mado === id && M0.k.kettei) f = true; on = ok && (B.aku === id && in_ && M0.ima || B.narabi && B.mado === id && !N.yubi || o.on);
    if (!o.nasi) { E.mado(on ? 'osu2' : 'osu', x, y, w, h, o.dame ? .45 : 1); var c = on ? '#fff6e8' : SUMI, z = o.z || (h >= 26 && !o.ic ? 16 : 12), n = ji ? E.nagasa(ji, z) : 0, iw = o.ic ? 13 : 0, sx = x + (w - n - iw - (n && iw ? 4 : 0)) / 2, a = o.dame ? .5 : 1; if (o.ic) E.s((on ? 'iw_' : 'ic_') + o.ic, sx + 6, y + h / 2 - 1, { a: a }); if (ji) E.t(ji, sx + iw + (iw ? 4 : 0), y + (h - z) / 2 - 2 + (z === 12 ? 1 : 0), { z: z, c: c, a: a }); }
    if (f && !o.sizuka) T.oto('botan'); return f;
  }
  function erabi() {      // 十字キーで、札から札へ。えらんでいた物が消えたら、いちばん近い物へ
    if (!B.narabi || maku) return; var L = B.mae, c = null, i, d, q, s, b = null, bs = 1e9; for (i = 0; i < L.length; i++) if (L[i].id === B.mado) c = L[i];
    if (!c) { if (!L.length) { B.mado = null; return; } b = L.filter(function (r) { return r.id === B.hajime; })[0]; B.hajime = null; if (!b) L.forEach(function (r) { s = Math.abs(r.x + r.w / 2 - B.px) + Math.abs(r.y + r.h / 2 - B.py); if (s < bs) { bs = s; b = r; } }); B.mado = b.id; return; } B.px = c.x + c.w / 2; B.py = c.y + c.h / 2;
    for (d = 0; d < 4; d++) if (M0.k[MU[d]]) { b = null; bs = 1e9; for (i = 0; i < L.length; i++) { q = L[i]; if (q === c) continue; var dx = q.x + q.w / 2 - B.px, dy = q.y + q.h / 2 - B.py, a = dx * DX[d] + dy * DY[d], y = Math.abs(dx * DY[d]) + Math.abs(dy * DX[d]); if (a < 6) continue; s = a + y * 2.4; if (s < bs) { bs = s; b = q; } } if (b) { B.mado = b.id; T.oto('erabu', b.y / 60 | 0); } }
    if (M0.m && !N.yubi) for (i = 0; i < L.length; i++) { q = L[i]; if (M0.x >= q.x && M0.x < q.x + q.w && M0.y >= q.y && M0.y < q.y + q.h) B.mado = q.id; }
  }

  // ================= 背景 =================
  function yokoni(im, x, sy, h, y) { var w = im.width; g.drawImage(im, 0, sy, w, h, x, y, w, h); if (x > 0) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(im, 0, sy, x, h, 0, y, x, h); g.restore(); g.save(); g.translate(x + w, 0); g.scale(-1, 1); g.drawImage(im, w - x, sy, x, h, -x, y, x, h); g.restore(); } }
  /** 部屋。返り：床の奥のはしの y */
  function haikei(ba) {
    var im = E.im[ba + (T.tate ? '_t' : '_y')], x = Math.round((W - im.width) / 2), top = T.tate ? Math.round((H - 880) * .75) : Math.round((H - 360) * .55), y = top + (T.tate ? 560 : 232), lx, ly, yo = ba === 'yoru', i; E.r(0, 0, W, H, yo ? '#131a3a' : '#3a2026');
    if (top > 0) yokoni(im, x, 24 - 0, Math.min(24, top), 0); yokoni(im, x, 0, im.height, top); if (top > 0) for (i = top - 17; i > -17; i -= 17) yokoni(im, x, 34, 17, i); i = top + im.height; if (i < H) yokoni(im, x, im.height - (H - i), H - i, i);
    lx = W / 2 + (T.tate ? 66 : 96); ly = T.tate ? y - 330 : Math.max(0, top - 6); E.s('o_ranpu', lx, ly, yo ? { a: .55 } : 0); if (!yo) { g.globalCompositeOperation = 'lighter'; E.s('hikari64', lx, ly + 46, { c: '#7a4a1c', s: 2.2 + .04 * Math.sin(jikan * 3) }); E.s('hikari64', lx, ly + 46, { c: '#8a5c28', a: .8 }); g.globalCompositeOperation = 'source-over'; }
    for (i = 0; i < 14; i++) { var px = W / 2 + (T.tate ? -40 : -56) + (ran(i) - .5) * (T.tate ? 176 : 190), py = y - (T.tate ? 158 : 94) + ran(i + 50) * 24, s = Math.sin(jikan * (1 + ran(i + 9) * 2) + i); if (s > .5) E.r(px, py, 3, 1, '#ffd0c0', (s - .4) * (py > y - 92 || T.tate ? 1 : 0)); } return y;
  }
  /** 札をならべる布。画面の高さに合わせて、まん中を ぬく／くりかえす */
  function nuno() { var im = E.im['nuno' + (T.tate ? '_t' : '_y')], x = Math.round((W - im.width) / 2), h = im.height, a = T.tate ? 300 : 180, b, y; if (H <= h) { b = H - a; yokoni(im, x, 0, a, 0); yokoni(im, x, h - b, b, a); } else { b = h - a; yokoni(im, x, 0, a, 0); for (y = a; y < H - b; y += 48) yokoni(im, x, a, 48, y); yokoni(im, x, a, b, H - b); } }
  function hokori() { for (var i = 0; i < 16; i++) { var x = (ran(i) * W + jikan * (3 + 4 * ran(i + 20)) + 10 * Math.sin(jikan * .5 + i)) % W, y = (ran(i + 40) * H + jikan * 2.4) % H; E.r(x, y, 1, 1, '#ffe8b0', .25 + .25 * Math.sin(jikan + i * 2)); } }
  function kage(x, y, w, a) { g.globalAlpha = a || .4; g.fillStyle = K; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), w, w * .3, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  /** たまりん。p = 姿の名（コマは 時計で回す） */
  function tama(p, x, y) { var n = { front: 4, left: 4, right: 4, back: 4, cheer: 2, damage: 2, heal: 2, walk: 3 }[p], k, hz = p === 'cheer' ? 5 : p === 'damage' ? 7 : 3; kage(x, y, 15); if (p === 'nemu') { E.s('T_nemu0', x, y + (Math.sin(jikan * 1.6) > 0 ? 1 : 0)); for (k = 0; k < 2; k++) { var u = (jikan * .4 + k * .5) % 1; E.s('zz', x + 24 + u * 10, y - 50 - u * 20, { a: Math.sin(u * Math.PI) }); } return; } if (p === 'front' && jikan % 3.7 > 3.58) { E.s('T_mabata', x, y); return; } E.s('T_' + p + (jikan * hz | 0) % n, x, y - (p === 'cheer' ? Math.abs(Math.sin(jikan * 8)) * 4 : 0)); }

  // ================= 題 =================
  var J = {}, ima = 'daimei', tt = 0; function kae(n, a) { ima = n; tt = 0; B.mado = null; B.aku = null; B.hajime = a && a.mado || null; if (J[n].hajime) J[n].hajime(a || {}); T.ima = n; }
  J.daimei = {
    hajime: function () { T.kyoku('daimei', 1); },
    koma: function () {
      var n = sav.h.filter(function (v) { return v & 1; }).length, y = haikei('heya'), cx = W / 2, f = y + (T.tate ? 88 : 26), t = jikan, b = T.tate ? 76 : 120; hokori(); dai(cx, f, 1); kage(cx - b - (T.tate ? 46 : 54), f, 13); E.s('A_' + ((t + 2) % 7 > 6.4 ? 'idle1' : 'idle0'), cx - b - (T.tate ? 46 : 54), f); kage(cx - b, f + 6, 13); E.s('K_' + (t % 6 > 5.4 ? 'idle1' : 'idle0'), cx - b, f + 6); tama('front', cx + b + 6, f + 4);
      var ly = T.tate ? Math.max(24, y - 400) : Math.round((H - 360) / 3) + 30 + (1 - ya(tt * 1.6)) * -30; E.s(T.tate ? 'daijiT' : 'daiji', cx, ly, { a: cl(tt * 2, 0, 1) }); if (tt < .3) return;
      var w = 168, x = cx - w / 2, by = T.tate ? Math.min(H - 130, f + 40) : Math.min(H - 84, f + 18);
      if (osu('hajime', x, by, w, 32, n ? 'つづきから' : 'はじめる')) { if (!(sav.han & 1)) iku(hairu(0)); else iku(function () { kae('erabu'); }); }
      if (T.oya) { if (osu('toji', cx + 3, by + 40, 81, 26, '地図へ', { z: 12 })) T.post('quit'); } if (osu('oto', cx - 84 + (T.oya ? 0 : 43), by + 40, 81, 26, T.A.mute ? '音 なし' : '音 あり', { ic: 'oto', key: 'oto' })) T.otoKae();
    }
  };
  function dai(x, y, huda) { E.s('dai', x, y - 24); if (huda) for (var i = 0; i < 9; i++) E.s('hs' + i % 8, x - 56 + i % 5 * 27 + (i > 4 ? 12 : 0), y - 29 + (i / 5 | 0) * 10); }

  // ================= 番をえらぶ =================
  J.erabu = {
    hajime: function (a) { T.kyoku('daimei', 0); if (a.honki !== undefined) J.erabu.honki = a.honki; if (!B.hajime) { for (var i = 0; i < NB; i++) if (!(sav.h[i] & 1)) break; B.hajime = 'm' + (i < NB ? i : 0); } },
    koma: function () {
      var i, t = T.tate, hk = J.erabu.honki && sav.mita, cw = 104, ch = 128, x0 = t ? W / 2 - 156 : W / 2 - 260, y0 = t ? Math.round(H * .5 - 190) : Math.round(H / 2 - 84), fo = null, E0 = [0, 4, 0, 0, 7]; haikei('heya'); E.r(0, 0, W, H, K, .6); E.t(hk ? 'ほんきの たまりんと 勝負' : 'どの 勝負に する？', W / 2, y0 - 46, { k: .5, c: hk ? '#ff9a84' : SIRO, h: K });
      for (i = 0; i < NB; i++) {
        var x = x0 + (t ? (i < 3 ? i : i - 2.5) * cw : i * cw), y = y0 + (t && i > 2 ? ch + 12 : 0), ok = aiteru(i), su = sav.h[i], on, k; if (osu('m' + i, x + 4, y, cw - 8, ch, '', { nasi: 1, dame: !ok })) iku(hairu(i, hk)); on = B.mado === 'm' + i && ok; if (on) { fo = i; E.r(x + 1, y - 3, cw - 2, ch + 6, hk ? '#ff7a64' : KIN); } E.mado('kami', x + 4, y, cw - 8, ch, ok ? (on ? 1 : .92) : .28);
        E.t((i + 1) + ' 番', x + cw / 2, y + 6, { z: 12, k: .5, a: ok ? 1 : .5 }); k = y + 54 - (on ? Math.abs(Math.sin(jikan * 5)) * 3 : 0); if (!ok) E.s('ura', x + cw / 2, k, { a: .4 }); else { E.s('ura', x + cw / 2 - 12, k + 2); E.s(i === 4 && sav.mita ? 'hk' : i === 3 ? 'r0' : 'h' + [0, 4, 2, 0, 7][i], x + cw / 2 + 9, k); } if (ok) for (k = 0; k < 3; k++) E.s('hosi' + (su >> k & 1), x + cw / 2 + (k - 1) * 27, y + 104);
      }
      var by = t ? y0 + 2 * ch + 24 : y0 + ch + 10; E.t(fo === null ? '' : T.SEN[fo].na + '。' + T.SEN[fo].setu, W / 2, y0 - 22, { k: .5, z: 12, c: '#ffe890', h: K }); E.s('hosis1', W / 2 - 24, by + 8); E.t(hosi() + ' / 15', W / 2 - 14, by + 2, { z: 12, c: SIRO, h: K });
      var L = [['modoru', '題へ', 'hidari']], w = t ? 120 : 132; if (sav.mita) L.push(['honki', hk ? 'ほんき：する' : 'ほんき：しない'], ['musubi', '結びを 見る']); by += 24; L.forEach(function (e, j) { var X = W / 2 + (j - L.length / 2) * (w + 6) + 3; if (osu(e[0], X, by, w, 30, e[1], { ic: e[2], z: 12, key: e[0] === 'modoru' ? 'modoru' : 0 }) || j === 0 && M0.k.yasumi && !maku) { if (j === 0) iku(function () { kae('daimei'); }); else if (j === 1) J.erabu.honki = !J.erabu.honki; else iku(musubi, 1); } });
      if (sav.mita && hk) E.t('しらんぷりが じょうず。記憶は、ほぼ かんぺき。', W / 2, by + 38, { z: 12, k: .5, c: '#ffb8a0', h: K });
    }
  };
  function hairu(i, honki) { return function () { if (!honki && !(sav.han >> i & 1)) kae('hanasi', { no: i, ato: function () { kae('dai', { i: i }); } }); else kae('dai', { i: i, honki: honki }); }; }
  function musubi() { kae('hanasi', { no: 5, yami: 1, ato: function () { kae('hanasi', { no: 6, yami: 1, ato: function () { kae('owari'); } }); } }); }

  // ================= 話 =================
  var h; J.hanasi = {
    hajime: function (a) { var S = T.HANASI[a.no]; h = { S: S, no: a.no, ato: a.ato, yami: a.yami, i: -1, t: 0, n: 0, k: hito(S.k), a: hito(S.a), c: [0, 0], ct: [0, 0], huda: S.huda, raku: -1, dai: 0 }; h.ta = hito(S.t); T.kyoku(S.uta || 'hanasi', 0); tugi(); function hito(q) { return q ? { p: q[0], x: q[1], d: q[2], ax: q[1] } : null; } },
    koma: function (dt) {
      var S = h.S, l = h.S.L[h.i], t = T.tate, cx = W / 2, z = t ? 0.74 : 1, f, o = h.ta, wue = S.ba === 'yoru', i; h.t += dt;
      o.ax += cl(o.x - o.ax, -36 * dt, 36 * dt); var tx = cx + o.ax * z, yure = h.yume ? Math.round(Math.sin(jikan * 7) * .8) : 0;
      if (S.ba === 'nuno') { nuno(); f = t ? 104 : 88; tama(o.p, tx, f); var cy = t ? H * .42 : 176; for (i = 0; i < 2; i++) { h.ct[i] += cl(h.c[i] - h.ct[i], -4 * dt, 4 * dt); var q = h.ct[i], sx = Math.abs(Math.cos(q * Math.PI)), X = cx + (i ? 44 : -44), mt = l && l[0] === '?' && l[1] === i; if (h.i >= 1 || h.t > .6) { E.r(X - 23, cy - 24, 50, 56, K, .35); if (mt) E.r(X - 27, cy - 31 - 0, 54, 62, KIN, .5 + .4 * Math.sin(jikan * 5)); E.s(q > .5 ? ['hk', 'ha'][i] : 'ura', X, cy - Math.sin(q * Math.PI) * 12, { sx: sx }); } if (mt) { B.narabi = 1; if (!maku && osu('q' + i, X - 32, cy - 36, 64, 72, '', { nasi: 1, sizuka: 1 }) && !h.c[i]) { h.c[i] = 1; T.oto('mekuru'); tugi(); l = S.L[h.i]; } else { if (!N.yubi || 1) E.s('yubi', X + 8, cy + 14 + Math.sin(jikan * 5) * 2); E.t('札を めくる', cx, cy + 44, { z: 12, k: .5, c: SIRO, h: K }); } } } if (h.c[1] && h.ct[1] > .9) { g.globalCompositeOperation = 'lighter'; E.s('hikari64', cx, cy, { c: '#6a4820', s: 1.8 }); g.globalCompositeOperation = 'source-over'; } }
      else if (S.ba === 'yoru') {
        var y = haikei('yoru'), fa = y + (t ? 74 : 78), fk = y + (t ? 142 : 92), ak = t ? -76 : -176, kx = cx + (t ? -42 : -10), iki = Math.sin(jikan * (h.yume ? 5 : 1.5)) > .3 ? 1 : 0; E.s('huton_a', cx + ak, fa, { f: 1 }); E.s('huton_k', kx + yure, fk - (h.yume ? iki : 0), { f: 1 }); if (h.fuda === 2) { g.globalCompositeOperation = 'lighter'; E.s('hikari32', kx + 56, fk - 2, { c: '#5a4030' }); g.globalCompositeOperation = 'source-over'; E.s('hks', kx + 58, fk + 1); } if (o.p === 'korogaru') { i = Math.abs(o.x - o.ax) > 1 ? 'walk' : 'left'; kage(tx, fk + 2, 15); E.s(i === 'walk' ? 'T_walk' + (jikan * 7 | 0) % 3 : 'T_left0', tx, fk + 2, { f: i === 'walk' }); } else tama(o.p, tx, fk + 2); if (h.fuda === 1 || h.fuda === 2 && o.ax > o.x + 2) E.s('hks', tx - 18, fk - 8); E.r(0, 0, W, H, '#0c1030', .18);
        if (h.dai) { h.dt = (h.dt || 0) + dt; E.s(t ? 'daijiT' : 'daiji', cx, t ? y - 420 : 40, { a: cl((h.dt - .8) * .7, 0, 1) }); }
      } else {
        f = haikei('heya') + (t ? 84 : 26); hokori(); [['A', h.a, 0], ['K', h.k, 5]].forEach(function (e) { var q = e[1], p = q.p; q.ax += cl(q.x - q.ax, -60 * dt, 60 * dt); if (p === 'idle0' && (jikan + e[2]) % 5 > 4.6) p = 'idle1'; var X = cx + q.ax * (t ? .92 : 1) - (t ? 8 : 0); kage(X, f + e[2], 13); E.s(e[0] + '_' + p, X, f + e[2], { f: q.d < 0 }); }); tama(o.p, tx + (t ? 14 : 4), f + 3); dai(cx + 10, f + 8, h.huda);
        if (h.raku >= 0) { h.rt = Math.min(1, (h.rt || 0) + dt * 4); E.s('r' + h.raku, cx + 10, f - 84 + (1 - ya(h.rt)) * 30, { a: h.rt }); }
      }
      if (!l) return; var oku = M0.k.kettei || M0.k.kae || M0.hanasu && B.aku === null;
      if (l[0] === '-') { if (h.t > l[1] && !maku) tugi(); } else if (l[0] !== '?') {
        var w = Math.min(W - 16, 560), zh = t ? 150 : 92, x = Math.round((W - w) / 2), wy = wue ? (t ? 24 : 10) : H - zh - 6, c = l[0], kao = l[1], kx2 = kao ? 104 : 14, L = E.oru(l[2], w - kx2 - 22, 16), s = L.join(''), all = s.length; E.mado('kami', x, wy, w, zh); if (kao) { E.r(x + 7, wy + (t ? 30 : 4), 98, t ? 86 : 84, K); E.s('kao_' + c + '_' + kao, x + 8, wy + (t ? 31 : 4)); } E.s('huda_' + c, x + kx2 + 6, wy - 8); E.t({ k: '紅', a: '蒼', t: 'たまりん' }[c], x + kx2 + 50, wy - (c === 't' ? 6 : 9), { k: .5, z: c === 't' ? 12 : 16, c: '#fff6e8' });
        var n0 = h.n, r; h.n = Math.min(all, h.n + dt * (kao ? 32 : 9)); if (kao && Math.floor(h.n / 2) > Math.floor(n0 / 2) && '　 …。、「」'.indexOf(s[h.n | 0]) < 0) T.oto('moji', { k: 3, a: -2, t: 8 }[c]); r = h.n | 0; L.forEach(function (s, j) { E.t(s, x + kx2 + 10, wy + 18 + j * 22, { n: Math.max(0, r) }); r -= s.length; }); if (h.n >= all && jikan % .8 < .5) E.s('ic_sita', x + w - 16, wy + zh - 14); if (oku && !maku) { if (h.n < all) h.n = all; else { T.oto('erabu', 1); tugi(); } }
      }
      if ((h.no < 5 || sav.mita) && !h.dai) { if (osu('tobasu', W - 72, wue ? H - 30 : 6, 66, 24, 'とばす', { key: 'yasumi', z: 12 })) saigo(); }
    }
  };
  function tugi() { var l = h.S.L[++h.i], q; h.t = 0; h.n = 0; if (!l) { saigo(); return; } q = l[3] || {}; [['k', 'k'], ['a', 'a'], ['t', 'ta']].forEach(function (c) { if (q[c[0]]) { var o = h[c[1]], v = q[c[0]]; o.p = v[0]; o.x = v[1]; o.d = v[2]; } }); if (q.oto) T.oto(q.oto); if (q.uta) T.kyoku(q.uta, 1); ['huda', 'raku', 'yume', 'fuda', 'dai'].forEach(function (n) { if (q[n] !== undefined) { h[n] = q[n]; if (n === 'raku') h.rt = 0; } }); }
  function saigo() { if (h.owatta) return; h.owatta = 1; sav.han |= 1 << h.no; kaku(); iku(h.ato, h.yami); }
  J.owari = { hajime: function () { sav.mita = 1; kaku(); T.kyoku('musubi', 1); T.post('result', { data: kekka() }); }, koma: function () {
    var y = haikei('yoru'), cx = W / 2, b, t = T.tate, ly = t ? Math.max(24, y - 420) : Math.round(H * .08); E.r(0, 0, W, H, '#0c1030', .4); E.s(t ? 'daijiT' : 'daiji', cx, ly, { a: cl(tt * 2, 0, 1) }); if (tt > .6) E.t('おわり', cx, ly + (t ? 196 : 118), { k: .5, c: SIRO, h: K }); if (tt > .9) { E.t('ほんきの たまりんと、勝負できるように なった。', cx, ly + (t ? 226 : 144), { z: 12, k: .5, c: '#ffe890', h: K }); b = osu('ok', cx - 84, t ? H * .72 : H * .66, 168, 32, T.oya ? '地図へ もどる' : '題へ もどる'); if (b) { if (T.oya) T.post('clear', { data: kekka() }); else iku(function () { kae('daimei'); }); } if (osu('mata', cx - 84, (t ? H * .72 : H * .66) + 40, 168, 28, 'もっと 勝負する', { z: 12 })) iku(function () { kae('erabu'); }); }
  } };

  // ================= 勝負 =================
  var d; T.dai = function () { return d; };
  J.dai = {
    hajime: function (a) {
      var M = new T.Sen(a.i, { honki: a.honki, nemui: a.honki ? 0 : Math.min(3, sav.m[a.i]), ran: T.ran }), i; d = { no: a.i, honki: !!a.honki, M: M, S: M.S, nemui: a.honki ? 0 : Math.min(3, sav.m[a.i]), fa: 'kubaru', q: [], ake: [], v: [], tubu: [], kati: 0, kt: 'normal', kk: 'normal', ka: 'normal', tp: 'front', moji: null, toku: [0, 0], iwa: null, shirusi: a.i === 0 || sav.m[a.i] > 0 }; for (i = 0; i < M.L.length; i++) d.v.push({ u: 0, x: 0, y: 0, a: 0, t: -(M.L[i].p * .045) - .35, z: 0 }); T.kyoku(a.i === 4 || a.honki ? 'honki' : 'asobi', 0);
      M.L.slice().sort(function (p, q) { return p.p - q.p; }).forEach(function (_, j) { if (j % 2 === 0) ato(j ? .09 : .35, function () { T.oto('kubaru'); }); }); ato(.5, function () { bn('hazimari', 1.1); T.oto('huton'); if (d.nemui) iu('たまりんは、すこし ねむそう。', 4); else iu(d.S.setu, 4); }); ato(1.1, function () { watasi(); });
    },
    koma: function (dt) { if (!d.yasumi) ugoku(dt); kakuBan(dt); kakuWaku(dt); }
  };
  function ato(s, f) { d.q.push({ t: s, f: f }); } function bn(n, t) { d.moji = { n: n, t: 0, l: t }; } function iu(s, t) { d.iwa = s; d.it = t || 3; }
  function tubu(n, x, y, l, vx, vy) { d.tubu.push({ n: n, x: x, y: y, t: 0, l: l, vx: vx || 0, vy: vy || 0 }); }
  function watasi() {      // ふたりの番
    d.fa = 'te'; d.ake = []; d.nozoku = 0; d.kk = d.ka = 'normal'; d.kt = d.nemui > 1 ? 'sleep' : 'normal'; me(); if (d.no === 0 && !d.osie) { d.osie = 1; iu('札を 二枚 めくって、おなじ絵を さがそう。', 6); } else if (d.no === 1 && !d.osie) { d.osie = 1; iu('「よく見る」は、札を えらぶ 前に 押す。', 6); } }
  /** たまりんの目。両方おぼえている組があると、つい そっちを見る。ほんきの時は、しらんぷり */
  function me() { var s = d.M.sitteru(), p; d.tp = 'front'; d.huki = null; if (d.honki || !s.length) return; p = basyo(d.M.L[s[0][0]].p); d.tp = p[0] < W / 2 - 24 ? 'left' : p[0] > W / 2 + 24 ? 'right' : 'front'; d.huki = 0; d.ht = jikan; d.kt = 'kiri'; if (!d.mita1 && d.no > 0) { d.mita1 = 1; iu('たまりんが、どこかを 見ている……。', 4); } }
  function basyo(p) { var R = T.narabi(d.M.L.length, T.tate), r = 0, q = p, t = T.tate, a = t ? 124 : 92, b = t ? H - 158 : H - 12, hh = (b - a) / R.length, py = Math.min(hh, t ? 86 : 92), px = t ? Math.min(74, (W - 16) / 5) : Math.min(68, (W - 236) / 8); while (q >= R[r]) q -= R[r++]; return [Math.round(W / 2 + (q - (R[r] - 1) / 2) * px), Math.round((a + b) / 2 + (r - (R.length - 1) / 2) * py), px, py]; }
  /** めくる（ふたり） */
  function mekuru(k) {
    var M = d.M; if (d.nozoku) { d.nozoku = 0; M.chikara[1]--; d.v[k].z = 1; d.v[k].me = 1; T.oto('chikaraA'); T.oto('mekuru', 0, .6); M.mita[k] = 1; d.ka = 'cool'; d.fa = 'mati'; ato(1.7, function () { d.v[k].z = 0; d.v[k].me = 0; T.oto('huseru', 0, .6); d.fa = 'te'; }); return; }
    var i, a = d.ake; a.push(k); d.v[k].z = 1; T.oto('mekuru'); M.miru(k); if (a.length < 2) { d.kk = 'wonder'; return; } d.fa = 'mati'; for (i = 0; i < a.length - 1; i++) if (M.onaji(a[i], k)) { (function (p) { ato(.42, function () { totta(p, k, 0); }); })(a[i]); return; }
    if (a.length === 2 && M.chikara[0] && M.nokori().length > 2) ato(.5, function () { d.fa = 'mayou'; d.kk = 'serious'; d.ka = 'puzzled'; T.oto('hazure'); iu('紅の「いきおい」で、もう 一枚 めくれる。', 9); }); else ato(.5, hazure);
  }
  function hazure() { d.fa = 'mati'; d.iwa = null; d.kk = 'wry'; d.ka = 'puzzled'; d.kt = 'wink'; T.oto('hazure'); ato(d.ake.length > 2 ? 1 : .85, huse); ato(.35, function () { d.M.kawaru(); tamaban(); }); }
  function huse() { d.ake.forEach(function (k) { if (!d.M.L[k].o) d.v[k].z = 0; }); d.ake = []; T.oto('huseru'); }
  function totta(a, b, w) {
    var M = d.M, tabe = T.TABE[M.L[a].e], f = M.toru(a, b, w), p = basyo(M.L[a].p), q = basyo(M.L[b].p), i; [a, b].forEach(function (k, j) { d.v[k].z = 1; d.v[k].tori = w + 1; d.v[k].tt = -.25 - j * .1; }); [p, q].forEach(function (c) { for (i = 0; i < 7; i++) tubu('kira', c[0], c[1], .5 + .05 * i, Math.cos(i * .9) * 60, Math.sin(i * .9) * 60); }); T.oto(w ? 'awaseT' : 'awase'); d.ake = d.ake.filter(function (k) { return !M.L[k].o; }); T.kyoku(d.no === 4 || d.honki ? 'honki' : 'asobi', Math.min(3, Math.floor((M.toku[0] + M.toku[1]) / d.S.kumi * 4)));
    if (w) { d.kt = tabe ? 'laugh' : 'joy'; d.tp = 'cheer'; d.kk = 'surprise'; d.ka = 'sad'; if (tabe && M.wasureta) { ato(.3, function () { T.oto('mogu'); iu('もぐもぐ……。たまりんは、札を ' + M.wasureta + ' 枚 わすれた。', 3.5); M.wasureta = 0; }); } else ato(.1, function () { T.oto('warau'); }); } else { d.kk = 'cheer'; d.ka = 'smile'; d.kt = 'surprise'; d.tp = 'damage'; if (M.ren > 1) iu(M.ren + ' 組 つづけて！', 2); if (f !== null) ato(.35, function () { T.oto('hueru'); iu(f ? '蒼の「よく見る」が、ひとつ ふえた。' : '紅の「いきおい」が、ひとつ ふえた。', 3); d.hikaru = [f, 1.2]; }); }
    if (d.ake.length) ato(.3, huse); ato(.75, function () { if (M.owari()) owaru(); else if (w) tamate(); else watasi(); });
  }
  // ---- たまりんの番 ----
  function tamaban() { d.fa = 'tama'; bn('tban', .8); d.tp = 'front'; d.huki = null; d.kk = d.ka = 'normal'; d.kt = d.nemui > 1 ? 'sleep' : 'normal'; ato(.75, tamate); }
  function tamate() {
    var M = d.M, a = M.ichi(), p = basyo(M.L[a.k].p); d.fa = 'tama'; d.ake = []; d.tp = p[0] < W / 2 - 24 ? 'left' : p[0] > W / 2 + 24 ? 'right' : 'front'; d.huki = d.honki ? 2 : a.siru || a.tabe ? 0 : 1; d.ht = jikan; d.kt = a.siru ? 'kiri' : a.tabe ? 'joy' : 'question'; if (a.siru && !d.honki) T.oto('odoroku');
    ato(a.siru ? .5 : .75, function () { d.huki = null; d.ake.push(a.k); d.v[a.k].z = 1; T.oto('mekuru'); M.miru(a.k); }); ato(.75, function () { var b = M.ni(a.k); d.ake.push(b); d.v[b].z = 1; T.oto('mekuru'); M.miru(b); if (M.onaji(a.k, b)) ato(.45, function () { totta(a.k, b, 1); }); else ato(.5, function () { d.kt = 'sweat'; d.tp = 'damage'; d.kk = 'grin'; d.ka = 'normal'; T.oto('hazure', 0, .8); ato(.9, huse); ato(.3, kaze); }); });
  }
  function kaze() {
    var M = d.M, P = M.L.map(function (c) { return c.p; }), s = M.sippo(); M.kawaru(); if (!s) { bn('kban', .7); ato(.45, watasi); return; } bn('kaze', 1.1); d.tp = 'cheer'; d.kt = 'laugh'; T.oto('sippo'); ato(.1, function () { var i; s.forEach(function (k, j) { d.v[k].kara = P[k]; d.v[k].kt = 0; d.v[k].yama = j ? 1 : -1; }); for (i = 0; i < 20; i++) tubu('kaze', ran(i) * W, 110 + ran(i + 30) * (H - 200), .7 + .4 * ran(i + 60), 260, 20 - 40 * ran(i + 3)); }); ato(1.5, function () { d.fa = 'te'; bn('kban', .7); }); ato(.3, watasi);
  }
  function owaru() {
    var M = d.M, w = M.toku[0] > M.toku[1], i = d.no, z = hosi(); d.fa = 'owari'; d.kati = .001; d.kata = w; d.eta = w ? 1 | (M.toku[0] - M.toku[1] >= 3 ? 2 : 0) | (d.honki ? 4 : 0) : 0; d.huki = null; if (w) { sav.h[i] |= d.eta; sav.m[i] = 0; } else if (!d.honki) sav.m[i]++; kaku(); T.oto(w ? 'kati' : 'make'); d.kk = w ? 'cheer' : 'wry'; d.ka = w ? 'cheer' : 'wry'; d.kt = w ? 'flustered' : 'laugh'; d.tp = w ? 'damage' : 'cheer'; d.iwa = null; if (sav.mita && hosi() > z) T.post('result', { data: kekka() }); B.hajime = 'tugi'; B.mado = null; if (w) for (i = 0; i < 24; i++) tubu('onpu' + i % 3, ran(i) * W, H * (.4 + .6 * ran(i + 30)), 1.2 + ran(i + 60), (ran(i + 5) - .5) * 40, -60 - 30 * ran(i + 9)); }

  function ugoku(dt) {
    var M = d.M, q; if (d.it > 0) { d.it -= dt; if (d.it <= 0) d.iwa = null; } if (d.hikaru && (d.hikaru[1] -= dt) < 0) d.hikaru = null; if (d.moji && (d.moji.t += dt) > d.moji.l) d.moji = null; d.tubu = d.tubu.filter(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t < p.l; });
    d.v.forEach(function (v) { if (v.t < 1) v.t = Math.min(1, v.t + dt * 2.6); v.u += cl(v.z - v.u, -dt / .22, dt / .22); if (v.tori && v.tt < 1) v.tt = Math.min(1, v.tt + dt * 2); if (v.kara !== undefined) { v.kt += dt / 1.05; if (v.kt >= 1) v.kara = undefined; } }); if (d.kati) { d.kati += dt; return; } if (maku) return;
    if (d.q.length) { q = d.q[0]; q.t -= dt; if (q.t <= 0) { d.q.shift(); var L = d.q; d.q = []; q.f(); d.q = d.q.concat(L); } } if (M0.k.yasumi) yasumu(); if (M0.k.oto) T.otoKae();
  }
  function yasumu() { d.yasumi = 1; d.yt = 0; B.mado = null; B.hajime = 'tuduki'; T.oto('botan'); }

  // ---- 絵 ----
  function kakuBan() {
    var M = d.M, t = T.tate, cx = W / 2, mo = d.fa === 'te' || d.fa === 'mayou', L = []; B.narabi = mo || d.yasumi || d.kati ? 1 : 0; nuno(); d.tx = cx; d.ty = t ? 110 : 78; tama(d.nemui > 1 && d.fa === 'te' && d.tp === 'front' ? 'nemu' : d.tp, cx, d.ty); if (d.huki !== null && d.huki !== undefined && (jikan - d.ht < 1.6 || d.fa === 'tama')) E.s('huki' + d.huki, cx + 20, d.ty - 46 - Math.abs(Math.sin(Math.min(1, (jikan - d.ht) * 3) * Math.PI)) * 5);
    M.L.forEach(function (c, k) {
      var v = d.v[k], p = basyo(c.p), x = p[0], y = p[1], r, f, s = 1, u; if (v.t < 1) { r = ya(v.t); if (v.t <= 0) return; x = cx + (x - cx) * r; y = d.ty - 10 + (y - d.ty + 10) * r; } if (v.kara !== undefined) { f = basyo(v.kara); r = ya(v.kt); u = Math.sin(Math.PI * v.kt); x = f[0] + (x - f[0]) * r + u * v.yama * (Math.abs(y - f[1]) > Math.abs(x - f[0]) ? 26 : 0); y = f[1] + (y - f[1]) * r + u * v.yama * 26; }
      if (v.tori) { if (v.tt >= 1) return; r = ya(Math.max(0, v.tt)); f = toku(v.tori - 1); x += (f[0] - x) * r; y += (f[1] - y) * r - Math.sin(r * Math.PI) * 30; s = 1 - .6 * r; if (v.tt < 0) y -= 3; }
      if (mo && !c.o && !v.z && !d.yasumi && osu('c' + k, x - p[2] / 2, y - p[3] / 2, Math.floor(p[2]) - 1, Math.floor(p[3]) - 1, '', { nasi: 1, sizuka: 1 })) L.push(k); u = mo && B.mado === 'c' + k && !N.yubi && !v.z || B.aku === 'c' + k && M0.ima; huda(k, x, y, s, v, u); });
    L = L.slice(0, 1); if (L.length && !maku && !d.q.length) { if (d.fa === 'mayou') { d.M.chikara[0]--; d.iwa = null; T.oto('chikaraK'); d.kk = 'cheer'; d.hikaru = [0, .6]; } mekuru(L[0]); }
    d.tubu.forEach(function (p) { var u = p.t / p.l; if (p.n === 'kaze') E.r(p.x, p.y, 26, 2, '#dff4d8', .6 * Math.sin(u * Math.PI)); else if (p.n === 'kira') E.s('kira' + Math.min(4, u * 5 | 0), p.x, p.y, { c: '#fff0a0' }); else E.s(p.n, p.x, p.y, { a: u > .7 ? (1 - u) / .3 : 1 }); }); hokori();
  }
  function huda(k, x, y, s, v, on) {
    var c = d.M.L[k], a = v.u * Math.PI, sx = Math.max(.04, Math.abs(Math.cos(a))), up = Math.sin(a) * 9 + (on ? 3 : 0); E.r(x - 22 * sx * s, y - 24 * s + 2, 48 * sx * s, 54 * s, K, .32); if (on) E.r(x - 26, y - 30 - up, 52, 60, d.nozoku ? '#8ce0ff' : KIN); if (v.me) E.r(x - 26, y - 30 - up, 52, 60, '#6ad0ff', .6 + .3 * Math.sin(jikan * 8)); E.s(v.u > .5 ? (c.r ? 'r' : 'h') + c.e : 'ura', x, y - up, { sx: sx, s: s }); if (v.u < .05 && d.shirusi && d.M.mita[k]) E.s('ore', x, y - up); if (on && !N.yubi) E.s('yubi', x + 10, y + 10 - up + Math.sin(jikan * 5) * 2);
  }
  function toku(w) { return T.tate ? (w ? [150, 60] : [298, H - 110]) : w ? [W - 54, 122] : [54, H - 50]; }
  function kakuWaku() {
    var M = d.M, t = T.tate, te = d.fa === 'te' && !d.ake.length, x, y, n, L, by; function fuda(c, n, x, y, on) { E.mado('ban', x - 2, y - 2, 100, 88); E.s('kao_' + c + '_' + n, x, y); if (on) { g.strokeStyle = { k: '#ff8a78', a: '#6ad0ff', t: '#7ce08c' }[c]; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, 98, 86); } }
    function ten(x, y, w, z, na, n) { E.mado('ban', x, y, w, z); E.t(na, x + 10, y + 7, { z: 12, c: '#a2b2d0' }); E.t(n, x + w - 24, y + 5, { k: 1, c: KIN }); E.t('組', x + w - 20, y + 8, { z: 12, c: '#a2b2d0' }); for (var i = 0; i < n; i++) E.s('hs' + (i * 2 + 1) % 8, x + 15 + i % 6 * 14, y + 30 + (i / 6 | 0) * 10); }
    var on = d.fa === 'te' || d.fa === 'mayou' || d.fa === 'mati', ti = d.S.chikara[0] + d.S.chikara[1] > 0, fk = on && !(d.ake.length & 1), fa = on && d.ake.length & 1;
    function chikara(x, y, w, z) { [['いきおい', 0], ['よく見る', 1]].forEach(function (e, i) { var X = x[i], Y = y[i], m = M.chikara[i], h1 = d.hikaru && d.hikaru[0] === i, ok = i ? te && m > 0 : 0; if (!ti) return; if (i) { if (osu('tikara1', X, Y, w, z, d.nozoku ? 'やめる' : e[0], { dame: !ok && !d.nozoku, on: d.nozoku, key: 'hint', z: 12 })) { d.nozoku = d.nozoku ? 0 : 1; if (d.nozoku) iu('のぞく 札を 一枚 えらぶ。たまりんには 見えない。', 6); else d.iwa = null; } } else { E.mado(d.fa === 'mayou' && jikan % .6 < .4 ? 'osu2' : 'kami', X, Y, w, z, m ? 1 : .45); E.t(e[0], X + w / 2, Y + (z - 12) / 2 - 1, { z: 12, k: .5, a: m ? 1 : .5, c: d.fa === 'mayou' && jikan % .6 < .4 ? '#fff6e8' : SUMI }); } for (var j = 0; j < 2; j++) E.s('hosis' + (j < m ? 1 : 0), X + w - 22 + j * 13, Y - 1, h1 ? { s: 1.5 } : 0); }); }
    if (!t) { y = Math.round((H - 360) / 2); fuda('k', d.kk, 6, y + 6, fk); fuda('a', d.ka, 6, y + 134, fa); chikara([4, 4], [y + 96, y + 224], 100, 28); ten(4, y + 264, 100, 56, 'ふたり', M.toku[0]); x = W - 104; fuda('t', d.kt, x + 2, y + 6, d.fa === 'tama'); ten(x, y + 96, 100, 56, 'たまりん', M.toku[1]); E.mado('ban', x, y + 160, 100, 92); E.t((d.no + 1) + ' 番', x + 10, y + 167, { z: 12, c: KIN }); if (d.honki) E.t('ほんき', x + 90, y + 167, { z: 12, k: 1, c: '#ff8a78' }); var nL = E.oru(d.S.na, 84, 12); nL.concat(E.oru(d.S.setu, 84, 12)).slice(0, 5).forEach(function (s, i) { E.t(s, x + 10, y + 182 + i * 13, { z: 12, c: i >= nL.length ? '#a2b2d0' : SIRO }); }); by = y + 262; L = [[x, by, 100, 30], [x, by + 36, 100, 30]]; }
    else { fuda('t', d.kt, 8, 8, d.fa === 'tama'); ten(W - 112, 6, 106, 56, 'たまりん', M.toku[1]); E.t((d.no + 1) + ' 番　' + (d.honki ? 'ほんき' : d.S.na), W - 8, 70, { z: 12, k: 1, c: d.honki ? '#ff9a84' : SIRO, h: K }); y = H - 146; fuda('k', d.kk, 8, y, fk); fuda('a', d.ka, 110, y, fa); chikara([6, 108], [y + 92, y + 92], 100, 46); ten(214, y - 2, 180, 56, 'ふたり', M.toku[0]); L = [[214, y + 92, 87, 46], [307, y + 92, 87, 46]]; }
    if (osu('oto', L[0][0], L[0][1], L[0][2], L[0][3], T.A.mute ? '音 なし' : '音 あり', { ic: 'oto', dame: d.yasumi || d.kati, key: 0 })) T.otoKae(); if (osu('yasu', L[1][0], L[1][1], L[1][2], L[1][3], '休む', { ic: 'pause', dame: d.yasumi || d.kati })) yasumu();
    if (d.fa === 'mayou' && !d.yasumi) { x = t ? 214 : 4; y = t ? H - 88 : Math.round((H - 360) / 2) + 324; if (osu('yameru', x, y, t ? 180 : 100, t ? 30 : 30, 'めくらない', { z: 12, key: 'modoru' })) hazure(); }
    if (d.iwa && !d.yasumi && !d.kati) { n = E.oru(d.iwa, t ? 330 : W / 2 - 172, 12); var w = Math.max.apply(null, n.map(function (s) { return E.nagasa(s, 12); })) + 28, z = 12 + n.length * 14; x = Math.round(W / 2 - w / 2); y = t ? H - 152 - z : 2; if (!t) { x = W / 2 + 34; y = Math.max(2, 32 - z / 2); } E.mado('kami', x, y, w, z); n.forEach(function (s, i) { E.t(s, x + w / 2, y + 5 + i * 14, { z: 12, k: .5 }); }); }
    if (d.moji) { var m = d.moji, u = Math.min(1, m.t * 7), v = m.l - m.t < .18 ? (m.l - m.t) / .18 : 1; E.s('w_' + m.n, W / 2 + (1 - ya(u)) * -50, H * (t ? .44 : .5), { a: u * v }); }
    if (d.yasumi) yasumi(); if (d.kati > 1.2) owatta(); else if (d.kati > .2) E.s(d.kata ? 'w_kati' : 'w_make', W / 2, H * .42, { a: ya((d.kati - .2) * 4) });
  }
  function yasumi() {
    E.r(0, 0, W, H, K, .6); var w = 220, x = (W - w) / 2, y = H / 2 - 100; E.mado('kami', x, y, w, 200); E.t('ひと休み', W / 2, y + 12, { k: .5 }); if (osu('tuduki', x + 20, y + 38, 180, 32, 'つづける', { key: 'modoru' }) || M0.k.yasumi && d.yt) { d.yasumi = 0; return; } d.yt = 1;
    if (osu('nao', x + 20, y + 76, 180, 32, 'はじめから')) iku(function () { kae('dai', { i: d.no, honki: d.honki }); }); if (osu('oto2', x + 20, y + 114, 180, 32, T.A.mute ? '音 なし' : '音 あり', { key: 'oto' })) T.otoKae(); if (osu('era', x + 20, y + 152, 180, 32, '勝負を えらぶ')) iku(function () { kae('erabu', { mado: 'm' + d.no }); });
  }
  function owatta() {
    var t = d.kati - 1.2, M = d.M, w = 300, x = Math.round((W - w) / 2), hh = 206, y = Math.round(H / 2 - hh / 2 + 10 + (1 - ya(t * 3)) * 40), i, a = d.no < NB - 1, kw = d.kata; E.r(0, 0, W, H, K, .45 * cl(t * 3, 0, 1)); E.mado('kami', x, y, w, hh); E.s(kw ? 'w_kati' : 'w_make', W / 2, y - 2); E.t('ふたり ' + M.toku[0] + ' 組　―　たまりん ' + M.toku[1] + ' 組', W / 2, y + 28, { k: .5 });
    if (kw) for (i = 0; i < 3; i++) { var on = (d.eta | sav.h[d.no]) >> i & 1, u = cl((t - .25 - i * .28) * 4, 0, 1); E.s('hosi0', W / 2 + (i - 1) * 84, y + 66); if (on && u > 0) { E.s('hosi1', W / 2 + (i - 1) * 84, y + 66 - Math.sin(u * Math.PI) * 9); if (!((d.nh || 0) >> i & 1)) { d.nh = (d.nh || 0) | 1 << i; T.oto('hosi', i); } } E.t(['勝つ', '三組の 差', 'ほんきに 勝つ'][i], W / 2 + (i - 1) * 84, y + 84, { z: 12, k: .5, c: on ? SUMI : '#b09878' }); }
    else { E.s('kao_t_laugh', x + 14, y + 52, { s: .5 }); E.t(d.honki ? '「ぼくの かち！　もういっかい？」' : '「ぼくの かち！　……ふわぁ」', x + 68, y + 56, { z: 12 }); E.t(d.honki ? '見た 札を、ふたりで おぼえよう。' : 'たまりんが、すこし ねむく なってきた。', x + 68, y + 76, { z: 12, c: USU }); } if (t < .5) return;
    var tu = kw && !d.honki; if (osu('tugi', x + 20, y + 108, w - 40, 36, !kw ? 'もう一度 勝負' : d.honki ? '勝負を えらぶ' : a ? 'つぎの 勝負へ' : 'つづきを 見る')) { if (!kw) iku(function () { kae('dai', { i: d.no, honki: d.honki }); }); else if (d.honki) iku(function () { kae('erabu', { mado: 'm' + d.no }); }); else if (a) iku(hairu(d.no + 1)); else iku(musubi, 1); } if (tu || kw) { if (osu('mou', x + 20, y + 152, 126, 34, 'もう一度', { z: 12 })) iku(function () { kae('dai', { i: d.no, honki: d.honki }); }); } if (!(kw && d.honki)) { if (osu('era', kw ? x + w - 146 : W / 2 - 63, y + 152, 126, 34, 'えらぶ', { z: 12 })) iku(function () { kae('erabu', { mado: 'm' + d.no }); }); }
  }

  T.hajimeru = function () { yomidasi(); kae('daimei'); }; T.sav = function () { return sav; }; T.kae = kae; T.osu_ = B; T.musubi = musubi;
  T.app = function (c, m, dt) { g = c; N = T.N; W = T.W; H = T.H; M0 = m; jikan += dt; tt += dt; B.ima = []; B.narabi = ima === 'dai' ? B.narabi : ima === 'hanasi' ? (h.S.L[h.i] && h.S.L[h.i][0] === '?' ? 1 : 0) : 1; if (m.osu) B.aku = null; erabi(); J[ima].koma(dt); makuKaku(dt); if (m.hanasu) B.aku = null; B.mae = B.ima; };
})(window);
