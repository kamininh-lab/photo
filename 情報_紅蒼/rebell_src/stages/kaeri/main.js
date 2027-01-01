// 画面のまとめ役：読みこみ → 題 → 導入の話 → 六つの場面（計器・無線・手引き）→ やり直し／結末の話 → 成績。飛ぶ決まりは Unity の側（Sekai・Oite）にある
(function (G) {
  'use strict';
  var T = G.KAERI, M = G.MOON, D = document, B = D.body, cv = $('#view'), A = T.newSound(), N, mode = 'yomu', kind = 'key', level = 1, sel = 0, no = 0, hash = location.hash.slice(1).split(/[,-]/); T.keepPicture = hash.indexOf('keep') >= 0;
  function $(s, p) { return (p || D).querySelector(s); } function $$(s, p) { return [].slice.call((p || D).querySelectorAll(s)); } function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function hoji(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } } function oboeru(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (_) { } }
  var NAN = ['やさしい', 'ふつう', 'むずかしい'], AKARI = 13, KEY = 'rebell_kaeri1', TUZU = 'kaeri_tsuzuki', KONO = 'kaeri_konomi';

  // ================= 本編（REBELL）とのやりとり =================
  //   地図から開かれた時（枠の中）だけ。送る物 { type, event, rec, data }：'ready' 'result' 'clear' 'quit' 'mute' 'trouble'。来る物は 'mute' だけ
  var TYPE = 'rebell-kaeri', OYA = G.parent !== G, rec = { clear: 0, best: 0, tomo: 0 }, owari = null; (function () { var q = hoji(KEY); if (q) rec = { clear: q.clear ? 1 : 0, best: q.best | 0, tomo: q.tomo | 0 }; })();
  function okuru(ev, x) { if (!OYA) return; var q = nokori(), m = { type: TYPE, event: ev, rec: { clear: rec.clear, best: rec.best, tomo: kazu(rec.tomo), run: q ? q.n : 0 } }, k; for (k in x || {}) m[k] = x[k]; try { G.parent.postMessage(m, '*'); } catch (_) { } }
  addEventListener('message', function (e) { var d = e.data; if (OYA && e.source === G.parent && d && d.type === TYPE && d.event === 'mute') A.mute(!!d.muted); });
  function kazu(b) { var n = 0; for (; b; b >>= 1) n += b & 1; return n; }

  // ================= 画面のもと =================
  function cls(n) { ['yomu', 'dai', 'hanasu', 'play', 'yasumi', 'ochi', 'kekka'].forEach(function (c) { B.classList.toggle(c, c === n); }); mode = n; }
  function note(s, ms) { var e = $('#oto'); e.textContent = s; e.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(function () { e.classList.remove('on'); }, ms || 1400); }
  var jobs = [], jid = 0; function later(t, f) { jobs.push([t, f]); } function susumu(dt) { if (!jobs.length) return; var id = jid, L = jobs, a = []; L.forEach(function (j) { j[0] -= dt; if (j[0] <= 0) a.push(j); }); jobs = L.filter(function (j) { return j[0] > 0; }); a.forEach(function (j) { if (id === jid) j[1](); }); }
  function keshi() { jobs = []; jid++; $('#musen').classList.remove('on'); $('#tip').classList.remove('on'); $('#sure').classList.remove('on'); $('#na').classList.remove('go'); $('#kuro').classList.remove('on'); $('#shiro').classList.remove('on'); $('#tobasu').classList.remove('on'); B.classList.remove('eiga'); tip = null; tobasuT = 0; tenkaMachi = false; musenL = []; musenT = 0; owatta = 0; }
  // 翼の布：港の人たちが持ちよった布。柄は、帆・のれん・大漁旗・刺し子・かすり
  var NU = [['#e9e2d0', 'M6 14H34M6 24H34M6 34H34', '#b9ad92'], ['#27406e', 'M20 10V38M6 24H34', '#dfe6f4'], ['#b8323f', 'M8 34C14 20 26 20 32 34M20 12V18', '#f6d9a8'], ['#33507a', 'M8 12L32 36M32 12L8 36', '#c9d8ee'], ['#d9a53e', 'M8 24C14 14 26 14 32 24S26 34 20 24', '#7a2b2b'], ['#5b2f52', 'M10 16H16M24 16H30M10 30H16M24 30H30', '#eadff0'], ['#e6e9ee', 'M10 12V36M20 12V36M30 12V36', '#8697b5']];
  function nunoE(m) { var s = ''; for (var i = 0; i < m; i++) { var q = NU[i % 7]; s += '<svg viewBox="0 0 40 46" fill="none"><path d="M4 7L36 4L37 40L3 43Z" stroke="rgba(243,241,236,.55)" stroke-width="1.6" stroke-dasharray="3 3"/><g class="ki"><path d="M3 6L37 3L38 41L2 44Z" fill="' + q[0] + '"/><path d="' + q[1] + '" stroke="' + q[2] + '" stroke-width="2.4"/><path d="M6 9L34 6.6L35 38L5 40.6Z" stroke="rgba(255,255,255,.55)" stroke-width="1.1" stroke-dasharray="2.4 2.2"/></g></svg>'; } $('#nuno').innerHTML = s; H.nu = -1; }
  (function () { var s = ''; for (var i = 0; i < AKARI; i++) s += '<i></i>'; $('#akari').innerHTML = s; $$('#michi i').forEach(function (e, i) { e.style.left = (i / 6 * 100) + '%'; }); })();

  // ================= えらぶ =================
  var osoi = 0; function list() { return /^(dai|yasumi|ochi|kekka)$/.test(mode) ? $$('#' + mode + ' .erabu button').filter(function (b) { return !b.hidden; }) : []; }
  function mark(i, quiet) { var L = list(); if (!L.length) return; sel = (i + L.length) % L.length; L.forEach(function (b, k) { b.classList.toggle('on', k === sel); }); if (!quiet) A.play('move', .5); }
  function pick(a, rep) { if (mode === 'hanasu') { if (a === 'ok' && !rep) tsugi(); return; } if ((a === 'left' || a === 'right') && mode === 'dai' && !$('#baE').hidden) { baE(a === 'left' ? -1 : 1); return; } if (a === 'up' || a === 'left') mark(sel - 1); else if (a === 'down' || a === 'right') mark(sel + 1); else if (!rep) { var b = list()[sel]; if (b) choose(b); } }
  function choose(b) {
    A.start(); if (performance.now() < osoi) return; var v = b.getAttribute('data-v'); if (v === 'modoru') { A.play('ok'); okuru('quit'); return; } if (v === 'chizu') { A.play('ok'); okuru('clear', { data: owari }); return; }
    if (mode === 'dai') { A.play('ok'); if (v === 'tsuzuki') { var q = nokori(); if (q) { level = q.l; hajime(q.n, { rec: q }); return; } } level = +v || 0; if (ba > 0) { hajime(ba, { shin: 1, han: 1 }); return; } hanasu(T.MAE, function () { hajime(0, { shin: 1 }); }, 'k0'); return; }
    if (v === 're') { A.play('ok'); hajime(0, { shin: 1 }); } else if (v === 'mou') mou(false); else if (v === 'amaku') mou(true); else if (v === 'koko') { A.play('ok'); hajime(no, { rec: hajimeRec }); } else if (v === 'on') resume(); else if (v === 'dai') { A.play('ok'); title(); } else konomi(v);
  }
  $$('.erabu button').forEach(function (b) { b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; var i = list().indexOf(b); if (i >= 0 && i !== sel) mark(i); }); b.addEventListener('click', function () { var i = list().indexOf(b); if (i < 0) return; mark(i, true); choose(b); }); });
  var ba = 0; T.BAMEN.forEach(function (q, i) { var e = D.createElement('i'); e.textContent = q[0]; e.addEventListener('click', function () { ba = i; baE(0); }); $('#baE').appendChild(e); }); function baE(d) { ba = (ba + d + 6) % 6; $$('#baE i').forEach(function (e, i) { e.classList.toggle('on', i === ba); }); if (d) A.play('move', .5); }

  // 好み：この機械に覚えておく。画面のゆれは、はじめは「なし」、地平のかたむきは「少し」（酔いにくい）
  var KM = { flip: false, yure: 0, kata: 1, hoso: 0, vol: 3, pad: true }; (function () { var k = hoji(KONO); if (!k) return; KM.flip = !!k.flip; KM.pad = k.pad !== false; [['yure', 3], ['kata', 3], ['hoso', 4], ['vol', 5]].forEach(function (q) { if (k[q[0]] >= 0 && k[q[0]] < q[1]) KM[q[0]] = k[q[0]] | 0; }); })();
  function konomi(v) { if (v === 'flip') KM.flip = !KM.flip; else if (v === 'pad') KM.pad = !KM.pad; else if (v === 'yure') KM.yure = (KM.yure + 1) % 3; else if (v === 'kata') KM.kata = (KM.kata + 1) % 3; else if (v === 'hoso') KM.hoso = (KM.hoso + 1) % 4; else if (v === 'vol') KM.vol = (KM.vol + 1) % 5; else return; kakeru(); oboeru(KONO, KM); A.play('ok', .6); }
  function kakeru() { function em(v, s) { $('#yasumi [data-v="' + v + '"] em').textContent = s; } N.flip = KM.flip; N.padOff = !KM.pad; A.vol([.12, .35, .65, 1, 1.25][KM.vol]); em('flip', KM.flip ? '逆' : 'ふつう'); em('yure', ['なし', '少し', 'あり'][KM.yure]); em('kata', ['なし', '少し', '大きく'][KM.kata]); em('hoso', ['自動', '細かい', 'ふつう', '軽い'][KM.hoso]); em('vol', ['とても小さい', '小さい', 'ふつう', '大きい', 'とても大きい'][KM.vol]); em('pad', KM.pad ? 'つかう' : 'つかわない'); T.tell({ k: 'eye', yure: [0, .5, 1][KM.yure], kata: [0, 1, 1.9][KM.kata] }); T.tell({ k: 'quality', v: KM.hoso }); }

  // ================= はじめ・つづき・休み =================
  var hajimeRec = null, han = 0, tsurai = 0, tenkaMachi = false, owatta = 0, saigoS = 0;
  function nokori() { var q = hoji(TUZU); return q && q.n > 0 && q.n < 6 && q.l >= 0 && q.l < 3 ? q : null; }
  function ima() { var h = T.last; return h ? { l: level, n: no, t: Math.round(h[18]), s: h[25] | 0, k: h[26] | 0, r: h[27] | 0, b: h[17] | 0, o: h[21] | 0, y: h[30] | 0, h: han } : null; }
  function title() { keshi(); T.tell({ k: 'pause', on: 0 }); T.tell({ k: 'title' }); cls('dai'); var q = nokori(), b = $('#tuzu'); b.hidden = !q; if (q) $('small', b).textContent = T.BAMEN[q.n][0] + '　' + T.BAMEN[q.n][1] + '（' + NAN[q.l] + '）'; $('#baE').hidden = !rec.clear; ba = 0; baE(0); mark(q ? 0 : list().indexOf($('#dai [data-v="' + level + '"]')), true); A.music('k_dai'); A.shizuka(false); A.pause(false); }
  /** 場面 n を、はじめから。rec = つづきの成績、shin = 成績を 0 から */
  function hajime(n, o) {
    keshi(); no = n; tsurai = 0; saigoS = 0; if (o.shin) { han = o.han ? 1 : 0; hajimeRec = null; } if (o.rec) { han = o.rec.h ? 1 : 0; hajimeRec = o.rec; } var m = { k: 'start', level: level, n: n, s: 0, cut: 1 }; if (o.shin || o.rec) m.shin = 1; if (o.rec) m.rec = { t: o.rec.t || 0, s: o.rec.s || 0, k: o.rec.k || 0, r: o.rec.r || 0, b: o.rec.b || 0, o: o.rec.o || 0, y: o.rec.y || 0 };
    $('#kuro').classList.add('on'); cls('play'); N.clear(); H = {}; A.shizuka(false); A.pause(false); A.music('k' + n); nunoE(level === 0 ? 7 : level === 1 ? 5 : 3); T.tell(m); T.tell({ k: 'pause', on: 0 });
  }
  function bamen(n) { no = n; var q = T.BAMEN[n], e = $('#na'); B.classList.add('eiga'); e.firstChild.textContent = q[1]; e.lastChild.textContent = q[2]; $('#kuro').classList.remove('on'); later(.45, function () { e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }); if (!hajimeRec || hajimeRec.n !== n) later(.1, function () { var r = ima(); hajimeRec = r; if (r && n > 0 && !han) oboeru(TUZU, r); }); }
  function mou(amaku) { if (amaku) { level = 0; } nunoE(level === 0 ? 7 : level === 1 ? 5 : 3); keshi(); cls('play'); N.clear(); A.play('engine', .7); A.shizuka(false); A.music('k' + no); T.tell(amaku ? { k: 'again', s: saigoS, level: 0 } : { k: 'again', s: saigoS }); T.tell({ k: 'pause', on: 0 }); }
  function pause() { if (mode !== 'play' || owatta) return; cls('yasumi'); $('#yasumi [data-v="pad"]').hidden = !N.pad && KM.pad; T.tell({ k: 'pause', on: 1 }); mark(0, true); A.play('move', .6); A.shizuka(true); }
  function resume() { cls('play'); T.tell({ k: 'pause', on: 0 }); N.clear(); A.play('ok', .6); A.shizuka(false); }

  // ================= 手引き =================
  var KEYS = { key: { U: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>かマウス', K: '<kbd>Space</kbd>', Y: '<kbd>J</kbd>か左クリック', M: '<kbd>K</kbd>か右クリック', T: '<kbd>Enter</kbd>' }, pad: { U: '左スティック', K: '<kbd>A</kbd>', Y: '<kbd>X</kbd>', M: '<kbd>B</kbd>', T: '<kbd>A</kbd>' }, touch: { U: '左の輪', K: '「加速」', Y: '「横転」', M: '「膜」', T: '画面' } };
  var HINT = { ugoku: '{U}で動かす。<em>青い線</em>が、安全な道。', kasoku: '{K}を押している間、加速。', sure: '物の<em>すぐそば</em>を抜けると、上限の速さが上がる。加速の残りも、もどる。', yoko: '{Y}で横転。<em>回っている間は、当たらない。</em>', maku: '船のまわりの輪が縮みきる時、{M}で膜。<em>弾は、撃った相手へ返る。</em>', shuho: '赤い輪が止まったら、外へ。間にあわない時は、横転か膜。', tenka: '{K}を押しつづけて、火を入れる。', nuu: '<em>翼の布</em>を、一枚つくろった。', netsu: '<em>青い輪</em>の中を通ると、冷える。外れるほど、熱くなる。' }, TIPS = { a1: 'ugoku', a3: 'kasoku', a5: 'sure', b3: 'yoko', b4: 'maku', c3: 'shuho', e1: 'netsu' }, tip = null, tipT = 0;
  function moji(s) { var K = KEYS[kind]; return s.replace(/\{(\w)\}/g, function (_, k) { return K[k]; }); }
  function tipOn(id, t) { tip = id; tipT = t || 6.5; var e = $('#tip'); e.innerHTML = moji(HINT[id]); e.classList.add('on'); }

  // ================= 無線 =================
  var musenL = [], musenT = 0; function kao(w, f) { return M.FACE[w + '_' + f] || ''; }
  function iu(id) { var q = T.IU[id]; if (!q) return; musenL = [q]; musenT = 0; if (TIPS[id] && (level < 2 || TIPS[id] === 'netsu')) later(.5, function () { tipOn(TIPS[id]); }); }
  function musenTick(dt) { if (musenT > 0) { musenT -= dt; if (musenT <= 0) $('#musen').classList.remove('on'); return; } var q = musenL.shift(); if (!q) return; var e = $('#musen'), w = T.WHO[q[0]], s = q[2] + (q[3] ? '\n' + q[3] : ''); e.style.setProperty('--c', w[1]); $('img', e).src = kao(q[0], q[1]); $('b', e).textContent = w[0]; $('p', e).textContent = s; e.classList.toggle('zatsu', !!q[4]); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); A.play(q[4] ? 'noise' : 'radio', q[4] ? .5 : .42); musenT = Math.max(2.5, 1.3 + s.length * .088); }

  // ================= 話（導入・結末） =================
  var ha = null, tobasuT = 0; function hanasu(L, done, next) { keshi(); ha = { L: L, i: -1, done: done, j: 0 }; $$('#hanasu .e img').forEach(function (e) { e.classList.remove('on'); }); cls('hanasu'); osoi = performance.now() + 500; A.shizuka(false); if (L === T.MAE) A.music(null); if (next) M.NEXT.k_dai = [next]; $('#hanasu .tugi').innerHTML = kind === 'touch' ? '触れて、つぎへ　<u data-t="1">飛ばす</u>' : moji('{T}') + 'でつぎへ　<u data-t="1">飛ばす</u>'; mise(); }
  function mise() {
    ha.i++; var q = ha.L[ha.i], h = $('#hanasu .h'); if (!q) { var f = ha.done; ha = null; f(); return; } if (ha.e !== q[0]) { ha.e = q[0]; var I = $$('#hanasu .e img'), a = I[ha.j ^= 1], b = I[ha.j ^ 1]; if (T.E[q[0]]) a.src = T.E[q[0]]; else a.removeAttribute('src'); a.classList.add('on'); b.classList.remove('on'); } if (q[5]) A.play(q[5], .7);
    if (!q[3]) { h.classList.add('nai'); $('#hanasu .tugi').style.opacity = 0; osoi = performance.now() + 4200; later(7.5, function () { if (ha && !ha.L[ha.i][3]) mise(); }); return; } h.classList.remove('nai'); $('#hanasu .tugi').style.opacity = ''; var w = T.WHO[q[1]], im = $('img', h); im.hidden = !w; h.classList.toggle('ji', !w); if (w) { im.src = kao(q[1], q[2]); h.style.setProperty('--c', w[1]); } $('b', h).textContent = w ? w[0] : ''; $('p', h).textContent = q[3] + '\n' + (q[4] || ''); A.play(w ? 'talk' : 'page', .4); osoi = performance.now() + 260;
  }
  function tsugi() { if (!ha || performance.now() < osoi) return; A.start(); mise(); }
  $('#hanasu').addEventListener('click', function (e) { if (e.target.getAttribute('data-t')) { if (ha) { var f = ha.done; ha = null; f(); } return; } tsugi(); });
  function tobasu() { if (mode !== 'play' || !B.classList.contains('eiga')) return; var e = $('#tobasu'); if (tobasuT > 0) { tobasuT = 0; e.classList.remove('on'); $('#na').classList.remove('go'); T.tell({ k: 'skip' }); return; } tobasuT = 2.5; e.innerHTML = 'もう一度' + moji('{T}') + 'で、飛ばす'; e.classList.add('on'); }

  // ================= Unity から =================
  T.on = function (s) {
    var L; try { L = JSON.parse(s); } catch (e) { console.error('on', s); return; } L.forEach(function (e) {
      if (Array.isArray(e)) { if (e[0] === 'ready') { ready(); return; } if (e[0] === 'state') { T.state = e; return; } if (T.log) T.log.push(e); if (mode === 'play') try { A.ev(e[0], e[1], e[2], e[3]); } catch (x) { console.error(e[0], x); } return; }
      if (T.log) T.log.push(e); if (mode !== 'play') return; try { if (TAYORI[e.k]) TAYORI[e.k](e); } catch (x) { console.error(e.k, x); }      // ここから誤りをもどすと、Unity ごと止まる
    });
  };
  var itaT = 0, sureT = 0, TAYORI = {
    bamen: function (e) { bamen(e.n); }, cutend: function () { B.classList.remove('eiga'); $('#tobasu').classList.remove('on'); tobasuT = 0; }, iu: function (e) { iu(e.id); },
    sure: function (e) { var q = $('#sure'); q.lastChild.textContent = '×' + e.n; q.classList.add('on'); q.classList.remove('pon'); void q.offsetWidth; q.classList.add('pon'); q.style.color = e.n >= 20 ? '#ffd08a' : e.n >= 8 ? '#9fd6ff' : ''; sureT = 1.5; },
    tsukurou: function () { tipOn('nuu', 2.6); }, uteta: function (e) { itaT = 1; sureT = 0; $('#sure').classList.remove('on'); }, kaesu: function () { var q = $('#sure'); }, tomo: function (e) { var q = $('#akari'); q.classList.remove('pika'); void q.offsetWidth; q.classList.add('pika'); },
    ochita: function (e) { owatta = 1; tsurai++; saigoS = e.s; A.music(null); $('#tip').classList.remove('on'); musenL = []; later(1.5, function () { osoi = performance.now() + 350; cls('ochi'); $('#ochi p').textContent = T.NAZE[e.w] || ''; $('#ochi [data-v="amaku"]').hidden = !(tsurai >= 3 && level > 0); mark(0, true); A.sfx ? 0 : 0; A.play('lost'); }); },
    deta: function () { $('#honoo').style.opacity = 0; }, tenka: function () { tenkaMachi = true; tipOn('tenka', 99); },
    koeta: function (e) { owatta = 2; $('#tip').classList.remove('on'); tip = null; if (e.n < 5) { later(1.0, function () { $('#kuro').classList.add('on'); }); later(1.75, function () { var n = e.n + 1; keshi(); owatta = 0; no = n; tsurai = 0; saigoS = 0; $('#kuro').classList.add('on'); H = {}; nunoE(level === 0 ? 7 : level === 1 ? 5 : 3); A.music('k' + n); hajimeRec = null; T.tell({ k: 'start', level: level, n: n, s: 0, cut: 1 }); }); return; }
      var r = ima(); oboeru(TUZU, null); seisekiTukuru(r); B.classList.add('eiga'); later(3.4, function () { $('#shiro').classList.add('on'); }); later(5.8, function () { A.music('k_owari'); hanasu(T.ATO, seiseki); }); }
  };

  // ================= 成績 =================
  function toku(r) { return Math.round(r.s * 12 + r.r * 40 + r.k * 50 + kazu(r.b) * 150 + cl(420 - r.t, 0, 200) * 8 - r.y * 70 - r.o * 200); }
  var HOSHI = [['一等星', '港の灯が、遠くからでも見つけられる光。'], ['二等星', '北極星と、同じ明るさ。帰り道のしるしになる。'], ['三等星', '目をこらせば、ちゃんと見える光。'], ['四等星', '小さくても、燃えつきずに、帰ってきた。']];
  function seisekiTukuru(r) { var p = toku(r), i = p >= 5000 && r.o === 0 ? 0 : p >= 3300 ? 1 : p >= 1500 ? 2 : 3; if (r.h && i < 1) i = 1; owari = { time: r.t, sure: r.s, ren: r.r, kaeshi: r.k, tomo: kazu(r.b), yabure: r.y, ochita: r.o, lv: level, half: r.h, toku: p, hoshi: i + 1 }; rec.clear = 1; rec.tomo |= r.b; if (!r.h) rec.best = Math.max(rec.best, p); oboeru(KEY, rec); okuru('result', { data: owari }); }
  function seiseki() { var r = owari, i = r.hoshi - 1; keshi(); cls('kekka'); osoi = performance.now() + 700; $('#kekka [data-v="chizu"]').hidden = !OYA; $('#kekka .to span').textContent = NAN[r.lv] + (r.half ? '　途中の場面から' : ''); $('#kekka .to b').textContent = HOSHI[i][0]; $('#kekka .to p').textContent = HOSHI[i][1]; $('#kekka table').innerHTML = [['かかった時間', Math.floor(r.time / 60) + '<small>分</small>' + ('0' + r.time % 60).slice(-2) + '<small>秒</small>'], ['すれすれ', r.sure + '<small>回</small>'], ['いちばん長い連続', '×' + r.ren], ['返した弾', r.kaeshi + '<small>発</small>'], ['帰り道の灯', r.tomo + '<small>/ ' + AKARI + '</small>'], ['やぶれた布', r.yabure + '<small>枚</small>'], ['得点', r.toku]].map(function (q) { return '<tr><td>' + q[0] + '</td><td>' + q[1] + '</td></tr>'; }).join(''); mark(0, true); A.play('rank'); }

  // ================= 計器：1 コマごと =================
  var H = {}, sC = $('#siru'), sG = sC.getContext('2d'), sW = 1, sHh = 1, egaita = false, neI = $('#neE i'), hayaB = $('#haya b'), ikiE = $('#ikiE'), miB = $('#michi b'), oiE = $('#oi'), BAI = [40, 40, 52, 40, 88, 3.6];
  function set(k, v, f) { if (H[k] !== v) { H[k] = v; f(v); } }
  T.hud = function (h) {
    if (!T.last) T.last = new Float32Array(72); T.last.set(h); if (mode !== 'play') return; var n = h[1], i;
    set('v', Math.round(h[6] * BAI[n] / (n === 5 ? 1 : 20)) * (n === 5 ? 1 : 20), function (v) { hayaB.textContent = String(v).replace(/(\d)(?=(\d{3})+$)/g, '$1,'); }); set('iki', Math.round(h[4] * 50) * 2, function (v) { ikiE.setAttribute('stroke-dasharray', v + ' 100'); ikiE.setAttribute('stroke', v > 72 ? '#ffd08a' : '#58b8ff'); }); set('ne', Math.round(h[5] * 60) / 60, function (v) { neI.style.transform = 'scaleX(' + v + ')'; $('#neE').classList.toggle('kara', v < .12); }); set('hay', h[28] > 0, function (v) { $('#haya').classList.toggle('hay', v); });
    set('nu', h[2] | 0, function (v) { $$('#nuno svg').forEach(function (e, k) { e.classList.toggle('nai', k >= v); }); }); set('mi', Math.round((n + h[7]) / 6 * 400) / 4, function (v) { miB.style.left = v + '%'; }); set('mn', n, function (v) { $$('#michi i').forEach(function (e, k) { e.classList.toggle('sumi', k <= v); }); }); set('to', h[17] | 0, function (v) { $$('#akari i').forEach(function (e, k) { e.classList.toggle('on', !!(v >> k & 1)); }); });
    // うしろの炎・大気の熱
    var ga = h[8], ne = h[23], on = (ga >= 0 && ga < .72) || ne >= 0; set('oi', on, function (v) { oiE.classList.toggle('on', v); }); if (on) { var abu = ga >= 0 ? ga < .28 : ne > .62, x = ga >= 0 ? ga : ne; set('ot', ga >= 0 ? 1 : 2, function (v) { oiE.firstChild.firstChild.textContent = v === 1 ? 'うしろの炎まで' : '翼の熱'; }); set('ox', Math.round(x * 100), function (v) { oiE.lastChild.firstChild.style.transform = 'scaleX(' + v / 100 + ')'; $('b', oiE).textContent = ga >= 0 ? Math.round(ga * 230) + ' m' : Math.round(200 + v * 15) + ' ℃'; }); set('oa', abu, function (v) { oiE.classList.toggle('abu', v); }); } set('ho', ga >= 0 ? Math.round(cl((.62 - ga) / .62, 0, 1) * 20) / 20 : 0, function (v) { $('#honoo').style.opacity = v; }); set('nt', ne >= 0 ? Math.round(ne * 20) / 20 : 0, function (v) { $('#netsuE').style.opacity = v; });
    siru(h);
  };
  // しるし：せまる誘導弾、船のまわりの縮む輪（縮みきる時が、膜を張る時）、帰り道の灯
  function siru(h) {
    var n = h[13] | 0, i, g = sG, W = sW, Q = sHh, u = Q / 100; if (!n && !(h[33] > 0) && !egaita) return; g.clearRect(0, 0, W, Q); egaita = n > 0 || h[33] > 0; g.lineCap = 'butt'; for (i = 0; i < n; i++) { var x = h[40 + i * 3] * W, y = h[41 + i * 3] * Q, t = h[42 + i * 3], r = (1.5 + 2.6 * cl(t / 2, 0, 1)) * u, c = t < .6; g.strokeStyle = c ? '#ffe0e4' : '#ff4d6a'; g.lineWidth = (c ? .42 : .28) * u; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.stroke(); }
    var t0 = h[14]; if (n && t0 < 1.5 && level < 2) { var X = h[11] * W, Y = h[12] * Q, ok = t0 < (level === 0 ? .42 : .30), R = (7.5 + 17 * cl((t0 - .12) / 1.38, 0, 1)) * u; g.strokeStyle = ok ? '#9fe0ff' : 'rgba(255,120,140,.75)'; g.lineWidth = (ok ? .8 : .32) * u; g.beginPath(); g.arc(X, Y, R, 0, 6.3); g.stroke(); g.strokeStyle = 'rgba(159,224,255,.5)'; g.lineWidth = .2 * u; g.beginPath(); g.arc(X, Y, 7.5 * u, 0, 6.3); g.stroke(); }
    if (h[33] > 0) { var lx = cl(h[34], .04, .96) * W, ly = cl(h[35], .08, .92) * Q; g.strokeStyle = '#ffd08a'; g.lineWidth = .3 * u; g.beginPath(); g.arc(lx, ly, 2.6 * u, 0, 6.3); g.stroke(); g.fillStyle = '#ffd08a'; g.font = '600 ' + (1.9 * u).toFixed(0) + 'px "BIZ UDPGothic","Meiryo",sans-serif'; g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = .8 * u; g.fillText('灯', lx, ly - 3.6 * u); g.shadowBlur = 0; }
  }
  T.poll = function (b, dt) { damari = 0; if (N) N.fill(b, dt); else b.fill(0); if (B.classList.contains('eiga')) { if (mode === 'play' && (b[2] & 3)) tobasu(); } if (tenkaMachi && (b[3] & 1)) { tenkaMachi = false; $('#tip').classList.remove('on'); tip = null; T.tell2 = true; } };
  ['hud', 'poll'].forEach(function (k) { var f = T[k], n = 0; T[k] = function (x, y) { try { return f(x, y); } catch (e) { if (!n++) console.error(k, e); return null; } }; });      // Unity から呼ばれる所。誤りをもどすと、遊びごと止まる

  // ================= 時間 =================
  var padWait = 0; function tick(dt) {
    A.tick(dt, T.last, mode === 'play' && owatta !== 1); itaT = Math.max(0, itaT - dt * 1.9); set('it', mode === 'play' ? Math.round(itaT * 18) / 18 : 0, function (v) { $('#itai').style.opacity = v; }); if (T.tell2) { T.tell2 = false; T.tell({ k: 'tenka' }); A.play('launch', .9); }
    if (mode === 'play') { musenTick(dt); if (tip) { tipT -= dt; if (tipT <= 0) { tip = null; $('#tip').classList.remove('on'); } } if (sureT > 0) { sureT -= dt; if (sureT <= 0) $('#sure').classList.remove('on'); } if (tobasuT > 0) { tobasuT -= dt; if (tobasuT <= 0) $('#tobasu').classList.remove('on'); } } if (mode !== 'yasumi') susumu(dt);
    if (mode !== 'play' && N && mode !== 'yomu') { N.menuPad(); padWait -= dt; if (N.pd && padWait <= 0) { pick(N.pd); padWait = .24; } if (!N.pd) padWait = 0; if (N.pb[0]) pick('ok'); if (N.pb[9]) { if (mode === 'yasumi') resume(); } }
  }
  var last = 0; T.tick = tick; function loop(t) { requestAnimationFrame(loop); if (T.hold) return; var dt = Math.min(.1, (t - last) / 1000 || 0); last = t; tick(dt); miharu(dt); if (HAKARU) hakaru(dt); }
  // 万一、遊びの側（Unity）が止まったら、もどり方を出す
  var damari = 0, tomari = false; function miharu(dt) { if (!T.ready || D.hidden) return; damari += dt; if (!tomari && damari > (T.ayamari ? 1.5 : 8)) { tomari = true; tomatta(); } else if (tomari && damari < .2) { tomari = false; $('#komatta').hidden = true; A.pause(false); okuru('ready'); } }
  // #hakaru：速さを測る。自動の飛び手が六つの場面を通し、場面ごとの速さを題（title）へ書く
  var HAKARU = hash.indexOf('hakaru') >= 0, hk = { t: 0, a: [], r: {}, d: -2 }; function hakaru(dt) { if (!T.ready || hk.r.owari) return; hk.t += dt; hk.a.push(dt * 1000); var d = mode === 'dai' ? -1 : mode === 'play' ? no : 9; if (d === hk.d && hk.t < 460) return; if (hk.a.length > 30 && hk.d > -2) { var a = hk.a.slice(8).sort(function (x, y) { return x - y; }), m = a.reduce(function (x, y) { return x + y; }, 0) / a.length; hk.r[hk.d < 0 ? 'dai' : 'b' + hk.d] = [+(1000 / m).toFixed(1), +a[Math.floor(a.length * .95)].toFixed(1), +a[Math.floor(a.length * .99)].toFixed(1), +a[a.length - 1].toFixed(0), T.last ? +T.last[20].toFixed(2) : 0]; } hk.a = []; hk.d = d; if (d === 9 || hk.t >= 460) { hk.r.seiseki = owari; hk.r.hako = [cv.width, cv.height, innerWidth, innerHeight, G.devicePixelRatio]; hk.r.yomi = Math.round(T.readyAt || 0); hk.r.owari = 1; } D.title = 'HAKARU ' + JSON.stringify(hk.r); }
  function size() { var q = Math.min(G.devicePixelRatio || 1, 2), w = innerWidth * q, h = innerHeight * q, k = Math.min(1, Math.sqrt(3.3e6 / (w * h))); T.tell({ k: 'size', w: Math.round(w * k), h: Math.round(h * k) }); sW = sC.width = Math.round(innerWidth * Math.min(q, 1.5)); sHh = sC.height = Math.round(innerHeight * Math.min(q, 1.5)); egaita = true; if (N) N.home(); }
  addEventListener('resize', function () { clearTimeout(size.t); size.t = setTimeout(size, 120); });
  var kan = [], kanMae = 0; function kakikae() { var a = kan.slice().sort(function (x, y) { return x - y; }); return a.length < 40 ? 0 : +(1000 / Math.max(1, a[Math.floor(a.length * .1)])).toFixed(1); }
  function ready() { size(); kakeru(); T.hz = kakikae(); T.tell({ k: 'hz', v: T.hz }); requestAnimationFrame(loop); title(); setTimeout(function () { B.classList.add('ready'); T.ready = true; T.readyAt = performance.now(); try { G.focus(); } catch (_) { } okuru('ready'); if (HAKARU) setTimeout(function () { level = 1; hajime(0, { shin: 1 }); T.tell({ k: 'bot', on: 1, muteki: hash.indexOf('muteki') >= 0 }); }, 4000); }, 700); }

  N = T.input(cv, { kind: function (k) { kind = k; B.classList.toggle('touch', k === 'touch'); B.classList.toggle('pad', k === 'pad'); if (tip) $('#tip').innerHTML = moji(HINT[tip]); if (N) N.home(); }, busy: function () { return mode !== 'play' || owatta === 1; }, menu: function () { if (mode === 'play') pause(); else if (mode === 'yasumi') resume(); }, mute: function () { A.start(); A.mute(!A.muted); note(A.muted ? '音を消しました' : '音を出しました'); okuru('mute', { muted: A.muted }); }, next: tobasu, pick: pick });
  T.N = N; T.A = A; T.ui = { hajime: hajime, title: title, pause: pause, hanasu: hanasu, seiseki: seiseki, later: later, set level(v) { level = v; }, get mode() { return mode; }, get no() { return no; } }; $('#bM').addEventListener('click', pause); cv.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') tobasu(); }); $$('.oya').forEach(function (b) { b.hidden = !OYA; }); if (hash.indexOf('touch') >= 0 || G.matchMedia && matchMedia('(pointer:coarse)').matches) { kind = 'touch'; N.kind = 'touch'; B.classList.add('touch'); }
  ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { A.start(); }, true); }); D.addEventListener('visibilitychange', function () { if (D.hidden) { pause(); A.pause(true); } else A.pause(false); }); if (hash.indexOf('mute') >= 0) A.mute(true);

  // ================= 読みこみ =================
  function P(v) { $('#y1').setAttribute('stroke-dasharray', Math.round(cl(v * 2, 0, 1) * 100) + ' 100'); $('#y2').setAttribute('stroke-dasharray', Math.round(cl(v * 2 - 1, 0, 1) * 100) + ' 100'); }
  function komaru(s) { var q = $('#komatta'); q.hidden = false; q.textContent = s; okuru('trouble'); } function trouble(e) { console.error(e); komaru(String(e && e.message) === 'old' ? 'このブラウザーでは、動かすことができません。Chrome・Edge・Safari の新しい版でお試しください。' : '読みこみの途中で止まりました。' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。')); }
  function tomatta() { A.pause(true); komaru('表示が止まりました。' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。') + 'とちゅうの場面は、残っています。'); }
  cv.addEventListener('webglcontextlost', tomatta); P(.03); (function yo(t) { if (!T.ready) { requestAnimationFrame(yo); if (kanMae && t - kanMae < 200) kan.push(t - kanMae); kanMae = t; } })(0);
  T.boot(cv, P).catch(trouble);
})(window);
