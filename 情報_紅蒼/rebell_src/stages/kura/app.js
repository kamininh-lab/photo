// 遊びの流れ：題 → 荷をえらぶ → （話）→ 面 → 結果 → … → 結び
(function (G) {
  'use strict';
  var T = G.KURA, E = T.E, g, N, W = 640, H = 360, NM = 12, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], MU = ['ue', 'migi', 'sita', 'hidari'], SIRO = '#f6ecdc', SUMI = '#3a2418', USU = '#8a6a50', K = '#0a0818', jikan = 0;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; } function ya(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); } function ran(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  // ================= 覚え書き: "1|結びを見た|見た話|星の印（12）|いちばん少ない回数（12）" =================
  var sav = { mita: 0, han: 0, h: [], m: [] }; function yomidasi() { var a = T.yomu('okaeri').split('|'), i; sav = { mita: +a[1] || 0, han: +a[2] || 0, h: (a[3] || '').split(','), m: (a[4] || '').split(',') }; for (i = 0; i < NM; i++) { sav.h[i] = a[0] === '1' ? (+sav.h[i] || 0) & 7 : 0; sav.m[i] = a[0] === '1' ? +sav.m[i] || 0 : 0; } if (a[0] !== '1') sav.mita = sav.han = 0; }
  function kaku() { T.kaku('okaeri', ['1', sav.mita, sav.han, sav.h.slice(0, NM).join(','), sav.m.slice(0, NM).join(',')].join('|')); }
  function kaesita() { return sav.h.filter(function (v) { return v & 1; }).length; } function hosi() { return sav.h.reduce(function (a, v) { return a + (v & 1) + (v >> 1 & 1) + (v >> 2 & 1); }, 0); }
  function aiteru(i) { if (G.KURA_ZEN) return true; var n = kaesita(); return i === NM - 1 ? n >= NM - 1 : i <= n + 1; }      // ひとつ先まで、とばして進める。最後の荷だけは、ほかが ぜんぶ返ってから
  T.hyouka = function (n) { return n >= 32 ? 'S' : n >= 26 ? 'A' : n >= 20 ? 'B' : n >= 14 ? 'C' : 'D'; };
  function kekka() { return { rank: T.hyouka(hosi()), hosi: hosi() }; }

  // ================= 幕（シャッター） =================
  var maku = null; function iku(f, yami) { if (maku && !maku.hiraku) return; maku = { t: 0, f: f, yami: yami }; if (!yami) T.oto('maku'); }
  function makuKaku(dt) {
    if (!maku) return; maku.t += dt; var d = maku.yami ? .8 : .34, p = maku.t / d, y, i; if (!maku.hiraku && p >= 1) { maku.f(); maku.hiraku = 1; maku.t = 0; p = 0; } else if (maku.hiraku && p >= 1) { maku = null; return; } p = maku.hiraku ? 1 - p : p;
    if (maku.yami) { E.r(0, 0, W, H, '#05040e', ya(p)); return; } y = Math.round(ya(p) * (H + 12)) - 12; for (i = y; i > -9; i -= 9) { E.r(0, i, W, 9, '#1a2140'); E.r(0, i, W, 3, '#3a4876'); E.r(0, i + 3, W, 2, '#28325a'); E.r(0, i + 8, W, 1, '#0a0818'); } E.r(0, y + 9, W, 11, '#0a0818'); g.fillStyle = '#ffce48'; for (i = -12; i < W; i += 20) { g.beginPath(); g.moveTo(i, y + 19); g.lineTo(i + 8, y + 10); g.lineTo(i + 18, y + 10); g.lineTo(i + 10, y + 19); g.fill(); }
  }

  // ================= 押す物 =================
  var B = { mae: [], ima: [], aku: null, mado: null, narabi: 0 }, M0;
  /** 押せる札。押されたら true */
  function osu(id, x, y, w, h, ji, o) {
    o = o || {}; x = Math.round(x); y = Math.round(y); var r = { id: id, x: x, y: y, w: w, h: h }, in_ = M0.x >= x && M0.x < x + w && M0.y >= y && M0.y < y + h, ok = !maku && !o.dame, on, f = false; if (!o.dame) B.ima.push(r);
    if (ok && M0.osu && in_) B.aku = id; if (ok && M0.hanasu && in_ && B.aku === id) f = true; if (ok && o.key && M0.k[o.key]) { f = true; } if (ok && B.narabi && B.mado === id && M0.k.kettei) f = true; on = ok && (B.aku === id && in_ && M0.ima || B.narabi && B.mado === id && !N.yubi || o.on);
    if (!o.nasi) { E.mado(on ? 'osu2' : 'osu', x, y, w, h, o.dame ? .45 : 1); var c = on ? '#fff6e8' : SUMI, z = o.z || (h >= 26 && !o.ic ? 16 : 12), n = ji ? E.nagasa(ji, z) : 0, iw = o.ic ? 13 : 0, sx = x + (w - n - iw - (n && iw ? 4 : 0)) / 2, a = o.dame ? .5 : 1; if (o.ic) E.s((on ? 'iw_' : 'ic_') + o.ic, sx + 6, y + h / 2 - 1, { a: a }); if (ji) E.t(ji, sx + iw + (iw ? 4 : 0), y + (h - z) / 2 - 2 + (z === 12 ? 1 : 0), { z: z, c: c, a: a }); }
    if (f && !o.sizuka) T.oto('botan'); return f;
  }
  function erabi() {      // 十字キーで、札から札へ
    if (!B.narabi || maku) return; var L = B.mae, c = null, i, k, d, q, s, b = null, bs = 1e9; for (i = 0; i < L.length; i++) if (L[i].id === B.mado) c = L[i]; if (!c) { B.mado = L.length ? (L.filter(function (r) { return r.id === B.hajime; })[0] || L[0]).id : null; return; }
    for (d = 0; d < 4; d++) if (M0.k[MU[d]]) { for (i = 0; i < L.length; i++) { q = L[i]; if (q === c) continue; var dx = q.x + q.w / 2 - c.x - c.w / 2, dy = q.y + q.h / 2 - c.y - c.h / 2, a = dx * DX[d] + dy * DY[d], y = Math.abs(dx * DY[d]) + Math.abs(dy * DX[d]); if (a < 6) continue; s = a + y * 2.4; if (s < bs) { bs = s; b = q; } } if (b) { B.mado = b.id; T.oto('erabu', b.y / 40 | 0); } }
    if (M0.m && !N.yubi) for (i = 0; i < L.length; i++) { q = L[i]; if (M0.x >= q.x && M0.x < q.x + q.w && M0.y >= q.y && M0.y < q.y + q.h) B.mado = q.id; }
  }

  // ================= 背景 =================
  function haikei(ba, sora, oku) {
    var y = T.tate ? '_t' : '_y', im = E.im[ba + y], w = im.width, x = Math.round((W - w) / 2), top = T.tate ? Math.round((H - 880) * .75) : Math.round((H - 360) * .55), yuka = top + (ba === 'soko' ? (T.tate ? 560 : 232) : (T.tate ? 560 : 268)), i; E.r(0, 0, W, H, ba === 'soko' ? '#0a0a20' : '#4c5aa8');
    if (ba === 'soko') g.drawImage(E.im['sora' + (sora || 0)], x + w / 2 - 150, yuka - 212); g.drawImage(im, x, top); if (x > 0) { g.save(); g.translate(x, top); g.scale(-1, 1); g.drawImage(im, 0, 0, x, im.height, 0, 0, x, im.height); g.restore(); g.save(); g.translate(x + w, top); g.scale(-1, 1); g.drawImage(im, w - x, 0, x, im.height, -x, 0, x, im.height); g.restore(); }
    if (top > 0) { if (ba === 'soko') E.r(0, 0, W, top, '#0a0a20'); else E.r(0, 0, W, top, '#4c5aa8'); } if (top + im.height < H) E.r(0, top + im.height, W, H, ba === 'soko' ? '#1c1220' : '#653f3e');
    if (ba === 'soko') { var q = [.10, .05, 0, 0][sora]; if (sora > 1) { g.globalCompositeOperation = 'soft-light'; E.r(0, 0, W, H, sora > 2 ? '#ffd8a0' : '#f0a0a0', sora > 2 ? .5 : .28); g.globalCompositeOperation = 'source-over'; } for (i = 0; i < 2; i++) { var lx = W / 2 + (i ? 1 : -1) * (T.tate ? 96 : 176); E.s('o_ranpu', lx, yuka - (T.tate ? 220 : 236)); if (sora < 3) E.s('lamp', lx, yuka - 186, { a: .9 }); } }
    else for (i = 0; i < 30; i++) { var px = ran(i) * W, py = yuka - 90 + ran(i + 50) * 34, s = Math.sin(jikan * (1 + ran(i + 9) * 2) + i); if (s > .4) E.r(px, py, 3, 1, '#fffdf0', s - .3); }
    return yuka;
  }
  function hokori(c) { for (var i = 0; i < 16; i++) { var x = (ran(i) * W + jikan * (3 + 4 * ran(i + 20)) + 10 * Math.sin(jikan * .5 + i)) % W, y = (ran(i + 40) * H + jikan * 2.4) % H; E.r(x, y, 1, 1, c || '#ffe8b0', .25 + .25 * Math.sin(jikan + i * 2)); } }

  // ================= 題 =================
  var J = {}, ima = 'daimei', tt = 0; function kae(n, a) { ima = n; tt = 0; B.mado = null; B.aku = null; B.hajime = a && a.mado || null; if (J[n].hajime) J[n].hajime(a || {}); T.ima = n; }
  J.daimei = {
    hajime: function () { T.kyoku('daimei', 0); },
    koma: function () {
      var n = kaesita(), sr = Math.min(3, sav.mita ? 3 : n / 4 | 0), y = haikei('soko', sr), cx = W / 2, f = y + (T.tate ? 74 : 30), t = jikan; hokori(); E.s('K_' + (t % 6 > 5.4 ? 'idle1' : 'idle0'), cx - (T.tate ? 60 : 78), f); E.s('A_' + ((t + 2) % 7 > 6.4 ? 'idle1' : 'idle0'), cx + (T.tate ? 60 : 78), f, { f: 1 }); E.s('neko' + (t % 3 < 1.5 ? 0 : 1), cx + (T.tate ? 118 : 138), f + 4);
      var ly = T.tate ? Math.max(20, y - 440) : Math.round((H - 360) / 3) + 26 + (1 - ya(tt * 1.6)) * -30; E.s(T.tate ? 'daijiT' : 'daiji', cx, ly, { a: cl(tt * 2, 0, 1) }); if (tt < .3) return;
      var w = 168, h = 32, x = cx - w / 2, by = T.tate ? H - 190 : H - 94; if (!T.tate) by = Math.min(by, f + 16);
      if (osu('hajime', x, by, w, h, n ? 'つづきから' : 'はじめる')) { if (!(sav.han & 1)) iku(function () { kae('hanasi', { no: 0, ato: function () { kae('dai', { i: 0 }); } }); }); else iku(function () { kae('erabu'); }); }
      if (T.oya) { if (osu('toji', T.tate ? x : cx + 3, by + 40, T.tate ? w : 81, 24, '地図へ')) T.post('quit'); } if (osu('oto', T.tate ? x : cx - w / 2 + (T.oya ? 0 : 43), by + (T.tate && T.oya ? 70 : 40), T.tate ? w : 81, 24, T.A.mute ? '音 なし' : '音 あり', { ic: 'oto', key: 'oto' })) T.otoKae();
    }
  };

  // ================= 荷をえらぶ =================
  J.erabu = {
    hajime: function (a) { T.kyoku('daimei', 0); if (!B.hajime) { var i; for (i = 0; i < NM; i++) if (!(sav.h[i] & 1) && aiteru(i)) break; B.hajime = 'm' + (i < NM ? i : 0); } },
    koma: function () {
      var i, sr = Math.min(3, kaesita() / 4 | 0), cw = 92, ch = T.tate ? 112 : 92, x0 = W / 2 - 2 * cw, y0 = T.tate ? Math.max(104, (H - 3 * ch) / 2 - 30) : Math.round((H - 360) / 2) + 44, fo = null; haikei('soko', sr); E.r(0, 0, W, H, '#0a0818', .62); E.t('どの荷を 返す？', W / 2, y0 - (T.tate ? 34 : 42), { k: .5, c: SIRO, h: K });
      for (i = 0; i < NM; i++) {
        var x = x0 + i % 4 * cw, y = y0 + (i / 4 | 0) * ch, ok = aiteru(i), su = sav.h[i], on, k; if (osu('m' + i, x + 4, y, cw - 8, ch - 6, '', { nasi: 1, dame: !ok })) iku(hairu(i)); on = B.mado === 'm' + i; if (on) fo = i; if (on) E.r(x + 1, y - 3, cw - 2, ch, '#ffce48'); E.mado('kami', x + 4, y, cw - 8, ch - 6, ok ? (on ? 1 : .92) : .28);
        var Q = T.MEN[i], hy = y + 54 - (on ? Math.abs(Math.sin(jikan * 5)) * 3 : 0); if (i === NM - 1) k = su ? 'hakoA_h' : 'hako_h'; else k = su ? 'hakoA_s' : 'hako_s'; if (ok) { if (su) { E.s('hakoA_' + (i === NM - 1 ? 'h' : 's'), x + 46, hy); E.s('sina_' + (Q.kao || Q.sina[0]), x + 46, hy - 22); } else E.s(k, x + 46, hy); } else { E.s(k, x + 46, hy, { a: .3 }); }
        E.t(i + 1, x + 12, y + 5, { z: 12, a: ok ? 1 : .5 }); if (ok) for (k = 0; k < 3; k++) E.s('hosis' + (su >> k & 1), x + 30 + k * 16, y + 70);
      }
      var by = y0 + 3 * ch + 4; E.t(fo === null ? '' : aiteru(fo) ? T.MEN[fo].na : 'まだ 開かない', W / 2, T.tate ? by + 4 : y0 - 19, { k: .5, z: 12, c: '#ffe890', h: K });
      E.s('hosis1', T.tate ? 24 : x0 - 62, T.tate ? 30 : y0 + 10); E.t(hosi() + ' / 36', T.tate ? 34 : x0 - 52, T.tate ? 23 : y0 + 3, { z: 12, c: SIRO, h: K });
      if (osu('modoru', T.tate ? W / 2 - 84 : x0 - 76, T.tate ? by + 30 : y0 + 3 * ch - 32, T.tate ? 168 : 66, 26, '題へ', { ic: 'hidari', key: 'modoru' }) || M0.k.yasumi && !maku) iku(function () { kae('daimei'); });
      if (sav.mita) { if (osu('musubi', T.tate ? W / 2 - 84 : x0 + 4 * cw + 10, T.tate ? by + 62 : y0 + 3 * ch - 32, T.tate ? 168 : 66, 26, '結び', { z: 12 })) iku(musubi, 1); }
    }
  };
  function hairu(i) { return function () { var no = T.HANASI[i] && i && !(sav.han >> i & 1) ? i : -1; if (no > 0) kae('hanasi', { no: no, ato: function () { kae('dai', { i: i }); } }); else kae('dai', { i: i }); }; }
  function musubi() { kae('hanasi', { no: 12, ato: function () { kae('hanasi', { no: 13, ato: function () { kae('hanasi', { no: 14, ato: function () { kae('owari'); } }); } }); } }); }

  // ================= 話 =================
  var h; J.hanasi = {
    hajime: function (a) {
      var S = T.HANASI[a.no]; h = { S: S, no: a.no, ato: a.ato, i: -1, t: 0, n: 0, k: hito(S.k), a: hito(S.a), neko: 0, kami: 0, mati: 0, mt: 0, tobi: 0 }; T.kyoku(S.uta === undefined ? 'hanasi' : S.uta, 0); tugi();
      function hito(q) { return { p: q[0], x: q[1], d: q[2], ax: q[1] }; }
    },
    koma: function (dt) {
      var S = h.S, y = haikei(S.ba, S.sora, 1), cx = W / 2, fune = S.ba === 'fune', f = y + (T.tate ? 76 : fune ? 44 : 24), l = S.L[h.i], rx = cx + (T.tate ? 112 : 170), q = l && l[3] || {};
      if (S.honoka) { E.s('nedoko', rx, f + 2); E.s('H_79', rx - 18, f + 6 + (Math.sin(jikan * 1.5) > .6 ? 1 : 0)); } if (S.neko) { E.s('neko' + (h.neko || (jikan % 3 < 1.5 ? 0 : 1)), T.tate && S.jitensya !== undefined ? rx + 36 : rx - 68 + (T.tate ? 10 : 0), T.tate && S.jitensya !== undefined ? f + 17 : f + 10); }
      if (S.omoi) E.s('hakoL', cx + 2, f + 2); if (S.jitensya !== undefined) { E.s('jitensya', cx + S.jitensya + (T.tate && S.honoka ? -6 : 0), f + 3); if (S.no !== 12 && jikan % 4 < .4) E.s('kira' + (jikan % 4 / .08 | 0) % 5, cx + S.jitensya + 11, f - 52, { c: '#fffbd8' }); } if (h.kami) E.s('kami_sakana_s', cx + 20, f - 24);
      [['A_', h.a], ['K_', h.k]].forEach(function (e) { var o = e[1], m = o.p === 'aruku', p = o.p; if (m) { var s = (Math.abs(o.x - o.ax) > 120 ? 78 : 52) * dt; if (Math.abs(o.x - o.ax) <= s) { o.ax = o.x; o.p = 'idle0'; } else o.ax += o.x > o.ax ? s : -s; p = 'walk' + ((jikan * 7 | 0) & 3); } else { o.ax += cl(o.x - o.ax, -70 * dt, 70 * dt); if (Math.abs(o.x - o.ax) > 1) p = 'walk' + ((jikan * 7 | 0) & 3); else if (p === 'idle0' && (jikan + (e[0] === 'K_' ? 0 : 1.7)) % 5 > 4.5) p = 'idle1'; } E.s(e[0] + p, cx + o.ax, f, { f: o.d < 0 }); });
      hokori(fune ? '#ffffff' : 0); if (h.mati) { h.mt += dt; var d = h.mati + (h.mati < 12 ? Math.min(h.mati < 7 ? 6 : 5, h.mt / .9 | 0) : 0); if (d !== h.dan) { h.dan = d; T.kyoku('asa', d); } for (var i = 0; i < Math.min(8, d); i++) { var u = (jikan * .16 + ran(i + 3)) % 1; E.s('onpu' + i % 3, cx * (.2 + .9 * ran(i)) + u * 60, y - 70 - u * 90 + Math.sin(jikan * 2 + i) * 5, { a: Math.sin(Math.PI * u) }); } }
      if (!l) return; h.t += dt; var oku = M0.k.kettei || M0.k.kae || M0.hanasu && B.aku === null;
      if (l[0] === '-') { if (h.t > l[1]) tugi(); } else {
        var w = Math.min(W - 16, 560), z = T.tate ? 150 : 92, x = Math.round((W - w) / 2), wy = fune ? (T.tate ? 24 : 10) : H - z - 6, kx = 104, L = E.oru(l[2], w - kx - 22, 16), all = L.join('').length, c = l[0]; E.mado('kami', x, wy, w, z); E.r(x + 7, wy + (z > 100 ? 30 : 4), 98, z > 100 ? 86 : 84, K); E.s('kao_' + c + '_' + l[1], x + 8, wy + (z > 100 ? 31 : 4)); E.s('huda_' + c, x + 110, wy - 8); E.t(c === 'k' ? '紅' : '蒼', x + 158, wy - 9, { k: .5, c: '#fff6e8' });
        var n0 = h.n; h.n = Math.min(all, h.n + dt * 32); if (Math.floor(h.n / 2) > Math.floor(n0 / 2) && '　 …。、「」'.indexOf(L.join('')[h.n | 0]) < 0) T.oto('moji', c === 'k' ? 3 : -2); var r = h.n | 0; L.forEach(function (s, j) { E.t(s, x + kx + 10, wy + 18 + j * 22, { n: Math.max(0, r) }); r -= s.length; }); if (h.n >= all && jikan % .8 < .5) E.s('ic_sita', x + w - 16, wy + z - 14); if (oku && !maku) { if (h.n < all) h.n = all; else { T.oto('erabu', 1); tugi(); } }
      }
      if (h.no < 12 || sav.mita) { if (osu('tobasu', W - 72, fune ? H - 30 : 6, 66, 22, 'とばす', { key: 'yasumi', z: 12 })) saigo(); }
    }
  };
  function tugi() {
    var l = h.S.L[++h.i], q; h.t = 0; h.n = 0; if (!l) { saigo(); return; } q = l[3] || {}; ['k', 'a'].forEach(function (c) { if (q[c]) { h[c].p = q[c][0]; h[c].x = q[c][1]; h[c].d = q[c][2]; } }); if (q.oto) T.oto(q.oto); if (q.kami) h.kami = 1; if (q.neko) h.neko = q.neko; if (q.mati) { h.mati = q.mati; h.mt = 0; h.dan = -1; } if (q.uta !== undefined && !q.mati) { T.kyoku(q.uta, 0); h.mati = 0; }
  }
  function saigo() { if (h.tobi) return; h.tobi = 1; sav.han |= 1 << h.no; kaku(); iku(h.ato, h.no >= 12); }
  J.owari = { hajime: function () { var a = !sav.mita; sav.mita = 1; kaku(); T.post('result', { data: kekka() }); }, koma: function () {
    var y = haikei('fune'), cx = W / 2; E.r(0, 0, W, H, '#fff4dc', .35); E.s(T.tate ? 'daijiT' : 'daiji', cx, H * .22, { a: cl(tt - .4, 0, 1) }); if (tt > 1.4) { E.t('おわり', cx, H * .22 + (T.tate ? 200 : 124), { k: .5, c: SUMI, h: '#fff6e8' }); } if (tt > 2) { var b = osu('ok', cx - 84, H * .8, 168, 30, T.oya ? '地図へ もどる' : '題へ もどる'); if (b) { if (T.oya) T.post('clear', { data: kekka() }); else iku(function () { kae('daimei'); }); } }
  } };

  // ================= 面 =================
  var d; T.dai = function () { return d; }; var WARE = { omoi: '重くて、動かない。ふたりで、両がわから。', ni2: '荷が ふたつは、押せない。', neko: 'ねこが いる。', to: '戸が しまっている。板を 踏もう。' };
  J.dai = {
    hajime: function (a) {
      var Q = T.MEN[a.i], M = new T.Men(Q.f, Q.o), i; d = { no: a.i, Q: Q, M: M, rek: [], te: 0, who: M.K >= 0 ? 0 : 1, solo: M.K < 0 || M.L < 0, miti: [], tubu: [], kati: 0, to: 0, iwa: null, hint: null, machi: 0, tabi: 0, kyu: 0, hik: null, oki: {} }; M.oki.forEach(function (p, j) { d.oki[p] = Q.sina[j]; }); d.nasi = Q.nasi; saru(M.hajime()); d.to = M.ita.length && !M.aki(d.s) ? 0 : 1; T.kyoku(a.i < 6 ? 'yoru' : 'akegata', sav.mita ? 12 : kaesita()); hikari.k = '';
      if (Q.oshie) d.osie = Q.oshie;
    },
    koma: function (dt) { ugoku(dt); kakuMen(dt); kakuWaku(dt); }
  };
  /** 様子をそのまま置く（はじめ・もどす・やり直し） */
  function saru(s) { d.s = s; var M = d.M; function v(i, o) { return { x: i % M.w, y: i / M.w | 0, fx: 0, fy: 0, t: 1, du: .1, d: o ? o.d : 1, p: '', pt: 0 }; } d.vk = s.k >= 0 ? v(s.k, d.vk) : null; d.vl = s.l >= 0 ? v(s.l, d.vl) : null; d.vb = s.b.map(function (i, j) { var q = v(i); q.au = M.au(j, i); q.ah = q.au ? 1 : 0; return q; }); d.neko = s.n ? 0 : 3; }
  function ichi(v) { var t = v.t < 1 ? 1 - Math.pow(1 - v.t, v.sub ? 1.4 : 1.1) : 1; return [v.x + v.fx * (1 - t), v.y + v.fy * (1 - t)]; }
  function okuru(v, i, du, sub) { var M = d.M, x = i % M.w, y = i / M.w | 0; v.fx = v.x - x; v.fy = v.y - y; v.x = x; v.y = y; v.t = 0; v.du = du; v.sub = sub; }
  function suki() { return !maku && !d.kati && !d.yasumi && (!d.vk || d.vk.t >= .92) && (!d.vl || d.vl.t >= .92) && d.vb.every(function (v) { return v.t >= .92; }); }
  function te(k) {
    var M = d.M, s = d.s, r = M.te(s, d.who, k), v = d.who ? d.vl : d.vk, o = d.who ? d.vk : d.vl, j, u; if (k === 1) v.d = 1; if (k === 3) v.d = -1;
    if (r.t === 'dame') { if (!d.butu) { T.oto('dame'); v.bump = .16; v.bd = k; d.butu = 1; if (WARE[r.w]) iu(WARE[r.w]); } return false; }
    d.butu = 0; u = { s: s, te: d.te, who: d.who, ni: r.t !== 'aruku' && r.t !== 'tukamu' && r.t !== 'hanasu' }; d.rek.push(u); if (d.rek.length > 4000) d.rek.shift(); d.s = r.s; if (r.t === 'tukamu' || r.t === 'hanasu') { d.tome = 1; v.p = r.t; v.pt = .2; T.oto('tukamu', r.t === 'hanasu' ? -5 : 0); if (r.t === 'hanasu') iu('手を はなした。'); return true; }
    var me = d.who ? r.s.l : r.s.k, aki0 = M.ita.length ? M.aki(s) : true, aki1 = M.ita.length ? M.aki(r.s) : true; okuru(v, me, r.t === 'aruku' ? .13 : r.t === 'futari' ? .36 : .19); v.p = r.t; v.pt = v.du + .08;
    if (r.t === 'aruku') { T.oto('aruku', 0, 1); } else {
      d.te++; d.hint = null; j = d.vb[r.ni]; okuru(j, r.made, v.du + (r.suberu || 0) * .075, r.suberu); T.oto(r.t === 'futari' ? 'omoi' : r.t); if (r.suberu) T.oto('suberu', 0, 1, 0, .12); if (r.t === 'futari') { okuru(o, d.who ? r.s.k : r.s.l, .36); o.p = 'futari'; o.pt = .44; if (r.s.l >= 0) { } }
      var px = r.kara % M.w, py = r.kara / M.w | 0; for (u = 0; u < 3; u++) tubu('kemuri', px + .2 + .3 * u, py + .85, .35 + .1 * u); var au = M.au(r.ni, r.made); j.sonra = au ? 1 : j.au ? -1 : 0; if (!au && j.au) { j.au = false; T.oto('hazusu'); }
    }
    if (M.ita.length) { if (aki0 !== aki1) { T.oto('to', aki1 ? 0 : -3, 1, 0, .05); } M.ita.forEach(function (i) { var a = f(s, i), b = f(r.s, i); if (a !== b) T.oto('ita', b ? 0 : -4); }); } function f(s, i) { return s.k === i || s.l === i || s.b.indexOf(i) >= 0; }
    if (s.n && !r.s.n) { d.neko = 2; d.nt = 0; T.oto('neko'); d.nade = 1.0; tubu('haato', M.neko % M.w + .5, (M.neko / M.w | 0) - .1, 1.1); } return true;
  }
  function iu(s) { d.iwa = s; d.it = 2.6; } function tubu(n, x, y, t, o) { d.tubu.push({ n: n, x: x, y: y, t: 0, l: t, vx: o && o.vx || 0, vy: o && o.vy || 0, i: d.tubu.length }); }
  function modosu() { var q = null; while (d.rek.length) { q = d.rek.pop(); if (q.ni) break; } if (!q) return; saru(q.s); d.te = q.te; d.who = q.who; d.miti = []; d.hint = null; T.oto('modosu'); } function nao() { if (!d.rek.length) return; d.rek.length = 0; d.te = 0; d.hint = null; d.miti = []; saru(d.M.hajime()); if (d.M.K >= 0) d.who = 0; T.oto('nao'); }
  function kawaru() { if (d.solo) { iu(d.M.K >= 0 ? 'この面は、紅ひとり。' : 'この面は、蒼ひとり。'); return; } d.who ^= 1; d.miti = []; var v = d.who ? d.vl : d.vk; v.iro = .5; T.oto('erabu', d.who ? 3 : 1); }
  /** 手がかり：ここから いちばん少ない手で返す道の、つぎの荷の一手 */
  function hint() {
    var M = d.M, r = T.toku(M, d.s, false, 260000), s, i, x, lo, hi, m; if (r) { s = d.s; for (i = 0; i < r.te.length; i++) { x = M.te(s, r.te[i][0], r.te[i][1]); if (x.ni !== undefined && x.t !== 'tukamu' && x.t !== 'hanasu') { var w = x.t === 'futari' ? 0 : r.te[i][0], k = r.te[i][1]; d.hint = { w: w, d: k, t: x.t, p: x.t === 'futari' || x.t === 'osu' ? M.nb[x.kara * 4 + (k + 2 & 3)] : x.made, ni: x.kara }; iu((x.t === 'futari' ? 'ふたりで、この荷を ' : x.t === 'osu' ? '紅で、この荷を ' : '蒼で、この荷を ') + ['上', '右', '下', '左'][k] + 'へ。' + (x.t === 'hiku' ? '引く' : x.t === 'osu' ? '押す' : '')); d.it = 5; T.oto('hint'); return; } s = x.s; } return; }
    if (r === false) { iu('うーん……。ここからは、よく わからない。'); return; }      // 返せない形。どこまで もどせばよいかを、二つに割ってさがす
    var L = []; d.rek.forEach(function (q) { if (q.ni) L.push(q.s); }); lo = 0; hi = L.length; while (hi - lo > 1) { m = lo + hi >> 1; if (T.toku(M, L[m], false, 260000)) lo = m; else hi = m; } iu('ここからは 返せない。「もどす」を ' + (L.length - lo) + ' 回。'); d.it = 6; T.oto('hint', -5);
  }
  /** 歩いて行ける道 */
  function miti(to) { var M = d.M, s = d.s, me = d.who ? s.l : s.k, yo = d.who ? s.k : s.l, q = [me], mae = {}, i, k, t, op = M.ita.length ? M.aki(s) : true; mae[me] = -1; while (q.length) { i = q.shift(); if (i === to) break; for (k = 0; k < 4; k++) { t = M.nb[i * 4 + k]; if (t < 0 || t in mae || t === yo || s.b.indexOf(t) >= 0 || M.yuka[t] === 'D' && !op) continue; mae[t] = k; q.push(t); } } if (!(to in mae)) return null; var o = []; i = to; while (i !== me) { k = mae[i]; o.unshift(k); i = M.nb[i * 4 + (k + 2 & 3)]; } return o; }

  function ugoku(dt) {
    var M = d.M, i, k, v, L = [d.vk, d.vl], ok; L.concat(d.vb).forEach(function (v) { if (!v) return; if (v.t < 1) v.t = Math.min(1, v.t + dt / v.du); if (v.pt > 0) v.pt -= dt; if (v.bump > 0) v.bump -= dt; if (v.iro > 0) v.iro -= dt; });
    d.vb.forEach(function (v, j) { if (v.t >= 1 && v.sonra) { if (v.sonra > 0 && !v.au) { v.au = true; v.ah = 0; T.oto('kaeru', d.s.b.filter(function (p, q) { return M.au(q, p); }).length - 1); tubu('futa', v.x + .5, v.y - .1, .7, { vx: 1.2, vy: -3 }); for (i = 0; i < 7; i++) tubu('kira', v.x + .5, v.y, .5 + .08 * i, { vx: Math.cos(i * .9) * 1.3, vy: Math.sin(i * .9) * 1.1 - .5 }); } v.sonra = 0; } if (v.au) v.ah = Math.min(1, v.ah + dt * 2.6); });
    d.tubu = d.tubu.filter(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.n === 'futa') p.vy += 9 * dt; return p.t < p.l; }); ok = M.ita.length ? M.aki(d.s) : true; d.to = cl(d.to + (ok ? 1 : -1) * dt * 5, 0, 1); if (d.it > 0) { d.it -= dt; if (d.it <= 0) d.iwa = null; } if (d.neko === 2) { d.nt += dt; if (d.nt > .5) d.neko = 3; } if (d.nade > 0) d.nade -= dt;
    if (d.kati) { d.kati += dt; return; } if (d.yasumi || maku) return;
    if (M.owari(d.s) && suki() && d.vb.every(function (v) { return v.au && v.ah >= .6; })) { katta(); return; }
    // ---- 手 ----
    if (M0.k.yasumi) { d.yasumi = 1; B.mado = null; B.hajime = 'tuduki'; T.oto('botan'); return; } if (M0.k.kae || M0.k.kettei) kawaru(); if (M0.k.hint) hint(); if (M0.k.nao) nao(); if (M0.k.modoru) { modosu(); d.mk = .4; } else if (M0.h.modoru) { d.mk -= dt; if (d.mk < 0) { modosu(); d.mk = .16; } } if (M0.k.oto) T.otoKae();
    for (k = 0; k < 4; k++) if (M0.k[MU[k]]) { d.saki = k; d.miti = []; d.butu = 0; d.tome = 0; d.st = .16; } var naga = -1; for (k = 0; k < 4; k++) if (M0.h[MU[k]] || d.ju === k) naga = naga < 0 || k === d.kono ? k : naga;
    // 盤の上の、指とマウス：なぞると その向きへ、軽くおすと そこへ歩く
    var p = bani(M0.x, M0.y); if (M0.osu && p && B.aku === null) d.hik = { x: M0.x, y: M0.y, n: 0 }; if (d.hik && M0.ima) { var dx = M0.x - d.hik.x, dy = M0.y - d.hik.y, aa = Math.max(Math.abs(dx), Math.abs(dy)); if (aa > (d.hik.n ? 30 : 20)) { if (suki()) { k = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0; d.miti = []; d.butu = 0; if (d.hik.to !== k + 1) { te(k); d.hik.to = d.tome ? k + 1 : 0; } d.tome = 0; d.hik.n++; d.hik.x += DX[k] * 30; d.hik.y += DY[k] * 30; if (aa > 70) { d.hik.x = M0.x - DX[k] * 20; d.hik.y = M0.y - DY[k] * 20; } } } }
    if (M0.hanasu && d.hik) { if (!d.hik.n && p) tap(p); d.hik = null; } if (!M0.ima) d.hik = null;
    if (!suki()) return; if (d.saki !== undefined && d.saki !== null) { k = d.saki; d.saki = null; d.kono = k; te(k); return; } if (naga >= 0) { if (d.st > 0) { d.st -= dt; return; } d.kono = naga; if (!d.tome) te(naga); return; } d.butu = 0; if (d.miti.length) { if (!te(d.miti.shift())) d.miti = []; }
  }
  function tap(p) { var M = d.M, s = d.s, i = p[1] * M.w + p[0], me = d.who ? s.l : s.k, k, r; if (i === (d.who ? s.k : s.l)) { kawaru(); return; } for (k = 0; k < 4; k++) if (M.nb[me * 4 + k] === i) { d.butu = 0; d.miti = []; d.saki = k; return; } if (s.b.indexOf(i) >= 0) { r = null; for (k = 0; k < 4; k++) { var t = M.nb[i * 4 + k], q = t >= 0 ? miti(t) : null; if (q && (!r || q.length < r.length)) r = q; } if (r) d.miti = r; return; } r = miti(i); if (r && r.length) d.miti = r; }
  function bani(x, y) { var i = Math.floor((x - d.ox) / 40), j = Math.floor((y - d.oy) / 36); return i >= 0 && j >= 0 && i < d.M.w && j < d.M.h && d.M.yuka[j * d.M.w + i] !== '#' ? [i, j] : null; }
  function katta() {
    var i = d.no, h0 = sav.h[i], mae = kaesita(), b = 1 | (d.te <= d.Q.me ? 2 : 0) | (d.M.neko >= 0 && !d.s.n ? 4 : 0), z = hosi(); d.kati = .001; d.eta = b; d.atarasi = !(h0 & 1); sav.h[i] |= b; sav.m[i] = sav.m[i] ? Math.min(sav.m[i], d.te) : d.te; kaku(); T.oto('kati'); if (d.atarasi && i < NM - 1) T.oto('mati' + i, 0, 1, 0, 2.3); if (d.vk) d.vk.p = d.vl ? '' : ''; if (sav.mita && hosi() > z) T.post('result', { data: kekka() }); d.hint = null; d.iwa = null; B.hajime = 'tugi'; B.mado = null;
    for (i = 0; i < 24; i++) tubu('onpu' + i % 3, ran(i) * d.M.w, d.M.h * (.3 + .7 * ran(i + 30)), 1 + ran(i + 60), { vy: -1.4 - ran(i + 9), vx: ran(i + 5) - .5 });
  }

  // ---- 絵 ----
  var hikari = { k: '' }, LM = null, IRO = [['#a4a4e0', '#4a4a8c'], ['#acaae4', '#504e90'], ['#c8b0d8', '#5c4c8a'], ['#ecccc8', '#7a5c88']];
  function akari() {      // 面ごとの明かりの地図。床のまわりだけ明るく、荷の山の奥は暗い
    var key = d.no + '/' + W + '/' + H, c, q, i, M = d.M; if (hikari.k === key) return; hikari.k = key; LM = LM || G.document.createElement('canvas'); LM.width = W; LM.height = H; c = LM.getContext('2d'); q = IRO[d.no / 3 | 0]; var sv = g; c.fillStyle = q[1]; c.fillRect(0, 0, W, H); E.ctx(c); c.globalCompositeOperation = 'lighten'; for (i = 0; i < M.n; i++) if (M.yuka[i] !== '#') E.s('hikari64', d.ox + i % M.w * 40 + 20, d.oy + (i / M.w | 0) * 36 + 16, { c: q[0] }); for (i = 0; i < M.n; i++) if (M.yuka[i] !== '#') { c.fillStyle = q[0]; c.fillRect(d.ox + i % M.w * 40, d.oy + (i / M.w | 0) * 36 - 10, 40, 46); }
    c.globalCompositeOperation = 'lighter'; E.s('hikari64', d.ox + M.w * 20, d.oy + M.h * 18 - 10, { c: '#6a4c24', s: 3 }); d.oku.forEach(function (o) { if (o[2] === 'o_ranpu') E.s('hikari64', o[0], o[1], { c: '#70501c' }); }); c.globalCompositeOperation = 'source-over'; E.ctx(sv);
  }
  function okimono() {      // 荷の山の上の、置き物
    var L = ['o_taru', 'o_fukuro', 'o_ukidama', 'o_nuno', 'o_fukuro', 'o_rope'], M = d.M, o = [], x, y, r, used = {}; for (y = -4; y < M.h + 5; y++) for (x = -8; x < M.w + 8; x++) { r = ran(x * 31 + y * 57 + d.no * 13); var tika = 9; for (var q = 0; q < M.n; q++) if (M.yuka[q] !== '#') tika = Math.min(tika, Math.max(Math.abs(q % M.w - x), Math.abs((q / M.w | 0) - y))); if (r > (tika < 2 ? .30 : tika < 3 ? .16 : .05) || !kabe(x, y) || !kabe(x, y - 1) || !kabe(x, y + 1) || used[(x - 1) + ',' + y] || used[x + ',' + (y - 1)]) continue; used[x + ',' + y] = 1; o.push([x, y, L[r * 999 | 0 ? (r * 997 | 0) % L.length : 0]]); } return o;
  }
  function kabe(x, y) { var M = d.M; return x < 0 || y < 0 || x >= M.w || y >= M.h || M.yuka[y * M.w + x] === '#'; }
  function kakuMen(dt) {
    var M = d.M, s = d.s, x, y, i, k, X, Y, c, a0 = T.tate ? 92 : 0, b0 = T.tate ? H - 190 : H - 20; d.ox = Math.round(W / 2 - M.w * 20); d.oy = Math.round(a0 + (b0 - a0 - M.h * 36) / 2) + (T.tate ? 0 : 8); if (d.okuK !== W + '/' + H) { d.okuK = W + '/' + H; d.om = okimono(); d.oku = d.om.map(function (o) { return [d.ox + o[0] * 40 + 20, d.oy + o[1] * 36 + 30, o[2]]; }); hikari.k = ''; } akari();
    var x0 = -Math.ceil(d.ox / 40), x1 = M.w + Math.ceil((W - d.ox - M.w * 40) / 40), y0 = -Math.ceil(d.oy / 36), y1 = M.h + Math.ceil((H - d.oy - M.h * 36) / 36);
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) { X = d.ox + x * 40; Y = d.oy + y * 36; k = ran(x * 7 + y * 13 + 3) * 4 | 0; if (kabe(x, y)) { E.s('ue' + k % 3, X, Y); if (!kabe(x, y + 1)) E.s('mae' + k % 3, X, Y + 18); continue; }
      i = y * M.w + x; c = M.yuka[i]; if (c === '~') { E.s('nure' + k, X, Y); [['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]].forEach(function (e) { var q = kabe(x + e[1], y + e[2]) ? '#' : M.yuka[(y + e[2]) * M.w + x + e[1]]; if (q !== '~' && q !== '#') E.s('heri' + e[0], X, Y); }); if (ran(i + 70) > .6) E.s('koori', X + 8 + 24 * ran(i), Y + 8 + 20 * ran(i + 5)); } else E.s('yuka' + k, X, Y);
      if (kabe(x, y - 1)) E.r(X, Y, 40, 5, '#0a0818', .42); if (kabe(x - 1, y)) E.r(X, Y, 4, 36, '#0a0818', .3);
      if (d.oki[i]) E.s('kami_' + (d.nasi && c === 'h' ? 'nasi' : d.oki[i]) + '_' + (c === '_' ? 's' : c), X, Y); if (c === 'o') E.s('ita' + (s.k === i || s.l === i || s.b.indexOf(i) >= 0 ? 1 : 0), X, Y); }
    d.oku.forEach(function (o) { E.s(o[2], o[0], o[1]); });
    if (d.miti.length) { i = d.who ? s.l : s.k; d.miti.forEach(function (k) { i = M.nb[i * 4 + k]; E.r(d.ox + i % M.w * 40 + 18, d.oy + (i / M.w | 0) * 36 + 16, 4, 4, d.who ? '#a4c8ff' : '#ffb8a0', .8); }); }
    // 奥の列から順に
    var L = []; d.vb.forEach(function (v, j) { var p = ichi(v); L.push([p[1], 1, v, j, p]); }); [d.vk, d.vl].forEach(function (v, w) { if (v) { var p = ichi(v); L.push([p[1] + .02, 2, v, w, p]); } }); if (M.neko >= 0) L.push([(M.neko / M.w | 0) - .05, 3]); for (i = 0; i < M.n; i++) if (M.yuka[i] === 'D') L.push([(i / M.w | 0) + .3, 4, i]); L.sort(function (a, b) { return a[0] - b[0]; });
    L.forEach(function (e) {
      var v = e[2], p = e[4], X, Y; if (e[1] === 4) { E.s('to' + Math.round(d.to * 4), d.ox + v % M.w * 40, d.oy + (v / M.w | 0) * 36); return; } if (e[1] === 3) { E.s('neko' + (d.neko || (jikan % 2.6 < 1.3 ? 0 : 1)), d.ox + M.neko % M.w * 40 + 20 - (d.neko && (s.k === M.neko || s.l === M.neko) ? 14 : 0), d.oy + (M.neko / M.w | 0) * 36 + 30); return; } X = d.ox + p[0] * 40 + 20; Y = d.oy + p[1] * 36 + 32;
      if (e[1] === 1) { var kd = M.kind[e[3]]; if (v.au) { var b = v.ah, q = b < 1 ? Math.sin(b * Math.PI) * 9 : 0, n = d.oki[s.b[e[3]]] || d.Q.sina[0]; E.s('hakoA_' + (kd === 'H' ? 'h' : 's'), X, Y + 2); E.s('sina_' + n, X, Y - 20 - q - (d.kati ? Math.abs(Math.sin(jikan * 6 + e[3])) * 4 : 0) + (1 - Math.min(1, b * 3)) * 8); E.t(d.Q.fuda ? d.Q.fuda : 'おかえり', X, Y - 15, { z: 12, k: .5, c: '#7a3c1c' }); } else { E.s('hako_' + (kd === '$' ? 's' : kd.toLowerCase()), X + (v.bump > 0 ? Math.sin(jikan * 90) : 0), Y + 2); if (kd !== 'H') E.t(String(201 + (d.no * 37 + e[3] * 113) % 790), X, Y - 15, { z: 12, k: .5, c: '#ff8ac0' }); } return; }
      hitoKaku(e[3], v, X, Y);
    });
    var tk = s.g >= 0 && d.vl ? ichi(d.vl) : null; if (tk) { X = d.ox + tk[0] * 40 + 20; Y = d.oy + tk[1] * 36 + 18; k = s.g; X += DX[k] * 19; Y += DY[k] * 17 - (k === 0 ? 4 : 0); g.save(); g.translate(Math.round(X), Math.round(Y)); if (k === 0 || k === 2) g.rotate(Math.PI / 2); E.s('tukami', 0, 0); g.restore(); }
    d.tubu.forEach(function (p) { var X = d.ox + p.x * 40, Y = d.oy + p.y * 36, u = p.t / p.l; if (p.n === 'kira' || p.n === 'kemuri') E.s(p.n + Math.min(4, u * 5 | 0), X, Y, p.n === 'kira' ? { c: '#fff0a0' } : { a: .8 }); else E.s(p.n, X, Y - (p.n === 'haato' ? u * 16 + 20 : 0), { a: u > .7 ? (1 - u) / .3 : 1 }); });
    g.globalCompositeOperation = 'multiply'; g.drawImage(LM, 0, 0); g.globalCompositeOperation = 'lighter'; d.vb.forEach(function (v) { if (v.au) { var p = ichi(v); E.s('hikari64', d.ox + p[0] * 40 + 20, d.oy + p[1] * 36 + 8, { c: '#a86c28', a: (.55 + .1 * Math.sin(jikan * 2 + v.x)) * v.ah }); } }); M.ita.forEach(function (i) { if (s.k === i || s.l === i || s.b.indexOf(i) >= 0) E.s('hikari32', d.ox + i % M.w * 40 + 20, d.oy + (i / M.w | 0) * 36 + 18, { c: '#3c7848', a: .6 }); }); g.globalCompositeOperation = 'source-over';
    // 手がかり
    if (d.hint) { var q = d.hint; X = d.ox + q.ni % M.w * 40; Y = d.oy + (q.ni / M.w | 0) * 36; k = 2 + 2 * Math.sin(jikan * 6); g.strokeStyle = q.w ? '#6ad0ff' : '#ff8a78'; g.lineWidth = 2; g.strokeRect(X + 1, Y - 9, 38, 44); X = d.ox + q.p % M.w * 40 + 20 + DX[q.d] * k; Y = d.oy + (q.p / M.w | 0) * 36 + 16 + DY[q.d] * k; E.s((q.w ? 'yaA' : 'yaK') + q.d, X, Y); }
    hokori();
  }
  function hitoKaku(w, v, X, Y) {
    var c = w ? 'a_' : 'k_', p, t = jikan, me = w === d.who, s = d.s, f = v.d < 0, g0 = w && s.g >= 0; if (v.bump > 0) { X += DX[v.bd] * 3 * Math.sin(v.bump * 20); Y += DY[v.bd] * 3 * Math.sin(v.bump * 20); } if (g0) { if (s.g === 1) f = false; if (s.g === 3) f = true; }
    if (d.kati > .3) p = d.kati % 1.1 < .55 ? 'joy3' : 'joy2'; else if (d.nade > 0 && (w ? s.l : s.k) === d.M.neko) { p = 'getup2'; f = true; } else if (v.pt > 0 && v.p === 'osu' || v.pt > 0 && v.p === 'futari' && !w) p = (t * 8 | 0) & 1 ? 'stance2' : 'dash0'; else if (v.pt > 0 && (v.p === 'hiku' || v.p === 'futari')) p = (t * 8 | 0) & 1 ? 'hurt1' : 'hurtbig1'; else if (v.t < 1) p = 'walk' + ((t * 11 | 0) & 3); else if (g0) p = 'gem0'; else p = (t + w * 1.3) % 4 > 3.5 ? 'idle1' : 'idle0';
    g.globalAlpha = .4; g.fillStyle = K; g.beginPath(); g.ellipse(Math.round(X), Math.round(Y), 12, 4, 0, 0, 7); g.fill(); g.globalAlpha = 1; if (me && !d.solo && !d.kati) { g.strokeStyle = w ? '#6ad0ff' : '#ff8a78'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(Math.round(X), Math.round(Y), 15 + Math.sin(t * 5), 6, 0, 0, 7); g.stroke(); }
    E.s(c + p, X, Y, { f: f, a: me || d.kati || d.solo ? 1 : .86 }); if (v.iro > 0) E.s(c + p, X, Y, { f: f, c: '#ffffff', a: v.iro });
    if (me && !d.solo && !d.kati) E.s('ic_sita', X, Y - 56 + Math.sin(t * 5) * 2, { c: w ? '#8ce0ff' : '#ff9a88' });
  }

  // ---- まわりの札 ----
  function kakuWaku(dt) {
    var Q = d.Q, M = d.M, na = d.who ? 'a' : 'k', ne = M.neko >= 0 && !d.s.n, yoi = d.te <= Q.me, J3 = [['荷を ぜんぶ 返す', 0], [Q.me + ' 回までで 返す', 1], ['ねこを なでる', 2]], i, x, y, w; d.ju = -1; B.narabi = d.yasumi || d.kati ? 1 : 0;
    if (!T.tate) {
      E.mado('ban', 6, 6, 134, 146); E.t(d.no + 1, 18, 14, { c: '#ffce48' }); var L = E.oru(Q.na, 84, 12); L.forEach(function (s, j) { E.t(s, 42, (L.length > 1 ? 10 : 16) + j * 14, { z: 12, c: SIRO }); }); E.r(14, 41, 118, 1, '#3a4876'); E.t('動かした', 16, 50, { z: 12, c: '#a2b2d0' }); E.t(d.te, 104, 46, { k: 1, c: yoi ? SIRO : '#ff8a78' }); E.t('回', 110, 50, { z: 12, c: '#a2b2d0' }); J3.forEach(function (e, j) { var on = j === 1 ? yoi : j === 2 ? ne : !!d.kati; E.s('hosis' + (on ? 1 : 0), 20, 82 + j * 22); E.t(e[0], 31, 75 + j * 22, { z: 12, c: on ? SIRO : '#8c94b8' }); });
      x = W - 112; E.mado('ban', x - 4, 6, 110, 94); E.s('kao_' + na + '_' + (d.kati ? 'cheer' : d.iwa && !d.hint ? (d.who ? 'puzzled' : 'wonder') : 'normal'), x + 3, 11); E.s('huda_' + na, x + 12, 88); E.t(d.who ? '蒼　引く' : '紅　押す', x + 54, 90, { z: 12, k: .5, c: '#fff6e8' }); y = 112; w = 102; if (!d.solo) { if (osu('kae', x, y, w, 28, '交代', { ic: 'kae', dame: d.kati || d.yasumi, sizuka: 1 })) kawaru(); y += 32; }
      if (osu('modosu', x, y, 50, 36, '', { dame: d.kati || d.yasumi, sizuka: 1 })) modosu(); if (osu('hint', x + 52, y, 50, 36, '', { dame: d.kati || d.yasumi, sizuka: 1 })) hint(); if (osu('nao', x, y + 40, 50, 36, '', { dame: d.kati || d.yasumi, sizuka: 1 })) nao(); if (osu('yasu', x + 52, y + 40, 50, 36, '', { dame: d.kati || d.yasumi })) { d.yasumi = 1; B.mado = null; B.hajime = 'tuduki'; }
      [['modoru', 'もどす', 0, 0], ['hint', '手がかり', 1, 0], ['nao', 'はじめ', 0, 1], ['pause', '休む', 1, 1]].forEach(function (e) { E.s('ic_' + e[0], x + 25 + e[2] * 52, y + 11 + e[3] * 40, { a: d.kati || d.yasumi ? .5 : 1 }); E.t(e[1], x + 25 + e[2] * 52, y + 18 + e[3] * 40, { z: 12, k: .5, a: d.kati || d.yasumi ? .5 : 1 }); });
      if (!N.yubi) [['X', 'kae', 0], ['Z', 0, 0]].length && E.t('X 交代　Z もどす　H 手がかり　R はじめ', W / 2, H - 15, { z: 12, k: .5, c: '#8c94b8', h: K }); else juji(10, H - 128, 38);
    } else {
      E.mado('ban', 6, 6, W - 12, 78); E.t(d.no + 1, 18, 14, { c: '#ffce48' }); E.t(Q.na, 40, 16, { z: 12, c: SIRO }); E.t('動かした', W - 108, 17, { z: 12, c: '#a2b2d0' }); E.t(d.te, W - 36, 13, { k: 1, c: yoi ? SIRO : '#ff8a78' }); E.t('回', W - 32, 17, { z: 12, c: '#a2b2d0' }); J3.forEach(function (e, j) { var on = j === 1 ? yoi : j === 2 ? ne : !!d.kati; x = [20, 140, 260][j]; E.s('hosis' + (on ? 1 : 0), x, 58); E.t(e[0], x + 11, 51, { z: 12, c: on ? SIRO : '#8c94b8' }); });
      y = H - 176; juji(10, y + 24, 48); x = W - 226; if (!d.solo) { if (osu('kae', x, y + 24, 216, 48, '', { dame: d.kati || d.yasumi, sizuka: 1 })) kawaru(); } else E.mado('osu', x, y + 24, 216, 48, .6); E.s('huda_' + na, x + 12, y + 37); E.t(d.who ? '蒼　引く' : '紅　押す', x + 54, y + 39, { z: 12, k: .5, c: '#fff6e8' }); if (!d.solo) { E.s('ic_kae', x + 124, y + 46); E.t('交代', x + 138, y + 37); }
      [['modosu', 'もどす', 'modoru', modosu], ['hint', '手がかり', 'hint', hint], ['nao', 'はじめ', 'nao', nao], ['yasu', '休む', 'pause', function () { d.yasumi = 1; B.mado = null; B.hajime = 'tuduki'; }]].forEach(function (e, j) { var X = x + j % 2 * 110, Y = y + 78 + (j >> 1) * 46; if (osu(e[0], X, Y, 106, 42, e[1], { ic: e[2], dame: d.kati || d.yasumi, sizuka: 1 })) e[3](); });
    }
    var s = d.iwa || (d.osie && !d.kati && (d.no === 0 ? d.te < 3 : d.te < 2) ? (N.yubi && Q.oshieY ? Q.oshieY : d.osie) : null); if (s && !d.yasumi) { w = Math.min(W - 12, E.nagasa(s, 12) + 28); x = Math.round(T.tate ? (W - w) / 2 : cl(W / 2 - w / 2, 132, W - 120 - w)); y = T.tate ? H - 184 : H - 44; E.mado('kami', x, y, w, 24); E.t(s, x + w / 2, y + 5, { z: 12, k: .5 }); }
    if (d.yasumi) yasumi(); if (d.kati > 1.3) owatta(); else if (d.kati > .25) { var u = ya((d.kati - .25) * 3.4); E.s(d.no === NM - 1 ? 'w_okaeri' : 'w_okaeri', W / 2, T.tate ? H * .36 : 120, { a: u, s: 1 }); }
  }
  function juji(x, y, z) { var P = [[1, 0], [2, 1], [1, 2], [0, 1]], k; for (k = 0; k < 4; k++) { var X = x + P[k][0] * z, Y = y + P[k][1] * z; osu('ju' + k, X, Y, z - 2, z - 2, '', { ic: MU[k], sizuka: 1, dame: d.kati || d.yasumi }); if (B.aku === 'ju' + k && M0.ima && !d.yasumi && !d.kati) { d.ju = k; if (M0.osu) { d.saki = k; d.st = .18; d.miti = []; d.butu = 0; } } } }
  function yasumi() { E.r(0, 0, W, H, K, .6); var w = 220, x = (W - w) / 2, y = H / 2 - 96, L; E.mado('kami', x, y, w, 192); E.t('ひと休み', W / 2, y + 12, { k: .5 }); if (osu('tuduki', x + 20, y + 40, 180, 28, 'つづける', { key: 'modoru' }) || M0.k.yasumi && d.yt) { d.yasumi = 0; d.yt = 0; return; } d.yt = 1; if (osu('nao2', x + 20, y + 74, 180, 28, 'はじめから')) { d.yasumi = d.yt = 0; nao(); } if (osu('oto', x + 20, y + 108, 180, 28, T.A.mute ? '音 なし' : '音 あり', { key: 'oto' })) T.otoKae(); if (osu('era', x + 20, y + 142, 180, 28, '荷を えらぶ')) iku(function () { kae('erabu', { mado: 'm' + d.no }); }); }
  function owatta() {
    var t = d.kati - 1.3, w = 300, x = Math.round((W - w) / 2), hh = 212, y = Math.round(H / 2 - hh / 2 + (1 - ya(t * 3)) * 40), i, a = d.no < NM - 1; E.r(0, 0, W, H, K, .45 * cl(t * 3, 0, 1)); E.mado('kami', x, y, w, hh); E.s('w_okaeri', W / 2, y - 2); for (i = 0; i < 3; i++) { var on = d.eta >> i & 1, u = cl((t - .25 - i * .28) * 4, 0, 1); E.s('hosi0', W / 2 + (i - 1) * 62, y + 52); if (on && u > 0) { E.s('hosi1', W / 2 + (i - 1) * 62, y + 52 - Math.sin(u * Math.PI) * 9); if (!(d.nh >> i & 1)) { d.nh = (d.nh || 0) | 1 << i; T.oto('hosi', i); } } E.t([' 返した', d.Q.me + ' 回まで', 'ねこ'][i], W / 2 + (i - 1) * 62, y + 68, { z: 12, k: .5, c: on ? SUMI : '#b09878' }); }
    E.t('動かした 回数　' + d.te, W / 2, y + 90, { z: 12, k: .5 }); E.r(x + 24, y + 108, w - 48, 1, '#cbb082'); if (a) { E.s('onpu0', x + 34, y + 124); E.t('町に もどった 音', x + 48, y + 116, { z: 12, c: USU }); E.t(d.Q.oto, x + w - 26, y + 113, { k: 1 }); } else E.t('札の 裏に、名前が……', W / 2, y + 113, { k: .5 }); if (t < .5) return;
    if (osu('tugi', x + 20, y + 140, w - 40, 30, a ? 'つぎの 荷へ' : 'つづきを 見る')) { if (!a && (!sav.mita || 1)) iku(musubi, 1); else { var n = d.no + 1; if (n === NM - 1 && !aiteru(n)) iku(function () { kae('erabu'); }); else iku(hairu(n)); } } if (osu('mou', x + 20, y + 176, 126, 24, 'もう一度', { z: 12 })) iku(function () { kae('dai', { i: d.no }); }); if (osu('era', x + w - 146, y + 176, 126, 24, 'えらぶ', { z: 12 })) iku(function () { kae('erabu', { mado: 'm' + d.no }); });
  }

  T.hajimeru = function () { yomidasi(); kae('daimei'); }; T.sav = function () { return sav; }; T.kae = kae; T.te_ = te; T.osu_ = B;
  T.app = function (c, m, dt) { g = c; N = T.N; W = T.W; H = T.H; M0 = m; jikan += dt; tt += dt; B.ima = []; B.narabi = ima === 'dai' ? B.narabi : ima === 'hanasi' ? 0 : 1; if (m.osu) B.aku = null; erabi(); J[ima].koma(dt); makuKaku(dt); if (m.hanasu) B.aku = null; B.mae = B.ima; };
})(window);
