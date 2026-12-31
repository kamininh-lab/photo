// 顔：3D の人物に貼る絵を、表情に合わせて描く。まばたき・表情の移り・話す口
//   千鶴（kao.webp、台本は作業場の hyou.py）：肌の下地 1 枚に、まぶた・ひとみ・まゆ・口を、部品として重ねる。目の穴とまつ毛は立体なので、開いた目では穴の所を透明にし、とじかけた目では、線の板（card）に描いたまつ毛に替える
//   var k = TSURU.newKao(絵, 表, ほかの人の絵 {normal, smile, say}) ／ k(だれ 0 千鶴 1 渡し守, 表情, dt, 口 '' か 'a'…) → 描きなおした canvas（前と同じなら null）
//   TSURU.speech(せりふ) → { sec 話す長さ, at(秒) その時の口 }
(function (G) {
  'use strict';
  var T = G.TSURU = G.TSURU || {}, D = G.document, SZ = 512, BRIGHT = /^(smile|provoke|laugh|shout|angry|surprise|resolve)$/;
  T.newKao = function (im, J, other) {
    var F = [one(false), one(true)];
    function one(wata) {
      var W = wata ? SZ : J.w, H = wata ? SZ : J.h, c = cv(), g = pen(c), to = cv(), tg = pen(to), old = cv(), og = pen(old), now = '', k = 1, wait = 2.2, bl = -1, sig = '', due = 0;
      function cv() { var c = D.createElement('canvas'); c.width = W; c.height = H; return c; }
      function pen(c) { return c.getContext('2d', { alpha: !wata }); }
      function put(i, al, cut) { var p = J.p[i]; if (cut) tg.clearRect(p[4], p[5], p[2], p[3]); tg.globalAlpha = al || 1; tg.drawImage(im, p[0], p[1], p[2], p[3], p[4], p[5], p[2], p[3]); tg.globalAlpha = 1; }
      function hide(b) { tg.clearRect(b[0], b[1], b[2], b[3]); }
      function base(n, lid, lip) {
        if (wata) { var q = lip ? 'say' : /^(smile|relief|laugh)$/.test(n) ? 'smile' : 'normal'; tg.drawImage(other[q] || other.normal, 0, 0, SZ, SZ); return; }
        var f = J.face[n], l = J.lid[lid === 1 ? 'half' : lid === 2 ? 'shut' : f.lid]; tg.clearRect(0, 0, W, H); tg.drawImage(im, 0, 0, W, H, 0, 0, W, H);
        put(l[0], 1, true); put(l[1], 1, true); if (l.length > 2) { put(l[2]); hide(J.lash); if (/^(shut|up|tight)$/.test(lid === 2 ? 'shut' : lid ? '' : f.lid)) hide(J.rim); } else hide(J.card); put(f.eye[0]); put(f.eye[1]);
        put(J.lip[lip ? BRIGHT.test(n) ? lip : lip.toUpperCase() : f.lip]); if (f.blush) put(J.blush, f.blush); put(f.brow[0]); put(f.brow[1]); put(f.brow[2]); if (f.tear) put(J.tear); if (f.sweat) put(J.sweat);
      }
      return function (n, dt, lip) {
        if (!wata && !J.face[n]) n = 'normal'; if (n !== now) { if (now) { og.clearRect(0, 0, W, H); og.drawImage(c, 0, 0); k = 0; } now = n; } var lid = 0; if (!wata && !/^(shut|up|tight)$/.test(J.face[n].lid)) { if (bl < 0) { wait -= dt; if (wait <= 0) bl = 0; } if (bl >= 0) { bl += dt; lid = bl < 0.045 ? 1 : bl < 0.115 ? 2 : bl < 0.17 ? 1 : 0; if (bl > 0.17) { bl = -1; wait = Math.random() < 0.15 ? 0.16 : 1.9 + Math.random() * 3.4; } } } else bl = -1;
        if (k < 1) k = Math.min(1, k + dt / 0.13); var s = n + lid + (lip || '') + (k < 1 ? k.toFixed(2) : ''); if (s === sig) return null; if (k >= 1 && !lid && (due -= dt) > 0 && sig.indexOf(n) === 0) return null; due = 0.05; sig = s;
        base(n, lid, lip); g.clearRect(0, 0, W, H); if (k < 1) { g.globalAlpha = 1 - k; g.drawImage(old, 0, 0); g.globalAlpha = k; g.globalCompositeOperation = 'lighter'; } g.drawImage(to, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return c;
      };
    }
    return function (who, n, dt, lip) { return F[who ? 1 : 0](n, dt, lip); };
  };

  // 塗り方の台本（GLSL）への、小さな直し。Unity で書き出しなおさずに済ませるため（同じ直しを HeroCore.hlsl にも書いてある）：頭の丸みぶんの絵のずらし _FaceW は、平らな 512 角の顔だけに効かせる
  T.glsl = function (s) { return s.replace(/(float )?\b_FaceW\b/g, function (m, decl) { return decl ? m : '(textureSize(_Tex, 0).x > 600 ? 0.0 : _FaceW)'; }); };

  // ---- 話す口：かなは、そのままの母音。漢字は、形から決めた母音（いつも同じ） ----
  var ROW = { a: 'あかさたなはまやらわがざだばぱぁゃゎアカサタナハマヤラワガザダバパァャ', i: 'いきしちにひみりゐぎじぢびぴぃイキシチニヒミリギジヂビピィ', u: 'うくすつぬふむゆるぐずづぶぷぅゅっウクスツヌフムユルグズヅブプゥュッ', e: 'えけせてねへめれげぜでべぺぇエケセテネヘメレゲゼデベペェ', o: 'おこそとのほもよろをごぞどぼぽぉょオコソトノホモヨロヲゴゾドボポォョ' }, VOW = {}, k; for (k in ROW) ROW[k].split('').forEach(function (c) { VOW[c] = k; });
  T.speech = function (s) {
    var L = [], t = 0, last = ''; s.split('').forEach(function (c) { var q = c.charCodeAt(0); if (/[\s『』「」（）]/.test(c)) return; if (/[、,]/.test(c)) { L.push(['', t]); t += 0.22; } else if (/[。？！?!]/.test(c)) { L.push(['', t]); t += 0.30; } else if (/[…―]/.test(c)) { L.push(['', t]); t += 0.16; } else if (c === 'ん' || c === 'ン') { L.push(['', t]); t += 0.10; } else if (c === 'ー') { t += 0.12; } else if (VOW[c]) { L.push([VOW[c], t]); t += 0.115; last = c; } else if (q > 0x3400) { L.push(['aioeu'[q % 5], t]); t += 0.12; L.push(['uoaei'[(q >> 3) % 5], t]); t += 0.11; } });
    return { sec: t, at: function (x) { if (x < 0 || x > t) return ''; for (var i = L.length - 1; i >= 0; i--) if (L[i][1] <= x) return L[i][0]; return ''; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
