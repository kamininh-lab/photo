// 第7章 第1話（吹上浜）「消えない灯」（題は仮）: 帝国の灯りに守られて、だれも夜を見なくなった浜の町。紅と蒼が町の声を聞き、消えない灯りの番人「灯守」と向きあう、2DHD の RPG。STAGES[53]。
//   R.Hama（50_game.js の R.shooterOf が S.shooter === 'hama' で選ぶ）。
//   2027-01-02 の要望:「第7章のステージ1にUnityでオクトパストラベラーのような2DHDのRPGステージを作成して欲しい。」
//     ユーザーが決めたこと: 芯は「帝国に守られた浜の町」、仲間は「二人で始まり、四人へ」、色合いと雰囲気（途中の絵）、歩く・話す・戦うの手ごたえ、「敵や村人のドット絵は作り込むこと」。
//     題・灯守や澪の名・台詞・戦いの仕掛け・評価の決まりは、作り手の案。四角のゆくえと、沖で返事をしたのがだれかは、決めていないので言わない。実際の災害の事も出さない。
//   遊びと絵は Unity（ドット絵の人を、立体の箱庭に立たせた 2DHD）で作ってある。それを Web へ書き出し、音と曲といっしょに、1 つの HTML（lamp_shore.html）に組んである（tools/make_hama.py）。
//   ここは入口だけ（90_m_zk_tsuki.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、第7章のマップへ。
//     いつもの STAGE CLEAR の画面は出さない: 同じ 4 つの項目と評価を、ページの結び（夜明けの浜）で見せているので、二度つづけて見せることになるため（いつもの画面も出すときは KURIA を true に）。
//   どこまで進んだか・聞いた声・落としもの・いちばん良い成績は、lamp_shore.html がこの端末に覚える（localStorage の rebell_hama_1_*。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r53）に入る。
//   番号の決まり: STAGES[53] で固定（62_map.js の CH[6].stages・セーブの r53）。ファイルの名前は 90_m_zr_siomati.js（52）のあと、90_m_zs_*（54 から）の前。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-hama', PAGE = 'lamp_shore.html', KEY = 'rebell_hama_1_', NH = 20, OWARI = 13;      // NH = 光の数、OWARI = 記録の番号の、さいご（App.cs の Kiroku）
  var IDX = 53, KURIA = false;      // IDX = このステージの番号、KURIA = いつもの STAGE CLEAR の画面も出す
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。置き場は右下のすみ（会話の枠の外）
  var BTN = '×', BTN_TITLE = 'REBELL へもどる', BTN2 = 'もう一度おすと REBELL へもどります', ARM = 240, bw = 24;
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; fr = null; btn = null; try { window.focus(); } catch (e) { } }
  function muted() { try { return !!(window.REBELL_AUDIO && window.REBELL_AUDIO.isMuted()); } catch (e) { return false; } }      // 本体で音を消している（M キー）
  function setMuted(b) { try { var A = window.REBELL_AUDIO; if (A && A.setMuted && A.isMuted() !== b) A.setMuted(b); } catch (e) { } }
  function tell(msg) { try { if (fr && fr.contentWindow) fr.contentWindow.postMessage(msg, '*'); } catch (e) { } }
  function calm() { if (!btn) return; btn.textContent = BTN; btn.style.width = bw + 'px'; btn.style.padding = '0'; btn.style.opacity = '.6'; }
  function tick() {
    if (!Z) return;
    Z.t++; if (Z.arm > 0 && --Z.arm === 0) calm();
    var mu = muted(); if (mu !== Z.mute) { Z.mute = mu; tell({ type: TYPE, event: 'mute', muted: mu }); }      // 本体のほうで M をおした: ページの音も合わせる
  }
  function open() {
    close();
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0a0712;';
    var f = fr = document.createElement('iframe');
    f.src = PAGE + (muted() ? '#mute' : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0a0712;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 30 : 22;
    bw = big ? 34 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:max(3px,env(safe-area-inset-right));bottom:max(3px,env(safe-area-inset-bottom));z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 15 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#ffe9c4;background:rgba(14,10,26,.82);border:1px solid #a88a5c;border-radius:4px;cursor:pointer;opacity:.6;';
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
  function toMap(cleared) { var ch = R.STAGES[IDX].ch - 1; if (!(R.openMapCh && R.openMapCh(ch, R.mapNode ? R.mapNode(ch, IDX) : 0, !!cleared))) { G.state = 'title'; G.stateT = 0; } }      // 第7章のマップの、吹上浜のマスへ（開けなければタイトルへ）。cleared = 次のマスへの道が開く
  function quit() { if (!Z) return; close(); Z = null; look(); toMap(false); }      // 途中でやめる: 続きの場所は、ページが覚えている
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。hosi = 光の数（声 6・返した落としもの 8・負けなかった 4・しるしを一度で 2）
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', hosi: num(d.hosi, NH), best: num(d.best, NH) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { res = tidy(d.data); if (R.mapRecord) R.mapRecord(IDX, res.rank); if (R.Save && R.Save.now) R.Save.now(); look(); }      // 結びの成績が出た: すぐ覚える（このあと どの出方をしても残る）
    else if (d.event === 'clear') {
      res = tidy(d.data); if (R.mapRecord) R.mapRecord(IDX, res.rank); if (R.Save && R.Save.now) R.Save.now(); close(); look();
      if (KURIA) { Z.done = true; G.state = 'clear'; G.stateT = 0; R.bgm('clear'); } else { Z = null; toMap(true); }
    }
    else if (d.event === 'quit') quit();
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- どこまで進んだかを、マップの説明に出す。ページの覚え書き: kiroku = "1 進んだ所 …"、sumi = "1"（結びまで見た）、best = 光の数 ----
  var NAME = ['', '「灯りの町」', '「灯りの町」', '「灯りの町」', '「暗い浜」', '「暗い浜」', '「朝を待つ町」', '「朝を待つ町」', '「塔の中」', '「塔の中」', '「塔の中」', '「沖の返事」', '「沖の返事」'];
  function ls(k) { try { return window.localStorage.getItem(KEY + k) || ''; } catch (e) { return ''; } }
  function look() { var a = ls('kiroku').split(' '), b = a[0] === '1' && a.length >= 15 ? num(a[1], OWARI) : 0; rec = { ba: b, sumi: ls('sumi') === '1' || b >= OWARI, best: num(ls('best'), NH) }; }
  function words(base) {
    if (!rec) return base;
    if (rec.ba > 0 && rec.ba < OWARI) return ['区切りまで、進んでいる。', 'つづきは、' + NAME[rec.ba] + 'から。'];
    return rec.sumi ? ['二つ光って、ひと休み。浜の灯りは、もう夜を追わない。', rec.best >= NH ? '集めた光は、20 ぜんぶ。' : '集めた光は、20 のうち ' + rec.best + '。'] : base;
  }
  try {      // 62_map.js の説明の札（吹上浜のマスの desc）を、記録に合わせて書きかえる
    var INF = R.MAP_DEBUG.CH[6].INFO.filter(function (q) { return q.name === '吹上浜'; })[0], base = INF && INF.desc;
    if (base) Object.defineProperty(INF, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  R.Hama = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'hama'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    draw: function (F, SCALE) {      // ページが開いているあいだは見えない
      if (box && Z && Z.t >= 4) return; F.setTransform(SCALE, 0, 0, SCALE, 0, 0); var q = F.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#0a0712'); q.addColorStop(box ? 1 : 0.55, box ? '#0a0712' : '#2a1838'); if (!box) q.addColorStop(1, '#5a3a3a'); F.fillStyle = q; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面を出すとき（KURIA）の評価。評価（D〜S）は、ページ（App.cs の Kiroku.Dan）が光の数から出したもの
    grade: function () { var r = res || { rank: 'D', hosi: 0 }, h = r.hosi; return { rows: [['集めた光', h + ' / ' + NH, h >= 18 ? 3 : h >= 14 ? 2 : h >= 10 ? 1 : 0]], total: h >= 18 ? 3 : h >= 14 ? 2 : h >= 10 ? 1 : 0, rank: r.rank }; },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, hosi, best }）
    debugClear: function (o) { var d = { rank: 'A', hosi: 15, best: 15 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  while (R.STAGES.length < IDX) R.STAGES.push({ id: 'seat' + R.STAGES.length, ch: 4, side: true, shooter: 'akari', title: '寄り道', sub: 'SIDE TRIP', bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] });      // まだ無い番号の、空の席（どこからも入れない）
  R.STAGES.push({ id: 'hama', ch: 7, side: false, shooter: 'hama', title: '第1話　吹上浜　消えない灯', sub: 'STAGE 1  -  FUKIAGE BEACH : THE LIGHT THAT NEVER SLEEPS', bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] });
})();
