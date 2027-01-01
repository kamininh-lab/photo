// 第5章の外伝「月の裏側」: ボス「帝国騎士　四角 明宏」。
//   一「検算」（兜）    … 斬撃・突進・水色の矢・浮いて上から
//   二「証明」（兜なし）… グラフ（式と点線を見せてから、線の上を光が走る）・0 と 1 のます目・ドローン・六角の盾・はじき返し
//   三「書きかえ」（紅紫）… 立方体・広間を横切る太い光（倒れた柱を刻戻しで立てると、かげに隠れられる）・かけぬけ・グラフと NOT
//   二の終わりで 1 度だけ時間を巻きもどす。三の終わりにもう一度使おうとして、装置が言うことを聞かない → 紅蒼交錯でとどめ
//   予告の形（graph・bits・beam・push）は MB.things に置き、絵は mb_foeview.js が同じ数字から描く（見える所 = 当たる所）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, MB = window.MB, FOES = MB.FOES, clamp = R.clamp, rand = R.rand, to = MB.foeTo, wind = MB.foeWind, swing = MB.swing;
  var FLOOR = 180, HP = 2400, P2 = 0.66, P3 = 0.33, BACK = 0.5, U = 24;      // U = グラフの 1 目もり（px）
  var SK = MB.SK = { U: U, X0: 264, Y0: 150, PIL: [156, 372], COL: 63, L0: 12 };
  function GX() { return R.GX; }
  function face(e, p) { e.face = p.x < e.x ? -1 : 1; }
  function pbox(p) { return { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h }; }
  function act(o) { var f = o.run; o.t = 0; o.upd = function (p) { if (G.slow > 0 && G.t % 3) { o.t--; return; } if (!MB.sk || MB.sk.dying || MB.sk.st === 'fail' || MB.sk.st === 'rewind') { o.gone = true; return; } f(o, p); }; MB.things.push(o); return o; }
  function busy(k) { return MB.things.some(function (o) { return o.k === k && !o.gone; }); }
  function mine() { return G.enemies.filter(function (q) { return q.k === 'dron' && !q.dead; }).length; }

  // ---- 声・カットイン ----
  MB.cry = function (key, pic) { var L = MB.CRY[key].split('\n'); G.bossCut = { t: 0, img: 'sk_', pic: pic || 'glasses', name: '四角', line: L[0], line2: L[1], blue: pic !== 'laugh' }; };
  function hint(key) { if (MB.P.told['sk_' + key]) return; MB.P.told['sk_' + key] = 1; MB.says.push({ who: 'Y', face: 'calc', text: MB.CRY[key], t: 0, T: 170 }); }

  // ---- グラフ ----
  var LINES = [{ s: 'y = x/2 + 2', f: function (x) { return x / 2 + 2; } }, { s: 'y = -x/2 + 2', f: function (x) { return -x / 2 + 2; } }],
    PARA = [{ s: 'y = -x²/4 + 4', f: function (x) { return -x * x / 4 + 4; } }, { s: 'y = x²/16 - 1', f: function (x) { return x * x / 16 - 1; } }],
    WAVE = [{ s: 'y = 2 sin x + 1', f: function (x) { return 2 * Math.sin(x) + 1; } }, { s: 'y = 2 cos x + 1', f: function (x) { return 2 * Math.cos(x) + 1; } }];
  SK.LINES = LINES; SK.PARA = PARA; SK.WAVE = WAVE;
  function lines() { return MB.things.filter(function (o) { return o.k === 'graph' && !o.gone; }); }
  SK.graph = function (q, wt, dmg) {
    var TAIL = 5, RUN = 40, used = lines().map(function (o) { return o.ci; }), ci = 0; while (used.indexOf(ci) >= 0) ci++;      // ci = 線と式の色（同時に出ている物とちがう色）
    return act({ k: 'graph', q: q, wt: wt, ci: ci, TAIL: TAIL, RUN: RUN, x: SK.X0, y: SK.Y0, run: function (o, p) {
      if (o.t === wt) MB.snd('trace'); if (o.t < wt) return;
      var hd = o.hd = -11 + (22 + TAIL) * (o.t - wt) / RUN, x, b = pbox(p), px, py;
      for (x = hd - TAIL; x <= hd; x += 0.16) { if (x < -11 || x > 11) continue; px = SK.X0 + x * U; py = SK.Y0 - q.f(x) * U; if (px > b.x - 4 && px < b.x + b.w + 4 && py > b.y - 3 && py < b.y + b.h + 3) { GX().hurtPlayer(dmg, 1, false); break; } }
      if (o.t > wt + RUN) o.gone = true;
    } });
  };
  // ---- 0 と 1 のます目。1 の列に光が落ちる ----　from = ます目を見せはじめるコマ（NOT は、前の光が落ちてから。同時に見せると、どちらが先か読めない）
  SK.bits = function (n, wt, dmg, not, from) {
    return act({ k: 'bits', n: n, wt: wt, from: from || 0, x: SK.X0, y: 100, not: !!not, run: function (o, p) {
      if (o.t === wt) { MB.snd('drop'); GX().shake(5); } if (o.t < wt) return;
      var c = clamp(Math.floor((p.x - SK.L0) / SK.COL), 0, 7); if (o.t < wt + 14 && (n >> (7 - c)) & 1) GX().hurtPlayer(dmg, 1, false);
      if (o.t > wt + 24) o.gone = true;
    } });
  };
  SK.number = function (p) {      // 1 が 3〜5 個。主人公のいる列は 1、そのとなりのどちらかは 0
    var n, c = clamp(Math.floor((p.x - SK.L0) / SK.COL), 0, 7), k, i, b, l, r;
    for (i = 0; i < 60; i++) { n = Math.floor(rand(1, 255)); for (k = 0, b = 0; b < 8; b++) k += (n >> b) & 1; l = c > 0 && !((n >> (8 - c)) & 1); r = c < 7 && !((n >> (6 - c)) & 1); if (k > 2 && k < 6 && (n >> (7 - c)) & 1 && (l || r)) return n; }
    return 170;
  };
  // ---- 太い光。立っている柱と、四角の間にいなければ当たる ----
  SK.beam = function (e, wt) {
    return act({ k: 'beam', x: e.x, y: 128, d: e.face, wt: wt, T: 44, y0: 78, y1: 178, run: function (o, p) {
      var end = o.d > 0 ? G.arena[1] : G.arena[0]; MB.pillars.forEach(function (c) { if (c.left > 0 && c.kk > 0.6 && (c.x - o.x) * o.d > 20 && (end - c.x) * o.d > 0) end = c.x; }); o.end = end;
      if (o.t === wt) { MB.snd('beam'); G.flash = Math.max(G.flash, 0.25); } if (o.t < wt) return; GX().shake(3);
      if (o.t < wt + o.T && (p.x - o.x) * o.d > 6 && (end - p.x) * o.d > -2 && p.y > o.y0 && p.y - p.h < o.y1) GX().hurtPlayer(20, o.d, true);
      if (o.t >= wt + o.T) { o.gone = true; MB.pillars.forEach(function (c) { if (c.x === end) c.left = Math.min(c.left, 20); }); }
    } });
  };
  MB.pillars = [];
  function pillars() {
    MB.pillars = SK.PIL.map(function (x) {
      var o = { k: 'pillar', t: 0, x: x, y: FLOOR, r: 26, boss: true, label: '刻戻し', left: 0, kk: 0, can: function () { return o.left < 40 && MB.sk && !MB.sk.dying && MB.sk.phase === 3 && MB.sk.st !== 'fail'; } };
      o.use = function () { o.left = 420; MB.snd('rewind'); GX().fx({ type: 'ring', x: x, y: FLOOR - 40, life: 24, r: 60, col: '#9fe0ff' }); };
      o.upd = function () { if (o.left > 0) o.left--; o.kk = clamp(o.kk + (o.left > 0 ? 0.08 : -0.08), 0, 1); }; MB.things.push(o); return o;
    });
  }

  // ---- 考え ----
  function blink(e, x) { e.bx = clamp(x, G.arena[0] + 26, G.arena[1] - 26); to(e, 'glitch'); MB.snd('glitch'); }      // 消えて、別の場所へ（攻撃ではない）
  function next(e) { to(e, 'idle'); e.cd = e.phase === 1 ? rand(34, 60) : e.phase === 2 ? rand(30, 52) : rand(18, 36); }
  function far(e, p) { return p.x < SK.X0 ? G.arena[1] - 46 : G.arena[0] + 46; }
  function choose(e, p) {
    var ad = Math.abs(p.x - e.x), k, n;
    if (e.q.length) k = e.q.shift();
    else if (e.phase === 1) k = MB.pick(e, [['slash', ad < 110 ? 5 : 2], ['rush', ad > 70 ? 4 : 1], ['bolt', ad > 90 ? 4 : 1], ['hover', 3]]);
    else if (e.phase === 2) k = MB.pick(e, [['graph', 4], ['bits', 4], ['drones', mine() ? 0 : 2], ['shield', e.shCd > 0 ? 0 : 3], ['push', ad < 56 ? 5 : 0]]);
    else k = MB.pick(e, [['cubes', 4], ['beam', e.beamCd > 0 ? 0 : 4], ['run', 4], ['graph', 3], ['bits', 3], ['push', ad < 50 ? 3 : 0]]);
    e.last = k; e.move = k;
    if (k === 'slash') { if (ad > 58) to(e, 'near'); else { e.n = 0; wind(e, 'slw', 27); } }
    else if (k === 'rush') wind(e, 'rushw', 32);
    else if (k === 'bolt') { e.n = e.phase === 1 ? 2 : 3; wind(e, 'boltw', 30); }
    else if (k === 'hover') wind(e, 'hopw', 25);
    else if (k === 'push') { wind(e, 'pushw', 27); act({ k: 'pushring', wt: e.wt, x: e.x, y: e.y - 18, rad: 58, run: function (o, q) { o.x = e.x; o.y = e.y - 18; if (o.t >= o.wt && o.t < o.wt + 8 && Math.hypot(q.x - o.x, q.y - 16 - o.y) < o.rad + 6) GX().hurtPlayer(10, q.x < o.x ? -1 : 1, true); if (o.t > o.wt + 16) o.gone = true; } }); }
    else if (k === 'run') { e.n = 2; blink(e, far(e, p)); e.after = 'runw'; }
    else if (k === 'beam') { blink(e, far(e, p)); e.after = 'beamw'; }
    else if (k === 'shield') wind(e, 'shw', 26);
    else { if (ad < 90 || e.phase === 3) { blink(e, far(e, p)); e.after = k; } else cast(e, p, k); }
  }
  function cast(e, p, k) {      // 立ったまま、離れて使う技
    var K = MB.windK(), n, w, i; face(e, p);
    if (k === 'graph') {
      e.gi = (e.gi || 0) + 1; hint('graph');
      if (e.phase === 2) { n = e.gi === 1 ? LINES : e.gi === 2 ? PARA : e.gi === 3 ? WAVE : [LINES, PARA, WAVE][Math.floor(rand(0, 2.99))]; w = Math.round(62 * K); SK.graph(n[Math.random() < 0.5 ? 0 : 1], w, 12); if (e.gi > 3) SK.graph(LINES[p.x < SK.X0 ? 1 : 0], w + 46, 12); }
      else { w = Math.round(54 * K); SK.graph(LINES[0], w, 12); SK.graph(LINES[1], w, 12); SK.graph(WAVE[Math.random() < 0.5 ? 0 : 1], w + 50, 12); }
      to(e, 'holo'); e.wt = w; e.len = w + 60;
    } else if (k === 'bits') { hint('bits'); n = SK.number(p); w = Math.round((e.phase === 2 ? 58 : 48) * K); i = SK.bits(n, w, 12); if (e.phase === 3 || e.bi) SK.bits(255 - n, w + Math.round(46 * K), 12, true, w).prev = i; e.bi = 1;      // prev = 前の数（上の札で「数 → NOT 数」と 1 行に並べる）
      to(e, 'term'); e.wt = w; e.len = w + 50; }
    else if (k === 'drones') { to(e, 'depl'); e.wt = 30; e.len = 56; }
    else if (k === 'cubes') { to(e, 'cubew'); e.wt = Math.round(36 * K); e.len = 0; MB.snd('charge'); }
    else if (k === 'runw') wind(e, 'runw', 28);
    else if (k === 'beamw') { hint('pillar'); to(e, 'beamw'); e.wt = Math.round(84 * K); SK.beam(e, e.wt); e.beamCd = 760; MB.snd('charge'); }
    else next(e);
  }

  FOES.shikaku = {
    w: 14, h: 38, hp: HP, exp: 0, touch: 8, armor: true,
    init: function (e) { e.name = '帝国騎士　四角 明宏'; e.sub = 'KNIGHT OF THE EMPIRE  -  YOSUMI'; e.banner = '答え合わせ'; e.phase = 1; e.q = []; e.cd = 40; e.hist = []; e.crack = 0; },
    ai: function (e, p) {
      var d = p.x - e.x, ad = Math.abs(d), A = G.arena || [12, 516], i, a, st = e.st;
      if (e.shCd > 0) e.shCd--; if (e.beamCd > 0) e.beamCd--; if (e.flCd > 0) e.flCd--;
      e.g = 0.45; e.noTouch = /stand|glitch|change|rewind|fail|kneel|gone/.test(st);
      if (/stand|kneel|gone/.test(st)) { e.vx = 0; return; }
      if (e.phase === 2 && !e.back) { e.hist.push([p.x, p.y, p.face, e.x, e.y, e.face, p.chars.kurenai.hp, p.chars.aoi.hp]); if (e.hist.length > 180) e.hist.shift(); }

      if (st === 'idle') {
        if (e.sh > 0) return shield(e, p, d, ad);
        face(e, p);
        if (e.phase === 1) e.vx = ad > 130 ? e.face * 1.2 : ad < 44 ? -e.face * 0.9 : e.vx * 0.8; else e.vx = ad < 90 ? -e.face * (e.phase === 3 ? 1.6 : 1) : ad > 190 ? e.face : e.vx * 0.8;
        if (e.cd <= 0) { e.vx = 0; choose(e, p); }
      } else if (st === 'near') { face(e, p); e.vx = e.face * 2.6; if (ad < 50 || e.stT > 60) { e.n = 0; wind(e, 'slw', 27); } }
      else if (st === 'slw') { e.vx = 0; if (e.stT < 12) face(e, p); if (e.stT >= e.wt) { to(e, 'sl'); e.vx = e.face * 3.2; R.snd('slash_blue2'); } }
      else if (st === 'sl') { e.vx *= 0.84; if (e.stT < 7) swing(e, -4, -38, 56, 36, 11, e.n === 1); if (e.stT > 19) { if (++e.n < 2) { to(e, 'sl'); face(e, p); e.vx = e.face * 3.8; R.snd('slash_blue4'); } else { to(e, 'rec'); e.rt = 34; } } }
      else if (st === 'rushw') { e.vx = -e.face * 0.15; if (e.stT < e.wt - 12) { face(e, p); e.tx = clamp(p.x + e.face * 84, A[0] + 16, A[1] - 16); } if (e.stT >= e.wt) { to(e, 'rush'); MB.snd('dash'); } }
      else if (st === 'rush') { e.vx = e.face * 6.8; swing(e, -8, -36, 30, 36, 13, true); if (G.t % 2 === 0) MB.trail(e); if ((e.tx - e.x) * e.face <= 4 || e.stT > 60) { e.vx = 0; to(e, 'rec'); e.rt = 32; } }
      else if (st === 'boltw') { e.vx = 0; if (e.stT < e.wt - 8) face(e, p); if (e.stT >= e.wt) to(e, 'bolt'); }
      else if (st === 'bolt') { if (e.stT % 24 === 1 && e.n > 0) { e.n--; MB.shot({ look: 'bolt', x: e.x + e.face * 16, y: e.y - 17, vx: e.face * 4.3, r: 5, bw: 18, bh: 8, dmg: 9, life: 150, col: '#7af3ff' }); R.snd('shot'); } if (e.n <= 0 && e.stT % 24 === 20) { to(e, 'rec'); e.rt = 26; } }
      else if (st === 'hopw') { e.vx = 0; if (e.stT >= e.wt) { to(e, 'hover'); MB.snd('dash'); } }
      else if (st === 'hover') { e.g = 0; e.vy = clamp((82 - e.y) * 0.12, -5, 5); e.vx = clamp(d * 0.05, -2.4, 2.4); face(e, p); if (e.stT > 58) { wind(e, 'divew', 27); e.vx = 0; } }
      else if (st === 'divew') { e.g = 0; e.vy = 0; e.vx = 0; if (e.stT < e.wt - 10) { a = clamp(p.x - e.x, -120, 120); e.tx = e.x + a; e.face = a < 0 ? -1 : 1; } if (e.stT >= e.wt) { to(e, 'dive'); R.snd('slash_blue4'); } }
      else if (st === 'dive') { e.g = 0; a = Math.atan2(FLOOR - e.y + 12, e.tx - e.x); e.vx = Math.cos(a) * 8; e.vy = Math.max(3, Math.sin(a) * 8); swing(e, -12, -36, 26, 38, 14, true); if (G.t % 2 === 0) MB.trail(e); if (e.ground || e.stT > 40) { e.vx = 0; to(e, 'rec'); e.rt = 38; GX().shake(7); GX().dust(e.x, e.y, 12); R.snd('slam_red'); MB.quake(e.x + 14, e.y, 1, 3.3, 9, 15); MB.quake(e.x - 14, e.y, -1, 3.3, 9, 15); } }
      else if (st === 'rec') { e.vx *= 0.8; if (e.stT > e.rt) next(e); }
      else if (st === 'flinch') { e.vx *= 0.88; if (e.stT > 30) next(e); }
      else if (st === 'daze') { e.vx *= 0.85; if (e.stT > 110) next(e); }
      else if (st === 'glitch') { e.vx = 0; if (e.stT === 12) { e.x = e.bx; e.y = FLOOR; face(e, p); } if (e.stT > 24) { a = e.after; e.after = null; if (a) cast(e, p, a); else next(e); } }
      else if (st === 'holo' || st === 'term') { e.vx = 0; if (e.stT > e.len) next(e); }
      else if (st === 'depl') { e.vx = 0; if (e.stT === e.wt) { MB.snd('drone'); [-1, 1].forEach(function (s) { MB.foe('dron', clamp(e.x + s * 40, 30, 498), e.y - 56, { exp: 3 }); }); } if (e.stT > e.len) next(e); }
      else if (st === 'pushw') { e.vx = 0; if (e.stT === e.wt) MB.snd('shield'); if (e.stT > e.wt + 26) next(e); }
      else if (st === 'shw') { e.vx = 0; if (e.stT >= e.wt) { e.sh = 420; e.lag = 0; MB.snd('shield'); to(e, 'idle'); e.cd = 50; } }
      else if (st === 'hexw') { e.vx = 0; if (e.stT >= e.wt) { [-0.26, 0, 0.26].forEach(function (q) { MB.aimShot(e, e.x + e.face * 18, e.y - 18, 3, { a: (e.face > 0 ? 0 : Math.PI) + q, look: 'hex', r: 5, dmg: 9, col: '#7af3ff' }); }); R.snd('shot'); to(e, 'idle'); e.cd = 80; } }
      else if (st === 'cubew') { e.vx = 0; face(e, p); if (e.stT >= e.wt) { i = e.stT - e.wt; if (i % 9 === 0 && i < 54) { a = i / 9 / 6 * Math.PI * 2; MB.aimShot(e, e.x + Math.cos(a) * 30, e.y - 34 + Math.sin(a) * 18, 4.4, { look: 'cube', r: 6, dmg: 9, col: '#ff5ac8', ghost: true, life: 120 }); R.snd('shot'); } if (i > 76) next(e); } }
      else if (st === 'runw') { e.vx = 0; face(e, p); if (e.stT >= e.wt) { to(e, 'run'); MB.snd('dash'); } }
      else if (st === 'run') { e.vx = e.face * 5.6; swing(e, -8, -36, 26, 36, 13, true); if (G.t % 2 === 0) MB.trail(e); if (e.x < A[0] + 22 || e.x > A[1] - 22) { e.vx = 0; e.x = clamp(e.x, A[0] + 24, A[1] - 24); if (--e.n > 0) { e.face = -e.face; wind(e, 'runw', 26); } else { to(e, 'rec'); e.rt = 40; } } }
      else if (st === 'beamw') { e.vx = 0; if (e.stT > e.wt + 46) { to(e, 'rec'); e.rt = 54; } }
      else if (st === 'change') change(e);
      else if (st === 'rewind') rewind(e, p);
      else if (st === 'fail') fail(e, p);
    },
    onHit: function (e, dmg, dir, kb, opt) {
      if (e.st === 'fail') { if (opt.cross) { if (opt.heavy) MB.bossEnd(e); return null; } MB.autoCross = 40; return null; }
      if (e.sh > 0 && dir !== e.face) {
        if (opt.heavy || opt.cross) { e.sh = 0; e.shCd = 900; to(e, 'daze'); e.vx = dir * 2.4; MB.snd('gbreak'); GX().text(e.x, e.y - 48, 'BREAK!', '#9fe0ff', true); GX().burst(e.x + e.face * 16, e.y - 20, 26, ['#7af3ff', '#ffffff'], 4, 34, 0.08); return null; }
        return { mul: 0.08, guard: true };
      }
      return null;
    },
    afterHit: function (e, d, dir) {
      if (e.st === 'fail') { e.hp = Math.max(1, e.hp); return; }
      if (e.phase === 1 && e.hp <= e.max * P2) return gate(e, P2, 'change', 2);
      if (e.phase === 2 && e.hp <= e.max * P3) return e.back ? gate(e, P3, 'change', 3) : gate(e, P3, 'rewind', 2);
      if (e.phase === 3 && e.hp <= 1) { e.hp = 1; G.shots = []; clearFoes(); to(e, 'fail'); e.vx = 0; e.invul = 1e9; return; }      // 同じ紅蒼交錯の残りの一撃を、とどめに数えない
      e.poise = (e.poise || 0) + d; e.poiseT = 150;
      if (e.poise > 74 && !(e.flCd > 0) && /idle|rec|near|holo|term/.test(e.st) && !(e.sh > 0)) { e.poise = 0; e.flCd = 260; to(e, 'flinch'); e.vx = dir * 2.2; }
    }
  };
  function gate(e, k, st, ph) { e.hp = Math.round(e.max * k); e.sh = 0; e.nx = ph; G.shots = []; clearFoes(); to(e, st); e.vx = 0; e.invul = 1e9; G.hitstop = Math.max(G.hitstop, 10); G.slow = Math.max(G.slow, 30); }
  function clearFoes() { G.enemies.forEach(function (q) { if (q.k === 'dron') { q.dead = true; GX().fx({ type: 'boom', x: q.x, y: q.y - 6, life: 14, r: 16 }); } }); }
  function shield(e, p, d, ad) {
    if (--e.sh <= 0) { e.sh = 0; e.shCd = 600; next(e); return; }
    if (d * e.face < 0) { if (++e.lag > 40) { e.face = -e.face; e.lag = 0; } } else e.lag = 0;
    e.vx = ad > 60 && d * e.face > 0 ? e.face * 0.8 : 0; if (e.cd <= 0 && d * e.face > 0) wind(e, 'hexw', 30);
  }
  function change(e) {      // 段の変わり目
    e.vx = 0; if (e.y < FLOOR - 1) { e.stT = 0; return; }      // 浮いていたら、下りてから
    if (e.stT === 20) { MB.cry(e.nx === 2 ? 'p2' : 'p3', e.nx === 2 ? 'calc' : 'laugh'); if (e.nx === 3) { R.snd('dragon_rage'); GX().shake(8); G.flash = 0.3; GX().fx({ type: 'ring', x: e.x, y: e.y - 20, life: 34, r: 160, col: '#ff5ac8' }); } }
    if (e.stT > 112) { e.phase = e.nx; e.invul = 0; e.q = e.phase === 2 ? ['graph', 'bits', 'shield'] : ['beam', 'cubes', 'run']; e.gi = 0; next(e); e.cd = 10; }
  }
  // いまの一手は、なかったことにしよう: 3 秒ぶん、二人と四角の場所を逆にたどる。体力も、その時のものへ
  function rewind(e, p) {
    var t = e.stT, H = e.hist, h; e.vx = 0; p.inv = Math.max(p.inv, 40);
    if (t === 16) { MB.cry('rewind', 'glasses'); }
    if (t === 90) { MB.snd('rewind'); G.cross = null; }
    if (t > 90 && H.length) { for (var i = 0; i < 2 && H.length; i++) h = H.pop(); MB.rewT = Math.min(1, (t - 90) / 12); p.x = h[0]; p.y = h[1]; p.face = h[2]; p.vx = p.vy = 0; p.st = 'free'; e.x = h[3]; e.y = h[4]; e.face = h[5]; e.vy = 0; e.hh = h; e.hp = Math.min(e.max * BACK, e.hp + e.max * (BACK - P3) / 85); p.chars.kurenai.hp = Math.max(p.chars.kurenai.hp, p.chars.kurenai.down ? 0 : h[6]); p.chars.aoi.hp = Math.max(p.chars.aoi.hp, p.chars.aoi.down ? 0 : h[7]); }
    if (t > 90 && !H.length) { e.back = 1; e.crack = 1; e.hp = Math.round(e.max * BACK); e.invul = 0; MB.rewT = 0; MB.snd('crack'); GX().shake(8); GX().toast('時環炉に、ひびが入った', '#9fe0ff'); next(e); e.cd = 40; }
  }
  // もう一度使おうとして、装置が言うことを聞かない → 大きなすき
  function fail(e, p) {
    var t = e.stT; e.vx = 0; e.invul = t < 150 ? 1e9 : 0;
    if (t === 10) MB.cry('rewind', 'glasses');
    if (t === 92) { e.crack = 2; MB.snd('crack'); GX().shake(12); G.flash = 0.4; MB.music(null); }
    if (t === 104) MB.cry('fail', 'shock');
    if (t === 150) { ['kurenai', 'aoi'].forEach(function (k) { var c = p.chars[k]; if (c.down) { c.down = false; c.downT = 0; c.hp = Math.max(1, Math.round(c.max * 0.2)); } }); p.cross = 100; MB.finisher = true; }
    if (t > 150) { p.cross = 100; if (t > 1500) MB.autoCross = 2; }
  }
  MB.trail = function (e) { if (MB.ghosts) MB.ghosts.push({ x: e.x, y: e.y, face: e.face, b: G.t, t: 0, st: e.st, stT: e.stT, animT: e.animT, phase: e.phase }); };

  // ---- 小さなドローン ----
  FOES.dron = {
    w: 16, h: 14, hp: 18, exp: 3, touch: 4, fly: true,
    ai: function (e, p) {
      if (e.st === 'idle') { e.vx = clamp((p.x + (e.x < p.x ? -80 : 80) - e.x) * 0.02, -1.3, 1.3); e.vy = clamp((92 + Math.sin(e.animT * 0.06) * 8 - e.y) * 0.05, -1, 1); face(e, p); if (e.cd <= 0) wind(e, 'aim', 42); }
      else if (e.st === 'aim') { e.vx *= 0.9; e.vy *= 0.9; if (e.stT < e.wt - 14) { e.aim = Math.atan2(p.y - 17 - (e.y - 7), p.x - e.x); face(e, p); } if (e.stT >= e.wt) { MB.aimShot(e, e.x + Math.cos(e.aim) * 9, e.y - 7 + Math.sin(e.aim) * 9, 3.3, { a: e.aim, look: 'ray', r: 4, dmg: 7, col: '#7af3ff' }); R.snd('shot'); to(e, 'rec'); } }
      else if (e.stT > 30) { to(e, 'idle'); e.cd = rand(90, 140); }
    }
  };

  // ---- 始まりと終わり ----
  function start() {
    var e = MB.sk; e.invul = 0; to(e, 'idle'); e.cd = 150; MB.cryT = 92; G.boss = e; G.bossIntro = 110; MB.fight = 'shikaku'; MB.finisher = false; MB.autoCross = 0; MB.music('shikaku'); e.q = ['slash', 'rush', 'bolt', 'hover'];
    pillars();
  }
  MB.bossRoom = function (o) {
    var P = MB.P;
    function appear() { var e = MB.sk = MB.foe('shikaku', o.x, o.y); e.elite = 'shikaku'; to(e, 'stand'); e.face = -1; e.invul = 1e9; return e; }
    if (P.done) { MB.things.push({ k: 'again', t: 0, x: SK.X0, y: FLOOR, r: 30, label: 'もう一度 たたかう', can: function () { return !MB.sk; }, use: function () { appear(); go(); } }); return; }
    appear();
    function go() { G.arena = [14, MB.room.W - 14]; MB.fight = 'shikaku'; if (P.told.reunion) MB.talk('again', start); else MB.scene('reunion', function () { MB.talk('reunion', function () { P.told.reunion = 1; MB.save(); start(); }); }); }
    o.upd = function (p) { if (o.on || MB.trans || p.x < 84 || !p.ground || p.st !== 'free' || !MB.sk) return; o.on = true; p.vx = 0; go(); };
  };
  // とどめが入った
  MB.bossEnd = function (e) { e.won = true; };
  // 毎コマ、本編の動きの前に: とどめの場面で斬ったら、そのまま紅蒼交錯になる
  //   交錯は画面の外の相手には当たらないので、離れていたら、幕の出る間に四角の前まで駆けよる
  MB.bossPre = function () {
    var X = G.cross, p = G.pl, e = MB.sk, d;
    if (MB.finisher && X && X.t < 2 && e && Math.abs(e.x - p.x) > 90) { d = e.x < p.x ? 1 : -1; GX().ghost(p, 16); X.x = p.x = clamp(e.x + d * 78, G.arena[0] + 12, G.arena[1] - 12); X.face = p.face = -d; }
    if (!(MB.autoCross > 0)) return; MB.autoCross--;
    if (MB.finisher && !G.cross && G.pl.st !== 'cross' && MB.sk && !MB.sk.won) { G.pl.cross = 100; G.pl.st = 'free'; I.hit.cross = true; }
  };
  MB.bossStep = function () {      // 毎コマ、本編の動きのあとに（mb_flow.js から）。紅蒼交錯が終わったら、結末へ
    var e = MB.sk; if (MB.cryT > 0 && !G.cross && --MB.cryT === 0 && e && !e.dying) MB.cry('p1');      // 二人の技のあいだは、待つ
    if (!e || !e.won || G.cross || MB.trans) return;
    e.won = false; e.dying = true; to(e, 'kneel'); G.boss = null; G.bossCut = null; G.shots = []; MB.finisher = false; MB.autoCross = 0; MB.fight = null; MB.P.boss = 1; MB.save();
    MB.endWait = 70;
  };
  MB.ending = function () { MB.talk('after', function () { MB.scene('fall', function () { MB.finish(); }); }); };
})();
