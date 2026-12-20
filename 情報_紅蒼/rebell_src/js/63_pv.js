// タイトル画面から PV（プロモーション動画）を見る。動画はゲームの HTML に入れず、外から読む。
//   タイトル画面に「PV を見る」のボタンを出す（クリック・タップ、またはキーボードの V）。
//   見ている間は G.state = 'pv'（ゲームは止まる）。Esc・閉じるボタン・最後まで見たら、タイトルへ戻る。
//   動画の場所（2026-12-20 から）: 公開ページでは、GitHub のリリース「pv」の REBELL_PV_release.mp4 を読む
//     （リポジトリに入れると 1 ファイル 100MB までで、版を替えるたびに履歴がふくらむため。リリースは 1 ファイル 2GiB まで）。
//     読めなければ、となりの PV フォルダーの REBELL_PV_1分_720p.mp4（第 46 版のまま残した予備。もう差しかえない）。
//   手元（file:// や localhost・LAN）では、となりの PV フォルダー（dev.html 用に ../PV/ も）を先に読む（ネットにつながっていなくても見られる）。
//   リリースの動画は 1 時間だけ有効な一時 URL から届くので、途中で読めなくなったら、同じ所から読みなおす（2 回まで）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game;
  var FILE = 'REBELL_PV_1分_720p.mp4';      // 予備（リポジトリに残した第 46 版）
  var REL = 'https://github.com/kamininh-lab/photo/releases/download/pv/REBELL_PV_release.mp4';      // 本番（GitHub のリリース「pv」。新しい版は、同じ名前でここへ差しかえる）
  var PAGES = 'https://kamininh-lab.github.io/photo/' + encodeURIComponent('情報_紅蒼') + '/PV/' + encodeURIComponent(FILE);
  var h = location.hostname;
  var home = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(h) || /\.(localhost|test)$/.test(h) || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h);
  var SRCS = home ? ['PV/REBELL_PV_release.mp4', 'PV/' + FILE, '../PV/REBELL_PV_release.mp4', '../PV/' + FILE, REL, PAGES] : [REL, 'PV/' + FILE, PAGES];
  var box = null, video = null, msg = null, btn = null, on = false, tryN = 0, lastT = 0, again = 0;

  function css(el, s) { el.setAttribute('style', s); return el; }
  function build() {
    if (box) return;
    var wrap = document.getElementById('wrap') || document.body;
    // タイトル画面のボタン（「サイバーパンク 2D ドットアクション」と「PRESS ENTER」の間。位置は 1920x1080 の画面に合わせた %）
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'pvBtn';
    btn.textContent = '▶  PV を見る（V）';
    css(btn, 'position:absolute;left:65.8%;top:50%;width:16.3%;height:4.6%;min-width:96px;min-height:28px;white-space:nowrap;padding:0;display:none;z-index:5;cursor:pointer;' +
      'font:700 max(11px, calc(min(100vw, 100vh * 16 / 9) * 0.0145)) "Yu Gothic UI","Meiryo",sans-serif;letter-spacing:.08em;color:#ffffff;' +
      'background:linear-gradient(90deg, rgba(255,79,176,.35), rgba(55,230,255,.35));border:2px solid rgba(255,255,255,.85);border-radius:6px;' +
      'box-shadow:0 0 14px rgba(255,79,176,.7), inset 0 0 12px rgba(55,230,255,.35);text-shadow:0 0 8px #ff4fb0;');
    btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); });
    wrap.appendChild(btn);
    // 動画の幕
    box = css(document.createElement('div'), 'position:fixed;inset:0;z-index:50;background:#000;display:none;align-items:center;justify-content:center;flex-direction:column;');
    video = document.createElement('video');
    video.id = 'pvVideo'; video.controls = true; video.playsInline = true; video.preload = 'auto';
    css(video, 'width:min(100vw, calc(100vh * 16 / 9));max-height:100vh;background:#000;outline:none;');
    video.addEventListener('ended', function () { setTimeout(close, 600); });
    video.addEventListener('timeupdate', function () { if (video.currentTime > 1) lastT = video.currentTime; });
    video.addEventListener('error', function () { if (!on) return; if (lastT > 1 && again < 2) reload(); else next(); });
    msg = css(document.createElement('div'), 'position:absolute;left:0;right:0;top:45%;text-align:center;color:#ffb8e6;font:20px "Yu Gothic UI","Meiryo",sans-serif;display:none;');
    var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕  閉じる（Esc）';
    css(x, 'position:absolute;right:16px;top:12px;z-index:2;padding:8px 16px;font:700 16px "Yu Gothic UI","Meiryo",sans-serif;color:#fff;background:rgba(20,10,48,.75);border:2px solid #ff4fb0;border-radius:6px;cursor:pointer;');
    x.addEventListener('click', function (e) { e.preventDefault(); close(); });
    box.appendChild(video); box.appendChild(msg); box.appendChild(x);
    document.body.appendChild(box);
    window.addEventListener('keydown', function (e) { if (on && (e.code === 'Escape' || e.code === 'Backspace')) { e.preventDefault(); close(); } }, true);
  }
  function play() { var p = video.play(); if (p && p.catch) p.catch(function () { }); }
  function next() {      // 次の場所から読む。ぜんぶだめなら、知らせる
    if (tryN >= SRCS.length) { msg.style.display = 'block'; msg.textContent = 'PV を読みこめませんでした。インターネットにつながっているか、ゲームと同じフォルダーに「PV」フォルダーがあるかを確かめてください。'; return; }
    lastT = 0; again = 0;
    video.src = SRCS[tryN++];
    play();
  }
  function reload() {      // 途中で読めなくなった（リリースの一時 URL の期限切れなど）: 同じ場所から読みなおして、見ていた所へ戻る
    again++;
    var t = lastT;
    video.addEventListener('loadedmetadata', function () { try { video.currentTime = t; } catch (e) { } }, { once: true });
    video.src = SRCS[tryN - 1];
    play();
  }
  function open() {
    build(); if (on) return;
    on = true; tryN = 0; msg.style.display = 'none';
    G.state = 'pv'; G.stateT = 0; R.bgm(null); R.snd('select');
    btn.style.display = 'none'; box.style.display = 'flex';
    next();
  }
  function close() {
    if (!on) return;
    on = false; video.pause(); video.removeAttribute('src'); video.load();
    box.style.display = 'none';
    G.state = 'title'; G.stateT = 0; G.titleFade = 16; R.bgm('title');
    if (R.input && R.input.clearHits) R.input.clearHits();
  }
  // タイトル画面の間だけ、ボタンを出す
  function watch() {
    if (btn) {
      btn.style.display = (!on && G.state === 'title' && !(G.titleFade > 8)) ? 'block' : 'none';
      var wide = (btn.parentNode.clientWidth || 1000) >= 760, label = wide ? '▶  PV を見る（V）' : '▶ PV を見る';      // せまい画面（スマホ）では、キーの案内を省く
      if (btn.textContent !== label) btn.textContent = label;
      var top = wide ? '50%' : '60.5%';      // せまい画面では、最小の大きさでも字にかからないよう、「PRESS ENTER」の下へ
      if (btn.style.top !== top) btn.style.top = top;
    }
    requestAnimationFrame(watch);
  }
  var started = false;
  function start() { if (started || !document.body) return; started = true; build(); watch(); }
  window.addEventListener('DOMContentLoaded', start);
  if (document.readyState !== 'loading') start();
  R.PV = { open: open, close: close, isOpen: function () { return on; }, srcs: function () { return SRCS.slice(); } };
})();
