// 進み方の決まり：道のどこにいるか・旗・写真・龍の光・記録・落ちた回数・てっぺん・その先（空の果て）・評価・端末への保存。画面には触らない（Node でも動く）
//   分かれ道：F.lane いまの道（番号）・F.nexts つぎに行ける所の全部・F.next そのうち、いま向いている所・F.fork 分かれ道の上か。通りきった道は run.ways（この回）と rec.ways（ずっと）
//   var F = UP.newFlow(W, P, { load(), save(字), on(名前, 中身), pev(体の知らせ) })
//   F.begin() はじめから / F.resume() 旗から / F.tick(dt, I) 1 きざみ / F.back() 旗へもどる / F.endless() その先へ / F.result() 評価
(function (G) {
  'use strict';
  var UP = G.UP, K = UP.K, cl = UP.cl, VER = 1;
  // ほんとうの高さとくらべる（出典で確かめた物だけ）
  UP.MARKS = [[107, '城山と、おなじ高さ'], [333, '東京タワーと、おなじ高さ'], [470, '龍の光の、オーロラ'], [634, '東京スカイツリーと、おなじ高さ'], [668, '空の果ての、夜明け'], [924, '開聞岳と、おなじ高さ'], [1117, '桜島と、おなじ高さ'], [1300, '宇宙のふち'], [1700, '霧島の韓国岳と、おなじ高さ']];
  function num(v, max, d) { return typeof v === 'number' && isFinite(v) && v >= 0 ? Math.min(max, v) : d || 0; }
  function digs(a, n) { var r = [], i, v; for (i = 0; i < n; i++) { v = a ? +a[i] : 0; r.push(v >= 1 && v <= 7 ? Math.floor(v) : 0); } return r; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function bits(a, n) { var r = [], i; for (i = 0; i < n; i++) r.push(a && (a[i] === 1 || a[i] === '1') ? 1 : 0); return r; }

  UP.newFlow = function (W, P, o) {
    for (var fi = W.flags.length - 1; fi >= 0; fi--) if (W.flags[fi].small) W.flags.splice(fi, 1);
    o = o || {}; var F = { mode: 'title', run: null, rec: { best: 0, clear: 0, rank: '', time: 0, end: 0, ways: bits(null, 18) }, at: -1, next: null, need: 'j', nexts: [], fork: false, lane: 0, cur: null, look: null, vis: {}, still: 0, near: -1, zone: -1, hint: 0, old: 0, broke: false, en: null, drop: 0, W: W, P: P }, NF = W.flags.length, NP = W.photos.length, NL = W.lights.length, NC = W.cuts.length, NW = 18, stay = 0, top = 0, cutT = -9, told = -1, toldT = -9, mids = {};
    W.route.forEach(function (n, i) { if (n.it.ri === undefined) n.it.ri = i; });
    function say(k, d) { if (o.on) o.on(k, d || {}); }
    function fresh() { return { t: 0, backs: 0, falls: 0, hi: 0, flags: bits(null, NF), photos: bits(null, NP), lights: bits(null, NL), cuts: bits(null, NC), ways: bits(null, NW), zf: [0, 0, 0, 0, 0, 0], sm: [0, 0, 0, 0, 0, 0], drop: 0, who: 0, mk: 0, seen: 0 }; }
    // 層のまん中の、動かない足場（3 回落ちたら、ここに小さな旗を立てる）
    function mid(i, no) { var key = i * 3 + no; if (key in mids) return mids[key]; var a = UP.ZONES[i].y, b = i < 5 ? UP.ZONES[i + 1].y : UP.TOP, m = (a + b) / 2, best = null, d = 1e9, l = W.lane && W.lane[key]; (l ? l.nodes : no ? [] : W.route).forEach(function (n) { var q = n.it.o; if (n.zone !== i || n.any || n.vent || q.mv || q.launch || q.geyser || q.bubble || q.car || q.tone !== undefined || q.crumble || q.sink || q.lift || q.blink || q.bounce || q.belt || q.slip || W.wind(n.it.x, n.it.y + 0.6, n.it.z).up > 0 || W.flags.some(function (f) { return f.it === n.it; })) return; var b0 = n.it.b[0], s = b0.t === 'cyl' ? b0.r : Math.min(b0.hx, b0.hz); if (b0.t === 'ramp' || s < 0.8) return; var e = Math.abs(n.it.y - m); if (e < d) { d = e; best = n.it; } }); return mids[key] = best; }
    F.midOf = mid; F.mid = UP.ZONES.map(function (z, i) { return mid(i, 0); });

    // ---------- 端末への保存 ----------
    function live() { return /^(play|photo|top|talk)$/.test(F.mode); }      // 上っている途中（空の果て・はじめの画面では、取っておいた続き F.sv を残す）
    function keep() { var r = live() ? F.run : F.sv, t = { v: VER, rec: F.rec, run: null }; if (r) { t.run = {}; for (var k in r) t.run[k] = Array.isArray(r[k]) ? r[k].join('') : r[k]; t.run.zf = r.zf.join(','); } try { if (o.save) o.save(JSON.stringify(t)); } catch (e) { } } F.keep = keep;
    function read() {
      var d = null, r, q; try { d = JSON.parse((o.load && o.load()) || 'null'); } catch (e) { } if (!d || typeof d !== 'object' || d.v !== VER) return null; q = d.rec || {}; r = { rec: { best: num(q.best, 1e5), clear: q.clear ? 1 : 0, rank: /^[SABCD]$/.test(q.rank) ? q.rank : '', time: num(q.time, 1e6), end: num(q.end, 1e5), ways: bits(q.ways, NW) }, run: null }; q = d.run;
      if (q && typeof q === 'object') { var f = fresh(); ['t', 'backs', 'falls', 'hi', 'drop', 'mk', 'seen'].forEach(function (k) { f[k] = num(q[k], 1e6); }); f.who = q.who === 1 ? 1 : 0; f.flags = bits(q.flags, NF); f.photos = bits(q.photos, NP); f.lights = bits(q.lights, NL); f.cuts = bits(q.cuts, NC); f.ways = bits(q.ways, NW); f.sm = digs(q.sm, 6); f.zf = String(q.zf || '').split(',').concat(['0', '0', '0', '0', '0', '0']).slice(0, 6).map(function (v) { return num(+v, 99); }); r.run = f; } return r;
    }
    var s0 = read(); if (s0) { F.rec = s0.rec; F.sv = s0.run; }
    // つづきがあるか：さわった旗のうち、いちばん高い所
    F.saved = function () { var r = F.sv, i, b = -1; if (!r) return null; for (i = 0; i < NF; i++) if (r.flags[i]) b = i; var h = b < 0 ? 0 : W.flags[b].y, nm = b < 0 ? '' : W.flags[b].name; r.sm.forEach(function (v, z) { for (var k = 0; k < 3; k++) { var m = v >> k & 1 ? mid(z, k) : null; if (m && r.hi >= m.by && m.by > h) { h = m.by; nm = UP.ZONES[z].name; } } }); return h > 1 ? { y: Math.round(h), name: nm, t: r.t } : null; };

    // ---------- 始める ----------
    function dress() { // 旗・写真・光を、記録どおりに
      var r = F.run; W.flags.length = NF; W.flags.forEach(function (f, i) { f.on = r.flags[i] ? 1 : 0; }); W.photos.forEach(function (q, i) { q.got = !!r.photos[i]; }); W.lights.forEach(function (q, i) { q.got = !!r.lights[i]; q.mx = q.my = q.mz = 0; }); r.sm.forEach(function (v, z) { for (var k = 0; k < 3; k++) if (v >> k & 1) small(z, k); });
    }
    function small(z, no) { var it = mid(z, no || 0); if (!it || W.flags.some(function (f) { return f.it === it; })) return null; var f = { n: W.flags.length, x: it.x, y: it.y, z: it.z, yaw: it.yaw, it: it, name: UP.ZONES[z].name + 'のとちゅう', zone: z, small: 1, on: F.run.hi >= it.y ? 1 : 0 }; W.flags.push(f); return f; }
    function clean() { F.still = 0; F.near = -1; F.hint = 0; F.drop = 0; stay = top = 0; cutT = -9; F.en = null; F.old = F.rec.best; F.broke = F.old < 5; F.vis = {}; F.lane = 0; told = -1; toldT = -9; F.cur = null; F.nexts = []; F.fork = false; }
    F.begin = function () { F.run = fresh(); F.sv = null; F.mode = 'play'; W.reset(0); clean(); dress(); var s = W.start; P.put(s.x, s.y, s.z, s.yaw); P.who = 0; F.zone = -1; aim(null); keep(); };
    F.resume = function () { if (!F.sv) { F.begin(); return false; } F.run = F.sv; F.sv = null; F.mode = 'play'; W.reset(0); clean(); dress(); P.who = F.run.who; F.zone = -1; to(F.flag()); keep(); return true; };
    // さわった旗のうち、いちばん高い物
    F.flag = function () { var b = null; W.flags.forEach(function (f) { if (f.on && (!b || f.y > b.y)) b = f; }); return b; };
    function to(f) { var s = f || W.start, n; if (f) { var NX = (f.it.nx || []).filter(function (e) { return !e.x; }), q = (NX.filter(function (e) { return e.lane === F.lane; })[0] || NX[0] || { n: { it: null } }).n.it, dx = (q ? q.x : f.it.x) - f.x, dz = (q ? q.z : f.it.z) - f.z, l = Math.hypot(dx, dz) || 1, y = Math.atan2(dx, dz); P.put(f.x + dx / l * 0.85, f.y, f.z + dz / l * 0.85, y); } else P.put(s.x, s.y, s.z, s.yaw); stay = 0; F.drop = 0; n = P.gnd && P.gnd.it; aim(n || null); }
    // 旗へもどる（落ちているとちゅうでも）
    F.back = function () { if (F.mode !== 'play') return false; var f = F.flag(); F.run.backs++; if (P.falling || P.top - P.y > K.LONG) fell(P.top); to(f); say('back', { flag: f }); keep(); return true; };

    // ---------- つぎの足場 ----------
    //   ふつうの足場 = 書いてある行き先（it.nx）。渡り板 = 来たほうと反対の道。写真の所など、行き先の無い物の上 = いままでの行き先のまま（遠くへ落ちていたら、いちばん近い上の足場）
    function aim(it) {
      var L, i, q, d, b, bd; if (it !== F.cur || !it) F.still = 0; if (F.en) { i = it && it.en !== undefined ? it.en : -1; F.at = i; F.cur = it; q = F.en.route[i + 1]; F.next = q ? q.it : null; F.need = q ? q.need : 'j'; F.nexts = []; F.fork = false; return; }
      F.at = it ? (it.ri === undefined ? -2 : it.ri) : -1; L = it ? it.nx : W.nx0; if (it && it.x0) { L = []; W.links.forEach(function (k) { if (k.it === it) { q = W.lane[k.b[0]].nodes[k.b[1]]; if (!F.cur || q.it !== F.cur) L.push({ n: q, lane: q.lane, need: 'j', x: 1 }); } }); L = L.slice(0, 1); }
      if (!L) { if (F.next && P.y > F.next.by - 7 && F.next.by > P.y - 1) { return; } bd = 1e9; W.lanes.forEach(function (l) { l.nodes.forEach(function (n) { d = n.it.by - P.y; if (d < 0.3 || d > 9) return; d = d * 1.6 + Math.hypot(n.it.x - P.x, n.it.z - P.z); if (d < bd) { bd = d; b = n; } }); }); L = b ? [{ n: b, lane: b.lane, need: b.need }] : []; }
      F.cur = it; F.nexts = L; F.fork = L.filter(function (e) { return !e.x; }).length > 1; pick();
    }
    // 行き先が 2 つ以上ある所では、向いているほう（カメラの向き、無ければ体の向き）の道をえらぶ。ふつうは、いまの道のつづき
    function pick() {
      var L = F.nexts, b = null, bs = -9, a = F.look === null ? P.yaw : F.look; if (F.pin && F.fork && P.t < F.pinT && L.indexOf(F.pin) >= 0) b = F.pin; else L.forEach(function (e) { if (e.x && L.length > 1) return; var q = e.n.it, dx = q.x - P.x, dz = q.z - P.z, l = Math.hypot(dx, dz) || 1, s = F.fork ? (dx * Math.sin(a) + dz * Math.cos(a)) / l + (F.pk === e ? 0.12 : 0) : e.lane === F.lane ? 1 : 0; if (s > bs) { bs = s; b = e; } }); F.pk = b; F.next = b ? b.n.it : null; F.need = b ? b.need : 'j';
    } F.pick = pick;
    F.turn = function () { var L = F.nexts.filter(function (e) { return !e.x; }), i = L.indexOf(F.pk); if (!F.fork || L.length < 2) return; F.pin = L[(i + 1) % L.length]; F.pinT = P.t + 0.9; pick(); };
    // 足場にのった：いまの道をおぼえる。道に入ったら名前を知らせ、旗に着いたら、通りきったかを見る
    function enter(it) {
      var nd = it.nd, l, r = F.run, z, c, N, i; if (!nd || !W.lane) return; l = W.lane[nd.lane]; z = nd.zone; if (!l.no && nd === l.nodes[l.nodes.length - 1]) {
        l = W.lane[F.lane]; if (l.zone !== z) return; F.vis[l.id] = F.vis[l.id] || {}; N = l.nodes.length; for (c = 0, i = Math.floor(N / 2); i < N; i++) c += F.vis[l.id][i] || 0; if (!l.no) c++; if (c < (N - Math.floor(N / 2)) * 0.5 || r.ways[l.id]) return; r.ways[l.id] = 1; i = !F.rec.ways[l.id]; F.rec.ways[l.id] = 1; say('wayend', { lane: l, first: i, got: sum(F.rec.ways) }); keep(); return; }
      i = l.nodes.indexOf(nd); c = F.lane !== l.id; F.lane = l.id; (F.vis[l.id] = F.vis[l.id] || {})[i] = 1; if (told !== l.id && (i < 2 || c && P.t - toldT > 5 && F.xing)) { told = l.id; toldT = P.t; say('way', { lane: l, first: !F.rec.ways[l.id], n: i }); }
    }
    F.aim = aim;
    function fell(y) { var z = UP.zoneAt(y - 0.5), r = F.run, f; r.falls++; r.zf[z]++; var l = W.lane && W.lane[F.lane], no = l && l.zone === z ? l.no : 0; if (r.zf[z] >= 3 && !(r.sm[z] >> no & 1) && mid(z, no)) { r.sm[z] |= 1 << no; r.zf[z] = 0; f = small(z, no); if (f) say('helper', { flag: f, zone: z }); } }

    // ---------- 体の知らせ ----------
    function on(e) {
      var it = e.b && e.b.it; switch (e.k) {
        case 'land': case 'step': case 'climb': case 'bounce': if (e.b) { if (e.b === W.floor) { if (!F.en) aim(null); F.xing = 0; } else if (it) { if (!F.en) enter(it); F.xing = it.x0 ? 1 : 0; aim(it); } } if (e.d > K.LONG && !F.en) { fell(P.y + e.d); F.run.drop = Math.max(F.run.drop, e.d); say('lost', { d: e.d }); keep(); } break;
        case 'fall': say('fall', { y: e.y }); break;
        // 線にのった：着く先へ
        case 'ride': if (F.en || !e.r.to || !e.r.to.nd) break; F.nexts = [{ n: e.r.to.nd, lane: e.r.to.nd.lane, need: 'z' }]; F.fork = false; F.cur = null; F.still = 0; F.xing = 0; pick(); break;
        // 近道の風にのった
        case 'updraft': var w = W.wind(P.x, P.y + 0.6, P.z).w; if (!w || w.cut === undefined || F.en) break; if (P.t - cutT > 4) { var c = W.cuts[w.cut], fs = !F.run.cuts[w.cut]; F.run.cuts[w.cut] = 1; say('cut', { n: w.cut, up: c.up, first: fs, got: F.run.cuts.reduce(function (a, b) { return a + b; }, 0) }); } cutT = P.t; break;
      }
    }
    // ---------- 1 きざみ ----------
    F.tick = function (dt, I) {
      if (F.mode !== 'play' && F.mode !== 'endless') return; var r = F.run, L, i, e; W.step(dt); P.step(dt, I); if (F.mode === 'play') r.t += dt; L = P.ev.slice(); P.ev.length = 0; for (i = 0; i < L.length; i++) { e = L[i]; on(e); if (o.pev) o.pev(e); }
      if (F.fork && P.st === 'ground') pick(); F.still += dt; F.hint = Math.max(0, F.hint - dt); F.drop = P.st === 'ground' || P.st === 'climb' ? 0 : Math.max(0, P.top - P.y); r.who = P.who; if (F.mode === 'endless') { beyond(dt); return; } climbUp(dt);
    };
    function climbUp(dt) {
      var r = F.run, g = P.st === 'ground', y = P.y, z, i, d, q; if (g && y > r.hi) { r.hi = y; if (y > F.rec.best) F.rec.best = y; if (!F.broke && y > F.old) { F.broke = true; say('best', { y: y, old: F.old }); } }
      z = UP.zoneAt(y); if (g && z !== F.zone) { var nw = !(r.seen & (1 << z)); F.zone = z; r.seen |= 1 << z; say('zone', { zone: z, first: nw }); }
      if (g) while (r.mk < UP.MARKS.length && r.hi >= UP.MARKS[r.mk][0]) { say('mark', { y: UP.MARKS[r.mk][0], text: UP.MARKS[r.mk][1] }); r.mk++; }
      lights(dt, r.lights);
      // 旗
      F.near = -1; for (i = 0; i < W.flags.length; i++) { q = W.flags[i]; if (Math.abs(q.y - y) > 0.8 || !g) continue; d = Math.hypot(P.x - q.x, P.z - q.z); if ((d < 2.0 || P.gnd && P.gnd.it === q.it) && !q.on) { q.on = 1; if (i < NF) r.flags[i] = 1; say('flag', { flag: q, n: i }); keep(); } if (q.on && d < 3.4) F.near = i; }
      // 写真・てっぺん
      q = g && P.gnd ? P.gnd.it : null; stay = q && P.lock <= 0 ? stay + dt : 0; if (q !== F.on) { F.on = q; stay = 0; } if (q && stay > 0.40) { for (i = 0; i < NP; i++) if (W.photos[i].it === q && !r.photos[i]) { r.photos[i] = 1; W.photos[i].got = true; F.mode = 'photo'; stay = 0; keep(); say('photo', { n: i, photo: W.photos[i] }); return; } if (q.ri === W.route.length - 1 && !top) { top = 1; F.mode = 'top'; F.rec.clear = 1; say('top', {}); keep(); } }
    }
    function lights(dt, got) { for (var i = 0; i < W.lights.length; i++) { var q = W.lights[i]; if (q.got || Math.abs(q.y - P.y) > 6) continue; var x = q.x + (q.mx || 0) - P.x, y = q.y + (q.my || 0) - P.y - 0.8, z = q.z + (q.mz || 0) - P.z, d = Math.hypot(x, y, z); if (d < 0.75) { q.got = true; if (got && i < got.length) got[i] = 1; say('light', { n: i, p: [P.x + x, P.y + 0.8 + y, P.z + z], got: got ? got.reduce(function (a, b) { return a + b; }, 0) : 0, en: !!q.en }); } else if (d < 2.4) { var k = Math.min(1, dt * (3 + 9 * (1 - d / 2.4))); q.mx = (q.mx || 0) - x * k; q.my = (q.my || 0) - y * k; q.mz = (q.mz || 0) - z * k; } } }
    // 写真のあと・会話のあと、上るつづきへ
    F.go = function () { if (F.mode === 'photo' || F.mode === 'talk') F.mode = 'play'; stay = 0; };

    // ---------- その先：空の果て。落ちたら終わり、高さが記録 ----------
    F.endless = function (seed) { F.run = fresh(); F.run.who = P.who; W.reset(W.t); clean(); W.flags.forEach(function (f) { if (f.it.ri === W.route.length - 1) f.on = 1; }); F.mode = 'endless'; F.old = F.rec.end; F.broke = F.old < UP.TOP + 5; var a = W.route[W.route.length - 1].it; if (F.en) F.en.stop(); F.en = UP.newEndless(W, seed || 1 + Math.floor(Math.random() * 1e9)); F.en.hi = a.y; F.en.life = 0; F.en.t = 0; F.en.mk = 0; while (F.en.mk < UP.MARKS.length && UP.MARKS[F.en.mk][0] <= UP.TOP) F.en.mk++; F.en.last = { it: a, x: 0, z: 1.2 }; var n = F.en.route[0].it, y = Math.atan2(n.x, n.z); P.put(Math.sin(y) * 2.2, a.y, Math.cos(y) * 2.2, y); F.zone = 5; F.at = -1; aim(null); say('chunk', {}); };
    function beyond(dt) {
      var E = F.en, g = P.st === 'ground', y = P.y, it; E.t += dt; it = g && P.gnd ? P.gnd.it : null; if (it) { E.last.it = it; if (y > E.hi) { E.hi = y; if (y > F.rec.end) { F.rec.end = y; F.rec.best = Math.max(F.rec.best, y); } if (!F.broke && y > F.old) { F.broke = true; say('best', { y: y, old: F.old }); } while (E.mk < UP.MARKS.length && E.hi >= UP.MARKS[E.mk][0]) { say('mark', { y: UP.MARKS[E.mk][0], text: UP.MARKS[E.mk][1] }); E.mk++; } } }
      lights(dt, null); if (E.grow(y + 42)) say('chunk', {}); if (E.trim(Math.min(y, E.last.it.y) - 26)) say('chunk', {});
      var low = Math.min(E.last.it.y, E.hi); if (y < low - 9 && P.vy < 0) { if (E.life > 0) { E.life--; it = E.last.it; if (it.st && (it.st.k === 'crumble' || it.st.k === 'blink')) { it = null; for (var i = E.route.length - 1; i >= 0; i--) { var q = E.route[i].it; if (!q.cut && q.by <= low + 0.1 && !q.st && !q.b[0].bounce) { it = q; break; } } if (!it) it = W.route[W.route.length - 1].it; } P.put(it.x, it.y + 0.02, it.z, P.yaw); E.last.it = it; aim(it); say('save', { left: E.life }); } else { F.mode = 'over'; F.rec.end = Math.max(F.rec.end, E.hi); say('over', { y: E.hi, best: E.hi >= F.rec.end - 0.01 && F.broke, t: E.t }); keep(); } }
    }
    F.give = function () { if (F.mode !== 'endless') return false; F.mode = 'over'; say('over', { y: F.en.hi, best: F.broke, t: F.en.t }); keep(); return true; };
    // はじめの画面へ：上っている途中なら、旗からの続きとして取っておく
    F.home = function () { if (live() && F.run) F.sv = F.run; F.leave(); F.mode = 'title'; F.run = null; keep(); };
    F.life = function () { if (F.en && F.en.life < 3) F.en.life++; };
    F.leave = function () { if (F.en) { F.en.stop(); F.en = null; say('chunk', {}); } };

    // ---------- 評価 ----------
    F.result = function () {
      var r = F.run, zs = {}, pa = sum(r.photos), la = sum(r.lights), li = Math.min(60, la), ph; W.photos.forEach(function (q, i) { if (r.photos[i]) zs[q.zone] = 1; }); ph = Object.keys(zs).length; var m = r.t / 60, a = m <= 12 ? 3 : m <= 20 ? 2 : m <= 35 ? 1 : 0, b = r.backs <= 0 ? 3 : r.backs <= 4 ? 2 : r.backs <= 12 ? 1 : 0, c = ph >= 6 ? 3 : ph >= 4 ? 2 : ph >= 2 ? 1 : 0, d = li >= 54 ? 3 : li >= 36 ? 2 : li >= 18 ? 1 : 0, n = a + b + c + d, k = n >= 10 ? 'S' : n >= 7 ? 'A' : n >= 4 ? 'B' : n >= 2 ? 'C' : 'D';
      return { rank: k, point: n, time: Math.round(r.t), backs: r.backs, falls: r.falls, photos: ph, pall: pa, lights: li, lall: la, ways: sum(r.ways), wall: sum(F.rec.ways), cuts: r.cuts.reduce(function (a, b) { return a + b; }, 0), drop: Math.round(r.drop), dots: [a, b, c, d], end: Math.floor(F.rec.end), best: Math.floor(F.rec.best) };
    };
    // てっぺんに着いて、評価まで見た：この回は終わり（つづきは消える）
    F.finish = function () { var r = F.result(), O = 'DCBAS', q = F.rec; if (!q.rank || O.indexOf(r.rank) > O.indexOf(q.rank)) q.rank = r.rank; if (!q.time || r.time < q.time) q.time = r.time; F.mode = 'end'; F.sv = null; keep(); return r; };
    F.clock = function (s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    return F;
  };
})(typeof window !== 'undefined' ? window : globalThis);
