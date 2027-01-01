// 進行係：読みこみ・はじめの画面・Unity のできごとを字と音にする・続きの記録・本体（REBELL）とのやりとり
//   第6章 第2話「つながれた風」の寄り道「名を呼ぶ城」。3D は Unity で作り（rebell_src/unity/tsuru/ の Assets/Tsuru）、話の台本は packs/story.txt
(function () {
  'use strict';
  var D = document, T = window.TSURU, B = D.body, cv = D.getElementById('view'), H, K, M, N, SN, api = {}; function $(i) { return D.getElementById(i); }
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; } function bits(m) { var n = 0; for (; m; m >>>= 1) n += m & 1; return n; }

  // ---- 本体（REBELL）とのやりとり：寄り道として開かれているとき（iframe の中）だけ、知らせを送る ----
  var TYPE = 'rebell-tsurumaru', EMB = window.parent !== window, TAG = location.hash.slice(1).split('-'); function tag(n) { return TAG.indexOf(n) >= 0; } var BOT = tag('bot');      // bot = 確かめ用の自動の遊び手
  function post(ev, x) { var m = { type: TYPE, event: ev, rec: { rank: sv.rec.rank, mem: bits(sv.rec.mem), clear: sv.rec.clear, run: !!sv.run } }, k; for (k in x || {}) m[k] = x[k]; api.sent = m; if (EMB) { try { window.parent.postMessage(m, '*'); } catch (_) { } } }
  function leave(ev, x) { if (EMB) post(ev, x); else location.href = 'index.html'; }
  addEventListener('message', function (e) { var d = e.data; if (!EMB || e.source !== window.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') setMute(!!d.muted); });      // 本体のほうで M をおした（送り返さない）
  function setMute(b) { opt.mute = b; if (SN) SN.mute(b); keep(); }

  // ---- この端末にだけ残す物 ----
  var KO = 'rebell_tsurumaru_opt1', KS = 'rebell_tsurumaru1', opt = { bgm: 0.6, sfx: 0.8, mute: false, cam: 1, flip: false, auto: true, shake: 1, q: 0 }, sv = { rec: { rank: -1, time: 0, combo: 0, mem: 0, clear: false, hard: false, reach: 0 }, run: null };
  function get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } } function put(k, v) { try { localStorage.setItem(k, v); } catch (_) { } }
  function isRun(q) { return !!q && typeof q.s === 'string' && /^s[1-7][a-c]?;[a-z]+;\d{1,4};\d;/.test(q.s) && q.s.split(';').length === 17 && q.s.length < 400; }
  try { var a = JSON.parse(get(KO) || '{}'), k; for (k in opt) if (typeof a[k] === typeof opt[k]) opt[k] = a[k]; } catch (_) { }
  try { var b = JSON.parse(get(KS) || '{}'), c = b.rec || {}; sv.rec.rank = cl(Math.floor(+c.rank), -1, 5); if (!(sv.rec.rank >= -1)) sv.rec.rank = -1; sv.rec.time = +c.time || 0; sv.rec.combo = +c.combo || 0; sv.rec.mem = (+c.mem || 0) & 0xfff; sv.rec.clear = !!c.clear; sv.rec.hard = !!c.hard; sv.rec.reach = cl(Math.floor(+c.reach || 0), 0, 6); if (isRun(b.run)) sv.run = { s: b.run.s, t: String(b.run.t || '').slice(0, 20), lv: b.run.lv ? 1 : 0, full: !!b.run.full }; } catch (_) { }
  if (EMB || tag('mute')) opt.mute = tag('mute');      // 消音は、本体に合わせる
  function keep() { put(KO, JSON.stringify(opt)); } function save() { put(KS, JSON.stringify(sv)); }

  // ---- 状態。sc = load / title / play / fail / fin ----
  var st = { sc: 'load', h: null, stop: false, area: '', where: '', check: '', lv: 0, full: false, goalOn: false, t: 0, pad: 0, pdir: '', fails: 0, clock: 0, wait: 0, cards: 0, rest: 0 };
  function tell(o) { api.last = o; T.tell(o); }
  function size() { var w = innerWidth, h = innerHeight, d = Math.min(window.devicePixelRatio || 1, opt.q === 1 ? 2 : 1.5), m = Math.min(1, (opt.q === 1 ? 2560 : 1920) / (Math.max(w, h) * d)), x = Math.max(320, Math.round(w * d * m / 2) * 2), y = Math.max(180, Math.round(h * d * m / 2) * 2); if (cv.width !== x || cv.height !== y) { cv.width = x; cv.height = y; } }
  function fit() { if (H) H.fit(); if (M) M.fit(); if (N && N.home) N.home(); size(); if (st.sc === 'title' && st.tate !== innerHeight > innerWidth) ushiro(); }
  function fade(on, sec, col) { var e = $('fade'); e.style.background = /^#[0-9a-f]{3,6}$/i.test(col || '') || /^[a-z]+$/.test(col || '') ? (col || '#000') : '#000'; e.style.transition = 'opacity ' + Math.max(0, sec || 0) + 's linear'; e.style.opacity = on ? 1 : 0; }

  // ================= Unity のできごと =================
  var YAKU = ['', '松に鶴', '芒に月', '三光'], quietT = {};
  function call(s, k, id, gap) { var t = performance.now(); if (id && t - (quietT[id] || -1e9) < gap) return; quietT[id] = t; H.call(s, k); }
  var ON = {
    ready: function () { st.unity = true; open(); }, area: function (e) { st.area = e[1]; SN.area(e[1]); }, entered: function (e) { st.area = e[1]; }, prop: function (e) { if (st.sc === 'play') SN.prop(e[1], e[2]); }, bars: function (e) { if (e[1] && !e[2]) SN.play('bar'); }, count: function () { }, state: function (e) { api.now = e; },
    Say: function (e) { var q = e[1].split(' '); H.hush(); K.say(q[0], q[1], e[2]); }, Hush: function () { K.hush(); }, Ask: function (e) { K.hush(); K.ask(e[1], e[2]); },
    Voice: function (e) { if (!e[2]) { return; } var q = e[1].split(':'); H.voice(q[0], q[1], e[2].replace(/\|/g, '\n')); if (q[0] !== 'chi' && q[0] !== 'wata') SN.play('koe', q[0]); },
    Goal: function (e) { H.goal(e[1]); if (e[1] && st.goalWas !== e[1]) SN.play('goal'); st.goalWas = e[1]; }, Tip: function (e) { if (e[1] === 'hold') { K.holdOn(); return; } H.tip(e[1], e[2]); }, Title: function (e) { H.title(e[1]); SN.play('dai'); st.where = e[1]; },
    Letter: function (e) { K.ev(e[1], e[2]); }, Fade: function (e) { fade(e[3] > 0, e[4], e[1]); }, Music: function (e) { SN.music(e[1]); }, Snd: function (e) { SN.snd(e[1]); }, Bell: function () { SN.play('kane'); },
    Check: function (e) { st.check = e[1]; H.torn = e[1] >= 's5'; if (e[2]) st.where = e[2]; var i = T.CHAPTERS.findIndex(function (c) { return e[1].slice(0, 2) === c[0]; }); if (i > sv.rec.reach) { sv.rec.reach = i; save(); } }, save: function (e) { var q = { s: e[1], t: st.where, lv: st.lv, full: st.full }; if (isRun(q)) { sv.run = q; save(); } },
    Card: function (e) { H.card(e[5] - 1); SN.play('fuda', e[5]); if (e[5] === 3) setTimeout(function () { if (st.sc === 'play') H.call('三枚', 'sm'); }, 500); }, Lose: function () { SN.play('otosu'); H.face('surprise', 1.2); }, Pick: function (e) { SN.play(e[5] === 1 ? 'hirou' : 'oti'); },
    Yaku: function (e) { H.call(YAKU[e[5]] || '', e[5] > 2 ? 'kin' : ''); SN.play('yaku', e[5]); H.face(e[5] > 2 ? 'shout' : 'resolve', 1.6); }, Sanko: function (e) { SN.ev(e); if (e[5] > 0) setTimeout(function () { if (st.sc === 'play') H.call('こいこい' + T.kan(e[5]), 'sm'); }, 700); },
    Clash: function (e) { H.call('札くらべ', 'kin'); SN.ev(e); H.face('shout', 1.8); buzz(120); },
    Perfect: function (e) { call('見切り', 'sm', 'pf', 900); SN.ev(e); H.face('provoke', 1.1); }, Shield: function (e) { call('桜の幕', 'sm', 'sh', 600); SN.ev(e); }, Swat: function (e) { call('札返し', 'sm', 'sw', 1400); SN.ev(e); }, Hurt: function (e) { SN.ev(e); H.hurt(); if (e[5] === 2) call('名を、呼ばれた', 'sm', 'na', 1500); buzz(e[5] ? 200 : 90); },
    Combo: function (e) { var n = e[5]; if (n > 0) { if (n % 100 === 0) { H.call(T.kan(n) + '連', 'kin'); SN.play('ren', n / 100); H.face('laugh', 1.6); } else if (n === 50) call('五十連', 'sm', 'c50', 1000); } }, Heal: function (e) { SN.ev(e); if (e[5] === 1) H.call('先代の守り', 'kin'); }, Boss: function (e) { SN.boss(e); if (e[5] === 4 && e[1] === 'rusui') H.call('本性', ''); }, Memory: function (e) { memory(e[5]); },
    Fail: function (e) { fail(e[5], e[1]); }, Clear: function (e) { clear(e); }, hits: function (e) { SN.hits(e[1], e[2], e[3]); }, ferry: function (e) { SN.ferry(e[1]); }
  };
  function buzz(ms) { if (N && N.kind === 'touch' && navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) { try { navigator.vibrate(ms); } catch (_) { } } }
  function heard(s) { var L; try { L = JSON.parse(s); } catch (e) { console.error('bad message from Unity', s); return; } for (var i = 0; i < L.length; i++) { var e = L[i], n = e[0]; if (api.log) { api.log.push(e); if (api.log.length > 600) api.log.shift(); } if (st.sc === 'load' && n !== 'ready') continue; if (st.sc === 'title' && !/^(ready|area|entered|state|Fade)$/.test(n)) continue; if (st.sc !== 'play' && st.sc !== 'title' && !/^(ready|state|Hush)$/.test(n)) continue; (ON[n] || SN.ev)(e); } }

  // ---- 思い出の花札をひろった：遊びは止めずに、左に出す ----
  var memT = 0, memQ = []; function memory(i) { sv.rec.mem |= 1 << i - 1; save(); memQ.push(i); }
  function memShow(i) { var q = (T.omoide || [])[i - 1]; if (!q) return; var e = $('mem'); T.setFuda(e.querySelector('i'), i); e.querySelector('b').textContent = '思い出の花札　' + q.name; e.querySelector('p').innerHTML = q.lines.join('<br>'); e.classList.add('on'); memT = 7.5; SN.play('omoide'); }

  // ================= 場面 =================
  function pause(b) { if (st.stop === b) return; st.stop = b; tell({ k: 'pause', on: b }); SN.hush(b ? 1 : 0); }
  function title() { st.sc = 'title'; st.where = ''; K.clear(); H.clear(); $('mem').classList.remove('on'); memT = 0; memQ = []; ['play', 'cine', 'calm', 'canskip', 'yakuok'].forEach(function (k) { H.cls(B, k, false); B.classList.remove(k); }); pause(false); fade(true, 0); SN.pause(false); ushiro(); M.title({ run: sv.run ? sv.run.t : '', clear: sv.rec.clear, mem: sv.rec.mem, rank: sv.rec.rank, emb: EMB }); SN.music('dai0'); }
  /** 題のうしろの絵。縦の画面では、題字が千鶴の顔にかからない置き方（t1）にする。幕は、場所の用意ができた合図（Fade）で上がる */
  function ushiro() { st.tate = innerHeight > innerWidth; fade(true, 0); tell({ k: 'start', level: 0, save: st.tate ? 't1' : 't0' }); tell({ k: 'cam', v: 1 }); setTimeout(function () { if (st.sc === 'title') fade(false, 0.4); }, 6000); }
  function start(lv, s, o) { o = o || {}; st.sc = 'play'; st.lv = lv; st.full = !!o.full; st.fails = 0; st.where = o.where || ''; st.goalWas = ''; B.classList.add('play'); M.hide(); K.clear(); H.clear(); H.fit(); N.clear(); pause(false); SN.hush(0); fade(true, 0); SN.music('none'); SN.play('go'); tell({ k: 'start', level: lv, save: tate(s) }); applyOpt(); if (BOT) tell({ k: 'bot', skill: tag('weak') ? 0 : tag('mid') ? 1 : 2, seed: 7 }); }
  /** 始める所の字に、いまの画面が縦かどうかを入れる。台本は、これを見て、縦の画面のカメラに差しかえる（story.txt の when tate=0） */
  function tate(s) { var q = s.split(';'); if (q.length !== 17) return s; q[14] = q[14].split(',').filter(function (v) { return v && v.slice(0, 5) !== 'tate='; }).concat(innerHeight > innerWidth ? ['tate=1'] : []).join(','); return q.join(';'); }
  /** 章の頭から。見つけた思い出の札は、のこしたまま */
  function from(ch) { return ch + ';;0;0;0;0;0;0;0;0;' + sv.rec.mem + ';0;0;0;;0;0'; }
  var HINT = { s1: '光ったしゅんかんに、身かわし。まず、よける所から。', s1b: '大勢のときは、大札で、まとめて押しかえす。', s1c: '鎧の霊は、大札で、守りがくずれる。', s2: '矢と火は、よけるより、札で打ちかえすほうが早い。', s2b: '矢と火は、よけるより、札で打ちかえすほうが早い。', s2c: '軽い札は、受けられる。大札で、守りをくずす。\n光を見てよければ、渡し守が、よろめく。', s3a: '襖の前で、かこまれないこと。月の輪（札・札・札・大札）が、よく効く。', s3b: '闇は、待ってくれない。身かわしのあとは、速く走れる。', s3c: '闇は、待ってくれない。身かわしのあとは、速く走れる。', s4: '札が三枚そろったら、三光。大広間の霊が、いちどに渡れる。', s4b: '札が三枚そろったら、三光。大広間の霊が、いちどに渡れる。', s4c: '渡し守が鶴をかまえたら、役を打って返す。\n一枚は、手もとに、のこしておくこと。', s5: '屋根のはしに立たない。真ん中で、ひきつける。', s6a: '落ちてきた手は、床にあるうちに打つ。', s6b: '落ちてきた手は、床にあるうちに打つ。', s6c: '三枚そろえて、三光。名は、もう、とられない。' };
  function fail(n, ck) { st.sc = 'fail'; st.fails = n; N.clear(); H.tip(''); H.hush(); var t = HINT[ck] || HINT[(ck || '').slice(0, 2)] || '名は、まだ、とられていない。'; if (n >= 2 && !st.lv) t += '\n\n先代の守りが、つきました。\n打たれる痛みが軽くなり、一度だけ、倒れても起き上がれます。'; SN.fail(); M.fail({ text: t }); }
  function clear(e) {
    // [Clear, 数, 時間, 打たれた, 倒れた, 連, 役, 思い出, 級]
    var q = { time: e[2], hurts: e[3], fails: e[4], combo: e[5], yakus: e[6], mem: bits(sv.rec.mem | e[7]), full: st.full, emb: EMB, rank: -1 }, first = !sv.rec.clear, p; sv.rec.mem |= e[7] & 0xfff; p = 30 * cl(1 - (q.hurts - 4) / 56, 0, 1) + 20 * cl(1 - q.fails / 5, 0, 1) + 15 * cl(q.combo / 260, 0, 1) + 15 * cl((1500 - q.time) / 720, 0, 1) + 10 * cl(q.yakus / 24, 0, 1) + 10 * q.mem / 12; q.points = Math.round(p);
    if (st.full) { q.rank = p >= 88 ? 5 : p >= 76 ? 4 : p >= 62 ? 3 : p >= 46 ? 2 : p >= 28 ? 1 : 0; if (q.rank > sv.rec.rank) sv.rec.rank = q.rank; if (!sv.rec.time || q.time < sv.rec.time) sv.rec.time = Math.round(q.time); } sv.rec.combo = Math.max(sv.rec.combo, q.combo); sv.rec.clear = true; if (st.lv) sv.rec.hard = true; sv.rec.reach = 6; sv.run = null; save();
    q.text = q.mem < 12 ? '思い出の花札は、あと' + T.kan(12 - q.mem) + '枚。\nぜんぶ集めると、六月灯の晩が、見られます。' : first ? 'むずかしい「千人渡し」と、\n章えらびが、ひらきました。' : st.lv ? '千人渡し、みごとに、渡しきりました。' : '十二枚の札は、もう、なくなりません。'; if (first && q.mem < 12) q.text += '\nむずかしい「千人渡し」も、ひらきました。'; st.sc = 'fin'; B.classList.remove('play'); K.clear(); tell({ k: 'stop' }); post('result', { data: { rank: q.rank, time: Math.round(q.time), mem: q.mem, combo: q.combo } }); st.res = q; SN.music('kekka'); M.fin(q); fade(false, 0.8);
  }
  function menu() { if (st.sc === 'load' || st.sc === 'fail' || st.sc === 'fin') { if (M.wall === 'omoide') act('back'); return; } if (M.wall) { if (M.wall !== 'title') act('back'); return; } if (st.sc !== 'play') return; pause(true); SN.play('hiraku'); M.menu({ play: true, emb: EMB, where: (st.where || '') + '　渡した数 ' + T.kan(H.count) }); }
  function act(n, v) {
    if (n === 'resume') { if (sv.run) start(sv.run.lv, sv.run.s, { full: sv.run.full, where: sv.run.t }); } else if (n === 'begin' || n === 'hard') { if (sv.run && !st.sure) { st.sure = n; ask('続きの記録（' + sv.run.t + '）は、新しい記録に書きかわります。', 'はじめから', n); return; } st.sure = ''; sv.run = null; save(); start(n === 'hard' ? 1 : 0, from('s1'), { full: true }); }
    else if (n === 'chapter') start(0, from(v), {}); else if (n === 'shou') M.shou({ reach: sv.rec.clear ? 6 : sv.rec.reach }); else if (n === 'omoide') { st.from = M.wall; M.omoide(sv.rec.mem); } else if (n === 'waza') { st.from = M.wall; M.waza(); } else if (n === 'menu') M.menu({ play: false, emb: EMB });
    else if (n === 'back') { st.sure = ''; var w = M.wall; if ((w === 'omoide' || w === 'waza') && st.from === 'menu') { M.menu({ play: st.sc === 'play', emb: EMB, where: (st.where || '') + '　渡した数 ' + T.kan(H.count) }); st.from = ''; return; } if (w === 'omoide' && st.sc === 'fin') { M.show('fin'); return; } if (st.sc === 'title') { M.title({ run: sv.run ? sv.run.t : '', clear: sv.rec.clear, mem: sv.rec.mem, rank: sv.rec.rank, emb: EMB }); return; } M.hide(); N.clear(); pause(false); }
    else if (n === 'retry') { M.hide(); N.clear(); K.clear(); H.clear(); pause(false); fade(true, 0.1); tell({ k: 'start', level: st.lv, save: tate(sv.run ? sv.run.s : from('s1')) }); } else if (n === 'again') { st.sc = 'play'; M.hide(); N.clear(); K.clear(); H.hush(); fade(true, 0.1); SN.hush(0); SN.play('go'); tell({ k: 'retry' }); }
    else if (n === 'title') title(); else if (n === 'map') leave('quit'); else if (n === 'clear') leave('clear', { data: st.res });
  }
  /** はじめから：続きの記録があるときだけ、一度たしかめる */
  function ask(s, yes, go) { $('tashi').querySelector('p').textContent = s; var r = $('tashi').querySelector('.row'); r.innerHTML = '<button class="bt main" data-go="back">やめる</button><button class="bt" data-go="' + go + '">' + yes + '</button>'; M.show('tashi'); }
  function applyOpt() { tell({ k: 'quality', v: opt.q }); tell({ k: 'soft', v: opt.shake }); N.speed = opt.cam; N.flip = opt.flip; N.auto = opt.auto; }
  function set(k, v) { opt[k] = v; if (k === 'bgm' || k === 'sfx') SN.vol(opt.bgm, opt.sfx); else if (k === 'mute') { SN.mute(v); post('mute', { muted: v }); } else { applyOpt(); if (k === 'q') size(); } keep(); }

  // ================= 1 コマ =================
  function busy() { return st.sc !== 'play' || !!M.wall || !!(st.h && st.h[13] & 1); }
  function pick(d, rep) { if ($('load').classList.contains('on')) return; if (M.wall) { if (d === 'ok') { if (!rep) M.ok(); } else M.move(d); return; } if (d === 'ok') { if (!rep) K.push(); } else if (!rep) K.move(d); }
  var last = 0; function tick(now) {
    requestAnimationFrame(tick); var dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (st.sc === 'load') return; st.t += dt; SN.tick(dt, st); var q = null, h = st.h;
    if (busy()) { q = N.menuPad(dt); if (q.pb[9]) menu(); else if (q.pb[0] || q.pb[2]) pick('ok'); else if (q.pb[1]) { if (M.wall) act('back'); else pick('ok'); } if (q.pd) { if (q.pd !== st.pdir) { st.pad = 0.42; pick(q.pd); } else if ((st.pad -= dt) <= 0) { st.pad = 0.13; pick(q.pd, M.wall ? false : true); } } st.pdir = q.pd; }
    M.tick(dt); if (M.wall || st.sc !== 'play' && st.sc !== 'title') return; var can = !!h && !!(h[13] & 1) && !K.asking && !K.holding && st.sc === 'play'; H.cls(B, 'canskip', can); K.tick(dt, { hold: N.held('light') || N.held('dodge') || (q && q.ph) || keyHold, skip: N.held('skip'), can: can }); H.tick(dt); if (memT > 0) { if ((memT -= dt) <= 0) $('mem').classList.remove('on'); } else if (memQ.length && !H.titled() && !(h && h[13] & 1)) memShow(memQ.shift());
  }
  // 手を取って渡す所は、遊びの操作が止まっているので、キーはここで見る
  var keyHold = false; addEventListener('keydown', function (e) { if (/^(KeyJ|Space|Enter|KeyZ)$/.test(e.code)) keyHold = true; }); addEventListener('keyup', function (e) { if (/^(KeyJ|Space|Enter|KeyZ)$/.test(e.code)) keyHold = false; }); addEventListener('blur', function () { keyHold = false; });

  // ================= 読みこみ =================
  function next() { return new Promise(function (r) { setTimeout(r, 8); }); }
  function loadView(k) { var L = $('load').querySelectorAll('li'), n = Math.floor(k * 12.01), i; for (i = 0; i < 12; i++) if (i < n) L[i].classList.add('on'); }
  function open() { if (!st.unity || !st.up || !st.sound || st.sc !== 'load') return; loadView(1); size(); B.classList.add('ready'); post('ready'); setTimeout(function () { title(); setTimeout(function () { if (st.sc !== 'load') $('load').classList.remove('on'); }, 500); if (EMB) SN.start(); var g = location.hash.match(/go(s\d[a-c]?)/); if (g) start(tag('hard') ? 1 : 0, from(g[1]), {}); }, 420); }
  function broke(s) { st.sc = 'load'; $('load').classList.add('on'); $('loadt').textContent = s; $('load').querySelector('ul').style.display = 'none'; var b = $('loadb'); b.innerHTML = '<button class="bt main">' + (EMB ? '地図へもどる' : 'REBELL へ') + '</button>'; b.firstChild.addEventListener('click', function () { leave('quit'); }); }
  function words(s) { T.omoide = []; s.split('\n').forEach(function (l) { if (l.indexOf('#omoide ') !== 0) return; var a = l.slice(8).trim().split('|'); T.omoide[+a[0] - 1] = { n: +a[0], name: a[1], lines: a.slice(2) }; }); }
  async function boot() {
    var i, J, U = $('load').querySelector('ul'), touch = tag('touch') || !EMB && navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches; for (i = 0; i < 12; i++) { var li = D.createElement('li'), o = D.createElement('i'), m = D.createElement('i'); o.className = 'o'; m.className = 'm'; T.setFuda(m, i + 1); li.appendChild(o); li.appendChild(m); U.appendChild(li); }
    size(); await T.art(); T.deco(); SN = T.newSound(); SN.vol(opt.bgm, opt.sfx); SN.mute(opt.mute); function kind() { return N ? N.kind : touch ? 'touch' : 'key'; }
    H = T.newHud({ kind: kind }); M = T.newMenu({ act: act, snd: function (n, v) { SN.play(n, v); }, opt: opt, set: set, kind: kind, logo: function (c, k, s, x, y) { K.logo(c, k, s, x, y); } });
    N = T.input(cv, { kind: function (k) { H.cls(B, 'touch', k === 'touch'); H.kind(); K.skipText(); if (k === 'touch') N.home(); }, busy: busy, pick: pick, menu: menu, mute: function () { setMute(!opt.mute); post('mute', { muted: opt.mute }); } }); if (touch) { N.kind = 'touch'; H.cls(B, 'touch', true); }
    K = T.newTalk({ snd: function (n, v) { SN.play(n, v); }, next: function () { tell({ k: 'next' }); }, answer: function (i) { tell({ k: 'answer', i: i }); }, hold: function (v) { tell({ k: 'hold', v: +v.toFixed(3) }); }, hide: function (b) { tell({ k: 'hide', on: b }); }, skip: function () { SN.play('ok'); H.hush(); tell({ k: 'skip' }); }, kind: kind, names: H.names, calm: function () { return false; }, auto: BOT ? 0.9 : 0, pick: function (id) { return tag('yes') ? 1 : 0; } });
    var kao = T.newKao(T.pic.kao, T.kaoJ, T.pic); T.poll = function (buf, dt) { N.fill(buf, dt); }; T.hud = function (a) { st.h = a; if (st.sc === 'play' && !M.wall) { var f = a[13]; H.cls(B, 'cine', !!(f & 1) || !!(f & 64)); H.cls(B, 'calm', !!(f & 8)); H.state(a, 1 / 60); st.clock = a[16]; } if (tag('fps')) { $('fps').style.display = 'block'; $('fps').textContent = a[19].toFixed(1) + ' fps  ×' + a[20].toFixed(2) + '  霊 ' + a[22] + '/' + a[21]; } }; T.on = heard; T.face = function (who, n, dt) { return kao(who, K.feel[who ? 1 : 0] || n, dt, K.mouth(who ? 1 : 0)); };
    addEventListener('resize', fit); addEventListener('orientationchange', function () { setTimeout(fit, 250); }); ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { SN.start(); }, true); });
    $('b-menu').addEventListener('click', menu); cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); SN.pause(true); broke('表示が止まりました。もどって、もう一度入ってください。とちゅうの記録は、残っています。'); });
    D.addEventListener('visibilitychange', function () { if (st.sc === 'load') return; if (D.hidden) { if (st.sc === 'play' && !M.wall && !K.asking && !K.holding) menu(); SN.pause(true); } else SN.pause(false); });
    Object.assign(api, { H: H, K: K, M: M, N: N, SN: SN, st: st, sv: sv, opt: opt, act: act, start: start, from: from, tell: tell, heard: heard, set: set, fade: fade, menu: menu }); requestAnimationFrame(tick);
    var STEP = ['札をくばっています', '堀に、水をはっています', '石垣をつんでいます', '御殿に、灯をともしています', '霊が、目をさましています', '風が、もどってきました'];
    T.boot(cv, function (k) { loadView(k); $('loadt').textContent = STEP[Math.min(5, Math.floor(k * 6))]; }).then(function () { words(T.story || ''); size(); applyOpt(); st.up = true; open(); }).catch(function (e) { api.error = String(e && e.stack || e); broke(e && e.message === 'old' ? 'ブラウザーが古いため、この 3D のステージを開けません。新しいブラウザー（Edge・Chrome・Safari など）で遊んでください。' : 'この端末では、この 3D のステージを表示できませんでした。もどって、もう一度ためしてください。'); });
    J = SN.jobs; var tj = performance.now(); for (i = 0; i < J.length; i++) { J[i](); if (performance.now() - tj > 10) { await next(); tj = performance.now(); } } st.sound = true; open();
  }
  api.log = []; window.TSURU_PAGE = api; boot();
})();
