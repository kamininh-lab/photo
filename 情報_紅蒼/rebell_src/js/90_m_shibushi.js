// 第5章 第6話（志布志）「紅い月へ」: 宇宙船「星砂号」で紅い月へ向かう 3D シューティング。STAGES[29]。
//   R.Shibushi（50_game.js の R.shooterOf が S.shooter === 'shibushi' で選ぶ）。
//   2026-12-23 の要望:「第5章の第6ステージ（志布志）も作成してください。このステージは別のHTMLファイルで作成してほしいが、宇宙船に乗って、月に行くステージである。
//   そのため３Dマップで、紅い月に向かうSFチックな３Dシューティングゲームにしてください。」
//   ユーザーが選んだこと: 船は三ノ宮先生がひなたの艇を改造 / 紅と蒼が 1 機、咲とひなたは僚機 / 最後は帝国の月面要塞 / 光を取り返し、歌の「君」は帝王と分かる / 千鶴は出すが動画は使わない / 約 10 分・4 区間・分かれ道。
//   ゲームの中身は moon_flight.html（index.html のとなり。rebell_src/stages/moon/ の断片を tools/make_moon.py が 1 つに組む）。会話・場面・曲も、ぜんぶ そちらに入っている。
//   ここは入口だけ（79_hime_escape.js・90_m_hana.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 →「第5章 完」（66_chapter_end.js の R.drawEnding5）へ。
//   途中の区間は、moon_flight.html がこの端末に覚える（localStorage の rebell_moon1。つづきコードには入らない）。
//   番号の決まり: STAGES[29] で固定（62_map.js の CH[4].stages・セーブの r29）。ファイルの名前は 90_m_hana.js と 90_main.js のあいだ。セーブの 30 個の枠は、これで いっぱい（64_save.js。次のステージの前に、版を上げる）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, PI2 = Math.PI * 2, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-moon', PAGE = 'moon_flight.html';
  var IDX = R.STAGES.length;      // このステージの番号（29）
  var Z = null, box = null, fr = null, btn = null, res = null, ship = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。月のページは、右下のすみ（28 × 26 px、指のときは 44 × 36 px）に何も置かない（moon.css）
  var BTN = '×', BTN_TITLE = 'REBELL へもどる', BTN2 = 'もう一度おすと REBELL へもどります', ARM = 240, bw = 24;
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; fr = null; btn = null; try { window.focus(); } catch (e) { } }
  function met() {      // 花札の寄り道で勝っている ＝ 千鶴は名乗っている（会話が変わる）
    var k = -1, i, r; for (i = 0; i < R.STAGES.length; i++) if (R.STAGES[i].id === 'hanafuda') k = i;
    r = k >= 0 && G.ranks && G.ranks[k]; return r === 'B' || r === 'A' || r === 'S';
  }
  function muted() { try { return !!(window.REBELL_AUDIO && window.REBELL_AUDIO.isMuted()); } catch (e) { return false; } }
  function setMuted(b) { try { var A = window.REBELL_AUDIO; if (A && A.setMuted && A.isMuted() !== b) A.setMuted(b); } catch (e) { } }
  function tell(msg) { try { if (fr && fr.contentWindow) fr.contentWindow.postMessage(msg, '*'); } catch (e) { } }
  function calm() { if (!btn) return; btn.textContent = BTN; btn.style.width = bw + 'px'; btn.style.padding = '0'; btn.style.opacity = '.7'; }
  function tick() {
    if (!Z) return;
    Z.t++; if (Z.arm > 0 && --Z.arm === 0) calm();
    var mu = muted(); if (mu !== Z.mute) { Z.mute = mu; tell({ type: TYPE, event: 'mute', muted: mu }); }      // 本体のほうで M をおした: 月のページの音も合わせる
  }
  function open() {
    close();
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#05030c;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');
    if (met()) tag.push('met');
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られて止まる（2026-12-24）
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#05030c;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // 月のページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#dceaff;background:rgba(10,12,34,.8);border:1px solid #5a6a9a;border-radius:4px;cursor:pointer;opacity:.7;';
    b.onclick = function () {
      if (!Z) return;
      if (Z.arm > 0) { quit(); return; }
      Z.arm = ARM; b.textContent = BTN2; b.style.width = 'auto'; b.style.padding = '0 8px'; b.style.opacity = '1';
      try { b.blur(); f.focus(); } catch (e) { }
    };
    box.appendChild(b);
    document.body.appendChild(box);
    try { f.focus(); } catch (e) { }
  }
  function quit() {      // 途中でやめる: 第5章のマップの志布志のマスへ（評価は付かない）
    if (!Z) return;
    close(); Z = null;
    var ch = R.STAGES[IDX].ch - 1;
    if (!(R.openMapCh && R.openMapCh(ch, R.mapNode ? R.mapNode(ch, IDX) : 0, false))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）
  function tidy(d) { return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', score: num(d.score, 9999999), frag: num(d.frag, 12), dmg: num(d.dmg, 99999), retry: num(d.retry, 99) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d).rank); if (R.Save && R.Save.now) R.Save.now(); }      // 結果が決まった: 評価を すぐ覚える（このあと どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d); close(); Z.done = true; G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // 月のページで M をおした: 本体の音も合わせる（送り返さない）
  }
  function onMsg(e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); }      // 自分で開いたページからの知らせだけ
  window.addEventListener('message', onMsg);

  function comma(v) { return String(v).replace(/\B(?=(\d{3})+$)/g, ','); }
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  R.Shibushi = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'shibushi'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、月のページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // iframe のうしろ（と、クリア画面のうしろ）に出る絵: 紅い月から地球へ、青い光が流れて帰る。手前を星砂号が飛ぶ
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, u, v, x, y, a, gr;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      gr = F.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#12051c'); gr.addColorStop(0.45, '#070714'); gr.addColorStop(1, '#04102a'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      for (i = 0; i < 150; i++) { a = 0.25 + 0.6 * star(i + 400) + 0.2 * Math.sin(t * 0.04 + i * 2.3); F.globalAlpha = Math.max(0.08, Math.min(1, a)); F.fillStyle = i % 9 === 0 ? '#ffc8b8' : i % 5 === 0 ? '#a8d0ff' : '#ffffff'; u = i % 17 === 0 ? 1.4 : 0.8; F.fillRect(star(i) * W, star(i + 200) * H, u, u); }
      F.globalAlpha = 1;
      gr = F.createRadialGradient(118, 84, 30, 118, 84, 128); gr.addColorStop(0, 'rgba(255,70,80,.5)'); gr.addColorStop(0.5, 'rgba(220,40,70,.16)'); gr.addColorStop(1, 'rgba(200,30,60,0)'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      gr = F.createRadialGradient(100, 66, 6, 118, 84, 62); gr.addColorStop(0, '#ffa48c'); gr.addColorStop(0.45, '#d8344a'); gr.addColorStop(0.85, '#8a1430'); gr.addColorStop(1, '#4a0a20'); F.fillStyle = gr; F.beginPath(); F.arc(118, 84, 58, 0, PI2); F.fill();
      F.save(); F.beginPath(); F.arc(118, 84, 58, 0, PI2); F.clip();      // 月の海と、口の跡
      [[96, 72, 20], [138, 104, 26], [142, 60, 13], [98, 118, 15]].forEach(function (q) { F.fillStyle = 'rgba(92,10,34,.3)'; F.beginPath(); F.ellipse(q[0], q[1], q[2], q[2] * 0.72, 0.5, 0, PI2); F.fill(); });
      for (i = 0; i < 15; i++) { x = 66 + star(i + 40) * 104; y = 32 + star(i + 60) * 104; u = 1.4 + star(i + 80) * 4; F.strokeStyle = 'rgba(255,176,156,.34)'; F.lineWidth = 0.7; F.beginPath(); F.arc(x, y, u, 2.4, 5.2); F.stroke(); F.strokeStyle = 'rgba(56,4,22,.5)'; F.beginPath(); F.arc(x, y, u, 5.6, 8.4); F.stroke(); }
      F.restore();
      gr = F.createRadialGradient(392, 432, 180, 392, 432, 226); gr.addColorStop(0, 'rgba(90,170,255,0)'); gr.addColorStop(0.2, 'rgba(110,190,255,.75)'); gr.addColorStop(1, 'rgba(60,130,255,0)'); F.fillStyle = gr; F.fillRect(0, 150, W, 120);      // 地球のふち
      gr = F.createLinearGradient(0, 236, 0, 270); gr.addColorStop(0, '#3f8fe0'); gr.addColorStop(0.4, '#1a4e9c'); gr.addColorStop(1, '#0a2456'); F.fillStyle = gr; F.beginPath(); F.arc(392, 432, 196, 0, PI2); F.fill();
      F.globalCompositeOperation = 'lighter';      // 月から地球へ帰る、青い光
      for (i = 0; i < 130; i++) {
        u = (star(i + 500) + t * (0.0011 + star(i + 700) * 0.0007)) % 1; v = 1 - u; a = Math.sin(u * Math.PI);
        x = v * v * v * 152 + 3 * v * v * u * 250 + 3 * v * u * u * 300 + u * u * u * 430; y = v * v * v * 110 + 3 * v * v * u * 60 + 3 * v * u * u * 220 + u * u * u * 236;
        x += (star(i + 900) - 0.5) * 26 * a; y += (star(i + 1100) - 0.5) * 18 * a; F.globalAlpha = a * (0.35 + 0.5 * star(i + 1300)); F.fillStyle = i % 6 === 0 ? '#ffffff' : '#7ac4ff'; F.beginPath(); F.arc(x, y, 0.5 + 1.1 * star(i + 1500), 0, PI2); F.fill();
      }
      F.globalAlpha = 1; F.globalCompositeOperation = 'source-over';
      if (!ship && window.REBELL_HOSHIZUNA) { ship = new Image(); ship.src = window.REBELL_HOSHIZUNA.fly.img; }      // 星砂号（09_hoshizuna_art.js。3D モデルを写した絵）。月へ向かう
      if (ship && ship.complete && ship.naturalWidth) {
        F.save(); F.translate(431 + Math.sin(t * 0.013) * 4, 92 + Math.sin(t * 0.021) * 3); F.scale(-1, 1); F.rotate(-0.12); F.globalCompositeOperation = 'lighter';
        [[-20, 5, '255,120,130'], [-3, 15, '130,200,255']].forEach(function (q) { gr = F.createRadialGradient(q[0], q[1], 0, q[0], q[1], 15); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(0.3, 'rgba(' + q[2] + ',.6)'); gr.addColorStop(1, 'rgba(' + q[2] + ',0)'); F.fillStyle = gr; F.fillRect(q[0] - 15, q[1] - 15, 30, 30); });
        F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'high'; F.drawImage(ship, -42, -23, 84, 46.5); F.restore();
      }
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行は 得点・光のかけら・受けた傷・やり直し（◆ は目安）。評価（D〜S）は、月のページが出したもの（moon_core.js の M.rank）
    grade: function () {
      var r = res || { rank: 'D', score: 0, frag: 0, dmg: 0, retry: 0 };
      var rows = [
        ['得点', comma(r.score), r.score >= 170000 ? 3 : r.score >= 110000 ? 2 : r.score >= 50000 ? 1 : 0],
        ['光のかけら', r.frag + ' / 12', r.frag >= 11 ? 3 : r.frag >= 8 ? 2 : r.frag >= 4 ? 1 : 0],
        ['受けた傷', comma(r.dmg), r.dmg <= 100 ? 3 : r.dmg <= 300 ? 2 : r.dmg <= 800 ? 1 : 0],
        ['やり直し', r.retry + ' 回', r.retry === 0 ? 3 : r.retry <= 2 ? 2 : r.retry <= 5 ? 1 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, score, frag, dmg, retry }）
    debugClear: function (o) { var d = { type: TYPE, event: 'clear', rank: 'A', score: 142300, frag: 9, dmg: 214, retry: 1 }, k; for (k in (o || {})) d[k] = o[k]; handle(d); }
  };

  R.STAGES.push({
    id: 'shibushi', ch: 5, shooter: 'shibushi', title: '第6話　志布志　紅い月へ', sub: 'STAGE 6  -  SHIBUSHI : FLIGHT TO THE CRIMSON MOON', bgm: 'moon', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
