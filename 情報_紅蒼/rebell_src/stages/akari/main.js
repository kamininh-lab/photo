// 画面のまとめ役：読みこみ → 題 → 気球の上の話 → 空（計器・集落の名・ひとこと・手引き）→ 降りたあとの話 → 島の見送り → こよいの島（成績）。飛ぶ決まりと絵は Unity の側（Tobi・Butai）
(function (G) {
  'use strict';
  var T = G.AKARI, M = G.MOON, D = document, B = D.body; function $(s, p) { return (p || D).querySelector(s); } function $$(s, p) { return [].slice.call((p || D).querySelectorAll(s)); } function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  var cv = $('#view'), A = T.newOto(), N, mode = 'yomu', kind = 'key', sel = 0, hash = location.hash.slice(1).split(/[,-]/); T.keepPicture = hash.indexOf('keep') >= 0;
  function hoji(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } } function oboeru(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { } }
  function ten(n) { return String(Math.round(n)).replace(/(\d)(?=(\d{3})+$)/g, '$1,'); }
  var KEY = 'rebell_akari1', KONO = 'akari_konomi', NM = T.MURA.length, IE = 27604, NS = 18, NK = T.NAGAME.length;

  // ================= 本編（REBELL）とのやりとり。地図から開かれた時（枠の中）だけ =================
  //   送る物 { type, event, rec, data }：'ready' 'result' 'clear' 'quit' 'mute' 'trouble'。来る物は 'mute' だけ。rec = { clear, best 灯りの数, mura 集落, kei 見た景色の印, rank }
  var TYPE = 'rebell-akari', OYA = G.parent !== G, rec = { clear: 0, best: 0, mura: 0, kei: 0, rank: -1 }, owari = null; (function () { var q = hoji(KEY), k; if (q) for (k in rec) if (typeof q[k] === 'number' && isFinite(q[k])) rec[k] = q[k]; })();
  function okuru(ev, x) { if (!OYA) return; var m = { type: TYPE, event: ev, rec: { clear: rec.clear, best: rec.best, mura: rec.mura, kei: kazu(rec.kei), rank: rec.rank } }, k; for (k in x || {}) m[k] = x[k]; try { G.parent.postMessage(m, '*'); } catch (_) { } }
  addEventListener('message', function (e) { var d = e.data; if (OYA && e.source === G.parent && d && d.type === TYPE && d.event === 'mute') A.mute(!!d.muted); }); function kazu(b) { var n = 0; for (; b; b >>= 1) n += b & 1; return n; }

  // ================= 画面のもと =================
  function maku(n) { ['yomu', 'dai', 'hanasu', 'play', 'yasumi', 'miokuri', 'kekka'].forEach(function (c) { B.classList.toggle(c, c === n); }); B.classList.toggle('eiga', n === 'hanasu' || n === 'miokuri'); } function cls(n) { maku(n); mode = n; }
  function note(s) { var e = $('#oto'); e.textContent = s; e.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(function () { e.classList.remove('on'); }, 1500); }
  // 縦書き：1 字ずつ縦に積む（字の道具によって、縦書きの字送りがくずれるため）。伸ばす棒とかぎは横にたおし、句読点は右上へ
  function tate(e, s) { e.textContent = ''; s.split('').forEach(function (c) { var q = D.createElement('span'); q.textContent = c; if (/[ー～（）「」―]/.test(c)) q.className = 'ne'; else if (/[、。]/.test(c)) q.className = 'to'; else if (/[ゃゅょっャュョッ]/.test(c)) q.className = 'ko'; e.appendChild(q); }); }
  $$('.tate').forEach(function (e) { tate(e, e.textContent); });
  var jobs = [], jid = 0; function later(t, f) { jobs.push([t, f]); } function susumu(dt) { if (!jobs.length) return; var id = jid, a = []; jobs = jobs.filter(function (j) { j[0] -= dt; if (j[0] <= 0) { a.push(j); return false; } return true; }); a.forEach(function (j) { if (id === jid) j[1](); }); }
  function pon(e) { e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } function set(k, v, f) { if (H[k] !== v) { H[k] = v; f(v); } } var H = {};
  function keshi() { jobs = []; jid++; ha = null; iuL = []; iuT = 0; tip = null; tipL = []; doku = []; $$('#iu,#tip,#modo,#kei,#ji,#kuro').forEach(function (e) { e.classList.remove('on'); }); T.feel = ['', '']; T.lip = null; H = {}; }

  // ================= えらぶ =================
  var osoi = 0; function list() { return /^(dai|yasumi|kekka)$/.test(mode) ? $$('#' + mode + ' .erabu button').filter(function (b) { return !b.hidden; }) : []; }
  function mark(i, quiet) { var L = list(); if (!L.length) return; sel = (i + L.length) % L.length; L.forEach(function (b, k) { b.classList.toggle('on', k === sel); }); if (!quiet) A.play('move', .4); }
  function pick(a) { if (keiko) return; if (mode === 'hanasu') { if (a === 'ok') tsugi(); return; } if (mode === 'miokuri') { if (a === 'ok') isogu(); return; } if (a === 'up' || a === 'left') mark(sel - 1); else if (a === 'down' || a === 'right') mark(sel + 1); else { var b = list()[sel]; if (b) choose(b); } }
  function choose(b) {
    A.start(); if (performance.now() < osoi) return; var v = b.getAttribute('data-v'); A.play('ok', .6); if (v === 'modoru') okuru('quit'); else if (v === 'chizu') okuru('clear', { data: owari }); else if (v === 'tobu') hajime(true); else if (v === 'tobasu' || v === 're') hajime(false); else if (v === 'on') resume(); else if (v === 'dai') title(); else { if (v === 'flip') KM.flip = !KM.flip; else if (v === 'vol') KM.vol = (KM.vol + 1) % 5; else if (v === 'hoso') KM.hoso = (KM.hoso + 1) % 4; kakeru(); oboeru(KONO, KM); }
  }
  $$('.erabu button').forEach(function (b) { b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; var i = list().indexOf(b); if (i >= 0 && i !== sel) mark(i); }); b.addEventListener('click', function () { var i = list().indexOf(b); if (i < 0) return; mark(i, true); choose(b); }); });
  var KM = { flip: false, vol: 3, hoso: 0 }; (function () { var k = hoji(KONO); if (k) { KM.flip = !!k.flip; if (k.vol >= 0 && k.vol < 5) KM.vol = k.vol | 0; if (k.hoso >= 0 && k.hoso < 4) KM.hoso = k.hoso | 0; } })();
  function kakeru() { function em(v, s) { $('#yasumi [data-v="' + v + '"] em').textContent = s; } N.flip = KM.flip; A.vol([.1, .35, .65, 1, 1.25][KM.vol]); em('flip', KM.flip ? '逆' : 'ふつう'); em('vol', ['小さく', 'ひかえめ', 'すこし小', 'ふつう', '大きく'][KM.vol]); em('hoso', ['おまかせ', 'こまかい', 'ふつう', 'かるい'][KM.hoso]); T.tell({ k: 'quality', v: KM.hoso }); }

  // ================= はじめ・休み =================
  function title() { keshi(); N.clear(); T.tell({ k: 'pause', on: false }); T.tell({ k: 'title' }); cls('dai'); $('#dai [data-v="tobasu"]').hidden = !rec.clear; A.shizuka(false); A.music('m_dai'); mark(0, true); osoi = performance.now() + 300; }
  var kyu = 1, michi = [], tomo = [], R = null;      // michi = 飛んだ道、tomo = 灯りのもどった集落、R = 今回の覚え
  function hajime(mono) {
    keshi(); N.clear(); michi = []; tomo = []; R = { iu: {}, tip: {}, kyoku: '', t: 0, hiku: 0, miru: 0, kumi: 0 }; owari = null; kyu = 1; $('#kuro').classList.add('on'); cls('hanasu'); chizuE = 0; A.shizuka(false); A.music(mono ? 'm_dai' : 'm_ochi');
    later(.7, function () { T.tell({ k: 'pause', on: false }); T.tell({ k: 'start', mono: !!mono }); $('#kuro').classList.remove('on'); if (mono) hanasu(T.MAE, tobi); else { cls('play'); } });
  }
  function tobi() { A.music('m_ochi'); A.hit('nuno', .5, 0, 1.3); T.tell({ k: 'tobidasu' }); N.clear(); T.feel = ['', '']; cls('play'); }
  function pause() { if (mode !== 'play') return; cls('yasumi'); T.tell({ k: 'pause', on: true }); var K = KEYS[kind]; $('#yasumi .sosa').innerHTML = [['むき', K.U], ['紅（急降下）', K.K], ['指笛', K.F], ['見まわす', K.M], ['前を見る', K.C]].map(function (q) { return q[0] + '　' + q[1]; }).join('<br>') + (kind === 'key' ? '<br>音を消す　<kbd>M</kbd>' : ''); mark(0, true); A.play('move', .5); A.shizuka(true); }
  function resume() { cls('play'); T.tell({ k: 'pause', on: false }); N.clear(); A.shizuka(false); }

  // ================= 手引き =================
  var KEYS = { key: { U: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd>', K: '<kbd>Space</kbd>', F: '<kbd>F</kbd>', C: '<kbd>C</kbd>', M: 'おしたまま、マウスを動かす', N: 'マウスをおしたまま動かすと', D: '<kbd>C</kbd>で', T: '<kbd>Enter</kbd>' }, pad: { U: '左スティック', K: '<kbd>A</kbd>', F: '<kbd>X</kbd>', C: '右スティックを押しこむ', M: '右スティック', N: '右スティックで', D: '右スティックを押しこむと', T: '<kbd>A</kbd>' }, touch: { U: '左の輪', K: '「紅」', F: '「指笛」', C: '「前を見る」', M: '画面をなぞる', N: '画面をなぞると', D: '「前を見る」で', T: '画面をさわる' } };
  var tip = null, tipT = 0, tipL = []; function moji(s) { return s.replace(/\{(\w)\}/g, function (_, k) { return KEYS[kind][k]; }); } function teach(id, t) { if (!R || R.tip[id]) return; R.tip[id] = 1; tipL.push([id, t || 7]); }
  function tipTick(dt) { var e = $('#tip'); if (tip) { tipT -= dt; if (tipT <= 0) { tip = null; tipT = .9; e.classList.remove('on'); } } else if (tipT > 0) tipT -= dt; else if (tipL.length) { var q = tipL.shift(); tip = q[0]; tipT = q[1]; e.innerHTML = moji(T.TIP[tip]); e.classList.add('on'); } }

  // ================= ひとこと（飛んでいる間）=================
  var iuL = [], iuT = 0; function iu(id) { if (!R || R.iu[id] || iuL.length > 2) return false; R.iu[id] = 1; iuL = iuL.concat(T.IU[id]); return true; }
  function iuTick(dt) { if (iuT > 0) { iuT -= dt; if (iuT <= .35) $('#iu').classList.remove('on'); return; } var q = iuL.shift(), w, e, n; if (!q) { T.lip = null; return; } w = T.WHO[q[0]]; e = $('#iu'); n = ({ k: 'kurenai_', a: 'aoi_' })[q[0]] + q[1]; $('img', e).src = T.FACES[n] || ''; e.style.setProperty('--c', w[1]); $('b', e).textContent = w[0]; $('p', e).textContent = q[2]; e.classList.add('on'); A.play('talk', .25, 0, q[0] === 'k' ? 1.1 : .95); iuT = 2.6 + q[2].length * .085; T.lip = { w: w[2], s: T.kuchi(q[2]), t: 0 }; }

  // ================= 話 =================
  var ha = null; function hanasu(L, done) { ha = { L: L, i: -1, done: done, ba: '', n: 0, t: 0, s: 0 }; cls('hanasu'); $('#tugi span').innerHTML = moji('{T}　つぎへ'); mise(); }
  function mise() {
    var q = ha.L[++ha.i], e = $('#ji'), p = $('p', e), w; B.classList.remove('matsu'); if (!q) { var f = ha.done; ha = null; e.classList.remove('on'); T.lip = null; f(); return; }
    if (q[0] !== ha.ba) { ha.ba = q[0]; T.tell({ k: 'ba', v: q[0] }); } var o = q[4] || {}; w = T.WHO[q[1]]; T.feel = ['', '']; if (w && w[2] < 2) { T.feel[w[2]] = q[2]; T.feel[1 - w[2]] = o.o || ''; } else if (w) T.feel = [o.k || '', o.o || ''];
    e.classList.toggle('so', !w); e.style.setProperty('--c', w ? w[1] : ''); $('b', e).textContent = w ? w[0] : ''; p.textContent = ''; q[3].split('').forEach(function (c) { if (c === '\n') { p.appendChild(D.createTextNode('\n')); return; } var s = D.createElement('span'); s.textContent = c; p.appendChild(s); }); ha.S = $$('span', p); ha.n = 0; ha.t = ha.i ? -.12 : -.9; ha.s = o.s || 0; ha.q = q; e.classList.add('on'); T.lip = w && w[2] < 2 ? { w: w[2], s: T.kuchi(q[3]), t: ha.t } : null; osoi = performance.now() + 180;
  }
  function haTick(dt) {
    if (!ha || !ha.S) return; ha.t += dt; var S = ha.S, n = cl(Math.floor(ha.t / (ha.q[1] ? .052 : .085)), 0, S.length); for (; ha.n < n; ha.n++) { S[ha.n].classList.add('d'); if (ha.q[1] && ha.n % 3 === 0 && !/[、。…「」！？]/.test(S[ha.n].textContent)) A.play('talk', .16, 0, ({ k: 1.14, a: .94, h: 1.24 })[ha.q[1]]); }
    if (ha.n >= S.length) { B.classList.add('matsu'); if (ha.s) { ha.s -= dt; if (ha.s <= 0) mise(); } }
  }
  function tsugi() { if (!ha || performance.now() < osoi) return; A.start(); if (ha.n < ha.S.length) { ha.t = 99; ha.s = 0; return; } A.play('page', .25); mise(); }
  $('#tugi button').addEventListener('click', function (e) { e.stopPropagation(); if (!ha) return; var f = ha.done; keshi(); f(); }); D.addEventListener('pointerup', function (e) { if (e.target.closest && e.target.closest('button')) return; if (mode === 'hanasu') tsugi(); else if (mode === 'miokuri') isogu(); });

  // ================= Unity から =================
  T.on = function (s) {
    var L; try { L = JSON.parse(s); } catch (e) { console.error('on', s); return; } L.forEach(function (e) {
      if (Array.isArray(e)) { if (e[0] === 'ready') { IE = e[1]; ready(); } else if (e[0] === 'state') T.state = e; return; } if (T.log) T.log.push(e);
      var q = String(e).split(' '); try { if (KOTO[q[0]] && R) KOTO[q[0]](q); } catch (x) { console.error(e, x); }      // ここから誤りをもどすと、Unity ごと止まる
    });
  };
  var modoL = [], modoT = 0, KOTO = {
    // 見送りで、島じゅうの村がつぎつぎに灯る時は、音だけ。成績の地図には、二人が飛んでともした村だけを残す（つぎに、どこを飛ぶかが分かる）
    mura: function (q) { var i = +q[1], m = T.MURA[i]; if (!m || tomo.indexOf(i) >= 0) return; A.tomo(cl(.34 + m[3] / 9000, .34, .7), 0); if (owari) return; tomo.push(i); chizuE = 0; if (mode !== 'play') return; if (m[0]) modoL.push(m[0]); if (modoL.length > 3) modoL.shift(); if (tomo.length === 1) iu('hajime'); else if (m[0] === '名瀬') iu('nazeto'); if (tomo.length === 3) teach('noboru', 8); },
    nagame: function (q) { var n = T.NAGAME[+q[1]]; if (!n) return; var e = $('#kei'); tate($('b', e), n[0]); tate($('p', e), n[1]); pon(e); doke(e, 5.2); A.play('itembig', .4); chizuE = 0; },
    shizuku: function (q) { A.play('item', .5, 0, Math.pow(2, [0, 2, 4, 7, 9][(+q[1] - 1) % 5] / 12)); if (+q[1] === NS) A.play('multi', .6); },
    fue: function () { A.hit('yubi', .55); later(1.3, function () { var n = 0; for (var k = 0; k < 5; k++) if (last[30 + k * 4] >= 0 && last[33 + k * 4] < .4) n++; if (n) { A.hit('yubi', .16, -.5, .94); if (n > 1) later(.5, function () { A.hit('yubi', .12, .5, 1.06); }); later(1.2, function () { iu('fue'); }); } }); },
    kaze: function () { if (last && last[26] > 0) { A.hit('dori', .4, .3); if (!iu('tori')) { } } else if (tomo.length > 1) iu('kaze'); },
    chaku: function (q) { R.chaku = Math.max(0, +q[1]); N.clear(); A.hit('nuno', .8, 0, .7); A.music(null); iuL = []; $('#iu').classList.remove('on'); later(.1, function () { cls('hanasu'); $('#ji').classList.remove('on'); $('#tugi').style.visibility = 'hidden'; }); later(3.2, function () { A.music('m_tsuku'); }); later(4.2, function () { $('#tugi').style.visibility = ''; hanasu(T.TSUITA, miokuri); }); }
  };

  // ================= 空の上：1 コマごと =================
  var last = null, ageF = 0; T.hud = function (h) {
    if (!last) last = T.last = new Float32Array(64); last.set(h); if (mode === 'play') hyoji(h);
  };
  function hyoji(h) {
    var ph = h[0], sora = ph >= 4 && ph <= 5, i;
    set('so', sora ? 1 : ph === 2 ? 2 : 0, function (v) { ['akari', 'taka', 'chizu'].forEach(function (k) { $('#' + k).style.opacity = v === 1 ? '' : 0; }); $('#shizu').style.opacity = v ? '' : 0; });
    set('li', Math.round(h[4]), function (v) { $('#akari b').textContent = ten(v); }); set('mu', tomo.length, function (v) { $('#akari u').textContent = '集落 ' + v; if (v) { var q = $('#akari'); q.classList.remove('pika'); void q.offsetWidth; q.classList.add('pika'); } }); set('sz', h[6] | 0, function (v) { $$('#shizu i').forEach(function (e, k) { e.classList.toggle('on', k < v); }); });
    var g = Math.max(0, h[2]); set('ta', Math.round(h[1] / 10) * 10, function (v) { $('#taka .m span').innerHTML = ten(v) + '<small>m</small>'; }); var p = cl(g < 900 ? g / 900 * .55 : .55 + (1 - Math.exp(-(g - 900) / 1400)) * .45, 0, 1); $('#taka .m').style.bottom = (p * 100).toFixed(1) + '%'; set('td', g < 760, function (v) { $('#taka').classList.toggle('todoku', v); $('#taka .h').textContent = v ? '灯りが とどく' : ''; });
    // 行き先：空の港
    var W = innerWidth, Q = innerHeight, d = h[10], k = $('#kuko'), x = h[28], y = h[29], in1 = h[27] > 0 && x > .04 && x < .96 && y > .06 && y < .94; k.style.opacity = sora ? (in1 ? '' : .85) : 0; if (!in1) { var a = h[11] - h[12]; a = Math.atan2(Math.sin(a), Math.cos(a)); x = a < 0 ? .035 : .965; y = .42; k.style.setProperty('--m2', a < 0 ? '45deg' : '225deg'); } set('kh', !in1, function (v) { k.classList.toggle('hashi', v); }); k.style.transform = 'translate(' + (x * W).toFixed(1) + 'px,' + (y * Q).toFixed(1) + 'px)'; var kx = cl(x * W, 5.4 * rem, W - 5.4 * rem) - x * W; set('kx', Math.round(kx), function (v) { $('#kuko span').style.marginLeft = v + 'px'; }); var ka = (x * W + kx) / rem, kb = y * Q / rem; if (sora && dokuka(ka - 4.8, ka + 4.8, kb - .8, kb + 2.4)) k.style.opacity = 0; set('kd', d > 1500 ? Math.round(d / 500) / 2 + ' km' : Math.round(d / 20) * 20 + ' m', function (v) { $('#kuko span').textContent = '笠利の空港　' + v; });
    var m = $('#mie'), n = h[50]; oku = []; aku(x * W + kx - 4.8 * rem, y * Q + 2.6 * rem, 9.6); m.style.opacity = sora && n >= 0 && !fusagi(h[51] * W - rem, h[52] * Q, 9, W, Q) && aku(h[51] * W - rem, h[52] * Q + .6 * rem, T.NAGAME[n][0].length * 1.1 + 2.2) ? '' : 0; for (i = 0; i < 5; i++) tag(i, h[30 + i * 4], h[31 + i * 4], h[32 + i * 4], h[33 + i * 4], W, Q); if (n >= 0 && T.NAGAME[n]) { set('mn', n, function (v) { $('#mie span').textContent = T.NAGAME[v][0]; }); m.style.transform = 'translate(' + (h[51] * W).toFixed(1) + 'px,' + (h[52] * Q).toFixed(1) + 'px)'; }
  }
  // 村と景色の名は、計器・地図・ふたりのことば・手引きの上では、ひっこめる。x は左はし、w は幅（rem）
  var rem = 16; function hakaru() { rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; } hakaru(); addEventListener('resize', hakaru);
  function fusagi(x, y, w, W, Q) {
    var a = x / rem, b = a + w, t = y / rem - 2.3, s = y / rem + .7, H = Q / rem, V = W / rem, tate = Q > W, te = kind === 'touch', c = tate ? 13 : Math.min(15, .34 * H), q;
    if (a < 18 && t < 6.2 || b > V - c - 1.6 && t < c + 1.4) return true;                                 // 左上の数、右上の地図
    q = (tate ? 14 : te ? 13.2 : 1.7); if (a < 11 && s > H - q - (te ? 8 : 12.5) - 1.6 && t < H - q + .6) return true;      // 左下の高さ
    if (iuT > 0) { q = tate ? 15.8 : .046 * H; if (b > (tate ? 8 : V / 2 - 17) && a < (tate ? V : V / 2 + 17) && s > H - q - 7.4 && t < H - q + .6) return true; }
    if (tip) { q = tate ? 17 : 1.4; if (b > V / 2 - 24 && a < V / 2 + 24 && s > q && t < q + 4.6) return true; }
    return dokuka(a, b, t, s);
  }
  // 景色の名（縦書き）と、灯りのもどった村の名が出ている間は、その場所をあける
  var doku = []; function doke(e, s) { requestAnimationFrame(function () { var r = e.getBoundingClientRect(); doku = doku.filter(function (q) { return q.e !== e; }); doku.push({ e: e, a: r.left / rem - 1, b: r.right / rem + 1, t: r.top / rem - 1, s: r.bottom / rem + 1, o: performance.now() + s * 1e3 }); }); }
  function dokuka(a, b, t, s) { var n = performance.now(); return doku.some(function (q) { return n < q.o && b > q.a && a < q.b && s > q.t && t < q.s; }); }
  // 名どうしも重ねない。先に置いた名（空港、景色、近い村の順）をゆずらせない
  var oku = []; function aku(x, y, w) { var a = x / rem, b = a + w, s = y / rem; if (oku.some(function (q) { return a < q[1] && b > q[0] && Math.abs(s - q[2]) < 1.9; })) return false; oku.push([a, b, s]); return true; }
  var tags = []; function tag(i, n, x, y, f, W, Q) { var e = tags[i], q; if (n < 0 || !T.MURA[n]) { if (e.v) { e.v = 0; e.style.opacity = 0; } return; } if (e.n !== n) { e.n = n; $('span', e).textContent = T.MURA[n][0]; e.L = T.MURA[n][0].length; } e.v = 1; q = e.L * .58; e.style.opacity = fusagi(x * W - q * rem, y * Q, q * 2, W, Q) || !aku(x * W - q * rem, y * Q, q * 2) ? 0 : f > .97 ? .55 : .95; e.style.transform = 'translate(' + (x * W).toFixed(1) + 'px,' + (y * Q).toFixed(1) + 'px)'; q = Math.round(f * 50) * 2; if (e.q !== q) { e.q = q; e.B.setAttribute('stroke-dasharray', q + ' 100'); e.classList.toggle('zen', q >= 70); } }
  for (var i = 0; i < 5; i++) { var e = D.createElement('div'); e.className = 'hud mura'; e.innerHTML = '<span></span><svg viewBox="0 0 36 36"><circle class="a" cx="18" cy="18" r="15.9"/><circle class="b" cx="18" cy="18" r="15.9"/></svg>'; e.B = $('.b', e); e.style.opacity = 0; $('#tags').appendChild(e); tags.push(e); } for (i = 0; i < NS; i++) $('#shizu').appendChild(D.createElement('i'));

  // 遊びの進みぐあいで、曲・ひとこと・手引きを選ぶ
  function susumeru(dt) {
    var h = last; if (!h || !R) return; var ph = h[0], t = h[14], hi = h[13], x = h[17], z = h[18], agl = h[2], sora = ph === 4, q; R.t += dt;
    if (ph === 2) { teach('ochiru', 7); return; } if (ph === 3) { if (!R.hi) { R.hi = 1; tip = null; tipL = []; tipT = .3; $('#tip').classList.remove('on'); A.hit('nuno', 1); A.music('m_tobu1'); R.kyoku = 'm_tobu1'; later(1.0, function () { iu('hiraku'); }); } return; } if (ph < 4 || ph > 5) return;
    if (t > 3) teach('ao', 6); if (t > 11) teach('kure', 8); if (t > 20) teach('tobu', 8); if (t > 50) teach('fue', 7); if (t > 72) teach('mawasu', 7);
    q = hi < -.6 || h[10] < 9500 && hi < 2 ? 'm_tobu3' : hi < 7.2 ? 'm_tobu2' : 'm_tobu1'; if (q > R.kyoku) { R.kyoku = q; A.music(q); }
    if (agl > 950 && t > 34 && !tomo.length) { R.miru += dt; if (R.miru > 6) iu('takai'); } if (hi < 5.5 && t > 60) iu('yuhi'); if (hi < 1.0) iu('kureru'); if (hi < -2.5 && h[10] > 5000) iu('tsuki'); if (Math.hypot(x - 39240, z - 44934) < 5200 && tomo.every(function (i) { return T.MURA[i][0] !== '名瀬'; })) iu('naze'); if (z > 38000 && tomo.length >= 12 && t > 150) iu('hanbun'); if (h[10] < 9000 && z > 44000) iu('kuko'); if (h[10] < 2600) { iu('oriru'); teach('oriru', 8); }
    R.kumi -= dt; if (R.kumi <= 0) { R.kumi = 1.5; michi.push([x / 65.536, 1000 - z / 65.536]); chizuE = 0; }
    modoT -= dt; if (modoT <= 0 && modoL.length) { var m = $('#modo'); $('b', m).textContent = modoL.length > 2 ? modoL.splice(0, 2).join('　') : modoL.shift(); pon(m); doke(m, 3); modoT = 2.4; }
  }

  // ================= 小さな地図 =================
  var KI = new Path2D(T.KISHI), yama = new Image(), chizuE = 0; yama.src = T.YAMA;
  function shima(g, s, ox, oy, big, ima) {      // s = 1 の長さの点の数。big = 成績の大きな図
    g.save(); g.scale(s, s); g.translate(-ox, -oy); if (big) { g.shadowColor = 'rgba(255,214,150,.25)'; g.shadowBlur = 30; } g.fillStyle = big ? '#1d2650' : 'rgba(24,31,66,.72)'; g.fill(KI, 'evenodd'); g.shadowBlur = 0; if (big && yama.complete && yama.naturalWidth) { g.save(); g.clip(KI, 'evenodd'); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .8; g.drawImage(yama, 0, 0, 1000, 1000); g.restore(); } g.strokeStyle = 'rgba(251,244,230,.55)'; g.lineWidth = (big ? 1 : 1.2) / s; g.stroke(KI);
    if (michi.length > 1) { g.beginPath(); michi.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.strokeStyle = big ? 'rgba(207,230,255,.6)' : 'rgba(207,230,255,.75)'; g.lineWidth = (big ? 1.6 : 1.3) / s; g.setLineDash(big ? [5 / s, 4 / s] : []); g.stroke(); g.setLineDash([]); }
    T.MURA.forEach(function (m, i) { var on = tomo.indexOf(i), r = (big ? 2.2 : 1.1) + Math.sqrt(m[3]) / (big ? 15 : 40); if (on < 0) { if (big) { g.fillStyle = 'rgba(251,244,230,.28)'; g.beginPath(); g.arc(m[1], m[2], 1.8, 0, 6.3); g.fill(); } return; } if (big && on >= ima) return; r = big ? r : r / s * 1.5; var q = g.createRadialGradient(m[1], m[2], 0, m[1], m[2], r * 3.4); q.addColorStop(0, 'rgba(255,214,140,1)'); q.addColorStop(.3, 'rgba(255,180,90,.75)'); q.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = q; g.beginPath(); g.arc(m[1], m[2], r * 3.4, 0, 6.3); g.fill(); });
    g.strokeStyle = '#ffc46a'; g.lineWidth = 2 / s; g.beginPath(); g.arc(919.7, 227.7, (big ? 7 : 5) / (big ? 1 : s), 0, 6.3); g.stroke();
    g.restore();
  }
  function chizu() { var c = $('#chizu'), q = Math.min(2, G.devicePixelRatio || 1), w = Math.round(c.clientWidth * q); if (!w) return; if (c.width !== w) c.width = c.height = w; var g = c.getContext('2d'), s = w / 1000; g.clearRect(0, 0, w, w); shima(g, s, 0, 0, false); if (last && last[0] >= 2) { var x = last[17] / 65.536 * s, y = (1000 - last[18] / 65.536) * s, u = 5.4 * q; g.translate(x, y); g.rotate(last[12]); g.beginPath(); g.moveTo(0, -u * 1.5); g.lineTo(u, u); g.lineTo(0, u * .5); g.lineTo(-u, u); g.closePath(); g.fillStyle = '#fff'; g.shadowColor = '#12162c'; g.shadowBlur = 6; g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); } }

  // ================= 見送りと、成績 =================
  var misoT = 0; function miokuri() { $('#ji').classList.remove('on'); T.feel = ['', '']; cls('miokuri'); misoT = 0; seisekiTukuru(); A.music(null); later(1.0, function () { A.sfx; A.music('m_miokuri'); T.tell({ k: 'miokuri' }); later(5.5, function () { A.hit('yubi', .3, -.6, .96); }); later(8.2, function () { A.hit('yubi', .22, .6, 1.05); }); later(10.4, function () { A.hit('yubi', .16, .1, .9); }); }); }
  function isogu() { if (misoT > 9 && misoT < 29) { misoT = 29; } }
  // 灯りの数（軒）・景色・しずく・降りた所から、こよいの島の名を決める。本体の評価（C〜S）とも、この四つを対にする
  var NA = [['宵の明星', 'C'], ['流れ星', 'B'], ['天の川', 'A'], ['満天', 'S']], SHIKI = T.SHIKI = { ten: [[9000, 5000, 2000], [12, 7, 3], [18, 14, 8], [12, 40, 120]] };
  function dan(v, q, gyaku) { for (var i = 0; i < 3; i++) if (gyaku ? v <= q[i] : v >= q[i]) return 3 - i; return 0; }
  function seisekiTukuru() {
    var h = last, r = { ie: Math.round(h[4]), mura: tomo.length, kei: kazu(h[7] | 0), shizu: h[6] | 0, chaku: Math.round(R.chaku || 0), time: Math.round(h[14]) }, S = SHIKI.ten, d = [dan(r.ie, S[0]), dan(r.kei, S[1]), dan(r.shizu, S[2]), dan(r.chaku, S[3], true)], p = d[0] * 2 + d[1] + d[2] * .5 + d[3] * .5; r.dan = d; r.rank = d[0] === 3 && p >= 9.5 ? 3 : p >= 6.5 ? 2 : p >= 3.5 ? 1 : 0; owari = r;
    var shin = r.ie > rec.best; r.shin = shin && rec.clear; rec.clear = 1; rec.best = Math.max(rec.best, r.ie); rec.mura = Math.max(rec.mura, r.mura); rec.kei |= h[7] | 0; rec.rank = Math.max(rec.rank, r.rank); oboeru(KEY, rec); okuru('result', { data: r });
  }
  var kekT = 0; function kekka() {
    var r = owari, M4 = ['', '○', '◎', '花まる']; keshi(); cls('kekka'); kekT = 0; osoi = performance.now() + 900; $('#kekka [data-v="chizu"]').hidden = !OYA; $('#kekka .na b').textContent = NA[r.rank][1]; $('#kekka .na span').textContent = NA[r.rank][0];
    $('#kekka dl').innerHTML = [['返した灯り', ten(r.ie) + ' 軒'], ['見おろした景色', r.kei + ' / ' + NK], ['月のしずく', r.shizu + ' / ' + NS], ['灯りの輪まで', r.chaku + ' m']].map(function (q, i) { return '<dt>' + q[0] + '</dt><dd class="num">' + q[1] + '</dd><dd>' + M4[r.dan[i]] + '</dd>'; }).join(''); $('#kekka .kiroku').textContent = r.shin ? 'これまでで、いちばん明るい島。' : '集落 ' + r.mura + ' ／ ' + NM + '　いちばん明るかった夜　' + ten(rec.best) + ' 軒'; mark(0, true);
  }
  function kekkaTick(dt) { kekT += dt; var c = $('#kekka canvas'), q = Math.min(2, G.devicePixelRatio || 1), w = Math.round(c.clientWidth * q); if (!w) return; if (kekT > 6 && c.sumi === w) return; if (c.width !== w) c.width = c.height = w; c.sumi = kekT > 6 ? w : 0; var g = c.getContext('2d'), s = w / 1000; g.clearRect(0, 0, w, w); var n = Math.floor(cl((kekT - .6) / 4, 0, 1) * tomo.length); if (n > (c.n | 0)) A.tomo(.35, 0); c.n = n; shima(g, s, 0, 0, true, n); }

  // ================= 時間 =================
  var padWait = 0; function tick(dt) {
    if (mode !== 'yasumi') susumu(dt); A.tick(dt, last, mode === 'play' || mode === 'hanasu' || mode === 'miokuri'); if (T.lip) { T.lip.t += dt; if (T.lip.t > 30) T.lip = null; }
    if (mode === 'play') { susumeru(dt); iuTick(dt); tipTick(dt); ageF -= dt; if (ageF <= 0) { ageF = .1; chizu(); } } else if (mode === 'hanasu') haTick(dt); else if (mode === 'miokuri') { misoT += dt; if (misoT > 29 && !kyu2) { kyu2 = 1; $('#kuro').classList.add('on'); later(.9, function () { kyu2 = 0; kekka(); A.music('m_tsuku'); }); } } else if (mode === 'kekka') kekkaTick(dt);
    if (mode !== 'play' && mode !== 'yomu' && N) { N.pads(dt, true); padWait -= dt; if (N.pd && padWait <= 0) { pick(N.pd); padWait = .24; } if (!N.pd) padWait = 0; if (N.pb[0]) pick('ok'); if (N.pb[9] && mode === 'yasumi') resume(); }
  } var kyu2 = 0;
  T.poll = function (b, dt) { damari = 0; if (N) N.fill(b, dt); else b.fill(0); };
  ['hud', 'poll', 'face'].forEach(function (k) { var f = T[k], n = 0; T[k] = function (x, y, z) { try { return f(x, y, z); } catch (e) { if (!n++) console.error(k, e); return null; } }; });      // Unity から呼ばれる所。誤りをもどすと、遊びごと止まる
  var mae = 0; T.tick = tick; function loop(t) { requestAnimationFrame(loop); if (T.hold) return; var dt = Math.min(.1, (t - mae) / 1000 || 0); mae = t; tick(dt); miharu(dt); if (HAKARU) hakaru(dt); }
  // 万一、遊びの側（Unity）が止まったら、もどり方を出す
  var damari = 0, tomari = false; function miharu(dt) { if (!T.ready || D.hidden) return; damari += dt; if (!tomari && damari > (T.ayamari ? 1.5 : 8)) { tomari = true; tomatta(); } else if (tomari && damari < .2) { tomari = false; $('#komatta').hidden = true; A.pause(false); okuru('ready'); } }
  // #hakaru：自動の飛び手が、落ちる所から空港まで通す。場面ごとの速さを、題（title）へ書く
  var HAKARU = hash.indexOf('hakaru') >= 0, hk = {}; function hakaru(dt) { if (!last) return; var p = last[0] | 0; (hk[p] = hk[p] || []).push(dt * 1000); hk.t = (hk.t || 0) + dt; if (hk.t < 5) return; hk.t = 0; D.title = Object.keys(hk).filter(function (k) { return k !== 't'; }).map(function (k) { var a = hk[k].slice(10).sort(function (x, y) { return x - y; }); return k + ':' + Math.round(1000 / (a[a.length >> 1] || 1)) + '/' + Math.round(1000 / (a[Math.floor(a.length * .99)] || 1)); }).join(' ') + ' s' + last[22].toFixed(2); }
  function size() { var q = Math.min(G.devicePixelRatio || 1, 2), w = innerWidth * q, h = innerHeight * q, k = Math.min(1, Math.sqrt(3.3e6 / (w * h))); T.tell({ k: 'size', w: Math.round(w * k), h: Math.round(h * k) }); chizuE = 0; $('#kekka canvas').sumi = 0; } addEventListener('resize', function () { clearTimeout(size.t); size.t = setTimeout(size, 120); });
  var kan = [], kanMae = 0; function kakikae() { var a = kan.slice().sort(function (x, y) { return x - y; }); return a.length < 40 ? 0 : +(1000 / Math.max(1, a[Math.floor(a.length * .1)])).toFixed(1); }
  // 下稽古：計器・ひとこと・話の字・休み・成績を、読みこみの幕の裏で、遊びと同じ順に一度ずつ描かせる（page.html の .geiko）。影や色のうつりの塗りは、初めて画面に出る時にブラウザーが組み、その間、絵が止まる（Windows の Edge・Chrome）
  //   時計ではなく、こまの数で進める。Unity が塗りを組んでいる間は、こまが来ないことがあるため。30 秒は、裏に回された時の備え
  var keiko = false; function geiko(f) {
    if (!/Chrome\//.test(navigator.userAgent)) { f(); return; } var n = 0, i = 0, t1, tD, h = new Float32Array(64), k, lastM = last; keiko = true;
    [4, 820, 520, 180, 1234, 0, 3, 0, .4, 0, 5200, .3, 0, 5].forEach(function (v, j) { h[j] = v; }); h[17] = 30000; h[18] = 30000; h[27] = 1; h[28] = .5; h[29] = .35; h[50] = 0; h[51] = .7; h[52] = .3; for (k = 0; k < 5; k++) { h[30 + k * 4] = k; h[31 + k * 4] = .2 + k * .15; h[32 + k * 4] = .5; h[33 + k * 4] = k / 4; }
    var JUN = [function () { B.classList.add('geiko'); maku('play'); tomo = [0, 1, 2]; michi = [[300, 700], [400, 600], [460, 540]]; hyoji(h); last = h; chizu(); last = lastM; }, function () { var e = $('#iu'); $('img', e).src = T.FACES.aoi_smile || T.FACES[Object.keys(T.FACES)[0]] || ''; e.style.setProperty('--c', T.WHO.a[1]); $('b', e).textContent = T.WHO.a[0]; $('p', e).textContent = 'ほら、灯った。'; e.classList.add('on'); $('#tip').innerHTML = moji(T.TIP.ao); $('#tip').classList.add('on'); },
      function () { $('#modo b').textContent = T.MURA[0][0]; pon($('#modo')); tate($('#kei b'), T.NAGAME[0][0]); tate($('#kei p'), T.NAGAME[0][1]); pon($('#kei')); }, function () { var e = $('#ji'); maku('hanasu'); e.style.setProperty('--c', T.WHO.k[1]); $('b', e).textContent = T.WHO.k[0]; $('p', e).innerHTML = '<span class="d">灯りが、ひとつも無い。</span>'; e.classList.add('on'); B.classList.add('matsu'); $('#tugi span').innerHTML = moji('{T}　つぎへ'); },
      function () { B.classList.remove('matsu'); maku('yasumi'); }, function () { owari = { ie: 1234, mura: 3, kei: 5, shizu: 9, chaku: 30, time: 600, dan: [1, 2, 3, 0], rank: 2 }; kekka(); mode = 'yomu'; kekT = 4; kekkaTick(.1); }, function () { maku('dai'); }];
    function shimai() { if (!keiko) return; keiko = false; B.classList.add('geikoE'); owari = null; tomo = []; michi = []; kekT = 0; $('#kekka canvas').sumi = 0; $('#kekka canvas').n = 0; B.classList.remove('geiko'); maku('yomu'); keshi(); void B.offsetWidth; setTimeout(function () { B.classList.remove('geikoE'); f(); }, 60); }
    setTimeout(shimai, 30000); requestAnimationFrame(function () { JUN[0](); t1 = tD = performance.now(); requestAnimationFrame(miru); }); function miru() { if (!keiko) return; var t = performance.now(); n = t - t1 < 50 ? n + 1 : 0; t1 = t; if (t - tD > 150 && n >= 5 || t - tD > 450) { n = 0; tD = t; if (++i >= JUN.length) { shimai(); return; } JUN[i](); } requestAnimationFrame(miru); }
  }
  var kita = false; function ready() { if (kita) return; kita = true; T.ku('景色'); size(); kakeru(); T.tell({ k: 'hz', v: kakikae() }); requestAnimationFrame(loop); geiko(function () { title(); setTimeout(function () { B.classList.add('ready'); T.ready = true; T.ku('題'); try { G.focus(); } catch (_) { } okuru('ready'); if (HAKARU) { hajime(false); later(1, function () { T.tell({ k: 'bot', v: 1 }); }); } }, 300); }); }

  N = T.input(cv, { kind: function (k) { kind = k; B.classList.toggle('touch', k === 'touch'); if (tip) $('#tip').innerHTML = moji(T.TIP[tip]); if (ha) $('#tugi span').innerHTML = moji('{T}　つぎへ'); if (N) N.home(); }, busy: function () { return mode !== 'play'; }, menu: function () { if (mode === 'play') pause(); else if (mode === 'yasumi') resume(); }, mute: function () { A.mute(!A.muted); note(A.muted ? '音を消しました' : '音を出します'); okuru('mute', { muted: A.muted }); }, next: function () { if (mode !== 'play') pick('ok'); }, pick: pick });
  T.N = N; T.A = A; T.ui = { hajime: hajime, title: title, pause: pause, miokuri: miokuri, kekka: kekka, tsugi: tsugi, get mode() { return mode; }, get R() { return R; }, get tomo() { return tomo; }, set tomo(v) { tomo = v; }, set michi(v) { michi = v; }, get owari() { return owari; } };
  $('#bM').addEventListener('click', pause); $$('[data-v="modoru"]').forEach(function (b) { b.hidden = !OYA; }); if (hash.indexOf('touch') >= 0) { N.kind = kind = 'touch'; B.classList.add('touch'); N.home(); }
  ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { A.start(); }, true); }); D.addEventListener('visibilitychange', function () { if (D.hidden) { pause(); A.pause(true); } else A.pause(false); }); if (hash.indexOf('mute') >= 0) A.mute(true);

  // ================= 読みこみ =================
  (function () { var s = '<path d="' + T.KISHI + '" fill-rule="evenodd"/>'; T.MURA.forEach(function (m) { s += '<circle cx="' + m[1] + '" cy="' + m[2] + '" r="' + (2.6 + Math.sqrt(m[3]) / 14).toFixed(1) + '"/>'; }); $('#yomu svg').innerHTML = s; })(); var YC = $$('#yomu circle').map(function (c, i) { return [c, T.MURA[i][1] - T.MURA[i][2]]; }).sort(function (a, b) { return a[1] - b[1]; }).map(function (q) { return q[0]; });      // 南西から、北東の空港へ
  function P(v) { var n = Math.round(v * YC.length); YC.forEach(function (c, i) { c.classList.toggle('on', i < n); }); }
  function komaru(s) { var q = $('#komatta'); q.hidden = false; q.textContent = s; okuru('trouble'); } function trouble(e) { console.error(e); T.dame = String(e && e.message || e); komaru(String(e && e.message) === 'old' ? 'このブラウザーでは、動かすことができません。Chrome・Edge・Safari の新しい版でお試しください。' : '読みこめませんでした。' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。')); }
  function tomatta() { A.pause(true); komaru('表示が止まりました。' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。')); }
  cv.addEventListener('webglcontextlost', tomatta); P(.02); (function yo(t) { if (!T.ready) { requestAnimationFrame(yo); if (kanMae && t - kanMae < 200) kan.push(t - kanMae); kanMae = t; } })(0);
  if (T.misekake) T.misekake(); else T.boot(cv, P).catch(trouble);
})(window);
