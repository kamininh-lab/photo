// 外伝「このみ姫の脱出」（第3章と第4章のあいだ）: 3D 一人称のステルスゲーム。R.HimeEsc（50_game.js の R.shooterOf が S.shooter === 'hime' で選ぶ）。
//   2026-12-06 の要望:「第3章と第4章の間に、このみ姫が玉龍帝国を脱出するステージを作成したい。下記のHTMLは玉龍探索の別のゲームファイルであるが、
//   これを帝国のようにまがまがしくし、地図や中身を使って脱出ゲームを作成してほしい。ゲームはステルスゲームとして作成をお願いしたい。」
//   ユーザーが選んだこと: 3D 一人称のまま / 見つかったら追いかけられて逃げる / 校内を広くめぐる（鍵を別の建物へ取りに行く）/ 帝国の中の誰かが鍵を開ける。
//   ゲームの中身は hime_escape.html（index.html のとなり。art/参照ゲーム/校内探索.html に rebell_src/stages/escape/esc_game.js を差しこんで tools/make_escape.py が作る）。
//   ここは入口だけ: 画面いっぱいの iframe で hime_escape.html を開き、クリアの知らせ（postMessage）を受けて、いつものクリア画面 → 第4章のマップへ進める。
//   古仁屋のあとの「第3章 完」から第4章へ移るとき、まだ遊んでいなければ自動で始まる（62_map.js の R.gaiden2Start。黒瀬の外伝と同じ決まり）
//   2026-12-22 の直し（寄り道の入口 90_m_hana.js と同じ形に）:
//     「もどる」のボタンは、ふだんは「×」だけ（右下のすみ 28 × 26 px、指のときは おしやすいように 44 × 36 px）で、2 回おして戻る。
//       前の「× REBELL へもどる」は、パソコンの画面で丸い地図の下のはしにかかり、指のときは 会話を送るタップで 1 回おしただけで外伝が閉じた。
//       小さい「×」は、丸い地図（右 22・下 32 px から上）と、指のボタン（下 56 px から上）の下の、何も無い帯に収まる。
//     本体の消音（M キー）を、外伝のページへ伝える: 開くときは合図 #mute、開いたあとは mute の知らせ。外伝のページは自分の音のスイッチ（N キー・「操作と設定」の「音」）を持っていて、
//       本体が消音のあいだは鳴らさない。外伝の中で音をオンにしたら、本体の消音も解く（mute の知らせ・muted: false が来る。rebell_src/stages/escape/esc_sound.js）。
//       ページは、知らせを聞けるようになると ready を送ってくる（読みこみ直したときも）。そのたびに、いまの消音を答える（合図は、開いたときのものなので）。
//     知らせは、自分で開いた外伝のページからのものだけ受ける。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif', TYPE = 'rebell-escape';
  var Z = null, box = null, fr = null, btn = null, res = null;
  // 「もどる」のボタン: ふだんは「×」だけ（幅 bw。指で遊んでいるときは大きく）。1 回目で字が変わり（字のぶん広がる）、4 秒（240 コマ）のうちに もう一度おすと戻る
  var BTN = '×', BTN_TITLE = 'REBELL へもどる', BTN2 = 'もう一度おすと REBELL へもどります', ARM = 240, bw = 24;
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; fr = null; btn = null; try { window.focus(); } catch (e) { } }
  function muted() { try { return !!(window.REBELL_AUDIO && window.REBELL_AUDIO.isMuted()); } catch (e) { return false; } }      // 本体で音を消している（M キー）
  function setMuted(b) { try { var A = window.REBELL_AUDIO; if (A && A.setMuted && A.isMuted() !== b) A.setMuted(b); } catch (e) { } }
  function tell(msg) { try { if (fr && fr.contentWindow) fr.contentWindow.postMessage(msg, '*'); } catch (e) { } }      // 開いている外伝のページへ知らせる
  function idle() { if (!btn) return; btn.textContent = BTN; btn.style.width = bw + 'px'; btn.style.padding = '0'; btn.style.opacity = '.7'; }
  function tick() {
    if (!Z) return;
    Z.t++; if (Z.arm > 0 && --Z.arm === 0) idle();
    var mu = muted(); if (mu !== Z.mute) { Z.mute = mu; tell({ type: TYPE, event: 'mute', muted: mu }); }      // 本体のほうで M をおした（キーが本体に届いていたとき）: 外伝のページの音も合わせる
  }
  function open() {
    close();
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0a0306;';
    var f = fr = document.createElement('iframe'), tag = [];
    // 指で遊んでいたら、外伝もはじめから指のボタンを出す（touch。esc_touch.js が # のすぐあとを読むので、先頭に書く）。ゲームパッドも、外伝の中で読めるように（2026-12-07）
    if (I.touchOn) tag.push('touch');
    if (muted()) tag.push('mute');      // 外伝のページは自分で音を鳴らすので、消音も伝える（esc_sound.js）
    f.src = 'hime_escape.html' + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; pointer-lock *; gamepad *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られて止まる（2026-12-24）
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0a0306;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // 外伝のページが読めなかったときにも、もどれるように（ふだんは、外伝の一時停止の画面の「マップへもどる」を使う）
    var big = !!I.touchOn, bh = big ? 32 : 22;      // 指のときは 40 × 32、ふだんは 24 × 22（どちらも、右と下に 4 px あける）
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#ffd9cf;background:rgba(40,8,14,.8);border:1px solid #7a2a30;border-radius:4px;cursor:pointer;opacity:.7;';
    b.onclick = function () {      // 2 回おして戻る（1 回目は、字が変わるだけ。キーが また外伝のページへ届くように、ページへ戻す）
      if (!Z) return;
      if (Z.arm > 0) { quit(); return; }
      Z.arm = ARM; b.textContent = BTN2; b.style.width = 'auto'; b.style.padding = '0 8px'; b.style.opacity = '1';
      try { b.blur(); f.focus(); } catch (e) { }
    };
    box.appendChild(b);
    document.body.appendChild(box);
    try { f.focus(); } catch (e) { }
  }
  function quit() {      // 途中でやめる: 第3章のマップ（古仁屋）へ戻る。進み具合は外伝のページが覚えている
    if (!Z) return;
    close(); Z = null;
    var gf = G.gaiFrom; G.gaiFrom = null;      // 外伝のマス（62_map.js）から始めたときは、そのマスへ戻る（2026-12-07）
    if (!(R.openMapCh && R.openMapCh(gf != null ? gf : 2, gf != null ? R.mapGai(gf) : 4))) { G.state = 'title'; G.stateT = 0; }
  }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'clear') { res = { time: d.time || 0, caught: d.caught || 0 }; close(); Z.done = true; G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }      // ポーズ画面の「タイトルに戻る」（2026-12-12。90_main.js の toTitle が、この外伝を閉じてタイトルへ）
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // 外伝のページで音をオンにした: 本体の消音も解く（ページへは送り返さない）
    else if (d.event === 'ready') { Z.mute = muted(); tell({ type: TYPE, event: 'mute', muted: Z.mute }); }      // ページが知らせを聞けるようになった（開いたとき。「はじめからやり直す」でページが読みこみ直されたときも）: いまの消音を答える。合図 #mute は開いたときのものなので、読みこみ直すと古い
  }
  function onMsg(e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); }      // 自分で開いた外伝のページからの知らせだけ
  window.addEventListener('message', onMsg);
  R.HimeEsc = {
    ckText: 'ENTER で、もう一度',
    on: function () { return !!Z && !!G.S && G.S.shooter === 'hime'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;      // mute = 外伝のページに伝えてある消音（はじめは合図 #mute で）
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);
      open();
    },
    stop: function () { close(); Z = null; },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    draw: function (F, SCALE) {      // iframe のうしろ（と、クリア画面のうしろ）に出る絵
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      var gr = F.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#16040a'); gr.addColorStop(1, '#3a0a14');
      F.fillStyle = gr; F.fillRect(0, 0, W, H);
      F.fillStyle = '#c8202c'; F.beginPath(); F.arc(W * 0.72, H * 0.3, 34, 0, Math.PI * 2); F.fill();
      F.fillStyle = 'rgba(22,4,10,.55)'; F.beginPath(); F.arc(W * 0.72 + 9, H * 0.3 - 5, 31, 0, Math.PI * 2); F.fill();
      F.fillStyle = '#0c0206';      // 城の影
      F.fillRect(0, H * 0.72, W, H * 0.28);
      [[30, 60, 44], [96, 40, 30], [150, 84, 60], [236, 52, 36], [300, 70, 52], [380, 46, 34], [430, 90, 50]].forEach(function (b) { F.fillRect(b[0], H * 0.72 - b[1], b[2], b[1] + 2); F.fillRect(b[0] + b[2] / 2 - 3, H * 0.72 - b[1] - 12, 6, 12); });
      // 題の字は出さない（2026-12-06 の要望:「外伝マップのタイトルと設定は不要」「名前を明かさずに、？？？に」。月と城の影だけ）
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    grade: function () {
      var t = res ? res.time : 0, n = res ? res.caught : 0, mm = Math.floor(t / 60), ss = Math.floor(t % 60);
      var tp = t <= 600 ? 3 : t <= 900 ? 2 : t <= 1500 ? 1 : 0, cp = n === 0 ? 3 : n <= 2 ? 2 : n <= 5 ? 1 : 0, total = tp + cp;
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['つかまった回数', n + ' 回', cp]], total: total, rank: total >= 6 ? 'S' : total >= 4 ? 'A' : total >= 3 ? 'B' : total >= 1 ? 'C' : 'D' };
    },
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res } : null; },
    // 確認用: クリアの知らせが来たことにする
    debugClear: function (time, caught) { handle({ type: TYPE, event: 'clear', time: time || 0, caught: caught || 0 }); }
  };
})();
