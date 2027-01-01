'use strict';
// ============================================================
//  k_mission.js : クリア後の任務「四角の、けいこ」10 種
//    しのぶ 5（門礼・図書室・配達・玲瓏戦・お守り）・ねらう 3（弓道場・屋上・一騎打ち）・さがす 1（写真）・走る 1（リレー）
//    任務のあいだは、ST.story を けいこ用の記録に替える。本編の記録は MIS.keep に置いて、終わったらもどす
//    1 つの任務 = { id, nm, kind, sub, cp:[x,y,z,向き°], tod, obj:[目的,そえ], cdc:[通信の助言], T:[S,A,B の秒] か lim:秒,
//                   on(f), tick(f,dt)〔true で終わり〕, evt(n,a,f), at, off(f), res(f,v) → [[行の名, 字, 0 S〜3 C]…] }
// ============================================================
const MIS = { on: 0, m: null, keep: null, w: 0, end: 0, cur: 0, h: 0 }, MIS_L = [], MIS_R = ['S', 'A', 'B', 'C'];
const rT = (v, L) => { const i = L.findIndex(q => v <= q); return i < 0 ? 3 : i; };        // 小さいほど良い
const rN = (v, L) => { const i = L.findIndex(q => v >= q); return i < 0 ? 3 : i; };        // 大きいほど良い
const mss = (t, k) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') + (k ? '.' + Math.floor(t * 10 % 10) : '');
const misNo = m => MIS_L.indexOf(m) + 1;

// ---------- はじめる・やめる ----------
function misBegin(id) {
  const m = MIS_L.find(q => q.id === id); if (!m) return; storyLeave(); enter('story');
  MIS.keep = ST.story; ST.story = story0({ mix: 1 }); MIS.on = 1; MIS.m = m; MIS.end = 0; MIS.w = 1.5; MIS.h = 0;
  for (let i = 0; i < 5; i++) lampState(i, true); RD.gray = RD.grayT = 0; MNA.on = false; CRK.on = 0; CRK.k = 0;
  SH.hasS = SH.hasB = true; SH.lens = 1; SH.arr = SH.arrM; SH.nemu = 3; SH.kabu = 1; SH.smoke = 2; SH.flask = 1; SH.dan = m.dan || ''; SH.ki = 0; plFull(); for (const h of H) h.PL.wep = m.bow ? 2 : 1;
  FG.k = FG.slow = 1; FG.kills = FG.ippon = 0; FG.war = FG.sus = 0; FG.max = 2; CDC.left = cdcMax(); if (ACT !== (m.who || 0)) duoSwap(true);
  const p = m.cp; tp(p[0], p[1], p[2], p[3] * D2R); ST.room = undefined; ST.todS = m.tod; setTod(true); document.body.classList.add('mis');
  SM.s = m; SM.i = -1; SM.t = 0; SM.f = { t: 0 }; hudObj(m.obj[0], m.obj[1]); m.on(SM.f); hudKeys(); misHud(); hudBig('任務 ' + misNo(m) + '　' + m.kind, m.nm, m.sub);
}
function misOff() { if (!MIS.on) return; MIS.on = 0; ST.story = MIS.keep; MIS.keep = null; MIS.m = null; MIS.end = 0; TG.L.length = 0; document.body.classList.remove('mis'); }
function misHud() {
  const m = MIS.m, t = ST.story.t, e = $('misT'); if (m.lim) { const l = Math.max(0, m.lim - t); e.children[0].textContent = mss(l, l < 10); e.children[1].textContent = m.now ? m.now(SM.f) : ''; e.classList.toggle('few', l < 10); return; }
  const T = m.T, i = T.findIndex(q => t <= q); e.children[0].textContent = mss(t); e.children[1].textContent = i < 0 ? '時間は、気にせずに' : MIS_R[i] + ' は ' + mss(T[i]) + ' まで'; e.classList.remove('few');
}
// storyTick から毎コマ。true を返したら、そのコマの物語は進めない
function misTick(dt) {
  const v = ST.story, m = MIS.m; if (MIS.end) { MIS.end += dt; if (MIS.end > 2.3 && !ST.panel) misRes(); return true; }
  if (MIS.w > 0) { MIS.w -= dt; v.t = 0; if (MIS.w <= 0) { sfx('chime'); hudShout('はじめ！', 2); } } if (m.lim && v.t >= m.lim) { misDone(); return true; }
  if ((MIS.h -= dt) <= 0) { MIS.h = 0.1; misHud(); } if (TG.L.length) tgTick(dt); return false;
}

// ---------- 終わりと、結果 ----------
function misDone() {
  if (MIS.end || !MIS.on) return; MIS.end = 0.01; const m = MIS.m, f = SM.f, v = ST.story, L = m.res(f, v), n = L.filter(q => q[2] !== undefined), s = n.reduce((a, q) => a + q[2], 0) / n.length, r = s === 0 ? 0 : s <= 1 ? 1 : s <= 2 ? 2 : 3, o = CLS.msn[m.id], t = Math.round(v.t * 10) / 10;
  MIS.L = L; MIS.r = r; MIS.nw = !o || r < o.r || r === o.r && t < o.t && !m.lim; if (MIS.nw) CLS.msn[m.id] = { r, t }; MIS.nick = misNick(m, f, v, r);
  if (PL.scope) lensOut(true); bodyDrop(); alOff(); foeClear(); snipeClear(); ORBS.length = 0; ST.snipe = 0; if (DUO.mode === 'post' && !m.stay) duoJoin(true); hudObj(''); tipClear(); vqClear(); save(); sfx('warp'); hudShout(r === 0 ? 'みごと！' : 'そこまで！', 2); for (const h of H) if (!h.PL.dead) { h.mood = r < 2 ? 'joy' : 'smile'; idleNow(h.i, r < 2 ? h.i ? 'clap' : 'joy' : h.i ? 'relief' : 'peace', h.i === ACT ? 0.25 : 0.6); }
  const S = MIS_L.filter(q => CLS.msn[q.id] && CLS.msn[q.id].r === 0).length; if (S >= 1) ttlGet('hatsu'); if (S >= 5) ttlGet('yaku'); if (S >= MIS_L.length) ttlGet('reiro');
}
const NICK = [[(f, v) => !v.found && !v.nk && (v.nap || 0) + (v.lull || 0) + (v.neru || 0) === 0 && FG.kills === 0, '通りすぎた風'], [(f, v) => !v.found && (v.boxed || 0) >= 2, '歩く、段ボール箱'], [(f, v) => !v.found && (v.stash || 0) >= 2, '放課後の、そうじ当番'], [(f, v) => !v.found, '廊下の、影'], [(f, v) => FG.kills >= 6, '体育祭の、嵐'], [(f, v) => (v.found || 0) >= 4, '校内放送より、目だつ人'], [() => true, 'まよいこんだ、転入生']];
function misNick(m, f, v, r) { if (m.nick) { const q = m.nick(f, v, r); if (q) return q; } return NICK.find(q => q[0](f, v))[1]; }
const MIS_W = ['もう、いうこと なし！', 'みごと！', 'いい調子', 'さいごまで、やりとげた'];
function misRes() {
  const m = MIS.m, r = MIS.r; MIS.cur = 0;
  panelOpen('<div class="msr"><p class="mk">任務 ' + misNo(m) + '　' + m.nm + '</p><div class="mr"><b class="r' + r + '">' + MIS_R[r] + '</b><div><strong>「' + MIS.nick + '」</strong><span>' + MIS_W[r] + (MIS.nw ? '　<em>新しい記録</em>' : '') + '</span></div></div><table>' + MIS.L.map(q => '<tr><td>' + q[0] + '</td><td>' + q[1] + '</td><td>' + (q[2] === undefined ? '' : '◆'.repeat(3 - q[2]) + '◇'.repeat(q[2])) + '</td></tr>').join('') + '</table><div class="mma">' + ['もう一度', 'ほかの任務', 'おわる'].map((s, i) => '<button class="bt" data-k="' + i + '">' + s + '</button>').join('') + '</div></div>',
    { tick: () => {}, key: e => { if (/Arrow(Up|Left)|Key[WA]$/.test(e.code)) misCur(-1); else if (/Arrow(Down|Right)|Key[SD]$/.test(e.code)) misCur(1); else if (/^(Enter|NumpadEnter|KeyE|Space)$/.test(e.code)) misHit(MIS.cur); else if (e.code === 'Escape') misHit(2); }, pad: i => { if (i === 12 || i === 14) misCur(-1); else if (i === 13 || i === 15) misCur(1); else if (i === 0) misHit(MIS.cur); else if (i === 1 || i === 9) misHit(2); } });
  for (const b of document.querySelectorAll('.mma button')) b.onclick = () => misHit(+b.dataset.k); misCur(0); sfx(r < 2 ? 'right' : 'pick');
}
function misCur(d) { MIS.cur = (MIS.cur + d + 3) % 3; document.querySelectorAll('.mma button').forEach((b, i) => b.classList.toggle('pri', i === MIS.cur && IN.kind !== 'touch')); }
function misHit(k) { const id = MIS.m && MIS.m.id; $('panel').classList.add('hidden'); ST.panel = null; IN.clear(); sfx('btn'); if (k === 0) misBegin(id); else { toTop(); if (k === 1) misMenu(); } }
// 任務の一覧（はじめの画面から）
const misSum = () => { const n = MIS_L.filter(q => CLS.msn[q.id]).length, s = MIS_L.filter(q => CLS.msn[q.id] && CLS.msn[q.id].r === 0).length; return n ? n + ' / ' + MIS_L.length + (s ? '　S ' + s : '') : 'あたらしい、けいこ'; };
function misMenu() {
  const b = $('misB'); b.innerHTML = ''; MIS_L.forEach((m, i) => { const q = document.createElement('button'), o = CLS.msn[m.id]; q.type = 'button'; q.innerHTML = '<b>' + (i + 1) + '　' + m.nm + '</b><i class="' + (o ? 'r' + o.r : '') + '">' + (o ? MIS_R[o.r] : '－') + '</i><span><u>' + m.kind + '</u>' + m.sub + (o && !m.lim ? '（' + mss(o.t, 1) + '）' : '') + '</span>'; q.onclick = () => { panClose('misP'); auStart(); misBegin(m.id); }; b.appendChild(q); }); panOpen('misP');
}

// ---------- 宙の的（輪・風船）。矢の通ったすじで、当たりを見る ----------
const TG = { L: [] };
function tgAdd(o) { const q = Object.assign({ r: 0.5, t: 0, on: 1, out: 0, c: [255, 214, 110] }, o); q.x0 = q.x; q.y0 = q.y; q.z0 = q.z; TG.L.push(q); return q; }
function tgTick(dt) {
  for (const q of TG.L) { q.t += dt; if (q.on) { if (q.mv) q.mv(q, dt); if (q.life && q.t > q.life) { q.on = 0; q.out = 0.35; } } else q.out += dt; }
  for (const a of ARROWS) {
    const p = a.tq; a.tq = [a.x, a.y, a.z]; if (!p || a.td) continue; const dx = a.x - p[0], dy = a.y - p[1], dz = a.z - p[2], l = dx * dx + dy * dy + dz * dz || 1;
    for (const q of TG.L) { if (!q.on || q.t < 0.1) continue; const k = clamp(((q.x - p[0]) * dx + (q.y - p[1]) * dy + (q.z - p[2]) * dz) / l, 0, 1), d = Math.hypot(p[0] + dx * k - q.x, p[1] + dy * k - q.y, p[2] + dz * k - q.z); if (d < q.r) { q.on = 0; q.out = 0; a.tn = (a.tn || 0) + 1; fxSpark(q.x, q.y, q.z, 26, q.c, 6); fxAdd({ x: q.x, y: q.y, z: q.z, k: 1, s: q.r * 0.6, s1: q.r * 5, l: 0.5, c: q.c, a: 1 }); if (SM.s && SM.s.tg) SM.s.tg(q, d / q.r, a, SM.f); } }
    if (a.st) a.td = 1;
  }
  TG.L = TG.L.filter(q => q.on || q.out < 0.35);
}
// 輪の的を描く（ひとつの物にまとめて。far = 見える遠さ）
function tgObj(draw, far) { addObj({ id: 'tg', x: P.x, y: P.y, z: P.z, r: 0.01, off: true, far: far || 200, draw: (o, dt) => { o.x = P.x; o.z = P.z; for (const q of TG.L) draw(q, dt, q.on ? Math.min(1, q.t * 5) : 1 - q.out / 0.35); } }); }
const tgRing = (q, dt, k) => { const s = q.r / 0.36 * k * (q.on ? 1 + 0.05 * Math.sin(q.t * 6) : 1.5); for (const m of [1, 0.52]) prop('wa', mM(mT(q.x, q.y, q.z), mY(q.yw || 0), mZ(q.t * (m > 0.9 ? 0.8 : -1.2)), mS(s * m, s * m, 1)), { gc: q.c, glow: 2.6, far: 200 }); fxAdd({ x: q.x, y: q.y, z: q.z, k: 0, s: q.r * 1.5, s1: q.r * 1.5, l: 0.05, c: q.c, a: 0.22 * k }); };
const FUS = ['#e0303f', '#ff7d1f', '#2a7fd6', '#1f9e63', '#9148d6'];
FUS.forEach((c, i) => { MD_BUILD['fusen' + i] = b => { b.lathe([[-0.50, 0.012], [-0.46, 0.05], [-0.36, 0.16], [-0.18, 0.31], [0.04, 0.395], [0.24, 0.365], [0.38, 0.245], [0.445, 0.10], [0.455, 0.004]], 20, c); b.box(-0.03, -0.55, -0.03, 0.03, -0.50, 0.03, c); b.tube([[0, -0.55, 0], [0.03, -0.85, 0.01], [-0.02, -1.15, 0], [0.02, -1.45, 0]], [0.007, 0.007, 0.007, 0.007], 4, '#f4f0e2'); b.box(-0.10, -1.72, -0.004, 0.14, -1.45, 0.004, '#fffdf2'); }; });
MD_BUILD.omamori = b => { b.box(-0.055, 0.0, -0.012, 0.055, 0.125, 0.012, '#c8364a'); b.box(-0.040, 0.125, -0.010, 0.040, 0.145, 0.010, '#a82a3e'); b.box(-0.026, 0.022, -0.0145, 0.026, 0.108, -0.012, '#fff6dc'); b.box(-0.026, 0.022, 0.012, 0.026, 0.108, 0.0145, '#fff6dc'); b.tube([[-0.02, 0.145, 0], [-0.032, 0.20, 0], [0, 0.235, 0], [0.032, 0.20, 0], [0.02, 0.145, 0]], [0.005, 0.005, 0.005, 0.005, 0.005], 5, '#f0c040'); };
['#f0b429', '#e8505a', '#5cc08a', '#3f9ce0'].forEach((c, i) => { MD_BUILD['kami' + i] = b => { b.quad([[-0.13, 0.02, -0.09], [0.12, 0.05, -0.10], [0.14, 0.015, 0.09], [-0.12, 0.06, 0.10]], c); b.quad([[-0.12, 0.06, 0.10], [0.14, 0.015, 0.09], [0.12, 0.05, -0.10], [-0.13, 0.02, -0.09]], c); b.box(-0.03, 0.02, -0.02, 0.05, 0.09, 0.04, '#fffdf2'); }; });

const liveMis = tag => foesOf(tag).length, inRoom = (n, y) => { const r = ROOMS.find(q => q.bld === '1号館' && q.name === n); return P.x > r.x0 + 0.2 && P.x < r.x1 - 0.2 && P.z > r.z0 + 0.3 && P.z < r.z1 && Math.abs(P.y - r.y) < 1; };
const rowT = (m, v) => ['かかった時間', mss(v.t, 1), rT(v.t, m.T)], rowF = (v, L) => ['見つかった回数', (v.found || 0) + ' 回', rT(v.found || 0, L || [0, 1, 3])];

// ---------- 1　門礼は、しずかに ----------
MIS_L.push({
  id: 'rei', nm: '門礼は、しずかに', kind: 'しのぶ', sub: '正門で一礼して、三階の 3年3組へ。だれにも、見つからずに', cp: [79.4, LOW, 121.0, 0], tod: 0.1, dan: 'taiku', T: [140, 190, 270], obj: ['正門で、一礼する', '校舎に向かって'], at: f => f.k ? [44, FY(3), 5] : [79.4, LOW, 117.8],
  cdc: [['S', 'smile', '校庭では「体育」の箱が、しぜん。\n廊下では、合わないけどね。'], ['K', 'grin', '走る体育の箱！'], ['A', 'puzzled', '……あやしいよ、それ。']],
  on(f) {
    f.k = 0; alOn({ rein: [[46, LOW, 60, 90, '校庭'], [80, 0.15, 1.5, -90, '一階の廊下']], max: 1 });
    squad('m', [['h', 60, LOW, 98, 90, { path: way([[56, 98, 1.8, 180], [80, 100, 1.8, 180]]) }], ['h', 70, LOW, 60, -90, { path: way([[46, 60, 1.8, 180], [82, 62, 1.8, 180]]) }], ['h', 84, HY, 25, 180, { st: 'post', seeK: 0.8 }], ['h', 66, 0.15, 1.5, 90, { path: way([[44, 1.5, 1.8, 0], [80, 1.5, 1.8, 0]]) }], ['c', 62, FY(3), 1.5, 90, { path: way([[50, 1.5, 2.4, 180], [80, 1.5, 2.4, -90]]) }]]);
    addObj({ id: 'grei', x: 79.4, y: LOW + 0.9, z: 117.8, r: 2.6, cone: 3.2, pri: 1, label: '校舎へ、一礼する', draw: (o, dt) => pickGlow(o.x, LOW + 0.3, o.z, dt, 0.8), on: () => { delObj('grei'); reiDo(() => { f.k = 1; hudObj('三階の、3年3組へ', '廊下は、しずかに'); say([['S', 'smile', '朝いちばんの人、だね。……いってらっしゃい。']], { pr: 2 }); }); } });
    say([['S', 'smile', '見張りは、けいこ用の影。……本気で さがすけどね。'], ['K', 'cheer', 'のぞむところ！']], { pr: 2 });
  },
  tick: f => f.k === 1 && inRoom('3-3'), off() { delObj('grei'); alOff(); }, res(f, v) { return [rowT(this, v), rowF(v), ['眠らせた・しりぞけた', (v.lull || 0) + (v.neru || 0) + FG.kills + ' 体']]; },
});

// ---------- 2　図書室では、お静かに ----------
const MIS_BK = [['百科事典　第 3 巻', 0], ['考えるって、なに？', 0], ['薩摩の、歴史さんぽ', 1], ['選挙のしくみ', 1], ['火山灰のひみつ', 2], ['夜空の星 図鑑', 2], ['ロボットの作り方', 3], ['お茶づくりの一年', 3], ['水彩画、はじめの一歩', 4], ['英語のしくみ', 4], ['百人一首を読む', 5], ['短編小説集　夏', 5]];
MIS_L.push({
  id: 'tosho', nm: '図書室では、お静かに', kind: 'しのぶ', sub: '五冊の本を、正しい棚へもどす。音を立てると、すぐ来る', cp: [103.0, FY(4), 9.0, 90], tod: 1.4, dan: 'tosho', T: [75, 110, 160], obj: ['本を、棚へもどす', ''], at: null,
  cdc: [['S', 'smile', '番号は、10 のなかま分け。\n4 が自然科学、9 が文学。'], ['A', 'smile', '百人一首は、文学だよ。'], ['S', 'smile', 'うん。よく、まちがえるところ。']],
  on(f) {
    const y = FY(4); f.n = 0; f.ng = 0; f.S = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 5).map(k => { const L = MIS_BK.filter(q => q[1] === k); return L[Math.floor(Math.random() * L.length)]; }); f.nx = () => hudObj('「' + f.S[f.n][0] + '」を、棚へ', 'のこり ' + (5 - f.n) + ' 冊');
    shutSet('lib', false, true); shutSet('lib2', false, true); yukaAdd('kishi', 106, 12.6, 119, 13.4, y); alOn({ rein: [[140, y, 9, -90, '東の階段']], max: 1 });
    squad('m', [['h', 118, y, 16.4, -90, { path: way([[120.4, 16.2, 2.0, 0], [106.4, 16.2, 2.0, 0]]), seeK: 0.85 }], ['h', 122.6, y, 11.6, 0, { path: way([[122.4, 15.4, 2.2, -90], [122.4, 9.6, 2.2, -90]]), seeK: 0.85 }], ['l', 110, y + 1.9, 10.6, 90, { path: way([[107.6, 16.2], [120, 16.2]]) }]]);
    DR.shelves.forEach((s, i) => addObj({ id: 'bk' + i, x: s[0], y: s[1], z: s[2] + 0.35, r: 1.7, cone: 1.0, label: '棚「' + DR_SHELF[i][0] + '　' + DR_SHELF[i][1] + '」へ、もどす', on: o => { if (o.w > ST.t) return; o.w = ST.t + 0.8; if (f.S[f.n][1] === i) { f.n++; sfx('page'); fxSpark(s[0], s[1] + 0.2, s[2] + 0.3, 14, [255, 230, 160], 2); if (f.n < 5) f.nx(); else f.end = 1; } else { f.ng++; sfx('books', s[0], s[1], s[2]); noise(s[0], y, s[2], 15, 'hit'); toast('ここの本では、なさそう', '本が落ちて、音がひびいた'); } } }));
    f.nx(); say([['S', 'smile', '返す本が、五冊。……番号を見て、しずかに ね。'], ['K', 'shy', '（はーい……）']], { pr: 2 });
  },
  tick: f => f.end, off() { for (let i = 0; i < 6; i++) delObj('bk' + i); alOff(); trapClear(); }, res(f, v) { return [rowT(this, v), rowF(v), ['ちがう棚', f.ng + ' 回', rT(f.ng, [0, 1, 2])]]; }, nick: (f, v) => !v.found && !f.ng ? '図書委員長' : null,
});

// ---------- 3　昇龍祭の、配達 ----------
const HAIT = [{ k: 'kate', nm: '家庭科', a: [52.2, 0.15, 6.4], b: [16, 0.15, 5.6], to: '一階の、調理室へ', s: '祭りの、おかしの道具' }, { k: 'tosho', nm: '図書', a: [22, 0.15, 6.2], b: [121.0, FY(4), 11.4], to: '本館 四階の、図書室へ', s: '祭りの、かざり絵の本' }, { k: 'rika', nm: '理科', a: [114, FY(4), 15.9], b: [136.2, 0.15, -14.6], to: '理科棟 一階の、化学室へ', s: '実験ショーの、フラスコ' }];
MIS_L.push({
  id: 'hai', nm: '昇龍祭の、配達', kind: 'しのぶ', sub: '三つの段ボール箱を、かぶって届ける。札に合う場所なら、あやしまれない', cp: [62, 0.15, 1.6, -90], tod: 0.5, T: [200, 280, 380], obj: ['箱を、もらう', '被服室'], at: f => HAIT[f.n] ? f.h ? HAIT[f.n].b : HAIT[f.n].a : null,
  cdc: [['S', 'smile', '届け先に近い部屋ほど、\n札が、ものを言うよ。'], ['K', 'wonder', '近くないときは？'], ['A', 'cool', '止まる。……見られているあいだは、ね。']],
  on(f) {
    f.n = 0; f.h = 0; alOn({ rein: [[30, 0.15, 1.5, 90, '西の階段'], [94, 0.15, 5, -90, '渡り廊下']], max: 1 }); const y4 = FY(4);
    squad('m', [['h', 34, 0.15, 1.5, -90, { path: way([[40, 1.5, 2.2, 180], [12, 1.8, 2.2, 90]]) }], ['h', 74, 0.15, 1.5, 90, { path: way([[84, 1.5, 2.2, -90], [62, 1.5, 2.2, 90]]) }], ['c', 104, y4, 9, 90, { path: way([[101, 9, 2.4, 90], [130, 9, 2.4, -90]]) }], ['h', 120, y4, 16.2, -90, { path: way([[121, 16.2, 2.4, 0], [107, 16.2, 2.4, 0]]) }], ['h', 118, 0.15, -22.4, 90, { path: way([[104, -22.4, 2.2, 180], [134, -22.4, 2.2, 180]]) }]]); kanAdd(96.6, 2.75, 7.72, 180, { w: 60 }); kanAdd(128, 2.7, -23.7, 180, { w: 60, ph: 2 });
    f.put = () => { const q = HAIT[f.n]; f.h = 0; hudObj('箱を、もらう', q.s); addObj({ id: 'hako', x: q.a[0], y: q.a[1] + 0.6, z: q.a[2], r: 2.0, cone: 1.4, pri: 0.9, far: 90, label: '段ボール箱（' + q.nm + '）を、あずかる', draw: (o, dt) => { prop('dan_' + q.k, mAt(o.x, o.y - 0.6, o.z, 0.4, 0, 0), { sh: 1, rim: 0.4 }); pickGlow(o.x, o.y + 0.5, o.z, dt, 0.9); }, on: () => { delObj('hako'); f.h = 1; boxOff(); SH.dan = ''; boxGet(q.k, true); sfx('pick'); toast('段ボール箱「' + q.nm + '」', q.s); hudKeys(); hudObj(q.to, '{box} で、かぶる'); addObj({ id: 'todo', x: q.b[0], y: q.b[1] + 0.7, z: q.b[2], r: 2.4, cone: 3.2, pri: 1, box: 1, far: 90, label: '箱を、とどける', draw: (o, dt) => pickGlow(o.x, o.y, o.z, dt, 1.2), on: () => { delObj('todo'); boxOff(); SH.dan = ''; hudKeys(); f.n++; sfx('right'); hudShout('お届けものです！', 1); fxSpark(q.b[0], q.b[1] + 0.8, q.b[2], 24, [255, 226, 150], 3); if (f.n < HAIT.length) f.put(); else f.end = 1; } }); } }); };
    f.put(); say([['S', 'smile', '祭りの荷物を、三つ。……かぶって、運んで。'], ['A', 'puzzled', 'かぶって……？'], ['K', 'cheer', 'かぶって！']], { pr: 2 });
  },
  tick: f => f.end, off() { delObj('hako'); delObj('todo'); alOff(); trapClear(); }, res(f, v) { return [rowT(this, v), rowF(v, [0, 2, 4]), ['箱で、やりすごした', (v.boxed || 0) + ' 回', rN(v.boxed || 0, [2, 1, 0])]]; }, nick: (f, v) => !v.found && (v.boxed || 0) >= 2 ? '玉龍いちの、配達人' : null,
});

// ---------- 4　弓道場の、六十秒 ----------
MIS_L.push({
  id: 'yumi', nm: '弓道場の、六十秒', kind: 'ねらう', sub: '矢道にうかぶ輪を、六十秒。まんなかと、遠い輪は、点が高い', cp: [146.4, HY, 75.6, 180], tod: 0.6, bow: 1, lim: 60, obj: ['うかぶ輪を、射る', '遠い輪は 3 点、まんなかで もう 1 点'], now: f => f.p + ' 点', at: null,
  cdc: [['S', 'smile', '近い輪は 1 点、遠い輪は 3 点。\nまんなかは、もう 1 点。'], ['A', 'cool', '……息をととのえて、ね。']],
  on(f) { f.p = f.n = f.c = f.s = 0; f.w = 0; f.i = 0; windSet(0, 0); tgObj(tgRing, 80); say([['S', 'smile', '輪は、六秒で きえるよ。……用意！'], ['K', 'resolve', 'いつでも！']], { pr: 2 }); },
  tg(q, k, a, f) { const c = k < 0.42 ? 1 : 0; f.p += q.pt + c; f.n++; f.c += c; f.row = (f.row || 0) + 1; sfx(c ? 'right' : 'hit2'); hudShout('+' + (q.pt + c) + (c ? '　まんなか！' : ''), c ? 1 : 0); },
  evt(n, a, f) { if (n === 'shoot') f.s++; },
  tick(f, dt) {
    if (SH.arr < 5) SH.arr = SH.arrM; if (MIS.w > 0) return false; const t = ST.story.t; if (!f.wd && t > 30) { f.wd = 1; windSet(4.5, 90); say([['S', 'serious', '横風だ。……さあ、どうする？']], { pr: 2 }); }
    f.w -= dt; const n = TG.L.filter(q => q.on).length; if (n < 3 && f.w <= 0 && t < this.lim - 2) { f.w = 0.35; const far = f.i % 3 === 2, z = far ? 98 + Math.random() * 5 : 84 + Math.random() * 11, s = Math.random() < 0.45 ? (Math.random() < 0.5 ? -1 : 1) : 0, x = 144.2 + Math.random() * 4.4, v = 0.7 + Math.random() * 0.8; f.i++; tgAdd({ x, y: LOW + 0.8 + Math.random() * 1.7, z, r: far ? 0.46 : 0.42, pt: far ? 3 : 1, life: 6, c: far ? [255, 150, 120] : [255, 214, 110], mv: s ? (q, d) => { q.x += (q.s || s) * v * d; if (q.x > 149 || q.x < 143.8) q.s = -(q.s || s); } : null }); }
    return false;
  },
  off() { delObj('tg'); windSet(0, 0); }, res(f) { return [['点', f.p + ' 点', rN(f.p, [55, 32, 15])], ['当たり', f.n + ' 本'], ['まんなか', f.c + ' 本']]; }, nick: (f, v, r) => ['矢の、名人', '弓道部の、エース', '弓道部の、新入部員', '矢を、ひろう人'][r],
});

// ---------- 5　昇龍祭の、風船 ----------
MIS_L.push({
  id: 'fusen', nm: 'とんでいった、風船', kind: 'ねらう', sub: '屋上から、校庭にうかぶ風船を射る。風を読んで、九十秒で十五こ', cp: [52, FY(5) + 0.34, 10.1, 180], tod: 1.0, bow: 1, lim: 90, obj: ['風船を、射る', '屋上の手すりから、のぞく'], now: f => f.n + ' / 15', at: null,
  cdc: [['S', 'smile', '昇龍祭の風船が、とんでっちゃって。\n……ひもの手紙を、返したいんだ。'], ['K', 'resolve', 'まかせて！　ぜんぶ、つかまえる！']],
  on(f) {
    f.n = f.s = 0; windSet(3.6, 70); const S = mkRnd(Math.floor(Math.random() * 9999)); for (let i = 0; i < 15; i++) { const c = i % FUS.length, x = 14 + (i % 5) * 14.5 + S() * 9, z = 26 + Math.floor(i / 5) * 24 + S() * 16, y = LOW + 4 + S() * 11, a = S() * 6.28, h = FUS[c]; tgAdd({ x, y, z, r: 0.62, i: c, a, c: hex3(h), mv: q => { q.x = q.x0 + Math.sin(q.t * 0.32 + a) * 2.6; q.y = q.y0 + Math.sin(q.t * 0.55 + a * 2) * 0.9; q.z = q.z0 + Math.cos(q.t * 0.27 + a) * 1.4; } }); }
    tgObj((q, dt, k) => { if (q.on) prop('fusen' + q.i, mM(mAt(q.x, q.y, q.z, q.t * 0.3 + q.a, 0, 0.16 * Math.sin(q.t * 0.9 + q.a)), mS(1.18)), { sh: 1, rim: 0.3, far: 220 }); else if (!q.pop) { q.pop = 1; for (let i = 0; i < 16; i++) fxAdd({ x: q.x, y: q.y, z: q.z, vx: rr1(5), vy: rr1(4) + 2, vz: rr1(5), g: 5, k: 7, s: 0.16, s1: 0.10, l: 1.3, c: hex3(FUS[Math.floor(Math.random() * 5)]), add: 0, a: 1, vr: rr1(9) }); } }, 200); say([['S', 'smile', '風船が、十五こ。……風下へ、流れるよ。'], ['A', 'smile', 'うん。……すこし、風上を ねらうね。']], { pr: 2 });
  },
  tg(q, k, a, f) { f.n++; sfx('right'); hudShout(f.n + ' こめ！', f.n % 5 === 0 ? 1 : 0); }, evt(n, a, f) { if (n === 'shoot') f.s++; }, tick(f) { if (SH.arr < 5) SH.arr = SH.arrM; return f.n >= 15; },
  off() { delObj('tg'); windSet(0, 0); }, res(f, v) { return [['射た風船', f.n + ' / 15', rN(f.n, [15, 10, 5])], ['のこり時間', mss(Math.max(0, this.lim - v.t))], ['はなった矢', f.s + ' 本']]; }, nick: (f, v, r) => ['風を、読む人', '屋上の、風見どり', '手紙の、配達係', '空を、ながめる人'][r],
});

// ---------- 6　遠見の兵が、ふたり ----------
MIS_L.push({
  id: 'futa', nm: '遠見の兵が、ふたり', kind: 'ねらう', sub: '二人の狙撃兵と、屋上の決闘。かわるがわる、光ってくる', cp: [121.4, FY(5), 9.8, -90], tod: 1.85, bow: 1, T: [80, 130, 200], obj: ['室外機の かげへ', '{crouch} で、しゃがむ'], at: f => f.k < 2 && IK.near() < 0 ? GK.honCov[P.z > 13 ? 1 : 0] : null,
  cdc: [['S', 'serious', '一人が撃つと、もう一人が光る。\n……あいだは、二秒くらい。'], ['A', 'awaken', '撃ったほうの、すきを ねらう。']],
  on(f) { f.k = 1; f.h0 = SNP.hitP; ST.snipe = 1; windSet(4.2, 200); SH.kabu = 2; f.L = [snipeAdd(GK.nest.slice(0, 4), { hits: 2, lo: [[0, 1], [1, 2, 3]], wait: 5.0 }), snipeAdd(GK.nest.slice(3), { hits: 2, lo: [[1, 2], [0, 2, 3]], wait: 8.5, i: 1 })]; say([['S', 'shout', 'こんどは、二人いる！　……むりだけは、しないで！'], ['K', 'grin', 'こっちも、二人！']], { pr: 2 }); },
  evt(n, v, f) { if (n === 'snhit') hudShout('命中！', 1); if (n === 'snout') { const m = snipers().length; hudObj('遠見の兵を、しりぞける', 'あと ' + m + ' 人'); if (m) say([['K', 'joy', 'まず、一人！']], { pr: 2 }); } },
  tick(f, dt) { arrDrip(f, dt, 5); const c = IK.near(); if (f.k === 1 && c >= 0 && PL.crouch) { f.k = 2; const o = GK.honCov[c === 1 ? 0 : 1]; DUO.mode = 'post'; DUO.post = [o[0], o[1], o[2], -Math.PI / 2]; DUO.low = 1; DUO.pv = 4.4; hudObj('遠見の兵を、しりぞける', 'あと 2 人'); } if (!snipers().length) { f.w = (f.w || 0) + dt; return f.w > 0.8; } return false; },
  off() { ST.snipe = 0; snipeClear(); foeClear('snipe'); DUO.low = 0; DUO.pv = 0; duoJoin(true); windSet(0, 0); }, res(f, v) { const h = SNP.hitP - f.h0; return [rowT(this, v), ['当てられた回数', h + ' 回', rT(h, [0, 1, 3])]]; }, nick: (f, v, r) => ['屋上の、主', '夕やけの、射手', 'かげの、住人', 'かくれんぼの、達人'][r],
});

// ---------- 7　玲瓏戦 ----------
const GOMI = [[110.6, 2.6], [113.2, 1.2], [114.2, -7.2], [116.6, 2.6], [118.0, -4.4], [120.6, -11.2], [124.0, -5.0], [125.2, 3.6], [128.8, -1.2], [130.4, 4.4], [133.0, -6.4], [135.8, -10.6], [138.4, -2.6], [141.8, -8.2], [142.8, 0.8]];
MIS_L.push({
  id: 'gomi', nm: '玲瓏戦', kind: 'しのぶ', sub: '中庭にちった、祭りの紙かざりを、ぜんぶ拾う。見張りに、見つからずに', cp: [108.6, 0, -1.5, 90], tod: 1.5, dan: 'rika', T: [120, 160, 220], obj: ['紙かざりを、拾う', 'のこり ' + GOMI.length], at: null,
  cdc: [['S', 'smile', '玲瓏戦は、十二月の ごみ拾い。\n学園の、本気の行事だよ。'], ['K', 'grin', '本気の、ごみ拾い！'], ['S', 'smile', '中庭では「理科」の箱が しぜん。\n……かぶって歩くのも、手だね。']],
  on(f) {
    f.n = 0; f.g = GOMI.map(() => 0); alOn({ rein: [[144, 0, -22.4, 90, '理科棟'], [106.6, 0, -2, 90, '昇降口']], max: 1 }); squad('m', [['h', 118, 0, -0.6, 90, { path: way([[129, -0.4, 2, 90], [112, -0.8, 2, 180]]) }], ['h', 134, 0, -4.2, 180, { path: way([[134.6, -9.8, 2, 90], [140.6, 3.4, 2, -90], [130, 3.0, 1.6, 0]]) }], ['h', 124, 0, -11.2, -90, { path: way([[119, -11.2, 2, 150], [130, -10.9, 2, 180]]), seeK: 0.85 }]]);
    addObj({ id: 'gm', x: 126, y: 0, z: -3, r: 0.01, off: true, far: 90, draw: (o, dt) => GOMI.forEach((q, i) => { if (f.g[i]) return; prop('kami' + i % 4, mM(mT(q[0], 0.02, q[1]), mY(i * 2.1), mS(1.5)), { sh: 1, rim: 0.6, gc: [255, 236, 170], glow: 0.6 }); if (Math.random() < dt * 1.4) fxAdd({ x: q[0] + rr1(0.1), y: 0.18, z: q[1] + rr1(0.1), k: 4, s: 0.02, s1: 0.20, l: 0.7, c: [255, 240, 190], a: 0.8, fade: 1 }); }) }); say([['S', 'smile', '紙かざりは、十五まい。……すみずみまで、ね。'], ['K', 'cheer', 'きれいにして、かえろう！']], { pr: 2 });
  },
  tick(f) { if (Math.abs(P.y) < 1) for (const h of H) if (!h.PL.dead && h.on) GOMI.forEach((q, i) => { if (!f.g[i] && Math.hypot(h.P.x - q[0], h.P.z - q[1]) < (h.i === ACT ? 1.0 : 0.6)) { f.g[i] = 1; f.n++; sfx('mote'); fxSpark(q[0], 0.3, q[1], 9, [255, 230, 160], 2); hudObj('紙かざりを、拾う', 'のこり ' + (GOMI.length - f.n)); } }); return f.n >= GOMI.length; },
  off() { delObj('gm'); alOff(); }, res(f, v) { return [rowT(this, v), rowF(v), ['しりぞけた数', FG.kills + ' 体', rT(FG.kills, [0, 1, 3])]]; }, nick: (f, v, r) => ['玲瓏戦の、優勝者', '心を、みがく人', 'ほうきの、使い手', '紙ふぶきの、主'][r],
});

// ---------- 8　先輩の机に、お守りを ----------
MIS_L.push({
  id: 'omamori', nm: '先輩の机に、お守りを', kind: 'しのぶ', sub: '三年生の四つの教室へ、手づくりのお守りを。眠らせるのも、なし', cp: [30, FY(3), 1.6, 90], tod: 0.9, T: [100, 140, 200], obj: ['机に、お守りを置く', 'のこり 4'], at: f => { let b = null, d = 1e9; for (const q of f.D || []) if (!q.on) { const l = Math.hypot(q.p[0] - P.x, q.p[2] - P.z); if (l < d) { d = l; b = q.p; } } return b; },
  cdc: [['S', 'smile', '生徒会は、受験の三年生へ\nお守りを おくるんだ。'], ['A', 'smile', '気づかれないほうが、うれしいね。'], ['K', 'grin', 'だれも、おこさないでいこう！']],
  on(f) {
    const y = FY(3); f.n = 0; alOn({ rein: [[80, y, 1.5, -90, '東の階段']], max: 1 }); kanAdd(48.0, y + 2.6, 0.3, 180, { w: 65 });
    f.D = ['3-4', '3-3', '3-2', '3-1'].map((n, i) => { const L = deskOf('1号館', 3, n)[3], x = L.x0 + 2.83, z = L.z0 + 4.0, q = { p: [x, y, z], s: [L.x0 + 2.2, y, z], on: 0 }; addObj({ id: 'om' + i, x, y: y + 0.85, z, r: 1.7, cone: 3.2, pri: 0.9, far: 40, label: '先輩の机に、お守りを置く', draw: (o, dt) => { if (q.on) { prop('omamori', mAt(x, y + 0.72 + 0.012 * Math.sin(o.t * 2), z, -1.57 + 0.3 * Math.sin(o.t * 0.8), 0, 0), { sh: 1, rim: 0.8, gc: [255, 220, 140], glow: 1.4 }); } else pickGlow(x, y + 0.72, z, dt, 0.8); }, ok: () => !q.on, on: () => { q.on = 1; f.n++; sfx('omoi'); fxSpark(x, y + 1, z, 18, [255, 226, 150], 2); hudObj('机に、お守りを置く', 'のこり ' + (4 - f.n)); if (f.n < 4) hudShout(['', '一つめ', '二つめ', '三つめ'][f.n], 0); } }); return q; });
    squad('m', [['h', 42, y, 1.5, 90, { path: way([[52, 1.5, 2.4, 180], [34, 1.5, 2.4, 180]]) }], ['c', 64, y, 1.5, 90, { path: way([[74, 1.5, 2.6, 180], [55, 1.5, 2.6, 180]]) }], ['l', 62.6, y + 1.9, 7, 0, { path: way([[62.6, 5], [62.6, 9.6]]) }]]); say([['S', 'smile', '三年生の教室に、お守りを ひとつずつ。'], ['A', 'smile', 'ふふ。……サンタさん、みたいだね。']], { pr: 2 });
  },
  tick: f => f.n >= 4, off() { for (let i = 0; i < 4; i++) delObj('om' + i); alOff(); trapClear(); }, res(f, v) { const n = (v.lull || 0) + (v.neru || 0) + FG.kills; return [rowT(this, v), rowF(v), ['眠らせた・しりぞけた', n + ' 体', rT(n, [0, 1, 3])]]; }, nick: (f, v, r) => ['名のらない、応援団長', '合格を、いのる人', '夜の、サンタクロース', 'うっかり、サンタクロース'][r],
});

// ---------- 9　写真部の、宿題 ----------
const SHAD = [
  { nm: '桜島', q: '海の むこうの、鹿児島の しるし', h: '校庭の西がわから、東の空を 見てごらん', p: [1776, 505, 1045], s: 900, far: 1 }, { nm: '校訓碑', q: '『潑溂・躍進・玲瓏』と、ほってある石', h: '1号館の南の、スタンドの上。校庭がわに、字がある', p: [69.9, 0.95, 14.32], s: 1.7 }, { nm: '朝礼台', q: '集会で、話す人が のぼる所', h: '校庭の北。1号館の、すぐ前', p: [44.1, LOW + 0.7, 23.3], s: 1.5 },
  { nm: '正門', q: '朝、みんなが 一礼する所', h: '校庭の南がわ。大きな門柱が、二本', p: [79.5, LOW + 1.4, 119.6], s: 2.7 }, { nm: '踏み石', q: '平成二年に、土の中から出た、お寺の石', h: '第1体育館の、玄関に かざってある', p: [110.5, HY + 0.25, 78.75], s: 0.8 }, { nm: '屋上の旗', q: '風の向きを 教えてくれる、三まいの布', h: '1号館の、屋上。校庭から、見上げてごらん', p: [43.9, FY(5) + 3.9, 8.0], s: 3.2 },
];
MIS_L.push({
  id: 'sha', nm: '写真部の、宿題', kind: 'さがす', sub: 'ことばのヒントの場所を、望遠でさがして写す。六つ', cp: [58, LOW, 58, 0], tod: 0.8, bow: 1, T: [170, 240, 340], obj: ['ヒントの場所を、写す', ''], at: null,
  cdc: null,
  on(f) { f.n = 0; f.hn = 0; f.q0 = 0; f.S = SHAD.slice().sort(() => Math.random() - 0.5); const nx = f.nx = () => { f.w = 0; hudObj('「' + f.S[f.n].q + '」', 'のぞいて {act} で、写す　' + (f.n + 1) + ' / 6'); }; nx(); this.hint(f); say([['S', 'smile', 'ぼくが ことばで言うから、その場所を写して。'], ['K', 'wonder', 'なぞなぞ、みたい！'], ['A', 'smile', '遠くからでも、いいんだね。']], { pr: 2 }); },
  hint(f) { const q = f.S[f.n]; this.cdc = [['S', 'smile', q.h + '。'], ['K', 'joy', 'わかった！']]; },
  evt(n, a, f) {
    if (n !== 'photo' || f.end) return; const q = f.S[f.n], e = CAM.eye, b = camBasis(CAM.yaw, CAM.pitch), dx = q.p[0] - e[0], dy = q.p[1] - e[1], dz = q.p[2] - e[2], d = dx * b.f[0] + dy * b.f[1] + dz * b.f[2], ta = Math.tan(LENS.fov / 2), u = (dx * b.r[0] + dy * b.r[1] + dz * b.r[2]) / (d * ta), v = (dx * b.u[0] + dy * b.u[1] + dz * b.u[2]) / (d * ta), l = Math.hypot(dx, dy, dz), z = q.s / (l * ta * 2);
    const inn = d > 0 && Math.abs(u) < 0.80 && Math.abs(v) < 0.80, see = q.far ? rayHit(e[0], e[1], e[2], e[0] + dx / l * 150, e[1] + dy / l * 150, e[2] + dz / l * 150, 1) > 0.999 : rayHit(e[0], e[1], e[2], q.p[0] - dx / l * 0.9, q.p[1] - dy / l * 0.9, q.p[2] - dz / l * 0.9, 1) > 0.999;
    if (!inn || !see) { sfx('no'); f.ng = (f.ng || 0) + 1; toast('……ここかな？', 'ヒントと、ちがうみたい'); if (f.ng === 3) say([['S', 'smile', 'こまったら、通信して。……ヒントの、ヒントがあるよ。']], { pr: 2 }); return; } if (z < 0.11) { sfx('no'); toast('もうすこし、大きく', '倍率を上げるか、近づいて写そう'); return; }
    f.n++; sfx('right'); hudShout('「' + q.nm + '」！', 1); if (f.n < 6) { f.nx(); this.hint(f); } else { f.end = 1; f.w2 = 1.2; }
  },
  tick(f, dt) { if (f.end) { f.w2 -= dt; return f.w2 <= 0; } f.w += dt; if (f.w > 45 && !f.S[f.n].told) { f.S[f.n].told = 1; f.q0++; say([['S', 'smile', f.S[f.n].h + '。']], { pr: 2 }); } }, off(f) { for (const q of SHAD) q.told = 0; },
  res(f, v) { return [rowT(this, v), ['はずれの写真', (f.ng || 0) + ' 枚', rT(f.ng || 0, [1, 3, 6])], ['四角の助け', f.q0 + ' 回', rT(f.q0, [0, 1, 3])]]; }, nick: (f, v, r) => ['写真部の、部長', '学園の、案内人', 'カメラを、わすれない人', '地図を、わすれた人'][r],
});

// ---------- 10　應援團の、リレー ----------
const RELE = [
  { a: [79.4, LOW, 111, 0], L: [[66, LOW, 92], [44, LOW, 74], [44, LOW, 44], [66, LOW, 30], [84, HY, 22]] },
  { a: [84, HY, 16, 0], L: [[82, 0.15, 1.6], [60, 0.15, 1.5], [30, 0.15, 1.5], [30, FY(3), 1.5], [58, FY(3), 1.5], [80, FY(3), 1.5]] },
  { a: [82.5, FY(3), 1.5, 90], L: [[91, FY(3), 4], [104, FY(3), 9], [128, FY(3), 9], [141, FY(2), 9.2], [120, FY(2), 9], [100, FY(2), 9]] },
  { a: [97.5, FY(2), 9, 90], L: [[91.2, 0, 14], [91.4, 0.2, 30], [92, TERRACE, 44], [92, TERRACE, 62], [106, TERRACE, 60], [122, TERRACE, 58]] },
];
MIS_L.push({
  id: 'rele', nm: '應援團の、リレー', kind: '走る', sub: '光の輪をくぐって、二人でバトンをつなぐ。正門から、アリーナまで', cp: [79.4, LOW, 112.6, 0], tod: 0.7, T: [115, 140, 180], stay: 1, obj: ['光の輪を、くぐる', '一走　紅'], at: f => f.r && f.r[f.i] ? f.r[f.i] : f.leg < 3 ? RELE[f.leg + 1].a : null,
  cdc: [['S', 'smile', 'つぎの輪は、金色の しるし。\n{run} で、走って。'], ['K', 'cheer', 'かけっこなら、まかせて！'], ['A', 'tease', 'ふふ。……私も、だよ。']],
  on(f) {
    f.leg = 0; f.i = 0; f.r = RELE[0].L; DUO.lock = 1; duoSplit(1, RELE[1].a); f.T = []; addObj({ id: 'rl', x: P.x, y: P.y, z: P.z, r: 0.01, off: true, far: 9999, draw: (o, dt) => { o.x = P.x; o.z = P.z; if (!f.r) return; for (let k = f.i; k < Math.min(f.r.length, f.i + 2); k++) { const q = f.r[k], w = k ? f.r[k - 1] : RELE[f.leg].a, yw = Math.atan2(q[0] - w[0], -(q[2] - w[2])), s = k === f.i ? 1 : 0.6, c = H[f.leg % 2].c; prop('wa', mM(mT(q[0], q[1] + 1.35, q[2]), mY(-yw), mZ(o.t * 0.9), mS(3.3 * s, 3.3 * s, 1.6)), { gc: k === f.i ? [255, 220, 120] : c, glow: k === f.i ? 3 : 1.4, far: 160 }); if (k === f.i) fxAdd({ x: q[0], y: q[1] + 1.35, z: q[2], k: 0, s: 1.6, s1: 1.6, l: 0.05, c: [255, 220, 130], a: 0.16 }); } } }); say([['S', 'smile', 'バトンは、光。……應援團も、見てるよ。'], ['K', 'cheer', 'いっくよー！']], { pr: 2 });
  },
  tick(f, dt) {
    if (f.go) { f.go -= dt; if (f.go <= 0) { f.go = 0; const n = RELE[f.leg + 1]; if (n) duoSplit((f.leg + 1) % 2, n.a); DUO.lock = 1; } }
    if (SM.tt === undefined) SM.tt = 0; const q = f.r[f.i]; if (q) { if (Math.hypot(P.x - q[0], P.z - q[2]) < 1.75 && Math.abs(P.y - q[1]) < 1.7) { f.i++; sfx('mote'); sfx('warp', P.x, P.y + 1, P.z); fxAdd({ x: q[0], y: q[1] + 1.35, z: q[2], k: 1, s: 0.8, s1: 4, l: 0.5, c: [255, 220, 130], a: 1 }); if (f.i >= f.r.length) { if (f.leg >= 3) return true; hudObj('バトンを、わたす', H[(f.leg + 1) % 2].nm + 'の所へ'); } } return false; }
    const m = mateH(); if (Math.hypot(m.P.x - P.x, m.P.z - P.z) < 1.9 && Math.abs(m.P.y - P.y) < 1.4) { f.T.push(ST.story.t); DUO.lock = 0; f.leg++; f.i = 0; f.r = RELE[f.leg].L; duoSwap(true); DUO.lock = 1; sfx('right'); fxSpark(P.x, P.y + 1, P.z, 30, [255, 226, 150], 5); hudShout('バトン、つないだ！', 1); hudObj('光の輪を、くぐる', ['', '二走　蒼', '三走　紅', '四走　蒼'][f.leg]); f.go = f.leg < 3 ? 1.6 : 0; }
    return false;
  },
  off() { DUO.lock = 0; delObj('rl'); duoJoin(true); }, res(f, v) { return [rowT(this, v), ['いちばん速い走者', (() => { const T = [0, ...f.T, v.t], D = [0, 1, 2, 3].map(i => T[i + 1] - T[i]), i = D.indexOf(Math.min(...D)); return ['一走　紅', '二走　蒼', '三走　紅', '四走　蒼'][i] + '（' + D[i].toFixed(1) + ' 秒）'; })()]]; }, nick: (f, v, r) => ['体育祭の、ヒロイン', '廊下は、走らない人', 'バトンを、落とさない人', '応援が、いちばんの人'][r],
});
