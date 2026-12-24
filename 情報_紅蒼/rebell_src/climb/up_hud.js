// 画面の字と窓：高さ・ものさし・ひとこと・案内・会話・写真・アルバム・評価・設定。3D には触らない
//   var H = UP.newHud({ act(名前), snd(名前), opt（設定の入れもの）, set(名前) 設定が変わった })
(function (G) {
  'use strict';
  var UP = G.UP, D = G.document, cl = UP.cl;
  UP.newHud = function (hook) {
    function $(s) { return D.querySelector(s); } function all(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
    function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
    var B = D.body.classList, H = { wall: null }, was = {}, kind = 'key', story = null, card = null, cur = null, tm = {}, opt = hook.opt, prev = null;
    function put(k, v, f) { if (was[k] !== v) { was[k] = v; f(v); } } function snd(n, v) { hook.snd(n, v); } function act(n, x) { hook.act(n, x); }
    function again(e, c) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); } function late(k, f, ms) { clearTimeout(tm[k]); tm[k] = setTimeout(f, ms); }
    function mode(on) { ['title', 'play', 'scene', 'talk', 'shoot'].forEach(function (n) { B.toggle(n, on.indexOf(n) >= 0); }); } H.mode = function (s) { mode(s.split(' ')); };
    H.load = function (t, k) { $('#loadp').textContent = t; $('#bar').style.transform = 'scaleX(' + cl(k, 0, 1) + ')'; };
    H.fail = function (t) { H.close(); story = card = null; $('#card').classList.remove('on'); mode(['title']); B.remove('ready'); B.add('bad'); $('#loadp').textContent = t; };
    H.fade = function (a, c) { var e = $('#fade'); put('fc', c || '#fff', function (v) { e.style.background = v; }); put('fa', Math.round(a * 100), function (v) { e.style.opacity = v / 100; }); };

    // ---------- 押す物の名前（使っている道具で変わる） ----------
    var KEYN = { key: { move: 'W A S D', look: 'マウスで引く', jump: 'Space', dash: 'L', swap: 'Q', flag: 'F', cam: 'R', menu: 'Esc' }, pad: { move: '左スティック', look: '右スティック', jump: 'A', dash: 'B', swap: 'LB', flag: 'Y', cam: '右スティックを押す', menu: 'Start' }, touch: { move: '左がわをなぞる', look: '右がわをなぞる', jump: 'とぶ', dash: 'ダッシュ', swap: '交代', flag: '旗へ', cam: '', menu: 'メニュー' } };
    // [名前] = 押す物、{k:字} = 色つきの字
    function rich(e, s) { e.textContent = ''; s.split('|').forEach(function (p) { var w = el('span'); p.replace(/\[(\w+)\]|\{(\w):([^}]+)\}|([^[{]+)/g, function (_, a, c, t, x) { if (a) { if (KEYN[kind][a]) w.appendChild(el('kbd', '', KEYN[kind][a])); } else if (c) w.appendChild(el('em', c, t)); else w.appendChild(D.createTextNode(x)); return ''; }); e.appendChild(w); }); }
    var TIP = {
      go: '[move]走る|[look]見まわす|[jump]とぶ（空中で もう 1 回）', r0: '{k:紅い矢印}　2 段とびのあと [dash]で、|まっすぐ かけ上がる', r1: '{k:紅い矢印}　[swap]で、紅に かわろう', s1: '{a:蒼い矢印}　2 段とびのあと [dash]で、|遠くへ すべる', s0: '{a:蒼い矢印}　[swap]で、蒼に かわろう',
      u: '{g:光の柱}　中へ とびこむと、|風が 上へ はこんでくれる', b: '{g:はねる足場}　[jump]を 押したままだと、|高く はねる', m: '{g:動く足場}　のったまま、|着くのを 待とう', crumble: '{g:さびた板}　のると くずれる。|止まらずに 進もう', blink: '{g:出たり消えたり}　光っている間に、|とびうつろう', gust: '{g:横風}　強くふいている間は、|足場のまん中で 待とう',
      climb: '{g:よじのぼり}　ふちに 手がとどけば、|そのまま 上れる', flag: '{g:旗}　落ちても [flag]の 長おしで、|ここへ もどれる', photo: '{g:カメラの印}　その下で 止まると、|二人の写真が とれる', lost: '[flag]の 長おしで、|さいごの旗へ もどれる', cam: '[cam]次の足場の ほうを 向く|[swap]紅と蒼が 入れかわる', life: '{g:龍の光}　1 つで、|1 回だけ 落ちても 助かる',
      x: '{g:近道の印}　[dash]で かけ上がり、|空中で [swap]、もう一度 [dash]'
    };
    H.tip = function (id, sec) { if (id === H.tipId && was.tipOn) { late('tip', off, (sec || 5) * 1000); return; } H.tipId = id; rich($('#hint'), TIP[id]); $('#hint').classList.add('on'); was.tipOn = 1; late('tip', off, (sec || 5) * 1000); function off() { $('#hint').classList.remove('on'); was.tipOn = 0; } };
    H.noTip = function () { $('#hint').classList.remove('on'); was.tipOn = 0; };

    // ---------- 遊んでいる間の表示 ----------
    // 高さのものさし。a〜b m の間を、層の色で塗る
    var R0 = { a: 0, b: UP.TOP, far: false }; function pos(y) { return cl((y - R0.a) / (R0.b - R0.a) * 100, 0, 100); }
    function rule() {
      all('#rule .tick').forEach(function (e) { e.remove(); }); var bar = $('#rule .bar'); bar.textContent = ''; function seg(y0, y1, c) { var i = el('i'); i.style.bottom = pos(y0) + '%'; i.style.height = (pos(y1) - pos(y0)) + '%'; i.style.background = c; bar.appendChild(i); } function tick(y, t, got) { var e = el('span', 'tick' + (got ? ' got' : ''), t); e.style.bottom = pos(y) + '%'; e.dataset.y = y; $('#rule').appendChild(e); }
      if (R0.far) { seg(R0.a, R0.b, 'linear-gradient(0deg,#5b66dc,#a98cf0 55%,#f3c9ff)'); for (var y = Math.ceil(R0.a / 100) * 100; y <= R0.b; y += 100) tick(y, y, false); tick(360, 360, false); return; }
      UP.ZONES.forEach(function (z, i) { var n = i < 5 ? UP.ZONES[i + 1].y : UP.TOP; seg(z.y, n, 'var(--z' + i + ')'); tick(n, n, false); }); was.flags = null;
    }
    H.rule = function (far, top) { var b = far ? Math.ceil((top + 40) / 50) * 50 : UP.TOP, a = far ? UP.TOP : 0; if (R0.far === !!far && R0.b === b) return; R0 = { a: a, b: b, far: !!far }; was.y1 = was.bst = null; rule(); }; rule();
    // d: { y, zone, name, who, t, photos, lights, flags, best, drop, life（空の果て） }
    H.show = function (d) {
      put('who', d.who, function (v) { B.toggle('la', v === 1); }); put('alt', Math.max(0, Math.floor(d.y + 0.05)), function (v) { $('#altn').textContent = v; }); put('altz', d.name, function (v) { $('#altz').textContent = v; });
      put('y1', Math.round(pos(d.y) * 4), function (v) { $('#now').style.bottom = v / 4 + '%'; }); put('bst', d.best > 3 ? Math.floor(d.best) : 0, function (v) { var e = $('#best'); e.hidden = !v; e.style.bottom = pos(v) + '%'; $('#best b').textContent = 'BEST ' + v; });
      put('t', UP.clock(d.t), function (v) { $('#c-time').textContent = v; }); put('ph', d.photos, function (v) { $('#n-photo').textContent = v; }); put('li', d.lights, function (v) { $('#n-light').textContent = v; if (prev !== null && v > prev) again($('#c-light'), 'pop'); prev = v; });
      put('flags', d.flags, function (v) { all('#rule .tick').forEach(function (e, i) { e.classList.toggle('got', v.charAt(i) === '1'); }); $('.p-flag').classList.toggle('off', v.indexOf('1') < 0); });
      put('drop', d.drop > 5 ? Math.round(d.drop) : 0, function (v) { var e = $('#drop'); if (v) { clearTimeout(tm.drop); e.classList.remove('end'); e.classList.add('on'); $('#drop b').textContent = '−' + v; } });
    };
    H.fell = function (m) { var e = $('#drop'); if (m > 5) $('#drop b').textContent = '−' + Math.round(m); e.classList.add('end'); late('drop', function () { e.classList.remove('on', 'end'); }, m > 12 ? 1500 : 500); };
    H.noDrop = function () { clearTimeout(tm.drop); $('#drop').classList.remove('on', 'end'); };
    H.pop = function () { again($('#alt'), 'pop'); };
    H.zone = function (n, s) { var e = $('#zone'); $('#zone b').textContent = n; $('#zone span').textContent = s; again(e, 'on'); late('zone', function () { e.classList.remove('on'); }, 4700); };
    H.bit = function (who, t, sec) { if (!t) return; var e = $('#bit'); e.textContent = t; e.style.setProperty('--bc', who ? 'var(--a)' : 'var(--k)'); e.classList.add('on'); late('bit', function () { e.classList.remove('on'); }, (sec || 2.6) * 1000); };
    H.big = function (t, s, c) { var e = $('#big'); $('#big b').textContent = t; $('#big span').textContent = s || ''; e.className = 'hud ' + (c || ''); again(e, 'on'); late('big', function () { e.classList.remove('on'); }, 2300); };
    H.say = function (t) { var e = $('#say'); e.textContent = t; e.classList.add('on'); late('say', function () { e.classList.remove('on'); }, 2800); };
    H.hold = function (k, t) { var e = $('#hold'); put('hold', k > 0.02 ? Math.round(k * 40) : 0, function (v) { e.classList.toggle('on', v > 0); $('#hold i').style.setProperty('--h', v / 40); }); if (t) put('holdt', t, function (v) { $('#hold b').textContent = v; }); };
    H.fps = function (t) { var e = $('#fps'); e.hidden = !t; e.textContent = t || ''; };

    // ---------- 会話 ----------
    var NM = { kurenai: '紅', aoi: '蒼' }, CO = { kurenai: '#ff5a86', aoi: '#58b8ff' };
    H.story = function (L, o) { story = { L: L, i: -1, o: o || {}, n: 0, len: 0, t: 0 }; B.add('talk'); next(); }; H.telling = function () { return !!story; };
    function next() {
      var S = story, b = $('#box'), q; if (!S) return; if (S.i >= 0 && S.n < S.len) { S.n = S.len; paint(); return; } if (++S.i >= S.L.length) { finish(false); return; } q = S.L[S.i]; S.t = 0; S.lines = q.cap ? [q.cap] : q.text; S.n = q.cap ? 9e9 : 0; S.len = S.lines.join('').length; b.classList.toggle('cap', !!q.cap); var tx = $('#box .tx'); tx.textContent = ''; S.sp = S.lines.map(function (x) { var e = el('span'); e.appendChild(el('b')); var h = el('b'); h.style.visibility = 'hidden'; e.appendChild(h); all('b', e).forEach(function (n) { n.style.fontWeight = 'inherit'; }); tx.appendChild(e); return e; });
      if (!q.cap) { $('#box img').src = UP.FACE[q.who + '_' + q.face] || ''; $('#box .nm').textContent = NM[q.who]; b.style.setProperty('--bc', CO[q.who]); } else b.style.removeProperty('--bc'); if (S.i) snd('next', 0.6); if (S.o.line) S.o.line(q, S.i); if (q.ev && S.o.ev) S.o.ev(q.ev); paint();
    } H.next = next;
    function paint() { var S = story, n = S.n; S.sp.forEach(function (e, i) { var x = S.lines[i], k = cl(n, 0, x.length); e.firstChild.textContent = x.slice(0, k); e.lastChild.textContent = x.slice(k); n -= x.length; }); $('#box').classList.toggle('typing', S.n < S.len); }
    function finish(skip) { var S = story; story = null; B.remove('talk'); if (S && S.o.end) S.o.end(skip); }
    H.tick = function (dt) { if (story && story.n < story.len) { story.n = Math.min(story.len, story.n + dt * 46); paint(); } if (story) { story.t += dt; if (hook.auto && story.t > hook.auto) { story.n = story.len; next(); } } };
    // 会話の間は、画面のどこをさわっても先へ（ボタンと箱は、それぞれの受け口で）
    var dn = -1; addEventListener('pointerdown', function (e) { dn = story ? e.pointerId : -1; }, true); addEventListener('pointerup', function (e) { if (!story || card || dn !== e.pointerId) return; dn = -1; var t = e.target; if (t && t.closest && t.closest('button,a,input,select,#box,#card,.wall')) return; next(); });
    $('#box').addEventListener('click', function () { next(); }); $('#skip').addEventListener('click', function () { this.blur(); finish(true); }); H.skip = function () { if (story) finish(true); };

    // ---------- 写真 ----------
    H.finder = function (on, t) { B.toggle('shoot', !!on); $('#finder b').textContent = t || ''; };
    H.card = function (url, cap, no, done) { var e = $('#card'); $('#card img').src = url; $('#card span').textContent = cap; $('#card p b').textContent = no; again(e, 'on'); card = { done: done, t: performance.now() }; late('card', shut, 3000); };
    function shut() { if (!card) return; if (performance.now() - card.t < 350) { late('card', shut, 360); return; } var c = card; card = null; clearTimeout(tm.card); $('#card').classList.remove('on'); if (c.done) c.done(); } $('#card').addEventListener('click', shut);
    var last = null; H.pics = function (box, L, big) { // L = [{ url, cap, name }]
      box.textContent = ''; L.forEach(function (q, i) { var f = el('figure', q.big && big !== false ? 'big' : ''); if (q.url) { var m = el('img'); m.src = q.url; m.alt = q.cap; f.appendChild(m); f.dataset.n = i; f.addEventListener('click', function () { zoom(q); }); } else f.appendChild(el('span', 'no', q.name + '\nまだ、とっていない')); f.appendChild(el('figcaption', '', q.url ? q.cap : q.name)); if (!q.url) f.firstChild.style.whiteSpace = 'pre-line'; box.appendChild(f); }); last = L;
    };
    function zoom(q) { if (card) return; var e = $('#card'); e.style.zIndex = 9; H.card(q.url, q.cap, q.no || '', function () { e.style.zIndex = ''; }); clearTimeout(tm.card); }

    // ---------- 窓 ----------
    H.open = function (id) { H.wall = id; all('.wall').forEach(function (e) { e.classList.toggle('on', e.id === id); }); B.toggle('open', !!id); if (id) { var w = $('#' + id); w.scrollTop = 0; pick($('#' + id + ' .pri'), true); } else pick(null); }; H.close = function () { H.open(null); };
    function pick(e, soft) { if (cur) cur.classList.remove('psel'); cur = e || null; if (cur) { cur.focus({ preventScroll: true }); if (!soft || kind === 'pad') cur.classList.toggle('psel', kind === 'pad'); } else if (D.activeElement && D.activeElement !== D.body) D.activeElement.blur(); } H.pick = pick;
    // 矢印・パッドの十字：窓の中のボタンを選ぶ
    H.ui = function (a) {
      if (card) { if (a === 'ok' || a === 'back') shut(); return; } if (story) { if (a === 'ok') next(); return; } var w = H.wall ? $('#' + H.wall) : B.contains('title') ? $('#list') : null; if (!w) return; if (a === 'back') { act('back'); return; }
      var L = all('button,input,select', w).filter(function (e) { return e.offsetParent !== null; }), i = L.indexOf(D.activeElement); if (i < 0) i = L.indexOf(cur); var e = L[i], s = a === 'right' || a === 'down' ? 1 : -1; function send(n) { e.dispatchEvent(new Event(n, { bubbles: true })); }
      if (a === 'ok') { if (!e) return; if (e.tagName === 'SELECT') { e.selectedIndex = (e.selectedIndex + 1) % e.length; send('change'); } else e.click(); return; } if (a !== 'up' && a !== 'down' && a !== 'left' && a !== 'right') return;
      if (e && e.type === 'range' && (a === 'left' || a === 'right')) { e.value = +e.value + 5 * s; send('input'); send('change'); return; } if (e && e.tagName === 'SELECT' && (a === 'left' || a === 'right')) { e.selectedIndex = (e.selectedIndex + s + e.length) % e.length; send('change'); return; } if (!L.length) return; i = i < 0 ? 0 : (i + s + L.length) % L.length; pick(L[i]); L[i].scrollIntoView({ block: 'nearest' }); snd('ui', 0.7);
    };
    addEventListener('keydown', function (e) { if (e.ctrlKey || e.altKey || e.metaKey) return; var go = e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ'; if (!go || (e.repeat && !card)) return; if (D.activeElement && D.activeElement.id === 'skip') return; if (card) { e.preventDefault(); e.stopImmediatePropagation(); shut(); } else if (story) { e.preventDefault(); e.stopImmediatePropagation(); next(); } }, true);

    // ---------- 画面のボタン ----------
    [['#s-res', 'resume'], ['#s-go', 'begin'], ['#s-end', 'endless'], ['#s-alb', 'album'], ['#s-set', 'menu'], ['#s-map', 'map'], ['#b-menu', 'menu'], ['#m-go', 'back'], ['#m-flag', 'flag'], ['#m-map', 'map'], ['#m-title', 'title'], ['#a-back', 'back'], ['#r-map', 'clear'], ['#r-end', 'endless'], ['#r-title', 'home'], ['#v-again', 'again'], ['#v-title', 'home'], ['#v-map', 'map']].forEach(function (q) { $(q[0]).addEventListener('click', function () { act(q[1]); }); });
    $('#menu').addEventListener('pointerdown', function (e) { if (e.target === this) act('back'); }); $('#album').addEventListener('pointerdown', function (e) { if (e.target === this) act('back'); });
    // はじめの画面：q = { saved: {y, name}, end, clear, rank, best, photos }
    H.title = function (q) {
      mode(['title']); H.close(); H.noDrop(); H.noTip(); function sub(id, a, b) { var s = $(id + ' small'); s.textContent = ''; if (a) { s.appendChild(el('b', '', a)); s.appendChild(D.createTextNode(' ' + (b || ''))); } else s.textContent = b || ''; } $('#s-res').hidden = !q.saved; $('#s-go').classList.toggle('go', !q.saved); if (q.saved) sub('#s-res', q.saved.y + ' m', q.saved.name); sub('#s-go', q.rank || '', q.rank ? '評価' : q.best > 3 ? 'いちばん高く ' + Math.floor(q.best) + ' m' : ''); $('#s-end').hidden = !q.clear; sub('#s-end', q.end > UP.TOP + 1 ? Math.floor(q.end) + ' m' : '', q.end > UP.TOP + 1 ? 'さいこう' : 'てっぺんの、その先'); $('#s-alb').hidden = !q.photos; $('#s-alb small').textContent = q.photos ? q.photos + ' まい' : ''; pick(q.saved ? $('#s-res') : $('#s-go'), true);
    };
    var TXT = { S: '風も、二人も、にこにこ。\nもう、空は二人の庭だね。', A: 'みごとな上りっぷり！\n龍の風も、うれしそう。', B: 'てっぺんまで、よくがんばった！\nもう道は、おぼえたかな。', C: '何度落ちても、上りきった。\nそれが、いちばんすごい。', D: 'あきらめなかった二人の、勝ち！' };
    H.result = function (r, pics, o) {
      H.pics($('#result .pics'), pics); $('.rank b').textContent = r.rank; var p = $('.rank p'); p.textContent = TXT[r.rank]; p.style.whiteSpace = 'pre-line'; var tb = $('.tab tbody'); tb.textContent = ''; [['かかった時間', UP.clock(r.time)], ['旗へもどった', r.backs + ' 回'], ['写真', r.photos + ' / 6'], ['龍の光', r.lights + ' / 60'], ['見つけた近道', (r.cuts || 0) + ' / 6']].forEach(function (q, i) { var tr = el('tr'), d = el('td'), k = r.dots[i], n; tr.appendChild(el('td', '', q[0])); tr.appendChild(el('td', '', q[1])); if (k !== undefined) { d.appendChild(D.createTextNode('◆◆◆'.slice(0, k))); n = el('i', '', '◆◆◆'.slice(k)); d.appendChild(n); } tr.appendChild(d); tb.appendChild(tr); }); var tr = el('tr'); tr.appendChild(el('td', '', 'いちばん長く落ちた')); tr.appendChild(el('td', '', r.drop + ' m')); tr.appendChild(el('td')); tb.appendChild(tr); $('#r-map').textContent = o && o.emb === false ? 'REBELL へ' : 'マップへもどる'; H.open('result');
    };
    H.over = function (o) { $('#over .hi span').textContent = Math.floor(o.y); $('#over .nw').textContent = o.nw ? 'さいこう記録を、こうしん！' : 'さいこう記録は ' + Math.floor(o.top) + ' m'; $('#over .cmp').textContent = o.cmp || ''; H.open('over'); };
    H.album = function (pics) { H.pics($('#album .pics'), pics); H.open('album'); };
    H.menu = function (o) { $('#mh').textContent = o.title ? '操作と設定' : 'ひと休み'; $('#m-go').textContent = o.title ? 'とじる' : 'つづける'; $('#m-flag').hidden = !o.flag; $('#m-map').hidden = $('#m-title').hidden = !!o.title; tab(kind); H.open('menu'); };

    // ---------- 操作の一覧・設定 ----------
    var OPS = [['走る', 'W A S D ／ 矢印キー', '左スティック', '左がわをなぞる'], ['見まわす', 'マウスで引く', '右スティック', '右がわをなぞる'], ['近く・遠く', 'ホイール', '', '2 本の指でつまむ'], ['とぶ（空中で もう 1 回）', 'Space ／ Z', 'A', '「とぶ」'], ['空中のダッシュ　紅：かけ上がる　蒼：遠くへすべる', 'L ／ C ／ Shift', 'B ／ X ／ RT', '「ダッシュ」'], ['入れかわる（空中でも。ダッシュが もう 1 回できる）', 'Q ／ E', 'LB ／ RB', '「交代」か 左上の顔'], ['よじのぼる', 'ふちへ向かって進む', 'ふちへ向かって進む', 'ふちへ向かって進む'], ['旗へもどる（落ちている間でも）', 'F を長おし', 'Y を長おし', '「旗へ」を長おし'], ['カメラを次の足場へ', 'R', '右スティックを押す', ''], ['音を消す・出す', 'M', '', ''], ['ひと休み', 'Esc ／ P', 'Start', '「メニュー」']];
    function tab(k) { all('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === k ? 'true' : 'false'); }); var i = { key: 1, pad: 2, touch: 3 }[k], t = $('#ops'); t.textContent = ''; OPS.forEach(function (r) { if (!r[i]) return; var d = el('div'); d.appendChild(el('dt', '', r[0])); d.appendChild(el('dd', '', r[i])); t.appendChild(d); }); }
    all('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { tab(b.getAttribute('data-tab')); }); });
    H.kind = function (k) { kind = k; D.body.setAttribute('data-kind', k); if (cur) cur.classList.toggle('psel', k === 'pad'); if (H.tipId && was.tipOn) rich($('#hint'), TIP[H.tipId]); };
    function rng(id, k) { var e = $(id); e.value = Math.round(opt[k] * 100); e.addEventListener('input', function () { opt[k] = e.value / 100; hook.set(k); }); if (k === 'sfx') e.addEventListener('change', function () { snd('light', 1); }); } rng('#o-bgm', 'bgm'); rng('#o-sfx', 'sfx'); rng('#o-cam', 'cam');
    function chk(id, k, inv) { var e = $(id); e.checked = inv ? !opt[k] : opt[k]; e.addEventListener('change', function () { opt[k] = inv ? !e.checked : e.checked; hook.set(k); }); } chk('#o-mute', 'mute', true); chk('#o-flip', 'flip'); chk('#o-follow', 'follow'); chk('#o-guide', 'guide'); chk('#o-calm', 'calm'); $('#o-q').value = opt.q; $('#o-q').addEventListener('change', function () { opt.q = this.value; hook.set('q'); });
    H.mark = function () { $('#o-mute').checked = !opt.mute; };
    var fb = $('#b-full'); if (!D.documentElement.requestFullscreen) fb.hidden = true; else fb.addEventListener('click', function () { if (D.fullscreenElement) D.exitFullscreen(); else D.documentElement.requestFullscreen().catch(function () { fb.textContent = '全画面にできませんでした'; }); });
    H.busy = function () { return !!(story || card || H.wall || !B.contains('play') || B.contains('shoot') || B.contains('scene')); };
    H.carding = function () { return !!card; };
    return H;
  };
  UP.clock = function (s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
})(typeof window !== 'undefined' ? window : globalThis);
