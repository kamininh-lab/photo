// 第4章 第2話「茶花」のつるの仕掛け（2026-12-09 の要望「木のつるとかをたどっていくアクションステージや、木を登っていくステージにして。アクション要素を存分増やして。」）
//   ここから下は、すべて私の解釈（種類・置き場所・数字・操作）:
//     ゆれるつる SWING … 宙でふれると、つかまる。ゆれに合わせて Space で跳び移る（↓ で手をはなす）。跳び出した勢いのまま敵に当たると「つるキック」
//     登るつる CLIMB … ↑ でつかまる。↑↓ で登り下り、Space で跳び下りる（← → を押していれば、そちらへ）。てっぺんまで登ると、上へひょいと出る
//     すべるつる ZIP … 宙でふれると、つかまって斜めにすべり下りる。Space で途中下車。すべっている間に当たった敵は、けり飛ばす
//     木の実 NUTS … 枝の上でゆれてから、落ちてくる。当たると痛い（つるからも落ちる）
//   主人公の動きは、いつもの updPlayer（50_game.js）のあとで、ここが位置を上書きする（つかまっている間は、重力も横の動きも消す）。
//   呼ぶ所: R.Chabana.update / draw（82_chabana.js）。データの座標は、ステージの足場（82_chabana.js の plats・SLABS）と組になっている。足場を動かしたら、ここも直す。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, GY = R.GY, clamp = R.clamp, I = R.input;
  var HANG = 22;      // 手（つるを持つ所）から足もとまで
  // ゆれるつる [つけ根の x, つけ根の y, 長さ, ふれ幅（ラジアン）, 周期, ずれ]
  var SWING = [
    [2700, 26, 84, 0.8, 114, 0], [2880, 26, 84, 0.8, 114, 57],      // 広場の大きなガジュマル（待ち伏せの上を、つるキックで）
    [4750, 122, 34, 0.9, 104, 0], [5460, 122, 34, 0.9, 104, 40], [6235, -8, 72, 0.8, 116, 0],                       // 崖の下の入り江の上・崖の切れ目
    [7290, 20, 78, 0.8, 112, 0], [7420, 20, 78, 0.8, 112, 56], [7690, 10, 84, 0.8, 118, 0], [7810, 10, 84, 0.8, 118, 59],      // 森: イバラの上
    [8378, -276, 84, 0.8, 116, 0], [8500, -276, 84, 0.8, 116, 58], [8622, -276, 84, 0.8, 116, 0],                      // 大ガジュマルのてっぺん
    [9750, 126, 34, 0.9, 104, 0]      // 岬の入り江の上（2 つ目の入り江のつるは、2026-12-10 に外した: 太鼓のスイッチの足場で渡る。82_chabana_trick.js）
  ];
  // 登るつる [x, 上の端の y（足もとがここまで来たら、上へ出る）, 下の端の y, てっぺんで出る向き（1 = 右、-1 = 左、0 = 押している向き）]
  var CLIMB = [
    [1452, 116, 184, 1], [3222, 116, 184, 1],      // 町: 家の壁のつた（屋根へ）
    [4392, 108, 150, 1], [9992, 88, 170, 1],        // 崖の左のはし・岬の崖
    [8330, 100, 180, 0], [8432, -40, 50, 0], [8285, -170, -80, 0]      // 大ガジュマル
  ];
  // すべるつる [x0, y0, x1, y1]（左上から右下へ）
  var ZIP = [[3664, 20, 3900, 92], [8804, -204, 9120, 128]];
  // 木の実 [x, 実っている y, 落ちる先の y, 周期, ずれ]
  var NUTS = [[7355, 14, GY, 190, 0], [7750, 6, GY, 190, 90], [8432, -64, 56, 170, 0], [8318, -196, -76, 170, 80], [8760, -262, -180, 200, 40]];

  function vs() { var Z = R.Chabana.st(); return Z.v || (Z.v = { on: null, cd: 0, last: -1, lastT: 0, kickT: 0, chain: 0, nuts: NUTS.map(function () { return { st: 0, y: 0, vy: 0 }; }) }); }
  // ゆれるつるの先（手で持つ所）の位置と速さ
  function tip(q, t) {
    var w = Math.PI * 2 / q[4], ph = w * (t + q[5]), th = q[3] * Math.sin(ph), dth = q[3] * w * Math.cos(ph);
    return { x: q[0] + q[2] * Math.sin(th), y: q[1] + q[2] * Math.cos(th), vx: q[2] * dth * Math.cos(th), vy: -q[2] * dth * Math.sin(th), th: th };
  }
  function zipAt(q, s) { var dx = q[2] - q[0], dy = q[3] - q[1], L = Math.sqrt(dx * dx + dy * dy), u = clamp(s / L, 0, 1); return { x: q[0] + dx * u, y: q[1] + dy * u + Math.sin(u * Math.PI) * 6, ux: dx / L, uy: dy / L, L: L }; }
  function hold(p) { p.vx = 0; p.vy = 0; p.ground = false; p.jumps = 2; p.coyote = 0; p.flipT = 0; p.landT = 0; p.wallT = 0; }
  function letGo(V, p, vx, vy, cd) { V.on = null; V.cd = cd || 8; p.vx = vx; p.vy = vy; p.jumps = 1; p.rose = true; p.kickT = 12; p.wallDir = 0; p.stretchT = 6; p.airDashed = 0; p.airAtk = 0; }
  function grabFx(X, p) { R.snd('land'); X.burst(p.x, p.y - HANG, 5, ['#8ad86a', '#ffffff', '#3a8a48'], 1.6, 14); }
  // つるキック: 跳び出した勢い・すべり下りる勢いで、敵をけり飛ばす
  function kick(X, p, dmg) {
    var E = G.enemies, i, e, d = p.vx >= 0 ? 1 : -1, hit = false;
    for (i = 0; i < E.length; i++) {
      e = E[i]; if (e.dead || e.dying || e.gone || e === G.boss || (e.vkT && G.t - e.vkT < 30)) continue;
      if (Math.abs(e.x - p.x) < 18 && Math.abs((e.y - (e.h || 30) / 2) - (p.y - 14)) < 24 && X.damageEnemy(e, dmg, d, 5)) { e.vkT = G.t; hit = true; }
    }
    if (hit) { X.styleAdd(8, 'VINE KICK'); X.shake(3); }
    return hit;
  }

  function update(X) {
    var V = vs(), p = G.pl, K = p.who === 'kurenai', dir = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), o = V.on, i, q, T, z;
    if (V.cd > 0) V.cd--; if (V.lastT > 0) V.lastT--; if (V.kickT > 0) { V.kickT--; if (p.ground) V.kickT = 0; else kick(X, p, 12); }
    if (p.ground && !o) V.chain = 0;
    var free = p.st === 'free' || (p.st === 'attack' && p.atk && !p.atk.dive && !p.atk.kusari);
    if (o && (!free || G.cross || G.bossDefeated)) { V.on = o = null; V.cd = 20; p.jumps = 1; }      // 攻撃を受けた・ダッシュした: 手がはなれる
    if (o && o.type === 's') {
      q = SWING[o.i]; T = tip(q, G.t);
      if (p.ground && T.y + HANG >= p.y - 1) { V.on = null; V.cd = 10; }      // 足が地面についた
      else {
        o.k = Math.min(1, (o.k || 0) + 0.2); p.x = o.x0 + (T.x - o.x0) * o.k; p.y = o.y0 + (T.y + HANG - o.y0) * o.k; hold(p); if (Math.abs(T.vx) > 0.6) p.face = T.vx > 0 ? 1 : -1;
        if (I.hit.jump) { letGo(V, p, T.vx * 1.15 + dir * 1.2, Math.min(T.vy, 0) - 6.0, 6); V.last = o.i; V.lastT = 36; V.kickT = 26; V.chain++; R.snd('jump'); if (V.chain >= 2) X.styleAdd(5, V.chain >= 4 ? 'JUNGLE!' : 'SWING'); }
        else if (I.hit.down) { letGo(V, p, T.vx * 0.6, 0, 12); V.last = o.i; V.lastT = 36; }
      }
    } else if (o && o.type === 'c') {
      q = CLIMB[o.i];
      var sp = K ? 1.7 : 2.1, mv = (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0);
      if (p.ground && mv > 0) { V.on = null; V.cd = 12; }
      else {
        o.y += mv * sp; if (mv) o.ph += 0.2;
        if (o.y <= q[1]) {      // てっぺん: 上へひょいと出る
          p.x = q[0]; p.y = q[1] - 1; hold(p); letGo(V, p, (q[3] || dir) * 1.9, -3.6, 18); p.kickT = 8;
        } else if (o.y > q[2] + 26) { V.on = null; V.cd = 12; p.jumps = 1; }      // 下の端から、手をはなす
        else {
          p.x += (q[0] - p.x) * 0.5; p.y = o.y; hold(p); if (dir) p.face = dir;
          if (I.hit.jump) { letGo(V, p, dir * 3.0, -6.8, 14); R.snd('jump'); }
        }
      }
    } else if (o && o.type === 'z') {
      q = ZIP[o.i]; o.sp = Math.min(5.4, o.sp + 0.14); o.s += o.sp; z = zipAt(q, o.s);
      if (o.s >= z.L) { letGo(V, p, z.ux * o.sp * 0.9, z.uy * o.sp * 0.5, 20); V.kickT = 14; }
      else if (p.ground && z.y + HANG >= p.y - 1 && o.s > 20) { V.on = null; V.cd = 20; }
      else {
        p.x = z.x; p.y = z.y + HANG; hold(p); p.face = 1; p.vx = 0.01; kick(X, p, 14);
        if (G.t % 3 === 0) X.part(p.x - 4, z.y, -1 - Math.random(), -0.4, 12, '#c8f0a0', 1, 0.02);
        if (I.hit.jump) { letGo(V, p, z.ux * o.sp, -5.6, 20); V.kickT = 20; R.snd('jump'); }
        else if (I.hit.down) { letGo(V, p, z.ux * o.sp * 0.6, 0, 24); }
      }
    } else if (free && V.cd <= 0 && G.state === 'play' && !G.cross) {
      // ---- つかまる ----
      var hx = p.x, hy = p.y - HANG;
      for (i = 0; i < SWING.length && !V.on; i++) {      // 足場に立っていても、つるの先が手もとへ来れば つかまる（大ガジュマルのてっぺん）
        q = SWING[i]; if (Math.abs(q[0] - p.x) > q[2] + 30 || (i === V.last && V.lastT > 0) || (R.ChabTrick && R.ChabTrick.cut(i))) continue;      // 切れたつるは、しばらく生えてこない（82_chabana_trick.js）
        T = tip(q, G.t);
        var got = false, u, mx, my;
        if (p.ground) got = Math.abs(hx - T.x) < 10 && Math.abs(hy - T.y) < 14 && p.y < GY - 40;
        else for (u = 1; u > 0.55 && !got; u -= 0.2) { mx = q[0] + (T.x - q[0]) * u; my = q[1] + (T.y - q[1]) * u; got = Math.abs(hx - mx) < 13 && (Math.abs(hy - my) < 15 || Math.abs(p.y - 12 - my) < 12); }      // つるの下のほう 4 割の、どこにふれても つかまる（先まで、するりと下りる）
        if (got) { V.on = { type: 's', i: i, k: 0, x0: p.x, y0: p.y }; grabFx(X, p); R.Chabana.hint('swing', 'つるにつかまった！ ― ゆれに合わせて Space で跳び移る（↓ で手をはなす）'); }
      }
      if (!V.on && I.down.up) for (i = 0; i < CLIMB.length && !V.on; i++) {
        q = CLIMB[i];
        if (Math.abs(q[0] - p.x) < 10 && p.y - 10 > q[1] && p.y - 10 < q[2] + 24) { V.on = { type: 'c', i: i, y: Math.min(p.y - 2, q[2] + 22), ph: 0 }; grabFx(X, p); R.Chabana.hint('climb', 'つるを登る ― ↑↓ で登り下り、Space で跳び下りる'); }
      }
      if (!V.on && !p.ground) for (i = 0; i < ZIP.length && !V.on; i++) {
        q = ZIP[i]; if (p.x < q[0] - 8 || p.x > q[2] - 30) continue;
        var s0 = (p.x - q[0]) / ((q[2] - q[0]) / zipAt(q, 0).L); z = zipAt(q, Math.max(0, s0));
        if (Math.abs(hy - z.y) < 12) { V.on = { type: 'z', i: i, s: Math.max(0, s0), sp: 2 }; grabFx(X, p); R.snd('dash'); R.Chabana.hint('zip', 'つるのロープですべり下りる！ ― 当たった敵は、けり飛ばす（Space で途中下車）'); }
      }
      if (V.on) { hold(p); V.kickT = 0; }
    }
    // ---- 木の実 ----
    for (i = 0; i < NUTS.length; i++) {
      q = NUTS[i]; var n = V.nuts[i];
      if (Math.abs(q[0] - p.x) > 420) { n.st = 0; continue; }
      var ph = (G.t + q[4]) % q[3];
      if (n.st === 0) { if (ph === q[3] - 46) n.st = 1; }
      else if (n.st === 1) { if (ph === 0) { n.st = 2; n.y = q[1]; n.vy = 0; } }
      else {
        n.vy = Math.min(5.5, n.vy + 0.22); n.y += n.vy;
        if (Math.abs(q[0] - p.x) < 10 && n.y > p.y - 34 && n.y < p.y - 2 && X.hurtPlayer(8, p.x < q[0] ? -1 : 1, false)) { X.burst(q[0], n.y, 8, ['#8a6a44', '#ffe9a8', '#5a4028'], 2.4, 16, 0.1); n.st = 0; }
        else if (n.y >= q[2]) { X.burst(q[0], q[2] - 2, 6, ['#8a6a44', '#c8a878', '#5a4028'], 2, 14, 0.1); if (Math.abs(q[0] - p.x) < 260) R.snd('land'); n.st = 0; }
      }
    }
    // 道の案内（はじめの 1 回だけ）
    if (p.x > 7120 && p.x < 7240) R.Chabana.hint('vines', 'イバラの上は、つるからつるへ！ ― 跳んでふれると、つかまる');
    if (p.x > 8240 && p.x < 8400 && p.y > 150) R.Chabana.hint('tree', '大ガジュマルを登れ！ ― つる（↑）と枝をたどって、幹のてっぺんを越える');
  }

  // ---- 絵（主人公のうしろ。fg は、世界の y のまま描ける）----
  function leaf(g, x, y, f) { g.fillStyle = f ? '#8ad86a' : '#3a8a48'; g.fillRect(Math.round(x) - 2, Math.round(y), 4, 2); g.fillStyle = '#2a6a3a'; g.fillRect(Math.round(x) - 1, Math.round(y) + 2, 2, 1); }
  function rope(g, x0, y0, x1, y1, bend, col) {      // たるんだ綱（1 ドットずつ）
    var n = Math.max(2, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k, u;
    g.fillStyle = col;
    for (k = 0; k <= n; k++) { u = k / n; g.fillRect(Math.round(x0 + (x1 - x0) * u + Math.sin(u * Math.PI) * bend), Math.round(y0 + (y1 - y0) * u), 2, 2); }
  }
  function draw(fg, cam) {
    var V = vs(), i, q, T, k, x, y, on = V.on;
    for (i = 0; i < SWING.length; i++) {
      q = SWING[i]; if (q[0] < cam - 120 || q[0] > cam + R.W + 120) continue;
      T = tip(q, G.t); x = q[0] - cam;
      fg.fillStyle = '#5a4028'; fg.fillRect(Math.round(x) - 9, q[1] - 4, 18, 4); fg.fillStyle = '#8a6a44'; fg.fillRect(Math.round(x) - 9, q[1] - 4, 18, 1);      // つけ根の枝
      leaf(fg, x - 10, q[1] - 7, 1); leaf(fg, x + 9, q[1] - 6, 0); leaf(fg, x - 2, q[1] - 8, 0);
      var fr = R.ChabTrick ? R.ChabTrick.frayed(i) : 0;      // 切れ目の入ったつる（82_chabana_trick.js）: 色がくすんでいて、切れ目が見える。長くつかまると、ふるえて切れる
      if (R.ChabTrick && R.ChabTrick.cut(i)) { rope(fg, x, q[1], x + Math.sin(G.t * 0.1) * 2, q[1] + 16, 0, '#8a7a50'); continue; }
      if (fr > 0.6) T = { x: T.x + ((G.t >> 1) % 2 ? 1 : -1), y: T.y, vx: T.vx };
      rope(fg, x + 1, q[1] + 1, T.x - cam + 1, T.y + 1, -T.vx * 1.2, '#1e4a28'); rope(fg, x, q[1], T.x - cam, T.y, -T.vx * 1.2, fr ? '#c8b070' : '#b8d078');
      if (fr) { var nx = x + (T.x - cam - x) * 0.3, ny = q[1] + (T.y - q[1]) * 0.3; fg.fillStyle = '#5a3a1c'; fg.fillRect(Math.round(nx) - 1, Math.round(ny), 4, 2); fg.fillStyle = fr > 0.6 && (G.t >> 2) % 2 ? '#ff5a6a' : '#f4e0c0'; fg.fillRect(Math.round(nx) + 2, Math.round(ny) - 1, 2, 1); }
      for (k = 1; k < 5; k++) leaf(fg, x + (T.x - q[0]) * k / 5 + (k % 2 ? 2 : -3), q[1] + (T.y - q[1]) * k / 5, k % 2);
      fg.fillStyle = '#6a4a2c'; fg.fillRect(Math.round(T.x - cam) - 3, Math.round(T.y) - 1, 7, 4); fg.fillStyle = '#c8a060'; fg.fillRect(Math.round(T.x - cam) - 3, Math.round(T.y) - 1, 7, 1);      // にぎる所
      if (!(on && on.type === 's' && on.i === i) && (G.t >> 4) % 2) { fg.fillStyle = 'rgba(255,255,220,.8)'; fg.fillRect(Math.round(T.x - cam) - 1, Math.round(T.y) + 5, 3, 1); }
    }
    for (i = 0; i < CLIMB.length; i++) {
      q = CLIMB[i]; if (q[0] < cam - 20 || q[0] > cam + R.W + 20) continue;
      x = q[0] - cam;
      for (y = q[1] - 6; y < q[2] + 10; y += 2) { k = Math.round(x + Math.sin(y * 0.11 + i) * 1.6) - 1; fg.fillStyle = '#1e4a28'; fg.fillRect(k + 1, y, 2, 2); fg.fillStyle = (y >> 1) % 5 ? '#a8c870' : '#7aa850'; fg.fillRect(k, y, 2, 2); }
      for (y = q[1]; y < q[2] + 6; y += 11) leaf(fg, x + ((y / 11 | 0) % 2 ? 4 : -4) + Math.sin(y * 0.11 + i) * 1.6, y, (y / 11 | 0) % 3 === 0);
      if ((G.t >> 4) % 2 && !(on && on.type === 'c' && on.i === i)) { fg.fillStyle = '#ffe9a8'; fg.fillRect(Math.round(x) - 1, q[2] + 14, 3, 1); fg.fillRect(Math.round(x), q[2] + 12, 1, 5); }      // 下の端の「↑」
    }
    for (i = 0; i < ZIP.length; i++) {
      q = ZIP[i]; if (q[2] < cam - 20 || q[0] > cam + R.W + 20) continue;
      for (k = 0; k <= 80; k++) { var z = zipAt(q, zipAt(q, 0).L * k / 80); fg.fillStyle = '#1e4a28'; fg.fillRect(Math.round(z.x - cam), Math.round(z.y) + 1, 5, 2); fg.fillStyle = '#b8d078'; fg.fillRect(Math.round(z.x - cam), Math.round(z.y), 5, 2); if (k % 8 === 4) leaf(fg, z.x - cam, z.y + 2, (k >> 3) % 2); }
      fg.fillStyle = '#5a4028'; fg.fillRect(q[0] - cam - 3, q[1] - 6, 5, 12); fg.fillRect(q[2] - cam, q[3] - 6, 5, 14);
      if (on && on.type === 'z' && on.i === i) { fg.fillStyle = '#c8a060'; fg.fillRect(Math.round(G.pl.x - cam) - 3, Math.round(G.pl.y - HANG) - 2, 7, 4); }
    }
    for (i = 0; i < NUTS.length; i++) {
      q = NUTS[i]; if (q[0] < cam - 20 || q[0] > cam + R.W + 20) continue;
      var n = V.nuts[i]; x = Math.round(q[0] - cam); y = Math.round(n.st === 2 ? n.y : q[1]);
      if (n.st === 1) x += (G.t >> 1) % 2 ? 1 : -1;      // ゆれて、落ちる合図
      leaf(fg, x - 5, q[1] - 6, 1); leaf(fg, x + 5, q[1] - 5, 0);
      fg.fillStyle = '#6a4a28'; fg.fillRect(x - 4, y - 4, 8, 8); fg.fillRect(x - 3, y - 5, 6, 10); fg.fillStyle = '#a8845c'; fg.fillRect(x - 3, y - 4, 3, 2); fg.fillStyle = '#3a2814'; fg.fillRect(x - 1, y + 3, 3, 1);
      if (n.st === 1) { fg.fillStyle = '#ffe04a'; fg.fillRect(x - 1, y - 14, 2, 5); fg.fillRect(x - 1, y - 8, 2, 2); }
    }
  }
  R.ChabVine = { update: update, draw: draw, tip: tip, zipAt: zipAt, st: vs, SWING: SWING, CLIMB: CLIMB, ZIP: ZIP, NUTS: NUTS, HANG: HANG };
})();
