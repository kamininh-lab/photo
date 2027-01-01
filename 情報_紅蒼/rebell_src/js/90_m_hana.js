// 寄り道「桜島桟橋」（第5章 第3話 垂水のあとの枝道）: 花札「こいこい」で、桟橋の渡し守（？？？ ＝ 花小路 千鶴）と 3 局。
//   R.Hana（50_game.js の R.shooterOf が S.shooter === 'hana' で選ぶ）。
//   2026-12-22 の要望:「垂水のレースのステージが終わると、次のステージにつながるのと同時に、分岐で、おまけコースを追加してください。
//   おまけは寄り道のようなコースで、pvで出てくる花札の女の子の出会いです。ここでは花札で遊べるステージにします。主にスコアを目指すステージにしてください。
//   なお、このファイルはこのみ姫脱出ステージのように別のhtmlファイルで作成してください。」
//   ユーザーが選んだこと: こいこいで千鶴と 3 局・合計の文がスコア / 物語は出会いと勝負だけ / 勝ったら名乗る（負けたら「？？？」のまま、何度でも挑める）。
//   ゲームの中身は hanafuda.html（index.html のとなり。rebell_src/stages/hana/ の断片を tools/make_hanafuda.py が 1 つに組む）。千鶴の絵は、そちらにだけ入っている。
//   ここは入口だけ（79_hime_escape.js と同じ形）: 画面いっぱいの iframe で hanafuda.html を開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 枝道のマスへ戻す。
//   マップの枝道は 62_map.js の CH[4].SIDE。負けても「クリア」の扱い（評価は C どまり）で、評価 B 以上 ＝ 勝った ＝ 名乗った。
//   番号の決まり: このステージは STAGES[28] で固定（62_map.js の stage: 28・セーブの r28）。あとから足すステージのファイルは、
//     名前の順で このファイルと 90_main.js のあいだに置く（90_m_ で始まり、hana より後ろ。例: 90_m_shibushi.js）。前に入ると、枝道が消えて r28 が別のステージの評価になる。
//   2026-12-22 のレビューの直し: 名乗ったか・前に遊んだか・消音は、本体から合図（#named・#met・#mute）で渡す / 結果は決まったとき（result）に すぐ覚える /
//     「もどる」のボタンは 2 回おす（16:9 の画面で、花札のページの右下に重なる。会話を送るクリックで 1 回おしても、勝負が終わらないように）。
//   同じ日の軽い直し: 「もどる」のボタンは、ふだんは「×」だけ（右下のすみ 28 × 26 px、指のときは おしやすいように 44 × 36 px。花札のページは、そこに札や字を置かない: hana_view.js の L.cap）/
//     音のオン・オフ（M キー）を、花札のページと知らせ合う（mute）。どちらで M をおしても、両方が切りかわる。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-hana';
  var IDX = R.STAGES.length;      // このステージの番号（28）
  var Z = null, box = null, fr = null, btn = null, res = null;
  // 「もどる」のボタン: ふだんは「×」だけ（幅 bw。指で遊んでいるときは大きく）。1 回目で字が変わり（字のぶん広がる）、4 秒（240 コマ）のうちに もう一度おすと戻る
  var BTN = '×', BTN_TITLE = 'REBELL へもどる', BTN2 = 'もう一度おすと REBELL へもどります', ARM = 240, bw = 24;
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; fr = null; btn = null; try { window.focus(); } catch (e) { } }
  function named() { var r = G.ranks && G.ranks[IDX]; return r === 'B' || r === 'A' || r === 'S'; }      // もう勝っている ＝ 千鶴は名乗っている
  function muted() { try { return !!(window.REBELL_AUDIO && window.REBELL_AUDIO.isMuted()); } catch (e) { return false; } }      // 本体で音を消している（M キー）
  function setMuted(b) { try { var A = window.REBELL_AUDIO; if (A && A.setMuted && A.isMuted() !== b) A.setMuted(b); } catch (e) { } }
  function tell(msg) { try { if (fr && fr.contentWindow) fr.contentWindow.postMessage(msg, '*'); } catch (e) { } }      // 開いている花札のページへ知らせる
  function idle() { if (!btn) return; btn.textContent = BTN; btn.style.width = bw + 'px'; btn.style.padding = '0'; btn.style.opacity = '.7'; }
  function tick() {
    if (!Z) return;
    Z.t++; if (Z.arm > 0 && --Z.arm === 0) idle();
    var mu = muted(); if (mu !== Z.mute) { Z.mute = mu; tell({ type: TYPE, event: 'mute', muted: mu }); }      // 本体のほうで M をおした（キーが本体に届いていたとき）: 花札のページの音も合わせる
  }
  function open() {
    close();
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0a0616;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、花札のページも指の操作に（1 回目でえらび、2 回目で出す）
    if (named()) tag.push('named');      // セーブの評価から: 名乗ったあとの会話にする
    else if (G.ranks && G.ranks[IDX]) tag.push('met');      // 評価はあるが、まだ勝っていない: 「また来たのね」の会話にする
    if (muted()) tag.push('mute');      // 花札のページは自分で音を鳴らすので、消音も伝える
    f.src = 'hanafuda.html' + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られて止まる（2026-12-24）
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0a0616;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // 花札のページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;      // 指のときは 40 × 32、ふだんは 24 × 22（どちらも、右と下に 4 px あける）
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#ffe9b0;background:rgba(30,12,40,.8);border:1px solid #8a6a3a;border-radius:4px;cursor:pointer;opacity:.7;';
    b.onclick = function () {      // 2 回おして戻る（1 回目は、字が変わるだけ。キーが また花札のページへ届くように、ページへ戻す）
      if (!Z) return;
      if (Z.arm > 0) { quit(); return; }
      Z.arm = ARM; b.textContent = BTN2; b.style.width = 'auto'; b.style.padding = '0 8px'; b.style.opacity = '1';
      try { b.blur(); f.focus(); } catch (e) { }
    };
    box.appendChild(b);
    document.body.appendChild(box);
    try { f.focus(); } catch (e) { }
  }
  function quit() {      // 途中でやめる: 枝道のマスへ戻る（評価は付かない）
    if (!Z) return;
    close(); Z = null;
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える。花札のページは別のファイルなので、届いた値をそのまま信じない:
  //   文は 0〜999。勝ち負けは文の数から決める。評価は D〜S のどれかで、勝っていなければ C どまり・勝っていれば B 以上
  function tidy(d) {
    var mine = num(d.mine, 999), hers = num(d.hers, 999), win = mine > hers, rank = RANKS.indexOf(d.rank) >= 0 ? d.rank : null;
    if (win) { if (rank !== 'B' && rank !== 'A' && rank !== 'S') rank = 'B'; }
    else rank = rank === null || rank === 'D' ? 'D' : 'C';
    return { mine: mine, hers: hers, win: win, draw: mine === hers, rank: rank, yaku: Array.isArray(d.yaku) ? Math.min(99, d.yaku.length) : 0, koikoi: num(d.koikoi, 99) };
  }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { var r = tidy(d); if (R.mapRecord) R.mapRecord(IDX, r.rank); if (R.Save && R.Save.now) R.Save.now(); }      // 結果が決まった: 評価を すぐ覚える（このあと どの出方をしても残る）。画面は、花札のまま
    else if (d.event === 'clear') { res = tidy(d); close(); Z.done = true; G.state = 'clear'; G.stateT = 0; R.bgm(res.win ? 'clear' : 'moon'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }      // メニューの「タイトルに戻る」（90_main.js の toTitle が、ここを閉じてタイトルへ）
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // 花札のページで M をおした: 本体の音も合わせる（ページへは送り返さない）
  }
  function onMsg(e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); }      // 自分で開いた花札のページからの知らせだけ
  window.addEventListener('message', onMsg);

  R.Hana = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'hana'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;      // mute = 花札のページに伝えてある消音（はじめは合図 #mute で）
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、花札のページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    draw: function (F, SCALE) {      // iframe のうしろ（と、クリア画面のうしろ）に出る絵: 赤い月の夜の桟橋（千鶴は描かない）
      var t = Z ? Z.t : 0, i, w;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      var gr = F.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#120a2c'); gr.addColorStop(0.5, '#43205c'); gr.addColorStop(0.63, '#8a3c62'); gr.addColorStop(0.64, '#1c103e'); gr.addColorStop(1, '#0a0620');
      F.fillStyle = gr; F.fillRect(0, 0, W, H);
      F.fillStyle = 'rgba(255,96,64,.16)'; F.beginPath(); F.arc(112, 72, 46, 0, Math.PI * 2); F.fill();      // 赤い月
      F.fillStyle = '#e44a30'; F.beginPath(); F.arc(112, 72, 30, 0, Math.PI * 2); F.fill();
      F.fillStyle = 'rgba(255,190,130,.3)'; F.beginPath(); F.arc(104, 64, 15, 0, Math.PI * 2); F.fill();
      F.fillStyle = '#2a1642';      // 湾のむこうの火の山
      F.beginPath(); F.moveTo(236, 173); F.lineTo(322, 116); F.lineTo(338, 112); F.lineTo(352, 115); F.lineTo(366, 111); F.lineTo(382, 118); F.lineTo(474, 173); F.closePath(); F.fill();
      for (i = 0; i < 5; i++) { F.fillStyle = 'rgba(190,140,170,' + (0.22 - i * 0.035) + ')'; F.beginPath(); F.arc(352 + i * 9 + Math.sin(t * 0.01 + i) * 2, 100 - i * 9, 9 + i * 3, 0, Math.PI * 2); F.fill(); }
      for (i = 0; i < 9; i++) { w = 36 - i * 3 + Math.sin(t * 0.04 + i * 1.3) * 3; F.fillStyle = 'rgba(255,112,80,' + (0.34 - i * 0.032) + ')'; F.fillRect(112 - w / 2, 178 + i * 6, w, 2); }      // 水に映る月
      F.fillStyle = '#0c0618'; F.fillRect(0, 234, W, H - 234);      // 桟橋の板と杭
      for (i = 0; i < 12; i++) F.fillRect(10 + i * 42, 224, 5, 12);
      F.fillStyle = 'rgba(255,255,255,.05)'; for (i = 0; i < 6; i++) F.fillRect(0, 240 + i * 6, W, 1);
      [[52, 216], [428, 216]].forEach(function (q) {      // 灯ろう
        F.fillStyle = 'rgba(255,190,90,.2)'; F.beginPath(); F.arc(q[0], q[1], 16 + Math.sin(t * 0.05 + q[0]) * 1.5, 0, Math.PI * 2); F.fill();
        F.fillStyle = '#1a0c1c'; F.fillRect(q[0] - 2, q[1] + 5, 4, 14); F.fillStyle = '#ffcf7a'; F.fillRect(q[0] - 4, q[1] - 5, 8, 10);
      });
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行は 文の合計・勝負・できた役・こいこいで上がった回数（◆ は目安）。評価（D〜S）は、花札のページが出したスコアの評価を整えたもの
    grade: function () {
      var r = res || { mine: 0, hers: 0, win: false, draw: true, rank: 'D', yaku: 0, koikoi: 0 };
      var rows = [
        ['文の合計', r.mine + ' − ' + r.hers, r.mine >= 15 ? 3 : r.mine >= 8 ? 2 : r.mine >= 3 ? 1 : 0],
        ['勝負', r.win ? '勝ち' : r.draw ? '引き分け' : '負け', r.win ? 3 : r.draw ? 1 : 0],
        ['できた役', r.yaku, r.yaku >= 4 ? 3 : r.yaku >= 2 ? 2 : r.yaku >= 1 ? 1 : 0],
        ['こいこい', r.koikoi + ' 回', r.koikoi >= 2 ? 3 : r.koikoi >= 1 ? 2 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    lost: function () { return !!res && !res.win; },      // 負けか引き分けで終わった（60_hud.js: クリア画面の見出しを GAME SET に）
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { mine, hers, rank, yaku, koikoi }）
    debugClear: function (o) { var d = { type: TYPE, event: 'clear', mine: 12, hers: 5, rank: 'B', yaku: [], koikoi: 0 }, k; for (k in (o || {})) d[k] = o[k]; handle(d); }
  };

  // ステージの登録（STAGES[28]）。第5章のマップの、垂水からの枝道のマス（62_map.js の CH[4].SIDE）。side = 物語の道すじの外（クリアしても、次のマスは開かない）
  //   場所の名前「桜島桟橋」は、ユーザーの設定シート（「拠点　錦江湾・桜島桟橋」）から
  R.STAGES.push({
    id: 'hanafuda', ch: 5, side: true, shooter: 'hana', title: '寄り道　桜島桟橋', sub: 'SIDE TRIP  -  KOI-KOI ON THE PIER', bgm: 'moon', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
