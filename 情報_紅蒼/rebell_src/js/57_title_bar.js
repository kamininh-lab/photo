// 画面の上に重ねる HTML のボタン。題のメニュー（つづきから・はじめから・つづきコード・PV を見る・LAN 協力プレイ）と、マップの「つづきコード」。2026-12-22 の全体の修正。
//   前は 63_pv.js・64_save.js・59_net.js が、それぞれ別の大きさ・形・場所で置いていて、段がずれ、LAN のボタンは右上の青い月にかかっていた。
//   2026-12-27（題を作りなおしたとき）: 題では、題字の下に縦に並べ、↑ ↓ で選んで、決定（Enter・Space・パッドの A）で入れるようにした。前は、キーボードだと「つづきから」と PV しか選べなかった。
//     選んでいる行には、紅から蒼へ抜ける刃の光が走る。マウスは、重ねるだけで選べる。スマホを縦に持ったときは、絵の下に並べる。
//   ここに R.Bar.add で登録する。出す・しまう・字の大きさは、90_main.js の compose が毎コマ呼ぶ tick() が決める。
//   add({ id, order 並ぶ順（小さいほど上）, label: [広い画面の字, せまい画面の字]（関数でもよい）, sub: 右に添える小さい字を返す関数, show: いま出すか, click: 押したとき,
//         at: 題のメニューでなく、決まった所に置くときの [x, y, 'left' か 'right'] を返す関数（1920x1080 の座標） })
//   R.Bar.move(±1) … 選ぶ行を動かす   R.Bar.go(first) … 選んでいる行（first = true なら、いちばん上の行）を押す。メニューが出ていなければ false
(function () {
  'use strict';
  var R = window.REBELL, L = [], bar = null, wrap = null, W = -1, HH = -1, cur = null, low = 0, CUT = 'polygon(.55em 0,calc(100% - .55em) 0,100% .55em,100% calc(100% - .55em),calc(100% - .55em) 100%,.55em 100%,0 calc(100% - .55em),0 .55em)';
  var STAR = 'polygon(50% 0,57% 43%,100% 50%,57% 57%,50% 100%,43% 57%,0 50%,43% 43%)', BLADE = 'polygon(0 64%,5% 18%,100% 0,90% 88%,3% 100%)';
  var CSS = '#titlebar{position:absolute;left:73.2%;top:44.4%;width:25.6%;display:none;flex-direction:column;align-items:stretch;z-index:5;pointer-events:none}' +
    '#titlebar.slim{left:66%;width:33.4%}' +      // 横に持ったスマホ: 字を小さくしすぎないかわりに、広くとる
    '#titlebar.under{left:6%;width:88%;top:100%;padding-top:14px}' +      // 縦に持ったスマホ: 絵の下
    '#titlebar.under::after{content:"横に持つと、大きな画面で遊べます";margin:22px 0 0 2.1em;font:14px/1 "DotGothic16","Yu Gothic UI","Meiryo",sans-serif;letter-spacing:.04em;color:#a79bd6}' +
    '.tbtn{position:relative;isolation:isolate;pointer-events:auto;display:flex;align-items:center;margin:0;padding:0 .4em 0 1.5em;height:1.78em;min-height:36px;border:0;background:none;color:#fff;text-align:left;font-family:"REBELL Mincho","Yu Mincho","Hiragino Mincho ProN",serif;font-size:1em;font-weight:600;line-height:1;letter-spacing:.08em;white-space:nowrap;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;' +
      'text-shadow:0 0 .22em #0a0420,0 0 .5em #0a0420,0 .06em .16em #000;transition:padding .16s cubic-bezier(.2,.8,.2,1);animation:tbIn .42s cubic-bezier(.16,.9,.3,1) both;animation-delay:calc(var(--i)*.055s)}' +
    '.tbtn.main{font-size:1.32em;height:1.72em}' +
    '.tbtn small{margin-left:auto;padding-left:.8em;font:400 .54em "DotGothic16","Yu Gothic UI","Meiryo",sans-serif;letter-spacing:.04em;color:#ffe3f1}.tbtn:not(.main) small{font-size:max(11px,.62em)}' +
    '.tbtn::before{content:"";position:absolute;inset:.08em 0 .08em 0;z-index:-1;clip-path:' + BLADE + ';background:linear-gradient(90deg,#ff2448 0%,#d3269a 34%,rgba(86,84,255,.86) 66%,rgba(42,190,255,0) 100%);transform:scaleX(0);transform-origin:0 50%;opacity:0;transition:transform .2s cubic-bezier(.16,.9,.3,1),opacity .12s}' +
    '.tbtn::after{content:"";position:absolute;left:.34em;top:50%;width:.86em;height:.86em;margin-top:-.43em;background:#fff;clip-path:' + STAR + ';transform:scale(0) rotate(-90deg);transition:transform .24s cubic-bezier(.2,1.5,.4,1)}' +
    '.tbtn.sel{padding-left:1.78em}.tbtn.sel::before{transform:none;opacity:1}.tbtn.sel::after{transform:none}.tbtn:active::before{filter:brightness(1.5)}' +
    '@keyframes tbIn{from{opacity:0;transform:translateX(2.4em)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){@keyframes tbIn{from{opacity:0}to{opacity:1}}}' +
    '.rbtn{position:absolute;z-index:5;isolation:isolate;pointer-events:auto;height:2.6em;min-height:30px;margin:0;padding:0 1em;border:0;background:none;color:#fff;font-family:"DotGothic16","Yu Gothic UI","Meiryo",sans-serif;font-weight:400;line-height:1;letter-spacing:.05em;white-space:nowrap;cursor:pointer;outline:none;filter:drop-shadow(0 0 .35em rgba(55,230,255,.55));-webkit-tap-highlight-color:transparent}' +
    '.rbtn::before{content:"";position:absolute;inset:0;z-index:-2;background:#fff;clip-path:' + CUT + '}' +
    '.rbtn::after{content:"";position:absolute;inset:2px;z-index:-1;background:rgba(18,12,52,.97);clip-path:' + CUT + '}' +
    '.rbtn:hover::after,.rbtn:focus-visible::after{background:#c4257f}';
  function press(o) { o.el.blur(); o.click(); tick(); }
  function make(o) {
    var b = document.createElement('button'); b.type = 'button'; b.id = o.id; b.className = o.at ? 'rbtn' : 'tbtn'; b.style.display = 'none';
    b.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (R.onGesture) R.onGesture(); });      // 画面をさわって始まるのと、いっしょに働かないように
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); press(o); });
    if (!o.at) {
      b.appendChild(document.createElement('span')); b.appendChild(document.createElement('small'));
      ['pointerenter', 'focus'].forEach(function (k) { b.addEventListener(k, function () { choose(o); }); });
      b.addEventListener('keydown', function (e) { if (e.code === 'Enter' || e.code === 'Space') e.preventDefault(); });      // Tab で選んでいるとき: 決定は、ゲームの入力（90_main.js）だけが受けとる
    }
    o.el = b; o.txt = o.more = ''; o.vis = false; return b;
  }
  function build() {
    if (bar || !document.body) return !!bar;
    wrap = document.getElementById('wrap') || document.body;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    bar = document.createElement('div'); bar.id = 'titlebar'; wrap.appendChild(bar); return true;
  }
  function rows() { return L.filter(function (o) { return !o.at && o.vis; }); }
  function choose(o) { if (cur === o) return; if (cur && cur.el) cur.el.classList.remove('sel'); cur = o; if (o) o.el.classList.add('sel'); }
  function add(o) { L.push(o); L.sort(function (a, b) { return a.order - b.order; }); }
  function tick() {
    if (!L.length || !build()) return;
    var w = wrap.clientWidth || 1000, h = window.innerHeight, any = false, narrow = w < 760, fresh = false, dirty = false, i = 0;
    L.forEach(function (o) { if (!o.el) { make(o); fresh = true; } });
    if (fresh) L.forEach(function (o) { (o.at ? wrap : bar).appendChild(o.el); });      // 並ぶ順に入れなおす
    if (w !== W || h !== HH || fresh) {
      W = w; HH = h; var under = h - wrap.getBoundingClientRect().bottom > 236;      // 絵の下に、並べるだけのあきがあるか（縦に持ったスマホ・タブレット）
      dirty = true; bar.className = under ? 'under' : narrow ? 'slim' : ''; bar.style.fontSize = (under ? Math.max(20, w * 0.05) : Math.max(15, w * 0.0177)).toFixed(1) + 'px';
      L.forEach(function (o) { if (o.at) { o.el.style.fontSize = Math.max(12, w * 0.0132).toFixed(1) + 'px'; o.el.style.padding = narrow ? '0 .8em' : '0 1em'; } });
    }
    L.forEach(function (o) {
      var on = !R.Feel.busy() && !!o.show(), t = typeof o.label === 'function' ? o.label() : o.label, s = t[narrow && o.at ? 1 : 0], m = on && o.sub ? o.sub() || '' : o.more, p;
      if (on !== o.vis) { o.vis = on; dirty = true; o.el.style.display = on ? (o.at ? 'block' : 'flex') : 'none'; }
      if (s !== o.txt) { o.txt = s; (o.at ? o.el : o.el.firstChild).textContent = s; }
      if (m !== o.more) { o.more = m; o.el.lastChild.textContent = m; }
      if (on && !o.at) { any = true; if (o.row !== i) { o.row = i; o.el.style.setProperty('--i', i); o.el.classList.toggle('main', i === 0); } i++; }      // いちばん上の行は大きく
      if (on && o.at && (p = o.at())) { o.el.style.top = (p[1] / 10.8).toFixed(2) + '%'; o.el.style.left = p[2] === 'right' ? 'auto' : (p[0] / 19.2).toFixed(2) + '%'; o.el.style.right = p[2] === 'right' ? (100 - p[0] / 19.2).toFixed(2) + '%' : 'auto'; }
    });
    if (any && !(cur && cur.vis)) choose(rows()[0]); else if (!any) choose(null);      // 出たときは、いちばん上の行から
    var d = any ? 'flex' : 'none'; if (bar.style.display !== d) bar.style.display = d;
    if (dirty) low = !any || bar.className === 'under' ? 0 : (bar.offsetTop + bar.offsetHeight) / wrap.clientHeight * 1080;
  }
  function move(d) { var v = rows(), i = v.indexOf(cur); if (!v.length) return false; choose(v[(i + d + v.length) % v.length]); R.snd('select'); return true; }
  function go(first) { var v = rows(), o = first || v.indexOf(cur) < 0 ? v[0] : cur; if (!o) return false; press(o); return true; }
  R.Bar = { add: add, tick: tick, move: move, go: go, now: function () { return cur && cur.id; }, low: function () { return low; } };      // low = メニューの下のはし（1920x1080 の座標。絵の外に出しているときは 0）
})();
