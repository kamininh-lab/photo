// 第6章 外伝「白い頁」：こだまの決まり。画面には触らない（Node でも動く）
//   1/60 秒きざみで進む。いま動かしている人の 1 コマずつを書きとめ、頁をめくると、次の頁で同じ動きを「こだま」がくり返す
//   向き（yaw）：0 = +z、増えると +x。長さ m、時間 秒
(function (G) {
  'use strict';
  var KO = G.KO = G.KO || {}, PI = Math.PI, H = KO.H = 1 / 60, LEN = KO.LEN = 1200;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ang(d) { d = (d + PI) % (PI * 2); if (d < 0) d += PI * 2; return d - PI; }
  KO.cl = cl; KO.ang = ang;
  KO.IDS = ['kurenai', 'aoi']; KO.NAME = ['紅', '蒼'];
  // 紅 = 重く広い一撃（2）。蒼 = 速い一撃（1）と、長いダッシュ
  KO.MAN = [
    { run: 4.4, dash: 9.5, dashT: 0.26, atkT: 0.66, atkAt: 0.27, reach: 2.5, arc: 1.25, dmg: 2, step: 1.6 },
    { run: 4.9, dash: 13, dashT: 0.34, atkT: 0.40, atkAt: 0.12, reach: 2.1, arc: 0.8, dmg: 1, step: 2.6 }];
  var P = KO.P = { G: 21, J: 7.6, ACC: 40, DEC: 46, AIR: 20, RAD: 0.28, FOOT: 0.10, STEP: 0.34, COY: 0.11, BUF: 0.15, DCD: 0.38, KILL: -7, BOWN: 0.22 };
  // 見張り
  var F = KO.F = { R: 6.6, OUT: 9, TURN: 7.5, NEAR: 2.7, WAVE: 2.3, WUP: 0.75, NUP: 0.5, WS: 7.5, WL: 9, RAD: 0.62, HP: 4 };

  // 場面 = 姫の覚えている時。slab = 足場 [x, z, 横の半分, 奥の半分, 上の面の高さ]、bridge は need がそろう間だけ出る
  //   need：'l0' 灯0・'f0' 見張り0を倒した・'b' 太鼓が そろった・'fire' 火が とどいた・'hime' 五つめの灯
  //   lifts = のぼる葉 { b, y0, y1, need }、drums = 太鼓 [x, z, y]、fire = 火の手わたし { from, to, life }、mark = しおり [x, y, z]
  //   pages = 頁の枚数、par = 色を残せる めくりの数、th = 時の景色（ko_times.js）、run = 白い波に追われる道
  KO.SCENES = [
    { id: 'umi', name: 'はじめての海', th: 0, mem: 0, pages: 3, par: 1, start: [0, -2.6], hime: [-6.3, 3.4, 2.2], hs: [-6.3, 3.4, 1.5, 1.5, 0.35], goal: [0, 21.4],
      slabs: [[0, 0, 5, 4, 0], [0, 20.5, 4, 3.5, 0], [10.0, 19.0, 1.3, 1.3, 0.3]], lamps: [[3.1, 1.2]], bridges: [{ b: [0, 10.5, 1.25, 6.5, 0], need: ['l0'] }], foes: [], mark: [10.0, 0.3, 19.0] },
    { id: 'ame', name: '雨の日の傘', th: 1, mem: 1, pages: 3, par: 1, start: [0, -6.4], hime: [-9.6, 1, 1.75], hs: [-9.6, 1, 1.5, 1.5, 0.35], goal: [0, 23.6],
      slabs: [[0, 0, 7, 8, 0], [0, 22.5, 4, 3.5, 0], [11.8, 5.0, 1.3, 1.3, 0.3]], lamps: [], bridges: [{ b: [0, 13.5, 1.25, 5.5, 0], need: ['f0'] }], foes: [[0, 3.2, PI]], mark: [11.8, 0.3, 5.0] },
    { id: 'ki', name: '大きな木の声', th: 2, mem: 2, pages: 4, par: 2, start: [0, -3.6], hime: [-6.6, -0.6, 1.9], hs: [-6.6, -0.6, 1.5, 1.5, 0.35], goal: [0, 22.6],
      slabs: [[0, 0, 5, 5, 0], [0, 12.6, 5.4, 3.4, 4], [0, 22.6, 3.4, 3.0, 8], [7.4, 7.0, 1.2, 1.2, 2.4]], lamps: [[-3.2, 2.2], [-3.6, 13.0, 4]],
      lifts: [{ b: [3.2, 7.1, 1.5, 1.5], y0: 0, y1: 4, need: ['l0'] }, { b: [2.6, 17.8, 1.5, 1.5], y0: 4, y1: 8, need: ['l1'] }], bridges: [], foes: [], mark: [7.4, 2.4, 7.0] },
    { id: 'hanabi', name: '夜の花火', th: 3, mem: 3, pages: 4, par: 2, start: [0, -5.0], hime: [-5.6, -6.0, 1.3], hs: [-7.4, -6.0, 1.5, 1.5, 0.35], goal: [0, 26.6],
      slabs: [[0, -2.2, 5, 5.2, 0], [-11.5, 7.0, 3, 3, 0.3], [11.5, 7.0, 3, 3, 0.3], [0, 25.5, 4, 3.5, 0], [0, 8.6, 2.6, 2.6, 0.6], [-19.0, 9.4, 1.2, 1.2, 0.7]],
      paths: [[-7.2, 2.6, 2.2, 0.9, 0.1], [7.2, 2.6, 2.2, 0.9, 0.1], [-10.4, 3.2, 1.0, 1.5, 0.2], [10.4, 3.2, 1.0, 1.5, 0.2], [0, 4.5, 1.0, 1.5, 0.3], [-15.9, 8.2, 1.0, 0.9, 0.5]],
      lamps: [], drums: [[-11.5, 8.2, 0.3], [11.5, 8.2, 0.3], [0, 9.6, 0.6]], bridges: [{ b: [0, 16.6, 1.25, 5.4, 0], need: ['b'] }], foes: [], mark: [-19.0, 0.7, 9.4] },
    { id: 'kaeri', name: '帰り道の灯', th: 4, mem: 4, pages: 4, par: 3, start: [0, -3.6], hime: [-5.4, 0.6, 1.9], hs: [-6.4, 0.6, 1.5, 1.5, 0.35], goal: [0, 76.6],
      slabs: [[0, 0, 4.4, 5, 0], [0, 13.2, 2.2, 6.2, 0], [1.8, 27.6, 2.2, 6.4, 0.3], [-1.4, 42.4, 2.2, 6.6, 0], [0, 56.0, 2.6, 5.2, 0.3], [0, 75.6, 4, 3.5, 0], [7.6, 33.2, 1.2, 1.2, 0.6]],
      lamps: [], fire: { from: [3.0, 2.0], to: [0, 59.0], life: 4.2 }, bridges: [{ b: [0, 66.7, 1.25, 5.4, 0.1], need: ['fire'] }], foes: [], mark: [7.6, 0.6, 33.2] },
    { id: 'hitori', name: 'ふたりの顔', th: 5, mem: 5, pages: 4, par: 3, start: [0, -6.4], hime: [-1.6, 5.4, 2.7], hs: null, goal: [0, 23.6], door: [0, 0, 25.0],
      slabs: [[0, 0, 9, 8, 0], [-20.6, 1.5, 2.6, 2.6, 0], [0, 22.5, 4, 3.5, 0], [-26.4, 4.6, 1.2, 1.2, 0.3]], lamps: [[6, -4.6], [4.6, 0.6], [-20.6, 1.5], [4.6, 7.0], [0, 2.2]],
      bridges: [{ b: [-13.6, 1.5, 4.6, 1.1, 0], need: ['l0'] }, { b: [0, 13.5, 1.25, 5.5, 0], need: ['hime'] }], foes: [[4.6, 4.9, PI]], five: 4, mark: [-26.4, 0.3, 4.6] },
    { id: 'shiroi', name: '白い頁', th: 6, mem: -1, pages: 1, par: 0, start: [0, -3.0], hime: [0, -7.2, 0], hs: null, goal: [0, 131.0], door: [0, 0, 132.2], run: { v: 4.7, wait: 3.2 },
      slabs: [[0, 0, 3.4, 8.6, 0], [0, 15.0, 2.0, 4.4, 0], [1.6, 32.5, 2.4, 6.2, 0], [0, 46.6, 2.0, 5.6, 0.3], [0, 67.0, 3.6, 7.2, 0], [-1.6, 82.0, 1.8, 5.6, 0.3], [0, 105.0, 3.2, 7.2, 0], [0, 128.0, 4, 5.2, 0]],
      lamps: [[-1.3, 17.8], [2.9, 48.6, 0.3], [-3.0, 85.4, 0.3], [2.4, 110.6]], paths: [[2.9, 48.6, 1.3, 1.3, 0.3], [-3.0, 85.4, 1.3, 1.3, 0.3]],
      bridges: [{ b: [0.6, 22.9, 1.25, 3.7, 0], need: ['l0'] }, { b: [0, 56.0, 1.25, 4.0, 0.1], need: ['l1'] }, { b: [-0.6, 92.7, 1.25, 5.3, 0.1], need: ['l2'] }, { b: [0, 117.5, 1.25, 5.5, 0], need: ['l3'] }], foes: [[0, 68.6, PI], [0, 105.6, PI]],
      // こだま：who・出てくる所・行く先・live が z をこえたら
      help: [[0, [-1.3, 9.4], [-1.3, 17.8], 2], [1, [2.9, 40.6], [2.9, 48.6], 33], [0, [3.0, 60.6], [3.0, 66.0], 50], [1, [-3.0, 76.6], [-3.0, 85.4], 72], [1, [-2.7, 98.4], [-2.7, 103.0], 86], [0, [2.4, 102.0], [2.4, 110.6], 97]] }];
  KO.RUN = 6;
  // 物語だけの場所（ko_story.js）：時の道・大木の上・扉の前・出口・ひとりの頁
  KO.SETS = [['michi', 5, [[0, 0, 2.6, 9, 0], [0, 19, 2.0, 6, 0.2], [0.8, 33, 1.6, 5, 0.4]]], ['eda', 2, [[0, 0, 5.2, 4.4, 0]]], ['tobira', 5, [[0, 0, 6, 7, 0]], [0, 0, 5.6]], ['deguchi', 6, [[0, 0, 4, 6, 0], [0, -17, 2, 7, 0]], [0, 0, 4.8]], ['hitorime', 6, [[0, 0, 2.0, 2.0, 0]]]].map(function (q) { return { id: q[0], th: q[1], slabs: q[2], door: q[3], lamps: [], bridges: [], foes: [], goal: [0, -999], hime: [0, 0, 0], hs: null, set: 1 }; });
  KO.ALL = KO.SCENES.concat(KO.SETS);
  KO.setGame = function (id) { var i = KO.ALL.findIndex(function (s) { return s.id === id; }); return { i: i, sc: KO.ALL[i], D: KO.DIF[1], f: 0, ph: 'set', B: [], lamps: [], br: [], foes: [], waves: [], li: [], dr: [], door: 0, hp: [] }; };
  // 難しさ：0 やさしい・1 ふつう・2 むずかしい。len = 動ける長さ、wt = 見張りの予告の倍、wv = 白い波の速さの倍、win = 太鼓のそろう間
  KO.DIF = [{ len: 1800, wt: 1.5, wv: 0.76, win: 1.5, life: 1.35 }, { len: 1200, wt: 1, wv: 1, win: 0.8, life: 1 }, { len: 960, wt: 0.72, wv: 1.13, win: 0.4, life: 0.9 }];
  KO.LAMPR = 0.95; KO.GOALR = 1.5;

  function body(who, s) { return { who: who, x: s[0], y: 0, z: s[1], yaw: 0, vx: 0, vy: 0, vz: 0, gnd: true, st: 'free', t: 0, air: 0, buf: 9, abuf: 9, dcd: 0, adash: 1, hitDone: false, a: 'idle', an: 0, r: 1, hurt: 0, safe: [s[0], 0, s[1]], m: 0 }; }

  KO.newGame = function () {
    var g = { dif: 1, len: LEN, i: 0, sc: null, who: 0, page: 0, tracks: [], live: null, B: [], foes: [], lamps: [], br: [], waves: [], hist: [], f: 0, ph: 'ready', T: 0, ev: [], flips: 0, retry: 0, rw: 0, himeOn: false, hT: 0, wonAt: 0 };
    g.emit = function (k, o) { o = o || {}; o.k = k; g.ev.push(o); };
    g.load = function (i) { g.i = i; g.sc = KO.SCENES[i]; g.D = KO.DIF[g.dif]; g.len = g.D.len; g.tracks = []; g.page = 0; g.himeOn = false; g.used = 0; g.redo = 0; g.ck = null; fresh(); };
    // 場面のはじめの姿。こだま（前の頁の自分）は、書きとめた物を持ったまま
    function fresh() {
      var s = g.sc; g.f = 0; g.hT = 0; g.hist = []; g.waves = []; g.ph = 'ready'; g.himeOn = false;
      var n = [0, 0]; g.tracks.forEach(function (t) { n[t.who]++; }); if (n[g.who] >= 2) g.who ^= 1; g.mk = false; g.lit = -1; g.front = s.run ? -99 : undefined; g.hp = [];
      g.live = body(g.who, s.start); g.live.x += [0, 0.9, -0.9, 1.8][g.page % 4]; if (g.ck) { g.live.x = g.ck[0]; g.live.z = g.ck[2]; g.live.y = g.ck[1]; } g.live.safe = [g.live.x, g.live.y, g.live.z]; g.live.rec = [];
      g.B = g.tracks.map(function (t) { var b = body(t.who, s.start); b.echo = t; put(b, t.rec[0]); return b; }); g.B.push(g.live);
      g.foes = s.foes.map(function (q) { return { x: q[0], z: q[1], yaw: q[2], yaw0: q[2], hp: F.HP, st: 'watch', t: 0, cd: 1.0, tg: -1, stag: 0, ring: 0, dead: 0 }; });
      g.lamps = s.lamps.map(function () { return { on: false, by: -1, k: 0 }; }); g.br = s.bridges.map(function () { return { k: 0, on: false }; }); g.li = (s.lifts || []).map(function (l) { return { y: l.y0, on: false }; }); g.dr = (s.drums || []).map(function () { return { t: -99, k: 0 }; }); g.bell = false; g.fl = s.fire ? { by: -1, x: s.fire.from[0], z: s.fire.from[1], y: 0, k: 1, got: [], done: false } : null;
      if (s.run && g.ck) { g.hp = s.help.map(function (h) { return g.ck[2] > h[3] + 8; }); g.foes.forEach(function (q) { if (q.z < g.ck[2] - 4) q.dead = 1; }); g.front = g.ck[2] - 17; }
    }
    g.free = function (w) { var n = 0; g.tracks.forEach(function (t) { if (t.who === w) n++; }); return n < 2; };
    g.pick = function (w) { if (g.ph !== 'ready' || !g.free(w) || w === g.who) return false; g.who = w; fresh(); g.emit('pick', { who: w }); return true; };
    // 頁をめくる（時を巻きもどす）
    g.turn = function () {
      if (g.ph !== 'run' || g.f < 20 || g.sc.run) return false;
      if (g.page + 1 >= g.sc.pages) { g.ph = 'empty'; g.emit('empty'); return false; }
      g.tracks.push({ who: g.live.who, rec: g.live.rec }); g.page++; g.flips++; g.used++; g.ph = 'rewind'; g.rw = g.hist.length - 1; g.rt = 0; g.rn = g.rw; g.emit('flip'); return true;
    };
    // 直前の頁を、書きなおす
    g.undo = function () { if (g.ph === 'rewind' || g.ph === 'won') return false; if (g.ph !== 'empty' && g.f < 20 || g.ph === 'ready') { if (!g.tracks.length) return false; g.who = g.tracks.pop().who; g.page--; } g.retry++; g.redo++; fresh(); g.emit('undo'); return true; };
    g.again = function () { g.retry++; var k = g.ck, r = g.redo; g.load(g.i); g.redo = r + 1; if (g.sc.run && k) { g.ck = k; fresh(); } g.emit('undo'); };

    // ---- 足場 ----
    function inb(b, x, z, p) { return Math.abs(x - b[0]) <= b[2] + p && Math.abs(z - b[1]) <= b[3] + p; }
    function ground(x, z, y) {
      var s = g.sc, h = -99, i, b; for (i = 0; i < s.slabs.length; i++) { b = s.slabs[i]; if (b[4] <= y + P.STEP && b[4] > h && inb(b, x, z, P.FOOT)) h = b[4]; }
      for (i = 0; s.paths && i < s.paths.length; i++) { b = s.paths[i]; if (b[4] <= y + P.STEP && b[4] > h && inb(b, x, z, P.FOOT)) h = b[4]; } for (i = 0; i < g.li.length; i++) { b = s.lifts[i].b; if (g.li[i].y <= y + P.STEP && g.li[i].y > h && inb(b, x, z, P.FOOT)) h = g.li[i].y; }
      for (i = 0; i < s.bridges.length; i++) { b = s.bridges[i].b; if (g.br[i].k > 0.55 && b[4] <= y + P.STEP && b[4] > h && inb(b, x, z, P.FOOT)) h = b[4]; } return h;
    }
    g.ground = ground;
    function anim(b, a, r) { if (b.a !== a) { b.a = a; b.an++; } b.r = r === undefined ? 1 : r; }
    function go(b, a, r) { b.a = a; b.an++; b.r = r || 1; }
    function put(b, q) { b.x = q[0]; b.y = q[1]; b.z = q[2]; b.yaw = q[3]; b.a = q[4]; b.an = q[5]; b.r = q[6]; b.st = q[7]; b.gnd = q[8]; }

    // ---- いま動かしている人 ----
    function step(b, I) {
      var M = KO.MAN[b.who], mx = I.mx || 0, mz = I.mz || 0, m = Math.hypot(mx, mz), i, k, h, e; if (m > 1) { mx /= m; mz /= m; m = 1; }
      b.t += H; b.buf = I.jump ? 0 : b.buf + H; b.abuf = I.atk ? 0 : b.abuf + H; b.dcd = Math.max(0, b.dcd - H); b.m = m; if (b.safeT > 0) b.safeT -= H;
      if (b.st === 'fall') { if (b.t > 0.45) { b.x = b.safe[0]; b.y = b.safe[1]; b.z = b.safe[2]; b.vx = b.vy = b.vz = 0; b.gnd = true; b.st = 'free'; b.t = 0; go(b, 'idle'); g.emit('back', { b: b }); } return; }
      if (b.st === 'hurt') { k = Math.exp(-5 * H); b.vx *= k; b.vz *= k; if (b.t > 0.62) { b.st = 'free'; b.t = 0; b.safeT = 0.9; } }
      else if (b.st === 'dash') { if (b.t >= M.dashT) { b.st = 'free'; b.t = 0; b.dcd = P.DCD; k = M.run / M.dash; b.vx *= k; b.vz *= k; } }
      else if (b.st === 'atk') {
        k = b.t < M.atkAt + 0.05 ? M.step : 0; b.vx += (Math.sin(b.yaw) * k - b.vx) * 0.25; b.vz += (Math.cos(b.yaw) * k - b.vz) * 0.25;
        if (!b.hitDone && b.t >= M.atkAt) { b.hitDone = true; strike(b, M); } if (b.t >= M.atkT) { b.st = 'free'; b.t = 0; }
      }
      if (b.st === 'free' || b.st === 'atk' && b.t > M.atkAt + 0.10) {
        if (I.dash && b.dcd <= 0 && (b.gnd || b.adash > 0)) { if (!b.gnd) b.adash--; if (m > 0.1) b.yaw = Math.atan2(mx, mz); b.st = 'dash'; b.t = 0; b.vx = Math.sin(b.yaw) * M.dash; b.vz = Math.cos(b.yaw) * M.dash; b.vy = b.gnd ? 0 : 1.2; go(b, 'dash'); g.emit('dash', { b: b }); }
      }
      if (b.st === 'free') {
        if (b.abuf < P.BUF && b.gnd) { b.abuf = 9; if (m > 0.1) b.yaw = Math.atan2(mx, mz); aim(b, M); b.st = 'atk'; b.t = 0; b.hitDone = false; go(b, 'tech1'); g.emit('swing', { b: b }); }
        else {
          e = (b.gnd ? (m > 0.05 ? P.ACC : P.DEC) : (m > 0.05 ? P.AIR : 4)) * H; var tx = mx * M.run, tz = mz * M.run, dx = tx - b.vx, dz = tz - b.vz, d = Math.hypot(dx, dz); if (d > e) { dx *= e / d; dz *= e / d; } b.vx += dx; b.vz += dz;
          if (m > 0.1) b.yaw = ang(b.yaw + cl(ang(Math.atan2(mx, mz) - b.yaw), -14 * H, 14 * H));
          if (b.buf < P.BUF && (b.gnd || b.air < P.COY && b.vy <= 0)) { b.buf = 9; b.vy = P.J; b.gnd = false; b.air = 9; go(b, 'jump'); g.emit('jump', { b: b }); }
        }
      }
      // 高さ
      if (!b.gnd) { b.air += H; if (b.st !== 'dash') b.vy -= P.G * H * (b.vy > 0 && !I.hold ? 1.7 : 1); else b.vy = Math.max(b.vy - 3 * H, -0.5); }
      var px = b.x, pz = b.z; b.x += b.vx * H; b.z += b.vz * H; b.y += b.vy * H;
      // 体どうしは すりぬける。見張りとは ぶつかる
      for (i = 0; i < g.foes.length; i++) { var q = g.foes[i]; if (q.dead || b.y > 1.7) continue; var ox = b.x - q.x, oz = b.z - q.z, r = Math.hypot(ox, oz) || 0.01, R = F.RAD + P.RAD; if (r < R) { b.x = q.x + ox / r * R; b.z = q.z + oz / r * R; } }
      h = ground(b.x, b.z, Math.max(b.y, b.y - b.vy * H));
      if (b.gnd) { if (h < b.y - P.STEP) { b.gnd = false; b.air = 0; b.vy = 0; b.adash = 1; } else b.y = h; }
      else if (b.vy <= 0 && h > -50 && b.y <= h) { b.y = h; b.vy = 0; b.gnd = true; b.adash = 1; if (b.st === 'free') g.emit('land', { b: b }); }
      // 足場の横の面：下からは のぼれない
      if (!b.gnd || g.sc.lifts) { var all = g.sc.slabs; for (i = 0; i < all.length; i++) if (b.y < all[i][4] - (b.gnd ? P.STEP : 0.05) && b.y > all[i][4] - 0.9 && inb(all[i], b.x, b.z, P.RAD) && !inb(all[i], px, pz, P.RAD - 0.01)) { b.x = px; b.z = pz; b.vx = b.vz = 0; } }
      if (b.gnd && b.st !== 'hurt') { for (i = 0, k = 0; i < g.sc.slabs.length; i++) if (inb(g.sc.slabs[i], b.x, b.z, -0.55)) k = 1; if (k) b.safe = [b.x, b.y, b.z]; }
      if (b.y < P.KILL) { b.st = 'fall'; b.t = 0; b.vx = b.vy = b.vz = 0; g.emit('fall', { b: b }); }
      // 姿
      if (b.st === 'free') { if (!b.gnd) { if (b.a !== 'jump') { b.a = 'jump'; b.an++; } } else { k = Math.hypot(b.vx, b.vz); if (k > 0.5) anim(b, 'run', k); else anim(b, 'idle'); } }
    }
    // 近くの見張りのほうへ、少しだけ向きを助ける
    function aim(b, M) { var i, q, d, a; (g.sc.drums || []).forEach(function (q) { d = Math.hypot(q[0] - b.x, q[1] - b.z); a = ang(Math.atan2(q[0] - b.x, q[1] - b.z) - b.yaw); if (d < M.reach + 0.8 && Math.abs(a) < 1.3) b.yaw = ang(b.yaw + a); }); for (i = 0; i < g.foes.length; i++) { q = g.foes[i]; if (q.dead) continue; d = Math.hypot(q.x - b.x, q.z - b.z); a = ang(Math.atan2(q.x - b.x, q.z - b.z) - b.yaw); if (d < M.reach + 1.6 && Math.abs(a) < 1.1) b.yaw = ang(b.yaw + a); } }
    function strike(b, M) {
      (g.sc.drums || []).forEach(function (d, i) { var dx = d[0] - b.x, dz = d[1] - b.z, l = Math.hypot(dx, dz); if (l > M.reach + 0.5 || Math.abs(b.y - d[2]) > 1.3 || l > 0.8 && Math.abs(ang(Math.atan2(dx, dz) - b.yaw)) > M.arc + 0.25) return; g.dr[i].t = g.f; g.dr[i].k = 1; g.emit('drum', { i: i, b: b }); });
      g.foes.forEach(function (q) {
        if (q.dead) return; var dx = q.x - b.x, dz = q.z - b.z, d = Math.hypot(dx, dz); if (d > M.reach + F.RAD || Math.abs(b.y) > 1.6 || Math.abs(ang(Math.atan2(dx, dz) - b.yaw)) > M.arc) return;
        var side = Math.abs(ang(Math.atan2(-dx, -dz) - q.yaw)), i = g.B.indexOf(b);      // 0 = 盾の正面、π = 背中
        if (side > 1.75) { q.hp -= M.dmg; q.stag = 0.34; q.ring = 1; if (q.hp <= 0) { q.dead = 1e-4; g.emit('kill', { q: q, b: b }); } else g.emit('hit', { q: q, b: b }); }
        else { q.ring = -1; g.emit('clang', { q: q, b: b }); if (!b.echo) { b.vx = -dx / d * 5; b.vz = -dz / d * 5; } if (q.tg < 0) q.tg = i; }
      });
    }
    function hurt(b, x, z) { if (b.echo || b.st === 'hurt' || b.st === 'fall' || b.safeT > 0 || b.st === 'dash' && b.t < 0.2) return false; var dx = b.x - x, dz = b.z - z, d = Math.hypot(dx, dz) || 1; b.st = 'hurt'; b.t = 0; b.vx = dx / d * 6; b.vz = dz / d * 6; b.yaw = Math.atan2(-dx, -dz); go(b, 'hit'); g.emit('ouch', { b: b }); return true; }

    // ---- 見張り：最初に気づいた人から、目をはなさない ----
    function foe(q) {
      if (q.dead) { q.dead = Math.min(1, q.dead + H / 0.9); return; }
      var i, b, d, a, n = -1, B = g.B; q.t += H; if (q.stag > 0) q.stag -= H; q.ring *= 0.9;
      if (q.tg >= 0) { b = B[q.tg]; if (!b || b.st === 'fall' || Math.hypot(b.x - q.x, b.z - q.z) > F.OUT) q.tg = -1; }
      if (q.tg < 0) { for (i = 0; i < B.length; i++) { b = B[i]; if (b.st !== 'fall' && Math.hypot(b.x - q.x, b.z - q.z) < F.R) { n = i; break; } } if (n >= 0) { q.tg = n; q.cd = Math.max(q.cd, 0.7); g.emit('spot', { q: q, b: B[n] }); } }
      b = q.tg >= 0 ? B[q.tg] : null; a = b ? Math.atan2(b.x - q.x, b.z - q.z) : q.yaw0; d = b ? Math.hypot(b.x - q.x, b.z - q.z) : 99;
      if (q.st === 'watch') {
        if (q.stag <= 0) q.yaw = ang(q.yaw + cl(ang(a - q.yaw), -F.TURN * H, F.TURN * H)); q.cd -= H;
        if (b && q.stag <= 0 && Math.abs(ang(a - q.yaw)) < 0.25 && (q.cd <= 0 || d < F.NEAR && q.cd < 1.3)) { q.st = d < F.NEAR ? 'near' : 'wave'; q.t = 0; g.emit('wind', { q: q }); }
      } else {
        var up = (q.st === 'near' ? F.NUP : F.WUP) * g.D.wt; if (q.t < up * 0.6) q.yaw = ang(q.yaw + cl(ang(a - q.yaw), -2 * H, 2 * H));
        if (q.t - H < up && q.t >= up) {
          if (q.st === 'near') { g.emit('slash', { q: q }); B.forEach(function (b) { var dx = b.x - q.x, dz = b.z - q.z; if (Math.hypot(dx, dz) < F.NEAR + 0.3 && b.y < 1.4 && Math.abs(ang(Math.atan2(dx, dz) - q.yaw)) < 1.0) hurt(b, q.x, q.z); }); }
          else { g.waves.push({ x: q.x, z: q.z, yaw: q.yaw, d: 0.9 }); g.emit('wave', { q: q }); }
        }
        if (q.t > up + 0.45) { q.st = 'watch'; q.t = 0; q.cd = F.WAVE; }
      }
    }
    function waves() {
      g.waves = g.waves.filter(function (w) { w.d += F.WS * H; var s = Math.sin(w.yaw), c = Math.cos(w.yaw), b = g.live, dx = b.x - w.x, dz = b.z - w.z, fo = dx * s + dz * c, sd = dx * c - dz * s; if (Math.abs(fo - w.d) < 0.28 && Math.abs(sd) < 0.55 + w.d * 0.16 && b.y > -0.4 && b.y < 0.55) hurt(b, w.x, w.z); return w.d < F.WL; });
    }
    function need(n) { return n === 'hime' ? g.himeOn : n === 'b' ? g.bell : n === 'fire' ? g.fl.done : n.charAt(0) === 'l' ? g.lamps[+n.slice(1)].on : !!g.foes[+n.slice(1)].dead; }
    function world() {
      var s = g.sc, i, j, n = 0, L, was;
      for (i = 0; i < g.lamps.length; i++) {
        L = g.lamps[i]; was = L.on; if (i === s.five) { L.on = g.himeOn; } else { L.on = false; for (j = 0; j < g.B.length; j++) { var b = g.B[j]; if (b.st !== 'fall' && Math.hypot(b.x - s.lamps[i][0], b.z - s.lamps[i][1]) < KO.LAMPR && b.y > (s.lamps[i][2] || 0) - 0.3 && b.y < (s.lamps[i][2] || 0) + 1.9) { L.on = true; L.by = j; break; } if (s.run && was) L.on = true; } if (L.on) n++; }
        if (L.on !== was) g.emit(L.on ? 'on' : 'off', { i: i }); L.k += ((L.on ? 1 : 0) - L.k) * 0.14;
      }
      for (i = 0; i < g.br.length; i++) { var q = g.br[i], on = s.bridges[i].need.every(need) || s.run && q.on; if (on !== q.on) { q.on = on; g.emit(on ? 'open' : 'shut', { i: i }); } q.k = cl(q.k + (on ? H / 0.55 : -H / 0.45), 0, 1); }
      for (i = 0; i < g.li.length; i++) { var l = g.li[i], d = s.lifts[i]; on = d.need.every(need); if (on !== l.on) { l.on = on; g.emit(on ? 'up' : 'down', { i: i }); } l.y = cl(l.y + (on ? 1.9 : -2.6) * H, d.y0, d.y1); }
      if (s.drums && !g.bell) { for (i = 0, n = 0; i < g.dr.length; i++) if (g.f - g.dr[i].t <= g.D.win * 60) n++; if (n === g.dr.length) { g.bell = true; g.emit('bell'); } } g.dr.forEach(function (d) { d.k *= 0.93; });
      if (g.fl) fire(); if (s.mark && !g.mk && Math.hypot(g.live.x - s.mark[0], g.live.z - s.mark[2]) < 0.95 && Math.abs(g.live.y - s.mark[1]) < 1.2) { g.mk = true; g.emit('mark'); }
      if (s.five !== undefined && !g.himeOn && n === s.lamps.length - 1 && g.ph === 'run') { g.ph = 'hime'; g.hT = 0; g.emit('four'); }
    }
    // 火：持った人から、つぎの人へ。立って待つ人に わたり、また大きく燃える。一度 わたした人には、もどらない
    function fire() {
      var F0 = g.sc.fire, f = g.fl, i, b, B = g.B, n = -1; if (f.done) return;
      if (f.by < 0) { for (i = 0; i < B.length; i++) if (B[i].st !== 'fall' && Math.hypot(B[i].x - f.x, B[i].z - f.z) < 1.1 && Math.abs(B[i].y) < 1.6) { n = i; break; } if (n < 0) return; f.by = n; f.got = [n]; f.k = 1; g.emit('take', { b: B[n] }); return; }
      b = B[f.by]; f.x = b.x; f.y = b.y; f.z = b.z; f.k -= H / (F0.life * g.D.life);
      for (i = 0; i < B.length; i++) if (f.got.indexOf(i) < 0 && B[i].a === 'idle' && Math.hypot(B[i].x - b.x, B[i].z - b.z) < 1.35 && Math.abs(B[i].y - b.y) < 1.5) { f.by = i; f.got.push(i); f.k = 1; g.emit('pass', { b: B[i] }); break; }
      if (Math.hypot(b.x - F0.to[0], b.z - F0.to[1]) < 1.4) { f.done = true; g.emit('lit', { b: b }); return; }
      if (f.k <= 0 || b.st === 'fall') { f.by = -1; f.x = F0.from[0]; f.z = F0.from[1]; f.y = 0; f.k = 1; g.emit('out', { b: b }); }
    }
    // 白い波と、いままでの こだまたち
    function run() {
      var s = g.sc, b = g.live, i, h, q, n, d, e; if (g.front < -50) g.front = -12.5 - s.run.v * s.run.wait; g.front += s.run.v * g.D.wv * H * (g.front < b.z - 15 ? 1.6 : 1);
      for (i = 0; i < s.help.length; i++) { h = s.help[i]; if (g.hp[i] || b.z < h[3]) continue; g.hp[i] = true; q = body(h[0], h[1]); d = Math.hypot(h[2][0] - h[1][0], h[2][1] - h[1][1]); n = Math.round(d / 5.6 * 60); q.echo = { who: h[0], rec: [] }; q.f0 = g.f + 1; q.yaw = Math.atan2(h[2][0] - h[1][0], h[2][1] - h[1][1]); for (e = 0; e <= n; e++) q.echo.rec.push([h[1][0] + (h[2][0] - h[1][0]) * e / n, 0, h[1][1] + (h[2][1] - h[1][1]) * e / n, q.yaw, e < n ? 'run' : 'idle', e < n ? 1 : 2, e < n ? 5.6 : 1, 'free', true, 0]); var gy = ground(h[2][0], h[2][1], 1); q.echo.rec.forEach(function (r) { r[1] = Math.max(0, gy); }); put(q, q.echo.rec[0]); q.id = i;
        g.B.splice(g.B.length - 1, 0, q); for (e = 0, n = [0, 0]; e < g.B.length; e++) n[g.B[e].who]++; for (e = 0; e < g.B.length - 1; e++) if (n[g.B[e].who] > 2) { n[g.B[e].who]--; g.B.splice(e--, 1); g.foes.forEach(function (q) { q.tg = -1; }); } g.emit('help', { b: q, i: i }); }
      if (b.gnd) for (i = s.slabs.length - 2; i > 0; i--) { q = s.slabs[i]; if (Math.abs(b.z - q[1]) < q[3] && (!g.ck || g.ck[2] < q[1] - q[3])) { g.ck = [q[0], q[4], q[1] - q[3] + 1.2]; break; } }
      if (b.z < g.front) { g.ph = 'lost'; g.lT = 0; g.emit('lost'); }
    }
    function snap() { g.hist.push({ b: g.B.map(function (b) { return [b.x, b.y, b.z, b.yaw, b.a, b.an, b.r, b.st, b.gnd]; }), q: g.foes.map(function (q) { return [q.x, q.z, q.yaw, q.st, q.t, q.hp, q.dead]; }), l: g.lamps.map(function (l) { return l.k; }), r: g.br.map(function (r) { return r.k; }), y: g.li.map(function (l) { return l.y; }), fl: g.fl && [g.fl.by, g.fl.x, g.fl.y, g.fl.z, g.fl.k, g.fl.done], w: g.waves.map(function (w) { return { x: w.x, z: w.z, yaw: w.yaw, d: w.d }; }) }); }
    function show(h) { g.B.forEach(function (b, i) { if (h.b[i]) put(b, h.b[i]); }); g.foes.forEach(function (q, i) { var s = h.q[i]; q.x = s[0]; q.z = s[1]; q.yaw = s[2]; q.st = s[3]; q.t = s[4]; q.hp = s[5]; q.dead = s[6]; }); g.lamps.forEach(function (l, i) { l.k = h.l[i]; }); g.br.forEach(function (r, i) { r.k = h.r[i]; }); g.waves = h.w; g.li.forEach(function (l, i) { l.y = h.y[i]; }); if (h.fl) { var q = g.fl; q.by = h.fl[0]; q.x = h.fl[1]; q.y = h.fl[2]; q.z = h.fl[3]; q.k = h.fl[4]; q.done = h.fl[5]; } }

    // ---- 1 コマ進める。I = { mx, mz, jump, dash, atk, hold } ----
    g.step = function (I) {
      var i, b, t; g.T += H;
      if (g.ph === 'ready') { if (!(Math.hypot(I.mx || 0, I.mz || 0) > 0.15 || I.jump || I.dash || I.atk)) { for (i = 0; i < g.foes.length; i++) g.foes[i].t += H; return; } g.ph = 'run'; g.emit('go'); }
      if (g.ph === 'rewind') { g.rt += H; var D = 1.15, u = cl(g.rt / D, 0, 1); u = u * u * (3 - 2 * u); i = Math.max(0, Math.round(g.rn * (1 - u))); g.rw = i; if (g.hist[i]) show(g.hist[i]); if (g.rt >= D) { g.who ^= g.free(g.who ^ 1) ? 1 : 0; fresh(); g.emit('page'); } return; }
      if (g.ph === 'empty' || g.ph === 'won') return; if (g.ph === 'lost') { g.lT += H; if (g.lT > 1.1) { g.retry++; g.redo++; fresh(); g.emit('undo'); } return; }
      if (g.ph === 'hime') { g.hT += H; if (g.hT > KO.HIME) { g.himeOn = true; g.ph = 'after'; g.emit('five'); } world(); return; }
      // こだま：書きとめたとおりに。終わったら、その場に立ちつづける
      for (i = 0; i < g.B.length - 1; i++) {
        b = g.B[i]; t = b.echo.rec; var fi = Math.max(0, g.f - (b.f0 || 0)), was = b.an, q = t[Math.min(fi, t.length - 1)], M = KO.MAN[b.who]; put(b, q); if (fi >= t.length) { b.st = 'free'; if (b.a !== 'idle' && b.a !== 'jump') { b.a = 'idle'; b.an = -1; } b.done = true; } else if (q[9]) strike(b, M);
        if (b.an !== was && b.an >= 0 && fi < t.length) g.emit(b.a === 'tech1' ? 'swing' : b.a === 'jump' ? 'jump' : b.a === 'dash' ? 'dash' : 'x', { b: b });
      }
      b = g.live; var hd = b.hitDone && b.st === 'atk'; step(b, I); foeAll(); waves(); if (g.sc.run) run(); world(); if (g.ph === 'lost') return;
      b.rec.push([b.x, b.y, b.z, b.yaw, b.a, b.an, b.r, b.st, b.gnd, b.st === 'atk' && b.hitDone && !hd ? 1 : 0]); snap(); g.f++;
      if (Math.hypot(b.x - g.sc.goal[0], b.z - g.sc.goal[1]) < KO.GOALR && b.gnd && (!g.sc.lifts || b.y > 7)) { g.ph = 'won'; g.emit('won'); return; }
      if (!g.sc.run && g.ph === 'run' && g.f >= g.len) g.turn();
    };
    function foeAll() { for (var i = 0; i < g.foes.length; i++) foe(g.foes[i]); }
    g.load(0); return g;
  };
  KO.HIME = 6.4;      // 姫が 五つめへ 歩いていく間
})(typeof window !== 'undefined' ? window : globalThis);
