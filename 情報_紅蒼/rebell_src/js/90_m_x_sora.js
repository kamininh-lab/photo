// 第6章 第2話（空）「つながれた風」: 紅い月がのぼるまえの、昼の鹿児島市。帝国の見張り凧の糸を切り、紅と蒼が 風だけで飛ぶ 3D。STAGES[34]。
//   R.Sora（50_game.js の R.shooterOf が S.shooter === 'sora' で選ぶ）。
//   2026-12-27 の要望:「つながれた風をステージ２として別ファイルとして用意、実装してほしい」（その前に、3 つの案から「糸を切って飛ぶ」を選び、1 区間だけの試し飛びを作った）。
//     ユーザーが選んだこと: 紅の迷いは「言いかけて、やめる」（「ここに いたら……。ううん、なんでもない。」だけ。四角の名は出さない）／ 風を糸で留めている兵には、一言だけ言わせる（「つないで おけば、なくさずに すむ。」）。
//     帝国の凧がトンビに化けていること・二つめのかけらを本物のトンビが運んでいること・題と札の言葉は、私の解釈。紋章と旗は、原画（帝国の紋章・帝国の旗）から写した。
//   ゲームの中身は sky_wind.html（index.html のとなり。rebell_src/stages/sora/ の断片を、tools/make_sora.py が 1 つに組む）。会話・絵・曲も、ぜんぶ そちらに入っている。
//   ここは入口だけ（90_m_w_school.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第6章のマップへ。
//   途中の区切り・風の羽・設定は、sky_wind.html がこの端末に覚える（localStorage の rebell_sora_v1。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r34）に入る。
//   番号の決まり: STAGES[34] で固定（62_map.js の CH[5].stages・セーブの r34）。ファイルの名前は 90_m_w_school.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, PI2 = Math.PI * 2, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-sora', PAGE = 'sky_wind.html', KEY = 'rebell_sora_v1', NH = 12;      // NH = 風の羽の数
  var IDX = R.STAGES.length;      // このステージの番号（34）
  var Z = null, box = null, fr = null, btn = null, res = null, pic = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみに何も置かない（stages/sora/page.html の .emb）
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0e1a3a;';
    var f = fr = document.createElement('iframe'), tag = ['in'];      // in = 本体の中で開いた（ページは、このしるしがあるときだけ、終わりを知らせてくる）
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + '#' + tag.join('-'); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 90_m_w_school.js と同じ
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0e1a3a;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#eaf4ff;background:rgba(14,26,58,.8);border:1px solid #7d95c8;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる: 第6章のマップの、空のマスへ（開けなければタイトルへ）。区切りは、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    var ch = R.STAGES[IDX].ch - 1;
    if (!(R.openMapCh && R.openMapCh(ch, R.mapNode ? R.mapNode(ch, IDX) : 1, false))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、down = 下に着いた回数、snare = 糸にからまった回数、hane = 風の羽、one = 一太刀で切った糸
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', time: num(d.time, 359999), down: num(d.down, 999), snare: num(d.snare, 999), hane: num(d.hane, NH), one: num(d.one, 3) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); }      // かけらを つかんだ: 評価を すぐ覚える（このあと 結びのとちゅうで どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- 途中の区切りを、マップの説明に出す ----
  // 区切り（stages/sora/so_flow.js の ORDER）→ 区間の名前（stages/sora/so_talk.js の UP.NAMES と同じ）。はじまり（open）のときは、いつもの説明のまま
  var NAME = { tie: 'つながれた風', town: '一の風「街の熱」', cliff: '二の風「城山の崖」', high: '三の風「桜島の風」', nagi: 'なぎ「三本の糸」', dive: '終「つないだ手」', ride: '終「つないだ手」' }, at = null;
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、いつもの説明のまま）
    var d = null, c; at = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    c = d && typeof d === 'object' && d.s && typeof d.s === 'object' ? d.s.cp : null;
    if (typeof c === 'string' && Object.prototype.hasOwnProperty.call(NAME, c)) at = c;
  }
  try {      // 62_map.js の説明の札（空のマスの desc）を、記録に合わせて書きかえる
    var INF = R.MAP_DEBUG.CH[5].INFO.filter(function (q) { return q.name === '空'; })[0], base = INF && INF.desc;
    if (base) Object.defineProperty(INF, 'desc', { configurable: true, enumerable: true, get: function () { return at === null ? base : ['区切りまで、進んでいる。', 'つづきは、' + NAME[at] + 'から。']; } });
  } catch (e) { }
  look();

  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function two(v) { return ('0' + v).slice(-2); }
  function clock(s) { var h = Math.floor(s / 3600); return (h ? h + ':' + two(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + two(s % 60); }

  R.Sora = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'sora'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // クリア画面のうしろの絵: 風のもどった、城山の展望所からの眺め（09_sora_art.js。ステージの中を写した絵）。ページが開いているあいだは見えないので、描かない（3D のじゃまをしない）
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, k, x, y, a, gr, s;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#0e1a3a'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }
      gr = F.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2f6fc0'); gr.addColorStop(0.5, '#a5d3f4'); gr.addColorStop(0.52, '#3f7fb4'); gr.addColorStop(1, '#8fa6a8'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      if (!pic && window.REBELL_SORA_ART) { pic = new Image(); pic.src = window.REBELL_SORA_ART.clear; }
      if (pic && pic.complete && pic.naturalWidth) { F.save(); F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'high'; s = 1.035 + 0.02 * Math.sin(t * 0.004); x = W / 2 - W * s / 2 + Math.sin(t * 0.0031) * 4; F.drawImage(pic, x, H / 2 - H * s / 2, W * s, H * s); F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.45; F.drawImage(pic, x, H / 2 - H * s / 2, W * s, H * s); F.restore(); }      // 上に、暗い膜と評価の窓がかさなる（60_hud.js）ので、明るめに描く
      F.save(); F.lineCap = 'round';      // もどってきた風のすじと、風に乗る光のつぶ
      for (i = 0; i < 7; i++) { a = (star(i + 7) + t * (0.0016 + star(i + 40) * 0.0012)) % 1; y = 26 + star(i + 21) * 150; F.lineWidth = 0.7 + star(i + 3) * 0.7; for (k = 0; k < 14; k++) { x = (a * 1.5 - 0.25) * W - k * 6; F.globalAlpha = 0.34 * Math.sin(a * Math.PI) * (1 - k / 14); F.strokeStyle = '#ffffff'; F.beginPath(); F.moveTo(x, y + Math.sin(x * 0.021 + i * 2) * 7); F.lineTo(x - 6.5, y + Math.sin((x - 6.5) * 0.021 + i * 2) * 7); F.stroke(); } }
      F.globalCompositeOperation = 'lighter';
      for (i = 0; i < 34; i++) { a = (star(i + 90) + t * (0.0011 + star(i + 30) * 0.0014)) % 1; x = (a * 1.2 - 0.1) * W; y = 40 + star(i) * 200 + Math.sin(x * 0.02 + i) * 9; s = 0.9 + star(i + 60) * 1.9; F.globalAlpha = Math.sin(a * Math.PI) * 0.7; gr = F.createRadialGradient(x, y, 0, x, y, s * 2.4); gr.addColorStop(0, 'rgba(255,250,222,.95)'); gr.addColorStop(0.35, 'rgba(255,222,132,.5)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); F.fillStyle = gr; F.beginPath(); F.arc(x, y, s * 2.4, 0, PI2); F.fill(); }
      F.restore();
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行と ◆ の線は、ページの結果の窓（stages/sora/so_flow.js の W.grade）と同じ。評価（D〜S）は、ページが出したもの
    grade: function () {
      var r = res || { rank: 'D', time: 0, down: 0, snare: 0, hane: 0, one: 0 };
      var rows = [
        ['かかった時間', clock(r.time), !res ? 0 : r.time < 330 ? 3 : r.time < 450 ? 2 : r.time < 660 ? 1 : 0],
        ['下に着いた回数', r.down + ' 回', !res ? 0 : r.down === 0 ? 3 : r.down < 3 ? 2 : r.down < 6 ? 1 : 0],
        ['からまった回数', r.snare + ' 回', !res ? 0 : r.snare === 0 ? 3 : r.snare < 2 ? 2 : r.snare < 4 ? 1 : 0],
        ['風の羽', r.hane + ' / ' + NH, r.hane >= 10 ? 3 : r.hane >= 6 ? 2 : r.hane >= 3 ? 1 : 0],
        ['一太刀で切った糸', r.one + ' / 3', r.one]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null, at: at } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, time, down, snare, hane, one }）
    debugClear: function (o) { var d = { rank: 'A', time: 352, down: 1, snare: 0, hane: 7, one: 2 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'sora', ch: 6, shooter: 'sora', title: '第2話　空　つながれた風', sub: 'STAGE 2  -  THE SKY : TETHERED WINDS', bgm: 'hiru', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
