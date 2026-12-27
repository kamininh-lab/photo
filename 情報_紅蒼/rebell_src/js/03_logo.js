// 題字『REBELL ― 紅蒼交錯』と、読みこみ中の画面。
//   絵は 02_logo_art.js（tools/make_logo.py が、ポスターの題字の形から描く）。光・軌跡・字・星・副題の層に分かれていて、ここで重ねる。
//   この番号に置くのは、23 MB のページが届くあいだも、はじめに題字を見せるため（あとのファイルを待たずに働く）。
//   R.Logo.ready()          … 絵が読めているか（dev.html には絵を入れないので、いつも false。そのときは 60_hud.js の、字だけの題字）
//   R.Logo.art(w)           … 層を 1 枚に重ねた絵（幅 w 画素）。同じ幅なら使い回す
//   R.Logo.draw(g, cx, y, s) … 計器・章の終わり: 小さくても読めるように、線を太らせた版。置き方は、前の字だけの題字と同じ（cx = まん中、y = REBELL の下の線）
//   R.Logo.show(g, x, y, w, c) … 題の画面: 打ち出しの c コマ目。1 字ずつ → 刃が断って軌跡が走る → 紅・蒼・交・錯。終わりは R.Logo.LEN
//   R.Logo.put(el, w)       … HTML の画面（読みこみ中・パスワード）に、題字を入れる
(function () {
  'use strict';
  var R = window.REBELL, A = window.REBELL_LOGO, IM = {}, left = 0, wait = [], arts = {}, buf = {};
  var LAYERS = ['glow', 'arcs', 'word', 'big', 'star', 'sub'];
  // 打ち出しの時刻（コマ）。題の曲は 1 拍 = 37.5 コマなので、R・軌跡・紅 が、拍の上に来る
  var HIT = [0, 9, 16, 23, 30, 36], CUT = 38, SUB = [56, 66, 75, 85];
  function ready() { return !!A && left === 0; }
  function then(fn) { if (!A) return; if (left === 0) fn(); else wait.push(fn); }
  if (A) {
    LAYERS.concat('small').forEach(function (k) {
      var im = new Image(); left++; IM[k] = im;
      im.onload = im.onerror = function () { if (--left === 0) wait.splice(0).forEach(function (f) { f(); }); };
      im.src = A[k][4];
    });
    try {      // 題のメニューと、起動のロゴの字体（絵といっしょに入れてある。届くまでは、端末の字体）
      [['REBELL Mincho', A.font], ['REBELL Sans', A.sans]].forEach(function (f) { new FontFace(f[0], 'url(' + f[1] + ')', { weight: '600' }).load().then(function (q) { document.fonts.add(q); }, function () { }); });
    } catch (e) { }
  }
  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function sheet(key, w, h) {      // 使い回す、裏の画面
    var c = buf[key]; if (!c || c.width !== w || c.height !== h) c = buf[key] = R.mk(w, h);
    var q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); return q;
  }
  function lay(g, k) { var b = A[k]; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(IM[k], b[0], b[1], b[2], b[3]); }
  function art(w) {
    w = Math.round(w); var c = arts[w]; if (c || !ready()) return c || null;
    var n = Object.keys(arts); if (n.length > 4) delete arts[n[0]];      // 窓の大きさを変えるたびに、ためこまない
    c = arts[w] = R.mk(w, Math.round(w * A.h / A.w)); var g = c.getContext('2d'); g.scale(w / A.w, w / A.w); LAYERS.forEach(function (k) { lay(g, k); }); return c;
  }
  function scaleOf(g) { return g.getTransform ? g.getTransform().a || 1 : 1; }
  function draw(g, cx, y, s) {
    if (!ready()) return false;
    var w = 418 * s, h = w * A.h / A.w; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    var b = A.small, k = w / A.w; g.drawImage(IM.small, cx - w / 2 + b[0] * k, y - h * 0.625 + b[1] * k, b[2] * k, b[3] * k); return true;
  }
  // 軌跡の線を、点の列に（筆で引くように、はしから現すため）
  var lines = null;
  function line(d) {
    var v = d.replace(/[MC]/g, ' ').trim().split(/\s+/).map(Number), p = [[v[0], v[1]]], i, k, L = [0];
    for (i = 2; i + 5 < v.length; i += 6) {
      var a = p[p.length - 1];
      for (k = 1; k <= 24; k++) { var t = k / 24, u = 1 - t; p.push([u * u * u * a[0] + 3 * u * u * t * v[i] + 3 * u * t * t * v[i + 2] + t * t * t * v[i + 4], u * u * u * a[1] + 3 * u * u * t * v[i + 1] + 3 * u * t * t * v[i + 3] + t * t * t * v[i + 5]]); }
    }
    for (i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    return { p: p, L: L, all: L[L.length - 1] };
  }
  function sweep(q, l, k) {      // 全体の k まで、太い筆で塗る。返すのは、筆の先の場所
    var to = l.all * k, i, tip = l.p[0]; q.beginPath(); q.moveTo(l.p[0][0], l.p[0][1]);
    for (i = 1; i < l.p.length && l.L[i - 1] < to; i++) { var u = Math.min(1, (to - l.L[i - 1]) / (l.L[i] - l.L[i - 1])); tip = [l.p[i - 1][0] + (l.p[i][0] - l.p[i - 1][0]) * u, l.p[i - 1][1] + (l.p[i][1] - l.p[i - 1][1]) * u]; q.lineTo(tip[0], tip[1]); }
    q.stroke(); return tip;
  }
  function arcs(g, k, sc) {
    lines = lines || [line(A.red), line(A.blue)];
    var W = Math.ceil(A.w * sc), H = Math.ceil(A.h * sc), q = sheet('arcs', W, H), e = 1 - Math.pow(1 - k, 2.4), tips;
    q.scale(sc, sc); q.lineWidth = 96; q.lineCap = 'butt'; q.lineJoin = 'round'; q.strokeStyle = '#fff'; tips = lines.map(function (l) { return sweep(q, l, e); });
    q.globalCompositeOperation = 'source-in'; lay(q, 'arcs');
    g.drawImage(buf.arcs, 0, 0, W / sc, H / sc);
    if (k < 1) tips.forEach(function (p, i) { spark(g, p[0], p[1], 26, i ? '40,190,255' : '255,50,80', 1 - k * k); });      // 筆の先の光
  }
  function spark(g, x, y, r, c, a) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; var d = g.createRadialGradient(x, y, 0, x, y, r);
    [[0, 1], [0.07, 0.8], [0.18, 0.42], [0.36, 0.16], [0.62, 0.04], [1, 0]].forEach(function (q) { d.addColorStop(q[0], 'rgba(' + (q[0] ? c : '255,255,255') + ',' + q[1] + ')'); }); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  }
  // i 番目の字の形に切る（EBELL は、字のかたむきに合わせた、ななめの切れ目で分ける）
  function clip(g, i) {
    var a = A.cuts[i - 1], b = A.cuts[i], y0 = -40, y1 = A.h, s = A.slant;
    g.beginPath(); g.moveTo(a + (y0 - A.base) * s, y0); g.lineTo(b + (y0 - A.base) * s, y0); g.lineTo(b + (y1 - A.base) * s, y1); g.lineTo(a + (y1 - A.base) * s, y1); g.closePath(); g.clip();
  }
  function slam(g, u, cx, cy, big, sc, paint) {      // u = 当たるまでの残り（負）と、当たってから。大きい所から打ちこんで、白く光って、さめる
    var s = u < 0 ? 1 + big * Math.pow(-u / 7, 1.6) : 1 - 0.03 * Math.sin(Math.min(1, u / 9) * Math.PI), a = u < 0 ? 1 + u / 7.5 : 1, f = u < 0 ? 0 : 1 - u / 16;
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy); paint(g);
    if (f > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= f * f; paint(g); if (f > 0.55) paint(g); }
    g.restore();
  }
  function show(g, x, y, w, c) {
    if (!ready()) return false;
    var k = w / A.w, sc = k * scaleOf(g), i, u;
    if (c === undefined || c >= LEN) { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(art(w * scaleOf(g)), x, y, w, w * A.h / A.w); g.restore(); return true; }
    if (c < -7) return true;
    g.save(); g.translate(x, y); g.scale(k, k);
    g.save(); g.globalAlpha *= ease((c - 4) / 40); lay(g, 'glow'); g.restore();
    if (c >= CUT) arcs(g, Math.min(1, (c - CUT) / 30), sc);
    for (i = 1; i < 6; i++) { u = c - HIT[i]; if (u > -7) slam(g, u, (A.cuts[i - 1] + A.cuts[i]) / 2 + 14, 118, 0.55, sc, function (q) { q.save(); clip(q, i); lay(q, 'word'); q.restore(); }); }
    slam(g, c, 96, 140, 0.8, sc, function (q) { lay(q, 'big'); });
    if (c >= CUT - 3) {      // 刃が 2 つめの E を断ち、交わる所が光る
      u = c - CUT; var px = A.cross[0], py = A.cross[1], e = ease((u + 3) / 5), f = Math.max(0, 1 - Math.max(0, u) / 26);
      g.save(); g.globalAlpha *= e; g.translate(px, py); g.scale(1 + f * f * 0.7, 1 + f * f * 0.7); g.translate(-px, -py); lay(g, 'star'); g.restore();
      if (f > 0) { spark(g, px, py, 60 + 190 * f, '255,120,190', f * f); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= f * f; g.fillStyle = '#ffd8ea'; g.fillRect(px - 420 * f, py - 1.4, 840 * f, 2.8); g.restore(); }
    }
    for (i = 0; i < 4; i++) { u = c - SUB[i]; if (u > -7) slam(g, u, (A.kanji[i] + A.kanji[i + 1]) / 2 + 4, 214, 0.6, sc, function (q) { q.save(); q.beginPath(); q.rect(A.kanji[i], 170, A.kanji[i + 1] - A.kanji[i], 96); q.clip(); lay(q, 'sub'); q.restore(); }); }
    g.restore(); return true;
  }
  var LEN = SUB[3] + 18;
  // 字の面だけに、光のすじを 1 度すべらせる（k = 0〜1）
  function glint(g, x, y, w, k) {
    if (!ready() || k <= 0 || k >= 1) return;
    var sc = 0.5 * w / A.w * scaleOf(g), W = Math.ceil(A.w * sc), H = Math.ceil(A.h * sc), q = sheet('glint', W, H), px = -80 + k * (A.w + 160), d;      // 光なので、半分の細かさで足りる
    q.scale(sc, sc); lay(q, 'word'); lay(q, 'big'); q.globalCompositeOperation = 'source-in';
    d = q.createLinearGradient(px - 46, 0, px + 46 * 0.9, 46 * 0.335); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(0.5, 'rgba(255,255,255,.62)'); d.addColorStop(1, 'rgba(255,255,255,0)');
    q.transform(1, 0, A.slant, 1, -A.base * A.slant, 0); q.fillStyle = d; q.fillRect(-300, -20, A.w + 600, A.h + 40);
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.drawImage(buf.glint, x, y, w, w * A.h / A.w); g.restore();
  }
  function put(el, w) {
    then(function () {
      var d = Math.min(2, window.devicePixelRatio || 1), c = R.mk(Math.round(w * d), Math.round(w * d * A.h / A.w)), g = c.getContext('2d'); g.scale(w * d / A.w, w * d / A.w); LAYERS.forEach(function (k) { lay(g, k); });
      c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'REBELL ― 紅蒼交錯'); c.style.cssText = 'display:block;width:100%;height:auto'; el.textContent = ''; el.appendChild(c);
    });
  }
  R.Logo = { ready: ready, then: then, art: art, draw: draw, show: show, glint: glint, put: put, spark: spark, LEN: LEN, CUT: CUT, HIT: HIT, SUB: SUB };

  // ---- 読みこみ中の画面（template.html の #boot）----
  //   ページには <script> が 140 本あまり並んでいて、届いた順に現れる。いま何本めかを見て、そこまでの大きさの割合（build.py が data-load に入れる）まで、線をのばす
  var boot = document.getElementById('boot'), rate = boot ? (boot.getAttribute('data-load') || '').split(',') : [], bar = boot && boot.querySelector('i');
  if (boot) {
    put(boot.querySelector('b'), boot.querySelector('b').clientWidth || 640);
    then(function () { if (boot) boot.className = 'on'; });
    var tm = setInterval(function () {
      if (!boot) { clearInterval(tm); return; }
      bar.style.transform = 'scaleX(' + (+rate[Math.min(rate.length - 1, Math.max(0, document.scripts.length - 2))] || 0) + ')';      // はじめの 1 本は、template.html の中のもの
    }, 120);
  }
  R.bootDone = function () { if (boot && boot.parentNode) boot.parentNode.removeChild(boot); boot = null; };
})();
