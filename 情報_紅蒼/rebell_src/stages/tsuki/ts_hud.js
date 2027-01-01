// 第6章 第5話「桜島」：画面の文字・会話の窓・ボタン（第4話 ka_hud.js の写しを、二つの時を走る話に合わせて直した）。中身は ts_flow.js・ts_scene.js・ts_main.js が決めて、ここは出すだけ
(function (G) {
  'use strict';
  var UP = G.UP, D = G.document, cl = UP.cl, NAME = ['紅', '蒼', '時守'];
  function $(s) { return D.querySelector(s); } function all(s, e) { return Array.prototype.slice.call((e || D).querySelectorAll(s)); }

  // 操作の表。k = キーボード、p = パッド、t = 指
  var OPS = [
    ['走る', { k: 'W A S D　または 矢印', p: '左スティック', t: '左がわを さわって、すべらせる' }], ['とぶ（空中で もう一度）', { k: 'スペース　または Z', p: 'A（×）', t: '「とぶ」' }], ['時を かわる', { k: 'Q　または E', p: 'LB・RB', t: '「昼へ」「夜へ」' }],
    ['紅：上へ かけあがる（空中）', { k: 'Shift　または X', p: 'X（□）・B（○）', t: '「のぼる」' }], ['蒼：前へ すべる（空中）', { k: 'Shift　または X', p: 'X（□）・B（○）', t: '「すべる」' }], ['敵に 当たる・ダッシュ', { k: 'Shift　または X', p: 'X（□）・B（○）', t: '「のぼる」「すべる」' }],
    ['見まわす', { k: 'マウスで 引く', p: '右スティック', t: '右がわを さわって、すべらせる' }], ['会話を進める', { k: 'Enter　または スペース', p: 'A（×）', t: '画面をさわる' }], ['メニュー・場面をとばす', { k: 'Esc　または P', p: 'スタート', t: '右上のボタン' }], ['音を消す・もどす', { k: 'M', p: '―', t: '―' }]];
  var K = function (t) { return '<kbd>' + t + '</kbd>'; }, sp = function () { return Array.prototype.map.call(arguments, function (t) { return '<span>' + t + '</span>'; }).join(''); }, Q = { key: K('Q'), pad: K('LB') }, S = { key: K('Shift'), pad: K('X') }, J = { key: K('スペース'), pad: K('A') };
  function three(f, t) { return { key: f('key'), pad: f('pad'), touch: t }; }
  var HINT = {
    mv: { key: sp(K('W') + K('A') + K('S') + K('D') + 'で 走る', K('スペース') + 'で とぶ。空中で もう一度'), pad: sp('左スティックで 走る', K('A') + 'で とぶ。空中で もう一度'), touch: sp('左の親指で 走る', '「とぶ」は 空中で もう一度') },
    sw: three(function (k) { return sp('橋が 無い。', Q[k] + 'で 昼に かわる'); }, sp('橋が 無い。', '「昼へ」で 昼に かわる')), sw2: three(function (k) { return sp('昼には 道が 無い。', Q[k] + 'で 夜へ'); }, sp('昼には 道が 無い。', '「夜へ」で 夜へ')),
    up: three(function (k) { return sp('とんで、空中で', Q[k] + '。着く前に かわる'); }, sp('とんで、空中で 時を かわる', '着く前に 間にあえば よい')), sq: { key: sp('昼、夜、昼、夜。', 'とびながら かわる'), pad: sp('昼、夜、昼、夜。', 'とびながら かわる'), touch: sp('昼、夜、昼、夜。', 'とびながら かわる') },
    sl: three(function (k) { return sp('遠い台へ。昼に とんで', S[k] + '。蒼は 前へ すべる'); }, sp('遠い台へ。昼に とんで「すべる」')), ri: three(function (k) { return sp('高い岩へ。夜に とんで', S[k] + '。紅は 上へ かけあがる'); }, sp('高い岩へ。夜に とんで「のぼる」')),
    hei: three(function (k) { return sp('槍は、ちがう時に いれば すりぬける', 'すきに、同じ時で ' + S[k]); }, sp('槍は、ちがう時に いれば すりぬける', 'すきに、同じ時で ダッシュ')),
    hidane: { key: sp('灯ろうの そばへ。', '昼に ともした火は、夜にも のこる'), pad: sp('灯ろうの そばへ。', '昼に ともした火は、夜にも のこる'), touch: sp('灯ろうの そばへ。', '昼に ともした火は、夜にも のこる') },
    tobi: three(function (k) { return sp('赤い灯は 夜、青い灯は 昼に いる。', 'とんで ' + S[k] + 'で ふむ'); }, sp('赤い灯は 夜、青い灯は 昼に いる。', 'とんで ダッシュで ふむ')),
    kabe: three(function (k) { return sp('赤い かべは 昼で、青い かべは 夜で ぬける。', Q[k]); }, sp('赤い かべは 昼で、', '青い かべは 夜で ぬける')),
    t_open: three(function (k) { return sp('胸の火と 同じ色の時に かわって', S[k]); }, sp('胸の火と 同じ色の時に かわって、ダッシュ')), t_hari: three(function (k) { return sp('回る針は、' + J[k] + 'で とびこえる'); }, sp('回る針は、「とぶ」で とびこえる')), t_wa: three(function (k) { return sp('赤い輪は 昼へ、青い輪は 夜へ。', Q[k]); }, sp('赤い輪は 昼へ、', '青い輪は 夜へ')),
    ask0: three(function (k) { return sp('つぎは 夜', Q[k]); }, sp('つぎは 夜。「夜へ」')), ask1: three(function (k) { return sp('つぎは 昼', Q[k]); }, sp('つぎは 昼。「昼へ」')),
    look: three(function (k) { return sp('のこっている 昼を、歩いていい', '手すりで ' + J[k]); }, sp('のこっている 昼を、歩いていい')), isu: three(function (k) { return sp(J[k] + 'すわる'); }, sp('「すわる」')), scope: three(function (k) { return sp(J[k] + 'のぞく'); }, sp('「のぞく」')), rail: three(function (k) { return sp(J[k] + '手すりに 立つ'); }, sp('「立つ」'))
  };

  // o = { act(名前, 値), set(名前, 値), snd(名前), opt, sv, EMB }
  UP.newHud = function (o) {
    var H = { wall: null, k: 'key', toki: '空の よろい' }, b = D.body, now = { hint: '', who: -1 }, bits = [], bt = 0, el = {}, bigT = 0, popT = 0, t3T = 0, story = null, back = null;
    ['team', 'bit', 'way', 'nami', 'boss', 'big', 'pop', 't3', 'hint', 'keys', 'skip', 'why', 'fade', 'white', 'box', 'hold', 'help', 'rw', 'tn', 'ts', 'bj', 'bs', 'bd', 'c-t', 'c-fu', 'c-nk'].forEach(function (i) { el[i] = D.getElementById(i); });
    H.load = function (t, p) { if (t) $('#loadp').textContent = t; $('#bar').style.transform = 'scaleX(' + p + ')'; }; H.fail = function (t) { b.classList.add('bad'); b.classList.remove('ready'); H.mode('title'); $('#loadp').textContent = t; };
    H.mode = function (m) { b.classList.remove('title', 'play'); b.classList.add(m); }; H.scene = function (on) { b.classList.toggle('scene', !!on); }; H.look = function (on) { b.classList.toggle('look', !!on); H.jump(on ? '' : 'とぶ'); };
    H.kind = function (k) { H.k = k; b.dataset.kind = k; var h = now.hint; now.hint = ''; H.hint(h); ops(); keys(); help(); };
    function ops() { var q = { key: 'k', pad: 'p', touch: 't' }[H.k]; $('#ops').innerHTML = OPS.filter(function (r) { return r[1][q] !== '―'; }).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1][q] + '</dd></div>'; }).join(''); }
    function keys() { var w = now.who === 1, n = { key: ['スペース', 'Q', 'Shift'], pad: ['A', 'LB', 'X'], touch: ['', '', ''] }[H.k]; el.keys.innerHTML = '<div>とぶ' + K(n[0]) + '</div><div class="sw">' + (w ? '夜へ' : '昼へ') + K(n[1]) + '</div><div>' + (w ? '前へ すべる' : '上へ かけあがる') + K(n[2]) + '</div>'; }
    // いまの時：0 紅の夜・1 蒼の昼
    H.who = function (w) { if (now.who === w) return; now.who = w; b.classList.toggle('day', w === 1); el.tn.textContent = w ? '蒼の昼' : '紅の夜'; el.ts.textContent = w ? '木の橋と 台が ある' : '灯の石が うかぶ'; el.bs.textContent = w ? '夜へ' : '昼へ'; el.bd.textContent = w ? 'すべる' : 'のぼる'; keys(); };
    H.jump = function (t) { if (now.jt === t) return; now.jt = t; el.bj.textContent = t; el.bj.style.visibility = t ? '' : 'hidden'; };
    H.hint = function (n) { if (n === now.hint) return; now.hint = n; if (!n) { el.hint.classList.remove('on'); return; } el.hint.innerHTML = HINT[n][H.k]; el.hint.classList.add('on'); }; H.hinted = function () { return now.hint; };
    // 同じ所で 何度も もどされた人への 手助け。q = { t 書く言葉 }
    H.help = function (t) { now.help = t || ''; help(); }; function help() { el.help.classList.toggle('on', !!now.help); if (now.help) el.help.innerHTML = { key: K('F'), pad: K('Y'), touch: '' }[H.k] + now.help; }
    H.rw = function (on) { el.rw.classList.toggle('on', !!on); }; H.hold = function (t, k) { if (t === null) { el.hold.classList.remove('on'); return; } el.hold.firstChild.innerHTML = { key: K('スペース') + 'を 長おし', pad: K('A') + 'を 長おし', touch: '画面を 長おし' }[H.k] + '　' + t; el.hold.querySelector('b').style.transform = 'scaleX(' + k.toFixed(3) + ')'; el.hold.classList.add('on'); };

    // ---- 遊んでいる間の ひとこと：順番に 1 つずつ。w = 0 紅・1 蒼・2 時守 ----
    H.say = function (w, t, sec) { if (bits.length < 5) bits.push([w, t, sec || Math.max(1.6, 0.8 + t.length * 0.11)]); }; H.hush = function () { bits.length = 0; bt = 0; el.bit.classList.remove('on'); }; H.saying = function () { return bits.length + (bt > 0 ? 1 : 0); };
    function again(e) { e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
    H.big = function (t, sub, c, sec) { var e = el.big; e.className = 'hud ' + (c || ''); e.style.setProperty('--bt', (sec || 1.7) + 's'); e.firstChild.textContent = t; e.lastChild.textContent = sub || ''; again(e); bigT = sec || 1.7; };
    H.pop = function (t, c) { var e = el.pop; e.className = 'hud ' + (c || ''); e.textContent = t; again(e); popT = 0.9; };
    // 三段の題：小さな字・大きな字・説明。big3 = 区間の名（2.8 秒で消える）、card = 場面の題（null で消す）
    function put3(q, c) { var e = el.t3; if (!q) { e.classList.remove('on'); t3T = 0; return; } e.className = c; e.children[0].textContent = q[0] || ''; e.children[1].textContent = q[1] || ''; e.children[2].textContent = q[2] || ''; again(e); }
    H.big3 = function (a, m, c) { put3([a, m, c], 'zone'); t3T = 2.8; }; H.card = function (q, kind) { put3(q, kind ? 'zone' : 'title'); t3T = 0; };
    H.why = function (t, sub) { if (!t) { el.why.classList.remove('on'); return; } el.why.firstChild.textContent = t; el.why.lastChild.textContent = sub || ''; el.why.classList.add('on'); };
    H.scope = function (on) { $('#tube').classList.toggle('on', !!on); }; H.skip = function (on) { el.skip.classList.toggle('on', !!on); };

    // ---- 会話の窓。L = [{ who, face, text: [1〜2行] }]、q = { line(行) 出たとき, end() 終わったとき } ----
    var CO = { kurenai: '#ff5a86', aoi: '#58b8ff', toki: '#cdbb9a' };
    H.story = function (L, q) { story = { L: L, i: -1, o: q || {}, n: 0, len: 0, t: 0 }; b.classList.add('talk'); H.next(); }; H.telling = function () { return !!story; };
    H.next = function () {
      var s = story, q; if (!s) return; if (s.i >= 0 && s.n < s.len) { s.n = s.len; paint(); return; } if (++s.i >= s.L.length) { story = null; b.classList.remove('talk'); if (s.o.end) s.o.end(); return; } q = s.L[s.i]; s.t = 0; s.n = 0; s.lines = q.text; s.len = q.text.join('').length; var f = q.face && UP.FACE && UP.FACE[q.who + '_' + q.face]; el.box.classList.toggle('nof', !f); el.box.classList.toggle('toki', q.who === 'toki'); if (f) $('#box img').src = f; $('#box .nm').textContent = { kurenai: '紅', aoi: '蒼', toki: H.toki }[q.who]; el.box.style.setProperty('--bc', CO[q.who]);
      var tx = $('#box .tx'); tx.textContent = ''; s.sp = q.text.map(function () { var e = D.createElement('span'); e.appendChild(D.createElement('b')); e.appendChild(D.createElement('i')); tx.appendChild(e); return e; }); if (s.i) o.snd('next'); if (s.o.line) s.o.line(q, s.i); paint(); };
    function paint() { var s = story, n = s.n; s.sp.forEach(function (e, i) { var x = s.lines[i], k = cl(Math.floor(n), 0, x.length); e.firstChild.textContent = x.slice(0, k); e.lastChild.textContent = x.slice(k); n -= x.length; }); el.box.classList.toggle('typing', s.n < s.len); }
    H.endStory = function () { story = null; b.classList.remove('talk'); H.scope(false); };
    var dn = -1; addEventListener('pointerdown', function (e) { dn = story ? e.pointerId : -1; }, true); addEventListener('pointerup', function (e) { if (!story || H.wall || dn !== e.pointerId) return; dn = -1; var t = e.target; if (t && t.closest && t.closest('button,a,input,select,.wall')) return; H.next(); });      // 会話の間は、画面のどこをさわっても先へ

    H.tick = function (dt) {
      if (story) { story.t += dt; if (story.n < story.len) { story.n = Math.min(story.len, story.n + dt * (story.L[story.i].who === 'toki' ? 20 : 40)); paint(); } else if (H.auto && story.t > H.auto + story.len / 40) H.next(); }
      if (bt > 0) { bt -= dt; if (bt <= 0) el.bit.classList.remove('on'); } else if (bits.length && !story) { var q = bits.shift(); el.bit.style.setProperty('--bc', ['var(--k)', 'var(--a)', '#cdbb9a'][q[0]]); el.bit.classList.toggle('toki', q[0] === 2); el.bit.textContent = q[1]; el.bit.setAttribute('aria-label', NAME[q[0]] + '「' + q[1] + '」'); el.bit.classList.add('on'); bt = q[2]; }
      if (bigT > 0) { bigT -= dt; if (bigT <= 0) el.big.classList.remove('on'); } if (popT > 0) { popT -= dt; if (popT <= 0) el.pop.classList.remove('on'); } if (t3T > 0) { t3T -= dt; if (t3T <= 0) el.t3.classList.remove('on'); } };

    // ---- 毎こまの数字 ----
    function put(k, v, f) { if (now[k] !== v) { now[k] = v; f(v); } } function two(n) { return (n < 10 ? '0' : '') + n; }
    H.time = function (t) { t = Math.floor(t); return Math.floor(t / 60) + ':' + two(t % 60); };
    // 道の帯に、区間の しるしを立てる
    H.course = function (L, a, z) { H.s0 = a; H.s1 = z; L.forEach(function (q, i) { if (!i) return; var e = D.createElement('div'); e.className = 'tk'; e.style.left = ((q.s0 - a) / (z - a) * 100) + '%'; $('#way .ln').appendChild(e); }); };
    H.show = function (q) { // { s 道のり, t 秒, cards, name 区間の名, nami 波との間 または null, gs 波の場所, boss {hp, max} または null, left 一筆駆けの のこり または null }
      var W = now.ww || (now.ww = $('#way .ln').clientWidth || 300), u = cl((q.s - H.s0) / (H.s1 - H.s0), 0, 1); if ((now.wn = (now.wn || 0) + 1) % 60 === 0) now.ww = 0; put('me', Math.round(u * W), function (v) { $('#way .me').style.transform = 'translateX(' + v + 'px)'; $('#way .dn0').style.transform = 'scaleX(' + (v / W).toFixed(3) + ')'; });
      put('gy', q.gs === null ? 0 : Math.round(cl((q.gs - H.s0) / (H.s1 - H.s0), 0, 1) * W), function (v) { $('#way .gy').style.transform = 'scaleX(' + (v / W).toFixed(3) + ')'; }); put('sc', q.name, function (v) { $('#way .sc').textContent = v; });
      put('t', H.time(q.t), function (v) { el['c-t'].textContent = v; }); put('fu', q.cards, function (v) { el['c-fu'].textContent = v + ' / 10'; }); put('left', q.left, function (v) { el['c-nk'].textContent = v === null ? '' : 'もどれる ' + v; });
      put('nm', q.nami === null ? -1 : Math.max(0, Math.round(q.nami)), function (v) { el.nami.classList.toggle('on', v >= 0); el.way.classList.toggle('na', v >= 0); if (v >= 0) { el.nami.children[0].textContent = v; el.nami.classList.toggle('hot', v < 10); } });
      put('hp', q.boss ? q.boss.hp : -1, function (v) { el.boss.classList.toggle('on', v >= 0); el.way.classList.toggle('bo', v >= 0); all('i', el.boss).forEach(function (e, i) { e.classList.toggle('off', i >= v); }); }); };

    // ---- 窓 ----
    function wall(id) { ['menu', 'done', 'secs', 'album'].forEach(function (i) { D.getElementById(i).classList.toggle('on', i === id); }); H.wall = id; b.classList.toggle('open', !!id); all('.psel').forEach(function (e) { e.classList.remove('psel'); }); if (id) { var f = $('#' + id + ' .pri'); if (f && H.k !== 'touch') f.focus({ preventScroll: true }); D.getElementById(id).scrollTop = 0; } else if (D.activeElement && D.activeElement !== b) D.activeElement.blur(); }
    H.menu = function (on, play) { if (on !== 1) $('#m-acts').hidden = !play; wall(on ? 'menu' : null); };
    H.secs = function (on) { if (on) { var L = $('#seclist'); L.textContent = ''; UP.PICK.forEach(function (k, i) { var e = D.createElement('button'), m = D.createElement('small'); e.type = 'button'; e.textContent = k[1]; m.textContent = k[2]; e.appendChild(m); if (!i) e.className = 'pri'; e.addEventListener('click', function () { o.snd('ui'); o.act('sec', k[0]); }); L.appendChild(e); }); } wall(on ? 'secs' : null); };
    // 絵はがき帳：P = [{ cv 絵（canvas）, d 昼の半分がある, n 夜の半分がある, t 名 }]。とじると、開ける前の窓へもどる
    H.album = function (P) { if (!P) { var w = back; back = null; wall(w); return; } back = H.wall; var L = $('#cards'); L.textContent = ''; P.forEach(function (q) { var f = D.createElement('figure'), p = D.createElement('div'), c = D.createElement('figcaption'); p.className = 'pic'; p.appendChild(q.cv); [['d', q.d, '昼は まだ'], ['n', q.n, '夜は まだ']].forEach(function (s) { if (s[1]) return; var e = D.createElement('div'); e.className = 'no ' + s[0]; e.textContent = s[2]; p.appendChild(e); }); c.textContent = q.d || q.n ? q.t : '……'; f.appendChild(p); f.appendChild(c); L.appendChild(f); }); wall('album'); };
    H.title = function (sv, n) { var c = sv.s && sv.s.cp !== 'open'; $('#s-cont').hidden = !c; if (c) $('#s-cont small').textContent = UP.NAMES[sv.s.cp] || ''; $('#s-go').textContent = c ? 'はじめから' : sv.n ? 'もう一度、はじめから' : 'はじめる'; $('#s-go').classList.toggle('go', !c); $('#s-en').hidden = $('#s-secs').hidden = !sv.n; $('#s-album').hidden = !n; $('#s-album small').textContent = n + ' / 10'; $('#start .list').classList.toggle('few', !sv.n && !n); $('#s-quit').hidden = $('#m-quit').hidden = !o.EMB; $('#m-title').hidden = !!o.EMB; var r = $('#s-best'); r.hidden = !sv.best && !sv.en; if (!r.hidden) r.innerHTML = [sv.best ? 'いちばんよい評価 ' + sv.best.r + '（' + H.time(sv.best.t) + '）' : '', sv.en ? '一筆駆け ' + (sv.en.t ? H.time(sv.en.t) : sv.en.s + ' m') : ''].map(function (t) { return t ? '<span>' + t + '</span>' : ''; }).join(''); };
    // 終わりの窓：g = { rank, head, rows: [[名前, 書き方, ◆ 0〜3 または なし]], note }
    H.done = function (g) { if (!g) { if (H.wall === 'done') wall(null); return; } $('#d-rank').textContent = g.rank; $('#d-head').textContent = g.head || '月が、のぼった'; $('#d-rows').innerHTML = g.rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td><td class="dia">' + (r[2] === undefined ? '' : '◆◆◆'.slice(0, r[2]) + '<i>' + '◆◆◆'.slice(r[2]) + '</i>') + '</td></tr>'; }).join(''); $('#d-note').textContent = g.note || ''; wall('done'); };
    H.busy = function () { return !b.classList.contains('play') || !!H.wall || b.classList.contains('scene') && !H.hands; };
    // パッドと矢印キーで、ボタンを選ぶ
    H.ui = function (d) { if (b.classList.contains('scene') && !H.wall) { if (d === 'ok') o.act('ok'); return; } var root = H.wall ? D.getElementById(H.wall) : $('#start'), L = all('button,input,select', root).filter(function (e) { return e.offsetParent !== null; }), i = L.indexOf($('.psel') && root.contains($('.psel')) ? $('.psel') : D.activeElement); if (d === 'back') { o.act('back'); return; } if (!L.length) return; if (d === 'ok') { if (i < 0) i = 0; if (L[i].type === 'checkbox' || L[i].tagName === 'BUTTON') L[i].click(); return; } if (!/^(up|down|left|right)$/.test(d)) return; var e = L[i]; if (e && e.type === 'range' && (d === 'left' || d === 'right')) { e.value = +e.value + (d === 'right' ? 0.1 : -0.1); e.dispatchEvent(new Event('input')); return; } i = i < 0 ? 0 : (i + (d === 'down' || d === 'right' ? 1 : -1) + L.length) % L.length; L.forEach(function (x) { x.classList.remove('psel'); }); L[i].classList.add('psel'); L[i].focus({ preventScroll: true }); L[i].scrollIntoView({ block: 'nearest' }); o.snd('next'); };
    [['s-cont', 'cont'], ['s-go', 'go'], ['s-en', 'en'], ['s-secs', 'secs'], ['s-album', 'album'], ['s-ops', 'menu'], ['s-quit', 'quit'], ['b-menu', 'menu'], ['m-back', 'back'], ['m-retry', 'retry'], ['m-album', 'album'], ['m-title', 'title'], ['m-quit', 'quit'], ['c-back', 'back'], ['a-back', 'back'], ['d-go', 'go'], ['d-secs', 'secs'], ['d-album', 'album'], ['d-en', 'en'], ['d-title', 'title'], ['skip', 'skip'], ['help', 'help']].forEach(function (r) { D.getElementById(r[0]).addEventListener('click', function () { this.blur(); o.snd('ui'); o.act(r[1]); }); });
    [['o-soft', 'soft'], ['o-calm', 'calm']].forEach(function (r) { var e = D.getElementById(r[0]); e.checked = !!o.opt[r[1]]; e.addEventListener('change', function () { o.set(r[1], e.checked); }); }); [['o-bgm', 'bgm'], ['o-sfx', 'sfx']].forEach(function (r) { var e = D.getElementById(r[0]); e.value = o.opt[r[1]]; e.addEventListener('input', function () { o.set(r[1], +e.value); }); }); $('#o-q').value = o.opt.q; $('#o-q').addEventListener('change', function () { o.set('q', this.value); });
    H.soft = function (v) { D.getElementById('o-soft').checked = !!v; };
    H.fps = function (t) { if (!el.fps) { el.fps = D.createElement('div'); el.fps.id = 'fps'; b.appendChild(el.fps); } el.fps.textContent = t; }; H.fade = function (k) { put('fade', Math.round(k * 200) / 200, function (k) { el.fade.style.opacity = k; }); }; H.white = function (k, dark) { put('wd', !!dark, function (d) { el.white.classList.toggle('k', d); }); put('white', Math.round(k * 200) / 200, function (k) { el.white.style.opacity = k; }); };
    b.classList.toggle('emb', !!o.EMB); ops(); H.who(0); addEventListener('resize', function () { now.ww = 0; }); return H;
  };
})(typeof window !== 'undefined' ? window : globalThis);
