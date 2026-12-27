// 第6章 第2話「空」：画面の文字・会話の窓・ボタン。中身は so_flow.js・so_scene.js・so_main.js が決めて、ここは出すだけ
(function (G) {
  'use strict';
  var UP = G.UP, D = G.document, cl = UP.cl, NAME = ['紅', '蒼'], TOPY = 336;      // ものさしの上のはし（m）
  function $(s) { return D.querySelector(s); } function all(s, e) { return Array.prototype.slice.call((e || D).querySelectorAll(s)); }

  // 操作の表。k = キーボード、p = パッド、t = 指
  var OPS = [
    ['左右に曲がる', { k: '← →　または A D', p: '左スティック', t: '画面の左がわを、左右にすべらせる' }],
    ['機首を上げる（ゆっくり）', { k: '↑　または W', p: '左スティックを上', t: '上にすべらせる' }], ['機首を下げる（速く）', { k: '↓　または S', p: '左スティックを下', t: '下にすべらせる' }],
    ['糸を切る・ほどく', { k: 'J　または スペース', p: 'X（□）　または A（×）', t: '「切る」' }], ['前に立つ人を入れかえる', { k: 'Q　または E', p: 'LB／RB', t: '「入れかえ」' }], ['紅蒼交錯（たまったら）', { k: 'F　または K', p: 'Y（△）', t: '「紅蒼交錯」' }],
    ['会話を進める', { k: 'Enter　または J', p: 'A（×）', t: '画面をさわる' }], ['メニュー・場面をとばす', { k: 'Esc　または P', p: 'スタート', t: '右上・右下のボタン' }], ['音を消す・もどす', { k: 'M', p: '―', t: '―' }]];
  var K = function (t) { return '<kbd>' + t + '</kbd>'; }, sp = function () { return Array.prototype.map.call(arguments, function (t) { return '<span>' + t + '</span>'; }).join(''); };
  var HINT = {
    tether: { key: sp(K('←') + K('→') + '曲がる', K('↑') + K('↓') + '機首を上げ下げ'), pad: sp('左スティック：曲がる・機首を上げ下げ'), touch: sp('画面の左がわを、指ですべらせて曲がる') },
    fly: { key: sp(K('←') + K('→') + '曲がる', K('↑') + 'ゆっくり', K('↓') + '速く', K('Q') + '入れかえ', K('F') + '紅蒼交錯'), pad: sp('左スティック：曲がる・機首', 'LB：入れかえ', 'Y：紅蒼交錯'), touch: sp('左右：曲がる', '上：ゆっくり', '下：速く') },
    circle: { key: sp(K('←') + 'か ' + K('→') + 'を押し続けて、輪をえがく'), pad: sp('スティックを横にたおし続けて、輪をえがく'), touch: sp('指を横にすべらせたまま、輪をえがく') },
    cliff: { key: sp('崖の前を、' + K('←') + K('→') + 'で行ったり来たり'), pad: sp('崖の前を、行ったり来たり'), touch: sp('崖の前を、行ったり来たり') },
    high: { key: sp('桜島のほうを向く', '波が来たら ' + K('↑')), pad: sp('桜島のほうを向く', '波が来たら、上'), touch: sp('桜島のほうを向く', '波が来たら、上へ') },
    nagi: { key: sp(K('J') + '糸を切る', K('Q') + '入れかえ', '紅：近くで一太刀　蒼：遠くから三度'), pad: sp('X：糸を切る', 'LB：入れかえ', '紅：近くで一太刀　蒼：遠くから三度'), touch: sp('紅：近くで一太刀', '蒼：遠くから三度') },
    dive: { key: sp(K('←') + K('→') + K('↑') + K('↓') + 'かけらの、光の尾に乗る'), pad: sp('左スティックで、かけらの光の尾に乗る'), touch: sp('指で、かけらの光の尾に乗る') }
  };

  // o = { act(名前, 値), set(名前, 値), snd(名前), opt, sv, EMB }
  UP.newHud = function (o) {
    var H = { wall: null, k: 'key' }, b = D.body, now = { hint: '', who: -1, y: -99 }, bits = [], bt = 0, el = {}, bigT = 0, t3T = 0, duoT = 0, story = null; ['team', 'bit', 'goal', 'cnt', 'rule', 'reach', 't-need', 't-goal', 'now', 'n-y', 'n-v', 'power', 'c-time', 'c-hane', 'p-goal', 'p-wind', 'big', 't3', 'duo', 'hint', 'cut', 'skip', 'why', 't-who', 't-do', 'fade', 'white', 'box'].forEach(function (i) { el[i] = D.getElementById(i); });
    H.load = function (t, p) { if (t) $('#loadp').textContent = t; $('#bar').style.transform = 'scaleX(' + p + ')'; }; H.fail = function (t) { b.classList.add('bad'); b.classList.remove('ready'); H.mode('title'); $('#loadp').textContent = t; };
    H.mode = function (m) { b.classList.remove('title', 'play'); b.classList.add(m); }; H.scene = function (on) { b.classList.toggle('scene', !!on); }; H.phase = function (p) { b.dataset.ph = p; };
    H.kind = function (k) { H.k = k; b.dataset.kind = k; var h = now.hint; now.hint = ''; H.hint(h); ops(); };
    function ops() { var q = { key: 'k', pad: 'p', touch: 't' }[H.k]; $('#ops').innerHTML = OPS.filter(function (r) { return r[1][q] !== '―'; }).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1][q] + '</dd></div>'; }).join(''); }
    H.hint = function (n) { if (n === now.hint) return; now.hint = n; if (!n) { el.hint.classList.remove('on'); return; } el.hint.innerHTML = HINT[n][H.k]; el.hint.classList.add('on'); }; H.hinted = function () { return now.hint; };

    // ---- 飛んでいる間の ひとこと：順番に 1 つずつ。w = 0 紅・1 蒼 ----
    H.say = function (w, t, sec) { if (bits.length < 6) bits.push([w, t, sec || Math.max(1.7, 0.9 + t.length * 0.11)]); }; H.hush = function () { bits.length = 0; bt = 0; el.bit.classList.remove('on'); }; H.saying = function () { return bits.length + (bt > 0 ? 1 : 0); };
    function again(e) { e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
    H.big = function (t, sub, c) { var e = el.big; e.className = 'hud ' + (c || ''); e.firstChild.textContent = t; e.lastChild.textContent = sub || ''; again(e); bigT = 2.4; over(e, 2.1); };
    // 題や知らせの場所：出ている間、ここに重なる しるしは引っこめる（TB = [左, 上, 幅, 高さ, のこりの秒]）
    var TB = {}; function over(e, t) { var w = e.offsetWidth; TB[e.id] = [e.offsetLeft - w / 2, e.offsetTop, w, e.offsetHeight, t]; }
    function under(x, y, w, h) { for (var k in TB) { var q = TB[k]; if (q[4] > 0 && x < q[0] + q[2] + 12 && x + w > q[0] - 12 && y < q[1] + q[3] + 8 && y + h > q[1] - 8) return true; } return false; }
    // 三段の題：小さな字・大きな字・説明。big3 = 区間の名（3.4 秒で消える）、card = 場面の題（null で消す）
    function three(q, c) { var e = el.t3; if (!q) { e.classList.remove('on'); t3T = 0; return; } e.className = c; e.children[0].textContent = q[0] || ''; e.children[1].textContent = q[1] || ''; e.children[2].textContent = q[2] || ''; again(e); }
    H.big3 = function (a, m, c) { three([a, m, c], 'zone'); t3T = 3.4; over(el.t3, 3.7); }; H.card = function (q, kind) { three(q, kind ? 'zone' : 'title'); t3T = 0; };
    H.duo = function (t) { el.duo.textContent = t; again(el.duo); duoT = 1.5; };
    H.why = function (t, sub) { if (!t) { el.why.classList.remove('on'); return; } el.why.firstChild.textContent = t; el.why.lastChild.textContent = sub || ''; el.why.classList.add('on'); };
    H.cut = function (t) { if (t === now.cut) return; now.cut = t; el.cut.classList.toggle('on', !!t); b.classList.toggle('can', !!t); if (t) { el.cut.lastChild.textContent = t; again(el.cut); $('.p-cut').textContent = t === 'ほどく' ? 'ほどく' : '切る'; } }; H.skip = function (on) { el.skip.classList.toggle('on', !!on); };
    H.goal = function (t) { if (t === now.goal) return; now.goal = t; if (t) { el.goal.firstChild.textContent = t; again(el.goal); } else el.goal.classList.remove('on'); };
    H.count = function (n) { el.cnt.hidden = n === null || n === undefined; if (n !== null) all('i', el.cnt).forEach(function (e, i) { e.classList.toggle('off', i >= n); }); el.cnt.setAttribute('aria-label', 'のこり ' + n + '本'); };

    // ---- 会話の窓。L = [{ who, face, text: [1〜2行] }]、q = { line(行) 出たとき, end() 終わったとき } ----
    var NM = { kurenai: '紅', aoi: '蒼', hei: '兵' }, CO = { kurenai: '#ff5a86', aoi: '#58b8ff', hei: '#c9a2ff' };
    H.story = function (L, q) { story = { L: L, i: -1, o: q || {}, n: 0, len: 0, t: 0 }; b.classList.add('talk'); H.next(); }; H.telling = function () { return !!story; };
    H.next = function () {
      var s = story, q; if (!s) return; if (s.i >= 0 && s.n < s.len) { s.n = s.len; paint(); return; } if (++s.i >= s.L.length) { story = null; b.classList.remove('talk'); if (s.o.end) s.o.end(); return; } q = s.L[s.i]; s.t = 0; s.n = 0; s.lines = q.text; s.len = q.text.join('').length; var f = UP.FACE[q.who + '_' + q.face]; el.box.classList.toggle('nof', !f); if (f) $('#box img').src = f; $('#box .nm').textContent = NM[q.who]; el.box.style.setProperty('--bc', CO[q.who]);
      var tx = $('#box .tx'); tx.textContent = ''; s.sp = q.text.map(function () { var e = D.createElement('span'); e.appendChild(D.createElement('b')); e.appendChild(D.createElement('i')); tx.appendChild(e); return e; }); if (s.i) o.snd('next'); if (s.o.line) s.o.line(q, s.i); paint(); };
    function paint() { var s = story, n = s.n; s.sp.forEach(function (e, i) { var x = s.lines[i], k = cl(Math.floor(n), 0, x.length); e.firstChild.textContent = x.slice(0, k); e.lastChild.textContent = x.slice(k); n -= x.length; }); el.box.classList.toggle('typing', s.n < s.len); }
    H.endStory = function () { story = null; b.classList.remove('talk'); };
    // 会話の間は、画面のどこをさわっても先へ（ボタンは、それぞれの受け口で）
    var dn = -1; addEventListener('pointerdown', function (e) { dn = story ? e.pointerId : -1; }, true); addEventListener('pointerup', function (e) { if (!story || H.wall || dn !== e.pointerId) return; dn = -1; var t = e.target; if (t && t.closest && t.closest('button,a,input,select,.wall')) return; H.next(); });

    H.tick = function (dt) {
      if (story) { story.t += dt; if (story.n < story.len) { story.n = Math.min(story.len, story.n + dt * 46); paint(); } else if (H.auto && story.t > H.auto + story.len / 46) H.next(); }
      if (bt > 0) { bt -= dt; if (bt <= 0) el.bit.classList.remove('on'); } else if (bits.length && !story) { var q = bits.shift(); el.bit.style.setProperty('--bc', q[0] ? 'var(--a)' : 'var(--k)'); el.bit.textContent = q[1]; el.bit.setAttribute('aria-label', NAME[q[0]] + '「' + q[1] + '」'); el.bit.classList.add('on'); bt = q[2]; now.br = [el.bit.offsetLeft, el.bit.offsetTop, el.bit.offsetWidth, el.bit.offsetHeight]; }
      for (var tk in TB) TB[tk][4] -= dt; if (bigT > 0) { bigT -= dt; if (bigT <= 0) el.big.classList.remove('on'); } if (t3T > 0) { t3T -= dt; if (t3T <= 0) el.t3.classList.remove('on'); } if (duoT > 0) { duoT -= dt; if (duoT <= 0) el.duo.classList.remove('on'); } };

    // ---- 毎こまの数字 ----
    function pct(y) { return cl(y / TOPY, 0, 1) * 100; } function mmss(t) { var s = Math.floor(t); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60; } H.mmss = mmss;
    H.show = function (q) { // { y, vy, mark: { y, t 名前, f 緑にぬる }, goal, front, power 0〜1, t, hane }
      var a = Math.round(q.y); if (a !== now.y) { now.y = a; el['n-y'].textContent = a; } el.now.style.bottom = pct(q.y) + '%'; var up = q.vy > 0.6; if (up !== now.up) { now.up = up; el.now.classList.toggle('up', up); } var v = q.vy > 0.6 ? '▲ ' + q.vy.toFixed(0) : q.vy < -0.6 ? '▼ ' + (-q.vy).toFixed(0) : ''; if (v !== now.v) { now.v = v; el['n-v'].textContent = v; }
      var m = q.mark, n = m ? Math.round(pct(m.y) * 5) / 5 : -1, k = n + (m ? m.t : ''); if (k !== now.n) { now.n = k; el.reach.hidden = !m || !m.f; el['t-need'].hidden = !m; if (m) { el.reach.style.height = (100 - n) + '%'; el['t-need'].style.bottom = n + '%'; el['t-need'].textContent = m.t; el['t-need'].classList.toggle('mk', !m.f); } } el['t-goal'].hidden = !q.goal; if (q.goal) el['t-goal'].style.bottom = pct(q.goal) + '%'; if (!(now.rn = (now.rn || 0) - 1 > 0 ? now.rn - 1 : 0)) { now.rn = 40; now.rh = 100 / (el.rule.clientHeight || 320); } var p = pct(q.y), f = function (x) { return Math.abs(x - p) < 25 * now.rh ? 0 : 1; }; el['t-need'].style.opacity = m ? f(n) : 0; el['t-goal'].style.opacity = q.goal ? f(pct(q.goal)) * (m && Math.abs(n - pct(q.goal)) < 23 * now.rh ? 0 : 1) : 0;
      if (q.front !== now.who) { now.who = q.front; b.classList.toggle('ka', !q.front); } var d = q.nagi ? q.front ? '遠くへ、飛ぶ刃を三度' : '近くで、一太刀' : q.front ? '遠くまで滑る' : '風をつかんで昇る'; if (d + q.front !== now.d) { now.d = d + q.front; el['t-who'].textContent = '前：' + NAME[q.front]; el['t-do'].textContent = d; }
      var w = Math.round(cl(q.power, 0, 1) * 20); if (w !== now.pw) { now.pw = w; el.power.style.setProperty('--p', w / 20); el.power.classList.toggle('off', w < 20); $('.p-cross').classList.toggle('off', w < 20); } var t = mmss(q.t); if (t !== now.t) { now.t = t; el['c-time'].textContent = t; } if (q.hane !== now.h) { now.h = q.hane; el['c-hane'].textContent = q.hane + ' / 12'; }
    };
    // 空のしるし：id、画面の場所（0〜1）、向き（'' 画面の中・'l' 左の外・'r' 右の外）、名前、数字。x が null なら消す
    var RC = {}; H.pin = function (id, x, y, side, nm, txt) { var e = el[id]; if (x === null) { if (!e.hidden) e.hidden = true; RC[id] = null; return; } e.hidden = false; if (e.firstChild.textContent !== nm) e.firstChild.textContent = nm; if (e.lastChild.textContent !== txt) e.lastChild.textContent = txt; if (e.dataset.s !== side) { e.dataset.s = side; e.className = 'hud pin ' + side; } var W = innerWidth, Q = innerHeight, w = e.offsetWidth, h = e.offsetHeight, px = side === 'l' ? (W < 620 ? 156 : 178) : side === 'r' ? W - w - 26 : cl(x * W - w / 2, 8, W - w - 8), top = H.k === 'touch' && Q > W ? 172 : 66, py = side ? cl(y * Q, 120, Math.max(120, Q - 260)) : cl(y * Q - h - 14, top, Q - 120), g = RC['p-goal']; if (id === 'p-goal') RC[id] = [px, py, w, h]; else if (g && px < g[0] + g[2] + 6 && px + w > g[0] - 6 && py < g[1] + g[3] + 12 && py + h > g[1] - 12) py = g[1] - h - 12 > top - 4 ? g[1] - h - 12 : g[1] + g[3] + 16; /* 二つのしるしが重なったら、上へずらす */ g = bt > 0 && now.br; if (g && px < g[0] + g[2] + 8 && px + w > g[0] - 8 && py < g[1] + g[3] + 10 && py + h > g[1] - 10) py = g[1] + g[3] + 12; /* ひとことの窓に重なったら、下へ */ e.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)'; g = under(px, py, w, h) ? '0' : ''; if (e.style.opacity !== g) e.style.opacity = g; };

    // ---- 窓 ----
    function wall(id) { ['menu', 'done', 'secs'].forEach(function (i) { D.getElementById(i).classList.toggle('on', i === id); }); H.wall = id; b.classList.toggle('open', !!id); all('.psel').forEach(function (e) { e.classList.remove('psel'); }); if (id) { var f = $('#' + id + ' .pri'); if (f && H.k !== 'touch') f.focus({ preventScroll: true }); D.getElementById(id).scrollTop = 0; } else if (D.activeElement && D.activeElement !== b) D.activeElement.blur(); }
    H.menu = function (on, play) { $('#m-acts').hidden = !play; wall(on ? 'menu' : null); };
    H.secs = function (on) { if (on) { var L = $('#seclist'); L.textContent = ''; ['tie', 'town', 'cliff', 'high', 'nagi', 'dive'].forEach(function (k, i) { var e = D.createElement('button'); e.type = 'button'; e.textContent = UP.NAMES[k]; if (!i) e.className = 'pri'; e.addEventListener('click', function () { o.snd('ui'); o.act('sec', k); }); L.appendChild(e); }); } wall(on ? 'secs' : null); };
    // はじめの画面：つづき・自由に飛ぶ・区間をえらぶ は、あるときだけ
    H.title = function (sv) { var c = sv.s && sv.s.cp !== 'open'; $('#s-cont').hidden = !c; if (c) $('#s-cont small').textContent = UP.NAMES[sv.s.cp]; $('#s-go').textContent = c ? 'はじめから' : sv.n ? 'もう一度、はじめから' : 'はじめる'; $('#s-go').classList.toggle('go', !c); $('#s-roam').hidden = $('#s-secs').hidden = !sv.n; $('#s-quit').hidden = $('#m-quit').hidden = !o.EMB; $('#m-title').hidden = !!o.EMB; var r = $('#s-best'); r.hidden = !sv.best; if (sv.best) r.textContent = 'いちばんよい評価 ' + sv.best.r + '（' + mmss(sv.best.t) + '）　風の羽 ' + UP.bits(sv.hane) + ' / 12'; };
    // 飛び終えた窓（このページだけで遊んだとき）。g = { rank, m: ◆ の数, … }
    H.done = function (g, sv) { if (!g) { if (H.wall === 'done') wall(null); return; } $('#d-rank').textContent = g.rank; var R = [['時間', mmss(g.time)], ['下に着いた', g.down + '回'], ['糸に からまった', g.snare + '回'], ['風の羽', g.hane + ' / 12'], ['一太刀で切った糸', g.one + ' / 3']]; $('#d-rows').innerHTML = R.map(function (r, i) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td><td class="dia">' + '◆◆◆'.slice(0, g.m[i]) + '<i>' + '◆◆◆'.slice(g.m[i]) + '</i></td></tr>'; }).join(''); $('#d-note').textContent = g.part ? '途中の区間から飛んだので、評価は B までです。' : sv.best && sv.best.r === g.rank && sv.best.t === g.time ? 'いちばんよい記録です。' : ''; wall('done'); };
    H.busy = function () { return !b.classList.contains('play') || !!H.wall; };
    // パッドと矢印キーで、ボタンを選ぶ
    H.ui = function (d) { var root = H.wall ? D.getElementById(H.wall) : $('#start'), L = all('button,input,select', root).filter(function (e) { return e.offsetParent !== null; }), i = L.indexOf($('.psel') && root.contains($('.psel')) ? $('.psel') : D.activeElement); if (d === 'back') { o.act('back'); return; } if (!L.length) return; if (d === 'ok') { if (i < 0) i = 0; if (L[i].type === 'checkbox' || L[i].tagName === 'BUTTON') L[i].click(); return; } if (!/^(up|down|left|right)$/.test(d)) return; var e = L[i]; if (e && e.type === 'range' && (d === 'left' || d === 'right')) { e.value = +e.value + (d === 'right' ? 0.1 : -0.1); e.dispatchEvent(new Event('input')); return; } i = i < 0 ? 0 : (i + (d === 'down' || d === 'right' ? 1 : -1) + L.length) % L.length; L.forEach(function (x) { x.classList.remove('psel'); }); L[i].classList.add('psel'); L[i].focus({ preventScroll: true }); L[i].scrollIntoView({ block: 'nearest' }); o.snd('next'); };
    // ボタン → 名前
    [['s-cont', 'cont'], ['s-go', 'go'], ['s-roam', 'roam'], ['s-secs', 'secs'], ['s-ops', 'menu'], ['s-quit', 'quit'], ['b-menu', 'menu'], ['m-back', 'back'], ['m-retry', 'retry'], ['m-title', 'title'], ['m-quit', 'quit'], ['c-back', 'back'], ['d-go', 'go'], ['d-secs', 'secs'], ['d-roam', 'roam'], ['d-title', 'title'], ['skip', 'skip']].forEach(function (r) { D.getElementById(r[0]).addEventListener('click', function () { this.blur(); o.snd('ui'); o.act(r[1]); }); });
    [['o-inv', 'inv'], ['o-calm', 'calm']].forEach(function (r) { var e = D.getElementById(r[0]); e.checked = !!o.opt[r[1]]; e.addEventListener('change', function () { o.set(r[1], e.checked); }); }); [['o-bgm', 'bgm'], ['o-sfx', 'sfx']].forEach(function (r) { var e = D.getElementById(r[0]); e.value = o.opt[r[1]]; e.addEventListener('input', function () { o.set(r[1], +e.value); }); }); $('#o-q').value = o.opt.q; $('#o-q').addEventListener('change', function () { o.set('q', this.value); });
    H.fps = function (t) { if (!el.fps) { el.fps = D.createElement('div'); el.fps.id = 'fps'; b.appendChild(el.fps); } el.fps.textContent = t; }; H.fade = function (k) { k = Math.round(k * 200) / 200; if (k !== now.fade) { now.fade = k; el.fade.style.opacity = k; } }; H.white = function (k) { k = Math.round(k * 200) / 200; if (k !== now.white) { now.white = k; el.white.style.opacity = k; } };
    b.classList.toggle('emb', !!o.EMB); ops(); H.count(null); H.cut(false); return H;
  };
  UP.bits = function (m) { var n = 0; while (m) { n += m & 1; m >>= 1; } return n; };
})(typeof window !== 'undefined' ? window : globalThis);
