// 寄り道「ふたつの月の広場」（第2章 第3話 喜入の枝道）: 紅と蒼の 3D モデルを、好きなだけ動かせる夜の港の広場。
//   R.Hiroba（50_game.js の R.shooterOf が S.shooter === 'hiroba' で選ぶ）。
//   2026-12-24 の要望:「そのマップを第2章のステージ3の寄り道にして」（そのマップ = 3D の紅と蒼を動かせる独立したステージ「ふたつの月の広場」）。
//   広場の決まり（ユーザーの答え）: 終わりも負けもない広場 ／ ふたつの月の夜の港 ／ いつでも入れかわる ／ うしろから追うカメラ。敵・負け・ゴール・時間は、言われるまで足さない。
//   だから、クリア画面も評価も出さない（ステージの noRank）。マップへもどると、枝道のマスに立つ。はじめて入ったときに「のぞいた」印（r32）だけを覚えて、NEW を消す。
//   物語での扱い: 本編で青い月が昇るのは、第3章 第2話の大浜海岸がはじめて。ここは「喜入の夜に、ふたりが見た夢」で、朝には覚えていない（夢にしたのは私の解釈。文はマップの説明〔62_map.js〕と、ページのはじめの画面だけ）。
//   中身は hiroba.html（index.html のとなり。rebell_src/stages/hiroba/ を tools/make_hiroba.py が 1 つに組む）。
//   ここは入口だけ（90_m_hana.js と同じ形）: 画面いっぱいの iframe で開き、知らせ（postMessage）を受けて、マップの枝道のマスへ戻す。
//   番号の決まり: このステージは STAGES[32] で固定（62_map.js の stage: 32・セーブの r32）。31 番は、谷山の寄り道「谷山の空」（90_m_ue.js。名前の順で、このファイルのすぐ前に入る）。
//     31 番がまだ無い版では、空の席を 1 つ置く（ページが読めていない種類なので、マップには出ない）。あとから足すステージは、このファイルより後ろの名前にする（90_m_v_hiroba.js < 90_m_w… < 90_main.js）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif', TYPE = 'rebell-hiroba', IDX = 32;
  var Z = null, box = null, fr = null, btn = null;
  // 「もどる」のボタン: ふだんは「×」だけ（幅 bw。指で遊んでいるときは大きく）。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみに物を置かない（stages/hiroba/page.html の .emb）
  var BTN = '×', BTN_TITLE = 'REBELL へもどる', BTN2 = 'もう一度おすと REBELL へもどります', ARM = 240, bw = 24;
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; fr = null; btn = null; try { window.focus(); } catch (e) { } }
  function muted() { try { return !!(window.REBELL_AUDIO && window.REBELL_AUDIO.isMuted()); } catch (e) { return false; } }      // 本体で音を消している（M キー）
  function setMuted(b) { try { var A = window.REBELL_AUDIO; if (A && A.setMuted && A.isMuted() !== b) A.setMuted(b); } catch (e) { } }
  function tell(msg) { try { if (fr && fr.contentWindow) fr.contentWindow.postMessage(msg, '*'); } catch (e) { } }
  function idle() { if (!btn) return; btn.textContent = BTN; btn.style.width = bw + 'px'; btn.style.padding = '0'; btn.style.opacity = '.7'; }
  function tick() {
    if (!Z) return;
    Z.t++; if (Z.arm > 0 && --Z.arm === 0) idle();
    var mu = muted(); if (mu !== Z.mute) { Z.mute = mu; tell({ type: TYPE, event: 'mute', muted: mu }); }      // 本体のほうで M をおした: 広場の音も合わせる
  }
  function open() {
    close();
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0b0818;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、広場も指の操作で始める
    if (muted()) tag.push('mute');      // 広場は自分で音を鳴らすので、消音も伝える
    f.src = 'hiroba.html' + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *';      // * が要る: ファイルをじかに開くと、同じフォルダーの広場も「別の所のページ」とみなされ、* が無いとパッドを調べる命令が断られる
    f.setAttribute('allowfullscreen', '');
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0b0818;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // 広場のページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;      // 指のときは 40 × 32、ふだんは 24 × 22（どちらも、右と下に 4 px あける）
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#efe6ff;background:rgba(20,13,40,.8);border:1px solid #7a6aa8;border-radius:4px;cursor:pointer;opacity:.7;';
    b.onclick = function () {      // 2 回おして戻る（1 回目は、字が変わるだけ。キーが また広場へ届くように、ページへ戻す）
      if (!Z) return;
      if (Z.arm > 0) { quit(); return; }
      Z.arm = ARM; b.textContent = BTN2; b.style.width = 'auto'; b.style.padding = '0 8px'; b.style.opacity = '1';
      try { b.blur(); f.focus(); } catch (e) { }
    };
    box.appendChild(b);
    document.body.appendChild(box);
    try { f.focus(); } catch (e) { }
  }
  function quit() {      // マップの枝道のマスへ戻る（開けなければタイトルへ）
    if (!Z) return;
    close(); Z = null;
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z) return;
    if (d.event === 'play') { if (Z.seen) return; Z.seen = true; if (R.mapRecord) R.mapRecord(IDX, 'B'); if (R.Save && R.Save.now) R.Save.now(); }      // 広場に入った: 「のぞいた」印を覚える（評価ではない。字はどこにも出さない = noRank）
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }      // 「タイトルに戻る」（90_main.js の toTitle が、ここを閉じてタイトルへ）
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // 広場で M をおした: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いた広場からの知らせだけ

  R.Hiroba = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'hiroba'; },
    start: function () {
      Z = { t: 0, arm: 0, mute: muted(), seen: false };
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、広場のページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    draw: function (F, SCALE) {      // iframe のうしろの絵（見えるのは、ひらく前の一瞬だけ）。広場の 3D のじゃまをしないように、ごく軽く: 夜の空と、ふたつの月
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.fillStyle = '#0b0818'; F.fillRect(0, 0, W, H);
      [['#d8445a', 196], ['#6ab8f0', 284]].forEach(function (q) { F.fillStyle = q[0]; F.beginPath(); F.arc(q[1], 104, 26, 0, Math.PI * 2); F.fill(); });
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    state: function () { return Z ? { t: Z.t, open: !!box, seen: Z.seen, src: fr ? fr.src : null } : null; }
  };

  function seat(id, type, title, sub) { return { id: id, ch: 2, side: true, shooter: type, title: title, sub: sub, bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] }; }
  while (R.STAGES.length < IDX) R.STAGES.push(seat('seat' + R.STAGES.length, 'ue', '寄り道', 'SIDE TRIP'));      // 31 番（谷山の空）がまだ無い版の、空の席
  var S = seat('hiroba', 'hiroba', '寄り道　ふたつの月の広場', 'SIDE TRIP  -  PLAZA OF THE TWO MOONS'); S.noRank = true;      // noRank = 評価の無い寄り道（62_map.js: 評価の字のかわりに ★ と「何度でも」）
  R.STAGES.push(S);
})();
