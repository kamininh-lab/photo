// 画面の上に重ねる HTML のボタンの並び（題の「はじめから」「つづきコード」「PV を見る」「LAN 協力プレイ」、マップの「つづきコード」）。2026-12-22 の全体の修正。
//   前は 63_pv.js・64_save.js・59_net.js が、それぞれ別の大きさ・形・場所で置いていて、段がずれ、LAN のボタンは右上の青い月にかかっていた。
//   ここに R.Bar.add で登録すると、題では「PRESS ENTER」の下に、同じ形で 1 列に並ぶ。出す・しまう・字の大きさは、90_main.js の compose が毎コマ呼ぶ tick() が決める。
//   add({ id, order 並ぶ順（小さいほど左）, label: [広い画面の字, せまい画面の字], show: いま出すか, click: 押したとき, at: 題の列でなく、決まった所に置くときの [x, y, 'left' か 'right'] を返す関数（1920x1080 の座標） })
(function () {
  'use strict';
  var R = window.REBELL, L = [], bar = null, wrap = null, W = -1, CUT = 'polygon(.55em 0,calc(100% - .55em) 0,100% .55em,100% calc(100% - .55em),calc(100% - .55em) 100%,.55em 100%,0 calc(100% - .55em),0 .55em)';
  var CSS = '#titlebar{position:absolute;left:49%;right:1.1%;top:57.6%;display:none;justify-content:center;align-items:center;gap:.7em;z-index:5;pointer-events:none}' +
    '.rbtn{position:relative;z-index:5;isolation:isolate;pointer-events:auto;height:2.6em;min-height:30px;margin:0;padding:0 1em;border:0;background:none;color:#fff;font-family:"DotGothic16","Yu Gothic UI","Meiryo",sans-serif;font-weight:400;line-height:1;letter-spacing:.05em;white-space:nowrap;cursor:pointer;outline:none;filter:drop-shadow(0 0 .35em rgba(55,230,255,.55));-webkit-tap-highlight-color:transparent}' +
    '.rbtn::before{content:"";position:absolute;inset:0;z-index:-2;background:#fff;clip-path:' + CUT + '}' +
    '.rbtn::after{content:"";position:absolute;inset:2px;z-index:-1;background:rgba(18,12,52,.97);clip-path:' + CUT + '}' +
    '.rbtn:hover::after,.rbtn:focus-visible::after{background:#c4257f}.rbtn.at{position:absolute}';
  function make(o) {
    var b = document.createElement('button'); b.type = 'button'; b.id = o.id; b.className = 'rbtn' + (o.at ? ' at' : ''); b.style.display = 'none';
    b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });      // 画面をさわって始まるのと、いっしょに働かないように
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); b.blur(); o.click(); tick(); });
    o.el = b; o.txt = ''; o.vis = false; return b;
  }
  function build() {
    if (bar || !document.body) return !!bar;
    wrap = document.getElementById('wrap') || document.body;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    bar = document.createElement('div'); bar.id = 'titlebar'; wrap.appendChild(bar); return true;
  }
  function add(o) { L.push(o); L.sort(function (a, b) { return a.order - b.order; }); }
  function tick() {
    if (!L.length || !build()) return;
    var w = wrap.clientWidth || 1000, any = false, narrow = w < 760, fresh = false;
    L.forEach(function (o) { if (!o.el) { make(o); fresh = true; } });
    if (fresh) L.forEach(function (o) { (o.at ? wrap : bar).appendChild(o.el); });      // 並ぶ順に入れなおす
    if (w !== W || fresh) { W = w; bar.style.fontSize = Math.max(12, w * 0.0132).toFixed(1) + 'px'; bar.style.gap = narrow ? '.5em' : '.7em'; L.forEach(function (o) { o.el.style.fontSize = Math.max(12, w * 0.0132).toFixed(1) + 'px'; o.el.style.padding = narrow ? '0 .8em' : '0 1em'; }); }
    L.forEach(function (o) {
      var on = !R.Feel.busy() && !!o.show(), s = o.label[narrow ? 1 : 0], p;
      if (on !== o.vis) { o.vis = on; o.el.style.display = on ? 'block' : 'none'; }
      if (s !== o.txt) { o.txt = s; o.el.textContent = s; }
      if (on && !o.at) any = true;
      if (on && o.at && (p = o.at())) { o.el.style.top = (p[1] / 10.8).toFixed(2) + '%'; o.el.style.left = p[2] === 'right' ? 'auto' : (p[0] / 19.2).toFixed(2) + '%'; o.el.style.right = p[2] === 'right' ? (100 - p[0] / 19.2).toFixed(2) + '%' : 'auto'; }
    });
    var d = any ? 'flex' : 'none'; if (bar.style.display !== d) bar.style.display = d;
  }
  R.Bar = { add: add, tick: tick };
})();
