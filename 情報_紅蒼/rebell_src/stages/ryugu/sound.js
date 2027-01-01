// 音：曲（song.js の楽譜）・海の音・効果音。ぜんぶ、その場で作る（外のファイルは使わない）
//   var A = RYUGU.newSound(); A.start()（押されてから）・A.music(場面 | null, 頭から)・A.tide()・A.clock()・A.ring(何番目, くぐり方)・A.lamp(何番目)・A.play(名前, 値…)・A.tick(dt, o)
//   場面 0〜7 は song.js と同じ並び。大潮（3）だけは A.tide() で頭から 1 回。輪をくぐると、ふしが 1 音ずつ鳴る（A.ring）
//   水の中では、音を少しこもらせて、響きを長くする。息がへると、もっとこもって、心ぞうの音が近くなる
(function (G) {
  'use strict';
  var R = G.RYUGU = G.RYUGU || {}, LEVEL = 1.4;      // 曲の大きさ。ほかのステージの曲と、実効の大きさをそろえる（dev/ryugu の t_level で測った）
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }

  /** given … 確かめ用。OfflineAudioContext を渡すと、画面なしで音を波にできる */
  R.newSound = function (given) {
    var S = R.SONG, E = S.E, BAR = 6 * E, NAME = S.NAME, LY = S.LY, INS = S.INS, LAST = 37;
    var A = { ready: false, muted: false, bgmV: .6, sfxV: .8, sc: 5, want: false, notes: 0, log: {} };
    var cx = null, top, mas, out, sea, bg, lp, wet, mel, noi, lay = {}, buf = {}, late = {}, to = {}, W = {}, duck = 0, at = 0, nb = 0, tideAt = -1, held = false, heart = 0, muf = 0, soft = .08;
    // 楽器の音を計算する仕事。読みこみのあいだに、1 つずつ済ませる
    A.jobs = Object.keys(INS).map(function (k) { return function () { S.raw(k); }; });

    function live() { return !!cx && (!!given || cx.state === 'running'); }
    function gain(v, dst) { var g = cx.createGain(); g.gain.value = v; if (dst) g.connect(dst); return g; }
    function filt(ty, f, q, dst) { var b = cx.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = q; if (dst) b.connect(dst); return b; }
    // つまみを、なめらかに動かす。ほとんど変わらないときは、何もしない（予定がたまらないように）
    function slide(id, p, v, tc) { var w = to[id]; if (w !== undefined && Math.abs(v - w) <= Math.abs(w) * .02 + 1e-5) return; to[id] = v; p.setTargetAtTime(v, cx.currentTime, tc); }

    function build() {
      var i, c, s = 1234567, sr = cx.sampleRate, cu = new Float32Array(4097), ws = cx.createWaveShaper(); function rnd() { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }
      for (i = 0; i < 4097; i++) { var u = (i / 2048 - 1) * 2, au = Math.abs(u); cu[i] = au <= .7 ? u : (u < 0 ? -1 : 1) * (.7 + .28 * Math.tanh((au - .7) / .28)); } ws.curve = cu; ws.connect(cx.destination);      // 割れないように、頭だけ丸める
      top = gain(1, gain(.5, ws)); var cp = cx.createDynamicsCompressor(); cp.threshold.value = -14; cp.knee.value = 12; cp.ratio.value = 5; cp.attack.value = .003; cp.release.value = .16; cp.connect(top); mas = gain(1, cp);
      sea = filt('lowpass', 18000, .4, mas); out = gain(.8, sea);
      noi = cx.createBuffer(1, Math.round(sr * 3.1), sr); c = noi.getChannelData(0); for (i = 0; i < c.length; i++) c[i] = rnd();
      // 水の中の響き：長めで、高い音から消えていく
      var ir = cx.createBuffer(2, Math.round(sr * 2.3), sr), ch, q; for (ch = 0; ch < 2; ch++) { c = ir.getChannelData(ch); q = 0; for (i = 0; i < c.length; i++) { var k = i / c.length; q += (rnd() - q) * (.75 - .55 * k); c[i] = i < sr * .018 ? 0 : q * Math.pow(1 - k, 2.6); } } var cv = cx.createConvolver(); cv.buffer = ir; wet = gain(.2, mas); cv.connect(wet); out.connect(cv);
      bg = gain(0, top); lp = filt('lowpass', 18000, .5, bg); var bw = gain(.24, cv); NAME.forEach(function (l) { lay[l] = gain(0, lp); if (/^(harp|cel|flute|koto|choir|pad|mar)$/.test(l)) lay[l].connect(bw); }); mel = gain(0, top); mel.connect(gain(.55, cv));
      Object.keys(INS).forEach(function (n) { var I = S.raw(n), b = cx.createBuffer(1, I.a.length, S.SR); b.getChannelData(0).set(I.a); buf[n] = b; });
      // 海の音：1 つの雑音を、こし分ける
      var w = cx.createBufferSource(); w.buffer = noi; w.loop = true; [['deep', 'lowpass', 150, .4], ['flow', 'bandpass', 520, .6], ['rush', 'bandpass', 1500, .8], ['wave', 'lowpass', 560, .3], ['foam', 'highpass', 2600, .3]].forEach(function (b) { var f = filt(b[1], b[2], b[3]), g = gain(0, out); w.connect(f); f.connect(g); W[b[0]] = { f: f, g: g }; }); w.start();
    }
    A.start = function () {
      if (cx) { if (cx.state === 'suspended' && !held && !given) cx.resume(); return; } if (given) cx = given; else { var AC = G.AudioContext || G.webkitAudioContext; if (!AC) return; try { cx = new AC({ latencyHint: 'interactive' }); } catch (_) { return; } } build(); A.ready = true; A.apply(); layers(.01);
    };
    A.apply = function () {
      if (!cx) return; var t = cx.currentTime, m = cl(A.bgmV * A.bgmV * 1.25, 0, 2) * LEVEL; top.gain.setTargetAtTime(A.muted ? 0 : 1, t, .02); out.gain.setTargetAtTime(A.sfxV * 1.1, t, .02); bg.gain.setTargetAtTime(A.want ? m * (1 - .4 * duck) : 0, t, soft); mel.gain.setTargetAtTime(Math.max(m, A.sfxV * .42) * .60, t, .05);
    };
    A.mute = function (m) { A.muted = m; A.apply(); }; A.vol = function (b, s) { A.bgmV = b; A.sfxV = s; A.apply(); }; A.hush = function (k) { if (Math.abs(k - duck) > .02) { duck = k; A.apply(); } };
    A.pause = function (p) { held = p; if (cx && !given) { if (p) cx.suspend(); else cx.resume(); } };
    A.now = function () { return { state: cx ? cx.state : '', t: cx ? cx.currentTime : 0, bar: nb, sc: A.sc, tide: tideAt, g: bg ? bg.gain.value : 0 }; }; A.cx = function () { return cx; }; A.end = function () { return top; };

    // ================= 曲 =================
    function layers(tc) { if (cx) NAME.forEach(function (l) { lay[l].gain.setTargetAtTime(LY[l][A.sc], cx.currentTime, tc || 1.1); }); }
    /** 場面を替える。null で止める（long = ゆっくり消す秒）。頭から鳴らしたいときは、from を true に */
    A.music = function (sc, from, long) {
      if (sc === null) { if (A.want) { A.want = false; soft = long ? long / 3 : .25; A.apply(); } return; } if (sc === 3) return A.tide(); var was = A.want, t = tideAt >= 0; soft = .08; if (!was || from || t) { at = 0; nb = 0; tideAt = -1; } A.want = true; if (sc !== A.sc || !was) { A.sc = sc; layers(!was || from ? .05 : 1.1); } A.apply();
    };
    /** 大潮：頭から、1 回だけ */
    A.tide = function () { A.sc = 3; A.want = true; soft = .08; nb = 0; if (cx) { at = tideAt = cx.currentTime + .06; layers(.03); } A.apply(); };
    /** 大潮の曲の、いま聞こえている所（秒）。鳴っていなければ -1 */
    A.clock = function () { if (!live() || tideAt < 0) return -1; return cx.currentTime - tideAt - cl(cx.outputLatency || 0, 0, .25); };
    function sound(dst, t, k, m, v, d) {
      var I = INS[k], s = cx.createBufferSource(), g = cx.createGain(), e = v * I.g; s.buffer = buf[k]; if (!S.FIX.test(k)) s.playbackRate.value = Math.pow(2, (m - I.root) / 12); g.gain.setValueAtTime(e, t); s.start(t); if (I.sus) { var x = t + d * E; g.gain.setValueAtTime(e, x); g.gain.linearRampToValueAtTime(.0001, x + .25); s.stop(x + .28); } s.connect(g); g.connect(dst); A.notes++; s.onended = function () { A.notes--; g.disconnect(); };
    }
    function put(l, k, q, m, v, d) { sound(lay[l], at + q * E, k, m, v, d); }
    function on(l) { return LY[l][A.sc] > .01 || lay[l].gain.value > .03; }
    function note(q, k, m, v, d) { sound(mel, cx.currentTime + q, k, m, v, d); }
    A.song = function (t) {
      if (!A.want) return; if (at < t - .3) { if (tideAt >= 0) { nb = Math.max(nb, Math.ceil((t - tideAt) / BAR)); at = tideAt + nb * BAR; } else at = t + .06; }
      while (at < t + .45) { if (tideAt >= 0 && nb > LAST) break; S.bar(nb, A.sc, on, put); at += BAR; nb++; }
    };
    /** 輪をくぐった。k = 1 合っていた　2 色ちがい　3 外した。合っていると、伴奏に合わせて、ふしの音が鳴る */
    A.ring = function (i, k) {
      if (!live()) return; var q = S.RING[i], t = cx.currentTime, w = 0; if (!q) return; T = t; O = out; V = 1;
      if (tideAt >= 0) { var e = (t - tideAt) / E, d = tideAt + (Math.abs(q[0] - e) < 1.2 ? q[0] : Math.round(e)) * E; if (d < t - .12) d = tideAt + Math.ceil(e) * E; w = Math.max(0, d - t); }
      if (k === 1) { note(w, 'harp', q[1], 1.0, 4); note(w, 'cel', q[1], .8, 4); note(w, 'flute', q[1], .62, q[2] * .95); ns(0, .02, .26, .10, 'bandpass', 900, 2600, .8); } else if (k === 2) { note(w, 'koto', q[1] - 12, .5, 1); tn(0, .004, .14, .10, 'triangle', 196, 147); } else ns(0, .05, .22, .07, 'lowpass', 420, 180);
    };
    /** 竜宮の灯。1 つともるたびに、ふしが 1 音ずつ。100 から先は、門の奥の灯（しだいに低く） */
    A.lamp = function (n) { if (!live()) return; if (n >= 100) { var m = [74, 71, 69, 66, 64, 62, 59, 57, 54, 52, 50][cl(n - 100, 0, 10)]; note(0, 'cel', m + 12, .62, 6); note(.01, 'harp', m, .80, 8); return; } var p = S.NOTE[(n - 1 + 24 * 9) % 24]; note(0, 'harp', p - 12, .85, 8); note(0, 'cel', p, .62, 6); };

    // ================= 毎コマ =================
    /** o = { up 水の上, sc 場面（0〜4）, speed 速さ, breath 泳ぐ人の息, safe 息がへらない } */
    A.tick = function (dt, o) {
      if (!live()) return; var t = cx.currentTime, k; A.song(t); if (!o) return;
      k = o.breath < .30 && !o.up && !o.safe ? 1 - o.breath / .30 : 0; muf += (k - muf) * Math.min(1, dt * 4); if (muf < .01) muf = 0;
      slide('lp', lp.frequency, (o.up ? 18000 : [9500, 8000, 4600, 13000, 8500][o.sc] || 8500) * Math.pow(.07, muf), .25); slide('sea', sea.frequency, (o.up ? 18000 : 7000) * Math.pow(.22, muf), .25); slide('wet', wet.gain, o.up ? .10 : .26, .3);
      heart -= dt; if (muf > .14 && heart <= 0) { A.play('heart', muf); heart = 1.05 - .5 * muf; }
      var sp = cl(o.speed / 9, 0, 1.4), w = Math.sin(t * .8); slide('deep', W.deep.g.gain, o.up ? 0 : .10 + (o.sc > 1 ? .05 : 0), .5); slide('flow', W.flow.g.gain, o.up ? 0 : .17 * Math.pow(sp, 1.3), .15); slide('flowf', W.flow.f.frequency, 420 + 420 * sp, .2); slide('rush', W.rush.g.gain, o.up ? 0 : .15 * cl((o.speed - 6) / 8, 0, 1), .2);
      slide('wave', W.wave.g.gain, o.up ? .17 * (.6 + .4 * w) : o.sc ? 0 : .02, .3); slide('foam', W.foam.g.gain, o.up ? .022 * (.55 + .45 * Math.sin(t * .8 + 1.3)) : 0, .3);
      if (!o.up && o.sc < 2 && Math.random() < dt * 4) { T = t; O = out; V = 1; ns(0, .0005, .006, .030 * Math.random(), 'highpass', 3600 + 1800 * Math.random(), 5200, .7); }      // 浅い海の、ぱちぱちいう小さな音
    };

    // ================= 効果音 =================
    var T = 0, O = null, V = 1;
    function env(g, a, d, v, t0) { var p = g.gain; p.setValueAtTime(.0001, t0); p.linearRampToValueAtTime(v, t0 + a); p.exponentialRampToValueAtTime(.0001, t0 + a + d); }
    function ns(q, a, d, v, ty, f0, f1, Q) { var s = cx.createBufferSource(), f = cx.createBiquadFilter(), g = cx.createGain(), t = T + q; s.buffer = noi; s.loop = true; f.type = ty; f.Q.value = Q || .7; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + a + d); env(g, a, d, v * V, t); s.connect(f); f.connect(g); g.connect(O); s.start(t, Math.random() * 2.5); s.stop(t + a + d + .03); }
    function tn(q, a, d, v, ty, f0, f1) { var o = cx.createOscillator(), g = cx.createGain(), t = T + q; o.type = ty; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1 || f0), t + a + d); env(g, a, d, v * V, t); o.connect(g); g.connect(O); o.start(t); o.stop(t + a + d + .03); }
    function be(q, f, d, v) { tn(q, .003, d, v, 'sine', f); tn(q, .003, d * .6, v * .35, 'sine', f * 2.01); tn(q, .002, d * .3, v * .18, 'sine', f * 3.98); }
    function ch(q, L, st, d, v) { L.forEach(function (f, i) { be(q + i * st, f, d, v); }); }
    function rn(a) { return 1 + (Math.random() * 2 - 1) * a; }
    function pen(i) { return S.hz(74 + 12 * Math.floor(i / 5) + [0, 2, 4, 7, 9][((i % 5) + 5) % 5]); }
    // 泡：短い音が、すばやく高くなる
    function bub(q, n, sec, v, lo) { for (var i = 0; i < n; i++) { var f = (lo || 330) * (1 + 2.2 * Math.random()); tn(q + sec * Math.random(), .004, .035 + .06 * Math.random(), v * (.45 + .55 * Math.random()), 'sine', f, f * (1.5 + .8 * Math.random())); } }
    function clang(q, L, d, v) { L.forEach(function (f, i) { tn(q + .008 * i, .002, d * (1 - .1 * i), v * (1 - .12 * i), 'sine', f * rn(.01), f * .985); }); }
    var FX = {
      // ---- 泳ぐ・交代する ----
      stroke: function (k, who, n) {
        if (k === 2) { ns(0, .04, .60, .21, 'bandpass', who ? 760 : 1000, who ? 280 : 400, .7); be(0, pen(n || 0), .7, .065); be(.05, pen((n || 0) + 2), .8, .045); bub(.05, 6, .4, .034); } else if (k === 3) ns(0, .02, .15, .12, 'bandpass', 430, 230, .9); else { ns(0, .05, who ? .46 : .34, .15, 'bandpass', who ? 540 : 720, who ? 230 : 330, .7); bub(.06, 3, .3, .030); }
      },
      swap: function (k, who) { if (k === 3) return FX.no(); if (k === 2) { ns(0, .04, .8, .20, 'bandpass', 500, 2200, .7); ch(.02, who ? [587, 880, 1175, 1480, 1760] : [587, 740, 1109, 1480, 1760], .055, 1.2, .075); bub(.1, 14, .7, .04); return; } ns(0, .05, .5, .17, 'bandpass', 480, 1500, .8); ch(.05, who ? [880, 1175] : [740, 1109], .09, .7, .065); bub(.1, 8, .5, .038); },
      air: function () { ns(0, .09, .55, .28, 'bandpass', 900, 2600, .6); ns(0, .01, .3, .14, 'lowpass', 760, 300); bub(0, 8, .3, .05); ch(.16, [880, 1175], .08, .8, .05); }, heart: function (v) { tn(0, .006, .17, .50 * v, 'sine', 66, 40); tn(.17, .006, .15, .34 * v, 'sine', 58, 38); },
      faint: function () { tn(0, .02, 1.3, .30, 'sine', 196, 49); ns(0, .1, 1.1, .20, 'lowpass', 900, 120); bub(.1, 22, .9, .06); }, dash: function () { ns(0, .02, .5, .28, 'bandpass', 600, 2700, .7); tn(0, .01, .26, .07, 'sawtooth', 130, 330); bub(.05, 8, .4, .045); }, no: function () { tn(0, .004, .12, .10, 'triangle', 220, 165); },
      // ---- 見つける・助ける ----
      got: function () { ch(0, [1175, 1480, 1760, 2349], .07, 1.1, .085); ns(0, .03, .5, .03, 'highpass', 5000, 8000); bub(.05, 4, .4, .030); }, listen: function () { ch(0, [1760, 1480, 1175, 880], .07, 1.4, .034); ns(0, .10, 1.1, .035, 'highpass', 3200, 7000); },
      friend: function (kind) { ch(0, [587, 740, 880, 1175, 1480], .08, 1.2, .085); ns(0, .05, .5, .15, 'bandpass', 500, 1700, .7); bub(0, 14, .9, .05); if (kind === 'Dolphin') { tn(.40, .05, .26, .034, 'sine', 5200, 8600); tn(.72, .04, .30, .030, 'sine', 8400, 5400); for (var i = 0; i < 9; i++) ns(1.12 + i * .035, .0005, .008, .05, 'bandpass', 5200, 4800, 3); } },
      free: function () { FX.friend(); ch(.55, [880, 1109, 1319, 1760], .09, 1.3, .06); }, untied: function () { tn(0, .003, .12, .12, 'triangle', 440, 660); ns(0, .02, .3, .15, 'bandpass', 1400, 3200, 1); ch(.08, [880, 1175], .08, .7, .05); }, ride: function () { ns(0, .12, .9, .15, 'bandpass', 420, 1100, .7); ch(.05, [587, 880, 1175], .11, 1.1, .065); bub(.1, 8, .7, .04); },
      // ---- 場面 ----
      // はじまり：とぷんともぐる（dip）→ 波の下を走る（ひゅう、と風と水）→ とび出す（leap）。しずくが、ぱらぱら落ちる
      dip: function () { ns(0, .006, .34, .26, 'lowpass', 1900, 300); tn(0, .004, .20, .20, 'sine', 210, 92); bub(.06, 10, .5, .055); ns(.30, .9, 1.35, .15, 'bandpass', 420, 1700, .6); ns(.35, 1.1, .9, .06, 'highpass', 2600, 4800); },
      leap: function () { ns(0, .003, .20, .40, 'bandpass', 700, 2600, .6); ns(.01, .02, .95, .24, 'lowpass', 5200, 700); ns(.04, .10, 1.2, .09, 'highpass', 3000, 6500); tn(0, .004, .24, .26, 'sine', 165, 58); for (var i = 0; i < 16; i++) { var f = 1500 + 1700 * Math.random(); tn(.34 + .95 * Math.random(), .001, .045, .050 * (.4 + .6 * Math.random()), 'sine', f, f * 1.5); } ns(.80, .008, .5, .16, 'lowpass', 2000, 420); },
      dive: function () { ns(0, .006, .8, .42, 'lowpass', 2600, 220); ns(.02, .03, 1.3, .22, 'bandpass', 900, 250, .5); tn(0, .004, .30, .34, 'sine', 120, 42); bub(.15, 28, 1.7, .07); }, dark: function () { tn(0, .7, 3.4, .22, 'sine', 73.4, 55); tn(0, .6, 3.0, .035, 'sawtooth', 73.4, 73.4); ns(0, .9, 2.6, .20, 'lowpass', 300, 90); }, inside: function () { tn(0, .004, .6, .24, 'sine', 92, 46); ns(0, .01, .7, .18, 'lowpass', 520, 120); clang(.02, [311, 467, 733], 1.3, .030); },
      valve: function () { ns(0, .01, .9, .20, 'bandpass', 2600, 800, 1.2); tn(0, .002, .25, .11, 'square', 98, 62); clang(.02, [415, 622, 933, 1310], 1.0, .032); bub(.1, 16, 1.0, .05); ch(.34, [587, 880], .1, .8, .05); }, 'break': function () { tn(0, .003, .42, .46, 'sine', 108, 34); ns(0, .003, .55, .34, 'lowpass', 2400, 180); for (var i = 0; i < 7; i++) ns(.05 + .055 * i * rn(.3), .002, .07, .16, 'bandpass', 700 + 900 * Math.random(), 420, 1.1); bub(.1, 12, .7, .05); },
      crash: function () { tn(0, .004, 1.3, .5, 'sine', 84, 28); ns(0, .004, 1.8, .40, 'lowpass', 1500, 110); clang(0, [196, 277, 415, 587], 1.9, .055); for (var i = 0; i < 8; i++) ns(.78 + .15 * i, .003, .12, .22 * rn(.3), 'bandpass', 420 + 700 * Math.random(), 260, 1); bub(.2, 20, 1.4, .05); }, hush: function () { tn(0, .4, 2.4, .10, 'sine', 110, 55); }, knock: function () { [0, .34, .70].forEach(function (q) { tn(q, .001, .11, .30, 'sine', 330, 250); tn(q, .001, .24, .07, 'sine', 742, 735); ns(q, .001, .03, .14, 'bandpass', 1400, 900, 1.2); }); }, rescue: function () { ch(0, [587, 880], .16, 1.5, .045); },
      hand: function () { [50, 57, 62, 66, 69, 74].forEach(function (m, i) { note(.35 + i * .10, 'harp', m, .95 - .06 * i, 9); }); note(.95, 'cel', 78, .6, 7); bub(0, 5, .5, .03); }, rumble: function () { ns(0, 1.5, .5, .50, 'lowpass', 90, 280, .6); tn(0, 1.5, .4, .13, 'sawtooth', 32, 46); tn(0, 1.6, .25, .06, 'sine', 110, 440); for (var i = 0; i < 6; i++) tn(.20 + .26 * i * rn(.1), .02, .18, .045, 'sawtooth', 150 + 130 * Math.random(), 90); bub(.4, 16, 1.4, .04); },
      burst: function () { tn(0, .003, 1.0, .60, 'sine', 120, 26); ns(0, .003, 1.4, .46, 'lowpass', 4200, 180); ns(.02, .05, 2.0, .24, 'bandpass', 800, 3000, .6); ch(.04, [1760, 2349, 1397, 2093], .045, .7, .045); bub(.1, 44, 2.0, .07); tn(.70, .003, 1.0, .42, 'sine', 100, 28); ns(.70, .003, 1.2, .34, 'lowpass', 3000, 200); },
      tide: function () { ns(0, .5, 1.8, .26, 'bandpass', 300, 1600, .6); tn(0, .4, 1.6, .14, 'sine', 55, 110); bub(.1, 20, 1.2, .05); }, fall: function () { ns(0, .5, 2.8, .34, 'bandpass', 2200, 240, .5); tn(0, .3, 2.6, .10, 'sine', 294, 44); tn(1.7, .01, 1.3, .42, 'sine', 90, 30); ns(1.7, .02, 1.6, .26, 'lowpass', 1400, 150); bub(1.7, 34, 1.8, .06); }, still: function () { ns(0, .9, 2.6, .12, 'lowpass', 700, 110); }, lamps: function () { ch(0, [440, 587, 740], .34, 2.6, .030); },
      open: function () { tn(0, .003, .5, .18, 'sine', 196, 98); ns(0, .02, 1.0, .14, 'bandpass', 900, 4200, .6); bub(.05, 18, 1.4, .04); [50, 57, 62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90, 93].forEach(function (m, i) { note(.45 + i * .13, 'harp', m, .80 - .022 * i, 8); }); [[1.4, [50, 62, 66, 69, 74], 12], [5.6, [55, 62, 67, 71, 78], 9], [8.8, [50, 62, 69, 74], 6]].forEach(function (c) { c[1].forEach(function (m, i) { note(c[0] + .02 * i, i ? 'choir' : 'low', m, i ? .80 - .06 * i : .5, c[2]); }); }); [[3.0, 78], [3.7, 81], [4.4, 86], [6.6, 83], [7.4, 81], [9.0, 74]].forEach(function (q) { note(q[0], 'cel', q[1], .55, 7); }); },
      leave: function () { [[.25, 62], [.8, 69], [1.35, 74]].forEach(function (q) { note(q[0], 'harp', q[1], .7, 9); }); [[.4, [57, 62, 69], 3.4], [2.6, [55, 62, 67, 71], 7.0], [8.2, [57, 62, 66, 69], 6]].forEach(function (c) { c[1].forEach(function (m) { note(c[0], 'choir', m, .5, c[2]); }); }); }, rise: function () { ns(0, 2.4, 3.4, .16, 'bandpass', 300, 1500, .5); bub(.2, 34, 4.6, .042); }, shore: function () { ns(0, .01, 1.2, .32, 'bandpass', 1400, 700, .5); ns(0, .004, .6, .2, 'lowpass', 900, 300); for (var i = 0; i < 12; i++) { var f = 900 + 900 * Math.random(); tn(.3 + 1.3 * Math.random(), .002, .05, .035, 'sine', f, f * 1.6); } }, splash: function () { ns(0, .01, .9, .24, 'lowpass', 2200, 380); bub(.2, 14, 1.1, .045); }, last: function () { note(1.6, 'cel', 86, .5, 8); note(5.0, 'cel', 81, .34, 8); },
      zone: function () { [50, 57, 62, 69].forEach(function (m, i) { note(i * .07, 'harp', m, .55, 9); }); },
      // ---- 画面 ----
      ui: function () { be(0, 1175, .16, .05); }, next: function () { be(0, 1480, .09, .035); }, open_: function () { ch(0, [880, 1319], .05, .24, .05); }, go: function () { ch(0, [587, 880, 1175, 1760], .07, .9, .08); }, pick: function () { ch(0, [740, 880], .09, 1.0, .06); }, rank: function () { ch(0, [587, 740, 880, 1175, 1480, 1760], .10, 1.7, .08); }
    };
    // 効果音ごとの大きさ（dB）。t_level で測って、そろえる
    // 音ごとの大きさの直し（dB）。曲（どの場面も −20〜−21 dB くらい）とくらべて測って決めた（dev/ryugu/t_level.js）。k = ひとかきの出来ばえなどで分けるとき
    var GN = { stroke: 4, stroke3: 9, swap3: 9, no: 9, dash: 6, untied: 4, valve: 5, 'break': 2, dark: -6, fall: -5, crash: -1, burst: -1, faint: -2, hush: -2, still: 5, lamps: 2, rise: 3, splash: 5, last: 2, leave: 2, dip: 2, leap: 2.5, rescue: 3, ui: 13, next: 16, open_: 5, pick: 2, zone: 1 };
    A.FX = FX; A.GN = GN;
    A.play = function (n, a, b, c) { if (!live() || !FX[n]) return; var t = cx.currentTime; if (t - (late[n] === undefined ? -9 : late[n]) < .045) return; late[n] = t; A.log[n] = (A.log[n] || 0) + 1; T = t + .004; O = out; V = Math.pow(10, ((GN[n + a] !== undefined ? GN[n + a] : GN[n]) || 0) / 20); FX[n](a, b, c); };
    return A;
  };
})(typeof window !== 'undefined' ? window : globalThis);
