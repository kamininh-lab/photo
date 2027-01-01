// 寄り道「引き潮の宮」（第3章 第5話 古仁屋の枝道）: 月詠ルイが、形の変わる月の刃と華麗な蹴りで、潮の引いた海に立つ宮を、海から頂の月の座まで 100 m 登る 3D のアクション。STAGES[38]。
//   R.Shio（50_game.js の R.shooterOf が S.shooter === 'shio' で選ぶ）。
//   2026-12-31 の要望:「第3章の奄美に寄り道ステージを。ファイルは別の HTML にし、月詠ルイが主人公、ゼルダの伝説のようなファンタジーで、デビルメイクライのような爽快アクション。UNITY 経由で」「神秘的な海辺の神殿のダンジョン。謎解きとアクション、華麗な蹴り、範囲攻撃の青い月」「ひたすら神殿の上に登っていく形に」
//     ユーザーが決めたこと: 時は、古仁屋のすぐ後の夜（正体は匂わせるだけ）。武器は、満ち欠けで形が変わる月の刃（三日月 = 速い双刃、半月 = 弓、満月 = 大きな輪）で、仕掛けも同じ刃で解く。最後の相手は「もうひとりのルイ」（倒さず、受け入れて終える）。
//       題・終わり方・ルイと影の言葉は、同じ日に「このまま公開へ」で決まった。
//     ほか（塔の間取り・仕掛け・敵・曲・光の記憶九つ・月の位）は、作り手の案。企画書は「引き潮の宮」（2026-12-31）。
//     ルイが青い月の女神だということは、ここでは言わない（明かすのは、第4章の外伝）。
//   3D は Unity で作ってある。それを Web へ書き出し、画面の字・操作・曲といっしょに、1 つの HTML（ebb_shrine.html）に組んである（rebell_src/stages/shio・unity/shio・tools/make_shio.py）。
//   ここは入口だけ（90_m_zb_tsuru.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第3章のマップの枝道のマスへ。
//   続きの層・光の記憶・カメラの好みは、ebb_shrine.html がこの端末に覚える（localStorage の rebell_hikishio1・shio_tsuzuki_to・shio_kamera。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r38）に入る。
//   番号の決まり: STAGES[38] で固定（62_map.js の CH[2].SIDES・セーブの r38）。ファイルの名前は 90_m_zb_tsuru.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], KURAI = ['新月', '三日月', '半月', '満月', '青月'], NAN = ['やさしい', 'ふつう', '月蝕'];      // ページの月の位 → 本体の評価（D〜S）
  var TYPE = 'rebell-hikishio', PAGE = 'ebb_shrine.html', KEY = 'rebell_hikishio1', NM = 9;      // NM = 光の記憶の数
  var IDX = R.STAGES.length;      // このステージの番号（38）
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, pic = null, dot = null;
  // 「もどる」のボタン（×）: 読みこみの間と、表示が止まった時だけ、右下に出す。始められるようになったら消す（ページの題・ひと休み・結果に「地図へもどる」がある。指のボタンや、塔の高さの印に重ならないように）。
  //   1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#070b22;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#070b22;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#e4f8ff;background:rgba(8,14,52,.8);border:1px solid #6fb6e6;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる: 古仁屋からの枝道のマスへ（開けなければタイトルへ）。続きの層は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。rank = 月の位（0 新月 〜 4 青月）、top = いちばん高い位、hurts = 受けた傷、fall = 足をふみ外した数、mem = 光の記憶、time = 秒、lv = 難しさ、half = つづきから登った
  function tidy(d) { d = d || {}; var k = num(d.rank, 4); return { kurai: k, rank: RANKS[k], top: num(d.top, 4), hurts: num(d.hurts, 999), fall: num(d.fall, 999), mem: num(d.mem, NM), time: num(d.time, 59999), lv: num(d.lv, 2), half: !!d.half }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.rec) note(d.rec);
    if (d.event === 'ready' || d.event === 'trouble') { if (btn) btn.style.display = d.event === 'ready' ? 'none' : ''; }
    else if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); }      // 評価が決まった: すぐ覚える（このあと、どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで M をおした: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- 集めた光の記憶の数を、マップの説明に出す ----
  function note(q) { if (!q || typeof q !== 'object') return; var w = num(q.mem, NM); rec = { mem: rec ? Math.max(rec.mem, w) : w, clear: !!q.clear || !!(rec && rec.clear), run: num(q.run, 5) }; }
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、知らせで来た分だけ）
    var d = null, q = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); q = JSON.parse(window.localStorage.getItem('shio_tsuzuki_to') || 'null'); } catch (e) { }
    if (d && typeof d === 'object') note({ mem: d.mem, clear: d.clear, run: q && typeof q === 'object' ? q.a : 0 });
  }
  function words(base) {
    if (!rec || !(rec.mem || rec.clear || rec.run)) return base;
    return [rec.mem >= NM ? '光の記憶は、九つぜんぶ、海へ帰った。' : '光の記憶は、九つのうち ' + rec.mem + ' つ。', rec.run ? 'とちゅうの層から、つづきを登れる。' : rec.clear ? (rec.mem >= NM ? '潮の満ちた海は、しずかに光っている。' : '塔のどこかで、まだ光っている記憶がある。') : base[0]];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[2].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 夜明けの海。潮の引いた浜に、ルイがひとり。宮の影の足もとから、小さな光が沖へ帰っていく ----
  var HZ = 146;      // 水平線
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function glow(F, x, y, r, c, a) { var g = F.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + c + ',' + a.toFixed(3) + ')'); g.addColorStop(0.3, 'rgba(' + c + ',' + (a * 0.42).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); F.fillStyle = g; F.fillRect(x - r, y - r, r * 2, r * 2); }
  // 塔の影。ページの題の画面の塔（Unity）を写した形。x = 塔のまん中、b = 足もとの y、z = 大きさ（1 で高さ 164）、c = 影の色、c2 = 花びらの境の色、e = 朝日の側のふち（左）の色（無ければ、ふちも水も描かない = 水に映った影）
  var KABE = [[-30, 0], [-30, -17], [-28, -19], [-24, -19], [-23, -21], [-17, -21], [-16, -19], [29, -19], [30, -17], [39, -17], [39, -21], [51, -21], [51, -19], [55, -19], [55, -21], [70, -21], [70, -19], [78, -18], [78, 0]];      // 足もとの、くずれかけた石垣
  var ANA = [[9, 23, -13], [38, 49, -15], [63, 67, -14]];      // 石垣の、くぐれる穴（左, 右, 上）
  // 張り出した間（はしの x, 塔にとどく x, ふちの y, 底の y）と、いちばん大きな月鏡の間（左, 右, ふち, 底）
  var HACHI = [[-37, -11, -60, -41], [40, 12, -26, -10], [38.5, 14, -111, -94], [24, 12, -45, -35.5]], KAGAMI = [-14, 29, -105, -77];
  function bowl(F, q) { var w = q[1] - q[0], h = q[3] - q[2]; F.moveTo(q[0], q[2] - 1.4); F.lineTo(q[0], q[2]); F.bezierCurveTo(q[0] + w * 0.08, q[2] + h * 0.5, q[0] + w * 0.38, q[3] - h * 0.06, q[1], q[3]); }
  function big(F) { var q = KAGAMI, w = q[1] - q[0], h = q[3] - q[2]; F.moveTo(q[0], q[2] - 1.4); F.lineTo(q[0], q[2]); F.bezierCurveTo(q[0] + w * 0.05, q[2] + h * 0.42, q[0] + w * 0.17, q[2] + h * 0.86, q[0] + w * 0.3, q[3]); }
  function arches(F, l, r, y, h, n) { var w = (r - l) / n, i; for (i = 0; i <= n; i++) F.fillRect(l + i * w - 0.65, y - h, 1.3, h); F.lineWidth = 1; for (i = 0; i < n; i++) { F.beginPath(); F.ellipse(l + (i + 0.5) * w, y - h + 0.4, w / 2, Math.min(w / 2, h * 0.42), 0, Math.PI, 0); F.stroke(); } F.fillRect(l - 1.4, y - 1.6, r - l + 2.8, 1.8); }
  function hana(F, l, w) { F.beginPath(); F.moveTo(0, 0); F.bezierCurveTo(-w * 1.25, -l * 0.4, -w * 1.15, -l * 0.8, -w * 0.42, -l); F.lineTo(0, -l * 0.9); F.lineTo(w * 0.42, -l); F.bezierCurveTo(w * 1.15, -l * 0.8, w * 1.25, -l * 0.4, 0, 0); }
  function tower(F, x, b, z, c, c2, e) {
    var i, k, q, u;
    F.save(); F.translate(x, b); F.scale(z, z); F.fillStyle = F.strokeStyle = c; F.lineCap = 'butt';
    F.beginPath(); KABE.forEach(function (q, i) { F[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); F.closePath(); ANA.forEach(function (q) { var w = (q[1] - q[0]) / 2; F.moveTo(q[0], 0); F.lineTo(q[0], q[2] + w); F.arc(q[0] + w, q[2] + w, w, Math.PI, 0); F.lineTo(q[1], 0); F.closePath(); }); F.fill('evenodd');
    F.beginPath(); F.moveTo(-15, 0); F.lineTo(-14.5, -30); F.lineTo(-12, -77); F.lineTo(-9, -120); F.lineTo(-8, -138); F.lineTo(11, -138); F.lineTo(10.6, -120); F.lineTo(13, -77); F.lineTo(14.4, -30); F.lineTo(15, 0); F.fill();      // 塔の芯
    HACHI.forEach(function (q) { F.beginPath(); bowl(F, q); F.lineTo(q[1], q[2] - 1.4); F.fill(); });
    q = KAGAMI; u = q[0] + q[1]; F.beginPath(); big(F); F.lineTo(u - q[0] - (q[1] - q[0]) * 0.3, q[3]); F.bezierCurveTo(q[1] - (q[1] - q[0]) * 0.17, q[2] + (q[3] - q[2]) * 0.86, q[1] - (q[1] - q[0]) * 0.05, q[2] + (q[3] - q[2]) * 0.42, q[1], q[2]); F.lineTo(q[1], q[2] - 1.4); F.fill();
    arches(F, -35.6, -26, -60, 8.4, 1); arches(F, -26, -14, -60, 2.6, 3); arches(F, 15, 39, -26, 7.4, 4); arches(F, 26, 37.6, -111, 8.4, 2); arches(F, -13, 28, -105, 8, 6);
    F.lineWidth = 0.8; F.beginPath(); F.moveTo(14, -50); F.quadraticCurveTo(21, -52, 22, -58); F.moveTo(18, -58); F.lineTo(24.5, -58); F.lineTo(22, -55); F.moveTo(13, -84); F.quadraticCurveTo(21, -84, 23, -90); F.moveTo(18.6, -90); F.lineTo(25.4, -90); F.stroke();      // 外をめぐる足場
    for (k = 0; k < 3; k++) for (q = [9, 8, 7][k], i = 0; i < q; i++) { u = (i / (q - 1) - 0.5) * 2; F.save(); F.translate(1.5 + u * 6, -139 + k * 3.4 + Math.abs(u) * 2.4); F.rotate(u * (1.72 - k * 0.1)); hana(F, 25.6 - k * 5 - Math.abs(u) * 0.6, 5.2 - k * 0.5); F.fill(); if (c2) { F.strokeStyle = c2; F.lineWidth = 0.45; F.stroke(); } F.restore(); }      // 頂の、花の冠（月の座）
    if (e) {
      F.strokeStyle = e; F.lineWidth = 0.6; F.beginPath(); F.moveTo(-14.8, -19); F.lineTo(-14.4, -30); F.lineTo(-13.7, -41); F.moveTo(-12.7, -62); F.lineTo(-12, -77); F.lineTo(-11.2, -87); F.moveTo(-9, -116); F.lineTo(-8.4, -127); F.moveTo(-30, 0); F.lineTo(-30, -17); F.lineTo(-28, -19); F.lineTo(-24, -19); F.stroke();
      F.beginPath(); bowl(F, HACHI[0]); big(F); F.stroke();
      for (i = 0; i < 5; i++) { u = (i / 8 - 0.5) * 2; F.save(); F.translate(1.5 + u * 6, -139 + Math.abs(u) * 2.4); F.rotate(u * 1.72); F.beginPath(); F.moveTo(-5.5, -12); F.bezierCurveTo(-6, -18, -4.6, -22, -2.2, -25.4 + Math.abs(u) * 0.6); F.stroke(); F.restore(); }
      [[-20, -128, 36], [-9, -134, 30], [8, -135, 26], [21, -130, 34], [17, -103, 58], [-12.6, -98, 42], [36, -97, 32], [-34.6, -54, 38], [-22, -44, 24], [43.5, -11, 11]].forEach(function (q, i) { var g = F.createLinearGradient(0, q[1], 0, q[1] + q[2]), a = 0.62 + 0.14 * Math.sin(i * 2.1); g.addColorStop(0, 'rgba(255,240,222,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,214,190,0)'); F.fillStyle = g; F.fillRect(q[0] - 0.6, q[1], 1.2, q[2]); });      // 花と間から、こぼれる水
    }
    F.restore();
  }
  var twc = null;
  function utsuru(F, k, t) {      // 水に映った塔: 一度だけ描いておいて、上から 2 ずつ切り、さかさに、波でゆらして写す
    var y, g; if (!twc || twc.k !== k) { twc = document.createElement('canvas'); twc.k = k; twc.width = Math.round(120 * k); twc.height = Math.round(148 * k); g = twc.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); tower(g, 60, 148, 0.84, '#3a2f78', null, null); }
    for (y = 0; y < 120; y += 2) { F.globalAlpha = 0.62 * (1 - y / 150); F.drawImage(twc, 0, Math.round((146 - y) * k), twc.width, Math.round(2 * k), 362 + Math.sin(t * 0.045 + y * 0.55) * (0.15 + y * 0.02), HZ + 3 + y, 120, 2.06); }
    F.globalAlpha = 1;
  }
  var bgc = null, SX = 352;      // SX = 朝日
  function haikei(sc) {      // 動かない物（空・朝日・月・雲・島・海の色・塔）は、一度だけ描いておく
    if (bgc && bgc.k === sc) return bgc; bgc = document.createElement('canvas'); bgc.k = sc; bgc.width = Math.round(W * sc); bgc.height = Math.round(H * sc);
    var F = bgc.getContext('2d'), g, k, x, y, s, a, i, u; F.setTransform(sc, 0, 0, sc, 0, 0);
    g = F.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, '#0f1a5c'); g.addColorStop(0.34, '#3b3f9a'); g.addColorStop(0.62, '#8e63b0'); g.addColorStop(0.84, '#f08fa0'); g.addColorStop(0.95, '#ffc78e'); g.addColorStop(1, '#fff0c4'); F.fillStyle = g; F.fillRect(0, 0, W, HZ);
    glow(F, SX, HZ, 190, '255,196,140', 0.62); glow(F, SX, HZ, 64, '255,244,214', 0.9);
    // 沈んでいく、淡い青い月と、その輪
    glow(F, 58, 52, 58, '150,205,255', 0.34); g = F.createRadialGradient(50, 44, 4, 58, 52, 27); g.addColorStop(0, 'rgba(214,238,255,.86)'); g.addColorStop(1, 'rgba(118,170,240,.5)'); F.fillStyle = g; F.beginPath(); F.arc(58, 52, 23, 0, 7); F.fill();
    F.fillStyle = 'rgba(84,120,214,.26)'; [[-8, -6, 6], [6, 2, 5], [-3, 10, 5.4], [10, -9, 3], [-14, 5, 3]].forEach(function (q) { F.beginPath(); F.arc(58 + q[0], 52 + q[1], q[2], 0, 7); F.fill(); });
    F.save(); F.translate(58, 52); F.rotate(-0.3); F.strokeStyle = 'rgba(222,242,255,.5)'; F.lineWidth = 1; F.beginPath(); F.ellipse(0, 0, 41, 8, 0, -0.42, Math.PI + 0.42); F.stroke(); F.restore();
    for (k = 0; k < 11; k++) {      // 朝日に下から照らされた、横に長い雲
      y = 60 + k * 7.4 + star(k + 210) * 5; x = (star(k + 220) * 1.2 - 0.1) * W; s = 46 + star(k + 230) * 88; a = 0.16 + 0.3 * (k / 11);
      g = F.createLinearGradient(0, y - 4, 0, y + 4); g.addColorStop(0, 'rgba(110,84,168,' + (a * 0.8).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,190,164,' + a.toFixed(3) + ')'); F.fillStyle = g; F.beginPath(); F.ellipse(x, y, s, 2 + star(k + 240) * 2.4, 0, 0, 7); F.fill(); F.beginPath(); F.ellipse(x + s * 0.3, y - 2, s * 0.5, 2.4, 0, 0, 7); F.fill();
    }
    F.fillStyle = 'rgba(112,84,150,.72)'; F.beginPath(); F.moveTo(0, HZ); for (i = 0; i <= 34; i++) { u = i / 34; F.lineTo(u * 236, HZ - Math.max(0, Math.sin(u * Math.PI)) * (9 + 5 * Math.sin(u * 9 + 1) + 2.4 * Math.sin(u * 23))); } F.lineTo(236, HZ); F.fill();      // 海峡のむこうの島
    g = F.createLinearGradient(0, HZ, 0, H); g.addColorStop(0, '#ffd9a8'); g.addColorStop(0.1, '#e39aa8'); g.addColorStop(0.34, '#7a63b4'); g.addColorStop(0.7, '#2c3a94'); g.addColorStop(1, '#141c60'); F.fillStyle = g; F.fillRect(0, HZ, W, H - HZ);      // 海
    tower(F, 422, HZ + 3, 0.84, '#2b2562', 'rgba(214,150,190,.5)', 'rgba(255,206,160,.9)'); return bgc;
  }
  function petal(F, x, y, s, r, a) { F.save(); F.translate(x, y); F.rotate(r); F.scale(s, s * 0.55); F.globalAlpha = a; F.fillStyle = '#ffe9f2'; F.beginPath(); F.ellipse(0, 0, 3, 1.7, 0, 0, 7); F.fill(); F.fillStyle = '#ff9cc4'; F.beginPath(); F.ellipse(-1.5, 0, 1.2, 1, 0, 0, 7); F.fill(); F.restore(); }

  R.Shio = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'shio'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null; R.Shio.face();      // 絵を先に読んでおく
      if (!dot && window.REBELL_RUI) { dot = new Image(); dot.src = window.REBELL_RUI.img; }
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // 沖へ帰る大きな光は、集めた光の記憶の数だけ。ページが開いているあいだは見えないので、描かない（3D のじゃまをしない）
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, k, u, x, y, s, a, g, f, D = window.REBELL_RUI, n = res ? res.mem : 0;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#070b22'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.drawImage(haikei(SCALE), 0, 0, W, H);
      F.fillStyle = '#eef4ff'; for (i = 0; i < 54; i++) { x = star(i) * W; y = star(i + 70) * 74; if ((x - 58) * (x - 58) + (y - 52) * (y - 52) < 640 || x > 392) continue; F.globalAlpha = (0.2 + 0.5 * star(i + 140)) * (1 - y / 86) * (0.7 + 0.3 * Math.sin(t * 0.03 + i * 2.3)); F.fillRect(x, y, 1, 1); } F.globalAlpha = 1;      // 消えのこった星
      utsuru(F, SCALE, t);
      for (i = 0; i < 120; i++) {      // 波のきらめき。朝日の下に、光の道
        u = Math.pow(star(i + 400), 1.7); y = HZ + 1.5 + u * 116; k = i % 3; s = (3 + u * 26) * (0.6 + star(i + 430)); x = k ? SX + (star(i + 450) - 0.5) * (22 + u * 150) : ((star(i + 450) + t * 0.0002 * (1 + star(i + 500))) % 1) * (W + 60) - 30;
        a = (k ? 0.7 : 0.3) * Math.pow(Math.max(0, Math.sin(t * 0.026 + i * 1.9)), 2); if (a < 0.02) continue; F.globalAlpha = a; F.fillStyle = k ? '#fff3cf' : '#cfe0ff'; F.fillRect(x - s / 2, y, s, u > 0.5 ? 1.4 : 0.8);
      }
      F.globalAlpha = 0.5; F.fillStyle = '#ffe6c0'; F.fillRect(394, HZ + 2.4, 86, 1); F.globalAlpha = 1;
      // 沖へ帰っていく光: 大きな光は、光の記憶。小さな光は、影だったもの
      F.globalCompositeOperation = 'lighter';
      for (i = 0; i < 46; i++) { u = (star(i + 700) + t * (0.0005 + 0.0005 * star(i + 760))) % 1; k = 1 - u; x = 424 - 40 + (star(i + 820) - 0.5) * 90 - u * (60 + star(i + 860) * 250); y = HZ + 8 + k * k * (30 + star(i + 900) * 74) - Math.sin(u * 9 + i) * 3; a = Math.min(1, u * 6, k * 5) * (0.4 + 0.5 * Math.sin(t * 0.06 + i * 2.4) * Math.sin(t * 0.06 + i * 2.4)); glow(F, x, y, 2 + k * 5, i % 4 ? '150,220,255' : '255,214,240', a); }
      for (i = 0; i < n; i++) { u = (i / NM + t * 0.0007) % 1; k = 1 - u; x = 396 - u * 330 + Math.sin(u * 7 + i) * 8; y = HZ + 12 + k * k * 96 + Math.sin(t * 0.03 + i * 1.7) * 2.4; a = Math.min(1, u * 8, k * 6); glow(F, x, y, 6 + k * 13, '176,232,255', a * 0.9); glow(F, x, y, 2 + k * 3, '255,255,255', a); }
      F.globalCompositeOperation = 'source-over';
      // 手前の、潮の引いた浜。ぬれた砂に、空がうすく映る
      g = F.createLinearGradient(0, 214, 0, H); g.addColorStop(0, 'rgba(120,104,178,.92)'); g.addColorStop(1, 'rgba(38,34,92,.98)'); F.fillStyle = g; F.beginPath(); F.moveTo(0, 222); F.quadraticCurveTo(66, 219, 118, 229); F.quadraticCurveTo(196, 245, 292, 256); F.quadraticCurveTo(360, 263, 420, H); F.lineTo(0, H); F.fill();
      F.strokeStyle = 'rgba(255,240,226,' + (0.5 + 0.2 * Math.sin(t * 0.02)).toFixed(3) + ')'; F.lineWidth = 1.4; F.beginPath(); F.moveTo(0, 222); F.quadraticCurveTo(66, 219, 118, 229); F.quadraticCurveTo(196, 245, 292, 256); F.quadraticCurveTo(360, 263, 420, H); F.stroke();
      if (dot && dot.complete && dot.naturalWidth && D) {      // ルイ（公開ずみの本体のドット絵）。浜で、沖を見ている
        f = D.frames.idle[Math.floor(t / 22) % 4]; x = 48; y = 248; F.imageSmoothingEnabled = false;
        F.save(); F.globalAlpha = 0.26; F.translate(x, y + 1); F.scale(1, -0.62); F.drawImage(dot, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore();
        F.save(); F.translate(x, y); F.drawImage(dot, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore();
      }
      for (i = 0; i < 15; i++) { x = ((star(i + 960) + t * 0.0004 * (1 + star(i + 970))) % 1) * (W + 30) - 15; if (i < 8) y = 236 + star(i + 980) * 30 + Math.sin(t * 0.02 + i) * 0.8; else y = ((star(i + 980) + t * 0.0011) % 1) * 262; petal(F, x, y, i < 8 ? 1 + star(i + 990) * 0.5 : 1.1, i < 8 ? 0.2 + i : t * 0.03 + i, 0.86); }      // 夜明けに散る、サガリバナ
      F.globalAlpha = 1; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    face: function () { if (!pic && window.REBELL_RUI && window.REBELL_RUI.pics) { pic = new Image(); pic.src = window.REBELL_RUI.pics.gentle; } return pic && pic.complete && pic.naturalWidth ? pic : null; },      // クリア画面の顔（60_hud.js の picFrame）。本体の会話に出る、ルイの原画の表情
    // クリア画面の評価。行の名前は、ページの結果の画面と同じ。評価（D〜S）は、ページが出した月の位（新月〜青月）を写したもの
    grade: function () {
      var r = res || { rank: 'D', kurai: 0, top: 0, hurts: 0, fall: 0, mem: 0, time: 0, lv: 1, half: false }, down = function (v, a, b, c) { return v <= a ? 3 : v <= b ? 2 : v <= c ? 1 : 0; }, up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; };
      var rows = [
        ['月の位', KURAI[r.kurai] + '（' + NAN[r.lv] + '）', up(r.kurai, 4, 3, 2)],
        ['受けた傷', r.hurts + ' 回', down(r.hurts, 2, 8, 16)],
        ['足をふみ外した', r.fall + ' 回', down(r.fall, 0, 3, 8)],
        ['光の記憶', r.mem + ' / ' + NM, up(r.mem, 9, 5, 2)],
        ['登りきった時間', r.half ? 'とちゅうの層から' : clock(r.time), r.half || !r.time ? 0 : down(r.time, 900, 1500, 1800)]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank（月の位 0〜4）, top, hurts, fall, mem, time, lv, half }）
    debugClear: function (o) { var d = { rank: 3, top: 4, hurts: 7, fall: 2, mem: 6, time: 1130, lv: 1, half: false }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'shio', ch: 3, side: true, shooter: 'shio', title: '寄り道　引き潮の宮', sub: 'SIDE TRIP  -  THE SHRINE OF THE EBB', bgm: 'hiru', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
