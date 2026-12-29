// 二人の動き：走る・とぶ・ダッシュ・すべりこみ・ガード・よける・技・しぐさ・ふたりでする動き・紅蒼交錯。相棒はここの think() が動かす
// 向き（yaw）：0 = +z、増えると +x（左まわり）。長さ m、時間 秒
(function () {
  'use strict';
  var PB = window.PLAYB = {}, PI = Math.PI, TAU = PI * 2;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function sm(a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function ang(d) { d = (d + PI) % TAU; if (d < 0) d += TAU; return d - PI; }
  var G = 20, JV = 7.1, JV2 = 6.4, RUN = 3.9, WALK = 1.15, STEP = 0.36, RAD = 0.26, TALL = 1.5, FOOT = 0.11;
  // 技の決まり。a = 始める時刻、r = [ためる・振る・振ったあと] の速さ、reach = 届く長さ、arc = とどく角度、pow = 強さ、near = 近づく先の間合い
  //   h = 当たる時刻（ないときは、刃の通り道から）、p = 一発ごとの強さ、fw = 当たる所のまん中（前へ何 m）、up = 上へとぶ技（頭の上が空いている所だけ）、cx = ほかの操作に移れる時刻、dl = 飛び道具が届くまで
  var TK = {
    kurenai: { tech1: { a: 0.22, r: [1.55, 1.0, 1.15], reach: 1.75, arc: 1.9, pow: 1.15, near: 1.05 }, tech2: { a: 0.24, r: [1.5, 1.0, 1.15], reach: 1.6, arc: 1.5, pow: 1.35, near: 1.0 }, tech3: { a: 0.20, r: [1.5, 1.05, 1.15], reach: 1.95, arc: 9, pow: 1.05, near: 1.0 }, airtech: { a: 0.42, r: [1.3, 1.0, 1.2], reach: 1.8, arc: 9, pow: 1.4, land: 1.21 },
      tech4: { a: 0.40, r: [1.45, 1.0, 1.2], reach: 1.95, arc: 2.2, pow: 1.9, near: 0.95 }, tech5: { a: 0.26, r: [1.4, 1.05, 1.2], reach: 1.95, arc: 9, pow: 1, p: [0.75, 0.75, 0.8, 1.6], near: 0.95 }, tech6: { a: 0.24, r: [1.4, 1.0, 1.2], reach: 1.8, arc: 2.0, pow: 1.3, near: 0.9, up: 1 },
      tech7: { a: 0.22, r: [1.25, 1.05, 1.15], h: [0.62, 1.16, 1.32, 1.50], p: [0.5, 1.7, 0.8, 0.8], reach: 2.7, arc: 9, pow: 1, cx: 1.95 }, combo: { a: 0.12, r: [1.25, 1.0, 1.1], reach: 1.8, arc: 2.0, pow: 1.1, near: 1.0 }, shot: { a: 0.34, r: [1.35, 1.0, 1.15], h: [0.74, 1.09], p: [1.0, -1.1], dl: 0.20, pow: 1, cx: 1.35 } },
    aoi: { tech1: { a: 0.14, r: [1.7, 1.05, 1.25], reach: 1.6, arc: 1.4, pow: 0.9, near: 1.15 }, tech2: { a: 0.20, r: [1.65, 1.05, 1.2], reach: 1.6, arc: 1.7, pow: 0.95, near: 0.95 }, tech3: { a: 0.28, r: [1.6, 1.1, 1.2], reach: 1.5, arc: 1.4, pow: 0.75, near: 1.25 }, airtech: { a: 0.40, r: [1.35, 1.05, 1.25], reach: 1.65, arc: 9, pow: 1.1, land: 1.16 },
      tech4: { a: 0.30, r: [1.4, 1.05, 1.2], reach: 1.7, arc: 2.0, pow: 1, p: [0.7, 0.7, 0.75, 1.5], near: 1.2 }, tech5: { a: 0.24, r: [1.35, 1.0, 1.2], h: [0.56, 0.63, 0.70, 0.77, 0.84, 0.91, 0.98, 1.88], p: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.35, 1.8], reach: 2.2, arc: 9, pow: 1, near: 1.15 }, tech6: { a: 0.20, r: [1.4, 1.0, 1.2], reach: 1.7, arc: 2.0, pow: 1.1, near: 1.0, up: 1 },
      tech7: { a: 0.34, r: [1.35, 1.05, 1.15], h: [1.43, 1.80, 2.10, 2.40, 2.75, 3.10], p: [0.8, 0.5, 0.5, 0.5, 0.5, 1.3], fw: 1.0, reach: 2.2, arc: 9, pow: 1, cx: 2.2 }, combo: { a: 0.12, r: [1.25, 1.0, 1.1], reach: 1.6, arc: 1.7, pow: 0.95, near: 1.05 }, shot: { a: 0.16, r: [1.4, 1.0, 1.15], h: [0.37, 0.63, 1.00], p: [0.6, 0.6, 1.0], dl: 0.44, pow: 1, cx: 1.12 } }
  };
  // よける動き：[始める時刻, 速さ, ほかの操作に移れる時刻]
  var EV = { kurenai: { roll: [0.10, 1.5, 1.00], backstep: [0.10, 1.3, 0.92] }, aoi: { roll: [0.10, 1.5, 1.00], backstep: [0.10, 1.35, 1.26] } };
  // 歩き方：v = 進む速さ、n = 動きの中の足の速さ（footspd.js で測った数。これに合わせて、動きの速さを変える）、rest = 止まっているときの動き
  var GAIT = { skip: { v: 1.6, n: { kurenai: 1.43, aoi: 1.15 }, s: 0.5 }, sneak: { v: 0.56, n: { kurenai: 0.43, aoi: 0.39 }, s: 0.10 }, sadwalk: { v: 0.30, n: { kurenai: 0.22, aoi: 0.20 }, s: 0.22 }, swim: { v: 1.7, n: { kurenai: 1.7, aoi: 1.6 }, rest: 'float' } };
  var WITH = { skip: [0.74, -0.04], sneak: [0.20, -0.86], sadwalk: [0.62, -0.05], swim: [0.96, -0.34] };      // 相棒の場所：[横, 前]
  // しぐさ（8 つずつ）。数字キーの 1〜8 と、右上の「しぐさ」で使う。1 ページ目は、前からある 8 つ
  var PAGES = [
    { n: 'いつもの', L: ['joy', 'shy', 'surprise', 'sad', 'win', 'hit', 'down', 'summon'] },
    { n: 'うれしい', L: ['beam', 'laugh', 'melt', 'gentle', 'proud', 'relief', 'gem', 'resolve'] },
    { n: 'こまった', L: ['angry', 'kuyashi', 'trouble', 'hatena', 'awkward', 'bashful', 'sulk', 'startle'] },
    { n: 'しょんぼり', L: ['weep', 'despair', 'scared', 'tired', 'blank', 'goofy', 'hungry', 'pray'] },
    { n: 'あいさつ', L: ['wave', 'call', 'come', 'point', 'nod', 'no', 'shh', 'bow'] },
    { n: 'ひとやすみ', L: ['sit', 'sleep', 'yawn', 'stretch', 'eat', 'read', 'listen', 'lookout'] },
    { n: 'のりのり', L: ['dance', 'peace', 'clap', 'idea', 'think', 'talk', 'cheer', 'turn'] },
    { n: 'たたかい', L: ['taunt', 'focus', 'charge', 'combo', 'tech7', 'shot', 'twirl', 'blow'] },
    { n: 'ふたりで', L: ['p_hifive', 'p_fist', 'p_promise', 'p_back', 'p_help', 'p_hug', 'p_whisper', 'p_hand'] },
    { n: 'とっておき', L: ['float', 'swim', 'stun', 'crouch', 'pick', 'pinch', 'dodge', 'p_cross'] }
  ];
  // 先頭のしぐさに、相棒がどう返すか：[紅が返すとき, 蒼が返すとき]
  var RE = {
    joy: ['joy', 'joy'], shy: ['joy', 'joy'], surprise: ['surprise', 'surprise'], sad: ['cheer', 'gentle'], win: ['win', 'win'], hit: ['startle', 'surprise'], down: ['startle', 'surprise'], summon: ['summon', 'summon'], gem: ['joy', 'joy'],
    beam: ['beam', 'gentle'], laugh: ['laugh', 'laugh'], melt: ['laugh', 'gentle'], gentle: ['shy', 'gentle'], proud: ['clap', 'clap'], relief: ['relief', 'relief'], resolve: ['resolve', 'resolve'],
    angry: ['awkward', 'trouble'], kuyashi: ['cheer', 'gentle'], trouble: ['idea', 'think'], hatena: ['idea', 'think'], awkward: ['laugh', 'trouble'], bashful: ['beam', 'bashful'], sulk: ['pray', 'awkward'], startle: ['startle', 'surprise'],
    weep: ['cheer', 'gentle'], despair: ['cheer', 'gentle'], scared: ['proud', 'gentle'], tired: ['cheer', 'gentle'], blank: ['hatena', 'hatena'], goofy: ['laugh', 'laugh'], hungry: ['hungry', 'awkward'], pray: ['peace', 'nod'],
    wave: ['wave', 'wave'], call: ['call', 'wave'], come: ['wave', 'nod'], point: ['lookout', 'lookout'], nod: ['nod', 'nod'], no: ['hatena', 'trouble'], shh: ['shh', 'nod'], bow: ['bow', 'bow'],
    sit: ['sit', 'sit'], sleep: ['shh', 'gentle'], yawn: ['yawn', 'yawn'], stretch: ['stretch', 'stretch'], eat: ['hungry', 'gentle'], read: ['yawn', 'read'], listen: ['listen', 'listen'], lookout: ['lookout', 'lookout'],
    dance: ['dance', 'dance'], peace: ['peace', 'peace'], clap: ['proud', 'shy'], idea: ['clap', 'clap'], think: ['think', 'think'], talk: ['nod', 'nod'], cheer: ['resolve', 'resolve'], turn: ['clap', 'clap'],
    taunt: ['taunt', 'focus'], focus: ['focus', 'focus'], charge: ['charge', 'charge'], combo: ['clap', 'clap'], tech7: ['clap', 'clap'], shot: ['clap', 'clap'], twirl: ['clap', 'clap'], blow: ['startle', 'surprise'],
    float: ['float', 'float'], swim: ['swim', 'swim'], stun: ['awkward', 'trouble'], crouch: ['crouch', 'crouch'], pick: ['hatena', 'hatena'], pinch: ['cheer', 'cheer'], dodge: ['clap', 'clap']
  };
  // ひとりでにする、小さなしぐさ（止まっているとき）
  var REST = { kurenai: ['joy', 'stretch', 'lookout', 'proud', 'peace', 'hatena', 'yawn', 'wave', 'goofy', 'hungry', 'clap', 'beam'], aoi: ['shy', 'gentle', 'lookout', 'listen', 'read', 'stretch', 'nod', 'yawn', 'bashful', 'wave', 'turn', 'think'] };
  var SHOW = { kurenai: ['wave', 'peace', 'joy', 'beam', 'proud', 'stretch', 'laugh', 'goofy', 'call'], aoi: ['wave', 'gentle', 'shy', 'nod', 'bow', 'peace', 'bashful', 'listen', 'turn'] };      // はじめの画面で
  var LOW = { sit: 1, sleep: 1 }, SOFT = { sit: 1, sleep: 1, crouch: 1, float: 1, swim: 1, pinch: 1, charge: 1, blow: 1 };      // LOW = しゃがんでから入る。SOFT = ゆっくり もどる

  var ALL = { j: 1, d: 1, a: 1, g: 1, k: 1, e: 1 }, FAST = { j: 1, d: 1, g: 1 }, EMO = PAGES[0].L;
  PB.EMO = EMO; PB.PAGES = PAGES; PB.GAIT = GAIT; PB.blank = function () { return { mx: 0, mz: 0, walk: false, gait: null, jump: false, jumpHold: false, atk: false, dash: false, guard: false, guardP: false, awake: false, emote: null, face: undefined }; };

  // hook = { fx(だれ, {k, p, …}), snd(名前, 大きさ, 場所), say(文), beat() いま流れている曲の拍（0 から。流れていなければ null） }
  PB.create = function (K, W, GS, hook) {
    var P = { t: 0, all: [GS.kurenai, GS.aoi], lead: GS.kurenai, mate: GS.aoi, stop: 0, slow: 1, slowT: 0, hits: 0, hitT: 0, best: 0, gems: 0, link: null, linkCd: 0, fightT: 0, camYaw: 0, flash: 0, dim: 0, shake: 0, calm: false, react: null, idle: 0, log: {}, duo: null, still: 0, rest: 0, own: 24, later: [], title: false }, ai = { go: 0, cd: 0, stuck: 0, far: 0, cool: 0, chain: 0, tgt: null, idle: 0, next: 9 };
    P.all.forEach(function (g) { g.st = 'loco'; g.sT = 0; g.nx = null; g.nl = 1; g.eg = g.pw = g.mq = 0; g.gait = null; g.hl = []; g.see = false; g.soft = 0; g.sp = 0; g.wsp = 0; g.vy = 0; g.v0 = 1; g.air = 0; g.jn = 0; g.an = 0; g.ad = 0; g.coy = 0; g.grav = 1; g.fight = 0; g.awk = 0; g.lock = 0; g.ref = null; g.leanT = 0; g.tgt = null; g.hi = 0; g.q = 0; g.ft = 0; g.mv = 0; });
    function fx(g, k, o) { o = o || {}; o.k = k; if (!o.p) o.p = [g.x, g.y, g.z]; if (o.g === undefined) o.g = typeof g === 'string' ? o.p[1] - 5 : g.y; hook.fx(typeof g === 'string' ? g : g.id, o); }
    function snd(n, v, g) { hook.snd(n, v === undefined ? 1 : v, g ? [g.x, g.y, g.z] : null, g ? g.id : null); }
    function used(g, n) { if (g === P.lead && hook.used) hook.used(n); }
    function note(g, n) { P.log[g.id + ':' + n] = (P.log[g.id + ':' + n] || 0) + 1; }
    P.all.forEach(function (g) { var play = g.play; g.play = function (id, o) { note(g, id); play(id, o); }; });

    // ================= 場所を動かす =================
    function low(x, z, y) { return W.ground(x, z, y, FOOT, STEP).y < y - 0.5; }
    function move(g, dx, dz, keep) {                                  // keep = 足場のはしから出ない
      var d = Math.hypot(dx, dz); if (d < 1e-6) return 0; var n = Math.ceil(d / 0.09), i, x0 = g.x, z0 = g.z, h = g.st === 'slide' ? 0.75 : TALL; dx /= n; dz /= n;
      for (i = 0; i < n; i++) { var x = g.x + dx, z = g.z + dz; if (keep && !g.air && low(x, z, g.y)) { if (!low(x, g.z, g.y)) z = g.z; else if (!low(g.x, z, g.y)) x = g.x; else break; } var r = W.push(x, z, g.y, h, RAD, STEP, true); g.x = r[0]; g.z = r[1]; } return Math.hypot(g.x - x0, g.z - z0);
    }
    function ahead(g, v, dt, keep) { g.mv = g.mq = move(g, Math.sin(g.yaw) * v * dt, Math.cos(g.yaw) * v * dt, keep) / Math.max(dt, 1e-4); }
    function edge(g) { return !(g.ref && g.ref.b) && low(g.x + Math.sin(g.yaw) * 0.25, g.z + Math.cos(g.yaw) * 0.25, g.y); }                  // つま先の先に、足場がない
    function wall(g) { var x = g.x + Math.sin(g.yaw) * 0.12, z = g.z + Math.cos(g.yaw) * 0.12, q = W.push(x, z, g.y + 0.62, 0.4, RAD, 0, false); return Math.hypot(q[0] - x, q[1] - z) > 0.06; }      // 胸の高さに、壁がある
    function mag(I) { return Math.min(1, Math.hypot(I.mx, I.mz)); }
    function steer(g, I, dt, rate, up, down) {
      var m = mag(I), want = 0, d = 0; if (m > 0.08) { d = ang(Math.atan2(I.mx, I.mz) - g.yaw); var mx = rate * dt * (Math.abs(d) > 1.9 ? 1.7 : 1); g.yaw += cl(d, -mx, mx); want = GAIT[I.gait] ? GAIT[I.gait].v * cl(m / 0.6, 0.5, 1) : I.walk || m < 0.55 ? WALK * cl(m / 0.5, 0.6, 1.3) : RUN * lerp(0.82, 1, m) * (g.awk > 0 ? 1.22 : 1); want *= Math.max(0.15, Math.cos(Math.min(1.5, Math.abs(d)))); } else if (I.face !== undefined) { d = ang(I.face - g.yaw); g.yaw += cl(d, -4.2 * dt, 4.2 * dt) * sm(0.02, 0.5, Math.abs(d)); d = 0; }
      g.wsp = want; g.sp += cl(want - g.sp, -(down || 26) * dt, (up || 20) * dt); g.leanT = cl(-d * 0.30, -0.17, 0.17) * cl(g.sp / RUN, 0, 1.2);
    }
    function vertical(g, dt) {
      var r; if (!g.air) {
        r = W.ground(g.x, g.z, g.y, FOOT, STEP); if (r.y >= g.y - 0.30) { var dy = r.y - g.y; if (Math.abs(dy) > 0.012 && !(r.ref && r.ref.b)) g.sy = cl(g.sy - dy, -0.4, 0.4); g.y = r.y; g.ref = r.ref; if (r.ref && r.ref.b) r.ref.on = 1; return; }
        g.air = 1; g.vy = 0; g.v0 = 1; g.jn = 1; g.coy = 0.13; g.ref = null; g.grav = 1; if (g.st === 'loco' || g.st === 'land' || g.st === 'act' || g.st === 'guard' || g.st === 'evade') { g.st = 'air'; g.sT = 0; g.play('jump', { from: 0.80, fade: 0.16, rate: 0 }); } return;
      }
      g.coy = Math.max(0, g.coy - dt); g.vy = Math.max(-14, g.vy - G * g.grav * dt); var y1 = g.y + g.vy * dt;
      if (g.vy > 0) { var c = W.ceil(g.x, g.z, g.y, TALL, RAD * 0.8); if (y1 + TALL > c) { y1 = Math.max(g.y, c - TALL); g.vy = 0; } } else { r = W.ground(g.x, g.z, g.y, FOOT, STEP); if (y1 <= r.y) return landed(g, r); } g.y = y1;   // 箱のふちより少し下（STEP 以内）なら、上に乗る
    }
    // ---- 壁をよじのぼる：コンテナの壁へ とびつく。いちばん上に手がかかったら、ひょいと上がる ----
    var OWN = { climb: 1, hang: 1, vault: 1 }, UP = 1.34, HANG = 1.712;                                                                                            // OWN = 高さを自分で決める動き。UP = のぼるとき手がとどく高さ、HANG = ぶらさがるとき手がある高さ
    function cliff(g, ux, uz) {
      var best = null; W.solids.forEach(function (s) { if (s.y1 > 5.3 || s.x1 - s.x0 < 0.9 || s.z1 - s.z0 < 0.9 || s.y1 < g.y + 0.45 || s.y0 > g.y + 0.62) return; var x = cl(g.x, s.x0, s.x1) - g.x, z = cl(g.z, s.z0, s.z1) - g.z, l = Math.hypot(x, z); if (l < 0.05 || l > RAD + 0.09) return; x /= l; z /= l; if (Math.max(Math.abs(x), Math.abs(z)) < 0.99 || x * ux + z * uz < 0.45) return; if (!best || l < best.l) best = { s: s, x: x, z: z, l: l, top: s.y1 }; }); return best;
    }
    function roof(g, w) {                                             // 壁の上に、立てる所があるか
      for (var i = 0, D = [0.32, 0.24, 0.15, 0.06, 0.42]; i < D.length; i++) { var x = g.x + w.x * (w.l + D[i]), z = g.z + w.z * (w.l + D[i]), q = W.push(x, z, w.top, TALL, RAD, STEP, true), h = W.ground(q[0], q[1], w.top, FOOT, 0.05); if (Math.hypot(q[0] - x, q[1] - z) < 0.05 && Math.abs(h.y - w.top) < 0.03 && W.ceil(q[0], q[1], w.top, TALL, RAD) > w.top + TALL) return [q[0], q[1]]; } return null;
    }
    function cling(g, w) { used(g, 'climb'); g.st = 'climb'; g.sT = 0; g.cw = w; g.air = 1; g.jn = 1; g.an = g.ad = 0; g.coy = 0; g.sp = g.wsp = 0; g.vy = 0; g.ref = null; g.cb = 0; g.play('climb', { from: 0, fade: 0.13, rate: 0 }); snd('land', 0.5, g); fx(g, 'dust', { p: [g.x + w.x * 0.24, g.y + 0.5, g.z + w.z * 0.24], s: 0.5 }); }
    // ふちを こえて、上に立つ。x・z は降りる所（足場 p の上なら、足場から見た所）
    function vault(g, x, z, top, p, id) { g.st = 'vault'; g.sT = 0; g.vt = { x0: g.x, z0: g.z, x: x, z: z, top: top, p: p, k: 0 }; g.vy = g.v0 = Math.sqrt(2 * G * Math.max(0.25, top + 0.20 - g.y)); g.air = 1; g.ref = null; g.sp = 0; g.play(id, { from: id === 'djump' ? 0.67 : 0.46, fade: 0.10, rate: 0 }); snd('jump', 0.8, g); }
    function rim(g, I) { if (g.hc > 0 || mag(I) < 0.2) return null; for (var i = 0; i < W.pads.length; i++) { var p = W.pads[i], x = g.x - p.x, z = g.z - p.z, l = Math.hypot(x, z), h = p.y - g.y; if (h > 1.36 && h < 1.98 && l > p.r - 0.50 && l < p.r + 0.42 && (I.mx * x + I.mz * z) / (l * mag(I)) < -0.25) return p; } return null; }
    function grab(g, p) { used(g, 'climb'); var x = g.x - p.x, z = g.z - p.z, l = Math.hypot(x, z) || 1; g.st = 'hang'; g.sT = 0; g.hp = p; g.ho = [x / l, z / l]; g.hf = [g.x - p.x, g.z - p.z, g.y - p.y]; g.air = 1; g.jn = 1; g.an = g.ad = 0; g.sp = g.wsp = 0; g.vy = 0; g.ref = null; g.up = 0; g.play('hang', { from: 0, fade: 0.14, rate: 1.1 }); snd('land', 0.5, g); }
    function drop(g) { g.st = 'air'; g.sT = 0.2; g.v0 = 1; g.vy = 0; g.grav = 1; g.hc = 0.6; g.air = 1; g.sp = 0; g.play('jump', { from: 0.80, fade: 0.16, rate: 0 }); }
    function flip(g, A) { var u = g.vy > 0 ? lerp(A[0], A[1], 1 - cl(g.vy / g.v0, 0, 1)) : lerp(A[1], A[2], cl(-g.vy / 7.5, 0, 1)); return u; }
    function wheel(g, d) { var D = g.m.dur; g.t = ((g.t + d) % D + D) % D; }                                                                                       // 逆回しもできるように、時刻を手で進める
    function landed(g, r) {
      var v = -g.vy; if (r.y - g.y > 0.03) g.sy = cl(g.sy - (r.y - g.y), -0.4, 0.4); g.y = r.y; g.ref = r.ref; if (r.ref && r.ref.b) r.ref.on = 1; g.vy = 0; g.air = 0; g.jn = g.an = g.ad = 0; g.coy = 0; g.grav = 1; if (g.st === 'dash') return;
      if (g.st === 'airtech') { g.play('airtech', { from: Math.max(g.t, TK[g.id].airtech.land - 0.01), fade: 0.07, rate: 1.15 }); g.hi = 9; fx(g, 'dust', { s: 1.2 }); snd('land', 1, g); return; }
      if (v > 10.6 && g.st === 'air') { g.st = 'land'; g.sT = 0; g.lock = 0.46; g.sp = 0; g.play('land', { from: 0.335, fade: 0.05, rate: 1.35 }); fx(g, 'dust', { s: 1.9 }); fx(g, 'ring', { r: 0.9 }); snd('landL', 1, g); if (g === P.lead) P.shake = Math.max(P.shake, 0.7); return; }
      fx(g, 'dust', { s: 0.55 + v * 0.04 }); fx(g, 'step', { s: 1.7 }); snd('land', 0.55 + v * 0.03, g); if (g.wsp > 0.5) { g.st = 'loco'; g.sT = 0; g.play(g.wsp > 1.9 ? 'run' : 'walk', { fade: 0.12 }); } else { g.st = 'land'; g.sT = 0; g.lock = 0; g.sp *= 0.3; g.play('jump', { from: 1.07, fade: 0.05, rate: 1.35 }); }
    }

    function paces(g, I, dt, m) {
      if (I.jump) return jump(g, 0); if (I.dash) return evade(g, I); if (I.atk) return tech(g, 'tech7', I); var L = aim(g, 4.5, null), y = L ? Math.atan2(L.x - g.x, L.z - g.z) : g.gy === undefined || g.m.id === 'guard' ? g.yaw : g.gy, d = ang(y - g.yaw), a = ang(Math.atan2(I.mx, I.mz) - g.yaw), f = Math.abs(a) < 0.85, b = Math.abs(a) > 2.3, id = f || b ? 'back' : 'side', k = f || (!b && a < 0) ? -1 : 1, v = (id === 'back' ? 0.86 : 0.64) * cl(m / 0.6, 0.6, 1), n = id === 'back' ? (g.id === 'aoi' ? 0.47 : 0.52) : g.id === 'aoi' ? 0.313 : 0.349;
      g.gy = y; g.yaw += cl(d, -5 * dt, 5 * dt); if (g.m.id !== id) g.play(id, { from: 0, fade: 0.16, rate: 0 }); g.rate = 0; var t0 = g.t; g.mv = move(g, Math.sin(g.yaw + a) * v * dt, Math.cos(g.yaw + a) * v * dt, true) / Math.max(dt, 1e-4); wheel(g, k * dt * g.mv / n); if (Math.floor(t0 / g.m.dur * 4) !== Math.floor(g.t / g.m.dur * 4)) snd('step', 0.3, g);
    }

    // ================= 始める =================
    function loco(g, fight) { g.soft = SOFT[g.m.id] ? 1 : 0; g.st = 'loco'; g.sT = 0; g.lock = 0; g.nx = null; if (fight) g.fight = fight; }
    function jump(g, n) { used(g, 'jump'); g.ref = null; g.air = 1; g.jn = n + 1; g.coy = 0; g.vy = g.v0 = n ? JV2 : JV; g.grav = 1; g.st = 'air'; g.sT = 0; g.play(n ? 'djump' : 'jump', { from: n ? 0.67 : 0.40, fade: n ? 0.08 : 0.07, rate: 0 }); if (n) { fx(g, 'jet', { p: [g.x, g.y + 0.03, g.z], g: g.y - 9 }); snd('jump2', 1, g); } else { fx(g, 'dust', { s: 0.8 }); fx(g, 'step', { s: 1.5 }); snd('jump', 1, g); } }
    function dash(g, I) { used(g, 'dash'); if (mag(I) > 0.1) g.yaw = Math.atan2(I.mx, I.mz); g.st = 'dash'; g.sT = 0; g.lk = 0; if (g.air) { g.ad = 1; g.vy = 0; g.grav = 0; g.play('dash', { from: 0.46, fade: 0.06 }); } else g.play('dash', { from: 0.30, fade: 0.06 }); snd('dash', 1, g); if (!g.air) fx(g, 'dust', { s: 1.1 }); }
    function slide(g) { used(g, 'guard'); g.st = 'slide'; g.sT = 0; g.play('slide', { from: 0.14, fade: 0.09, rate: 1.15 }); snd('slide', 1, g); }
    function guard(g) { used(g, 'guard'); g.st = 'guard'; g.sT = 0; g.rel = 0; g.sp = 0; var L = aim(g, 4, null); if (L && g === P.lead) g.aimY = Math.atan2(L.x - g.x, L.z - g.z); else g.aimY = null; g.play('guard', { from: 0.04, fade: 0.10, rate: 1.7 }); snd('guard', 1, g); }
    function aim(g, range, I, skip) {
      var y = I && mag(I) > 0.1 ? Math.atan2(I.mx, I.mz) : g.yaw, best = null, bs = 99; W.dolls.forEach(function (d) { var dx = d.x - g.x, dz = d.z - g.z, l = Math.hypot(dx, dz) - d.r, a = Math.abs(ang(Math.atan2(dx, dz) - y)), dy = d.y + d.h * 0.5 - (g.y + 0.75); if (l > range || Math.abs(dy) > (g.air ? 2.2 : 1.35)) return; var s = l + a * 1.15 + (d === skip ? 1.4 : 0); if (a > 2.1 && l > 0.9) return; if (s < bs) { bs = s; best = d; } }); return best;
    }
    // n = 1〜6（続けて出す技）か、技の名前。近くに何もなく、まっすぐ先にまとがあるときは、飛び道具にする
    function tech(g, n, I) {
      used(g, 'atk'); if (typeof n === 'number') { if (n === 6 && W.ceil(g.x, g.z, g.y, TALL, RAD) < g.y + 2.9) n = 1; if (n === 1 && !aim(g, 3.6, I) && far(g, I)) n = 'shot'; } var id = typeof n === 'number' ? 'tech' + n : n, q = TK[g.id][id], c = g.by[id].cuts;
      g.st = 'tech'; g.sT = 0; g.tn = typeof n === 'number' ? n : 0; g.tk = q; g.hl = q.h ? q.h.map(function (t) { return [t - 0.03, t + 0.03]; }) : c; g.q = 0; g.hi = 0; g.sw = -1; g.sp = 0; g.tgt = id === 'shot' ? far(g, I) : id === 'tech7' ? aim(g, 2.4, I) : aim(g, 3.6, I); g.play(id, { from: q.a, fade: 0.10, rate: q.r[0] });
    }
    // まっすぐ先の、遠いまと（3〜8.5 m）
    function far(g, I) { var y = mag(I) > 0.2 ? Math.atan2(I.mx, I.mz) : g.yaw, best = null, bs = 9; W.dolls.forEach(function (d) { var dx = d.x - g.x, dz = d.z - g.z, l = Math.hypot(dx, dz), a = Math.abs(ang(Math.atan2(dx, dz) - y)), dy = d.y + d.h * 0.5 - (g.y + 0.9); if (l < 2.6 || l > 8.5 || a > 0.42 || Math.abs(dy) > 0.95 || W.ray([g.x, g.y + 1, g.z], [dx / l, 0, dz / l], l, 0.05) < l - d.r - 0.2) return; if (a * 6 + l * 0.3 < bs) { bs = a * 6 + l * 0.3; best = d; } }); return best; }
    // ガードから、よける：向きを入れていれば前転、いなければ うしろへ飛びのく
    function evade(g, I) { used(g, 'guard'); used(g, 'dash'); var f = mag(I) > 0.2, id = f ? 'roll' : 'backstep', q = EV[g.id][id]; if (f) g.yaw = Math.atan2(I.mx, I.mz); g.st = 'evade'; g.sT = 0; g.sp = 0; g.ev = q; g.play(id, { from: q[0], fade: 0.08, rate: q[1] }); snd('dash', 0.7, g); if (!g.air) fx(g, 'dust', { s: 0.8 }); }
    function airtech(g, I) { used(g, 'atk'); var q = TK[g.id].airtech; g.st = 'airtech'; g.sT = 0; g.hi = 0; g.an++; g.vy = Math.max(g.vy, g.an > 1 ? 1.6 : 3.0); g.tgt = aim(g, 2.8, I); g.sw = 0; g.play('airtech', { from: q.a, fade: 0.08, rate: q.r[0] }); }
    function act(g, id, o) { used(g, 'awake'); used(g, 'emo'); o = o || {}; g.st = 'act'; g.sT = 0; g.sp = 0; g.lock = o.lock === undefined ? 0.25 : o.lock; g.once = 0; g.nx = null; g.nl = o.laps || 1; g.eg = 0; g.play(id, { from: o.from || 0, fade: o.fade || 0.20, rate: o.rate || 1 });
      // しぐさは、カメラの方を向いて見せる。相棒は、先頭とカメラのあいだを向く
      var y = P.camYaw, l = P.lead, w = id === 'awake' || id === 'gem' ? 0.5 : 0.14; g.fc = id === 'recover' || o.keep ? null : g === l ? y + cl(ang(g.yaw - y), -w, w) : y + cl(ang(Math.atan2(l.x - g.x, l.z - g.z) - y), -0.62, 0.62); }
    function awake(g) { act(g, 'awake', { from: 0.18, rate: 1.2, lock: 1.5 }); snd('charge', g === P.lead ? 1 : 0.5, g); if (g === P.lead) P.react = { t: 0.18, id: 'awake' }; }
    function common(g, I, c) {
      if (c.j && I.jump) { jump(g, 0); return 1; } if (c.d && I.dash) { dash(g, I); return 1; } if (c.a && I.atk) { tech(g, 1, I); return 1; } if (c.g && I.guardP) { if (g.sp > 2.3) slide(g); else guard(g); return 1; } if (c.k && I.awake) { awake(g); return 1; }
      if (c.e && I.emote) { gesture(g, I.emote, I); return 1; } return 0;
    }
    // しぐさ。技の名前なら、かかしにも当たる技として出す。p_ で始まる物は、ふたりでする
    function gesture(g, id, I, o) {
      o = o || {}; used(g, 'emo'); var m = g.by[id]; if (!m) return; if (m.pair) { if (g === P.lead) P.pair(id); return; } if (TK[g.id][id]) tech(g, id, I || PB.blank()); else {
        if (LOW[id] && g.m.id !== 'sit' && g.m.id !== 'sleep') { act(g, 'crouch', { fade: 0.26, lock: 0.3, keep: o.keep, laps: o.laps }); g.nx = { t: 0.34, id: id, fade: 0.44 }; } else act(g, id, { from: id === 'dance' ? beat(g, m) || 0 : 0, fade: LOW[id] ? 0.6 : 0.22, lock: id === 'down' || id === 'blow' ? 1.4 : 0.3, keep: o.keep, laps: o.laps });
        if (id === 'summon' || id === 'charge') snd(id, id === 'charge' ? 0.6 : 1, g); else if (id === 'hit' || id === 'down' || id === 'blow') snd('hurt', 1, g); else if (!o.keep) snd('emote', 0.8, g);
      }
      if (g === P.lead && RE[id] && !o.keep) { var w = RE[id][P.mate.id === 'aoi' ? 1 : 0], ml = P.mate.by[w].loop; P.react = { t: id === 'dance' || id === 'sit' ? 0.25 : TK[g.id][id] ? 1.7 : 0.45, id: w, laps: ml ? m.loop ? 99 : w === 'cheer' ? 2 : 1 : 1 }; }
    }
    // おどりは、曲の拍に合わせる（8 拍で 1 回り）。いまの拍に当たる時刻を返す
    function beat(g, m) { var b = hook.beat ? hook.beat() : null; if (b === null || b === undefined) return null; b %= 8; if (b < 0) b += 8; return b / 8 * m.dur; }

    // ================= 当てる =================
    function strike(g, q, pow, all) {
      var n = 0, fy = Math.sin(g.yaw), fz = Math.cos(g.yaw), cx = g.x + fy * (q.fw || 0), cz = g.z + fz * (q.fw || 0); W.dolls.forEach(function (d) {
        var dx = d.x - cx, dz = d.z - cz, l = Math.hypot(dx, dz), a = Math.abs(ang(Math.atan2(dx, dz) - g.yaw)), dy = d.y + d.h * 0.55 - (g.y + 0.80); if (l - d.r > q.reach || Math.abs(dy) > (q.up ? 1.9 : 1.25) || (a > q.arc && l > 0.55)) return; var ux = l > 0.05 ? dx / l : fy, uz = l > 0.05 ? dz / l : fz, p = pow * q.pow * (g.awk > 0 ? 1.45 : 1); knock(g, d, ux, uz, p); n++;
      }); if (n && g === P.lead && !all) { P.stop = Math.max(P.stop, P.calm ? 0 : 0.035 + 0.035 * Math.min(1.6, q.pow * pow)); } return n;
    }
    function knock(g, d, ux, uz, p) {
      d.vx += ux * 6.2 * p; d.vz += uz * 6.2 * p; d.vs += (Math.random() < 0.5 ? -1 : 1) * 7 * p; d.hit = 0.13; d.n++; var c = [d.x - ux * d.r * 0.7, d.y + d.h * (d.air ? 0.5 : 0.62), d.z - uz * d.r * 0.7]; fx(g, 'smash', { p: c, d: [ux, 0.25, uz], s: cl(0.55 + 0.42 * p, 0.6, 1.5), g: d.air ? d.y - 1.75 : d.y }); snd(p > 1.3 ? 'hitL' : 'hit', cl(0.6 + 0.3 * p, 0.6, 1.2), d); P.hits++; P.hitT = 2.4; P.best = Math.max(P.best, P.hits); if (g === P.lead) P.shake = Math.max(P.shake, 0.22 * p);
    }

    // ================= それぞれの動き =================
    var S = {
      loco: function (g, I, dt) {
        if (g.m.id === 'push' && I.jump) { var pm = mag(I), pw = cliff(g, pm > 0.1 ? I.mx / pm : Math.sin(g.yaw), pm > 0.1 ? I.mz / pm : Math.cos(g.yaw)), pr = pw && pw.top - g.y < UP ? roof(g, pw) : 1; if (pw && pr) { g.yaw = Math.atan2(pw.x, pw.z); used(g, 'jump'); return pr !== 1 ? vault(g, pr[0], pr[1], pw.top, null, 'jump') : cling(g, pw); } }      // 壁を押しているときに とぶと、そのまま のぼる
        if (common(g, I, ALL)) return; steer(g, I, dt, 13); var v = g.sp, m = g.m.id, id = (g.wsp > 1.9 ? v > 0.6 : v > 2.2) ? 'run' : v > 0.22 ? 'walk' : g.fight > 0 ? 'stance' : 'idle', q = GAIT[I.gait], r; g.gait = I.gait;
        if (q && g.wsp > 0 && v < q.v * 1.8) id = I.gait; else if (q && q.rest && v < 0.5) id = q.rest;                                                       // 歩き方（スキップ・しのび足・とぼとぼ・空をおよぐ）
        g.eg = id === 'idle' && edge(g) ? g.eg + dt : 0; if (g.eg > 0.45) id = 'balance';                                                                      // 足場のはしで、ふらふら
        g.pw = (id === 'run' || id === 'walk') && g.sT > 0.3 && g.mq < 0.3 && wall(g) ? g.pw + dt : 0; if (g.pw > 0.28) id = 'push'; g.bk += ((id === 'push' ? 0.17 : 0) - g.bk) * (1 - Math.exp(-dt * 9));      // 壁を押す
        r = id === 'run' ? Math.max(0.72, v / 3.5) : id === 'walk' ? cl(v / 1.0, 0.7, 1.7) : q && id === I.gait ? cl(v / q.n[g.id], 0.6, 1.75) : 1;
        if (m !== id) { var c = (m === 'walk' || m === 'run') && (id === 'walk' || id === 'run'); g.play(id, { from: c ? g.t / g.m.dur * g.by[id].dur : 0, fade: g.soft ? (id === 'idle' || id === 'stance' ? 0.46 : 0.26) : id === 'idle' || id === 'stance' ? 0.24 : id === 'run' || id === 'walk' ? 0.14 : 0.24 }); g.ft = 0; g.soft = 0; } g.rate = r;
        if (id === 'run' || id === 'walk' || (q && q.s && id === I.gait)) { var u = g.t / g.m.dur, h = u < 0.5 ? 0 : 1; if (h !== g.fh) { g.fh = h; var s = h ? -1 : 1, w = id === 'run'; if (!q || id !== 'sneak') fx(g, 'step', { p: [g.x + Math.cos(g.yaw) * 0.07 * s, g.y, g.z - Math.sin(g.yaw) * 0.07 * s], s: w ? 1 : 0.6 }); snd('step', w ? 0.75 : q && id === I.gait ? q.s : 0.35, g); } }
        ahead(g, v, dt); if (id === 'swim') { var px = g.x + Math.sin(g.yaw) * 0.42, pz = g.z + Math.cos(g.yaw) * 0.42, k = W.push(px, pz, g.y, TALL, RAD, STEP, true); move(g, k[0] - px, k[1] - pz); }      // およぐときは、体が前へ長い
      },
      air: function (g, I, dt) {
        if (I.jump && (g.coy > 0 ? 0 : g.jn) < 2) return jump(g, g.coy > 0 ? 0 : g.jn); if (I.atk && g.an < 2) return airtech(g, I); if (I.dash && !g.ad) return dash(g, I);
        steer(g, I, dt, 7.5, 12, 5); g.hc = Math.max(0, (g.hc || 0) - dt); if (g.vy < 2.2 && g.sT > 0.12 && mag(I) > 0.3 && !(g.hc > 0)) { var mm = mag(I), cw = cliff(g, I.mx / mm, I.mz / mm), rf = cw && cw.top - g.y < UP ? roof(g, cw) : 1, pd; if (cw && rf) { g.yaw = Math.atan2(cw.x, cw.z); if (rf !== 1) return vault(g, rf[0], rf[1], cw.top, null, 'jump'); return cling(g, cw); } if ((pd = rim(g, I))) return grab(g, pd); }
        g.grav = g.vy > 1.5 && !I.jumpHold && g.sT > 0.06 ? 2.1 : 1; if (g.m.id === 'fall') { g.rate = 1.2; ahead(g, g.sp, dt); return; }
        var A = g.m.id === 'djump' ? [0.67, 1.0, 1.40] : [0.46, 0.73, 1.0], u = g.vy > 0 ? lerp(A[0], A[1], 1 - cl(g.vy / g.v0, 0, 1)) : lerp(A[1], A[2], cl(-g.vy / 7.5, 0, 1)); g.t += (u - g.t) * (1 - Math.exp(-dt * (A[0] > 0.5 ? 26 : 20))); g.rate = 0; ahead(g, g.sp, dt);
        if (g.vy < -8.4 && g.y - W.ground(g.x, g.z, g.y, FOOT, STEP).y > 1.2) g.play('fall', { fade: 0.22, rate: 1.2 });                                  // 長く落ちるときは、手足をひろげる
      },
      land: function (g, I, dt) { g.lock -= dt; if (g.lock <= 0) { if (common(g, I, ALL)) return; if (mag(I) > 0.1) { loco(g); return S.loco(g, I, dt); } } g.sp *= Math.exp(-dt * 9); g.wsp = 0; ahead(g, g.sp, dt); if (g.t >= (g.m.id === 'jump' ? 1.85 : 1.9)) loco(g); },
      dash: function (g, I, dt) {
        var T = 0.30, m = mag(I), k = sm(0.13, T, g.sT); g.wsp = m > 0.1 ? RUN : 0; g.sp = lerp(9.6 * (g.awk > 0 ? 1.15 : 1), m > 0.1 ? RUN : g.air ? 2.4 : 2.0, k); if (g.sT > T) g.sp *= m > 0.1 ? 1 : Math.exp(-(g.sT - T) * 9); g.rate = g.t < 0.72 ? 1.4 : m > 0.1 && g.sT < T ? 0.4 : 1.15;
        if (g.sT < T) { g.lk -= dt; while (g.lk <= 0) { g.lk += 0.016; var a = Math.random() * TAU, r = 0.12 + 0.30 * Math.random(), c = Math.cos(g.yaw), s = Math.sin(g.yaw); fx(g, 'lane', { p: [g.x + c * Math.cos(a) * r, g.y + 0.72 + Math.sin(a) * r * 1.9, g.z - s * Math.cos(a) * r], d: [s, 0, c], s: 0.7 + 0.6 * Math.random() }); } }
        if (g.sT > 0.07 && I.jump && (g.air ? g.jn : 0) < 2) { g.sp = Math.min(g.sp, 6.4); return jump(g, g.air ? g.jn : 0); } if (g.sT > 0.09 && I.atk) return g.air ? (g.an < 2 ? airtech(g, I) : 0) : tech(g, 1, I); if (g.sT > 0.12 && I.guardP && !g.air) return slide(g);
        ahead(g, g.sp, dt); if (g.sT >= T) { g.grav = 1; if (g.air) { g.st = 'air'; g.sT = 0.2; g.v0 = 1; g.play('jump', { from: 0.80, fade: 0.14, rate: 0 }); return; } if (m > 0.1) { loco(g); g.play('run', { fade: 0.14 }); return; } if (common(g, I, ALL)) return; if (g.t > 1.35) loco(g); }
      },
      slide: function (g, I, dt) {
        g.sp = lerp(6.2, 1.6, sm(0.18, 0.72, g.sT)) * (1 - sm(0.72, 1.0, g.sT) * (mag(I) > 0.1 ? 0.2 : 1)); g.wsp = 0; if (mag(I) > 0.1) { var d = ang(Math.atan2(I.mx, I.mz) - g.yaw); g.yaw += cl(d, -2.2 * dt, 2.2 * dt); g.wsp = RUN; } ahead(g, g.sp, dt); var free = W.ceil(g.x, g.z, g.y, TALL, RAD) >= g.y + TALL;
        if (!free) { g.sp = Math.max(g.sp, 1.4); g.t = Math.min(g.t, 0.80); g.sT = Math.min(g.sT, 0.70); return; } if (g.t > 0.42 && I.jump) return jump(g, 0); if (g.t > 0.55 && I.atk) return tech(g, 1, I); if (g.t > 0.98) { if (common(g, I, ALL)) return; if (mag(I) > 0.1) { loco(g); g.sp = Math.max(g.sp, 1.8); g.play('run', { fade: 0.2 }); return; } } if (g.t > 1.55) loco(g);
      },
      climb: function (g, I, dt) {
        var w = g.cw, m = mag(I), f = m > 0.2 ? (I.mx * w.x + I.mz * w.z) / m : 0, s = m > 0.2 ? (I.mx * w.z - I.mz * w.x) / m : 0, d = ang(Math.atan2(w.x, w.z) - g.yaw), D = g.m.dur / 2 / 0.57; g.yaw += cl(d, -9 * dt, 9 * dt); g.wsp = g.sp = 0;
        if (I.jump && g.sT > 0.30) { g.yaw = Math.atan2(-w.x, -w.z); g.air = 1; jump(g, 1); g.jn = 1; g.sp = 4.4; g.hc = 0.22; fx(g, 'dust', { p: [g.x + w.x * 0.2, g.y + 0.6, g.z + w.z * 0.2], s: 0.8 }); return; } if (I.guardP || I.dash) return drop(g);
        var v = f > 0.35 ? 1.05 : f < -0.35 ? -1.35 : 0, side = Math.abs(f) < 0.8 && Math.abs(s) > 0.35 ? (s < 0 ? -0.62 : 0.62) : 0, r;
        if (v > 0 && w.top - g.y < UP) { r = roof(g, w); if (r) return vault(g, r[0], r[1], w.top, null, 'jump'); if (w.top - g.y < 1.16) v = 0; } if (v > 0 && W.ceil(g.x, g.z, g.y, TALL, RAD * 0.8) < g.y + TALL + 0.04) v = 0;
        if (side) { var x = g.x + w.z * side * dt, z = g.z - w.x * side * dt, q = W.push(x, z, g.y, TALL, RAD, 0, true), e = w.x ? z > w.s.z0 + 0.12 && z < w.s.z1 - 0.12 : x > w.s.x0 + 0.12 && x < w.s.x1 - 0.12; if (e && Math.hypot(q[0] - x, q[1] - z) < 0.02) { g.x = x; g.z = z; } else side = 0; }
        g.x += w.x * (w.l - RAD) * Math.min(1, dt * 12); g.z += w.z * (w.l - RAD) * Math.min(1, dt * 12); w.l = Math.hypot(cl(g.x, w.s.x0, w.s.x1) - g.x, cl(g.z, w.s.z0, w.s.z1) - g.z);
        g.y += v * dt; g.rate = 0; var t0 = g.t, k = v || Math.abs(side); wheel(g, k * dt * D); if (k && Math.floor(t0 / g.m.dur * 4) !== Math.floor(g.t / g.m.dur * 4)) snd('step', 0.4, g);
        g.cb = !k && g !== P.lead ? g.cb + dt : 0; if (g.cb > 0.8) return drop(g); if (v < 0) { r = W.ground(g.x, g.z, g.y, FOOT, STEP); if (g.y <= r.y + 0.01) { g.vy = -1; return landed(g, r); } }
      },
      hang: function (g, I, dt) {
        var p = g.hp, m = mag(I), f = m > 0.2 ? -(I.mx * g.ho[0] + I.mz * g.ho[1]) / m : 0, k = sm(0, 0.14, g.sT), d = ang(Math.atan2(-g.ho[0], -g.ho[1]) - g.yaw), a = g.hf, r = p.r + 0.10; g.yaw += cl(d, -14 * dt, 14 * dt); g.wsp = g.sp = 0; p.on = 1;
        g.x = p.x + lerp(a[0], g.ho[0] * r, k); g.z = p.z + lerp(a[1], g.ho[1] * r, k); g.y = p.y + lerp(a[2], -HANG, k); g.up = f > 0.4 && g.sT > 0.45 ? g.up + dt : 0;
        if ((I.jump && g.sT > 0.25) || g.up > 0.10) return vault(g, g.ho[0] * (p.r - 0.42), g.ho[1] * (p.r - 0.42), p.y, p, 'djump'); if (I.guardP || I.dash || (f < -0.5 && g.sT > 0.3)) return drop(g);
      },
      vault: function (g, I, dt) {
        var q = g.vt, p = q.p, top = p ? p.y : q.top; if (p) { q.x0 += p.dx; q.z0 += p.dz; g.y += p.dy; } g.vy -= G * dt; g.y += g.vy * dt; q.k = Math.max(q.k, g.vy < 0 ? sm(-0.2, 1.6, -g.vy) : 0, sm(top - 0.42, top + 0.24, g.y)); g.x = lerp(q.x0, (p ? p.x : 0) + q.x, q.k); g.z = lerp(q.z0, (p ? p.z : 0) + q.z, q.k); g.wsp = g.sp = 0; g.rate = 0;
        g.t += (flip(g, g.m.id === 'djump' ? [0.67, 1.0, 1.40] : [0.46, 0.73, 1.0]) - g.t) * (1 - Math.exp(-dt * (g.m.id === 'djump' ? 26 : 20))); if (g.vy < 0 && g.y <= top) { g.y = top; var r = W.ground(g.x, g.z, g.y, FOOT, STEP); if (mag(I) > 0.1) { g.wsp = RUN; g.sp = 1.4; } landed(g, r); }
      },
      guard: function (g, I, dt) {
        g.wsp = 0; var gm = mag(I), gs = g.m.id === 'side' || g.m.id === 'back'; if (I.guard && !g.rel && g.sT > 0.30 && gm > 0.2) return paces(g, I, dt, gm); if (gs) { if (!I.guard) { if (gm > 0.1) return loco(g, 2); g.rel = 1; g.play('guard', { from: 1.40, fade: 0.16, rate: 1.2 }); } else g.play('guard', { from: g.id === 'aoi' ? 0.60 : 0.64, fade: 0.18, rate: 0 }); } if (g.aimY !== null) { var d = ang(g.aimY - g.yaw); g.yaw += cl(d, -9 * dt, 9 * dt); } var H = g.id === 'aoi' ? 0.60 : 0.64;
        if (!g.rel) { if (g.t >= H) { g.rate = 0; g.t = H + 0.022 * (1 + Math.sin(P.t * 4.2)); } if (!I.guard && g.sT > 0.34) { g.rel = 1; g.play('guard', { from: 1.40, fade: 0.12, rate: 1.2 }); } if (g.sT > 0.15) { if (I.dash) return evade(g, I); if (I.atk) return tech(g, 'tech7', I); if (common(g, I, { j: 1 })) return; } } else { if (common(g, I, ALL)) return; if (mag(I) > 0.1 && g.sT > 0.4) return loco(g); if (g.t > 2.0) loco(g, 2); }
      },
      tech: function (g, I, dt) {
        var q = g.tk, c = g.m.cuts, H = g.hl, a = c.length ? Math.min(c[0][0], H[0][0]) : H[0][0], b = q.cx || H[H.length - 1][1], hu = g.awk > 0 ? 1.22 : 1, d; g.wsp = 0; if (I.atk && g.sT > 0.07) { g.q = 1; used(g, 'atk'); } g.rate = (g.t < a - 0.02 ? q.r[0] : g.t < b ? q.r[1] : q.r[2]) * hu;
        if (g.t < a + 0.02) { var y = g.tgt ? Math.atan2(g.tgt.x - g.x, g.tgt.z - g.z) : mag(I) > 0.2 ? Math.atan2(I.mx, I.mz) : null; if (y !== null) { d = ang(y - g.yaw); g.yaw += cl(d, -13 * dt, 13 * dt); } if (g.tgt) { var l = Math.hypot(g.tgt.x - g.x, g.tgt.z - g.z) - g.tgt.r, w = l - q.near; if (q.near && w > 0.03) move(g, (g.tgt.x - g.x) / (l + g.tgt.r) * Math.min(w, Math.min(8.5, w / Math.max(0.05, (a - g.t) / g.rate) * 1.1) * dt), (g.tgt.z - g.z) / (l + g.tgt.r) * Math.min(w, Math.min(8.5, w / Math.max(0.05, (a - g.t) / g.rate) * 1.1) * dt), true); } if (I.dash && g.sT < 0.12) return dash(g, I); }
        if (g.t > b + 0.05) { if (g.q) return tech(g, g.tn % 6 + 1, I); if (common(g, I, FAST)) return; if (g.t > b + 0.24) { if (I.awake || I.emote) { if (common(g, I, ALL)) return; } if (mag(I) > 0.1) { loco(g, 2.5); return S.loco(g, I, dt); } } if (g.t >= g.m.dur - 0.03) loco(g, 3); }
      },
      airtech: function (g, I, dt) {
        var q = TK[g.id].airtech; g.wsp = 0; if (g.air) { if (g.tgt && g.t < 0.8) { var d = ang(Math.atan2(g.tgt.x - g.x, g.tgt.z - g.z) - g.yaw), l = Math.hypot(g.tgt.x - g.x, g.tgt.z - g.z) - g.tgt.r - 0.75; g.yaw += cl(d, -9 * dt, 9 * dt); if (l > 0) move(g, Math.sin(g.yaw) * Math.min(l, 4.5 * dt), Math.cos(g.yaw) * Math.min(l, 4.5 * dt)); } else steer(g, I, dt, 3, 6, 4); g.grav = g.t < 1.0 ? 0.42 : 1.15; g.rate = g.t < 1.02 ? (g.t < 0.58 ? q.r[0] : q.r[1]) : 0; ahead(g, g.sp * 0.8, dt); if (g.t > 0.95 && I.dash && !g.ad) return dash(g, I); if (g.t > 0.95 && I.atk && g.an < 2) return airtech(g, I); return; }
        g.sp = 0; g.rate = 1.2; if (I.atk && g.t > q.land + 0.06) return tech(g, 1, I); if (g.t > q.land + 0.12) { if (common(g, I, ALL)) return; if (g.t > q.land + 0.26 && mag(I) > 0.1) { loco(g, 2); return S.loco(g, I, dt); } if (g.t >= g.m.dur - 0.03) loco(g, 3); }
      },
      evade: function (g, I, dt) { g.wsp = 0; g.rate = g.t < g.ev[2] ? g.ev[1] : 1.2; if (g.t > g.ev[2]) { if (common(g, I, ALL)) return; if (mag(I) > 0.1) { loco(g, 2); g.sp = 1.6; return S.loco(g, I, dt); } } if (g.t >= g.m.dur - 0.03) loco(g, 2.5); },
      act: function (g, I, dt) {
        if (g.fc !== null && g.sT < 0.75) { var fd = ang(g.fc - g.yaw); g.yaw += cl(fd, -9 * dt, 9 * dt); }
        if (g.nx && (g.nx.t -= dt) <= 0) { var nx = g.nx; g.nx = null; g.play(nx.id, { fade: nx.fade }); }                                                  // しゃがんでから、すわる
        if (g.m.id === 'dance') { var bt = beat(g, g.m); if (bt === null && g !== P.lead && P.lead.m.id === 'dance') bt = P.lead.t; if (bt !== null) { bt -= g.t; if (bt > g.m.dur / 2) bt -= g.m.dur; if (bt < -g.m.dur / 2) bt += g.m.dur; g.rate = 1 + cl(bt * 2.5, -0.6, 1.2); } else g.rate = 1; }
        g.wsp = 0; g.lock -= dt; var id = g.m.id, any = mag(I) > 0.1 || I.jump || I.atk || I.dash || I.guardP || I.awake || I.emote; if (id === 'awake' && !g.once && g.t >= 1.62) { g.once = 1; g.awk = 24; snd('burst', 1, g); if (g === P.lead) P.shake = Math.max(P.shake, 0.9); W.dolls.forEach(function (d) { var dx = d.x - g.x, dz = d.z - g.z, l = Math.hypot(dx, dz); if (l < 3.6 && Math.abs(d.y - g.y) < 2) knock(g, d, dx / l, dz / l, 0.9); }); }
        if (id === 'gem' && !g.once && g.t > 0.4) { g.once = 1; snd('gemL', 1, g); }
        if (id === 'down') { if (g.lock <= 0 && g.t >= g.m.dur - 0.05 && (any || g.sT > 7)) { act(g, 'recover', { from: 0.25, rate: 1.5, lock: 0.95 }); snd('emote', 0.7, g); } return; } if (g.lock <= 0) { if (common(g, I, ALL)) return; if (mag(I) > 0.1) { loco(g); return S.loco(g, I, dt); } } if (g.m.loop) { if (g !== P.lead && !g.nx && g.laps >= g.nl && !(P.lead.st === 'act' && g.nl > 9) || g !== P.lead && g.nl > 9 && P.lead.st !== 'act' && g.sT > 0.8) loco(g); return; }      // くり返す動き：先頭は、次に何かするまで。相棒は、先頭がやめるまで
        if (g.t >= g.m.dur - 0.02) loco(g, id === 'summon' || id === 'awake' || id === 'hit' || id === 'blow' || id === 'twirl' || id === 'taunt' ? 2.6 : 0);
      },
      duo: function () { }, link: function () { }
    };

    // ================= 1 人ぶんを進める =================
    function ctrl(g, I, dt) {
      if (g.ref && g.ref.b && !g.air) { g.x += g.ref.dx; g.z += g.ref.dz; g.y += g.ref.dy; var r = W.push(g.x, g.z, g.y, TALL, RAD, STEP, false); g.x = r[0]; g.z = r[1]; } g.sT += dt; g.fight = Math.max(0, g.fight - dt); g.awk = Math.max(0, g.awk - dt); g.leanT = 0; g.mv = 0; if (g.st !== 'loco') { g.pw = g.eg = 0; g.bk += (0 - g.bk) * (1 - Math.exp(-dt * 12)); } S[g.st](g, I, dt);
      var d = g.tick(dt); if (g.pt !== undefined) g.m.sn.forEach(function (e) { if (g.t >= g.pt ? e[0] > g.pt && e[0] <= g.t : e[0] > g.pt || e[0] <= g.t) snd(e[1], e[2], g); });      // 動きの中の音（手をたたく・地面をたたく・漫符 など）
      if ((d[0] || d[1]) && g.st !== 'link' && g.st !== 'duo') { var c = Math.cos(g.yaw), s = Math.sin(g.yaw); move(g, d[0] * c + d[1] * s, -d[0] * s + d[1] * c, true); }
      if (g.st === 'tech' || g.st === 'airtech') { var q = g.st === 'tech' ? g.tk : TK[g.id].airtech, C = g.hl; if (g.st === 'airtech' && g.air) { [0.68, 0.86, 1.0].forEach(function (t, i) { if (g.hi === i && g.t >= t) { g.hi++; if (!i) snd('swing', 1, g); strike(g, q, i === 2 ? 1 : 0.62); } }); } else if (g.st === 'tech') { if (g.sw !== g.hi && g.hi < C.length && g.t >= C[g.hi][0] - 0.02) { g.sw = g.hi; snd('swing', 0.8 + 0.2 * q.pow * (q.p ? Math.abs(q.p[g.hi]) : 1), g); if (g.tgt && q.dl && g.live) g.live.aim = Math.hypot(g.tgt.x - g.x, g.tgt.z - g.z) - g.tgt.r + g.path(g.m, g.t)[1]; }
        while (g.hi < C.length && g.t >= lerp(C[g.hi][0], C[g.hi][1], 0.42)) { var pw = q.p ? q.p[g.hi] : 1; g.hi++; g.sw = -1; if (q.dl) { if (g.tgt) P.later.push({ t: pw < 0 ? 0 : q.dl, g: g, d: g.tgt, p: pw }); } else strike(g, q, pw); } } }
      if (g.st !== 'link' && g.st !== 'duo' && !OWN[g.st]) vertical(g, dt); g.spin *= 1; if (g.spin) { var k = g.spin > 0 ? 1 : -1, v = Math.max(1.5, Math.abs(g.spin) * 6.5) * dt; g.spin = Math.abs(g.spin) <= v ? 0 : g.spin - k * v; } g.sy *= Math.exp(-dt * 14); if (Math.abs(g.sy) < 0.001) g.sy = 0; g.lean += (g.leanT - g.lean) * (1 - Math.exp(-dt * 9)); var pt = g.st === 'loco' ? cl((g.wsp - g.sp) * 0.035, -0.09, 0.10) : 0; g.pit += (pt - g.pit) * (1 - Math.exp(-dt * 8));
    }

    // ================= 相棒 =================
    function slot(L, y) {                                             // 相棒の立つ所：画面の左右、少し前。せまい所では、ほかの場所をさがす
      var c = P.camYaw, rx = Math.cos(c), rz = -Math.sin(c), fx2 = -Math.sin(c), fz = -Math.cos(c), s = P.mate.id === 'aoi' ? 1 : -1, C = [[1.12 * s, 0.10], [1.0 * s, 0.6], [0.72 * s, -0.05], [-1.12 * s, 0.10], [0.2 * s, 1.05], [0.62 * s, 0.35], [-0.72 * s, 0.1], [0, 0.66], [0, -0.66]];
      C = C.map(function (q) { return [L.x + rx * q[0] + fx2 * q[1], L.z + rz * q[0] + fz * q[1]]; }); var w = L.st === 'loco' && L.wsp > 0 && WITH[L.gait]; if (w) { var a = Math.sin(L.yaw), b = Math.cos(L.yaw), k = ((P.mate.x - L.x) * b - (P.mate.z - L.z) * a < 0 ? -0.35 : 0.35) + 0.9 * (b * fx2 - a * fz) < 0 ? -1 : 1; [-k, k].forEach(function (e) { C.unshift([L.x + b * w[0] * e + a * w[1], L.z - a * w[0] * e + b * w[1]]); }); }      // 歩き方を変えているときは、進む向きの横（しのび足は、すぐうしろ）。カメラと先頭のあいだには、なるべく立たない
      for (var i = 0; i < C.length; i++) { var x = C[i][0], z = C[i][1], q = W.push(x, z, y, TALL, RAD, STEP, true); if (Math.hypot(q[0] - x, q[1] - z) > 0.30) continue; var h = W.ground(q[0], q[1], y, FOOT, STEP); if (Math.abs(h.y - y) < 0.4 && W.ceil(q[0], q[1], h.y, TALL, RAD) > h.y + TALL) return [q[0], q[1], h.y]; } return null;
    }
    P.slot = slot;
    function warp(g, x, y, z, yaw) { fx(g, 'warp', {}); g.x = x; g.y = y; g.z = z; if (yaw !== undefined) g.yaw = yaw; g.vy = 0; g.air = 0; g.sp = 0; g.jn = g.an = g.ad = 0; g.grav = 1; g.ref = null; g.sy = 0; g.spin = 0; loco(g); g.play('idle', { fade: 0 }); g.hot = 0.8; fx(g, 'warp', {}); snd('warp', 1, g); }
    P.warp = warp;
    function think(g, L, dt) {
      var I = PB.blank(), busy = g.st === 'act' || g.st === 'link' || g.st === 'duo'; ai.cd -= dt; ai.cool -= dt; if (!L.air) P.safe = [L.x, L.y, L.z]; var y = P.safe ? P.safe[1] : L.y, s = L.air && ai.s ? ai.s : slot(L, y); if (P.title) s = [g.id === 'aoi' ? 0.62 : -0.62, 4.6, 0]; if (s) ai.s = s; else s = null;
      if (P.react && (P.react.t -= dt) <= 0) { if ((g.st === 'loco' || g.st === 'land') && !g.air) { if (P.react.id === 'awake') I.awake = true; else gesture(g, P.react.id, I, { laps: P.react.laps, keep: P.react.keep }); } P.react = null; }
      // いっしょにたたかう
      if (L.st === 'tech' || L.st === 'airtech') P.fightT = 1.5; P.fightT = Math.max(0, P.fightT - dt); if (P.fightT > 0 && !ai.tgt && ai.cool <= 0) { var b = null, bs = 99; W.dolls.forEach(function (d) { var l = Math.hypot(d.x - L.x, d.z - L.z), k = Math.hypot(d.x - g.x, d.z - g.z); if (l > 5.2 || k > 6.5 || Math.abs(d.by - g.y) > 2.2 || (d.air && g.y > 1)) return; var v = k + (d === L.tgt ? 1.1 : 0) + (d.air ? 1.0 : 0); if (v < bs) { bs = v; b = d; } }); ai.tgt = b; ai.tt = 0; ai.sd = 0; ai.blk = 0; }
      if (ai.tgt) { ai.tt += dt; if ((P.fightT <= 0 && g.st === 'loco') || ai.tt > 6 || Math.hypot(ai.tgt.x - L.x, ai.tgt.z - L.z) > 7) { ai.tgt = null; ai.cool = 0.5; } }
      if (ai.tgt && !busy) {
        var t = ai.tgt, dx = t.x - g.x, dz = t.z - g.z, l2 = Math.hypot(dx, dz), near = l2 - t.r < (t.air ? 0.9 : 1.7);
        // 先頭と同じかかしなら、横へ回りこんでから技を出す（先頭とカメラのあいだに立たない）
        if (!t.air && g.st === 'loco' && ai.tt < 2.4 && Math.hypot(L.x - t.x, L.z - t.z) < 3.4) { var aL = Math.atan2(L.x - t.x, L.z - t.z), df = ang(Math.atan2(-dx, -dz) - aL); if (!ai.sd) ai.sd = Math.abs(df) > 0.25 ? (df < 0 ? -1 : 1) : (Math.sin(P.camYaw - aL) < 0 ? 1 : -1); if (df * ai.sd < 1.45 && l2 < t.r + 3.2) { var q = cl((l2 - t.r - 1.35) * 1.2, -1, 1), ox = -dx / l2, oz = -dz / l2, wx = oz * ai.sd - ox * q, wz = -ox * ai.sd - oz * q, wl = Math.hypot(wx, wz) || 1; I.mx = wx / wl; I.mz = wz / wl; ai.stuck = 0; ai.far = 0; return I; } }
        if (g.st === 'loco') { if (!near) { I.mx = dx / l2; I.mz = dz / l2; } else if (t.air) { if (ai.cd <= 0) { I.jump = true; I.jumpHold = true; ai.cd = 1.4; } } else I.atk = true; } else if (g.st === 'tech') { if (l2 - t.r < 2.2 && P.fightT > 0.2 && g.t > g.hl[0][0]) I.atk = true; } else if (g.st === 'air') { I.jumpHold = true; if (t.air && g.vy < 3.2 && l2 - t.r < 1.7 && g.an < 1) I.atk = true; } ai.stuck = 0; if (!near && g.st === 'loco' && g.wsp > 0.5 && g.mv < 0.8) { ai.blk = (ai.blk || 0) + dt; if (ai.blk > 0.14 && ai.cd <= 0) { I.jump = true; ai.cd = 0.8; } } else if (near) ai.blk = 0; if (g.air && !t.air && ai.blk > 0) { I.mx = dx / l2; I.mz = dz / l2; I.jumpHold = true; if (g.vy < 1.2 && g.jn < 2) I.jump = true; } if (ai.blk > 0.75 || Math.hypot(L.x - g.x, L.z - g.z) > 9) { ai.tgt = null; ai.blk = 0; ai.cool = 2.6; ai.far = 0.8; } return I;
      }
      if (!s) { I.face = Math.atan2(L.x - g.x, L.z - g.z); ai.go = 0; if (Math.hypot(L.x - g.x, L.z - g.z) > 9 || L.y - g.y > 3) ai.far = 0; return I; }
      var ex = s[0] - g.x, ez = s[1] - g.z, d = Math.hypot(ex, ez), dy = s[2] - g.y, moving = L.sp > 1.6; if (L.gait && L.st === 'loco' && d < 1.5 && (L.wsp > 0 || GAIT[L.gait] && GAIT[L.gait].rest)) { I.gait = L.gait; if (L.wsp > 0) moving = true; } ai.go = d > (P.title ? (ai.go ? 0.05 : 0.16) : ai.go ? 0.16 : moving ? 0.35 : 0.62) ? 1 : 0; if (busy && g.lock > -0.4) ai.go = 0;
      if (ai.go) { var k = d > 1.25 || moving ? 1 : 0.5; if (moving && d < 0.9) k = cl(0.62 + d * 0.4, 0.62, 1); I.mx = ex / d * k; I.mz = ez / d * k; if (g.st === 'loco' && g.wsp > 0.5 && g.mv < g.sp * 0.45) ai.stuck += dt; else ai.stuck = Math.max(0, ai.stuck - dt * 2); if (d > 5 && g.st === 'loco' && ai.cd <= 0 && Math.abs(dy) < 0.4 && g.sp > 3) { I.dash = true; ai.cd = 1.2; } } else { ai.stuck = 0; I.face = L.st === 'act' ? Math.atan2(L.x - g.x, L.z - g.z) : L.yaw; }
      if (!g.air && ai.cd <= 0 && ai.go && (ai.stuck > 0.16 || (dy > 0.45 && d < 2.4))) { I.jump = true; ai.cd = 0.85; } if (g.air) { I.jumpHold = true; if (g.vy < 1.2 && g.jn < 2 && (dy > -0.15 && (dy > 0.1 || W.ground(g.x + ex / (d || 1) * 0.5, g.z + ez / (d || 1) * 0.5, g.y + 1.6, FOOT, 0).y > g.y + 0.1))) I.jump = true; }
      if (!L.air && (d > 7.5 || Math.abs(dy) > 1.0)) ai.far += dt; else ai.far = 0; if (ai.stuck > 1.3 || ai.far > 1.15 || d > 13) { ai.stuck = ai.far = 0; warp(g, s[0], s[2], s[1], L.yaw); return PB.blank(); }
      return I;
    }

    // ================= 入れかわる・紅蒼交錯 =================
    P.swap = function () { if (P.link) return; if (P.duo) endDuo(); P.still = P.rest = 0; var a = P.lead; P.lead = P.mate; P.mate = a; ai.tgt = null; ai.s = null; ai.go = 0; ai.stuck = ai.far = 0; ai.cool = 0.4; P.react = null; P.lead.hot = 0.55; fx(P.lead, 'pick', { p: [P.lead.x, P.lead.y + 0.8, P.lead.z], s: 1.1 }); snd('swap', 1, P.lead); note(P.lead, 'swap'); };
    function line(a, b, y) { for (var i = 0; i <= 14; i++) { var x = lerp(a[0], b[0], i / 14), z = lerp(a[1], b[1], i / 14), h = W.ground(x, z, y, FOOT, STEP), q = W.push(x, z, y, TALL, RAD, STEP, false); if (Math.abs(h.y - y) > 0.3 || Math.hypot(q[0] - x, q[1] - z) > 0.03) return false; } return true; }
    P.cross = function () {
      var L = P.lead, i, k; if (P.link || P.duo || L.air || L.st === 'act' && L.lock > 0) return false; if (P.linkCd > 0) return false; if (L.awk > 0 && P.pair('p_cross', true)) return true; var base = P.camYaw + PI, T = [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, PI];
      for (k = 1; k > 0.5; k -= 0.35) for (i = 0; i < T.length; i++) { var y = base + T[i], f = [Math.sin(y), Math.cos(y)], r = [-f[1], f[0]], c = [L.x + f[0] * 2.5 * k, L.z + f[1] * 2.5 * k], pt = function (a, b) { return [c[0] + f[0] * a * k + r[0] * b * k, c[1] + f[1] * a * k + r[1] * b * k]; }, A = [pt(-2.1, -1.9), pt(-2.1, 1.9)], E = [pt(2.0, 1.8), pt(2.0, -1.8)]; if (line(A[0], E[0], L.y) && line(A[1], E[1], L.y)) { start(c, y, A, E, L.y, k); return true; } }
      hook.say('ここは せまくて、紅蒼交錯が 出せない。広い所で もう一度'); return false;
    };
    function start(c, y, A, E, h, k) {
      P.link = { t: 0, c: c, yaw: y, A: A, E: E, y: h, k: k, n: 0 }; P.all.forEach(function (g, i) { fx(g, 'warp', {}); g.x = A[i][0]; g.z = A[i][1]; g.y = h; g.air = 0; g.vy = 0; g.sp = 0; g.jn = g.an = g.ad = 0; g.ref = null; g.spin = 0; g.sy = 0; g.st = 'link'; g.sT = 0; g.lock = 0; g.yaw = Math.atan2(E[i][0] - A[i][0], E[i][1] - A[i][1]); g.play('tech1', { from: 0.02, fade: 0, rate: 0 }); g.hot = 0.8; fx(g, 'warp', {}); fx(g, 'burst', {}); }); ai.tgt = null; P.react = null; snd('charge', 1); snd('warp', 1);
    }
    var C0 = 0.66, C1 = 0.86;
    function linkStep(dt) {
      var q = P.link, t0 = q.t; q.t += dt; var t = q.t; P.all.forEach(function (g, i) {
        var c = g.m.cuts[0]; if (g.m.id === 'tech1') { var a = t < C0 ? lerp(0.05, c[0] - 0.02, sm(0, C0, t)) : t < C1 ? lerp(c[0] - 0.02, c[1], (t - C0) / (C1 - C0)) : c[1] + (t - C1) * 1.0; g.rate = dt > 0 ? (a - g.t) / dt : 0; } var u = cl((t - C0) / (C1 - C0), 0, 1), e = u * u * (3 - 2 * u); g.x = lerp(q.A[i][0], q.E[i][0], e); g.z = lerp(q.A[i][1], q.E[i][1], e);
        if (t >= C0 && t < C1) for (var j = 0; j < 3; j++) { var w = Math.random() * TAU, r = 0.1 + 0.35 * Math.random(), cy = Math.cos(g.yaw), sy = Math.sin(g.yaw); fx(g, 'lane', { p: [g.x + cy * Math.cos(w) * r, g.y + 0.75 + Math.sin(w) * r * 2, g.z - sy * Math.cos(w) * r], d: [sy, 0, cy], s: 1.6 }); }
      });
      P.dim = 0.55 * sm(0, 0.3, t) * (1 - sm(C1, C1 + 0.5, t)); if (t0 < C0 && t >= C0) { snd('dash', 1.2); snd('swing', 1.2, P.all[0]); snd('swing', 1.2, P.all[1]); }
      if (q.n < 1 && t >= (C0 + C1) / 2) { q.n = 1; P.slow = P.calm ? 0.55 : 0.20; P.slowT = 0.62; P.flash = P.calm ? 0 : 0.55; P.shake = 1.3; snd('cross', 1.2); P.all.forEach(function (g) { fx(g, 'cross', { p: [q.c[0], q.y + 0.95, q.c[1]], d: [Math.sin(g.yaw), 0.05 * (g.id === 'aoi' ? 1 : -1), Math.cos(g.yaw)], s: 4.6 * q.k, g: q.y }); }); }
      if (q.n === 1 && t >= C1 + 0.10) { q.n = 2; snd('burst', 1.2); P.shake = 1.6; P.all.forEach(function (g) { fx(g, 'burst', { p: [q.c[0], q.y, q.c[1]], g: q.y }); fx(g, 'ring', { p: [q.c[0], q.y, q.c[1]], g: q.y, r: g.id === 'aoi' ? 3.2 : 2.5 }); }); W.dolls.forEach(function (d, i) { var dx = d.x - q.c[0], dz = d.z - q.c[1], l = Math.hypot(dx, dz) || 1; if (l < 6.5 && Math.abs(d.y - q.y) < 2.5) { knock(P.all[i % 2], d, dx / l, dz / l, 1.9); knock(P.all[(i + 1) % 2], d, dx / l, dz / l, 0.8); } }); }
      if (t > C1 + 1.25) { P.link = null; P.linkCd = 0.8; P.dim = 0; P.all.forEach(function (g) { loco(g, 4); }); }
    }
    P.idleMate = function () { return ai; };

    // ================= ふたりでする動き（ハイタッチ・指きり・手をつなぐ など） =================
    // 画面の左に紅、右に蒼。まず歩みよって、カメラの方を向いてから始める
    function place(q, g, t) { var m = g.by[q.id], p = g.path(m, t), a = p[0] + (g.id === 'aoi' ? 1 : -1) * m.pair.g / 2, c = Math.cos(q.y), s = Math.sin(q.y); return [q.c[0] + a * c + p[1] * s, q.c[1] - a * s + p[1] * c]; }
    function fits(q) {
      for (var i = 0; i < 2; i++) { var g = P.all[i], n = q.id === 'p_hand' ? 0 : 8; for (var j = 0; j <= n; j++) { var p = place(q, g, g.by[q.id].dur * j / Math.max(1, n)), h = W.ground(p[0], p[1], q.h, FOOT, STEP), w = W.push(p[0], p[1], q.h, TALL, RAD * 0.8, STEP, true); if (Math.abs(h.y - q.h) > 0.06 || Math.hypot(w[0] - p[0], w[1] - p[1]) > 0.04) return false; } } return true;
    }
    P.pair = function (id, quiet) {
      var L = P.lead, M = P.mate, i, j, q = { id: id, t: 0, ph: 0, y: P.camYaw, c: null, h: L.y, v: 0, bk: 0, n: 0 }; if (P.link || P.duo || L.air || (L.st === 'act' && L.lock > 0) || L.st === 'duo') return false;
      var mx = (L.x + M.x) / 2, mz = (L.z + M.z) / 2, C = Math.hypot(L.x - M.x, L.z - M.z) < 3 && Math.abs(L.y - M.y) < 0.3 ? [[mx, mz], [L.x, L.z]] : [[L.x, L.z]]; if (P.title) C.unshift([0, 4.6]); for (j = 0.7; j < 2.6; j += 0.6) for (i = 0; i < 8; i++) C.push([L.x + j * Math.sin(i * PI / 4), L.z + j * Math.cos(i * PI / 4)]);
      for (i = 0; i < C.length; i++) for (j = 0; j < 5; j++) { q.c = C[i]; q.y = P.camYaw + [0, 0.35, -0.35, 0.7, -0.7][j]; if (!(L.ref && L.ref.b) && fits(q)) { P.duo = q; i = 99; break; } }
      if (!P.duo) { if (!quiet) hook.say(L.ref && L.ref.b ? 'ゆれる足場では できない。広い所で もう一度' : 'ここは せまくて できない。広い所で もう一度'); return false; }
      used(L, 'emo'); ai.tgt = null; P.react = null; P.still = P.rest = 0; q.T = P.all.map(function (g) { return place(q, g, 0); }); P.all.forEach(function (g, i) { var d = Math.hypot(q.T[i][0] - g.x, q.T[i][1] - g.z); if (d > 3.6 || Math.abs(g.y - q.h) > 0.25 || g.air) { warp(g, q.T[i][0], q.h, q.T[i][1], q.y); } g.st = 'duo'; g.sT = 0; g.sp = 0; g.lock = 0; g.fight = 0; g.nx = null; }); if (!quiet) snd('emote', 0.7, L); return true;
    };
    function endDuo() { if (!P.duo) return; var x = P.duo.id === 'p_cross'; P.duo = null; P.dim = 0; P.all.forEach(function (g) { g.sp = 0; loco(g, x ? 4 : 0); g.soft = 1; }); ai.go = 0; }
    function duoStep(dt, I) {
      var q = P.duo, L = P.lead, any = I.jump || I.atk || I.dash || I.guardP || I.awake || I.emote, st = mag(I) > 0.2, m = L.by[q.id]; q.t += dt;
      if (q.ph === 0) {                                                 // 歩みよる
        var ok = 0; P.all.forEach(function (g, i) {
          var dx = q.T[i][0] - g.x, dz = q.T[i][1] - g.z, d = Math.hypot(dx, dz), v = cl(d * 4.5, 0.55, 3.0), go = d > 0.03, y = d > 0.42 ? Math.atan2(dx, dz) : q.y, a = ang(y - g.yaw), id = !go ? 'idle' : v > 1.9 ? 'run' : 'walk'; if (go) { var k = Math.min(d, v * dt) / d; g.x += dx * k; g.z += dz * k; } g.y += (q.h - g.y) * Math.min(1, dt * 12); g.yaw += cl(a, -8 * dt, 8 * dt);
          if (g.m.id !== id) g.play(id, { fade: 0.16 }); g.rate = id === 'run' ? v / 3.5 : id === 'walk' ? cl(v, 0.7, 1.5) : 1; if (!go && Math.abs(ang(q.y - g.yaw)) < 0.05) ok++;
        });
        if (ok > 1 || q.t > 2.4) { q.ph = 1; q.t = 0; P.all.forEach(function (g, i) { g.x = q.T[i][0]; g.z = q.T[i][1]; g.y = q.h; g.yaw = q.y; g.play(q.id, { from: 0, fade: 0.28 }); }); } else if ((any || st) && q.t > 0.3) endDuo(); return;
      }
      if (q.id === 'p_hand') {                                          // 手をつないで歩く：前へ進む。スティックで曲がる。ほかの操作で、手をはなす
        if (st) { var a = ang(Math.atan2(I.mx, I.mz) - q.y); q.y += cl(a, -1.9 * dt, 1.9 * dt); } q.v += (0.86 - q.v) * (1 - Math.exp(-dt * 3)); var o = q.c, n = [o[0] + Math.sin(q.y) * q.v * dt, o[1] + Math.cos(q.y) * q.v * dt]; q.c = [n[0] + Math.sin(q.y) * 0.25, n[1] + Math.cos(q.y) * 0.25]; if (fits(q)) { q.c = n; q.bk = 0; } else { q.c = o; q.v = 0; q.bk += dt; } P.all.forEach(function (g) { g.rate = Math.max(0.5, q.v / 0.77); }); if ((any && q.t > 0.35) || q.bk > 0.5) return endDuo();
      } else if ((any || st) && q.t > 0.4 && !(q.id === 'p_cross' && q.t < 2.9)) return endDuo();
      P.all.forEach(function (g) { var p = place(q, g, g.t); g.x = p[0]; g.z = p[1]; g.yaw = q.y; });
      if (q.id === 'p_cross') { P.dim = 0.4 * sm(0.1, 0.5, q.t) * (1 - sm(2.5, 3.0, q.t)); if (q.n < 1 && L.t >= 1.44) { q.n = 1; snd('dash', 1.1); P.all.forEach(function (g) { snd('swing', 1.2, g); }); } if (q.n < 2 && L.t >= 2.42) { q.n = 2; P.linkCd = 0.8; P.shake = 1.4; P.flash = P.calm ? 0 : 0.35; snd('burst', 1.1); W.dolls.forEach(function (d, i) { var dx = d.x - q.c[0], dz = d.z - q.c[1], l = Math.hypot(dx, dz) || 1; if (l < 6 && Math.abs(d.y - q.h) < 2.5) { knock(P.all[i % 2], d, dx / l, dz / l, 1.9); knock(P.all[(i + 1) % 2], d, dx / l, dz / l, 0.9); } }); } }
      if (!m.loop && L.t >= m.dur - 0.03) endDuo();
    }
    P.endPair = endDuo;

    // ================= ひとやすみ =================
    // しばらく動かないと、ふたりが ひとりでに 動きだす：相棒の小さなしぐさ → おしゃべり → 先頭のしぐさ → ならんで すわる → 紅は いねむり。操作すれば、すぐにやめる
    function pickOne(g, L) { var k; do k = L[Math.floor(Math.random() * L.length)]; while (k === g.was && L.length > 1); g.was = k; return k; }
    function resting(L, M, dt) {
      var calm = L.st === 'loco' && L.sp < 0.1 && !L.air && P.fightT <= 0, free = calm && M.st === 'loco' && M.sp < 0.1 && !M.air && !P.react; P.still += dt; if (P.hold) { P.still = 0; ai.idle = 0; return; } var id;
      if (P.title) {                                                    // はじめの画面：かわるがわる、手をふったりする
        if (free) { ai.idle += dt; if (ai.idle > (ai.nt || 3.2)) { ai.idle = 0; ai.nt = 2.2 + Math.random() * 2.2; P.turn = (P.turn || 0) + 1; if (P.turn % 5 === 0) { P.pair(P.turn % 10 ? 'p_hifive' : 'p_promise', true); return; } var g = P.turn % 2 ? L : M; id = pickOne(g, SHOW[g.id]); if (g === L) gesture(g, id, PB.blank(), { keep: true }); else P.react = { t: 0, id: id, laps: 1 }; } } return;
      }
      if (P.rest === 0 && P.still > 62 && free) { P.rest = 1; gesture(L, 'sit', PB.blank(), { keep: true }); P.react = { t: 0.9, id: 'sit', laps: 99, keep: true }; return; }
      if (P.rest === 1 && P.still > 88 && L.m.id === 'sit' && M.m.id === 'sit') { P.rest = 2; var k = L.id === 'kurenai' ? L : M; k.play('sleep', { fade: 0.8 }); return; }
      if (ai.nod > 0 && (ai.nod -= dt) <= 0 && calm && M.m.id === 'talk') { gesture(L, 'nod', PB.blank(), { keep: true }); return; }                          // 相棒が話しているあいだ、先頭が うなずく
      if (P.rest || !free) { ai.idle = 0; return; } ai.idle += dt;
      if (P.still > P.own) { P.own = P.still + 14 + Math.random() * 10; ai.idle = 0; id = pickOne(L, REST[L.id]); gesture(L, id, PB.blank(), { keep: true }); return; }                            // 先頭も、ときどき
      if (ai.idle > ai.next) { ai.idle = 0; ai.next = 6.5 + Math.random() * 6; ai.tk = (ai.tk || 0) + 1; if (ai.tk % 3 === 0) { P.react = { t: 0, id: 'talk', laps: 1 }; if (P.still > 8) ai.nod = 1.9; } else P.react = { t: 0, id: pickOne(M, REST[M.id]), laps: 1 }; }
    }

    // ================= 1 コマ =================
    P.step = function (dt, I) {
      P.flash *= Math.exp(-dt * 11); P.shake *= Math.exp(-dt * 6); P.stop = Math.max(0, P.stop - dt); if (P.slowT > 0) { P.slowT -= dt; if (P.slowT <= 0) P.slow = 1; } if (P.stop > 0) dt *= 0.08; else dt *= P.slow; P.t += dt; P.linkCd = Math.max(0, P.linkCd - dt); P.hitT -= dt; if (P.hitT <= 0) P.hits = 0; W.step(dt); var L = P.lead, M = P.mate, J;
      P.later = P.later.filter(function (e) { if ((e.t -= dt) > 0) return true; var dx = e.d.x - e.g.x, dz = e.d.z - e.g.z, l = Math.hypot(dx, dz) || 1, k = e.p < 0 ? -1 : 1; knock(e.g, e.d, dx / l * k, dz / l * k, Math.abs(e.p) * (e.g.awk > 0 ? 1.45 : 1)); return false; });      // 飛び道具が届いた
      if (I.jump || I.atk || I.dash || I.guardP || I.awake || I.emote || mag(I) > 0.08) { P.still = 0; P.rest = 0; P.own = 15 + Math.random() * 8; }
      if (P.link) { linkStep(dt); P.all.forEach(function (g) { ctrl(g, PB.blank(), dt); }); } else if (P.duo) { duoStep(dt, I); P.all.forEach(function (g) { ctrl(g, PB.blank(), dt); }); } else {
        resting(L, M, dt); ctrl(L, I, dt); J = think(M, L, dt); ctrl(M, J, dt); var dx = M.x - L.x, dz = M.z - L.z, d = Math.hypot(dx, dz); if (d < 0.46 && Math.abs(M.y - L.y) < 1.2 && M.st !== 'act' && !P.duo) { if (d < 0.01) { dx = 1; d = 1; } var r = W.push(M.x + dx / d * (0.46 - d) * 0.5, M.z + dz / d * (0.46 - d) * 0.5, M.y, TALL, RAD, STEP, true); if (M.air || !low(r[0], r[1], M.y)) { M.x = r[0]; M.z = r[1]; } }
        // 結晶
        W.gems.forEach(function (q) { if (q.on < 0.6) return; for (var i = 0; i < 2; i++) { var g = P.all[i]; if (q.big && g !== L) continue; if (Math.hypot(q.x - g.x, q.z - g.z) < q.r * 0.75 + 0.15 && Math.abs(q.y - g.y - 0.75) < 0.95) { q.t = q.big ? 20 : 12; q.on = 0; P.gems += q.big ? 5 : 1; fx(q.big ? g.id : q.k > 0.5 ? 'aoi' : 'kurenai', 'pick', { p: [q.x, q.y, q.z], s: q.big ? 2 : 1 }); snd('gem', 1, q); hook.gem && hook.gem(q); if (q.big) L.big = 1; break; } } }); if (L.big && !L.air && (L.st === 'loco' || L.st === 'land')) { L.big = 0; act(L, 'gem', { from: 0.1, lock: 1.1, rate: 1.1 }); P.react = { t: 0.7, id: 'joy', laps: 1 }; }
      }
      // 顔の向き：止まっているときは、ときどき相手を見る
      P.all.forEach(function (g) { var o = g === L ? M : L, free = (g.st === 'loco' || g.st === 'land') && !P.link, a = ang(Math.atan2(o.x - g.x, o.z - g.z) - g.yaw), see = free && g.sp < 0.3 && Math.abs(a) < 2.2 && (o.st === 'act' || Math.sin(P.t * 0.42 + (g.id === 'aoi' ? 2.2 : 0)) > 0.35), y = see ? cl(a, -0.95, 0.95) : 0, x = see ? cl(Math.atan2(g.head[1] - o.head[1], 1), -0.4, 0.4) : 0; g.see = see; if (g.look2) { y = g.look2[0]; x = g.look2[1]; } var k = 1 - Math.exp(-dt * 5); g.ly += (y - g.ly) * k; g.lx += (x - g.lx) * k; g.hot *= Math.exp(-dt * 7); });
    };
    P.act = act; P.TK = TK; P.gesture = gesture; P.evade = evade; P.tech = tech; return P;
  };
})();
