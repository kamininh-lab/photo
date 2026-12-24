// 第5章の外伝「月の裏側」: 部屋に置いてある物と仕掛け。
//   MB.GIM.種類(o, …) が、mb_rooms.js の 1 行（['種類', …]）から物を作る。位置はます → px に直す。
//   物が持てるもの: upd(p) 毎コマ／hit(hb) 攻撃が当たった／use() 前に立って ↑／can() 使えるか／label 使うときの札の字／plat 乗れる足場／box() 当たりの箱
//   灯りの昼夜・レバー・こわした壁・開いた扉は MB.P.sw に残る（やり直しても、読みなおしても、そのまま）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, MB = window.MB, T = MB.T, GIM = MB.GIM = {}, clamp = R.clamp, rand = R.rand;
  function GX() { return R.GX; }
  function rect(o, x, y, w, h) { o.x = x * T; o.y = y * T; o.w = w * T; o.h = h * T; return o; }
  function at(o, x, y) { o.x = x * T; o.y = y * T; return o; }
  function onView(o) { return GX().onScreen(o.x, 60, o.y); }
  function spark(x, y, col, n) { GX().burst(x, y, n || 12, [col, '#ffffff'], 2.6, 24, 0.02); }

  // ---- 灯・拾う物・読む物 ----
  GIM.deco = function (o, kind, x, y) { o.kind = kind; return at(o, x, y); };
  MB.rest = function (o, quiet) {
    var p = G.pl, P = MB.P;
    ['kurenai', 'aoi'].forEach(function (k) { var c = p.chars[k]; c.down = false; c.downT = 0; c.hp = c.max; c.sp = Math.max(c.sp, 60); });
    p.potions = Math.max(p.potions, 3); P.at = MB.room.id; G.respawn = { x: MB.LAMPS.indexOf(P.at) * 1000, y: 0, stage: 0 };
    if (!quiet) { p.joyT = 70; p.joyAll = true; R.snd('checkpoint'); GX().toast('記録の灯 ― ここまでを記録した', '#ffe9a8'); GX().fx({ type: 'ring', x: o.x, y: o.y - 30, life: 26, r: 50, col: '#ffe9a8' }); GX().burst(o.x, o.y - 34, 18, ['#ffe9a8', '#ffffff', '#ffb86a'], 2.2, 40, -0.03); }
    MB.save();
  };
  GIM.tablet=function(o,x,y,text){
    at(o,x,y);o.label='碑文を読む';o.use=function(){GX().toast(text,'#ffdfa5');o.msg=G.toast;};
    o.upd=function(p){if(o.msg&&G.toast===o.msg&&G.toast.t>40&&Math.abs(p.x-o.x)<30&&Math.abs(p.y-o.y)<30)G.toast.t=40;};      // 前に立っているあいだは、消さない
    return o;
  };
  MB.sealBoost=function(n){
    var c=G.pl.chars;
    [c.kurenai,c.aoi].forEach(function(a){a.max+=5*n;if(!a.down)a.hp=Math.min(a.max,a.hp+5*n);});
  };
  GIM.seal=function(o,id,x,y){
    if(MB.P.got[id])return null;
    at(o,x,y);o.id=id;o.label='紋章を取る';
    o.use=function(){
      if(MB.P.got[id])return;
      MB.P.got[id]=1;o.gone=true;MB.sealBoost(1);
      R.snd('levelup');MB.snd('gem');spark(o.x,o.y-18,'#ffe093',25);
      GX().toast(({bone:'白銀',rose:'薔薇',glass:'蒼玻璃'})[id]+'の紋章　'+MB.sealCount()+'／3　ふたりの最大体力 ＋5','#ffe093');MB.save();
    };return o;
  };
  GIM.lamp = function (o, x, y) {
    at(o, x, y); o.lit = false; o.label = 'やすむ'; o.lamp = true;
    o.upd = function (p) { if (!o.lit && !G.boss && Math.abs(p.x - o.x) < 15 && Math.abs(p.y - o.y) < 6) { o.lit = true; MB.rest(o); } };
    o.can = function () { return o.lit; };
    o.use = function () { MB.rest(o); };
    return o;
  };
  GIM.item = function (o, type, x, y) {
    var id = 'i' + MB.room.id + o.i; at(o, x, y); if (type === 'potion' && MB.P.got[id]) return null;
    var it = { type: type, x: o.x, y: o.y - 12, t: 0, open: false }; G.items.push(it);
    if (type !== 'potion') return null;
    o.upd = function () { if (it.dead) { MB.P.got[id] = 1; o.gone = true; } };
    return o;
  };
  GIM.stone = function (o, id, x, y, need) {      // 月長石: 二人の体力の上限が上がる
    if (MB.P.got[id]) return null;
    at(o, x, y); o.id = id;
    o.upd = function (p) {
      o.show = !need || !!MB.P.sw[need];
      if (!o.show || Math.abs(p.x - o.x) > 13 || p.y - p.h > o.y - 4 || p.y < o.y - 26) return;
      MB.P.got[id] = 1; o.gone = true; MB.stoneUp(1); MB.snd('gem'); R.snd('levelup'); p.joyT = 90; p.joyAll = true;
      GX().toast('月長石 ' + MB.stones() + '／4 ― 体力の上限が上がった', '#cfe6ff'); GX().fx({ type: 'ring', x: o.x, y: o.y - 14, life: 30, r: 60, col: '#cfe6ff' }); spark(o.x, o.y - 14, '#cfe6ff', 26); MB.save();
    };
    return o;
  };
  MB.stoneUp = function (n) { var c = G.pl.chars; c.kurenai.max += 15 * n; c.aoi.max += 12 * n; ['kurenai', 'aoi'].forEach(function (k) { if (!c[k].down) c[k].hp = c[k].max; }); };
  GIM.rec = function (o, id, x, y) {      // 帝国の記録（読み物）
    at(o, x, y); o.id = id; o.label = 'よむ';
    o.use = function () { MB.read(id); };
    return o;
  };
  GIM.desk = function (o, x, y) { at(o, x, y); o.id = 'r7'; o.r = 26; o.label = 'しらべる'; o.use = function () { MB.read('r7'); }; return o; };
  GIM.pow = function (o, k, x, y) {      // 青い光のかけら = 力。取らずには通りすぎられない
    if (MB.P.pow[k]) return null;
    at(o, x, y); o.pow = k;
    o.upd = function (p) { if (Math.abs(p.x - o.x) < 14 && G.state === 'play' && !MB.trans) { MB.P.pow[k] = 1; o.gone = true; MB.gain(k, o); } };
    return o;
  };

  // ---- 敵・戦いの戸 ----
  GIM.foe = function (o, type, x, y, opt) { MB.foe(type, x * T, y * T, opt); return null; };
  GIM.shut = function (o, id, x, y, w, h) {      // 強敵と戦っている間だけ閉まる戸
    rect(o, x, y, w, h); o.kk = 0; o.s = { x: o.x, y: o.y, w: o.w, h: o.h };
    o.upd = function () { var on = MB.fight === id; o.kk = clamp(o.kk + (on ? 0.12 : -0.05), 0, 1); MB.solid(o.s, on); };
    return o;
  };
  GIM.elite = function (o, type, x, y, a0, a1, trig) {
    if (MB.P.elite[type]) return null;
    at(o, x, y);
    o.upd = function (p) {
      if (MB.trans || G.state !== 'play' || !(trig * T < o.x ? p.x > trig * T : p.x < trig * T)) return;
      o.gone = true; MB.fight = type; G.arena = [a0 * T, a1 * T]; MB.eliteStart(type, o.x, o.y);
    };
    return o;
  };
  GIM.boss = function (o, x, y) { at(o, x, y); MB.bossAt = { x: o.x, y: o.y }; if (MB.bossRoom) MB.bossRoom(o); return o; };

  // ---- こわせる壁・床・竹 ----
  GIM.brk = function (o, id, x, y, w, h, kind) {
    if (MB.P.sw[id]) return null;
    rect(o, x, y, w, h); o.id = id; o.kind = kind; o.n = 2; o.s = { x: o.x, y: o.y, w: o.w, h: o.h }; o.shk = 0;
    if (kind !== 'bamboo') MB.solid(o.s, true); else o.s.y = o.y;
    o.box = function () { return kind === 'floor' ? { x: o.x - 4, y: o.y - 10, w: o.w + 8, h: 16 } : { x: o.x - 3, y: o.y, w: o.w + 6, h: o.h }; };
    o.upd = function (p) {
      if (o.shk > 0) o.shk--;
      if (kind === 'floor' && p.ground && p.y === o.y && p.x > o.x && p.x < o.x + o.w && p.landT > 0 && !o.land) { o.land = true; o.hit(); } else if (!p.ground) o.land = false;      // 上で強く着地しても、ひびが入る
    };
    o.hit = function () {
      o.shk = 10; R.snd('hit_heavy'); spark(o.x + o.w / 2, o.y + (kind === 'floor' ? 0 : o.h / 2), kind === 'bamboo' ? '#9dffcf' : '#d8a090', 8);
      if (--o.n > 0) return;
      MB.P.sw[id] = 1; o.gone = true; MB.solid(o.s, false); MB.snd('break'); GX().shake(6);
      for (var i = 0; i < 26; i++) GX().part(o.x + rand(0, o.w), o.y + rand(0, o.h), rand(-1.6, 1.6), rand(-2.6, 0.4), rand(24, 50), kind === 'bamboo' ? ['#9dffcf', '#e8fff0'][i % 2] : ['#a05a4a', '#6a3830', '#d8a090'][i % 3], 2, 0.12);
      if (MB.onBreak) MB.onBreak(o); MB.save();
    };
    return o;
  };

  // ---- 動く床・押し型・くずれる床・足場・たまり ----
  GIM.plat = function (o, x, y, w) { var s = { x: x * T, y: y * T, w: w * T }; G.S.platRects.push(s); MB.room.plats.push(s); return null; };
  GIM.lift = function (o, x, y, w, dx, dy, per, ph) { G.movers.push({ x0: x * T, y0: y * T, x: x * T, y: y * T, w: w * T, dx: dx * T, dy: dy * T, per: per, ph: ph, kind: 'mb' }); return null; };
  GIM.crumb = function (o, x, y, w) { G.crumbles.push({ x: x * T, y: y * T, y0: y * T, w: w * T, t: 0, gone: 0, crumble: true }); return null; };
  GIM.pool = function (o, x, y, w, h, kind) { MB.pools.push({ x: x * T, y: y * T, w: w * T, h: h * T, kind: kind }); return null; };
  GIM.press = function (o, x, y, w, h, travel, per, ph) {      // 打ち下ろす型: ふるえる（0.5 秒）→ 落ちる → 少し止まる → 上がる
    rect(o, x, y, w, h); o.y0 = o.y; o.s = { x: o.x, y: o.y, w: o.w, h: o.h }; MB.solid(o.s, true); o.travel = travel * T; o.u = 0;
    o.upd = function (p) {
      var q = (G.time + ph) % per, u, up = o.u, b, d;
      o.warn = q >= 90 && q < 120;
      u = q < 120 ? 0 : q < 127 ? Math.pow((q - 119) / 8, 2) : q < 152 ? 1 : 1 - (q - 152) / (per - 152);
      o.u = u; o.s.y = o.y0 + o.travel * u; o.y = o.s.y;
      if (u === 1 && up < 1) { if (onView(o)) { GX().shake(4); R.snd('slam_red'); } GX().dust(o.x + o.w / 2, o.y + o.h, 8); }
      b = { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h };
      if (u > up && R.overlap(b, o.s) && p.y > o.s.y + 8) {
        d = p.x < o.x + o.w / 2 ? -1 : 1; if (p.inv <= 0 || p.st !== 'dash') GX().hurtPlayer(18, d, true);
        p.x = d < 0 ? o.x - p.w / 2 - 1 : o.x + o.w + p.w / 2 + 1;
      }
    };
    return o;
  };

  // ---- 第二層: 昼と夜の灯・葉の足場 ----
  MB.day = function () { return !!MB.P.sw.day; };
  GIM.sun = function (o, x, y) {
    at(o, x, y); o.label = 'きりかえる'; o.box = function () { return { x: o.x - 9, y: o.y - 34, w: 18, h: 34 }; };
    o.use = o.hit = function () {
      if (o.lock > G.time) return; o.lock = G.time + 20;
      MB.P.sw.day = MB.day() ? 0 : 1; MB.snd('sun'); R.snd('switch'); G.flash = Math.max(G.flash, 0.12);
      GX().fx({ type: 'ring', x: o.x, y: o.y - 28, life: 26, r: 90, col: MB.day() ? '#fff0b0' : '#9ab0ff' });
      GX().toast(MB.day() ? '昼の灯 ― 緑の葉がひらく' : '夜の灯 ― 青い花がひらく', MB.day() ? '#fff0b0' : '#9fd0ff');
    };
    return o;
  };
  GIM.leaf = function (o, x, y, w, when) {
    at(o, x, y); o.w = w * T; o.when = when; o.plat = { x: o.x, y: o.y, w: o.w, gone: false }; o.kk = 0;
    function on() { return MB.day() === (when === 'day'); }
    o.kk = on() ? 1 : 0; o.plat.gone = !on();
    o.upd = function () { var n = on(); o.kk = clamp(o.kk + (n ? 0.12 : -0.12), 0, 1); o.plat.gone = !(n && o.kk > 0.3); };
    return o;
  };

  GIM.hop = function (o, x, y) {      // はねる葉: 踏むと、高くはね上がる（動きは、本編のバネと同じ。二段ジャンプも、もう一度できる）
    at(o, x, y); o.sp = { x: o.x, y: o.y, t: 0 }; o.last = 0; G.springs.push(o.sp);
    o.upd = function () {
      if (o.sp.t > o.last) { MB.snd('hop'); for (var i = 0; i < 9; i++) GX().part(o.x + rand(-13, 13), o.y - rand(4, 9), rand(-0.9, 0.9), rand(-3.4, -1.2), rand(22, 40), ['#caff7a', '#7be06a', '#ffffff'][i % 3], 1.6, 0.07); }
      o.last = o.sp.t;
    };
    return o;
  };

  // ---- 力で動くもの ----
  GIM.ring = function (o, x, y) {      // 月渡りの輪（紅の鎖。力を取るまでは、光らない）
    at(o, x, y); o.r0 = { x: o.x, y: o.y, t: 0 };
    o.upd = function () { var on = MB.has('k'), i = G.rings.indexOf(o.r0); o.r0.t++; o.on = on; if (on && i < 0) G.rings.push(o.r0); };
    o.upd(); return o;
  };
  GIM.grid = function (o, x, y, w, h) {      // 青い光の格子（蒼の月影 = ダッシュですり抜ける）
    rect(o, x, y, w, h); o.s = { x: o.x, y: o.y, w: o.w, h: o.h }; MB.solid(o.s, true);
    o.upd = function (p) {
      var a = MB.has('a') && p.who === 'aoi', inside = p.x + p.w / 2 > o.x && p.x - p.w / 2 < o.x + o.w && p.y > o.y && p.y - p.h < o.y + o.h;
      o.open = (a && p.st === 'dash') || (inside && o.open);
      if (inside && o.open && p.st !== 'dash') { p.vx = p.face * 4; p.x += p.face * 2; if (G.t % 3 === 0) GX().ghost(p, 10); }
      MB.solid(o.s, !o.open);
      if (!o.open && p.hitWall && !inside && Math.abs(p.x - (o.x + o.w / 2)) < o.w / 2 + 9 && p.y > o.y && !(o.told > G.time)) { o.told = G.time + 240; GX().toast(MB.has('a') ? '青い光の格子 ― 蒼のダッシュで、すり抜ける' : '青い光の格子 ― いまは、通れない', '#7af3ff'); }
    };
    return o;
  };
  MB.REW_T = 480;
  GIM.rew = function (o, kind, x, y, w, cons, rise) {      // こわれた橋・昇降機・柱（柱は mb_shikaku.js）: 印の前で ↑ → しばらく、こわれる前に戻る（刻戻し）
    at(o, x, y); o.w = w * T; o.kind = kind; o.left = 0; o.kk = 0; var m = null;
    if (kind === 'bridge') o.plat = { x: o.x, y: o.y, w: o.w, gone: true };
    if (kind === 'lift') { o.rise = rise * T; m = o.m = { x0: o.x, y0: o.y, x: o.x, y: o.y, w: o.w, dx: 0, dy: 0, per: 600, ph: 0, kind: 'rew', gone: true }; G.movers.push(m); }
    o.upd = function () {
      if (o.left > 0 && --o.left === 0) MB.snd('rewoff');
      o.kk = clamp(o.kk + (o.left > 0 || (m && m.y0 < o.y) ? 0.05 : -0.08), 0, 1); if (o.plat) o.plat.gone = !(o.left > 0 && o.kk > 0.6);
      if (m) {      // かごは、直ったら上の棚へ。時間がたつと下りて、またこわれる
        if (o.left > 0 && o.kk > 0.6) { if (m.gone) MB.snd('lift'); m.gone = false; m.y0 = Math.max(o.y - o.rise, m.y0 - 1.6); } else if (o.left <= 0 && !m.gone) { m.y0 = Math.min(o.y, m.y0 + 2); if (m.y0 >= o.y && m.y >= o.y) m.gone = true; }
      }
    };
    o.go = function () { o.left = MB.REW_T; MB.snd('rewind'); G.flash = Math.max(G.flash, 0.1); GX().fx({ type: 'ring', x: G.pl.x, y: G.pl.y - 17, life: 24, r: 60, col: '#9fe0ff' }); if (MB.onRewind) MB.onRewind(o); };
    cons.forEach(function (cx) { MB.things.push({ k: 'rewc', t: 0, x: cx * T, y: y * T, label: '刻戻し', of: o, can: function () { return MB.has('r') && o.left < 60; }, use: o.go }); });
    return o;
  };
  GIM.up = function (o, x, y, w, h, per, on) {      // 上向きの重力の柱: 決まった間だけ、体が上へ落ちる
    rect(o, x, y, w, h); o.f = { x: o.x, y: o.y, w: o.w, h: o.h };
    o.upd = function () { var q = G.time % per, a = q < on, i = G.fans.indexOf(o.f); o.warn = q >= per - 40; o.on = a; if (a && i < 0) G.fans.push(o.f); else if (!a && i >= 0) G.fans.splice(i, 1); };
    return o;
  };

  // ---- 第四層: レバー・論理の扉・2 進数の足場 ----
  MB.sw = function (k) { return MB.P.sw[k] ? 1 : 0; };
  GIM.lever = function (o, id, x, y, once) {
    at(o, x, y); o.id = id; o.label = 'うごかす';
    o.can = function () { return !(once && MB.sw(id)); };
    o.use = o.hit = function () {
      if (o.lock > G.time || !o.can()) return; o.lock = G.time + 20;
      MB.P.sw[id] = MB.sw(id) ? 0 : 1; R.snd('switch'); spark(o.x, o.y - 18, '#7af3ff', 8);
      var link={grave:'鎖の鐘楼',root:'棘薔薇の庭',east:'地下の穴'};
      if(link[id])GX().toast(link[id]+'への近道が開いた','#ffe04a');
      else if (id === 'sc') GX().toast('近道の戸が開いた ― 大温室へもどれる', '#ffe04a'); else GX().toast('レバー ' + id + ' ＝ ' + MB.sw(id), MB.sw(id) ? '#7af3ff' : '#8a9ac8');
      MB.save();
    };
    return o;
  };
  var COND = {
    'A': function (a) { return a; }, 'A AND B': function (a, b) { return a && b; }, 'A OR B': function (a, b) { return a || b; }, 'A XOR B': function (a, b) { return a !== b; }, 'NOT (A OR B)': function (a, b) { return !(a || b); }
  };
  MB.COND = COND;
  function gate(o, id, x, y, w, h) {      // 一度開いた扉は、開いたまま
    rect(o, x, y, w, h); o.id = id; o.s = { x: o.x, y: o.y, w: o.w, h: o.h }; o.kk = MB.P.sw[id] ? 1 : 0; o.flat = h < w; if (!MB.P.sw[id]) MB.solid(o.s, true);
    o.openUp = function () { MB.P.sw[id] = 1; MB.solid(o.s, false); MB.snd('gate'); R.snd('checkpoint'); MB.save(); };
    o.slide = function () { o.kk = clamp(o.kk + (MB.P.sw[id] ? 0.06 : 0), 0, 1); };
    return o;
  }
  var NEAR = 170;
  GIM.gate = function (o, id, x, y, w, h, cond) {
    gate(o, id, x, y, w, h); o.cond = cond;
    o.upd = function (p) {      // 開くのは、そば（画面の半分ほど）にいるときだけ。はなれた所の扉が、知らない間に開かないように
      o.v = !!COND[cond](!!MB.sw('A'), !!MB.sw('B')); o.slide();
      if (!MB.P.sw[id]) { o.wait = o.v && Math.abs(p.x - (o.x + o.w / 2)) < NEAR ? (o.wait || 0) + 1 : 0; if (o.wait > 24) { o.openUp(); GX().toast(cond + ' ＝ 1 ― 扉が開いた', '#7af3ff'); } }
    };
    return o;
  };
  var CNT = 50; MB.CNT = CNT;
  MB.count = function () { return Math.floor(MB.cntT / CNT) % 16; };
  GIM.count = function (o, x, y) {      // 壁の数字: 0〜15 を、くり返し数える。o.own = 数える役（部屋に 1 つ）
    at(o, x, y); o.own = !MB.things.some(function (q) { return q.k === 'count'; }); if (o.own) { MB.cntT = 0; MB.frozen = 0; }
    o.upd = function () { if (!o.own) return; if (MB.frozen > 0) MB.frozen--; else MB.cntT++; };
    return o;
  };
  GIM.bit = function (o, x, y, w, b) {
    at(o, x, y); o.w = w * T; o.b = b; o.plat = { x: o.x, y: o.y, w: o.w, gone: true };
    o.upd = function () { var n = MB.count(), on = !!(n & b), last = MB.cntT % (CNT * b) >= CNT * b - 16; o.plat.gone = !on; o.on = on; o.warn = on && last && !(MB.frozen > 16); };
    return o;
  };
  GIM.numgate = function (o, id, x, y, w, h, num, lx) {      // 決まった数のときに止めると開く扉。レバーは lx に
    gate(o, id, x, y, w, h); o.num = num; o.upd = function () { o.slide(); };
    var fy = (y + h) * T, L = { k: 'stop', t: 0, x: lx * T, y: fy, label: 'とめる', num: num, can: function () { return !MB.P.sw[id]; } };
    L.use = L.hit = function () {
      if (MB.P.sw[id] || L.lock > G.time) return; L.lock = G.time + 30; MB.frozen = 70; R.snd('switch'); spark(L.x, L.y - 18, '#7af3ff', 8);
      var n = MB.count(); if (n === num) { o.openUp(); GX().toast('1010 ＝ 10 ― 扉が開いた', '#7af3ff'); } else { R.snd('deny'); GX().toast('いまは ' + n + '。扉がほしいのは ' + num, '#ff9db8'); }
    };
    MB.things.push(L); return o;
  };

  // ---- 昇降機（doors の E）。前に立って ↑ ----
  MB.elevator = function (q, k) { return { k: 'lift_e', t: 0, x: q.x * T, y: q.y * T, r: 20, label: q.to==='n1'?'旧聖堂へ':q.to==='a1'?'月面へ':'のる', use: function () { MB.snd('lift'); MB.go(q.to, q.at); } }; };

  // ---- 無線・会話・手引き（通ったときに、1 度だけ）----
  GIM.say = function (o, x, key, y) { return once(o, x, key, y, 'say'); };
  GIM.talk = function (o, x, key, y) { return once(o, x, key, y, 'talk'); };
  GIM.hint = function (o, x, key, y) { return once(o, x, key, y, 'hint'); };
  function once(o, x, key, y, how) {
    if (MB.P.told[key]) return null;
    o.x = x * T;
    o.fire = function () { o.gone = true; o.hot = false; MB.P.told[key] = 1; if (how === 'talk') MB.talk(key); else MB.say(key); };
    o.upd = function (p) {      // 一度そこを通ったら（ダッシュでまたいでも）、次に地面で手があいた所で始まる
      var a = o.px; o.px = p.x; if (y == null || Math.abs(p.y - y * T) <= 40) o.hot = o.hot || Math.abs(p.x - o.x) <= 20 || (a != null && (a - o.x) * (p.x - o.x) < 0);
      if (!o.hot || MB.trans || G.boss) return; o.late = (o.late || 0) + 1;
      if (how === 'talk' && !(p.ground && (p.st === 'free' || (p.st === 'attack' && o.late > 24)))) return;      // ふりつづけていて手があかないときは、0.4 秒待って始める
      o.fire();
    };
    return o;
  }
})();
