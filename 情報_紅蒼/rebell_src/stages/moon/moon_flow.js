// 志布志「紅い月へ」: 進み方の決まり（画面なしで動く）。場面 → 区間 → 分かれ道 → 結果、負けたときのやり直し、つづきから
//   var F = M.newFlow({ load, save, met })。F.node = { k: 'scene' | 'play' | 'route' | 'end', id }
//   F.begin() はじめから / F.resume() つづきから / F.done() 場面が終わった / F.win(S)・F.lose(S) 区間の終わり / F.pick('belt' | 'light') / F.result()
//   途中の区間は、その端末にだけ覚える（load・save は moon_main.js が渡す）。覚えるのは区間の「はじめ」の様子だけ
(function (root) {
  'use strict';
  var M = root.MOON, VER = 1;
  // 区間の名前と、始めに出す一行
  M.SECN = {
    bay: { no: '①', name: '志布志湾の空', sub: '湾の上から、雲をぬけて宇宙へ' }, run: { no: '②', name: '砲火の道', sub: '艦と艦のあいだを、すりぬけて進め' }, fleet: { no: '②', name: '帝国の艦隊', sub: '旗艦ケートスの盾を消して、炉を撃て' },
    belt: { no: '③', name: '紅い石の帯', sub: '石のすきまをぬけて、月へ' }, light: { no: '③', name: '青い光の道', sub: '輪をくぐるほど、速くなる' },
    valley: { no: '④', name: '月の谷', sub: '低く飛んで、月面要塞へ' }, core: { no: '④', name: '月面要塞　炉の間', sub: '炉をひらいて、光を取り返せ' }, escape: { no: '', name: '脱出', sub: 'くずれる要塞から、にげきれ' }
  };
  var NEXT = { 'scene:port': 'play:bay', 'play:bay': 'play:run', 'play:run': 'play:fleet', 'play:fleet': 'route', 'play:belt': 'play:valley', 'play:light': 'play:valley', 'play:valley': 'scene:core', 'scene:core': 'play:core', 'play:core': 'play:escape', 'play:escape': 'scene:home1', 'scene:home1': 'scene:home2', 'scene:home2': 'scene:home3', 'scene:home3': 'end' };
  var KEEP = { run: 1, fleet: 1, route: 1, belt: 1, light: 1, valley: 1, core: 1, escape: 1 }, CUT = ['', '', '20% 減', '35% 減', '半分'];
  function num(v, max) { return typeof v === 'number' && isFinite(v) && v > 0 ? Math.min(max, v) : 0; }
  // ② の幕の区切り（moon_war.js の S.cp()）を確かめて、きれいな写しを返す。だめなら null
  var CPN = ['score', 'kills', 'multi', 'saved', 'lost', 'dmg', 'time', 'shots', 'hits', 'best', 'sunk', 'helped', 'fish'];
  function bits(a, n) { var r = [], i; for (i = 0; i < n; i++) r.push(Array.isArray(a) && a[i] ? 1 : 0); return r; }
  function cpOk(c) {
    if (!c || typeof c !== 'object' || c.v !== 1 || (c.act !== 2 && c.act !== 3)) return null; var r = { v: 1, act: c.act }; CPN.forEach(function (k) { r[k] = num(c[k], 1e7); });
    r.down = (Array.isArray(c.down) ? c.down : []).filter(function (n, i, a) { return typeof n === 'number' && n % 1 === 0 && n >= 0 && n < 48 && a.indexOf(n) === i; }); r.al = bits(c.al, 6); r.esc = bits(c.esc, 3); r.frag = bits(c.frag, 12); r.war = Math.min(1, typeof c.war === 'number' && isFinite(c.war) ? Math.max(0, c.war) : 0.5); r.ch = c.ch === 'a' ? 'a' : 'k'; r.kits = Math.floor(num(c.kits, 3)); r.cross = Math.floor(num(c.cross, 100)); r.saki = c.saki === 1 || c.saki === 2 ? c.saki : 0; return r;
  }

  M.ACTN = function (n) { return '第' + '一二三'[n - 1] + '幕'; };

  M.newFlow = function (o) {
    o = o || {};
    var F = { met: !!o.met, run: null, node: { k: 'none', id: '' }, losses: 0 };
    function fresh() { F.run = M.newRun({ met: F.met }); F.losses = 0; }
    function go(s) { var a = s.split(':'); F.node = { k: a[0], id: a[1] || '' }; keep(); }
    function keep() {      // いまの区間を覚える。結果まで来たら消す
      var n = F.node, sec = n.k === 'route' ? 'route' : n.k === 'play' || s0() ? n.id : null, t = null;
      if (n.k === 'end') t = ''; else if (sec && KEEP[sec]) { var r = {}, k; for (k in F.run) if (k !== 'met') r[k] = F.run[k]; t = JSON.stringify({ v: VER, sec: sec, losses: F.losses, run: r }); } if (t === null) return; try { if (o.save) o.save(t); } catch (e) { }
      function s0() { return n.k === 'scene' && n.id === 'core'; }
    }
    function read() {      // 覚えてあるもの。こわれていたら無かったことにする
      var d = null; try { d = JSON.parse((o.load && o.load()) || 'null'); } catch (e) { return null; } if (!d || typeof d !== 'object' || d.v !== VER || !KEEP[d.sec] || !d.run || typeof d.run !== 'object') return null;
      var q = d.run, r = M.newRun({ met: F.met }), i; r.ch = q.ch === 'a' ? 'a' : 'k'; r.kits = Math.floor(num(q.kits, 3)); r.cross = Math.floor(num(q.cross, 100)); for (i = 0; i < 12; i++) r.frag[i] = Array.isArray(q.frag) && q.frag[i] ? 1 : 0;
      ['score', 'kills', 'multi', 'saved', 'lost', 'dmg', 'retry', 'time', 'chain', 'shots', 'hits', 'graze', 'bump'].forEach(function (k) { r[k] = num(q[k], 1e7); }); r.sunk = num(q.sunk, 1e4); r.tips = Math.floor(num(q.tips, 15)); r.al = Array.isArray(q.al) ? bits(q.al, 6) : null; r.cp = d.sec === 'fleet' ? cpOk(q.cp) : null; r.route = q.route === 'light' || q.route === 'belt' ? q.route : null; if (d.sec === 'light') { if (!M.canLight(r)) return null; r.route = 'light'; }
      return { sec: d.sec, run: r, losses: Math.floor(num(d.losses, 4)) };
    }
    F.begin = function () { fresh(); go('scene:port'); };
    F.saved = function () { var d = read(); return d ? { sec: d.sec, no: d.sec === 'route' ? '' : M.SECN[d.sec].no, name: d.sec === 'route' ? '月への分かれ道' : M.SECN[d.sec].name + (d.run.cp ? '　' + M.ACTN(d.run.cp.act) : ''), score: Math.round(d.run.score + (d.run.cp ? d.run.cp.score : 0)) } : null; };
    F.resume = function () { var d = read(); if (!d) { F.begin(); return false; } F.run = d.run; F.losses = d.losses; go(d.sec === 'route' ? 'route' : d.sec === 'core' ? 'scene:core' : 'play:' + d.sec); return true; };
    F.done = function () { if (F.node.k === 'scene') go(NEXT['scene:' + F.node.id]); };
    F.win = function (S) { if (F.node.k !== 'play') return; S.finish(); F.losses = 0; go(NEXT['play:' + F.node.id]); };
    // 幕の区切りを覚える（moon_main.js が、幕の変わり目で呼ぶ）。突破・はじめから・ほかの区間で消える
    F.mark = function (S) { if (F.node.k !== 'play' || F.node.id !== 'fleet' || !S.cp || S.solo || !(S.act > 1)) return; F.run.cp = S.cp(); keep(); };
    F.restart = function () { F.run.cp = null; keep(); };
    F.lose = function (S) { var c = F.run.cp; F.run.retry++; F.run.dmg += Math.max(0, S.dmg - (c ? c.dmg : 0)); F.run.time += Math.max(0, S.t + (S.t0 || 0) - (c ? c.time : 0)); F.losses = Math.min(4, F.losses + 1); keep(); };
    F.open = function () { return M.canLight(F.run); };
    F.pick = function (id) { if (F.node.k !== 'route' || (id !== 'belt' && id !== 'light') || (id === 'light' && !F.open())) return false; F.run.route = id; go('play:' + id); return true; };
    F.no = function (id) { return M.SECN[id].no; };
    F.opts = function () { var q = { seed: 1 + Math.floor(Math.random() * 1e6), losses: F.losses }; if (F.run.cp && F.node.id === 'fleet') q.cp = F.run.cp; return q; };
    // 負けたあとの手助け。かくさずに字で出す（本体の 58_ease.js と同じ考え）
    F.easeText = function () { var n = F.losses; return n < 1 ? '' : n < 2 ? '修理を 2 こ積んで、出なおします' : '手助け ' + (n - 1) + '　受ける傷 ' + CUT[n] + '・ねらいが合いやすい・ボスが早く弱る'; };
    F.result = function () { var r = F.run, k = M.rank(r); return { rank: k.rank, point: k.p, score: Math.round(r.score), frag: r.frag.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0), dmg: Math.round(r.dmg), retry: r.retry, time: Math.round(r.time), saved: r.saved, kills: r.kills, multi: r.multi, chain: r.chain, graze: r.graze || 0, bump: r.bump || 0, route: r.route, sunk: r.sunk || 0, ally: r.al ? r.al.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0) : null }; };
    F.jump = function (id) { if (!F.run) fresh(); F.run.cp = null; if (id === 'light' || id === 'belt') F.run.route = id; go(id === 'route' || id === 'end' ? id : (M.SECN[id] ? 'play:' : 'scene:') + id); };
    fresh(); return F;
  };
})(typeof window !== 'undefined' ? window : globalThis);
