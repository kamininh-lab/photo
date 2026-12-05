// 第2章 第2話（平川動物公園）の機獣たちと、ボス「帝国機獣 ベヒモス」の新しい技（2026-12-05）。
//   要望「第2章の動物園のステージが簡単なので、もっとステージのアクション要素を難しくして」。
//   ユーザーの答え: 動物型の新しい敵・足場と罠を難しく・ボスに新しい技（「敵を手ごわく」は選ばれていない）。難しさは「かなり」（何度かやりなおす前提。アクションに慣れた人向け）。
//   どの技にも前ぶれ（「！」・赤い点線・地面の影や輪）を付けて、見てから対処できるようにした。名前・動き・数字・絵は、すべて私の解釈。
//
//   機獣ザル（type 'monkey'）… 檻から放たれた、帝国の機械のサル。身をかがめたら（「！」）、こちらの立つ所へ跳びかかってくる。
//       着地のあとは隙。近すぎると、後ろへ跳び退く。足場や岩の上からも跳んでくる。お堀に落ちると、そのまま沈む
//   機獣フラミンゴ（type 'bird'）… 空を回り、近くに来ると狙いを定めて（赤い点線の先が、落ちてくる所）、斜めに急降下してくる。
//       急降下の途中で斬ると、はね返して止められる。降りきると、前へ抜けて空へ戻る
//   機獣サイ（type 'rhino'）… 斬られてもひるまない。前足で地面をかいたら（「！」と土けむり）、まっすぐ突進してくる → 跳び越える。
//       止まったあとは目を回していて、そのあいだは弱点（1.6 倍）。岩にぶつかると、長く目を回す。
//       突進の通り道の機兵・機獣は、はね飛ばす（巻き込み）。足もとが切れる所（お堀の手前）では、すべって止まる（落ちない）
//   ベヒモス（type 'guard'・skin 'beast'。50_game.js の updGuard から、ここの behemoth が呼ばれる。第1章の重機兵は、そのまま）:
//       重機兵の技（殴る・叩きつけ・突進）に、次の 4 つを足した。体力も 760 → 1150（40_stage.js）
//       跳びかかり … 身をかがめて高く跳び、こちらの位置へ落ちてくる（落ちる所に赤い輪）。着地で、左右へ衝撃波
//       岩落とし … 前足を上げて踏み鳴らすと、上から岩が降ってくる（落ちる所に影）。本気になると数が増える
//       咆哮 … 体力が半分を切ると、まず吠える（このとき手下も呼ぶ）。体が押し戻され、背の高い音の波が左右へ走る（大きく跳ぶか、ダッシュで突き抜ける）
//       手下を呼ぶ … 胸をたたいて吠え、機獣ザル・機獣フラミンゴを呼ぶ（同時に 2 匹まで。本気なら 3 匹まで）
//       本気（体力が半分以下）: 動きが速くなり、叩きつけの衝撃波が 2 回になり、突進で壁にぶつかると岩が落ちてくる
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, GY = R.GY, clamp = R.clamp, rand = R.rand, lerp = R.lerp, PI = Math.PI;
  var X = null;          // 50_game.js が貸してくれる部品（R.GX）
  var GRAV = 0.45;
  var A = null;          // 絵（はじめて使うときに焼く）
  var CH = 0;            // サイの突進の通し番号（1 回の突進で、同じ相手を 2 度はね飛ばさない）

  function hint(key, str) { var H = G.tHint || (G.tHint = {}); if (H[key]) return; H[key] = true; X.toast(str, '#ffe04a'); }
  function go(e, st) { e.st = st; e.stT = 0; }
  function keepIn(e, m) { if ((e.amb || e.minion) && G.arena) e.x = clamp(e.x, G.arena[0] + m, G.arena[1] - m); }      // 待ち伏せ・ボスの手下は、囲いの中に留める
  function hitPl(b, dmg, dir, big) { return R.overlap(b, X.box(G.pl)) && X.hurtPlayer(dmg, dir, !!big); }
  function fled(e) {      // ボスが倒れたら、手下は逃げていく
    if (!(e.minion && G.bossDefeated)) return false;
    e.dead = true; X.burst(e.x, e.y - 10, 10, ['#ffd36a', '#ffffff'], 2.2, 20);
    return true;
  }

  // ---- 機獣ザル ----
  var M_CROUCH = 22;
  function monkeyInit(e) {
    e.w = 14; e.h = 22; e.hp = e.max = 44; e.exp = 11; e.cd = rand(20, 70); e.zoo = 'monkey';
    e.upd = monkeyUpd; e.draw = monkeyDraw;
  }
  // 跳びかかる: 相手の足もと（少し先読み）へ落ちる弧。相手が高い所にいれば、そのぶん高く跳ぶ（低い所にいれば、落ちるぶんも数に入れる）
  //   横に届かないときは、高く長く跳ぶ（滞空 30 フレーム・130 px ほどまで。それより遠いと手前に落ちて、もう一度跳ぶ）
  function leap(e, p) {
    var ty = p.ground ? p.y : Math.min(p.y + 24, GY), dy = ty - e.y;
    var v = Math.sqrt(2 * GRAV * (Math.max(0, -dy) + 28)), T = (v + Math.sqrt(Math.max(0, v * v + 2 * GRAV * dy))) / GRAV;
    var tx = p.x + clamp(p.vx, -2.5, 2.5) * 8, need = Math.abs(tx - e.x) / 4.4;
    if (need > T && T < 30) { T = Math.min(need, 30); v = (0.5 * GRAV * T * T - dy) / T; }
    e.vy = -v; e.vx = clamp((tx - e.x) / T, -4.4, 4.4); if (Math.abs(e.vx) > 0.1) e.face = e.vx > 0 ? 1 : -1;
    go(e, 'leap'); e.hitP = false; e.ground = false; R.snd('dash'); X.dust(e.x, e.y, 4);
  }
  function monkeyUpd(e) {
    if (!X) X = R.GX;
    if (fled(e)) return;
    var p = G.pl, dx = p.x - e.x, ad = Math.abs(dx), see = (ad < 220 || e.amb || e.minion) && Math.abs(p.y - e.y) < 130 && X.onScreen(e.x, 0, e.y);      // 待ち伏せ・手下は、遠くからでも跳んで寄ってくる（1 回で届くのは 100 px ほど）
    e.animT++; e.stT++; if (e.cd > 0) e.cd--; e.warn = false;
    if (e.st === 'hurt') { if (e.ground) e.vx *= 0.8; if (e.stT > 18 && e.ground) { go(e, 'idle'); e.cd = Math.max(e.cd, 26); } }
    else if (e.st === 'crouch') { e.vx = 0; e.warn = true; if (e.stT >= M_CROUCH) leap(e, p); }
    else if (e.st === 'leap') {
      if (!e.hitP && hitPl(X.box(e), 9, e.face, false)) e.hitP = true;
      if (e.ground && e.stT > 2) { go(e, 'land'); e.vx = 0; X.dust(e.x, e.y, 4); R.snd('land'); }
    } else if (e.st === 'land') {
      e.vx *= 0.6;
      if (e.stT > 24) {
        go(e, 'idle'); e.cd = rand(36, 76);
        var bx = e.x - e.face * 44;      // 近すぎたら、後ろへ跳び退いて間合いをとる（跳んだ先に地面があるときだけ）
        if (ad < 60 && Math.random() < 0.6 && Math.abs(e.y - GY) < 2 && X.floorAt(bx) === GY && !(G.arena && (bx < G.arena[0] + 14 || bx > G.arena[1] - 14))) { go(e, 'hop'); e.vx = -e.face * 2.2; e.vy = -4.4; e.ground = false; }
      }
    } else if (e.st === 'hop') { if (e.ground && e.stT > 2) { go(e, 'idle'); e.vx = 0; } }
    else {      // idle: 座って、尾をふる。気づくと、こちらを向いて身構える
      e.st = 'idle'; e.vx *= 0.7;
      if (see) {
        e.face = dx >= 0 ? 1 : -1;
        hint('zMonkey', '機獣ザル ― 身をかがめたら、跳びかかってくる！');
        if (e.cd <= 0 && e.ground) go(e, 'crouch');
      }
    }
    e.vy = Math.min(9, e.vy + GRAV); X.moveBody(e);
    keepIn(e, 12);
    if (e.y > R.H + 80) e.dead = true;      // お堀に落ちた
  }

  // ---- 機獣フラミンゴ ----
  function birdInit(e) {
    e.w = 20; e.h = 16; e.hp = e.max = 30; e.exp = 10; e.armor = true; e.ground = false; e.zoo = 'bird';
    e.baseY = e.y; e.homeX = e.x; e.cd = rand(50, 110); e.st = 'fly';
    e.upd = birdUpd; e.draw = birdDraw; e.boxes = birdBoxes; e.afterHit = birdHit;
  }
  function birdBoxes(e) { return [{ x: e.x - 11, y: e.y - 9, w: 22, h: 16 }]; }
  function birdHit(e, d, dir) {      // 斬られると、はね返される（急降下も止まる）
    e.vx = dir * 2.4; e.vy = -1.4;
    if (e.st === 'lock' || e.st === 'dive') { go(e, 'rise'); e.cd = rand(80, 120); }
  }
  function birdUpd(e) {
    if (!X) X = R.GX;
    if (fled(e)) return;
    var p = G.pl, ad = Math.abs(p.x - e.x), see = ad < 280 && X.onScreen(e.x, 20, e.y), d;
    e.animT++; e.stT++; if (e.cd > 0) e.cd--; e.warn = false;
    if (e.st === 'lock') {      // 狙いを定める: その場で羽ばたき、赤い点線で落ちてくる先を見せる（はじめの 22 コマは、相手を追う）
      e.warn = true; e.vx *= 0.85; e.vy *= 0.85;
      if (e.stT <= 22) { e.tx = p.x + clamp(p.vx, -2, 2) * 6; e.ty = Math.min(p.y - 12, GY - 10); e.face = e.tx >= e.x ? 1 : -1; }
      if (e.stT >= 36) {
        d = Math.hypot(e.tx - e.x, e.ty - e.y) || 1;
        go(e, 'dive'); e.vx = (e.tx - e.x) / d * 5.2; e.vy = (e.ty - e.y) / d * 5.2; e.dl = d + 10; R.snd('whoosh');
      }
    } else if (e.st === 'dive') {
      e.dl -= 5.2;
      if (e.stT % 2 === 0) X.part(e.x - e.vx * 2, e.y - e.vy * 2, 0, 0, 10, '#ffb0c4', 2, 0, true);
      hitPl(birdBoxes(e)[0], 10, e.face, false);
      if (e.dl <= 0 || e.y > GY - 8 || e.stT > 60) { go(e, 'rise'); e.vy = Math.min(e.vy, 1); }
    } else if (e.st === 'rise') {      // 降りきったら、前へ抜けて空へ戻る
      e.vx += clamp(e.face * 2.4 - e.vx, -0.14, 0.14); e.vy += clamp(-2.2 - e.vy, -0.25, 0.25);
      if (e.y <= e.baseY) { e.y = e.baseY; e.vy = 0; go(e, 'fly'); e.cd = rand(80, 140); e.homeX = e.x; }
    } else {      // fly: 空を回る。相手が近いと、斜め上の位置をとろうとする
      var want = see ? p.x - (e.x < p.x ? 1 : -1) * 70 : e.homeX + Math.sin(e.animT * 0.012) * 60;
      e.vx = clamp((e.vx + clamp((want - e.x) * 0.004, -0.06, 0.06)) * 0.985, -1.6, 1.6);
      e.vy = (e.baseY + Math.sin(e.animT * 0.06) * 6 - e.y) * 0.1;
      if (Math.abs(e.vx) > 0.25) e.face = e.vx > 0 ? 1 : -1;
      if (see) {
        hint('zBird', '機獣フラミンゴ ― 赤い点線の先へ、急降下してくる！');
        if (e.cd <= 0 && ad < 170 && p.y > e.y + 40) { go(e, 'lock'); R.snd('lock'); }
      }
    }
    e.x += e.vx; e.y += e.vy;
    keepIn(e, 16);
  }

  // ---- 機獣サイ ----
  function rhinoInit(e) {
    e.w = 30; e.h = 28; e.hp = e.max = 130; e.exp = 22; e.armor = true; e.cd = rand(30, 80); e.zoo = 'rhino'; e.st = 'walk';
    e.upd = rhinoUpd; e.draw = rhinoDraw; e.boxes = rhinoBoxes;
  }
  function rhinoBoxes(e) { var b = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h }; if (e.st === 'dizzy') b.weak = true; return [b]; }      // 目を回している間は、弱点
  function rhinoCrash(e) {      // 岩・壁にぶつかった: 長く目を回す
    go(e, 'dizzy'); e.dz = 110; e.vx = -e.face * 1.6; e.vy = -2.4; X.shake(5);
    X.dust(e.x + e.face * 16, e.y - 10, 8); X.text(e.x, e.y - e.h - 8, 'CRASH!', '#ffd36a', true);
    X.damageEnemy(e, 20, -e.face, 0, { env: true, heavy: true, noGain: true, snd: 'hit_heavy', stop: 3 });
  }
  function rhinoUpd(e) {
    if (!X) X = R.GX;
    if (fled(e)) return;
    var p = G.pl, dx = p.x - e.x, ad = Math.abs(dx), i, o, hb, ob;
    e.animT++; e.stT++; if (e.cd > 0) e.cd--; e.warn = false;
    var see = ad < 270 && Math.abs(p.y - e.y) < 70 && X.onScreen(e.x, 0, e.y);
    if (e.st === 'paw') {      // 前足で地面をかく（前ぶれ）
      e.vx = 0; e.warn = true;
      if (e.stT % 12 === 6) { X.dust(e.x + e.face * 14, e.y, 4); R.snd('land'); }
      if (e.stT % 6 === 0) X.part(e.x + e.face * 26, e.y - 14, e.face * 0.6, -0.4, 14, '#e8eef8', 2, 0.01);      // 鼻息
      if (e.stT >= 50) { go(e, 'charge'); e.cx0 = e.x; e.ch = ++CH; R.snd('dash'); X.shake(2); }
    } else if (e.st === 'charge') {
      e.vx = e.face * Math.min(4.8, 1.6 + e.stT * 0.32);
      if (e.stT % 3 === 0) X.dust(e.x - e.face * 14, e.y, 2);
      hb = { x: e.x - 15, y: e.y - 28, w: 30, h: 28 };
      hitPl(hb, 14, e.face, true);
      for (i = 0; i < G.enemies.length; i++) {      // 通り道の機兵・機獣は、はね飛ばす（巻き込み）
        o = G.enemies[i];
        if (o === e || o.dead || o.dying || o.gone || o === G.boss || o.invul > 0 || o.rhinoBy === e.ch) continue;
        ob = X.hurtboxes(o)[0]; if (!ob || !R.overlap(hb, ob)) continue;
        o.rhinoBy = e.ch;
        X.damageEnemy(o, 26, e.face, 4.2, { env: true, heavy: true, noGain: true, lift: -3.6, snd: 'hit_heavy', stop: 3 });
        X.text(o.x, o.y - 40, 'CRASH!', '#ffd36a', true); X.styleAdd(18, 'CRASH');
      }
      if (e.hitWall) rhinoCrash(e);
      else if (X.floorAt(e.x + e.face * 30) === null || Math.abs(e.x - e.cx0) > 360 || (G.arena && (e.x < G.arena[0] + 26 || e.x > G.arena[1] - 26))) { go(e, 'skid'); R.snd('land'); }
    } else if (e.st === 'skid') {      // すべって止まる（足もとが切れる手前では、落ちない）
      e.vx *= 0.82; if (e.stT % 2 === 0) X.dust(e.x + e.face * 12, e.y, 2);
      if (X.floorAt(e.x + e.face * 8) === null) e.vx = 0;
      if (Math.abs(e.vx) < 0.3 || e.stT > 26) { go(e, 'dizzy'); e.vx = 0; e.dz = 64; }
    } else if (e.st === 'dizzy') {
      if (e.ground) e.vx *= 0.8;
      if (e.stT >= e.dz) { go(e, 'walk'); e.cd = rand(50, 100); e.face = dx >= 0 ? 1 : -1; }
    } else {      // walk: ゆっくり近づく
      e.st = 'walk';
      if (see) {
        e.face = dx >= 0 ? 1 : -1;
        hint('zRhino', '機獣サイ ― 地面をかいたら、突進してくる！　跳び越えろ');
        e.vx = ad > 90 && X.floorAt(e.x + e.face * 24) !== null ? e.face * 0.45 : 0;
        if (e.cd <= 0 && ad > 36) { go(e, 'paw'); e.vx = 0; }
      } else e.vx *= 0.8;
    }
    e.noWreck = e.st === 'charge' || e.st === 'skid';      // はね飛ばした相手が、自分にぶつかってこないように（50_game.js の wreck）
    e.vy = Math.min(9, e.vy + GRAV); X.moveBody(e);
    keepIn(e, 18);
    if (e.y > R.H + 80) e.dead = true;
  }

  // ---- ベヒモス（帝国機獣）----
  function minions() { var n = 0, i; for (i = 0; i < G.enemies.length; i++) if (G.enemies[i].minion && !G.enemies[i].dead) n++; return n; }
  function bmStart(e, st) { go(e, st); e.vx = 0; e.last = st; e.sinceCall = st === 'call' ? 0 : (e.sinceCall || 0) + 1; }
  function bmDone(e, a, b) { go(e, 'idle'); e.cd = Math.round((e.hp < e.max * 0.5 ? a : b) * rand(0.85, 1.2)); }
  function bmChoose(e, ad, rage) {
    var w = [], tot = 0, k, i;
    function add(n, wt) { if (wt <= 0) return; if (n === e.last) wt *= 0.35; w.push([n, wt]); tot += wt; }
    if (ad < 62) { add('punch', 5); add('slam', 3); add('rocks', 1.4); add('leap', rage ? 1.4 : 0.6); }
    else if (ad > 150) { add('charge', 3.4); add('leap', 3); add('rocks', 2); }
    else { add('slam', 3); add('charge', 2); add('leap', 2.4); add('rocks', 1.8); }
    if (minions() < (rage ? 3 : 2) && (e.sinceCall || 0) >= 3) add('call', 2.4);
    if (rage) add('roar', 0.7);
    k = Math.random() * tot; for (i = 0; i < w.length; i++) { k -= w[i][1]; if (k <= 0) return w[i][0]; }
    return w[w.length - 1][0];
  }
  function shock(e, x, dir, sp) { X.shoot({ type: 'shock', x: x, y: e.y, vx: dir * sp, vy: 0, life: 110, dmg: 14, w: 16, h: 22 }); }
  // 岩: しばらくは地面の影だけ（落ちる所の予告）。そのあと画面の上から落ちてきて、地面でくだける
  function rockShot(x, delay) { X.shoot({ type: 'rock', x: x, y: -60, vx: 0, vy: 0, life: 400, dmg: 12, w: 20, h: 18, delay: delay, warnT: 46, upd: rockUpd, draw: rockDraw }); }
  function rockUpd(s, p, pb) {
    var k = s.t - s.delay - s.warnT;
    if (k < 0) { s.vy = 0; s.g = 0; s.y = -60; return false; }
    if (k === 0) { s.y = -(G.cam.y || 0) - 24; s.vy = 3.5; s.g = 0.36; R.snd('whoosh'); }
    if (s.y >= GY) {
      s.dead = true; X.shake(3); R.snd('hit_heavy');
      X.burst(s.x, GY - 6, 12, ['#8a7a6a', '#c8b8a0', '#5a4e42', '#ffffff'], 3, 24, 0.22); X.dust(s.x, GY, 6);
      return R.overlap({ x: s.x - 18, y: GY - 14, w: 36, h: 14 }, pb);      // くだけた破片
    }
    return R.overlap({ x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h }, pb);
  }
  // 岩を降らせる: 1 つめは相手の足もと、ほかは画面に映っている広場の中に、間をあけて散らす。少しずつ遅れて落ちる
  function rocks(e, n, aim) {
    var lo = Math.max(G.arena ? G.arena[0] + 20 : -1e9, G.cam.x + 16), hi = Math.min(G.arena ? G.arena[1] - 20 : 1e9, G.cam.x + R.W - 16), xs = [], i, x, k, tries;
    if (aim != null) xs.push(clamp(aim, lo, hi));
    for (tries = 0; xs.length < n && tries < 80; tries++) {
      x = rand(lo, hi);
      for (k = 0; k < xs.length; k++) if (Math.abs(xs[k] - x) < 52) break;
      if (k === xs.length) xs.push(x);
    }
    for (i = 0; i < xs.length; i++) rockShot(xs[i], i * 8);
  }
  // 咆哮の音の波: 地面を左右へ走る、背の高い波（高さ 46。跳ぶなら高く、またはダッシュの無敵で突き抜ける）
  function roarWave(e, dir) { X.shoot({ type: 'roar', x: e.x + dir * 34, y: GY, vx: dir * 2.9, vy: 0, life: 170, dmg: 12, w: 14, h: 46, big: true, upd: waveUpd, draw: waveDraw }); }
  function waveUpd(s, p, pb) {
    var A2 = G.arena; if (A2 && (s.x < A2[0] + 4 || s.x > A2[1] - 4)) { s.dead = true; return false; }
    if (s.t % 3 === 0) X.part(s.x + rand(-4, 4), s.y - rand(0, s.h), -s.vx * 0.2, rand(-0.8, 0), 12, s.t % 6 ? '#ffd0d6' : '#ffffff', 2, 0, true);
    return R.overlap({ x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h }, pb);
  }
  // 手下を呼ぶ: 画面の端（相手から遠いほう）の上から、機獣が降ってくる（広場の中、画面に映る所）
  function callMinions(e, n) {
    var A2 = G.arena || [e.x - 220, e.x + 220], lim = e.hp < e.max * 0.5 ? 3 : 2, cx = G.cam.x, side = G.pl.x - cx < R.W / 2 ? 1 : -1, i, m, x, kind;
    n = Math.min(n, lim - minions());
    for (i = 0; i < n; i++) {
      kind = i === 1 ? 'bird' : 'monkey';
      x = side > 0 ? Math.min(A2[1] - 40, cx + R.W - 40) - i * 46 : Math.max(A2[0] + 40, cx + 40) + i * 46;
      m = X.spawn(kind, x, kind === 'bird' ? 80 : GY);
      m.minion = true; m.amb = true;
      if (kind === 'monkey') { m.y = GY - 120; m.vy = 1; m.ground = false; m.st = 'hop'; m.cd = 40; }
      G.enemies.push(m);
      X.fx({ type: 'ring', x: x, y: kind === 'bird' ? 80 : GY - 70, life: 22, r: 30, col: '#ff4a5e' });
      X.burst(x, kind === 'bird' ? 80 : GY - 70, 10, ['#ff4a5e', '#ffffff'], 2, 18);
    }
  }
  function behemoth(e) {
    if (!X) X = R.GX;
    var p = G.pl, dx = p.x - e.x, ad = Math.abs(dx), rage = e.hp < e.max * 0.5, t, A2;
    e.animT++; e.stT++; if (e.cd > 0) e.cd--;
    e.anim = null; e.warn = false; e.noTouch = e.st === 'leap' && e.stT >= 30;      // 跳んでいる間は、体に触れたダメージ（10）を出さない（押しつぶし・着地の 18 を当てる）
    if (rage && !e.raged && (e.st === 'idle' || e.st === 'walk' || e.st === 'hurt') && e.cd < 9000) { e.raged = true; e.firstRoar = true; bmStart(e, 'roar'); }      // 本気: まず吠える
    t = e.stT;
    if (e.st === 'idle' || e.st === 'walk' || e.st === 'hurt') {
      e.face = dx >= 0 ? 1 : -1;
      e.vx = ad > 44 ? e.face * (rage ? 0.8 : 0.58) : 0; e.st = e.vx ? 'walk' : 'idle';
      if (e.cd <= 0) bmStart(e, bmChoose(e, ad, rage));
    } else if (e.st === 'punch') {      // 殴る
      e.vx *= 0.8; e.warn = t < 24; e.anim = ['attack', t < 12 ? 0 : t < 24 ? 1 : t < 30 ? 2 : t < 44 ? 3 : 4];
      if (t === 24) { e.vx = e.face * 3.6; R.snd('slash_red2'); }
      if (t >= 24 && t <= 34 && R.overlap({ x: e.face > 0 ? e.x : e.x - 62, y: e.y - 60, w: 62, h: 52 }, X.box(p))) X.hurtPlayer(16, e.face, true);
      if (t > 54) bmDone(e, 26, 52);
    } else if (e.st === 'slam') {      // 叩きつけ: 左右へ衝撃波（本気なら 2 回）
      e.vx = 0; e.warn = t < 36 || (rage && t >= 46 && t < 56);
      e.anim = ['slam', t < 18 ? 0 : t < 36 ? 1 : t < 42 ? 2 : !rage ? (t < 58 ? 3 : 4) : t < 46 ? 3 : t < 56 ? 1 : t < 62 ? 2 : t < 76 ? 3 : 4];
      if (t === 36 || (rage && t === 56)) {
        X.shake(8); R.snd('special_red'); X.dust(e.x + e.face * 28, e.y, 14);
        shock(e, e.x + e.face * 30, e.face, 3.3); shock(e, e.x - e.face * 10, -e.face, 3.3);
        if (R.overlap({ x: e.x - 50, y: e.y - 30, w: 100, h: 30 }, X.box(p)) && p.ground) X.hurtPlayer(16, p.x >= e.x ? 1 : -1, true);
      }
      if (t > (rage ? 84 : 68)) bmDone(e, 30, 60);
    } else if (e.st === 'charge') {      // 突進（本気なら速い。壁にぶつかると岩が落ちてくる）
      if (t < 30) { e.vx = -e.face * 0.3; e.warn = true; e.anim = ['attack', 1]; }
      else if (t < 78) {
        if (t === 30) R.snd('dash');
        e.anim = ['walk', (t / 3 | 0) % 6];
        e.vx = e.face * (rage ? 5.8 : 4.6);
        if (t % 3 === 0) X.dust(e.x - e.face * 14, e.y, 2);
        if (R.overlap({ x: e.x - 20, y: e.y - 62, w: 40, h: 62 }, X.box(p))) X.hurtPlayer(15, e.face, true);
        if (e.hitWall || (G.arena && (e.x < G.arena[0] + 30 || e.x > G.arena[1] - 30))) {
          e.stT = t = 78; X.shake(7); R.snd('hit_heavy');
          if (rage) rocks(e, 3, null);
        }
      } else { e.vx *= 0.8; e.anim = ['walk', 0]; if (t > 118) bmDone(e, 28, 56); }
    } else if (e.st === 'leap') {      // 跳びかかり
      if (t < 30) { e.vx = 0; e.warn = true; e.face = dx >= 0 ? 1 : -1; e.anim = ['slam', t < 14 ? 4 : 0]; if (t === 1) hint('zLeap', '跳びかかり！ ― 赤い輪から離れて、着地の衝撃波を跳び越えろ'); }
      else if (t === 30) {
        A2 = G.arena || [e.x - 300, e.x + 300];
        var tx = clamp(p.x + clamp(p.vx, -2, 2) * 10, A2[0] + 40, A2[1] - 40);
        e.vy = -9; e.vx = clamp((tx - e.x) / 40, -6, 6); e.ring = tx; e.ground = false; e.anim = ['slam', 1];
        R.snd('dash'); X.dust(e.x, e.y, 10); X.shake(3);
      } else {
        e.anim = ['slam', e.vy < 0 ? 1 : 2];
        if (e.vy > 0 && R.overlap({ x: e.x - 18, y: e.y - 44, w: 36, h: 44 }, X.box(p))) X.hurtPlayer(18, p.x >= e.x ? 1 : -1, true);      // 落ちてくる体に、押しつぶされる
        if (e.ground && t > 34) {      // 着地: 地面がゆれ、左右へ衝撃波
          go(e, 'leapLand'); e.vx = 0; e.ring = null; e.anim = ['slam', 3];
          X.shake(11); R.snd('slam_red'); X.dust(e.x - 24, e.y, 10); X.dust(e.x + 24, e.y, 10);
          shock(e, e.x + 30, 1, 3.6); shock(e, e.x - 30, -1, 3.6);
          if (p.ground && Math.abs(p.x - e.x) < 58) X.hurtPlayer(18, p.x >= e.x ? 1 : -1, true);
        }
      }
    } else if (e.st === 'leapLand') { e.vx = 0; e.anim = ['slam', t < 20 ? 3 : 4]; if (t > 44) bmDone(e, 30, 56); }
    else if (e.st === 'rocks') {      // 岩落とし: 前足を上げて、踏み鳴らす
      e.vx = 0; e.warn = t < 32; e.anim = ['slam', t < 14 ? 0 : t < 32 ? 1 : t < 40 ? 2 : 3];
      if (t === 32) { X.shake(9); R.snd('explosion'); X.dust(e.x + e.face * 20, e.y, 12); rocks(e, rage ? 7 : 5, p.x); hint('zRocks', '岩が降ってくる！ ― 地面の影から離れろ'); }
      if (t > 70) bmDone(e, 34, 64);
    } else if (e.st === 'roar') {      // 咆哮: 押し戻す力と、背の高い音の波
      e.vx = 0; e.warn = t < 22; e.anim = t < 22 ? ['attack', 0] : ['slam', 1];
      if (t === 22) { R.snd('roar'); X.shake(6); G.flash = Math.max(G.flash || 0, 0.25); roarWave(e, 1); roarWave(e, -1); hint('zRoar', '咆哮！ ― 音の波は、大きく跳ぶか、ダッシュで突き抜けろ'); }
      if (t > 22 && t < 80) {
        if (t % 8 === 0) X.fx({ type: 'ring', x: e.x + e.face * 22, y: e.y - 52, life: 18, r: 34, col: '#ffd0d6' });
        if (t % 6 === 0) X.shake(3);
        if (p.st !== 'dash' && Math.abs(p.x - e.x) < 260) p.x += (p.x >= e.x ? 1 : -1) * 0.9;      // 押し戻される
      }
      if (t === 50 && e.firstRoar) { e.firstRoar = false; callMinions(e, 2); }
      if (t > 92) bmDone(e, 26, 50);
    } else if (e.st === 'call') {      // 手下を呼ぶ: 胸をたたいて吠える
      e.vx = 0; e.warn = t < 24; e.anim = ['attack', t < 24 ? (t >> 3) % 2 : 1];
      if (t === 24) { R.snd('roar'); X.shake(4); callMinions(e, rage ? 2 : 1 + (Math.random() < 0.5 ? 1 : 0)); hint('zCall', '手下を呼んだ！ ― 機獣ザルとフラミンゴにも気をつけて'); }
      if (t > 56) bmDone(e, 30, 56);
    } else { go(e, 'idle'); }
    e.vy = Math.min(9, e.vy + GRAV); X.moveBody(e);
    if (G.arena) e.x = clamp(e.x, G.arena[0] + 22, G.arena[1] - 22);
  }

  // ---- 絵（はじめて使うときに、1 度だけ焼く。画像の読み込みはない）----
  var MC = { d: '#5a3a30', m: '#8a5a40', l: '#c08a5e', f: '#f2dcc0', fs: '#c8a88a', j: '#3a2a34', r: '#a00a1e', g: '#ffd36a', eye: '#ff3048', eyeL: '#ffd0d6' };
  var BC = { d: '#b8405e', m: '#ff7a9a', l: '#ffb0c4', h: '#ffe0ea', t: '#2a1e2a', b: '#f4e8d8', j: '#3a2a34', r: '#a00a1e', g: '#ffd36a', eye: '#ff3048', jet: '#37e6ff' };
  var RC = { k: '#161a26', d: '#2e3448', m: '#4e5a74', l: '#7a88a6', h: '#b4c2dc', g: '#ffd36a', gs: '#c08a2a', gl: '#fff3b0', r: '#a00a1e', eye: '#ff3048', eyeL: '#ffd0d6', f: '#23283a' };
  // サル（右向き。原点は足もと）: q = { by: 腰の高さ, lean: 前かがみ, hd: 胸から見た頭, aF/aB: 手前/奥の手, fF/fB: 手前/奥の足, tail: 尾のゆれ }
  function drawMonkey(P, q) {
    var C = MC, hx = 0, hy = -q.by, sn = Math.sin(q.lean), cs = Math.cos(q.lean), j, tw = q.tail || 0;
    var cx = hx + sn * 7, cy = hy - cs * 7;
    // 尾（腰の後ろから、くるりと巻く。先に赤い灯）
    P.line(hx - 4, hy - 1, hx - 9, hy - 3 + tw, 2, C.d); P.line(hx - 9, hy - 3 + tw, hx - 12, hy - 9 + tw, 2, C.d); P.line(hx - 12, hy - 9 + tw, hx - 10, hy - 13 + tw, 2, C.d);
    P.disc(hx - 8, hy - 13 + tw, 1.4, C.eye);
    // 奥の腕・奥の脚（暗い色）
    j = R.ik(cx - 1, cy - 1, q.aB[0], q.aB[1], 6, 7, 1); P.bar(cx - 1, cy - 1, j[0], j[1], 2, C.j); P.bar(j[0], j[1], q.aB[0], q.aB[1], 2, C.j); P.disc(q.aB[0], q.aB[1], 1.6, C.d);
    j = R.ik(hx - 2, hy, q.fB[0], q.fB[1], 5, 5, -1); P.bar(hx - 2, hy, j[0], j[1], 3, C.j); P.bar(j[0], j[1], q.fB[0], q.fB[1], 3, C.j); P.rect(q.fB[0] - 2, q.fB[1] - 1, 5, 2, C.d);
    // 胴（丸い装甲。お腹は明るい板）と、帝国の首輪
    P.ell(cx - 1, cy + 2, 6, 6.5, C.d); P.ell(cx - 1.5, cy + 1.5, 5, 5.5, C.m); P.ell(cx - 2.5, cy - 0.5, 2.5, 2.8, C.l);
    P.ell(cx + 2, cy + 3, 2.8, 3.4, C.f); P.px(cx + 1, cy + 1, '#ffffff');
    P.rect(cx - 4, cy - 4, 8, 2, C.r); P.px(cx, cy - 4, C.g);
    // 手前の脚
    j = R.ik(hx + 1, hy, q.fF[0], q.fF[1], 5, 5, -1); P.bar(hx + 1, hy, j[0], j[1], 3, C.m); P.bar(j[0], j[1], q.fF[0], q.fF[1], 3, C.m); P.rect(q.fF[0] - 2, q.fF[1] - 1, 6, 2, C.l);
    // 頭（丸い頭・明るい顔の板・横長の赤い目・耳）
    var hdx = cx + q.hd[0], hdy = cy + q.hd[1];
    P.disc(hdx - 4.5, hdy - 0.5, 2.6, C.d); P.disc(hdx - 4.5, hdy - 0.5, 1.3, C.fs);
    P.disc(hdx, hdy, 5, C.d); P.disc(hdx - 0.4, hdy - 0.4, 4.3, C.m); P.ell(hdx - 1.6, hdy - 2.6, 2.2, 1.4, C.l);
    P.ell(hdx + 2.4, hdy + 1.2, 3.2, 2.8, C.f); P.rect(hdx + 1, hdy + 3, 4, 1, C.fs);
    P.rect(hdx + 1, hdy - 1.6, 4, 2, C.eye); P.px(hdx + 3, hdy - 1.6, C.eyeL);
    // 手前の腕（長い）
    j = R.ik(cx + 1, cy - 1, q.aF[0], q.aF[1], 6, 7, 1); P.bar(cx + 1, cy - 1, j[0], j[1], 2, C.m); P.bar(j[0], j[1], q.aF[0], q.aF[1], 2, C.l); P.disc(q.aF[0], q.aF[1], 1.8, C.l);
  }
  var M_POSE = {
    sit0: { by: 8, lean: 0.3, hd: [3, -6], aF: [6, -1], aB: [2, -1], fF: [3, 0], fB: [-3, 0], tail: 0 },
    sit1: { by: 7.5, lean: 0.3, hd: [3, -5.5], aF: [6, -1], aB: [2, -1], fF: [3, 0], fB: [-3, 0], tail: 2 },
    crouch: { by: 5, lean: 0.7, hd: [4, -3.5], aF: [8, 0], aB: [4, 0], fF: [1, 0], fB: [-5, 0], tail: -1 },
    leap: { by: 9, lean: 1.0, hd: [5, -3], aF: [15, -12], aB: [12, -14], fF: [-5, -2], fB: [-9, -1], tail: 3 },
    land: { by: 6, lean: 0.45, hd: [4, -5], aF: [8, 0], aB: [5, 0], fF: [4, 0], fB: [-4, 0], tail: 1 },
    hurt: { by: 9, lean: -0.35, hd: [0, -7], aF: [-2, -14], aB: [-5, -12], fF: [3, 0], fB: [-3, 0], tail: -2 }
  };
  // フラミンゴ（右向き。原点は胴のまん中）: q = { wa/wb: 手前/奥の翼の角度（上向きが +）, dive: 急降下の姿 }
  function wing(P, a, back) {
    var C = BC, sx = 1, sy = -2, L = 15, tx = sx - Math.cos(a) * L, ty = sy - Math.sin(a) * L;
    var bx = sx - Math.cos(a - 0.55) * 9, by = sy - Math.sin(a - 0.55) * 9 + 2;
    P.poly([[sx + 3, sy - 1], [tx, ty], [bx, by], [sx - 3, sy + 3]], back ? C.d : C.m);
    if (!back) P.poly([[sx + 2, sy - 1], [lerp(sx, tx, 0.6), lerp(sy, ty, 0.6)], [lerp(sx, bx, 0.6), lerp(sy, by, 0.6)]], C.l);
    P.line(tx, ty, lerp(tx, bx, 0.45), lerp(ty, by, 0.45), 2, C.t);      // 先の黒い羽
  }
  function tiltEll(P, cx, cy, rx, ry, an, col) {      // 傾けただ円（急降下の胴）
    var c = Math.cos(an), s = Math.sin(an), r = Math.ceil(Math.max(rx, ry)), x, y, u, v;
    for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) { u = (x * c + y * s) / rx; v = (-x * s + y * c) / ry; if (u * u + v * v <= 1) P.px(cx + x, cy + y, col); }
  }
  function drawBird(P, q) {
    var C = BC;
    if (q.dive) {      // 急降下: 体を前下へ倒し、首をまっすぐのばし、翼を後ろへたたむ
      P.line(-5, -3, -12, -10, 1, C.d); P.line(-12, -10, -18, -12, 1, C.d); P.line(-3, -4, -9, -12, 1, C.m);      // 脚
      wing(P, 0.75, true);
      tiltEll(P, 0, 0, 9, 5.5, 0.75, C.d); tiltEll(P, -0.5, -0.5, 8, 4.5, 0.75, C.m); tiltEll(P, -2, -2.5, 4.5, 1.8, 0.75, C.l);
      P.rect(-6, -5, 3, 3, C.j); P.rect(-8, -7, 2, 2, C.jet);      // 尾の噴射口
      P.line(5, 4, 10, 10, 2, C.m); P.disc(12, 12, 2.7, C.m); P.rect(12, 11, 2, 1, C.eye);
      P.poly([[13, 13], [19, 18], [17, 19], [12, 15]], C.b); P.poly([[17, 16.5], [19, 18], [17, 19], [16, 17.5]], C.t);
      wing(P, 0.55, false);
      return;
    }
    // 脚（後ろへたたんで、のばす）
    P.line(-5, 3, -13, 6, 1, C.d); P.line(-13, 6, -20, 5, 1, C.d); P.px(-13, 6, C.j); P.rect(-22, 4, 3, 2, C.j);
    P.line(-3, 4, -11, 8, 1, C.m); P.line(-11, 8, -18, 8, 1, C.m); P.px(-11, 8, C.j);
    wing(P, q.wb, true);
    // 胴・帝国の帯・尾の噴射口
    P.ell(0, 0, 9, 5.5, C.d); P.ell(-0.5, -0.6, 8, 4.6, C.m); P.ell(-2, -2.2, 4.6, 1.8, C.l); P.px(-4, -3, C.h);
    P.rect(-4, -4, 2, 8, C.r); P.px(-3, -1, C.g);
    P.rect(-12, -2, 3, 4, C.j); P.rect(-14, -1, 2, 2, C.jet);
    // 首（S の字）と頭。くちばしは先が黒い
    P.line(6, -2, 9, -7, 2, C.m); P.line(9, -7, 8, -11, 2, C.m); P.line(8, -11, 10, -14, 2, C.l);
    P.disc(11, -15, 2.8, C.m); P.px(10, -16, C.h); P.rect(11, -16, 2, 1, C.eye);
    P.poly([[13, -16], [19, -14], [18, -12], [13, -13]], C.b); P.poly([[17, -14.5], [19, -14], [18, -12], [16.5, -12.5]], C.t);
    wing(P, q.wa, false);
  }
  var B_POSE = { fly0: { wa: 1.15, wb: 1.3 }, fly1: { wa: 0.25, wb: 0.4 }, fly2: { wa: -0.6, wb: -0.45 }, dive: { dive: true } };
  // サイ（右向き。原点は足もと）: q = { l: 脚 4 本の足先 [手前の前・奥の前・手前の後ろ・奥の後ろ]（[横のずれ, 高さ]）, hd: 頭の下がり, horn: ツノの先の前へのずれ, bx: 体の前へのずれ, dy: 体の上下, dizzy: 目を回す }
  function rleg(P, x, y, f, back) {      // 太い脚と、ひづめ
    var C = RC, fx = x + f[0], fy = f[1];
    P.bar(x, y, fx, fy - 2, 6, back ? C.d : C.m); if (!back) P.bar(x - 1, y, fx - 1, fy - 3, 2, C.l);
    P.rect(fx - 4, fy - 3, 8, 3, back ? C.k : C.f); P.rect(fx - 3, fy - 3, 6, 1, back ? C.d : C.l);
  }
  function drawRhino(P, q) {
    var C = RC, by = -18 + (q.dy || 0), bx = q.bx || 0, hd = q.hd || 0, i, tl = q.tail || 0;
    rleg(P, bx + 9, by + 6, q.l[1], true); rleg(P, bx - 13, by + 6, q.l[3], true);      // 奥の脚
    P.line(bx - 19, by - 4, bx - 24, by + 2 + tl, 2, C.d); P.rect(bx - 26, by + 2 + tl, 3, 3, C.r);      // 尾
    // 胴（大きなだ円。背に装甲板の継ぎ目・帝国の帯と紋）
    P.ell(bx - 2, by, 19, 11, C.k); P.ell(bx - 2, by - 0.5, 18, 10, C.m); P.ell(bx - 4, by - 4, 13, 5, C.l); P.ell(bx - 7, by - 7, 6, 2, C.h);
    for (i = 0; i < 3; i++) P.line(bx - 14 + i * 10, by - 9 + (i === 1 ? -1 : 0), bx - 12 + i * 10, by + 4, 1, C.d);
    P.rect(bx - 16, by + 3, 24, 2, C.r); P.rect(bx - 4, by + 2, 3, 3, C.g);
    P.ell(bx - 2, by + 8, 14, 3, C.d);
    rleg(P, bx - 9, by + 7, q.l[2], false); rleg(P, bx + 12, by + 7, q.l[0], false);      // 手前の脚
    // 頭（低く前へ。大きな金のツノ）
    var hx = bx + 18, hy = by - 1 + hd, hn = q.horn || 0;
    P.ell(hx, hy, 9, 7.5, C.k); P.ell(hx, hy - 0.5, 8, 6.5, C.m); P.ell(hx - 2, hy - 3, 4, 2.2, C.l);
    P.ell(hx + 7, hy + 3, 5, 4, C.m); P.ell(hx + 8, hy + 2, 3, 2, C.l);
    P.disc(hx - 4, hy - 7, 2.4, C.d); P.disc(hx - 4, hy - 7, 1.2, C.l);
    P.poly([[hx + 6, hy - 2], [hx + 14 + hn, hy - 18 + Math.max(0, hn)], [hx + 10, hy - 1]], C.gs);
    P.poly([[hx + 6.5, hy - 2.5], [hx + 13 + hn, hy - 16 + Math.max(0, hn)], [hx + 9, hy - 2]], C.g); P.line(hx + 8, hy - 5, hx + 11 + hn * 0.6, hy - 12, 1, C.gl);
    P.poly([[hx + 1, hy - 5], [hx + 4, hy - 11], [hx + 4.5, hy - 5]], C.g);
    if (q.dizzy) { P.rect(hx - 1, hy - 3, 1, 1, C.eye); P.rect(hx + 1, hy - 3, 1, 1, C.eye); P.rect(hx, hy - 2, 1, 1, C.eye); P.rect(hx - 1, hy - 1, 1, 1, C.eye); P.rect(hx + 1, hy - 1, 1, 1, C.eye); }      // ×の目
    else { P.rect(hx - 1, hy - 2, 4, 2, C.eye); P.px(hx, hy - 2, C.eyeL); }
  }
  var R_POSE = {
    walk0: { l: [[2, 0], [-2, 0], [-2, 0], [2, 0]] },
    walk1: { l: [[0, -2], [0, 0], [0, 0], [0, -2]], dy: -1, tail: 1 },
    walk2: { l: [[-2, 0], [2, 0], [2, 0], [-2, 0]] },
    walk3: { l: [[0, 0], [0, -2], [0, -2], [0, 0]], dy: -1, tail: -1 },
    paw: { l: [[5, -6], [-1, 0], [-3, 0], [1, 0]], hd: 3, horn: -2, tail: 2 },
    charge0: { l: [[6, 0], [-4, -3], [-6, -2], [4, 0]], hd: 4, horn: 3, bx: 2, tail: -2 },
    charge1: { l: [[-2, -3], [5, 0], [5, 0], [-4, -2]], hd: 4, horn: 3, bx: 2, dy: -1, tail: -3 },
    dizzy: { l: [[3, 0], [-2, 0], [-4, 0], [2, 0]], hd: 5, dy: 2, dizzy: true }
  };
  function bakeSet(w, h, ox, oy, poses, fn) {
    var out = {}, k, raw, P;
    for (k in poses) { raw = R.mk(w, h); P = R.painter(raw.getContext('2d')); P.ox = ox; P.oy = oy; fn(P, poses[k]); out[k] = R.outline(raw); }
    return out;
  }
  function bake() {
    if (A) return;
    A = { mOx: 20, mOy: 33, bOx: 26, bOy: 24, rOx: 38, rOy: 46 };
    A.monkey = bakeSet(40, 36, A.mOx, A.mOy, M_POSE, drawMonkey);
    A.bird = bakeSet(52, 46, A.bOx, A.bOy, B_POSE, drawBird);
    A.rhino = bakeSet(78, 52, A.rOx, A.rOy, R_POSE, drawRhino);
    var raw = R.mk(26, 24), P = R.painter(raw.getContext('2d'));      // 岩（こけの付いた、園の岩山の石）
    P.ell(13, 13, 10, 8.5, '#5a4e42'); P.ell(12, 12, 9, 7.5, '#8a7a6a'); P.ell(10, 9, 5, 3.5, '#a89884'); P.px(8, 7, '#c8b8a0');
    P.rect(13, 13, 4, 1, '#5a4e42'); P.rect(7, 15, 3, 1, '#6a5c50'); P.rect(14, 5, 3, 2, '#4a9a5c'); P.px(17, 6, '#6ab878');
    A.rock = R.outline(raw);
  }
  function put(g, c, x, y, face, ox, oy) {
    x = Math.round(x); y = Math.round(y);
    if (face < 0) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(c, -ox, -oy); g.restore(); }
    else g.drawImage(c, x - ox, y - oy);
  }
  function whiteOf(c) { return c._w || (c._w = R.tint(c, '#ffffff')); }
  function lit(e, c) { return e.flash > 0 && (e.flash >> 1) % 2 === 0 ? whiteOf(c) : c; }
  function bang(g, x, y) {      // 前ぶれの「！」
    if (!((G.t >> 2) % 2)) return;
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = '#ff3048'; g.fillRect(x - 1, y, 3, 7); g.fillRect(x - 1, y + 9, 3, 3); g.fillStyle = '#ffd0d6'; g.fillRect(x, y + 1, 1, 5);
  }
  function monkeyDraw(g, e, cam) {
    bake();
    var t = e.stT, f = e.st === 'crouch' ? 'crouch' : e.st === 'leap' || e.st === 'hop' ? 'leap' : e.st === 'land' ? 'land' : e.st === 'hurt' ? 'hurt' : ((e.animT >> 4) % 2 ? 'sit1' : 'sit0');
    var sh = e.st === 'crouch' && t > 12 ? ((t >> 1) % 2 ? 1 : -1) : 0;      // 跳ぶ直前は、小きざみに震える
    put(g, lit(e, A.monkey[f]), e.x - cam + sh, e.y, e.face, A.mOx, A.mOy);
    if (e.warn) bang(g, e.x - cam, e.y - 40);
  }
  function birdDraw(g, e, cam) {
    bake();
    var x = e.x - cam, i;
    if (e.st === 'lock') {      // 狙いの赤い点線（急降下で通る道）と、降りきる所の赤い輪
      var dxl = e.tx - e.x, dyl = e.ty - e.y, L = Math.hypot(dxl, dyl) || 1, ux = dxl / L, uy = dyl / L, sEnd = L + 10, s, on = (G.t >> 2) % 2;
      if (uy > 0.05) sEnd = Math.min(sEnd, (GY - 8 - e.y) / uy);
      g.save();
      for (s = 12; s < sEnd; s += 7) { g.globalAlpha = 0.9; g.fillStyle = on ? '#ff3048' : '#ff7a8a'; g.fillRect(Math.round(x + ux * s) - 1, Math.round(e.y + uy * s) - 1, 3, 3); }
      var lx = Math.round(x + ux * sEnd), ly = Math.round(e.y + uy * sEnd);
      g.globalAlpha = 0.65 + 0.35 * on; g.strokeStyle = '#ff3048'; g.lineWidth = 2; g.beginPath(); g.ellipse(lx, ly, 13, 4, 0, 0, PI * 2); g.stroke();
      g.restore();
    }
    var seq = ['fly0', 'fly1', 'fly2', 'fly1'], f = e.st === 'dive' ? 'dive' : seq[(e.animT >> (e.st === 'lock' || e.st === 'rise' ? 1 : 3)) % 4];
    put(g, lit(e, A.bird[f]), x, e.y, e.face, A.bOx, A.bOy);
    if (e.warn) bang(g, x, e.y - 34);
  }
  function rhinoDraw(g, e, cam) {
    bake();
    var t = e.stT, f, x = Math.round(e.x - cam), y = Math.round(e.y), i;
    if (e.st === 'paw') f = (t >> 3) % 2 ? 'paw' : 'walk0';
    else if (e.st === 'charge') f = (t >> 2) % 2 ? 'charge1' : 'charge0';
    else if (e.st === 'skid') f = 'charge0';
    else if (e.st === 'dizzy') f = 'dizzy';
    else f = Math.abs(e.vx) > 0.1 ? 'walk' + ((e.animT >> 3) % 4) : 'walk0';
    put(g, lit(e, A.rhino[f]), x + (e.st === 'paw' && t > 36 ? ((t >> 1) % 2 ? 1 : -1) : 0), y, e.face, A.rOx, A.rOy);
    if (e.st === 'dizzy') {      // 目を回している: 頭の上を星が回る
      for (i = 0; i < 3; i++) {
        var a = G.t * 0.15 + i * PI * 2 / 3, sx = Math.round(x + e.face * 16 + Math.cos(a) * 9), sy = Math.round(y - 32 + Math.sin(a) * 3);
        g.fillStyle = i % 2 ? '#ffe04a' : '#ffffff'; g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3);
      }
    }
    if (e.warn) bang(g, x, y - 48);
  }
  // 岩（主人公の手前に描く）
  function rockDraw(g, s, cam) {
    if (s.t - s.delay < s.warnT) return;
    bake();
    var x = Math.round(s.x - cam), y = Math.round(s.y);
    g.save(); g.globalAlpha = 0.35; g.fillStyle = '#c8b8a0'; g.fillRect(x - 1, y - 40, 2, 18); g.fillRect(x - 7, y - 32, 1, 12); g.fillRect(x + 6, y - 34, 1, 12); g.restore();      // 落ちる速さの筋
    g.drawImage(A.rock, x - 13, y - 22);
  }
  // 音の波（3 本の弧）
  function waveDraw(g, s, cam) {
    var x = Math.round(s.x - cam), d = s.vx > 0 ? 1 : -1, i, k, u, off;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 3; i++) {
      g.globalAlpha = [0.85, 0.55, 0.3][i] * (0.8 + 0.2 * Math.sin(s.t * 0.6 + i)); g.fillStyle = ['#ffffff', '#ffb0c4', '#ff4a7a'][i];
      for (k = 0; k < s.h; k += 2) { u = k / s.h - 0.5; off = Math.round((1 - 4 * u * u) * 5) * d - d * i * 5; g.fillRect(x + off - 1, Math.round(s.y - s.h + k), 2, 2); }
    }
    g.restore();
  }
  // 主人公の後ろに描くもの（55_render.js の renderMid から）: 跳びかかりの落ちる所の赤い輪・岩の影
  function drawMid(g, cam) {
    var b = G.boss, i, s, x, u;
    if (b && !b.dead && b.ring != null) {
      x = Math.round(b.ring - cam); var rr = 30 + Math.sin(G.t * 0.3) * 2, on = (G.t >> 2) % 2, sh = clamp((GY - b.y) / 120, 0, 1);      // 高く跳んでいるほど、影は小さく薄い
      g.save(); g.globalAlpha = 0.45 - 0.2 * sh; g.fillStyle = '#1c1630'; g.beginPath(); g.ellipse(x, GY - 1, 24 - 10 * sh, 4, 0, 0, PI * 2); g.fill();
      g.globalAlpha = 0.75 + 0.25 * on; g.strokeStyle = on ? '#ff3048' : '#ff8a9a'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, GY - 1, rr, 6, 0, 0, PI * 2); g.stroke();
      g.globalAlpha = 0.5; g.lineWidth = 1; g.beginPath(); g.ellipse(x, GY - 1, rr * 0.6, 3.5, 0, 0, PI * 2); g.stroke(); g.restore();
    }
    for (i = 0; i < G.shots.length; i++) {
      s = G.shots[i]; if (s.type !== 'rock' || s.t < s.delay) continue;
      u = Math.min(1, (s.t - s.delay) / (s.warnT + 26)); x = Math.round(s.x - cam);
      g.save(); g.globalAlpha = 0.2 + 0.45 * u; g.fillStyle = '#1c1630'; g.beginPath(); g.ellipse(x, GY - 1, 5 + 11 * u, 1.5 + 2 * u, 0, 0, PI * 2); g.fill();
      if (s.t - s.delay < s.warnT && (s.t >> 2) % 2) { g.globalAlpha = 0.85; g.fillStyle = '#ff3048'; g.fillRect(x - 9 - Math.round(5 * u), GY - 2, 3, 2); g.fillRect(x + 7 + Math.round(5 * u), GY - 2, 3, 2); }
      g.restore();
    }
  }

  function init(e) {
    if (e.type === 'monkey') monkeyInit(e); else if (e.type === 'bird') birdInit(e); else if (e.type === 'rhino') rhinoInit(e);
    return true;
  }
  R.ZooBeast = { init: init, behemoth: behemoth, drawMid: drawMid, bake: bake, art: function () { bake(); return A; }, M_POSE: M_POSE, B_POSE: B_POSE, R_POSE: R_POSE };
})();
