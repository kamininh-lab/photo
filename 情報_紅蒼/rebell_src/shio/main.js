// 画面のまとめ役：読みこみ → 題（難しさ）→ 遊び（計器・手引き）→ 結果。遊びの決まりは Unity の側（Rules）にある
(function (G) {
  'use strict';
  var T = G.SHIO, D = document, B = D.body, cv = $('#view'), A = T.newSound(), N, mode = 'yomu', kind = 'key', level = 1, sel = 1, fake = false, padWait = 0;
  var hash = location.hash.slice(1).split(/[,-]/); T.keepPicture = hash.indexOf('keep') >= 0;
  function $(s, p) { return (p || D).querySelector(s); } function $$(s, p) { return [].slice.call((p || D).querySelectorAll(s)); }
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  var KURAI = ['新月', '三日月', '半月', '満月', '青月'], NAN = ['やさしい', 'ふつう', '月蝕'];

  // ================= 本編（REBELL）とのやりとり =================
  //   第3章の地図から開かれた時（画面いっぱいの枠の中）だけ。ひとりで開いた時は、何も送らず、「地図へもどる」も出さない。受ける側は js/90_m_zc_shio.js
  //   送る物 { type, event, rec, data }：'ready' 始められる、'result' 結果が決まった、'clear' 夜が明けて地図へ、'quit' 途中で地図へ、'mute'、'trouble' 表示が止まった。来る物は 'mute' だけ
  var TYPE = 'rebell-hikishio', OYA = G.parent !== G, KEY = 'rebell_hikishio1', rec = { mem: 0, clear: 0 }, owari = null, kekkaT = 0; try { var kq = JSON.parse(localStorage.getItem(KEY)); if (kq) rec = { mem: cl(kq.mem | 0, 0, 9), clear: kq.clear ? 1 : 0 }; } catch (_) { }
  function okuru(ev, x) { if (!OYA) return; var q = nokori(), m = { type: TYPE, event: ev, rec: { mem: rec.mem, clear: rec.clear, run: q ? q.a : 0 } }, k; for (k in x || {}) m[k] = x[k]; try { G.parent.postMessage(m, '*'); } catch (_) { } }
  /** いちばん多く集めた光の記憶と、登りきったか。この機械に覚えて、地図の説明に出す */
  function kiroku(mem, clear) { rec.mem = Math.max(rec.mem, mem | 0); if (clear) rec.clear = 1; try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (_) { } }
  addEventListener('message', function (e) { var d = e.data; if (OYA && e.source === G.parent && d && d.type === TYPE && d.event === 'mute') A.mute(!!d.muted); });      // 本編のほうで M をおした（送り返さない）

  // ================= 月の絵：f = 0（新月）〜1（満月）、ao = 青月 =================
  function michi(r) { return r < 1 ? .2 * r : r < 2 ? .2 + .3 * (r - 1) : Math.min(1, .5 + .5 * (r - 2)); }   // 位 → 見える形（三日月 .2、半月 .5、満月 1）
  function moon(c, f, ao) {
    var g = c.getContext('2d'), W = c.width, R = W * .36, x, k; g.clearRect(0, 0, W, W); g.save(); g.translate(W / 2, W / 2); var q = g.createRadialGradient(0, 0, R * .8, 0, 0, W / 2); q.addColorStop(0, ao ? 'rgba(90,190,255,.75)' : 'rgba(150,215,255,' + (.12 + .4 * f) + ')'); q.addColorStop(1, 'rgba(90,170,255,0)'); g.fillStyle = q; g.fillRect(-W / 2, -W / 2, W, W);
    g.fillStyle = 'rgba(8,14,56,.82)'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = 'rgba(190,232,255,.55)'; g.lineWidth = W * .007; g.stroke();
    if (f > .005) { g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); k = 1 - 2 * f; g.ellipse(0, 0, Math.abs(k) * R, R, 0, Math.PI / 2, -Math.PI / 2, k > 0); g.closePath(); q = g.createLinearGradient(-R, -R, R, R); q.addColorStop(0, ao ? '#e6fbff' : '#ffffff'); q.addColorStop(1, ao ? '#38a6ff' : '#a9d6ff'); g.fillStyle = q; g.fill(); g.clip(); g.fillStyle = ao ? 'rgba(24,92,214,.28)' : 'rgba(86,128,214,.24)'; [[-.3, -.3, .3], [.25, -.05, .22], [-.1, .4, .26], [.42, .42, .13], [.3, -.55, .15], [-.55, .15, .14]].forEach(function (a) { g.beginPath(); g.arc(a[0] * R, a[1] * R, a[2] * R, 0, 7); g.fill(); }); } g.restore();
    if (ao) { g.save(); g.translate(W / 2, W / 2); g.rotate(-.42); g.strokeStyle = 'rgba(200,240,255,.9)'; g.lineWidth = W * .012; g.beginPath(); g.ellipse(0, 0, W * .48, W * .11, 0, -.32, Math.PI + .32); g.stroke(); g.restore(); }
  }
  // 月の刃の三つの形：0 三日月の双刃、1 半月の弓、2 満月の輪
  var KATA = ['三日月の双刃', '半月の弓', '満月の輪'];
  function yaiba(c, f, on) {
    var g = c.getContext('2d'), W = c.width, k, a; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); g.setTransform(W / 108, 0, 0, W / 108, W / 2, W / 2); g.shadowColor = on ? 'rgba(110,200,255,1)' : 'rgba(3,6,28,.9)'; g.shadowBlur = W * (on ? .13 : .05); g.lineCap = 'round'; g.fillStyle = g.strokeStyle = on ? '#f4fcff' : '#cfe6ff';
    if (f === 0) for (k = 0; k < 2; k++) { g.save(); g.rotate(k * Math.PI - .42); g.translate(-15, 0); g.beginPath(); g.arc(0, 0, 33, -1.45, 1.45); g.quadraticCurveTo(27, 12, 21, 0); g.quadraticCurveTo(27, -12, Math.cos(1.45) * 33, -Math.sin(1.45) * 33); g.closePath(); g.fill(); g.restore(); }
    else if (f === 1) { g.save(); g.rotate(-.35); g.beginPath(); g.arc(-12, 0, 39, -1.5, 1.5); g.quadraticCurveTo(22, 21, 20, 0); g.quadraticCurveTo(22, -21, -12 + Math.cos(1.5) * 39, -Math.sin(1.5) * 39); g.closePath(); g.fill(); g.lineWidth = 2; g.beginPath(); g.moveTo(-9, -38); g.lineTo(-22, 0); g.lineTo(-9, 38); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(-22, 0); g.lineTo(38, 0); g.stroke(); g.beginPath(); g.moveTo(48, 0); g.lineTo(34, -7); g.lineTo(38, 0); g.lineTo(34, 7); g.closePath(); g.fill(); g.restore(); }
    else { g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 31, 0, 7); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.stroke(); for (k = 0; k < 4; k++) { a = k * Math.PI / 2 + .4; g.save(); g.rotate(a); g.beginPath(); g.moveTo(33, -8); g.quadraticCurveTo(46, -4, 47, 6); g.quadraticCurveTo(40, 2, 33, 6); g.closePath(); g.fill(); g.restore(); } }
  }
  function cls(n) { ['yomu', 'dai', 'play', 'yasumi', 'kekka'].forEach(function (c) { B.classList.toggle(c, c === n); }); mode = n; }
  function note(s, ms) { var e = $('#oto'); e.textContent = s; e.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(function () { e.classList.remove('on'); }, ms || 1300); }

  // ================= えらぶ =================
  function list() { return mode === 'dai' ? $$('#dai .erabu button').filter(function (b) { return !b.hidden; }) : mode === 'yasumi' ? $$('#yasumi .erabu button').filter(function (b) { return !b.hidden; }) : mode === 'kekka' ? $$('#kekka .erabu button').filter(function (b) { return !b.hidden; }) : []; }
  function mark(i, quiet) { var L = list(); if (!L.length) return; sel = (i + L.length) % L.length; L.forEach(function (b, k) { b.classList.toggle('on', k === sel); }); if (!quiet) A.play('pick'); }
  function pick(a, rep) { if (a === 'up' || a === 'left') mark(sel - 1); else if (a === 'down' || a === 'right') mark(sel + 1); else if (!rep) { var b = list()[sel]; if (b) choose(b); } }
  function choose(b) { A.start(); var v = b.getAttribute('data-v'); if (mode === 'kekka' && performance.now() < kekkaT) return; if (v === 'modoru') { A.play('back'); okuru('quit'); return; } if (v === 'chizu') { A.play('ok'); okuru('clear', { data: owari }); return; } if (mode === 'dai') { if (v === 'tsuzuki') { var q = nokori(); if (q) { start(q.l, q.a, false, q.m); return; } } start(+v || 0); return; } if (v === 're') start(level); else if (v === 'koko') start(level, areaNow, true); else if (v === 'eye' || v === 'fol' || v === 'spd' || v === 'flip' || v === 'pad') { if (v === 'eye') KM.mild = !KM.mild; else if (v === 'fol') KM.fol = (KM.fol + 1) % 3; else if (v === 'spd') KM.spd = (KM.spd + 1) % 5; else if (v === 'pad') KM.pad = !KM.pad; else KM.flip = !KM.flip; kamera(true); A.play('ok'); } else if (v === 'on') resume(); else if (v === 'dai') title(); }
  $$('.erabu button').forEach(function (b) { b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; var i = list().indexOf(b); if (i >= 0 && i !== sel) mark(i); }); b.addEventListener('click', function (e) { var i = list().indexOf(b); if (i < 0) return; mark(i, true); choose(b); }); });

  // カメラの好み：この機械に覚えておく。はじめは、酔いにくい「おだやか」
  var KM = { mild: true, fol: 1, spd: 2, flip: false, pad: true }, SPD = [.45, .7, 1, 1.4, 1.9]; try { var ks = JSON.parse(localStorage.getItem('shio_kamera')); if (ks) { KM.mild = ks.mild !== false; if (ks.spd >= 0 && ks.spd < 5) KM.spd = ks.spd | 0; KM.flip = !!ks.flip; KM.pad = ks.pad !== false; if (ks.fol >= 0 && ks.fol < 3) KM.fol = ks.fol | 0; } } catch (_) { }
  function kamera(save) { N.speed = SPD[KM.spd]; N.flip = KM.flip; N.padOff = !KM.pad; $('#yasumi [data-v="pad"] em').textContent = KM.pad ? 'つかう' : 'つかわない'; T.tell({ k: 'eye', mild: KM.mild, follow: KM.fol }); $('#yasumi [data-v="fol"] em').textContent = ['なし', 'ゆっくり', 'しっかり'][KM.fol]; B.classList.toggle('odayaka', KM.mild); $('#yasumi [data-v="eye"] em').textContent = KM.mild ? 'おだやか（酔いにくい）' : '迫力（揺れあり）'; $('#yasumi [data-v="spd"] em').textContent = ['とても遅い', '遅い', 'ふつう', '速い', 'とても速い'][KM.spd]; $('#yasumi [data-v="flip"] em').textContent = KM.flip ? '逆' : 'ふつう'; if (save) try { localStorage.setItem('shio_kamera', JSON.stringify(KM)); } catch (_) { } }
  function title() { T.tell({ k: 'title' }); maku(); cls('dai'); tuzuki(); mark(list().indexOf($('#dai [data-v="' + level + '"]')), true); A.music('yoru'); A.pause(false); N.free(); A.play('back'); }
  // つづき：たどり着いた場だけを、この機械に覚えておく（本編のセーブには、さわらない）
  var BA = [['渚の庭', '潮の引いた庭。見上げれば、塔'], ['潮の間', '深い水と、消えた足場'], ['月の玉の間', '二つの台座と、二つの月'], ['月鏡の間', '三枚の鏡が、光を待っている'], ['潮守りの座', '潮守りの影が、目を覚ます'], ['月の座', 'だれかが、先に立っている']], TAKA = [0, 19, 36, 56, 76, 100], MEM = 9, areaNow = 0, tochu = false;
  function nokori() { try { var q = JSON.parse(localStorage.getItem('shio_tsuzuki_to')); return q && q.a > 0 && q.a < 6 && q.l >= 0 && q.l < 3 ? q : null; } catch (_) { return null; } }
  function nokosu(a) { try { if (a > 0) localStorage.setItem('shio_tsuzuki_to', JSON.stringify({ l: level, a: a, m: T.last ? T.last[26] | 0 : 0 })); else localStorage.removeItem('shio_tsuzuki_to'); } catch (_) { } }
  function tuzuki() { var q = nokori(), b = $('#tuzu'); b.hidden = !q; if (q) b.querySelector('small').textContent = BA[q.a][0] + '（' + NAN[q.l] + '）'; }
  function start(v, at, keep, mem) { level = v; areaNow = at || 0; if (!keep) tochu = !!at; jobs = []; tipReset(); var o = { k: 'start', level: v, area: areaNow, keep: !!keep }; if (mem) o.mem = mem; T.tell(o); cls('play'); N.clear(); N.grab(); A.pause(false); A.play('go'); A.music(areaNow === 5 ? 'none' : 'ikusa'); hpWas = 1; rankWas = -1; ended = 0; maku(); if (!keep) ochi = 0; takasa = TAKA[areaNow]; $('#moji').classList.remove('go'); }
  /** 帯・言葉・結びの印を、みな外す */
  function maku() { ['misero', 'musubi', 'fureta', 'asa', 'uke'].forEach(function (c) { B.classList.remove(c); }); $('#koto').classList.remove('on'); $('#nanoru').classList.remove('go'); uke = -1; }
  function pause() { if (mode !== 'play' || ended) return; cls('yasumi'); $('#yasumi [data-v="pad"]').hidden = !N.pad && KM.pad; T.tell({ k: 'pause', on: true }); N.free(); mark(0, true); A.play('back'); }
  function resume() { cls('play'); T.tell({ k: 'pause', on: false }); N.clear(); N.grab(); A.play('ok'); }
  /** まんなかの大きな字。場の名が出ている間なら、場の名は早めに消す（同じ高さに重なって、どちらも読めなくなる） */
  function big(s) {
    var e = $('#moji'), b = $('#bana'); e.textContent = s; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go');
    try { b.getAnimations().forEach(function (a) { if (a.playState === 'running' && a.currentTime < 3108) { a.currentTime = 3108; a.playbackRate = 4; } }); } catch (x) { b.classList.remove('go'); }
  }

  // ================= 結果 =================
  function kanji(t) { return Math.floor(t / 60) + '分' + ('0' + Math.floor(t % 60)).slice(-2) + '秒'; }
  function kekka(r) {
    // 位は、最高の位・受けた傷・かかった時間で決める。とちゅうの層から登った時は、満月まで（青月は、はじめから登りきった時だけ）
    var s = r.ok ? cl(r.top + (r.hurts === 0 ? 1 : r.hurts > 8 ? -1 : 0) + (r.clock > 1800 ? -1 : 0), 0, tochu ? 3 : 4) : 0, c = $('#kekka canvas'), best = null; try { best = +localStorage.getItem('shio_to_' + level) || null; if (r.ok && !tochu && (!best || r.clock < best)) localStorage.setItem('shio_to_' + level, r.clock); } catch (_) { }
    moon(c, r.ok ? michi(s) : 0, s === 4); $('#kekka .tsuki b').textContent = KURAI[s]; $('#kekka h2').textContent = r.ok ? '夜が、明けた' : '潮が、満ちてしまった'; if (r.ok) { nokosu(0); kiroku(r.mem, true); owari = { rank: s, top: r.top, hurts: r.hurts, fall: ochi, mem: r.mem, time: Math.round(r.clock), lv: level, half: tochu }; okuru('result', { data: owari }); } $('#kekka [data-v="koko"]').hidden = !!r.ok; $('#kekka [data-v="chizu"]').hidden = !OYA || !r.ok; $('#kekka [data-v="modoru"]').hidden = !OYA || !!r.ok; var L = [['難しさ', NAN[level]]];
    if (r.ok) L.push(['かかった時間', kanji(r.clock) + (tochu ? '（つづきから）' : best && r.clock < best ? '（いちばん速い）' : '')], ['受けた傷', r.hurts + '回'], ['足をふみ外した', ochi + '回'], ['いちばん高い位', KURAI[r.top]], ['光の記憶', r.mem + ' / ' + MEM]); else L.push(['たどり着いた場', BA[areaNow][0]], ['登った高さ', Math.round(takasa) + ' m'], ['海へ帰した影', r.freed + ''], ['受けた傷', r.hurts + '回']);
    $('#kekka ul').innerHTML = L.map(function (q) { return '<li>' + q[0] + '<span class="num">' + q[1] + '</span></li>'; }).join(''); $('#kekka .hito').textContent = r.ok ? (r.mem < MEM ? '光の記憶が、あと' + (MEM - r.mem) + 'つ、塔のどこかで光っています。九つそろえて夜明けをむかえると……。' : s >= 4 ? '' : tochu && s === 3 ? '海から頂まで、ひと息に登りきれば、月は、もっと青く満ちます。' : r.hurts > 3 ? '影の目が光ってから刃が届くまでに、かわす間があります。' : '同じ技をくり返さず、混ぜて斬ると、位が早く満ちます。') : WHY[lastHit] || '';
    B.classList.toggle('asa', !!r.ok); B.classList.remove('musubi', 'fureta', 'misero');
    cls('kekka'); kekkaT = performance.now() + 900; mark(0, true); N.free(); A.music(r.ok ? 'nagi' : 'yoru');
  }
  var WHY = { 4: 'もうひとりのルイは、ルイと同じ三つの形で戦います。刃が光ったら、かわしてから斬り返してください。弓を引いた時は、横へ。', 5: 'もうひとりのルイの青い月は、輪が広がる前に離れるか、かわしの間に抜けてください。', 6: '跳ぶ前に、つぎの足場の動きを一度見てください。空中でも、もう一度跳べます。', 3: '潮守りの影の盾は、斬っても通りません。蹴りか青い月で崩してから、斬ってください。', 0: '小さな影は、目が光ったすぐ後に跳びかかってきます。横へかわしてください。', 1: '海月の光の玉は、斬れば撃ち返せます。', 2: '大きな影は、振りかぶりが長い相手です。輪が届く前に、跳ぶか、かわしてください。' }, lastHit = 0, ended = 0, fell = 0, hurts = 0, ochi = 0, takasa = 0;

  // ================= 手引き：やってみて、できたら次へ =================
  var KEYS = { key: { L: '<kbd>左クリック</kbd>', H: '<kbd>右クリック</kbd>', J: '<kbd>Space</kbd>', D: '<kbd>Shift</kbd>', K: '<kbd>F</kbd>', Q: '<kbd>Q</kbd>', F: '<kbd>C</kbd>', V: '<kbd>V</kbd>' }, pad: { L: '<kbd>X</kbd>', H: '<kbd>Y</kbd>', J: '<kbd>A</kbd>', D: '<kbd>B</kbd>', K: '<kbd>RB</kbd>', Q: '<kbd>LB</kbd>', F: '<kbd>LT</kbd>', V: '右スティックを押すこと' }, touch: { L: '<kbd>斬</kbd>', H: '<kbd>強</kbd>', J: '<kbd>跳</kbd>', D: '<kbd>避</kbd>', K: '<kbd>蹴</kbd>', Q: '<kbd>月</kbd>', F: '<kbd>形</kbd>', V: '右側を二度たたくこと' } };
  var TIPS = [
    { w: 1, s: '{L}で斬る。つづけて押すと、四つの技がつながる', n: 4, on: function (e) { return e[0] === 'Swing' && /^n/.test(e[1]); } },
    { w: 1, s: '{H}で打ち上げる。押したままなら、ルイもいっしょに跳ぶ', n: 1, on: function (e) { return e[0] === 'Swing' && /^h/.test(e[1]); } },
    { w: 1, s: 'カメラは、{V}でルイの背中へもどる', n: 99, on: function () { return false; }, max: 7 },
    { w: 2, s: '影の目が光ったら、{D}でかわす。ぎりぎりなら、時が遅くなる「月の間」', n: 1, on: function (e) { return e[0] === 'Dodge'; } },
    { w: 2, s: '{K}で蹴る。三つめの蹴りは、月をえがいて宙を返る。空中なら流星蹴り', n: 2, on: function (e) { return e[0] === 'Swing' && /^(k|ryu)/.test(e[1]); }, max: 14 },
    { w: 11, s: '海月の光の玉は、斬ると撃ち返せる', n: 1, on: function (e) { return e[0] === 'Swat'; }, max: 9 },
    { w: 21, s: '大きな影は、白い線が尽きるまでひるまない。{J}で跳び、{H}で月ごと落ちる', n: 1, on: function (e) { return e[0] === 'Slam' || e[0] === 'Break'; }, max: 12 },
    { w: 31, s: 'ちがう技、ちがう形を混ぜるほど、月が満ちる', n: 1, on: function (e) { return e[0] === 'Rank' && e[5] >= 3; }, max: 9 }], tipI = 0, tipN = 0, tipT = 0, tipGap = 0, waveNow = 0, ask = null, askT = 0;
  // しかけの手がかり（しばらく進まない時に、Unity の側から名前で来る）。答えではなく、見る所と、使う技だけを言う
  var ASK = {
    seal: ['帳をとじている封じ石は、刃を通さない。{K}で蹴りくだく', 'Seal'], noboru: ['塔の外を、上へ。{J}で跳び、空中でもう一度跳べる。ふちに手が届けば、よじ登る', 'Jump2'], spring: ['泉に立つと、青い月が満ちていく', 'Full'], blue: ['青い月が満ちた。{Q}で放つと、消えた足場が月明かりに浮かぶ', 'Blue'], cross: ['足場の月は、少しずつ欠けていく。欠けきる前に、{J}で渡って、塔の露台へ', 'Gate'],
    mirror: ['光の筋が、鏡で止まっている。鏡を{K}で蹴ると、向きが変わる', 'Mirror'], orb: ['月の玉は、蹴ると転がる。光の柱が立つ台座へ', 'Orb'], boss: ['月の盾は、刃をはじく。{K}か青い月で崩して、斬る', 'Break'], kick: ['刃では動かない。{K}で蹴ってみる', ''],
    bell: ['宙に浮く、月の鈴。跳んで{K}で蹴ると、体がはね上がる。鈴から鈴へ', 'Bell'], jet: ['潮の輪に乗ると、少しおくれて潮が噴き上がる。そのまま、上へ', 'Jet', 1], lift: ['月の舟が、塔をめぐって登っていく。{J}で乗る。振り子は{D}でかわすか、弓で射ると、しばらく止まる', ''], blink: ['月明かりの段は、満ちては欠ける。消える前に、つぎの段へ', ''], crumb: ['ひびの光る段は、乗ると崩れる。立ち止まらず、つぎへ', ''], otose: ['ふちに立つ影は、{K}で塔の外へ蹴り落とせる', ''],
    bow: ['半月の弓。{L}で射る。{H}を押して引き、<nobr>矢じりの月</nobr>が満ちたら放す。形は{F}で変わる', ''], mato: ['アーチの中で、三つの月が眠っている。弓で射れば、目を覚ます', 'Mato'], jun: ['順がある。空の月は、どう満ちていく？', 'Solve'], step: ['遠くの月を弓で射ると、しばらくの間だけ、段があらわれる', 'Mato'],
    ring: ['満月の輪。{L}で大きく払い、{H}で投げる。まわる輪は、影を引きよせる', ''], plate: ['つぎの石が遠い。満月の輪なら、跳んでいる間に{H}で、足もとに月を開ける', 'Plate'],
    ushio: ['海が、塔を巻いて上がってくる。頂へ。水色の月を射れば、潮が少し引く', 'Area'], ochita: ['落ちても、最後に立っていた石へもどる', ''], todome: ['ひざをついた。とどめを刺すなら、いま', 'Melt'], osame: ['斬っても、また立ち上がる。……刃を、下ろしてみる', 'Sheath'], ayumu: ['そばへ、歩いていく', 'Touch'] };
  function tipReset() { tipI = 0; tipN = tipT = 0; tipGap = 1.6; waveNow = 0; ask = null; $('#tip').classList.remove('on'); hurts = fell = 0; ochitaN = 0; } var ochitaN = 0;
  function tipHtml(q) { var K = KEYS[kind]; return q.s.replace(/\{(\w)\}/g, function (_, k) { return K[k]; }); }
  function tipTick(dt) {
    var e = $('#tip'), q = TIPS[tipI]; if (ask) { askT += dt; if (askT > 8.5) askOff(); return; } if (tipGap > 0) { tipGap -= dt; return; } if (!q) return; if (waveNow > q.w) { tipNext(); return; } if (waveNow < q.w) return; if (!e.classList.contains('on')) { e.innerHTML = tipHtml(q); e.classList.add('on'); tipT = 0; tipN = 0; } tipT += dt; if (q.max && tipT > q.max) tipNext();
  }
  function askOn(n) { if (!ASK[n]) return; ask = ASK[n]; askT = 0; tipN = 0; var e = $('#tip'); e.innerHTML = tipHtml({ s: ask[0] }); e.classList.add('on'); }
  function askOff() { ask = null; tipGap = .6; $('#tip').classList.remove('on'); }
  function tipNext() { $('#tip').classList.remove('on'); tipI++; tipN = 0; tipGap = .7; }
  function tipOn(e) { if (ask) { if (e[0] === ask[1] && (ask[2] === undefined || e[5] === ask[2])) askT = Math.max(askT, 7.6); return; } var q = TIPS[tipI]; if (q && $('#tip').classList.contains('on') && q.on(e) && ++tipN >= q.n) { tipGap = .4; tipNext(); } }

  // ================= Unity から =================
  T.on = function (s) {
    var L; try { L = JSON.parse(s); } catch (e) { console.error('on', s); return; } if (typeof L[0] === 'string') L = [L];
    L.forEach(function (e) {
      var n = e[0]; if (n === 'ready') { ready(); return; } if (n === 'state') { T.state = e; return; } if (T.log) T.log.push(e);
      if (n === 'Clear') { A.ev('Clear', '', 0, 5); ended = 1; var r = { ok: true, top: e[2], clock: e[3], hurts: e[4], freed: e[5], mem: kazu(e[7]) }; later(1.8, function () { kekka(r); }); return; }
      try { A.ev(n, e[1], e[2], e[3], e[4], e[5], e[6]); tipOn(e); var f = DEKI[n]; if (f) f(e[5], e[1], e[6], e[4]); } catch (x) { console.error(n, x); }      // ここから誤りをもどすと、Unity ごと止まる
    });
  };
  /** 出来事ごとの、画面の動き。f(i, 字, j, a) */
  var DEKI = {
    Hurt: function () { itaT = 1; hurts++; }, Wind: function (i, s, j) { lastHit = j; }, Shot: function () { lastHit = 1; }, Ferry: function () { fell++; }, Rank: function () { var k = $('#kurai'); k.classList.remove('up'); void k.offsetWidth; k.classList.add('up'); }, Perfect: function () { big('月の間'); }, Break: function () { big('崩れた'); }, Full: function () { big('青い月が、満ちた'); },
    Wave: function (i) { if (i === 9) { big('影が、集まってくる'); return; } waveNow = areaNow * 10 + i; if (areaNow === 5) { A.music('kage'); B.classList.add('misero'); later(3, function () { B.classList.remove('misero'); }); } },
    Area: function (i) { areaNow = i; waveNow = i * 10; nokosu(i); bana(BA[i]); if (i === 5 || ask === ASK.plate) askOff(); if (i === 5) A.music('none'); }, Tip: function (i, s) { askOn(s); }, Gate: function (i) { if (i === 4) return; big('帳が、上がった'); if (!i) later(1.4, function () { askOn('noboru'); }); },
    Tide: function (i) { if (!i) { A.music('ushio'); big('海が、上がってくる'); later(1.6, function () { askOn('ushio'); }); } }, Drown: function () { ochi++; lastHit = 6; if (!ochitaN++ && ochi === 1 && !ask) askOn('ochita'); }, Mote: function (i, s, j) { kiroku(j); if (j >= MEM) big('光の記憶が、そろった'); else note('光の記憶　' + j + ' / ' + MEM, 2400); },
    Dead: function () { ended = 2; A.music('none'); var f = fell, u = hurts; later(2.8, function () { kekka({ ok: false, freed: f, hurts: u, top: 0, clock: 0 }); }); },
    // 刃の形：変えた時（j = 0）と、新しい形を手にした時（j = 1）。手にする場面は、計器を消し、ひとことと、名のりだけ
    Form: function (i, s, j, a) { if (j === 1) { pikaT = 1; askOff(); B.classList.add('misero', 'uke'); $('#nanoru').classList.remove('go'); uke = i; later(.75, function () { if (uke === i) DEKI.Say(0, 'uke' + i); }); later(2.75, function () { if (uke === i) nanoru(KATA[i]); }); } else if (!a) { var c = kataC[i]; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); } },
    // 結び：刃を納める → 歩みよる → 手がとどく → 夜明け
    Sheath: function () { A.music('ayumi'); askOff(); later(7, function () { if (!B.classList.contains('fureta')) askOn('ayumu'); }); }, Touch: function () { B.classList.add('fureta', 'misero'); askOff(); }, Dawn: function () { A.music('nagi'); },
    Say: function (i, s) { var q = KOTO[s], e = $('#koto'); if (!q) return; e.textContent = q[0]; e.classList.toggle('kage', !!q[1]); e.classList.add('on'); var n = ++kotoN; later(q[2], function () { if (n === kotoN) e.classList.remove('on'); }); }
  }, kotoN = 0, uke = -1, KOTO = { uke1: ['……遠い光にも、これなら、とどく。', 0, 2.1], uke2: ['……まるい月。ひとりで持つには、少し、重いね。', 0, 2.1], kazoeru: ['数えていた人は、もう、いないのに', 1, 4.4], ikanaide: ['行かないで', 1, 3.8], kurenai: ['……紅。', 0, 2.3], aoi: ['……蒼。', 0, 4.4] };
  function kazu(v) { var n = 0; v = v | 0; while (v) { n += v & 1; v >>= 1; } return n; }
  function nanoru(s) { A.play('mitiru'); var e = $('#nanoru'); e.innerHTML = s.split('').map(function (c) { return '<i>' + c + '</i>'; }).join(''); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
  function bana(q) { var e = $('#bana'); e.firstChild.textContent = q[0]; e.lastChild.textContent = q[1]; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
  var jobs = []; function later(t, f) { jobs.push([t, f]); }
  // ---- 計器：1 コマごと ----
  var hpWas = 1, hpLag = 1, rankWas = -1, rankDraw = -1, itaT = 0, pikaT = 0, waveWas = -1, H = {}; ['hp', 'toh', 'oo', 'kurai', 'mato', 'yokoL', 'yokoR', 'usiro', 'ma', 'ita', 'pika', 'ao', 'kioku'].forEach(function (i) { H[i] = $('#' + i); }); var hpU = $('#hp u'), hpS = $('#hp s'), ooU = $('#oo i u'), ooE = $('#oo em u'), kc = $('#kurai canvas'), kb = $('#kurai b'), rankNow = 0, moonNow = 0, last = 0, aoWas = -1, aoT = null, memWas = -1, ooWas = -1, aoC = $('#ao canvas'), aoS = $('#ao span'), bA = $('#bA'), alive = 0, high = 0, sea = -1, tohU = [], tohE = $('#toh em'), tohS = $('#toh s'), tohB = $('#toh b span'), mWas = -1, kataC = $$('#kata canvas'), kataB = $('#kata b'), kataW = -1, giftW = false; TAKA.forEach(function (y) { var u = D.createElement('u'); u.style.bottom = y + '%'; tohE.parentNode.insertBefore(u, tohE); tohU.push(u); });
  function set(e, k, v) { if (e['_' + k] !== v) { e['_' + k] = v; e.style[k] = v; } }
  T.hud = function (h) {
    T.last = T.last || new Float32Array(40); T.last.set(h.subarray ? h.subarray(0, 40) : h); if (mode !== 'play') return; var p = h[0] / h[1], r = h[2], ri = Math.min(4, Math.floor(r)); rankNow = h[6] > 0 ? r : r * .35; moonNow = h[3]; hpLag = p > hpLag ? p : hpLag + (p - hpLag) * .06; set(hpU, 'transform', 'scaleX(' + p.toFixed(3) + ')'); set(hpS, 'transform', 'scaleX(' + hpLag.toFixed(3) + ')'); H.hp.classList.toggle('low', p < .3 && p > 0);
    H.kurai.classList.toggle('on', r > .15); var f = Math.round(michi(r) * 60) / 60; if (f !== rankDraw || ri !== rankWas) { rankDraw = f; moon(kc, f, ri === 4); } if (ri !== rankWas) { rankWas = ri; kb.textContent = KURAI[ri]; H.kurai.classList.toggle('ao', ri === 4); }
    // 塔の高さ：ルイの印と、追ってくる潮
    alive = h[6]; high = h[29]; sea = h[30]; if (high > takasa && high < 104) takasa = high; if (h[4] !== waveWas) { waveWas = h[4]; tohU.forEach(function (u, i) { u.className = i < h[4] ? 'on' : ''; }); } var hm = cl(Math.round(high), 0, 100); if (hm !== mWas) { mWas = hm; tohB.textContent = hm; } set(tohE, 'bottom', cl(high, 0, 101).toFixed(1) + '%'); set(tohS, 'height', (sea > 0 ? cl(sea, 0, 100) : 0).toFixed(1) + '%'); H.toh.classList.toggle('oi', sea > 0 && high - sea < 9); B.classList.toggle('musubi', h[31] > 0 && ended !== 1);
    var bt = h[23] > 0, bv = bt ? h[23] : h[22], bk = Math.round(bv * 40) + (bt ? 100 : 0); if (bk !== aoWas) { aoWas = bk; moon(aoC, Math.max(.02, Math.round(bv * 40) / 40), bt || h[22] >= 1); var fu = !bt && h[22] >= 1; H.ao.classList.toggle('full', fu); bA.classList.toggle('full', fu); } var at = bt ? '足場が見える' : h[22] >= 1 ? 'q' + kind : ''; if (at !== aoT) { aoT = at; aoS.innerHTML = at[0] === 'q' ? KEYS[kind].Q + 'で放つ' : at; }
    if (h[26] !== memWas) { memWas = h[26]; var ms = ''; for (var mi = 0; mi < MEM; mi++) ms += '<i' + (memWas >> mi & 1 ? ' class="on"' : '') + '></i>'; H.kioku.innerHTML = ms; if (areaNow) nokosu(areaNow); }
    var o = h[13] >= 0; if (o && h[28] !== ooWas) { ooWas = h[28]; $('#oo b').textContent = ['大きな影', '潮守りの影', 'もうひとりのルイ'][ooWas] || ''; } if (H.oo.hidden === o) H.oo.hidden = !o; if (o) { set(ooU, 'transform', 'scaleX(' + h[13].toFixed(3) + ')'); set(ooE, 'width', (h[14] * 100).toFixed(1) + '%'); }
    var m = h[15] > 0; if (H.mato.hidden === m) H.mato.hidden = !m; if (m) H.mato.style.transform = 'translate(' + (h[16] * innerWidth).toFixed(1) + 'px,' + ((1 - h[17]) * innerHeight).toFixed(1) + 'px)';
    // 刃の形：手に入れた分だけならべ、いまの形を光らせる。手にする場面が終わったら（とばした時も）、計器をもどす
    var fk = h[32] + h[33] * 4; if (fk !== kataW) { kataW = fk; B.classList.toggle('kata', h[33] > 1); B.classList.toggle('kata3', h[33] > 2); kataC.forEach(function (c, i) { var on = i === h[32]; c.hidden = i >= h[33]; c.classList.toggle('on', on); yaiba(c, i, on); }); kataB.textContent = KATA[h[32]]; }
    var gi = h[36] >= 0; if (gi !== giftW) { giftW = gi; if (!gi) { B.classList.remove('misero', 'uke'); $('#koto').classList.remove('on'); if (uke > 0 && !$('#nanoru').classList.contains('go')) nanoru(KATA[uke]); uke = -1; } }
    set(H.yokoL, 'opacity', h[18] < 0 ? '1' : '0'); set(H.yokoR, 'opacity', h[18] > 0 ? '1' : '0'); set(H.usiro, 'opacity', h[19] > 0 ? '1' : '0'); set(H.ma, 'opacity', h[3] > 0 ? '1' : '0');
  };
  T.poll = function (b, dt) { damari = 0; if (N) N.fill(b, dt); else b.fill(0); };
  ['hud', 'poll', 'face'].forEach(function (k) { var f = T[k], n = 0; T[k] = function (x, y, z) { try { return f(x, y, z); } catch (e) { if (!n++) console.error(k, e); return null; } }; });      // Unity から呼ばれる所。誤りをもどすと、遊びごと止まる（顔の絵が一枚描けなくても、前の絵のまま続ける）

  // ================= 時間 =================
  function tick(dt) {
    A.tick(dt, { rank: mode === 'play' ? rankNow : 0, moon: mode === 'play' ? moonNow : 0, quiet: mode === 'yasumi', tatakai: mode === 'play' && alive > 0, high: mode === 'play' ? high : 0, sea: mode === 'play' ? sea : -1, wa: mode === 'play' && !!T.last && T.last[35] > 0 }); itaT = Math.max(0, itaT - dt * 2.2); set(H.ita, 'opacity', (mode === 'play' ? itaT * .9 : 0).toFixed(2)); pikaT = Math.max(0, pikaT - dt / 1.05); set(H.pika, 'opacity', (mode === 'play' ? pikaT * pikaT * .94 : 0).toFixed(3)); if (mode === 'play') tipTick(dt); if (mode === 'play') { jobs.forEach(function (j) { j[0] -= dt; }); var L = jobs.filter(function (j) { return j[0] <= 0; }); jobs = jobs.filter(function (j) { return j[0] > 0; }); L.forEach(function (j) { j[1](); }); } else if (mode === 'dai') jobs = [];
    if (mode !== 'play' && N && mode !== 'yomu') { N.menuPad(dt); padWait -= dt; if (N.pd && padWait <= 0) { pick(N.pd); padWait = .22; } if (!N.pd) padWait = 0; if (N.pb[0]) pick('ok'); if (N.pb[9] && mode === 'yasumi') resume(); }
  }
  T.tick = tick; function loop(t) { requestAnimationFrame(loop); if (T.hold) return; var dt = Math.min(.1, (t - last) / 1000 || 0); last = t; tick(dt); miharu(dt); if (HAKARU) hakaru(dt); else omoi(dt); }
  // 万一、遊びの側（Unity）が止まったら、もどり方を出す。Unity は 1 コマごとに T.poll を呼ぶので、画面が動いているのに声がしない時間で分かる。誤りがあっても、遊びが続いているなら、何も出さない
  var damari = 0, tomari = false;
  function miharu(dt) { if (!T.ready || D.hidden) return; damari += dt; if (!tomari && damari > (T.ayamari ? 1.5 : 8)) { tomari = true; tomatta(); } else if (tomari && damari < .2) { tomari = false; $('#komatta').hidden = true; A.pause(false); okuru('ready'); } }
  // 重い時は、描く細かさを一段ずつ下げる（3 秒の平均が毎秒 42 こまを切ったら。上へは戻さない）
  var HAKARU = hash.indexOf('hakaru') >= 0, komaka = 1, oS = 0, oN = 0;
  function omoi(dt) { if (mode !== 'play' || D.hidden || dt >= .1) { oS = oN = 0; return; } oS += dt; oN++; if (oS < 3) return; if (oN / oS < 42 && komaka > .5) { komaka = Math.max(.5, komaka - .17); size(); } oS = oN = 0; }
  // #hakaru：速さを測る。自動の試合を一回通して、結果を題（title）へ書く
  var hk = { t: 0, a: [], r: {}, s: 0 };
  function hakaru(dt) {
    if (!T.ready) return; hk.t += dt; hk.a.push(dt * 1000); function kugiri(n) { var a = hk.a.slice(5).sort(function (x, y) { return x - y; }), m = a.reduce(function (x, y) { return x + y; }, 0) / a.length; hk.r[n] = { koma: +(1000 / m).toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), p99: +a[Math.floor(a.length * .99)].toFixed(1), max: +a[a.length - 1].toFixed(1), n: a.length }; hk.a = []; hk.t = 0; hk.s++; D.title = 'HAKARU ' + JSON.stringify(hk.r); }
    if (hk.s === 0 && hk.t > 6) { kugiri('dai'); start(1); T.tell({ k: 'bot', skill: 1, seed: 5 }); } else if (hk.s === 1 && (hk.t > 45 || mode === 'kekka')) { kugiri('ikusa'); hk.r.kekka = mode; hk.r.hako = [cv.width, cv.height, innerWidth, innerHeight, G.devicePixelRatio]; hk.r.yomi = Math.round(T.readyAt || 0); try { var g = D.createElement('canvas').getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'); hk.r.gpu = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { } hk.r.owari = 1; D.title = 'HAKARU ' + JSON.stringify(hk.r); }
  }

  function size() { var q = Math.min(G.devicePixelRatio || 1, 2), w = innerWidth * q, h = innerHeight * q, k = Math.min(1, Math.sqrt(3.7e6 / (w * h))) * komaka; w = Math.round(w * k); h = Math.round(h * k); T.tell({ k: 'size', w: w, h: h }); if (N) N.home(); }
  addEventListener('resize', function () { clearTimeout(size.t); size.t = setTimeout(size, 120); });
  function ready() { size(); kamera(); setTimeout(function () { B.classList.add('ready'); cls('dai'); tuzuki(); mark(nokori() ? 0 : 1, true); A.music('yoru'); T.ready = true; T.readyAt = performance.now(); try { G.focus(); } catch (_) { } okuru('ready'); }, 350); requestAnimationFrame(loop); }

  N = T.input(cv, { nolock: function () { if (!T.noLock) { T.noLock = true; note('この画面では、マウスをつかまえられません。ブラウザーで開くと、なめらかに見まわせます', 6000); } }, kind: function (k) { kind = k; B.classList.toggle('touch', k === 'touch'); B.classList.toggle('pad', k === 'pad'); if ($('#tip').classList.contains('on') && (ask || TIPS[tipI])) $('#tip').innerHTML = tipHtml(ask ? { s: ask[0] } : TIPS[tipI]); if (N) N.home(); }, busy: function () { return mode !== 'play' || ended > 0 && jobs.length > 0; }, menu: function () { if (mode === 'play') pause(); else if (mode === 'yasumi') resume(); }, mute: function () { A.start(); A.mute(!A.muted); note(A.muted ? '音を消しました' : '音を出しました'); okuru('mute', { muted: A.muted }); }, pick: pick });
  if (hash.indexOf('nograb') >= 0) N.noGrab = true; T.N = N; T.A = A; $('#bM').addEventListener('click', pause); $$('.oya').forEach(function (b) { b.hidden = !OYA; }); if (hash.indexOf('touch') >= 0 || G.matchMedia && matchMedia('(pointer:coarse)').matches) { kind = 'touch'; N.kind = 'touch'; B.classList.add('touch'); }
  ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { A.start(); }, true); });      // iPhone では、指を離した時でないと音が始まらない事がある
  D.addEventListener('visibilitychange', function () { if (D.hidden) { pause(); A.pause(true); } else A.pause(false); }); if (hash.indexOf('mute') >= 0) A.muted = true;

  // ================= 読みこみ =================
  var yc = $('#yomi canvas'); function P(v) { moon(yc, v, false); } P(0); var UM = navigator.userAgent;
  function komaru(s) { var q = $('#komatta'); q.hidden = false; q.textContent = s; N.free(); okuru('trouble'); }
  function trouble(e) { console.error(e); komaru(String(e && e.message) === 'old' ? 'このブラウザーでは、動かすことができません。Chrome・Edge・Safari の新しい版でお試しください。' : '読みこみの途中で止まりました。' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。')); }
  function tomatta() { A.pause(true); komaru('表示が止まりました。' + (OYA ? '右下の「×」で地図へもどって、もう一度入ってください。' : 'ページを読みこみ直してください。') + 'とちゅうの層は、残っています。'); }
  cv.addEventListener('webglcontextlost', tomatta);
  T.boot(cv, P).then(function () { var L = A.jobs, n = L.length, i = 0; (function go() { var t = performance.now(); while (i < n && performance.now() - t < 7) L[i++](); P(.9 + .1 * i / n); if (i < n) setTimeout(go, 0); else T.sounds = true; })(); }).catch(trouble);
})(window);
