// 音の係。曲と、いつもの効果音は、志布志の moon_synth.js・moon_audio.js が、うら側（Worker）で作る。ここは、この空だけの音（風、布、灯りのともる音、指笛、潮、夜の虫）と、鳴らす所
//   var A = AKARI.newOto()。A.music(名)・A.hit(名, 大きさ, 左右, 高さ)・A.tomo(何番め)・A.tick(dt, hud, 遊んでいるか)
(function (G) {
  'use strict';
  var T = G.AKARI = G.AKARI || {}, M = G.MOON, SR = 32000, PENT = [67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91];      // ソ ラ シ レ ミ …（曲と同じ五音。どの灯りがいつともっても、曲に合う）
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  T.newOto = function () {
    var C = null, A = M.newAudio({ mu: .78, se: .8, ctx: function () { var X = G.AudioContext || G.webkitAudioContext; try { C = new X({ sampleRate: SR, latencyHint: 'interactive' }); } catch (e) { C = new X(); } return C; } }), N = { A: A }, out = null, SY = null, B = {}, loops = {}, work = [], vol = 1, mute = false, due = 0, n0 = -1, last = -9, mushi = 0;
    // ---- 音を作る（一つずつ、手のあいた時に）
    function buf(sec, f) { var n = Math.ceil(sec * SR), b = C.createBuffer(1, n, SR), d = b.getChannelData(0); f(d, n); return b; }
    function noise(sec, x) { return buf(sec, function (d, n) { var k = Math.round(x * SR), i, t, a = new Float32Array(n + k), p = 0, q = 0; for (i = 0; i < n + k; i++) { t = Math.random() * 2 - 1; p += (t - p) * .22; q += (p - q) * .05; a[i] = (p * .7 + q * 2.4) * .8; } for (i = 0; i < n; i++) d[i] = i < k ? a[i] * Math.sqrt(i / k) + a[n + i] * Math.sqrt(1 - i / k) : a[i]; }); }
    function env(d, n, e) { for (var i = Math.max(0, n - e); i < n; i++) d[i] *= (n - i) / e; }
    var TSU = {
      kaze: function () { B.kaze = noise(5, .5); },
      nuno: function () { B.nuno = buf(1.5, function (d, n) { var p = 0, i, t, f; for (i = 0; i < n; i++) { t = i / SR; f = (Math.random() * 2 - 1); p += (f - p) * cl(.55 * Math.exp(-t * 3.2) + .05, .03, .6); d[i] = p * 1.5 * Math.min(1, t / .05) * Math.exp(-t * 2.3) * (1 + .6 * Math.sin(t * 95 * Math.exp(-t * .9))) + .55 * Math.sin(6.283 * (70 * t - 18 * t * t)) * Math.exp(-t * 7) * Math.min(1, t / .01); } env(d, n, 2000); }); },
      // 指笛：息の音がさきに来て、ひょいと高くなり、長くのびて、しずかに下がる
      yubi: function () { B.yubi = buf(2.1, function (d, n) { var p = 0, i, t, f, a, q = 0, w; for (i = 0; i < n; i++) { t = i / SR; f = t < .14 ? 1180 + 560 * Math.pow(t / .14, 2) : t < 1.35 ? 1740 + 26 * Math.sin(6.283 * 5.6 * t) * cl((t - .3) * 2, 0, 1) : 1740 - 620 * Math.pow((t - 1.35) / .6, 1.5); a = Math.min(1, t / .05) * (t > 1.5 ? Math.exp(-(t - 1.5) * 7) : 1); p += f / SR; w = Math.random() * 2 - 1; q += (w - q) * .5; d[i] = (Math.sin(6.283 * p) * .42 + Math.sin(12.566 * p) * .05 + (w - q) * .05) * a; } env(d, n, 1600); }); },
      mushi: function () { B.mushi = buf(4, function (d, n) { var i, t, s = 0; for (i = 0; i < n; i++) { t = i / SR; s = Math.pow(Math.max(0, Math.sin(6.283 * 1.5 * t)), 2) * (Math.sin(6.283 * 21 * t) > -.2 ? 1 : .15) * Math.sin(6.283 * 4150 * t) * .5 + Math.pow(Math.max(0, Math.sin(6.283 * .75 * t + 1.9)), 3) * Math.sin(6.283 * 3300 * t) * (.5 + .5 * Math.sin(6.283 * 32 * t)) * .5; d[i] = s * .22; } }); },
      dori: function () { B.dori = buf(1.1, function (d, n) { var p = 0, i, t; for (i = 0; i < n; i++) { t = i / SR; var k = t % .55, on = t < .55 ? 1 : .6; p += (k < .12 ? 2500 + 4200 * k : 3000 - 900 * (k - .12)) / SR; d[i] = Math.sin(6.283 * p) * .3 * on * Math.min(1, k / .03) * Math.exp(-k * 6.5); } env(d, n, 900); }); }
    };
    PENT.forEach(function (m, i) { TSU['t' + i] = function () { SY = SY || M.synthSrc(SR); var a = SY.voice('glass', m, 1.4, .9), l = a.l.slice(), c = SY.voice('koto', m - 12, .9, .8), k = c.l; B['t' + i] = buf(1.9, function (d, n) { for (var j = 0; j < n; j++) d[j] = (l[j] || 0) * .55 + (k[j] || 0) * .5; env(d, n, 3000); }); }; });
    function make() { if (!C || !work.length) return; var k = work.shift(); try { TSU[k](); } catch (e) { console.warn('oto', k, e); } }
    function open() { if (out || !C) return; out = C.createGain(); out.gain.value = 0; out.connect(C.destination); work = Object.keys(TSU); setOut(); } function setOut() { if (out) out.gain.setTargetAtTime(mute ? 0 : .5 * vol, C.currentTime, .05); }
    function naru(k, v, pan, r) { var b = B[k], s, g, p; if (!b || !(v > .01)) return; s = C.createBufferSource(); s.buffer = b; s.playbackRate.value = r || 1; g = C.createGain(); g.gain.value = v; s.connect(g); if (pan && C.createStereoPanner) { p = C.createStereoPanner(); p.pan.value = cl(pan, -1, 1); g.connect(p); p.connect(out); } else g.connect(out); s.onended = function () { try { g.disconnect(); if (p) p.disconnect(); } catch (e) { } }; s.start(); }
    function loop(k, type) { var L = loops[k]; if (L) return L; var b = B[k === 'nami' || k === 'hata' ? 'kaze' : k]; if (!b) return null; L = loops[k] = { s: C.createBufferSource(), g: C.createGain(), f: C.createBiquadFilter() }; L.s.buffer = b; L.s.loop = true; L.f.type = type; L.g.gain.value = 0; L.s.connect(L.f); L.f.connect(L.g); L.g.connect(out); L.s.start(0, Math.random() * 3); return L; }
    function go(p, v, k) { p.setTargetAtTime(v, C.currentTime, k); }

    N.start = function () { A.unlock(); open(); }; N.music = function (n) { A.music(n); }; N.play = function (n, v, p, r) { A.sfx(n, v, p, r); }; N.hit = naru;
    /** 灯りがともる音。続けてともるほど、高くのぼる */
    N.tomo = function (v, pan) { var t = C ? C.currentTime : 0; if (t - last < .07) return; n0 = t - last > 3.5 ? 2 : Math.min(10, n0 + 1); if (n0 >= 10 && Math.random() < .6) n0 = 5; last = t; naru('t' + n0, v || .5, pan, 1); };
    N.vol = function (x) { vol = Math.sqrt(x); A.vol('mu', .78 * vol); A.vol('se', .8 * vol); setOut(); }; N.mute = function (b) { mute = !!b; A.mute(mute); setOut(); }; N.shizuka = function (b) { A.duck(b); }; N.pause = function (b) { A.hidden(b); };
    Object.defineProperty(N, 'muted', { get: function () { return mute; } });
    // ---- 風・布・潮・虫。hud の並びは Boot.cs
    N.tick = function (dt, h, on) {
      make(); if (!C || !out) return; due -= dt; if (due > 0) return; due = .06; var ph = h ? h[0] : 0, sp = h ? h[3] : 0, agl = h ? h[2] : 999, sora = on && ph >= 2 && ph <= 5, k = loop('kaze', 'bandpass'), b = loop('hata', 'lowpass'), n = loop('nami', 'lowpass'), m = loop('mushi', 'highpass'), t = C.currentTime;
      if (k) { var q = ph === 2 ? 1.25 : cl((sp - 60) / 190, 0, 1.2); go(k.f.frequency, 260 + 950 * q, .2); k.f.Q.value = .55; go(k.g.gain, sora ? .16 + .62 * q * q : on && ph === 1 ? .12 : .05, .25); }
      if (b) { var ta = h ? h[8] : 0; go(b.f.frequency, 170 + 320 * ta, .2); go(b.g.gain, sora && ph > 2 ? (.10 + .42 * ta) * (1 + .5 * Math.sin(t * 9.1) * Math.sin(t * 5.3)) : 0, .05); }
      if (n) { var u = ph >= 6 ? .5 : sora ? cl(1 - agl / 420, 0, 1) * .5 : 0; go(n.f.frequency, 420 + 260 * Math.sin(t * .7), .4); go(n.g.gain, u * (.5 + .5 * Math.pow(.5 + .5 * Math.sin(t * .78), 2)), .4); }
      if (m) { var yo = h && h[13] < 0 ? cl(-h[13] / 4, 0, 1) : 0; go(m.g.gain, ph >= 6 ? .16 * yo : sora ? .12 * yo * cl(1 - agl / 300, 0, 1) : 0, .5); }
    };
    return N;
  };
})(window);
