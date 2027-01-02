// ページのまとめ役：画面の広さ、読みこみの絵、覚え書き、音のつなぎ
(function (G) {
  'use strict';
  var T = G.HAMA = G.HAMA || {}, D = G.document, B = D.body, cv = D.getElementById('view'), hash = G.location.hash, KEY = 'rebell_hama_1_', A = T.newSound ? T.newSound() : null, hiro = [640, 360], size = [1280, 720]; T.A = A;
  T.keep = hash.indexOf('keep') >= 0; T.log = [];

  // ---- 本体（REBELL の地図）の中で開かれた時の、知らせのやりとり。90_m_zr_z_hama.js が受ける ----
  var TYPE = 'rebell-hama', OYA = G.parent !== G, kekka = null; function post(ev, x) { var m = { type: TYPE, event: ev }, k; for (k in x || {}) m[k] = x[k]; T.sent = m; if (OYA) { try { G.parent.postMessage(m, '*'); } catch (_) { } } }
  G.addEventListener('message', function (e) { var d = e.data; if (!OYA || e.source !== G.parent || !d || d.type !== TYPE) return; if (d.event === 'mute' && A) { A.mute = !!d.muted; A.vol(A.ookisa); } });

  // ---- 画面の広さ。横長は高さ 360、縦長は幅 400 の、小さい画面に描いて、くっきり引きのばす ----
  T.hirosa = function (w, h) { var k = w / h, a, b; if (k >= 16 / 9) { b = 360; a = Math.min(800, Math.round(360 * k)); } else if (k >= 1) { a = 640; b = Math.round(640 / k); } else { b = 640; a = Math.round(640 * k); if (a < 400) { a = 400; b = Math.min(888, Math.round(400 / k)); } } return [a & ~1, b & ~1]; };
  var yubi = false; try { yubi = G.matchMedia('(pointer: coarse)').matches; } catch (_) { } var DAN = [5.2e5, 9.3e5, 1.5e6, 2.1e6], dan = yubi ? 1 : 2;      // 描く点の数。重い機械では一段ずつ下げる
  function hakaru() { var w = G.innerWidth, h = G.innerHeight; if (!(w > 0 && h > 0)) return; hiro = T.hirosa(w, h); var k = Math.min(w / hiro[0], h / hiro[1]), W = Math.round(hiro[0] * k), H = Math.round(hiro[1] * k), q = Math.min(G.devicePixelRatio || 1, 2); q *= Math.min(1, Math.sqrt(DAN[T.dan !== undefined ? T.dan : dan] / (W * q * H * q))); size = [Math.round(W * q) & ~1, Math.round(H * q) & ~1];
    cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = Math.round((w - W) / 2) + 'px'; cv.style.top = Math.round((h - H) / 2) + 'px'; if (!T.ready) { cv.width = size[0]; cv.height = size[1]; } }
  hakaru(); G.addEventListener('resize', function () { hakaru(); clearTimeout(hakaru.t); hakaru.t = setTimeout(hakaru, 250); }); G.addEventListener('orientationchange', function () { setTimeout(hakaru, 300); });

  // ---- 読みこみの絵：紅い月の下、浜の灯りが、左からひとつずつともる ----
  var yc = D.querySelector('#yomi canvas'), yg = yc.getContext('2d'), yv = 0, ym = 0, yt = 0;
  function hi(x, y, r, c, a) { yg.globalAlpha = a; yg.fillStyle = c; for (var j = -r; j <= r; j++) { var w = Math.floor(Math.sqrt(r * r - j * j + r * .8)); yg.fillRect(x - w, y + j, w * 2 + 1, 1); } yg.globalAlpha = 1; }
  function yomi(t) {
    if (B.classList.contains('ready') && t - yt > 900) { yc.remove(); return; } requestAnimationFrame(yomi); if (!B.classList.contains('ready')) yt = t; yv += (ym - yv) * .08; var i, a, x; yg.clearRect(0, 0, 320, 190); hi(160, 62, 26, '#5a1c34', .35); hi(160, 62, 20, '#a8323c', 1); hi(156, 58, 13, '#c84c48', .8); hi(167, 69, 4, '#8a2436', .8); hi(150, 54, 3, '#a8323c', .9);
    for (i = 0; i < 15; i++) { a = Math.sin(t * .0016 + i * 1.9); x = 4 + i * 1.5 + a * 4; yg.globalAlpha = (.55 - i * .03) * (.7 + .3 * a); yg.fillStyle = '#c4485a'; yg.fillRect(Math.round(160 - x + Math.sin(i * 5.3) * 5), 100 + i * 2, Math.round(x * 2), 1); } yg.globalAlpha = 1; yg.fillStyle = '#3a2440'; yg.fillRect(40, 98, 240, 1); yg.fillStyle = '#241a30'; yg.fillRect(24, 152, 272, 2);
    for (i = 0; i < 9; i++) { x = 40 + i * 30; a = Math.max(0, Math.min(1, yv * 9.3 - i)); yg.fillStyle = '#30283e'; yg.fillRect(x, 138, 2, 14); yg.fillRect(x - 2, 131, 6, 7); if (a > 0) { var y = .9 + .1 * Math.sin(t * .006 + i * 2); hi(x + 1, 134, 9, '#ffb45a', .13 * a * y); hi(x + 1, 134, 5, '#ffc878', .25 * a * y); yg.globalAlpha = a; yg.fillStyle = '#fff0c0'; yg.fillRect(x - 1, 132, 4, 5); yg.globalAlpha = .22 * a; yg.fillStyle = '#ffc070'; yg.fillRect(x - 8, 152, 18, 2); yg.globalAlpha = 1; } }
  }
  requestAnimationFrame(yomi); function P(v) { ym = Math.max(ym, v); }
  function siraseru(s) { var q = D.getElementById('komatta'); q.hidden = !s; q.textContent = s || ''; } var MODORI = OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。';
  function komatta(e) { G.console.error(e); siraseru(String(e && e.message) === 'old' ? 'このブラウザーでは、動かすことができません。Chrome・Edge・Safari の新しい版でお試しください。' : '読みこみの途中で止まりました。\n' + MODORI); }

  // ---- 操作 ----
  function zen() { try { var e = D.documentElement, q = D.fullscreenElement ? D.exitFullscreen() : e.requestFullscreen ? e.requestFullscreen() : null; if (q && q.catch) q.catch(function () { }); } catch (_) { } }
  var N = T.input(cv, { hiro: function () { return hiro; }, size: function () { return size; }, F: zen, hajime: function () { if (A) A.start(); } }); T.N = N;

  // ---- Unity から呼ばれる口（Plugins/WebGL/hama.jslib） ----
  T.poll = function (b) { if (T.nise) { b.fill(0); var v = hiro; b[20] = v[0]; b[21] = v[1]; b[22] = size[0]; b[23] = size[1]; T.nise(b); } else N.fill(b); b[27] = dan > 0 ? 4 : 2; };
  T.oto = function (na, p, v, w, at) { if (T.kiku) T.log.push(['oto', na, +p.toFixed(1), +v.toFixed(2), +w.toFixed(2), +at.toFixed(2)]); if (A) A.oto(na, p, v, w, at); };
  T.kyoku = function (na, d) { if (T.kiku) T.log.push(['kyoku', na, d]); if (A) A.kyoku(na, d); };
  T.yomu = function (k) { if (k === 'oya') return OYA ? '1' : ''; if (k === 'mute') return A && A.mute ? '1' : ''; var s = ''; try { s = G.localStorage.getItem(KEY + k) || ''; } catch (_) { s = T['m_' + k] || ''; } return s || (G.HAMA_ZEN ? { sumi: '1', kiroku: '1 13 1 2 1 2 2 1 0 0 1 0 0 0 0 0' }[k] || '' : ''); };      // HAMA_ZEN = 確かめ用の版（公開しない）: はじめから、どの幕からでも遊べる（町の声は、聞いた事にしておく）
  T.kaku = function (k, v) { T['m_' + k] = v; try { G.localStorage.setItem(KEY + k, v); } catch (_) { } };
  T.yobu = function (s) { if (s === 'ready') { hakaru(); P(1); setTimeout(function () { T.ready = true; B.classList.add('ready'); }, 260); } else if (s.slice(0, 3) === 'oto') { if (A) { if (T.ready && A.mute !== (s[3] === '0')) { A.mute = s[3] === '0'; post('mute', { muted: A.mute }); } A.vol(+s[3]); } } else if (s.slice(0, 7) === 'yasumi ') { if (A && A.yasumu) A.yasumu(s[7] === '1'); } else if (s.slice(0, 6) === 'kekka ') { var q = s.split(' '); kekka = { rank: 'DCBAS'[+q[1]], hosi: +q[2], best: +q[3] || 0 }; post('result', { data: kekka }); } else if (s === 'clear') post('clear', { data: kekka }); else if (s === 'quit') post('quit'); else if (s.slice(0, 6) === 'state ') T.state = s.slice(6); };
  // この口から誤りを外へ出すと、Unity はそのコマで動きをやめる。音が 1 つ鳴らせなくても、遊びは続ける
  ['poll', 'oto', 'kyoku', 'yomu', 'kaku', 'yobu'].forEach(function (k) { var f = T[k], n = 0; T[k] = function (a, b, c, d, e) { if (k === 'poll') damari = 0; try { return f(a, b, c, d, e); } catch (x) { if (!n++) G.console.error(k, x); return ''; } }; });

  // ---- 見はり：Unity は 1 こまごとに poll を呼ぶ。その声がとだえたら（本当に止まったら）、もどり方を出す。記録は、覚え書きに残っている ----
  var damari = 0, tomari = false; function tomatta() { if (tomari) return; tomari = true; B.classList.add('tomari'); if (A) A.pause(true); siraseru('画面が止まりました。\n' + MODORI + '\nここまでの記録は、残っています。'); }
  function miharu(dt) {
    if (T.hold || D.hidden) return; damari += Math.min(dt, .5); if (!T.ready) { if (T.ayamari && damari > 12 && !tomari) { tomari = true; komatta(new Error(T.ayamari)); } return; }
    if (!tomari && damari > (T.ayamari ? 2 : 8)) tomatta(); else if (tomari && !kieta && damari < .2) { tomari = false; B.classList.remove('tomari'); siraseru(''); if (A) A.pause(false); }
  }
  var kieta = false; cv.addEventListener('webglcontextlost', function () { kieta = true; tomatta(); });      // 絵を描く口を、機械に取り上げられた時（スマホで、ほかのアプリから長くもどらなかった時など）

  // ---- 音の時計と、重い時の手当て（2.5 秒の平均が毎秒 44 こまを切ったら、描く点の数を一段下げる。下げても速くならなければ、画面の側の上限なので、元へもどす） ----
  var mae = 0, kimari = false, last = 0, oS = 0, oN = 0; (function loop(t) { requestAnimationFrame(loop); var dt = (t - last) / 1000 || 0; last = t; if (A) A.tick(); miharu(dt); if (!T.ready || T.hold || D.hidden || dt > .2) { oS = oN = 0; return; } oS += dt; oN++; if (oS > 2.5) { var f = oN / oS; if (mae) { if (f < mae * 1.12) { dan++; hakaru(); kimari = true; } mae = 0; } if (!kimari && f < 44 && dan > 0) { dan--; hakaru(); mae = f; } oS = oN = 0; } })(0);
  D.addEventListener('visibilitychange', function () { if (A) A.pause(D.hidden); }); if (A && hash.indexOf('mute') >= 0) A.mute = true;

  // ---- 音づくり。別の仕事場（Worker）で作り、できた順に受けとる。使えない所では、すき間に少しずつ作る ----
  function tukuru() {
    var L = A.jobs, n = L.length, k = 0, w; function jibun() { var i = 0; (function go() { var t = performance.now(); while (i < n && performance.now() - t < 7) L[i++](); if (i < n) setTimeout(go, 0); else T.sounds = 1; })(); }
    try {
      var s = ['gakki', 'kyoku', 'oto'].map(function (x) { return D.getElementById('s-' + x).textContent; }).join('\n;\n') + '\n;onmessage=function(){var A=HAMA.newSound(),i,m;for(i=0;i<A.jobs.length;i++){A.jobs[i]();var a=A.moto[A.ids[i]],j;m=new Int16Array(a.length);for(j=0;j<a.length;j++)m[j]=Math.max(-32767,Math.min(32767,Math.round(a[j]*32767)));A.moto[A.ids[i]]=0;postMessage([i,m],[m.buffer]);}};', u = URL.createObjectURL(new Blob([s], { type: 'text/javascript' }));
      w = new Worker(u); w.onmessage = function (e) { A.moto[A.ids[e.data[0]]] = e.data[1]; if (++k === n) { T.sounds = 2; w.terminate(); URL.revokeObjectURL(u); } }; w.onerror = function (e) { if (e.preventDefault) e.preventDefault(); w.terminate(); jibun(); }; w.postMessage(0);
    } catch (_) { jibun(); }
  }
  if (A) tukuru(); T.boot(cv, P).catch(komatta);
})(window);
