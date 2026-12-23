// 第5章の外伝「月の裏側」: 道中の敵。
//   MB.foe(種類, x, y) で置く。1 種類 = FOES の 1 つ。w・h 体の箱／hp／exp／touch ふれたときの傷／fly 飛ぶ／armor ひるまない／ai(e, p) 毎コマの考え
//   どの敵も、攻撃の前に かまえ（wind）を見せる。長さは 24 コマ（0.4 秒）以上で、手助けが付くと MB.windK() 倍に延びる。
//   e.st の名前は、絵（mb_foeview.js）が どのコマを出すかにも使う。e.wt = かまえの長さ（光り方に使う）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, MB = window.MB, clamp = R.clamp, rand = R.rand, FOES = MB.FOES = {};
  function GX() { return R.GX; }
  MB.windK = function () { return [1, 1.15, 1.3, 1.45][R.Ease.level()] || 1; };

  // ---- 部品 ----
  function to(e, st) { e.st = st; e.stT = 0; e.done = false; }
  function wind(e, st, n) { to(e, st); e.wt = Math.round(n * MB.windK()); }
  function dx(e, p) { return p.x - e.x; }
  function turn(e, p) { e.face = p.x < e.x ? -1 : 1; }
  function clear(e, p) {      // 間に壁がないか（5 か所だけ見る）
    var i, u, y0 = e.y - e.h * 0.6, y1 = p.y - 18;
    for (i = 1; i < 6; i++) { u = i / 6; if (GX().inSolid(e.x + (p.x - e.x) * u, y0 + (y1 - y0) * u)) return false; }
    return true;
  }
  function sees(e, p, rx, ry) { return Math.abs(p.x - e.x) < rx && Math.abs(p.y - e.y) < ry && !MB.trans && !MB.cut && clear(e, p); }
  function ahead(e, d) { return GX().standAt(e.x + e.face * (d || 14), e.y); }      // その先に床があるか
  function swing(e, bx, by, w, h, dmg, big) {      // 体の前の箱に当たっていれば、傷。1 回の攻撃で 1 度だけ
    if (e.done) return false;
    var p = G.pl, b = { x: e.face > 0 ? e.x + bx : e.x - bx - w, y: e.y + by, w: w, h: h };
    if (R.overlap(b, { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h }) && GX().hurtPlayer(dmg, e.face, !!big)) { e.done = true; return true; }
    return false;
  }
  MB.swing = swing; MB.foeTo = to; MB.foeWind = wind; MB.sees = sees;

  // 弾: 壁で消える。ダッシュ中・無敵の間は、すり抜ける
  function shotStep(s, p, pb) {
    if (s.step) s.step(s, p);
    if (s.dead || s.soft || (s.arm && s.t < s.arm)) return false;
    if (!s.ghost && GX().inSolid(s.x, s.y)) { s.dead = true; if (s.wall) s.wall(s); else GX().burst(s.x, s.y, 5, [s.col || '#ff8aa0', '#ffffff'], 1.6, 14, 0.04); return false; }
    var w = s.bw || s.r * 1.5, h = s.bh || s.r * 1.5;
    if (!R.overlap({ x: s.x - w / 2, y: s.y - h / 2, w: w, h: h }, pb)) return false;
    if (!s.pierce && p.inv <= 0 && p.st !== 'dash' && p.st !== 'special' && p.st !== 'cross') s.dead = true;
    return true;
  }
  MB.shot = function (o) { o.type = 'mb'; o.r = o.r || 4; o.life = o.life || 200; o.vx = o.vx || 0; o.vy = o.vy || 0; o.upd = shotStep; o.draw = function (g, s, cam) { if (MB.paintShot) MB.paintShot(g, s, cam); }; return GX().shoot(o); };
  MB.aimShot = function (e, x, y, sp, o) { var p = G.pl, a = o.a != null ? o.a : Math.atan2(p.y - 18 - y, p.x - x); o.x = x; o.y = y; o.vx = Math.cos(a) * sp; o.vy = Math.sin(a) * sp; return MB.shot(o); };
  function wave(e, off, v, dmg, h) { MB.shot({ look: 'wave', x: e.x + e.face * off, y: e.y - (h || 16) / 2, vx: e.face * v, bw: 14, bh: h || 16, r: 8, life: 34, dmg: dmg, ghost: true, big: true, pierce: true, fy: e.y, step: function (s) { if (!GX().standAt(s.x, s.fy)) s.dead = true; } }); }

  // ---- 置く・毎コマ ----
  MB.foe = function (type, x, y, opt) {
    var D = FOES[type], e = GX().spawn('mb_' + type, x, y), p = G.pl, k;
    if (!D) throw new Error('知らない敵: ' + type);
    e.k = type; e.w = D.w; e.h = D.h; e.hp = e.max = D.hp; e.exp = D.exp; e.armor = !!D.armor; e.fly = !!D.fly; e.jug = !D.armor && !D.fly; e.hx = x; e.hy = y; e.y0 = y; e.wt = 30; e.cd = rand(20, 60); e.noWreck = true;
    e.face = p && p.x < x ? -1 : 1; e.upd = step; e.draw = function (g, q, cam) { if (MB.paintFoe) MB.paintFoe(g, q, cam); };
    if (D.onHit) e.onHit = D.onHit; if (D.boxes) e.boxes = D.boxes; if (D.afterHit) e.afterHit = D.afterHit; if (D.onKill) e.onKill = D.onKill;
    for (k in opt) e[k] = opt[k];
    R.TOUCH['mb_' + type] = D.touch || 0; if (D.init) D.init(e);
    G.enemies.push(e); return e;
  };
  function step(e) {
    var D = FOES[e.k], p = G.pl;
    e.animT++; e.stT++; if (e.cd > 0) e.cd--; if (e.poiseT > 0 && --e.poiseT === 0) e.poise = 0;
    if (e.st === 'hurt') { e.vx *= 0.88; if (e.fly) e.vy *= 0.9; if (e.stT > (e.ground || e.fly ? 18 : 60) || (e.ground && e.juggle && e.stT > 26)) { to(e, 'idle'); e.juggle = 0; e.cd = Math.max(e.cd, 24); e.y0 = e.fly ? clamp(e.y, e.hy - 40, e.hy + 40) : e.y; } }
    else if (e.elite || (Math.abs(p.x - e.x) < 330 && Math.abs(p.y - e.y) < 260)) D.ai(e, p);      // 遠くの敵は考えない
    else { e.vx = 0; if (e.fly) e.vy = 0; if (e.st !== 'idle') to(e, 'idle'); }
    if (e.fly) { e.x = clamp(e.x + e.vx, 12, MB.room.W - 12); e.y += e.vy; }
    else { e.vy = Math.min(9, e.vy + (e.g != null ? e.g : R.GRAV < 0.4 ? 0.26 : 0.45)); GX().moveBody(e); if (G.arena && e.elite) e.x = clamp(e.x, G.arena[0] + e.w / 2, G.arena[1] - e.w / 2); }
    if (e.y > MB.room.H + 80) { e.dead = true; e.gone = true; }
  }
  function patrol(e, sp, r) {      // 持ち場のまわりを歩く。床のはし・壁で向きを変える
    if (e.rest > 0) { e.rest--; e.vx *= 0.7; return; }
    if (!ahead(e, 16) || e.hitWall || (e.x - e.hx) * e.face > r) { e.face = -e.face; e.rest = 40; e.vx = 0; return; }
    e.vx = e.face * sp;
  }

  // ---- 機兎: 杵を持ってはねる、月のうさぎの機械 ----
  FOES.usagi = {
    w: 20, h: 27, hp: 46, exp: 11, touch: 6,
    ai: function (e, p) {
      var d = dx(e, p), low = R.GRAV < 0.4;
      if (e.st === 'idle') {
        e.vx *= 0.8; if (!e.ground) return;
        if (e.cd <= 0 && sees(e, p, 170, 110)) { turn(e, p); wind(e, 'crouch', 30); }
        else if (e.stT > 80 && e.cd <= 0) { if (Math.abs(e.x - e.hx) > 40) e.face = e.hx < e.x ? -1 : 1; else if (Math.random() < 0.5) e.face = -e.face; if (ahead(e, 34)) { e.vy = low ? -2.4 : -3.4; e.vx = e.face * 1.4; to(e, 'hop'); } else to(e, 'idle'); }
      } else if (e.st === 'hop') { if (e.ground && e.stT > 4) { to(e, 'idle'); e.vx = 0; } }
      else if (e.st === 'crouch') { e.vx = 0; if (e.stT >= e.wt) { e.vy = low ? -4.4 : -6.4; e.vx = clamp(d / (low ? 34 : 29), -3, 3); if (Math.abs(d) < 24) e.vx = e.face * 0.8; to(e, 'leap'); R.snd('jump'); } }
      else if (e.st === 'leap') {
        if (e.stT > 6 && e.vy > 0) e.vx *= 0.99;
        if (e.ground && e.stT > 6) { to(e, 'pound'); e.vx = 0; GX().shake(3); GX().dust(e.x + e.face * 16, e.y, 8); MB.snd('pound'); }
      } else if (e.st === 'pound') { if (e.stT < 5) swing(e, -8, -26, 40, 28, 12, true); if (e.stT === 2) wave(e, 26, 2.6, 8, 12); if (e.stT > 40) { to(e, 'idle'); e.cd = rand(40, 80); } }
    }
  };

  // ---- 浮き目: 光を当ててから撃つ ----
  FOES.me = {
    w: 18, h: 18, hp: 20, exp: 9, touch: 5, fly: true,
    ai: function (e, p) {
      if (e.st === 'idle') {
        e.vx = clamp((e.hx + Math.sin(e.animT * 0.012) * 36 - e.x) * 0.03, -0.8, 0.8); e.vy = clamp((e.y0 + Math.sin(e.animT * 0.05) * 7 - e.y) * 0.08, -1, 1);
        if (Math.abs(dx(e, p)) < 190) turn(e, p);
        if (e.cd <= 0 && sees(e, p, 190, 150)) { wind(e, 'aim', 42); R.snd('select'); }
      } else if (e.st === 'aim') {
        e.vx *= 0.9; e.vy *= 0.9; if (e.stT < e.wt - 14) { e.aim = Math.atan2(p.y - 17 - (e.y - 9), p.x - e.x); turn(e, p); }      // 最後の 14 コマは、ねらいを変えない
        if (e.stT >= e.wt) { MB.aimShot(e, e.x + Math.cos(e.aim) * 10, e.y - 9 + Math.sin(e.aim) * 10, 3.5, { a: e.aim, look: 'ray', r: 4, dmg: 9, col: '#ff6a8a' }); R.snd('shot'); e.vx = -Math.cos(e.aim) * 1.6; to(e, 'rec'); }
      } else if (e.stT > 26) { to(e, 'idle'); e.cd = rand(80, 130); }
    }
  };

  // ---- 砲台: 2 発つづけて撃つ ----
  FOES.hodai = {
    w: 26, h: 22, hp: 40, exp: 10, touch: 5, armor: true,
    init: function (e) { e.aim = e.face > 0 ? -0.5 : Math.PI + 0.5; },
    ai: function (e, p) {
      var a = Math.atan2(p.y - 17 - (e.y - 16), p.x - e.x), t; if (a > 0.35 && a < Math.PI / 2) a = 0.35; if (a >= Math.PI / 2 && a < Math.PI - 0.35) a = Math.PI - 0.35;
      e.vx = 0;
      if (e.st === 'idle') { t = Math.atan2(Math.sin(a - e.aim), Math.cos(a - e.aim)); if (Math.abs(dx(e, p)) < 230) { e.aim += clamp(t, -0.05, 0.05); turn(e, p); } if (e.cd <= 0 && sees(e, p, 220, 160)) wind(e, 'aim', 38); }
      else if (e.st === 'aim') { if (e.stT < e.wt - 12) { t = Math.atan2(Math.sin(a - e.aim), Math.cos(a - e.aim)); e.aim += clamp(t, -0.08, 0.08); } if (e.stT >= e.wt) to(e, 'fire'); }
      else if (e.st === 'fire') { if (e.stT === 1 || e.stT === 15) { MB.aimShot(e, e.x + Math.cos(e.aim) * 17, e.y - 16 + Math.sin(e.aim) * 17, 3.1, { a: e.aim, look: 'shell', r: 5, dmg: 10, col: '#ffb86a' }); R.snd('shot'); e.kick = 6; } if (e.stT > 40) { to(e, 'idle'); e.cd = rand(70, 110); } }
      if (e.kick > 0) e.kick--;
    }
  };

  // ---- 見張り: 槍で突く。はなれると、灯りを投げる ----
  FOES.guard = {
    w: 16, h: 40, hp: 60, exp: 13, touch: 5,
    ai: function (e, p) {
      var d = dx(e, p), ad = Math.abs(d), same = Math.abs(p.y - e.y) < 40;
      if (e.st === 'idle') {
        patrol(e, 0.6, 60);
        if (sees(e, p, d * e.face > 0 ? 180 : 70, 70)) { turn(e, p); to(e, 'alert'); e.vx = 0; MB.snd('alert'); }
      } else if (e.st === 'alert') { e.vx = 0; if (e.stT > 18) to(e, 'chase'); }
      else if (e.st === 'chase') {
        turn(e, p);
        if (!sees(e, p, 260, 120)) { if (e.stT > 160) { to(e, 'idle'); e.hx = e.x; } e.vx *= 0.8; return; }
        if (e.cd <= 0 && same && ad < 62) { wind(e, 'thrustw', 28); e.vx = 0; return; }
        if (e.cd <= 0 && ad > 84 && ad < 190 && e.stT > 30) { wind(e, 'throww', 34); e.vx = 0; return; }
        e.vx = ad > 50 && ahead(e, 14) && !e.hitWall ? e.face * 1.5 : e.vx * 0.7;
      } else if (e.st === 'thrustw') { e.vx = 0; if (e.stT < 12) turn(e, p); if (e.stT >= e.wt) { to(e, 'thrust'); e.vx = ahead(e, 30) ? e.face * 3 : 0; R.snd('slash_blue1'); } }
      else if (e.st === 'thrust') { e.vx *= 0.86; if (!ahead(e, 10)) e.vx = 0; if (e.stT < 9) swing(e, 0, -32, 56, 18, 12, false); if (e.stT > 34) { to(e, 'chase'); e.cd = rand(40, 70); } }
      else if (e.st === 'throww') { e.vx = 0; turn(e, p); if (e.stT >= e.wt) { to(e, 'throw'); var tt = 46, g = 0.13; MB.shot({ look: 'lantern', x: e.x + e.face * 8, y: e.y - 36, vx: clamp(d / tt, -4.4, 4.4), vy: clamp((p.y - 14 - (e.y - 36)) / tt - g * tt / 2, -5, 1), g: g, r: 6, dmg: 9, col: '#ffb040', wall: flame }); R.snd('slash_blue2'); } }
      else if (e.st === 'throw') { if (e.stT > 30) { to(e, 'chase'); e.cd = rand(70, 110); } }
    }
  };
  function flame(s) {      // 灯りが割れて、しばらく燃える
    var y = GX().floorAt(s.x, s.y - 20); R.snd('fire'); GX().burst(s.x, s.y, 10, ['#ffb040', '#ff6a3a', '#ffffff'], 2, 20, 0.06);
    if (y == null || Math.abs(y - s.y) > 26) return;
    MB.shot({ look: 'flame', x: s.x - s.vx, y: y - 8, bw: 22, bh: 14, r: 8, life: 80, dmg: 7, ghost: true, pierce: true, arm: 6 });
  }

  // ---- 機兵 第七型: 重い打ちこみと、突進。ためこむと、よろける ----
  FOES.mech = {
    w: 34, h: 58, hp: 150, exp: 26, touch: 8, armor: true,
    ai: function (e, p) {
      var d = dx(e, p), ad = Math.abs(d);
      if (e.st === 'idle') { patrol(e, 0.35, 40); if (sees(e, p, 200, 90)) { turn(e, p); to(e, 'walk'); MB.snd('mech'); } }
      else if (e.st === 'walk') {
        turn(e, p); e.vx = ahead(e, 22) && !e.hitWall && ad > 40 ? e.face * 0.6 : 0;
        if (!sees(e, p, 280, 130)) { if (e.stT > 200) { to(e, 'idle'); e.hx = e.x; } return; }
        if (e.cd > 0) return;
        if (ad < 70 && Math.abs(p.y - e.y) < 60) wind(e, 'smashw', 40); else if (ad < 210 && ad > 90 && Math.abs(p.y - e.y) < 40 && ahead(e, 60)) wind(e, 'chargew', 45);
      } else if (e.st === 'smashw') { e.vx = 0; if (e.stT >= e.wt) { to(e, 'smash'); R.snd('slam_red'); GX().shake(6); GX().dust(e.x + e.face * 34, e.y, 10); wave(e, 40, 3, 10, 18); } }
      else if (e.st === 'smash') { if (e.stT < 6) swing(e, 0, -52, 52, 54, 17, true); if (e.stT > 54) { to(e, 'walk'); e.cd = rand(50, 80); } }
      else if (e.st === 'chargew') { e.vx = -e.face * 0.2; if (G.t % 6 === 0) GX().dust(e.x - e.face * 14, e.y, 2); if (e.stT >= e.wt) { to(e, 'charge'); MB.snd('mech'); } }
      else if (e.st === 'charge') {
        e.vx = e.face * 3.7; swing(e, -4, -48, 34, 48, 15, true); if (G.t % 4 === 0) GX().dust(e.x, e.y, 3);
        if (e.hitWall) { to(e, 'daze'); e.vx = -e.face * 1.4; GX().shake(7); R.snd('hit_heavy'); } else if (e.stT > 66 || !ahead(e, 24)) { to(e, 'smash'); e.stT = 20; e.done = true; e.vx = 0; }
      } else if (e.st === 'daze') { e.vx *= 0.85; if (e.stT > 74) { to(e, 'walk'); e.cd = 40; } }
    },
    afterHit: function (e, d, dir) { e.poise = (e.poise || 0) + d; e.poiseT = 150; if (e.poise > 62 && e.st !== 'daze' && e.st !== 'charge') { e.poise = 0; to(e, 'daze'); e.stT = 14; e.vx = dir * 1.6; MB.snd('mech'); } }
  };

  // ---- とげ芽: 夜だけ起きている。昼の灯のあいだは、つぼみ ----
  FOES.toge = {
    w: 20, h: 22, hp: 24, exp: 8, touch: 6, armor: true,
    ai: function (e, p) {
      e.vx = 0;
      if (MB.day()) { if (e.st !== 'sleep') to(e, 'sleep'); return; }
      if (e.st === 'sleep') { if (e.stT > 20) to(e, 'idle'); return; }
      if (e.st === 'idle') { if (Math.abs(dx(e, p)) < 160) turn(e, p); if (e.cd <= 0 && sees(e, p, 130, 110)) wind(e, 'swell', 32); }
      else if (e.st === 'swell') { if (e.stT >= e.wt) { to(e, 'spit'); [-0.9, -1.57, -2.24].forEach(function (a) { a += e.face * 0.18; MB.shot({ look: 'thorn', x: e.x, y: e.y - 20, vx: Math.cos(a) * 3, vy: Math.sin(a) * 4, g: 0.13, r: 4, dmg: 8, col: '#9dffb0' }); }); MB.snd('spit'); } }
      else if (e.stT > 36) { to(e, 'idle'); e.cd = rand(70, 110); }
    },
    onHit: function (e) { return e.st === 'sleep' ? { mul: 1.6, guard: false } : null; }
  };

  // ---- 溶接虫: 上で火花をためて、つっこんでくる ----
  FOES.mushi = {
    w: 18, h: 14, hp: 26, exp: 9, touch: 5, fly: true,
    ai: function (e, p) {
      if (e.st === 'idle') {
        e.vx = clamp((e.hx + Math.sin(e.animT * 0.02) * 46 - e.x) * 0.04, -1.2, 1.2); e.vy = clamp((e.y0 + Math.sin(e.animT * 0.09) * 9 - e.y) * 0.08, -1.2, 1.2);
        if (Math.abs(dx(e, p)) < 160) turn(e, p); if (e.cd <= 0 && sees(e, p, 150, 150) && p.y > e.y) wind(e, 'spark', 32);
      } else if (e.st === 'spark') { e.vx *= 0.85; e.vy = -0.25; if (e.stT < e.wt - 10) { e.aim = Math.atan2(p.y - 14 - e.y, p.x - e.x); turn(e, p); } if (e.stT >= e.wt) { to(e, 'dive'); e.vx = Math.cos(e.aim) * 4.4; e.vy = Math.sin(e.aim) * 4.4; MB.snd('dive'); } }
      else if (e.st === 'dive') { swing(e, -9, -14, 18, 16, 9, false); if (GX().inSolid(e.x + e.vx * 2, e.y + e.vy * 2)) { GX().burst(e.x, e.y, 8, ['#ffd36a', '#ffffff'], 2.4, 16, 0.1); e.vx *= -0.3; e.vy = -1.6; to(e, 'back'); } else if (e.stT > 34) to(e, 'back'); }
      else { e.vx = clamp((e.hx - e.x) * 0.03, -1.4, 1.4); e.vy = clamp((e.hy - e.y) * 0.05, -1.7, 1.7); if (Math.abs(e.y - e.hy) < 10 || e.stT > 140) { to(e, 'idle'); e.cd = rand(60, 100); } }
    }
  };

  // ---- 数の影「0」: 回って、ころがる ----
  FOES.zero = {
    w: 24, h: 26, hp: 34, exp: 11, touch: 6,
    ai: function (e, p) {
      if (e.st === 'idle') { e.vx *= 0.8; if (Math.abs(dx(e, p)) < 200) turn(e, p); if (e.cd <= 0 && sees(e, p, 200, 60)) wind(e, 'spin', 30); }
      else if (e.st === 'spin') { e.vx = 0; if (e.stT % 6 === 0) GX().dust(e.x - e.face * 8, e.y, 2); if (e.stT >= e.wt) { to(e, 'roll'); MB.snd('roll'); } }
      else if (e.st === 'roll') { e.vx = e.face * 3.3; swing(e, -10, -24, 20, 24, 9, false); if (e.hitWall || !ahead(e, 14)) { e.face = -e.face; e.done = false; e.bounce = (e.bounce || 0) + 1; e.vx = 0; } if (e.stT > 84 || e.bounce > 2) { to(e, 'rec'); e.bounce = 0; } }
      else { e.vx *= 0.9; if (e.stT > 34) { to(e, 'idle'); e.cd = rand(40, 80); } }
    }
  };
  // ---- 数の影「1」: 後ろへ反って、長く突く ----
  FOES.one = {
    w: 12, h: 38, hp: 30, exp: 11, touch: 6,
    ai: function (e, p) {
      var ad = Math.abs(dx(e, p));
      if (e.st === 'idle') { if (sees(e, p, 220, 70)) { turn(e, p); e.vx = ad > 90 && ahead(e, 12) ? e.face * 0.9 : ad < 46 && GX().standAt(e.x - e.face * 14, e.y) ? -e.face * 0.8 : 0; if (e.cd <= 0 && ad < 112 && Math.abs(p.y - e.y) < 44) wind(e, 'lean', 27); } else e.vx *= 0.8; }
      else if (e.st === 'lean') { e.vx = 0; if (e.stT < 10) turn(e, p); if (e.stT >= e.wt) { to(e, 'stab'); R.snd('slash_blue3'); } }
      else if (e.st === 'stab') { e.vx = e.stT < 14 && ahead(e, 16) ? e.face * 5.4 : e.vx * 0.6; if (e.stT < 16) swing(e, -4, -30, 30, 16, 11, false); if (e.stT > 22) to(e, 'rec'); }
      else { e.vx *= 0.8; if (e.stT > 34) { to(e, 'idle'); e.cd = rand(40, 80); } }
    }
  };

  // ---- 氷の騎士: 前からの軽い攻撃は受ける。重い一撃で、構えがくずれる ----
  FOES.knight = {
    w: 18, h: 42, hp: 120, exp: 30, touch: 7, armor: true,
    ai: function (e, p) {
      var ad = Math.abs(dx(e, p)), near = Math.abs(p.y - e.y) < 50;
      if (e.st === 'idle') { patrol(e, 0.5, 50); if (sees(e, p, 200, 80)) { turn(e, p); to(e, 'guard'); MB.snd('alert'); } }
      else if (e.st === 'guard') {
        if (e.stT % 24 === 0 || ad > 40) turn(e, p); if (!sees(e, p, 280, 130)) { if (e.stT > 200) { to(e, 'idle'); e.hx = e.x; } e.vx *= 0.8; return; }
        e.vx = ad > 58 && ahead(e, 14) ? e.face * 0.95 : e.vx * 0.7; if (e.cd <= 0 && near && ad < 76) { wind(e, 'slw', 28); e.combo = 0; }
      } else if (e.st === 'slw') { e.vx = 0; if (e.stT < 10) turn(e, p); if (e.stT >= e.wt) { to(e, 'sl'); e.vx = ahead(e, 26) ? e.face * 2.6 : 0; R.snd('slash_blue2'); } }
      else if (e.st === 'sl') {      // 三連斬り
        e.vx *= 0.84; if (e.stT < 7) swing(e, 0, -40, 46, 38, e.combo === 2 ? 14 : 10, e.combo === 2);
        if (e.stT > 20 && e.combo < 2) { e.combo++; to(e, 'sl'); turn(e, p); e.vx = ahead(e, 26) ? e.face * (e.combo === 2 ? 3.6 : 2.6) : 0; R.snd(e.combo === 2 ? 'slash_blue4' : 'slash_blue3'); } else if (e.stT > 20 && e.combo === 2) to(e, 'rec');
      } else if (e.st === 'rec') { e.vx *= 0.8; if (e.stT > 48) { to(e, 'guard'); e.cd = rand(50, 90); } }
      else if (e.st === 'daze') { e.vx *= 0.86; if (e.stT > 66) { to(e, 'guard'); e.cd = 30; } }
    },
    onHit: function (e, dmg, dir, kb, opt) {
      if (dir === e.face || !(e.st === 'idle' || e.st === 'guard' || e.st === 'slw')) return null;      // 後ろから・攻撃のあとは、ふつうに通る
      if (opt.heavy || opt.env) { to(e, 'daze'); e.vx = dir * 2; MB.snd('gbreak'); GX().text(e.x, e.y - 48, 'BREAK!', '#9fe0ff', true); return null; }
      return { mul: 0.15, guard: true };
    }
  };

  // ---- 六角の盾: 前からは通らない。うしろへ回るか、重い一撃で割る ----
  FOES.hexa = {
    w: 26, h: 28, hp: 60, exp: 20, touch: 6, armor: true, fly: true,
    init: function (e) { e.sh = 1; e.y -= 20; e.y0 = e.hy = e.y; },
    ai: function (e, p) {
      var d = dx(e, p);
      if (e.brk > 0 && --e.brk === 0) { e.sh = 1; MB.snd('shield'); }
      e.vy = clamp((e.y0 + Math.sin(e.animT * 0.05) * 5 - e.y) * 0.08, -1, 1);
      if (e.st === 'idle') {
        e.vx = sees(e, p, 240, 90) ? clamp((p.x - e.face * 96 - e.x) * 0.02, -0.7, 0.7) : e.vx * 0.9;
        if (d * e.face < 0) { if ((e.lag = (e.lag || 0) + 1) > 44) { e.face = -e.face; e.lag = 0; } } else e.lag = 0;      // 向きを変えるのは、おそい
        if (e.cd <= 0 && d * e.face > 0 && sees(e, p, 200, 80)) wind(e, 'load', 34);
      } else if (e.st === 'load') { e.vx *= 0.9; if (e.stT >= e.wt) { to(e, 'fire'); [-0.24, 0, 0.24].forEach(function (a) { MB.aimShot(e, e.x + e.face * 16, e.y - 14, 2.9, { a: (e.face > 0 ? 0 : Math.PI) + a, look: 'hex', r: 5, dmg: 9, col: '#7af3ff' }); }); R.snd('shot'); } }
      else if (e.stT > 34) { to(e, 'idle'); e.cd = rand(80, 120); }
    },
    onHit: function (e, dmg, dir, kb, opt) {
      if (!e.sh || dir === e.face) return null;
      if (opt.heavy) { e.sh = 0; e.brk = 260; MB.snd('gbreak'); GX().text(e.x, e.y - 34, 'BREAK!', '#9fe0ff', true); GX().burst(e.x + e.face * 14, e.y - 14, 18, ['#7af3ff', '#ffffff'], 3.4, 26, 0.08); return null; }
      return { mul: 0.1, guard: true };
    }
  };
})();
