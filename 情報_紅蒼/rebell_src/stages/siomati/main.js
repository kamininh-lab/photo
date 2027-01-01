// ページのまとめ役：画面の広さ、読みこみの絵、覚え書き、音のつなぎ
(function (G) {
  'use strict';
  var T = G.SIOMATI = G.SIOMATI || {}, D = G.document, B = D.body, cv = D.getElementById('view'), hash = G.location.hash, KEY = 'rebell_siomati_1_', A = T.newSound ? T.newSound() : null, hiro = [640, 360], size = [1280, 720], shiro = 1; T.A = A;
  T.keep = hash.indexOf('keep') >= 0; T.log = [];

  // ---- 本体（REBELL の地図）の中で開かれた時の、知らせのやりとり。90_m_zr_siomati.js が受ける ----
  var TYPE = 'rebell-siomati', OYA = G.parent !== G, kekka = null; function post(ev, x) { var m = { type: TYPE, event: ev }, k; for (k in x || {}) m[k] = x[k]; T.sent = m; if (OYA) { try { G.parent.postMessage(m, '*'); } catch (_) { } } }
  G.addEventListener('message', function (e) { var d = e.data; if (!OYA || e.source !== G.parent || !d || d.type !== TYPE) return; if (d.event === 'mute' && A) { A.mute = !!d.muted; A.vol(A.ookisa); } });

  // ---- 画面の広さ。横長は高さ 360、縦長は幅 400 の、小さい画面に描いて、くっきり引きのばす ----
  T.hirosa = function (w, h) { var k = w / h, a, b; if (k >= 16 / 9) { b = 360; a = Math.min(800, Math.round(360 * k)); } else if (k >= 1) { a = 640; b = Math.round(640 / k); } else { b = 640; a = Math.round(640 * k); if (a < 400) { a = 400; b = Math.min(888, Math.round(400 / k)); } } return [a & ~1, b & ~1]; };
  function hakaru() { var w = G.innerWidth, h = G.innerHeight; if (!(w > 0 && h > 0)) return; hiro = T.hirosa(w, h); var k = Math.min(w / hiro[0], h / hiro[1]), W = Math.round(hiro[0] * k), H = Math.round(hiro[1] * k), q = Math.min(G.devicePixelRatio || 1, 2), m = Math.min(1, Math.sqrt(4.2e6 / (W * q * H * q))); q = Math.max(q * m, hiro[0] / W); size = shiro < 1 ? [hiro[0], hiro[1]] : [Math.round(W * q), Math.round(H * q)]; cv.style.imageRendering = shiro < 1 ? 'pixelated' : 'auto';      // 遅い機械では、元の点のまま描いて、ひろげるのはブラウザーに任せる（ドット絵なので、くっきりしたまま）
    cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = Math.round((w - W) / 2) + 'px'; cv.style.top = Math.round((h - H) / 2) + 'px'; if (!T.ready) { cv.width = size[0]; cv.height = size[1]; } }
  hakaru(); G.addEventListener('resize', function () { hakaru(); clearTimeout(hakaru.t); hakaru.t = setTimeout(hakaru, 250); }); G.addEventListener('orientationchange', function () { setTimeout(hakaru, 300); });

  // ---- 読みこみの絵：マンタに乗った咲の下で、白いサンゴに、ひとつずつ色がもどる ----
  var yc = D.querySelector('#yomi canvas'), yg = yc.getContext('2d'), im = new Image(), yv = 0, ym = 0, yt = 0; im.src = T.YOMI;
  function yomi(t) {
    if (B.classList.contains('ready') && t - yt > 900) { yc.remove(); return; } requestAnimationFrame(yomi); if (!B.classList.contains('ready')) yt = t; yv += (ym - yv) * .08; yg.clearRect(0, 0, 320, 190); if (!im.complete) return; var i, k, a, u = Math.round(Math.sin(t * .0016) * 2);
    yg.drawImage(im, (t / 210 & 3) * 190, 0, 190, 132, 65, u, 190, 132); yg.fillStyle = '#7ce0f0'; for (i = 0; i < 6; i++) { a = (t * .0004 + i * .37) % 1; yg.globalAlpha = .7 * (1 - a); yg.fillRect(Math.round(50 + i * 42 - a * 10), 110 + i % 2 * 3, Math.round(6 + 16 * (1 - a)), 1); }
    for (i = 0; i < 9; i++) { k = i * 3 % 4; a = Math.max(0, Math.min(1, yv * 9.4 - i)); yg.globalAlpha = 1 - a * .8; yg.drawImage(im, k * 112, 133, 28, 28, 34 + i * 28, 126, 28, 28); yg.globalAlpha = a; yg.drawImage(im, k * 112 + 28 * (1 + i % 3), 133, 28, 28, 34 + i * 28, 126, 28, 28); }
    yg.globalAlpha = .75 + .25 * Math.sin(t * .004); yg.drawImage(im, 0, 162, 256, 20, 32, 166, 256, 20); yg.globalAlpha = 1;
  }
  requestAnimationFrame(yomi); function P(v) { ym = Math.max(ym, v); }
  function siraseru(s) { var q = D.getElementById('komatta'); q.hidden = !s; q.textContent = s || ''; } var MODORI = OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。';
  function komatta(e) { G.console.error(e); siraseru(String(e && e.message) === 'old' ? 'このブラウザーでは、動かすことができません。Chrome・Edge・Safari の新しい版でお試しください。' : '読みこみの途中で止まりました。\n' + MODORI); }

  // ---- 操作 ----
  function zen() { try { var e = D.documentElement, q = D.fullscreenElement ? D.exitFullscreen() : e.requestFullscreen ? e.requestFullscreen() : null; if (q && q.catch) q.catch(function () { }); } catch (_) { } }
  var N = T.input(cv, { hiro: function () { return hiro; }, size: function () { return size; }, F: zen, hajime: function () { if (A) A.start(); } }); T.N = N;

  // ---- Unity から呼ばれる口（Plugins/WebGL/siomati.jslib） ----
  T.poll = function (b) { if (T.nise) { b.fill(0); var v = hiro; b[20] = v[0]; b[21] = v[1]; b[22] = size[0]; b[23] = size[1]; T.nise(b); return; } N.fill(b); };
  T.oto = function (na, p, v, w, at) { if (T.kiku) T.log.push(['oto', na, +p.toFixed(1), +v.toFixed(2), +w.toFixed(2), +at.toFixed(2)]); if (A) A.oto(na, p, v, w, at); };
  T.kyoku = function (na, dan) { if (T.kiku) T.log.push(['kyoku', na, dan]); if (A) A.kyoku(na, dan); };
  T.yomu = function (k) { if (k === 'zen') return G.SIOMATI_ZEN ? '1' : ''; if (k === 'oya') return OYA ? '1' : ''; try { return G.localStorage.getItem(KEY + k) || ''; } catch (_) { return T['m_' + k] || ''; } };
  T.kaku = function (k, v) { T['m_' + k] = v; try { G.localStorage.setItem(KEY + k, v); } catch (_) { } };
  T.yobu = function (s) { if (s === 'ready') { hakaru(); P(1); setTimeout(function () { T.ready = true; B.classList.add('ready'); }, 260); } else if (s.slice(0, 3) === 'oto') { if (A) { if (T.ready && A.mute !== (s[3] === '0')) { A.mute = s[3] === '0'; post('mute', { muted: A.mute }); } A.vol(+s[3]); } } else if (s.slice(0, 6) === 'kekka ') { var q = s.split(' '); kekka = { rank: 'DCBAS'[+q[1]], hosi: +q[2], best: +q[3] || 0 }; post('result', { data: kekka }); } else if (s === 'clear') post('clear', { data: kekka }); else if (s === 'quit') post('quit'); else if (s.slice(0, 6) === 'state ') T.state = s.slice(6); };
  // この口から誤りを外へ出すと、Unity はそのコマで動きをやめる。音が 1 つ鳴らせなくても、遊びは続ける
  ['poll', 'oto', 'kyoku', 'yomu', 'kaku', 'yobu'].forEach(function (k) { var f = T[k], n = 0; T[k] = function (a, b, c, d, e) { if (k === 'poll') damari = 0; try { return f(a, b, c, d, e); } catch (x) { if (!n++) G.console.error(k, x); return ''; } }; });

  // ---- 見はり：Unity は 1 こまごとに poll を呼ぶ。その声がとだえたら（本当に止まったら）、もどり方を出す。すんだ面は、覚え書きに残っている ----
  var damari = 0, tomari = false; function tomatta() { if (tomari) return; tomari = true; B.classList.add('tomari'); if (A) A.pause(true); siraseru('画面が止まりました。\n' + MODORI + '\nすんだ面は、残っています。'); }
  function miharu(dt) {
    if (T.hold || D.hidden) return; damari += Math.min(dt, .5); if (!T.ready) { if (T.ayamari && damari > 12 && !tomari) { tomari = true; komatta(new Error(T.ayamari)); } return; }
    if (!tomari && damari > (T.ayamari ? 2 : 8)) tomatta(); else if (tomari && !kieta && damari < .2) { tomari = false; B.classList.remove('tomari'); siraseru(''); if (A) A.pause(false); }
  }
  var kieta = false; cv.addEventListener('webglcontextlost', function () { kieta = true; tomatta(); });      // 絵を描く口を、機械に取り上げられた時（スマホで、ほかのアプリから長くもどらなかった時など）

  // ---- 音の時計と、重い時の手当て（3 秒の平均が毎秒 42 こまを切ったら、引きのばす細かさを下げる） ----
  var last = 0, oS = 0, oN = 0; (function loop(t) { requestAnimationFrame(loop); var dt = (t - last) / 1000 || 0; last = t; if (A) A.tick(); miharu(dt); if (!T.ready || T.hold || D.hidden || dt > .2) { oS = oN = 0; return; } oS += dt; oN++; if (oS > 3) { if (oN / oS < 42 && shiro === 1) { shiro = .5; hakaru(); } oS = oN = 0; } })(0);
  D.addEventListener('visibilitychange', function () { if (A) A.pause(D.hidden); }); if (A && hash.indexOf('mute') >= 0) A.mute = true;

  // ---- 音づくり。別の仕事場（Worker）で作り、できた順に受けとる。使えない所では、すき間に少しずつ作る ----
  function tukuru() {
    var L = A.jobs, n = L.length, k = 0, w; function jibun() { var i = 0; (function go() { var t = performance.now(); while (i < n && performance.now() - t < 7) L[i++](); if (i < n) setTimeout(go, 0); else T.sounds = 1; })(); }
    try {
      var s = ['gakki', 'kyoku', 'oto'].map(function (x) { return D.getElementById('s-' + x).textContent; }).join('\n;\n') + '\n;onmessage=function(){var A=SIOMATI.newSound(),i,m;for(i=0;i<A.jobs.length;i++){A.jobs[i]();m=A.moto[A.ids[i]].slice();postMessage([i,m],[m.buffer]);}};', u = URL.createObjectURL(new Blob([s], { type: 'text/javascript' }));
      w = new Worker(u); w.onmessage = function (e) { A.moto[A.ids[e.data[0]]] = e.data[1]; if (++k === n) { T.sounds = 2; w.terminate(); URL.revokeObjectURL(u); } }; w.onerror = function (e) { if (e.preventDefault) e.preventDefault(); w.terminate(); jibun(); }; w.postMessage(0);
    } catch (_) { jibun(); }
  }
  if (A) tukuru(); T.boot(cv, P).catch(komatta);
})(window);
