// 第3章 第4話（住用のマングローブ）: 見下ろしのアクション・ローグライト。R.Rogue（50_game.js の R.shooterOf が S.shooter === 'rogue' で選ぶ）。部屋の形と絵は 77_rogue_map.js（R.RogueMap）。
//   2026-12-05 の要望「さらにステージ４を作成してほしいが、ステーションは見下ろし方アクション・ローグライトゲームにして、かなり作りこんでください。」
//   ユーザーが選んだこと（AskUserQuestion の答え）:
//   ・物語 = 月の光が集まる水路の迷路。金作原から流れた月の光がマングローブに集まり、帝国が光を吸う装置を水路に沈めたせいで、迷路は入るたびに形を変える。
//     ほのかが案内し、奥の装置を壊す。ルイは出ない。
//   ・遊び方 = 部屋をつなぐ迷路＋月の加護。入るたびに部屋の並びと敵が変わる。部屋をクリアするたびに「月の加護」を 3 つから 1 つ選ぶ。3 つの区画のあとにボス。
//   ・やり直し = 倒れると加護はなくなり最初から。拾った「月のしずく」はほのかが預かり、次の挑戦の前に体力などを少し上げられる（ほかのステージには持ちこさない）。
//   ここから下の細部（部屋の種類・敵・加護の中身・ほのかの強化・ボス・数字・台詞）は、私の解釈。
//   ・入口の桟橋（ほのかが待つ）→ 区画 1「入り江の水路」→ 区画 2「ヒルギの根の回廊」→ 区画 3「月だまり」→ 最奥「月の泉」でボス「月喰い」（光を吸う装置を背負った大きなカニの機械）。
//   ・区画は 5x4 のます目に 7〜9 部屋。部屋の種類: 入口 / 戦い / 吸光装置（こわすと しずく）/ 月の祠（回復か加護の強化）/ 宝箱 / 門（強い敵のあと、月の水門で次の区画へ）。
//   ・戦いの部屋は、入ると根の柵で戸口が閉じる。敵を全部たおすと開いて、月の加護を 3 つから 1 つ選ぶ（Q で選びなおし。ほのかの強化で回数がふえる）。
//   ・敵: 機兵・銃の機兵・カニ機兵（横から突進）・ドローン・ハゼ型の地雷（跳ねてきて爆発。ほかの敵も巻きこむ）・水砲台（落ちる弾。足もとに印）・吸光ドローン（まわりの敵を守り、SP を吸う）・重機兵（地面たたき）。
//   ・深い水は歩けないが、ダッシュなら越えられる（水の上でダッシュが終わると、岸へもどされて少し痛い）。浅瀬は足がおそい。
//   ・操作: 矢印 = 移動 / J = 攻撃（3 連）/ L・Shift = ダッシュ / K = 特技（SP）/ Q = 交代 / 1 = 回復薬 / 2 = クリスタル / Esc = ポーズ。
//   ・会話のキー: mangrove（はじめて入る前）/ mangrove_boss（はじめてボスに会うとき）/ mangrove_end（ボスのあと）。R.TALKS に無ければ飛ばす。
//   ・月のしずくと強化は、この端末のブラウザ（localStorage の rebell_mangrove_v1）に残す。ほかのステージの体力や薬には触らない（この話の中だけの体力・薬を持つ）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270, T = 16;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', honoka: '#ffc0dc' }, NM = { kurenai: '紅', aoi: '蒼', honoka: 'ほのか' };
  var ST = {
    kurenai: { spd: 1.3, dash: 3.3, dmg: [14, 14, 24], len: [15, 15, 24] },
    aoi: { spd: 1.55, dash: 3.8, dmg: [10, 10, 17], len: [11, 11, 18] }
  };
  var DX8 = [1, -1, 0, 0, 1, 1, -1, -1], DY8 = [0, 0, 1, -1, 1, -1, 1, -1];
  var RM = null, ART = null, Z = null, META = null, seedN = null, rng = Math.random, QB = null;
  var cvLo = null, gLo = null, cvHi = null, gHi = null, cvDk = null, gDk = null, honImg = null;
  var bossTalkSeen = false, ATT = 1;      // ATT = この話の何回目の挑戦か（倒れるたびに 1 ふえる）
  var MKEY = 'rebell_mangrove_v1';

  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function angDiff(a, b) { var d = a - b; while (d > PI) d -= PI * 2; while (d < -PI) d += PI * 2; return d; }
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function ri(a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }

  // ================================================================ ほのかに預けた「月のしずく」と強化（この話だけ）
  var UP = [
    { id: 'hp', nm: '体力の上限 +10', max: 5, cost: [8, 12, 16, 22, 30], d: '紅と蒼の体力の上限が、10 ずつ上がる' },
    { id: 'atk', nm: '攻撃 +6%', max: 5, cost: [10, 14, 18, 24, 32], d: '大鎌と刀の威力が上がる' },
    { id: 'pot', nm: 'はじめの回復薬 +1', max: 2, cost: [12, 24], d: '回復薬を 1 つ多く持って出発する' },
    { id: 'first', nm: 'はじめの加護', max: 1, cost: [25], d: '出発のときに、月の加護を 1 つ選べる' },
    { id: 'reroll', nm: '加護の選びなおし +1', max: 2, cost: [18, 30], d: '挑戦ごとに、加護の候補を引きなおせる回数' },
    { id: 'luck', nm: 'しずくの量 +25%', max: 2, cost: [15, 28], d: '拾う月のしずくが、ときどき 2 つになる' },
    { id: 'rise', nm: 'もう一度、立ち上がる', max: 1, cost: [45], d: '二人とも倒れたとき、一度だけ体力半分で起き上がる' }
  ];
  function loadMeta() {
    if (META) return META; var m = null;
    try { m = JSON.parse(localStorage.getItem(MKEY) || 'null'); } catch (e) { m = null; }
    META = { drops: (m && m.drops) | 0, up: (m && m.up) || {}, runs: (m && m.runs) | 0, best: (m && m.best) | 0, shopSeen: !!(m && m.shopSeen) };
    return META;
  }
  function saveMeta() { try { localStorage.setItem(MKEY, JSON.stringify(META)); } catch (e) { } }
  function up(id) { return (loadMeta().up[id] | 0); }

  // ================================================================ 月の加護（部屋をぬけるたびに 3 つから 1 つ。最大 Lv3）
  var BL = [
    { id: 'blade', nm: '満ち潮の刃', k: '刃', c: '#ff7ab8', d: ['攻撃の威力 +20%', '攻撃の威力 +40%', '攻撃の威力 +60%'] },
    { id: 'crescent', nm: '三日月の弧', k: '弧', c: '#ffe08a', d: ['3 段目の攻撃で、三日月の刃が飛ぶ', '三日月の刃が大きく、強くなる', '三日月の刃が 3 本になる'] },
    { id: 'wave', nm: '波がえし', k: '波', c: '#5ac8ff', d: ['ダッシュの終わりに、波がひろがる', '波が大きく、強くなる', '波がもっと強くなる'] },
    { id: 'step', nm: '月影の歩み', k: '影', c: '#b8a8ff', d: ['続けてダッシュできる（2 回）', '続けてダッシュできる（3 回）', 'ダッシュの回復が速くなる'] },
    { id: 'heal', nm: '潮だまりの癒し', k: '癒', c: '#9dffb0', d: ['部屋をぬけるたび、体力 6% 回復', '部屋をぬけるたび、体力 10% 回復', '部屋をぬけるたび、体力 14% 回復'] },
    { id: 'dew', nm: '青い月のしずく', k: '露', c: '#7af3ff', d: ['攻撃が当たると SP がたまる', 'SP がもっとたまる', '特技の SP が 30 → 22'] },
    { id: 'guard', nm: '満月の守り', k: '守', c: '#fff4c0', d: ['部屋ごとに 1 回、攻撃を防ぐ', '部屋ごとに 2 回、攻撃を防ぐ', '部屋ごとに 3 回、攻撃を防ぐ'] },
    { id: 'ebb', nm: '引き潮', k: '引', c: '#8fd0ff', d: ['敵をたおすと、近くの弾が消える', '近くの敵の動きも、おそくなる', '引き潮の範囲が広くなる'] },
    { id: 'chain', nm: '月光の連鎖', k: '鎖', c: '#d0b0ff', d: ['攻撃が当たると、ときどき光が跳ぶ', '光がよく跳ぶ', '光が強くなり、もっと跳ぶ'] },
    { id: 'bond', nm: '紅と蒼の絆', k: '絆', c: '#ff9ad0', d: ['交代した瞬間、まわりを斬る', '控えの仲間が、少しずつ回復する', '交代の斬撃が強くなる'] },
    { id: 'crit', nm: '満ち欠けの会心', k: '会', c: '#ffd36a', d: ['10% で会心（威力 2 倍）', '18% で会心', '26% で会心'] },
    { id: 'vessel', nm: '満ちる器', k: '器', c: '#ff8a8a', d: ['体力の上限 +12', '体力の上限 +24', '体力の上限 +36'] },
    { id: 'drink', nm: '月下の吸収', k: '吸', c: '#ffb0c8', d: ['敵をたおすと、体力 +1', '敵をたおすと、体力 +2', '敵をたおすと、体力 +3'] },
    { id: 'tide', nm: 'しおさいの足', k: '足', c: '#a0ffe8', d: ['足が速くなり、浅瀬でもおそくならない', 'もっと速くなる', 'もっと速くなる'] },
    { id: 'fall', nm: '月落とし', k: '落', c: '#e8e0ff', d: ['特技のあと、月の光が降る', '月の光が強くなる', '月の光が 2 回降る'] }
  ];
  var BLI = {}; BL.forEach(function (b) { BLI[b.id] = b; });
  function lv(id) { return Z && Z.run ? (Z.run.bl[id] | 0) : 0; }
  function spCost() { return lv('dew') >= 3 ? 22 : 30; }

  // ================================================================ 敵
  var EN = {
    sol: { hp: 40, cost: 2, r: 8, drop: 0.35, nm: '機兵' },
    gun: { hp: 32, cost: 2, r: 8, drop: 0.35, nm: '銃の機兵' },
    crab: { hp: 34, cost: 2, r: 10, drop: 0.4, nm: 'カニ機兵' },
    drone: { hp: 20, cost: 2, r: 8, fly: true, drop: 0.3, nm: 'ドローン' },
    mine: { hp: 8, cost: 1, r: 6, drop: 0.12, nm: 'ハゼ地雷' },
    tur: { hp: 52, cost: 3, r: 9, drop: 0.5, nm: '水砲台' },
    abs: { hp: 28, cost: 3, r: 8, fly: true, drop: 0.6, nm: '吸光ドローン' },
    hvy: { hp: 150, cost: 5, r: 12, drop: 1, nm: '重機兵' }
  };
  var POOL = [['sol', 'sol', 'crab', 'drone', 'mine'], ['sol', 'gun', 'crab', 'drone', 'mine', 'tur', 'abs'], ['sol', 'gun', 'crab', 'drone', 'mine', 'tur', 'abs', 'hvy']];
  var HPK = [1, 1.5, 2.1], DMK = [1.15, 1.45, 1.8];      // 区画ごとの敵の体力・攻撃の倍率（無敵なしの自動操作が 1 回目でも楽に通ったので、攻撃を 2 割ほど上げた）

  // ================================================================ 部屋
  function roomMap(room, zone, kind, doors, w, h) {
    var s = (Z.run ? Z.run.seed : 1) + room.id * 101 + zone * 7919 + (kind === 'hub' ? 5 : 0);
    var m = RM.gen(R.rng(s), { zone: zone, kind: kind, doors: doors, w: w, h: h, seed: s });
    room.map = m; room.art = RM.paint(m, zone); return m;
  }
  function kindOf(room, zone) {
    if (room.type === 'gate') return 'arena'; if (room.type === 'shrine') return 'shrine'; if (room.type === 'start' || room.type === 'chest') return 'calm';
    return RM.pickKind(R.rng(Z.run.seed + room.id * 31 + zone * 977), zone);
  }
  function setCol() {      // 0 = 歩ける / 1 = 壁 / 2 = 深い水 / 3 = 浅瀬
    var m = Z.map, V = m.V, n = m.w * m.h, i, c = new Uint8Array(n);
    for (i = 0; i < n; i++) { var v = V[i]; c[i] = v === 2 ? 2 : v === 1 ? 3 : RM.SOLID[v] ? 1 : v === 7 && Z.locked ? 1 : 0; }
    Z.col = c; Z.mw = m.w; Z.mh = m.h; if (!QB || QB.length < n) QB = new Int32Array(n);
    Z.flow = new Int16Array(n); Z.flowAt = -1;
  }
  function colAt(px, py) { var tx = Math.floor(px / T), ty = Math.floor(py / T); return tx < 0 || ty < 0 || tx >= Z.mw || ty >= Z.mh ? 1 : Z.col[ty * Z.mw + tx]; }
  function blocked(x, y, dash) {
    var x0 = Math.floor((x - 4) / T), x1 = Math.floor((x + 3) / T), y0 = Math.floor((y - 3) / T), y1 = Math.floor((y + 1) / T), tx, ty, c;
    for (ty = y0; ty <= y1; ty++) for (tx = x0; tx <= x1; tx++) { if (tx < 0 || ty < 0 || tx >= Z.mw || ty >= Z.mh) return true; c = Z.col[ty * Z.mw + tx]; if (c === 1 || (c === 2 && !dash)) return true; }
    return false;
  }
  function eBlocked(e, x, y) {      // 敵の足もと（空を飛ぶものは水の上も行ける）
    var c = colAt(x, y); if (c === 1) return true; if (c === 2 && (!e.fly || (e.ty === 'abs' && colAt(e.x, e.y) !== 2))) return true;      // 吸光ドローンは深い水の上へは逃げない（近くで斬れないと詰むので）
    if (!e.fly) { var c2 = colAt(x + 4, y), c3 = colAt(x - 4, y); if (c2 === 1 || c2 === 2 || c3 === 1 || c3 === 2) return true; }
    return x < T || y < 2 * T || x > (Z.mw - 1) * T || y > (Z.mh - 1) * T;
  }
  // 主人公のマスからの歩数（敵の道さがし用。8 方向）
  function field(buf, target) {
    var c = Z.col, MW = Z.mw, MH = Z.mh, h = 0, t = 0, i, x, y, d, k, nx, ny, j;
    buf.fill(-1); if (target < 0) return; buf[target] = 0; QB[t++] = target;
    while (h < t) {
      i = QB[h++]; x = i % MW; y = (i / MW) | 0; d = buf[i] + 1;
      for (k = 0; k < 8; k++) {
        nx = x + DX8[k]; ny = y + DY8[k]; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue;
        j = ny * MW + nx; if (buf[j] >= 0 || c[j] === 1 || c[j] === 2) continue;
        if (k >= 4 && (c[y * MW + nx] === 1 || c[y * MW + nx] === 2 || c[ny * MW + x] === 1 || c[ny * MW + x] === 2)) continue;
        buf[j] = d; QB[t++] = j;
      }
    }
  }
  function tileOf(x, y) { return Math.floor(y / T) * Z.mw + Math.floor(x / T); }
  function flowUpd() { var ti = tileOf(Z.x, Z.y); if (ti === Z.flowAt || (Z.t - (Z.flowT || 0) < 8)) return; Z.flowAt = ti; Z.flowT = Z.t; field(Z.flow, Z.col[ti] === 1 || Z.col[ti] === 2 ? tileOf(Z.land.x, Z.land.y) : ti); }
  function stepFlow(e, spd) {      // 歩数の減るほうへ（返り値: 動けたか）
    var MW = Z.mw, tx = Math.floor(e.x / T), ty = Math.floor(e.y / T), i = ty * MW + tx, bd = Z.flow[i], best = -1, k, nx, ny, j;
    if (bd < 0) return false;
    for (k = 0; k < 8; k++) { nx = tx + DX8[k]; ny = ty + DY8[k]; if (nx < 0 || ny < 0 || nx >= MW || ny >= Z.mh) continue; j = ny * MW + nx; if (Z.flow[j] < 0 || Z.flow[j] >= bd) continue; bd = Z.flow[j]; best = j; }
    if (best < 0) return false;
    return moveE(e, (best % MW) * T + 8 - e.x, ((best / MW) | 0) * T + 8 - e.y, spd);
  }
  function clearLine(x0, y0, x1, y1, fly) { var dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.hypot(dx, dy) / 6), i, c; for (i = 1; i < n; i++) { c = colAt(x0 + dx * i / n, y0 + dy * i / n); if (c === 1 || (c === 2 && !fly)) return false; } return true; }

  // ================================================================ 文字・音・効果
  function say(who, text, dur, force) { if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: who, text: text, t: dur || 110 }; Z.speechCd = (dur || 110) + 50; }
  function once(key, who, text, dur) { if (Z.tut[key]) return; Z.tut[key] = 1; say(who, text, dur, true); }
  function pop(x, y, s, c, big) { Z.pops.push({ x: x, y: y, s: s, c: c || '#ffffff', t: 50, big: !!big }); }
  function banner(s, c, t, sub) { Z.banner = { s: s, c: c || '#ffe04a', t: t || 120, T: t || 120, sub: sub || '' }; }
  function spark(x, y, n, cols, sp) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, v = (0.4 + rng()) * (sp || 1.6); Z.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 18 + (rng() * 14 | 0), c: cols[i % cols.length] }); } }
  function ring(x, y, r, c, n) { Z.rings.push({ x: x, y: y, r: r, t: 0, n: n || 26, c: c || '#ffffff' }); }
  function splash(x, y) { spark(x, y, 10, ['#bfeaff', '#ffffff', '#5a8aa0'], 1.4); ring(x, y, 18, '#bfeaff', 20); R.snd('wave'); }
  function bgm() { R.bgm(Z.where === 'boss' ? 'boss' : 'mangrove'); }

  // ================================================================ 挑戦（ラン）
  function newRun() {
    var p = G.pl, run = { zone: 0, mz: [], bl: {}, blN: 0, ch: {}, pot: 1 + up('pot'), cry: 1, drops: 0, kills: 0, rooms: 0, hits: 0, time: 0, rer: up('reroll'), rise: up('rise'), seed: (rng() * 1e9) | 0, first: up('first') > 0 };
    ['kurenai', 'aoi'].forEach(function (k) { var mx = Math.round((p.chars[k].max || 100) + 10 * up('hp')); run.ch[k] = { hp: mx, max: mx, sp: 60, maxsp: 100, down: false }; });
    for (var z = 0; z < 3; z++) run.mz[z] = RM.maze(R.rng(run.seed + z * 7919 + 3), z);
    return run;
  }
  function ch() { return Z.run.ch[G.pl.who]; }
  function newZ() {
    return {
      t: 0, idleT: 0, state: 'ready', where: 'hub', run: null, room: null, map: null, col: null, mw: 30, mh: 17, locked: false,
      x: 240, y: 230, ax: 0, ay: -1, face: 1, moving: false, walkA: 0, land: { x: 240, y: 230 },
      atk: 0, atkLen: 1, atkN: 0, atkQ: 0, comboT: 0, atkHit: null, dashT: 0, dashCd: 0, dashN: 1, dvx: 0, dvy: -1, inv: 40, hurtT: 0, spT: 0, spN: 1, spHit: null, swT: 0, fallT: 0, overA: 0, overT: 0,
      en: [], shots: [], fx: [], pops: [], rings: [], drops: [], blades: [], marks: [], bolts: [], motes: [],
      camX: 0, camY: 0, shake: 0, flash: 0, fade: 0, trans: null, banner: null, speech: null, speechCd: 0, paused: false, menu: null, tut: {}, ev: {},
      shield: 0, wave: 0, spawnT: 0, waves: null, clearT: 0, gate: null, shr: null, chest: null, dev: null, boss: null, hon: null, hubT: 0, goalT: 0, attempt: 1
    };
  }
  // 入口の桟橋（ほのかが待つ。しずくを使う）
  function enterHub(back) {
    var room = { id: 99, type: 'hub' };
    Z.where = 'hub'; Z.room = room; Z.locked = false; roomMap(room, 0, 'hub', { n: true }, 30, 17); Z.map = room.map; Z.art = room.art; setCol();
    Z.en = []; Z.shots = []; Z.marks = []; Z.blades = []; Z.drops = []; Z.gate = null; Z.shr = null; Z.chest = null; Z.dev = null; Z.boss = null;
    Z.x = 15 * T; Z.y = 14 * T + 6; Z.ax = 0; Z.ay = -1; Z.land = { x: Z.x, y: Z.y };
    Z.hon = { x: 8 * T + 8, y: 11 * T + 4, face: 1, mode: 'stand', t: 0 };
    Z.lantern = { x: 6 * T + 10, y: 10 * T + 2 }; Z.canoe = { x: 4 * T + 4, y: 13 * T + 8 };
    Z.camX = 0; Z.camY = 0; Z.hubT = 0;
    if (back) {
      var L = ['おかえりなさい〜！　しずく、ちゃんと預かってますよ。', '迷路の形、また変わったみたいです。……ふしぎですね〜。', 'しずくがたまったら、わたしに声をかけてくださいね。',
        'さっき、カニさんがこっちを見てました。……機械のほうの。', 'ふたりとも、がんばってください！　わたしは……ここで応援してます！'];
      say('honoka', L[(Z.attempt - 2) % L.length], 170, true);
    }
  }
  function startRun() {
    Z.run = newRun(); loadMeta().runs++; saveMeta();
    Z.run.zone = 0; enterZone(0, true);
  }
  function enterZone(z, first) {
    var mz = Z.run.mz[z]; Z.run.zone = z;
    enterRoom(mz.start, null);
    var Zn = RM.ZONES[z]; banner(Zn.name, '#bfe4ff', 150, Zn.en);
    if (z === 0) { if (Z.attempt > 1) say('aoi', '水路が……来るたびに、ちがう形になってる。', 140, true); else say('kurenai', 'よーし、いちばん奥まで行くよ！', 120, true); }
    else if (z === 1) say('kurenai', '根っこだらけ……！　迷子にならないでね、蒼。', 140, true);
    else say('aoi', '月の光が、水の中にたまってる……。きれい。', 140, true);
    if (first && Z.run.first) { Z.run.first = false; openBless('はじめの加護'); }
  }
  function seeAround(room) {
    var mz = Z.run.mz[Z.run.zone], c = mz.cells;
    room.seen = true; room.visited = true;
    [[1, 0, 'e'], [-1, 0, 'w'], [0, 1, 's'], [0, -1, 'n']].forEach(function (v) { var o = c[mz.key(room.gx + v[0], room.gy + v[1])]; if (o && room.doors[v[2]]) o.seen = true; });
  }
  function enterRoom(room, from) {      // from = 入った戸口の向き（'n' = 北の戸口から入った）
    var z = Z.run.zone;
    Z.where = 'room'; Z.room = room; seeAround(room);
    if (!room.map) roomMap(room, z, kindOf(room, z), room.doors, 30, 17);
    Z.map = room.map; Z.art = room.art; Z.en = []; Z.shots = []; Z.marks = []; Z.blades = []; Z.bolts = []; Z.gate = null; Z.shr = null; Z.chest = null; Z.dev = null; Z.boss = null; Z.hon = null; Z.lantern = null; Z.canoe = null; Z.drops = [];
    var w = Z.map.w, h = Z.map.h, cx = w / 2 * T, cy = (h + 1) / 2 * T;
    if (from === 'n') { Z.x = cx; Z.y = 2 * T + 8; Z.ax = 0; Z.ay = 1; }
    else if (from === 's') { Z.x = cx; Z.y = (h - 1) * T - 4; Z.ax = 0; Z.ay = -1; }
    else if (from === 'w') { Z.x = T + 10; Z.y = cy + 4; Z.ax = 1; Z.ay = 0; }
    else if (from === 'e') { Z.x = (w - 1) * T - 10; Z.y = cy + 4; Z.ax = -1; Z.ay = 0; }
    else { var a = Z.map.anchor; Z.x = (a % w) * T + 8; Z.y = ((a / w) | 0) * T + 10; Z.ay = -1; Z.ax = 0; }
    Z.land = { x: Z.x, y: Z.y }; Z.inv = Math.max(Z.inv, 30); Z.atk = 0; Z.dashT = 0; Z.spT = 0;
    Z.shield = lv('guard'); Z.wave = 0; Z.waves = null; Z.clearT = 0;
    var fight = !room.cleared && (room.type === 'battle' || room.type === 'device' || room.type === 'gate');
    Z.locked = fight; setCol();
    if (fight) { if (!room.plan) room.plan = plan(room, z); Z.waves = room.plan; Z.spawnT = 34; R.snd('lock'); }
    var A = Z.map.anchor, ax = (A % w) * T + 8, ay = ((A / w) | 0) * T + 8;
    if (room.type === 'device' && !room.devBroken) { Z.dev = { x: ax, y: ay + 6, hp: Math.round(110 * HPK[z]), max: Math.round(110 * HPK[z]), flash: 0, t: 0 }; once('dev', 'aoi', 'あの杭が、月の光を吸ってる……。こわせば、しずくがあふれるはず。', 150); }
    if (room.type === 'shrine') { Z.shr = { x: Math.round(w / 2) * T, y: 5 * T + 4, used: !!room.used }; if (!room.used) once('shr', 'aoi', '月の祠……。そばに行くと、力をもらえるみたい。', 140); }
    if (room.type === 'chest') { Z.chest = { x: ax, y: ay + 4, open: !!room.opened }; if (!room.opened) once('chest', 'kurenai', '宝箱だ！　なにが入ってるかな〜。', 110); }
    if (room.type === 'gate') { if (room.cleared) Z.gate = { x: Math.round(w / 2) * T, y: Math.round(cy) - 4, t: 99 }; else banner('水門の番人', '#ff8a8a', 110, 'GATEKEEPER'); }
    Z.camX = 0; Z.camY = clamp(Z.y - H / 2, 0, Math.max(0, h * T - H));
  }
  function enterBoss() {
    var room = { id: 77, type: 'boss', doors: { s: true } };
    Z.where = 'boss'; Z.room = room; Z.run.zone = 2; roomMap(room, 2, 'boss', { s: true }, 36, 24); Z.map = room.map; Z.art = room.art;
    Z.locked = true; setCol();
    Z.en = []; Z.shots = []; Z.marks = []; Z.blades = []; Z.bolts = []; Z.drops = []; Z.gate = null; Z.shr = null; Z.chest = null; Z.dev = null; Z.hon = null; Z.lantern = null; Z.canoe = null;
    Z.waves = null; Z.wave = 0; Z.spawnT = 0; Z.clearT = 0;      // 前の部屋（水門）の波を持ちこまない
    Z.x = 18 * T; Z.y = 21 * T; Z.ax = 0; Z.ay = -1; Z.land = { x: Z.x, y: Z.y }; Z.shield = lv('guard');
    Z.boss = newBoss(); Z.camX = clamp(Z.x - W / 2, 0, 36 * T - W); Z.camY = clamp(Z.y - H / 2, 0, 24 * T - H);
    banner('最奥　月の泉', '#bfe4ff', 140, 'THE MOON SPRING');
    R.bgm('moon');
    var go = function () { G.state = 'shoot'; Z.state = 'play'; if (Z.boss.st === 'wait') { Z.boss.st = 'rise'; Z.boss.t = 0; } R.bgm('boss'); };
    if (!bossTalkSeen && hasTalk('mangrove_boss')) { bossTalkSeen = true; Z.state = 'talk'; R.beginTalk('mangrove_boss', { mid: true, onEnd: go }); } else go();
  }
  // 戦いの部屋の敵（波ごと）
  function plan(room, z) {
    var pool = POOL[z], waves = [], i, n, b, L;
    if (room.type === 'gate') {
      if (z === 0) return [[{ ty: 'hvy' }, { ty: 'sol' }, { ty: 'crab' }], [{ ty: 'mine' }, { ty: 'mine' }, { ty: 'sol' }, { ty: 'drone' }]];
      if (z === 1) return [[{ ty: 'hvy' }, { ty: 'abs' }, { ty: 'gun' }], [{ ty: 'hvy' }, { ty: 'crab' }, { ty: 'tur' }, { ty: 'mine' }]];
      return [[{ ty: 'hvy', elite: true }, { ty: 'abs' }, { ty: 'tur' }], [{ ty: 'crab' }, { ty: 'crab' }, { ty: 'gun' }, { ty: 'gun' }], [{ ty: 'hvy' }, { ty: 'drone' }, { ty: 'drone' }, { ty: 'mine' }, { ty: 'mine' }]];
    }
    var budget = [6, 9, 12][z] + ri(0, 2) + Math.min(3, room.dist >> 1), nw = budget >= 13 ? 3 : budget >= 8 ? 2 : 1;
    for (n = 0; n < nw; n++) {
      b = Math.round(budget / nw) + (n === 0 ? 1 : 0); L = [];
      for (i = 0; i < 12 && b > 0; i++) { var ty = pool[ri(0, pool.length - 1)]; if (EN[ty].cost > b) continue; if (ty === 'abs' && L.some(function (q) { return q.ty === 'abs'; })) continue; b -= EN[ty].cost; L.push({ ty: ty, elite: z > 0 && ty !== 'mine' && rng() < (z === 1 ? 0.08 : 0.15) }); }
      if (!L.length) L.push({ ty: 'sol' });
      waves.push(L);
    }
    return waves;
  }
  function spawnWave(L) {
    var m = Z.map, w = m.w, h = m.h, used = [], z = Z.run.zone;
    L.forEach(function (q, n) {
      var best = null, tries;
      for (tries = 0; tries < 80; tries++) {
        var tx = ri(2, w - 3), ty = ri(3, h - 3), i = ty * w + tx, v = m.V[i], fly = EN[q.ty].fly;
        if ((fly && q.ty !== 'abs') ? (RM.SOLID[v] || v === 7) : (!m.reach[i] || v === 7)) continue;      // 吸光ドローンは歩ける所の上に出す
        if (q.ty === 'tur' && v !== 1 && tries < 60) continue;
        var x = tx * T + 8, y = ty * T + 10, d = Math.hypot(x - Z.x, y - Z.y);
        if (d < 90 && tries < 70) continue;
        if (used.some(function (u) { return Math.hypot(u[0] - x, u[1] - y) < 26; }) && tries < 70) continue;
        best = [x, y]; break;
      }
      if (!best) best = [(m.anchor % w) * T + 8 + n * 6, ((m.anchor / w) | 0) * T + 8];
      used.push(best); Z.en.push(newEnemy(q.ty, best[0], best[1], q.elite, z, n));
    });
    R.snd('wave');
    once('en', 'kurenai', '帝国の機兵！　水の中から出てきた！', 110);
  }
  function newEnemy(ty, x, y, elite, z, n) {
    var D = EN[ty], hp = Math.round(D.hp * HPK[z] * (elite ? 1.7 : 1));
    return { ty: ty, x: x, y: y, hp: hp, max: hp, st: ty === 'mine' ? 'idle' : 'chase', t: 0, sp: 34 + n * 6, face: 1, flash: 0, cd: 40 + ri(0, 50), vx: 0, vy: 0, dead: false, deadT: 0, fly: !!D.fly, r: D.r,
      elite: !!elite, dk: DMK[z] * (elite ? 1.2 : 1), spd: elite ? 1.12 : 1, slowT: 0, shT: 0, animT: n * 7, aim: 0, hop: 0, hz: 0, ang: rng() * PI * 2, walking: false, kb: 0, kx: 0, ky: 0 };
  }
  function alive() { return Z.en.filter(function (e) { return !e.dead; }); }

  // ================================================================ 敵の動き
  function moveE(e, dx, dy, spd) {
    var d = Math.hypot(dx, dy); if (d < 0.01) return false;
    var s = Math.min(spd, d), vx = dx / d * s, vy = dy / d * s, moved = false;
    if (!eBlocked(e, e.x + vx, e.y)) { e.x += vx; moved = true; }
    if (!eBlocked(e, e.x, e.y + vy)) { e.y += vy; moved = true; }
    if (Math.abs(vx) > 0.15) e.face = vx > 0 ? 1 : -1; e.walking = moved;
    return moved;
  }
  function chaseP(e, spd) {      // 主人公へ（まっすぐ行けるならまっすぐ、だめなら歩数の道）
    if (e.fly || clearLine(e.x, e.y, Z.x, Z.y, false)) { if (moveE(e, Z.x - e.x, Z.y - e.y, spd)) return; }
    if (!stepFlow(e, spd)) moveE(e, Z.x - e.x, Z.y - e.y, spd);
  }
  function shoot(x, y, a, sp, dmg, kind) { Z.shots.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, dmg: dmg, k: kind || 'b', r: kind === 'bub' ? 6 : 3 }); }
  function updEnemy(e) {
    if (e.dead) { e.deadT++; return; }
    e.animT++; e.walking = false; if (e.flash > 0) e.flash--; if (e.shT > 0) e.shT--; if (e.slowT > 0) e.slowT--;
    if (e.sp > 0) { e.sp--; if (e.sp === 10) splash(e.x, e.y); return; }
    if (e.kb > 0) { e.kb--; var kx = e.x + e.kx, ky = e.y + e.ky; if (!eBlocked(e, kx, e.y)) e.x = kx; if (!eBlocked(e, e.x, ky)) e.y = ky; e.kx *= 0.8; e.ky *= 0.8; return; }
    var sl = (e.slowT > 0 ? 0.45 : 1) * e.spd, dx = Z.x - e.x, dy = Z.y - e.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), play = Z.state === 'play';
    e.t++; if (e.cd > 0) e.cd -= e.slowT > 0 ? 0.5 : 1;
    switch (e.ty) {
      case 'sol':
        if (e.st === 'chase') { if (d < 24 && e.cd <= 0 && play) { e.st = 'wind'; e.t = 0; e.face = dx >= 0 ? 1 : -1; e.aa = a; } else if (d > 14) chaseP(e, 0.62 * sl); }
        else if (e.st === 'wind') { if (e.t >= 20) { e.st = 'swing'; e.t = 0; R.snd('slash_red1'); if (d < 30 && Math.abs(angDiff(a, e.aa)) < 1.3) hurt(Math.round(12 * e.dk), e.x, e.y); } }
        else if (e.st === 'swing') { if (e.t >= 26) { e.st = 'chase'; e.cd = 34; } }
        break;
      case 'gun':
        if (e.st === 'chase') {
          if (d < 80) moveE(e, -dx, -dy, 0.55 * sl); else if (d > 140 || !clearLine(e.x, e.y - 8, Z.x, Z.y - 8, true)) chaseP(e, 0.55 * sl); else moveE(e, -dy * (e.id2 || 1), dx * (e.id2 || 1), 0.4 * sl);
          if (e.t % 200 === 0) e.id2 = rng() < 0.5 ? 1 : -1;
          if (e.cd <= 0 && d < 200 && play) { e.st = 'aim'; e.t = 0; e.face = dx >= 0 ? 1 : -1; }
        } else if (e.st === 'aim') { if (e.t >= 30) { var a2 = Math.atan2(Z.y - 8 - (e.y - 14), Z.x - e.x); [-0.26, 0, 0.26].forEach(function (o) { shoot(e.x + e.face * 6, e.y - 14, a2 + o, 1.75, Math.round(8 * e.dk)); }); R.snd('enemy_shot'); e.st = 'chase'; e.cd = 110 + ri(0, 40); } }
        break;
      case 'crab':
        if (e.st === 'chase') {
          var al = Math.abs(dy) < 12 ? 'h' : Math.abs(dx) < 12 ? 'v' : null;
          if (al && e.cd <= 0 && d < 170 && play && clearLine(e.x, e.y, Z.x, Z.y, false)) { e.st = 'tel'; e.t = 0; e.cdir = al === 'h' ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]; R.snd('lock'); }
          else if (Math.abs(dx) > Math.abs(dy)) { if (!moveE(e, 0, dy, 0.85 * sl)) chaseP(e, 0.7 * sl); } else { if (!moveE(e, dx, 0, 0.85 * sl)) chaseP(e, 0.7 * sl); }
        } else if (e.st === 'tel') { if (e.t >= 30) { e.st = 'charge'; e.t = 0; R.snd('dash'); } }
        else if (e.st === 'charge') {
          var nx = e.x + e.cdir[0] * 3.3, ny = e.y + e.cdir[1] * 3.3;
          if (eBlocked(e, nx, ny) || e.t > 56) { e.st = e.t > 56 ? 'rest' : 'stun'; e.t = 0; if (e.st === 'stun') { Z.shake = Math.max(Z.shake, 4); spark(e.x, e.y - 6, 8, ['#ffd36a', '#ffffff'], 1.6); R.snd('guard'); } }
          else { e.x = nx; e.y = ny; e.walking = true; if (play && d < 14 + e.r && !e.hitP) { e.hitP = true; hurt(Math.round(14 * e.dk), e.x, e.y); } }
        } else if (e.st === 'stun') { if (e.t >= 60) { e.st = 'chase'; e.cd = 70; e.hitP = false; } }
        else if (e.st === 'rest') { if (e.t >= 26) { e.st = 'chase'; e.cd = 60; e.hitP = false; } }
        break;
      case 'drone':
        e.ang += 0.008; var hx = Z.x + Math.cos(e.ang) * 84, hy = Z.y + Math.sin(e.ang) * 60;
        e.wet = colAt(e.x, e.y) === 2 ? (e.wet || 0) + 1 : 0; if (e.wet > 90) { hx = Z.x; hy = Z.y; }      // 深い水の上に長くいたら、岸のほう（主人公のほう）へ寄る
        moveE(e, hx - e.x, hy - e.y, 0.8 * sl);
        if (play && d < 190) { e.aim++; if (e.aim >= 96) { e.aim = 0; shoot(e.x, e.y - 22, Math.atan2(Z.y - 8 - (e.y - 22), Z.x - e.x), 2.2, Math.round(8 * e.dk)); R.snd('enemy_shot'); } } else e.aim = 0;
        break;
      case 'mine':
        if (e.st === 'idle') { if (d < 160 && play) { e.st = 'hop'; e.t = 0; } }
        else if (e.st === 'hop') {
          var ph = e.t % 34;
          if (ph < 16) { chaseP(e, 1.5 * sl); e.hz = Math.sin(ph / 16 * PI) * 7; } else e.hz = 0;      // 木の陰でも回りこんで来る
          if ((d < 18 || (d < 34 && e.t > 300)) && play) { e.st = 'arm'; e.t = 0; e.hz = 0; R.snd('lock'); }
        } else if (e.st === 'arm') { if (e.t >= 26) boom(e); }
        break;
      case 'tur':
        if (e.cd <= 0 && d < 240 && play) { e.st = 'aim'; e.t = 0; e.cd = 150 + ri(0, 40); }
        if (e.st === 'aim' && e.t >= 20) { e.st = 'chase'; var tx = Z.x + (Z.moving ? Z.ax * 18 : 0), ty = Z.y + (Z.moving ? Z.ay * 14 : 0); Z.marks.push({ x: tx, y: ty, t: 0, T: 60, r: 22, dmg: Math.round(12 * e.dk), sx: e.x, sy: e.y - 16 }); R.snd('fire'); }
        e.face = dx >= 0 ? 1 : -1;
        break;
      case 'abs':
        var alone = !Z.en.some(function (o) { return o !== e && !o.dead && o.ty !== 'mine'; }) && (!Z.waves || Z.wave + 1 >= Z.waves.length);
        var far = alone ? (d > 16 ? 1 : 0) : d < 100 ? -1 : d > 150 ? 1 : 0;      // 最後の 1 機になったら、逃げずに寄ってくる moveE(e, dx * far + Math.cos(e.ang) * 20, dy * far + Math.sin(e.ang) * 20, 0.5 * sl); e.ang += 0.01;
        Z.en.forEach(function (o) { if (o !== e && !o.dead && o.ty !== 'abs' && o.sp <= 0 && Math.hypot(o.x - e.x, o.y - e.y) < 96) o.shT = 6; });
        if (play && d < 58) { var c = ch(); if (c.sp > 0) { c.sp = Math.max(0, c.sp - 0.25); if (e.t % 30 === 0) pop(Z.x, Z.y - 40, 'SP が吸われる', '#b08aff'); } once('abs', 'aoi', 'あの黒いドローン、まわりの敵を守ってる……！　先にたおそう。', 140); }
        break;
      case 'hvy':
        if (e.st === 'chase') { if (d < 44 && e.cd <= 0 && play) { e.st = 'wind'; e.t = 0; R.snd('roar'); } else chaseP(e, 0.42 * sl); }
        else if (e.st === 'wind') { if (e.t >= 40) { e.st = 'slam'; e.t = 0; R.snd('slam_red'); Z.shake = Math.max(Z.shake, 6); ring(e.x, e.y, 54, '#ffb04a', 18); e.hitP = false; } }
        else if (e.st === 'slam') { var rr = 6 + e.t * 3.4; if (play && !e.hitP && Math.abs(d - rr) < 10) { e.hitP = true; hurt(Math.round(18 * e.dk), e.x, e.y); } if (e.t >= 14) { e.st = 'rec'; e.t = 0; } }
        else if (e.st === 'rec') { if (e.t >= 40) { e.st = 'chase'; e.cd = 60; } }
        break;
    }
  }
  function boom(e) {      // ハゼ地雷の爆発（ほかの敵も巻きこむ）
    e.dead = true; e.deadT = 0; e.boom = true;
    spark(e.x, e.y - 4, 20, ['#ffd36a', '#ff8a3a', '#ffffff'], 2.2); ring(e.x, e.y, 32, '#ff8a3a', 16); R.snd('explosion'); Z.shake = Math.max(Z.shake, 6);
    if (Math.hypot(Z.x - e.x, Z.y - e.y) < 32) hurt(Math.round(16 * e.dk), e.x, e.y);
    Z.en.forEach(function (o) { if (o !== e && !o.dead && o.sp <= 0 && Math.hypot(o.x - e.x, o.y - e.y) < 34) { hitEnemy(o, 26, o.x - e.x, o.y - e.y, true); if (!o.dead) pop(o.x, o.y - 30, '巻きこみ！', '#ffd36a'); } });
    if (Z.boss && !Z.boss.dead && Math.hypot(Z.boss.x - e.x, Z.boss.y - 10 - e.y) < 46) hitBoss(30, e.x, e.y, true);
  }
  function hitEnemy(e, dmg, kx, ky, noFx) {
    if (e.dead || e.sp > 0) return false;
    var crit = !noFx && rng() < [0, 0.1, 0.18, 0.26][lv('crit')];
    if (crit) dmg *= 2; if (e.ty === 'crab' && e.st === 'stun') dmg *= 1.5;
    if (e.shT > 0) { dmg *= 0.3; if ((e.animT & 7) === 0) pop(e.x, e.y - 34, 'GUARD', '#b08aff'); }
    dmg = Math.max(1, Math.round(dmg)); e.hp -= dmg; e.flash = 8;
    pop(e.x, e.y - 28 - (e.fly ? 18 : 0), crit ? dmg + '!' : String(dmg), crit ? '#ffe04a' : '#ffffff', crit);
    if (!noFx) { R.snd(dmg >= 22 ? 'hit_heavy' : 'hit_red'); spark(e.x, e.y - 12, 5, ['#ffffff', '#ffd36a'], 1.4); }
    if (e.ty !== 'hvy' && e.ty !== 'tur' && (kx || ky)) { var kd = Math.hypot(kx, ky) || 1; e.kb = 7; e.kx = kx / kd * 2.2; e.ky = ky / kd * 2.2; if (e.ty === 'sol' && e.st === 'wind') { e.st = 'chase'; e.cd = 20; } }
    if (!noFx && lv('dew')) { var c = ch(); c.sp = Math.min(c.maxsp, c.sp + [0, 1.2, 2.2, 2.6][lv('dew')]); }
    if (!noFx && lv('chain') && rng() < [0, 0.25, 0.38, 0.5][lv('chain')]) chain(e, 8 + 5 * lv('chain'));
    if (e.hp <= 0) killEnemy(e);
    return true;
  }
  function chain(src, dmg) {
    var best = null, bd = 90; Z.en.forEach(function (o) { if (o === src || o.dead || o.sp > 0) return; var d = Math.hypot(o.x - src.x, o.y - src.y); if (d < bd) { bd = d; best = o; } });
    if (!best) return; Z.bolts.push({ x0: src.x, y0: src.y - 12, x1: best.x, y1: best.y - 12, t: 12 }); R.snd('crystal'); hitEnemy(best, dmg, 0, 0, true);
  }
  function killEnemy(e) {
    e.dead = true; e.deadT = 0; Z.run.kills++;
    spark(e.x, e.y - 12, 14, ['#ffd36a', '#ffffff', '#7af3ff'], 1.8); R.snd(e.ty === 'hvy' ? 'explosion' : 'enemy_die');
    var nd = (rng() < EN[e.ty].drop ? 1 : 0) + (e.elite ? 3 : 0) + (e.ty === 'hvy' ? 2 : 0); dropAt(e.x, e.y - 6, nd);
    if (lv('drink')) heal(lv('drink'), true);
    if (lv('ebb')) { var rr = [0, 60, 70, 100][lv('ebb')]; Z.shots = Z.shots.filter(function (s) { return Math.hypot(s.x - e.x, s.y - e.y) > rr; }); if (lv('ebb') >= 2) Z.en.forEach(function (o) { if (!o.dead && Math.hypot(o.x - e.x, o.y - e.y) < rr) o.slowT = 120; }); ring(e.x, e.y, rr, '#8fd0ff', 20); }
    if (R.GX && R.GX.gainExp) R.GX.gainExp(e.ty === 'hvy' ? 6 : 2);
  }
  function dropAt(x, y, n) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, v = 0.6 + rng() * 1.2; Z.drops.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, z: 0, t: 0, n: 1 }); } }
  function heal(n, quiet) { var c = ch(); if (c.hp >= c.max) return; c.hp = Math.min(c.max, c.hp + n); if (!quiet) pop(Z.x, Z.y - 40, '+' + Math.round(n), '#9dffb0'); }

  // ================================================================ ボス「月喰い」（光を吸う装置を背負った、大きなカニの機械）
  var BHP = 2100;
  // 技の順番（段階ごと）。近くにいると爪にかわることがある。同じ技ばかりにならないよう、順にまわす
  var BSEQ = [null, ['claw', 'bub', 'chg', 'claw', 'bub', 'chg'], ['chg', 'claw', 'bub', 'suck', 'claw', 'chg', 'bub'], ['rain', 'claw', 'chg', 'suck', 'bub', 'rain', 'chg', 'claw']];
  function newBoss() { return { x: 18 * T, y: 6 * T, hp: BHP, max: BHP, ph: 1, st: 'wait', t: 0, cd: 80, face: 1, flash: 0, open: 0, hitP: false, cyc: 0, dead: false, deadT: 0, vx: 0, vy: 0, lift: 1, legA: 0 }; }
  function bossPh() { var b = Z.boss; return b.hp > b.max * 0.6 ? 1 : b.hp > b.max * 0.28 ? 2 : 3; }
  function updBoss() {
    var b = Z.boss; if (!b) return;
    if (b.flash > 0) b.flash--;
    if (b.dead) { b.deadT++; if (b.deadT % 8 === 0 && b.deadT < 110) { spark(b.x + (rng() - 0.5) * 60, b.y - 20 + (rng() - 0.5) * 30, 12, ['#ffd36a', '#ff8a3a', '#ffffff'], 2); R.snd('explosion'); Z.shake = 6; } if (b.deadT === 120) { R.snd('boss_die'); Z.flash = 0.8; spark(b.x, b.y - 40, 40, ['#bfe4ff', '#ffffff', '#5ac8ff'], 3); } if (b.deadT === 170) goal(); return; }
    var dx = Z.x - b.x, dy = Z.y - b.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), ph = bossPh(), play = Z.state === 'play';
    b.t++; b.legA += b.walking ? 0.25 : 0.04; b.walking = false;
    if (ph !== b.ph && b.st !== 'rise') {
      b.ph = ph; b.st = 'roar'; b.t = 0; Z.shots = []; R.snd('roar'); Z.shake = 10; Z.flash = 0.4;
      if (ph === 2) { banner('装置が開いた ― 背中の光をねらえ', '#bfe4ff', 140); say('aoi', '背中の装置が開いた……！　あそこが弱いはず。', 140, true); }
      else { banner('月喰いが、怒り狂う！', '#ff6a7a', 130); say('kurenai', 'まだ動くの！？　でも、あと少しだよ！', 130, true); }
    }
    function bx(nx, ny) { var m = 3; return nx < 4 * T || nx > 32 * T || ny < 4 * T + m || ny > 19 * T; }
    switch (b.st) {
      case 'wait': break;
      case 'rise': b.lift = Math.max(0, 1 - b.t / 70); if (b.t === 1) { splash(b.x, b.y); R.snd('roar'); } if (b.t % 10 === 0) splash(b.x + (rng() - 0.5) * 50, b.y); if (b.t >= 80) { b.lift = 0; b.st = 'walk'; b.t = 0; banner('吸光甲殻機　月喰い', '#ff8a8a', 150, 'LIGHT-EATER'); } break;
      case 'roar': if (b.t >= 50) { b.st = 'walk'; b.t = 0; b.cd = 30; } break;
      case 'walk':
        var tx = clamp(Z.x, 8 * T, 28 * T), ty = clamp(Z.y - 70, 7 * T, 13 * T), sp = ph === 3 ? 1.0 : 0.7;
        if (Math.abs(tx - b.x) > 6) { var nx = b.x + Math.sign(tx - b.x) * sp; if (!bx(nx, b.y)) { b.x = nx; b.walking = true; } }
        if (Math.abs(ty - b.y) > 6) { var ny = b.y + Math.sign(ty - b.y) * sp * 0.6; if (!bx(b.x, ny)) { b.y = ny; b.walking = true; } }
        b.face = dx >= 0 ? 1 : -1;
        if (--b.cd <= 0 && play) {
          var sq = BSEQ[ph], pick = sq[b.cyc % sq.length]; b.cyc++;
          if (d < 64 && pick === 'bub' && b.last !== 'claw') pick = 'claw';      // 足もとに張りつかれたら、まず爪ではらう
          b.last = pick;
          b.st = pick + 'W'; b.t = 0; b.aa = a; b.hitP = false;
          if (pick === 'chg') { b.cx0 = Z.x; b.cy0 = Z.y; R.snd('lock'); }
          if (pick === 'suck') { R.snd('roar'); say('aoi', '光を吸いこんでる……！　はなれて！', 100, true); }
          if (pick === 'claw') R.snd('slash_red2');
        }
        break;
      case 'clawW': b.aa = a; if (b.t >= 30) { b.st = 'claw'; b.t = 0; R.snd('slash_red3'); } break;
      case 'claw': if (b.t === 4 && play && d < 84 && Math.abs(angDiff(a, b.aa)) < 1.1) hurt(20, b.x, b.y); if (b.t >= 34) { b.st = 'walk'; b.cd = ph === 3 ? 40 : 60; } break;
      case 'bubW': if (b.t >= 24) { b.st = 'bub'; b.t = 0; var n = ph === 1 ? 7 : 9; for (var i = 0; i < n; i++) shoot(b.x, b.y - 14, a + (i - (n - 1) / 2) * 0.22, 1.25, 12, 'bub'); R.snd('wave'); } break;
      case 'bub': if (b.t >= 40) { b.st = 'walk'; b.cd = ph === 3 ? 50 : 80; if (ph >= 2 && b.cyc % 2 === 0) { for (var k = 0; k < 2; k++) { var mx = clamp(b.x + (k ? 70 : -70), 5 * T, 31 * T), my = b.y + 40; var e2 = newEnemy('mine', mx, my, false, 2, k); Z.en.push(e2); } } } break;
      case 'chgW': if (b.t >= 40) { b.st = 'chg'; b.t = 0; var ca = Math.atan2(b.cy0 - b.y, b.cx0 - b.x); b.vx = Math.cos(ca) * 4.2; b.vy = Math.sin(ca) * 4.2; R.snd('dash'); } break;
      case 'chg':
        var nx2 = b.x + b.vx, ny2 = b.y + b.vy;
        if (bx(nx2, ny2) || b.t > 70) { b.st = 'stun'; b.t = 0; Z.shake = 9; R.snd('slam_red'); spark(b.x, b.y - 10, 18, ['#ffd36a', '#ffffff'], 2); ring(b.x, b.y, 60, '#ffb04a', 16); if (ph === 3) for (var j = 0; j < 10; j++) shoot(b.x, b.y - 10, j / 10 * PI * 2, 1.4, 10, 'bub'); }
        else { b.x = nx2; b.y = ny2; b.walking = true; if (play && !b.hitP && Math.hypot(Z.x - b.x, (Z.y - b.y) * 1.4) < 34) { b.hitP = true; hurt(22, b.x, b.y); } }
        break;
      case 'stun': if (b.t >= 80) { b.st = 'walk'; b.cd = 50; } break;
      case 'suckW': b.open = Math.min(1, b.open + 0.05); if (b.t >= 30) { b.st = 'suck'; b.t = 0; } break;
      case 'suck':
        b.open = 1;
        if (play) { var pk = 0.5 + (ph === 3 ? 0.15 : 0), pdx = b.x - Z.x, pdy = b.y - 20 - Z.y, pd = Math.hypot(pdx, pdy) || 1; if (Z.dashT <= 0 && pd > 30) { if (!blocked(Z.x + pdx / pd * pk, Z.y, false)) Z.x += pdx / pd * pk; if (!blocked(Z.x, Z.y + pdy / pd * pk, false)) Z.y += pdy / pd * pk; } }
        if (b.t % 4 === 0) Z.motes.push({ x: b.x + (rng() - 0.5) * 300, y: b.y + (rng() - 0.3) * 200, t: 0, tx: b.x, ty: b.y - 34 });
        if (b.t === 150) { ring(b.x, b.y - 10, 96, '#bfe4ff', 22); R.snd('explosion'); Z.shake = 8; if (play && d < 96) hurt(24, b.x, b.y); }
        if (b.t >= 170) { b.st = 'walk'; b.cd = 60; }
        break;
      case 'rainW': if (b.t >= 26) { b.st = 'rain'; b.t = 0; for (var q = 0; q < 6; q++) { var ra = q / 6 * PI * 2 + rng(), rd = q ? 26 + rng() * 40 : 0; Z.marks.push({ x: Z.x + Math.cos(ra) * rd, y: Z.y + Math.sin(ra) * rd, t: -q * 8, T: 58, r: 22, dmg: 16, sx: b.x, sy: b.y - 40 }); } R.snd('fire'); } break;
      case 'rain': if (b.t >= 70) { b.st = 'walk'; b.cd = 40; } break;
    }
    if (b.st !== 'suck' && b.st !== 'suckW') b.open = Math.max(ph >= 2 ? 0.35 : 0, b.open - 0.03);
  }
  function hitBoss(dmg, px, py, noFx) {
    var b = Z.boss; if (!b || b.dead || b.st === 'rise' || b.st === 'wait') return false;
    var core = b.open > 0.3 && Math.hypot(px - b.x, py - (b.y - 34)) < 18;
    var crit = !noFx && rng() < [0, 0.1, 0.18, 0.26][lv('crit')];
    if (crit) dmg *= 2; if (core) dmg *= 1.6; else dmg *= b.st === 'stun' ? 1.2 : 0.6;      // 甲羅はかたい（芯・気絶のとき以外は 6 割）
    dmg = Math.max(1, Math.round(dmg)); b.hp -= dmg; b.flash = 6;
    pop(px, py - 16, (core ? 'WEAK ' : '') + dmg + (crit ? '!' : ''), core ? '#7af3ff' : crit ? '#ffe04a' : '#ffffff', core || crit);
    if (!noFx) { R.snd(dmg >= 22 ? 'hit_heavy' : 'hit_red'); spark(px, py, 5, ['#ffffff', '#ffd36a'], 1.4); }
    if (!noFx && lv('dew')) { var c = ch(); c.sp = Math.min(c.maxsp, c.sp + [0, 1.2, 2.2, 2.6][lv('dew')]); }
    if (b.hp <= 0) { b.hp = 0; b.dead = true; b.deadT = 0; Z.shots = []; Z.marks = []; Z.en.forEach(function (e) { if (!e.dead) { e.dead = true; e.deadT = 0; } }); banner('月喰いを、たおした！', '#ffe04a', 150); }
    return true;
  }
  function bossHitTest(px, py, r) { var b = Z.boss; if (!b || b.dead) return false; return Math.hypot((px - b.x) / 1.45, py - (b.y - 16)) < 22 + r || Math.hypot(px - b.x, py - (b.y - 34)) < 14 + r; }

  // ================================================================ 主人公
  function hurt(dmg, sx, sy, noKb) {
    if (Z.inv > 0 || Z.state !== 'play' || R.Rogue.debug.god) return false;
    if (Z.shield > 0) { Z.shield--; Z.inv = 40; R.snd('guard'); ring(Z.x, Z.y - 10, 26, '#fff4c0', 18); pop(Z.x, Z.y - 40, 'GUARD', '#fff4c0', true); return false; }
    var p = G.pl, c = ch(), o = Z.run.ch[other(p.who)];
    c.hp = Math.max(0, c.hp - dmg); Z.run.hits++; Z.inv = 60; Z.hurtT = 14; Z.shake = 6; Z.flash = 0.25; Z.atk = 0; Z.dashT = 0; Z.spT = 0; R.snd('hurt');
    pop(Z.x, Z.y - 38, '-' + dmg, '#ff6a7a');
    if (!noKb) { var dx = Z.x - sx, dy = Z.y - sy, d = Math.hypot(dx, dy) || 1, i; for (i = 0; i < 8; i++) { if (!blocked(Z.x + dx / d, Z.y + dy / d, false)) { Z.x += dx / d; Z.y += dy / d; } } }
    if (c.hp < c.max * 0.3 && c.hp > 0) once('low', 'aoi', p.who === 'kurenai' ? '紅、無理しないで。回復薬は 1 キーだよ。' : '……体力が、あぶない。回復薬を使おう。', 130);
    if (c.hp <= 0) {
      c.down = true;
      if (!o.down && o.hp > 0) { var was = p.who; p.who = other(p.who); Z.inv = 110; Z.swT = 20; R.snd('switch'); say(p.who, was === 'kurenai' ? '紅……！　あとは、まかせてね。' : '蒼っ！？　ここからは、まかせて！', 110, true); }
      else if (Z.run.rise > 0) { Z.run.rise--; c.down = false; c.hp = Math.round(c.max * 0.5); Z.inv = 140; R.snd('levelup'); Z.flash = 0.5; ring(Z.x, Z.y - 10, 50, '#9dffb0', 26); banner('もう一度、立ち上がる！', '#9dffb0', 110); say('honoka', '（……ふたりとも、がんばって〜！）', 110, true); }
      else { Z.state = 'over'; Z.overT = 90; Z.overA = 0; R.bgm('gameover'); }
    }
    return true;
  }
  function tryHit(px, py, r, dmg, set) {      // (px, py) のまわり r の中の敵・装置・ボスを斬る
    var n = 0;
    Z.en.forEach(function (e, i) {
      if (e.dead || e.sp > 0 || set[i]) return;
      var ey = e.y - (e.fly ? 24 : e.ty === 'hvy' ? 14 : 8) + (e.hz ? -e.hz : 0);
      if (Math.hypot(e.x - px, ey - py) < r + e.r) { set[i] = 1; hitEnemy(e, dmg, e.x - Z.x, e.y - Z.y); n++; }
    });
    if (Z.dev && Z.dev.hp > 0 && !set.dev && Math.hypot(Z.dev.x - px, Z.dev.y - 18 - py) < r + 12) { set.dev = 1; hitDev(dmg); n++; }
    if (Z.boss && !set.boss && bossHitTest(px, py, r)) { set.boss = 1; hitBoss(dmg, px, py); n++; }
    return n;
  }
  function hitDev(dmg) {
    var D = Z.dev; D.hp -= dmg; D.flash = 6; R.snd('hit_heavy'); spark(D.x, D.y - 20, 6, ['#bfe4ff', '#ffffff'], 1.4); pop(D.x, D.y - 44, String(Math.round(dmg)), '#bfe4ff');
    if (D.hp <= 0) {
      D.hp = 0; Z.room.devBroken = true; R.snd('explosion'); Z.shake = 8; Z.flash = 0.35; spark(D.x, D.y - 20, 30, ['#bfe4ff', '#5ac8ff', '#ffffff'], 2.4); ring(D.x, D.y - 10, 60, '#bfe4ff', 24);
      dropAt(D.x, D.y - 10, 8); banner('吸光装置を、こわした！', '#bfe4ff', 110); say('kurenai', 'やった！　月の光が、あふれてくる！', 110, true);
    }
  }
  function dmgK() { return (1 + 0.08 * ((G.pl.lv || 1) - 1)) * (1 + 0.2 * lv('blade')) * (1 + 0.06 * up('atk')); }
  function updPlayer() {
    var p = G.pl, who = p.who, c = ch(), o = Z.run.ch[other(who)], S0 = ST[who], K = dmgK(), B = R.Rogue.debug.auto ? bot() : null;
    var inp = B || { mx: (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), my: (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0), atk: I.hit.attack, dash: I.hit.dash, sp: I.hit.special, sw: I.hit.switch, pot: I.hit.potion, cry: I.hit.crystal };
    var mx = inp.mx, my = inp.my, ml = Math.hypot(mx, my), spd, i;
    if (Z.inv > 0) Z.inv--; if (Z.hurtT > 0) Z.hurtT--; if (Z.comboT > 0) Z.comboT--; if (Z.atkQ > 0) Z.atkQ--; if (Z.swT > 0) Z.swT--;
    var dmax = 1 + Math.min(2, lv('step')), dcd = lv('step') >= 3 ? 26 : 40;
    if (Z.dashN < dmax) { if (++Z.dashCd >= dcd) { Z.dashCd = 0; Z.dashN++; } } else Z.dashCd = 0;
    c.sp = Math.min(c.maxsp, c.sp + 0.035);
    if (lv('bond') >= 2 && !o.down) o.hp = Math.min(o.max, o.hp + 0.02);
    if (ml > 0 && Z.spT <= 0 && Z.dashT <= 0) { Z.ax = mx / ml; Z.ay = my / ml; if (mx) Z.face = mx > 0 ? 1 : -1; }
    // 交代・薬・クリスタル
    if (inp.sw && Z.atk <= 0 && Z.spT <= 0) {
      if (o.down || o.hp <= 0) R.snd('deny');
      else {
        p.who = other(who); Z.swT = 20; R.snd('switch'); spark(Z.x, Z.y - 16, 10, [COL[p.who], '#ffffff'], 1.6);
        if (lv('bond')) { var bs = {}; tryHit(Z.x, Z.y - 8, 34, (lv('bond') >= 3 ? 34 : 22) * K, bs); ring(Z.x, Z.y - 8, 34, COL[p.who], 16); }
        return;
      }
    }
    if (inp.pot) {
      if (Z.run.pot <= 0 || (c.hp >= c.max && !o.down)) R.snd('deny');
      else { Z.run.pot--; R.snd('potion'); if (o.down) { o.down = false; o.hp = Math.round(o.max * 0.5); pop(Z.x, Z.y - 52, NM[other(who)] + ' が復帰！', '#9dffb0'); } c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.6)); pop(Z.x, Z.y - 40, '+HP', '#9dffb0'); spark(Z.x, Z.y - 16, 12, ['#9dffb0', '#ffffff'], 1.4); }
    }
    if (inp.cry) { if (Z.run.cry <= 0 || c.sp >= c.maxsp) R.snd('deny'); else { Z.run.cry--; c.sp = Math.min(c.maxsp, c.sp + 50); R.snd('pickup'); pop(Z.x, Z.y - 40, '+SP', '#7af3ff'); } }
    if (Z.hurtT > 6) return;
    // 特技
    var cost = spCost();
    if (inp.sp && Z.spT <= 0 && Z.atk <= 0 && Z.dashT <= 0) {
      if (c.sp < cost) R.snd('deny');
      else { c.sp -= cost; Z.spT = Z.spN = who === 'kurenai' ? 30 : 16; Z.spHit = {}; Z.inv = Math.max(Z.inv, Z.spN + 4); R.snd(who === 'kurenai' ? 'slash_red3' : 'slash_blue4'); if (who === 'kurenai') ring(Z.x, Z.y - 10, 40, COL.kurenai); if (lv('fall')) Z.fallQ = lv('fall') >= 3 ? 2 : 1; }
    }
    if (Z.spT > 0) {
      Z.spT--;
      if (who === 'kurenai') { if (Z.spT === 15) Z.spHit = {}; if (Z.spT % 5 === 0) tryHit(Z.x, Z.y - 8, 34, 30 * K, Z.spHit); }
      else { for (i = 0; i < 3; i++) { if (!blocked(Z.x + Z.ax * 2, Z.y, true)) Z.x += Z.ax * 2; if (!blocked(Z.x, Z.y + Z.ay * 2, true)) Z.y += Z.ay * 2; } tryHit(Z.x + Z.ax * 6, Z.y - 8 + Z.ay * 6, 16, 28 * K, Z.spHit); }
      if (Z.spT === 0) { landCheck(); if (Z.fallQ) moonfall(); }
      Z.moving = false; return;
    }
    // ダッシュ（深い水も越えられる）
    if (inp.dash && Z.dashN > 0 && Z.atk <= 0) { Z.dashN--; Z.dashT = 11; Z.dvx = Z.ax; Z.dvy = Z.ay; Z.inv = Math.max(Z.inv, 10); R.snd('dash'); }
    // 攻撃（3 連）
    if (inp.atk) Z.atkQ = 10;
    if (Z.atkQ > 0 && Z.atk <= 0 && Z.dashT <= 0) {
      Z.atkQ = 0; Z.atkN = Z.comboT > 0 ? (Z.atkN + 1) % 3 : 0; Z.atk = Z.atkLen = S0.len[Z.atkN]; Z.atkHit = {};
      R.snd(who === 'kurenai' ? 'slash_red' + (Z.atkN + 1) : 'slash_blue' + (Z.atkN + 2));
      if (Z.atkN === 2 && lv('crescent')) crescent();
    }
    if (Z.atk > 0) {
      var k = Z.atkLen - Z.atk; Z.atk--;
      if (k < 4) { if (!blocked(Z.x + Z.ax, Z.y, false)) Z.x += Z.ax; if (!blocked(Z.x, Z.y + Z.ay, false)) Z.y += Z.ay; }
      if (k >= 3 && k <= 8) tryHit(Z.x + Z.ax * 12, Z.y - 8 + Z.ay * 12, who === 'kurenai' ? 14 : 12, S0.dmg[Z.atkN] * K, Z.atkHit);
      if (Z.atk === 0) Z.comboT = 22;
    }
    // 歩く
    var tv = colAt(Z.x, Z.y);
    if (Z.dashT > 0) { Z.dashT--; mx = Z.dvx; my = Z.dvy; ml = 1; spd = S0.dash; if (Z.dashT === 0) dashEnd(); }
    else spd = S0.spd * (1 + 0.08 * lv('tide')) * (Z.atk > 0 ? 0.25 : 1) * (tv === 3 && !lv('tide') ? 0.72 : 1);
    Z.moving = ml > 0 && (Z.atk <= 0 || Z.dashT > 0);
    if (ml > 0) {
      var vx = mx / ml * spd, vy = my / ml * spd, n = Math.ceil(spd / 1.5), dsh = Z.dashT > 0;
      for (i = 0; i < n; i++) {
        if (!blocked(Z.x + vx / n, Z.y, dsh)) Z.x += vx / n; else if (!vy && !dsh) nudge(0, vx);
        if (!blocked(Z.x, Z.y + vy / n, dsh)) Z.y += vy / n; else if (!vx && !dsh) nudge(1, vy);
      }
      Z.walkA++;
      if (tv === 3 && Z.walkA % 14 === 0) spark(Z.x, Z.y, 3, ['#bfeaff', '#ffffff'], 0.8);
    }
    if (Z.dashT <= 0 && colAt(Z.x, Z.y) !== 2) Z.land = { x: Z.x, y: Z.y };
  }
  function dashEnd() {
    if (lv('wave')) { var L = lv('wave'), r = [0, 32, 42, 46][L], s = {}; tryHit(Z.x, Z.y - 6, r, [0, 10, 16, 24][L] * dmgK(), s); ring(Z.x, Z.y, r, '#5ac8ff', 18); R.snd('wave'); }
    landCheck();
  }
  function landCheck() {      // 水の上で止まったら、岸へもどされる
    if (colAt(Z.x, Z.y) !== 2 && !blocked(Z.x, Z.y, false)) return;
    splash(Z.x, Z.y); Z.x = Z.land.x; Z.y = Z.land.y; Z.fallT = 20;
    var c = ch(); if (Z.state === 'play' && !R.Rogue.debug.god) { c.hp = Math.max(1, c.hp - 4); pop(Z.x, Z.y - 38, '-4', '#ff6a7a'); }
    Z.inv = Math.max(Z.inv, 40); once('fall', 'aoi', '深い水の上では、止まれないね……。ダッシュで一気に渡ろう。', 130);
  }
  function crescent() {
    var L = lv('crescent'), n = L >= 3 ? 3 : 1, i, a0 = Math.atan2(Z.ay, Z.ax);
    for (i = 0; i < n; i++) { var a = a0 + (i - (n - 1) / 2) * 0.35; Z.blades.push({ x: Z.x + Z.ax * 10, y: Z.y - 10 + Z.ay * 10, vx: Math.cos(a) * 3.2, vy: Math.sin(a) * 3.2, t: 0, r: L >= 2 ? 12 : 9, dmg: (L >= 2 ? 22 : 15) * dmgK(), hit: {}, c: COL[G.pl.who] }); }
  }
  function moonfall() {
    var L = lv('fall'), s = {}, dmg = [0, 30, 45, 45][L] * dmgK();
    tryHit(Z.x, Z.y - 8, 56, dmg, s); ring(Z.x, Z.y - 8, 56, '#e8e0ff', 24); Z.flash = Math.max(Z.flash, 0.15); R.snd('special_blue');
    for (var i = 0; i < 10; i++) Z.fx.push({ x: Z.x + (rng() - 0.5) * 100, y: Z.y - 80 - rng() * 40, vx: 0, vy: 3, t: 24, c: '#e8e0ff' });
    Z.fallQ--; if (Z.fallQ > 0) Z.fallW = 30;
  }
  function nudge(axis, v) {
    var s = v > 0 ? 1 : -1, k;
    for (k = 1; k <= 5; k++) {
      if (axis === 0) { if (!blocked(Z.x + s, Z.y - k, false)) { Z.y -= 0.6; return; } if (!blocked(Z.x + s, Z.y + k, false)) { Z.y += 0.6; return; } }
      else { if (!blocked(Z.x - k, Z.y + s, false)) { Z.x -= 0.6; return; } if (!blocked(Z.x + k, Z.y + s, false)) { Z.x += 0.6; return; } }
    }
  }

  // ================================================================ 選ぶ画面（月の加護・ほのかの強化・祠）
  function blessOpts(n) {
    var cand = BL.filter(function (b) { return lv(b.id) < 3; });
    var L = [], i, j, w2 = cand.map(function (b) { return lv(b.id) ? 1.6 : 1; });
    for (i = 0; i < n && cand.length; i++) { var s = 0; for (j = 0; j < w2.length; j++) s += w2[j]; var r = rng() * s; for (j = 0; j < cand.length; j++) { r -= w2[j]; if (r < 0) break; } j = Math.min(j, cand.length - 1); L.push(cand[j].id); cand.splice(j, 1); w2.splice(j, 1); }
    return L;
  }
  function openBless(title) {
    var o = blessOpts(3);
    if (!o.length) { dropAt(Z.x, Z.y - 20, 5); afterBless(); return; }
    Z.menu = { kind: 'bless', opts: o, sel: 0, t: 0, title: title || '月の加護' }; R.snd('seal');
  }
  function takeBless(id) {
    var L = lv(id) + 1, b = BLI[id]; Z.run.bl[id] = L; Z.run.blN++;
    if (id === 'vessel') ['kurenai', 'aoi'].forEach(function (k) { var c = Z.run.ch[k]; c.max += 12; if (!c.down) c.hp += 12; });
    if (id === 'guard') Z.shield++;
    R.snd('levelup'); spark(Z.x, Z.y - 16, 18, [b.c, '#ffffff'], 1.8); ring(Z.x, Z.y - 10, 30, b.c, 22);
    pop(Z.x, Z.y - 50, b.nm + (L > 1 ? ' Lv' + L : ''), b.c, true);
    once('bless', 'aoi', '月の光が、武器に宿った……。部屋をぬけるたびに、ひとつ選べるみたい。', 150);
  }
  function updMenu() {
    var M = Z.menu, B = R.Rogue.debug.auto ? bot() : null; M.t++;
    var L = I.hit.left || I.hit.up, Rr = I.hit.right || I.hit.down, ok = I.hit.attack || I.hit.ok, back = I.hit.special || I.hit.pause;
    if (B) { L = Rr = ok = back = false; if (M.t >= 16 && M.t % 8 === 0 && !(M.kind === 'shop' && M.t > 16)) { M.sel = 0; ok = true; } if (M.kind === 'shop' && M.t >= 40) back = true; }
    if (M.t < 12) return;
    if (M.kind === 'bless') {
      if (L) { M.sel = (M.sel + M.opts.length - 1) % M.opts.length; R.snd('select'); }
      if (Rr) { M.sel = (M.sel + 1) % M.opts.length; R.snd('select'); }
      if (I.hit.switch && !B) { if (Z.run.rer > 0) { Z.run.rer--; M.opts = blessOpts(3); M.sel = 0; R.snd('shutter'); } else R.snd('deny'); }
      if (ok) { var id = M.opts[M.sel]; Z.menu = null; takeBless(id); afterBless(); }
    } else if (M.kind === 'shrine') {
      if (L || Rr) { M.sel = 1 - M.sel; R.snd('select'); }
      if (ok) {
        Z.menu = null; Z.room.used = true; Z.shr.used = true; R.snd('seal');
        if (M.sel === 0 || !M.can) { ['kurenai', 'aoi'].forEach(function (k) { var c = Z.run.ch[k]; if (c.down) { c.down = false; c.hp = 0; } c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.4)); }); pop(Z.x, Z.y - 44, '体力が回復した', '#9dffb0', true); spark(Z.x, Z.y - 16, 16, ['#9dffb0', '#ffffff'], 1.6); }
        else { var cand = BL.filter(function (b) { return lv(b.id) > 0 && lv(b.id) < 3; }); var b2 = cand[ri(0, cand.length - 1)]; takeBless(b2.id); }
      }
    } else if (M.kind === 'shop') {
      if (I.hit.up && !B) { M.sel = (M.sel + UP.length) % (UP.length + 1); R.snd('select'); }
      if (I.hit.down && !B) { M.sel = (M.sel + 1) % (UP.length + 1); R.snd('select'); }
      if (ok) {
        if (M.sel === UP.length) { Z.menu = null; R.snd('select'); return; }
        var u = UP[M.sel], m = loadMeta(), l2 = up(u.id);
        if (l2 >= u.max || m.drops < u.cost[l2]) { R.snd('deny'); M.msg = l2 >= u.max ? 'これ以上は、強くできません' : 'しずくが足りません'; M.msgT = 90; }
        else { m.drops -= u.cost[l2]; m.up[u.id] = l2 + 1; saveMeta(); R.snd('levelup'); M.msg = u.nm + ' ― 強くなった！'; M.msgT = 90; M.flash = 20; }
      }
      if (back) { Z.menu = null; R.snd('select'); }
      if (M.msgT > 0) M.msgT--; if (M.flash > 0) M.flash--;
    }
  }
  function unlock() { if (!Z.locked || Z.where !== 'room') return; Z.locked = false; setCol(); R.snd('shutter'); }
  function afterBless() { unlock(); if (Z.room && Z.room.type === 'gate' && Z.room.cleared && !Z.gate) openGate(); }      // 加護を選んでから、戸口の根の柵がほどける
  function openGate() { var w = Z.map.w, h = Z.map.h; Z.gate = { x: Math.round(w / 2) * T, y: Math.round((h + 1) / 2 * T) - 4, t: 0 }; R.snd('checkpoint'); banner('月の水門が、開いた', '#bfe4ff', 120); say('aoi', '水門が開いた……。奥の区画へ、行けるね。', 120, true); }

  // ================================================================ 部屋のできごと
  function roomClear() {
    var room = Z.room; room.cleared = true; Z.run.rooms++; Z.clearT = 1;
    R.snd('seal'); banner('CLEAR', '#9dffb0', 48);
    var bonus = [2, 3, 4][Z.run.zone] + (room.type === 'gate' ? 5 : 0); dropAt(Z.lastX || Z.x, (Z.lastY || Z.y) - 6, bonus);
    if (lv('heal')) ['kurenai', 'aoi'].forEach(function (k) { var c = Z.run.ch[k]; if (!c.down) c.hp = Math.min(c.max, c.hp + Math.round(c.max * [0, 0.06, 0.1, 0.14][lv('heal')])); });
  }
  function updRoom() {
    // 敵の波
    if (Z.waves && !Z.room.cleared) {
      var live = alive(), al = live.length;
      if (Z.spawnT > 0) { if (--Z.spawnT === 0) spawnWave(Z.waves[Z.wave]); }
      else if ((al === 0 || (al <= 1 && live[0].ty !== 'hvy')) && Z.wave + 1 < Z.waves.length) { Z.wave++; Z.spawnT = al ? 40 : 24; }
      else if (al === 0 && Z.wave + 1 >= Z.waves.length && Z.spawnT <= 0) roomClear();
      if (live.length) { Z.lastX = live[0].x; Z.lastY = live[0].y; }
    }
    if (Z.clearT > 0 && ++Z.clearT === 60 && Z.room.type !== 'hub') { Z.drops.forEach(function (d) { d.mag = true; }); openBless(); }
    // 装置（動いているあいだ、敵が少しずつ回復する）
    if (Z.dev && Z.dev.hp > 0) { Z.dev.t++; if (Z.dev.flash > 0) Z.dev.flash--; if (Z.dev.t % 30 === 0) Z.en.forEach(function (e) { if (!e.dead && e.sp <= 0 && e.hp < e.max) { e.hp = Math.min(e.max, e.hp + 2); } }); if (Z.dev.t % 6 === 0) Z.motes.push({ x: Z.dev.x + (rng() - 0.5) * 220, y: Z.dev.y + (rng() - 0.5) * 140, t: 0, tx: Z.dev.x, ty: Z.dev.y - 24 }); }
    // 祠・宝箱・水門
    if (Z.shr && !Z.shr.used && !Z.menu && Math.hypot(Z.x - Z.shr.x, Z.y - Z.shr.y - 10) < 18) {
      var can = BL.some(function (b) { return lv(b.id) > 0 && lv(b.id) < 3; });
      Z.menu = { kind: 'shrine', sel: 0, t: 0, can: can }; R.snd('seal');
    }
    if (Z.chest && !Z.chest.open && Math.hypot(Z.x - Z.chest.x, Z.y - Z.chest.y) < 14) {
      Z.chest.open = true; Z.room.opened = true; R.snd('pickup'); spark(Z.chest.x, Z.chest.y - 6, 14, ['#bfe4ff', '#ffffff'], 1.6);
      var r = rng();
      if (r < 0.34) { Z.run.pot = Math.min(5, Z.run.pot + 1); pop(Z.chest.x, Z.chest.y - 24, '回復薬 +1', '#9dffb0', true); dropAt(Z.chest.x, Z.chest.y - 6, 3); }
      else if (r < 0.62) { Z.run.cry += 2; pop(Z.chest.x, Z.chest.y - 24, 'クリスタル +2', '#7af3ff', true); dropAt(Z.chest.x, Z.chest.y - 6, 6); }
      else { pop(Z.chest.x, Z.chest.y - 24, '月の加護！', '#ffe08a', true); dropAt(Z.chest.x, Z.chest.y - 6, 2); openBless('宝箱の加護'); }
    }
    if (Z.gate) { Z.gate.t++; if (Z.gate.t > 30 && Math.hypot(Z.x - Z.gate.x, Z.y - Z.gate.y) < 14 && !Z.trans) { Z.trans = { t: 0, kind: 'zone' }; R.snd('mirror'); } }
    // 戸口
    if (!Z.locked && !Z.trans && Z.where === 'room') {
      var w = Z.mw, h = Z.mh, D = Z.room.doors, dir = null;
      if (D.n && Z.y < 2 * T - 2) dir = 'n'; else if (D.s && Z.y > (h - 1) * T + 4) dir = 's'; else if (D.w && Z.x < T - 2) dir = 'w'; else if (D.e && Z.x > (w - 1) * T + 2) dir = 'e';
      if (dir) { Z.trans = { t: 0, kind: 'door', dir: dir }; R.snd('dash'); }
    }
  }
  function doTrans() {
    var tr = Z.trans; tr.t++;
    Z.fade = tr.t <= 14 ? tr.t / 14 : Math.max(0, 1 - (tr.t - 14) / 14);
    if (tr.t === 14) {
      if (tr.kind === 'door') {
        var mz = Z.run.mz[Z.run.zone], r0 = Z.room, v = { n: [0, -1, 's'], s: [0, 1, 'n'], w: [-1, 0, 'e'], e: [1, 0, 'w'] }[tr.dir], nr = mz.cells[mz.key(r0.gx + v[0], r0.gy + v[1])];
        if (nr) enterRoom(nr, v[2]);
      } else if (tr.kind === 'zone') { if (Z.run.zone < 2) enterZone(Z.run.zone + 1); else enterBoss(); }
      else if (tr.kind === 'run') { startRun(); }
      Z.shots = []; Z.fx = []; Z.pops = []; Z.rings = []; Z.motes = [];
    }
    if (tr.t >= 28) Z.trans = null;
  }
  function updWorld() {
    var i;
    // 月のしずく
    Z.drops = Z.drops.filter(function (d) {
      d.t++;
      if (d.mag || Math.hypot(Z.x - d.x, Z.y - 8 - d.y) < 26) { var dx = Z.x - d.x, dy = Z.y - 10 - d.y, dd = Math.hypot(dx, dy) || 1, sp = Math.min(5, 1.5 + d.t * 0.05); d.x += dx / dd * sp; d.y += dy / dd * sp; if (dd < 8) { gainDrop(); return false; } return true; }
      if (d.t < 30) { var nx = d.x + d.vx, ny = d.y + d.vy; if (colAt(nx, ny) !== 1) { d.x = nx; d.y = ny; } d.vx *= 0.92; d.vy = d.vy * 0.92; }
      return true;
    });
    // 敵の弾
    Z.shots = Z.shots.filter(function (s) {
      s.x += s.vx; s.y += s.vy; s.t++;
      if (s.k === 'bub') { s.vx *= 0.995; s.vy *= 0.995; }
      if (s.t > (s.k === 'bub' ? 260 : 170) || colAt(s.x, s.y + 8) === 1) { spark(s.x, s.y, 3, ['#ffffff', '#ff8aa0'], 0.8); return false; }
      if (Math.hypot(s.x - Z.x, s.y - (Z.y - 10)) < s.r + 5 && Z.state === 'play') { if (hurt(s.dmg, s.x, s.y + 10)) return false; if (Z.inv > 0 && Z.dashT > 0) return true; return Z.shield > 0 || Z.inv <= 0; }
      return true;
    });
    // 水砲台の落ちる弾・ボスの雨
    Z.marks = Z.marks.filter(function (m) {
      m.t++;
      if (m.t === m.T) { spark(m.x, m.y - 2, 14, ['#bfeaff', '#ffffff', '#ff8a3a'], 1.8); ring(m.x, m.y, m.r, '#ff8a3a', 14); R.snd('explosion'); Z.shake = Math.max(Z.shake, 3); if (Z.state === 'play' && Math.hypot(Z.x - m.x, (Z.y - m.y) * 1.2) < m.r) hurt(m.dmg, m.x, m.y); }
      return m.t < m.T + 4;
    });
    // 三日月の刃
    Z.blades = Z.blades.filter(function (b) {
      b.x += b.vx; b.y += b.vy; b.t++;
      Z.en.forEach(function (e, n) { if (!e.dead && e.sp <= 0 && !b.hit[n] && Math.hypot(e.x - b.x, e.y - (e.fly ? 24 : 8) - b.y) < b.r + e.r) { b.hit[n] = 1; hitEnemy(e, b.dmg, b.vx, b.vy); } });
      if (Z.dev && Z.dev.hp > 0 && !b.hit.dev && Math.hypot(Z.dev.x - b.x, Z.dev.y - 18 - b.y) < b.r + 10) { b.hit.dev = 1; hitDev(b.dmg); }
      if (Z.boss && !b.hit.boss && bossHitTest(b.x, b.y, b.r)) { b.hit.boss = 1; hitBoss(b.dmg, b.x, b.y); }
      return b.t < 44 && colAt(b.x, b.y + 8) !== 1;
    });
    Z.bolts = Z.bolts.filter(function (b) { return --b.t > 0; });
    Z.motes = Z.motes.filter(function (m) { m.t++; var dx = m.tx - m.x, dy = m.ty - m.y, dd = Math.hypot(dx, dy) || 1; m.x += dx / dd * 2.2; m.y += dy / dd * 2.2; return dd > 4 && m.t < 160; });
    if (Z.fallW > 0 && --Z.fallW === 0 && Z.fallQ > 0) moonfall();
    // 敵どうしが重ならないように
    var E = Z.en, a, b, j, dd;
    for (i = 0; i < E.length; i++) { a = E[i]; if (a.dead || a.sp > 0) continue; for (j = i + 1; j < E.length; j++) { b = E[j]; if (b.dead || b.sp > 0 || a.fly !== b.fly) continue; dd = Math.hypot(a.x - b.x, a.y - b.y); var mn = (a.r + b.r) * 0.8; if (dd < mn && dd > 0.01) { var ux = (a.x - b.x) / dd * 0.5, uy = (a.y - b.y) / dd * 0.5; if (!eBlocked(a, a.x + ux, a.y + uy)) { a.x += ux; a.y += uy; } if (!eBlocked(b, b.x - ux, b.y - uy)) { b.x -= ux; b.y -= uy; } } } }
    Z.en = Z.en.filter(function (e) { return !(e.dead && e.deadT > 40); });
  }
  function gainDrop() {
    var n = 1 + (rng() < 0.25 * up('luck') ? 1 : 0), m = loadMeta();
    Z.run.drops += n; m.drops += n; saveMeta(); R.snd('pickup');
    once('drop', 'kurenai', 'これが月のしずく？　ほのかに、持って帰らなきゃ！', 120);
  }
  function goal() {
    Z.state = 'goal'; Z.goalT = 0; Z.shots = []; Z.marks = []; R.snd('finish');
    var m = loadMeta(); m.best = Math.max(m.best, 4); saveMeta();
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }

  // ================================================================ 1 コマ
  function step() {
    Z.t++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null; if (Z.speechCd > 0) Z.speechCd--;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    if (Z.shake > 0) Z.shake *= 0.85; if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03);
    if (Z.fallT > 0) Z.fallT--;
    updFx();
    if (Z.trans) { doTrans(); cam(); return; }
    if (Z.menu) { updMenu(); cam(); return; }
    if (Z.state === 'play') {
      Z.run && (Z.run.time++);
      updPlayer();
      if (Z.where === 'hub') updHub(); else { flowUpd(); Z.en.forEach(updEnemy); updBoss(); updWorld(); updRoom(); }
    } else if (Z.state === 'over') {
      Z.overA++; if (--Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; ATT++; }
    } else if (Z.state === 'goal') {
      Z.goalT++; updBoss();
      if (Z.goalT === 90) { if (hasTalk('mangrove_end')) R.beginTalk('mangrove_end', { mid: true, onEnd: clear }); else clear(); }
    }
    cam();
  }
  function updHub() {
    Z.hubT++;
    var hn = Z.hon, d = Math.hypot(Z.x - hn.x, Z.y - hn.y); hn.t++;
    hn.face = Z.x >= hn.x ? 1 : -1; hn.near = d < 30;
    if (hn.near && (I.hit.attack || I.hit.ok || (R.Rogue.debug.auto && R.Rogue.debug.shop && !Z.menu && !Z.shopDone))) {
      Z.shopDone = true; Z.menu = { kind: 'shop', sel: 0, t: 0 }; R.snd('select');
      var m = loadMeta(); if (!m.shopSeen) { m.shopSeen = true; saveMeta(); say('honoka', 'しずくを使うと、ふたりを少し強くできます。おばあちゃん直伝の……おまじないです！', 200, true); }
    }
    if (!Z.trans && Z.y < 2 * T - 2) { Z.trans = { t: 0, kind: 'run' }; R.snd('mirror'); }
    if (Z.hubT === 40 && Z.attempt === 1 && !Z.tut.hub) { Z.tut.hub = 1; say('honoka', 'しずくは、わたしが預かりますね。奥へは、上の水路からです！', 170, true); }
  }
  function cam() {
    var mw = Z.mw * T, mh = Z.mh * T, tx = clamp(Z.x - W / 2 + Z.ax * 16, 0, Math.max(0, mw - W)), ty = clamp(Z.y - 12 - H / 2 + Z.ay * 14, 0, Math.max(0, mh - H));
    if (Z.where === 'boss' && Z.boss && !Z.boss.dead) { tx = clamp((Z.x * 2 + Z.boss.x) / 3 - W / 2, 0, mw - W); ty = clamp((Z.y * 2 + Z.boss.y) / 3 - 10 - H / 2, 0, mh - H); }
    Z.camX += (tx - Z.camX) * (Z.trans ? 1 : 0.12); Z.camY += (ty - Z.camY) * (Z.trans ? 1 : 0.12);
  }
  function updFx() {
    Z.fx = Z.fx.filter(function (f) { f.x += f.vx; f.y += f.vy; f.vx *= 0.92; f.vy *= 0.92; return --f.t > 0; });
    Z.pops = Z.pops.filter(function (q) { q.y -= 0.35; return --q.t > 0; });
    Z.rings = Z.rings.filter(function (q) { return ++q.t < q.n; });
  }

  // ================================================================ 自動操作（確認用。R.Rogue.debug.auto = true）
  var BOT = { f: null, at: -1, ft: 0, tap: 0 };
  function bot() {
    var o = { mx: 0, my: 0, atk: false, dash: false, sp: false, sw: false, pot: false, cry: false };
    if (Z.menu) { o.menuSel = 0; return o; }
    var tgt = null, wantAtk = false, c = ch(), oc = Z.run ? Z.run.ch[other(G.pl.who)] : null;
    BOT.tap++;
    if (Z.where === 'hub') { tgt = R.Rogue.debug.shop && !Z.shopDone && Z.hon ? [Z.hon.x + 14, Z.hon.y + 4] : [15 * T, 0]; }
    else {
      var live = Z.en.filter(function (e) { return !e.dead && e.sp <= 0; }), best = null, bd = 1e9;
      live.forEach(function (e) { var dd = Math.hypot(e.x - Z.x, e.y - Z.y) + (e.fly && colAt(e.x, e.y) === 2 ? 120 : 0) + (e.ty === 'abs' ? -60 : 0); if (dd < bd) { bd = dd; best = e; } });
      if (Z.boss && !Z.boss.dead && Z.boss.st !== 'rise' && Z.boss.st !== 'wait') { best = null; var b = Z.boss, side = b.open > 0.3 ? -34 : -10; tgt = [b.x + (Z.x < b.x ? -18 : 18), b.y + 8]; wantAtk = Math.hypot(Z.x - b.x, Z.y - (b.y + 4)) < 46 || Math.hypot(Z.x - b.x, Z.y - (b.y + side)) < 30; if (b.st === 'suck' && b.t > 120) { tgt = [b.x + (Z.x < b.x ? -140 : 140), b.y + 120]; wantAtk = false; o.dash = BOT.tap % 20 === 0; } }
      else if (Z.dev && Z.dev.hp > 0 && (!best || bd > 60)) { tgt = [Z.dev.x, Z.dev.y + 12]; wantAtk = Math.hypot(Z.x - Z.dev.x, Z.y - Z.dev.y) < 26; }
      if (best) { var ey = best.fly ? best.y - 14 : best.y; tgt = [best.x - (best.x > Z.x ? 12 : -12), ey]; wantAtk = best.fly ? Math.hypot(best.x - Z.x, (best.y - 24) - (Z.y - 8)) < 24 : Math.hypot(best.x - Z.x, ey - Z.y) < 26; if (best.ty === 'mine' && best.st === 'arm') { tgt = [Z.x + (Z.x - best.x) * 3, Z.y + (Z.y - best.y) * 3]; wantAtk = false; } }      // 飛ぶ敵は、体（足もとの 24 上）が斬撃の高さに来る所で斬る
      if (!tgt && !Z.waves || (!tgt && Z.room && Z.room.cleared) || (!tgt && Z.where === 'room' && !alive().length && Z.spawnT <= 0)) {
        if (Z.drops.length) tgt = [Z.drops[0].x, Z.drops[0].y + 8];
        else if (Z.shr && !Z.shr.used) tgt = [Z.shr.x, Z.shr.y + 12];
        else if (Z.chest && !Z.chest.open) tgt = [Z.chest.x, Z.chest.y];
        else if (Z.gate && Z.gate.t > 30) tgt = [Z.gate.x, Z.gate.y];
        else if (Z.room && (Z.room.cleared || !Z.locked)) tgt = doorTarget();
      }
    }
    // 動けずにいたら、少しのあいだ でたらめに歩く（確認用の自動操作がはまらないように）
    if (tgt && !wantAtk && Math.hypot(Z.x - (BOT.px || 0), Z.y - (BOT.py || 0)) < 1.5) BOT.still = (BOT.still || 0) + 1; else BOT.still = 0;
    BOT.px = Z.x; BOT.py = Z.y;
    if (BOT.wander > 0) { BOT.wander--; o.mx = BOT.wx; o.my = BOT.wy; o.atk = BOT.tap % 6 === 0; return o; }
    var wh = wantAtk ? (best ? best.hp : Z.boss && !Z.boss.dead ? Z.boss.hp : Z.dev ? Z.dev.hp : -1) : -2;      // 斬っても減らないまま（届いていない）なら、歩きなおす
    if (wantAtk && wh === BOT.wh) BOT.miss = (BOT.miss || 0) + 1; else BOT.miss = 0; BOT.wh = wh;
    if (BOT.miss > 240) { BOT.miss = 0; BOT.still = 81; }
    if (BOT.still > 80) { BOT.still = 0; BOT.wander = 30; BOT.wx = rng() < 0.5 ? -1 : 1; BOT.wy = rng() < 0.5 ? -1 : 1; }
    if (tgt) {
      var tt = Math.floor(clamp(tgt[1], 0, Z.mh * T - 1) / T) * Z.mw + Math.floor(clamp(tgt[0], 0, Z.mw * T - 1) / T);
      if (Z.col[tt] === 1 || Z.col[tt] === 2) tt = nearWalk(tt);
      if (!BOT.f || BOT.f.length !== Z.mw * Z.mh) BOT.f = new Int16Array(Z.mw * Z.mh);
      if (tt !== BOT.at || ++BOT.ft > 20) { BOT.at = tt; BOT.ft = 0; field(BOT.f, tt); }
      var dx = tgt[0] - Z.x, dy = tgt[1] - Z.y, here = tileOf(Z.x, Z.y);
      if (Math.hypot(dx, dy) > 6) {
        if (clearLine(Z.x, Z.y, tgt[0], tgt[1], false) && Math.hypot(dx, dy) < 60) { o.mx = Math.abs(dx) > 3 ? Math.sign(dx) : 0; o.my = Math.abs(dy) > 3 ? Math.sign(dy) : 0; }
        else {
          var bd2 = BOT.f[here], bj = -1, k;
          for (k = 0; k < 8; k++) { var nx = (here % Z.mw) + DX8[k], ny = ((here / Z.mw) | 0) + DY8[k]; if (nx < 0 || ny < 0 || nx >= Z.mw || ny >= Z.mh) continue; var j = ny * Z.mw + nx; if (BOT.f[j] >= 0 && (bd2 < 0 || BOT.f[j] < bd2)) { bd2 = BOT.f[j]; bj = j; } }
          if (bj >= 0) { var gx = (bj % Z.mw) * T + 8 - Z.x, gy = ((bj / Z.mw) | 0) * T + 10 - Z.y; o.mx = Math.abs(gx) > 2 ? Math.sign(gx) : 0; o.my = Math.abs(gy) > 2 ? Math.sign(gy) : 0; }
          else { o.mx = Math.sign(dx); o.my = Math.sign(dy); }
        }
      }
      if (wantAtk) {      // 敵のほうを向いて斬る
        var aim = Z.boss && !Z.boss.dead ? [Z.boss.x, Z.boss.y - 14] : best ? [best.x, best.y - (best.fly ? 24 : 8)] : Z.dev && Z.dev.hp > 0 ? [Z.dev.x, Z.dev.y - 18] : tgt;
        var adx = aim[0] - Z.x, ady = aim[1] - (Z.y - 8); o.mx = Math.abs(adx) > 5 ? Math.sign(adx) : 0; o.my = Math.abs(ady) > 5 ? Math.sign(ady) : 0; if (!o.mx && !o.my) o.mx = Z.face;
        o.atk = BOT.tap % 5 === 0;
      }
    }
    // 弾をよける・薬・特技
    var near = Z.shots.some(function (s) { return Math.hypot(s.x - Z.x, s.y - Z.y + 10) < 26 && (s.vx * (Z.x - s.x) + s.vy * (Z.y - s.y)) > 0; }) || Z.marks.some(function (m) { return m.t > m.T - 24 && Math.hypot(Z.x - m.x, Z.y - m.y) < m.r + 4; });
    if (near && Z.dashN > 0 && BOT.tap % 3 === 0) { o.dash = true; if (!o.mx && !o.my) o.mx = 1; }
    if (c.hp < c.max * 0.35 && Z.run && Z.run.pot > 0) o.pot = BOT.tap % 30 === 0;
    if (oc && oc.down && Z.run && Z.run.pot > 0) o.pot = BOT.tap % 30 === 0;
    if (c.sp >= spCost() + 10 && wantAtk) o.sp = BOT.tap % 40 === 0;
    return o;
  }
  function nearWalk(ti) { var MW = Z.mw, x = ti % MW, y = (ti / MW) | 0, r, dx, dy, j; for (r = 1; r < 10; r++) for (dy = -r; dy <= r; dy++) for (dx = -r; dx <= r; dx++) { if (x + dx < 0 || y + dy < 0 || x + dx >= MW || y + dy >= Z.mh) continue; j = (y + dy) * MW + x + dx; if (Z.col[j] === 0 || Z.col[j] === 3) return j; } return ti; }
  function doorTarget() {      // まだ行っていない部屋へ（なければ門）。迷路のます目を幅優先でさがす
    var mz = Z.run.mz[Z.run.zone], st = Z.room, dirs = [[0, -1, 'n'], [0, 1, 's'], [-1, 0, 'w'], [1, 0, 'e']];
    function bfs(ok) {
      var Q = [[st, null]], seen = {}; seen[st.id] = 1;
      while (Q.length) { var q = Q.shift(), r = q[0]; if (r !== st && ok(r)) return q[1]; dirs.forEach(function (v) { var o = mz.cells[mz.key(r.gx + v[0], r.gy + v[1])]; if (o && r.doors[v[2]] && !seen[o.id]) { seen[o.id] = 1; Q.push([o, q[1] || v[2]]); } }); }
      return null;
    }
    var fd = BOT.rush ? bfs(function (r) { return r.type === 'gate'; }) : (bfs(function (r) { return !r.visited && r.type !== 'gate'; }) || bfs(function (r) { return r.type === 'gate'; }));
    var w = Z.mw, h = Z.mh, cx = w / 2 * T;
    if (fd === 'n') return [cx, 0]; if (fd === 's') return [cx, h * T]; if (fd === 'w') return [0, (h + 1) / 2 * T + 4]; if (fd === 'e') return [w * T, (h + 1) / 2 * T + 4];
    return [Z.x, Z.y];
  }

  // ================================================================ 絵
  function white(c) { return c._w || (c._w = R.tint(c, '#ffffff')); }
  function spr(g, c, x, y, face, ox, oy) { x = Math.round(x); y = Math.round(y); if (face < 0) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(c, -ox, -oy); g.restore(); } else g.drawImage(c, x - ox, y - oy); }
  function shadow(g, x, y, rx) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), rx, rx * 0.35, 0, 0, PI * 2); g.fill(); }
  function drawGround(g) {
    var cx = Math.round(Z.cx), cy = Math.round(Z.cy), t = Z.t + Z.idleT, A = Z.art, i, k;
    g.fillStyle = '#05080a'; g.fillRect(0, 0, W, H);
    g.drawImage(A.lo, -cx, -cy);
    // 水のきらめき・夜光虫
    var wl = A.waters, mw = Z.mw;
    for (i = (t >> 3) % 3; i < wl.length; i += 3) {
      var ti = wl[i], x = (ti % mw) * T - cx, y = ((ti / mw) | 0) * T - cy; if (x < -16 || x > W || y < -16 || y > H) continue;
      k = hash(ti * 57); var ph = (t * 0.015 + k * 7) % 1;
      if (ph < 0.35) { g.fillStyle = ph < 0.15 ? 'rgba(220,240,255,0.5)' : 'rgba(150,210,255,0.35)'; g.fillRect(x + ((k * 97 + t * 0.1) % 14 | 0), y + (k * 13 | 0) + 2, 4, 1); }
      if (k < 0.18 && ((t >> 4) + ti) % 5 === 0) { g.fillStyle = 'rgba(120,255,230,0.8)'; g.fillRect(x + (k * 80 % 14 | 0), y + (k * 160 % 14 | 0), 1, 1); }
    }
    // 戸口（閉じているあいだは光る根の柵、開いていれば行き先の印）
    drawDoors(g, cx, cy, t);
    // 水門・祠・宝箱・装置の足もと
    if (Z.gate) { var gt = Z.gate, gx = gt.x - cx, gy = gt.y - cy, op = Math.min(1, gt.t / 30); for (k = 0; k < 4; k++) { g.strokeStyle = 'rgba(191,228,255,' + (0.7 - k * 0.15) * op + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(gx, gy, (14 - k * 3) * op, (6 - k) * op, 0, t * 0.05 + k, t * 0.05 + k + 4.4); g.stroke(); } g.fillStyle = 'rgba(191,228,255,' + 0.25 * op + ')'; g.beginPath(); g.ellipse(gx, gy, 16 * op, 7 * op, 0, 0, PI * 2); g.fill(); }
    Z.marks.forEach(function (m) { if (m.t < 0) return; var u = Math.min(1, m.t / m.T); g.strokeStyle = 'rgba(255,90,70,' + (0.4 + 0.5 * u) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(m.x - cx, m.y - cy, m.r, m.r * 0.6, 0, 0, PI * 2); g.stroke(); g.fillStyle = 'rgba(255,90,70,' + 0.25 * u + ')'; g.beginPath(); g.ellipse(m.x - cx, m.y - cy, m.r * u, m.r * 0.6 * u, 0, 0, PI * 2); g.fill(); });
    Z.rings.forEach(function (q) { var u = q.t / q.n; g.strokeStyle = q.c; g.globalAlpha = (1 - u) * 0.7; g.lineWidth = 1; g.beginPath(); g.ellipse(q.x - cx, q.y - cy, q.r * u, q.r * u * 0.7, 0, 0, PI * 2); g.stroke(); g.globalAlpha = 1; });
    // カニの突進の予告線・重機兵の輪
    Z.en.forEach(function (e) {
      if (e.dead) return;
      if (e.ty === 'crab' && e.st === 'tel' && (t >> 2) % 2) { g.fillStyle = 'rgba(255,60,80,0.5)'; if (e.cdir[0]) g.fillRect(Math.min(e.x, e.x + e.cdir[0] * 160) - cx, e.y - 2 - cy, 160, 2); else g.fillRect(e.x - 1 - cx, Math.min(e.y, e.y + e.cdir[1] * 160) - cy, 2, 160); }
      if (e.ty === 'hvy' && e.st === 'wind') { var u = e.t / 40; g.strokeStyle = 'rgba(255,176,74,0.8)'; g.lineWidth = 1; g.beginPath(); g.ellipse(e.x - cx, e.y - cy, 54 * u, 54 * u * 0.6, 0, 0, PI * 2); g.stroke(); }
      if (e.elite && e.sp <= 0) { g.strokeStyle = 'rgba(200,120,255,' + (0.4 + 0.3 * Math.sin(t * 0.2)) + ')'; g.beginPath(); g.ellipse(e.x - cx, e.y - cy, e.r + 4, (e.r + 4) * 0.4, 0, 0, PI * 2); g.stroke(); }
      if (e.sp > 0) { var u2 = Math.max(0, 1 - e.sp / 40); g.strokeStyle = 'rgba(191,234,255,' + (1 - u2) + ')'; g.beginPath(); g.ellipse(e.x - cx, e.y - cy, 4 + u2 * 14, (4 + u2 * 14) * 0.45, 0, 0, PI * 2); g.stroke(); }      // 出てくる前の輪。sp は 34 + 6 × 波の中の番号で 40 をこえることがあるので、u2 は 0 で止める（4 体目からは半径がマイナスになり、ellipse の例外で画面の左下に赤い字が出ていた。2026-12-08）
    });
    if (Z.boss && !Z.boss.dead && Z.boss.st === 'chgW' && (t >> 2) % 2) { var b = Z.boss; g.strokeStyle = 'rgba(255,60,80,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x - cx, b.y - cy); g.lineTo(b.cx0 - cx, b.cy0 - cy); g.stroke(); }
    if (Z.boss && Z.boss.st === 'clawW') { var b2 = Z.boss; g.fillStyle = 'rgba(255,60,80,' + (0.15 + 0.1 * ((t >> 2) % 2)) + ')'; g.beginPath(); g.moveTo(b2.x - cx, b2.y - cy); g.arc(b2.x - cx, b2.y - cy, 84, b2.aa - 1.1, b2.aa + 1.1); g.closePath(); g.fill(); }
    // しずく
    Z.drops.forEach(function (d) { var f = ART.drop[((t >> 3) + (d.x | 0)) % 4]; g.drawImage(f, Math.round(d.x - cx - 5), Math.round(d.y - cy - 10 + Math.sin(t * 0.1 + d.x) * 1.5)); });
  }
  function drawDoors(g, cx, cy, t) {
    if (Z.where === 'hub' || Z.where === 'boss') return;
    var D = Z.room.doors, w = Z.mw, h = Z.mh, dn = Math.round(w / 2) - 1, dm = Math.round((h + 1) / 2) - 1, mz = Z.run.mz[Z.run.zone];
    function vine(x, y, ww, hh) {
      var p = 0.55 + 0.25 * Math.sin(t * 0.12);
      g.fillStyle = '#1c0e2a'; g.fillRect(x - cx, y - cy, ww, hh);
      g.strokeStyle = 'rgba(176,138,255,' + p + ')'; g.lineWidth = 1;
      for (var i = 0; i < 5; i++) { g.beginPath(); if (ww > hh) { g.moveTo(x - cx, y - cy + 2 + i * 3); for (var q = 0; q <= ww; q += 4) g.lineTo(x - cx + q, y - cy + 2 + i * 3 + Math.sin(q * 0.4 + i + t * 0.05) * 2); } else { g.moveTo(x - cx + 2 + i * 3, y - cy); for (var q2 = 0; q2 <= hh; q2 += 4) g.lineTo(x - cx + 2 + i * 3 + Math.sin(q2 * 0.4 + i + t * 0.05) * 2, y - cy + q2); } g.stroke(); }
    }
    var list = [];
    if (D.n) list.push(['n', dn * T, 0, 2 * T, 2 * T, 0, -1]); if (D.s) list.push(['s', dn * T, (h - 1) * T, 2 * T, T, 0, 1]);
    if (D.w) list.push(['w', 0, dm * T, T, 2 * T, -1, 0]); if (D.e) list.push(['e', (w - 1) * T, dm * T, T, 2 * T, 1, 0]);
    list.forEach(function (q) {
      if (Z.locked) { vine(q[1], q[2], q[3], q[4]); return; }
      var nr = mz.cells[mz.key(Z.room.gx + q[5], Z.room.gy + q[6])];
      if (nr && !nr.visited && (t >> 4) % 2) { g.fillStyle = 'rgba(255,240,180,0.35)'; g.fillRect(q[1] - cx + 2, q[2] - cy + 2, q[3] - 4, q[4] - 4); }
    });
  }
  function entities() {
    var L = [];
    Z.en.forEach(function (e) { L.push({ by: e.y, k: 1, o: e }); });
    if (Z.dev) L.push({ by: Z.dev.y, k: 2 });
    if (Z.shr) L.push({ by: Z.shr.y, k: 3 });
    if (Z.chest) L.push({ by: Z.chest.y + 4, k: 4 });
    if (Z.boss) L.push({ by: Z.boss.y, k: 5 });
    if (Z.where === 'hub') { L.push({ by: Z.lantern.y, k: 6 }); L.push({ by: Z.canoe.y, k: 7 }); }
    L.sort(function (a, b) { return a.by - b.by; });
    return L;
  }
  function drawEnt(g, q) {
    var cx = Z.cx, cy = Z.cy, t = Z.t + Z.idleT;
    if (q.k === 1) drawEnemy(g, q.o, cx, cy, t);
    else if (q.k === 2) { var D = Z.dev, c = ART.dev[D.hp > 0 ? 0 : 1]; spr(g, D.flash > 0 ? white(c) : c, D.x - cx, D.y - cy, 1, 13, 40); if (D.hp > 0) { g.fillStyle = 'rgba(90,200,255,' + (0.25 + 0.2 * Math.sin(t * 0.15)) + ')'; g.fillRect(Math.round(D.x - cx) - 2, Math.round(D.y - cy) - 28, 4, 18); } }
    else if (q.k === 3) { var S = Z.shr; spr(g, ART.shrine[S.used ? 1 : 0], S.x - cx, S.y - cy, 1, 13, 26); if (!S.used) { g.fillStyle = 'rgba(191,228,255,' + (0.2 + 0.15 * Math.sin(t * 0.08)) + ')'; g.fillRect(Math.round(S.x - cx) - 1, Math.round(S.y - cy) - 60, 2, 44); } }
    else if (q.k === 4) { var Cc = Z.chest; shadow(g, Cc.x - cx, Cc.y - cy + 5, 8); g.drawImage(ART.chest[Cc.open ? 1 : 0], Math.round(Cc.x - cx - 8), Math.round(Cc.y - cy - 9)); }
    else if (q.k === 5) drawBoss(g, Z.boss, cx, cy, t);
    else if (q.k === 6) { spr(g, ART.lantern, Z.lantern.x - cx, Z.lantern.y - cy, 1, 5, 16); }
    else if (q.k === 7) { spr(g, ART.canoe, Z.canoe.x - cx, Z.canoe.y - cy + Math.sin(t * 0.04) * 1, 1, 20, 8); }
  }
  function drawEnemy(g, e, cx, cy, t) {
    var x = e.x - cx, y = e.y - cy, c, S, wf = e.flash > 0 && (e.flash >> 1) % 2 === 0;
    if (e.dead) { if (e.boom || (e.deadT >> 1) % 2) return; g.globalAlpha = Math.max(0, 1 - e.deadT / 40); }
    if (e.sp > 0) { if (e.sp > 14) return; g.globalAlpha = 1 - e.sp / 14; }
    if (!e.fly) shadow(g, x, y, e.r);
    if (e.ty === 'sol' || e.ty === 'gun' || e.ty === 'hvy') {
      S = e.ty === 'hvy' ? (R.SPR.guardS || R.SPR.guard) : e.ty === 'gun' ? (R.SPR.robotG || R.SPR.robotS) : R.SPR.robotS;
      var st = e.st, tt = e.t;
      if (e.dead) c = S.hurt.frames[0];
      else if (st === 'wind' || st === 'swing' || st === 'slam' || st === 'aim') { var k = st === 'wind' ? (tt < 10 ? 0 : 1) : st === 'aim' ? 1 : st === 'swing' ? (tt < 6 ? 2 : 3) : 3; c = S.attack.frames[Math.min(S.attack.frames.length - 1, k)]; }
      else if (e.flash > 0) c = S.hurt.frames[0];
      else c = S.walk.frames[e.walking ? Math.floor(e.animT / 6) % S.walk.frames.length : 0];
      if (wf || ((st === 'wind' || st === 'aim') && (tt >> 2) % 2)) c = white(c);
      spr(g, c, x, y, e.face, S.ox, S.oy);
      if (e.ty === 'gun' && e.st === 'aim' && (tt >> 1) % 2) { g.strokeStyle = 'rgba(255,60,80,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + e.face * 6, y - 14); g.lineTo(Z.x - cx, Z.y - 8 - cy); g.stroke(); }
    } else if (e.ty === 'crab') { c = ART.crab[e.st === 'charge' || e.st === 'tel' ? 2 : e.walking ? (e.animT >> 3) % 2 : 0]; if (wf || (e.st === 'tel' && (e.t >> 2) % 2)) c = white(c); spr(g, c, x, y, 1, 17, 19); if (e.st === 'stun') { g.fillStyle = '#ffe04a'; g.fillRect(Math.round(x) - 6 + ((t >> 3) % 3) * 5, Math.round(y) - 24, 2, 2); } }
    else if (e.ty === 'mine') { c = ART.mine[e.hz > 1 ? 1 : 0]; if (wf || (e.st === 'arm' && (e.t >> 1) % 2)) c = white(c); spr(g, c, x, y - (e.hz || 0), x < Z.x - cx ? 1 : -1, 9, 11); if (e.st === 'arm') { g.fillStyle = 'rgba(255,90,70,0.3)'; g.beginPath(); g.ellipse(x, y, 32, 18, 0, 0, PI * 2); g.fill(); } }
    else if (e.ty === 'tur') { c = ART.tur; if (wf || (e.st === 'aim' && (e.t >> 1) % 2)) c = white(c); spr(g, c, x, y, 1, 11, 18); }
    else if (e.ty === 'drone' || e.ty === 'abs') {
      var hy = y - 24 + Math.sin(e.animT * 0.08) * 2; shadow(g, x, y, 6);
      if (e.ty === 'drone') { S = R.SPR.drone; c = S.fly.frames[(e.animT >> 3) % 2]; if (wf || (e.aim > 74 && (e.aim >> 2) % 2)) c = white(c); spr(g, c, x, hy, 1, S.ox, S.oy); }
      else { c = ART.abs; if (wf) c = white(c); spr(g, c, x, hy, 1, 9, 9); g.strokeStyle = 'rgba(176,138,255,0.8)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, hy, 10, 3, Math.sin(t * 0.05) * 0.4, 0, PI * 2); g.stroke();
        Z.en.forEach(function (o) { if (o.shT > 0 && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 96) { g.strokeStyle = 'rgba(176,138,255,' + (0.25 + 0.2 * Math.sin(t * 0.3)) + ')'; g.beginPath(); g.moveTo(x, hy); g.lineTo(o.x - cx, o.y - cy - 14); g.stroke(); } }); }
    }
    if (e.shT > 0 && !e.dead) { g.strokeStyle = 'rgba(176,138,255,0.55)'; g.beginPath(); g.ellipse(x, y - (e.fly ? 24 : 12), e.r + 5, e.r + 7, 0, 0, PI * 2); g.stroke(); }
    if (e.slowT > 0 && !e.dead) { g.fillStyle = 'rgba(143,208,255,0.7)'; g.fillRect(Math.round(x) - 4, Math.round(y) - (e.fly ? 40 : 30), 8, 1); }
    g.globalAlpha = 1;
    if (!e.dead && e.sp <= 0 && e.hp < e.max) { var bw = e.ty === 'hvy' ? 22 : 14, by = Math.round(y) - (e.fly ? 40 : e.ty === 'hvy' ? 44 : e.ty === 'crab' ? 24 : 32); g.fillStyle = '#120a30'; g.fillRect(Math.round(x) - bw / 2 - 1, by, bw + 2, 3); g.fillStyle = e.elite ? '#d08aff' : '#ff5a6a'; g.fillRect(Math.round(x) - bw / 2, by + 1, Math.round(bw * e.hp / e.max), 1); }
  }
  function drawBoss(g, b, cx, cy, t) {
    var P = R.painter(g), x = Math.round(b.x - cx), y = Math.round(b.y - cy + b.lift * 30), wf = b.flash > 0 && (b.flash >> 1) % 2 === 0, i;
    if (b.st === 'wait') return;
    if (b.dead && b.deadT > 120) { g.globalAlpha = Math.max(0, 1 - (b.deadT - 120) / 40); }
    var C1 = wf ? '#ffffff' : '#6a2a2e', C2 = wf ? '#ffffff' : '#9a3a36', C3 = wf ? '#ffffff' : '#d06048', C4 = wf ? '#ffffff' : '#3a3a4a', C5 = wf ? '#ffffff' : '#7a7a8e';
    if (b.lift > 0) { g.save(); g.beginPath(); g.rect(0, 0, W, y + 2); g.clip(); }
    shadow(g, x, y, 40);
    // 脚
    for (i = 0; i < 4; i++) { var s = 1, ph = Math.sin(b.legA + i * 1.3) * 3; for (s = -1; s <= 1; s += 2) { var kx = x + s * (18 + i * 6), ky = y - 14 + i * 2; P.line(x + s * (10 + i * 4), y - 12, kx + s * 6, ky - 8 + ph, 3, C1); P.line(kx + s * 6, ky - 8 + ph, kx + s * 10, y + 2 + (s > 0 ? ph : -ph) * 0.5, 2, C4); } }
    // はさみ
    var cl = b.st === 'clawW' ? -8 : b.st === 'claw' ? 6 : 0, op = b.st === 'claw' && b.t < 10 ? 4 : 1;
    for (var sd = -1; sd <= 1; sd += 2) { var hx = x + sd * 36, hy = y - 20 + cl; P.line(x + sd * 16, y - 16, hx, hy, 4, C2); P.ell(hx + sd * 6, hy - 4, 9, 6, C2); P.ell(hx + sd * 5, hy - 6, 6, 3, C3); P.rect(hx + sd * 8 - 2, hy - 12 - op, 5, 4, '#e8e0d8'); P.rect(hx + sd * 8 - 2, hy + 1 + op, 5, 3, '#e8e0d8'); }
    // 体
    P.ell(x, y - 16, 30, 15, C1); P.ell(x - 1, y - 18, 27, 12, C2); P.ell(x - 8, y - 22, 12, 5, C3); P.rect(x - 26, y - 10, 52, 2, C4); P.rect(x - 22, y - 7, 44, 1, '#22222c');
    for (i = -2; i <= 2; i++) P.rect(x + i * 9 - 1, y - 28, 3, 2, C5);
    // 目
    P.rect(x - 9, y - 34, 2, 7, C4); P.rect(x + 7, y - 34, 2, 7, C4); var ec = b.ph === 3 ? '#ff2040' : '#ff6a3a'; P.disc(x - 8, y - 36, 2.6, ec); P.disc(x + 8, y - 36, 2.6, ec); P.px(x - 9, y - 37, '#ffffff'); P.px(x + 7, y - 37, '#ffffff');
    // 背中の吸光装置（開くと光る芯が見える）
    var o2 = b.open, gy2 = y - 34;
    P.rect(x - 9, gy2 - 16, 18, 18, C4); P.rect(x - 9, gy2 - 16, 4, 18, C5); P.rect(x - 11, gy2 - 18, 22, 3, '#2a2a36');
    if (o2 > 0.05) { var ch2 = Math.round(14 * o2); P.rect(x - 5, gy2 - 2 - ch2, 10, ch2, '#5ac8ff'); P.rect(x - 3, gy2 - 2 - ch2, 3, ch2, '#e0f8ff'); if ((t >> 2) % 2) { g.fillStyle = 'rgba(90,200,255,0.25)'; g.beginPath(); g.arc(x, gy2 - 9, 16 + o2 * 6, 0, PI * 2); g.fill(); } }
    else { P.rect(x - 5, gy2 - 12, 10, 10, '#1a2a3a'); P.rect(x - 4, gy2 - 11, 2, 8, '#3a5a7a'); }
    P.rect(x - 14, gy2 - 6, 5, 3, '#2a2a36'); P.rect(x + 9, gy2 - 6, 5, 3, '#2a2a36');
    if (b.lift > 0) { g.restore(); g.fillStyle = 'rgba(191,234,255,0.5)'; g.fillRect(x - 40, y + 1, 80, 1); }
    g.globalAlpha = 1;
  }
  var AOI_ATK = [1, 4, 3];      // 蒼の剣の攻撃のコマ（atk の 2 コマめは鎌なので使わない）
  function heroFrame(who) {
    var S = R.SPR[who], t = Z.t + Z.idleT, u, grp, L;
    if (Z.state === 'over' || Z.state === 'lost') return R.frame(who, 'down', Math.min(2, Z.overA >> 3));
    if (Z.hurtT > 0) return R.frame(who, 'hurt', 0);
    if (Z.spT > 0) { u = 1 - Z.spT / Z.spN; return who === 'kurenai' ? R.frame(who, S.spin ? 'spin' : 'atk', (u * 9 | 0) % 3) : R.frame(who, S.flash ? 'flash' : 'atk', Math.min(2, u * 3 | 0)); }
    if (Z.atk > 0) { u = 1 - Z.atk / Z.atkLen; grp = Z.atkN === 2 && S.combo ? 'combo' : 'atk';
      if (who === 'aoi' && grp === 'atk') return R.frame(who, 'atk', AOI_ATK[Math.min(2, u * 3 | 0)]);      // 2026-12-07「蒼の武器が鎌になっている」: 蒼の atk の 2 コマめは鎌の絵。本編の 1 段目と同じ、剣の 1・4・3 コマだけを使う
      L = S[grp].length; return R.frame(who, grp, Math.min(L - 1, u * L | 0)); }
    if (Z.dashT > 0) return R.frame(who, 'dash', (t >> 2) % 3);
    if (Z.moving) return R.frame(who, 'run', ((Z.walkA / 5) | 0) % 4);
    return R.frame(who, 'idle', (t >> 4) % 4);
  }
  function drawHon(F) {
    var hn = Z.hon, D = window.REBELL_HONOKA; if (!hn || !honImg || !D || !D.frames || !honImg.complete) return;
    var Fr = D.frames, t = Z.t + Z.idleT, f = hn.mode === 'walk' ? Fr.walk[(t >> 3) % Fr.walk.length] : hn.near || (Z.ev.honwave > 0) ? Fr.wave[(t >> 3) % Fr.wave.length] : Fr.idle[(t >> 5) % Fr.idle.length];
    F.save(); F.fillStyle = 'rgba(0,0,0,0.26)'; F.beginPath(); F.ellipse(hn.x - Z.cx, hn.y - Z.cy, 8, 2.5, 0, 0, PI * 2); F.fill();
    F.translate(Math.round(hn.x - Z.cx), Math.round(hn.y - Z.cy)); F.scale(hn.face * 0.5, 0.5); F.drawImage(honImg, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore();
  }
  function drawHero(F, SCALE) {
    var p = G.pl, who = p.who, X = Z.x - Z.cx, Y = Z.y - Z.cy, honFirst = Z.hon && Z.hon.y <= Z.y;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.imageSmoothingEnabled = false;
    if (honFirst) drawHon(F);
    if ((Z.state === 'ready' || Z.state === 'talk' || Z.state === 'goal') && R.SPR[other(who)]) {
      var o = Z.run && Z.run.ch[other(who)].down ? null : other(who);
      if (o) { F.fillStyle = 'rgba(0,0,0,0.26)'; F.beginPath(); F.ellipse(X - 16, Y + 2, 8, 2.5, 0, 0, PI * 2); F.fill(); R.drawFrame(F, R.frame(o, 'idle', (((Z.t + Z.idleT) >> 4) + 2) % 4), X - 16, Y + 2, 0.5, 1); }
    }
    F.fillStyle = 'rgba(0,0,0,0.28)'; F.beginPath(); F.ellipse(X, Y, 8, 2.5, 0, 0, PI * 2); F.fill();
    if (!(Z.inv > 0 && Z.hurtT <= 0 && Z.dashT <= 0 && Z.spT <= 0 && (Z.inv >> 2) % 2 && Z.state === 'play' && !Z.menu && !Z.trans)) {
      if (Z.dashT > 0 || (Z.spT > 0 && who === 'aoi')) { F.globalAlpha = 0.3; R.drawFrame(F, heroFrame(who), X - Z.dvx * 9 * (Z.dashT > 0 ? 1 : 0) - (Z.spT > 0 ? Z.ax * 12 : 0), Y - Z.dvy * 9 * (Z.dashT > 0 ? 1 : 0) - (Z.spT > 0 ? Z.ay * 12 : 0), 0.5, Z.face, COL[who]); }
      F.globalAlpha = Z.fallT > 0 ? 0.5 : 1;
      R.drawFrame(F, heroFrame(who), X, Y, 0.5, Z.face, Z.swT > 12 ? '#ffffff' : null);
      F.globalAlpha = 1;
    }
    if (Z.atk > 0 || (Z.spT > 0 && who === 'kurenai')) {
      var u = Z.spT > 0 ? 1 - Z.spT / Z.spN : 1 - Z.atk / Z.atkLen, a = Math.atan2(Z.ay, Z.ax), rr = Z.spT > 0 ? 32 : who === 'kurenai' ? 24 : 21, sw = Z.atkN === 1 ? -1 : 1;
      F.strokeStyle = COL[who]; F.globalAlpha = Math.max(0, 1 - u * 0.9); F.lineWidth = Z.atkN === 2 || Z.spT > 0 ? 3 : 2; F.beginPath();
      if (Z.spT > 0) F.arc(X, Y - 10, rr, u * 12, u * 12 + 4.2); else F.arc(X, Y - 10, rr, a - sw * (1.2 - u * 2.2), a + sw * (0.2 + u * 1.0), sw < 0);
      F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1; F.stroke(); F.globalAlpha = 1;
    }
    // 三日月の刃・月光の連鎖
    Z.blades.forEach(function (b) { var bx = b.x - Z.cx, by = b.y - Z.cy, a2 = Math.atan2(b.vy, b.vx); F.strokeStyle = b.c; F.lineWidth = 3; F.globalAlpha = 0.9; F.beginPath(); F.arc(bx - Math.cos(a2) * 4, by - Math.sin(a2) * 4, b.r, a2 - 1.2, a2 + 1.2); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1; F.stroke(); F.globalAlpha = 1; });
    Z.bolts.forEach(function (b) { F.strokeStyle = 'rgba(208,176,255,' + b.t / 12 + ')'; F.lineWidth = 1.5; F.beginPath(); F.moveTo(b.x0 - Z.cx, b.y0 - Z.cy); var mx = (b.x0 + b.x1) / 2 - Z.cx + (hash(b.t * 7) - 0.5) * 12, my = (b.y0 + b.y1) / 2 - Z.cy + (hash(b.t * 3) - 0.5) * 12; F.lineTo(mx, my); F.lineTo(b.x1 - Z.cx, b.y1 - Z.cy); F.stroke(); });
    // 満月の守り（のこりの数だけ、足もとに小さな月）
    if (Z.shield > 0 && Z.state === 'play') for (var i = 0; i < Z.shield; i++) { F.fillStyle = '#fff4c0'; F.beginPath(); F.arc(X - (Z.shield - 1) * 3 + i * 6, Y + 6, 1.5, 0, PI * 2); F.fill(); }
    if (!honFirst) drawHon(F);
    F.restore();
  }
  function drawOver(h) {      // 木の葉・上の壁の葉（下にいると、すける）・弾・効果
    var cx = Z.cx, cy = Z.cy, t = Z.t + Z.idleT;
    Z.art.over.forEach(function (o) {
      if (o.x - cx > W || o.x + o.img.width - cx < 0 || o.y - cy > H || o.y + o.img.height - cy < 0) return;
      var r = o.r, under = r && Z.x > r[0] && Z.x < r[0] + r[2] && Z.y > r[1] && Z.y < r[1] + r[3] + 8;
      var hidE = r && Z.en.some(function (e) { return !e.dead && e.x > r[0] && e.x < r[0] + r[2] && e.y > r[1] && e.y < r[1] + r[3] + 8; });
      h.globalAlpha = under ? 0.35 : hidE ? 0.6 : o.top ? 0.92 : 1; h.drawImage(o.img, Math.round(o.x - cx), Math.round(o.y - cy)); h.globalAlpha = 1;
    });
    Z.shots.forEach(function (s) {
      var x = Math.round(s.x - cx), y = Math.round(s.y - cy);
      if (s.k === 'bub') { h.strokeStyle = 'rgba(191,234,255,0.9)'; h.lineWidth = 1; h.beginPath(); h.arc(x, y + Math.sin(s.t * 0.1) * 1.5, s.r, 0, PI * 2); h.stroke(); h.fillStyle = 'rgba(120,200,255,0.3)'; h.fill(); h.fillStyle = '#ffffff'; h.fillRect(x - 2, y - 3, 2, 1); }
      else { h.fillStyle = '#ff3048'; h.fillRect(x - 2, y - 2, 4, 4); h.fillStyle = '#ffd0d8'; h.fillRect(x - 1, y - 1, 2, 2); }
    });
    Z.marks.forEach(function (m) { if (m.t < 0) return; var u = m.t / m.T; if (u > 1) return; var px = m.sx + (m.x - m.sx) * u, py = m.sy + (m.y - m.sy) * u - Math.sin(u * PI) * 70; h.fillStyle = '#ffb04a'; h.fillRect(Math.round(px - cx) - 2, Math.round(py - cy) - 2, 4, 4); h.fillStyle = '#ffffff'; h.fillRect(Math.round(px - cx) - 1, Math.round(py - cy) - 1, 2, 2); });
    Z.motes.forEach(function (m) { h.fillStyle = (m.t >> 2) % 2 ? '#bfe4ff' : '#5ac8ff'; h.fillRect(Math.round(m.x - cx), Math.round(m.y - cy), 1, 1); });
    Z.fx.forEach(function (f) { h.fillStyle = f.c; h.fillRect(Math.round(f.x - cx), Math.round(f.y - cy), f.t > 10 ? 2 : 1, f.t > 10 ? 2 : 1); });
    // ほたる
    for (var i = 0; i < 10; i++) { var k = hash(i * 31 + (Z.room ? Z.room.id : 0)), fx = (k * W * 1.7 + Math.sin(t * 0.007 + i) * 40) % W, fy = 40 + (hash(i * 7) * (H - 60)) + Math.cos(t * 0.009 + i * 2) * 20; if (((t >> 3) + i * 5) % 11 < 6) { h.fillStyle = 'rgba(210,255,140,0.85)'; h.fillRect(Math.round(fx), Math.round(fy), 1, 1); } }
  }
  function drawDark() {      // 区画ごとの暗さ（主人公・光る物のまわりだけ明るい）
    var zi = Z.where === 'boss' ? 2 : Z.where === 'hub' ? 0 : Z.run.zone, D = RM.ZONES[zi].dark, g = gDk, cx = Z.cx, cy = Z.cy, t = Z.t + Z.idleT;
    var a = D[3] + (Z.dev && Z.dev.hp > 0 ? 0.14 : 0) + (Z.boss && Z.boss.st === 'suck' ? 0.2 : 0);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(' + D[0] + ',' + D[1] + ',' + D[2] + ',' + a + ')'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out';
    function hole(x, y, r, s) { var gr = g.createRadialGradient(x - cx, y - cy, 0, x - cx, y - cy, r); gr.addColorStop(0, 'rgba(0,0,0,' + (s || 1) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - cx - r, y - cy - r, r * 2, r * 2); }
    hole(Z.x, Z.y - 10, 90, 0.9);
    if (Z.hon) hole(Z.hon.x, Z.hon.y - 10, 50, 0.6); if (Z.lantern) hole(Z.lantern.x, Z.lantern.y - 10, 70, 0.9);
    if (Z.shr && !Z.shr.used) hole(Z.shr.x, Z.shr.y - 14, 60, 0.8); if (Z.gate) hole(Z.gate.x, Z.gate.y, 70, 0.9);
    if (Z.dev && Z.dev.hp > 0) hole(Z.dev.x, Z.dev.y - 20, 22, 0.6);
    if (Z.boss && !Z.boss.dead && Z.boss.open > 0.3) hole(Z.boss.x, Z.boss.y - 40, 40, 0.7);
    Z.drops.forEach(function (d) { hole(d.x, d.y - 4, 16, 0.6); });
    Z.shots.forEach(function (s) { hole(s.x, s.y, 10, 0.5); });
    g.globalCompositeOperation = 'source-over';
    if (zi === 2) { g.fillStyle = 'rgba(191,228,255,0.05)'; for (var i = 0; i < 3; i++) { var sx = ((i * 173 + t * 0.05) % (W + 120)) - 60; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + 40, 0); g.lineTo(sx + 100, H); g.lineTo(sx + 60, H); g.fill(); } }
  }
  function draw() {
    var g = gLo, h = gHi, i, L;
    var sh = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0;
    Z.cx = Math.round(Z.camX + sh); Z.cy = Math.round(Z.camY + sh * 0.6);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    drawGround(g);
    L = entities();
    for (i = 0; i < L.length; i++) drawEnt(L[i].by <= Z.y ? g : h, L[i]);
    drawOver(h);
    drawDark();
  }
  function drawTexts(F, SCALE) {
    var U = R.UI, k = SCALE / 4, cx = Z.cx, cy = Z.cy;
    F.save(); F.setTransform(k, 0, 0, k, 0, 0);
    Z.pops.forEach(function (q) { F.globalAlpha = Math.min(1, q.t / 12); U.T(F, q.s, (q.x - cx) * 4, (q.y - cy) * 4, q.big ? 42 : 30, q.c, 'center', U.font, '#120a30', 6); F.globalAlpha = 1; });
    if (Z.state === 'play' && !Z.menu) {
      if (Z.where === 'hub' && Z.hon && Z.hon.near) U.T(F, 'J：ほのかに話す（しずくを使う）', (Z.hon.x - cx) * 4, (Z.hon.y - cy - 44) * 4, 28, '#ffc0dc', 'center', U.font, '#120a30', 5);
      if (Z.where === 'hub') U.T(F, '▲ 迷路の入口', 15 * T * 4 - cx * 4, (2.4 * T - cy) * 4, 30, '#bfe4ff', 'center', U.font, '#120a30', 5);
      if (Z.where === 'room' && !Z.locked) {      // 戸口の向こうの部屋の印
        var D = Z.room.doors, mz = Z.run.mz[Z.run.zone], w = Z.mw, h = Z.mh, NMk = { gate: '門', shrine: '祠', chest: '宝', device: '杭' };
        [['n', 0, -1, w / 2 * T, 2.6 * T], ['s', 0, 1, w / 2 * T, (h - 1.4) * T], ['w', -1, 0, 1.6 * T, (h + 1) / 2 * T - 10], ['e', 1, 0, (w - 1.6) * T, (h + 1) / 2 * T - 10]].forEach(function (q) {
          if (!D[q[0]]) return; var nr = mz.cells[mz.key(Z.room.gx + q[1], Z.room.gy + q[2])]; if (!nr || !nr.seen || !NMk[nr.type]) return;
          U.T(F, NMk[nr.type], (q[3] - cx) * 4, (q[4] - cy) * 4, 30, nr.type === 'gate' ? '#bfe4ff' : nr.type === 'device' ? '#b08aff' : '#ffe8a0', 'center', U.MIN || U.font, '#120a30', 5);
        });
      }
    }
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function icon(g2, b, x, y, s, L) {
    g2.fillStyle = 'rgba(10,6,30,0.85)'; g2.beginPath(); g2.arc(x, y, s / 2, 0, PI * 2); g2.fill();
    g2.strokeStyle = b.c; g2.lineWidth = 3; g2.stroke();
    R.UI.T(g2, b.k, x, y + s * 0.2, s * 0.52, b.c, 'center', R.UI.MIN || R.UI.font, '#120a30', 4);
    if (L) for (var i = 0; i < 3; i++) { g2.fillStyle = i < L ? b.c : 'rgba(255,255,255,0.2)'; g2.fillRect(x - 13 + i * 10, y + s / 2 + 3, 7, 5); }
  }
  var KEYS = [['移動', '← → ↑ ↓'], ['攻撃（3 連）', 'J'], ['ダッシュ（深い水も越える）', 'L / Shift'], ['特技（SP）', 'K'], ['交代', 'Q'], ['回復薬 / クリスタル', '1 / 2'], ['加護の選びなおし', 'Q（選ぶ画面で）'], ['ポーズ', 'Esc']];
  function drawHud(g2) {
    var U = R.UI, p = G.pl, blink = (G.t >> 4) % 2, run = Z.run;
    if (G.state === 'talk') return;
    // 左上: 二人の体力と SP
    if (run) {
      g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 10, 640, 112); g2.strokeStyle = COL[p.who]; g2.lineWidth = 3; g2.strokeRect(16, 10, 640, 112);
      ['kurenai', 'aoi'].forEach(function (k, n) {
        var c = run.ch[k], y = 18 + n * 50, on = p.who === k; g2.globalAlpha = on ? 1 : 0.6;
        if (U.drawFace) U.drawFace(g2, k, c.down ? 'damage' : 'normal', 'hud', 26, y, 60, 42);
        U.T(g2, NM[k], 100, y + 32, 28, COL[k], 'left', U.MIN || U.font, '#120a30', 5); if (c.down) U.T(g2, 'DOWN', 100, y + 50, 18, '#ff6a7a', 'left', U.font, '#120a30', 4);
        bar(g2, 150, y + 6, 330, 16, c.hp / c.max, c.hp / c.max < 0.3 ? '#ff4a5e' : '#5aff8a', c.hp / c.max < 0.3 ? '#ff9a6a' : '#b8ffd0'); bar(g2, 150, y + 30, 240, 8, c.sp / c.maxsp, '#37a6ff', '#7af3ff');
        U.T(g2, Math.ceil(c.hp) + '/' + c.max, 486, y + 22, 18, '#ffffff', 'left', U.font, '#120a30', 4);
        if (on && c.sp >= spCost()) U.T(g2, '[K]', 400, y + 42, 18, '#7af3ff', 'left', U.font, '#120a30', 4);
        g2.globalAlpha = 1;
      });
      var sp = R.SPR && R.SPR.items; g2.imageSmoothingEnabled = false;
      if (sp && sp.potion) g2.drawImage(sp.potion, 566, 24, 18, 23); U.T(g2, '×' + run.pot, 590, 44, 22, '#ffffff', 'left', U.font, '#120a30', 4);
      if (sp && sp.crystal) g2.drawImage(sp.crystal[0], 566, 72, 18, 23); U.T(g2, '×' + run.cry, 590, 92, 22, '#ffffff', 'left', U.font, '#120a30', 4);
      // ダッシュの残り
      for (var di = 0; di < 1 + Math.min(2, lv('step')); di++) { g2.fillStyle = di < Z.dashN ? '#bfe4ff' : 'rgba(255,255,255,0.2)'; g2.fillRect(500 + di * 16, 100, 12, 8); }
    }
    // 上のまん中: 区画・目的
    var zn = Z.where === 'hub' ? '入口の桟橋' : Z.where === 'boss' ? '最奥　月の泉' : '区画' + (run.zone + 1) + '　' + RM.ZONES[run.zone].name;
    var obj = Z.where === 'hub' ? (loadMeta().drops > 0 ? 'ほのかに話して、しずくを使える' : '上の水路から、迷路へ') : Z.where === 'boss' ? '月喰いをたおせ' : Z.locked ? (Z.room.cleared ? '月の加護を選ぶ' : '敵をたおせ ― のこり ' + alive().length + (Z.waves && Z.wave + 1 < Z.waves.length ? '（まだ来る）' : '')) : Z.gate ? '月の水門へ' : '「門」の部屋をさがして進む';
    // （上のまん中は北の戸口なので空けておき、区画と目的は右下の壁の上に書く）
    g2.fillStyle = 'rgba(18,10,48,0.6)'; g2.fillRect(1080, 1026, 830, 50);
    U.T(g2, zn, 1100, 1062, 26, '#bfe4ff', 'left', U.MIN || U.font, '#120a30', 5); U.T(g2, obj, 1896, 1062, 22, '#ffffff', 'right', U.font, '#120a30', 4);
    // 右上: 迷路の地図・しずく
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(1340, 10, 566, 126); g2.strokeStyle = '#ffe8a0'; g2.lineWidth = 2; g2.strokeRect(1340, 10, 566, 126);
    var m = loadMeta(); g2.imageSmoothingEnabled = false; g2.drawImage(ART.drop[0], 1356, 22, 25, 30);
    U.T(g2, 'しずく ' + m.drops, 1390, 48, 28, '#7af3ff', 'left', U.font, '#120a30', 5);
    if (run) U.T(g2, 'この挑戦 +' + run.drops, 1390, 80, 20, '#bfe4ff', 'left', U.font, '#120a30', 4);
    U.T(g2, (Z.attempt) + ' 回目の挑戦', 1390, 112, 20, '#ffe8a0', 'left', U.font, '#120a30', 4);
    if (run && Z.where === 'room') {
      var mz = run.mz[run.zone], ox = 1630, oy = 18, cw = 50, chh = 26;
      mz.rooms.forEach(function (r) {
        if (!r.seen) return; var x = ox + r.gx * cw, y = oy + r.gy * chh, cur = r === Z.room;
        g2.fillStyle = cur ? (blink ? '#ffffff' : '#ffe8a0') : r.visited ? (r.cleared || r.type === 'start' || r.type === 'shrine' || r.type === 'chest' ? '#5a6a8a' : '#8a4a5a') : 'rgba(90,106,138,0.35)'; g2.fillRect(x + 3, y + 3, cw - 6, chh - 6);
        g2.fillStyle = '#ffffff'; if (r.doors.e) g2.fillRect(x + cw - 4, y + chh / 2 - 2, 5, 4); if (r.doors.s) g2.fillRect(x + cw / 2 - 2, y + chh - 4, 4, 5);
        var tag = { gate: '門', shrine: '祠', chest: '宝', device: '杭', start: '入' }[r.type]; if (tag) U.T(g2, tag, x + cw / 2, y + chh - 6, 17, cur ? '#120a30' : r.type === 'gate' ? '#bfe4ff' : '#ffe8a0', 'center', U.font, cur ? '#ffffff' : '#120a30', 3);
      });
    }
    // 左下: 加護
    if (run) { var n = 0; BL.forEach(function (b) { var L = lv(b.id); if (!L) return; icon(g2, b, 46 + n * 58, 1028, 46, L); n++; }); }
    // ボスの体力
    if (Z.boss && Z.boss.st !== 'wait' && Z.boss.st !== 'rise') {
      var b = Z.boss; g2.fillStyle = 'rgba(18,10,48,0.75)'; g2.fillRect(460, 960, 1000, 60);
      U.T(g2, '月喰い', 480, 1000, 30, '#ff8a8a', 'left', U.MIN || U.font, '#120a30', 5); bar(g2, 600, 978, 840, 22, b.hp / b.max, '#ff4a5e', '#ffb04a');
    }
    // 題
    if (Z.banner && !Z.menu) {      // 加護・祠・店の画面の間は出さない
      var B2 = Z.banner, u = 1 - B2.t / B2.T, a = Math.min(1, B2.t / 20, u * 8), sl = (1 - Math.min(1, u * 6)) * 300;
      g2.globalAlpha = a; g2.fillStyle = 'rgba(10,4,24,0.6)'; g2.fillRect(0, 330, 1920, 130); g2.fillStyle = B2.c; g2.fillRect(0, 330, 1920, 4); g2.fillRect(0, 456, 1920, 4);
      U.T(g2, B2.s, 960 + sl, 416, 72, B2.c, 'center', U.MIN || U.font, '#120a30', 10); if (B2.sub) U.T(g2, B2.sub, 960 - sl, 448, 24, '#ffffff', 'center', U.SERIF || U.font, '#120a30', 4); g2.globalAlpha = 1;
    }
    // ひとこと
    if (Z.speech) {
      var S = Z.speech;
      g2.fillStyle = 'rgba(18,10,48,0.84)'; g2.fillRect(440, 840, 1040, 110); g2.strokeStyle = COL[S.who] || '#ffffff'; g2.lineWidth = 4; g2.strokeRect(440, 840, 1040, 110);
      U.T(g2, NM[S.who] || '', 468, 882, 30, COL[S.who] || '#ffffff', 'left', U.MIN || U.font, '#120a30', 5); U.T(g2, S.text, 468, 930, S.text.length > 30 ? 28 : 32, '#ffffff', 'left', U.font, '#120a30', 5);
    }
    if (Z.menu) drawMenu(g2);
    if (Z.paused) { g2.fillStyle = 'rgba(6,2,20,0.55)'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, 'PAUSE', 640, 500, 90, '#ffffff', 'center', U.font, '#3a1470', 10); U.T(g2, 'Esc / Enter で再開', 640, 580, 32, '#c8c0f0', 'center', U.font, '#120a30', 5); }
    if ((Z.state === 'play' && Z.where === 'hub' && Z.attempt === 1 && !Z.menu) || Z.paused) {
      g2.fillStyle = 'rgba(18,10,48,0.8)'; g2.fillRect(1300, 420, 600, 380); g2.strokeStyle = '#7af3ff'; g2.lineWidth = 3; g2.strokeRect(1300, 420, 600, 380);
      KEYS.forEach(function (k, n) { U.T(g2, k[0], 1320, 466 + n * 42, 24, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g2, k[1], 1700, 466 + n * 42, 24, '#7af3ff', 'left', U.font, '#120a30', 4); });
    }
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,255,255,' + Z.flash * 0.5 + ')'; g2.fillRect(0, 0, 1920, 1080); }
    if (Z.fade > 0) { g2.fillStyle = 'rgba(4,6,14,' + Z.fade + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }
  // ゲームオーバーの画面（60_hud.js の R.drawGameOver）の下に出す、この挑戦の集計。a = 画面の濃さ
  function overInfo(g2, a) {
    var U = R.UI, run = Z && Z.run; if (!run) return;
    g2.globalAlpha = a; g2.fillStyle = 'rgba(10,4,24,0.85)'; g2.fillRect(510, 820, 900, 190); g2.strokeStyle = '#7af3ff'; g2.lineWidth = 3; g2.strokeRect(510, 820, 900, 190);
    U.T(g2, '月のしずく +' + run.drops + '（ほのかが預かる）', 960, 874, 34, '#7af3ff', 'center', U.font, '#120a30', 5);
    U.T(g2, '区画 ' + (run.zone + 1) + '・ぬけた部屋 ' + run.rooms + '・選んだ加護 ' + run.blN, 960, 926, 26, '#ffffff', 'center', U.font, '#120a30', 4);
    U.T(g2, '加護は消えるけれど、しずくで少し強くなれる', 960, 978, 24, '#ffe8a0', 'center', U.font, '#120a30', 4);
    g2.globalAlpha = 1;
  }
  // ほのかの顔（会話の絵 09_honoka_art.js を、枠に合わせて切って描く）
  var HONF = {};
  function honFace(g, expr, x, y, w, h) {
    var P = window.REBELL_HONOKA && window.REBELL_HONOKA.pics; if (!P) return false;
    var k = P[expr] ? expr : 'normal', im = HONF[k] || (HONF[k] = new Image()); if (!im.src) im.src = P[k];
    if (!im.complete || !im.naturalWidth) return false;
    var ar = w / h, sw = im.naturalWidth, sh = im.naturalHeight; if (sw / sh > ar) sw = sh * ar; else sh = sw / ar;
    g.imageSmoothingEnabled = true; g.drawImage(im, (im.naturalWidth - sw) / 2, 0, sw, sh, x, y, w, h);
    g.strokeStyle = '#ffc0dc'; g.lineWidth = 3; g.strokeRect(x, y, w, h); return true;
  }
  function drawMenu(g2) {
    var U = R.UI, M = Z.menu, a = Math.min(1, M.t / 10);
    g2.globalAlpha = a; g2.fillStyle = 'rgba(6,4,20,0.72)'; g2.fillRect(0, 0, 1920, 1080);
    if (M.kind === 'bless') {
      U.T(g2, M.title, 960, 200, 64, '#bfe4ff', 'center', U.MIN || U.font, '#120a30', 8);
      U.T(g2, '← → で選んで、J で受けとる' + (Z.run.rer > 0 ? '　／　Q で選びなおし（のこり ' + Z.run.rer + '）' : ''), 960, 252, 26, '#ffffff', 'center', U.font, '#120a30', 4);
      M.opts.forEach(function (id, n) {
        var b = BLI[id], L = lv(id), x = 960 + (n - (M.opts.length - 1) / 2) * 520, y = 300, on = n === M.sel;
        g2.fillStyle = on ? 'rgba(40,26,90,0.95)' : 'rgba(20,12,50,0.9)'; g2.fillRect(x - 230, y, 460, 520); g2.strokeStyle = on ? b.c : 'rgba(255,255,255,0.35)'; g2.lineWidth = on ? 6 : 2; g2.strokeRect(x - 230, y, 460, 520);
        icon(g2, b, x, y + 110, 120, 0);
        U.T(g2, b.nm, x, y + 230, 44, b.c, 'center', U.MIN || U.font, '#120a30', 6);
        U.T(g2, L ? 'Lv' + L + ' → Lv' + (L + 1) : 'あたらしい加護', x, y + 278, 26, L ? '#ffe04a' : '#9dffb0', 'center', U.font, '#120a30', 4);
        wrap(g2, b.d[L], x, y + 340, 30, '#ffffff', 400);
        for (var i = 0; i < 3; i++) { g2.fillStyle = i < L ? b.c : i === L ? (((G.t >> 3) % 2) ? b.c : 'rgba(255,255,255,0.5)') : 'rgba(255,255,255,0.18)'; g2.fillRect(x - 60 + i * 44, y + 470, 32, 12); }
      });
    } else if (M.kind === 'shrine') {
      U.T(g2, '月の祠', 960, 300, 64, '#bfe4ff', 'center', U.MIN || U.font, '#120a30', 8);
      var opts = ['体力を 40% 回復（倒れた仲間も起きる）', M.can ? '加護をひとつ強める（Lv +1）' : '（強められる加護がない）'];
      opts.forEach(function (s, n) { var y = 420 + n * 130, on = n === M.sel; g2.fillStyle = on ? 'rgba(40,26,90,0.95)' : 'rgba(20,12,50,0.9)'; g2.fillRect(560, y, 800, 100); g2.strokeStyle = on ? '#bfe4ff' : 'rgba(255,255,255,0.35)'; g2.lineWidth = on ? 5 : 2; g2.strokeRect(560, y, 800, 100); U.T(g2, s, 960, y + 62, 34, n === 1 && !M.can ? '#888' : '#ffffff', 'center', U.font, '#120a30', 5); });
      U.T(g2, '↑ ↓ で選んで、J で祈る', 960, 720, 26, '#c8c0f0', 'center', U.font, '#120a30', 4);
    } else if (M.kind === 'shop') {
      var m = loadMeta();
      g2.fillStyle = 'rgba(20,12,50,0.94)'; g2.fillRect(360, 120, 1200, 840); g2.strokeStyle = '#ffc0dc'; g2.lineWidth = 4; g2.strokeRect(360, 120, 1200, 840);
      honFace(g2, M.flash > 0 ? 'joy' : 'happy', 390, 138, 124, 86);
      U.T(g2, 'ほのかに預けた「月のしずく」', 540, 186, 40, '#ffc0dc', 'left', U.MIN || U.font, '#120a30', 6);
      U.T(g2, 'しずく ' + m.drops, 1520, 186, 40, '#7af3ff', 'right', U.font, '#120a30', 6);
      U.T(g2, 'この話（住用のマングローブ）の中だけで、少し強くなれます', 960, 240, 24, '#c8c0f0', 'center', U.font, '#120a30', 4);
      UP.forEach(function (u, n) {
        var y = 262 + n * 80, on = n === M.sel, l2 = up(u.id), mx = l2 >= u.max, cost = mx ? '-' : u.cost[l2], can = !mx && m.drops >= u.cost[l2];
        g2.fillStyle = on ? 'rgba(60,36,110,0.95)' : 'rgba(30,18,64,0.8)'; g2.fillRect(400, y, 1120, 72); if (on) { g2.strokeStyle = '#ffc0dc'; g2.lineWidth = 3; g2.strokeRect(400, y, 1120, 72); }
        U.T(g2, u.nm, 430, y + 32, 30, mx ? '#9dffb0' : '#ffffff', 'left', U.font, '#120a30', 5); U.T(g2, u.d, 430, y + 60, 20, '#c8c0f0', 'left', U.font, '#120a30', 3);
        for (var i = 0; i < u.max; i++) { g2.fillStyle = i < l2 ? '#ffc0dc' : 'rgba(255,255,255,0.2)'; g2.fillRect(1130 + i * 26, y + 22, 20, 12); }
        U.T(g2, mx ? 'MAX' : 'しずく ' + cost, 1500, y + 44, 28, mx ? '#9dffb0' : can ? '#7af3ff' : '#ff8a9a', 'right', U.font, '#120a30', 4);
      });
      var yb = 262 + UP.length * 80, onb = M.sel === UP.length; g2.fillStyle = onb ? 'rgba(60,36,110,0.95)' : 'rgba(30,18,64,0.8)'; g2.fillRect(760, yb + 6, 400, 60); if (onb) { g2.strokeStyle = '#ffc0dc'; g2.lineWidth = 3; g2.strokeRect(760, yb + 6, 400, 60); }
      U.T(g2, 'おわる', 960, yb + 46, 30, '#ffffff', 'center', U.font, '#120a30', 5);
      U.T(g2, M.msgT > 0 ? M.msg : '↑ ↓ で選んで J で強くする（K・Esc でおわる）', 960, 936, 26, M.msgT > 0 ? '#ffe04a' : '#c8c0f0', 'center', U.font, '#120a30', 4);
    }
    g2.globalAlpha = 1;
  }
  function wrap(g2, s, x, y, size, col, maxW) {
    var U = R.UI, lines = [], cur = ''; g2.font = size + 'px ' + (U.font || 'sans-serif');
    for (var i = 0; i < s.length; i++) { var nx = cur + s[i]; if (g2.measureText(nx).width > maxW && cur) { lines.push(cur); cur = s[i]; } else cur = nx; }
    if (cur) lines.push(cur);
    lines.forEach(function (l, n) { U.T(g2, l, x, y + n * (size + 12), size, col, 'center', U.font, '#120a30', 4); });
  }

  // ================================================================ 会話の場面（ev）
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return true; return false; }
  function talkScene() {
    var tk = G.talk, key = tk && tk.key, t = Z.t + Z.idleT;
    if (key === 'mangrove') {
      if (evDone(tk, 'glow') && t % 3 === 0) Z.motes.push({ x: rng() * W, y: H - 10 + rng() * 20, t: 0, tx: 15 * T + (rng() - 0.5) * 20, ty: 0 });
      if (evDone(tk, 'shift') && !Z.ev.shift) { Z.ev.shift = 1; Z.shake = 8; Z.flash = 0.3; R.snd('mirror'); }
    }
    if (key === 'mangrove_boss' && Z.boss) {      // ev rise: 会話の途中で、月喰いが水から上がってくる
      var b0 = Z.boss; if (evDone(tk, 'rise') && b0.st === 'wait') { b0.st = 'rise'; b0.t = 0; }
      if (b0.st === 'rise' && b0.t < 79) { b0.t++; b0.lift = Math.max(0, 1 - b0.t / 70); if (b0.t === 1) { splash(b0.x, b0.y); R.snd('roar'); Z.shake = 8; } if (b0.t % 10 === 0) splash(b0.x + (rng() - 0.5) * 50, b0.y); }
    }
    if (key === 'mangrove_end') {
      if (evDone(tk, 'free') && !Z.ev.free) { Z.ev.free = 1; Z.flash = 0.6; R.snd('seal'); for (var i = 0; i < 40; i++) Z.fx.push({ x: Z.boss.x + (rng() - 0.5) * 30, y: Z.boss.y - 40, vx: (rng() - 0.5) * 3, vy: -1 - rng() * 3, t: 60, c: i % 2 ? '#bfe4ff' : '#ffffff' }); }
      if (evDone(tk, 'free') && t % 4 === 0) Z.motes.push({ x: Z.boss.x + (rng() - 0.5) * 40, y: Z.boss.y - 30, t: 0, tx: Z.boss.x + (rng() - 0.5) * 400, ty: Z.mh * T });
      if (evDone(tk, 'honoka') && !Z.hon) { Z.hon = { x: 18 * T, y: Z.mh * T + 10, face: 1, mode: 'walk', t: 0 }; }
      if (Z.hon) { Z.hon.t++; if (Z.hon.y > Z.y + 6) { Z.hon.y -= 0.8; Z.hon.x += (Z.x + 22 - Z.hon.x) * 0.02; Z.hon.mode = 'walk'; } else { Z.hon.mode = 'stand'; Z.hon.face = -1; } }
    }
    Z.motes = Z.motes.filter(function (m) { m.t++; var dx = m.tx - m.x, dy = m.ty - m.y, dd = Math.hypot(dx, dy) || 1; m.x += dx / dd * 1.6; m.y += dy / dd * 1.6; return dd > 4 && m.t < 300; });
  }

  // ================================================================ 入口
  function setup() {
    if (!RM) RM = R.RogueMap; if (!ART) ART = RM.art();
    if (!cvLo) { cvLo = R.mk(W, H); gLo = cvLo.getContext('2d'); cvHi = R.mk(W, H); gHi = cvHi.getContext('2d'); cvDk = R.mk(W, H); gDk = cvDk.getContext('2d'); }
    if (!honImg && window.REBELL_HONOKA && window.REBELL_HONOKA.img) { honImg = new Image(); honImg.src = window.REBELL_HONOKA.img; }
  }
  R.Rogue = {
    ckText: 'ENTER で入口の桟橋から、もう一度',      // ゲームオーバーの画面の案内（60_hud.js）
    overInfo: function (g, a) { overInfo(g, a); },      // ゲームオーバーの画面の下に出す集計（60_hud.js の R.drawGameOver が呼ぶ）
    pad: 'rogue',      // タッチでは、十字（▲ つき）・攻撃・ダッシュ・特技・交代・薬・晶（90_main.js・template.html の #touch.rogue）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'rogue'; },
    paused: function () { return !!(Z && Z.paused); },      // ポーズのメニュー（90_main.js）が読む。2026-12-12
    start: function (fromCheckpoint, talkKey) {
      setup(); loadMeta();
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { bossTalkSeen = false; ATT = 1; }
      Z = newZ(); Z.attempt = fromCk ? Math.max(2, ATT) : 1; ATT = Z.attempt; Z.run = null;
      enterHub(fromCk); Z.run = newRun();      // 入口でも体力の表示を出すため、仮の挑戦を作っておく（出発のときに作りなおす）
      G.state = 'shoot'; G.stateT = 0;
      var go = function () { G.state = 'shoot'; Z.state = 'play'; R.bgm('mangrove'); if (!fromCk) banner('住用のマングローブ', '#bfe4ff', 150, 'STAGE 4  -  SUMIYO MANGROVE'); };
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.state = 'ready'; R.bgm('moon'); R.beginTalk(talkKey, { mid: true, onEnd: go }); } else go();
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (Z.state === 'talk') { Z.idleT++; return; }
      if (!Z.menu && I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) return;
      step();
      if (G.state === 'shoot' && Z.state === 'play') { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () {
      if (!Z) return; Z.idleT++; updFx();
      if (Z.shake > 0) Z.shake *= 0.86; if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.02);
      if (Z.state === 'goal' && Z.boss) { Z.boss.deadT++; }
      if (Z.trans && Z.trans.t >= 14) doTrans();      // 部屋が変わってすぐ会話になったとき（ボスの前）も、暗転からもどす
      talkScene(); cam();
    },
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvLo, 0, 0, W * SCALE, H * SCALE);
      drawHero(F, SCALE);
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false;
      F.drawImage(cvHi, 0, 0, W * SCALE, H * SCALE);
      F.drawImage(cvDk, 0, 0, W * SCALE, H * SCALE);
      drawTexts(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var s = G.stg || {}, run = Z && Z.run, sec = run ? run.time / 60 : 0, att = Z ? Z.attempt : 1, ht = run ? run.hits : 0, rm = run ? run.rooms : 0;
      var tp = sec <= 540 ? 3 : sec <= 780 ? 2 : sec <= 1080 ? 1 : 0, ap = att <= 1 ? 3 : att <= 2 ? 2 : att <= 4 ? 1 : 0, hp = ht <= 8 ? 3 : ht <= 16 ? 2 : ht <= 28 ? 1 : 0, rp = rm >= 18 ? 3 : rm >= 14 ? 2 : rm >= 10 ? 1 : 0;
      var total = tp + ap + hp + rp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME（最後の挑戦）', mm + ':' + ('0' + ss).slice(-2), tp], ['挑戦', att + ' 回目', ap], ['被弾', ht + ' 回', hp], ['ぬけた部屋', rm + ' 部屋', rp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () {
      if (!Z) return null; var run = Z.run;
      return { t: Z.t, state: Z.state, where: Z.where, zone: run ? run.zone : -1, room: Z.room ? Z.room.type + '@' + Z.room.gx + ',' + Z.room.gy : '', locked: Z.locked, wave: Z.wave, x: Math.round(Z.x), y: Math.round(Z.y), who: G.pl.who,
        hp: run ? Math.ceil(run.ch.kurenai.hp) + '/' + Math.ceil(run.ch.aoi.hp) : '', en: Z.en.filter(function (e) { return !e.dead; }).map(function (e) { return e.ty + ':' + e.st + (e.sp > 0 ? '*' : ''); }).join(','), menu: Z.menu ? Z.menu.kind : '',
        bl: run ? Object.keys(run.bl).map(function (k) { return k + run.bl[k]; }).join(',') : '', drops: loadMeta().drops, runDrops: run ? run.drops : 0, rooms: run ? run.rooms : 0, kills: run ? run.kills : 0, hits: run ? run.hits : 0, attempt: Z.attempt, ckpt: 1,
        boss: Z.boss ? Z.boss.st + ':' + Z.boss.hp + ':p' + Z.boss.ph : '', trans: !!Z.trans };
    },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: { god: false, auto: false, shop: false, rush: function (v) { BOT.rush = !!v; }, z: function () { return Z; }, meta: function () { return loadMeta(); }, resetMeta: function () { META = { drops: 0, up: {}, runs: 0, best: 0, shopSeen: false }; saveMeta(); },
      give: function (n) { loadMeta().drops += n; saveMeta(); }, bless: function (id, n) { if (Z && Z.run) Z.run.bl[id] = n || 1; },
      zone: function (z) { if (Z && Z.run) { Z.state = 'play'; Z.menu = null; if (z >= 3) enterBoss(); else enterZone(z); } }, hurt: function (n) { if (Z) hurt(n, Z.x - 1, Z.y); } }
  };
})();
