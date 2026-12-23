// 第5章の外伝「月の裏側」: 強敵 2 体。
//   《望月》 mochi … 大きく跳んで杵を打ちおろす・3 回つく・なぎはらう・餅を投げる（床に残った餅は、足がねばる）。体力が半分になると、続けて跳ぶ
//   第零型 zerotype … 溶けた鉄の上の、作りかけの大きな機兵。腕（zarm）を 2 本ともこわすと、胸の炉がむき出しになる
//   体力が尽きると e.onKill → st 'die' → MB.eliteEnd(e)（mb_flow.js）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, MB = window.MB, FOES = MB.FOES, clamp = R.clamp, rand = R.rand, to = MB.foeTo, wind = MB.foeWind, swing = MB.swing;
  function GX() { return R.GX; }
  function face(e, p) { e.face = p.x < e.x ? -1 : 1; }
  function pick(e, L) { var i, s = 0, r; L = L.filter(function (q) { return q[1] > 0 && (q[0] !== e.last || L.length < 2); }); L.forEach(function (q) { s += q[1]; }); r = rand(0, s); for (i = 0; i < L.length; i++) if ((r -= L[i][1]) <= 0) break; return (e.last = L[Math.min(i, L.length - 1)][0]); }
  MB.pick = pick;
  // 床を走る波。d = 向き、h = 高さ
  function quake(x, y, d, v, dmg, h, life) { MB.shot({ look: 'wave', x: x, y: y - h / 2, vx: d * v, bw: 14, bh: h, r: h / 2, life: life || 44, dmg: dmg, ghost: true, big: true, pierce: true, fy: y, step: function (s) { if (!GX().standAt(s.x, s.fy)) s.dead = true; } }); }
  MB.quake = quake;
  function dying(e, dir) { e.dead = false; e.dying = true; e.hp = 0; to(e, 'die'); e.vx = dir * 1.2; e.noTouch = true; G.shots = []; G.enemies.forEach(function (q) { if (q !== e && !q.dead && !q.body) { q.dead = true; GX().fx({ type: 'boom', x: q.x, y: q.y - 8, life: 14, r: 16 }); } }); R.snd('boss_die'); MB.music(null); }
  function dieStep(e, n) {
    e.vx *= 0.94; if (e.stT % 7 === 0) { GX().fx({ type: 'boom', x: e.x + rand(-e.w / 2, e.w / 2), y: e.y - rand(6, e.h), life: 18, r: rand(16, 32) }); GX().shake(4); if (e.stT % 14 === 0) R.snd('explosion'); }
    if (e.stT > n) { GX().fx({ type: 'ring', x: e.x, y: e.y - e.h / 2, life: 34, r: 150, col: '#ffffff' }); GX().burst(e.x, e.y - e.h / 2, 46, ['#ffe9a8', '#ffffff', '#ff9a6a', '#cfc9e4'], 5, 46, 0.16); G.flash = Math.max(G.flash, 0.5); e.dead = true; MB.eliteEnd(e); }
  }
  MB.dying = dying; MB.dieStep = dieStep;

  // ---- 大機兎《望月》----
  FOES.mochi = {
    w: 48, h: 60, hp: 1100, exp: 0, touch: 9, armor: true,
    init: function (e) { e.name = '大機兎《望月》'; e.sub = 'GIANT RABBIT  -  MOCHIZUKI'; e.banner = '望月の間　―　もちつき注意'; e.cd = 50; },
    ai: function (e, p) {
      var d = p.x - e.x, ad = Math.abs(d), rage = e.hp < e.max * 0.5, k;
      if (e.dying) { dieStep(e, 100); return; }
      if (e.poiseT <= 0) e.poise = 0;
      if (e.st === 'idle') {
        e.vx *= 0.8; if (!e.ground) return; face(e, p);
        if (rage && !e.rage) { e.rage = true; to(e, 'roar'); MB.snd('mech'); GX().shake(5); return; }
        if (e.cd > 0) return;
        k = pick(e, [['swing', ad < 84 ? 4 : 0], ['pet', ad < 150 ? 4 : 1], ['leap', ad > 60 ? 4 : 2], ['throw', ad > 90 ? 3 : 0]]);
        if (k === 'leap') { e.n = rage ? 3 : 1; wind(e, 'crouch', 34); } else if (k === 'pet') { e.n = 0; wind(e, 'petw', 32); } else wind(e, k + 'w', k === 'swing' ? 30 : 34);
      } else if (e.st === 'roar') { e.vx = 0; e.invul = e.stT < 50 ? 1 : 0; if (e.stT > 50) { to(e, 'idle'); e.cd = 0; } }
      else if (e.st === 'crouch') { e.vx = 0; face(e, p); if (e.stT >= e.wt) { e.vy = -8.8; e.vx = clamp(d / 39, -6.5, 6.5); to(e, 'leap'); R.snd('jump'); GX().dust(e.x, e.y, 10); } }
      else if (e.st === 'leap') {
        if (e.stT > 6 && !e.ground) swing(e, -20, -30, 40, 34, 16, true);
        if (e.ground && e.stT > 6) { e.vx = 0; e.done = false; swing(e, -44, -34, 88, 36, 18, true); quake(e.x + 24, e.y, 1, 3.2, 11, 18); quake(e.x - 24, e.y, -1, 3.2, 11, 18); GX().shake(9); GX().dust(e.x, e.y, 18); R.snd('slam_red'); MB.snd('pound'); if (--e.n > 0) wind(e, 'crouch', 26); else to(e, 'rec'); }
      } else if (e.st === 'petw') { e.vx = MB.sees(e, p, 400, 90) && ad > 50 ? e.face * 0.7 : 0; if (e.stT < e.wt * 0.6) face(e, p); if (e.stT >= e.wt) { to(e, 'pet'); e.n++; e.vx = 0; R.snd('slam_red'); MB.snd('pound'); GX().shake(e.n === 3 ? 9 : 5); GX().dust(e.x + e.face * 36, e.y, 10); quake(e.x + e.face * 40, e.y, e.face, e.n === 3 ? 3.8 : 3, e.n === 3 ? 13 : 9, e.n === 3 ? 34 : 16, 60); } }
      else if (e.st === 'pet') { if (e.stT < 6) swing(e, 4, -50, 54, 52, 15, true); if (e.stT > 10) { if (e.n < 3) wind(e, 'petw', 26); else to(e, 'rec'); } }
      else if (e.st === 'swingw') { e.vx = 0; if (e.stT < e.wt * 0.5) face(e, p); if (e.stT >= e.wt) { to(e, 'swing'); e.vx = e.face * 2.4; R.snd('slash_red3'); } }
      else if (e.st === 'swing') { e.vx *= 0.88; if (e.stT < 10) swing(e, -12, -46, 86, 40, 14, true); if (e.stT > 20) to(e, 'rec'); }
      else if (e.st === 'throww') { e.vx = 0; face(e, p); if (e.stT >= e.wt) { to(e, 'throw'); MB.snd('spit'); [-46, 0, 46].forEach(function (o, i) { var T = 44 + i * 6, g = 0.16; MB.shot({ look: 'mochi', x: e.x + e.face * 10, y: e.y - 56, vx: clamp((d + o) / T, -5, 5), vy: -(56 - 8) / T * -1 - g * T / 2, g: g, r: 7, dmg: 8, life: 160, col: '#fff6e8', wall: puddle }); }); } }
      else if (e.st === 'throw') { if (e.stT > 34) { to(e, 'idle'); e.cd = 20; } }
      else if (e.st === 'rec') { e.vx *= 0.7; if (e.stT > (e.rage ? 52 : 66)) { to(e, 'idle'); e.cd = rand(10, 34); } }
      else if (e.st === 'daze') { e.vx *= 0.85; if (e.stT > 120) { to(e, 'idle'); e.cd = 14; } }
    },
    afterHit: function (e, d, dir) { e.poise = (e.poise || 0) + d; e.poiseT = 240; if (e.poise > 130 && !/daze|leap|crouch|roar/.test(e.st) && e.ground && !e.dying) { e.poise = 0; to(e, 'daze'); e.vx = dir * 1.4; R.snd('explosion'); GX().text(e.x, e.y - 74, 'BREAK!', '#ffe04a', true); } },
    onKill: dying
  };
  // 床に落ちた餅。ふむと、足がねばる（傷は受けない。ダッシュなら抜けられる）
  function puddle(s) {
    var y = GX().floorAt(s.x, s.y - 16); MB.snd('spit'); if (y == null || Math.abs(y - s.y) > 26) return;
    GX().burst(s.x, y - 4, 8, ['#fff6e8', '#ffffff'], 1.8, 20, 0.1);
    MB.shot({ look: 'puddle', x: s.x - s.vx, y: y - 3, r: 6, life: 260, dmg: 0, ghost: true, soft: true, fy: y, step: function (q, p) { if (p.ground && p.st !== 'dash' && Math.abs(p.x - q.x) < 17 && Math.abs(p.y - q.fy) < 4) p.vx *= 0.62; } });
  }

  // ---- 機兵 第零型 ----
  // 奥に立つ大きな上半身。腕は別の敵（zarm）で、体力の帯には 3 つの合計が出る。胸の炉は、腕が 2 本ともこわれるまで傷つかない
  var CORE = 260, ARM = 300;
  FOES.zerotype = {
    w: 64, h: 104, hp: CORE + ARM * 2, exp: 0, touch: 0, armor: true, fly: true,
    init: function (e) {
      e.name = '機兵　第零型'; e.sub = 'PROTOTYPE  -  ZERO'; e.banner = '零型の間　―　起動'; e.noTouch = true; e.cd = 60; e.y0 = e.y;
      e.arms = [1, -1].map(function (s) { var a = MB.foe('zarm', e.x + s * 78, e.y - 34, { side: s, body: e }); a.elite = 'zarm'; return a; });
    },
    boxes: function (e) { return [{ x: e.x - 19, y: e.y - 92, w: 38, h: 40, weak: false }]; },
    onHit: function (e) { return e.open ? null : { mul: 0.02, guard: true }; },
    ai: function (e, p) {
      var L, a, k, i, n, x;
      e.vx = 0; e.vy = 0;
      if (e.dying) { dieStep(e, 130); return; }
      L = e.arms.filter(function (q) { return !q.dead; });
      if (e.st === 'idle') {
        if (!e.open) {
          if (e.cd > 0) return;
          L = L.filter(function (q) { return q.st === 'home'; }); if (!L.length) { e.cd = 10; return; }
          a = L.length > 1 ? (e.turn = !e.turn) ? L[0] : L[1] : L[0]; k = pick(e, [['slam', 5], ['sweep', 3]]);
          if (k === 'slam') { a.n = e.arms.some(function (q) { return q.dead; }) ? 2 : 1; to(a, 'goto'); } else to(a, 'gosweep');
          e.cd = e.arms.some(function (q) { return q.dead; }) ? 150 : 170;
        } else {
          if (e.cd > 0) return;
          k = pick(e, [['arc', 4], ['laser', 3], ['call', G.enemies.filter(function (q) { return q.k === 'mushi'; }).length ? 0 : 2]]);
          wind(e, k, k === 'laser' ? 44 : 40); MB.snd('mech');
          if (k === 'arc') {      // 雷の柱: 光った所に落ちる
            n = 5; for (i = 0; i < n; i++) { x = i ? clamp(p.x + (i % 2 ? 1 : -1) * (54 + 62 * ((i - 1) >> 1)) + rand(-10, 10), G.arena[0] + 14, G.arena[1] - 14) : p.x; MB.shot({ look: 'arc', x: x, y: 96, bw: 20, bh: 168, r: 10, life: e.wt + 18, arm: e.wt, dmg: 11, ghost: true, pierce: true, soft0: true }); }
          } else if (k === 'laser') MB.laser(e, p.x < e.x ? 1 : -1);
          else { MB.foe('mushi', e.x - 60, 50, { exp: 2 }); MB.foe('mushi', e.x + 60, 50, { exp: 2 }); }
        }
      } else if (e.st === 'hurtarm') { if (e.stT > 80) { to(e, 'idle'); e.cd = 20; if (!L.length) { e.open = true; to(e, 'wake'); MB.snd('mech'); GX().shake(8); GX().toast('胸の炉が むき出しになった！', '#ffe04a'); } } }
      else if (e.st === 'wake') { if (e.stT > 60) { to(e, 'idle'); e.cd = 10; } }
      else if (e.stT > e.wt + (e.st === 'laser' ? 96 : 26)) { to(e, 'idle'); e.cd = rand(26, 50); }
    },
    onKill: dying
  };
  FOES.zarm = {
    w: 36, h: 34, hp: ARM, exp: 0, touch: 7, armor: true, fly: true,
    init: function (a) { a.st = 'home'; a.noTouch = true; a.face = a.side; },
    ai: function (a, p) {
      var b = a.body, hx = b.x + a.side * (78 + Math.sin(b.animT * 0.03) * 4), hy = b.y0 - 32 + Math.sin(b.animT * 0.05 + a.side) * 5, fl;
      a.vx = a.vy = 0; if (b.dying) { a.dead = a.gone = true; return; }
      function goTo(x, y, k) { a.x += clamp((x - a.x) * k, -9, 9); a.y += clamp((y - a.y) * k, -9, 9); }
      a.noTouch = !(a.st === 'stay');
      if (a.st === 'home') goTo(hx, hy, 0.14);
      else if (a.st === 'goto') { goTo(clamp(p.x, G.arena[0] + 22, G.arena[1] - 22), 74, 0.16); if (a.stT > 34) wind(a, 'hang', 28); }      // 主人公の真上まで来て、止まる
      else if (a.st === 'hang') { a.x += Math.sin(a.stT * 1.8) * 0.8; if (a.stT >= a.wt) { to(a, 'slam'); a.fl = GX().floorAt(a.x, 100); R.snd('slash_red2'); } }
      else if (a.st === 'slam') {
        fl = a.fl == null || a.fl > b.y0 ? b.y0 + 6 : a.fl; a.y = Math.min(fl, a.y + 14); swing(a, -20, -36, 40, 38, 15, true);
        if (a.y >= fl) { to(a, 'stay'); R.snd('slam_red'); GX().shake(8); if (a.fl == null || a.fl > b.y0) { MB.snd('sizzle'); [-1.6, -0.6, 0.6, 1.6].forEach(function (v) { MB.shot({ look: 'drop', x: a.x, y: b.y0 - 6, vx: v, vy: -4.4, g: 0.18, r: 4, dmg: 6, life: 90, col: '#ffb04a' }); }); } else { GX().dust(a.x, fl, 14); quake(a.x + 20, fl, 1, 3, 9, 16); quake(a.x - 20, fl, -1, 3, 9, 16); } }
      } else if (a.st === 'stay') { if (a.stT > (a.n > 1 ? 26 : 70)) { if (--a.n > 0) to(a, 'goto'); else to(a, 'home'); } }
      else if (a.st === 'gosweep') { goTo(a.side > 0 ? G.arena[1] - 24 : G.arena[0] + 24, b.y0 - 2, 0.14); if (a.stT > 34) { wind(a, 'sweepw', 36); MB.snd('mech'); } }
      else if (a.st === 'sweepw') { a.x += a.side * 0.12; if (a.stT >= a.wt) to(a, 'sweep'); }
      else if (a.st === 'sweep') { a.x -= a.side * 5; if (a.stT % 40 === 0) a.done = false; swing(a, -18, -30, 36, 30, 11, true); if (a.stT % 5 === 0) GX().dust(a.x + a.side * 16, b.y0, 3); if (a.side > 0 ? a.x < G.arena[0] + 26 : a.x > G.arena[1] - 26) to(a, 'home'); }
    },
    afterHit: function (a, d) { var b = a.body, q = Math.min(d, d + a.hp); b.hp = Math.max(1, b.hp - Math.max(0, q)); },
    onKill: function (a) {
      var b = a.body, left = b.arms.filter(function (q) { return q !== a && !q.dead; }); a.gone = true; a.dead = true;
      b.hp = CORE + (left.length ? left[0].hp : 0); G.boss = b; to(b, 'hurtarm');
      R.snd('explosion'); GX().shake(10); GX().fx({ type: 'boom', x: a.x, y: a.y - 17, life: 24, r: 50 }); GX().burst(a.x, a.y - 17, 36, ['#cfc9e4', '#f2a431', '#ff6a3a', '#ffffff'], 5, 44, 0.18); GX().gainExp(24); GX().dropItem('crystal', a.x, a.y - 20);
      GX().text(a.x, a.y - 44, left.length ? '片腕を こわした！' : '両腕を こわした！', '#ffe04a', true);
    }
  };
  // 目から床をなめる光。はじめに細い線で道すじを見せる
  MB.laser = function (e, d) {
    var A = G.arena, L = { k: 'laser', t: 0, x: e.x, y: e.y - 98, wt: e.wt, T: 86, d: d, x0: d > 0 ? A[0] : A[1], x1: d > 0 ? A[1] : A[0] };
    L.upd = function (p) {
      if (G.slow > 0 && G.t % 3) { L.t--; return; }
      if (e.dying || e.dead) { L.gone = true; return; }
      var u = clamp((L.t - L.wt) / L.T, 0, 1), i, q, tx = L.tx = L.x0 + (L.x1 - L.x0) * u, ty = L.ty = 180; if (L.t < L.wt) return;
      if (L.t === L.wt) MB.snd('beam'); if (L.t % 3 === 0) GX().burst(tx, ty, 2, ['#ff6a8a', '#ffffff'], 1.8, 14, 0.06);
      for (i = 5; i <= 20; i++) { q = i / 20; if (R.overlap({ x: L.x + (tx - L.x) * q - 4, y: L.y + (ty - L.y) * q - 4, w: 8, h: 8 }, { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h })) { GX().hurtPlayer(11, d, false); break; } }
      if (u >= 1) L.gone = true;
    };
    MB.things.push(L); return L;
  };
})();
