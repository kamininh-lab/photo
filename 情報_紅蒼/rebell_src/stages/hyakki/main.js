// 画面のまとめ役：読みこみ → 題（むずかしさ）→ 遊び（計器・手引き・せりふ）→ 灯が消えた（負け）／弓の札（成績）。遊びの決まりと台本は Unity の側（Game・Dan）にある
(function (G) {
  'use strict';
  var T = G.HYAKKI, D = document, B = D.body, cv = $('#view'), A = T.newSound(), N, mode = 'yomu', kind = 'key', level = 1, sel = 0, padWait = 0, dan = 0, kara = 0;
  var hash = location.hash.slice(1).split(/[,-]/); T.keepPicture = hash.indexOf('keep') >= 0;
  function $(s, p) { return (p || D).querySelector(s); } function $$(s, p) { return [].slice.call((p || D).querySelectorAll(s)); }
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; } function hoji(k, d) { try { var q = JSON.parse(localStorage.getItem(k)); return q || d; } catch (_) { return d; } } function oboeru(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (_) { } }
  function tate(s) { return s.split('').map(function (c) { return '<span>' + c + '</span>'; }).join(''); }
  var NAN = ['やさしい', 'ふつう', 'むずかしい'], DAN = ['始まり', '影鬼', '影鳥', '岩鬼', '提灯', '百鬼夜行', '沖の主', '腹の中', '夜明け'], KAN = ['始', '一', '二', '三', '四', '五', '六', '七', '終'];

  // ================= 本編（REBELL）とのやりとり =================
  //   第4章の地図から開かれた時（画面いっぱいの枠の中）だけ。ひとりで開いた時は、何も送らず、「地図へもどる」も出さない。受ける側は js/90_m_zt_hyakki.js
  //   送る物 { type, event, rec, data }：'ready' 始められる、'result' 成績が決まった、'clear' 夜が明けて地図へ、'quit' 途中で地図へ、'mute'、'trouble' 表示が止まった。来る物は 'mute' だけ
  var TYPE = 'rebell-hyakki', OYA = G.parent !== G, KEY = 'rebell_hyakki1', INN = 5, rec = { inn: [], clear: 0 }, owari = null, kekkaT = 0; (function () { var q = hoji(KEY); if (q) rec = { inn: Array.isArray(q.inn) ? q.inn.filter(function (s) { return s >= 0 && s < INN; }).slice(0, INN) : [], clear: q.clear ? 1 : 0 }; })();
  function okuru(ev, x) { if (!OYA) return; var q = nokori(), m = { type: TYPE, event: ev, rec: { inn: rec.inn.length, clear: rec.clear, run: q ? q.d : 0 } }, k; for (k in x || {}) m[k] = x[k]; try { G.parent.postMessage(m, '*'); } catch (_) { } }
  addEventListener('message', function (e) { var d = e.data; if (OYA && e.source === G.parent && d && d.type === TYPE && d.event === 'mute') A.mute(!!d.muted); });      // 本編のほうで M をおした（送り返さない）

  function cls(n) { ['yomu', 'dai', 'play', 'yasumi', 'raku', 'kekka'].forEach(function (c) { B.classList.toggle(c, c === n); }); mode = n; }
  function note(s, ms) { var e = $('#oto'); e.textContent = s; e.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(function () { e.classList.remove('on'); }, ms || 1300); }

  // ================= えらぶ =================
  function list() { return /^(dai|yasumi|raku|kekka)$/.test(mode) ? $$('#' + mode + ' .erabu button').filter(function (b) { return !b.hidden; }) : []; }
  function mark(i, quiet) { var L = list(); if (!L.length) return; sel = (i + L.length) % L.length; L.forEach(function (b, k) { b.classList.toggle('on', k === sel); }); if (!quiet) A.play('pick'); }
  function pick(a, rep) { if ((a === 'left' || a === 'right') && mode === 'dai' && !$('#danE').hidden) { karaE(a === 'left' ? -1 : 1); return; } if (a === 'up' || a === 'left') mark(sel - 1); else if (a === 'down' || a === 'right') mark(sel + 1); else if (!rep) { var b = list()[sel]; if (b) choose(b); } }
  function choose(b) {
    A.start(); var v = b.getAttribute('data-v'); if ((mode === 'kekka' || mode === 'raku') && performance.now() < kekkaT) return; if (v === 'modoru') { A.play('back'); okuru('quit'); return; } if (v === 'chizu') { A.play('ok'); okuru('clear', { data: owari }); return; }
    if (mode === 'dai') { if (v === 'tsuzuki') { var q = nokori(); if (q) { start(q.l, q.d); return; } } start(+v || 0, kara); return; } if (v === 're') start(level, 0); else if (v === 'koko') start(level, dan, 1); else if (v === 'amaku') start(Math.max(0, level - 1), dan, 1); else if (v === 'on') resume(); else if (v === 'dai') title(); else konomi(v);
  }
  $$('.erabu button').forEach(function (b) { b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; var i = list().indexOf(b); if (i >= 0 && i !== sel) mark(i); }); b.addEventListener('click', function () { var i = list().indexOf(b); if (i < 0) return; mark(i, true); choose(b); }); });
  // 一度夜が明けた後は、題で、はじめる段をえらべる
  var KN = 8; KAN.slice(0, KN).forEach(function (s, i) { var e = D.createElement('i'); e.textContent = s; e.addEventListener('click', function () { kara = i; karaE(0); }); $('#danE').appendChild(e); }); function karaE(d) { kara = (kara + d + KN) % KN; $$('#danE i').forEach(function (e, i) { e.classList.toggle('on', i === kara); }); if (d) A.play('pick'); }

  // 好み：この機械に覚えておく
  var KM = { spd: 2, flip: false, hoso: 0, vol: 3, pad: true }, SPD = [.45, .7, 1, 1.4, 1.9]; (function () { var k = hoji('hyakki_konomi'); if (!k) return; if (k.spd >= 0 && k.spd < 5) KM.spd = k.spd | 0; KM.flip = !!k.flip; if (k.hoso >= 0 && k.hoso < 4) KM.hoso = k.hoso | 0; if (k.vol >= 0 && k.vol < 5) KM.vol = k.vol | 0; KM.pad = k.pad !== false; })();
  function konomi(v) { if (v === 'spd') KM.spd = (KM.spd + 1) % 5; else if (v === 'flip') KM.flip = !KM.flip; else if (v === 'hoso') KM.hoso = (KM.hoso + 1) % 4; else if (v === 'vol') KM.vol = (KM.vol + 1) % 5; else if (v === 'pad') KM.pad = !KM.pad; else return; kakeru(); oboeru('hyakki_konomi', KM); A.play('ok'); }
  function kakeru() { function em(v, s) { $('#yasumi [data-v="' + v + '"] em').textContent = s; } N.speed = SPD[KM.spd]; N.flip = KM.flip; N.padOff = !KM.pad; A.vol([.18, .4, .7, 1, 1.25][KM.vol]); em('spd', ['とても遅い', '遅い', 'ふつう', '速い', 'とても速い'][KM.spd]); em('flip', KM.flip ? '逆' : 'ふつう'); em('hoso', ['自動', '細かい', 'ふつう', '軽い'][KM.hoso]); em('vol', ['とても小さい', '小さい', 'ふつう', '大きい', 'とても大きい'][KM.vol]); em('pad', KM.pad ? 'つかう' : 'つかわない'); T.tell({ k: 'quality', v: KM.hoso }); }

  // ================= つづき・はじめ・休み =================
  // つづき：始めた段と、むずかしさだけを、この機械に覚えておく（本編のセーブには、さわらない）
  var han = 0; /* han = 途中の段から始めた */ function nokori() { var q = hoji('hyakki_tsuzuki'); return q && q.d > 0 && q.d < 8 && q.l >= 0 && q.l < 3 ? q : null; }
  function title() { T.tell({ k: 'title' }); keshi(); cls('dai'); var q = nokori(), b = $('#tuzu'); b.hidden = !q; if (q) b.querySelector('small').textContent = KAN[q.d] + 'の段　' + DAN[q.d] + '（' + NAN[q.l] + '）'; $('#danE').hidden = !rec.clear; kara = 0; karaE(0); mark(q ? 0 : list().indexOf($('#dai [data-v="' + level + '"]')), true); A.shizuka(false); A.music('dai'); A.pause(false); N.free(); }
  function start(v, at, keep) { level = v; dan = at; keshi(); if (!keep) han = at > 1 ? 1 : 0; cls('play'); N.clear(); T.tell({ k: 'start', level: v, dan: at, keep: keep ? 1 : 0 }); N.grab(); A.pause(false); A.shizuka(false); A.play('go'); if (dan === 1 || dan === 7) kyoku(at); }
  /** せりふ・手引き・幕を、みな消す */
  function keshi() { B.classList.remove('bamen'); bamen = false; $('#koto').classList.remove('on'); $('#tip').classList.remove('on'); $('#tobasu').classList.remove('on'); $('#danna').classList.remove('go'); $('#kiete').classList.remove('on'); $('#huse').classList.remove('on'); renE.className = ''; tipT = kotoT = tobasuT = huseT = renT = itaT = 0; H = {}; }
  function pause() { if (mode !== 'play') return; cls('yasumi'); $('#yasumi [data-v="pad"]').hidden = !N.pad && KM.pad; T.tell({ k: 'pause', on: 1 }); N.free(); mark(0, true); A.play('back'); A.shizuka(true); }
  function resume() { cls('play'); T.tell({ k: 'pause', on: 0 }); N.clear(); N.grab(); A.play('ok'); A.shizuka(false); }
  function kyoku(d) { A.music(['hajime', 'yoru', 'yoru', 'oku', 'oku', 'hyakki', 'nushi', 'hara', 'yoake'][d] || 'dai'); }

  // ================= 手引き =================
  var KEYS = { key: { H: '<kbd>左クリック</kbd>', F: '<kbd>Space</kbd>', L: '<kbd>Shift</kbd>', I: '<kbd>Q</kbd>', Y: '<kbd>右クリック</kbd>', M: 'マウス', N: '<kbd>Enter</kbd>' }, pad: { H: '<kbd>RT</kbd>', F: '<kbd>LB</kbd>', L: '<kbd>LT</kbd>', I: '<kbd>X</kbd>', Y: '<kbd>B</kbd>', M: 'スティック', N: '<kbd>A</kbd>を長く押す' }, touch: { H: '<kbd>弓</kbd>', F: '<kbd>伏</kbd>', L: '<kbd>息</kbd>', I: '<kbd>閃</kbd>', Y: '<kbd>戻</kbd>', M: '画面をなぞる指', N: 'ここにふれる' } };
  // Unity から来る手引きに、いまの道具の押しかたを添える
  var SOE = { '長く押し': '{H}を押して、引ききったらはなす。{M}で、ねらいも矢も曲がる', '紅く光る': '{L}を押している間、息をとめて、ゆっくり見える', '横にならん': '飛んでいる間に{H}で、矢は速くなる。{Y}で、手もとへ戻る', '最後の一本': '{M}で曲げて、口の中へ', '前は、どこ': '{M}を大きく動かすと、矢はぐるりとまわりこむ' }, tipS = '', tipT = 0, tipK = null;
  function moji(s) { var K = KEYS[kind]; return s.replace(/\{(\w)\}/g, function (_, k) { return K[k]; }); }
  function tip(s, so) { var k, e = $('#tip'); if (so === undefined) { so = ''; for (k in SOE) if (s.indexOf(k) === 0) so = SOE[k]; } tipK = [s, so]; e.innerHTML = s + (so ? '<small>' + moji(so) + '</small>' : ''); e.classList.add('on'); tipT = 5.5 + (s.length + so.length) * .05; }
  var WHY = ['岸に着いた魔物が、灯をひとつずつ消していきます。', '急所を射ぬくと、矢は止まらずに先へ進みます。ならんだ魔物は、一本でまとめて。', '息をとめれば、まわりがゆっくりになります。', '引ききってすぐに放すと、刹那の矢。速く、遠くまで伸びます。', '画面のはしの朱い矢じりは、いちばん近い魔物のいるほうです。'];

  // ================= せりふ =================
  var KAO = ['通常', '軽口', 'とぼける', '挑発', '思案', '驚き', '困惑', 'ため息', '警戒', '詠唱', '本気', '沈黙'], kotoT = 0;
  function koto(k, t, s) { var e = $('#koto'), i = Math.max(0, KAO.indexOf(k === '困る' ? '困惑' : k)); $('#kao i').style.backgroundPosition = (i % 6) * 20 + '% ' + (i > 5 ? 100 : 0) + '%'; $('span', e).textContent = t; e.classList.add('on'); e.classList.toggle('shiz', dan === 8 && k === '沈黙'); kotoT = s; if (!/^…+。?$/.test(t)) A.hanasu(t, k === '沈黙' || k === '本気'); }
  // 場面を飛ばす：二度おす
  var tobasuT = 0, bamen = false; function tobasuE() { $('#tobasu').innerHTML = (tobasuT > 0 ? 'もう一度' : '') + moji('{N}') + (kind === 'touch' ? 'と、場面を飛ばす' : 'で、場面を飛ばす'); } function tobasu() { if (mode !== 'play' || !bamen) return; var e = $('#tobasu'); if (tobasuT > 0) { tobasuT = 0; e.classList.remove('on'); T.tell({ k: 'skip' }); A.play('ok'); return; } tobasuT = 2.8; e.classList.add('on'); tobasuE(); }

  // ================= Unity から =================
  T.on = function (s) {
    var L; try { L = JSON.parse(s); } catch (e) { console.error('on', s); return; } L.forEach(function (e) {
      if (e[0] === 'ready') { setTimeout(ready, 0); return; } if (e[0] === 'state') { T.state = e; return; } if (T.log) T.log.push(e); if (mode !== 'play') return; try { if (e[0] === 'oto') A.ev(e[1], e[2], e[3], e[4]); else if (KITA[e[0]]) KITA[e[0]](e); } catch (x) { console.error(e[0], x); }      // ここから誤りをもどすと、Unity ごと止まる
    });
  };
  var itaT = 0, huseT = 0, renT = 0, renE = $('#ren p'), cutMo = 1;
  var KITA = {
    te: function (e) { tip(e[1]); }, iu: function (e) { koto(e[1], e[2], e[3]); }, damaru: function () { $('#koto').classList.remove('on'); kotoT = 0; },
    dan: function (e) { dan = e[1]; B.classList.toggle('nushi', dan === 6); keshi0(); kyoku(dan); if (dan > 0 && dan < 8) { oboeru('hyakki_tsuzuki', { d: dan, l: level }); var q = $('#danna'); q.firstChild.innerHTML = tate(DAN[dan]); q.lastChild.innerHTML = tate(KAN[dan] + 'の段'); danMachi = 1; if (dan === 7) danMachi = .2; } },
    danOwari: function () { $('#tip').classList.remove('on'); A.play('owari'); }, ren: function (e) { var n = e[1]; A.ren(n); if (n < 2) return; renE.lastChild.textContent = n < 11 ? '一二三四五六七八九十'[n - 1] + '体' : n + '体'; renE.className = ''; void renE.offsetWidth; renE.className = 'on'; renT = 1.5; },
    kieta: function (e) { itaT = .8; var i = $$('#akari i')[e[1]]; if (i) { i.classList.remove('ima'); void i.offsetWidth; i.classList.add('ima'); } var k = $('#kiete'); k.textContent = e[1] ? '灯が、ひとつ消えた' : ''; k.classList.remove('on'); void k.offsetWidth; k.classList.add('on'); },
    abunai: function () { huseT = 1.5; $('#huse').innerHTML = moji('{F}') + 'を押して、伏せる'; $('#huse').classList.add('on'); A.play('abunai'); }, itai: function () { itaT = 1; huseT = .01; }, kawashita: function () { huseT = .01; },
    man: function () { tip('呪弓一閃が、使える', '{I}で構え、印をつけた急所を、まとめて射ぬく'); }, mada: function () { if (kind !== 'touch') A.play('pick'); }, issenTe: function () { tip('札がみちた。呪弓一閃', '{I}で構え、急所をなぞって印をつける。{H}で放つ'); },
    make: function () { $('#tip').classList.remove('on'); A.music('make'); later(3.0, function () { cls('raku'); N.free(); kekkaT = performance.now() + 500; $('#raku .w').textContent = WHY[makeN++ % WHY.length]; $('#raku [data-v="amaku"]').hidden = level === 0; mark(0, true); }); },
    result: function (e) { seiseki(e); }
  }, makeN = 0, danMachi = 0, jobs = []; function later(t, f) { jobs.push([t, f]); } function keshi0() { renE.className = ''; $('#tip').classList.remove('on'); $('#huse').classList.remove('on'); huseT = 0; jobs = []; }

  // ================= 成績：弓の札 =================
  var INS = ['島の灯を、五つとも守った', '一本の矢で、五体つづけて射ぬいた', '倒した魔物の八割を、急所で射ぬいた', 'やり直さずに、夜明けまで通した', 'むずかしい夜を、明かした'], KURAI = ['見習射手', '月夜の射手', '名手', '弓の名人', '弓の鬼', '百鬼一矢'], HITO = ['また、月のきれいな夜に。', 'いい弦の音だったよ。', '腕を上げたね。いや、お世辞じゃなく。', 'やるねぇ。冗談のほうは、まだまだだけど。', 'これは困った。教えることが、もう無い。', '……一本の矢で、よくここまで。'];
  function seiseki(e) {
    var t = e[1], ak = e[2], ky = e[3], ta = Math.max(1, e[4]), rm = e[5], ya = e[6], ut = Math.max(1, e[7]), at = e[8], nan = e[10], on = [ak >= 5, rm >= 5, ky / ta >= .8, !ya && !han, nan === 2], n = on.filter(Boolean).length; rec.clear = 1; on.forEach(function (o, i) { if (o && rec.inn.indexOf(i) < 0) rec.inn.push(i); }); oboeru(KEY, rec); oboeru('hyakki_tsuzuki', null);
    owari = { time: Math.round(t), akari: ak, kyusho: ky, tao: e[4], ren: rm, yari: ya, utsu: e[7], ataru: at, level: nan, inn: n, kurai: KURAI[n], han: han }; okuru('result', { data: owari }); N.free(); $('#satsu h2').textContent = '与論の夜　' + NAN[nan] + (han ? '（途中の段から）' : ''); $('#kurai').textContent = KURAI[n];
    $('#satsu dl').innerHTML = [['倒した魔物', e[4] + '<small>体</small>'], ['急所', Math.round(ky / ta * 100) + '<small>％</small>'], ['最多貫き', rm + '<small>体</small>'], ['時間', Math.floor(t / 60) + '<small>分</small>' + ('0' + Math.floor(t % 60)).slice(-2) + '<small>秒</small>']].map(function (q) { return '<div><dt>' + q[0] + '</dt><dd class="num">' + q[1] + '</dd></div>'; }).join('');
    $('#in').innerHTML = INS.map(function (s, i) { return '<li class="' + (on[i] ? 'on' : '') + '">' + s + '</li>'; }).join(''); $('#satsu .hito').textContent = '「' + HITO[n] + '」'; cls('kekka'); kekkaT = performance.now() + 900; mark(0, true); A.play('koto');
  }

  // ================= 計器：Unity が 1 コマごとに送る数を、変わった所だけ描く =================
  var H = {}, E = {}; ['nerai', 'iki', 'abu', 'ya', 'nokori', 'nushi', 'fuda', 'fudaK', 'mado', 'ita', 'bI', 'yL', 'yR', 'kyori', 'akari'].forEach(function (k) { E[k] = $('#' + k); }); var wa = $('#nerai .wa'), nS = $('#nerai small'), ikiI = $('#iki i'), yaI = $('#ya i'), yaS = $('#ya svg'), fuI = $('#fuda i'), bII = $('#bI i'), abU = $('#abu u'), abB = $('#abu b'), noB = $('#nokori b'), nuP = $('#nushi p'), akE = $$('#akari i'), KK = [];
  (function () { for (var i = 0; i < 8; i++) { var e = D.createElement('div'); e.className = 'hud kk'; e.innerHTML = '<svg viewBox="-50 -50 100 100"><path d="M0-34L34 0L0 34L-34 0Z"/><circle r="5" fill="currentColor" stroke="none" style="color:#fff"/></svg>'; $('#kks').appendChild(e); KK.push(e); } })();
  function set(k, v, f) { if (H[k] !== v) { H[k] = v; f(v); } } function oku(e, x, y, s) { e.style.transform = 'translate(' + (x * innerWidth).toFixed(1) + 'px,' + (y * innerHeight).toFixed(1) + 'px)' + (s ? ' scale(' + s.toFixed(2) + ')' : ''); } function miseru(k, e, on) { set('v' + k, on, function () { e.style.opacity = on ? '' : '0'; }); }
  T.hud = function (h) {
    T.last = T.last || new Float32Array(64); T.last.set(h.subarray ? h.subarray(0, 64) : h); if (mode !== 'play') return; var mo = h[2] | 0, ute = mo === 2, tobu = mo === 3, iss = mo === 5, i;
    set('bm', mo === 1 || mo === 8, function (v) { bamen = v; B.classList.toggle('bamen', v); tobasuT = 0; $('#tobasu').classList.remove('on'); if (v) tobasuE(); });
    set('ak', h[5] | 0, function (v) { akE.forEach(function (e, k) { e.classList.toggle('k', k >= v); }); });
    miseru('no', E.nokori, h[10] > 0 && !tobu); set('nn', h[10] | 0, function (v) { noB.textContent = v; }); miseru('nu', E.nushi, h[17] > 0 && dan === 6); set('nh', (h[16] | 0) + '/' + (h[17] | 0), function () { nuP.innerHTML = ''; for (i = 0; i < h[17]; i++) { var e = D.createElement('i'); if (i >= h[16]) e.className = 'k'; nuP.appendChild(e); } });
    // ねらいと、引き
    miseru('ne', E.nerai, ute || iss); if (ute || iss) {
      var hk = iss ? 1 : h[3], ka = !iss && h[4] > 0, se = ka && h[4] <= .30; set('hk', Math.round(hk * 40) / 40, function (v) { var d = ((1 - v) * 26).toFixed(1); E.yL.setAttribute('transform', 'translate(-' + d + ')'); E.yR.setAttribute('transform', 'translate(' + d + ')'); });
      set('nk', (iss ? 3 : h[18]) + (ka ? ' kai' : '') + (se ? ' setu' : '') + (ka && h[4] > 4.5 ? ' huru' : ''), function (v) { E.nerai.className = 'hud k' + v; }); set('ky', h[18] > 0 && !iss ? Math.round(h[19]) : 0, function (v) { E.kyori.textContent = v ? v + ' m' : ''; }); set('kt', se ? '刹那' : iss ? '' : h[18] === 1 ? '堅い' : h[18] === 3 ? '急所' : '', function (v) { nS.textContent = v; });
    }
    set('ik', h[15] < .995 || h[27] > 0, function (v) { E.iki.style.opacity = v ? '1' : '0'; }); set('iw', Math.round(h[15] * 50) / 50, function (v) { ikiI.style.transform = 'scaleX(' + v + ')'; });
    // 矢
    miseru('ya', E.ya, tobu || mo === 6); set('yw', Math.round((mo === 6 ? h[25] : h[7]) * 200) / 200, function (v) { yaI.style.transform = 'scaleX(' + v + ')'; yaS.style.transform = 'translateX(' + (v * E.ya.offsetWidth).toFixed(1) + 'px)'; });
    var md = tobu ? .55 : h[27] > 0 ? .8 : ute && h[3] > .4 ? .34 * h[3] : 0; set('md', Math.round(md * 20) / 20, function () { }); E.mado.style.opacity = (madoV += (md - madoV) * .2).toFixed(3);
    // 急所の印
    var n = (ute || tobu) && level < 2 || iss ? Math.min(8, h[31] | 0) : 0; for (i = 0; i < 8; i++) { var on = i < n, e = KK[i], q = 32 + i * 4; if (on) { var z = h[q + 2]; oku(e, h[q], h[q + 1], cl(110 / z, .5, 1.25)); set('kc' + i, h[q + 3] > 0, function (v) { e.classList.toggle('tojiru', !v); }); } set('ko' + i, on ? 1 : 0, function (v) { e.style.opacity = v ? '.9' : '0'; }); }
    // 外にいる、近い魔物
    var ab = ute && h[13] > 0 && h[14] < 180; miseru('ab', E.abu, ab); if (ab) { var dx = h[11] - .5, dy = h[12] - .5, k = Math.max(Math.abs(dx) / .45, Math.abs(dy) / .36, .001), an = Math.atan2(dy * innerHeight, dx * innerWidth).toFixed(2); oku(E.abu, .5 + dx / k, .5 + dy / k); set('aa', an, function (v) { abU.style.transform = 'rotate(' + v + 'rad)'; }); set('am', Math.round(h[14] / 2) * 2, function (v) { abB.textContent = v + ' m'; }); }
    // 呪弓一閃
    var ga = Math.round(cl(h[6] / 100, 0, 1) * 50) / 50, mn = h[6] >= 100; miseru('fu', E.fuda, dan >= 5 && dan < 7); set('ga', ga, function (v) { fuI.style.transform = bII.style.transform = 'scaleY(' + v + ')'; }); set('mn', mn && dan >= 5, function (v) { E.fuda.classList.toggle('man', v); E.bI.classList.toggle('man', v); E.fudaK.innerHTML = v ? moji('{I}') : ''; }); set('bi', dan >= 5 && dan < 7, function (v) { E.bI.style.display = v ? '' : 'none'; });
  };
  var madoV = 0;
  T.poll = function (b, dt) { damari = 0; if (tapOff) { N.lift('hiku', 'tap'); tapOff = 0; } if (N) N.fill(b, dt); else b.fill(0); if (tapNow) { tapNow = 0; tapOff = 1; } };
  var tapNow = 0, tapOff = 0; ['hud', 'poll'].forEach(function (k) { var f = T[k], n = 0; T[k] = function (x, y, z) { try { return f(x, y, z); } catch (e) { if (!n++) console.error(k, e); return null; } }; });      // Unity から呼ばれる所。誤りをもどすと、遊びごと止まる

  // ================= 時間 =================
  function tick(dt) {
    var h = T.last, p = mode === 'play' && h; A.tick(dt, { mode: mode, ya: p && h[2] === 3 ? 1 : 0, hiku: p && h[2] === 2 ? h[3] : 0, iki: p && h[27] > 0, akari: h ? h[5] : 5, hara: p && h[2] === 6, cut: bamen, ren: h ? h[8] : 0 });
    itaT = Math.max(0, itaT - dt * 1.7); set('it', mode === 'play' ? Math.round(itaT * 20) / 20 : 0, function (v) { E.ita.style.opacity = v; });
    if (mode === 'play') {
      if (tipT > 0 && !bamen) { tipT -= dt; if (tipT <= 0) $('#tip').classList.remove('on'); } if (kotoT > 0) { kotoT -= dt; if (kotoT <= 0 && !bamen) $('#koto').classList.remove('on'); } if (tobasuT > 0) { tobasuT -= dt; if (tobasuT <= 0) { $('#tobasu').classList.remove('on'); tobasuE(); } } if (huseT > 0) { huseT -= dt; if (huseT <= 0) $('#huse').classList.remove('on'); } if (renT > 0) { renT -= dt; if (renT <= 0) renE.className = 'de'; }
      if (danMachi > 0 && !(h && h[2] === 1)) { danMachi -= dt * 5; if (danMachi <= 0) { var q = $('#danna'); q.classList.remove('go'); void q.offsetWidth; q.classList.add('go'); A.play('dan'); } } var L = jobs; L.forEach(function (j) { j[0] -= dt; }); jobs = L.filter(function (j) { return j[0] > 0; }); L.forEach(function (j) { if (j[0] <= 0) j[1](); });
    }
    if (mode !== 'play' && N && mode !== 'yomu') { N.menuPad(dt); padWait -= dt; if (N.pd && padWait <= 0) { pick(N.pd); padWait = .22; } if (!N.pd) padWait = 0; if (N.pb[0]) pick('ok'); if (N.pb[9] && mode === 'yasumi') resume(); } else if (mode === 'play' && bamen && N.pad && N.held('hiku')) { padL += dt; if (padL > .9) { padL = -9; tobasuT = 1; tobasu(); } } else padL = 0;
  }
  var padL = 0, last = 0; T.tick = tick; function loop(t) { requestAnimationFrame(loop); if (T.hold) return; var dt = Math.min(.1, (t - last) / 1000 || 0); last = t; tick(dt); miharu(dt); if (HAKARU) hakaru(dt); }
  // 万一、遊びの側（Unity）が止まったら、もどり方を出す。Unity は 1 コマごとに T.poll を呼ぶので、画面が動いているのに声がしない時間で分かる
  var damari = 0, tomari = false; function miharu(dt) { if (!T.ready || D.hidden) return; damari += dt; if (!tomari && damari > (T.ayamari ? 1.5 : 8)) { tomari = true; tomatta(); } else if (tomari && damari < .2) { tomari = false; $('#komatta').hidden = true; A.pause(false); okuru('ready'); } }
  // #hakaru：速さを測る。自動の遊び役が始まりから夜明けまで通し、段ごとの速さを題（title）へ書く
  var HAKARU = hash.indexOf('hakaru') >= 0, hk = { t: 0, a: [], r: {}, d: -2 };
  function hakaru(dt) {
    if (!T.ready || hk.r.owari) return; hk.t += dt; hk.a.push(dt * 1000); var d = mode === 'dai' ? -1 : mode === 'play' ? dan : 9; if (d === hk.d && hk.t < 700) return; if (hk.a.length > 30 && hk.d > -2) { var a = hk.a.slice(8).sort(function (x, y) { return x - y; }), m = a.reduce(function (x, y) { return x + y; }, 0) / a.length; hk.r[hk.d < 0 ? 'dai' : 'd' + hk.d] = [+(1000 / m).toFixed(1), +a[Math.floor(a.length * .95)].toFixed(1), +a[Math.floor(a.length * .99)].toFixed(1), +a[a.length - 1].toFixed(0), a.length, T.last ? +T.last[21].toFixed(2) : 0]; } hk.a = []; hk.d = d;
    if (d === 9 || hk.t >= 700) { hk.r.hako = [cv.width, cv.height, innerWidth, innerHeight, G.devicePixelRatio]; hk.r.yomi = Math.round(T.readyAt || 0); hk.r.mode = mode; hk.r.byou = Math.round(hk.t); try { var g = D.createElement('canvas').getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'); hk.r.gpu = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { } hk.r.owari = 1; } D.title = 'HAKARU ' + JSON.stringify(hk.r);
  }

  function size() { var q = Math.min(G.devicePixelRatio || 1, 2), w = innerWidth * q, h = innerHeight * q, k = Math.min(1, Math.sqrt(3.3e6 / (w * h))); w = Math.round(w * k); h = Math.round(h * k); T.tell({ k: 'size', w: w, h: h }); H = {}; }
  addEventListener('resize', function () { clearTimeout(size.t); size.t = setTimeout(size, 120); });
  // 画面の書きかえが、1 秒に何回か。読みこみの間の、短い方の間かくで数え、遊びの側へ伝える（リモート接続や低電力では 30 回ほどで、絵を粗くしても速くならない）
  var kan = [], kanMae = 0; function kakikae() { var a = kan.slice().sort(function (x, y) { return x - y; }); return a.length < 40 ? 0 : +(1000 / Math.max(1, a[Math.floor(a.length * .1)])).toFixed(1); }
  var ycV = 0; function P(v) { ycV = Math.max(ycV, v); yumi(ycV); } function yumi(v) { var x = -30 - 46 * v; $('#yoT').setAttribute('d', 'M-30-88L' + x + ' 0L-30 88'); $('#yoA').setAttribute('transform', 'translate(' + (-46 * v) + ')'); }
  // 下稽古：読みこみの幕の裏で、計器と、魔物・主・腹の中を一度ずつ描かせる。初めて出る時に塗りを組む重い仕事を、遊びの前に済ませる
  function geiko(f) {
    var JUN = [[1, 200], [3, 200], [5, 700], [6, 700], [7, 120], [8, 400]], i = -1, koma = 0, owa = false; renE.lastChild.textContent = '三体'; B.classList.add('geiko'); function shimai() { if (owa) return; owa = true; B.classList.remove('geiko'); T.tell({ k: 'bot', on: 0 }); T.tell({ k: 'title' }); setTimeout(f, 60); } setTimeout(shimai, 30000);
    (function miru() { if (owa) return; if (--koma > 0) { requestAnimationFrame(miru); return; } if (++i >= JUN.length) { shimai(); return; } T.tell({ k: 'start', level: 0, dan: JUN[i][0] }); if (JUN[i][0] < 8) T.tell({ k: 'skip' }); T.tell({ k: 'bot', on: 1 }); T.tell({ k: 'step', n: JUN[i][1] }); koma = 5; requestAnimationFrame(miru); })();
  }
  function ready() { size(); kakeru(); T.hz = kakikae(); T.tell({ k: 'hz', v: T.hz }); requestAnimationFrame(loop); geiko(function () { kakeru(); /* 下稽古は重いので、その間に下がった絵の細かさを、はじめから見なおす */ T.last = null; B.classList.add('ready'); T.ready = true; T.readyAt = performance.now(); title(); try { G.focus(); } catch (_) { } okuru('ready'); if (HAKARU) setTimeout(function () { start(1, 0); T.tell({ k: 'bot', on: 1 }); }, 6500); }); }

  N = T.input(cv, { nolock: function () { if (!T.noLock) { T.noLock = true; note('この画面では、マウスをつかまえられません。ブラウザーで開くと、なめらかにねらえます', 6000); } }, kind: function (k) { kind = k; B.classList.toggle('touch', k === 'touch'); B.classList.toggle('pad', k === 'pad'); if (tipK && tipT > 0) tip(tipK[0], tipK[1]); H.mn = undefined; if (bamen) tobasuE(); }, busy: function () { return mode !== 'play'; }, menu: function () { if (mode === 'play') pause(); else if (mode === 'yasumi') resume(); }, mute: function () { A.start(); A.mute(!A.muted); note(A.muted ? '音を消しました' : '音を出しました'); okuru('mute', { muted: A.muted }); }, next: tobasu, pick: pick });
  if (hash.indexOf('nograb') >= 0) N.noGrab = true; T.N = N; T.A = A; T.ui = { start: start, title: title, pause: pause, seiseki: seiseki, get mode() { return mode; } }; $('#bM').addEventListener('click', pause); $('#tobasu').addEventListener('click', tobasu);
  cv.addEventListener('pointerdown', function (e) { if (bamen && mode === 'play' && e.pointerType !== 'mouse') { N.press('hiku', 'tap'); tapNow = 1; } });      // 場面の間は、画面にふれると、つぎのせりふへ
  $$('.oya').forEach(function (b) { b.hidden = !OYA; }); if (hash.indexOf('touch') >= 0 || G.matchMedia && matchMedia('(pointer:coarse)').matches) { kind = 'touch'; N.kind = 'touch'; B.classList.add('touch'); }
  ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { A.start(); }, true); });      // iPhone では、指を離した時でないと音が始まらない事がある
  D.addEventListener('visibilitychange', function () { if (D.hidden) { pause(); A.pause(true); } else A.pause(false); }); if (hash.indexOf('mute') >= 0) A.muted = true;

  // ================= 読みこみ =================
  function komaru(s) { var q = $('#komatta'); q.hidden = false; q.textContent = s; N.free(); okuru('trouble'); }
  function trouble(e) { console.error(e); komaru(String(e && e.message) === 'old' ? 'このブラウザーでは、動かすことができません。Chrome・Edge・Safari の新しい版でお試しください。' : '読みこみの途中で止まりました。' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。')); }
  function tomatta() { A.pause(true); komaru('表示が止まりました。' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。') + 'とちゅうの段は、残っています。'); }
  cv.addEventListener('webglcontextlost', tomatta); P(.02); (function yo(t) { if (!T.ready) { requestAnimationFrame(yo); if (kanMae && t - kanMae < 200) kan.push(t - kanMae); kanMae = t; } })(0);
  // 音は、読みこみと並べて少しずつ作る（作り終わる前に始めても、出来た物から足される）
  var otoI = 0; (function go() { var L = A.jobs, t = performance.now(); do { if (otoI < L.length) L[otoI++](); } while (otoI < L.length && performance.now() - t < (T.ready ? 7 : 24)); if (otoI < L.length) setTimeout(go, T.ready ? 24 : 4); else T.sounds = true; })();
  T.boot(cv, P).catch(trouble);
})(window);
