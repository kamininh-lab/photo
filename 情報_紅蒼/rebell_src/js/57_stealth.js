// 潜入（ステルス）のしくみ。第3章 第1話「名瀬」（2026-12-02 の要望「ステージ１は、…ステルスアクションゲームとして作りこんで」）。
//   見張りに見つからずに港町を抜けるステージ。S.stealth = true のステージだけで動く（40_stage.js の naze）。しくみの中身は私の解釈:
//   ・見張りの機兵（robot）: 決まった区間（e.pat = [x0, x1]。40_stage.js の enemies の 4・5 番目）を巡回し、端で立ち止まって振り返る。
//       前に扇形の視界（木箱にさえぎられる）。見えると気づきの量（e.sus）がたまり、35 で「？」（立ち止まって見る・見えたところを調べに来る）、100 で「！」= 警報
//   ・見回りのドローン（drone）: 区間を行き来しながら、下へサーチライトを振る。光に入ると、すぐに気づかれる
//   ・監視カメラ（S.cams = [x, y, 向き]）: 柱や屋根から、視界を上下に振る。こわせない
//   ・しゃがむ（↓ を押したまま）: ゆっくり歩き、気づかれにくくなる。体が低くなるので、木箱のかげなら視線が通らない。
//       物陰（S.hides = [x0, x1]。網の台・市場の台の下・店の奥・ガジュマルの根もと）でしゃがむと、姿が消える（すぐ前まで来られると見つかる）
//   ・足音: しゃがまずに見張りのすぐ近くを走ると、振り向かれる
//   ・気づかれる前に攻撃すると、一撃で倒せる（SILENT TAKEDOWN）。気づかれかけた相手（e.sus が 60 以上）を攻撃すると、警報になる
//   ・警報（ALERT）: 見張りとドローンが戦いの動きになり（50_game.js の updRobot / updDrone）、画面の外から増援が来る。曲も変わる。
//       だれにも見られずにいると、残り時間が減って警戒（CAUTION。見張りが少し速く、視界が少し長い）→ ふつうに戻る。増援は引きあげる
//   ・クリアの評価: MAX COMBO の代わりに、見つかった回数（ALERT）で数える（50_game.js の stageGrade）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, GY = R.GY, PI = Math.PI;
  var VIEW = 118, VIEW_C = 150, HALF = 0.42, ALERT_T = 420, CAUTION_T = 360, CAM_LEN = 128, CAM_HALF = 0.21;
  var X = null;      // 50_game.js の部品（R.GX）
  //   2026-12-03（外伝の作りこみ）: S.stealthTo = 潜入の区間の終わりの x。そこを越えるか、R.Stealth.finish() を呼ぶと、G.sth.done = true になって、
  //     あとはふつうの戦いのステージとして進む（外伝「黒き騎士の離反」の前半 = 城の中）。S.stealthMsg = 始まりの案内の 1 行目、S.stealthBgm = 潜入のあいだの曲
  function on() { X = X || R.GX; return !!(G.S && G.S.stealth && G.sth && !G.sth.done && G.state === 'play' && G.pl && X); }
  function inHide(x) { var H = G.S.hides || []; for (var i = 0; i < H.length; i++) if (x >= H[i][0] && x <= H[i][1]) return true; return false; }
  function solidAt(x, y) {      // 視線をさえぎるもの: 木箱（blockRects）と、地面
    var B = G.S.blockRects || [], i, b;
    for (i = 0; i < B.length; i++) { b = B[i]; if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return true; }
    return y > GY + 1 && X && X.groundAt(x);
  }
  function blocked(x0, y0, x1, y1) {
    var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 5), k;
    for (k = 1; k < n; k++) if (solidAt(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n)) return true;
    return false;
  }
  function targets(p) { return p.sneak ? [[p.x, p.y - 13], [p.x, p.y - 5]] : [[p.x, p.y - 36], [p.x, p.y - 16]]; }      // 頭と体（しゃがむと低くなる）
  function inCone(ex, ey, ang, len, half, tx, ty) {
    var dx = tx - ex, dy = ty - ey, d = Math.sqrt(dx * dx + dy * dy);
    if (d > len) return false; if (d < 1) return true;
    var a = Math.atan2(dy, dx) - ang; while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI;
    return Math.abs(a) <= half;
  }
  function sees(ex, ey, ang, len, half) {      // 自機が見えるか。見えたときは距離、見えないときは -1
    var p = G.pl, T = targets(p), i, d;
    for (i = 0; i < T.length; i++) {
      if (!inCone(ex, ey, ang, len, half, T[i][0], T[i][1]) || blocked(ex, ey, T[i][0], T[i][1])) continue;
      d = Math.sqrt(Math.pow(T[i][0] - ex, 2) + Math.pow(T[i][1] - ey, 2));
      if (p.hidden && d > 20) return -1;      // 物陰にしゃがんでいる
      return d;
    }
    return -1;
  }
  function robotEye(e) { return [e.x + e.face * 6, e.y - 40, e.face > 0 ? 0.14 : PI - 0.14]; }
  function camAng(c) { var a = 0.62 + 0.42 * Math.sin(c.t * 0.017); return c.dir > 0 ? a : PI - a; }
  function mark(e, str, col) { if (X) X.text(e.x, e.y - (e.h || 20) - 12, str, col, true); }
  function setup(e) {
    if (e.sus != null) return;
    e.sus = 0; e.wait = 0; e.lastX = e.x; e.seenT = 0;
    if (!e.pat) e.pat = e.type === 'drone' ? [e.homeX - 80, e.homeX + 80] : [e.x - 60, e.x + 60];
    e.dir = 1;
  }

  // 警報を鳴らす。e = 気づいた見張り（カメラ・センサーのときは null）
  function alarm(e, msg) {
    var s = G.sth; if (!s) return;
    if (e) { if ((e.sus || 0) < 100 || s.alert !== 2) mark(e, '！', '#ff3048'); e.sus = 100; }
    if (s.alert === 2) { s.alertT = ALERT_T; return; }
    s.alert = 2; s.alertT = ALERT_T; s.reT = 100; s.reN = 0;
    if (G.stg) G.stg.found = (G.stg.found || 0) + 1;
    X.toast((msg || '見つかった！') + ' ― 警報', '#ff4a5e'); R.snd('deny'); R.snd('switch'); X.shake(5); G.flash = Math.max(G.flash || 0, 0.25);
    R.bgm('boss');
    G.enemies.forEach(function (o) { if (!o.dead && (o.type === 'robot' || o.type === 'drone') && Math.abs(o.x - G.pl.x) < 320) o.sus = 100; });      // 近くの見張りも、いっせいに気づく
  }
  // 増援: 画面の外（地面のある側）から、機兵が駆けつける。1 回の警報で 3 体まで（倒しきるか、隠れれば、警報は終わる）
  function reinforce() {
    var n = 0, cam = G.cam.x, p = G.pl, i, sides = Math.random() < 0.5 ? [1, -1] : [-1, 1];
    G.enemies.forEach(function (o) { if (!o.dead && o.reinf) n++; });
    if (n >= 3 || (G.sth.reN || 0) >= 3) return;
    for (i = 0; i < 2; i++) {
      var side = sides[i], x = side > 0 ? cam + R.W + 24 : cam - 24;
      if (x < 20 || x > G.S.len - 20 || !X.groundAt(x) || Math.abs(x - p.x) < 120) continue;
      var e = X.spawn('robot', x); G.sth.reN = (G.sth.reN || 0) + 1; e.reinf = true; e.sus = 100; e.face = -side; G.enemies.push(e);
      X.text(clampX(x), GY - 70, '増援！', '#ff4a5e', true); R.snd('enemy_shot');
      return;
    }
  }
  function clampX(x) { return Math.max(G.cam.x + 30, Math.min(G.cam.x + R.W - 30, x)); }

  R.Stealth = {
    // ステージの始まり（50_game.js の startStage から。チェックポイントからの再開でも呼ぶ）
    start: function (S) {
      G.sth = { alert: 0, alertT: 0, cauT: 0, reT: 0, t: 0, takedowns: 0, cams: (S.cams || []).map(function (c, i) { return { x: c[0], y: c[1], dir: c[2], t: i * 97, sus: 0 }; }) };
      if (G.stg && G.stg.found == null) G.stg.found = 0;
      if (G.pl) { G.pl.sneak = false; G.pl.hidden = false; }
      if (S.stealthTo && G.pl && G.pl.x > S.stealthTo) G.sth.done = true;      // 区間より先のチェックポイントから再開した
    },
    // 潜入の区間を終える（区間の終わりを越えた・途中の会話で城じゅうに知られた）
    finish: function () {
      var s = G.sth; if (!s || s.done) return;
      s.done = true; s.alert = 0; s.alertT = 0; s.cauT = 0;
      if (G.pl) { G.pl.sneak = false; G.pl.hidden = false; }
    },
    active: function () { return !!(G.S && G.S.stealth && G.sth && !G.sth.done); },
    // しゃがみ（50_game.js の updPlayer から）。返す値 = 歩く速さの倍率
    sneak: function (p, I) {
      if (G.sth && G.sth.done) { p.sneak = false; p.hidden = false; return 1; }
      var s = !!(p.ground && p.st === 'free' && I.down.down && !I.down.jump && !I.down.up);
      p.sneak = s; p.hidden = s && inHide(p.x);
      if (p.hidden && !p.wasHidden) R.snd('select');
      p.wasHidden = p.hidden;
      return s ? 0.42 : 1;
    },
    // 見張りの機兵: 警報の前は、ここで巡回・見回り・調べる動きを決める（true を返す）。警報中・気づいたあとは false（ふつうの戦いの動き）
    robot: function (e) {
      if (!on() || e.reinf) return false;
      var s = G.sth, p = G.pl; setup(e);
      if (s.alert === 2 || e.sus >= 100) return false;
      var spd = s.alert === 1 ? 0.62 : 0.42, len = s.alert === 1 ? VIEW_C : VIEW, E = robotEye(e), d = sees(E[0], E[1], E[2], len, HALF);
      var dx = p.x - e.x, adx = Math.abs(dx), near = Math.abs(p.y - e.y) < 30;
      if (adx < 14 && near && !p.hidden) d = 1;      // ぶつかった
      if (d >= 0) {
        var rate = (d < 50 ? 2.6 : 2.6 - (d - 50) / (len - 50) * 1.6) * (p.sneak ? 0.6 : 1) * (s.alert === 1 ? 1.4 : 1) * R.Ease.k();
        e.sus = Math.min(100, e.sus + rate); e.lastX = p.x; e.seenT = 0;
      } else {
        var noisy = !p.sneak && p.ground && Math.abs(p.vx) > 0.9 && adx < 56 && near;      // 走る足音
        if (noisy) { e.sus = Math.min(99, e.sus + 1.4 * R.Ease.k()); e.lastX = p.x; if (e.sus > 24) e.face = dx > 0 ? 1 : -1; }
        else e.sus = Math.max(0, e.sus - 0.35);
        e.seenT++;
      }
      if (e.sus >= 35 && !e.q) { e.q = true; mark(e, '？', '#ffd36a'); R.snd('select'); }
      if (e.sus < 12) e.q = false;
      if (e.sus >= 100) { alarm(e, '見つかった！'); return false; }
      if (e.sus >= 35) {      // 気になる: 立ち止まって、その方を見る。しばらく見えなければ、見えたところまで調べに来る
        if (d >= 0) { e.face = e.lastX > e.x ? 1 : -1; e.vx = 0; }
        else if (Math.abs(e.lastX - e.x) > 10 && e.seenT > 40) { e.face = e.lastX > e.x ? 1 : -1; e.vx = X.groundAt(e.x + e.face * 14) ? e.face * spd : 0; }
        else e.vx = 0;
        e.wait = 0;
      } else if (e.wait > 0) {      // 区間の端: 立ち止まって、振り返る
        e.wait--; e.vx = 0; if (e.wait === 50) e.face = -e.face;
      } else {
        var goal = e.face > 0 ? e.pat[1] : e.pat[0];
        if ((e.face > 0 ? e.x >= goal : e.x <= goal) || e.hitWall || !X.groundAt(e.x + e.face * 14)) { e.wait = 100; e.vx = 0; }
        else e.vx = e.face * spd;
      }
      e.st = Math.abs(e.vx) > 0.05 ? 'walk' : 'idle';
      return true;
    },
    // 見回りのドローン: 区間を行き来して、サーチライトを振る（true = ここで動かした）
    drone: function (e) {
      if (!on() || e.reinf) return false;
      var s = G.sth, p = G.pl; setup(e);
      if (s.alert === 2 || e.sus >= 100) return false;
      e.animT++; e.stT++;
      e.x += e.dir * (s.alert === 1 ? 0.55 : 0.38); if (e.x > e.pat[1]) e.dir = -1; if (e.x < e.pat[0]) e.dir = 1; e.face = e.dir;
      e.vx = 0; e.y = e.baseY + Math.sin(e.animT * 0.05) * 6;
      e.beamX = e.x + Math.sin(e.animT * 0.024) * 34;
      var hit = false, T = targets(p), i;
      if (!p.hidden) for (i = 0; i < T.length; i++) {
        var u = (T[i][1] - (e.y + 6)) / (GY - e.y - 6); if (u < 0) continue;
        var cx = e.x + (e.beamX - e.x) * u, hw = 3 + 17 * u;
        if (Math.abs(T[i][0] - cx) < hw + 3) hit = true;
      }
      if (hit) { e.sus = Math.min(100, e.sus + 3.4 * (p.sneak ? 0.7 : 1) * R.Ease.k()); e.lastX = p.x; } else e.sus = Math.max(0, e.sus - 0.5);
      if (e.sus >= 35 && !e.q) { e.q = true; mark(e, '？', '#ffd36a'); R.snd('select'); }
      if (e.sus < 12) e.q = false;
      if (e.sus >= 100) { alarm(e, 'サーチライトに見つかった！'); return false; }
      return true;
    },
    // 攻撃が当たったとき（50_game.js の damageEnemy から）。true = 気づかれる前の一撃（一撃で倒す）
    onHit: function (e, opt) {
      if (!on() || opt.env || (e.type !== 'robot' && e.type !== 'drone') || e.reinf) return false;
      var s = G.sth;
      if (s.alert === 2) return false;
      if ((e.sus || 0) >= 60) { alarm(e, '攻撃に気づかれた！'); return false; }
      s.takedowns++; mark(e, 'SILENT TAKEDOWN', '#7af3ff');
      if (X.styleAdd) X.styleAdd(30, 'TAKEDOWN');
      return true;
    },
    // 体当たりのダメージを受けない相手か（気づいていない見張り。50_game.js の updTouch から）
    calm: function (e) { return on() && e.type === 'robot' && !e.reinf && G.sth.alert !== 2 && (e.sus || 0) < 100; },
    alarm: function (msg) { if (on()) alarm(null, msg); },
    // 毎フレーム（50_game.js の frame から）: 監視カメラ・警報の残り時間・増援
    update: function (GX) {
      X = GX;
      if (G.sth && !G.sth.done && G.S && G.S.stealthTo && G.pl && G.state === 'play' && G.pl.x > G.S.stealthTo) R.Stealth.finish();
      if (!on()) return;
      var s = G.sth, p = G.pl; s.t++;
      s.cams.forEach(function (c) {
        c.t++;
        if (s.alert === 2) return;
        if (sees(c.x, c.y, camAng(c), CAM_LEN, CAM_HALF) >= 0) c.sus += 2.8 * R.Ease.k(); else c.sus = Math.max(0, c.sus - 0.6);
        if (c.sus >= 35 && !c.q) { c.q = true; X.text(c.x, c.y - 8, '？', '#ffd36a', true); R.snd('select'); }
        if (c.sus < 12) c.q = false;
        if (c.sus >= 100) { c.sus = 0; c.q = false; alarm(null, '監視カメラに見つかった！'); }
      });
      if (s.alert === 2) {
        var seen = false;
        G.enemies.forEach(function (o) {
          if (o.dead || (o.type !== 'robot' && o.type !== 'drone') || p.hidden) return;
          if (Math.abs(o.x - p.x) < 200 && Math.abs(o.y - p.y) < 130 && (o.type === 'drone' || !blocked(o.x, o.y - 40, p.x, p.y - 20))) seen = true;
        });
        if (!p.hidden) s.cams.forEach(function (c) { if (sees(c.x, c.y, camAng(c), CAM_LEN, CAM_HALF) >= 0) seen = true; });
        if (seen) s.alertT = Math.max(s.alertT, 240); else s.alertT--;
        if (--s.reT <= 0) { s.reT = 260; reinforce(); }
        if (s.alertT <= 0) {      // 見失った → 警戒へ
          s.alert = 1; s.cauT = CAUTION_T;
          X.toast('警戒 ― まだ、あたりを探している……', '#ffd36a'); R.bgm(G.S.stealthBgm || G.S.bgm);
          G.enemies.forEach(function (o) {
            if (o.dead) return;
            if (o.reinf) { o.dead = true; X.burst(o.x, o.y - 20, 8, ['#c8ccd6', '#ffffff'], 1.6, 18); return; }      // 増援は引きあげる
            if (o.type === 'robot' || o.type === 'drone') { o.sus = 40; o.q = true; o.lastX = o.x; o.seenT = 99; }
          });
        }
      } else if (s.alert === 1 && --s.cauT <= 0) { s.alert = 0; X.toast('警戒が解けた', '#7af3ff'); }
    },
    // 視界・サーチライト・カメラ・物陰（55_render.js の renderMid から。480x270 の画面。translate(0, oy) 済み）
    drawWorld: function (fg) {
      if (!G.S || !G.S.stealth || !G.sth || G.sth.done || !X) return;
      var s = G.sth, cam = R.viewCam, i, e;
      (G.S.hides || []).forEach(function (h) {      // 物陰: 地面の近くが、うす暗い
        var x = h[0] - cam, w = h[1] - h[0]; if (x > R.W || x + w < 0) return;
        fg.fillStyle = 'rgba(8,16,48,.30)'; fg.fillRect(x, GY - 24, w, 24); fg.fillStyle = 'rgba(8,16,48,.16)'; fg.fillRect(x + 3, GY - 30, w - 6, 6);
        if (G.pl && G.pl.x > h[0] - 30 && G.pl.x < h[1] + 30 && !G.pl.hidden && (G.t >> 4) % 2) { fg.fillStyle = 'rgba(122,243,255,.9)'; fg.fillRect(x + w / 2 - 3, GY - 40, 7, 2); fg.fillRect(x + w / 2 - 1, GY - 44, 3, 6); }      // 「↓ で隠れる」の小さな矢印
      });
      function cone(ex, ey, ang, len, half, col, edge) {      // 視界の扇形（木箱と地面で切れる）
        var N = 12, k, pts = [[ex, ey]];
        for (k = 0; k <= N; k++) {
          var a = ang - half + 2 * half * k / N, r = 0, ca = Math.cos(a), sa = Math.sin(a);
          while (r < len && !solidAt(ex + ca * r, ey + sa * r)) r += 4;
          pts.push([ex + ca * Math.min(r, len), ey + sa * Math.min(r, len)]);
        }
        fg.beginPath(); fg.moveTo(pts[0][0] - cam, pts[0][1]); for (k = 1; k < pts.length; k++) fg.lineTo(pts[k][0] - cam, pts[k][1]); fg.closePath();
        fg.fillStyle = col; fg.fill(); fg.strokeStyle = edge; fg.lineWidth = 1; fg.stroke();
      }
      function colOf(sus) { return sus >= 35 ? ['rgba(255,150,60,.30)', 'rgba(255,170,80,.75)'] : ['rgba(255,240,130,.18)', 'rgba(255,240,150,.55)']; }
      for (i = 0; i < G.enemies.length; i++) {
        e = G.enemies[i];
        if (e.dead || e.reinf || e.sus == null || e.sus >= 100 || s.alert === 2 || e.x < cam - 160 || e.x > cam + R.W + 160) continue;
        var c = colOf(e.sus);
        if (e.type === 'robot' && e.st !== 'hurt') { var E = robotEye(e); cone(E[0], E[1], E[2], s.alert === 1 ? VIEW_C : VIEW, HALF, c[0], c[1]); }
        else if (e.type === 'drone' && e.beamX != null) {
          var bx = e.beamX - cam, x0 = e.x - cam;
          fg.beginPath(); fg.moveTo(x0 - 2, e.y + 6); fg.lineTo(x0 + 2, e.y + 6); fg.lineTo(bx + 20, GY); fg.lineTo(bx - 20, GY); fg.closePath();
          fg.fillStyle = e.sus >= 35 ? 'rgba(255,170,90,.30)' : 'rgba(230,250,255,.22)'; fg.fill();
          fg.fillStyle = e.sus >= 35 ? 'rgba(255,190,110,.5)' : 'rgba(240,252,255,.45)'; fg.beginPath(); fg.ellipse(bx, GY - 1, 20, 3, 0, 0, PI * 2); fg.fill();
        }
      }
      s.cams.forEach(function (c2) {      // 監視カメラ（本体と、視界）
        var x = c2.x - cam; if (x < -150 || x > R.W + 150) return;
        if (s.alert !== 2) { var cc = colOf(c2.sus); cone(c2.x, c2.y, camAng(c2), CAM_LEN, CAM_HALF, cc[0], cc[1]); }
        fg.fillStyle = '#3a3e4c'; fg.fillRect(x - 1, c2.y - 8, 3, 6); fg.fillRect(x - 5, c2.y - 3, 10, 6);
        fg.fillStyle = '#c8ccd6'; fg.fillRect(x - 5, c2.y - 3, 10, 1);
        fg.fillStyle = s.alert === 2 || (G.t >> 4) % 2 ? '#ff3048' : '#7a1020'; fg.fillRect(x + c2.dir * 4 - 1, c2.y - 1, 2, 2);
      });
    },
    // 画面の上の表示（90_main.js から。1920x1080 の座標）
    drawHud: function (g) {
      if (!G.S || !G.S.stealth || !G.sth || G.sth.done || !(G.state === 'play' || G.state === 'pause')) return;
      var s = G.sth, U = R.UI, T = U.T, t = G.t, p = G.pl;
      if (s.alert === 2) {
        var a = 0.16 + 0.08 * Math.sin(t * 0.25);
        g.fillStyle = 'rgba(255,30,60,' + a + ')'; g.fillRect(0, 0, 1920, 22); g.fillRect(0, 1058, 1920, 22); g.fillRect(0, 22, 22, 1036); g.fillRect(1898, 22, 22, 1036);
        T(g, 'ALERT', 960, 350, 60, (t >> 3) % 2 ? '#ff3048' : '#ffffff', 'center', U.font, '#1a0008', 8);      // 上の HUD（y 230 まで）と、知らせの文字（y 286）の下
        g.fillStyle = 'rgba(20,0,8,.7)'; g.fillRect(780, 366, 360, 12); g.fillStyle = '#ff3048'; g.fillRect(782, 368, 356 * Math.max(0, s.alertT) / ALERT_T, 8);
      } else if (s.alert === 1) {
        T(g, 'CAUTION', 960, 350, 50, '#ffd36a', 'center', U.font, '#1a1000', 7);
        g.fillStyle = 'rgba(20,14,0,.7)'; g.fillRect(780, 366, 360, 12); g.fillStyle = '#ffd36a'; g.fillRect(782, 368, 356 * Math.max(0, s.cauT) / CAUTION_T, 8);
      }
      if (p && p.hidden) T(g, '物陰に隠れている', 960, 990, 36, '#7af3ff', 'center', U.font, '#06102a', 6);
      else if (p && p.sneak) T(g, 'しゃがみ', 960, 990, 32, '#c8d8ff', 'center', U.font, '#06102a', 5);
      var it = s.t - 170;      // 始まりの案内: ステージ名の札（60_hud.js。190 コマ）が消えるころから、画面の下（海の上）に。警報・警戒の間は出さない
      if (it > 0 && it < 720 && G.state === 'play' && !s.alert) {
        var al = Math.min(1, it / 20, (720 - it) / 40), py = 796, cx = 1180;      // 地面（y 780 ごろ）より下、左下のキャラ切り替えの札（x 630 まで）より右
        g.globalAlpha = al;
        if (R.input.touchOn) {      // 指のとき: 左下の十字と、右下のボタンの間に収める（2026-12-22）
          U.box(g, 464, 742, 812, 208, '#7af3ff', { fill: 'rgba(10,6,30,.84)' });
          [G.S.stealthMsg || '潜入任務 ― 見張りに見つからずに、港町を抜けろ', '↓ を押したまま ： しゃがんで、そっと歩く', '物陰でしゃがむと、姿が消える', '気づかれる前に攻撃 ： 一撃で倒す', '黄色い視界・サーチライト・監視カメラに注意'].forEach(function (q, n) {
            T(g, q, 870, 782 + n * 38, U.fit(g, q, 770, n ? 28 : 34, 24), n ? n > 2 ? '#d8d0ff' : '#ffffff' : '#ffd36a', 'center', U.font, '#120a30', 5);
          });
        } else {
          U.box(g, cx - 490, py, 980, 190, '#7af3ff', { fill: 'rgba(10,6,30,.84)' });
          T(g, G.S.stealthMsg || '潜入任務 ― 見張りに見つからずに、港町を抜けろ', cx, py + 52, 38, '#ffd36a', 'center', U.font, '#120a30', 6);
          T(g, '↓ を押したまま ： しゃがんで、そっと歩く（物陰では姿が消える）', cx, py + 96, 28, '#ffffff', 'center', U.font, '#120a30', 5);
          T(g, '気づかれる前に攻撃 ： 一撃で倒す', cx, py + 134, 28, '#d8d0ff', 'center', U.font, '#120a30', 5);      // 1 行では枠からはみ出すので、2 行に
          T(g, '黄色い視界・サーチライト・監視カメラに注意', cx, py + 170, 28, '#d8d0ff', 'center', U.font, '#120a30', 5);
        }
        g.globalAlpha = 1;
      }
    }
  };
})();
