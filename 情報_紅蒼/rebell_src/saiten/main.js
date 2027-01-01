// 画面のまとめ役：読みこみ → 題（むずかしさ）→ 遊び（計器・手引き・せりふ）→ 納品（負け）／宿直日誌（成績）。遊びの決まりと台本は Unity の側（Rules）にある
(function (G) {
  'use strict';
  var T = G.SAITEN, D = document, B = D.body, cv = $('#view'), A = T.newSound(), J = T.ji, N, mode = 'yomu', kind = 'key', level = 1, sel = 0, padWait = 0, dan = 0, kara = 0;
  var hash = location.hash.slice(1).split(/[,-]/); T.keepPicture = hash.indexOf('keep') >= 0;
  function $(s, p) { return (p || D).querySelector(s); } function $$(s, p) { return [].slice.call((p || D).querySelectorAll(s)); }
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; } function hoji(k, d) { try { var q = JSON.parse(localStorage.getItem(k)); return q || d; } catch (_) { return d; } } function oboeru(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (_) { } }
  var NAN = ['やさしい', 'ふつう', 'むずかしい'], DAN = ['宿直', '問一　膝の裏', '問一　浅瀬の機兵', '問二　機関室', '問三　たてがみと頭', '問四　槍と右肩', '最終問題　兜の上', '夜明け'], ARA = 7;

  // ================= 本編（REBELL）とのやりとり =================
  //   第4章の地図から開かれた時（画面いっぱいの枠の中）だけ。ひとりで開いた時は、何も送らず、「地図へもどる」も出さない。受ける側は js/90_m_ze_saiten.js
  //   送る物 { type, event, rec, data }：'ready' 始められる、'result' 成績が決まった、'clear' 夜が明けて地図へ、'quit' 途中で地図へ、'mute'、'trouble' 表示が止まった。来る物は 'mute' だけ
  var TYPE = 'rebell-saiten', OYA = G.parent !== G, KEY = 'rebell_saiten1', rec = { ara: [], clear: 0 }, owari = null, kekkaT = 0; (function () { var q = hoji(KEY); if (q) rec = { ara: Array.isArray(q.ara) ? q.ara.filter(function (s) { return typeof s === 'string' && s.length < 12; }).slice(0, ARA) : [], clear: q.clear ? 1 : 0 }; })();
  function okuru(ev, x) { if (!OYA) return; var q = nokori(), m = { type: TYPE, event: ev, rec: { ara: rec.ara.length, clear: rec.clear, run: q ? q.d : 0 } }, k; for (k in x || {}) m[k] = x[k]; try { G.parent.postMessage(m, '*'); } catch (_) { } }
  /** これまでに見つけた荷の粗と、夜が明けたか。この機械に覚えて、地図の説明に出す */
  function kiroku(id, clear) { if (id && rec.ara.indexOf(id) < 0) rec.ara.push(id); if (clear) rec.clear = 1; oboeru(KEY, rec); }
  addEventListener('message', function (e) { var d = e.data; if (OYA && e.source === G.parent && d && d.type === TYPE && d.event === 'mute') A.mute(!!d.muted); });      // 本編のほうで M をおした（送り返さない）

  // ================= チョークの絵 =================
  var SHIRO = '#f6f3e8', AKA = '#d3202e';
  (function () { var c = D.createElement('canvas'), n = 220, g, i, r; c.width = c.height = n; g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'destination-out'; J.tane(5); r = 7; function R() { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; } for (i = 0; i < 5200; i++) { g.globalAlpha = .12 + .5 * R(); var s = .5 + R() * R() * 1.7; g.fillRect(R() * n, R() * n, s, s); } try { D.documentElement.style.setProperty('--kona', 'url(' + c.toDataURL() + ')'); } catch (_) { } })();
  // 余裕：「正」の画。へった画は、粉になって落ちる
  var yC = $('#yoyu canvas'), yG = yC.getContext('2d'), yKaku = [], yN = -1, yM = -1, yKona = [], yT = 0, y0 = null; J.oku('正', 34, 40, 112).forEach(function (L) { yKaku.push(L); }); J.oku('正', 164, 40, 112).forEach(function (L) { yKaku.push(L); });
  function yoyu(n, m) {
    if (n === yN && m === yM) return; if (m === yM && n < yN && n >= 0) { J.tane(n + 3); yKaku.slice(n, yN).forEach(function (L) { L.forEach(function (p) { for (var k = 0; k < 3; k++) yKona.push({ x: p[0] + (Math.random() - .5) * 9, y: p[1] + (Math.random() - .5) * 9, vx: (Math.random() - .5) * 46, vy: -20 + Math.random() * 40, r: .8 + Math.random() * 2.1, t: .7 + Math.random() * .7 }); }); }); } yN = n; yM = m;
    var c = D.createElement('canvas'); c.width = yC.width; c.height = yC.height; var g = c.getContext('2d'); J.tane(11); yKaku.slice(0, m).forEach(function (L, i) { J.chalk(g, L, 0, L.length, i < n ? 11.5 : 5, SHIRO, i < n ? 1 : .20); }); y0 = c; yE();
  }
  function yE() { yG.clearRect(0, 0, yC.width, yC.height); if (y0) { yG.shadowColor = 'rgba(4,9,24,.9)'; yG.shadowBlur = 9; yG.drawImage(y0, 0, 0); yG.shadowBlur = 0; } yG.fillStyle = SHIRO; yKona.forEach(function (q) { yG.globalAlpha = Math.min(1, q.t * 1.8) * .9; yG.fillRect(q.x, q.y, q.r, q.r); }); yG.globalAlpha = 1; }
  function yTick(dt) { if (!yKona.length) return; yKona.forEach(function (q) { q.t -= dt; q.vy += 260 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }); yKona = yKona.filter(function (q) { return q.t > 0; }); yE(); }
  // 握力：分度器
  var aC = $('#aku'), aG = aC.getContext('2d'), aW = -1;
  function bundoki(v, sg) {
    var k = Math.round(v * 90) + (sg ? 1000 : 0); if (k === aW) return; aW = k; var g = aG, X = 111, Y = 128, R = 100, i, a, col = v < .25 ? '#ff6a5e' : v < .5 ? '#ffd9a0' : SHIRO; g.clearRect(0, 0, 222, 174); g.lineCap = 'round'; g.shadowColor = 'rgba(4,9,24,.95)'; g.shadowBlur = 7;
    g.fillStyle = 'rgba(12,26,51,.46)'; g.beginPath(); g.arc(X, Y, R, Math.PI, 0); g.closePath(); g.fill(); g.fillStyle = v < .25 ? 'rgba(226,49,63,.42)' : 'rgba(246,243,232,.24)'; g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R - 4, Math.PI, Math.PI * (1 + v)); g.closePath(); g.fill(); g.strokeStyle = SHIRO; g.lineWidth = 3; g.beginPath(); g.arc(X, Y, R, Math.PI, 0); g.closePath(); g.stroke(); g.shadowBlur = 0; g.lineWidth = 2; for (i = 1; i < 18; i++) { a = Math.PI * (1 + i / 18); var q = i % 9 === 0 ? 26 : i % 3 === 0 ? 18 : 10; g.globalAlpha = .85; g.beginPath(); g.moveTo(X + Math.cos(a) * R, Y + Math.sin(a) * R); g.lineTo(X + Math.cos(a) * (R - q), Y + Math.sin(a) * (R - q)); g.stroke(); } g.globalAlpha = 1;
    a = Math.PI * (1 + v); g.strokeStyle = col; g.lineWidth = sg ? 7 : 5; g.shadowColor = 'rgba(4,9,24,.95)'; g.shadowBlur = 6; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * (R - 10), Y + Math.sin(a) * (R - 10)); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(X, Y, 7, 0, 7); g.fill(); g.font = '600 25px "UD Digi Kyokasho N-R","YuKyokasho","Klee One","HGP教科書体",serif'; g.textAlign = 'center'; g.fillStyle = v < .25 ? '#ffb1a8' : SHIRO; g.fillText('握力', X, Y + 34); g.shadowBlur = 0;
  }
  // 題：一画ずつ、チョークで書く
  var kakiT = null, dG = null;
  function daiji(ima) {
    var c = $('#na canvas'), q = Math.min(2, G.devicePixelRatio || 1), b = c.parentNode.getBoundingClientRect(); if (!b.width) return; c.width = Math.round(b.width * q); c.height = Math.round(b.height * q); var g = dG = c.getContext('2d'), s = c.height / 6.1, k = [], w = s * .082; J.tane(3); '真夜中の採点'.split('').forEach(function (ch, i) { J.oku(ch, (c.width - s * .92) / 2, s * (.03 + i * 1.012), s * .92, Math.max(1, s * .011)).forEach(function (L) { k.push(L); }); }); g.shadowColor = 'rgba(4,9,24,.55)'; g.shadowBlur = s * .05;
    if (ima) { k.forEach(function (L) { J.chalk(g, L, 0, L.length, w, SHIRO); J.chalk(g, L, 0, L.length, w * .55, '#fff', .8); }); kakiT = null; return; } kakiT = { k: k, i: 0, p: 0, w: w, ma: .5, hayasa: 1 };
  }
  function daijiTick(dt) { var q = kakiT; if (!q) return; if (q.ma > 0) { q.ma -= dt; return; } var L = q.k[q.i], n = Math.max(1, Math.round(dt * 1150)); if (!q.p) A.play('kaku'); J.chalk(dG, L, q.p, q.p + n, q.w, SHIRO); J.chalk(dG, L, q.p, q.p + n, q.w * .55, '#fff', .8); q.p += n; if (q.p >= L.length) { q.i++; q.p = 0; q.ma = .022; if (q.i >= q.k.length) kakiT = null; } }
  // 花丸：赤ペン
  function hanamaru(c, f) {
    var g = c.getContext('2d'), W = c.width, P = [], i, a, r, n = 520; g.clearRect(0, 0, W, W); for (i = 0; i <= n * .42; i++) { a = i / (n * .42) * Math.PI * 4.4 - 1.2; r = W * (.035 + .185 * i / (n * .42)); P.push([W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r * .96]); } var a0 = Math.PI * 4.4 - 1.2; for (i = 0; i <= n * .58; i++) { a = a0 + i / (n * .58) * Math.PI * 2.03; r = W * (.29 + .115 * Math.abs(Math.sin((a - a0) * 4))); P.push([W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r * .97]); } g.globalAlpha = .92; J.pen(g, P, 0, Math.round(P.length * f), W * .026, AKA); g.globalAlpha = 1;
  }
  // 判子「納品」（かすれた朱）
  (function () { var c = $('#raku canvas'), g = c.getContext('2d'), i; g.strokeStyle = AKA; g.lineWidth = 15; g.lineJoin = 'round'; g.strokeRect(16, 16, 428, 268); g.lineWidth = 4; g.strokeRect(35, 35, 390, 230); ['納', '品'].forEach(function (ch, i) { J.oku(ch, 46 + i * 190, 58, 182).forEach(function (L) { J.pen(g, L, 0, L.length, 21, AKA); }); }); g.globalCompositeOperation = 'destination-out'; for (i = 0; i < 2600; i++) { g.globalAlpha = Math.random() * .7; var s = 1 + Math.random() * Math.random() * 5; g.fillRect(Math.random() * 460, Math.random() * 300, s, s); } for (i = 0; i < 60; i++) { g.globalAlpha = .25 + Math.random() * .4; g.beginPath(); g.arc(Math.random() * 460, Math.random() * 300, 3 + Math.random() * 9, 0, 7); g.fill(); } })();
  // 読みこみ：三つの点を打ち、その三点を通る円を、一本の線でかく
  var yc = $('#yomi canvas'), ycG = yc.getContext('2d'), ycP = 0, ycL = [], ycT = 0, ycV = 0; (function () { for (var i = 0; i <= 420; i++) { var a = -1.9 + i / 420 * Math.PI * 2.02; ycL.push([180 + Math.cos(a) * (128 + 1.6 * Math.sin(a * 3)), 180 + Math.sin(a) * (128 + 1.4 * Math.cos(a * 2))]); } })();
  function P(v) { ycV = Math.max(ycV, v); } function yomiE() { var i, n; if (ycT < 3 && ycV > .02 + ycT * .05) { var a = [-1.9, .25, 2.3][ycT]; J.chalk(ycG, J.sen([180 + Math.cos(a) * 128 - 3, 180 + Math.sin(a) * 128 - 3, 180 + Math.cos(a) * 128 + 3, 180 + Math.sin(a) * 128 + 3], .5), 0, 20, 16, SHIRO); ycT++; } n = Math.round(cl((ycV - .16) / .82, 0, 1) * ycL.length); if (n > ycP) { i = Math.min(n, ycP + 5); J.chalk(ycG, ycL, ycP, i, 8, SHIRO); ycP = i; } }

  function cls(n) { ['yomu', 'dai', 'play', 'yasumi', 'raku', 'kekka'].forEach(function (c) { B.classList.toggle(c, c === n); }); mode = n; }
  function note(s, ms) { var e = $('#oto'); e.textContent = s; e.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(function () { e.classList.remove('on'); }, ms || 1300); }

  // ================= えらぶ =================
  function list() { return /^(dai|yasumi|raku|kekka)$/.test(mode) ? $$('#' + mode + ' .erabu button').filter(function (b) { return !b.hidden; }) : []; }
  function mark(i, quiet) { var L = list(); if (!L.length) return; sel = (i + L.length) % L.length; L.forEach(function (b, k) { b.classList.toggle('on', k === sel); }); if (!quiet) A.play('pick'); }
  function pick(a, rep) { if ((a === 'left' || a === 'right') && mode === 'dai' && !$('#toiE').hidden) { karaE(a === 'left' ? -1 : 1); return; } if (a === 'up' || a === 'left') mark(sel - 1); else if (a === 'down' || a === 'right') mark(sel + 1); else if (!rep) { var b = list()[sel]; if (b) choose(b); } }
  function choose(b) {
    A.start(); var v = b.getAttribute('data-v'); if ((mode === 'kekka' || mode === 'raku') && performance.now() < kekkaT) return; if (v === 'modoru') { A.play('back'); okuru('quit'); return; } if (v === 'chizu') { A.play('ok'); okuru('clear', { data: owari }); return; }
    if (mode === 'dai') { if (v === 'tsuzuki') { var q = nokori(); if (q) { start(q.l, q.d, { rec: q }); return; } } start(+v || 0, KARA[kara]); return; } if (v === 're') start(level, 0); else if (v === 'koko') start(level, dan, { keep: 1 }); else if (v === 'amaku') start(level, dan, { keep: 1, amaku: 1 }); else if (v === 'on') resume(); else if (v === 'dai') title(); else konomi(v);
  }
  $$('.erabu button').forEach(function (b) { b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; var i = list().indexOf(b); if (i >= 0 && i !== sel) mark(i); }); b.addEventListener('click', function () { var i = list().indexOf(b); if (i < 0) return; mark(i, true); choose(b); }); });
  // 一度夜が明けた後は、題で、はじめる問をえらべる
  var KARA = [0, 1, 3, 4, 5, 6], KNA = ['宿直', '一', '二', '三', '四', '終']; KNA.forEach(function (s, i) { var e = D.createElement('i'); e.textContent = s; e.addEventListener('click', function () { kara = i; karaE(0); }); $('#toiE').appendChild(e); }); function karaE(d) { kara = (kara + d + KARA.length) % KARA.length; $$('#toiE i').forEach(function (e, i) { e.classList.toggle('on', i === kara); }); if (d) A.play('pick'); }

  // 好み：この機械に覚えておく。画面のゆれは、はじめは「なし」（酔いにくい）
  var KM = { spd: 2, flip: false, auto: true, yure: 0, hoso: 0, vol: 3, pad: true }, SPD = [.45, .7, 1, 1.4, 1.9]; (function () { var k = hoji('saiten_konomi'); if (!k) return; if (k.spd >= 0 && k.spd < 5) KM.spd = k.spd | 0; KM.flip = !!k.flip; KM.auto = k.auto !== false; if (k.yure >= 0 && k.yure < 3) KM.yure = k.yure | 0; if (k.hoso >= 0 && k.hoso < 4) KM.hoso = k.hoso | 0; if (k.vol >= 0 && k.vol < 5) KM.vol = k.vol | 0; KM.pad = k.pad !== false; })();
  function konomi(v) { if (v === 'spd') KM.spd = (KM.spd + 1) % 5; else if (v === 'flip') KM.flip = !KM.flip; else if (v === 'eye') KM.auto = !KM.auto; else if (v === 'yure') KM.yure = (KM.yure + 1) % 3; else if (v === 'hoso') KM.hoso = (KM.hoso + 1) % 4; else if (v === 'vol') KM.vol = (KM.vol + 1) % 5; else if (v === 'pad') KM.pad = !KM.pad; else return; kakeru(); oboeru('saiten_konomi', KM); A.play('ok'); }
  function kakeru() { function em(v, s) { $('#yasumi [data-v="' + v + '"] em').textContent = s; } N.speed = SPD[KM.spd]; N.flip = KM.flip; N.padOff = !KM.pad; A.vol([.18, .4, .7, 1, 1.25][KM.vol]); em('spd', ['とても遅い', '遅い', 'ふつう', '速い', 'とても速い'][KM.spd]); em('flip', KM.flip ? '逆' : 'ふつう'); em('eye', KM.auto ? 'ゆっくり回る' : '回らない'); em('yure', ['なし', '少し', 'あり'][KM.yure]); em('hoso', ['自動', '細かい', 'ふつう', '軽い'][KM.hoso]); em('vol', ['とても小さい', '小さい', 'ふつう', '大きい', 'とても大きい'][KM.vol]); em('pad', KM.pad ? 'つかう' : 'つかわない'); T.tell({ k: 'eye', auto: KM.auto ? 1 : 0, yure: [0, .5, 1][KM.yure] }); T.tell({ k: 'quality', v: KM.hoso }); }

  // ================= つづき・はじめ・休み =================
  // つづき：始めた問と、成績の数だけを、この機械に覚えておく（本編のセーブには、さわらない）
  var araI = [], nagasa = 0, nagasaD = -1, han = 0; /* han = 途中の問から始めた（成績は「優」まで） */ function nokori() { var q = hoji('saiten_tsuzuki'); return q && q.d > 0 && q.d < 8 && q.l >= 0 && q.l < 3 ? q : null; }
  function nokosu(d) { if (d <= 0) { oboeru('saiten_tsuzuki', null); return; } var h = T.last; oboeru('saiten_tsuzuki', { l: level, d: d, t: h ? Math.round(h[39]) : 0, o: h ? h[40] | 0 : 0, r: h ? h[41] | 0 : 0, u: h ? h[42] | 0 : 0, a: araI.join(','), h: han }); }
  function title() { T.tell({ k: 'title' }); keshi(); cls('dai'); var q = nokori(), b = $('#tuzu'); b.hidden = !q; if (q) b.querySelector('small').textContent = DAN[q.d] + '（' + NAN[q.l] + '）'; $('#toiE').hidden = !rec.clear; kara = 0; karaE(0); mark(q ? 0 : list().indexOf($('#dai [data-v="' + level + '"]')), true); A.music('dai'); A.pause(false); N.free(); daiji(false); }
  function start(v, at, o) {
    o = o || {}; level = v; dan = at; jobs = []; keshi(); if (!o.keep) { nagasa = 0; nagasaD = -1; han = o.rec ? (o.rec.h ? 1 : 0) : at > 0 ? 1 : 0; araI = o.rec && o.rec.a ? o.rec.a.split(',').filter(Boolean) : []; } var m = { k: 'start', level: v, dan: at }; if (o.keep) m.keep = 1; if (o.amaku) m.amaku = 1; if (o.rec) m.rec = { t: o.rec.t || 0, o: o.rec.o || 0, r: o.rec.r || 0, u: o.rec.u || 0, a: o.rec.a || '' }; T.tell(m); T.tell({ k: 'pause', on: 0 }); cls('play'); N.clear(); N.grab(); A.pause(false); A.play('go'); kyoku(at); yN = yM = -1;
  }
  /** せりふ・手引き・幕を、みな消す */
  function keshi() { ['bamen'].forEach(function (c) { B.classList.remove(c); }); $('#koto').classList.remove('on'); $('#tip').classList.remove('on'); $('#aka').classList.remove('on'); $('#bana').classList.remove('go'); $('#toi').className = 'hud kona'; $('#kuro').classList.remove('on'); $('#shiro').classList.remove('on'); $('#tobasu').classList.remove('on'); tip = null; tobasuT = 0; bamen = false; owatta = 0; H = {}; }
  function pause() { if (mode !== 'play' || owatta) return; cls('yasumi'); $('#yasumi [data-v="pad"]').hidden = !N.pad && KM.pad; T.tell({ k: 'pause', on: 1 }); N.free(); mark(0, true); A.play('back'); A.shizuka(true); }
  function resume() { cls('play'); T.tell({ k: 'pause', on: 0 }); N.clear(); N.grab(); A.play('ok'); A.shizuka(false); }
  function kyoku(d) { A.music(['shigyo', 'toi1', 'toi1', 'kikan', 'toi3', 'toi4', 'saigo', 'kohyo'][d] || 'dai'); }

  // ================= 手引き：小さな黒板 =================
  var KEYS = { key: { N: '<kbd>右クリック</kbd>', T: '<kbd>左クリック</kbd>', J: '<kbd>Space</kbd>', G: '<kbd>Shift</kbd>', U: '<kbd>F</kbd>', E: '<kbd>Q</kbd>', W: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>', M: 'マウス' }, pad: { N: '<kbd>RT</kbd>', T: '<kbd>X</kbd>', J: '<kbd>A</kbd>', G: '<kbd>B</kbd>', U: '<kbd>LB</kbd>', E: '<kbd>Y</kbd>', W: '左スティック', M: '右スティック' }, touch: { N: '<kbd>投</kbd>', T: '<kbd>突</kbd>', J: '<kbd>跳</kbd>', G: '<kbd>握</kbd>', U: '<kbd>受</kbd>', E: '<kbd>目</kbd>', W: '左の輪', M: '右側をなぞる指' } };
  var HINT = {
    aruku: function () { return '{W}で歩き、{M}で見まわす。<br>巨人の足もとまで、行ってみよう。'; }, me: function () { return '{E}を押している間、行き先のほうを向く。'; }, noboru: function () { return '<em>紅い繊維と鎖は、つかめる。</em>前へ押せば、上へ登る。<br>{J}で、上へ跳ぶ。分度器が空になる前に、立てる所へ。'; },
    nage: function () { return '白い輪が出たら、{N}でチョークを投げる。<br>急所のまわりの鋲に、一本ずつ。'; }, nage3: function () { return dan === 4 ? '本物の鋲は、中心から<em>同じ長さ</em>。<br>ちがう鋲に当てると、円は描けない。' : 'のこりの鋲にも、一本ずつ。<br>三点がそろうと、<em>円</em>になる。'; }, tsuku: function () { return dan === 2 ? '機兵には、近づいて{T}。<br>コンパスで突く。' : dan === 3 ? '昇り台で、軸の高さまで。<br>紅い円のそばで、{T}で突く。' : '円がひらいている間に、近づいて{T}。<br>中心を、コンパスで突く。'; },
    uke: function () { return '{U}を押している間、三角定規で受ける。<br>球は、<em>来た方へ</em>返っていく。'; }, nigi: function () { return 'ゆれる時は、つかまったまま、{G}を押しつづける。<br>頭の上なら、鎖のそばで{G}。'; }, kawasu: function () { return dan === 1 ? '影が濃くなったら、外へ。<br>まにあわない時は、{G}で、かわす。' : dan === 5 ? '紅い輪が出たら、外へ。<br>{G}で、かわす。' : '手が来たら、{G}で、かわす。<br>鎖にしがみついても、やりすごせる。'; },
    sen: function () { return '金の輪に、{N}で一本ずつ。二点をむすぶと、線になる。<br>線の下で{J}。のって、滑っていける。'; }, hansha: function () { return '{U}で定規を構えると、熱い線が<em>直角に</em>曲がる。<br>左右へ歩いて、壁の錠に当てよう。'; }
  }, tip = null, tipT = 0;
  function moji(s) { var K = KEYS[kind]; return s.replace(/\{(\w)\}/g, function (_, k) { return K[k]; }); }
  function tipOn(id) { if (!HINT[id]) { tip = null; $('#tip').classList.remove('on'); return; } tip = id; tipT = 0; var e = $('#tip'); e.innerHTML = moji(HINT[id]()); e.classList.add('on'); A.play('kaku'); yokeru(true); }
  // 長いせりふが、左下の手引きに重なる時だけ、手引きが上へよける（消えるまで、そのまま）。offset〜 は translate の前の場所
  var age = 0; function yokeru(hajime) {
    var e = $('#tip'), k = $('#koto'), n = 0, ue = k.offsetTop, sita = e.offsetTop + e.offsetHeight;
    if (tip && !bamen && k.classList.contains('on') && sita > ue - 8 && e.offsetTop < ue + k.offsetHeight && e.offsetLeft + e.offsetWidth + 16 > k.offsetLeft - k.offsetWidth / 2) n = sita - ue + 10;
    if (hajime || n > age) { age = n; e.style.setProperty('--age', Math.round(n) + 'px'); }
  }
  var WHY = { fumi: '踏まれました。足もとの影が濃くなったら、影の外へ。', harai: '左手に払われました。手が上がったら、かわすか、鎖にしがみつきます。', yari: '槍に当たりました。紅い輪の外へ、よけてください。', ochi: '海へ落ちました。落ちている間に、チョークで線を一本打てば、戻れます。', tama: '機兵の球に当たりました。定規を構えれば、来た方へ返せます。', naguru: '機兵に打たれました。定規を構えるか、先に突いてください。', senko: '熱い線に触れました。定規を構えれば、直角に曲げられます。', jouki: '蒸気に吹かれました。吹き出す前の、音と白い息を見てください。' };

  // ================= せりふ =================
  var kotoN = 0, nanori = 0, KNO = ['巨大騎兵', '防波堤（自称）', '防波堤'], NAMAE = { h: '？？？', s: '機兵', f: '帝国の船', n: '' };      // 巨人の札は、本人が名乗ると「（自称）」が付き、受け取ってもらうと取れる
  function koto(w, t, s) { var e = $('#koto'); e.className = w + ' on'; e.firstChild.textContent = w === 'k' ? KNO[nanori] : NAMAE[w] || ''; e.lastChild.textContent = t; if (w !== 'h' && w !== 'n') A.hanasu(w, t); yokeru(); var n = ++kotoN; later(s + .35, function () { if (n === kotoN) e.classList.remove('on'); }); }
  // 場面を飛ばす：二度おす
  var tobasuT = 0, bamen = false; function tobasu() { if (mode !== 'play' || !T.last || !T.last[47]) return; var e = $('#tobasu'); if (tobasuT > 0) { tobasuT = 0; e.classList.remove('on'); $('#koto').classList.remove('on'); T.tell({ k: 'skip' }); A.play('ok'); return; } tobasuT = 2.8; e.innerHTML = 'もう一度' + moji('{J}') + 'で、場面を飛ばす'; e.classList.add('on'); }

  // ================= Unity から =================
  T.on = function (s) {
    var L; try { L = JSON.parse(s); } catch (e) { console.error('on', s); return; } L.forEach(function (e) {
      if (Array.isArray(e)) { if (e[0] === 'ready') { ready(); return; } if (e[0] === 'state') { T.state = e; return; } if (T.log) T.log.push(e); try { A.ev(e[0], e[1], e[2], e[3], e[4]); if (KITA[e[0]]) KITA[e[0]](e); } catch (x) { console.error(e[0], x); } return; }
      if (T.log) T.log.push(e); if (mode === 'yomu' || mode === 'dai') return; try { if (DAYORI[e.k]) DAYORI[e.k](e); } catch (x) { console.error(e.k, x); }      // ここから誤りをもどすと、Unity ごと止まる
    });
  };
  var KITA = { s_itai: function () { itaT = 1; }, s_kime: function () { $('#tip').classList.remove('on'); } }, itaT = 0, owatta = 0;
  /** 台本の便りごとの、画面の動き */
  var DAYORI = {
    iu: function (e) { koto(e.w, e.t, e.s); }, na: function (e) { nanori = e.v | 0; }, basho: function (e) { var b = $('#bana'); b.firstChild.textContent = e.t; b.lastChild.textContent = e.s; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); },
    dan: function (e) { if (e.n < 0) return; if (e.n !== dan || nagasaD !== e.n) { if (nagasaD !== e.n) { nagasa = 0; nagasaD = e.n; } } dan = e.n; if (dan > 0) nokosu(dan); kyoku(dan); yoyu(e.y, e.m); if (dan !== 1 && dan !== 3 && dan !== 4 && dan !== 5 && dan !== 6) $('#toi').className = 'hud kona'; $('#aka').classList.remove('on'); },
    toi: function (e) { var q = $('#toi'); q.firstChild.textContent = e.n === 5 ? '最終問題' : '問' + '〇一二三四'[e.n]; q.lastChild.textContent = e.t; q.className = 'hud kona'; void q.offsetWidth; q.className = 'hud kona on dai'; A.play('toi'); var n = ++toiN; later(4.2, function () { if (n === toiN) q.className = 'hud kona on'; }); },
    hint: function (e) { tipOn(e.id); }, bamen: function (e) { bamen = !!e.on || dan === 7; B.classList.toggle('bamen', bamen); if (bamen) { $('#tip').classList.remove('on'); tip = null; } else { $('#tobasu').classList.remove('on'); tobasuT = 0; if (e.tobi) $('#koto').classList.remove('on'); } }, maku: function (e) { $('#kuro').classList.toggle('on', e.on === 1); $('#shiro').classList.toggle('on', e.on === 2); },
    heru: function (e) { yoyu(e.n, yM); wake = e.w; }, make: function (e) { owatta = 1; wake = e.w; A.music('none'); $('#tip').classList.remove('on'); later(.95, rakudai); }, ochita: function () { $('#kuro').classList.add('on'); later(1.5, function () { $('#kuro').classList.remove('on'); }); }, modotta: function () { $('#kuro').classList.remove('on'); },
    ara: function (e) { if (araI.indexOf(e.id) < 0) araI.push(e.id); kiroku(e.id); var q = $('#aka'); q.children[1].textContent = '荷の粗　' + e.n + ' / ' + ARA; q.lastChild.textContent = e.n >= ARA ? '全部、ひかえました' : '設計者へ：直さなくて、よろしい'; q.classList.remove('on'); void q.offsetWidth; q.classList.add('on'); var n = ++araN; later(4.6, function () { if (n === araN) q.classList.remove('on'); }); if (dan > 0) nokosu(dan); },
    owari: function (e) { owatta = 2; nokosu(0); kiroku(null, true); owari = { time: e.t, fall: e.o, ret: e.r, hurt: e.u, ara: e.a, lv: e.d, half: han }; okuru('result', { data: owari }); later(2.6, seiseki); }
  }, toiN = 0, araN = 0, wake = 'ochi';
  function rakudai() { nagasa++; cls('raku'); T.tell({ k: 'pause', on: 1 }); $('#raku .w').textContent = WHY[wake] || ''; $('#raku [data-v="amaku"]').hidden = !(nagasa >= 3 && level > 0); kekkaT = performance.now() + 700; mark(0, true); N.free(); A.play('hanko'); A.music('rakudai'); later2(.9, function () { A.hanasu('k', 'ノウヒン、カンリョウ、デスカ？'); }); }
  var KAN = '〇一二三四五六七'; function kanji(t) { return Math.floor(t / 60) + '分' + ('0' + Math.floor(t % 60)).slice(-2) + '秒'; }
  function seiseki() {
    var r = owari, m = r.fall + r.hurt, all = r.ara >= ARA; cls('kekka'); kekkaT = performance.now() + 900; $('#kekka [data-v="chizu"]').hidden = !OYA; $('#kami .lv').textContent = NAN[r.lv];
    $('#kami table').innerHTML = [['届いた荷', '「防波堤」　一つ'], ['兵器として', '零点', 1], ['かかった時間', r.half ? '途中の問から' : kanji(r.time)], ['海へ落ちた・打たれた', r.fall + ' 回・' + r.hurt + ' 回'], ['直角に返した球', r.ret + ' 個'], ['荷の粗', r.ara + ' / ' + ARA], ['宿直の仕事ぶり', m === 0 && !r.half ? '秀' : m <= 3 ? '優' : m <= 9 ? '良' : '可', 1], ['異状', 'なし']].map(function (q) { return '<tr' + (q[2] ? ' class="aka"' : '') + '><td>' + q[0] + '</td><td>' + q[1] + '</td></tr>'; }).join('');
    $('#kami .hito').lastChild.textContent = r.half && m === 0 ? '途中からでも、よく見張れたね。つぎは、はじめから通しで。' : all && m === 0 ? '言うことなし。……よく、頑張ったね。' : all ? '粗は、全部ひかえてあるよ。つぎは、一度も落ちずに。' : m === 0 ? '一度も落ちなかったね。粗は、あと' + KAN[ARA - r.ara] + 'つ残っているよ。' : '粗が、あと' + KAN[ARA - r.ara] + 'つ残っているよ。荷は、裏まで見ること。'; hanaT = 0; hanamaru($('#kami canvas'), 0); mark(0, true); N.free(); A.play('kami');
  } var hanaT = -1;

  // ---- 計器：1 コマごと ----
  var jobs = [], jobs2 = []; function later(t, f) { jobs.push([t, f]); } function later2(t, f) { jobs2.push([t, f]); } function susumu(L, dt) { var a = []; L.forEach(function (j) { j[0] -= dt; }); L.forEach(function (j) { if (j[0] <= 0) a.push(j[1]); }); a.forEach(function (f) { f(); }); }
  var H = {}, E = {}; ['aku', 'saki', 'nerai', 'tsuki', 'sukui', 'modori', 'ten', 'ita', 'osoi', 'tsuE', 'suE', 'bT', 'bN'].forEach(function (i) { E[i] = $('#' + i); }); var honE = $$('#hon i'), sakiB = $('#saki b'), sakiU = $('#saki u'), tsuP = $('#tsuki p'), suP = $('#sukui p');
  function set(k, v, f) { if (H[k] !== v) { H[k] = v; f(v); } } function oku(e, x, y) { var s = 'translate(' + (x * innerWidth).toFixed(1) + 'px,' + (y * innerHeight).toFixed(1) + 'px)'; if (e._t !== s) { e._t = s; e.style.transform = s; } } function miseru(id, on) { set('v' + id, on, function () { E[id].style.opacity = on ? '' : '0'; }); }
  T.hud = function (h) {
    T.last = T.last || new Float32Array(56); T.last.set(h.subarray ? h.subarray(0, 56) : h); if (mode !== 'play') return; var i; if (h[2] >= 0) yoyu(h[2] | 0, h[3] | 0); for (i = 0; i < 3; i++) if (H['h' + i] !== h[9 + i]) { H['h' + i] = h[9 + i]; honE[i].className = 's' + h[9 + i]; }
    // 握力
    var tb = h[5] > 0, ao = tb || h[4] < .985; set('aku', ao, function (v) { E.aku.classList.toggle('on', v); }); if (ao) { bundoki(h[4], h[48] > 0); oku(E.aku, cl(h[6], .04, .86), cl(h[7], .16, .94)); }
    // 行き先
    var sk = h[21] > 0 && h[25] > 5.5 && !(h[31] > 0); miseru('saki', sk); if (sk) { var x = h[22], y = h[23], so = h[24] > 0 || x < .05 || x > .95 || y < .10 || y > .88; if (so) { var dx = x - .5, dy = y - .5, k = Math.max(Math.abs(dx) / .44, Math.abs(dy) / .37, .001); if (k > 1 || h[24] > 0) { dx /= k; dy /= k; } x = .5 + dx; y = .5 + dy; var an = Math.atan2(dy * innerHeight, dx * innerWidth).toFixed(2); set('sa', an, function (v) { sakiU.style.transform = 'rotate(' + v + 'rad)'; }); } if (kind === 'touch' && so && y > .42) x = cl(x, innerWidth > innerHeight ? .2 : .1, innerWidth > innerHeight ? .7 : .6); set('so', so, function (v) { E.saki.classList.toggle('soto', v); }); oku(E.saki, x, y); set('km', Math.round(h[25]), function (v) { sakiB.textContent = v + ' m'; }); }
    // ねらい、急所、助け
    var ne = h[12] > 0 && h[19] !== 1; miseru('nerai', ne); if (ne) { oku(E.nerai, h[13], h[14]); set('nk', h[16], function (v) { E.nerai.className = 'hud k' + v; }); } var ts = h[31] > 0 && !(h[46] > 0); miseru('tsuki', ts); set('go', ts && h[31] === 2, function (v) { E.tsuki.classList.toggle('ima', v); E.bT.classList.toggle('go', v); if (v) tsuP.innerHTML = moji('{T}') + '突く'; }); if (ts) { oku(E.tsuki, cl(h[33], .06, .94), cl(h[34], .1, .84)); set('tn', Math.round(cl(h[32], 0, 1) * 100), function (v) { E.tsuE.setAttribute('stroke-dasharray', v + ' 100'); }); }
    var su = h[19] === 1; miseru('sukui', su); set('su', h[19], function (v) { E.bN.classList.toggle('go', v > 0); if (v === 1) { suP.innerHTML = moji('{N}') + '線を、一本'; A.play('sukui'); } E.modori.innerHTML = v === 2 ? moji('{N}') + '線で、さっきの所へ戻る' : ''; }); if (su) { oku(E.sukui, cl(h[6], .1, .9), cl(h[7], .2, .72)); E.suE.setAttribute('r', (24 + 26 * cl(1 - h[20] / 1.7, 0, 1)).toFixed(1)); }
    set('os', Math.round(cl(1 - h[38], 0, 1) * 12) / 12, function (v) { E.osoi.style.opacity = v; }); set('bm', h[17] > 0 || dan === 7, function (v) { if (v !== bamen) { bamen = v; B.classList.toggle('bamen', v); } });
  };
  T.poll = function (b, dt) { damari = 0; if (N) N.fill(b, dt); else b.fill(0); if (bamen && mode === 'play' && (b[5] & 3)) tobasu(); };
  ['hud', 'poll'].forEach(function (k) { var f = T[k], n = 0; T[k] = function (x, y, z) { try { return f(x, y, z); } catch (e) { if (!n++) console.error(k, e); return null; } }; });      // Unity から呼ばれる所。誤りをもどすと、遊びごと止まる

  // ================= 時間 =================
  function tick(dt) {
    var h = T.last; A.tick(dt, { mode: mode, dan: dan, bamen: bamen, naka: h ? h[28] : 0, aku: h ? h[4] : 1, noboru: h ? h[5] : 0, y: h ? h[26] : 0, tatakai: h ? h[44] : 0, yure: h ? h[45] : 0, hayasa: h ? h[51] : 0, j: h ? h[27] : 0, ro: h ? h[52] : 0, kyo: h ? h[54] : 100, ake: h ? h[29] : 0, osoi: h ? h[38] : 1, aki: h ? h[31] : 0 });
    itaT = Math.max(0, itaT - dt * 1.9); set('it', mode === 'play' ? Math.round(itaT * 18) / 20 : 0, function (v) { E.ita.style.opacity = v; }); yTick(dt); if (mode === 'yomu' || !T.ready) yomiE(); if (mode === 'dai') daijiTick(dt);
    if (mode === 'play') { if (tip) { tipT += dt; if (tipT > 9.5) { tip = null; $('#tip').classList.remove('on'); } } if (tobasuT > 0) { tobasuT -= dt; if (tobasuT <= 0) $('#tobasu').classList.remove('on'); } var L = jobs; susumu(L, dt); jobs = jobs.filter(function (j) { return j[0] > 0; }); } susumu(jobs2, dt); jobs2 = jobs2.filter(function (j) { return j[0] > 0; }); if (mode === 'kekka' && hanaT >= 0 && hanaT < 1) { hanaT = Math.min(1, hanaT + dt / 1.7); if (hanaT > .25) hanamaru($('#kami canvas'), (hanaT - .25) / .75); }
    if (mode !== 'play' && N && mode !== 'yomu') { N.menuPad(dt); padWait -= dt; if (N.pd && padWait <= 0) { pick(N.pd); padWait = .22; } if (!N.pd) padWait = 0; if (N.pb[0]) pick('ok'); if (N.pb[9] && mode === 'yasumi') resume(); }
  }
  var last = 0; T.tick = tick; function loop(t) { requestAnimationFrame(loop); if (T.hold) return; var dt = Math.min(.1, (t - last) / 1000 || 0); last = t; tick(dt); miharu(dt); if (HAKARU) hakaru(dt); }
  // 万一、遊びの側（Unity）が止まったら、もどり方を出す。Unity は 1 コマごとに T.poll を呼ぶので、画面が動いているのに声がしない時間で分かる
  var damari = 0, tomari = false; function miharu(dt) { if (!T.ready || D.hidden) return; damari += dt; if (!tomari && damari > (T.ayamari ? 1.5 : 8)) { tomari = true; tomatta(); } else if (tomari && damari < .2) { tomari = false; $('#komatta').hidden = true; A.pause(false); okuru('ready'); } }
  // #hakaru：速さを測る。自動の遊び役が始まりから夜明けまで通し、段ごとの速さを題（title）へ書く
  var HAKARU = hash.indexOf('hakaru') >= 0, hk = { t: 0, a: [], r: {}, d: -2 };
  function hakaru(dt) {
    if (!T.ready || hk.r.owari) return; hk.t += dt; hk.a.push(dt * 1000); var d = mode === 'dai' ? -1 : mode === 'play' ? dan : 9; if (d === hk.d && hk.t < 400) return; if (hk.a.length > 30 && hk.d > -2) { var a = hk.a.slice(8).sort(function (x, y) { return x - y; }), m = a.reduce(function (x, y) { return x + y; }, 0) / a.length; hk.r[hk.d < 0 ? 'dai' : 'd' + hk.d] = [+(1000 / m).toFixed(1), +a[Math.floor(a.length * .95)].toFixed(1), +a[Math.floor(a.length * .99)].toFixed(1), +a[a.length - 1].toFixed(0), a.length, T.last ? +T.last[37].toFixed(2) : 0]; } hk.a = []; hk.d = d;
    if (d === 9 || hk.t >= 400) { hk.r.hako = [cv.width, cv.height, innerWidth, innerHeight, G.devicePixelRatio]; hk.r.yomi = Math.round(T.readyAt || 0); hk.r.mode = mode; hk.r.byou = Math.round(hk.t); try { var g = D.createElement('canvas').getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'); hk.r.gpu = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { } hk.r.owari = 1; } D.title = 'HAKARU ' + JSON.stringify(hk.r);
  }

  function size() { var q = Math.min(G.devicePixelRatio || 1, 2), w = innerWidth * q, h = innerHeight * q, k = Math.min(1, Math.sqrt(3.3e6 / (w * h))); w = Math.round(w * k); h = Math.round(h * k); T.tell({ k: 'size', w: w, h: h }); if (N) N.home(); if (mode === 'dai') daiji(true); }
  addEventListener('resize', function () { clearTimeout(size.t); size.t = setTimeout(size, 120); });
  // 画面の書きかえが、1 秒に何回か。読みこみの間の、短い方の間かくで数える。リモート接続や携帯の低電力では 30 回ほどで、絵を粗くしても速くならないので、先に遊びの側へ伝える
  var kan = [], kanMae = 0; function kakikae() { var a = kan.slice().sort(function (x, y) { return x - y; }); return a.length < 40 ? 0 : +(1000 / Math.max(1, a[Math.floor(a.length * .1)])).toFixed(1); }
  // 下稽古：計器・黒板・判子・宿直日誌を、読みこみの幕の裏で一度ずつ描かせる（page.html の .geiko）。初めて出る時に塗りを組む重い仕事（Chrome と Edge）を、遊びの前に済ませる
  //   塗りは、となりに何が描かれるかでも変わる。だから、みないちどに出しても足りない。遊びと同じ順に出して、絵が静かになったら次へ
  //   ちょうどこの時、遊びの側も塗りを組んでいて、はじめの一こまが 6 秒ちかく来ないことがある。時計で打ち切ると、始まったとたんに終わって、稽古をしていないのと同じになる（Windows の Edge で、そうなっていた）。だから、こまの数で進める。30 秒は、裏に回されて、こまが来ない時の備え
  var KEIKO = [['#toi b', '問一'], ['#toi span', '三点を通る円の、中心を'], ['#saki b', '30 m'], ['#tsuki p', '{T}突く'], ['#sukui p', '{N}線を、一本'], ['#modori', '{N}線で、さっきの所へ戻る'], ['#tip', '<em>紅い繊維と鎖は、つかめる。</em><br>{J}で、上へ跳ぶ。'], ['#bana b', '与論島　西の浜'], ['#bana span', '大潮の夜'], ['#aka span', '荷の粗'], ['#aka small', '1 / 7'], ['#koto b', '？？？'], ['#koto span', '……'], ['#tobasu', '{J}で、飛ばす'], ['#raku .w', '影の外へ。']];
  function geiko(f) {
    if (!/Chrome\//.test(navigator.userAgent)) { setTimeout(f, 500); return; } var mae = {}, t1 = performance.now(), tD = t1, n = 0, ba = 0, sunda = false; ['toi', 'tip', 'aku', 'tsuki', 'saki', 'nerai', 'bana', 'aka', 'koto', 'tobasu'].forEach(function (k) { mae[k] = $('#' + k).className; });
    function kiru(o) { for (var k in o) $('#' + k).className = o[k]; } function miero(a, v) { a.forEach(function (k) { E[k].style.opacity = v; }); }
    var JUN = [function () { KEIKO.forEach(function (q) { $(q[0]).innerHTML = moji(q[1]); }); oku(E.saki, .5, .4); oku(E.nerai, .6, .4); oku(E.tsuki, .4, .5); oku(E.sukui, .5, .6); oku(E.aku, .7, .5); yoyu(5, 5); bundoki(.7, false); miero(['saki', 'nerai', 'tsuki', 'sukui', 'modori'], '0'); B.classList.add('geiko', 'play', 'bamen'); kiru({ bana: 'hud go', koto: 'h on' }); },
      function () { B.classList.remove('bamen'); miero(['saki'], ''); kiru({ toi: 'hud kona on dai', tip: 'hud on' }); }, function () { kiru({ koto: 'h' }); }, function () { kiru({ toi: 'hud kona on', koto: 'f on' }); }, function () { kiru({ koto: 'h on', saki: 'hud soto' }); oku(E.saki, .05, .4); },
      function () { miero(['nerai', 'tsuki', 'sukui', 'modori'], ''); kiru({ aku: 'hud on', tsuki: 'hud ima', nerai: 'hud k2', aka: 'hud on', koto: 'k on', tobasu: 'on' }); }, function () { hanamaru($('#kami canvas'), .6); B.classList.add('geiko2'); }];
    function shimai() { if (sunda) return; sunda = true; B.classList.add('geikoE'); B.classList.remove('geiko', 'geiko2', 'play', 'bamen'); miero(['saki', 'nerai', 'tsuki', 'sukui', 'modori'], ''); kiru(mae); KEIKO.forEach(function (q) { $(q[0]).textContent = ''; }); void B.offsetWidth; setTimeout(function () { B.classList.remove('geikoE'); f(); }, 60); }
    setTimeout(shimai, 30000); requestAnimationFrame(function () { JUN[0](); tD = t1 = performance.now(); requestAnimationFrame(miru); }); function miru() { if (sunda) return; var t = performance.now(); n = t - t1 < 50 ? n + 1 : 0; t1 = t; if (t - tD > 150 && n >= 5 || t - tD > 450) { n = 0; tD = t; if (++ba >= JUN.length) { shimai(); return; } JUN[ba](); } requestAnimationFrame(miru); }
  }
  function ready() { size(); kakeru(); T.hz = kakikae(); T.tell({ k: 'hz', v: T.hz }); requestAnimationFrame(loop); geiko(function () { B.classList.add('ready'); T.ready = true; T.readyAt = performance.now(); title(); try { G.focus(); } catch (_) { } okuru('ready'); if (HAKARU) setTimeout(function () { start(1, 0); T.tell({ k: 'bot', on: 1, skip: 1 }); }, 6500); }); }

  N = T.input(cv, { nolock: function () { if (!T.noLock) { T.noLock = true; note('この画面では、マウスをつかまえられません。ブラウザーで開くと、なめらかに見まわせます', 6000); } }, kind: function (k) { kind = k; B.classList.toggle('touch', k === 'touch'); B.classList.toggle('pad', k === 'pad'); if (tip) $('#tip').innerHTML = moji(HINT[tip]()); H.go = H.su = undefined; if (N) N.home(); }, busy: function () { return mode !== 'play' || owatta > 0; }, menu: function () { if (mode === 'play') pause(); else if (mode === 'yasumi') resume(); }, mute: function () { A.start(); A.mute(!A.muted); note(A.muted ? '音を消しました' : '音を出しました'); okuru('mute', { muted: A.muted }); }, next: function () { if (bamen) tobasu(); }, pick: pick });
  if (hash.indexOf('nograb') >= 0) N.noGrab = true; T.N = N; T.A = A; T.ui = { start: start, title: title, pause: pause, later: later, get mode() { return mode; } }; $('#bM').addEventListener('click', pause); cv.addEventListener('pointerdown', function (e) { if (bamen && mode === 'play' && e.pointerType !== 'mouse') tobasu(); }); $$('.oya').forEach(function (b) { b.hidden = !OYA; }); if (hash.indexOf('touch') >= 0 || G.matchMedia && matchMedia('(pointer:coarse)').matches) { kind = 'touch'; N.kind = 'touch'; B.classList.add('touch'); }
  ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { A.start(); }, true); });      // iPhone では、指を離した時でないと音が始まらない事がある
  D.addEventListener('visibilitychange', function () { if (D.hidden) { pause(); A.pause(true); } else A.pause(false); }); if (hash.indexOf('mute') >= 0) A.muted = true;

  // ================= 読みこみ =================
  function komaru(s) { var q = $('#komatta'); q.hidden = false; q.textContent = s; N.free(); okuru('trouble'); }
  function trouble(e) { console.error(e); komaru(String(e && e.message) === 'old' ? 'このブラウザーでは、動かすことができません。Chrome・Edge・Safari の新しい版でお試しください。' : '読みこみの途中で止まりました。' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。')); }
  function tomatta() { A.pause(true); komaru('表示が止まりました。' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。') + 'とちゅうの問は、残っています。'); }
  cv.addEventListener('webglcontextlost', tomatta); P(.03); (function yo(t) { if (!T.ready) { requestAnimationFrame(yo); if (kanMae && t - kanMae < 200) kan.push(t - kanMae); kanMae = t; yomiE(); } })(0);
  // 音は、読みこみと並べて少しずつ作る（作り終わる前に始めても、出来た物から足される）
  var otoI = 0; (function go() { var L = A.jobs, t = performance.now(); do { if (otoI < L.length) L[otoI++](); } while (otoI < L.length && performance.now() - t < (T.ready ? 7 : 24)); if (otoI < L.length) setTimeout(go, T.ready ? 24 : 4); else T.sounds = true; })();
  T.boot(cv, P).catch(trouble);
})(window);
