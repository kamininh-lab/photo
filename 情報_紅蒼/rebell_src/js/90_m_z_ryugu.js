// 寄り道「竜宮の海へ」（第2章 第4話 指宿の枝道）: 紅と蒼が、息を分けあって、朝の海の深い所までもぐる 3D のステージ。STAGES[36]。
//   R.Ryugu（50_game.js の R.shooterOf が S.shooter === 'ryugu' で選ぶ）。
//   2026-12-29 の要望:「第2章の4ステージの寄り道コースをUNITY経由で作成したい。題材等を質問し、ステージに適したゲームステージを作成せよ」→「指宿で。作業は一任する」
//     ユーザーが選んだこと: 指宿であること。題材（岬の竜宮の言い伝え・ウミガメ）・息と交代の遊び・六つの場面・大潮の輪と曲・箱をあけるか おいていくか・台詞は、一任されて私が決めた。
//     岬の竜宮の言い伝えと、貝がらに願いを書く習わし・ウミガメが来る浜は、調べて確かめたこと（出典は art/ゲーム設計/寄り道_竜宮の海_設計_2026-12-29.md）。竜宮をだれが作ったか・箱の中身は、言わない。
//   3D は Unity で作ってある（rebell_src/unity/ryugu/ = プロジェクトの写し）。それを Web へ書き出し、会話・画面の字・曲（rebell_src/stages/ryugu/）といっしょに、tools/make_ryugu.py が ryugu_sea.html の 1 つに組む。
//   ここは入口だけ（90_m_ue.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第2章のマップの枝道のマスへ。
//   続きの場所・ひろった願い・設定は、ryugu_sea.html がこの端末に覚える（localStorage の rebell_ryugu1 と rebell_ryugu_opt1。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r36）に入る。
//     36 番からの評価があると、つづきコードは 32 文字の形（版 7）になる（64_save.js）。
//   番号の決まり: STAGES[36] で固定（62_map.js の CH[1].SIDES・セーブの r36）。ファイルの名前は 90_m_y_shiro.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, PI2 = Math.PI * 2, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-ryugu', PAGE = 'ryugu_sea.html', KEY = 'rebell_ryugu1', NW = 24, NF = 8, NR = 46;      // NW 貝・NF 生き物・NR 大潮の輪の数
  var IDX = R.STAGES.length;      // このステージの番号（36）
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみ（28 × 26 px、指のときは 44 × 36 px）に何も置かない（stages/ryugu/page.html の .emb）
  var BTN = '×', BTN_TITLE = 'REBELL へもどる', BTN2 = 'もう一度おすと REBELL へもどります', ARM = 240, bw = 24;
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; fr = null; btn = null; try { window.focus(); } catch (e) { } }
  function muted() { try { return !!(window.REBELL_AUDIO && window.REBELL_AUDIO.isMuted()); } catch (e) { return false; } }      // 本体で音を消している（M キー）
  function setMuted(b) { try { var A = window.REBELL_AUDIO; if (A && A.setMuted && A.isMuted() !== b) A.setMuted(b); } catch (e) { } }
  function tell(msg) { try { if (fr && fr.contentWindow) fr.contentWindow.postMessage(msg, '*'); } catch (e) { } }
  function calm() { if (!btn) return; btn.textContent = BTN; btn.style.width = bw + 'px'; btn.style.padding = '0'; btn.style.opacity = '.7'; }
  function tick() {
    if (!Z) return;
    Z.t++; if (Z.arm > 0 && --Z.arm === 0) calm();
    var mu = muted(); if (mu !== Z.mute) { Z.mute = mu; tell({ type: TYPE, event: 'mute', muted: mu }); }      // 本体のほうで M をおした: ページの音も合わせる
  }
  function open() {
    close();
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0b2f4a;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0b2f4a;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#eaf4ff;background:rgba(8,40,62,.8);border:1px solid #7fc4d2;border-radius:4px;cursor:pointer;opacity:.7;';
    b.onclick = function () {      // 2 回おして戻る（1 回目は、字が変わるだけ。キーがまたページへ届くように、戻しておく）
      if (!Z) return;
      if (Z.arm > 0) { quit(); return; }
      Z.arm = ARM; b.textContent = BTN2; b.style.width = 'auto'; b.style.padding = '0 8px'; b.style.opacity = '1';
      try { b.blur(); f.focus(); } catch (e) { }
    };
    box.appendChild(b);
    document.body.appendChild(box);
    try { f.focus(); } catch (e) { }
  }
  function quit() {      // 途中でやめる・見おえたあとの「マップへもどる」: 指宿からの枝道のマスへ（開けなければタイトルへ）。続きの場所は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。shells = 貝、friends = 助けた生き物、perfects = 息をそろえた交代、chain = つづけてくぐった輪、time = 秒
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', shells: num(d.shells, NW), friends: num(d.friends, NF), perfects: num(d.perfects, 999), chain: num(d.chain, NR), time: num(d.time, 59999) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.rec) note(d.rec);
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); }      // 評価が決まった: すぐ覚える（このあと、どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }      // 「タイトルに戻る」（90_main.js の toTitle が、ここを閉じてタイトルへ）
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで M をおした: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- ひろった願いの数を、マップの説明に出す ----
  function bits(m) { var n = 0; for (m = m & 0xffffff; m; m >>>= 1) n += m & 1; return n; }
  function note(q) { if (!q || typeof q !== 'object') return; var w = num(q.wishes, NW); rec = { wishes: rec ? Math.max(rec.wishes, w) : w, clear: !!q.clear || !!(rec && rec.clear), run: !!q.run }; }
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、知らせで来た分だけ）
    var d = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    if (d && typeof d === 'object' && d.rec && typeof d.rec === 'object') note({ wishes: bits(num(d.rec.wishes, 0xffffff)), clear: d.rec.clear, run: d.run && typeof d.run === 'object' });
  }
  function words(base) {
    if (!rec || !(rec.wishes || rec.clear || rec.run)) return base;
    return [rec.wishes >= NW ? '海にしずんだ願いを、24 ぜんぶ ひろった。' : 'ひろった願いは、24 のうち ' + rec.wishes + '。', rec.run ? 'とちゅうから、つづきを泳げる。' : rec.wishes >= NW ? '朝の海は、いつもと同じように光っている。' : rec.clear ? '海の中で、まだ光っている貝がある。' : '朝の海の、ずっと深い所まで。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[1].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  // ウミガメの影（右向き。k = はばたき −1〜1、s = 大きさ）
  function turtle(F, x, y, s, k, a, c) {
    F.save(); F.translate(x, y); F.rotate(-0.10 + 0.05 * k); F.scale(s, s); F.globalAlpha = a; F.fillStyle = c;
    F.beginPath(); F.moveTo(9, 2); F.quadraticCurveTo(4, 10 + 13 * k, -12, 14 + 17 * k); F.quadraticCurveTo(-7, 7 + 9 * k, -2, 3); F.fill();      // 手前の前びれ
    F.beginPath(); F.moveTo(-15, 2); F.quadraticCurveTo(-22, 5 - 3 * k, -28, 9 - 6 * k); F.quadraticCurveTo(-22, 1, -14, -1); F.fill();      // 後ろびれ
    F.beginPath(); F.moveTo(18, -1); F.bezierCurveTo(13, -11, -10, -13, -20, 1); F.bezierCurveTo(-10, 7, 11, 7, 18, -1); F.fill();      // 甲ら
    F.beginPath(); F.ellipse(23, -2.4, 6.4, 4.3, -0.16, 0, PI2); F.fill();
    F.globalAlpha = a * 0.55; F.beginPath(); F.moveTo(11, -5); F.quadraticCurveTo(6, -16 - 9 * k, -8, -19 - 15 * k); F.quadraticCurveTo(-3, -10, 2, -7); F.fill();      // 奥の前びれ
    F.restore();
  }

  R.Ryugu = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'ryugu'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // クリア画面のうしろの絵: 朝の光がさしこむ海の中を、ウミガメの影がゆっくり渡っていく。底の灯は、ひろった貝の数だけともる。ページが開いているあいだは見えないので、描かない（3D のじゃまをしない）
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, k, u, x, y, s, gr, a, n = res ? res.shells : 0;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#0b2f4a'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }
      gr = F.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#d9fbf0'); gr.addColorStop(0.14, '#8fe3e2'); gr.addColorStop(0.42, '#3fa9c9'); gr.addColorStop(0.74, '#1f6c9f'); gr.addColorStop(1, '#174a78'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      F.save(); F.globalCompositeOperation = 'lighter';      // 水面のゆらめきと、さしこむ光
      for (i = 0; i < 9; i++) { x = 26 + i * 54 + Math.sin(t * 0.007 + i * 2.1) * 16; a = 0.10 + 0.07 * Math.sin(t * 0.013 + i * 1.7); gr = F.createLinearGradient(0, 0, 0, 236); gr.addColorStop(0, 'rgba(236,255,244,' + (a * 2.2).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(160,240,240,0)'); F.fillStyle = gr; F.beginPath(); F.moveTo(x - 9, 0); F.lineTo(x + 11, 0); F.lineTo(x + 52 + star(i) * 30, 236); F.lineTo(x + 4, 236); F.fill(); }
      F.strokeStyle = 'rgba(255,255,255,.5)'; F.lineWidth = 1.3; for (k = 0; k < 3; k++) { F.globalAlpha = 0.6 - k * 0.17; F.beginPath(); for (i = 0; i <= 48; i++) { x = i * 10; y = 7 + k * 8 + Math.sin(i * 0.62 + t * 0.021 + k * 2) * 2.4 + Math.sin(i * 0.23 - t * 0.013 + k) * 2.2; if (i) F.lineTo(x, y); else F.moveTo(x, y); } F.stroke(); }
      F.restore();
      for (k = 0; k < 3; k++) { F.fillStyle = ['rgba(38,118,160,.55)', 'rgba(24,88,134,.75)', '#123f68'][k]; F.beginPath(); F.moveTo(0, H); for (i = 0; i <= 32; i++) { u = i / 32; x = u * W; y = 214 + k * 17 - Math.pow(Math.abs(u - 0.5) * 2, 2.4) * (96 - k * 26) - Math.sin(u * 19 + k * 2.4) * (7 - k * 1.6) - star(i + k * 40) * 5; F.lineTo(x, y); } F.lineTo(W, H); F.fill(); }      // 溶岩の岩かげ（両がわが高い）
      F.save(); F.globalCompositeOperation = 'lighter';      // 竜宮の灯。24 のうち、ひろった貝の数だけともる
      for (i = 0; i < NW; i++) { u = (i + 0.5) / NW; x = 34 + u * 412; y = 246 - Math.sin(u * Math.PI) * 9 + (i % 2) * 7; a = i < n ? 0.85 + 0.15 * Math.sin(t * 0.05 + i * 1.9) : 0.10; s = i < n ? 9 : 5; gr = F.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, 'rgba(255,250,214,' + a.toFixed(3) + ')'); gr.addColorStop(0.28, 'rgba(255,206,120,' + (a * 0.72).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,160,70,0)'); F.fillStyle = gr; F.beginPath(); F.arc(x, y, s, 0, PI2); F.fill(); }
      F.restore();
      for (i = 0; i < 26; i++) { u = (star(i + 60) + t * 0.0006 * (0.6 + star(i + 90))) % 1; x = ((star(i + 30) + t * 0.0011) % 1) * 560 - 40; y = 66 + star(i + 120) * 70 + Math.sin(t * 0.03 + i) * 3; F.save(); F.translate(x, y); F.globalAlpha = 0.42; F.fillStyle = '#e9fff8'; F.beginPath(); F.ellipse(0, 0, 4.4, 1.35, 0, 0, PI2); F.fill(); F.beginPath(); F.moveTo(-3.6, 0); F.lineTo(-7, -2); F.lineTo(-7, 2); F.fill(); F.restore(); }      // 小さな魚の群れ
      x = ((t * 0.32) % 640) - 80; turtle(F, x, 128 - x * 0.09 + Math.sin(t * 0.022) * 5, 1.9, Math.sin(t * 0.042), 0.92, '#0f4465'); x = ((t * 0.21 + 330) % 700) - 90; turtle(F, x, 92 - x * 0.05 + Math.sin(t * 0.018 + 2) * 4, 0.95, Math.sin(t * 0.05 + 1.3), 0.5, '#1c6a8d');
      F.fillStyle = '#f2fffb'; for (i = 0; i < 34; i++) { u = (star(i + 200) + t * (0.0016 + 0.0016 * star(i + 240))) % 1; s = 0.6 + star(i + 280) * 1.7; F.globalAlpha = 0.62 * Math.sin(u * Math.PI); F.beginPath(); F.arc(star(i + 320) * W + Math.sin(u * 14 + i) * 5, H - u * H, s, 0, PI2); F.fill(); } F.globalAlpha = 1;      // のぼっていく泡
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行の名前は、ページの結果の窓（stages/ryugu/hud.js の H.result）と同じ。評価（D〜S）は、ページ（Unity の Score.cs）が出したもの
    grade: function () {
      var r = res || { rank: 'D', shells: 0, friends: 0, perfects: 0, chain: 0, time: 0 }, dot = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; };
      var rows = [
        ['ひろった貝', r.shells + ' / ' + NW, dot(r.shells, 22, 15, 8)],
        ['助けた生き物', r.friends + ' / ' + NF, dot(r.friends, 7, 5, 2)],
        ['息をそろえた交代', r.perfects + ' 回', dot(r.perfects, 10, 5, 2)],
        ['つづけてくぐった輪', r.chain + ' / ' + NR, dot(r.chain, 26, 14, 6)],
        ['泳いだ時間', clock(r.time), !r.time ? 0 : r.time <= 960 ? 3 : r.time <= 1380 ? 2 : r.time <= 1800 ? 1 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, shells, friends, perfects, chain, time }）
    debugClear: function (o) { var d = { rank: 'A', shells: 19, friends: 6, perfects: 8, chain: 27, time: 640 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'ryugu', ch: 2, side: true, shooter: 'ryugu', title: '寄り道　竜宮の海へ', sub: 'SIDE TRIP  -  INTO THE SEA OF RYUGU', bgm: 'moon', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
