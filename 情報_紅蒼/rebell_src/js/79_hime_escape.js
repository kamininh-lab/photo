// 外伝「このみ姫の脱出」（第3章と第4章のあいだ）: 3D 一人称のステルスゲーム。R.HimeEsc（50_game.js の R.shooterOf が S.shooter === 'hime' で選ぶ）。
//   2026-12-06 の要望:「第3章と第4章の間に、このみ姫が玉龍帝国を脱出するステージを作成したい。下記のHTMLは玉龍探索の別のゲームファイルであるが、
//   これを帝国のようにまがまがしくし、地図や中身を使って脱出ゲームを作成してほしい。ゲームはステルスゲームとして作成をお願いしたい。」
//   ユーザーが選んだこと: 3D 一人称のまま / 見つかったら追いかけられて逃げる / 校内を広くめぐる（鍵を別の建物へ取りに行く）/ 帝国の中の誰かが鍵を開ける。
//   ゲームの中身は hime_escape.html（index.html のとなり。art/参照ゲーム/校内探索.html に rebell_src/escape/esc_game.js を差しこんで tools/make_escape.py が作る）。
//   ここは入口だけ: 画面いっぱいの iframe で hime_escape.html を開き、クリアの知らせ（postMessage）を受けて、いつものクリア画面 → 第4章のマップへ進める。
//   古仁屋のあとの「第3章 完」から第4章へ移るとき、まだ遊んでいなければ自動で始まる（62_map.js の R.gaiden2Start。黒瀬の外伝と同じ決まり）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var Z = null, box = null, res = null;
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; try { window.focus(); } catch (e) { } }
  function open() {
    close();
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0a0306;';
    var f = document.createElement('iframe');
    // 指で遊んでいたら、外伝もはじめから指のボタンを出す（#touch。esc_touch.js）。ゲームパッドも、外伝の中で読めるように（2026-12-07）
    f.src = 'hime_escape.html' + (I.touchOn ? '#touch' : ''); f.allow = 'fullscreen; pointer-lock; gamepad'; f.setAttribute('allowfullscreen', '');
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0a0306;';
    box.appendChild(f);
    var b = document.createElement('button');      // 外伝のページが読めなかったときにも、もどれるように
    b.type = 'button'; b.textContent = '× REBELL へもどる';
    b.style.cssText = 'position:absolute;right:8px;bottom:8px;z-index:2;font:12px ' + FONT + ';padding:4px 10px;color:#ffd9cf;background:rgba(40,8,14,.8);border:1px solid #7a2a30;border-radius:4px;cursor:pointer;opacity:.7;';
    b.onclick = function () { quit(); };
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
  function onMsg(e) {
    var d = e && e.data; if (!d || d.type !== 'rebell-escape' || !Z) return;
    if (d.event === 'clear') { res = { time: d.time || 0, caught: d.caught || 0 }; close(); Z.done = true; G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }      // ポーズ画面の「タイトルに戻る」（2026-12-12。90_main.js の toTitle が、この外伝を閉じてタイトルへ）
  }
  window.addEventListener('message', onMsg);
  R.HimeEsc = {
    ckText: 'ENTER で、もう一度',
    on: function () { return !!Z && !!G.S && G.S.shooter === 'hime'; },
    start: function () {
      Z = { t: 0, done: false }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);
      open();
    },
    stop: function () { close(); Z = null; },
    update: function () { G.t++; if (Z) Z.t++; },
    idle: function () { if (Z) Z.t++; },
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
    debugClear: function (time, caught) { onMsg({ data: { type: 'rebell-escape', event: 'clear', time: time || 0, caught: caught || 0 } }); }
  };
})();
