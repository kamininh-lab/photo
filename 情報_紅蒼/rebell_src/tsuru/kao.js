// 顔：3D の千鶴に貼る 512 角の絵を、1 枚の大きな絵（kao.webp、台本は art/kao.mjs）から切り出して重ねる。まばたき・表情の移り・話す口
//   var k = TSURU.newKao(絵, 表, ほかの人の絵 {normal, smile, say}) ／ k(だれ 0 千鶴 1 渡し守, 表情, dt, 口 '' か 'a'…) → 描きなおした canvas（前と同じなら null）
//   TSURU.speech(せりふ) → { sec 話す長さ, at(秒) その時の口 }
(function (G) {
  'use strict';
  var T = G.TSURU = G.TSURU || {}, D = G.document, SZ = 512, BRIGHT = /^(smile|provoke|laugh|shout|angry|surprise|resolve)$/;
  function cv() { var c = D.createElement('canvas'); c.width = c.height = SZ; return c; }
  T.newKao = function (im, J, other) {
    var F = [one(false), one(true)];
    function one(wata) {
      var c = cv(), g = c.getContext('2d', { alpha: false }), old = cv(), og = old.getContext('2d', { alpha: false }), now = '', k = 1, wait = 2.2, bl = -1, sig = '', due = 0;
      function base(to, n, lid, lip) {
        if (wata) { var q = lip ? 'say' : /^(smile|relief|laugh)$/.test(n) ? 'smile' : 'normal'; to.drawImage(other[q] || other.normal, 0, 0, SZ, SZ); return; }
        var p = J.face[n] || J.face.normal, e = J.eb, m = J.mb, l; to.drawImage(im, p[0], p[1], SZ, SZ, 0, 0, SZ, SZ); if (lid && J.lid[n]) { l = J.lid[n][lid - 1]; to.drawImage(im, l[0], l[1], e.w, e.h, e.x, e.y, e.w, e.h); } if (lip) { l = J.lip[BRIGHT.test(n) ? lip : lip.toUpperCase()]; if (l) to.drawImage(im, l[0], l[1], m.w, m.h, m.x, m.y, m.w, m.h); }
      }
      return function (n, dt, lip) {
        if (!wata && !J.face[n]) n = 'normal'; if (n !== now) { if (now) { og.drawImage(c, 0, 0); k = 0; } now = n; } var lid = 0; if (!wata && J.lid[n]) { if (bl < 0) { wait -= dt; if (wait <= 0) bl = 0; } if (bl >= 0) { bl += dt; lid = bl < 0.045 ? 1 : bl < 0.115 ? 2 : bl < 0.17 ? 1 : 0; if (bl > 0.17) { bl = -1; wait = Math.random() < 0.15 ? 0.16 : 1.9 + Math.random() * 3.4; } } } else bl = -1;
        if (k < 1) k = Math.min(1, k + dt / 0.13); var s = n + lid + (lip || '') + (k < 1 ? k.toFixed(2) : ''); if (s === sig) return null; if (k >= 1 && !lid && (due -= dt) > 0 && sig.indexOf(n) === 0) return null; due = 0.05; sig = s;
        base(g, n, lid, lip); if (k < 1) { g.globalAlpha = 1 - k; g.drawImage(old, 0, 0); g.globalAlpha = 1; } return c;
      };
    }
    return function (who, n, dt, lip) { return F[who ? 1 : 0](n, dt, lip); };
  };

  // ---- 話す口：かなは、そのままの母音。漢字は、形から決めた母音（いつも同じ） ----
  var ROW = { a: 'あかさたなはまやらわがざだばぱぁゃゎアカサタナハマヤラワガザダバパァャ', i: 'いきしちにひみりゐぎじぢびぴぃイキシチニヒミリギジヂビピィ', u: 'うくすつぬふむゆるぐずづぶぷぅゅっウクスツヌフムユルグズヅブプゥュッ', e: 'えけせてねへめれげぜでべぺぇエケセテネヘメレゲゼデベペェ', o: 'おこそとのほもよろをごぞどぼぽぉょオコソトノホモヨロヲゴゾドボポォョ' }, VOW = {}, k; for (k in ROW) ROW[k].split('').forEach(function (c) { VOW[c] = k; });
  T.speech = function (s) {
    var L = [], t = 0, last = ''; s.split('').forEach(function (c) { var q = c.charCodeAt(0); if (/[\s『』「」（）]/.test(c)) return; if (/[、,]/.test(c)) { L.push(['', t]); t += 0.22; } else if (/[。？！?!]/.test(c)) { L.push(['', t]); t += 0.30; } else if (/[…―]/.test(c)) { L.push(['', t]); t += 0.16; } else if (c === 'ん' || c === 'ン') { L.push(['', t]); t += 0.10; } else if (c === 'ー') { t += 0.12; } else if (VOW[c]) { L.push([VOW[c], t]); t += 0.115; last = c; } else if (q > 0x3400) { L.push(['aioeu'[q % 5], t]); t += 0.12; L.push(['uoaei'[(q >> 3) % 5], t]); t += 0.11; } });
    return { sec: t, at: function (x) { if (x < 0 || x > t) return ''; for (var i = L.length - 1; i >= 0; i--) if (L[i][1] <= x) return L[i][0]; return ''; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
