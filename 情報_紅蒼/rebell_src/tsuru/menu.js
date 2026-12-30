// 幕の画面：はじめ・ひと休み（設定）・札の手ならい・思い出の花札・章をえらぶ・倒れたとき・結果。キーボードとパッドでも、同じように選べる
//   var M = TSURU.newMenu({ act(名, 値), snd(名), opt, set(名, 値), kind() }) ／ M.show(名) ／ M.hide() ／ M.move(向き, くり返しか) ／ M.ok() ／ M.wall いま出ている幕
(function (G) {
  'use strict';
  var T = G.TSURU = G.TSURU || {}, D = G.document; function $(i) { return D.getElementById(i); }
  function el(t, c, s) { var e = D.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; }
  T.CHAPTERS = [['s1', '一　大手橋'], ['s2', '二　能舞台の庭'], ['s3', '三　御殿の廊下'], ['s4', '四　大広間'], ['s5', '五　大屋根'], ['s6', '六　奥御書院'], ['s7', '七　夜明けの堀']];
  T.RANKS = ['たん', 'たね', '猪鹿蝶', '三光', '四光', '五光'];
  T.time = function (s) { s = Math.round(s); return Math.floor(s / 60) + ' 分 ' + ('0' + s % 60).slice(-2) + ' 秒'; };
  // 技の帳：[押す順, 名, 説明]。l 札 h 大札 d 身かわし y 役 u ねらう
  var WAZA = [['l l l l l', '札あらし', '札を扇のようにまく。五つまで、つながる'], ['h', '牡丹', '足もとで、大きな花が咲く。まわりを押しかえす'], ['l h', '藤のぼり', '前の霊を、まとめて打ちあげる'], ['l l h', '百羽', '両手で、目にもとまらない札の雨。押しつづけると、長くまく'], ['l l l h', '月の輪', '体ごとまわる札の輪。三つめの輪が、いちばん広い'], ['l l l l h', '花ふぶき', '前へ、桜の札の大波。遠くまで、とどく'], ['l l l l l h', '大札くずし', '大きな札を、前へつぎつぎに倒す。守りもくずす'], ['d', '身かわし', '光ったしゅんかんなら「見切り」。時が、ゆっくりになる。走りながら使うと、しばらく速く走れる'], ['y', '役を打つ', '一枚で松に鶴、二枚で芒に月、三枚で三光。打たれたところからでも、すぐに出せる'], ['u', 'ねらう', 'いちばん近い霊に、目をはなさない。もう一度で、もどす'], ['w', '札返し', '飛んでくる矢と火は、札を当てると、打ちかえせる'], ['k', 'こいこい', '三枚そろえたまま打ちつづけると、三光が、さらに強くなる。打たれると、流れる']];

  T.newMenu = function (o) {
    var M = { wall: '' }, B = D.body, back = [], cur = null, garF = null, finT = -1, titleT = 0, dai = null;
    function mk(n) { return $(n); }
    function btn(s, go, main, val) { var b = el('button', 'bt' + (main ? ' main' : ''), s); b.setAttribute('data-go', go); if (val !== undefined) b.__val = val; return b; }
    D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-go]'); if (!b || !M.wall || !$(M.wall).contains(b)) return; o.snd('ok'); o.act(b.getAttribute('data-go'), b.__val); });
    D.addEventListener('pointerover', function (e) { var b = e.target.closest && e.target.closest('.mk button,.mk input'); if (b && M.wall && $(M.wall).contains(b) && e.pointerType === 'mouse') sel(b, true); });
    function all() { if (!M.wall) return []; return [].slice.call($(M.wall).querySelectorAll('button,input')).filter(function (b) { return !b.disabled && b.offsetParent; }); }
    function sel(b, quiet) { if (cur === b) return; if (cur) cur.classList.remove('psel'); cur = b; if (b) { b.classList.add('psel'); if (!quiet && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); if (b.__see) b.__see(); if (!quiet) o.snd('ui'); } }
    M.show = function (n, first) { if (M.wall) $(M.wall).classList.remove('on'); M.wall = n; $(n).classList.add('on'); B.classList.add('wall'); cur && cur.classList.remove('psel'); cur = null; var L = all(), q = first || $(n).querySelector('.main') || L[0]; if (q && o.kind() !== 'touch') sel(q, true); M.fit(); };
    M.hide = function () { if (M.wall) $(M.wall).classList.remove('on'); M.wall = ''; B.classList.remove('wall'); if (cur) cur.classList.remove('psel'); cur = null; };
    M.move = function (d) {
      var L = all(); if (!L.length) return; if (!cur || L.indexOf(cur) < 0) { sel(L[0]); return; } if (cur.type === 'range' && (d === 'left' || d === 'right')) { cur.value = +cur.value + (d === 'right' ? 1 : -1) * +cur.step; cur.dispatchEvent(new Event('input')); o.snd('ui'); return; }
      var a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, bst = null, bs = 1e9; L.forEach(function (b) { if (b === cur) return; var r = b.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, m = d === 'left' ? -x : d === 'right' ? x : d === 'up' ? -y : y, s = d === 'left' || d === 'right' ? Math.abs(y) : Math.abs(x); if (m < 6) return; var v = m + s * 2.4; if (v < bs) { bs = v; bst = b; } }); if (bst) sel(bst); else if (d === 'up' || d === 'down') { a = $(M.wall).querySelector('.sc'); if (a) a.scrollBy({ top: d === 'up' ? -90 : 90, behavior: 'smooth' }); }
    };
    M.ok = function () { if (cur && cur.type !== 'range') cur.click(); };
    // 巻かないと見えない所が下に残っているあいだは、下のはしを、うすくする
    function more() { var s = M.wall && $(M.wall).querySelector('.sc'); if (s) s.classList.toggle('more', s.scrollHeight - s.scrollTop - s.clientHeight > 6); }
    D.addEventListener('scroll', more, true);

    // ---- はじめの画面 ----
    M.title = function (q) {
      var m = $('menu1'); m.innerHTML = ''; function tan(s, go, main, sub, val) { var b = el('button', 'tan' + (main ? ' main' : '')), u = el('span', 'tate'); if (sub) u.appendChild(el('small', '', sub)); u.appendChild(D.createTextNode(s)); b.appendChild(u); b.setAttribute('data-go', go); b.__val = val; m.appendChild(b); return b; }
      if (q.run) tan('つづきから', 'resume', 1, q.run); tan('はじめから', 'begin', !q.run); if (q.clear) { tan('千人渡し', 'hard', 0, 'むずかしい'); tan('章をえらぶ', 'shou'); } if (q.mem) tan('思い出の花札', 'omoide'); tan('設定', 'menu'); tan(q.emb ? '地図へもどる' : '本編へもどる', 'map');
      $('sub1').innerHTML = 'REBELL ― 紅蒼交錯　寄り道<br>第六章　第二話「つながれた風」の夜' + (q.rank >= 0 ? '<br>いちばんの役　' + T.RANKS[q.rank] : ''); titleT = 0; M.show('title');
    };
    /** 題字の置き場 [大きさ, x, y]（画面に対する割合）。縦の画面では、右はしに、ボタンの上までの高さで */
    function place() { var W = innerWidth, V = innerHeight, s; if (V <= W) { dai = [0.162, 0.205, 0.11]; return; } s = Math.min(0.27 * W, ($('menu1').getBoundingClientRect().top - 0.065 * V) / T.moji.tall); dai = [s / V, 1 - 0.86 * s / W, 0.05]; }
    // ---- 設定 ----
    function range(k, n, a, b, st) { var d = el('div'), i = el('input'); d.appendChild(el('span', '', n)); i.type = 'range'; i.min = a; i.max = b; i.step = st; i.value = o.opt[k]; i.setAttribute('aria-label', n); i.addEventListener('input', function () { o.set(k, +i.value); }); d.appendChild(i); return d; }
    function pickOne(k, n, L) { var d = el('div'), g = el('span', 'g'); d.appendChild(el('span', '', n)); L.forEach(function (q) { var b = el('button', 'bt' + (o.opt[k] === q[0] ? ' on' : ''), q[1]); b.addEventListener('click', function (e) { e.stopPropagation(); o.set(k, q[0]); o.snd('ok'); g.querySelectorAll('.bt').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); }); g.appendChild(b); }); d.appendChild(g); return d; }
    M.menu = function (q) {
      $('where').textContent = q.play ? q.where : 'この端末に、のこります'; $('menu').querySelector('h2').firstChild.nodeValue = q.play ? 'ひと休み' : '設定'; var m = $('menu2'), s = el('div', 'set'); m.innerHTML = '';
      [range('bgm', '曲', 0, 1, 0.05), range('sfx', '効果音', 0, 1, 0.05), pickOne('mute', '音', [[false, '出す'], [true, '消す']]), range('cam', 'カメラの速さ', 0.4, 2, 0.1), pickOne('flip', 'カメラの上下', [[false, 'ふつう'], [true, '逆']]), pickOne('auto', '押しつづけて連撃', [[true, 'する'], [false, 'しない']]), pickOne('shake', '画面のゆれ', [[1, 'ふつう'], [0.4, '弱い'], [0, 'なし']]), pickOne('q', '絵のこまかさ', [[0, '自動'], [1, '高い'], [2, 'ふつう'], [3, '軽い']])].forEach(function (d) { s.appendChild(d); }); m.appendChild(s);
      var r = $('menu3'); r.innerHTML = ''; r.appendChild(btn(q.play ? 'つづける' : 'もどる', 'back', 1)); r.appendChild(btn('札の手ならい', 'waza')); if (q.play) { r.appendChild(btn('思い出の花札', 'omoide')); r.appendChild(btn('記した所からやりなおす', 'retry')); r.appendChild(btn('はじめの画面へ', 'title')); r.appendChild(btn(q.emb ? '地図へもどる' : '本編へもどる', 'map')); } M.show('menu');
    };
    // ---- 札の手ならい ----
    M.waza = function () { var K = o.kind(), N = { l: ['J', 'X', '札'], h: ['K', 'Y', '大札'], d: ['L', 'A', '身かわし'], y: ['I', 'B', '役'], u: ['U', 'RB', ''] }, i = K === 'pad' ? 1 : K === 'touch' ? 2 : 0, w = $('wzl'); w.innerHTML = ''; WAZA.forEach(function (q) { if (i === 2 && q[0] === 'u') return; var d = el('div'), t = el('dt'), e = el('dd'); q[0].split(' ').forEach(function (c) { if (N[c]) t.appendChild(el('kbd', '', N[c][i])); }); if (!t.firstChild) t.textContent = q[0] === 'w' ? '札が当たると' : '札を三枚持って'; e.appendChild(el('b', '', q[1])); e.appendChild(el('span', '', q[2])); d.appendChild(t); d.appendChild(e); w.appendChild(d); }); M.show('waza'); };
    // ---- 思い出の花札 ----
    M.omoide = function (mask) {
      var L = T.omoide || [], n = 0, m = $('oml'), p = $('omo'), i; m.innerHTML = ''; for (i = 0; i < 12; i++) n += mask >> i & 1; $('omn').textContent = n + '／12 枚'; p.innerHTML = n ? '' : '城のあちこちに、先代と打った札が落ちている。'; var first = null; L.forEach(function (q, i) { var have = mask >> i & 1, b = el('button', have ? '' : 'no'); if (have) { T.setFuda(b, q.n); first = first || b; } b.setAttribute('aria-label', have ? q.name : 'まだ見つけていない札'); b.__see = function () { p.innerHTML = ''; if (!have) { p.textContent = '（まだ、見つけていない）'; return; } p.appendChild(el('b', '', q.name)); q.lines.forEach(function (l, j) { if (j) p.appendChild(D.createElement('br')); p.appendChild(D.createTextNode(l)); }); more(); }; b.addEventListener('click', function (e) { e.stopPropagation(); sel(b); b.__see(); }); m.appendChild(b); }); M.show('omoide', first); if (first) first.__see();
    };
    M.shou = function (q) { var m = $('shl'); m.innerHTML = ''; T.CHAPTERS.forEach(function (c, i) { if (i > q.reach) return; m.appendChild(btn(c[1], 'chapter', 0, c[0])); }); M.show('shou'); };
    // ---- 倒れたとき ----
    M.fail = function (q) { $('failt').innerHTML = ''; q.text.split('\n').forEach(function (l, i) { if (i) $('failt').appendChild(D.createElement('br')); $('failt').appendChild(D.createTextNode(l)); }); var r = $('failb'); r.innerHTML = ''; r.appendChild(btn('もう一度', 'again', 1)); r.appendChild(btn('はじめの画面へ', 'title')); M.show('fail'); };
    // ---- 結果：千羽鶴が、上から下へ、夜から夜明けの色で下がっていく ----
    M.fin = function (q) {
      $('rank').textContent = q.rank >= 0 ? T.RANKS[q.rank] : 'わたり終えた'; $('rank').className = q.rank >= 0 ? '' : 'nagai'; $('rank').style.animation = 'none'; void $('rank').offsetWidth; $('rank').style.animation = ''; var d = $('finl'); d.innerHTML = ''; [['渡した数', '千'], ['かかった時間', q.full ? T.time(q.time) : '（途中の章から）'], ['いちばん長い連', q.combo + ' 連'], ['役を打った数', q.yakus + ' 回'], ['打たれた数', q.hurts + ' 回'], ['灯が消えた数', q.fails + ' 回'], ['思い出の花札', q.mem + '／12 枚']].forEach(function (k) { d.appendChild(el('dt', '', k[0])); d.appendChild(el('dd', '', k[1])); }); var s = $('finq'); s.innerHTML = ''; q.text.split('\n').forEach(function (l, i) { if (i) s.appendChild(D.createElement('br')); s.appendChild(D.createTextNode(l)); });
      var r = $('finb'); r.innerHTML = ''; if (q.emb) r.appendChild(btn('地図へもどる', 'clear', 1)); r.appendChild(btn('はじめの画面へ', 'title', !q.emb)); r.appendChild(btn('思い出の花札', 'omoide')); var c = $('fin').querySelector('canvas'); garF = T.garland(c, { cols: 25, rows: 40, top: 0, seed: 5, big: 1 }); garF.set(0); finT = 0; M.show('fin');
    };
    // 千羽鶴の広さ。縦の画面では、字の上に、横いっぱいに
    function finBox() { var e = $('fin'), c = e.querySelector('canvas'), t = innerHeight > innerWidth; c.style.width = t ? '100%' : '56vw'; c.style.height = t ? Math.max(120, Math.round(e.querySelector('.r').getBoundingClientRect().top - 10)) + 'px' : ''; }
    M.tick = function (dt) {
      if (finT >= 0 && M.wall === 'fin') { finT += dt; var n = Math.min(1000, Math.floor(1000 * Math.pow(Math.min(1, finT / 4.2), 1.5))); if (n > garF.n) { if (Math.floor(n / 50) > Math.floor(garF.n / 50)) o.snd('oru', n / 1000); garF.set(n); } if (n >= 1000) finT = -1; }
      if (M.wall === 'title') { titleT += dt; o.logo($('title').querySelector('canvas'), titleT / 3.4, dai[0], dai[1], dai[2]); }
    };
    M.fit = function () { if (garF && M.wall === 'fin') { finBox(); garF.fit(); } if (M.wall === 'title') place(); more(); };
    return M;
  };
})(window);
