// 志布志「紅い月へ」: 遊びの決まり（画面なしで動く。1 コマ = 1/60 秒）
//   M.newSim(区間, 記録, {seed, losses, god}) → S。S.step(入力) を毎コマよぶ。S.over = 'lost' | 'clear'。S.ev = 起きたこと（絵と音が読む）
//   奥へ進む区間: 船の z = S.z。敵や弾は世界の場所で持つ。船といっしょに進む物は、毎コマ S.v だけ前へ送る
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, clamp = M.clamp, damp = M.damp, PI = Math.PI, DT = 1 / 60;
  var EASE = [1, 1, 0.8, 0.65, 0.5];      // 同じ区間で負けた回数 → 受ける傷（本体の 58_ease.js と同じ）
  // 体力・大きさ・得点。arm = かたい（紅が得意）、q = すばやい（蒼が得意）
  var DEF = M.DEF = {
    drone: { hp: 3, r: 2.4, pts: 100, q: 1, size: 1 }, fighter: { hp: 6, r: 3.2, pts: 150, size: 1.3 }, rammer: { hp: 8, r: 2.6, pts: 200, size: 1.3 }, gunship: { hp: 34, r: 4.6, arm: 1, pts: 500, size: 2.2 }, trooper: { hp: 12, r: 2.6, pts: 400, size: 1.6 }, shieldp: { hp: 26, r: 3.1, arm: 1, pts: 100, size: 1.2, nolock: 1 },
    stealth: { hp: 9, r: 3.0, q: 1, pts: 350, size: 1.4 }, mboat: { hp: 26, r: 3.8, arm: 1, pts: 450, size: 2 }, mine: { hp: 2, r: 2.2, pts: 50, size: 2.4 }, stealer: { hp: 12, r: 3.0, q: 1, pts: 600, size: 1.6 }, patrol: { hp: 56, r: 9, arm: 1, pts: 800, size: 4.5, hx: 4.6, hy: 6, hz: 20, oy: 5 }, turret: { hp: 15, r: 3.4, arm: 1, pts: 300, size: 1.9 },
    walker: { hp: 44, r: 5.4, arm: 1, pts: 700, size: 3 }, miner: { hp: 28, r: 4.6, arm: 1, pts: 500, size: 2.2 }, missile: { hp: 1.5, r: 1.7, pts: 20, q: 1, size: 0.7 }, part: { hp: 40, r: 5, pts: 1000, size: 3 }
  };
  // 道の点 [[秒, x, y, 前へのへだたり], …] を、なめらかにつなぐ
  M.pathAt = function (P, t, o) {
    var n = P.length, i = 0, k; while (i < n - 2 && t > P[i + 1][0]) i++; var a = P[i > 0 ? i - 1 : 0], b = P[i], c = P[i + 1], d = P[i + 2 < n ? i + 2 : n - 1], u = clamp((t - b[0]) / (c[0] - b[0]), 0, 1), u2 = u * u, u3 = u2 * u;
    for (k = 1; k < 4; k++) o[k - 1] = 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3); return o;
  };
  M.newRun = function (o) { var r = { ch: 'k', kits: 2, cross: 0, frag: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], route: null, score: 0, kills: 0, multi: 0, saved: 0, lost: 0, dmg: 0, retry: 0, time: 0, chain: 0, shots: 0, hits: 0, sunk: 0, graze: 0, bump: 0, tips: 0, al: null, cp: null, met: false }; for (var k in o || {}) r[k] = o[k]; return r; };
  M.canLight = function (run) { return run.frag.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0) >= 8; };
  M.nextSec = function (id, run) { return { bay: 'run', run: 'fleet', fleet: run.route === 'light' ? 'light' : 'belt', belt: 'valley', light: 'valley', valley: 'core', core: 'escape', escape: null }[id] || null; };
  M.SECS = ['bay', 'run', 'fleet', 'belt', 'valley', 'core', 'escape'];
  // 評価: 得点・受けた傷・やり直し・助けた仲間・かけら から
  // 評価 100 点 = 得点 46 + かけら 14 + 助けた 12 + まとめて倒した 8 + 傷の少なさ 20。やり直しは 1 回 4 点ずつ引く（24 点まで）
  M.rank = function (r) { var f = r.frag.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0), p = Math.min(46, r.score / M.RANK_S * 46) + Math.min(14, f * 1.2) + Math.min(12, r.saved * 3) + Math.min(8, r.multi * 0.5) + Math.max(0, 20 - r.dmg / 40) - Math.min(24, r.retry * 4); p = Math.round(clamp(p, 0, 100)); return { p: p, rank: p >= 84 ? 'S' : p >= 68 ? 'A' : p >= 50 ? 'B' : p >= 30 ? 'C' : 'D' }; };
  M.RANK_S = 220000;

  // 射撃判定と描画で同じ座標を使う。画質を下げても艦数・耐久力は変えない。
  function deploy(S){
    var id=S.id,free=id==='fleet',bay=id==='bay',valley=id==='valley'; S.sunk=0;      // 遠い艦のいない区間でも、しずめた数は 0 から
    if(!free&&!bay&&!valley&&id!=='belt'&&id!=='light'&&id!=='run')return;
    var ships=S.armada=[],rad=free?1710:bay?1410:920;
    for(var j=0;j<(free?12:2);j++){
      var side=j%2?1:-1,theta=free?side*(.56+Math.floor(j/2)*1.047):side*.52;
      var sn=Math.sin(theta),cs=Math.cos(theta);
      for(var i=0;i<4;i++){
        var scale=rad*(free ? .00152:bay ? .00093:.00112)*(j%3===0?1:.76)*[1,.51,.39,.28][i];
        var hp=[60,32,24,18][i];
        ships.push({far:true,wing:i,group:j,index:ships.length,on:true,vis:1,rx:0,ry:0,rz:0,
          s:scale,r:scale*27,hp:hp,mhp:hp,pts:[900,450,350,250][i],hitAt:-10,
          name:i?'駆逐艦':'巡洋艦',dir:[sn,0,cs],right:[cs,0,-sn],theta:theta,side:side,rad:rad});
      }
    }
    S.form=function(){
      var t=S.t,origin=free?0:S.z,high=valley?1:bay?1-M.ss(200,980,S.alt):0;
      if(valley&&origin>2600){ships.forEach(function(e){e.on=false;});S.armada=null;S.form=null;return;}
      for(var j=0;j<ships.length/4;j++){
        var lead=ships[4*j],side=lead.side,theta=lead.theta,right=lead.right,dir=lead.dir;
        var y=free?(j<2?(j?76:245):Math.sin(j*9)*480):rad*(valley ? .29:bay ? .22:.165);
        if(!free&&j===1)y-=rad*(bay?M.lerp(.26,.095,high):valley ? .09:.32);
        var off=Math.sin(t*.102+j*3)*.096;
        if(!free){
          off+=side*.052*Math.cos(origin/540+j);
          if(id==='belt')off+=side*.076;
          if(bay)y+=rad*(M.ss(290,1450,S.alt)*.073+M.ss(0,140,S.alt)*.04);
        }
        if(valley)y+=rad*M.ss(1570,2520,S.z)*1.48;
        if(id==='light')y+=rad*.246*side;
        var p=V.mad([dir[0]*rad,y+Math.sin(t*.16+j)*rad*.024,dir[2]*rad+origin],right,off*rad);
        for(var i=0;i<4;i++){
          var e=ships[j*4+i];
          if(e.dead){
            e.z=origin+e.dz;e.p[2]=e.z;
            if(!e.blown&&t-e.down>=.56){e.blown=true;S.emit('detonate',{x:e.x,y:e.y,z:e.z,wing:e.wing});}
            continue;
          }
          var q=p;
          if(i){
            q=V.mad(V.mad(p,dir,rad*(.12+i*.07)),right,rad*side*(i===1?-.184:i===2 ? .21:-.31));
            q[1]+=rad*(i===1 ? .099:i===2?-.07:.058);
          }
          e.p=q;e.x=q[0];e.y=q[1];e.z=q[2];
          e.b=i?M.basis(theta-side*(1.41+i*.38),side*.07,side*.14):
            M.basis(theta-side*(1.78+.38*Math.sin(.055*t+j)),side*.116,side*.21);
        }
      }
    };
    S.form();
    if(S.onArmada)S.onArmada(ships);
  }

  M.newSim = function (id, run, o) {
    o = o || {};
    var P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, ax: 0, ay: 0, yaw: 0, pitch: 0, wy: 0, wp: 0, roll: 0, hp: 100, inv: 0, flash: 0, ch: run.ch || 'k', swT: 0, rollT: 0, rollD: 1, rollC: 0, bst: 100, hot: false, boost: false, brake: false, chg: 0, fcd: 0, gun: 0, locks: [], lockC: 0, cross: run.cross || 0, crossT: 0, kits: Math.min(3, Math.max(run.kits, o.losses ? 2 : 1)), f: [0, 0, 1], b: M.BASE, sp: 52, acro: null, auto: 0, heal: 0 };
    var S = { id: id, run: run, P: P, t: 0, z: 0, v: 60, base: 60, adv: 0, advK: 1, hold: false, mode: 'rail', bx: 17, by0: -8, by1: 10, alt: 10, en: [], ps: [], es: [], ob: [], it: [], ev: [], scr: [], si: 0, boss: null, over: null, god: !!o.god, score: 0, kills: 0, shots: 0, hits: 0, dmg: 0, saved: 0, lost: 0, multi: 0, chain: 0, chainT: 0, best: 0, refl: 0, frag: run.frag.slice(), wm: [], rnd: M.rng(o.seed || 7), losses: o.losses || 0, help: Math.max(0, Math.min(4, o.losses || 0) - 1), ease: EASE[Math.min(4, o.losses || 0)], healT: 14, bend: [0, 0], bendT: [0, 0], dark: 0, flags: {}, tm: [], sc: [], bm: [], env: [], climb: 0, flame: 0 };
    var prev = {}, tmp = [0, 0, 0], R = S.rnd;
    function ev(k, a) { a = a || {}; a.k = k; S.ev.push(a); } S.emit = ev;
    S.say = function (id2, o2) { o2 = o2 || {}; o2.id = id2; ev('say', o2); };
    S.sfx = function (n, x, y, z) { ev('sfx', { n: n, x: x, y: y, z: z }); };
    S.frags = function () { var n = 0, i; for (i = 0; i < 12; i++) if (S.frag[i]) n++; return n; };
    S.after = function (sec, fn) { S.tm.push({ t: S.t + sec, f: fn }); };
    S.count = function (k) { return S.en.filter(function (e) { return e.k === k && !e.dead; }).length; };

    // ---- 置く
    S.add = function (k, q) {
      var d = DEF[k], e = { k: k, x: 0, y: 0, z: 0, ox: 0, oy: 0, oz: 0, rx: 0, ry: 0, rz: 0, yaw: PI, pitch: 0, roll: 0, t: 0, st: 0, sT: 0, on: true, tele: 0, flash: 0, dead: false, gone: false, vis: 1, s: 1, seed: R(), delay: 0 }, a; for (a in d) e[a] = d[a]; for (a in q || {}) e[a] = q[a];
      if (q && q.dz !== undefined) e.z = (S.mode === 'rail' ? S.z : 0) + q.dz; e.mhp = e.hp; e.r *= e.s; if (e.hx) { e.hx *= e.s; e.hy *= e.s; e.hz *= e.s; } if (e.delay) e.on = false; if (e.fire) e.fire = { at: e.fire.at, ev: e.fire.ev || 9, n: e.fire.n || 1, k: e.fire.k || 'aim', c: e.fire.c || 1, sp: e.fire.sp || 78, sprd: e.fire.sprd || 0.16 }; S.en.push(e); return e;
    };
    S.wave = function (k, n, gap, p, q) { var i, a = [], w = { n: n, left: n }; for (i = 0; i < n; i++) { var o2 = {}, j; for (j in q || {}) o2[j] = typeof q[j] === 'function' ? q[j](i) : q[j]; o2.path = typeof p === 'function' ? p(i) : p; o2.delay = (o2.delay || 0) + i * gap; o2.wave = w; a.push(S.add(k, o2)); } return a; };
    S.rock = function (q) { var o2 = { t: 's', k: 'rock', v: 1 + R.i(4), x: 0, y: 0, z: 0, r: 5, vx: 0, vy: 0, vz: 0, d: 18, wx: R.r(-0.9, 0.9), wy: R.r(-0.9, 0.9), a: R.r(0, 6), b: R.r(0, 6), age: 0 }, a; for (a in q) o2[a] = q[a]; if (q.dz !== undefined) o2.z = S.z + q.dz; o2.mhp = o2.hp; S.ob.push(o2); return o2; };
    S.box = function (q) { var o2 = { t: 'b', k: 'box', x: 0, y: 0, z: 0, hx: 1, hy: 1, hz: 1, vx: 0, vy: 0, vz: 0, d: 18, age: 0, on: true }, a; for (a in q) o2[a] = q[a]; if (q.dz !== undefined) o2.z = S.z + q.dz; S.ob.push(o2); return o2; };
    S.item = function (k, q) { var i2 = { k: k, x: 0, y: 0, z: 0, t: 0, seed: R(), carry: 0 }, a; for (a in q) i2[a] = q[a]; if (q.dz !== undefined) i2.z = S.z + q.dz; if (k === 'frag' && S.frag[i2.id]) return null; S.it.push(i2); return i2; };
    S.bullet = function (q) { var b = { k: 'b', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0.9, d: 9, t: 0, life: 7 }, a; for (a in q) b[a] = q[a]; S.es.push(b); return b; };

    // 景色（ぶつからない物）。sea = 1 なら、海や地面の高さ（-S.alt）から数える
    S.scn = function (m, q) { var c = { m: m, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, s: 1, vx: 0, vy: 0, vz: 0, len: 60 }, a; for (a in q) c[a] = q[a]; if (q.dz !== undefined) c.z = S.z + q.dz; S.sc.push(c); return c; };
    // 光線: 先に細い線で知らせ（tele 秒）、そのあと太く光る（dur 秒）。upd で両はしを動かす
    S.beam = function (q) { var b = { t: 0, tele: 0.9, dur: 1.1, r: 2, d: 16, a: [0, 0, 0], e: [0, 0, 0], c: 0 }, a; for (a in q) b[a] = q[a]; if (b.upd) b.upd(b); S.bm.push(b); ev('beamtele', { x: b.a[0], y: b.a[1], z: b.a[2], far: b.far, big: b.big }); return b; };

    // ---- 敵が撃つ
    // e から船へ。k = aim（ねらう） fan（横に広がる） ring（輪） cross（十文字） big（大きくおそい） mis（誘導弾）
    S.shoot = function (e, k, q) {
      q = q || {}; var x = e.x + (q.ox || 0), y = e.y + (q.oy || 0), z = e.z + (q.oz || 0), sp = q.sp || 78, px = P.x, py = P.y, pz = P.z, d = Math.sqrt((px - x) * (px - x) + (py - y) * (py - y) + (pz - z) * (pz - z)), tt = d / sp, c = q.c || 1, i, lead = q.lead === undefined ? 0.32 : q.lead;
      if (S.mode === 'free') { px += P.f[0] * P.sp * tt * 0.8; py += P.f[1] * P.sp * tt * 0.8; pz += P.f[2] * P.sp * tt * 0.8; } else { px += P.vx * tt * lead; py += P.vy * tt * lead; }
      var f = V.norm([px - x, py - y, pz - z]), B = M.look(f), sd = q.sprd || 0.16;
      function one(a, b, w) { var g = V.norm([f[0] + B.r[0] * a + B.u[0] * b, f[1] + B.r[1] * a + B.u[1] * b, f[2] + B.r[2] * a + B.u[2] * b]); S.bullet({ k: w || 'b', x: x, y: y, z: z, vx: g[0] * sp, vy: g[1] * sp, vz: g[2] * sp, r: q.r || (w === 's' ? 2.0 : 0.9), d: q.d || (w === 's' ? 14 : 9) }); }
      if (k === 'fan') for (i = 0; i < c; i++) one((i - (c - 1) / 2) * sd, q.up || 0); else if (k === 'vfan') for (i = 0; i < c; i++) one(0, (i - (c - 1) / 2) * sd); else if (k === 'ring') for (i = 0; i < c; i++) one(Math.cos(i / c * PI * 2 + (q.a || 0)) * sd, Math.sin(i / c * PI * 2 + (q.a || 0)) * sd); else if (k === 'big') one(0, 0, 's');
      else if (k === 'mis') for (i = 0; i < c; i++) S.add('missile', { x: x + (i - (c - 1) / 2) * 1.6, y: y + 0.6, z: z, vx: (i - (c - 1) / 2) * 16, vy: 20, vz: -6, from: e.k }); else one(q.a || 0, q.b || 0); ev('eshot', { x: x, y: y, z: z, w: k });
    };
    function fire(e) { var f = e.fire, dz = e.z - P.z; if (!f || f.n <= 0) return; if (e.t - e.delay < f.at - 0.4) return; e.tele = Math.min(1, (e.t - e.delay - f.at + 0.4) / 0.4); if (e.t - e.delay >= f.at) { e.tele = 0; f.at += f.ev; f.n--; if (S.mode === 'free' || dz > 24) S.shoot(e, f.k, f); } }

    // ---- 傷
    S.hitP = function (d, x, y, z, why) {
      if (S.over || P.inv > 0) return false; d *= S.ease; if (!S.god) P.hp -= d; S.dmg += d; P.inv = 0.95; P.flash = 1; S.chain = 0; ev('hurt', { x: x, y: y, z: z, d: d, why: why }); if (S.onHurt) S.onHurt(d, x, y, z, why);
      if (P.hp <= 0) { P.hp = 0; S.over = 'lost'; ev('dead', { x: P.x, y: P.y, z: P.z }); } else if (P.hp < 30 && !S.flags.low) { S.flags.low = 1; S.say('low'); } return true;
    };
    S.hurt = function (e, d, ch, x, y, z, grp) {
      if (e.dead || e.gone || (!e.on && !e.weakHit)) { return false; } var k = ch === 'k' ? (e.arm ? 1.6 : e.q ? 0.8 : 1) : ch === 'a' ? (e.arm ? 0.45 : e.q ? 1.25 : 1) : 1; if (e.mark) k *= 1.2; if (e.hull) k *= e.hull.wk; else if (e.boss && S.boss && S.boss.wk) k *= S.boss.wk; d *= k; e.hp -= d; e.flash = 1; S.hits++; if (e.onHit) e.onHit(d); ev('hit', { x: x === undefined ? e.x : x, y: y === undefined ? e.y : y, z: z === undefined ? e.z : z, ch: ch, d: d, weak: k < 0.6 });
      if (e.hp <= 0) S.kill(e, grp); return true;
    };
    S.kill = function (e, grp) {
      if (e.dead) return; e.dead = true; e.hp = 0; if (e.pts && !e.nopts) { S.chain++; S.chainT = 2.6; S.best = Math.max(S.best, S.chain); var m = 1 + Math.min(20, S.chain - 1) * 0.1; S.score += Math.round(e.pts * m / 10) * 10; if (e.k !== 'missile' && e.k !== 'shieldp') S.kills++; P.cross = Math.min(100, P.cross + (e.k === 'missile' ? 1 : e.boss ? 14 : 3.2 + e.pts / 220)); }
      ev('boom', { x: e.x, y: e.y, z: e.z, s: (e.size || 1) * (e.s || 1), en: e.k, pts: e.pts });
      if (grp) { grp.n++; if (grp.n === 2) S.multi++; if (grp.n >= 2) { S.score += grp.n * 100; ev('multi', { n: grp.n, x: e.x, y: e.y, z: e.z }); } }
      if (e.k === 'mine') blast(e, 13); if (e.got) { e.got.forEach(function (id2) { S.frag[id2] = 1; }); if (e.got.length) { ev('fragback', { x: e.x, y: e.y, z: e.z, n: e.got.length }); S.say('back'); } }
      if (e.drop) { var it = S.item(e.drop, { x: e.x, y: e.y, z: Math.max(e.z, P.z + 30), id: e.did, carry: 0.55 }); if (it) it.pull = 1; }
      if (e.wave) { e.wave.left--; if (e.wave.left === 0 && e.wave.n >= 4) { S.score += e.wave.n * 100; ev('wipe', { x: e.x, y: e.y, z: e.z, n: e.wave.n }); } } if (e.sh && !e.sh.dead) { e.sh.dead = true; } if (e.onDie) e.onDie(e);
    };
    function blast(e, r) { ev('blast', { x: e.x, y: e.y, z: e.z, r: r }); var q = { x: e.x, y: e.y, z: e.z }; S.after(0.09, function () { S.en.forEach(function (b) { if (!b.dead && !b.boss && V.dist([b.x, b.y, b.z], [q.x, q.y, q.z]) < r + b.r) S.hurt(b, 14, '', b.x, b.y, b.z); }); }); if (Math.hypot(P.x - e.x, P.y - e.y, P.z - e.z) < r * 0.72) S.hitP(16, e.x, e.y, e.z, 'mine'); }

    // ---- ねらい: 船の向きに近い敵をさがす
    function lockable(e) { return !e.dead && !e.gone && e.on && !e.nolock && e.vis > 0.5; }
    S.lockable = lockable;
    S.inside = function () { return !!S.cave && S.mode === 'rail' && S.z > S.cave[0] + 20 && S.z < S.cave[1] - 60; };      // 洞くつ・船倉の中（外の艦隊は見えない）
    function best(cone, far, skip) { var b = null, bs = cone, i; for (i = 0; i < S.en.length; i++) { var e = S.en[i]; if (!lockable(e) || (skip && skip.indexOf(e) >= 0)) continue; var x = e.x - P.x, y = e.y - P.y, z = e.z - P.z, d = Math.sqrt(x * x + y * y + z * z); if (d > far || d < 6) continue; var c = (x * P.f[0] + y * P.f[1] + z * P.f[2]) / d; if (c < 0.7) continue; var a = Math.acos(Math.min(1, c)) - Math.min(0.05, e.r / d * 0.7); if (a < bs) { bs = a; b = e; } } return b; }
    function lead(e, x, y, z, v) { var d = Math.sqrt((e.x - x) * (e.x - x) + (e.y - y) * (e.y - y) + (e.z - z) * (e.z - z)), t = d / v; return V.norm([e.x + e.rx * t - x, e.y + e.ry * t - y, e.z + e.rz * t - z]); }
    function shot(q) { var s = { x: P.x, y: P.y, z: P.z, d: P.f, v: 400, t: 0, life: 0.75, dmg: 1, k: 'a', r: 0.8, ch: P.ch }, a; for (a in q) s[a] = q[a]; var far=s.tgt&&s.tgt.far?s.tgt:(s.k!=='w'&&s.k!=='ac'&&S.aim&&S.aim.far?S.aim:null); if(far)launch(s,far); s.px = s.x; s.py = s.y; s.pz = s.z; S.ps.push(s); return s; }
    S.shot = shot;
    function muzzle(ox, oy, oz) { return S.mode === 'free' ? M.loc(P.b, [P.x, P.y, P.z], ox, oy, oz) : [P.x + ox * Math.cos(P.ax) + P.f[0] * oz, P.y + oy + P.f[1] * oz, P.z + P.f[2] * oz - ox * Math.sin(P.ax)]; }
    function acquire(cone,skip){
      if(!S.armada||S.quiet||S.inside()||S.lockCtl>.5||(S.boss&&S.boss.dead))return null;
      var pick=null,limit=cone;
      for(var k=0;k<S.armada.length;k++){
        var e=S.armada[k];
        if(e.dead||(skip&&skip.indexOf(e)>=0))continue;
        var x=e.x-P.x,y=e.y-P.y,z=e.z-P.z,d=Math.hypot(x,y,z);
        var c=(x*P.f[0]+y*P.f[1]+z*P.f[2])/d;
        if(c<.85)continue;
        var a=Math.acos(Math.min(1,c))-e.r/d*.68;
        if(a<limit&&e.relay===2)a-=.06;      // 盾へ光を送っている艦を、先にねらう
        if(a<limit){limit=a;pick=e;}
      }
      return pick;
    }
    function impact(e,s){
      if(e.dead)return;
      e.hp=Math.max(0,e.hp-s.dmg);e.hitAt=S.t;e.channel=s.ch;S.hits++;
      if(e.hp)return;
      S.sinkFar(e,'me');
    }
    // 遠い艦がしずむ。by = 'me' は人の手がら（得点と数に入る）、'al' は味方の船団の手がら（入らない）
    S.sinkFar=function(e,by){
      if(e.dead)return;
      e.dead=true;e.on=false;e.hp=0;e.down=S.t;S.lastSunk=S.t;e.dz=e.z-(S.mode==='rail'?S.z:0);
      if(by==='al')S.emit('sunk',{x:e.x,y:e.y,z:e.z,name:e.name,pts:0,by:'al',relay:e.relay});
      else{
        S.sunk++;S.score+=e.pts;S.kills++;
        S.emit('sunk',{x:e.x,y:e.y,z:e.z,name:e.name,pts:e.pts,n:S.sunk,relay:e.relay});
      }
      if(S.onSink)S.onSink(e,by);
    };
    // 遠距離弾も通常の障害物判定を通過する。発射後は目標を追尾し、フレーム間の通過を検査。
    function launch(s,e){
      s.far=e;s.home=0;s.tgt=null;
      var charged=s.k==='kc'||s.k==='ac';
      s.v=Math.hypot(e.x-s.x,e.y-s.y,e.z-s.z)/(charged ? .57:.44);
      s.life=1.08;
      s.dmg=s.k==='kc'?65:s.k==='ac'?32:s.k==='k'?3.6:4.8;
      s.d=V.norm([e.x-s.x,e.y-s.y,e.z-s.z]);
      if(s.k==='ac')s.d=V.norm(V.add(s.d,V.mul(V.sub([s.x,s.y,s.z],[P.x,P.y,P.z]),.15)));
    }
    function guns(i) {
      P.fcd -= DT; var hold = i.fire && P.chg < 0.18; if (P.crossT > 0.9) return; S.aim = best((P.ch === 'a' ? 0.105 : 0.085) * (1 + S.help * 0.25), 340) || acquire(i.chg||P.chg>0 ? .365:S.mode==='rail'&&Math.abs(P.ax)>.25 ? .305:.207);
      if (hold && P.fcd <= 0) {
        S.shots++; var m, d, j, t = S.aim; if (P.ch === 'k') { P.fcd = 0.17; m = muzzle(0, -0.3, 3.2); d = t ? lead(t, m[0], m[1], m[2], 360) : P.f; var B = M.look(d); for (j = -1; j <= 1; j++) shot({ k: 'k', x: m[0] + B.r[0] * j * 0.9, y: m[1] + B.r[1] * j * 0.9, z: m[2] + B.r[2] * j * 0.9, d: V.norm(V.mad(d, B.r, j * 0.05)), v: 360, dmg: 2.6, r: 1.1, life: 0.8 }); ev('shot', { ch: 'k' }); }
        else { P.fcd = 0.075; P.gun ^= 1; m = muzzle(P.gun ? 1.5 : -1.5, -0.25, 2.6); d = t ? lead(t, m[0], m[1], m[2], 500) : V.norm(V.sub([P.x + P.f[0] * 200, P.y + P.f[1] * 200, P.z + P.f[2] * 200], m)); shot({ k: 'a', x: m[0], y: m[1], z: m[2], d: d, v: 500, dmg: 1.35, r: 0.8, life: 0.68, tgt: t }); ev('shot', { ch: 'a' }); }
      }
      // ため
      if (i.chg && P.crossT <= 0) { P.chg += DT; if (P.chg >= 0.55 && P.chg - DT < 0.55) ev('chgok'); if (P.ch === 'a' && P.chg > 0.28) { P.lockC -= DT; P.locks = P.locks.filter(lockable); if (P.lockC <= 0 && P.locks.length < 6) { var q = best(0.24, 280, P.locks) || acquire(.36,P.locks); if (q) { P.locks.push(q); P.lockC = 0.13; ev('lock', { n: P.locks.length }); } } } }
      else if (P.chg > 0) {
        if (P.chg >= 0.55 || (P.ch === 'a' && P.locks.length)) {
          var g = { n: 0 }; S.shots++; if (P.ch === 'k') { m = muzzle(0, 0, 3); shot({ k: 'kc', x: m[0], y: m[1], z: m[2], d: S.aim ? lead(S.aim, m[0], m[1], m[2], 230) : P.f.slice(), v: 230, dmg: 30, r: 4.6, life: 1.25, pierce: [], grp: g }); }
          else { var L = P.locks.filter(lockable), n = Math.max(4, L.length); if (L.length > 4) n = L.length; for (j = 0; j < n; j++) { var a = j / n * PI * 2 + 0.6; m = muzzle(Math.cos(a) * 1.6, Math.sin(a) * 1.2, 2); shot({ k: 'ac', x: m[0], y: m[1], z: m[2], d: V.norm(M.dir(M.look(P.f), Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0.55)), v: 210, dmg: 9, r: 1.5, life: 1.9, tgt: L.length ? L[j % L.length] : null, home: 1, grp: g }); } }
          ev('chg', { ch: P.ch, n: P.locks.length }); P.fcd = 0.16;
        } P.chg = 0; P.locks = [];
      }
    }

    // ---- 船
    function common(i) {
      if (P.inv > 0) P.inv -= DT; if (P.flash > 0) P.flash -= DT * 2.4; if (P.swT > 0) P.swT -= DT; if (P.rollC > 0) P.rollC -= DT; if (P.rollT > 0) { P.rollT -= DT; if (P.rollT <= 0) { P.rollT = 0; P.rollC = 0.18; } }
      if (i.roll && !prev.roll && P.rollT <= 0 && P.rollC <= 0) { P.rollT = 0.52; P.rollD = i.x < -0.2 ? -1 : i.x > 0.2 ? 1 : (P.vx < 0 ? -1 : 1); ev('roll', { d: P.rollD }); }
      if (i.swap && !prev.swap && P.swT <= 0) { P.ch = P.ch === 'k' ? 'a' : 'k'; P.swT = 0.22; P.chg = 0; P.locks = []; P.fcd = 0.08; ev('swap', { ch: P.ch }); }
      if (i.kit && !prev.kit) { if (P.kits > 0 && P.hp < 99.5) { P.kits--; P.hp = Math.min(100, P.hp + 45); P.heal = 1; S.flags.low = 0; ev('kit'); } else S.sfx('deny'); } if (P.heal > 0) P.heal -= DT * 1.4;
      if (i.cross && !prev.cross) { if (P.cross >= 100) { P.cross = 0; P.crossT = 1.5; P.inv = Math.max(P.inv, 1.7); ev('cross'); S.es.forEach(function () { S.score += 10; }); S.es.length = 0; } else S.sfx('deny'); }
      if (P.crossT > 0) { var c0 = P.crossT; P.crossT = Math.max(0, P.crossT - DT); S.es.length = 0; if (c0 > 0.85 && P.crossT <= 0.85) { var g = { n: 0 }; S.en.slice().forEach(function (e) { var d = Math.hypot(e.x - P.x, e.y - P.y, e.z - P.z); if (d < 260 && !e.dead && e.on) S.hurt(e, e.boss ? 42 : 80, '', e.x, e.y, e.z, e.boss ? null : g); }); S.ob.forEach(function (q) { if (q.hp && !q.dead && q.z > P.z - 5 && q.z < P.z + 160) crack(q); }); ev('crossboom'); } }
      var bo = !!i.boost && !P.hot && P.bst > 0 && !P.acro && !(P.reel && P.reel.k > 0.5), br = !!i.brake && !bo && !P.hot && P.bst > 0; P.boost = bo; P.brake = br; if (bo || br) { P.bst -= 34 * DT; if (P.bst <= 0) { P.bst = 0; P.hot = true; ev('hot'); } } else { P.bst = Math.min(100, P.bst + 27 * DT); if (P.hot && P.bst > 45) P.hot = false; } if (bo && !prev.bo) ev('boost'); if (br && !prev.br) ev('brake'); prev.bo = bo; prev.br = br;
    }
    function rail(i) {
      var c = (i.ctl === undefined ? 1 : i.ctl) * S.reelCtl(), k = P.rollT > 0 ? 1.55 : 1, q = P.reel && P.reel.k > 0.5 ? 4.6 : 10; P.ax = damp(P.ax, i.x * 0.5 * c, 8, DT); P.ay = damp(P.ay, i.y * 0.38 * c, 8, DT); P.vx = damp(P.vx, (i.x * 36 * k + (P.rollT > 0 ? P.rollD * 17 : 0)) * c, q, DT); P.vy = damp(P.vy, i.y * 28 * k * c, q, DT);
      P.x += P.vx * DT; P.y += P.vy * DT; if (P.x > S.bx) { P.x = S.bx; P.vx = Math.min(0, P.vx); } if (P.x < -S.bx) { P.x = -S.bx; P.vx = Math.max(0, P.vx); } if (P.y > S.by1) { P.y = S.by1; P.vy = Math.min(0, P.vy); } if (P.y < S.by0) { P.y = S.by0; P.vy = Math.max(0, P.vy); }
      P.f = M.basis(P.ax, -P.ay, 0).f; P.roll = damp(P.roll, -i.x * 0.48 * c - P.vx * 0.004, 7, DT); S.v = damp(S.v, S.base * (P.boost ? 1.72 : P.brake ? 0.5 : 1) * (S.vk || 1) * S.pace(), P.boost ? 4.5 : 4, DT); S.z += S.v * DT; P.z = S.z; if (!S.hold) S.adv += S.v * DT * S.advK;
      S.bend[0] = damp(S.bend[0], S.bendT[0], 0.8, DT); S.bend[1] = damp(S.bend[1], S.bendT[1], 0.8, DT);
    }
    function free(i) {
      var F = S.free, x = i.x, y = i.y, d = Math.hypot(P.x - F.c[0], (P.y - F.c[1]) * 1.8, P.z - F.c[2]);
      if (d > F.r && P.auto <= 0 && !P.acro) { P.auto = 1.5; ev('edge'); S.say('edge'); } if (P.auto > 0) { P.auto -= DT; var t = V.norm(V.sub(F.c, [P.x, P.y, P.z])), wy = M.wrap(Math.atan2(t[0], t[2]) - P.yaw), wp = -Math.asin(clamp(t[1], -1, 1)) - P.pitch; x = clamp(wy * 2.2, -1.6, 1.6); y = -clamp(wp * 2, -1, 1); if (P.auto <= 0 && Math.abs(wy) > 0.5) P.auto = 0.3; }
      if (!P.acro && P.auto <= 0 && i.y < -0.7 && P.bst > 26 && !P.hot) { if (i.boost && !prev.ib) P.acro = { k: 'loop', t: 0, T: 1.35, p0: P.pitch }; else if (i.brake && !prev.ir) P.acro = { k: 'uturn', t: 0, T: 1.15, p0: P.pitch, y0: P.yaw }; if (P.acro) { P.bst = Math.max(0, P.bst - 26); ev('acro', { w: P.acro.k }); } }
      if (P.acro) {
        var A = P.acro; A.t += DT; var u = Math.min(1, A.t / A.T), w = M.io(u); if (A.k === 'loop') { P.vp = A.p0 - w * PI * 2; P.b = M.basis(P.yaw, P.vp, 0); } else { P.vp = A.p0 - w * PI; P.b = M.basis(A.y0, P.vp, 0); if (u > 0.55) P.b = M.rollB(P.b, M.io((u - 0.55) / 0.45) * PI); }
        if (u >= 1) { if (A.k === 'uturn') { P.yaw = M.wrap(A.y0 + PI); P.pitch = -A.p0; } P.acro = null; P.b = M.basis(P.yaw, P.pitch, 0); } P.wy = P.wp = 0; P.sp = damp(P.sp, 78, 4, DT);
      } else {
        P.wy = damp(P.wy, x * 1.28 * (P.brake ? 1.3 : 1), 7, DT); P.wp = damp(P.wp, -y * 1.02 * (P.brake ? 1.2 : 1), 7, DT); P.yaw = M.wrap(P.yaw + P.wy * DT); P.pitch = clamp(P.pitch + P.wp * DT, -1.22, 1.22); if (Math.abs(y) < 0.05) P.pitch = damp(P.pitch, 0, 0.25, DT); P.b = M.basis(P.yaw, P.pitch, 0); P.sp = damp(P.sp, (P.boost ? 96 : P.brake ? 26 : 54), 3.2, DT);
      }
      P.ax = damp(P.ax, x * 0.13, 8, DT); P.ay = damp(P.ay, y * 0.1, 8, DT); var g = P.b.f; P.x += g[0] * P.sp * DT; P.y += g[1] * P.sp * DT; P.z += g[2] * P.sp * DT; if (P.rollT > 0) { P.x += P.b.r[0] * P.rollD * 22 * DT; P.y += P.b.r[1] * P.rollD * 22 * DT; P.z += P.b.r[2] * P.rollD * 22 * DT; } P.vx = P.wy * 20; P.vy = -P.wp * 20;
      P.f = P.acro ? g : V.norm(V.add(V.add(g, V.mul(P.b.r, P.ax)), V.mul(P.b.u, P.ay))); P.roll = damp(P.roll, -x * 0.95, 5, DT); S.adv += DT;
      if (S.solid) { var h = S.solid(P.x, P.y, P.z, 3.2); if (h) { P.x += h[0] * h[3]; P.y += h[1] * h[3]; P.z += h[2] * h[3]; if (!h[4]) S.hitP(14, P.x, P.y, P.z, 'hull'); var q = V.norm(V.mad(P.b.f, h, 0.9)); P.yaw = M.wrap(P.yaw + clamp(M.wrap(Math.atan2(q[0], q[2]) - P.yaw), -0.09, 0.09)); P.pitch = clamp(P.pitch + clamp(-Math.asin(q[1]) - P.pitch, -0.09, 0.09), -1.22, 1.22); } }
    }

    // ---- 敵の動き
    var U = {
      drone: function (e) { e.x += Math.sin(e.t * 2 + e.seed * 6) * 0.05; e.z += (S.v - 20) * DT; }, fighter: function (e) { if (S.mode === 'free') return dog(e); e.z += (S.v - 40) * DT; },
      rammer: function (e) {      // ねらいをつけて、光ってから、まっすぐ来る
        if (S.mode === 'free') return dog(e); if (e.st === 0) { var w = M.ss(0, 1.2, e.t); e.z = S.z + M.lerp(e.d0 || 170, 86, w); e.x = damp(e.x, P.x + (e.ax0 || 0), 2.2, DT); e.y = damp(e.y, P.y + (e.ay0 || 0), 2.2, DT); e.yaw = PI; e.tele = M.ss(1.1, 1.9, e.t); if (e.t > 1.9) { e.st = 1; e.tele = 1; var d = V.norm([P.x + P.vx * 0.12 - e.x, P.y + P.vy * 0.12 - e.y, -86]); e.vx = d[0]; e.vy = d[1]; e.vz = d[2]; S.sfx('ram', e.x, e.y, e.z); } } else { e.x += e.vx * 190 * DT; e.y += e.vy * 190 * DT; e.z += (e.vz * 190 + S.v) * DT; }
      },
      gunship: function (e) { if (e.sT === 0) { e.bx = e.x; e.by = e.y; e.sT = 1; } var a = M.ss(0, 1.6, e.t), out = Math.max(0, e.t - (e.stay || 11)); e.z = S.z + M.lerp(190, e.dist || 78, a) + out * out * 14; e.x = e.bx + Math.sin(e.t * 0.7 + e.seed * 6) * 5; e.y = e.by + Math.sin(e.t * 0.9 + e.seed * 9) * 2.4 + out * out * 6; e.yaw = PI + clamp((P.x - e.x) * -0.012, -0.4, 0.4); if (out > 4) e.gone = true; },
      trooper: function (e) { if (e.sT === 0) { e.bx = e.x; e.by = e.y; e.sT = 1; } var out = Math.max(0, e.t - (e.stay || 13)); e.z = S.z + M.lerp(180, e.dist || 62, M.ss(0, 1.5, e.t)) + out * out * 16; e.x = damp(e.x, e.bx + Math.sin(e.t * 0.8 + e.seed * 5) * 6, 3, DT); e.y = e.by + Math.sin(e.t * 1.1) * 1.6; e.yaw = PI; if (out > 4) e.gone = true; if (e.sh && !e.sh.dead) { var up = e.tele > 0 ? 1 : 0; e.up = damp(e.up || 0, up, 8, DT); e.sh.x = e.x; e.sh.y = e.y + e.up * 4.4; e.sh.z = e.z - 2.1; e.sh.rx = e.rx; e.sh.ry = e.ry; e.sh.rz = e.rz; } },
      stealth: function (e) { if (S.mode === 'free') return dog(e); if (e.sT === 0) { e.sT = 1; e.a = e.seed * 6; } var c = e.t % 4.2, out = Math.max(0, e.t - 14); e.vis = damp(e.vis, c > 2.3 && c < 3.9 ? 1 : 0.08, 7, DT); e.a += DT * 0.8; e.x = damp(e.x, Math.sin(e.a) * 13, 2.4, DT); e.y = damp(e.y, 1 + Math.sin(e.a * 1.7) * 7, 2.4, DT); e.z = S.z + M.lerp(170, 66, M.ss(0, 1.5, e.t)) + out * out * 12; e.yaw = PI; e.tele = c > 2.6 && c < 3.1 ? (c - 2.6) * 2 : 0; if (c > 3.1 && c - DT <= 3.1) S.shoot(e, 'fan', { c: 3, sprd: 0.11, sp: 88 }); if (c > 3.4 && c - DT <= 3.4) S.shoot(e, 'fan', { c: 2, sprd: 0.11, sp: 88 }); if (out > 4) e.gone = true; },
      mboat: function (e) { if (S.mode === 'free') return dog(e); if (e.sT === 0) { e.bx = e.x; e.by = e.y; e.sT = 1; } var out = Math.max(0, e.t - (e.stay || 12)), c = (e.t - 1.6) % 3.8; e.z = S.z + M.lerp(210, 92, M.ss(0, 1.8, e.t)) + out * out * 14; e.x = e.bx + Math.sin(e.t * 0.5 + e.seed * 6) * 4; e.y = e.by + Math.sin(e.t * 0.8) * 1.5; e.yaw = PI; e.tele = e.t > 1.6 && c < 0.5 ? c * 2 : 0; if (e.t > 1.6 && out <= 0) [0.5, 0.75, 1.0].forEach(function (q, j) { if (c > q && c - DT <= q) S.shoot(e, 'mis', { c: 1, ox: (j - 1) * 1.6, oy: 1.4 }); }); if (out > 4) e.gone = true; },
      mine: function (e) { if (e.vx || e.vy || e.vz) { e.x += (e.vx || 0) * DT; e.y += (e.vy || 0) * DT; e.z += (e.vz || 0) * DT; } var d = Math.hypot(P.x - e.x, P.y - e.y, P.z - e.z); if (e.st === 0 && d < 15 * (S.mode === 'rail' ? Math.max(1, Math.min(S.v, S.base * 1.25) / 62) : 1)) { e.st = 1; e.sT = 0; S.sfx('mine', e.x, e.y, e.z); } if (e.st === 1) { e.sT += DT; e.tele = Math.min(1, e.sT * 4); if (e.sT > 0.3) { e.nopts = 1; S.kill(e); } } },
      stealer: function (e) {
        if (e.st === 0) { e.z = S.z + M.lerp(e.d0 || 190, 34, M.ss(0, 1.8, e.t)); e.x = damp(e.x, P.x + 7 * (e.seed < 0.5 ? -1 : 1), 2, DT); e.y = damp(e.y, P.y + 6, 2, DT); if (e.t > 1.9) { e.st = 1; e.sT = 0; if (S.frags()) { ev('suck', { e: e }); S.say('steal'); } } }
        else if (e.st === 1) { e.sT += DT; e.z = S.z + 34; e.x = damp(e.x, P.x + 7 * (e.seed < 0.5 ? -1 : 1), 3, DT); e.y = damp(e.y, P.y + 6, 3, DT); e.suck = S.frags() ? Math.min(1, e.sT / 1.6) : 0; if (e.sT > 1.6) { e.got = []; for (var j = 11; j >= 0 && e.got.length < 2; j--) if (S.frag[j]) { S.frag[j] = 0; e.got.push(j); } if (e.got.length) ev('stolen', { n: e.got.length }); e.st = 2; e.sT = 0; e.suck = 0; } }
        else { e.sT += DT; e.z += (S.v + 8 + e.sT * 5) * DT; e.x = damp(e.x, Math.sin(e.sT * 1.7 + e.seed * 6) * 13, 1.6, DT); e.y = damp(e.y, 2 + Math.cos(e.sT * 1.3) * 7, 1.6, DT); if (e.z - S.z > 270) { e.gone = true; if (e.got && e.got.length) S.say('fled'); } } e.yaw = e.t * 1.4; e.pitch = 0;
      },
      patrol: function (e) { e.z += (e.vz || 14) * DT; e.x += (e.vx || 0) * DT; e.y = -S.alt + Math.sin(e.t * 0.8 + e.seed * 6) * 0.5; e.yaw = e.yaw0 === undefined ? PI : e.yaw0; var dz = e.z - S.z, c = (e.t + e.seed) % 1.5; e.tele = dz > 40 && dz < 210 && c > 1.1 ? (c - 1.1) * 2.5 : 0; if (dz > 40 && dz < 210 && c < DT) S.shoot(e, 'aim', { oy: 9, sp: 84 }); },
      turret: function (e) { if (e.vz || e.vx || e.vy) { e.z += (e.vz || 0) * DT; e.x += (e.vx || 0) * DT; e.y += (e.vy || 0) * DT; } var dx = P.x - e.x, dy = P.y - e.y, dz = P.z - e.z, d = Math.hypot(dx, dy, dz), c = (e.t + e.seed * 1.6) % (e.per || 1.9), ok = d < (S.mode === 'free' ? 260 : 190) && (S.mode === 'free' || dz < -30); e.hy = M.wrap(Math.atan2(dx, dz)); e.hp2 = -Math.asin(clamp(dy / (d || 1), -1, 1)); e.tele = ok && c > (e.per || 1.9) - 0.4 ? 1 - ((e.per || 1.9) - c) / 0.4 : 0; if (ok && c < DT) S.shoot(e, 'aim', { sp: S.mode === 'free' ? 100 : 84 }); if (ok && c > 0.16 && c - DT <= 0.16) S.shoot(e, 'aim', { sp: S.mode === 'free' ? 100 : 84 }); },
      walker: function (e) { e.z += (e.vz || 9) * DT; e.x += Math.sin(e.t * 0.6 + e.seed * 6) * 0.06; e.yaw = PI + clamp((P.x - e.x) * -0.01, -0.5, 0.5); var dz = e.z - S.z, c = (e.t + e.seed) % 2.3, ok = dz > 34 && dz < 200; e.tele = ok && c > 1.7 ? (c - 1.7) / 0.6 : 0; if (ok && c < DT) S.shoot(e, 'big', { oy: 3, oz: -4, sp: 66 }); if (ok && c > 1.1 && c - DT <= 1.1) S.shoot(e, 'fan', { c: 3, sprd: 0.13, sp: 80 }); },
      miner: function (e) { if (e.sT === 0) { e.bx = e.x; e.by = e.y; e.sT = 1; } var out = Math.max(0, e.t - (e.stay || 12)), c = (e.t - 1.4) % 3.0; e.z = S.z + M.lerp(200, 74, M.ss(0, 1.7, e.t)) + out * out * 14; e.x = e.bx + Math.sin(e.t * 0.6 + e.seed * 6) * 6; e.y = e.by + Math.sin(e.t * 0.9) * 2; e.yaw = PI; e.load = e.t > 1.4 && out <= 0 ? M.ss(0.4, 1.7, c) : 0; e.tele = c > 1.7 && c < 2.2 && e.t > 1.4 ? (c - 1.7) * 2 : 0; if (e.t > 1.4 && out <= 0 && c > 2.2 && c - DT <= 2.2) { var f = V.norm([P.x + P.vx * 0.3 - e.x, P.y + P.vy * 0.3 - e.y, P.z - e.z + 4]); S.rock({ x: e.x, y: e.y, z: e.z - 5, r: 3.2, hp: 7, vx: f[0] * 62, vy: f[1] * 62, vz: f[2] * 62 + S.v, d: 16, thrown: 1 }); S.sfx('throw', e.x, e.y, e.z); } if (out > 4) e.gone = true; },
      missile: function (e) { var fr = S.mode === 'free', sp = fr ? 74 : 58, f = V.norm([P.x - e.x, P.y - e.y, P.z - e.z]), k = e.t < 0.45 ? 0.6 : 2.6, l; e.vx += (f[0] * sp - e.vx) * k * DT; e.vy += (f[1] * sp - e.vy) * k * DT; e.vz += (f[2] * sp - e.vz) * k * DT; e.x += e.vx * DT; e.y += e.vy * DT; e.z += (e.vz + (fr ? 0 : S.v)) * DT; l = Math.hypot(e.vx, e.vy, e.vz) || 1; e.yaw = Math.atan2(e.vx, e.vz); e.pitch = -Math.asin(e.vy / l); if (e.t > (fr ? 6 : 4.6)) { e.nopts = 1; S.kill(e); } }
    };
    // 自由に飛ぶ区間の敵: ねらって撃ち、近づきすぎたら離れる
    function dog(e) {
      if (!e.f) { e.f = V.norm([R.r(-1, 1), R.r(-0.2, 0.2), R.r(-1, 1)]); e.sp = e.sp || (e.k === 'rammer' ? 66 : e.k === 'mboat' ? 34 : 56); e.sT = R.r(0, 1); e.tr = e.tr || (e.k === 'mboat' ? 0.7 : 1.15); }
      var tx, ty, tz, d = Math.hypot(P.x - e.x, P.y - e.y, P.z - e.z); e.sT -= DT;
      if (e.chase) { var w = e.chase; tx = w.x - w.f[0] * 14 + e.ox; ty = w.y + e.oy; tz = w.z - w.f[2] * 14; e.sp = 58; if (Math.hypot(tx - e.x, ty - e.y, tz - e.z) < 20) { e.sp = 50; } if (R() < 0.03) ev('eshot', { x: e.x, y: e.y, z: e.z, w: 'fake', to: w }); }
      else if (e.st === 0) { tx = P.x + P.f[0] * 12; ty = P.y + P.f[1] * 12; tz = P.z + P.f[2] * 12; if (d < 34 || e.sT < -9) { e.st = 1; e.sT = R.r(1.6, 2.8); var a = R.r(0, 6.28); e.wp = [P.x + Math.cos(a) * 190, clamp(P.y + R.r(-70, 70), -150, 170), P.z + Math.sin(a) * 190]; } }
      else { tx = e.wp[0]; ty = e.wp[1]; tz = e.wp[2]; if (e.sT <= 0) { e.st = 0; e.sT = 0; } }
      var g = V.norm([tx - e.x, ty - e.y, tz - e.z]), c = clamp(V.dot(e.f, g), -1, 1), an = Math.acos(c), mx = e.tr * DT * (e.chase ? 2.4 : 1); if (an > 1e-3) { var q = Math.min(1, mx / an); e.f = V.norm(V.lerp(e.f, g, q)); } if (S.solid) { var h = S.solid(e.x + e.f[0] * 16, e.y + e.f[1] * 16, e.z + e.f[2] * 16, 10); if (h) e.f = V.norm(V.mad(e.f, h, 0.12)); }
      e.x += e.f[0] * e.sp * DT; e.y += e.f[1] * e.sp * DT; e.z += e.f[2] * e.sp * DT; var y0 = e.yaw; e.yaw = Math.atan2(e.f[0], e.f[2]); e.pitch = -Math.asin(clamp(e.f[1], -1, 1)); e.roll = damp(e.roll, clamp(-M.wrap(e.yaw - y0) * 46, -1.2, 1.2), 4, DT); if (e.k === 'stealth') e.vis = damp(e.vis, d < 110 && c > 0.8 ? 1 : 0.1, 4, DT);
      if (!e.chase && e.st === 0) { var see = V.dot(e.f, V.norm([P.x - e.x, P.y - e.y, P.z - e.z])); e.gc = (e.gc === undefined ? R.r(0.8, 2.2) : e.gc) - DT; e.tele = e.gc < 0.35 && see > 0.93 && d < 210 ? 1 - e.gc / 0.35 : 0; if (e.gc <= 0) { if (see > 0.93 && d < 210 && d > 26) { if (e.k === 'mboat') S.shoot(e, 'mis', { c: 2 }); else S.shoot(e, e.k === 'stealth' ? 'fan' : 'aim', { c: 3, sprd: 0.05, sp: 112 }); e.gc = R.r(1.5, 2.6); } else e.gc = 0.36; } }
    }
    function enemies() {
      var a = S.en, i, n = 0; for (i = 0; i < a.length; i++) {
        var e = a[i], fr = S.mode === 'free'; if (e.dead || e.gone) continue; e.t += DT; if (e.flash > 0) e.flash = Math.max(0, e.flash - DT * 7); if (e.part) { e.rx = (e.x - (e.qx === undefined ? e.x : e.qx)) / DT; e.ry = (e.y - (e.qy === undefined ? e.y : e.qy)) / DT; e.rz = (e.z - (e.qz === undefined ? e.z : e.qz)) / DT - (fr ? 0 : S.v); if (Math.abs(e.rx) + Math.abs(e.ry) + Math.abs(e.rz) > 400) e.rx = e.ry = e.rz = 0; e.qx = e.x; e.qy = e.y; e.qz = e.z; fire(e); touch(e); continue; }
        var x = e.x, y = e.y, z = e.z; if (e.delay && e.t < e.delay) { e.z = S.z + 600; continue; } if (e.delay && !e.live) { e.live = 1; e.on = true; }
        if (e.sld) { if (!e.shp || e.shp.dead) { } } else if (e.fly) e.fly(e); else if (e.hold) e.z += S.v * DT; else if (e.still) { } else if (e.path) { var tt = e.t - e.delay; M.pathAt(e.path, tt, tmp); e.x = tmp[0] + e.ox; e.y = tmp[1] + e.oy; e.z = S.z + tmp[2] + e.oz; if (tt > e.path[e.path.length - 1][0]) { e.gone = true; continue; } } else U[e.k](e);
        if (e.live === 1) { x = e.x; y = e.y; z = e.z - (fr ? 0 : S.v * DT); e.live = 2; } if (e.t <= DT * 1.5) { x = e.x; y = e.y; z = e.z - (fr || e.still ? 0 : S.v * DT); }
        e.rx = (e.x - x) / DT; e.ry = (e.y - y) / DT; e.rz = (e.z - z) / DT - (fr ? 0 : S.v); if (e.path && !e.fix) { var vx = e.rx, vy = e.ry, vz = e.rz + S.v, l = Math.hypot(vx, vy, vz); if (l > 4) { var ya = Math.atan2(vx, vz), pa = -Math.asin(clamp(vy / l, -1, 1)), dy = M.wrap(ya - e.yaw); if (e.t - e.delay < 0.1) { e.yaw = ya; dy = 0; } e.yaw = M.wrap(e.yaw + dy * 0.16); e.pitch = damp(e.pitch, pa, 9, DT); e.roll = damp(e.roll, clamp(-vx * 0.016 - dy * 1.2, -1.1, 1.1), 6, DT); } }
        if (e.fire) fire(e); touch(e); if (!fr && !e.keep && e.z < S.z - 24) { e.gone = true; if (e.sh) e.sh.gone = true; } if (e.dead || e.gone) continue;
      }
      for (i = 0; i < a.length; i++) if (!a[i].dead && !a[i].gone) a[n++] = a[i]; a.length = n;
    }
    // 船と敵がぶつかる
    var hs = { t: 's', x: 0, y: 0, r: 1, oy2: 0, hx: 1, hy: 1 };
    function touch(e) { if (e.dead || e.ghost || e.k === 'mine' || (!e.on && !e.solid)) return; var d; if (S.mode === 'rail') { var hz = e.hx ? e.hz : e.r * 0.8, rz = e.z - P.z, z0 = M.hitZ(rz, rz, hz); if (z0 === null) return; hs.x = e.x; hs.y = e.y; if (e.hx) { hs.t = 'b'; hs.oy2 = e.oy2 || e.oy || 0; hs.hx = e.hx; hs.hy = e.hy; } else { hs.t = 's'; hs.oy2 = 0; hs.r = e.r * 0.89; } d = M.hitD(hs, M.hitPts(P), z0).d + 1.3; } else if (e.hx) d = M.boxD(P.x, P.y, P.z, e.x, e.y + (e.oy2 || e.oy || 0), e.z, e.hx, e.hy, e.hz); else d = Math.hypot(P.x - e.x, P.y - e.y, P.z - e.z) - e.r * 0.8; if (d < 1.3) { if (e.k === 'missile') { if (P.rollT > 0) { S.kill(e); S.refl++; return; } S.hitP(12, e.x, e.y, e.z, 'missile'); e.nopts = 1; S.kill(e); } else { if (S.hitP(e.boss ? 18 : 15, e.x, e.y, e.z, e.k) && !e.boss) S.hurt(e, 14, ''); } } }

    // ---- 弾
    function crack(q, ram) {      // 岩がわれる（ram = 船がぶつかった。点は入らない）。かけらは絵だけで、当たらない（よける道を、あとからふさがないように）。気球は爆発する
      if (q.dead) return; q.dead = true; if (!ram) S.score += 50; if (q.k === 'bal') ev('boom', { x: q.x, y: q.y, z: q.z, s: 1.5, en: 'bal' }); else ev('rock', { x: q.x, y: q.y, z: q.z, r: q.r, v: q.v }); if (q.k !== 'bal' && q.r > 3.6 && !q.thrown) { var n = 3, i, a = R.r(0, 6); for (i = 0; i < n; i++) { var c = Math.cos(a + i / n * 6.283), s = Math.sin(a + i / n * 6.283); S.rock({ x: q.x + c * q.r * 0.6, y: q.y + s * q.r * 0.6, z: q.z + 4, r: q.r * 0.38, v: q.v, vx: c * R.r(8, 15), vy: s * R.r(8, 15), vz: R.r(6, 20), d: 0, pass: 1, cut: 1 }); } } if (q.onDie) q.onDie(q); if (q.fid !== undefined) S.item('frag', { x: q.x, y: q.y, z: q.z, id: q.fid });
    } S.crack = crack;
    function segBox(s, q) { var t0 = 0, t1 = 1, k, a = [s.px, s.py, s.pz], b = [s.x, s.y, s.z], c = [q.x, q.y + (q.oy2 || 0), q.z], h = [q.hx + s.r * 0.5, q.hy + s.r * 0.5, q.hz + s.r * 0.5]; for (k = 0; k < 3; k++) { var d = b[k] - a[k], lo = c[k] - h[k] - a[k], hi = c[k] + h[k] - a[k]; if (Math.abs(d) < 1e-9) { if (lo > 0 || hi < 0) return -1; } else { lo /= d; hi /= d; if (lo > hi) { var w = lo; lo = hi; hi = w; } if (lo > t0) t0 = lo; if (hi < t1) t1 = hi; if (t0 > t1) return -1; } } return t0; }
    function shots() {
      var a = S.ps, i, j, n = 0, fr = S.mode === 'free'; for (i = 0; i < a.length; i++) {
        var s = a[i]; s.t += DT; if (s.t > s.life) continue;
        if(s.far){
          if(s.far.dead||!S.armada)continue;
          var dest=V.norm([s.far.x-s.x,s.far.y-s.y,s.far.z-s.z]);
          s.d=s.k==='ac'&&s.t<.32?V.norm(V.lerp(s.d,dest,.19)):dest;
        }
        if (s.home && s.t > 0.1) { if (s.tgt && !lockable(s.tgt)) s.tgt = null; if (!s.tgt) s.tgt = near(s, 90); if (s.tgt) { var g = V.norm([s.tgt.x + s.tgt.rx * 0.05 - s.x, s.tgt.y + s.tgt.ry * 0.05 - s.y, s.tgt.z + s.tgt.rz * 0.05 - s.z]); s.d = V.norm(V.lerp(s.d, g, Math.min(1, (s.k === 'w' ? 5 : 7.5 + s.t * 9) * DT))); } } else if (s.tgt && s.k === 'a' && lockable(s.tgt)) { var g2 = V.norm([s.tgt.x + s.tgt.rx * 0.03 - s.x, s.tgt.y + s.tgt.ry * 0.03 - s.y, s.tgt.z + s.tgt.rz * 0.03 - s.z]); if (V.dot(g2, s.d) > 0.94) s.d = V.norm(V.lerp(s.d, g2, Math.min(1, 4.5 * DT))); }
        s.px = s.x; s.py = s.y; s.pz = s.z; s.x += s.d[0] * s.v * DT; s.y += s.d[1] * s.v * DT; s.z += (s.d[2] * s.v + (fr ? 0 : S.v)) * DT; var hit = null, ht = 2, wall = false, t;
        for (j = 0; j < S.ob.length; j++) { var q = S.ob[j]; if (q.dead || q.pass || q.on === false) continue; if (q.t === 'r' || q.t === 'h') t = M.segOb(s, q); else if (q.t === 's') { if (s.z < q.z - q.r - 9 || s.pz > q.z + q.r + 9) continue; t = M.segSph(s.px, s.py, s.pz, s.x, s.y, s.z, q.x, q.y, q.z, q.r * 0.92 + s.r * 0.6); } else { if (s.z < q.z - q.hz - 9 || s.pz > q.z + q.hz + 9) continue; t = segBox(s, q); } if (t >= 0 && t < ht) { ht = t; hit = q; wall = true; } }
        for (j = 0; j < S.en.length; j++) { var e = S.en[j]; if (e.dead || e.gone || (!e.on && !e.solid) || (s.pierce && s.pierce.indexOf(e) >= 0) || (e.delay && e.t < e.delay)) continue; if (e.hx) { t = segBox(s, { x: e.x, y: e.y + (e.oy2 || e.oy || 0), z: e.z, hx: e.hx, hy: e.hy, hz: e.hz }); } else t = M.segSph(s.px, s.py, s.pz, s.x, s.y, s.z, e.x, e.y, e.z, e.r + s.r); if (t >= 0 && t < ht) { ht = t; hit = e; wall = false; } }
        if (hit) { var hx = s.px + (s.x - s.px) * ht, hy = s.py + (s.y - s.py) * ht, hz = s.pz + (s.z - s.pz) * ht; if (wall) { if (hit.hp) { hit.hp -= s.dmg * (s.ch === 'k' ? 1.4 : 0.8); hit.flash = 1; ev('hit', { x: hx, y: hy, z: hz, ch: s.ch, rock: 1 }); if (hit.hp <= 0) crack(hit); else if (s.pierce) { continue; } } else ev('spark', { x: hx, y: hy, z: hz }); if (!(s.pierce && hit.hp !== undefined && hit.hp <= 0)) continue; } else { if (hit.on === false) { ev('spark', { x: hx, y: hy, z: hz, clang: 1 }); if (s.pierce) { s.pierce.push(hit); a[n++] = s; } continue; } S.hurt(hit, s.dmg, s.k === 'w' ? '' : s.ch, hx, hy, hz, s.grp); if (s.pierce) { s.pierce.push(hit); s.dmg *= 0.92; } else continue; } }
        if(s.far&&!hit){
          var f=s.far;
          if(M.segSph(s.px,s.py,s.pz,s.x,s.y,s.z,f.x,f.y,f.z,f.r+s.r)>=0){impact(f,s);continue;}
        }
        if (S.solidShot && S.solidShot(s.x, s.y, s.z)) { ev('spark', { x: s.x, y: s.y, z: s.z }); continue; } a[n++] = s;
      } a.length = n;
      a = S.es; n = 0; for (i = 0; i < a.length; i++) {
        var b = a[i]; b.t += DT; if (b.t > b.life) continue; if (b.hm) { var f = V.norm([P.x - b.x, P.y - b.y, P.z - b.z]), l2 = Math.hypot(b.vx, b.vy, b.vz); b.vx += (f[0] * l2 - b.vx) * b.hm * DT; b.vy += (f[1] * l2 - b.vy) * b.hm * DT; b.vz += (f[2] * l2 - b.vz) * b.hm * DT; } b.x += b.vx * DT; b.y += b.vy * DT; b.z += (b.vz + (fr || b.fixed ? 0 : S.v)) * DT; if (!fr && b.z < S.z - 14) continue;
        var dd = Math.hypot(b.x - P.x, b.y - P.y, b.z - P.z); if (P.rollT > 0 && dd < 4.6 + b.r && b.k !== 'w') { S.refl++; S.score += 10; P.cross = Math.min(100, P.cross + 1.2); ev('refl', { x: b.x, y: b.y, z: b.z }); var nt = near({ x: P.x, y: P.y, z: P.z, d: P.f }, 220); shot({ k: 'r', x: b.x, y: b.y, z: b.z, d: nt ? V.norm([nt.x - b.x, nt.y - b.y, nt.z - b.z]) : P.f.slice(), v: 260, dmg: 5, r: 1.3, life: 1, tgt: nt, home: 1, ch: '' }); continue; } if (dd < b.r + 1.05) { if (S.hitP(b.d, b.x, b.y, b.z, 'shot') || P.inv > 0) continue; } a[n++] = b;
      } a.length = n;
    }
    function near(s, max) { var b = null, bd = max, i; for (i = 0; i < S.en.length; i++) { var e = S.en[i]; if (!lockable(e)) continue; var x = e.x - s.x, y = e.y - s.y, z = e.z - s.z, d = Math.sqrt(x * x + y * y + z * z), c = (x * s.d[0] + y * s.d[1] + z * s.d[2]) / (d || 1); if (c < 0.2) continue; d *= 1.6 - c; if (d < bd) { bd = d; b = e; } } return b; }

    function beams() {
      var a = S.bm, i, n = 0; for (i = 0; i < a.length; i++) {
        var b = a[i]; b.t += DT; if (b.own && (b.own.dead || b.own.gone)) continue; if (b.upd) b.upd(b); if (b.t >= b.tele && !b.go) { b.go = 1; ev('beam', { x: b.a[0], y: b.a[1], z: b.a[2], far: b.far, big: b.big }); }
        if (b.t >= b.tele && b.t < b.tele + (b.hot || b.dur) && P.crossT <= 0) { var d = V.sub(b.e, b.a), l2 = V.dot(d, d) || 1, u = clamp(V.dot(V.sub([P.x, P.y, P.z], b.a), d) / l2, 0, 1), q = V.mad(b.a, d, u); if (Math.hypot(P.x - q[0], P.y - q[1], P.z - q[2]) < b.r + 0.9) S.hitP(b.d, q[0], q[1], P.z + 2, 'beam'); }
        if (b.t < b.tele + b.dur + 0.22) a[n++] = b;
      } a.length = n;
    }

    // ---- じゃまな物・取る物
    function freeObs() {      // 自由に飛ぶ区間の、じゃまな物
      var a = S.ob, i, n = 0, d; for (i = 0; i < a.length; i++) {
        var q = a[i]; if (q.dead) continue; q.age += DT; if (q.flash > 0) q.flash -= DT * 6; if (q.upd) q.upd(q); q.x += q.vx * DT; q.y += q.vy * DT; q.z += q.vz * DT; if (q.t === 's') { q.a += q.wx * DT; q.b += q.wy * DT; } a[n++] = q; if (q.pass || q.on === false || P.inv > 0) continue;
        d = q.t === 's' ? Math.hypot(q.x - P.x, q.y - P.y, q.z - P.z) - q.r * 0.9 : M.boxD(P.x, P.y, P.z, q.x, q.y, q.z, q.hx, q.hy, q.hz); if (d < 1.15) { S.hitP(q.d, (P.x + q.x) / 2, (P.y + q.y) / 2, P.z + 2, q.k); if (q.t === 's' && q.hp) crack(q, 1); }
      } a.length = n;
    }
    function things() {
      var c = S.sc, k, m = 0; for (k = 0; k < c.length; k++) { var w = c[k]; w.x += w.vx * DT; w.y += w.vy * DT; w.z += w.vz * DT; if (S.mode === 'rail' && w.z + w.len < S.z - 30) continue; c[m++] = w; } c.length = m;
      var a, i, n, d; if (S.mode === 'rail') S.obs(); else freeObs();
      a = S.it; n = 0; for (i = 0; i < a.length; i++) { var t = a[i]; t.t += DT; if (S.mode === 'rail') t.z += S.v * t.carry * DT; if (t.upd) t.upd(t); d = Math.hypot(t.x - P.x, t.y - P.y, t.z - P.z); var pr = t.k === 'ring' ? 0 : t.k === 'heal' ? 11 : 8.5; if (d < pr || t.pull) { var g = Math.min(1, (t.pull ? 2.2 : 9) * DT); t.x += (P.x - t.x) * g; t.y += (P.y - t.y) * g; if (d < pr) t.z += (P.z - t.z) * g + (S.mode === 'rail' ? S.v * (1 - t.carry) * DT : 0); } if (t.k === 'ring') { if (S.mode === 'rail' && !t.got && t.z - P.z < 2.2 && t.z - P.z > -2.2 - S.v * DT && Math.hypot(t.x - P.x, t.y - P.y) < 8.4) { t.got = 1; S.ringN = (S.ringN || 0) + 1; ev('ring', { x: t.x, y: t.y, z: t.z, n: S.ringN }); if (t.fn) t.fn(t); } } else if (d < 3.4) { take(t); continue; } if (S.mode === 'rail' && t.z < S.z - 20) { if (t.k === 'ring' && !t.got && t.miss) t.miss(t); continue; } if (t.t > (S.mode === 'free' ? 9999 : 40)) continue; a[n++] = t; } a.length = n;
    }
    function take(t) { if (t.k === 'frag') { if (!S.frag[t.id]) { S.frag[t.id] = 1; S.score += 500; ev('frag', { x: t.x, y: t.y, z: t.z, n: S.frags() }); if (S.frags() === 8) S.say('frag8'); else if (S.frags() === 1 && !S.flags.f1) { S.flags.f1 = 1; S.say('frag1'); } } } else if (t.k === 'heal') { P.hp = Math.min(100, P.hp + 35); P.heal = 1; S.flags.low = 0; ev('heal'); } else if (t.k === 'kit') { P.kits = Math.min(3, P.kits + 1); ev('getkit'); } else if (t.k === 'cross') { P.cross = Math.min(100, P.cross + 40); ev('getcross'); } }

    // ---- 僚機（咲・ひなた）
    S.wing = function (who, bx, by, bz) { var w = { who: who, x: bx, y: by, z: bz, bx: bx, by: by, bz: bz, yaw: 0, pitch: 0, roll: 0, f: [0, 0, 1], out: false, cd: 1, t: R.r(0, 9), a: who === 'saki' ? 0 : PI }; S.wm.push(w); return w; };
    S.wm1 = function (who) { return S.wm.filter(function (w) { return w.who === who; })[0]; };
    S.rescue = function (who, o2) {      // 仲間が追われる: うしろの敵を、時間のうちに倒す
      o2 = o2 || {}; var w = S.wm1(who), n = o2.n || 2, i; if (!w || w.out || w.ch) return; w.ch = { t: 0, T: o2.T || 11, foes: [], x: w.x, y: w.y, z: w.z - S.z }; for (i = 0; i < n; i++) { var e = S.add('fighter', { x: w.x, y: w.y, dz: 6, ghost: 1, hp: 7, keep: 1, tag: 1, ox: (i - (n - 1) / 2) * 7, oy: i % 2 ? 2 : -1, still: S.mode === 'rail' ? 1 : 0, chase: w }); if (S.mode === 'free') { e.x = w.x - w.f[0] * 30 + e.ox; e.y = w.y + e.oy; e.z = w.z - w.f[2] * 30; } w.ch.foes.push(e); } S.say(who + '_help'); ev('help', { who: who });
    };
    // 仲間の道: 先に並びがあれば 1 へ（すき間を先に通って、見せる）、なければ 0 へ（いつもの隊形）
    function way(w) { var L = S.lane, n = L.length, on = n && L[n - 1].z > S.z + 40 && L[0].z < S.z + 420 ? 1 : 0; w.g = clamp((w.g || 0) + (on ? DT / 1.6 : -DT / 1.6), 0, 1); return M.io(w.g); }
    function wingmen() {
      S.wm.forEach(function (w, j) {
        w.t += DT; w.cd -= DT; var fr = S.mode === 'free', c = w.ch, x = w.x, y = w.y, z = w.z;
        if (c) {
          if (!S.shot3) c.t += DT; var live = c.foes.filter(function (e) { return !e.dead; }); if (!live.length) { w.ch = null; S.saved++; S.score += 1500; S.say(w.who + '_thanks'); ev('saved', { who: w.who }); } else if (c.t > c.T) { w.ch = null; w.out = true; w.outT = 0; S.lost++; S.say(w.who + '_out'); ev('wmout', { who: w.who, x: w.x, y: w.y, z: w.z }); live.forEach(function (e) { e.tag = 0; e.still = 0; e.chase = null; e.ghost = 0; if (!fr) e.path = [[0, e.x, e.y, e.z - S.z], [1.2, e.x * 1.4, e.y + 4, 110], [2.6, e.x * 3 + 40, 40, 190]], e.t = 0, e.ox = e.oy = 0; }); }
          if (!fr && w.ch) { var u = c.t, e0 = M.ss(0, 1.4, u), g0 = way(w); w.z = S.z + M.lerp(c.z, 74 + Math.sin(u * 0.8) * 9, e0); var l0 = S.laneAt(w.z); w.x = M.lerp(c.x, M.lerp(Math.sin(u * 1.35 + j) * 12, l0[0] + Math.sin(u * 2.7 + j) * 1.2, g0), e0); w.y = M.lerp(c.y, M.lerp(2.5 + Math.sin(u * 2.1) * 4.5, l0[1] + Math.sin(u * 3.1) * 0.8, g0), e0); live.forEach(function (e, q) { var lag = 0.32, uu = Math.max(0, u - lag), e1 = M.ss(0, 1.4, uu); e.z = S.z + M.lerp(c.z - 30, 56 + q * 3 + Math.sin(uu * 0.8) * 9, e1); var l1 = S.laneAt(e.z); e.x = M.lerp(c.x, M.lerp(Math.sin(uu * 1.35 + j) * 12, l1[0], g0), e1) + e.ox * M.lerp(0.55, 0.5, g0); e.y = M.lerp(c.y, M.lerp(2.5 + Math.sin(uu * 2.1) * 4.5, l1[1], g0), e1) + e.oy * M.lerp(1, 0.6, g0); e.yaw = 0; e.roll = clamp(-Math.cos(uu * 1.35 + j) * 0.7, -1, 1); if (R() < 0.045 && u > 1.4) ev('eshot', { x: e.x, y: e.y, z: e.z, w: 'fake', to: w }); }); }
        }
        if (w.out) { w.outT += DT; if (fr) { w.y += 60 * DT; w.x += w.f[0] * 80 * DT; w.z += w.f[2] * 80 * DT; } else { w.z = S.z + (w.z - S.z) + S.v * DT + 40 * DT; w.x += (w.x < 0 ? -1 : 1) * 30 * DT; w.y += 26 * DT; w.z += 0; } }
        else if (fr && w.fix) { w.x = w.fix[0]; w.y = w.fix[1] + Math.sin(w.t * 1.1) * 0.6; w.z = w.fix[2]; w.yaw = w.pitch = 0; w.roll = Math.sin(w.t * 0.9) * 0.06; w.f = [0, 0, 1]; }
        else if (fr) { w.a += DT * (w.ch ? 0.34 : 0.25); var rr = w.rad || 170 + Math.sin(w.t * 0.3) * 40; w.x = Math.cos(w.a) * rr; w.z = Math.sin(w.a) * rr * 1.25; w.y = (w.yb || 46) + Math.sin(w.t * 0.5) * 26; }
        else if (!w.ch) { var g1 = way(w); w.fx = damp(w.fx === undefined ? w.x : w.fx, w.bx + Math.sin(w.t * 0.7) * 2 + P.x * 0.35, 1.6, DT); w.fy = damp(w.fy === undefined ? w.y : w.fy, w.by + Math.sin(w.t * 0.9 + 1) * 1.4 + P.y * 0.25, 1.6, DT); w.z = S.z + M.lerp(w.bz, w.who === 'saki' ? 62 : 90, g1) + Math.sin(w.t * 0.5) * 4; var l2 = S.laneAt(w.z); w.x = M.lerp(w.fx, l2[0] + Math.sin(w.t * 1.7 + j) * 0.7, g1); w.y = M.lerp(w.fy, l2[1] + 0.5 + Math.sin(w.t * 2.3 + j) * 0.5, g1); }
        var vx = (w.x - x) / DT, vy = (w.y - y) / DT, vz = (w.z - z) / DT, l = Math.hypot(vx, vy, vz) || 1; if (l > 1 && l < 400) { w.f = [vx / l, vy / l, vz / l]; var y0 = w.yaw; w.yaw = Math.atan2(vx, vz); w.pitch = damp(w.pitch, -Math.asin(clamp(vy / l, -1, 1)), 6, DT); w.roll = damp(w.roll, fr ? clamp(-M.wrap(w.yaw - y0) * 60, -1, 1) : clamp(-vx * 0.03, -0.9, 0.9), 5, DT); }
        if (w.cd <= 0 && !w.out && !w.ch && !S.quiet) { w.cd = 0.9 + R() * 0.7; var tg = near({ x: w.x, y: w.y, z: w.z, d: fr ? w.f : [0, 0, 1] }, 200); if (tg && !tg.tag && !tg.boss) shot({ k: 'w', x: w.x, y: w.y, z: w.z + (fr ? 0 : 3), d: V.norm([tg.x - w.x, tg.y - w.y, tg.z - w.z]), v: 240, dmg: 1.2, r: 1, life: 1, tgt: tg, home: 1, ch: '', who: w.who }); }
      });
      var sk = S.wm1('saki'); if (sk && !sk.out && !sk.ch && P.hp <= 45 && S.t > S.healT) { S.healT = S.t + 26; if (S.mode === 'free') S.item('heal', { x: P.x + P.f[0] * 90, y: P.y + P.f[1] * 90, z: P.z + P.f[2] * 90, pull: 1 }); else S.item('heal', { x: clamp(P.x * 0.6, -12, 12), y: clamp(P.y * 0.6 + 1, S.by0 + 2, S.by1 - 1), dz: 130 }); S.say('saki_heal'); }
    }

    // ---- 1 コマ
    S.step = function (i) {
      if (S.over) return S; i = i || {}; i = { x: clamp(i.x || 0, -1, 1), y: clamp(i.y || 0, -1, 1), fire: i.fire, chg: i.chg, roll: i.roll, boost: i.boost, brake: i.brake, swap: i.swap, cross: i.cross, kit: i.kit, ctl: i.ctl }; S.t += DT; if (S.lockCtl) { i.x *= 1 - S.lockCtl; i.y *= 1 - S.lockCtl; if (S.lockCtl > 0.5) i.fire = i.chg = i.boost = i.brake = i.cross = 0; }
      S.reelStep(); common(i); if (S.mode === 'free') free(i); else rail(i); if (S.over) return S; if(S.form)S.form(); guns(i); prev.ib = i.boost; prev.ir = i.brake; prev.roll = i.roll; prev.swap = i.swap; prev.kit = i.kit; prev.cross = i.cross;
      while (S.si < S.scr.length && S.adv >= S.scr[S.si][0] && !S.hold) { var f = S.scr[S.si++]; f[1](S); } var k, tm = S.tm; for (k = 0; k < tm.length; k++) if (tm[k].t <= S.t) { var q = tm.splice(k, 1)[0]; k--; q.f(); if (S.over) return S; }
      if (S.upd) S.upd(DT); if (S.boss) S.boss.upd(DT); if (S.ex) { var xs = S.ex; S.ex = []; xs.forEach(function (f) { if (f() !== false) S.ex.push(f); }); } if (S.hl) S.hl = S.hl.filter(function (H) { H.upd(); return !H.gone; }); enemies(); wingmen(); shots(); beams(); things(); if (S.chainT > 0) { S.chainT -= DT; if (S.chainT <= 0) S.chain = 0; } return S;
    };
    S.clear = function () { if (!S.over) { S.over = 'clear'; S.unreel(); ev('clear'); } };
    // 区間を終えた: 記録へ書きこむ（負けたときは書かない = やり直しは、はじめの持ち物から）
    S.finish = function () { run.ch = P.ch; run.kits = P.kits; run.cross = Math.round(P.cross); run.frag = S.frag.slice(); run.score += S.score; run.kills += S.kills; run.multi += S.multi; run.saved += S.saved; run.lost += S.lost; run.dmg += S.dmg; run.time += S.t + (S.t0 || 0); run.sunk += S.sunk || 0; run.graze += S.graze || 0; run.bump += S.bump || 0; run.cp = null; if (S.al) run.al = S.al.map(function (w) { return w.dead ? 0 : 1; }); run.shots += S.shots; run.hits += S.hits; run.chain = Math.max(run.chain, S.best); return run; };
    if (M.dodge) { M.dodge(S); M.course(S); } if (M.SEC && M.SEC[id]) M.SEC[id](S, o); deploy(S); return S;
  };
  // 盾の機兵: 体と盾を 1 組で置く
  M.trooper = function (S, q) { var e = S.add('trooper', q), sh = S.add('shieldp', { x: e.x, y: e.y, z: e.z - 2, sld: 1, shp: e, yaw: PI, keep: 1 }); e.sh = sh; sh.onDie = function () { S.emit('guard', { x: sh.x, y: sh.y, z: sh.z }); }; e.fire = { at: 2.4, ev: 2.1, n: 9, k: 'fan', c: 3, sp: 80, sprd: 0.12 }; return e; };
})(typeof window !== 'undefined' ? window : globalThis);
