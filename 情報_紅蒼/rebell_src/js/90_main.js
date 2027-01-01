// 起動・メインループ・画面の合成
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp;
  var cv, F, bgC, fgC, bg, fg, glowC, glow, SCALE = 3, bloom = true, touchStg = false, touchMapUp = false, touchMapDown = false, touchQ = -1, scr = null;      // scr = 本物の画面（#screen）。ふだんは cv と同じ
  R.IMG = {};

  function loadImages() {
    var A = window.REBELL_ASSETS || {};      // ポスター・原画・顔グラフィック・武器の絵
    Object.keys(A).forEach(function (k) { var im = new Image(); im.src = A[k]; R.IMG[k] = im; });
  }
  function resize() {
    var wrap = document.getElementById('wrap'), cssW = (wrap && wrap.clientWidth) || 960, dpr = window.devicePixelRatio || 1;
    var s = clamp(Math.round(cssW * dpr / R.W), 2, cv === scr ? 5 : 3);      // CPU で描くときは、細かくしすぎない
    if (s !== SCALE || cv.width !== R.W * s) { SCALE = s; cv.width = R.W * s; cv.height = R.H * s; if (cv !== scr) { scr.width = cv.width; scr.height = cv.height; } }
  }
  // 描画の道具（GPU）が落ちたとき: 画面が まっ黒（すき通し）のまま戻らないことがある（2026-12-22 に、内之浦・小さい窓・Intel の内蔵 GPU で確かめた）。
  //   そのときは、CPU で描く裏の画面に切りかえて、できた絵だけを本物の画面へ写す（compose の終わり）
  function toSoft() {
    if (!cv || cv !== scr) return;
    var c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; cv = c; F = c.getContext('2d', { willReadFrequently: true });
  }
  R.canvasLost = toSoft;
  function showSoft() {
    var x = scr.getContext('2d'); if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.imageSmoothingEnabled = false; x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-over';
  }

  // 背景の看板などに重ねる文字（ドット絵の上に高解像度で描く）
  function decals() {
    var S = G.S; if (S.day && !S.shooter) { dayDecals(S); return; }      // 昼の横スクロール（谷山・平川・名瀬）
    if (S.id !== 'school') return;      // 校舎の看板と校門の札は、玉龍学園のステージだけ
    var BG = R.BG, cam = R.viewCam, gp = BG.gatePlaque, sg = BG.schoolSign, f = '"Yu Gothic","Yu Gothic UI","Meiryo",sans-serif';
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.textBaseline = 'middle'; F.textAlign = 'center';
    var sx = R.schoolX(cam) + sg.x, sy = 19 + sg.y;      // 校舎の絵と同じ高さ（40_stage.js の drawBackdrop）
    if (sx > -sg.w && sx < R.W) {      // 校名は作中の正式な名前「玉龍学園」（2026-11-29 の修正指示書。実在の学校名は出さない。2026-12-07）
      F.font = 'bold 11px ' + f; F.fillStyle = 'rgba(20,14,50,.9)'; F.fillText('玉　龍　学　園', sx + sg.w / 2 + 0.5, sy + sg.h / 2 + 1.2, sg.w - 6);
      F.fillStyle = '#ffffff'; F.fillText('玉　龍　学　園', sx + sg.w / 2, sy + sg.h / 2 + 0.6, sg.w - 6);
      F.font = '5.4px ' + f; F.fillStyle = 'rgba(20,14,50,.9)'; F.fillText('GYOKURYU  GAKUEN', sx + sg.w / 2 + 0.4, sy + sg.h + 6.4);
      F.fillStyle = '#e8e0ff'; F.fillText('GYOKURYU  GAKUEN', sx + sg.w / 2, sy + sg.h + 6);
    }
    var gx = S.gate + gp.x - cam, gy = R.GY - 60 + gp.y + R.viewOy;
    if (gx > -gp.w && gx < R.W) {
      F.font = 'bold ' + (gp.h * 0.74) + 'px "Yu Mincho","Hiragino Mincho ProN",serif';
      F.fillStyle = 'rgba(10,8,30,.9)'; F.fillText('玉　龍', gx + gp.w / 2 + 0.6, gy + gp.h / 2 + 1.2);
      F.fillStyle = '#d8d0ff'; F.fillText('玉　龍', gx + gp.w / 2, gy + gp.h / 2 + 0.6);
    }
    F.restore();
  }
  // 昼のステージ（谷山・平川・名瀬）: 手配書の立て看板・案内板と、ゴールの道路標識の文字
  function dayDecals(S) {
    var cam = R.viewCam, oy = R.viewOy, f = '"Yu Gothic","Yu Gothic UI","Meiryo",sans-serif', GYv = R.GY;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.textBaseline = 'middle'; F.textAlign = 'center';
    (S.posters || []).forEach(function (px) {
      var x = px - cam; if (x < -40 || x > R.W) return;
      F.font = 'bold 5.6px ' + f; F.fillStyle = '#a00a1e'; F.fillText('WANTED', x + 18, GYv - 60 + oy, 30);
      F.font = 'bold 3.1px ' + f; F.fillStyle = '#ffffff'; F.fillText('反逆者 REBELL ― 紅・蒼', x + 18, GYv - 40 + oy, 33);      // 4 つめ = 板の幅まで（はみ出す字は、横だけ縮める）
    });
    (S.signs || []).forEach(function (q) {      // 動物園の案内板
      var x = q[0] - cam; if (x < -70 || x > R.W) return;
      F.font = 'bold ' + (q[1].length > 4 ? 7 : 9) + 'px ' + f; F.fillStyle = '#3a2a20'; F.fillText(q[1], x + 31, GYv - 59 + oy, 56);
      F.font = 'bold 3.6px ' + f; F.fillStyle = '#4a7a4a'; F.fillText(q[2], x + 31, GYv - 49 + oy, 56);
    });
    var gx = S.goal ? S.goal[0] + 30 - cam : 9999;
    if (gx > -150 && gx < R.W) {
      var gs = S.goalSign || ['平川・喜入・指宿', 'HIRAKAWA / KIIRE / IBUSUKI  →', '国道 226 号　R226'];      // goalSign = ステージごとの標識の文字（40_stage.js）
      F.fillStyle = '#ffffff'; F.font = 'bold 9px ' + f; F.fillText(gs[0], gx + 70, GYv - 92 + oy, 116);
      F.font = 'bold 5px ' + f; F.fillText(gs[1], gx + 70, GYv - 80 + oy, 116);
      F.font = '4.4px ' + f; F.fillText(gs[2], gx + 70, GYv - 71 + oy, 116);
    }
    F.restore();
  }
  // 光のにじみ。明るい所だけを縮めた絵から取り出して、上から足す。
  // 主人公のスプライトは、にじみで色が白っぽくならないよう、このあとで描く
  function doBloom() {
    glow.globalCompositeOperation = 'source-over'; glow.imageSmoothingEnabled = true;
    glow.drawImage(cv, 0, 0, glowC.width, glowC.height);        // 背景・敵・斬撃の弧
    glow.drawImage(fgC, 0, 0, glowC.width, glowC.height);       // 火花や爆発
    glow.globalCompositeOperation = 'multiply'; glow.drawImage(glowC, 0, 0);
    F.save(); F.setTransform(1, 0, 0, 1, 0, 0); F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.5; F.imageSmoothingEnabled = true;
    F.drawImage(glowC, 0, 0, cv.width, cv.height); F.restore();
  }
  function vignette() {
    var gr = F.createRadialGradient(960, 540, 420, 960, 540, 1150), dk = G.S && G.S.dusk ? 0.3 : G.S && G.S.day ? 0.16 : 0.5;      // 昼のステージは、まわりをあまり暗くしない
    gr.addColorStop(0, 'rgba(6,2,24,0)'); gr.addColorStop(1, 'rgba(6,2,24,' + dk + ')'); F.fillStyle = gr; F.fillRect(0, 0, 1920, 1080);
  }

  // 外伝（S.oldFilm）: 古い映像のような回想の見た目（2026-12-03 の要望「過去の話なので雰囲気を昔のように」→ ユーザーの答え「古い映像のような回想」）。
  //   色あせ（彩度を落として、あたたかい茶色へ）・明るさのちらつき・粒子・縦の傷・ほこり・四隅の暗がり。世界の絵だけにかけて、HUD と会話の枠にはかけない
  var filmN = null;
  function fh(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function oldFilm() {
    var w = cv.width, h = cv.height, t = G.t, k = w / 1920, i, x, y;
    if (!filmN) {      // 粒子の絵（3 枚を回す）
      filmN = [0, 1, 2].map(function () {
        var c = R.mk(160, 90), g = c.getContext('2d'), d = g.createImageData(160, 90), a = d.data, j, v;
        for (j = 0; j < a.length; j += 4) { v = Math.random() * 255 | 0; a[j] = a[j + 1] = a[j + 2] = v; a[j + 3] = 255; }
        g.putImageData(d, 0, 0); return c;
      });
    }
    F.save(); F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = true;
    F.globalCompositeOperation = 'saturation'; F.globalAlpha = 0.5; F.fillStyle = '#808080'; F.fillRect(0, 0, w, h);      // 色あせ
    F.globalCompositeOperation = 'multiply'; F.globalAlpha = 1; F.fillStyle = '#e8c9a2'; F.fillRect(0, 0, w, h);      // あたたかい茶色へ
    F.globalCompositeOperation = 'screen'; F.globalAlpha = 0.09; F.fillStyle = '#6a4424'; F.fillRect(0, 0, w, h);      // 黒が少し浮く
    var fl = fh(t >> 1);      // ちらつき
    F.globalCompositeOperation = 'multiply'; F.globalAlpha = fl < 0.08 ? 0.16 : fl * 0.06; F.fillStyle = '#000000'; F.fillRect(0, 0, w, h);
    F.globalCompositeOperation = 'overlay'; F.globalAlpha = 0.16; F.drawImage(filmN[(t >> 1) % 3], 0, 0, w, h);      // 粒子
    F.globalCompositeOperation = 'source-over';
    for (i = 0; i < 2; i++) {      // 縦の傷: しばらく同じ所で、ふるえる
      var seg = Math.floor(t / 34) * 2 + i; if (fh(seg * 7 + 3) > 0.55) continue;
      x = (fh(seg * 13 + 1) * 1920 + (fh(t * 3 + i) - 0.5) * 6) * k;
      F.globalAlpha = 0.12 + fh(t + i * 9) * 0.16; F.fillStyle = fh(seg) < 0.7 ? '#f4e6c8' : '#1a0e06'; F.fillRect(Math.round(x), 0, Math.max(1, Math.round(2 * k)), h);
    }
    for (i = 0; i < 5; i++) {      // ほこり・点の傷（1〜2 コマだけ出る）
      var q = (t >> 1) * 5 + i; if (fh(q * 11 + 5) > 0.3) continue;
      x = fh(q * 3 + 2) * w; y = fh(q * 5 + 7) * h; var rr = (2 + fh(q * 17) * 6) * k;
      F.globalAlpha = 0.5; F.fillStyle = fh(q) < 0.6 ? '#140a04' : '#f4e6c8'; F.beginPath(); F.ellipse(x, y, rr, rr * (0.4 + fh(q * 23) * 0.8), fh(q * 29) * 3, 0, Math.PI * 2); F.fill();
    }
    F.globalAlpha = 1;      // 四隅の暗がり（レンズの周りが落ちる）
    var gr = F.createRadialGradient(w / 2, h / 2, h * 0.36, w / 2, h / 2, h * 1.02);
    gr.addColorStop(0, 'rgba(20,8,2,0)'); gr.addColorStop(0.6, 'rgba(20,8,2,.26)'); gr.addColorStop(1, 'rgba(10,4,0,.8)');
    F.fillStyle = gr; F.fillRect(0, 0, w, h);
    F.restore();
  }

  function compose() {
    R.Feel.snap(cv);      // 画面が入れかわるときは、前の画面を写しておく（57_feel.js）
    resize();
    F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
    // シューティング（第2章 第3話。R.Shooter = 70_shooter.js）: 世界の絵の代わりに、R.Shooter が全面に描く。その会話・クリア・ゲームオーバーの間も同じ
    var st = G.state, sh = R.shooterOf ? R.shooterOf() : R.Shooter, stg = !!sh && (st === 'shoot' || (sh.on() && (st === 'gameover' || st === 'clear' || st === 'talk')));
    var world = !stg && (st === 'play' || st === 'pause' || st === 'gameover' || st === 'clear' || st === 'talk');
    var tkd = stg ? (sh.pad === 'fight' ? 17 : sh.pad === 'kanoya' ? 16 : sh.pad === 'ogawa' ? 15 : sh.pad === 'sata' ? 14 : sh.pad === 'twin' ? 13 : sh.pad === 'uta' ? 12 : sh.pad === 'tdef' ? 11 : sh.pad === 'seal' ? 10 : sh.pad === 'gull' ? 9 : sh.pad === 'chase' ? 8 : sh.pad === 'race' ? 7 : sh.pad === 'surv' ? 6 : sh.pad === 'rogue' ? 5 : sh.pad === 'gun' ? 4 : sh.pad === 'moon' ? 3 : sh.pad ? 2 : 1) : 0; if (tkd !== touchStg) { touchStg = tkd; var tb = document.getElementById('touch'); if (tb) { tb.classList.toggle('stg', tkd === 1); tb.classList.toggle('top', tkd === 2); tb.classList.toggle('moon', tkd === 3); tb.classList.toggle('gun', tkd === 4); tb.classList.toggle('rogue', tkd === 5); tb.classList.toggle('surv', tkd === 6); tb.classList.toggle('race', tkd === 7); tb.classList.toggle('chase', tkd === 8); tb.classList.toggle('gull', tkd === 9); tb.classList.toggle('seal', tkd === 10); tb.classList.toggle('tdef', tkd === 11); tb.classList.toggle('uta', tkd === 12); tb.classList.toggle('twin', tkd === 13); tb.classList.toggle('sata', tkd === 14); tb.classList.toggle('ogawa', tkd === 15); tb.classList.toggle('kanoya', tkd === 16); tb.classList.toggle('fight', tkd === 17); } }      // タッチのボタンの出し分け（template.html の #touch.stg。見下ろしステージは sh.pad = 十字のボタンを出す #touch.top）
    var mup = st === 'map' && !!(R.mapSideUp && R.mapSideUp()); if (mup !== touchMapUp) { touchMapUp = mup; var tbm = document.getElementById('touch'); if (tbm) tbm.classList.toggle('mapup', mup); }      // マップで枝道（寄り道）へ入れるマスにいる間だけ、▲ のボタンを出す（template.html の #touch.mapup。2026-12-22）
    var mdn = st === 'map' && !!(R.mapSideDown && R.mapSideDown()); if (mdn !== touchMapDown) { touchMapDown = mdn; var tbn = document.getElementById('touch'); if (tbn) tbn.classList.toggle('mapdown', mdn); }      // 下へのびる枝道（指宿 → 竜宮の海）のマスでは、▼ のボタン（2026-12-30）
    // 指のボタン: 会話とポーズでは Ⅱ だけ（字の上に重なるので。画面をさわれば進む）、結果や題の画面では出さない、マップでは ◀ ▶ と ▲ だけ（template.html の #touch.quiet・none・menu・std）
    var tq = st === 'map' ? 3 : st === 'talk' || st === 'maptalk' || pmPaused() ? 1 : st === 'shoot' ? 0 : st === 'play' ? 4 : 2;
    if (tq !== touchQ) { touchQ = tq; var tbq = document.getElementById('touch'); if (tbq) { tbq.classList.toggle('quiet', tq === 1); tbq.classList.toggle('none', tq === 2); tbq.classList.toggle('menu', tq === 3); tbq.classList.toggle('std', tq === 4); } if (tq && tq !== 4) I.releaseTouch(); }
    if (stg) sh.draw(F, SCALE);
    if (world) {      // 奥から順に: 背景 → 看板の文字 → 敵と斬撃の弧 →（光のにじみ）→ 主人公（細かい解像度）→ 弾・火花
      R.renderBack(bg); F.drawImage(bgC, 0, 0, cv.width, cv.height);
      decals();
      if (R.Cyber) R.Cyber.holo(F, SCALE, G.S, R.viewCam, R.viewOy, G.t);      // ホログラムの看板（細かい解像度で）
      R.renderMid(fg); F.imageSmoothingEnabled = false; F.drawImage(fgC, 0, 0, cv.width, cv.height);
      R.renderFront(fg);
      if (bloom && !G.S.day) doBloom();      // 昼のステージは、光のにじみを出さない（白くとびすぎるので）
      R.renderChars(F, SCALE);
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.imageSmoothingEnabled = false; F.drawImage(fgC, 0, 0, cv.width, cv.height);
      if (G.S.oldFilm) oldFilm();      // 外伝: 古い映像の見た目
    }
    F.setTransform(SCALE / 4, 0, 0, SCALE / 4, 0, 0);
    if (st === 'talk') { vignette(); R.drawTalk(F); }      // ステージの前の会話（HUD は出さない）
    else if (stg) { if (st === 'shoot') { var fld = sh.field || [0, 1920]; R.Feel.edge(F, fld[0], fld[1]); } if (st === 'shoot' || sh.hudOnResult) sh.drawHud(F); if (st === 'gameover') R.drawGameOver(F); else if (st === 'clear') R.drawClear(F); if (sh.drawOver) sh.drawOver(F); }      // シューティング: 暗幕とポーズの表示。結果の画面は REBELL のもの。drawOver = その上に描く口（いまは何も描かない）
    else if (world) {
      vignette(); if (st === 'play' || st === 'pause') R.Feel.edge(F); R.drawHUD(F); if (R.Stealth && (st === 'play' || st === 'pause')) R.Stealth.drawHud(F);      // 潜入のステージ: ALERT / CAUTION と案内（57_stealth.js）
      if (st === 'pause') R.drawPause(F); else if (st === 'gameover') R.drawGameOver(F); else if (st === 'clear') R.drawClear(F);
    } else if (st === 'logo') R.drawSplash(F);
    else if (st === 'title') {
      R.drawTitle(F);
      if (G.titleFade > 0) { F.fillStyle = 'rgba(0,0,0,' + Math.min(1, G.titleFade / 36) + ')'; F.fillRect(0, 0, 1920, 1080); }      // ロゴのあと、暗い画面から現れる
    }
    else if (st === 'intro') R.drawIntro(F);
    else if (st === 'map') R.drawMap(F);
    else if (st === 'prologue2') R.drawPrologue2(F);
    else if (st === 'prologue3') R.drawPrologue3(F);
    else if (st === 'prologue5' && R.drawPrologue5) R.drawPrologue5(F);      // 第5章のプロローグ（60_hud.js。2026-12-13）
    else if (st === 'prologue6' && R.drawPrologue6) R.drawPrologue6(F);      // 第6章のプロローグ（60_hud.js。2026-12-25）
    else if (st === 'maptalk') { R.drawMap(F); R.drawTalk(F); }      // 地図の上の会話（第3章、ほのかとの出会い。62_map.js）
    else if (st === 'ending') R.drawEnding(F);
    else if (st === 'ending3' && R.drawEnding3) R.drawEnding3(F);      // 「第3章 完」（古仁屋のあと。78_survivor.js）
    else if (st === 'ending4' && R.drawEnding4) R.drawEnding4(F);      // 「第4章 完」（百合ヶ浜のあと。85_uta_draw.js）
    else if (st === 'ending5' && R.drawEnding5) R.drawEnding5(F);      // 「第5章 完」（志布志のあと。66_chapter_end.js。2026-12-23）
    else if (st === 'ending6' && R.drawEnding6) R.drawEnding6(F);      // 「第6章 完」（どの話のあとかは、66_chapter_end.js の R.END6。2027-01-01）
    if (R.Ease && (st === 'play' || st === 'shoot') && !pmPaused()) { F.setTransform(SCALE / 4, 0, 0, SCALE / 4, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; R.Ease.draw(F); }      // 手助けの知らせ（58_ease.js）
    if (pm.on && R.drawPauseMenu && pmPaused()) { F.setTransform(SCALE / 4, 0, 0, SCALE / 4, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; R.drawPauseMenu(F, pm.sel); }      // ポーズのメニュー（いちばん上に）
    F.setTransform(SCALE / 4, 0, 0, SCALE / 4, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; R.Feel.wipe(F);      // 画面の切りかわり（57_feel.js。いちばん上に）
    R.Bar.tick();      // 題・マップのボタン（57_title_bar.js）
    if (cv !== scr) showSoft();
  }

  // ポーズのメニュー（2026-12-12 の要望:「ポーズメニューからタイトルに戻る項目を追加してほしい」）: 「つづける」「タイトルに戻る」。絵は 60_hud.js の R.drawPauseMenu。
  //   ふつうのステージ（G.state === 'pause'）と、自分でポーズを持つステージ（シューティング・レースなど。paused() が true）の、どちらでも同じに動く。
  //   ← → ↑ ↓ で選ぶ。「つづける」のまま決定 = これまでどおり、それぞれのステージが再開する。「タイトルに戻る」で決定（Enter・パッドの A）= タイトルへ。
  //   Esc・パッドの START は、どちらを選んでいても再開。クリック・タップは、ボタンの上なら、その項目（ほかの所は、これまでどおり再開）。
  //   タイトルへ戻ると、ステージの途中経過は消える（セーブはマップに来たとき・クリアしたときのもの。タイトルで Enter を押すと、マップから続き）。
  var pm = { on: false, sel: 0, click: false };
  function pmPaused() {
    var sh = R.shooterOf ? R.shooterOf() : R.Shooter;
    return G.state === 'pause' || (G.state === 'shoot' && !!sh && !!sh.paused && sh.paused());
  }
  function toTitle() {
    var sh = R.shooterOf ? R.shooterOf() : R.Shooter;
    pm.on = false; pm.sel = 0; pm.click = false;
    if (sh && sh.on() && sh.stop) sh.stop();
    if (R.heat) R.heat(0); if (R.engine) R.engine(0);
    if (R.soloRestore) R.soloRestore();      // 外伝（黒瀬ひとり）の途中なら、紅と蒼の体力を外伝の前に戻す
    G.card = null; G.talk = null; G.toast = null; G.map = null;
    G.state = 'title'; G.stateT = 0; G.titleFade = 24; R.bgm('title'); R.snd('select');
    I.clearHits();
  }
  function pauseMenu() {      // true = タイトルへ戻った（このコマは、ほかのことをしない）
    if (!pmPaused()) { pm.on = false; pm.sel = 0; pm.click = false; return false; }
    if (!pm.on) { pm.on = true; pm.sel = 0; pm.click = false; }
    if (I.hit.left || I.hit.right || I.hit.up || I.hit.down) { pm.sel = 1 - pm.sel; R.snd('select'); }
    if (pm.click || (pm.sel === 1 && I.hit.ok && !I.hit.pause)) { toTitle(); return true; }
    return false;
  }
  function pmPointer(e) {      // ポーズ中のクリック・タップ: 「タイトルに戻る」の上なら、次のコマで戻る。ほかの所は「つづける」に合わせる（画面をさわると再開する決まりのまま）
    if (!pm.on || !R.PAUSE_BTN) return;
    var r = scr.getBoundingClientRect(), x = (e.clientX - r.left) / (r.width || 1) * 1920, y = (e.clientY - r.top) / (r.height || 1) * 1080, b = R.PAUSE_BTN[1];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) pm.click = true; else pm.sel = 0;
  }
  R.pauseMenuState = function () { return { on: pm.on, sel: pm.sel }; };      // 確認用
  R.toTitle = toTitle;      // 外伝「このみ姫の脱出」のポーズ画面の「タイトルに戻る」から（79_hime_escape.js）

  function update() { advance(); R.Feel.frame(); if (R.Title) R.Title.frame(); }
  function advance() {
    I.poll();
    if (pauseMenu()) return;
    if (R.Ease) R.Ease.frame();      // 負けると少しやさしく（58_ease.js）
    var gs = G.state; if (R.setSkin) R.setSkin(G.S && G.S.solo && (gs === 'play' || gs === 'pause' || gs === 'talk' || gs === 'clear' || gs === 'gameover'));      // 外伝のあいだだけ、紅の絵を騎士の黒瀬に（20_chars.js）
    var ok = I.hit.ok || I.hit.jump || I.hit.attack;
    if (I.hit.mute && window.REBELL_AUDIO) { try { window.REBELL_AUDIO.setMuted(!window.REBELL_AUDIO.isMuted()); } catch (e) { } }
    if (I.hit.bloom) bloom = !bloom;
    if (G.state !== 'play' && G.state !== 'pause' && R.heat) R.heat(0);      // 遊んでいる間だけ、高ランクの音を曲に重ねる
    // シューティング（R.Shooter）: 会話・クリア・ゲームオーバーの間は、背景だけ進める。マップなど、ほかの画面へ出たら止める（次に始めるまで on() は false）
    var sh = R.shooterOf ? R.shooterOf() : R.Shooter;
    if (sh && G.state !== 'shoot' && sh.on()) { if (G.state === 'talk' || G.state === 'clear' || G.state === 'gameover') sh.idle(); else sh.stop(); }
    if (G.state !== 'shoot' && I.drag) { I.drag.dx = 0; I.drag.dy = 0; }      // 画面のドラッグ（00_core.js）は、シューティングの間だけ使う。会話や結果の画面でなぞった分は、ためない
    switch (G.state) {
      case 'shoot':      // シューティング。ポーズも R.Shooter の中で扱う（'pause' は 'play' へ戻るので使わない）
        if (sh && !R.Feel.hold(sh)) sh.update();      // hold = 当たった瞬間は、ほんの少し時を止める（57_feel.js）
        break;
      case 'logo':      // 起動時のロゴ。キーやクリックで飛ばせる
        G.t++; G.stateT++; R.splashSound(G.stateT);
        if ((I.any && G.stateT > 12) || G.stateT >= R.SPLASH_LEN) {
          G.titleFade = G.stateT >= R.SPLASH_LEN ? 40 : 16;
          G.state = 'title'; G.stateT = 0; R.bgm('title'); if (R.Title) R.Title.open();      // 登場の演出から（68_title.js）
        }
        break;
      case 'title':
        G.t++; if (G.titleFade > 0) G.titleFade--;
        if (R.Title && R.Title.tick()) break;      // 登場の途中（何か押せば、終わりまで進む）
        if (I.hit.cross && R.PV) { R.onGesture(); R.PV.open(); break; }      // V（F）で PV を見る（63_pv.js）
        if (R.Save && R.Save.isOpen()) break;      // つづきコードの入力中（64_save.js）
        if (G.titleFade > 8) break;      // 暗い画面から現れるあいだ（メニューが出るまで）は、始めない。PV を閉じるときの二度押しで、ゲームが始まってしまわないように
        if (I.hit.up || I.hit.down || I.hit.potion || I.hit.crystal) R.Bar.move(I.hit.up || I.hit.potion ? -1 : 1);      // メニュー（57_title_bar.js）を選ぶ。パッドの十字 ↑ ↓ は、回復薬・クリスタルとして届く
        if (ok && R.Bar.go(I.tapped)) break;      // 選んでいる行へ。絵をさわった・クリックしたときは、いちばん上の行（つづきから・はじめる）
        if (ok && R.Save && R.Save.has()) { R.Save.cont(); break; }      // メニューが出ていないとき（LAN の子など）: セーブがあれば続きから、無ければ、はじめから
        if (ok) { R.onGesture(); R.snd('start'); G.state = 'intro'; G.stateT = 0; G.titleFade = 0; }
        break;
      case 'intro':
        G.t++; G.stateT++;
        G.introSeen = true;
        if ((ok && G.stateT > 20) || R.introDone()) {
          R.snd('select');
          if (G.introAfter === 0) { G.introAfter = null; R.startStage(0, false, R.STAGES[0].talk); }      // マップのステージ1から来たとき（62_map.js）: そのままステージ1へ
          else R.newGame();
        }
        break;
      case 'map':       // 全体マップ（62_map.js）。マスを移動して、決定でステージを始める
        G.t++; G.stateT++; R.updateMap(ok);
        break;
      case 'maptalk':      // 地図の上の会話（62_map.js が始める）。終わると onEnd でマップへ戻る
        if (G.map) G.map.t++;
        R.updateTalk(ok, I.hit.pause);
        break;
      case 'talk':      // ステージの前の会話。決定で次の台詞へ、Esc で飛ばす
        R.updateTalk(ok, I.hit.pause);
        break;
      case 'play':
        if (I.hit.pause) { G.state = 'pause'; R.snd('select'); } else R.updatePlay();
        break;
      case 'pause':
        G.t++;
        if (I.hit.pause || I.hit.ok) { G.state = 'play'; R.snd('select'); }
        break;
      case 'gameover':
        G.t++; G.stateT++;
        if (G.stateT > 50 && ok) { R.snd('start'); R.continueGame(); }
        break;
      case 'clear':
        G.t++; G.stateT++;
        if (G.stateT === 97) R.snd('rankup');      // 総合ランクの判が押される音
        if (G.stateT > 60 && ok) {
          R.snd('select');
          var gr = R.stageGrade && R.stageGrade(); if (R.mapRecord && gr) R.mapRecord(G.stageIdx, gr.rank);
          if (R.Save && R.Save.now) R.Save.now();      // クリアしたら、すぐセーブ（2026-12-12）。池田湖のあとは、マップを通らずに外伝が始まるので、そこで「タイトルに戻る」を選ぶと、池田湖のクリアが残らなかった
          var CS = R.STAGES[G.stageIdx], last1 = R.STAGES.filter(function (q) { return !q.ch || q.ch === 1; }).length - 1;
          if (CS.id === 'koniya' && R.drawEnding3) { G.state = 'ending3'; G.stateT = 0; R.bgm('moon'); }      // 第3章の最後（古仁屋）: 「第3章 完」の札 → 第4章のマップへ（与論島。2026-12-05。まだ下見だけ）
          else if (CS.id === 'yurigahama' && R.drawEnding4) { G.state = 'ending4'; G.stateT = 0; R.bgm('moon'); }      // 第4章の最後（百合ヶ浜）: 「第4章 完」の札 → 第4章のマップへ戻る（2026-12-13。第5章へは、外伝のマスの先から）
          else if (CS.id === 'shibushi' && R.drawEnding5) { G.state = 'ending5'; G.stateT = 0; R.bgm('moon'); }      // 第5章の最後（志布志）: 「第5章 完」の札 → 第5章のマップへ戻る（2026-12-23。第6章へは、外伝「月の裏側」のマスの先から = 62_map.js の need）
          else if (CS.id === R.END6 && R.drawEnding6) { G.state = 'ending6'; G.stateT = 0; R.bgm('moon'); }      // 第6章の最後（どの話のあとに出すかは、66_chapter_end.js の R.END6 の一か所で決める）: 「第6章 完」の札 → 第6章のマップへ戻る（2027-01-01）
          else if (CS.gaiden5 && R.openMapCh) { G.gaiFrom = null; R.openMapCh(4, R.mapGai(4)); }      // 第5章の外伝「月の裏側」（90_m_tsukiura.js。2026-12-24）: 外伝のマスへ戻る
          else if (CS.gaiden3 && R.openMapCh) { G.gaiFrom = null; R.openMapCh(3, R.mapGai(3)); }      // 第4章の外伝「月が分かたれた夜」（86_twin.js。2026-12-13）: 外伝のマスへ戻る
          else if ((CS.gaiden || CS.gaiden2) && G.gaiFrom != null && R.openMapCh) { if (CS.gaiden && R.soloRestore) R.soloRestore(); var gf = G.gaiFrom; G.gaiFrom = null; R.openMapCh(gf, R.mapGai(gf)); }      // 外伝のマス（62_map.js。2026-12-07）から遊んだ外伝: クリアしたら、そのマスへ戻る
          else if (CS.gaiden2 && R.openMapCh) R.openMapCh(3, -1);      // 外伝「このみ姫の脱出」（第3章と第4章のあいだ）: クリアしたら、第4章のマップへ
          else if (CS.gaiden && R.openMapCh) { if (R.soloRestore) R.soloRestore(); R.openMapCh(2, -1); }      // 外伝（第2章と第3章のあいだ）: クリアしたら、第3章へ（プロローグから）
          else if (CS.side && R.openMapSide && R.openMapSide(CS.ch - 1, G.stageIdx)) { }      // 寄り道（枝道のマス。90_m_hana.js。2026-12-22。枝道が何本もある章では、番号で選ぶ = 2026-12-24）: 終わったら、枝道のマスへ戻る（開けなければ、下の決まりで章のマップへ）
          else if (CS.ch && CS.ch !== 1 && R.openMapCh) {      // 第2章のステージ: 第2章のマップへ戻る。章の最後のマス（池田湖）をクリアしたら、次の章のマップへ（2026-12-02。第3章は下見）
            var nd = R.mapNode(CS.ch - 1, G.stageIdx);
            if (!(R.mapIsLast && R.mapIsLast(CS.ch - 1, nd) && R.openMapCh(CS.ch, -1))) R.openMapCh(CS.ch - 1, nd, true);
          }
          else if (G.stageIdx < last1) {
            if (R.openMap) R.openMap(G.stageIdx, true);      // 全体マップへ戻る（次のマスへの道が開く）。HP と SP は、前のステージを終えたときのまま持ち越す（回復しない）
            else R.startStage(G.stageIdx + 1, false, R.STAGES[G.stageIdx + 1].talk);
          } else { G.state = 'ending'; G.stateT = 0; R.bgm('title'); }
        }
        break;
      case 'ending':
        G.t++; G.stateT++;
        if (G.stateT > 120 && ok) {
          R.snd('select');
          if (R.drawPrologue2) { G.state = 'prologue2'; G.stateT = 0; }      // 「第1章 完」のあとは、第2章のプロローグ（60_hud.js）→ 第2章のマップ（下見。62_map.js）
          else if (!(R.openMapPreview && R.openMapPreview(1))) { G.state = 'title'; G.stateT = 0; G.titleFade = 24; }
        }
        break;
      case 'ending3':      // 「第3章 完」（78_survivor.js の R.drawEnding3）。決定で第4章のマップへ（船で与論島へ渡ってくる。第4章のマップが無い版では、第3章のマップの古仁屋へ）
        G.t++; G.stateT++;
        if (G.stateT > 120 && ok) { R.snd('select'); if (!R.openMapCh(3, -1)) R.openMapCh(2, 4, true); }
        break;
      case 'ending4':      // 「第4章 完」（85_uta_draw.js の R.drawEnding4）。決定で、第4章のマップの百合ヶ浜へ。
        //   2026-12-13（第5章のマップを足したとき）: ここから第5章へは、すぐには進まない（ユーザーの答え）。百合ヶ浜のマスへ戻ると、外伝「月が分かたれた夜」のマスが開く。
        //     外伝は自動では始まらないので、見落とさないように。第5章へは、外伝のマスで → を押して進む（62_map.js の updateMap）
        G.t++; G.stateT++;
        if (G.stateT > 120 && ok) { R.snd('select'); R.openMapCh(3, R.mapNode(3, G.stageIdx), true); }
        break;
      case 'ending5':      // 「第5章 完」（66_chapter_end.js の R.drawEnding5）。決定で、第5章のマップの志布志へ。その先の外伝のマス（月の裏側。2026-12-24）への道が開く。外伝は自動では始まらない（第4章と同じ）
        G.t++; G.stateT++;
        if (G.stateT > 120 && ok) { R.snd('select'); R.openMapCh(4, R.mapNode(4, G.stageIdx), true); }
        break;
      case 'ending6':      // 「第6章 完」（66_chapter_end.js の R.drawEnding6）。決定で、第6章のマップの、いまクリアしたマスへ（第7章へは、外伝のマスで → を押して進む。2027-01-02）
        G.t++; G.stateT++;
        if (G.stateT > 120 && ok) { var to6 = function () { R.openMapCh(5, R.mapNode(5, G.stageIdx), true); }; R.snd('select'); if (!(R.after6 && R.after6(to6))) to6(); }      // after6 = 「完」のあとの、翌朝の一枚（90_m_zm_kodama.js。無ければ、そのまま地図へ）
        break;
      case 'prologue6':      // 第6章のプロローグ（62_map.js の openMapCh が出す。2026-12-25）。決定で飛ばせる。終わると第6章のマップへ（時が巻きもどって、昼の鹿児島へ落ちてくる）
        G.t++; G.stateT++; if (R.prologue6Tick) R.prologue6Tick();
        if ((ok && G.stateT > 20) || R.prologue6Done()) { R.snd('select'); R.openMapCh(5, -1); }
        break;
      case 'prologue5':      // 第5章のプロローグ（62_map.js の openMapCh が出す）。決定で飛ばせる。終わると第5章のマップへ（南の海から、佐多岬へ船で着く）
        G.t++; G.stateT++;
        if ((ok && G.stateT > 20) || R.prologue5Done()) { R.snd('select'); R.openMapCh(4, -1); }
        break;
      case 'prologue3':      // 第3章のプロローグ（62_map.js の openMapCh が出す）。決定で飛ばせる。終わると第3章のマップへ
        G.t++; G.stateT++;
        if ((ok && G.stateT > 20) || R.prologue3Done()) { R.snd('select'); R.openMapCh(2, -1); }
        break;
      case 'prologue2':      // 第2章のプロローグ。決定で飛ばせる。終わると第2章のマップへ（そこで決定を押すと、ロゴなしでタイトルへ）
        G.t++; G.stateT++;
        if ((ok && G.stateT > 20) || R.prologue2Done()) { R.snd('select'); if (!(R.openMapPreview && R.openMapPreview(1))) { G.state = 'title'; G.stateT = 0; G.titleFade = 24; } }
        break;
    }
  }

  var last = 0, acc = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (R.debugHold) return;
    if (R.locked) { last = ts; return; }      // パスワード画面（01_gate.js）の間は、ロゴも始めない
    var dt = Math.min(100, ts - last); last = ts; acc += dt;
    var n = 0;
    while (acc >= 16.6 && n < 4) { update(); acc -= 16.667; n++; }
    if (n >= 4) acc = 0;
    try { compose(); } catch (e) { if (!R.drawErr) { R.drawErr = e; var el = document.getElementById('err'); if (el) el.textContent += 'draw: ' + (e && e.stack || e) + '\n'; } }
  }
  // 動作確認用: n コマ進めて描く
  R.step = function (n, noDraw) { for (var i = 0; i < (n || 1); i++) update(); if (!noDraw) compose(); return G.state; };

  window.addEventListener('DOMContentLoaded', function () {
    cv = scr = document.getElementById('screen'); F = cv.getContext('2d'); scr.addEventListener('contextlost', toSoft);
    bgC = R.mk(R.W, R.H); fgC = R.mk(R.W, R.H); bg = bgC.getContext('2d'); fg = fgC.getContext('2d');
    glowC = R.mk(120, 68); glow = glowC.getContext('2d');
    loadImages();
    R.buildEnemies(); R.buildStages();
    G.pl = null; G.S = R.STAGES[0];
    G.state = 'logo'; G.stateT = 0; G.titleFade = 0;      // まずロゴ（GYOKURYU → PHOTO TEAM → presents By KONOMI）を出してから、タイトルへ
    try { if (document.fonts && document.fonts.load) { document.fonts.load('20px DotGothic16'); } } catch (e) { }
    scr.addEventListener('pointerdown', function (e) {
      scr.focus(); pmPointer(e);
      if (G.state === 'map' && R.mapTap) { var r = scr.getBoundingClientRect(); R.mapTap((e.clientX - r.left) / (r.width || 1) * 1920, (e.clientY - r.top) / (r.height || 1) * 1080); }      // マップ: さわったマスへ歩く（62_map.js）
    });
    window.addEventListener('resize', resize);
    // 主人公と中ボスのスプライトを読み込んでから始める
    R.loadChars(function () { R.loadKarate(function () { (R.loadIdachi || function (d) { d(); })(function () { R.loadDragon(function () { (R.loadKKnight || function (d) { d(); })(function () { (R.loadImperial2 || function (d) { d(); })(function () { R.ready = true; requestAnimationFrame(frame); }); }); }); }); }); });      // 井立（ステージ 2 のボス）も
  });
})();
