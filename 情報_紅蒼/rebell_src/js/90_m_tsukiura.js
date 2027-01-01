// 第5章の外伝「月の裏側」: 帝国の月面基地《コキュートス》の中を進む、横スクロールアクション。STAGES[30]。
//   R.Tsukiura（50_game.js の R.shooterOf が S.shooter === 'tsukiura' で選ぶ）。
//   2026-12-23 の要望: 第5章の外伝のマスから入る月のステージ。別の HTML ファイルにする。帝国の月面基地の中を進む横スクロールアクション。ボスは、帝国騎士になった四角。
//   クリアしたあと、帝国の装置の誤作動で、紅と蒼が過去へ飛ぶ。
//   ユーザーが選んだこと: 前へ進む＋寄り道（15〜20 分）/ 紅と蒼をその場で入れかえる / 第6話のあと、二人だけで別の基地へ / 四角のわけは言わない / 四角は光の中に消える / 着く先は帝国になる前の学園 / 再会は PV の動画。
//   ゲームの中身は moon_base.html（index.html のとなり。rebell_src/stages/moonbase/ の断片と本編のファイルを、tools/make_moonbase.py が 1 つに組む）。会話・場面・曲も、ぜんぶ そちらに入っている。
//   ここは入口だけ（90_m_shibushi.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第5章のマップの外伝のマスへ。
//   途中の進みは、moon_base.html がこの端末に覚える（localStorage の rebell_tsukiura1。つづきコードには入らない）。
//   番号の決まり: STAGES[30] で固定（62_map.js の CH[4].GAI・セーブの r30）。ファイルの名前は 90_m_shibushi.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, PI2 = Math.PI * 2, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-tsukiura', PAGE = 'moon_base.html';
  var IDX = R.STAGES.length;      // このステージの番号（30）
  var Z = null, box = null, fr = null, btn = null, res = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。基地のページは、右下のすみ（28 × 26 px、指のときは 44 × 36 px）に何も置かない（mb.css）
  var BTN = '×', BTN_TITLE = 'REBELL へもどる', BTN2 = 'もう一度おすと REBELL へもどります', ARM = 240, bw = 24;
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; fr = null; btn = null; try { window.focus(); } catch (e) { } }
  function muted() { try { return !!(window.REBELL_AUDIO && window.REBELL_AUDIO.isMuted()); } catch (e) { return false; } }
  function setMuted(b) { try { var A = window.REBELL_AUDIO; if (A && A.setMuted && A.isMuted() !== b) A.setMuted(b); } catch (e) { } }
  function tell(msg) { try { if (fr && fr.contentWindow) fr.contentWindow.postMessage(msg, '*'); } catch (e) { } }
  function calm() { if (!btn) return; btn.textContent = BTN; btn.style.width = bw + 'px'; btn.style.padding = '0'; btn.style.opacity = '.7'; }
  function tick() {
    if (!Z) return;
    Z.t++; if (Z.arm > 0 && --Z.arm === 0) calm();
    var mu = muted(); if (mu !== Z.mute) { Z.mute = mu; tell({ type: TYPE, event: 'mute', muted: mu }); }      // 本体のほうで M をおした: 基地のページの音も合わせる
  }
  function open() {
    close();
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#04040a;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られて止まる（2026-12-24）
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#04040a;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // 基地のページが読めなかったときにも、もどれるように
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
  function quit() {      // 途中でやめる: 第5章のマップの外伝のマスへ（評価は付かない。途中の進みは、基地のページが覚えている）
    if (!Z) return;
    close(); Z = null; G.gaiFrom = null;
    var ch = R.STAGES[IDX].ch - 1;
    if (!(R.openMapCh && R.openMapCh(ch, R.mapNode ? R.mapNode(ch, IDX) : 0, false))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、find = さがした割合（%）
  function tidy(d) { return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', time: num(d.time, 59999), dmg: num(d.dmg, 99999), retry: num(d.retry, 99), find: num(d.find, 100) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d).rank); if (R.Save && R.Save.now) R.Save.now(); }      // 結果が決まった: 評価を すぐ覚える（このあと どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d); close(); Z.done = true; G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // 基地のページで M をおした: 本体の音も合わせる（送り返さない）
  }
  function onMsg(e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); }      // 自分で開いたページからの知らせだけ
  window.addEventListener('message', onMsg);

  function comma(v) { return String(v).replace(/\B(?=(\d{3})+$)/g, ','); }
  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  R.Tsukiura = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'tsukiura'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、基地のページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // iframe のうしろ（と、クリア画面のうしろ）に出る絵: 時の道。暗い中を、目もりのついた光の輪がいくつも回り、まん中の丸い窓に、昼の青い空と白い月が見える
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, cx = W / 2, cy = 118, i, k, a, r, n, gr, u;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      gr = F.createRadialGradient(cx, cy, 10, cx, cy, 300); gr.addColorStop(0, '#27408a'); gr.addColorStop(0.3, '#1a1c50'); gr.addColorStop(0.7, '#0c0a26'); gr.addColorStop(1, '#05040e'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      F.save(); F.globalCompositeOperation = 'lighter';
      for (i = 0; i < 90; i++) {      // まん中から外へ流れる光のすじ
        a = star(i) * PI2; u = (star(i + 90) + t * (0.0022 + star(i + 180) * 0.002)) % 1; r = 40 + u * u * 290; k = 4 + u * 26;
        F.globalAlpha = Math.sin(u * Math.PI) * 0.5; F.strokeStyle = i % 5 === 0 ? '#ff9ac0' : i % 3 === 0 ? '#ffffff' : '#7ab8ff'; F.lineWidth = 0.5 + u * 0.9;
        F.beginPath(); F.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.82); F.lineTo(cx + Math.cos(a) * (r + k), cy + Math.sin(a) * (r + k) * 0.82); F.stroke();
      }
      [[58, 60, 0.004, '#ffd89a'], [84, 48, -0.0028, '#8fd0ff'], [118, 72, 0.0019, '#ffa8c8'], [160, 60, -0.0013, '#a8b8ff']].forEach(function (q, j) {      // 目もりの輪
        F.strokeStyle = q[3]; F.globalAlpha = 0.6 - j * 0.1; F.lineWidth = 1.1; F.beginPath(); F.ellipse(cx, cy, q[0], q[0] * 0.86, 0, t * q[2] * 3, t * q[2] * 3 + PI2 * 0.86); F.stroke();
        F.lineWidth = 0.7; F.beginPath();
        for (n = 0; n < q[1]; n++) { a = n / q[1] * PI2 + t * q[2]; k = n % 5 === 0 ? 6 : 3; F.moveTo(cx + Math.cos(a) * (q[0] - k), cy + Math.sin(a) * (q[0] - k) * 0.86); F.lineTo(cx + Math.cos(a) * (q[0] - 1), cy + Math.sin(a) * (q[0] - 1) * 0.86); }
        F.stroke();
      });
      F.globalAlpha = 1; gr = F.createRadialGradient(cx, cy, 24, cx, cy, 72); gr.addColorStop(0, 'rgba(190,225,255,.75)'); gr.addColorStop(1, 'rgba(120,170,255,0)'); F.fillStyle = gr; F.fillRect(cx - 80, cy - 80, 160, 160);
      F.restore();
      F.save(); F.beginPath(); F.ellipse(cx, cy, 42, 38, 0, 0, PI2); F.clip();      // 丸い窓: 昼の空
      gr = F.createLinearGradient(0, cy - 38, 0, cy + 38); gr.addColorStop(0, '#5fb2f2'); gr.addColorStop(1, '#d8f0ff'); F.fillStyle = gr; F.fillRect(cx - 44, cy - 40, 88, 80);
      F.fillStyle = 'rgba(255,255,255,.72)'; F.beginPath(); F.arc(cx + 14, cy - 13, 7.5, 0, PI2); F.fill(); F.fillStyle = '#8fc8f4'; F.beginPath(); F.arc(cx + 17.4, cy - 15, 6.8, 0, PI2); F.fill();      // 昼の白い月
      F.fillStyle = 'rgba(255,255,255,.9)'; for (i = 0; i < 9; i++) { u = ((star(i + 300) * 110 + t * 0.03) % 110) - 55; F.beginPath(); F.ellipse(cx + u, cy + 6 + star(i + 310) * 14, 9 + star(i + 320) * 8, 2.6 + star(i + 330) * 2, 0, 0, PI2); F.fill(); }
      F.restore();
      F.strokeStyle = 'rgba(255,255,255,.9)'; F.lineWidth = 1.4; F.beginPath(); F.ellipse(cx, cy, 42, 38, 0, 0, PI2); F.stroke();
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行は 時間・受けた傷・やり直し・さがした割合（◆ は目安）。評価（D〜S）は、基地のページが出したもの（mb_base.js の MB.grade）
    grade: function () {
      var r = res || { rank: 'D', time: 0, dmg: 0, retry: 0, find: 0 };
      var rows = [
        ['かかった時間', clock(r.time), !res ? 0 : r.time <= 1080 ? 3 : r.time <= 1500 ? 2 : r.time <= 2400 ? 1 : 0],
        ['受けた傷', comma(r.dmg), !res ? 0 : r.dmg <= 200 ? 3 : r.dmg <= 500 ? 2 : r.dmg <= 1100 ? 1 : 0],
        ['やり直し', r.retry + ' 回', !res ? 0 : r.retry === 0 ? 3 : r.retry <= 2 ? 2 : r.retry <= 5 ? 1 : 0],
        ['さがした割合', r.find + ' %', r.find >= 90 ? 3 : r.find >= 60 ? 2 : r.find >= 30 ? 1 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, time, dmg, retry, find }）
    debugClear: function (o) { var d = { type: TYPE, event: 'clear', rank: 'A', time: 1085, dmg: 214, retry: 1, find: 78 }, k; for (k in (o || {})) d[k] = o[k]; handle(d); }
  };

  R.STAGES.push({
    id: 'tsukiura', ch: 5, gaiden5: true, shooter: 'tsukiura', title: '外伝　月の裏側', sub: 'SIDE STORY  -  THE FAR SIDE OF THE MOON', bgm: 'moon', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
