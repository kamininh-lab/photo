// 第6章 第3話「城山」：画面の文字・会話の窓・ボタン。中身は si_flow.js・si_scene.js・si_main.js が決めて、ここは出すだけ
(function (G) {
  'use strict';
  var UP = G.UP, D = G.document, cl = UP.cl, NAME = ['紅', '蒼'], DEG = 180 / Math.PI;
  function $(s) { return D.querySelector(s); } function all(s, e) { return Array.prototype.slice.call((e || D).querySelectorAll(s)); }

  // 操作の表。k = キーボード、p = パッド、t = 指
  var OPS = [
    ['ハンドル', { k: '← →　または A D', p: '左スティック', t: '画面の左がわを、左右にすべらせる' }],
    ['前へ体をたおす（前が下がる）', { k: '↑　または W', p: '左スティックを上', t: '上にすべらせる' }], ['体を起こす（前が上がる）', { k: '↓　または S', p: '左スティックを下', t: '下にすべらせる' }],
    ['ターボ（熱がたまる）', { k: 'J　または スペース', p: 'A（×）　または X（□）', t: '「ターボ」' }], ['入れかわる', { k: 'Q　または F', p: 'B（○）・Y（△）・LB・RB', t: '「入れかわる」' }], ['紅蒼交錯', { k: 'とんでいる間に Q', p: 'とんでいる間に 入れかわる', t: 'とんでいる間に「入れかわる」' }],
    ['会話を進める', { k: 'Enter　または J', p: 'A（×）', t: '画面をさわる' }], ['メニュー・場面をとばす', { k: 'Esc　または P', p: 'スタート', t: '右上のボタン' }], ['音を消す・もどす', { k: 'M', p: '―', t: '―' }]];
  var K = function (t) { return '<kbd>' + t + '</kbd>'; }, sp = function () { return Array.prototype.map.call(arguments, function (t) { return '<span>' + t + '</span>'; }).join(''); };
  var HINT = {
    run: { key: sp(K('←') + K('→') + 'ハンドル', K('J') + 'ターボ', K('Q') + '入れかわる'), pad: sp('左スティック：ハンドル', 'A：ターボ', 'B：入れかわる'), touch: sp('画面の左がわを、指ですべらせて ハンドル') },
    air: { key: sp('とんでいる間は ' + K('↑') + '前を下げる', K('↓') + '前を上げる', '道と同じ かたむきで着く'), pad: sp('とんでいる間は、上で前を下げ、下で上げる', '道と同じ かたむきで着く'), touch: sp('とんでいる間は、上へ：前を下げる　下へ：上げる') },
    swap: { key: sp(K('Q') + '入れかわる', 'うしろは 冷えて、ためが たまる'), pad: sp('B：入れかわる', 'うしろは 冷えて、ためが たまる'), touch: sp('「入れかわる」', 'うしろは 冷えて、ためが たまる') },
    cross: { key: sp('大きく とんでいる間に ' + K('Q') + '紅蒼交錯'), pad: sp('大きく とんでいる間に B：紅蒼交錯'), touch: sp('大きく とんでいる間に「入れかわる」：紅蒼交錯') },
    nami: { key: sp('こまかい しわは、' + K('↓') + 'で前輪を うかせて こえる'), pad: sp('こまかい しわは、下で前輪を うかせて こえる'), touch: sp('こまかい しわは、下へすべらせ、前輪を うかせて こえる') },
    guard: { key: sp('伝令の まん前を走って、風を受ける', K('Q') + '熱くなったら 入れかわる'), pad: sp('伝令の まん前を走って、風を受ける', 'B：熱くなったら 入れかわる'), touch: sp('伝令の まん前を走って、風を受ける') }
  };

  // o = { act(名前, 値), set(名前, 値), snd(名前), opt, sv, EMB }
  UP.newHud = function (o) {
    var H = { wall: null, k: 'key' }, b = D.body, now = { hint: '', who: -1 }, bits = [], bt = 0, el = {}, bigT = 0, popT = 0, t3T = 0, duoT = 0, story = null; ['team', 'bit', 'way', 'gap', 'keep', 'c-time', 'c-kitte', 'speed', 'tilt', 'big', 'pop', 't3', 'duo', 'hint', 'skip', 'why', 't-front', 't-rear', 't-heat', 't-tame', 'g-heat', 'g-tame', 'fade', 'white', 'box'].forEach(function (i) { el[i] = D.getElementById(i); });
    H.load = function (t, p) { if (t) $('#loadp').textContent = t; $('#bar').style.transform = 'scaleX(' + p + ')'; }; H.fail = function (t) { b.classList.add('bad'); b.classList.remove('ready'); H.mode('title'); $('#loadp').textContent = t; };
    H.mode = function (m) { b.classList.remove('title', 'play'); b.classList.add(m); }; H.scene = function (on) { b.classList.toggle('scene', !!on); }; H.phase = function (p) { b.dataset.ph = p; b.classList.toggle('guard', p === 'guard'); };
    H.kind = function (k) { H.k = k; b.dataset.kind = k; var h = now.hint; now.hint = ''; H.hint(h); ops(); };
    function ops() { var q = { key: 'k', pad: 'p', touch: 't' }[H.k]; $('#ops').innerHTML = OPS.filter(function (r) { return r[1][q] !== '―'; }).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1][q] + '</dd></div>'; }).join(''); }
    H.hint = function (n) { if (n === now.hint) return; now.hint = n; if (!n) { el.hint.classList.remove('on'); return; } el.hint.innerHTML = HINT[n][H.k]; el.hint.classList.add('on'); }; H.hinted = function () { return now.hint; };

    // ---- 走っている間の ひとこと：順番に 1 つずつ。w = 0 紅・1 蒼・2 伝令 ----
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
    var NM = { kurenai: '紅', aoi: '蒼', hei: '伝令' }, CO = { kurenai: '#ff5a86', aoi: '#58b8ff', hei: '#ffc861' };
    H.story = function (L, q) { story = { L: L, i: -1, o: q || {}, n: 0, len: 0, t: 0 }; b.classList.add('talk'); H.next(); }; H.telling = function () { return !!story; };
    H.next = function () {
      var s = story, q; if (!s) return; if (s.i >= 0 && s.n < s.len) { s.n = s.len; paint(); return; } if (++s.i >= s.L.length) { story = null; b.classList.remove('talk'); if (s.o.end) s.o.end(); return; } q = s.L[s.i]; s.t = 0; s.n = 0; s.lines = q.text; s.len = q.text.join('').length; var f = UP.FACE && UP.FACE[q.who + '_' + q.face]; el.box.classList.toggle('nof', !f); if (f) $('#box img').src = f; $('#box .nm').textContent = NM[q.who]; el.box.style.setProperty('--bc', CO[q.who]);
      var tx = $('#box .tx'); tx.textContent = ''; s.sp = q.text.map(function () { var e = D.createElement('span'); e.appendChild(D.createElement('b')); e.appendChild(D.createElement('i')); tx.appendChild(e); return e; }); if (s.i) o.snd('next'); if (s.o.line) s.o.line(q, s.i); paint(); };
    function paint() { var s = story, n = s.n; s.sp.forEach(function (e, i) { var x = s.lines[i], k = cl(Math.floor(n), 0, x.length); e.firstChild.textContent = x.slice(0, k); e.lastChild.textContent = x.slice(k); n -= x.length; }); el.box.classList.toggle('typing', s.n < s.len); }
    H.endStory = function () { story = null; b.classList.remove('talk'); };
    var dn = -1; addEventListener('pointerdown', function (e) { dn = story ? e.pointerId : -1; }, true); addEventListener('pointerup', function (e) { if (!story || H.wall || dn !== e.pointerId) return; dn = -1; var t = e.target; if (t && t.closest && t.closest('button,a,input,select,.wall')) return; H.next(); });      // 会話の間は、画面のどこをさわっても先へ

    H.tick = function (dt) {
      if (story) { story.t += dt; if (story.n < story.len) { story.n = Math.min(story.len, story.n + dt * 40); paint(); } else if (H.auto && story.t > H.auto + story.len / 40) H.next(); }
      if (bt > 0) { bt -= dt; if (bt <= 0) el.bit.classList.remove('on'); } else if (bits.length && !story) { var q = bits.shift(); el.bit.style.setProperty('--bc', ['var(--k)', 'var(--a)', 'var(--gold)'][q[0]]); el.bit.textContent = q[1]; el.bit.setAttribute('aria-label', (NAME[q[0]] || '伝令') + '「' + q[1] + '」'); el.bit.classList.add('on'); bt = q[2]; }
      if (bigT > 0) { bigT -= dt; if (bigT <= 0) el.big.classList.remove('on'); } if (popT > 0) { popT -= dt; if (popT <= 0) el.pop.classList.remove('on'); } if (t3T > 0) { t3T -= dt; if (t3T <= 0) el.t3.classList.remove('on'); } if (duoT > 0) { duoT -= dt; if (duoT <= 0) el.duo.classList.remove('on'); } };

    // ---- 毎こまの数字 ----
    function mmss(t) { var s = Math.floor(t); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60; } H.mmss = mmss; H.mms = function (t) { var c = Math.floor(t * 100 + 0.001), m = Math.floor(c / 6000), s = Math.floor(c / 100) % 60, h = c % 100; return m + ':' + (s < 10 ? '0' : '') + s + '.' + (h < 10 ? '0' : '') + h; };
    function put(k, v, f) { if (now[k] !== v) { now[k] = v; f(v); } }
    // 道の帯に、区間のしるしを立てる
    H.course = function (L, end) { all('.tk', el.way).forEach(function (e) { e.remove(); }); L.forEach(function (q, i) { if (!i) return; var e = D.createElement('div'); e.className = 'tk'; e.style.left = (q.s / end * 100) + '%'; $('#way .ln').appendChild(e); }); H.end = end; };
    H.show = function (q) { // { s, he（いなければ null）, gap, v, front, heat, over, tame, t, kitte, guard: { h, on }, solo, tilt }
      var W = now.ww || (now.ww = $('#way .ln').clientWidth || 300); if ((now.wn = (now.wn || 0) + 1) % 60 === 0) now.ww = 0; put('me', Math.round(cl(q.s / H.end, 0, 1) * W), function (v) { $('#way .me').style.transform = 'translateX(' + v + 'px)'; $('#way .dn0').style.transform = 'scaleX(' + (v / W).toFixed(3) + ')'; }); put('heOn', q.he !== null, function (v) { $('#way .he').hidden = !v; }); if (q.he !== null) put('he', Math.round(cl(q.he / H.end, 0, 1) * W), function (v) { $('#way .he').style.transform = 'translateX(' + v + 'px)'; });
      put('solo', !!q.solo, function (v) { el.gap.hidden = v; }); put('gapN', Math.max(0, Math.round(q.gap)), function (v) { el.gap.children[0].textContent = v; }); put('gapC', q.gap > 170 ? 'far' : q.gap < 34 ? 'near' : '', function (v) { el.gap.className = v; });
      if (q.guard) { put('kh', Math.round(q.guard.h * 100), function (v) { el.keep.querySelector('u b').style.transform = 'scaleX(' + v / 100 + ')'; }); put('kon', q.guard.on ? 1 : 0, function (v) { el.keep.className = v ? '' : 'no'; el.keep.children[0].textContent = v ? '風よけ中' : '風が あたっている'; }); }
      put('who', q.front, function (f) { b.classList.toggle('ka', !f); el['t-front'].textContent = '前　' + NAME[f]; el['t-rear'].textContent = 'うしろ　' + NAME[1 - f]; });
      put('h', Math.round(cl(q.heat, 0, 1) * 60), function (v) { el['g-heat'].style.transform = 'scaleX(' + v / 60 + ')'; }); put('hc', q.over ? 'over' : q.heat > 0.80 ? 'hot' : '', function (v) { el.team.classList.toggle('over', v === 'over'); el.team.classList.toggle('hot', v === 'hot'); el['t-heat'].textContent = v === 'over' ? '熱くなりすぎた' : v === 'hot' ? '熱い！' : '熱'; });
      put('tm', Math.round(cl(q.tame, 0, 1) * 60), function (v) { el['g-tame'].style.transform = 'scaleX(' + v / 60 + ')'; }); put('tf', q.tame > 0.985, function (v) { el.team.classList.toggle('full', v); el['t-tame'].textContent = v ? 'とび出せる！' : 'ため'; });
      put('sp', Math.round(q.v * 3.6), function (v) { el.speed.firstChild.textContent = v; }); put('t', mmss(q.t), function (v) { el['c-time'].textContent = v; }); put('kt', q.kitte, function (v) { el['c-kitte'].textContent = v + ' / 12'; });
      var g = q.tilt; put('to', !!g, function (v) { el.tilt.classList.toggle('on', v); }); if (g) { // 着く所の道（点線）と、車体。緑の弧に 前輪が入っていれば、ぴたり
        el.tilt.style.transform = 'translate(' + g.x.toFixed(0) + 'px,' + g.y.toFixed(0) + 'px)'; put('tr', g.r, function (v) { el.tilt.dataset.r = v; }); put('tz', g.k, function (k) { var a = -8.6 * k / DEG, c = 12 * k / DEG; $('#tilt .zone').setAttribute('d', 'M' + (40 * Math.cos(a)).toFixed(1) + ' ' + (-40 * Math.sin(a)).toFixed(1) + 'A40 40 0 0 0 ' + (40 * Math.cos(c)).toFixed(1) + ' ' + (-40 * Math.sin(c)).toFixed(1)); });
        $('#tilt .sl').setAttribute('transform', 'scale(' + g.f + ' 1) rotate(' + (-g.m * DEG).toFixed(1) + ')'); $('#tilt .bk').setAttribute('transform', 'scale(' + g.f + ' 1) rotate(' + (-g.p * DEG).toFixed(1) + ')'); } };

    // ---- 窓 ----
    function wall(id) { ['menu', 'done', 'secs', 'album'].forEach(function (i) { D.getElementById(i).classList.toggle('on', i === id); }); H.wall = id; b.classList.toggle('open', !!id); all('.psel').forEach(function (e) { e.classList.remove('psel'); }); if (id) { var f = $('#' + id + ' .pri'); if (f && H.k !== 'touch') f.focus({ preventScroll: true }); D.getElementById(id).scrollTop = 0; } else if (D.activeElement && D.activeElement !== b) D.activeElement.blur(); }
    H.menu = function (on, play) { $('#m-acts').hidden = !play; wall(on ? 'menu' : null); };
    H.secs = function (on) { if (on) { var L = $('#seclist'); L.textContent = ''; UP.PICK.forEach(function (k, i) { var e = D.createElement('button'), m = D.createElement('small'); e.type = 'button'; e.textContent = k[1]; m.textContent = k[2]; e.appendChild(m); if (!i) e.className = 'pri'; e.addEventListener('click', function () { o.snd('ui'); o.act('sec', k[0]); }); L.appendChild(e); }); } wall(on ? 'secs' : null); };
    // 切手帳：まだの物は、灰色の台紙だけ
    H.album = function (on) { if (on) { var L = $('#kits'); L.textContent = ''; UP.KITTE.forEach(function (n, i) { var f = D.createElement('figure'), c = D.createElement('canvas'), t = D.createElement('figcaption'), got = o.sv.kitte >> i & 1; c.width = 200; c.height = 250; UP.stamp(c.getContext('2d'), i, 200, 250, got); t.textContent = got ? n : '？'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', got ? n + 'の切手' : 'まだ見つけていない切手'); f.appendChild(c); f.appendChild(t); L.appendChild(f); }); } wall(on ? 'album' : null); };
    H.title = function (sv) { var c = sv.s && sv.s.cp !== 'open'; $('#s-cont').hidden = !c; if (c) $('#s-cont small').textContent = UP.NAMES[sv.s.cp] || ''; $('#s-go').textContent = c ? 'はじめから' : sv.n ? 'もう一度、はじめから' : 'はじめる'; $('#s-go').classList.toggle('go', !c); $('#s-time').hidden = $('#s-secs').hidden = !sv.n; $('#s-album').hidden = !sv.n && !sv.kitte; $('#start .list').classList.toggle('few', !sv.n && !sv.kitte); $('#s-quit').hidden = $('#m-quit').hidden = !o.EMB; $('#m-title').hidden = !!o.EMB; var r = $('#s-best'); r.hidden = !sv.best; if (sv.best) r.innerHTML = ['いちばんよい評価 ' + sv.best.r + '（' + mmss(sv.best.t) + '）', '切手 ' + UP.bits(sv.kitte) + ' / 12', sv.tt ? '坂くだり ' + H.mms(sv.tt) : ''].map(function (t) { return t ? '<span>' + t + '</span>' : ''; }).join(''); };
    // 走り終えた窓：g = { rank, time, rows: [[名前, 書き方, ◆ 0〜3 または なし]], note }
    H.done = function (g) { if (!g) { if (H.wall === 'done') wall(null); return; } $('#d-rank').textContent = g.rank; var c = Math.floor(g.time * 100 + 0.001), m = Math.floor(c / 6000), s = c % 6000, z = ('00' + Math.min(999, m)).slice(-3) + ('000' + s).slice(-4); all('.zip i').forEach(function (e, i) { e.textContent = z.charAt(i); }); $('#d-zip').textContent = m + '分' + Math.floor(s / 100) + '秒' + ('0' + s % 100).slice(-2); $('#d-rows').innerHTML = g.rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td><td class="dia">' + (r[2] === undefined ? '' : '◆◆◆'.slice(0, r[2]) + '<i>' + '◆◆◆'.slice(r[2]) + '</i>') + '</td></tr>'; }).join(''); $('#d-note').textContent = g.note || ''; wall('done'); };
    H.busy = function () { return !b.classList.contains('play') || !!H.wall; };
    // パッドと矢印キーで、ボタンを選ぶ
    H.ui = function (d) { var root = H.wall ? D.getElementById(H.wall) : $('#start'), L = all('button,input,select', root).filter(function (e) { return e.offsetParent !== null; }), i = L.indexOf($('.psel') && root.contains($('.psel')) ? $('.psel') : D.activeElement); if (d === 'back') { o.act('back'); return; } if (!L.length) return; if (d === 'ok') { if (i < 0) i = 0; if (L[i].type === 'checkbox' || L[i].tagName === 'BUTTON') L[i].click(); return; } if (!/^(up|down|left|right)$/.test(d)) return; var e = L[i]; if (e && e.type === 'range' && (d === 'left' || d === 'right')) { e.value = +e.value + (d === 'right' ? 0.1 : -0.1); e.dispatchEvent(new Event('input')); return; } i = i < 0 ? 0 : (i + (d === 'down' || d === 'right' ? 1 : -1) + L.length) % L.length; L.forEach(function (x) { x.classList.remove('psel'); }); L[i].classList.add('psel'); L[i].focus({ preventScroll: true }); L[i].scrollIntoView({ block: 'nearest' }); o.snd('next'); };
    [['s-cont', 'cont'], ['s-go', 'go'], ['s-time', 'time'], ['s-secs', 'secs'], ['s-album', 'album'], ['s-ops', 'menu'], ['s-quit', 'quit'], ['b-menu', 'menu'], ['m-back', 'back'], ['m-retry', 'retry'], ['m-title', 'title'], ['m-quit', 'quit'], ['c-back', 'back'], ['a-back', 'back'], ['d-go', 'go'], ['d-secs', 'secs'], ['d-time', 'time'], ['d-album', 'album'], ['d-title', 'title'], ['skip', 'skip']].forEach(function (r) { D.getElementById(r[0]).addEventListener('click', function () { this.blur(); o.snd('ui'); o.act(r[1]); }); });
    [['o-soft', 'soft'], ['o-inv', 'inv'], ['o-calm', 'calm']].forEach(function (r) { var e = D.getElementById(r[0]); e.checked = !!o.opt[r[1]]; e.addEventListener('change', function () { o.set(r[1], e.checked); }); }); [['o-bgm', 'bgm'], ['o-sfx', 'sfx']].forEach(function (r) { var e = D.getElementById(r[0]); e.value = o.opt[r[1]]; e.addEventListener('input', function () { o.set(r[1], +e.value); }); }); $('#o-q').value = o.opt.q; $('#o-q').addEventListener('change', function () { o.set('q', this.value); });
    H.soft = function (v) { D.getElementById('o-soft').checked = !!v; };
    H.fps = function (t) { if (!el.fps) { el.fps = D.createElement('div'); el.fps.id = 'fps'; b.appendChild(el.fps); } el.fps.textContent = t; }; H.fade = function (k) { put('fade', Math.round(k * 200) / 200, function (k) { el.fade.style.opacity = k; }); }; H.white = function (k, dark) { put('wd', !!dark, function (d) { el.white.classList.toggle('k', d); }); put('white', Math.round(k * 200) / 200, function (k) { el.white.style.opacity = k; }); };
    b.classList.toggle('emb', !!o.EMB); ops(); addEventListener('resize', function () { now.ww = 0; }); return H;
  };
  UP.bits = function (m) { var n = 0; while (m) { n += m & 1; m >>= 1; } return n; };
})(typeof window !== 'undefined' ? window : globalThis);
