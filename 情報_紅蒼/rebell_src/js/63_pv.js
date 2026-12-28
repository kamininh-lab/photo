// タイトル画面から PV（プロモーション動画）を見る。動画はゲームの HTML に入れず、外から読む。
//   タイトル画面に「PV を見る」のボタンを出す（クリック・タップ、またはキーボードの V）。
//   見ている間は G.state = 'pv'（ゲームは止まる）。Esc・閉じるボタン・最後まで見たら、タイトルへ戻る。
//   動画の場所（2026-12-20 から）: 公開ページでは、GitHub のリリース「pv」の REBELL_PV_release.mp4 だけを読む
//     （リポジトリに入れると 1 ファイル 100MB までで、版を替えるたびに履歴がふくらむため。リリースは 1 ファイル 2GiB まで）。
//   スマホ・タブレット（指だけの端末）は、同じリリースの軽い版 REBELL_PV_release_720p.mp4 を先に読み、無ければ上の動画を読む（2026-12-27。上の動画は約 1GB で、12Mbps 以上の回線でないと止まる）。
//   読むときは、いつも種類（video/mp4）を添える。リリースの動画は「種類の分からないファイル」として届くので、URL だけを渡すと、iPhone・iPad・Mac の Safari が再生を断る（2026-12-27）。
//   手元（file:// や localhost・LAN）では、art/PV/ の同じ名前のファイルを先に読む（ネットにつながっていなくても見られる。dev.html からは ../../art/PV/）。
//     PV のフォルダーは、2026-12-24 に art の中へ移した（ユーザーの依頼。前は、ゲームのとなりの PV/）。
//   リリースの動画は 1 時間だけ有効な一時 URL から届くので、途中で読めなくなったら、同じ所から読みなおす（2 回まで）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game;
  var FILE = 'REBELL_PV_release.mp4', LITE = 'REBELL_PV_release_720p.mp4';
  var REL = 'https://github.com/kamininh-lab/photo/releases/download/pv/';      // 本番（GitHub のリリース「pv」。新しい版は、2 本とも同じ名前でここへ差しかえる）
  var h = location.hostname;
  var home = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(h) || /\.(localhost|test)$/.test(h) || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h);
  var finger = false; try { finger = navigator.maxTouchPoints > 0 && window.matchMedia('(hover: none) and (pointer: coarse)').matches; } catch (e) { }      // 00_core.js と同じ見分け方
  var SRCS = (home ? ['art/PV/' + FILE, '../../art/PV/' + FILE] : []).concat(finger ? [REL + LITE] : [], [REL + FILE]);
  // 指だけの端末では、高さをブラウザーの欄を除いた所（dvh）で測り、閉じるボタンにキーの名前を出さない。横向きでは、動画の左右をあけて、ボタンを動画の外へ出す（重なると、動画の右上の消音ボタンが押せない）
  var CSS = '@media (hover:none) and (pointer:coarse){#pvVideo{width:min(100vw,calc(100dvh*16/9))!important;max-height:100dvh!important}#pvClose{min-height:44px}#pvClose .key{display:none}}' +
    '@media (hover:none) and (pointer:coarse) and (orientation:landscape){#pvVideo{width:min(calc(100vw - 120px),calc(100dvh*16/9))!important}#pvClose{right:6px!important;top:6px!important;width:48px;height:48px;padding:0!important}#pvClose .word{display:none}}';
  var box = null, video = null, msg = null, on = false, tryN = 0, lastT = 0, again = 0;

  function css(el, s) { el.setAttribute('style', s); return el; }
  function build() {
    if (box) return;
    var wrap = document.getElementById('wrap') || document.body;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    // 動画の幕
    box = css(document.createElement('div'), 'position:fixed;inset:0;z-index:50;background:#000;display:none;align-items:center;justify-content:center;flex-direction:column;');
    video = document.createElement('video');
    video.id = 'pvVideo'; video.controls = true; video.playsInline = true; video.preload = 'auto';
    css(video, 'width:min(100vw, calc(100vh * 16 / 9));max-height:100vh;background:#000;outline:none;');
    video.addEventListener('ended', function () { setTimeout(close, 600); });
    video.addEventListener('timeupdate', function () { if (video.currentTime > 1) lastT = video.currentTime; });
    video.addEventListener('error', failed);
    msg = css(document.createElement('div'), 'position:absolute;left:0;right:0;top:45%;padding:0 16px;box-sizing:border-box;text-align:center;color:#ffb8e6;font:clamp(15px,4.2vw,20px)/1.6 "Yu Gothic UI","Meiryo",sans-serif;display:none;');
    var x = document.createElement('button'); x.type = 'button'; x.id = 'pvClose'; x.innerHTML = '✕ <span class="word">閉じる<span class="key">（Esc）</span></span>'; x.setAttribute('aria-label', 'PV を閉じる');
    css(x, 'position:absolute;right:16px;top:12px;z-index:2;padding:8px 16px;font:700 16px "Yu Gothic UI","Meiryo",sans-serif;color:#fff;background:rgba(20,10,48,.75);border:2px solid #ff4fb0;border-radius:6px;cursor:pointer;');
    x.addEventListener('click', function (e) { e.preventDefault(); close(); });
    box.appendChild(video); box.appendChild(msg); box.appendChild(x);
    document.body.appendChild(box);
    window.addEventListener('keydown', function (e) { if (on && (e.code === 'Escape' || e.code === 'Backspace')) { e.preventDefault(); close(); } }, true);
  }
  function play() { var p = video.play(); if (p && p.catch) p.catch(function () { }); }
  function load(url) {      // 種類を添えて読む
    var s = document.createElement('source');
    s.src = url; s.type = 'video/mp4'; s.addEventListener('error', failed);
    video.textContent = ''; video.appendChild(s); video.load(); play();
  }
  function failed() {      // 読めなかった: はじめから読めないときは <source> から、途中で切れたときは video から届く
    if (!on || (this !== video && this.parentNode !== video)) return;      // 閉じたあとや、ほかの動画に替えたあとに届いた、前の分
    if (lastT > 1 && again < 2) reload(); else next();
  }
  function next() {      // 次の場所から読む。ぜんぶだめなら、知らせる
    if (tryN >= SRCS.length) { msg.style.display = 'block'; msg.textContent = home ? 'PV を読みこめませんでした。インターネットにつながっているか、ゲームのフォルダーに「art\\PV\\REBELL_PV_release.mp4」があるかを確かめてください。' : 'PV を再生できませんでした。インターネットにつながっているかを確かめて、もう一度ためしてください。つながっているのに見られないときは、ほかのブラウザーかパソコンでためしてください。'; return; }
    lastT = 0; again = 0;
    load(SRCS[tryN++]);
  }
  function reload() {      // 途中で読めなくなった（リリースの一時 URL の期限切れなど）: 同じ場所から読みなおして、見ていた所へ戻る
    again++;
    var t = lastT;
    video.addEventListener('loadedmetadata', function () { try { video.currentTime = t; } catch (e) { } }, { once: true });
    load(SRCS[tryN - 1]);
  }
  function open() {
    build(); if (on) return;
    on = true; tryN = 0; msg.style.display = 'none';
    G.state = 'pv'; G.stateT = 0; R.bgm(null); R.snd('select');
    R.Bar.tick(); box.style.display = 'flex';
    next();
  }
  function close() {
    if (!on) return;
    on = false; video.pause(); video.textContent = ''; video.load();
    box.style.display = 'none';
    G.state = 'title'; G.stateT = 0; G.titleFade = 16; R.bgm('title');
    if (R.input && R.input.clearHits) R.input.clearHits();
  }
  // 題のボタン（57_title_bar.js の列に並ぶ）
  R.onTitle = function () { return !on && !(R.Net && R.Net.role === 'guest') && G.state === 'title' && !(R.Title && R.Title.busy()) && !(G.titleFade > 8) && !(R.Save && R.Save.isOpen()); };
  R.Bar.add({ id: 'pvBtn', order: 30, label: ['PV を見る', 'PV を見る'], show: function () { return R.onTitle(); }, click: function () { open(); } });
  var started = false;
  function start() { if (started || !document.body) return; started = true; build(); }
  window.addEventListener('DOMContentLoaded', start);
  if (document.readyState !== 'loading') start();
  R.PV = { open: open, close: close, isOpen: function () { return on; }, srcs: function () { return SRCS.slice(); } };
})();
