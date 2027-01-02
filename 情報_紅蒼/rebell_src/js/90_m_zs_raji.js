// 寄り道「十二台のおつかい」（第2章 指宿の枝道「先生の作業場」の、さらに先）: 開聞岳へ行く朝。三ノ宮先生が登山バイクを組みあげる間、たまりんが、十二台の小さなラジコンに役を渡して、町から部品をとどける、2D のパズル。STAGES[54]。
//   R.Raji（50_game.js の R.shooterOf が S.shooter === 'raji' で選ぶ）。
//   2027-01-02 の要望:「谷山・指宿の章に寄り道ステージを作成してほしい。内容は、たまりんと行うパズルゲームであり、日常パートのようなものである。２Dでドット絵ベースで作成してほしい。内容はレミングスのような三ノ宮先生の作ってくれたラジコンを動かすパズルゲームにしてほしい。」「Unityベースで作成して欲しい」
//     ユーザーが決めたこと（カード）: 「開聞岳へ行く朝、先生の作業場」。ほか（題・面と役・台詞・地図の場所の名）は、作り手の案。
//   絵と遊びは Unity（2D）で作ってある。それを Web へ書き出し、音と曲といっしょに、1 つの HTML（twelve_errands.html）に組んである。
//   ここは入口だけ（90_m_zr_siomati.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第2章のマップの枝道のマスへ。
//   どこまで進んだか・星は、twelve_errands.html がこの端末に覚える（localStorage の rebell_raji_1_asa。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r54）に入る。
//   番号の決まり: STAGES[54] で固定（62_map.js の CH[1].SIDES・セーブの r54）。53（第7章 第1話）がまだ無い版では、下で空の席を置いて、番号をそろえる。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-raji', PAGE = 'twelve_errands.html', KEY = 'rebell_raji_1_asa', NH = 30, NM = 10;      // NH = 星、NM = 面の数
  var IDX = 54;      // このステージの番号
  var YAMA = [386, 173];      // 山の灯りの場所（09_raji_art.js の絵の中）
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, im = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。置き場は右はし、休みのボタンのすぐ下。右下には、まわすボタンがある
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0a0818;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0a0818;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;top:10vmin;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#fff4d8;background:rgba(28,18,40,.8);border:1px solid #c89048;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる・「マップへ もどる」: 指宿からの枝道のマスへ（開けなければタイトルへ）。続きの場所は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。hosi = 星
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', hosi: num(d.hosi, NH) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); look(); }      // 結びまで見た時と、そのあと星がふえた時: すぐ覚える
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- どこまで進んだか・集めた星を、マップの説明に出す。ページの覚え書き: "1|すんだ面|音|結びを見た|0|星|…（10 面ぶん）"。星は 1・2・4 の足し算（三つの星の、どれを取ったか） ----
  function look() {
    var a = null, n = 0, m = 0, i, v; try { a = (window.localStorage.getItem(KEY) || '').split('|'); } catch (e) { }
    if (!a || a[0] !== '1' || a.length < 5 + NM) return;
    for (i = 0; i < NM; i++) { v = num(a[5 + i], 7); if (v === 7) m++; n += (v & 1) + (v >> 1 & 1) + (v >> 2 & 1); }
    rec = { men: num(a[1], NM), hosi: n, mita: num(a[3], 1), san: m };
  }
  function words(base) {
    if (!rec || !rec.men) return base;
    return !rec.mita ? ['先生が、つぎの部品を待っている。', 'とどけた部品は、十のうち ' + rec.men + '。'] : ['十二台が、ふもとで灯りをならべた日。', rec.hosi >= NH ? '星を、30 ぜんぶ 集めた。' : '集めた星は、30 のうち ' + rec.hosi + '。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[1].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 夕方のふもとで、山へ向けて灯りをならべる十二台（09_raji_art.js。640 × 360 のドット絵） ----
  function art() { var A = window.REBELL_RAJI; if (!im && A) { im = { e: new Image(), ko: new Image(), kao: new Image(), k: A.k }; im.e.src = A.e; im.ko.src = A.ko; im.kao.src = A.kao; } return im && im.e.naturalWidth && im.ko.naturalWidth ? im : null; }
  function ko(F, i, x, y) { var q = im.k[i]; F.drawImage(im.ko, q[0], 0, q[1], q[2], Math.round(x) - q[3], Math.round(y) - q[4], q[1], q[2]); }      // 光の粒 4 つ
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  R.Raji = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'raji'; },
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
      var t = Z ? Z.t : 0, i, u, s;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#0a0818'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!art()) { F.fillStyle = '#2a2050'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.save(); F.scale(0.75, 0.75); F.imageSmoothingEnabled = false; F.drawImage(im.e, 0, 0);
      F.globalCompositeOperation = 'lighter';
      for (i = 0; i < 12; i++) { s = Math.sin(t * (0.05 + 0.02 * star(i + 9)) + i * 1.9); if (s > 0) { F.globalAlpha = s * 0.8; ko(F, i === 11 && (t >> 3) % 5 === 0 ? 0 : 1, 232 + i * 25, 325 + i % 2 * 4); } }      // 十二台の灯り（十二号だけ、ときどき またたく）
      s = Math.sin(t * 0.045); if (s > 0) { F.globalAlpha = s; ko(F, 1, YAMA[0], YAMA[1]); }      // 山からの返事
      for (i = 0; i < 18; i++) { u = (star(i + 90) + t * 0.0011 * (0.7 + 0.6 * star(i + 120))) % 1; F.globalAlpha = Math.sin(u * Math.PI) * 0.8; ko(F, 2 + ((t >> 3) + i & 1), star(i + 150) * 640 + Math.sin(t * 0.02 + i) * 9, 300 - u * 110); }      // 菜の花の上の、光の粒
      F.restore(); F.globalAlpha = 1; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。評価（D〜S）は、ページ（App.cs の Hyouka）が星の数から出したもの
    grade: function () {
      var r = res || { rank: 'D', hosi: 0 }, up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; }, san = rec ? rec.san : 0;
      var rows = [['とどけた 部品', NM + ' 個', 3], ['集めた星', r.hosi + ' / ' + NH, up(r.hosi, 27, 22, 17)], ['星が そろった道', san + ' / ' + NM, up(san, 8, 5, 2)]];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    face: function () { art(); return im && im.kao.naturalWidth ? im.kao : null; },      // クリア画面の顔（たまりん）
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, hosi }）
    debugClear: function (o) { var d = { rank: 'A', hosi: 23 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  function seat(id, type, ch, title, sub) { return { id: id, ch: ch, side: true, shooter: type, title: title, sub: sub, bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] }; }
  while (R.STAGES.length < IDX) R.STAGES.push(seat('seat' + R.STAGES.length, 'raji', 7, '第7章', ''));      // 53 番（第7章 第1話）がまだ無い版の、空の席（どこからも入れない）
  R.STAGES.push(seat('raji', 'raji', 2, '寄り道　十二台のおつかい', 'SIDE TRIP  -  TWELVE ERRANDS'));
})();
