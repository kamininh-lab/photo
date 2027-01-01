// 第6章 第4話「甲突川」：画面の文字・会話の窓・ボタン（第3話 si_hud.js の写しを、水切りに合わせて直した）。中身は ka_flow.js・ka_scene.js・ka_main.js が決めて、ここは出すだけ
(function (G) {
  'use strict';
  var UP = G.UP, D = G.document, cl = UP.cl, NAME = ['紅', '蒼'];
  function $(s) { return D.querySelector(s); } function all(s, e) { return Array.prototype.slice.call((e || D).querySelectorAll(s)); }

  // 操作の表。k = キーボード、p = パッド、t = 指
  var OPS = [
    ['紅で押す（高く跳ねる）', { k: 'J　または Z・左クリック', p: 'X（□）・A（×）・LB', t: '画面の左がわを さわる' }], ['蒼で押す（低く走る）', { k: 'K　または X・右クリック', p: 'B（○）・Y（△）・RB', t: '画面の右がわを さわる' }],
    ['かじ（左右へ よせる）', { k: '← →　または A D', p: '左スティック', t: 'さわった指を、左右に すべらせる' }], ['投げる', { k: 'スペース か J を 長おしして、はなす', p: 'A を 長おしして、はなす', t: '長おしして、はなす' }], ['ねらいを 変える', { k: 'ためる間に ← →', p: 'ためる間に 左スティック', t: 'さわったまま、左右に すべらせる' }],
    ['会話を進める', { k: 'Enter　または スペース', p: 'A（×）', t: '画面をさわる' }], ['メニュー・場面をとばす', { k: 'Esc　または P', p: 'スタート', t: '右上のボタン' }], ['音を消す・もどす', { k: 'M', p: '―', t: '―' }]];
  var K = function (t) { return '<kbd>' + t + '</kbd>'; }, sp = function () { return Array.prototype.map.call(arguments, function (t) { return '<span>' + t + '</span>'; }).join(''); };
  var HINT = {
    push: { key: sp('水の上の 輪が しぼみきる時に ' + K('J') + '紅　か ' + K('K') + '蒼'), pad: sp('水の上の 輪が しぼみきる時に X：紅　か B：蒼'), touch: sp('水の上の 輪が しぼみきる時に、左：紅　か 右：蒼') },
    kaji: { key: sp(K('←') + K('→') + '左右へ よせる'), pad: sp('左スティック：左右へ よせる'), touch: sp('さわった指を すべらせて、左右へ よせる') },
    fune: { key: sp('舟は、手前で ' + K('J') + '紅。高く とびこえる'), pad: sp('舟は、手前で X：紅。高く とびこえる'), touch: sp('舟は、手前で 左：紅。高く とびこえる') },
    ita: { key: sp('板は、手前で ' + K('K') + '蒼。低く くぐる'), pad: sp('板は、手前で B：蒼。低く くぐる'), touch: sp('板は、手前で 右：蒼。低く くぐる') },
    cross: { key: sp('紅と蒼を かわるがわる「ぴたり」で 4 回', '紅蒼交錯'), pad: sp('紅と蒼を かわるがわる「ぴたり」で 4 回', '紅蒼交錯'), touch: sp('紅と蒼を かわるがわる「ぴたり」で 4 回', '紅蒼交錯') }
  };

  // o = { act(名前, 値), set(名前, 値), snd(名前), opt, sv, EMB }
  UP.newHud = function (o) {
    var H = { wall: null, k: 'key' }, b = D.body, now = { hint: '', who: -1 }, bits = [], bt = 0, el = {}, bigT = 0, popT = 0, t3T = 0, duoT = 0, story = null; ['team', 'chain', 'bit', 'way', 'gap', 'c-hi', 'c-ishi', 'hop', 'iki', 'tame', 'pk-k', 'pk-a', 'big', 'pop', 't3', 'duo', 'hint', 'skip', 'why', 'fade', 'white', 'box'].forEach(function (i) { el[i] = D.getElementById(i); });
    H.load = function (t, p) { if (t) $('#loadp').textContent = t; $('#bar').style.transform = 'scaleX(' + p + ')'; }; H.fail = function (t) { b.classList.add('bad'); b.classList.remove('ready'); H.mode('title'); $('#loadp').textContent = t; };
    H.mode = function (m) { b.classList.remove('title', 'play'); b.classList.add(m); }; H.scene = function (on) { b.classList.toggle('scene', !!on); }; H.sub = function (p) { put('sub', p, function (v) { b.dataset.sub = v; }); };
    H.kind = function (k) { H.k = k; b.dataset.kind = k; var h = now.hint; now.hint = ''; H.hint(h); ops(); keys(); };
    function keys() { var q = { key: ['<kbd>J</kbd>', '<kbd>K</kbd>'], pad: ['<kbd>X</kbd>', '<kbd>B</kbd>'], touch: ['', ''] }[H.k]; [el['pk-k'], el['pk-a']].forEach(function (e, i) { e.firstElementChild.innerHTML = q[i] + NAME[i]; }); now.tk = null; }
    function ops() { var q = { key: 'k', pad: 'p', touch: 't' }[H.k]; $('#ops').innerHTML = OPS.filter(function (r) { return r[1][q] !== '―'; }).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1][q] + '</dd></div>'; }).join(''); }
    H.hint = function (n) { if (n === now.hint) return; now.hint = n; if (!n) { el.hint.classList.remove('on'); return; } el.hint.innerHTML = HINT[n][H.k]; el.hint.classList.add('on'); }; H.hinted = function () { return now.hint; };

    // ---- 遊んでいる間の ひとこと：順番に 1 つずつ。w = 0 紅・1 蒼 ----
    H.say = function (w, t, sec) { if (bits.length < 5) bits.push([w, t, sec || Math.max(1.6, 0.8 + t.length * 0.11)]); }; H.hush = function () { bits.length = 0; bt = 0; el.bit.classList.remove('on'); }; H.saying = function () { return bits.length + (bt > 0 ? 1 : 0); };
    function again(e) { e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
    H.big = function (t, sub, c, sec) { var e = el.big; e.className = 'hud ' + (c || ''); e.style.setProperty('--bt', (sec || 1.7) + 's'); e.firstChild.textContent = t; e.lastChild.textContent = sub || ''; again(e); bigT = sec || 1.7; };
    H.pop = function (t, c) { var e = el.pop; e.className = 'hud ' + (c || ''); e.textContent = t; again(e); popT = 0.9; };
    // 三段の題：小さな字・大きな字・説明。big3 = 区間の名（2.8 秒で消える）、card = 場面の題（null で消す）
    function three(q, c) { var e = el.t3; if (!q) { e.classList.remove('on'); t3T = 0; return; } e.className = c; e.children[0].textContent = q[0] || ''; e.children[1].textContent = q[1] || ''; e.children[2].textContent = q[2] || ''; again(e); }
    H.big3 = function (a, m, c) { three([a, m, c], 'zone'); t3T = 2.8; }; H.card = function (q, kind) { three(q, kind ? 'zone' : 'title'); t3T = 0; };
    H.duo = function (t) { el.duo.textContent = t; again(el.duo); duoT = 1.5; };
    H.why = function (t, sub) { if (!t) { el.why.classList.remove('on'); return; } el.why.firstChild.textContent = t; el.why.lastChild.textContent = sub || ''; el.why.classList.add('on'); };
    H.skip = function (on) { el.skip.classList.toggle('on', !!on); };

    // ---- 会話の窓。L = [{ who, face, text: [1〜2行] }]、q = { line(行) 出たとき, end() 終わったとき } ----
    var NM = { kurenai: '紅', aoi: '蒼' }, CO = { kurenai: '#ff5a86', aoi: '#58b8ff' };
    H.story = function (L, q) { story = { L: L, i: -1, o: q || {}, n: 0, len: 0, t: 0 }; b.classList.add('talk'); H.next(); }; H.telling = function () { return !!story; };
    H.next = function () {
      var s = story, q; if (!s) return; if (s.i >= 0 && s.n < s.len) { s.n = s.len; paint(); return; } if (++s.i >= s.L.length) { story = null; b.classList.remove('talk'); if (s.o.end) s.o.end(); return; } q = s.L[s.i]; s.t = 0; s.n = 0; s.lines = q.text; s.len = q.text.join('').length; var f = q.face && UP.FACE && UP.FACE[q.who + '_' + q.face]; el.box.classList.toggle('nof', !f); if (f) $('#box img').src = f; $('#box .nm').textContent = NM[q.who]; el.box.style.setProperty('--bc', CO[q.who]);
      var tx = $('#box .tx'); tx.textContent = ''; s.sp = q.text.map(function () { var e = D.createElement('span'); e.appendChild(D.createElement('b')); e.appendChild(D.createElement('i')); tx.appendChild(e); return e; }); if (s.i) o.snd('next'); if (s.o.line) s.o.line(q, s.i); paint(); };
    function paint() { var s = story, n = s.n; s.sp.forEach(function (e, i) { var x = s.lines[i], k = cl(Math.floor(n), 0, x.length); e.firstChild.textContent = x.slice(0, k); e.lastChild.textContent = x.slice(k); n -= x.length; }); el.box.classList.toggle('typing', s.n < s.len); }
    H.endStory = function () { story = null; b.classList.remove('talk'); };
    var dn = -1; addEventListener('pointerdown', function (e) { dn = story ? e.pointerId : -1; }, true); addEventListener('pointerup', function (e) { if (!story || H.wall || dn !== e.pointerId) return; dn = -1; var t = e.target; if (t && t.closest && t.closest('button,a,input,select,.wall')) return; H.next(); });      // 会話の間は、画面のどこをさわっても先へ

    H.tick = function (dt) {
      if (story) { story.t += dt; if (story.n < story.len) { story.n = Math.min(story.len, story.n + dt * 40); paint(); } else if (H.auto && story.t > H.auto + story.len / 40) H.next(); }
      if (bt > 0) { bt -= dt; if (bt <= 0) el.bit.classList.remove('on'); } else if (bits.length && !story) { var q = bits.shift(); el.bit.style.setProperty('--bc', ['var(--k)', 'var(--a)'][q[0]]); el.bit.textContent = q[1]; el.bit.setAttribute('aria-label', NAME[q[0]] + '「' + q[1] + '」'); el.bit.classList.add('on'); bt = q[2]; }
      if (bigT > 0) { bigT -= dt; if (bigT <= 0) el.big.classList.remove('on'); } if (popT > 0) { popT -= dt; if (popT <= 0) el.pop.classList.remove('on'); } if (t3T > 0) { t3T -= dt; if (t3T <= 0) el.t3.classList.remove('on'); } if (duoT > 0) { duoT -= dt; if (duoT <= 0) el.duo.classList.remove('on'); } };

    // ---- 毎こまの数字 ----
    function put(k, v, f) { if (now[k] !== v) { now[k] = v; f(v); } }
    // 川の帯に、区間の しるしを立てる
    H.course = function (L, end) { L.forEach(function (q, i) { if (!i) return; var e = D.createElement('div'); e.className = 'tk'; e.style.left = (q.s / end * 100) + '%'; $('#way .ln').appendChild(e); }); H.end = end; };
    H.press = function (w, r) { var e = el[w ? 'pk-a' : 'pk-k']; e.classList.add('dn'); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('dn'); }, 130); };
    H.hop = function (n) { el.hop.firstChild.textContent = n; again(el.hop); };
    H.show = function (q) { // { sub aim・fly, s, left つぎの岸まで, far 遠投, last 前に押した人, ch つながり, v いきおい 0〜1, pow, hold, win, lamps, stones, who 投げる人 }
      H.sub(q.sub); var W = now.ww || (now.ww = $('#way .ln').clientWidth || 300); if ((now.wn = (now.wn || 0) + 1) % 60 === 0) now.ww = 0; put('me', Math.round(cl(q.s / H.end, 0, 1) * W), function (v) { $('#way .me').style.transform = 'translateX(' + v + 'px)'; $('#way .dn0').style.transform = 'scaleX(' + (v / W).toFixed(3) + ')'; });
      put('far', !!q.far, function (v) { el.gap.firstChild.data = v ? 'とんだ' : 'つぎの岸まで'; }); put('left', Math.max(0, Math.round(q.left)), function (v) { el.gap.children[0].textContent = v; });
      put('who', q.sub === 'aim' ? q.who : q.last < 0 ? 2 : 1 - q.last, function (w) { b.classList.toggle('ka', w === 0); el['pk-k'].classList.toggle('nx', w !== 1); el['pk-a'].classList.toggle('nx', w !== 0); });
      put('ch', q.ch + '/' + q.last, function () { all('i', el.chain).forEach(function (e, i) { var w = q.ch - 1 - i; e.className = i < q.ch ? (w % 2 === 0) === (q.last === 0) ? 'k' : 'a' : ''; }); });
      put('v', Math.round(cl(q.v, 0, 1) * 50), function (v) { el.iki.querySelector('b').style.transform = 'scaleX(' + v / 50 + ')'; }); put('vl', q.v < 0.2, function (v) { el.iki.classList.toggle('low', v); });
      if (q.sub === 'aim') { put('pw', Math.round(q.pow * 200), function (v) { el.tame.querySelector('b').style.transform = 'scaleX(' + v / 200 + ')'; }); put('pz', Math.round(q.win * 70), function (v) { var e = el.tame.querySelector('s'); e.style.left = 81 - v / 10 + '%'; e.style.width = v / 5 + '%'; }); put('tk', (q.hold ? 1 : 0) + H.k + q.who, function () { el.tame.firstChild.innerHTML = q.hold ? '金色の所で、はなす' : { key: K('スペース') + 'を 長おしして、投げる', pad: 'A を 長おしして、投げる', touch: '長おしして、投げる' }[H.k]; }); }
      put('hi', q.lamps, function (v) { el['c-hi'].textContent = v + ' / 40'; }); put('is', q.stones, function (v) { el['c-ishi'].textContent = '石 ' + v; }); };
    H.cross = function () { var e = el.chain; e.classList.remove('full'); void e.offsetWidth; e.classList.add('full'); };

    // ---- 窓 ----
    function wall(id) { ['menu', 'done', 'secs'].forEach(function (i) { D.getElementById(i).classList.toggle('on', i === id); }); H.wall = id; b.classList.toggle('open', !!id); all('.psel').forEach(function (e) { e.classList.remove('psel'); }); if (id) { var f = $('#' + id + ' .pri'); if (f && H.k !== 'touch') f.focus({ preventScroll: true }); D.getElementById(id).scrollTop = 0; } else if (D.activeElement && D.activeElement !== b) D.activeElement.blur(); }
    H.menu = function (on, play) { $('#m-acts').hidden = !play; wall(on ? 'menu' : null); };
    H.secs = function (on) { if (on) { var L = $('#seclist'); L.textContent = ''; UP.PICK.forEach(function (k, i) { var e = D.createElement('button'), m = D.createElement('small'); e.type = 'button'; e.textContent = k[1]; m.textContent = k[2]; e.appendChild(m); if (!i) e.className = 'pri'; e.addEventListener('click', function () { o.snd('ui'); o.act('sec', k[0]); }); L.appendChild(e); }); } wall(on ? 'secs' : null); };
    H.title = function (sv) { var c = sv.s && sv.s.cp !== 'open'; $('#s-cont').hidden = !c; if (c) $('#s-cont small').textContent = UP.NAMES[sv.s.cp] || ''; $('#s-go').textContent = c ? 'はじめから' : sv.n ? 'もう一度、はじめから' : 'はじめる'; $('#s-go').classList.toggle('go', !c); $('#s-en').hidden = $('#s-secs').hidden = !sv.n; $('#start .list').classList.toggle('few', !sv.n); $('#s-quit').hidden = $('#m-quit').hidden = !o.EMB; $('#m-title').hidden = !!o.EMB; var r = $('#s-best'); r.hidden = !sv.best; if (sv.best) r.innerHTML = ['いちばんよい評価 ' + sv.best.r + '（石 ' + sv.best.n + ' こ）', sv.far ? '遠投 ' + sv.far + ' m' : ''].map(function (t) { return t ? '<span>' + t + '</span>' : ''; }).join(''); };
    // 終わりの窓：g = { rank, head, rows: [[名前, 書き方, ◆ 0〜3 または なし]], note }
    H.done = function (g) { if (!g) { if (H.wall === 'done') wall(null); return; } $('#d-rank').textContent = g.rank; $('#d-head').textContent = g.head || 'とどいた'; $('#d-rows').innerHTML = g.rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td><td class="dia">' + (r[2] === undefined ? '' : '◆◆◆'.slice(0, r[2]) + '<i>' + '◆◆◆'.slice(r[2]) + '</i>') + '</td></tr>'; }).join(''); $('#d-note').textContent = g.note || ''; wall('done'); };
    H.busy = function () { return !b.classList.contains('play') || !!H.wall; };
    // パッドと矢印キーで、ボタンを選ぶ
    H.ui = function (d) { var root = H.wall ? D.getElementById(H.wall) : $('#start'), L = all('button,input,select', root).filter(function (e) { return e.offsetParent !== null; }), i = L.indexOf($('.psel') && root.contains($('.psel')) ? $('.psel') : D.activeElement); if (d === 'back') { o.act('back'); return; } if (!L.length) return; if (d === 'ok') { if (i < 0) i = 0; if (L[i].type === 'checkbox' || L[i].tagName === 'BUTTON') L[i].click(); return; } if (!/^(up|down|left|right)$/.test(d)) return; var e = L[i]; if (e && e.type === 'range' && (d === 'left' || d === 'right')) { e.value = +e.value + (d === 'right' ? 0.1 : -0.1); e.dispatchEvent(new Event('input')); return; } i = i < 0 ? 0 : (i + (d === 'down' || d === 'right' ? 1 : -1) + L.length) % L.length; L.forEach(function (x) { x.classList.remove('psel'); }); L[i].classList.add('psel'); L[i].focus({ preventScroll: true }); L[i].scrollIntoView({ block: 'nearest' }); o.snd('next'); };
    [['s-cont', 'cont'], ['s-go', 'go'], ['s-en', 'en'], ['s-secs', 'secs'], ['s-ops', 'menu'], ['s-quit', 'quit'], ['b-menu', 'menu'], ['m-back', 'back'], ['m-retry', 'retry'], ['m-title', 'title'], ['m-quit', 'quit'], ['c-back', 'back'], ['d-go', 'go'], ['d-secs', 'secs'], ['d-en', 'en'], ['d-title', 'title'], ['skip', 'skip']].forEach(function (r) { D.getElementById(r[0]).addEventListener('click', function () { this.blur(); o.snd('ui'); o.act(r[1]); }); });
    [['o-soft', 'soft'], ['o-calm', 'calm']].forEach(function (r) { var e = D.getElementById(r[0]); e.checked = !!o.opt[r[1]]; e.addEventListener('change', function () { o.set(r[1], e.checked); }); }); [['o-bgm', 'bgm'], ['o-sfx', 'sfx']].forEach(function (r) { var e = D.getElementById(r[0]); e.value = o.opt[r[1]]; e.addEventListener('input', function () { o.set(r[1], +e.value); }); }); $('#o-q').value = o.opt.q; $('#o-q').addEventListener('change', function () { o.set('q', this.value); });
    H.soft = function (v) { D.getElementById('o-soft').checked = !!v; };
    H.fps = function (t) { if (!el.fps) { el.fps = D.createElement('div'); el.fps.id = 'fps'; b.appendChild(el.fps); } el.fps.textContent = t; }; H.fade = function (k) { put('fade', Math.round(k * 200) / 200, function (k) { el.fade.style.opacity = k; }); }; H.white = function (k, dark) { put('wd', !!dark, function (d) { el.white.classList.toggle('k', d); }); put('white', Math.round(k * 200) / 200, function (k) { el.white.style.opacity = k; }); };
    b.classList.toggle('emb', !!o.EMB); ops(); keys(); addEventListener('resize', function () { now.ww = 0; }); return H;
  };
})(typeof window !== 'undefined' ? window : globalThis);
