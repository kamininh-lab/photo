// 第6章の外伝「白い頁」: 時の道。時を操る巫女・このみ姫と、さっきの自分（こだま）を重ねながら、姫の六つの思い出を渡って帰る 3D。STAGES[48]。
//   R.Kodama（50_game.js の R.shooterOf が S.shooter === 'kodama' で選ぶ）。
//   2027-01-01 の要望:「第6章完の前に、外伝を入れて欲しい。これは脱出したこのみ姫が関わるステージであり、このみ姫は時を操る巫女の設定である。この時を操り、主人公は時空を超えて旅ができる設定にしたい。」
//     ユーザーが選んだこと: 遊びは「こだま」（動いて、巻きもどして、さっきの自分と共に戦う）。結びは「姫が自分で残る」。時を使うたび「姫の思い出が一つ消える」。
//     題・せりふ・六つの思い出・評価の決まりは、作り手の案。扉が なぜ一度だけ開くか、このあと姫がどうなるかは、言わない。
//   ゲームの中身は white_page.html（index.html のとなり。rebell_src/stages/kodama/ の断片と、ほかの話の部品を、tools/make_kodama.py が 1 つに組む）。会話・絵・曲も、ぜんぶ そちらに入っている。
//   ここは入口だけ（90_m_zh_kawa.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 →「第6章 完」（66_chapter_end.js の R.END6・R.drawEnding6）→ 第6章のマップへ。
//   途中の場面・しおり・残した色・設定は、white_page.html がこの端末に覚える（localStorage の rebell_kodama_v1。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r48）に入る。
//   番号の決まり: STAGES[48] で固定（62_map.js の CH[5].GAI・セーブの r48）。まだ無い番号（46）は、空の席のまま。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-kodama', PAGE = 'white_page.html', KEY = 'rebell_kodama_v1';
  var IDX = 48;      // このステージの番号
  var Z = null, box = null, fr = null, btn = null, res = null, pic = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみに何も置かない（stages/kodama/page.html の .emb）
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0b1030;';
    var f = fr = document.createElement('iframe'), tag = ['in'];      // in = 本体の中で開いた（ページは、このしるしがあるときだけ、終わりを知らせてくる）
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + '#' + tag.join('-'); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 90_m_w_school.js と同じ
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0b1030;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#fff3e4;background:rgba(11,16,48,.8);border:1px solid #a58fc0;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる: 第6章のマップの、外伝のマスへ（開けなければタイトルへ）。場面は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    var ch = R.STAGES[IDX].ch - 1;
    if (!(R.openMapCh && R.openMapCh(ch, R.mapNode ? R.mapNode(ch, IDX) : 4, false))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、keep = 色の残った思い出（6 のうち）、marks = しおり（6 のうち）、redo = 書きなおした数、p = 四つの ◆
  function tidy(d) { d = d || {}; var p = Array.isArray(d.p) ? d.p : []; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', time: num(d.time, 359999), keep: num(d.keep, 6), marks: num(d.marks, 6), redo: num(d.redo, 9999), p: [0, 1, 2, 3].map(function (i) { return num(p[i], 3); }) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); }      // 結びまで来た: 評価を すぐ覚える（このあと、結果の画面で どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- 途中の区切りを、マップの説明に出す ----
  // 場面（stages/kodama/ko_app.js の ORDER）→ 名前。はじまり（op）のときは、いつもの説明のまま
  var NAME = { '0': '「はじめての海」', '1': '「雨の日の傘」', '2': '「大きな木の声」', naka: '「木の下」', '3': '「夜の花火」', '4': '「帰り道の灯」', '5': '「ふたりの顔」', wakare: '「扉の前」', '6': '「白い頁」', end: '「出口」' }, at = null;
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、いつもの説明のまま）
    var d = null, c; at = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    c = d && typeof d === 'object' && d.s && typeof d.s === 'object' ? d.s.cp : null;
    if (typeof c === 'string' && Object.prototype.hasOwnProperty.call(NAME, c)) at = c;
  }
  try {      // 62_map.js の説明の札（第6章の外伝のマスの desc）を、記録に合わせて書きかえる
    var INF = R.MAP_DEBUG.CH[5].GAI.info, base = INF && INF.desc;
    if (base) Object.defineProperty(INF, 'desc', { configurable: true, enumerable: true, get: function () { return at === null ? base : ['時の道の、とちゅうにいる。', 'つづきは、' + NAME[at] + 'から。']; } });
  } catch (e) { }
  look();

  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  R.Kodama = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'kodama'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // クリア画面のうしろの絵: 扉が閉じたあとの、ひとりの姫（09_kodama_art.js。ステージの中を写した絵）。ページが開いているあいだは見えないので、描かない（3D のじゃまをしない）
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, x, y, a, s, u;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#0b1030'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.fillStyle = '#b9b7bd'; F.fillRect(0, 0, W, H);
      if (!pic && window.REBELL_KODAMA_ART) { pic = new Image(); pic.src = window.REBELL_KODAMA_ART.clear; }
      if (pic && pic.complete && pic.naturalWidth) { F.save(); F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'high'; s = 1.035 + 0.02 * Math.sin(t * 0.004); F.drawImage(pic, W / 2 - W * s / 2 + Math.sin(t * 0.0031) * 4, H / 2 - H * s / 2, W * s, H * s); F.restore(); }
      F.save();      // 白い頁が、ゆっくり舞いあがっていく
      for (i = 0; i < 16; i++) { u = (star(i + 7) + t * (0.0007 + star(i + 40) * 0.0007)) % 1; x = star(i + 21) * W + Math.sin(u * 7 + i) * 14; y = 250 - u * 260; a = t * 0.02 + i * 1.7; s = 2.4 + star(i + 60) * 3; F.save(); F.globalAlpha = 0.85 * Math.sin(u * Math.PI); F.translate(x, y); F.rotate(Math.sin(a * 0.6) * 0.7); F.scale(Math.cos(a), 1); F.fillStyle = '#fffaf0'; F.fillRect(-s * 0.7, -s, s * 1.4, s * 2); F.restore(); }
      F.restore();
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。◆ と評価（D〜S）は、ページ（stages/kodama/ko_app.js の grade）が出したもの
    grade: function () {
      var r = res || { rank: 'D', time: 0, keep: 0, marks: 0, redo: 0, p: [0, 0, 0, 0] };
      var rows = [['残った色', r.keep + ' / 6', r.p[0]], ['見つけた しおり', r.marks + ' / 6', r.p[1]], ['書きなおし', r.redo + ' 回', r.p[2]], ['時間', Math.floor(r.time / 60) + ':' + ('0' + r.time % 60).slice(-2), r.p[3]]];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null, at: at } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, time, keep, marks, redo, p }）
    debugClear: function (o) { var d = { rank: 'A', time: 612, keep: 4, marks: 3, redo: 3, p: [2, 2, 2, 2] }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  // ---- 「第6章 完」のあとの、翌朝の一枚 ----
  // 第5話「桜島」（STAGES[46]、id 'tsuki'）のページが、言葉のない短い場面を持っている（tomorrow_moon.html#in-last。終わると event 'after'）。そのページが無い版・開けない時は、すぐ地図へ
  var af = null;
  function afterEnd() { if (!af) return; var q = af; af = null; clearTimeout(q.tm); if (q.el.parentNode) q.el.parentNode.removeChild(q.el); try { window.focus(); } catch (e) { } q.to(); }
  R.after6 = function (to) {
    var S = R.STAGES[46]; if (af) return true; if (R.END6 !== 'kodama' || !S || S.id !== 'tsuki') return false;
    var d = document.createElement('div'), f = document.createElement('iframe'), b = document.createElement('button');
    d.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0b1030;'; f.src = 'tomorrow_moon.html#in-last' + (muted() ? '-mute' : ''); f.allow = 'autoplay *'; f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0b1030;';
    b.type = 'button'; b.textContent = 'とばす'; b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;height:32px;padding:0 12px;font:13px/30px ' + FONT + ';color:#fff3e4;background:rgba(11,16,48,.7);border:1px solid #a58fc0;border-radius:4px;cursor:pointer;opacity:.7;'; b.onclick = afterEnd;
    d.appendChild(f); d.appendChild(b); document.body.appendChild(d); af = { el: d, fr: f, to: to, tm: setTimeout(afterEnd, 90000) }; R.bgm(null); return true;      // 読めない時も、90 秒で地図へ
  };
  window.addEventListener('message', function (e) { if (af && e && e.source === af.fr.contentWindow && e.data && e.data.type === 'rebell-tsuki' && e.data.event === 'after') afterEnd(); });

  function seat(id, type, title, sub, ch) { return { id: id, ch: ch, side: true, shooter: type, title: title, sub: sub, bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] }; }
  while (R.STAGES.length < IDX) R.STAGES.push(seat('seat' + R.STAGES.length, 'akari', '寄り道', 'SIDE TRIP', 4));      // まだ無い番号の、空の席（どこからも入れない）
  var ME = seat('kodama', 'kodama', '外伝　白い頁', 'SIDE STORY  -  THE BLANK PAGE', 6); ME.side = false; R.STAGES.push(ME);
})();
