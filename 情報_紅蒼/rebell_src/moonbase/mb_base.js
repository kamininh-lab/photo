// 第5章の外伝「月の裏側」: 寸法・進みの記録・評価。
//   MB.P = 進みの記録（localStorage の rebell_tsukiura1。つづきコードには入らない）
//     at = 最後の灯のある部屋、seen = 行った部屋、got = 拾った物・読んだ記録、pow = 力（k 月渡り・a 月影・r 刻戻し）、
//     sw = 灯りやレバーやこわした壁、elite = 倒した強敵、told = 見た会話、time 秒・dmg・retry = 評価に使う数
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, KEY = 'rebell_tsukiura1';
  var MB = window.MB = { T: 12, CW: 32, CH: 18, VW: R.W, VH: R.H, D: 2.5, KEY: KEY, mode: 'boot', t: 0, P: null, room: null, REVIVE: 1500, FALL: 12 };      // D = 1 px を何ドットで描くか（画面は 960 x 540 ドット）
  MB.STONES = ['s1', 's2', 's3', 's4']; MB.RECS = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8'];

  MB.fresh = function () {
    return { v: 1, at: 'a1', seen: {}, got: {}, pow: { k: 0, a: 0, r: 0 }, sw: {}, elite: {}, told: {}, lv: 1, exp: 0, potions: 3, crystals: 0, time: 0, dmg: 0, retry: 0, boss: 0, done: 0 };
  };
  function num(v, lo, hi, d) { return typeof v === 'number' && isFinite(v) ? R.clamp(v, lo, hi) : d; }
  function flags(o) { var q = {}, k; if (o && typeof o === 'object') for (k in o) if (Object.prototype.hasOwnProperty.call(o, k) && o[k]) q[String(k).slice(0, 12)] = typeof o[k] === 'number' ? o[k] : 1; return q; }
  // 読んだ記録を、こわれていても遊べる形に直す。使えないときは null
  MB.mend = function (o) {
    if (!o || typeof o !== 'object' || o.v !== 1) return null;
    var p = MB.fresh(), w = o.pow || {}, d = MB.ROOMS && MB.ROOMS[o.at];
    if (d && MB.lampOf(o.at)) p.at = o.at;
    ['seen', 'got', 'sw', 'elite', 'told'].forEach(function (k) { p[k] = flags(o[k]); });
    p.pow = { k: w.k ? 1 : 0, a: w.a ? 1 : 0, r: w.r ? 1 : 0 };
    p.lv = Math.round(num(o.lv, 1, 30, 1)); p.exp = num(o.exp, 0, 9999, 0); p.potions = Math.round(num(o.potions, 0, 9, 3)); p.crystals = Math.round(num(o.crystals, 0, 99, 0));
    p.time = num(o.time, 0, 1e6, 0); p.dmg = num(o.dmg, 0, 1e6, 0); p.retry = Math.round(num(o.retry, 0, 9999, 0)); p.boss = o.boss ? 1 : 0; p.done = o.done ? 1 : 0;
    return p;
  };
  MB.load = function () { try { var s = window.localStorage.getItem(KEY); return s ? MB.mend(JSON.parse(s)) : null; } catch (e) { return null; } };
  MB.save = function () {
    var P = MB.P, p = G.pl; if (!P || MB.noSave) return;
    if (p) { P.lv = p.lv; P.exp = p.exp; P.potions = p.potions; P.crystals = p.crystals; }
    if (G.stg) P.dmg = Math.round(G.stg.dmg);
    try { window.localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { }
  };
  MB.wipe = function () { try { window.localStorage.removeItem(KEY); } catch (e) { } };

  function count(L, o) { var n = 0, i; for (i = 0; i < L.length; i++) if (o[L[i]]) n++; return n; }
  // 探索の割合（%）: 行った部屋 1 つで 1、月長石 1 つで 2、帝国の記録 1 つで 1
  MB.find = function (P) {
    P = P || MB.P; var ids = Object.keys(MB.ROOMS).filter(function(k){return !MB.ROOMS[k].annex;}), tot = ids.length + MB.STONES.length * 2 + MB.RECS.length;
    return Math.floor((count(ids, P.seen) + count(MB.STONES, P.got) * 2 + count(MB.RECS, P.got)) / tot * 100 + 1e-6);
  };
  MB.stones = function () { return count(MB.STONES, MB.P.got); };
  MB.recs = function () { return count(MB.RECS, MB.P.got); };
  // 評価。◆ の数の決まりは、本体の入口（90_m_tsukiura.js の結果の画面）と同じ
  var LIM = { time: [1080, 1500, 2400], dmg: [200, 500, 1100], retry: [0, 2, 5] };
  MB.grade = function (P) {
    P = P || MB.P; var f = MB.find(P), n = { time: 0, dmg: 0, retry: 0, find: f >= 90 ? 3 : f >= 60 ? 2 : f >= 30 ? 1 : 0 }, k, i, sum;
    for (k in LIM) for (i = 0; i < 3; i++) if (P[k] <= LIM[k][i]) { n[k] = 3 - i; break; }
    sum = n.time + n.dmg + n.retry + n.find;
    return { rank: sum >= 11 ? 'S' : sum >= 8 ? 'A' : sum >= 5 ? 'B' : sum >= 2 ? 'C' : 'D', time: Math.round(P.time), dmg: Math.round(P.dmg), retry: P.retry, find: f, pips: n, sum: sum };
  };
  MB.has = function (k) { return !!MB.P.pow[k]; };
  MB.snd = function (n, o) { if (MB.sfx && MB.sfx(n, o)) return; R.snd(n, o); };      // mb_music.js の音があれば、そちらで
})();
