// 寄り道「月待ちの歌」（第5章 志布志の枝道。遊べるのは、志布志をクリアしたあと）: 紅と蒼が紅い月で戦っている、その夜。角崎卿が、志布志の浜で、月の青に引かれて海から上がってくる影の群れを、和歌でしのぐ、2D のサバイバー。STAGES[51]。
//   R.Waka（50_game.js の R.shooterOf が S.shooter === 'waka' で選ぶ）。
//   2027-01-01 の要望:「第５章の寄り道ステージに、寄り道ステージを２dドット絵ベースでunityでヴァンパイアサイバー系のゲームを作成してほしい。主人公は角崎卿であり、武器はいろいろな和歌を強化して戦うゲームである。」
//     ユーザーが決めたこと（カード）: 時は「志布志で月を見上げて待つ夜」（第6話の裏側）。長さは「三幕、各4分ほど」（宵・夜半・暁。負けてもその幕から。終えると終わりのない夜）。本心は「結びの句だけを詠む」（過去のわけは、謎に残す）。
//     ほか（題・歌の選び方と強まり方・技法・本歌取り・影・千鶴との会話・地図の場所の名）は、作り手の案。
//   絵と遊びは Unity（2D）で作ってある。それを Web へ書き出し、音と曲といっしょに、1 つの HTML（moon_vigil.html）に組んである。
//   ここは入口だけ（90_m_zp_haizen.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第5章のマップの枝道のマスへ。
//   どこまで進んだか・星・終わりなき夜の長さは、moon_vigil.html がこの端末に覚える（localStorage の rebell_waka_1_yoru。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r51）に入る。
//   番号の決まり: STAGES[51] で固定（62_map.js の CH[4].SIDES・セーブの r51）。44（島灯りの空）がまだ無い版の空の席は、90_m_zp_haizen.js が置く。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-waka', PAGE = 'moon_vigil.html', KEY = 'rebell_waka_1_yoru', NH = 9, NM = 3;      // NH = 星、NM = 幕の数
  var IDX = 51;      // このステージの番号
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, im = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。置き場は右はしの上のほう。右下には「かわす」「龍」のボタンがある
  var BTN = '×', BTN_TITLE = 'REBELL へもどる', BTN2 = 'もう一度おすと REBELL へもどります', ARM = 240, bw = 24;
  function met() {      // 花札の寄り道で勝っている ＝ 千鶴は名乗っている（90_m_shibushi.js と同じ）
    var k = -1, i, r; for (i = 0; i < R.STAGES.length; i++) if (R.STAGES[i].id === 'hanafuda') k = i;
    r = k >= 0 && G.ranks && G.ranks[k]; return r === 'B' || r === 'A' || r === 'S';
  }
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0c0826;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');
    if (muted()) tag.push('mute');
    if (!met()) tag.push('sirazu');      // 花札の寄り道で、まだ名前を聞いていない: 名札は「？？？」
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0c0826;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;top:19%;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#fff2d0;background:rgba(18,16,48,.8);border:1px solid #c08a4a;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる・「マップへ もどる」: 志布志からの枝道のマスへ（開けなければタイトルへ）。続きの場所は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。hosi = 星
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', hosi: num(d.hosi, NH), best: num(d.best, 999999) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); look(); }      // 結びまで見た時と、そのあと星がふえた時: すぐ覚える
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- どこまで進んだか・集めた星を、マップの説明に出す。ページの覚え書き: "1|進み|音|結びを見た|難しさ|星 3 つ|終わりなき夜の秒|しずめた数|…" ----
  function look() {
    var a = null, n = 0, i; try { a = (window.localStorage.getItem(KEY) || '').split('|'); } catch (e) { }
    if (!a || a[0] !== '1' || a.length < 11) return;
    for (i = 0; i < NM; i++) n += num(a[5 + i], 3);
    rec = { maku: num(a[1], NM), hosi: n, mita: num(a[3], 1), best: num(a[8], 999999), uta: num(a[10], 4095).toString(2).replace(/0/g, '').length };
  }
  function fun(s) { return Math.floor(s / 60) + '分' + ('0' + s % 60).slice(-2) + '秒'; }
  function words(base) {
    if (!rec || !rec.maku) return base;
    if (!rec.mita) return ['舟が月へ発った、その夜のこと。', rec.maku === 1 ? '宵が明け、夜半の月が のぼっている。' : '夜半が明け、暁の月が 待っている。'];
    return ['つまらぬ歌を、ひとつ聞いた。', rec.best > 0 ? '星は 9 のうち ' + rec.hosi + '。いちばん長い夜 ' + fun(rec.best) + '。' : '集めた星は、9 のうち ' + rec.hosi + '。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[4].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 青の消えた月と、明けていく志布志の浜（09_waka_art.js。640 × 360 のドット絵）。月を見上げる角崎卿と、千鶴 ----
  function art() { var A = window.REBELL_WAKA; if (!im && A) { im = { e: new Image(), ko: new Image(), kao: new Image(), k: A.k }; im.e.src = A.e; im.ko.src = A.ko; im.kao.src = A.kao; } return im && im.e.naturalWidth && im.ko.naturalWidth ? im : null; }
  function ko(F, i, x, y) { var q = im.k[i]; F.drawImage(im.ko, q[0], 0, q[1], q[2], Math.round(x) - q[3], Math.round(y) - q[4], q[1], q[2]); }      // i = 0〜3 角崎卿、4・5 千鶴、6〜9 花びら
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  R.Waka = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'waka'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null; art();      // 絵を先に読んでおく
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, u, x, y, hx, s;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#0c0826'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!art()) { F.fillStyle = '#5a5090'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.save(); F.scale(0.75, 0.75); F.imageSmoothingEnabled = false; F.drawImage(im.e, 0, 0);
      for (i = 0; i < 46; i++) {      // 明けていく海のきらめき。月の下ほど多い
        u = star(i * 3 + 1); y = 182 + u * 42; x = i & 1 ? 460 + (star(i * 3 + 2) - 0.5) * (30 + 90 * u) : star(i * 3 + 2) * 640; s = Math.sin(t * (0.02 + 0.03 * star(i + 400)) + i * 2.4);
        if (s > 0.2) { F.globalAlpha = (s - 0.2) * 0.9; F.fillStyle = '#ffe8cc'; F.fillRect(Math.round(x), Math.round(y), 2 + Math.round(u * 4), 1); }
      }
      F.globalAlpha = 1; ko(F, 4 + ((t / 46 & 3) === 0 ? 0 : 1), 86, 262); ko(F, [0, 1, 2, 3][Math.min(3, Math.floor(t / 14))], 548, 268);
      for (i = 0; i < 12; i++) { u = (star(i + 90) + t * 0.0009 * (0.7 + 0.6 * star(i + 120))) % 1; F.globalAlpha = 0.85; ko(F, 6 + ((t >> 3) + i) % 4, star(i + 150) * 740 - u * 130 + Math.sin(t * 0.03 + i) * 9, u * 384 - 12); }
      F.restore(); F.globalAlpha = 1; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。評価（D〜S）は、ページ（App.cs の Hyouka）が星の数から出したもの
    grade: function () {
      var r = res || { rank: 'D', hosi: 0 }, up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; }, u = rec ? rec.uta : 0;
      var rows = [['しのいだ 夜', '宵・夜半・暁', 3], ['集めた星', r.hosi + ' / ' + NH, up(r.hosi, 9, 7, 4)], ['歌の帖', u + ' / 12 首', up(u, 12, 8, 4)]];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    face: function () { art(); return im && im.kao.naturalWidth ? im.kao : null; },      // クリア画面の顔（角崎卿）
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, hosi }）
    debugClear: function (o) { var d = { rank: 'A', hosi: 7, best: 0 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({ id: 'waka', ch: 5, side: true, shooter: 'waka', title: '寄り道　月待ちの歌', sub: 'SIDE TRIP  -  MOON VIGIL', bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] });
})();
