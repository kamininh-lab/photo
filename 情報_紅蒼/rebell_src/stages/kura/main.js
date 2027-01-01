// ページのまとめ役：画面の広さ、読みこみの絵、覚え書き、音のつなぎ、本体（REBELL の地図）との知らせ
(function (G) {
  'use strict';
  var T = G.KURA, D = G.document, B = D.body, cv = D.getElementById('view'), cx = cv.getContext('2d', { alpha: false }), hash = G.location.hash, KEY = 'rebell_kura_1_', A = T.newSound(), hiro = [640, 360], bai = 2; T.A = A; T.log = [];
  var lo = D.createElement('canvas'), lg = lo.getContext('2d', { alpha: false });
  // ---- 本体の中で開かれた時の、知らせのやりとり。90_m_zl_kura.js が受ける ----
  var TYPE = 'rebell-kura', OYA = G.parent !== G; function post(ev, x) { var m = { type: TYPE, event: ev }, k; for (k in x || {}) m[k] = x[k]; T.sent = m; if (OYA) { try { G.parent.postMessage(m, '*'); } catch (_) { } } } T.post = post; T.oya = OYA;
  G.addEventListener('message', function (e) { var d = e.data; if (!OYA || e.source !== G.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') { A.mute = !!d.muted; A.vol(A.ookisa); } });
  T.otoKae = function () { var m = !A.mute; A.mute = m; A.vol(A.ookisa); post('mute', { muted: m }); return !m; };

  // ---- 画面の広さ。横長は高さ 360、縦長は幅 400 の、小さい画面に描いて、くっきり引きのばす ----
  T.hirosa = function (w, h) { var k = w / h, a, b; if (k >= 16 / 9) { b = 360; a = Math.min(800, Math.round(360 * k)); } else if (k >= 1) { a = 640; b = Math.round(640 / k); } else { b = 640; a = Math.round(640 * k); if (a < 400) { a = 400; b = Math.min(888, Math.round(400 / k)); } } return [a & ~1, b & ~1]; };
  function hakaru() {
    var w = G.innerWidth, h = G.innerHeight; if (!(w > 0 && h > 0)) return; hiro = T.hirosa(w, h); var k = Math.min(w / hiro[0], h / hiro[1]), W = Math.round(hiro[0] * k), H = Math.round(hiro[1] * k), q = k * Math.min(G.devicePixelRatio || 1, 3); bai = Math.max(1, Math.min(4, Math.ceil(q - .05))); if (omoi) bai = 1;
    cv.width = hiro[0] * bai; cv.height = hiro[1] * bai; lo.width = hiro[0]; lo.height = hiro[1]; cv.style.imageRendering = Math.abs(q - bai) < .02 || bai === 1 ? 'pixelated' : 'auto'; cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = Math.round((w - W) / 2) + 'px'; cv.style.top = Math.round((h - H) / 2) + 'px'; T.W = hiro[0]; T.H = hiro[1]; T.tate = hiro[1] > hiro[0];
  }
  var omoi = false; hakaru(); G.addEventListener('resize', function () { hakaru(); clearTimeout(hakaru.t); hakaru.t = setTimeout(hakaru, 250); }); G.addEventListener('orientationchange', function () { setTimeout(hakaru, 300); });
  function zen() { try { var e = D.documentElement, q = D.fullscreenElement ? D.exitFullscreen() : e.requestFullscreen ? e.requestFullscreen() : null; if (q && q.catch) q.catch(function () { }); } catch (_) { } }
  var N = T.input(cv, { hiro: function () { return hiro; }, F: zen, hajime: function () { A.start(); } }); T.N = N;

  // ---- 覚え書き ----
  T.yomu = function (k) { try { return G.localStorage.getItem(KEY + k) || ''; } catch (_) { return T['m_' + k] || ''; } }; T.kaku = function (k, v) { T['m_' + k] = v; try { G.localStorage.setItem(KEY + k, v); } catch (_) { } };
  T.oto = function (n, p, v, w, at) { if (T.kiku) T.log.push(n + (p ? ':' + p : '')); try { A.oto(n, p || 0, v === undefined ? 1 : v, w || 0, at || 0); } catch (e) { if (!T.otoNg) { T.otoNg = 1; G.console.error(e); } } }; T.kyoku = function (n, d) { if (T.kiku) T.log.push('♪' + n + ':' + (d || 0)); try { A.kyoku(n, d || 0); } catch (e) { G.console.error(e); } };

  // ---- 読みこみの絵：荷の札が、番号から名前へ ----
  var yomi = D.querySelector('#yomi i'); function P(v) { yomi.style.width = Math.round(v * 100) + '%'; }
  function komatta(e) { G.console.error(e); var q = D.getElementById('komatta'); q.hidden = false; q.textContent = '読みこみの途中で止まりました。\n' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。'); }

  // ---- 1 こま ----
  var last = 0, oS = 0, oN = 0;
  function loop(t) {
    G.requestAnimationFrame(loop); var dt = Math.min(.05, (t - last) / 1000 || 0); var hon = (t - last) / 1000; last = t; A.tick(); if (!T.ready || T.hold) return; koma(dt); if (D.hidden || hon > .2) { oS = oN = 0; return; } oS += hon; oN++; if (oS > 3) { if (oN / oS < 40 && !omoi) { omoi = true; hakaru(); } oS = oN = 0; }
  }
  function koma(dt) { T.E.ctx(lg); T.app(lg, N.yomu(), dt); cx.imageSmoothingEnabled = false; cx.drawImage(lo, 0, 0, cv.width, cv.height); }
  /** 確かめ用：n こま進める */
  T.susumu = function (n, dt) { for (var i = 0; i < (n || 1); i++) koma(dt || 1 / 60); };
  D.addEventListener('visibilitychange', function () { A.pause(D.hidden); }); if (hash.indexOf('mute') >= 0) A.mute = true; if (hash.indexOf('touch') >= 0) N.yubi = 1;

  // ---- 音づくり。別の仕事場（Worker）で作り、できた順に受けとる。使えない所では、すき間に少しずつ作る ----
  (function () {
    var L = A.jobs, n = L.length, k = 0, w; function jibun() { var i = 0; (function go() { var t = performance.now(); while (i < n && performance.now() - t < 7) L[i++](); if (i < n) setTimeout(go, 0); else T.sounds = 1; })(); }
    try { var s = ['gakki', 'kyoku', 'oto'].map(function (x) { return D.getElementById('s-' + x).textContent; }).join('\n;\n') + '\n;onmessage=function(){var A=KURA.newSound(),i,m;for(i=0;i<A.jobs.length;i++){A.jobs[i]();m=A.moto[A.ids[i]].slice();postMessage([i,m],[m.buffer]);}};', u = URL.createObjectURL(new Blob([s], { type: 'text/javascript' })); w = new Worker(u); w.onmessage = function (e) { A.moto[A.ids[e.data[0]]] = e.data[1]; if (++k === n) { T.sounds = 2; w.terminate(); URL.revokeObjectURL(u); } }; w.onerror = function (e) { if (e.preventDefault) e.preventDefault(); w.terminate(); jibun(); }; w.postMessage(0); } catch (_) { jibun(); }
  })();
  var tm = setInterval(function () { P(T.E.susumi || 0); }, 60); T.E.load().then(function () { clearInterval(tm); P(1); T.hajimeru(); T.ready = true; setTimeout(function () { B.classList.add('ready'); }, 200); }).catch(komatta); G.requestAnimationFrame(loop);
})(window);
