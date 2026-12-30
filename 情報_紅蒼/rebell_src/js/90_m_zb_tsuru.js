// 寄り道「名を呼ぶ城」（第6章 第2話 空の枝道）: 花小路 千鶴が、花札で千の霊を渡しながら、夜の鶴丸城を駆けぬける 3D の無双アクション。STAGES[37]。
//   R.Tsuru（50_game.js の R.shooterOf が S.shooter === 'tsuru' で選ぶ）。
//   2026-12-30 の要望:「花札で戦うキャラのため、花札で霊をなぎ倒していく、和風で爽快感ある無双シリーズのようなゲームを UNITY で」「ステージは、鶴丸城とし、和風ホラーのような世界観」「ステージ２のサイドストーリーで、鶴丸城を駆け巡る、千鶴の過去を掘り下げる内容にして」
//     ユーザーが決めたこと: 千鶴が失くした人は、先代の渡し守（名付け親で育ての親。千体めの霊になっていて、最後は千鶴が自分の手で渡す）。先代が戻らなかったわけは、千鶴の名を守るため。
//     ほか（題・千の霊を千の鶴にして渡すこと・七つの章・役・留守居・会話・思い出の花札 12 枚）は、作り手の案。設計は art/ゲーム設計/寄り道_名を呼ぶ城_設計_2026-12-30.md。
//     時は、紅と蒼が風の糸を切った、その夜。何年のことか・千鶴の年は書かない。先代の顔は見せない。実在の人の名と紋・血・銃・空の月は出さない。
//   3D は Unity で作ってある。それを Web へ書き出し、会話・画面の字・曲といっしょに、1 つの HTML（crane_castle.html）に組んである。
//   ここは入口だけ（90_m_z_ryugu.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第6章のマップの枝道のマスへ。
//   続きの場所・思い出の花札・設定は、crane_castle.html がこの端末に覚える（localStorage の rebell_tsurumaru1 と rebell_tsurumaru_opt1。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r37）に入る。
//   番号の決まり: STAGES[37] で固定（62_map.js の CH[5].SIDES・セーブの r37）。ファイルの名前は 90_m_z_ryugu.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, PI2 = Math.PI * 2, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-tsurumaru', PAGE = 'crane_castle.html', KEY = 'rebell_tsurumaru1', NM = 12;      // NM = 思い出の花札の数
  var YAKU = ['たん', 'たね', '猪鹿蝶', '三光', '四光', '五光'], TO = [0, 1, 1, 2, 3, 4];      // ページの評価（役の名）→ 本体の評価（D〜S）
  var IDX = R.STAGES.length;      // このステージの番号（37）
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, pic = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみ（28 × 26 px、指のときは 44 × 36 px）に何も置かない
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#07091a;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#07091a;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#f4ead2;background:rgba(14,14,38,.8);border:1px solid #b99a5b;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる・見おえたあとの「地図へもどる」: 空からの枝道のマスへ（開けなければタイトルへ）。続きの場所は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。rank = 役（−1 = 途中の章から。評価は、いちばん下にする）、hurts = 打たれた数、fails = 灯が消えた数、combo = いちばん長い連、yakus = 役を打った数、mem = 思い出の花札、time = 秒
  function tidy(d) { d = d || {}; var y = Math.floor(Number(d.rank)); y = y >= 0 && y < YAKU.length ? y : -1; return { yaku: y, rank: RANKS[y < 0 ? 0 : TO[y]], hurts: num(d.hurts, 999), fails: num(d.fails, 99), combo: num(d.combo, 1000), yakus: num(d.yakus, 999), mem: num(d.mem, NM), time: num(d.time, 59999) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.rec) note(d.rec);
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); }      // 評価が決まった: すぐ覚える（このあと、どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで M をおした: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- ひろった思い出の花札の数を、マップの説明に出す ----
  function bits(m) { var n = 0; for (m = m & 0xfff; m; m >>>= 1) n += m & 1; return n; }
  function note(q) { if (!q || typeof q !== 'object') return; var w = num(q.mem, NM); rec = { mem: rec ? Math.max(rec.mem, w) : w, clear: !!q.clear || !!(rec && rec.clear), run: !!q.run }; }
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、知らせで来た分だけ）
    var d = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    if (d && typeof d === 'object' && d.rec && typeof d.rec === 'object') note({ mem: bits(num(d.rec.mem, 0xfff)), clear: d.rec.clear, run: d.run && typeof d.run === 'object' });
  }
  function words(base) {
    if (!rec || !(rec.mem || rec.clear || rec.run)) return base;
    return [rec.mem >= NM ? '思い出の花札は、十二枚ぜんぶ そろった。' : '思い出の花札は、12 枚のうち ' + rec.mem + ' 枚。', rec.run ? 'とちゅうから、つづきを渡せる。' : rec.clear ? (rec.mem >= NM ? '堀の水は、もう、だれの名も呼ばない。' : '城のどこかで、まだ光っている札がある。') : '焼けたはずの城に、今夜だけ、灯がともる。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[5].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  // 折り鶴（右向き。k = はばたき −1〜1、s = 大きさ、c = 明るい面と暗い面の色）
  function crane(F, x, y, s, k, a, c) {
    F.save(); F.translate(x, y); F.scale(s, s); F.globalAlpha = a;
    F.fillStyle = c[1]; F.beginPath(); F.moveTo(-2, 1); F.lineTo(3, -13 - 5 * k); F.lineTo(6, 1); F.fill();      // 奥の羽
    F.fillStyle = c[0]; F.beginPath(); F.moveTo(-8, 0); F.lineTo(-19, -8); F.lineTo(-3, 4); F.fill();      // 尾
    F.beginPath(); F.moveTo(4, 2); F.lineTo(16, -10); F.lineTo(20, -7); F.lineTo(15, -7.5); F.lineTo(7, 5); F.fill();      // 首と くちばし
    F.beginPath(); F.moveTo(-8, 0); F.lineTo(0, 7); F.lineTo(8, 1); F.lineTo(0, -3); F.fill();      // 胴
    F.fillStyle = c[2]; F.beginPath(); F.moveTo(-6, 0); F.lineTo(-7, -14 - 7 * k); F.lineTo(5, 1); F.fill();      // 手前の羽
    F.restore();
  }
  // 御楼門と石垣の影（堀のむこう）。u = まん中の x、b = 下の y、s = 大きさ
  function gate(F, u, b, s, c, lit, t) {
    var i, x;
    F.fillStyle = c; F.beginPath(); F.moveTo(u - 250 * s, b); F.lineTo(u - 238 * s, b - 34 * s); F.lineTo(u - 74 * s, b - 34 * s); F.lineTo(u - 66 * s, b); F.fill(); F.beginPath(); F.moveTo(u + 250 * s, b); F.lineTo(u + 238 * s, b - 34 * s); F.lineTo(u + 74 * s, b - 34 * s); F.lineTo(u + 66 * s, b); F.fill();      // 石垣
    F.fillRect(u - 236 * s, b - 46 * s, 160 * s, 12 * s); F.fillRect(u + 76 * s, b - 46 * s, 160 * s, 12 * s);      // 塀
    F.fillRect(u - 58 * s, b - 40 * s, 9 * s, 40 * s); F.fillRect(u + 49 * s, b - 40 * s, 9 * s, 40 * s); F.fillRect(u - 27 * s, b - 40 * s, 7 * s, 40 * s); F.fillRect(u + 20 * s, b - 40 * s, 7 * s, 40 * s); F.fillRect(u - 64 * s, b - 48 * s, 128 * s, 10 * s);      // 柱と まぐさ
    F.fillRect(u - 60 * s, b - 82 * s, 120 * s, 36 * s);      // 二層め
    F.beginPath(); F.moveTo(u - 84 * s, b - 76 * s); F.quadraticCurveTo(u - 62 * s, b - 84 * s, u - 52 * s, b - 108 * s); F.lineTo(u + 52 * s, b - 108 * s); F.quadraticCurveTo(u + 62 * s, b - 84 * s, u + 84 * s, b - 76 * s); F.fill();      // 屋根
    F.beginPath(); F.moveTo(u - 50 * s, b - 107 * s); F.quadraticCurveTo(u - 58 * s, b - 114 * s, u - 51 * s, b - 122 * s); F.quadraticCurveTo(u - 50 * s, b - 113 * s, u - 43 * s, b - 108 * s); F.fill(); F.beginPath(); F.moveTo(u + 50 * s, b - 107 * s); F.quadraticCurveTo(u + 58 * s, b - 114 * s, u + 51 * s, b - 122 * s); F.quadraticCurveTo(u + 50 * s, b - 113 * s, u + 43 * s, b - 108 * s); F.fill();      // 鯱
    for (i = 0; i < NM; i++) {      // 窓の灯。12 のうち、ひろった札の数だけともる
      x = u - 51 * s + i * 8.6 * s; F.fillStyle = i < lit ? 'rgba(255,214,132,' + (0.82 + 0.16 * Math.sin(t * 0.045 + i * 1.7)).toFixed(3) + ')' : 'rgba(120,132,190,.16)'; F.fillRect(x, b - 69 * s, 5.4 * s, 13 * s);
    }
  }

  R.Tsuru = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'tsuru'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null; R.Tsuru.face();      // 絵を先に読んでおく
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // クリア画面のうしろの絵: 夜明けまえの堀。鶴丸城の影の上を、折り鶴が列になって渡っていく。窓の灯は、ひろった思い出の札の数だけともる。ページが開いているあいだは見えないので、描かない（3D のじゃまをしない）
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, k, u, x, y, s, gr, a, b = 186, lit = res ? res.mem : 0;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#07091a'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }
      gr = F.createLinearGradient(0, 0, 0, b); gr.addColorStop(0, '#0b1036'); gr.addColorStop(0.44, '#232a66'); gr.addColorStop(0.74, '#6b4f86'); gr.addColorStop(0.92, '#d98c7a'); gr.addColorStop(1, '#ffd59a'); F.fillStyle = gr; F.fillRect(0, 0, W, b);
      F.fillStyle = '#eef2ff'; for (i = 0; i < 60; i++) { x = star(i) * W; y = star(i + 70) * 92; F.globalAlpha = (0.24 + 0.42 * star(i + 140)) * (1 - y / 110) * (0.75 + 0.25 * Math.sin(t * 0.03 + i * 2.3)); F.fillRect(x, y, 1, 1); } F.globalAlpha = 1;      // 消えのこった星
      for (k = 0; k < 3; k++) { F.fillStyle = ['rgba(74,58,116,.42)', 'rgba(52,44,102,.5)', 'rgba(36,34,86,.62)'][k]; F.beginPath(); F.moveTo(0, b); for (i = 0; i <= 40; i++) { u = i / 40; F.lineTo(u * W, b - 22 - k * -5 - Math.sin(u * 7.1 + k * 2.2) * (9 - k * 2) - Math.sin(u * 17 + k * 1.3) * 3 - (k < 1 ? 30 * Math.exp(-Math.pow((u - 0.24) * 6, 2)) : 0)); } F.lineTo(W, b); F.fill(); }      // 城山の うしろの木立
      gate(F, 240, b, 0.92, '#141538', lit, t);
      F.save(); F.beginPath(); F.rect(0, b, W, H - b); F.clip();      // 堀の水。空と門がさかさに映る
      gr = F.createLinearGradient(0, b, 0, H); gr.addColorStop(0, '#d9907e'); gr.addColorStop(0.18, '#7a568a'); gr.addColorStop(0.55, '#2a2d68'); gr.addColorStop(1, '#0c1138'); F.fillStyle = gr; F.fillRect(0, b, W, H - b);
      F.save(); F.globalAlpha = 0.62; F.translate(0, 2 * b); F.scale(1, -1); gate(F, 240, b, 0.92, '#1a1a44', lit, t); F.restore();
      F.fillStyle = 'rgba(255,226,186,.34)'; for (i = 0; i < 44; i++) { y = b + 3 + Math.pow(star(i + 400), 1.5) * 78; s = 5 + (y - b) * 0.34; x = ((star(i + 450) + t * 0.00022 * (1 + star(i + 500))) % 1) * (W + 60) - 30; F.globalAlpha = 0.18 + 0.5 * Math.pow(Math.max(0, Math.sin(t * 0.024 + i * 1.9)), 2); F.fillRect(x, y, s, 1); } F.restore();
      for (i = 0; i < 9; i++) { x = 30 + i * 53 + star(i + 620) * 22; y = b + 26 + star(i + 640) * 48; a = 0.72 + 0.28 * Math.sin(t * 0.05 + i * 2.1); gr = F.createRadialGradient(x, y, 0, x, y, 13); gr.addColorStop(0, 'rgba(255,238,190,' + a.toFixed(3) + ')'); gr.addColorStop(0.24, 'rgba(255,176,92,' + (a * 0.6).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,120,60,0)'); F.fillStyle = gr; F.fillRect(x - 13, y - 13, 26, 26); }      // 流し灯籠
      for (i = 0; i < 58; i++) {      // 折り鶴の列。右上へ、列になって渡っていく。遠い物ほど小さい
        u = (star(i + 700) + t * (0.00042 + 0.00034 * star(i + 760))) % 1; k = star(i + 820); s = 0.16 + k * k * 0.72; x = -30 + u * 560; y = 158 - u * 118 - Math.sin(u * 5.2 + star(i + 860) * 1.4) * 17 - (star(i + 900) - 0.5) * 62 * (0.4 + u); a = Math.min(1, u * 7, (1 - u) * 7) * (0.5 + 0.5 * k);
        crane(F, x, y, s, Math.sin(t * (0.075 + 0.05 * star(i + 940)) + i * 1.3), a, i % 6 ? ['#fff3dc', '#b9a6c6', '#ffffff'] : ['#e8604c', '#8d3350', '#ff8f72']);
      }
      F.globalAlpha = 1; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    face: function () { if (!pic && window.REBELL_TSURU_FACE) { pic = new Image(); pic.src = window.REBELL_TSURU_FACE; } return pic && pic.complete && pic.naturalWidth ? pic : null; },      // クリア画面の顔（60_hud.js の picFrame。09_tsuru_art.js）
    // クリア画面の評価。行の名前は、ページの結果の窓（menu.js の M.fin）と同じ。評価（D〜S）は、ページが出した役（たん〜五光）を写したもの
    grade: function () {
      var r = res || { rank: 'D', yaku: -1, hurts: 0, fails: 0, combo: 0, yakus: 0, mem: 0, time: 0 }, down = function (v, a, b, c) { return v <= a ? 3 : v <= b ? 2 : v <= c ? 1 : 0; }, up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; };
      var rows = [
        ['打たれた数', r.hurts + ' 回', down(r.hurts, 12, 30, 48)],
        ['灯が消えた数', r.fails + ' 回', down(r.fails, 0, 1, 3)],
        ['いちばん長い連', r.combo + ' 連', up(r.combo, 220, 130, 60)],
        ['思い出の花札', r.mem + ' / ' + NM, up(r.mem, 12, 8, 4)],
        ['千人を渡した時間', r.yaku < 0 ? '途中の章から' : clock(r.time), r.yaku < 0 || !r.time ? 0 : down(r.time, 900, 1260, 1500)]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank（役 −1〜5）, hurts, fails, combo, yakus, mem, time }）
    debugClear: function (o) { var d = { rank: 4, hurts: 21, fails: 0, combo: 214, yakus: 17, mem: 9, time: 1010 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'tsuru', ch: 6, side: true, shooter: 'tsuru', title: '寄り道　名を呼ぶ城', sub: 'SIDE TRIP  -  THE CASTLE THAT CALLS YOUR NAME', bgm: 'hiru', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
