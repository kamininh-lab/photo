// 志布志「紅い月へ」: 音の係（曲を流す・効果音を鳴らす・大きさ・消音）
//   var A = M.newAudio({ mu, se, mute })。ブラウザーは「さわるまで音を出せない」ので、A.unlock() で音の口を作る。それまでに頼んだ曲は覚えておく
//   音をつくる計算は Worker（うら側）で行い、できた順にもらう。Worker が使えない所では、その場で少しずつ作る
//   A.music(名前 | null)・A.sfx(名前)・A.event(出来事, S)・A.frame(S, dt, mode)・A.duck(b)・A.vol('mu' | 'se', 0〜1)・A.mute(b)・A.hidden(b)
(function (root) {
  'use strict';
  var M = root.MOON, SR = 32000, clamp = M.clamp; M.SFX = M.synthSrc(1000).SFX;
  var LEVEL = 0.53;      // 全体の大きさ（−5.5 dB）。REBELL 本体の曲・効果音と同じくらいに聞こえるように、出口の大きさを測って決めた（dev/moon_cdp/loud.js）

  // ================================================================ 起きたこと → 効果音 [{ n 名前, v 大きさ, p 左右, r 高さ }]
  function up(n) { return Math.pow(2, n / 12); }
  var PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  function pent(n) { return up(PENT[clamp(Math.floor(n), 0, 10)] - 5); }
  // 船から見た左右と、遠さ。free（自由に飛ぶ区間）では、船の向きで左右を決める
  function put(e, S, L, far) {
    if (e.x === undefined || !S || !S.P) return L; var P = S.P, dx = e.x - P.x, dy = e.y - P.y, dz = e.z - P.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), r = S.mode === 'free' && P.b ? P.b.r : null, sd = r ? dx * r[0] + dy * r[1] + dz * r[2] : dx, p = clamp(sd / (Math.abs(d) * 0.55 + 14) * 0.8, -0.85, 0.85), g = 1 / (1 + Math.pow(d / (far || 150), 1.6)); if (!(g >= 0)) return L;
    L.forEach(function (o) { o.p = p; o.v = Math.max(0.02, o.v * g); }); return L;
  }
  function one(n, v, r, p) { return [{ n: n, v: v, r: r || 1, p: p || 0 }]; }
  function jit(e, k) { var h = Math.sin((e.x || 0) * 12.9898 + (e.y || 0) * 78.233 + (e.z || 0) * 3.7) * 43758.5453; return 1 + (h - Math.floor(h) - 0.5) * (k || 0.16); }
  var EV = {
    sunk:function(e,S){return put(e,S,one('boom2',.78,.79),2600);},
    detonate:function(e,S){
      return put(e,S,one('boom3',e.wing ? .72:1,e.wing ? .86:.66).concat(one('blast',.48,1.14)),3300);
    },
    shot: function (e) { return one(e.ch === 'a' ? 'shota' : 'shotk', e.ch === 'a' ? 0.30 : 0.32, 0.97 + Math.random() * 0.06); }, chg: function (e) { return e.ch === 'a' ? one('homing', 0.62 + 0.05 * Math.min(5, e.n || 0)) : one('bigshot', 0.85); }, chgok: function () { return one('charged', 0.60); }, lock: function (e) { return one('lock', 0.55, up(Math.min(8, e.n || 0) * 2 - 2)); },
    roll: function (e) { return one('roll', 0.62, 1, (e.d || 0) > 0 ? 0.3 : -0.3); }, refl: function (e, S) { return put(e, S, one('refl', 0.62, jit(e, 0.2))); }, swap: function (e) { return one(e.ch === 'a' ? 'swapa' : 'swapk', 0.66); }, kit: function () { return one('repair', 0.85); }, heal: function () { return one('heal', 0.75); }, getkit: function () { return one('item', 0.8); }, getcross: function () { return one('itembig', 0.9); },
    cross: function () { return one('crosscut', 1); }, crossboom: function () { return one('crossboom', 1); }, boost: function () { return one('boost', 0.70); }, brake: function () { return one('brake', 0.60); }, hot: function () { return one('hot', 0.7); }, acro: function () { return one('acro', 0.8); }, edge: function () { return one('edge', 0.9); },
    reel: function (e, S) { return e.s > 0.7 ? one('slam', 0.72 + 0.28 * e.s, jit(e, 0.14), S && S.P ? clamp((e.x - S.P.x) * 0.09, -0.5, 0.5) : 0) : []; }, graze: function (e) { var L = one('graze', 0.50 + 0.03 * Math.min(6, e.n || 1), pent(Math.min(10, (e.n || 1) - 1)) * 1.12, (e.side || 0) * 0.55); return e.roll ? L.concat(one('refl', 0.34, 1.3, (e.side || 0) * 0.4)) : L; }, whoosh: function (e) { return one('pass', 0.12 + 0.5 * (e.g || 0), 1.18 - 0.3 * clamp((e.big || 0) / 12, 0, 1) + 0.1 * Math.sin((e.x || 0) * 7), clamp((e.x || 0) * 0.13, -0.8, 0.8)); },      // ぶつかる・すれすれ・横をかすめる物
    hurt: function (e) { return one('hurt', clamp(0.6 + (e.d || 9) * 0.02, 0.6, 1), jit(e, 0.12)); }, dead: function () { return one('dead', 1); },
    hit: function (e, S) { return put(e, S, one(e.rock ? 'hitrock' : e.weak ? 'hitweak' : e.ch === 'a' ? 'hita' : 'hitk', e.weak ? 0.62 : 0.50, jit(e, 0.14)), 190); }, spark: function (e, S) { return e.clang ? put(e, S, one('clang', 0.42, jit(e, 0.18)), 190) : []; },
    boom: function (e, S) { var s = e.s || 1; return put(e, S, one(s < 1.7 ? 'boom1' : s < 3.4 ? 'boom2' : 'boom3', clamp(0.62 + s * 0.12, 0.6, 1), jit(e, 0.24)), 210); }, blast: function (e, S) { return put(e, S, one('blast', e.soft ? 0.3 : 0.75, jit(e)), 220); }, rock: function (e, S) { return put(e, S, one('rockbreak', clamp(0.45 + (e.r || 3) * 0.05, 0.45, 0.95), clamp(1.35 - (e.r || 3) * 0.06, 0.65, 1.3)), 170); },
    multi: function (e) { return one('multi', 0.62, pent((e.n || 2) - 1)); }, wipe: function (e) { return (e.n || 0) > 2 ? one('wipe', 0.62) : []; },
    eshot: function (e, S) { return e.w === 'fake' ? put(e, S, one('eshot', 0.16, 1.3), 160) : e.w === 'big' ? put(e, S, one('eshotbig', 0.85, jit(e)), 200) : e.w === 'mis' ? put(e, S, one('missile', 0.75, jit(e)), 180) : put(e, S, one('eshot', 0.50, jit(e, 0.2)), 150); },
    beamtele: function (e, S) { return put(e, S, one('beamtele', 0.8), e.big ? 4200 : 400); }, beam: function (e, S) { return put(e, S, one(e.big ? 'bigbeam' : 'beam', 1), e.big ? 4200 : 400); },      // 艦隊の太い光は、遠くからでも はっきり聞こえる
    act: function () { return one('fort', 0.9); }, light: function () { return one('phase', 0.6, 1.3); }, relay: function () { return one('genout', 0.6, 1.25); }, volley: function () { return one('salvo', 0.9); }, salvo: function (e, S) { return e.big || e.small || !e.a ? [] : put({ x: e.a[0], y: e.a[1], z: e.a[2] }, S, one('salvo', 0.42, 1.2), 240); },
    threat: function () { return one('help', 0.85); }, guarded: function () { return one('saved', 0.85); }, fishsaved: function () { return one('saved', 0.5, 1.22); }, allydown: function (e, S) { return put(e, S, one('boom3', 1, 0.8), 700); }, allyhurt: function (e, S) { return put(e, S, one('boom2', 0.9), 500); }, stage: function () { return one('phase', 0.95); }, hullbreak: function (e) { return one('snap', 1, e.id === 'geryon' ? 1 : 1.18); }, foe: function () { return one('warning', 0.8); }, cut: function (e, S) { return put(e, S, one('rockbreak', 0.95, 0.68).concat(one('shatter', 0.42, 1.3)), 420); }, fall: function (e, S) { return put(e, S, one('boom3', 1, 0.78).concat(one('creak', 0.95, 0.72)), 1500); }, crash: function (e, S) { return put(e, S, one('bigboom', 0.85, 0.92).concat(one('rockbreak', 0.8, 0.6)), 900); }, horn: function () { return one('horn', 0.95); }, suck: function (e, S) { return put(e.e || e, S, one('suck', 0.8), 260); }, stolen: function () { return one('stolen', 0.8); },
    frag: function (e) { return one('frag', 0.85, pent(((e.n || 1) - 1) % 6)); }, fragback: function () { return one('fragback', 0.9); }, ring: function (e) { return one('ring', 0.70, pent(Math.min(10, (e.n || 1) - 1))); }, ringmiss: function () { return one('ringmiss', 0.5); },
    help: function () { return one('help', 0.8); }, saved: function () { return one('saved', 0.75); }, wmout: function (e, S) { return put(e, S, one('wmout', 0.8), 260); },
    boss: function () { return one('warning', 0.95); }, phase: function () { return one('phase', 0.95); }, tired: function () { return one('tired', 0.8); }, bossdown: function () { return one('bossdown', 1); }, bigboom: function () { return one('bigboom', 1); }, gen: function () { return one('genout', 0.95); }, shielddown: function () { return one('shatter', 1); }, guard: function (e, S) { return put(e, S, one('guard', 0.6, jit(e, 0.1)), 220); },
    climb: function () { return one('climb', 0.8); }, burn: function () { return one('burn', 0.8); }, silence: function () { return one('silence', 0.95); }, trench: function () { return one('gate', 0.9); }, fort: function () { return one('fort', 0.95); }, out: function () { return one('whoosh', 0.9); }, holdout: function () { return one('whoosh', 0.9); }, snap: function (e, S) { return put(e, S, one('snap', 1, 1.1), 1500); }, clear: function () { return []; }, fill: function () { return []; }, say: function () { return []; }
  };
  var SV = { ram: 1, screech: 0.85, throw: 0.8, deny: 0.6, mine: 0.6, creak: 0.8 };
  M.sfxOf = function (e, S) { if (e.k === 'sfx') return e.x === undefined ? one(e.n, SV[e.n] || 0.85) : put(e, S, one(e.n, SV[e.n] || 0.85), 260); return EV[e.k] ? EV[e.k](e, S) : null; };

  // ================================================================ 音をつくる仕事の列（Worker の中でも外でも、同じ形で動く。中で外の名前を使わない）
  M.audioRun = function (SRC, post) {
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

  // ================================================================ 流す係
  var GAP = { hitk: 0.055, hita: 0.055, hitweak: 0.06, hitrock: 0.06, shotk: 0.05, shota: 0.05, eshot: 0.07, boom1: 0.05, boom2: 0.07, boom3: 0.12, clang: 0.07, refl: 0.06, lock: 0.03, missile: 0.08, hurt: 0.12, radio: 0.12, talk: 0.05, move: 0.03, guard: 0.08, rockbreak: 0.05, multi: 0.05, noise: 0.2, salvo: 0.5, pass: 0.08, slam: 0.2, graze: 0.06 };
  var DIP = { slam: [0.42, 0.3], warning: [0.35, 1.8], crosscut: [0.35, 1.2], crossboom: [0.45, 1.4], bossdown: [0.35, 4.2], bigboom: [0.2, 3.5], phase: [0.5, 1.2], dead: [0.3, 2], shatter: [0.5, 1], fort: [0.5, 2], rank: [0.18, 3.4], hurt: [0.72, 0.25], snap: [0.35, 3], horn: [0.5, 3.4], bigbeam: [0.7, 0.5] };
  var NEXT = { port: ['bay'], bay: ['run'], run: ['fleet3'], fleet: ['fleet2'], fleet2: ['fleet3'], fleet3: ['port', 'belt', 'light'], belt: ['fort'], light: ['fort'], fort: ['core'], core: ['escape'], escape: ['home'], home: [] };
  function seq(L, j) { if (L.loop < 0) return j < L.total ? j : -1; if (j < L.n) return j; var m = (j - L.n) % (L.n - L.loop); return m < L.k ? L.n + m : L.loop + m; }      // 何番めの かたまりを流すか
  M.newAudio = function (o) {
    o = o || {}; var A = {}, C = null, N = {}, vol = { mu: o.mu === undefined ? 0.8 : o.mu, se: o.se === undefined ? 0.8 : o.se }, mute = !!o.mute, ducked = false, hid = false, want = null, cur = null, jing = null, X = {}, T = {}, ids = 0, W = null, RUN = null, last = {}, live = [], loops = {}, eng = { v: 0, r: 1, w: 0, wr: 1 }, useT = 0, space = false, engT = 0;
    function lv(k) { return vol[k] * vol[k] * (k === 'mu' ? 0.92 : 1.0); }
    function now() { return C ? C.currentTime : 0; }
    function go(p, v, k) { p.setTargetAtTime(v, now(), k || 0.03); }

    // ---- 作ってもらう・受けとる
    function got(m) { var t; if (m.t === 'sfx') { X[m.n] = { l: m.l, r: m.r, b: null }; return; } t = T[m.n]; if (!t || t.id !== m.id) return; if (m.t === 'song') t.len = m.len; else t.ch[m.i] = { l: m.l, r: m.r }; }
    function send(d) { if (W) W.postMessage(d); else RUN.take(d); }
    function ask(name, pr) {
      var t = T[name], L; if (t) { t.used = ++useT; if (pr < t.pr) { t.pr = pr; send({ t: 'pr', id: t.id, pr: pr }); } return; } T[name] = { id: ++ids, n: name, ch: [], len: null, pr: pr, used: ++useT }; send({ t: 'song', id: ids, n: name, S: M.SCORE[name], pr: pr });
      L = Object.keys(T).filter(function (n) { return M.SCORE[n].loop !== -1 && n !== name && !(cur && cur.n === n) && n !== want; }).sort(function (a, b) { return T[a].used - T[b].used; }); while (L.length > 3) { var q = L.shift(); send({ t: 'drop', id: T[q].id }); delete T[q]; }      // 使っていない曲は、古い順に手ばなす
    }
    function local() { W = null; RUN = M.audioRun(M.synthSrc, got); send({ t: 'sfx', n: M.SFX.filter(function (n) { return !X[n]; }), pr: 1 }); Object.keys(T).forEach(function (n) { var t = T[n]; if (t.len && t.ch.filter(Boolean).length >= t.len.total) return; t.ch = []; t.len = null; send({ t: 'song', id: t.id, n: n, S: M.SCORE[n], pr: t.pr }); }); }
    function begin() {
      if (o.worker !== false && root.Worker && root.Blob && root.URL) { try { var s = 'var R=(' + M.audioRun + ')((' + M.synthSrc + '),function(m,t){postMessage(m,t)}),T=0;function go(){T=0;if(R.step())T=setTimeout(go,0)}onmessage=function(e){R.take(e.data);if(!T)T=setTimeout(go,0)}'; W = new root.Worker(root.URL.createObjectURL(new root.Blob([s], { type: 'text/javascript' }))); W.onmessage = function (e) { got(e.data); }; W.onerror = function () { if (W) local(); }; } catch (e) { W = null; } }
      if (W) send({ t: 'sfx', n: M.SFX, pr: 1 }); else local(); ['clear', 'lost', 'rank'].forEach(function (n) { ask(n, 2.4); });
    }

    // ---- 音の口（さわってから作る）
    A.unlock = function () {
      if (C) { if (C.state !== 'running' && !hid) try { C.resume(); } catch (e) { } return; }
      try { C = o.ctx ? o.ctx() : new (root.AudioContext || root.webkitAudioContext)({ sampleRate: SR, latencyHint: 'interactive' }); } catch (e) { try { C = new (root.AudioContext || root.webkitAudioContext)(); } catch (e2) { C = null; return; } }
      N.ma = C.createGain(); N.mu = C.createGain(); N.dp = C.createGain(); N.du = C.createGain(); N.se = C.createGain(); N.mf = C.createBiquadFilter(); N.mf.type = 'lowpass'; N.mf.frequency.value = 15000; N.mf.Q.value = 0.5;
      N.mf.connect(N.dp); N.dp.connect(N.du); N.du.connect(N.mu); N.mu.connect(N.ma); N.se.connect(N.ma); N.ma.gain.value = mute ? 0 : LEVEL; N.mu.gain.value = lv('mu'); N.se.gain.value = lv('se');
      if (C.createWaveShaper) { var sh = C.createWaveShaper(), k = new Float32Array(2049), i, x; for (i = 0; i < 2049; i++) { x = (i / 1024 - 1) * 3; k[i] = Math.abs(x) < 0.62 ? x : (x < 0 ? -1 : 1) * (0.62 + 0.36 * Math.tanh((Math.abs(x) - 0.62) / 0.36)); } sh.curve = k; var pr = C.createGain(); pr.gain.value = 1 / 3; N.ma.connect(pr); pr.connect(sh); sh.connect(C.destination); } else N.ma.connect(C.destination);      // 重なって大きくなりすぎた所だけ、なめらかにおさえる
      if (C.state !== 'running') try { C.resume(); } catch (e) { } if (want) A.music(want, true);
    };
    function buffer(x) { var n = x.l.length, b = C.createBuffer(2, n, SR), a = b.getChannelData(0), c = b.getChannelData(1), i; for (i = 0; i < n; i++) { a[i] = x.l[i] / 32768; c[i] = x.r[i] / 32768; } return b; }

    // ---- 曲
    function open(name) { var g = C.createGain(); g.connect(N.mf); return { n: name, g: g, j: 0, at: 0, src: [], done: false }; }
    function feed(p) {
      var t = T[p.n], n = now(), ci, c, s; if (!t || !t.len) return; while (!p.done) { ci = seq(t.len, p.j); if (ci < 0) { p.done = true; break; } if (p.at > n + 1.4) break; c = t.ch[ci]; if (!c) break; if (!p.at || p.at < n + 0.01) p.at = Math.ceil((n + 0.06) * SR) / SR; s = C.createBufferSource(); s.buffer = buffer(c); s.connect(p.g); s.isMusic = true; s.track = p.n; s.chunk = ci; s.start(p.at); p.src.push({ s: s, e: p.at + s.buffer.duration }); p.at += s.buffer.duration; p.j++; }
      while (p.src.length && p.src[0].e < n - 0.5) { try { p.src[0].s.disconnect(); } catch (e) { } p.src.shift(); }
    }
    function stop(p, sec) { if (!p) return; var n = now(); p.done = true; p.g.gain.setValueAtTime(1, n); p.g.gain.linearRampToValueAtTime(0, n + sec); p.src.forEach(function (x) { try { x.s.stop(n + sec + 0.03); } catch (e) { } }); }
    A.music = function (name, again) {
      if (name && !M.SCORE[name]) return; if (name && name === want && !again) { ask(name, 0); return; } want = name || null; if (want) { ask(want, 0); (NEXT[want] || []).forEach(function (n) { ask(n, 3); }); } if (!C) return;
      stop(cur, 0.8); cur = null; if (jing) { stop(jing, 0.7); jing = null; } space = false; N.mf.frequency.cancelScheduledValues(now()); go(N.mf.frequency, ducked ? 900 : 15000, 0.1); if (want) { cur = open(want); feed(cur); }
    };
    function jingle(name) { ask(name, 0); if (!C) return; if (jing) stop(jing, 0.1); if (name !== 'rank') { stop(cur, 0.35); cur = null; want = null; } else dip(name); jing = open(name); if (name === 'rank') { jing.g.disconnect(); jing.g.connect(N.du); } feed(jing); }
    function dip(name) { var d = DIP[name]; if (!d || !C) return; N.dp.gain.cancelScheduledValues(now()); N.dp.gain.setTargetAtTime(d[0], now(), 0.04); N.dp.gain.setTargetAtTime(1, now() + d[1], 0.4); }

    // ---- 効果音
    function play(name, v, p, r) {
      var x = X[name], n = now(), b, s, g, q; if (!x || !(v > 0.012)) return; if (n - (last[name] === undefined ? -9 : last[name]) < (GAP[name] || 0.045)) return; live = live.filter(function (t) { return t > n; }); if (live.length >= 30 || (live.length >= 20 && v < 0.7)) return; last[name] = n;
      b = x.b || buffer(x); if (x.l.length < SR * 1.6) x.b = b; s = C.createBufferSource(); s.buffer = b; s.playbackRate.value = r || 1; g = C.createGain(); g.gain.value = v; s.connect(g); if (p && C.createStereoPanner) { q = C.createStereoPanner(); q.pan.value = p; g.connect(q); q.connect(N.se); } else g.connect(N.se); s.onended = function () { try { g.disconnect(); if (q) q.disconnect(); } catch (e) { } }; s.start(n); live.push(n + b.duration / (r || 1)); dip(name);
    }
    A.sfx = function (name, v, p, r) { if (M.SCORE[name] && M.SCORE[name].loop === -1) { jingle(name); return; } if (C) play(name, v === undefined ? 0.72 : v, p, r); };
    A.event = function (e, S) {
      var L = C && M.sfxOf(e, S), i; if (e.k === 'silence' && C) { space = true; go(N.mf.frequency, 380, 0.22); N.mf.frequency.setTargetAtTime(15000, now() + 3.4, 1.2); }      // 大気をぬけた: 音が遠のいて、もどってくる
      if (L) for (i = 0; i < L.length; i++) play(L[i].n, L[i].v, L[i].p, L[i].r);
    };

    // ---- 鳴りつづける音（エンジン・風）と、毎コマの用意
    function loop(n) { var L = loops[n]; if (L || !X[n]) return L; L = loops[n] = { s: C.createBufferSource(), g: C.createGain() }; L.s.buffer = buffer(X[n]); L.s.loop = true; L.g.gain.value = 0; L.s.connect(L.g); L.g.connect(N.se); L.s.start(now()); return L; }
    A.frame = function (S, dt, mode) {
      if (!C) return; var P = S && S.P, on = P && mode === 'play' && !S.over, fr = S && S.mode === 'free', sp = P ? (fr ? P.sp / 78 : S.v / Math.max(1, S.base || S.v || 1)) : 1; if (!(sp > 0)) sp = 1; var out = space || (S && S.id !== 'bay'), al = S && S.id === 'bay' && !space ? 1 : 0, rush = on && !fr && !space && S.id !== 'core' ? clamp((S.v - 50) / 130, 0, 1.4) : 0, fl = on ? S.flow || 0 : 0;      // rush = 風を切る速さ（宇宙でも、流れる砂の光をかき分ける音として鳴らす）
      eng.v = on ? (out ? 0.10 : 0.13) + clamp(sp - 1, 0, 1) * 0.13 : 0; eng.r = clamp(0.62 + sp * 0.42, 0.7, 1.7); eng.w = (on && al ? 0.06 : 0) + rush * (0.15 + 0.10 * fl); eng.wr = 0.86 + 0.34 * rush + 0.08 * fl; engT -= dt || 0; if (engT > 0 && on) return; engT = 0.05; var a = loop('eng'), b = eng.w > 0 || loops.wind ? loop('wind') : null; if (a) { go(a.g.gain, eng.v, 0.07); go(a.s.playbackRate, eng.r, 0.09); } if (b) { go(b.g.gain, eng.w, 0.12); go(b.s.playbackRate, eng.wr, 0.12); } A.pump(4);
    };
    // 曲のつづきを並べる（1.4 秒先まで）。Worker がないときは、ここで音も作る
    A.pump = function (ms) { if (RUN) { var t = Date.now(), lim = ms || 6; do { if (!RUN.step()) break; } while (Date.now() - t < lim); } if (!C) return; if (cur) feed(cur); if (jing) { feed(jing); if (jing.done && !jing.src.length) jing = null; } };

    // ---- 大きさ
    A.duck = function (b) { ducked = !!b; if (!C) return; go(N.du.gain, ducked ? 0.42 : 1, 0.08); N.mf.frequency.cancelScheduledValues(now()); go(N.mf.frequency, ducked ? 900 : 15000, 0.1); };
    A.vol = function (k, v) { vol[k] = clamp(v, 0, 1); if (C) go(N[k].gain, lv(k)); };
    A.mute = function (b) { mute = !!b; if (C) go(N.ma.gain, mute ? 0 : LEVEL, 0.02); }; A.muted = function () { return mute; };
    A.hidden = function (b) { hid = !!b; if (!C) return; try { if (hid) C.suspend(); else C.resume(); } catch (e) { } };
    A.level = function () { return { master: mute ? 0 : LEVEL, mu: lv('mu'), se: lv('se'), duck: ducked ? 0.42 : 1, eng: eng.v, engr: eng.r, wind: eng.w, windr: eng.wr }; };
    A.probe = function () { if (!C || !C.createAnalyser) return null; if (!N.an) { N.an = C.createAnalyser(); N.an.fftSize = 8192; N.ma.connect(N.an); } var b = new Float32Array(8192), i, e = 0, pk = 0; N.an.getFloatTimeDomainData(b); for (i = 0; i < 8192; i++) { e += b[i] * b[i]; pk = Math.max(pk, Math.abs(b[i])); } return { db: +(10 * Math.log10(e / 8192 + 1e-12)).toFixed(1), pk: +pk.toFixed(2) }; };      // 確かめ用: いま出ている音の大きさ
    A.info = function () { return { ctx: C ? C.state : null, rate: C ? C.sampleRate : 0, worker: !!W, sfx: Object.keys(X).length, of: M.SFX.length, want: want, cur: cur ? cur.n + ' ' + cur.j : null, jing: jing ? jing.n + ' ' + jing.j : null, tracks: Object.keys(T).map(function (n) { return n + ' ' + T[n].ch.filter(Boolean).length + '/' + (T[n].len ? T[n].len.total : '?'); }) }; };
    begin(); if (root.setInterval && o.worker !== false) root.setInterval(function () { A.pump(8); }, 150); return A;
  };
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis);
