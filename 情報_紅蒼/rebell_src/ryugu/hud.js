// 画面の字と窓：息の輪・深さのものさし・ひとかきの輪・できること・行き先・案内・ひとこと・会話・ひろった願い・結果・設定。3D には触らない
//   var H = RYUGU.newHud({ act(名前), snd(名前, 値), opt（設定の入れもの）, set(名前) 設定が変わった })
//   Unity から毎コマ来る 24 個の数は H.state(h)。会話は H.talk(名前, { line(q, i), end() })
(function (G) {
  'use strict';
  var R = G.RYUGU = G.RYUGU || {}, D = G.document, IDS = ['kurenai', 'aoi'];
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  R.clock = function (s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  R.newHud = function (hook) {
    function $(s) { return D.querySelector(s); } function all(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
    function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
    var B = D.body.classList, H = { wall: null }, was = {}, kind = 'key', cur = null, tm = {}, opt = hook.opt, story = null, asking = null, chatQ = [], hintId = '', lead = 0, near = 0;
    function put(k, v, f) { if (was[k] !== v) { was[k] = v; f(v); } } function snd(n, v) { hook.snd(n, v); } function act(n) { hook.act(n); }
    function again(e, c) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); } function late(k, f, ms) { clearTimeout(tm[k]); tm[k] = setTimeout(f, ms); }
    var E = {}; ['deep', 'fade', 'ring', 'do', 'goal', 'guide', 'chain', 'hint', 'say', 'bit', 'wish', 'zone', 'now', 'box', 'ask', 'fps', 'words'].forEach(function (n) { E[n] = $('#' + n); });
    var RUN = $('#ring .run'), FLOW = $('#ring .flow'), PT = $('#do .pt'), DO = $('#do span'), LV = [$('.face.k .lv'), $('.face.a .lv')], FC = [$('.face.k'), $('.face.a')], DP = $('#now b span'), GB = $('#goal b');

    H.mode = function (s) { ['title', 'play', 'talk', 'cut'].forEach(function (n) { B.toggle(n, s.split(' ').indexOf(n) >= 0); }); was.cut = undefined; };      // 見せ場のとちゅうで場面が変わっても、つぎの H.state で、出す・消すを決めなおす
    H.load = function (t, k) { if (t) $('#loadp').textContent = t; $('#bar').style.transform = 'scaleX(' + cl(k, 0, 1) + ')'; };
    H.ready = function () { B.add('ready'); };
    H.fail = function (t) { H.open(null); story = asking = null; E.ask.classList.remove('on'); H.mode('title'); B.remove('ready'); B.add('bad'); $('#loadp').textContent = t; };
    H.fps = function (t) { E.fps.hidden = !t; E.fps.textContent = t || ''; };

    // ---------- 押す物の名前（使っている道具で変わる） ----------
    var KEYN = { key: { stick: 'W A S D', look: 'マウスで引く', stroke: 'Space', act: 'L', swap: 'Q', up: 'R', down: 'F' }, pad: { stick: '左スティック', look: '右スティック', stroke: 'A', act: 'X', swap: 'LB', up: 'RT', down: 'LT' }, touch: { stick: '左がわをなぞる', look: '右がわをなぞる', stroke: 'かく', act: 'わざ', swap: '交代', up: '上へ', down: '下へ' } };
    function rich(e, s) { e.textContent = ''; s.replace(/\{(\w+)\}|([^{]+)/g, function (_, a, x) { if (a) e.appendChild(el('kbd', '', kind === 'touch' && a === 'act' ? actName() : KEYN[kind][a] || a)); else e.appendChild(D.createTextNode(x)); return ''; }); }
    function actName() { return lead ? near === 1 || near === 5 ? 'ほどく' : '貝の声' : 'くだく'; }
    function keys() { $('#same kbd').textContent = KEYN[kind].swap; $('.p-act').textContent = actName(); }

    // ---------- 遊んでいる間の表示 ----------
    var MAX = 80; (function () { for (var y = 0; y <= MAX; y += 20) { var t = el('span', 'tick', String(y)); t.style.top = y / MAX * 100 + '%'; $('#rule').appendChild(t); } })();
    // 左上の丸い顔。原作の顔グラフィックから、顔の所だけを丸く切りとる。息と、いまの役で、表情が変わる
    var PIC = {}, CROP = [[70, 6, 178], [97, 10, 176]];
    function pic(id) { var m = PIC[id]; if (!m) { m = PIC[id] = new Image(); m.src = (R.FACES || {})[id] || ''; } return m; }
    function icon(w, face) { put('ic' + w, face, function () { var m = pic(IDS[w] + '_' + face), c = $('#pt-' + IDS[w]), q = CROP[w]; function draw() { if (was['ic' + w] !== face) return; c.width = c.height = 176; var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(m, q[0], q[1], q[2], q[2], 0, 0, 176, 176); } if (m.complete && m.naturalWidth) draw(); else m.addEventListener('load', draw, { once: true }); }); }
    icon(0, 'grin'); icon(1, 'cool');
    var DOT = { 1: '{act} おしつづけて、ほどく', 2: '{swap} 蒼にかわる', 3: '{act} つっこんで、くだく', 4: '{swap} 紅にかわる', 5: ['{act} 芯へ、つっこむ', '{act} おしつづけて、しずめる'], 6: '{swap} かわる' };
    function mark(e, id, on, x, y, z, d) {
      if (on) { var cx = x - 0.5, cy = y - 0.5, w = innerWidth, h = innerHeight, ins; if (z < 0) { cx = -cx; cy = -cy; if (Math.abs(cx) < 0.5 && Math.abs(cy) < 0.5) cy = 0.6; } ins = z > 0 && Math.abs(cx) < 0.46 && Math.abs(cy) < 0.42; if (id === 'guide' ? ins : ins && d < 3.2) on = false; else {
        var k = 1; if (!ins) { k = Math.min((0.5 - 58 / w) / Math.max(1e-4, Math.abs(cx)), (0.5 - 74 / h) / Math.max(1e-4, Math.abs(cy))); } e.style.transform = 'translate(' + ((0.5 + cx * k) * w).toFixed(1) + 'px,' + ((0.5 + cy * k) * h).toFixed(1) + 'px)'; put(id + 'i', ins, function (v) { e.classList.toggle('in', v); }); if (!ins) put(id + 'w', Math.round(Math.atan2(cy * h, cx * w) * 40) / 40, function (v) { e.style.setProperty('--w', v + 'rad'); });
      } } put(id + 'o', !!on, function (v) { e.classList.toggle('on', v); });
    }
    var tnow = 0; H.state = function (h) {
      var f = h.flags, ctl = !!(f & 1), br = !!(f & 2), tide = !!(f & 32), up = !!(f & 128), w = innerWidth, hh = innerHeight, i, lv = [h.bk, h.ba], me; lead = h.lead > 0.5 ? 1 : 0; me = lv[lead]; tnow = performance.now() / 1000;
      put('la', lead, function (v) { B.toggle('la', !!v); keys(); }); put('cut', !!(f & 16), function (v) { B.toggle('cut', v); }); put('free', !br, function (v) { B.toggle('free', v); }); put('match', !!h.match && br, function (v) { B.toggle('match', v); });
      for (i = 0; i < 2; i++) { put('lv' + i, Math.round(245 * cl(lv[i], 0, 1)), function (v) { LV[i].style.strokeDasharray = v + ' 400'; LV[i].style.visibility = v ? '' : 'hidden'; }); put('low' + i, br && lv[i] < 0.28, function (v) { FC[i].classList.toggle('low', v); }); }
      var ok = h.match && br; icon(0, br && h.bk < 0.28 ? 'damage' : ok ? 'cheer' : lead ? 'warm' : 'grin'); icon(1, br && h.ba < 0.28 ? 'puzzled' : ok ? 'smile' : lead ? 'cool' : 'relief');
      var k = br && ctl ? cl((0.34 - me) / 0.34, 0, 1) : 0; put('deep', Math.round(k * (0.80 + 0.20 * Math.sin(tnow * (5 + 4 * k))) * 50), function (v) { E.deep.style.opacity = v / 50; });
      if (!up) { put('dp', Math.max(0, Math.round(h.deep)), function (v) { DP.textContent = v; }); put('dy', Math.round(cl(h.deep / MAX, 0, 1) * 400), function (v) { E.now.style.top = v / 4 + '%'; }); }
      // ひとかきの輪：外の輪が、内の輪にとじた瞬間が、つぎの合図
      var rg = ctl && !tide && h.pz > 0 && (h.ring > 0.001 || h.now > 0.5); put('ro', rg, function (v) { E.ring.style.visibility = v ? '' : 'hidden'; }); if (rg) { E.ring.style.transform = 'translate(' + (h.px * w).toFixed(1) + 'px,' + (h.py * hh).toFixed(1) + 'px)'; RUN.setAttribute('r', (26 + 56 * h.ring).toFixed(1)); put('rn', h.now > 0.5, function (v) { E.ring.classList.toggle('now', v); }); put('rf', Math.round(h.flow), function (v) { FLOW.textContent = v > 1 ? '×' + v : ''; }); }
      // その場でできること
      near = Math.round(h.near); var q = ctl ? DOT[near] : null; put('do', !!q, function (v) { E['do'].classList.toggle('on', v); }); put('nk', near + ':' + lead + kind, function () { keys(); $('.p-act').classList.toggle('can', !!q && (near & 1) === 1 && near < 6); if (q) rich(DO, typeof q === 'string' ? q : q[lead]); }); if (q) { put('dt', Math.round(cl(h.part, 0, 1) * 94), function (v) { PT.style.strokeDasharray = v + ' 200'; PT.style.visibility = v ? '' : 'hidden'; }); E['do'].style.transform = kind === 'touch' ? 'translate(' + cl(h.px * w, 118, w - 118).toFixed(1) + 'px,' + cl(h.py * hh - 74, 96, hh - 150).toFixed(1) + 'px)' : 'translate(' + cl(h.px * w + 34, 20, w - 330).toFixed(1) + 'px,' + cl(h.py * hh, 90, hh - 130).toFixed(1) + 'px)'; }
      mark(E.goal, 'goal', ctl && h.gd >= 0 && !tide, h.gx, h.gy, h.gz, h.gd); if (h.gd >= 0) put('gd', Math.round(h.gd), function (v) { GB.textContent = v + ' m'; }); mark(E.guide, 'guide', ctl && !tide && br && !(f & 64), h.tx, h.ty, h.tz, 9);
      put('pads', (f & 4 ? 1 : 0) + (f & 8 ? 2 : 0), function (v) { $('.p-swap').classList.toggle('off', !(v & 1)); $('.p-act').classList.toggle('off', !(v & 2)); });
    };
    H.good = function () { again(E.ring, 'good'); };
    H.count = function (s, f) { put('ns', s, function (v) { if (was.ns0 !== undefined && v > was.ns0) again($('#c-shell'), 'pop'); was.ns0 = v; $('#n-shell').textContent = v + '/24'; }); put('nf', f, function (v) { if (was.nf0 !== undefined && v > was.nf0) again($('#c-friend'), 'pop'); was.nf0 = v; $('#n-friend').textContent = v + '/8'; }); };
    H.wish = function (n) { $('#wish p').textContent = R.WISH[n] || ''; E.zone.classList.remove('on'); E.wish.classList.add('on'); late('wish', function () { E.wish.classList.remove('on'); }, 4200); };
    // 灯になる願い：貝のことばが、灯のそばにうかんで、消える。s =「番号,横,たて,こさ;…」（横とたては 0〜1）。空なら、ぜんぶ片づける
    // 字と字が重なるあいだは、あとから来た方が待つ（先の方がうすくなるか、離れたら出る）
    var WD = {}, wn = 0, wt = 0; H.words = function (s) {
      var on = {}, w = innerWidth, h = innerHeight, now = performance.now(), dt = cl((now - wt) / 1000, 0, 0.1), L = [], k; wt = now;
      (s || '').split(';').forEach(function (q) {
        q = q.split(','); if (q.length < 4 || !R.WISH[q[0]]) return; var e = WD[q[0]]; if (!e) { E.words.appendChild(e = WD[q[0]] = el('p', '', R.WISH[q[0]])); e.n = ++wn; e.w = e.offsetWidth; e.h = e.offsetHeight; e.k = -1; }
        on[q[0]] = 1; e.x = q[1] * w; e.y = q[2] * h; e.o = +q[3]; L.push(e);
      });
      for (k in WD) if (!on[k]) { E.words.removeChild(WD[k]); delete WD[k]; }
      L.sort(function (a, b) { return a.n - b.n; }).forEach(function (e, i) {
        var free = !L.slice(0, i).some(function (p) { return p.o * p.k > 0.3 && Math.abs(p.x - e.x) < (p.w + e.w) / 2 + 6 && p.y - p.h < e.y + 2 && e.y - e.h < p.y + 2; });
        e.k = e.k < 0 ? +free : cl(e.k + (free ? 4 : -4) * dt, 0, 1); e.style.opacity = +(e.o * e.k).toFixed(3); e.style.transform = 'translate(' + e.x.toFixed(1) + 'px,' + e.y.toFixed(1) + 'px) translate(-50%,-100%)';
      });
    };
    H.zone = function (n) { var z = R.ZONE[n]; if (!z) return; $('#zone b').textContent = z[0]; $('#zone span').textContent = z[1]; E.wish.classList.remove('on'); again(E.zone, 'on'); late('zone', function () { E.zone.classList.remove('on'); }, 5500); };
    H.hint = function (id) { hintId = R.HINT[id] ? id : ''; if (hintId) rich(E.hint, R.HINT[id]); E.hint.classList.toggle('on', !!hintId); }; H.hinting = function () { return hintId; };
    H.say = function (t, sec) { E.say.textContent = t; E.say.classList.add('on'); late('say', function () { E.say.classList.remove('on'); }, (sec || 2.8) * 1000); };
    H.chain = function (k, n) { if (k === 1) { $('#chain b').textContent = n; if (n > 1) E.chain.classList.add('on'); again(E.chain, 'pop'); late('chain', function () { E.chain.classList.remove('on'); }, 2600); } else E.chain.classList.remove('on'); };
    // ひとこと：1 つずつ、順に
    H.chat = function (id) { var L = R.CHAT[id]; if (!L) return; if (!Array.isArray(L)) L = L[lead ? 'a' : 'k']; chatQ = L.slice(); clearTimeout(tm.chat); bit(); };
    function bit() { var q = chatQ.shift(); if (!q) { E.bit.classList.remove('on'); return; } E.bit.textContent = q[1]; E.bit.style.setProperty('--bc', q[0] === 'a' ? 'var(--a)' : 'var(--k)'); E.bit.classList.add('on'); late('chat', bit, 1250 + q[1].length * 95); }
    var froth = R.newFroth($('#froth')); H.fade = function (c, sec) { var e = E.fade, s = sec || 0.5; if (c === 'foam') { froth.up(s); return; } if (!c) froth.off(s); e.style.transition = 'opacity ' + s + 's'; e.style.opacity = c ? 1 : 0; };
    /** はじめからや、続きからのとき：前の回の表示を片づける */
    H.clear = function () { chatQ = []; ['chat', 'wish', 'zone', 'say', 'chain'].forEach(function (k) { clearTimeout(tm[k]); }); [E.bit, E.wish, E.zone, E.say, E.chain].forEach(function (e) { e.classList.remove('on'); }); H.hint(''); H.hush(); H.words(''); asking = null; E.ask.classList.remove('on'); was.ns0 = was.nf0 = undefined; was.ns = was.nf = null; };

    // ---------- 会話 ----------
    var NM = ['紅', '蒼'], CO = ['#ff5a86', '#58b8ff'];
    H.talk = function (id, o) { var L = R.TALK[id]; story = { id: id, L: L, i: -1, o: o || {}, n: 0, len: 0, t: 0 }; B.add('talk'); if (!L || !L.length) return finish(true); next(); }; H.telling = function () { return story; };
    function next() {
      var S = story, q; if (!S) return; if (S.i >= 0 && S.n < S.len) { S.n = S.len; paint(); return; } if (++S.i >= S.L.length) { finish(false); return; } q = S.L[S.i]; S.q = q; S.t = 0; S.lines = q.text.filter(Boolean); S.n = 0; S.len = S.lines.join('').length; var tx = $('#box .tx'), w = IDS.indexOf(q.who); tx.textContent = '';
      S.sp = S.lines.map(function (x) { var e = el('span'); e.appendChild(el('b')); var h = el('b'); h.style.visibility = 'hidden'; e.appendChild(h); all('b', e).forEach(function (n) { n.style.fontWeight = 'inherit'; }); tx.appendChild(e); return e; }); $('#box img').src = (R.FACES || {})[q.who + '_' + q.face] || ''; $('#box .nm').textContent = NM[w]; E.box.style.setProperty('--bc', CO[w]); if (S.i) snd('next'); if (S.o.line) S.o.line(q, S.i); paint();
    } H.next = next;
    function paint() { var S = story, n = S.n; S.sp.forEach(function (e, i) { var x = S.lines[i], k = cl(Math.floor(n), 0, x.length); e.firstChild.textContent = x.slice(0, k); e.lastChild.textContent = x.slice(k); n -= x.length; }); E.box.classList.toggle('typing', S.n < S.len); }
    function finish(skip) { var S = story; story = null; B.remove('talk'); if (S && S.o.end) S.o.end(skip); } H.hush = function () { story = null; B.remove('talk'); }; H.skip = function () { if (story) finish(true); };
    /** いま打ち出している字（口の形に使う）。止まっていれば '' */
    H.spoken = function (w) { var S = story; if (!S || !S.q || IDS.indexOf(S.q.who) !== w || S.n >= S.len) return ''; return S.lines.join('').charAt(Math.floor(S.n)); };
    H.tick = function (dt) { if (!story) { if (asking) asking.t += dt; return; } if (story.n < story.len) { story.n = Math.min(story.len, story.n + dt * 40); paint(); } story.t += dt; if (hook.auto && story.t > hook.auto) { story.n = story.len; next(); } };
    var dn = -1; addEventListener('pointerdown', function (e) { dn = story ? e.pointerId : -1; }, true); addEventListener('pointerup', function (e) { if (!story || dn !== e.pointerId || H.wall) return; dn = -1; var t = e.target; if (t && t.closest && t.closest('button,a,input,select,#box,.wall')) return; next(); });
    E.box.addEventListener('click', function () { next(); }); $('#skip').addEventListener('click', function () { this.blur(); finish(true); });

    // ---------- 箱を、どうするか（正しい答えは無い。だから、どちらも選ばれていない所から始める） ----------
    var AB = all('#ask button'); H.ask = function (done) { asking = { done: done, t: 0 }; AB.forEach(function (b) { b.classList.remove('psel'); b.blur(); }); cur = null; E.ask.classList.add('on'); };
    function chose(n) { if (!asking || asking.t < 0.45) return; var d = asking.done; asking = null; E.ask.classList.remove('on'); AB.forEach(function (b) { b.blur(); }); cur = null; snd('pick'); d(n); }
    AB.forEach(function (b, i) { b.addEventListener('click', function () { chose(i); }); });

    // ---------- 窓 ----------
    H.open = function (id) { H.wall = id; all('.wall').forEach(function (e) { e.classList.toggle('on', e.id === id); }); B.toggle('open', !!id); if (id) { $('#' + id).scrollTop = 0; pick($('#' + id + ' .pri'), true); } else pick(null); };
    function pick(e, soft) { if (cur) cur.classList.remove('psel'); cur = e || null; if (cur) { cur.focus({ preventScroll: true }); if (!soft || kind === 'pad') cur.classList.toggle('psel', kind === 'pad'); } else if (D.activeElement && D.activeElement !== D.body) D.activeElement.blur(); }
    /** 矢印・パッドの十字と、決定・もどる */
    H.ui = function (a) {
      if (story && !H.wall) { if (a === 'ok') next(); return; } var w = H.wall ? $('#' + H.wall) : asking ? E.ask : B.contains('title') ? B.contains('bad') ? $('#list') : B.contains('ready') ? $('#list') : null : null; if (!w) return; if (a === 'back') { act('back'); return; }
      var L = all('button,input,select', w).filter(function (e) { return e.offsetParent !== null; }), i = L.indexOf(D.activeElement); if (i < 0) i = L.indexOf(cur); var e = L[i], s = a === 'right' || a === 'down' ? 1 : -1; function send(n) { e.dispatchEvent(new Event(n, { bubbles: true })); }
      if (a === 'ok') { if (!e) return; if (e.tagName === 'SELECT') { e.selectedIndex = (e.selectedIndex + 1) % e.length; send('change'); } else e.click(); return; } if (!/^(up|down|left|right)$/.test(a)) return; if (e && e.type === 'range' && (a === 'left' || a === 'right')) { e.value = +e.value + 5 * s; send('input'); send('change'); return; } if (e && e.tagName === 'SELECT' && (a === 'left' || a === 'right')) { e.selectedIndex = (e.selectedIndex + s + e.length) % e.length; send('change'); return; }
      if (!L.length) return; i = i < 0 ? s > 0 ? asking && a === 'right' ? 1 : 0 : 0 : (i + s + L.length) % L.length; pick(L[i]); L[i].scrollIntoView({ block: 'nearest' }); snd('ui');
    };
    // 会話のあいだは、決定のキーで先へ。窓やはじめの画面では、矢印で選ぶ
    var ARROW = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }; addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return; var go = e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ', t = e.target, a = ARROW[e.code];
      if (story && !H.wall) { if (!go || e.repeat || D.activeElement && D.activeElement.id === 'skip') return; e.preventDefault(); e.stopImmediatePropagation(); next(); return; }
      if (a && (H.wall || asking || B.contains('title'))) { if (t && t.type === 'range' && (a === 'left' || a === 'right') || t && t.tagName === 'SELECT') return; e.preventDefault(); H.kind('key'); H.ui(a); } else if (asking && go && !(t && t.closest && t.closest('#ask'))) { e.preventDefault(); e.stopImmediatePropagation(); }
      else if (go && !e.repeat && (H.wall || B.contains('title')) && !(t && t.closest && t.closest('button,input,select'))) { e.preventDefault(); e.stopImmediatePropagation(); H.ui('ok'); }      // 海をさわって、ボタンから選びが外れていても、決定がきく
    }, true);

    // ---------- 画面のボタン ----------
    [['#s-res', 'resume'], ['#s-go', 'begin'], ['#s-wish', 'album'], ['#s-set', 'menu'], ['#s-map', 'map'], ['#b-menu', 'menu'], ['#m-go', 'back'], ['#m-wish', 'album'], ['#m-map', 'map'], ['#m-title', 'title'], ['#a-back', 'back'], ['#r-map', 'clear'], ['#r-title', 'home']].forEach(function (q) { $(q[0]).addEventListener('click', function () { act(q[1]); }); });
    ['#menu', '#album'].forEach(function (k) { $(k).addEventListener('pointerdown', function (e) { if (e.target === this) act('back'); }); });
    var CP = ['朝の草原', 'カメの背にのって', '溶岩の門', '溶岩の門', '溶岩の門', '沈んだ機亀', '大潮', '竜宮'];
    /** はじめの画面。q = { cp 続きの場所（無ければ −1）, rank いちばん良い評価, wishes ひろった数 } */
    H.title = function (q) { H.mode('title'); H.open(null); H.clear(); $('#s-res').hidden = q.cp < 0; $('#s-res small').textContent = CP[q.cp] || ''; $('#s-go').classList.toggle('go', q.cp < 0); var s = $('#s-go small'); s.textContent = ''; if (q.rank) { s.appendChild(el('b', '', q.rank)); s.appendChild(D.createTextNode(' 評価')); } else if (q.cp >= 0) s.textContent = 'はじめから'; $('#s-wish').hidden = !q.wishes; $('#s-wish small').textContent = q.wishes + ' / 24'; if (B.contains('ready')) pick(q.cp < 0 ? $('#s-go') : $('#s-res'), true); };
    function wishes(ul, mask, only) { ul.textContent = ''; R.WISH.forEach(function (t, i) { var on = mask >> i & 1; if (on) ul.appendChild(el('li', '', t)); else if (!only) ul.appendChild(el('li', 'no', 'まだ、海の中')); }); }
    H.album = function (mask) { var n = 0, i; for (i = 0; i < 24; i++) n += mask >> i & 1; $('#w-sub').textContent = n + ' / 24'; wishes($('#album .wishes'), mask); H.open('album'); };
    var TXT = { S: '息も、心も、ぴったり。\nふたりなら、どこまでも行ける。', A: 'ひとかき、ひとかき。\n海に、すっかりなじんだね。', B: '深い所まで、よく行けた。\n貝は、まだどこかで光っている。', C: '苦しくなっても、もどって来た。\nカメも、ほっとしている。', D: 'ゆっくりで、だいじょうぶ。\n海は、また待っている。' };
    /** r = Unity の result（rank points shells friends perfects chain saved seconds box s）, o = { emb, news 初めての評価か } */
    H.result = function (r, mask, o) {
      H.mode(''); H.clear(); $('.rank b').textContent = r.rank; var p = $('.rank p'); p.textContent = TXT[r.rank] || ''; p.style.whiteSpace = 'pre-line'; var tb = $('.tab tbody'); tb.textContent = '';
      [['ひろった貝', r.shells + ' / 24'], ['助けた生き物', r.friends + ' / 8'], ['息をそろえた交代', r.perfects + ' 回'], ['つづけてくぐった輪', r.chain + ' / 46'], ['息が切れた', r.saved + ' 回'], ['泳いだ時間', R.clock(r.seconds)], ['箱', r.box === 2 ? 'おいてきた' : 'あけた']].forEach(function (q) { var tr = el('tr'); tr.appendChild(el('td', '', q[0])); tr.appendChild(el('td', '', q[1])); tb.appendChild(tr); });
      wishes($('#result .wishes'), mask, true); $('#r-map').textContent = o && o.emb === false ? 'REBELL へ' : 'マップへもどる'; H.open('result'); snd('rank');
    };
    H.menu = function (title) { $('#mh').textContent = title ? '操作と設定' : 'ひと休み'; $('#m-go').textContent = title ? 'とじる' : 'つづける'; $('#m-map').hidden = $('#m-title').hidden = $('#m-wish').hidden = !!title; tab(kind); H.open('menu'); };

    // ---------- 操作の一覧・設定 ----------
    var OPS = [['泳ぐ（向いている方へ）', 'W A S D ／ 矢印', '左スティック', '左がわをなぞる'], ['見まわす', 'マウスで引く', '右スティック', '右がわをなぞる'], ['ひとかき（輪がとじたら、もう一度）', 'Space ／ 左クリック', 'A', '「かく」'], ['紅：岩へつっこんで、くだく', 'L ／ 右クリック', 'X', '「くだく」'], ['蒼：網をほどく・貝の声を聞く', 'L ／ 右クリック', 'X', '「ほどく」「貝の声」'], ['交代（カメのそばで）', 'Q ／ E', 'LB ／ RB', '「交代」か 左上の顔'], ['まっすぐ上へ・下へ', 'R ・ F', 'RT ・ LT', '「上へ」「下へ」'], ['近く・遠く', 'ホイール', '', '2 本の指でつまむ'], ['音を消す・出す', 'M', '', ''], ['ひと休み', 'Esc ／ P', 'Start', '「メニュー」']];
    function tab(k) { all('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === k ? 'true' : 'false'); }); var i = { key: 1, pad: 2, touch: 3 }[k], t = $('#ops'); t.textContent = ''; OPS.forEach(function (r) { if (!r[i]) return; var d = el('div'); d.appendChild(el('dt', '', r[0])); d.appendChild(el('dd', '', r[i])); t.appendChild(d); }); }
    all('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { tab(b.getAttribute('data-tab')); }); });
    H.kind = function (k) { if (kind === k && D.body.getAttribute('data-kind') === k) return; kind = k; D.body.setAttribute('data-kind', k); if (cur) cur.classList.toggle('psel', k === 'pad'); was.nk = null; keys(); if (hintId) rich(E.hint, R.HINT[hintId]); }; keys();
    function rng(id, k) { var e = $(id); e.value = Math.round(opt[k] * 100); e.addEventListener('input', function () { opt[k] = e.value / 100; hook.set(k); }); if (k === 'sfx') e.addEventListener('change', function () { snd('got'); }); } rng('#o-bgm', 'bgm'); rng('#o-sfx', 'sfx'); rng('#o-cam', 'cam');
    function chk(id, k, inv) { var e = $(id); e.checked = inv ? !opt[k] : opt[k]; e.addEventListener('change', function () { opt[k] = inv ? !e.checked : e.checked; hook.set(k); }); } chk('#o-mute', 'mute', true); chk('#o-flip', 'flip'); $('#o-q').value = opt.q; $('#o-q').addEventListener('change', function () { opt.q = this.value; hook.set('q'); });
    H.mark = function () { $('#o-mute').checked = !opt.mute; };
    var fb = $('#b-full'); if (!D.documentElement.requestFullscreen) fb.hidden = true; else fb.addEventListener('click', function () { if (D.fullscreenElement) D.exitFullscreen(); else D.documentElement.requestFullscreen().catch(function () { fb.textContent = '全画面にできませんでした'; }); });
    /** 3D の操作を止めるか */
    H.busy = function () { return !!(story || asking || H.wall || !B.contains('play')); };
    H.asking = function () { return !!asking; };
    return H;
  };
})(window);
