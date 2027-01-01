// 音：効果音はぜんぶ、その場で作る（外のファイルは使わない）。曲は、ページに入れた録音を、つなぎ目なしでくり返す
(function () {
  'use strict';
  var SB = window.SOUNDB = {};
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  SB.create = function () {
    var A = { ready: false, muted: false, bgmV: 0.7, sfxV: 0.8, ear: [0, 1, 4], right: [1, 0, 0], n: 0, log: {} }, cx = null, out, mas, noi, last = {}, song = null, want = false, duck = 0, bg, src = null, file = null, lp = null;
    // 音を出してよいのは、ボタンやキーを押してから
    A.start = function () {
      if (cx) { if (cx.state === 'suspended') cx.resume(); return; } var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { cx = new AC({ latencyHint: 'interactive' }); } catch (_) { return; }
      // 出口：0.7 までは そのまま、それより上は やわらかく丸める（曲と効果音が重なっても割れない）
      var end = cx.createGain(), ws = cx.createWaveShaper(), cu = new Float32Array(4097); for (var e = 0; e < 4097; e++) { var u = (e / 2048 - 1) * 2, au = Math.abs(u); cu[e] = au <= 0.7 ? u : (u < 0 ? -1 : 1) * (0.7 + 0.28 * Math.tanh((au - 0.7) / 0.28)); } ws.curve = cu; end.gain.value = 0.5; end.connect(ws); ws.connect(cx.destination);
      mas = cx.createGain(); var cp = cx.createDynamicsCompressor(); cp.threshold.value = -14; cp.knee.value = 12; cp.ratio.value = 5; cp.attack.value = 0.003; cp.release.value = 0.16; mas.connect(cp); cp.connect(end); out = cx.createGain(); out.connect(mas); var sr = cx.sampleRate, n = Math.round(sr * 2), b = cx.createBuffer(1, n, sr), d = b.getChannelData(0), s = 1234567; for (var i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } noi = b; bg = cx.createGain(); bg.gain.value = 0; bg.connect(end); A.ready = true; A.apply();
      if (file) file.arrayBuffer().then(function (ab) { return cx.decodeAudioData(ab); }).then(function (q) { song = q; file = null; play(); }).catch(function () { });
      // 広場のひびき：短い残響
      var ir = cx.createBuffer(2, Math.round(sr * 1.1), sr); for (var c = 0; c < 2; c++) { var q = ir.getChannelData(c); for (i = 0; i < q.length; i++) { s = (s * 16807) % 2147483647; q[i] = (s / 1073741823.5 - 1) * Math.pow(1 - i / q.length, 3.2) * (i < sr * 0.012 ? 0 : 1); } } var cv = cx.createConvolver(); cv.buffer = ir; var wet = cx.createGain(); wet.gain.value = 0.16; out.connect(cv); cv.connect(wet); wet.connect(mas);
    };
    A.apply = function () { if (cx) { var t = cx.currentTime; mas.gain.setTargetAtTime(A.muted ? 0 : 1, t, 0.02); out.gain.setTargetAtTime(A.sfxV * 1.1, t, 0.02); } if (cx) bg.gain.setTargetAtTime(A.muted ? 0 : cl(A.bgmV * A.bgmV * (1 - 0.35 * duck), 0, 1), cx.currentTime, 0.06); };
    A.mute = function (m) { A.muted = m; A.apply(); }; A.vol = function (b, s) { A.bgmV = b; A.sfxV = s; A.apply(); }; A.hush = function (k) { if (Math.abs(k - duck) > 0.02) { duck = k; A.apply(); } };
    A.pause = function (p) { if (cx) { if (p) cx.suspend(); else cx.resume(); } };
    // 曲：lp = [くり返しの頭, 終わり]（秒）。はじめだけ、頭の前の静かな所から流す
    function play() { if (!cx || !song || src || !want) return; src = cx.createBufferSource(); src.buffer = song; src.loop = true; if (lp) { src.loopStart = lp[0]; src.loopEnd = Math.min(lp[1], song.duration); } src.connect(bg); src.start(); A.song0 = cx.currentTime; }
    A.song = function (blob, loop) { file = blob; lp = loop; }; A.bgm = function (on) { want = on; if (on) play(); else if (src) { src.stop(); src = null; } }; A.now = function () { return { on: !!src, t: src ? cx.currentTime - A.song0 : 0, g: bg ? bg.gain.value : 0, state: cx ? cx.state : '' }; };

    // ---- 音の材料 ----
    var T, G, V;                                                                                       // いま作っている音の、始まり・出口・大きさ
    function env(g, a, d, v, t0) { var p = g.gain; p.setValueAtTime(0.0001, t0); p.linearRampToValueAtTime(v, t0 + a); p.exponentialRampToValueAtTime(0.0001, t0 + a + d); }
    function noise(at, a, d, v, ty, f0, f1, q) { var s = cx.createBufferSource(), f = cx.createBiquadFilter(), g = cx.createGain(), t = T + at; s.buffer = noi; s.loop = true; f.type = ty; f.Q.value = q || 0.7; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + a + d); env(g, a, d, v * V, t); s.connect(f); f.connect(g); g.connect(G); s.start(t, Math.random() * 1.5); s.stop(t + a + d + 0.03); }
    function tone(at, a, d, v, ty, f0, f1) { var o = cx.createOscillator(), g = cx.createGain(), t = T + at; o.type = ty; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1 || f0), t + a + d); env(g, a, d, v * V, t); o.connect(g); g.connect(G); o.start(t); o.stop(t + a + d + 0.03); }
    function bell(at, f, d, v) { tone(at, 0.003, d, v, 'sine', f); tone(at, 0.003, d * 0.6, v * 0.35, 'sine', f * 2.01); tone(at, 0.002, d * 0.3, v * 0.18, 'sine', f * 3.98); }
    function chord(at, L, step, d, v) { L.forEach(function (f, i) { bell(at + i * step, f, d, v); }); }
    var rnd = function (a) { return 1 + (Math.random() * 2 - 1) * a; };
    var R = {
      step: function (k) { var r = rnd(0.12); noise(0, 0.002, 0.05, 0.16, 'bandpass', (k ? 1500 : 1150) * r, 600, 0.9); tone(0, 0.002, 0.045, 0.10, 'sine', 170 * r, 80); noise(0.012, 0.004, 0.06, 0.05, 'highpass', 3800, 5200); },
      jump: function (k) { noise(0, 0.01, 0.16, 0.13, 'bandpass', 500, 1700, 0.8); tone(0, 0.006, 0.13, 0.09, 'triangle', k ? 330 : 290, k ? 620 : 540); },
      jump2: function (k) { noise(0, 0.008, 0.20, 0.13, 'bandpass', 900, 3000, 1.0); bell(0.01, k ? 1175 : 988, 0.32, 0.07); bell(0.06, k ? 1568 : 1319, 0.36, 0.05); },
      land: function () { tone(0, 0.002, 0.09, 0.22, 'sine', 150, 60); noise(0, 0.002, 0.08, 0.13, 'lowpass', 1500, 400); noise(0.01, 0.01, 0.13, 0.05, 'highpass', 3000, 5000); },
      landL: function () { tone(0, 0.002, 0.22, 0.42, 'sine', 130, 40); noise(0, 0.002, 0.24, 0.25, 'lowpass', 1300, 220); noise(0.02, 0.02, 0.30, 0.07, 'highpass', 2600, 4600); },
      dash: function (k) { noise(0, 0.012, 0.26, 0.24, 'bandpass', k ? 1500 : 1100, k ? 4200 : 3100, 0.8); noise(0, 0.005, 0.12, 0.12, 'lowpass', 900, 300); tone(0, 0.01, 0.16, 0.05, 'sawtooth', k ? 260 : 210, k ? 520 : 430); },
      slide: function () { noise(0, 0.02, 0.42, 0.17, 'bandpass', 2600, 900, 0.6); noise(0, 0.01, 0.30, 0.10, 'lowpass', 700, 240); },
      guard: function (k) { bell(0.02, k ? 1047 : 880, 0.5, 0.07); bell(0.05, k ? 1568 : 1319, 0.6, 0.06); noise(0, 0.03, 0.22, 0.07, 'bandpass', 1800, 5200, 1.5); },
      swing: function (k) { if (k) { noise(0, 0.018, 0.13, 0.30, 'bandpass', 2200, 6200, 1.1); noise(0.02, 0.004, 0.10, 0.08, 'highpass', 6000, 9000); tone(0.02, 0.003, 0.22, 0.022, 'sine', 3520, 3320); } else { noise(0, 0.035, 0.22, 0.36, 'bandpass', 480, 2100, 0.9); noise(0.03, 0.010, 0.14, 0.10, 'bandpass', 2400, 4300, 1.0); tone(0, 0.03, 0.18, 0.08, 'sine', 120, 210); } },
      hit: function (k) { tone(0, 0.001, 0.10, 0.30, 'triangle', 250 * rnd(0.1), 85); noise(0, 0.001, 0.07, 0.34, 'bandpass', 1900 * rnd(0.1), 700, 0.8); noise(0.005, 0.002, 0.13, 0.13, 'lowpass', 900, 260); bell(0.004, k ? 2637 : 2093, 0.16, 0.035); },
      hitL: function (k) { tone(0, 0.001, 0.20, 0.48, 'triangle', 190, 48); noise(0, 0.001, 0.12, 0.42, 'bandpass', 1500, 420, 0.7); noise(0.006, 0.002, 0.24, 0.20, 'lowpass', 800, 160); bell(0.004, k ? 2349 : 1760, 0.26, 0.05); },
      hurt: function () { tone(0, 0.002, 0.16, 0.20, 'triangle', 320, 110); noise(0, 0.002, 0.12, 0.18, 'lowpass', 1600, 400); },
      emote: function (k) { chord(0, k ? [1047, 1319] : [880, 1109], 0.07, 0.32, 0.055); },
      gem: function (k) { chord(0, [1319, 1760, 2217].map(function (f) { return f * (k ? 1.06 : 1); }), 0.055, 0.42, 0.07); },
      gemL: function () { chord(0, [784, 988, 1175, 1568, 1976], 0.075, 0.95, 0.085); noise(0.05, 0.1, 0.7, 0.03, 'highpass', 5000, 9000); },
      summon: function () { noise(0.05, 0.55, 0.45, 0.09, 'bandpass', 500, 3800, 1.4); tone(0.05, 0.6, 0.4, 0.07, 'sine', 220, 660); chord(0.85, [659, 988, 1319], 0.06, 0.7, 0.07); },
      charge: function () { noise(0, 0.75, 0.25, 0.13, 'bandpass', 260, 3400, 1.2); tone(0, 0.8, 0.22, 0.10, 'sawtooth', 82, 330); tone(0, 0.8, 0.22, 0.07, 'sine', 165, 660); },
      burst: function () { tone(0, 0.002, 0.55, 0.58, 'sine', 118, 32); noise(0, 0.002, 0.50, 0.38, 'lowpass', 3200, 180); noise(0.01, 0.02, 0.60, 0.12, 'highpass', 2400, 7000); chord(0.03, [784, 1175, 1568, 2349], 0.035, 1.0, 0.06); },
      warp: function (k) { tone(0, 0.02, 0.24, 0.07, 'sine', k ? 660 : 550, k ? 1980 : 1650); noise(0, 0.03, 0.26, 0.09, 'bandpass', 1400, 6400, 1.6); bell(0.10, k ? 1976 : 1760, 0.35, 0.05); },
      swap: function (k) { chord(0, k ? [784, 1175, 1568] : [659, 988, 1319], 0.045, 0.40, 0.075); noise(0, 0.01, 0.15, 0.09, 'bandpass', 1400, 4200, 1.0); },
      cross: function () { noise(0, 0.004, 0.42, 0.46, 'bandpass', 900, 7200, 0.7); tone(0, 0.002, 0.60, 0.50, 'sine', 170, 36); tone(0.01, 0.002, 0.9, 0.05, 'sine', 2794, 2637); tone(0.03, 0.002, 1.0, 0.05, 'sine', 3520, 3322); noise(0.02, 0.004, 0.30, 0.22, 'highpass', 3500, 9000); },
      // 新しい動きの音：手をたたく・地面をたたく・刃がつき出る・消える・くさり・氷の刃・漫符・いねむり
      clap: function (k) { var f = rnd(0.10); noise(0, 0.001, 0.030, 0.42, 'bandpass', 1500 * f, 1000, 1.1); noise(0.004, 0.001, 0.075, 0.20, 'bandpass', (k ? 2500 : 2200) * f, 1500, 0.9); tone(0, 0.001, 0.030, 0.10, 'triangle', 520 * f, 260); },
      boom: function () { tone(0, 0.002, 0.42, 0.55, 'sine', 105, 30); noise(0, 0.002, 0.34, 0.34, 'lowpass', 1500, 140); noise(0.02, 0.02, 0.45, 0.09, 'bandpass', 1800, 500, 0.6); },
      stab: function () { noise(0, 0.002, 0.10, 0.26, 'bandpass', 3200, 1200, 1.2); tone(0, 0.001, 0.16, 0.16, 'triangle', 420, 120); bell(0.004, 1865, 0.34, 0.035); },
      blink: function () { noise(0, 0.004, 0.16, 0.20, 'highpass', 2200, 9000); tone(0, 0.004, 0.14, 0.06, 'sine', 1900, 4200); },
      chain: function () { [0, 0.035, 0.075, 0.12, 0.17].forEach(function (t, i) { var f = 2500 + 620 * ((i * 7) % 4); tone(t, 0.001, 0.05, 0.05, 'square', f * rnd(0.03), f * 0.93); noise(t, 0.001, 0.035, 0.09, 'bandpass', 4200, 3000, 2.2); }); noise(0, 0.02, 0.24, 0.12, 'bandpass', 700, 2300, 0.9); },
      ice: function () { var f = 2350 * rnd(0.09); bell(0, f, 0.30, 0.040); noise(0, 0.001, 0.05, 0.13, 'highpass', 4200, 7600); tone(0, 0.001, 0.06, 0.07, 'triangle', 900, 300); },
      pop: function (k) { tone(0, 0.004, 0.075, 0.11, 'sine', k ? 660 : 560, k ? 1180 : 1010); },
      snooze: function () { tone(0, 0.12, 0.55, 0.045, 'sine', 210, 150); tone(0.02, 0.10, 0.45, 0.018, 'triangle', 420, 300); },
      page: function () { noise(0, 0.004, 0.05, 0.07, 'bandpass', 2600, 4200, 1.0); bell(0.01, 1480, 0.14, 0.035); },
      ui: function () { bell(0, 1175, 0.16, 0.05); }, open: function () { chord(0, [880, 1319], 0.05, 0.22, 0.05); }, go: function () { chord(0, [659, 988, 1319, 1976], 0.07, 0.8, 0.08); }
    };
    // 音ごとの、曲とのつりあい（足す dB。m_snd.js で測って決めた）
    var GN = { step: 10, jump: 10, jump2: 5, land: 8, landL: 6, dash: 12, slide: 9, guard: 5, swing: 9, hit: 12, hitL: 9, hurt: 10, emote: 5, gem: 2, burst: 3, warp: 6, swap: 3, cross: 4, ui: 8, open: 6, clap: 9, boom: 6, stab: 8, blink: 8, chain: 9, ice: 6, pop: 6, snooze: 8, page: 8 };
    // 名前・大きさ・場所（遠い音は小さく、右の音は右から）・だれの音か
    A.play = function (name, v, pos, who) {
      A.log[name] = (A.log[name] || 0) + 1; if (!cx || !R[name] || A.muted || cx.state !== 'running') return; var t = cx.currentTime, k = name + (who || ''), gap = name === 'pop' ? 0.12 : name === 'step' ? 0.05 : name === 'hit' || name === 'hitL' ? 0.03 : 0.05; if (last[k] && t - last[k] < gap) return; last[k] = t; if (A.n > 46) return; var g = cx.createGain(), p = cx.createStereoPanner ? cx.createStereoPanner() : null, a = 1, x = 0; if (pos) { var dx = pos[0] - A.ear[0], dy = pos[1] - A.ear[1], dz = pos[2] - A.ear[2], d = Math.hypot(dx, dy, dz) || 1; a = 1 / (1 + Math.pow(Math.max(0, d - 3) / 6, 1.4)); x = cl((dx * A.right[0] + dy * A.right[1] + dz * A.right[2]) / d * 0.75, -0.8, 0.8); }
      g.gain.value = 1; if (p) { p.pan.value = x; g.connect(p); p.connect(out); } else g.connect(out); T = t + 0.004; G = g; V = v * a * Math.pow(10, (GN[name] || 0) / 20); R[name](who === 'aoi'); A.n++; setTimeout(function () { A.n--; try { g.disconnect(); if (p) p.disconnect(); } catch (_) { } }, 2300);
    };
    return A;
  };
})();
