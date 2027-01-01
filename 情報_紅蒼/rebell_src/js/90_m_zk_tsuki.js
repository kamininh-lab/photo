// 第6章 第5話（桜島）「あしたの月」: 紅は月の夜、蒼は青い昼。同じ道に かさなった 二つの時を、かわりながら駆けのぼる 3D アクション。STAGES[46]。
//   R.Tsuki（50_game.js の R.shooterOf が S.shooter === 'tsuki' で選ぶ。月の裏側の R.Tsukiura とは別の物）。
//   2027-01-01 の要望:「同じく第6章のステージの続きを作成して欲しい」
//     ユーザーが選んだこと: 第5話として桜島に置き、「第6章 完」を第5話の後へ移す。遊びは「二つの時を駆ける」。話の芯は「紅い月を見とどける」（帰り道が開くのは、紅い月が初めてのぼる時だけ。失うと知って、紅が自分で帰ると決める）。
//     題・せりふ・「時守」・絵はがき・評価の決まりは、作り手の案。紅い月が なぜ生まれたか、道が なぜ開いたかは、言わない。島の 実際の災害の事も 出さない。
//   ゲームの中身は tomorrow_moon.html（index.html のとなり。rebell_src/stages/tsuki/ の断片と、ほかの話の部品を、tools/make_tsuki.py が 1 つに組む）。会話・絵・曲も、ぜんぶ そちらに入っている。
//   ここは入口だけ（90_m_zh_kawa.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 →（R.END6 がこの話のとき）「第6章 完」（66_chapter_end.js の R.drawEnding6）→ 第6章のマップへ。
//     「第6章 完」を この先の話（外伝）の後へ回したときは、アドレスに nolast を付けて開く。結びは 二人が光へ入る所で終わり、翌朝の一枚は出さない。翌朝だけを見せるのは tomorrow_moon.html#in-last（終わると event 'after'）。
//   途中の区切り・絵はがき・一筆駆け・設定は、tomorrow_moon.html がこの端末に覚える（localStorage の rebell_tsuki_v1。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r46）に入る。
//   番号の決まり: STAGES[46] で固定（62_map.js の CH[5].stages・セーブの r46）。ファイルの名前は 90_m_zj_todoke.js と 90_m_zl_kura.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-tsuki', PAGE = 'tomorrow_moon.html', KEY = 'rebell_tsuki_v1';
  var IDX = 46;      // このステージの番号
  var Z = null, box = null, fr = null, btn = null, res = null, pic = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみに何も置かない（stages/tsuki/page.html の .emb）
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
    if (R.END6 !== 'tsuki') tag.push('nolast');      // 「第6章 完」が この先の話の後にある: 翌朝の一枚は、そちらの後で見せる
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
  function quit() {      // 途中でやめる: 第6章のマップの、桜島のマスへ（開けなければタイトルへ）。区切りは、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    var ch = R.STAGES[IDX].ch - 1;
    if (!(R.openMapCh && R.openMapCh(ch, R.mapNode ? R.mapNode(ch, IDX) : 4, false))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、back = 時が もどった数、cards = 昼と夜が そろった絵はがき（10 のうち）、cross = 紅蒼交錯、m = 四つの ◆
  function tidy(d) { d = d || {}; var m = Array.isArray(d.m) ? d.m : []; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', time: num(d.time, 359999), back: num(d.back, 9999), cards: num(d.cards, 10), cross: num(d.cross, 999), m: [0, 1, 2, 3].map(function (i) { return num(m[i], 3); }) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); }      // 紅い月が のぼった: 評価を すぐ覚える（このあと 結びのとちゅうで どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- 途中の区切りを、マップの説明に出す ----
  // 区切り（stages/tsuki/ts_flow.js の ORDER）→ 区間の名前。はじまり（open）のときは、いつもの説明のまま
  var NAME = { a0: '「海べの道」', a1: '「海べの道」', b0: '「松の林」', mid: '「茶屋の 長いす」', b1: '「松の林」', c0: '「溶岩の谷」', c1: '「溶岩の谷」', c2: '「見張りの灯」', d0: '「色のない坂」', toki: '「時守」', e0: '「展望所」', end: '結び「あしたの月」' }, at = null;
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、いつもの説明のまま）
    var d = null, c; at = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    c = d && typeof d === 'object' && d.s && typeof d.s === 'object' ? d.s.cp : null;
    if (typeof c === 'string' && Object.prototype.hasOwnProperty.call(NAME, c)) at = c;
  }
  try {      // 62_map.js の説明の札（桜島のマスの desc）を、記録に合わせて書きかえる
    var INF = R.MAP_DEBUG.CH[5].INFO.filter(function (q) { return q.name === '桜島'; })[0], base = INF && INF.desc;
    if (base) Object.defineProperty(INF, 'desc', { configurable: true, enumerable: true, get: function () { return at === null ? base : ['区切りまで、進んでいる。', 'つづきは、' + NAME[at] + 'から。']; } });
  } catch (e) { }
  look();

  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  R.Tsuki = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'tsuki'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // クリア画面のうしろの絵: 手をつないで、紅い月を見ている二人（09_tsuki_art.js。ステージの中を写した絵）。ページが開いているあいだは見えないので、描かない（3D のじゃまをしない）
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, x, y, s, u, gr;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#0b1030'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }
      gr = F.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1c1040'); gr.addColorStop(0.6, '#6a2250'); gr.addColorStop(1, '#2a1030'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      if (!pic && window.REBELL_TSUKI_ART) { pic = new Image(); pic.src = window.REBELL_TSUKI_ART.clear; }
      if (pic && pic.complete && pic.naturalWidth) { F.save(); F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'high'; s = 1.035 + 0.02 * Math.sin(t * 0.004); F.drawImage(pic, W / 2 - W * s / 2 + Math.sin(t * 0.0031) * 4, H / 2 - H * s / 2, W * s, H * s); F.restore(); }
      F.save(); F.globalCompositeOperation = 'lighter';      // 時の輪の 金の粉が、月のほうへ ゆっくり のぼる
      for (i = 0; i < 30; i++) { u = (star(i + 7) + t * (0.0009 + star(i + 40) * 0.0008)) % 1; x = star(i + 21) * W + Math.sin(u * 8 + i) * 8 + u * 26; y = 262 - u * 230; F.globalAlpha = 0.8 * Math.sin(u * Math.PI) * (0.6 + 0.4 * Math.sin(t * 0.07 + i * 2)); F.fillStyle = i % 4 ? '#ffd88a' : '#ff9a8a'; F.beginPath(); F.arc(x, y, 0.7 + star(i + 60) * 0.9, 0, Math.PI * 2); F.fill(); }
      F.restore();
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行・◆・評価（D〜S）は、ページ（stages/tsuki/ts_flow.js の FL.grade）が出したもの
    grade: function () {
      var r = res || { rank: 'D', time: 0, back: 0, cards: 0, cross: 0, m: [0, 0, 0, 0] };
      var rows = [['時間', Math.floor(r.time / 60) + ':' + ('0' + r.time % 60).slice(-2), r.m[0]], ['時が もどった', r.back + ' 回', r.m[1]], ['そろった 絵はがき', r.cards + ' / 10', r.m[2]], ['紅蒼交錯', r.cross + ' 回', r.m[3]]];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null, at: at } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, time, back, cards, cross, m }）
    debugClear: function (o) { var d = { rank: 'A', time: 332, back: 4, cards: 7, cross: 6, m: [2, 2, 2, 2] }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  function seat(id, type, title, sub, ch) { return { id: id, ch: ch, side: true, shooter: type, title: title, sub: sub, bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] }; }
  while (R.STAGES.length < IDX) R.STAGES.push(seat('seat' + R.STAGES.length, 'akari', '寄り道', 'SIDE TRIP', 4));      // まだ無い番号の、空の席（どこからも入れない）
  var ME = seat('tsuki', 'tsuki', '第5話　桜島　あしたの月', 'STAGE 5  -  SAKURAJIMA : THE MOON OF TOMORROW', 6); ME.side = false; R.STAGES.push(ME);
})();
