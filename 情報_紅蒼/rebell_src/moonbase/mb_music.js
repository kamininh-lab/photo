// 月の裏側: 音の係（曲を流す・この面の効果音を鳴らす・小さくする・消音）。音は mb_synth.js が作る
//   主人公の斬る音・跳ぶ音などは本編の効果音（10_codex_audio.js）がそのまま鳴る。ここは、曲と、この面だけの音
//   ブラウザーは「さわるまで音を出せない」ので、MB.unlock() で音の口を作る。それまでに頼んだ曲は覚えておく
//   音をつくる計算は Worker（うら側）で行い、できた順にもらう。Worker が使えない所では、その場で少しずつ作る
(function () {
  'use strict';
  var MB = window.MB, root = window, SR = 32000, S = MB.SCORE, SFX = MB.synthSrc(1000).SFX, HAS = {};
  SFX.forEach(function (n) { HAS[n] = 1; });
  var LEVEL = 0.62, MU = 0.67, SE = 0.55, HERO = -4.5;      // 全体・曲・この面の効果音と、本編の効果音（主人公の音）に足す dB。曲が -23 LUFS くらい、効果音が曲より大きくならないように、出口の音を測って決めた（dev/moonbase_cdp/replay.js の loud）
  // 音ごとの大きさ（書いていないものは 0.8）と、続けて鳴らすときの最短の間（秒）
  var VOL = { talk: 0.96, radio: 0.86, cut: 0.68, gem: 0.92, power: 1.17, 'break': 0.75, sun: 0.88, rewind: 0.74, rewoff: 0.77, gate: 0.65, lift: 0.66, hop: 0.5, splash: 0.67, sizzle: 0.6, alert: 1.15, mech: 0.68, pound: 0.77, spit: 1.05, dive: 0.57, roll: 0.71, gbreak: 0.86, shield: 0.63, beam: 0.59, trace: 0.48, drop: 0.75, glitch: 0.67, dash: 0.42, charge: 0.57, drone: 0.72, crack: 1.06, tunnel: 0.65, hush: 1.23, chime2: 0.87, tick: 1, emperor: 1.03 };
  var GAP = { talk: 0.05, hop: 0.1, alert: 0.12, mech: 0.12, spit: 0.08, pound: 0.08, trace: 0.12, drop: 0.1, shield: 0.15, gbreak: 0.1, crack: 0.12 };
  var DIP = { power: [0.35, 2.2], gem: [0.6, 0.8], gbreak: [0.7, 0.4], crack: [0.45, 1.0], cut: [0.1, 1.6], beam: [0.75, 0.6] };      // この音のあいだ、曲を小さく
  var KILL = { hush: ['tunnel'], chime2: ['hush'], tick: ['chime2', 'hush'] };      // 場面が先へ進んだら、前の長い音をひっこめる
  var MUTE = { chime: 1 };      // チャイムは、曲（school）の頭に入っている
  var NEXT = { moon: ['base'], base: ['forge', 'elite'], forge: ['library', 'elite'], library: ['ice'], ice: ['shikaku'], shikaku: ['school'], school: ['rank'] };      // つぎに要りそうな曲

  // ================================================================ 音をつくる仕事の列（Worker の中でも外でも、同じ形で動く。中で外の名前を使わない）
  MB.audioRun = function (SRC, post) {
    var SY = null, Q = []; function i16(a) { var n = a.length, b = new Int16Array(n), i, v; for (i = 0; i < n; i++) { v = a[i] * 32767; b[i] = v > 32767 ? 32767 : v < -32768 ? -32768 : v; } return b; } function rank(j) { return j.pr + (j.k === 'song' && j.i >= 3 ? 1.5 : 0); }
    return {
      take: function (d) { if (d.t === 'sfx') d.n.forEach(function (n) { Q.push({ k: 'sfx', n: n, pr: d.pr }); }); else if (d.t === 'song') Q.push({ k: 'song', n: d.n, id: d.id, S: d.S, pr: d.pr, i: 0, s: null }); else if (d.t === 'pr') Q.forEach(function (j) { if (j.id === d.id) j.pr = d.pr; }); else if (d.t === 'drop') Q = Q.filter(function (j) { return j.id !== d.id; }); },
      step: function () {
        if (!Q.length) return false; if (!SY) SY = SRC(32000); var b = 0, i, j, o, l, r; for (i = 1; i < Q.length; i++) if (rank(Q[i]) < rank(Q[b])) b = i; j = Q[b];
        if (j.k === 'sfx') { Q.splice(b, 1); o = SY.sfx(j.n); l = i16(o.l); r = i16(o.r); post({ t: 'sfx', n: j.n, l: l, r: r }, [l.buffer, r.buffer]); return Q.length > 0; }
        if (!j.s) { j.s = SY.song(j.S); post({ t: 'song', id: j.id, n: j.n, len: { n: j.s.n, k: j.s.k, loop: j.s.loop, total: j.s.total } }, []); } o = j.s.chunk(j.i); l = i16(o.l); r = i16(o.r); post({ t: 'chunk', id: j.id, n: j.n, i: j.i, l: l, r: r }, [l.buffer, r.buffer]); if (++j.i >= j.s.total) Q.splice(Q.indexOf(j), 1); return Q.length > 0;
      }
    };
  };
  function seq(L, j) { if (L.loop < 0) return j < L.total ? j : -1; if (j < L.n) return j; var m = (j - L.n) % (L.n - L.loop); return m < L.k ? L.n + m : L.loop + m; }      // 何番めの かたまりを流すか

  // ================================================================ 流す係
  var C = null, N = {}, mute = false, ducked = false, hid = false, want = null, cur = null, X = {}, T = {}, ids = 0, W = null, RUN = null, last = {}, live = [], useT = 0, started = false;
  function now() { return C ? C.currentTime : 0; }
  function go(p, v, k) { p.setTargetAtTime(v, now(), k || 0.03); }
  function got(m) { var t; if (m.t === 'sfx') { X[m.n] = { l: m.l, r: m.r, b: null }; return; } t = T[m.n]; if (!t || t.id !== m.id) return; if (m.t === 'song') t.len = m.len; else t.ch[m.i] = { l: m.l, r: m.r }; }
  function send(d) { if (W) W.postMessage(d); else RUN.take(d); }
  function ask(name, pr) {
    var t = T[name], L; if (!started) begin(); if (t) { t.used = ++useT; if (pr < t.pr) { t.pr = pr; send({ t: 'pr', id: t.id, pr: pr }); } return; } T[name] = { id: ++ids, n: name, ch: [], len: null, pr: pr, used: ++useT }; send({ t: 'song', id: ids, n: name, S: S[name], pr: pr });
    L = Object.keys(T).filter(function (n) { return S[n].loop !== -1 && n !== name && !(cur && cur.n === n) && n !== want; }).sort(function (a, b) { return T[a].used - T[b].used; }); while (L.length > 3) { var q = L.shift(); send({ t: 'drop', id: T[q].id }); delete T[q]; }      // 使っていない曲は、古い順に手ばなす
  }
  function local() { W = null; RUN = MB.audioRun(MB.synthSrc, got); send({ t: 'sfx', n: SFX.filter(function (n) { return !X[n]; }), pr: 1 }); Object.keys(T).forEach(function (n) { var t = T[n]; if (t.len && t.ch.filter(Boolean).length >= t.len.total) return; t.ch = []; t.len = null; send({ t: 'song', id: t.id, n: n, S: S[n], pr: t.pr }); }); }
  function begin() {
    started = true; if (root.Worker && root.Blob && root.URL) { try { var s = 'var R=(' + MB.audioRun + ')((' + MB.synthSrc + '),function(m,t){postMessage(m,t)}),T=0;function go(){T=0;if(R.step())T=setTimeout(go,0)}onmessage=function(e){R.take(e.data);if(!T)T=setTimeout(go,0)}'; W = new root.Worker(root.URL.createObjectURL(new root.Blob([s], { type: 'text/javascript' }))); W.onmessage = function (e) { got(e.data); }; W.onerror = function () { if (W) local(); }; } catch (e) { W = null; } }
    if (W) send({ t: 'sfx', n: SFX, pr: 1 }); else local(); ask('over', 2.4); root.setInterval(pump, 150);
  }

  // ---- 音の口（さわってから作る）
  MB.unlock = function () {
    if (C) { if (C.state !== 'running' && !hid) try { C.resume(); } catch (e) { } return; }
    try { C = new (root.AudioContext || root.webkitAudioContext)({ sampleRate: SR, latencyHint: 'interactive' }); } catch (e) { try { C = new (root.AudioContext || root.webkitAudioContext)(); } catch (e2) { C = null; return; } }
    N.ma = C.createGain(); N.mu = C.createGain(); N.dp = C.createGain(); N.du = C.createGain(); N.se = C.createGain(); N.mf = C.createBiquadFilter(); N.mf.type = 'lowpass'; N.mf.frequency.value = ducked ? 900 : 15000; N.mf.Q.value = 0.5; N.du.gain.value = ducked ? 0.42 : 1;
    N.mf.connect(N.dp); N.dp.connect(N.du); N.du.connect(N.mu); N.mu.connect(N.ma); N.se.connect(N.ma); N.ma.gain.value = mute ? 0 : LEVEL; N.mu.gain.value = MU; N.se.gain.value = SE;
    if (C.createWaveShaper) { var sh = C.createWaveShaper(), k = new Float32Array(2049), i, x; for (i = 0; i < 2049; i++) { x = (i / 1024 - 1) * 3; k[i] = Math.abs(x) < 0.62 ? x : (x < 0 ? -1 : 1) * (0.62 + 0.36 * Math.tanh((Math.abs(x) - 0.62) / 0.36)); } sh.curve = k; var pr = C.createGain(); pr.gain.value = 1 / 3; N.ma.connect(pr); pr.connect(sh); sh.connect(C.destination); } else N.ma.connect(C.destination);      // 重なって大きくなりすぎた所だけ、なめらかにおさえる
    if (C.state !== 'running') try { C.resume(); } catch (e) { } if (want) song(want);
  };
  function buffer(x) { var n = x.l.length, b = C.createBuffer(2, n, SR), a = b.getChannelData(0), c = b.getChannelData(1), i; for (i = 0; i < n; i++) { a[i] = x.l[i] / 32768; c[i] = x.r[i] / 32768; } return b; }

  // ---- 曲
  function feed(p) {
    var t = T[p.n], n = now(), ci, c, s; if (!t || !t.len) return; while (!p.done) { ci = seq(t.len, p.j); if (ci < 0) { p.done = true; break; } if (p.at > n + 1.4) break; c = t.ch[ci]; if (!c) break; if (!p.at || p.at < n + 0.01) p.at = Math.ceil((n + 0.06) * SR) / SR; s = C.createBufferSource(); s.buffer = buffer(c); s.connect(p.g); s.start(p.at); p.src.push({ s: s, e: p.at + s.buffer.duration }); p.at += s.buffer.duration; p.j++; }
    while (p.src.length && p.src[0].e < n - 0.5) { try { p.src[0].s.disconnect(); } catch (e) { } p.src.shift(); }
  }
  function stop(p, sec) { if (!p) return; var n = now(); p.done = true; p.g.gain.setValueAtTime(1, n); p.g.gain.linearRampToValueAtTime(0, n + sec); p.src.forEach(function (x) { try { x.s.stop(n + sec + 0.03); } catch (e) { } }); }
  function song(name) { if (!C) return; stop(cur, name ? 0.8 : 1.2); cur = null; if (name) { cur = { n: name, g: C.createGain(), j: 0, at: 0, src: [], done: false }; cur.g.connect(N.mf); feed(cur); } }
  MB.playSong = function (name) { if (name && !S[name]) name = null; want = name || null; if (want) { Object.keys(T).forEach(function (n) { var t = T[n]; if (n !== want && t.pr < 2.6) { t.pr = 2.6; send({ t: 'pr', id: t.id, pr: 2.6 }); } }); ask(want, 0); (NEXT[want] || []).forEach(function (n) { ask(n, 3); }); } song(want); };
  MB.prepSong = function (name) { if (S[name]) ask(name, 2); };
  function pump() { if (RUN) { var t = Date.now(); do { if (!RUN.step()) break; } while (Date.now() - t < 8); } if (C && cur) feed(cur); }
  function dip(name) { var d = DIP[name]; if (!d) return; N.dp.gain.cancelScheduledValues(now()); N.dp.gain.setTargetAtTime(d[0], now(), 0.04); N.dp.gain.setTargetAtTime(1, now() + d[1], 0.4); }

  // ---- 効果音。この面の音なら鳴らして true（まだ できていないときも true。本編の同じ名前の音とまざらないように）
  MB.sfx = function (name, o) {
    if (MUTE[name]) return true; if (!HAS[name]) return false; if (!C) return true; (KILL[name] || []).forEach(function (k) { live.forEach(function (q) { if (q.n === k) { q.g.gain.cancelScheduledValues(now()); go(q.g.gain, 0, 0.12); try { q.s.stop(now() + 0.7); } catch (e) { } } }); });
    var x = X[name], n = now(), v = (VOL[name] === undefined ? 0.8 : VOL[name]) * (o && o.v !== undefined ? o.v : 1), b, s, g; live = live.filter(function (q) { return q.e > n; }); if (!x || n - (last[name] === undefined ? -9 : last[name]) < (GAP[name] || 0.045)) return true; if (live.length >= 24 || (live.length >= 16 && v < 0.7)) return true; last[name] = n;
    b = x.b || buffer(x); if (x.l.length < SR * 1.6) x.b = b; s = C.createBufferSource(); s.buffer = b; if (o && o.r) s.playbackRate.value = o.r; g = C.createGain(); g.gain.value = v; s.connect(g); g.connect(N.se); s.onended = function () { try { g.disconnect(); } catch (e) { } }; s.start(n); live.push({ n: name, e: n + b.duration, g: g, s: s }); dip(name); return true;
  };

  // ---- 大きさ
  try { window.REBELL_AUDIO.setMix({ bgm: 0, sfx: HERO }); } catch (e) { }
  MB.duckSong = function (b) { ducked = !!b; if (!C) return; go(N.du.gain, ducked ? 0.42 : 1, 0.08); N.mf.frequency.cancelScheduledValues(now()); go(N.mf.frequency, ducked ? 900 : 15000, 0.1); };      // ポーズのあいだ・無線が切れた所: 曲が遠くなる
  MB.muteSong = function (b) { mute = !!b; if (C) go(N.ma.gain, mute ? 0 : LEVEL, 0.02); };
  MB.hideSong = function (b) { hid = !!b; if (!C) return; try { if (hid) C.suspend(); else C.resume(); } catch (e) { } };
  MB.audioInfo = function () { return { ctx: C ? C.state : null, rate: C ? C.sampleRate : 0, worker: !!W, sfx: Object.keys(X).length, of: SFX.length, want: want, cur: cur ? cur.n : null, j: cur ? cur.j : 0, mute: mute, duck: ducked, gain: C ? +N.ma.gain.value.toFixed(3) : null, tracks: Object.keys(T).map(function (n) { return n + ' ' + T[n].ch.filter(Boolean).length + '/' + (T[n].len ? T[n].len.total : '?'); }) }; };      // 確かめ用
  MB.audioNodes = function () { return C ? { ctx: C, mu: N.mu, se: N.se, ma: N.ma, level: LEVEL } : null; };
})();
