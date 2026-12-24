// 第5章の外伝「月の裏側」: 部屋を組む・行き来する・落ちて戻る・カメラ。
//   本編の 50_game.js には、外伝の城のために「R.Dungeon があれば、そこへ聞く」口がもとからある。その口を、この面のものに差しかえる。
//   MB.enter(部屋, 出入り口) で部屋に入る。MB.go(部屋, 出入り口) は、暗くなってから入る（12 コマずつ）。
//   MB.things = その部屋に置いてある物。1 つごとに { k: 種類, upd(), hit(hb), use(), near(p) … }。作り方は mb_gim.js の MB.GIM
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, MB = window.MB, T = MB.T, clamp = R.clamp;
  var DOOR_H = 4, FADE = 12;

  // ---- 組み立て ----
  function borders(d) {      // 左右の壁（戸口の分だけ空ける）と天井
    var L = [], k, sides = { L: [], R: [] }, H = d.h;
    if (d.sky) return L;
    if (!d.noCeil) L.push([0, 0, d.w, 1]);
    for (k in d.doors) if (k[0] === 'L' || k[0] === 'R') sides[k[0]].push(d.doors[k].y);
    ['L', 'R'].forEach(function (s) {
      var x = s === 'L' ? 0 : d.w - 1, y = 0;
      sides[s].sort(function (a, b) { return a - b; }).forEach(function (f) { if (f - DOOR_H > y) L.push([x, y, 1, f - DOOR_H - y]); y = f; });
      if (y < H) L.push([x, y, 1, H - y]);
    });
    return L;
  }
  MB.build = function (id) {
    var d = MB.ROOMS[id];
    function px(q) { return { x: q[0] * T, y: q[1] * T, w: q[2] * T, h: q[3] * T }; }
    return {
      id: 'moonbase', room: id, len: d.w * T, ground: [], solids: borders(d).concat(d.solid || []).map(px), platRects: (d.plat || []).map(function (q) { return { x: q[0] * T, y: q[1] * T, w: q[2] * T }; }), blockRects: [],
      boss: { trigger: 1e9 }, dun: true, title: d.name, sub: '', bgm: d.bgm
    };
  };

  function clear() {
    ['enemies', 'shots', 'pshots', 'items', 'fx', 'parts', 'ghosts', 'texts', 'terminals', 'movers', 'crumbles', 'rings', 'fans', 'lasers', 'springs'].forEach(function (k) { G[k] = []; });
    ['boss', 'arena', 'arenaY', 'cross', 'bossCut', 'guardWait', 'amb', 'chase', 'talk', 'mako', 'sth'].forEach(function (k) { G[k] = null; });
    ['hitstop', 'slow', 'dazzle', 'bossIntro', 'invert', 'invertCd', 'goalT', 'stateT', 'flash', 'fade', 'fadeDir'].forEach(function (k) { G[k] = 0; });
    G.sakuraOn = false; G.sakuraK = 0; G.sakura = []; G.sakuraCam = undefined;
    G.bossDefeated = false; G.rage = false; G.chaseDone = false; G.ambDone = {}; G.storyDone = {}; G.state = 'play';
    G.tHint = { wall: 1, crumble: 1, fan: 1, ring: 1, laser: 1 };      // 本編の「初めての仕掛け」の知らせは、この面では出さない（言い方が合わないため）
    G.style = G.style || { pts: 0, rank: 0, pop: 0, recent: [], word: null };
    MB.sk = null; MB.pillars = []; MB.finisher = false; MB.autoCross = MB.rewT = MB.cryT = MB.endWait = 0;      // 四角との戦いの続き（とどめの合図・刻戻しの幕・結末までの間）も、ここで切る
  }
  function calm(p) {      // 部屋に入ったとき、主人公の動きの続きを切る
    ['chT', 'chLv', 'chQ', 'landT', 'skidT', 'stopT', 'airAtk', 'airDashed', 'airShot', 'wallT', 'kickT', 'coyote', 'flipT', 'drop'].forEach(function (k) { p[k] = 0; });
    p.st = 'free'; p.stT = 0; p.atk = null; p.kusari = null; p.entry = false; p.buf = false; p.slammed = false; p.vanish = false; p.mover = null; p.hitWall = false; p.vy = 0; p.landAnim = null;
  }

  // 部屋に入る。at = 出入り口の名か 'lamp'
  MB.enter = function (id, at, opt) {
    var d = MB.ROOMS[id], p = G.pl, r, q, k;
    opt = opt || {};
    MB.room = r = { id: id, d: d, W: d.w * T, H: d.h * T, sky: (d.sky || 0) * T, t: 0 };
    // 下からも開く納骨堂・宝庫・地下の穴の天井。
    if(at==='D'&&({a2:'ax',n1:'crypt',n7:'vault'})[id]) MB.P.sw[({a2:'ax',n1:'crypt',n7:'vault'})[id]]=1;
    clear(); G.S = MB.build(id); G.stageIdx = 0; R.GRAV = d.grav || 0.45;
    r.solids = G.S.solids.slice(); r.plats = G.S.platRects.slice();      // 動かない地形（カメラ・戻る場所・絵が使う）
    MB.things = []; MB.pools = []; MB.near = null; MB.cut = null; MB.camTo = null;
    d.things.forEach(function (t, i) { var f = MB.GIM[t[0]], o; if (!f) throw new Error('知らない物: ' + t[0]); o = f.apply(null, [{ k: t[0], i: i, t: 0 }].concat(t.slice(1))); if (o) MB.things.push(o); });
    for (k in d.doors) if (k === 'E') MB.things.push(MB.elevator(d.doors[k], k));
    MB.replat();
    // 主人公
    calm(p); p.vx = 0;
    if (at === 'lamp') { q = MB.lampOf(id) || ['lamp', 4, 15]; p.x = q[1] * T; p.y = q[2] * T; p.face = q[1] > d.w * 0.6 && !d.doors.R ? -1 : 1; }
    else {
      q = d.doors[at]; k = at[0];
      if (k === 'L') { p.x = 20; p.y = q.y * T; p.face = 1; }
      else if (k === 'R') { p.x = r.W - 20; p.y = q.y * T; p.face = -1; }
      else if (k === 'U') { p.x = (q.x0 + q.x1) / 2 * T; p.y = 34; p.vy = 1; }
      else if (k === 'D') { p.x = q.x1 * T + 12; p.y = q.y * T; }
      else { p.x = q.x * T; p.y = q.y * T; }
      if ((k === 'L' || k === 'R') && opt.vx) p.vx = opt.vx;
    }
    p.ground = at[0] !== 'U'; p.inv = Math.max(p.inv, opt.inv || 30); p.steady = { x: p.x, y: p.y };
    MB.safe = { x: p.x, y: p.y }; r.at = at; MB.P.seen[id] = 1;
    MB.camSnap();
    if (MB.onEnter) MB.onEnter(id, at, opt);
    if (!opt.quiet) MB.save();
  };
  // 乗れる足場を集めなおす（動く床・葉・2 進数の足場・刻戻しの橋もふくむ。無いときは gone の印）
  MB.replat = function () { var L = G.S.platRects.concat(G.movers, G.crumbles); MB.things.forEach(function (o) { if (o.plat) L.push(o.plat); }); G.plats = L; };
  MB.solid = function (s, on) { var L = G.S.solids, i = L.indexOf(s); if (on && i < 0) L.push(s); else if (!on && i >= 0) L.splice(i, 1); };

  // ---- 行き来 ----
  MB.go = function (id, at, opt) { if (!MB.trans) MB.trans = { t: 0, id: id, at: at, opt: opt || {} }; };
  MB.stepTrans = function () {      // 戻り値 true = 暗いので、時を止めておく
    var q = MB.trans; if (!q) return false;
    q.t++;
    if (q.t === FADE) MB.enter(q.id, q.at, q.opt);
    if (q.t >= FADE * 2) MB.trans = null;
    return q.t <= FADE;
  };
  MB.dark = function () { var q = MB.trans; return q ? clamp(q.t <= FADE ? q.t / FADE : 2 - q.t / FADE, 0, 1) : 0; };
  function doors(p, r) {
    var D = r.d.doors, k, q, vx, w;
    for (k in D) {
      q = D[k];
      if (k[0] === 'L' || k[0] === 'R') {
        if (Math.abs(p.y - q.y * T) > DOOR_H * T || (k[0] === 'L' ? p.x > 9.5 : p.x < r.W - 9.5)) continue;
        if (k[0] === 'L' ? !(I.down.left || p.vx < 0 || p.st === 'dash') : !(I.down.right || p.vx > 0 || p.st === 'dash')) continue;      // 戸のほうへ進もうとしているときだけ
        if (q.lock && !MB.P.sw[q.lock]) { if (!(MB.lockT > MB.t)) { MB.lockT = MB.t + 90; R.GX.toast(MB.things.some(function (o) { return o.k === 'lever' && o.id === q.lock; }) ? 'そばの レバーで ひらく' : 'むこうがわから しまっている', '#c8d4f0'); R.snd('deny'); } continue; }
        if ((w = MB.things.filter(function (o) { return o.hot && o.fire; })[0])) { w.fire(); return; }      // かけぬけて来て、まだ始まっていない会話は、戸の前で
        vx = p.vx; MB.go(q.to, q.at, { vx: clamp(vx || (k[0] === 'L' ? -2 : 2), -3, 3) }); return;
      }
      if (k[0] === 'D' && p.y > r.H + 14 && p.x > q.x0 * T - 6 && p.x < q.x1 * T + 6) { MB.go(q.to, q.at); return; }
      if (k[0] === 'U' && p.y - p.h < -6 && p.vy < 0 && p.x > q.x0 * T - 4 && p.x < q.x1 * T + 4) { MB.go(q.to, q.at); return; }
    }
  }

  // ---- 落ちた・熱い鉄に入った: 体力を少し失って、手前の足場へ戻る（倒れることはない）----
  MB.fall = function (why) {
    var p = G.pl, c = p.chars[p.who], d = Math.min(R.Ease.dmg(MB.FALL), Math.max(0, Math.floor(c.hp) - 1));
    if (MB.fallT > 0 || G.state !== 'play') return;
    c.hp -= d; if (G.stg) { G.stg.dmg += d; G.stg.hurts++; }
    MB.fallT = 22; MB.fallAt = { x: p.x, y: p.y, why: why || 'pit' };
    R.GX.text(p.x, Math.min(p.y, MB.room.H) - 40, '-' + d, '#ff5a6a'); MB.snd(why === 'water' ? 'splash' : why === 'iron' ? 'sizzle' : 'hurt');
    G.combo = 0; p.hurtFaceT = 55;
  };
  function backUp(p) {
    calm(p); p.vx = 0; p.x = MB.safe.x; p.y = MB.safe.y; p.ground = true; p.jumps = 0; p.inv = 80; G.cross = null;
    R.GX.fx({ type: 'ring', x: p.x, y: p.y - 17, life: 20, r: 34, col: p.who === 'aoi' ? '#7af3ff' : '#ff9ad8' });
    if (MB.onBack) MB.onBack(p);
  }
  function onStatic(p) {      // 動かない床の、ふちではない所に立っているか
    var r = MB.room, i, s, L = r.solids, a = p.x - 12, b = p.x + 12;
    for (i = 0; i < L.length; i++) { s = L[i]; if (Math.abs(s.y - p.y) < 1 && a >= s.x && b <= s.x + s.w && G.S.solids.indexOf(s) >= 0) return true; }
    for (i = 0, L = r.plats; i < L.length; i++) { s = L[i]; if (Math.abs(s.y - p.y) < 1 && a >= s.x && b <= s.x + s.w) return true; }
    return false;
  }
  // 倒れた子は、25 秒で起きあがる
  function revive(p) {
    ['kurenai', 'aoi'].forEach(function (k) {
      var c = p.chars[k]; if (!c.down) { c.downT = 0; return; }
      c.downT = (c.downT || 0) + 1;
      if (c.downT >= MB.REVIVE) { c.down = false; c.downT = 0; c.hp = Math.round(c.max * 0.4); R.mood('shy', k, 130); R.GX.toast((k === 'kurenai' ? '紅' : '蒼') + ' が起きあがった！', '#9dffb0'); R.snd('potion'); }
    });
  }

  // ---- 使う物（灯・レバー・こわれた物・記録）。前に立って ↑ ----
  MB.findNear = function (p) {
    var best = null, bd = 1e9, d;
    if (p.ground && p.st === 'free' && G.state === 'play') MB.things.forEach(function (o) {
      if (!o.use || (G.boss && !o.boss) || (o.can && !o.can())) return;
      d = Math.abs(p.x - o.x) + Math.abs(p.y - o.y) * 2; if (Math.abs(p.x - o.x) < (o.r || 18) && Math.abs(p.y - o.y) < 14 && d < bd) { bd = d; best = o; }
    });
    return best;
  };
  R.hitThings = function (hb) {      // 斬撃・飛ぶ斬撃・鎖鎌が、物に当たったか（mb_gim.js の hit）
    MB.things.forEach(function (o) { if (o.hit && !o.off && !(o.hitT > G.time) && R.overlap(hb, o.box ? o.box() : { x: o.x - 10, y: o.y - 26, w: 20, h: 26 })) { o.hitT = G.time + 16; o.hit(hb); } });
  };

  // 旧聖堂区にいるか。ここは、探索の割合にも評価（時間・傷・やり直し）にも入らない寄り道。いるあいだの傷は、入ったときの数へもどしておく
  MB.apart = function () { var r = MB.room; if (!r || !r.d.annex) return false; if (G.stg) { if (r.dmg0 === undefined) r.dmg0 = G.stg.dmg; G.stg.dmg = r.dmg0; } return true; };
  // ---- 本編のプログラムから呼ばれる口 ----
  R.Dungeon = {
    start: function () { }, inside: function () { return true; }, seal: function () { }, relic: function () { }, flash: function () { }, parry: function () { }, parryHit: function () { return false; }, hud: function () { },
    deathY: function () { return 1e6; },
    onKill: function (e) { if (MB.onKill) MB.onKill(e); },
    pickup: function () { },
    update: function () {
      var p = G.pl, r = MB.room, i, q;
      r.t++; if (!MB.apart()) MB.P.time += 1 / 60;
      if (MB.fallT > 0) { p.vx = 0; p.vy = 0; p.inv = Math.max(p.inv, 20); p.st = 'free'; if (--MB.fallT === 0) backUp(p); }
      else {
        for (i = 0; i < MB.things.length; i++) { q = MB.things[i]; q.t++; if (q.upd) q.upd(p); }
        if (MB.things.some(function (o) { return o.gone; })) MB.things = MB.things.filter(function (o) { return !o.gone; });
        for (i = 0; i < MB.pools.length; i++) { q = MB.pools[i]; if (p.x > q.x && p.x < q.x + q.w && p.y > q.y + 5 && p.y < q.y + q.h + 60) { MB.fall(q.kind); break; } }
        if (!MB.trans) doors(p, r);
        if (!MB.trans && p.y > r.H + 40) MB.fall('pit');
        if (p.ground && p.st === 'free' && (!G.arena || (p.x > G.arena[0] + 12 && p.x < G.arena[1] - 12)) && onStatic(p)) { MB.safeT = (MB.safeT || 0) + 1; if (MB.safeT > 3) MB.safe = { x: p.x, y: p.y }; } else MB.safeT = 0;
      }
      revive(p);
    },
    cam: function (p) { MB.camStep(p); return true; },
    draw: function (g, cam) { if (MB.drawThings) MB.drawThings(g, cam); },
    minimap: function (g, x, y, w, h, TX) { if (MB.minimap) MB.minimap(g, x, y, w, h, TX); }
  };

  // ---- カメラ。G.cam.x = 画面の左はし、G.cam.y = 上はしの符号を変えたもの（本編と同じ決まり）----
  function aim(p) {
    var r = MB.room, x, y, lo = 0, hi = r.W - R.W, c = MB.camTo;
    if (c) return [clamp(c.x - R.W / 2, 0, Math.max(0, r.W - R.W)), clamp(c.y - R.H / 2, -r.sky, r.H - R.H)];
    x = p.x - R.W / 2 + p.face * 26; y = p.y - 138;
    if (G.arena && G.arena[1] - G.arena[0] >= R.W) { lo = G.arena[0]; hi = G.arena[1] - R.W; }
    return [clamp(x, lo, Math.max(lo, hi)), clamp(y, -r.sky, r.H - R.H)];
  }
  MB.camSnap = function () { var a = aim(G.pl); G.cam.x = a[0]; G.cam.y = -a[1]; };
  MB.camStep = function (p) {
    var a = aim(p), k = MB.camTo ? MB.camTo.k || 0.06 : 0.1, dy = -a[1] - G.cam.y, dx = a[0] - MB.camX;
    MB.camX += clamp(dx * k, -9, 9); G.cam.x = MB.camX;
    G.cam.y += clamp(dy * (MB.camTo ? k : 0.13), -11, 11);
  };
  Object.defineProperty(MB, 'camX', { get: function () { return MB._cx === undefined ? G.cam.x : MB._cx; }, set: function (v) { MB._cx = v; } });
  var snap0 = MB.camSnap; MB.camSnap = function () { snap0(); MB._cx = G.cam.x; };
})();
