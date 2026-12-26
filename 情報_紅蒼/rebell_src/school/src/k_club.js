'use strict';
// ============================================================
//  k_club.js : 部活の心得（入部届）・M&M の小テスト・黙想・生徒手帳・称号
//    入部届を拾うと、その部の技が身につく（CLB.名前 = 1）。いちど身についたら、やり直しても、任務でも、ずっと使える
//    部の名前・校訓・一日の流れ・行事は、学校の公式サイトで確かめた事をもとにした（物語の中では「玉龍学園」）。技と文は、このゲームのための案
//    記録は CLS に入れて、save() が書く（鍵は前と同じ。項目が増えただけ）
// ============================================================
const CLB = {}, CLS = { got: new Set(), ttl: new Set(), cdc: new Set(), msn: {}, mm: 0 };
// [id, 部, 技の名, 技のこと, 部屋（棟・階・名）, 場所の割合 [x, z], 色]
const CLUBS = [
  ['rikujo', '陸上部', '軽い足', '走る足音が、小さくなる', null, [40.6, 'LOW', 66.4], '#ff9a5a'],
  ['kendo', '剣道部', '無音の一本', 'うしろからの一撃が、物音を立てない', ['第1体育館', 1, '剣道場'], [0.86, 0.84], '#7fb2ff'],
  ['oen', '應援團', '大きな声', '体力の上限が、15 増える', ['第1体育館', 2, 'アリーナ'], [0.12, 0.9], '#ff6a7a'],
  ['engeki', '演劇部', '箱の役', '段ボール箱が、あやしまれにくくなる', ['第1体育館', 2, 'アリーナ'], [0.93, 0.12], '#c79bff'],
  ['kyudo', '弓道部', '早い引き', '矢を 4 本多く持てる。引きしぼりも早い', ['弓道場', 1, '弓道場'], [0.8, 0.12], '#a8e08a'],
  ['rugby', 'ラグビー部', '力持ち', '眠らせた敵を、すばやく はこべる', null, [92.2, 'TERRACE', 80.6], '#e8b86a'],
  ['sado', '茶道部', 'すり足', 'しゃがんで歩く足音が消える。眠らせるのも早い', ['1号館', 1, '礼法室'], [0.5, 0.72], '#9fd6a0'],
  ['katei', '家庭部', '手当て', '回復が、1.4 倍になる', ['1号館', 1, '調理室'], [0.62, 0.7], '#ffb0c8'],
  ['shodo', '書道部', '墨のけむり', 'けむりが、大きく長くなる', ['1号館', 3, '書道室'], [0.5, 0.5], '#b8b8d0'],
  ['shashin', '写真部', '長いレンズ', '倍率 12 倍。写した敵のしるしが、消えない', ['本館', 3, '会議室'], [0.5, 0.6], '#8fe0ff'],
  ['hoso', '放送部', 'もう一声', '応援を、1 回多くたのめる', ['本館', 2, '職員室'], [0.9, 0.86], '#ffd76a'],
  ['karuta', '百人一首部', '早取り', 'はじき返しの間が、長くなる', ['本館', 4, '第2図書室'], [0.5, 0.6], '#ff9ab0'],
  ['science', 'サイエンス部', '観測', '相棒の読みが早い。フラスコが 1 つ増える', ['2号館', 1, '化学準備室'], [0.5, 0.5], '#7fe6d0'],
  ['bijutsu', '美術部', '見わたす目', 'レーダーが、広くなる', ['3号館', 3, '美術室'], [0.5, 0.6], '#f0a0e0'],
  ['suiso', '吹奏楽部', '長い息', '息を止められる時間が、長くなる', ['3号館', 3, '音楽室'], [0.12, 0.86], '#a0b8ff'],
  ['suiei', '水泳部', '水の足', '水たまりで、音を立てない', ['第2体育館', 1, '屋内プール'], [0.5, 0.06], '#6fd0ff'],
];
const clubApply = () => { for (const c of CLUBS) CLB[c[0]] = CLS.got.has(c[0]) ? 1 : 0; for (const h of H) h.PL.hpM = hpMax(); SH.arrM = 12 + (CLB.kyudo ? 4 : 0); };
function clubGet(id) {
  const c = CLUBS.find(q => q[0] === id); if (!c || CLS.got.has(id)) return; CLS.got.add(id); clubApply(); const v = ST.story; if (v) v.club = (v.club || 0) + 1; if (id === 'kyudo') SH.arr = SH.hasB ? SH.arrM : 0; if (id === 'science' && SH.hasB) SH.flask = Math.min(4, SH.flask + 1); if (id === 'oen') healBoth(15); sfx('club'); hudBig(c[1] + 'の心得', '「' + c[2] + '」', c[3], 2); save(); storyEvt('club', id);
  if (once('clubT')) say([['S', 'smile', '入部届だ。……その部の\nコツが、書いてあるみたい。'], ['K', 'grin', 'いま、身についた気がする！']]); if (CLS.got.size === CLUBS.length) ttlGet('bukatsu');
}
MD_BUILD.nyubu = b => { b.box(-0.105, -0.148, -0.0015, 0.105, 0.148, 0.0015, '#fffdf4'); b.box(-0.105, 0.112, 0.0016, 0.105, 0.148, 0.0022, '#ffffff', 1); b.box(-0.105, 0.112, -0.0022, 0.105, 0.148, -0.0016, '#ffffff', 1); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) b.box(-0.082, 0.070 - i * 0.030, Math.min(s * 0.0016, s * 0.0020), 0.082 - (i === 4 ? 0.07 : 0), 0.073 - i * 0.030, Math.max(s * 0.0016, s * 0.0020), '#8a93b0'); b.at(mM(mT(0.058, -0.105, s * 0.0018), mX(Math.PI / 2)), q => q.lathe([[-0.0006, 0.020], [0.0006, 0.020], [0.0006, 0.016], [-0.0006, 0.016], [-0.0006, 0.020]], 18, '#d23a3a')); } };
// 物語のとき：まだ拾っていない入部届を、置いておく
function clubSetup() {
  for (const c of CLUBS) { if (c.p || !c[4] && !Array.isArray(c[5])) continue; if (c[4]) { const r = ROOMS.find(q => q.bld === c[4][0] && q.fl === c[4][1] && q.name === c[4][2]); if (!r) { console.warn('入部届の部屋が無い: ' + c[4].join(' ')); continue; } let x = r.x0 + (r.x1 - r.x0) * c[5][0], z = r.z0 + (r.z1 - r.z0) * c[5][1]; const s = navSpot(x, r.y, z, 0, 2.2); if (s) { x = s[0]; z = s[2]; } c.p = [x, r.y + 1.12, z]; } else { const y = c[5][1] === 'LOW' ? LOW : TERRACE; c.p = [c[5][0], y + 1.12, c[5][2]]; } }
}
function clubPut() { clubSetup(); for (const c of CLUBS) { if (!c.p || CLS.got.has(c[0]) || KE.on) continue; const gc = hex3(c[6]); addObj({ id: 'clb_' + c[0], x: c.p[0], y: c.p[1], z: c.p[2], r: 1.7, cone: 1.3, pri: 0.6, far: 40, label: '入部届（' + c[1] + '）', draw: pickDraw('nyubu', 1.35, gc), on: o => { delObj(o.id); fxSpark(o.x, o.y, o.z, 26, gc, 3); clubGet(c[0]); } }); } }

// ---------- 黙想：用具入れの中で「しゃがむ」を おしつづける（中学の、授業の 1 分前の黙想から） ----------
const crHold = () => IN.bot ? !!IN.bot.crouch : IN.dn || !!(IN.pb && IN.pb[1]) || [...TC.btn.values()].some(b => b.n === 'crouch');
function mokuso(dt) {
  if (!crHold() || PL.hidT < 0.5) { if (PL.moku > 0.6) { sfx('moku2'); } PL.moku = 0; return; } const o = PL.moku || 0; PL.moku = o + dt; if (o < 0.6 && PL.moku >= 0.6) { sfx('moku'); hudShout('黙想', 0); if (once('mokuT')) say([['S', 'smile', '授業の前にも、やるよ。\n目を閉じて、一分。']]); storyEvt('moku'); } if (PL.moku > 0.6) { for (const h of H) withHero(h, () => plHeal(dt * 9)); SH.ki = Math.min(100, SH.ki + dt * 3.5); if (ST.story) ST.story.mokuT = (ST.story.mokuT || 0) + dt; }
}

// ---------- M&M の小テスト（朝の 10 分。数学と英語）：1 問ごとに、補給が出る ----------
const MMQ = [
  ['数学', '3 辺が 3・4・5 の三角形は？', ['直角三角形', '正三角形', '二等辺三角形'], 0], ['英語', '「静かに歩く」に近いのは？', ['walk quietly', 'run away', 'talk loudly'], 0], ['数学', '(−3) × (−4) は？', ['−12', '12', '−7'], 1], ['英語', '「屋上」は英語で？', ['basement', 'hallway', 'rooftop'], 2], ['数学', '分速 60 m で 5 分。何 m？', ['12 m', '300 m', '3000 m'], 1], ['英語', '「見つかった」は？　I was ___.', ['found', 'find', 'finding'], 0],
  ['数学', '2 の 5 乗は？', ['10', '25', '32'], 2], ['英語', 'shadow の意味は？', ['影', '光', '音'], 0], ['数学', '半径 2 の円の面積は？', ['4π', '2π', '8π'], 0], ['英語', '「息を止める」は？　hold your ___', ['hand', 'breath', 'head'], 1], ['数学', 'x² ＝ 49。正の x は？', ['6', '7', '9'], 1], ['英語', 'library の意味は？', ['実験室', '体育館', '図書室'], 2],
  ['数学', '時速 72 km は、秒速 何 m？', ['20 m', '36 m', '12 m'], 0], ['英語', '「的」は英語で？', ['arrow', 'target', 'string'], 1], ['数学', '1 から 10 までの和は？', ['45', '50', '55'], 2], ['英語', 'patience の意味は？', ['しんぼう強さ', '患者の数', '場所'], 0], ['数学', '角度 45°の直角三角形。高さと底辺は？', ['同じ長さ', '高さが 2 倍', '底辺が 2 倍'], 0], ['英語', '「放課後」は？　___ school', ['before', 'after', 'during'], 1],
];
const MMS = { q: null, s: 0, w: 0, cur: 0 };
function mmObj(id, x, y, z) { const v = ST.story; if (!v || (v.sn || {})['mm_' + id]) return; addObj({ id: 'mm_' + id, x, y: y + 0.55, z, r: 1.8, cone: 1.3, pri: 0.5, label: 'M&M の小テスト（補給箱）', draw: mmDraw, on: () => mmOpen('mm_' + id) }); }
function mmDraw(o, dt) { prop('mmbox', mAt(o.x, o.y - 0.55, o.z, 0.5, 0, 0), { sh: 1, rim: 0.4 }); pickGlow(o.x, o.y + 0.35, o.z, dt, 0.5); }
MD_BUILD.mmbox = b => { b.box(-0.30, 0.0, -0.22, 0.30, 0.34, 0.22, '#3d6fb8'); b.box(-0.32, 0.34, -0.24, 0.32, 0.41, 0.24, '#f4f0e2'); b.box(-0.20, 0.10, -0.226, 0.20, 0.27, -0.220, '#ffffff'); for (const [x, c] of [[-0.10, '#d8483e'], [0.02, '#e8a020'], [0.13, '#2f8a5a']]) b.box(x - 0.036, 0.135, -0.231, x + 0.036, 0.235, -0.226, c); for (const s of [-1, 1]) b.box(s * 0.30 - 0.012, 0.18, -0.07, s * 0.30 + 0.012, 0.23, 0.07, '#f4f0e2'); };
function mmOpen(id) {
  const L = MMQ.map((q, i) => i).filter(i => i !== MMS.last), k = L[Math.floor(Math.random() * L.length)], q = MMQ[k]; MMS.last = k; MMS.q = q; MMS.id = id; MMS.w = 0; MMS.cur = 0;
  panelOpen('<h3>M&amp;M の小テスト</h3><p>朝の十分、数学と英語。<b>' + q[0] + '</b></p><p class="mmq">' + q[1] + '</p><div class="mma">' + q[2].map((s, i) => '<button class="bt" data-k="' + i + '"><small>' + (i + 1) + '</small>' + s + '</button>').join('') + '</div><button class="bt" id="piX">やめておく</button>', { tick: mmTick, key: e => { const n = /^(Digit|Numpad)([1-3])$/.exec(e.code); if (n) mmHit(+n[2] - 1); else if (e.code === 'Escape' || e.code === 'Backspace') panelClose(); else if (/Arrow(Up|Down)|KeyW|KeyS/.test(e.code)) mmCur(/Up|KeyW/.test(e.code) ? -1 : 1); else if (e.code === 'Enter' || e.code === 'KeyE') mmHit(MMS.cur); }, pad: i => { if (i === 12 || i === 13) mmCur(i === 12 ? -1 : 1); else if (i === 0) mmHit(MMS.cur); else if (i === 1 || i === 9) panelClose(); } });
  for (const b of document.querySelectorAll('.mma button')) b.onclick = () => mmHit(+b.dataset.k); $('piX').onclick = panelClose; mmCur(0);
}
function mmCur(d) { MMS.cur = (MMS.cur + d + 3) % 3; document.querySelectorAll('.mma button').forEach((b, i) => b.classList.toggle('pri', i === MMS.cur && IN.kind !== 'touch')); }
function mmHit(k) { if (MMS.w > 0) return; const ok = k === MMS.q[3], B = document.querySelectorAll('.mma button'); B.forEach((b, i) => { b.classList.remove('pri'); b.classList.toggle('ok', i === MMS.q[3]); b.classList.toggle('ng', i === k && !ok); }); sfx(ok ? 'right' : 'wrong'); MMS.ok = ok; MMS.w = ok ? 0.9 : 1.6; }
function mmTick(dt) {
  if (MMS.w <= 0) return; MMS.w -= dt; if (MMS.w > 0) return; const ok = MMS.ok; panelClose(); delObj(MMS.id); once(MMS.id); if (ok) { CLS.mm++; if (ST.story) ST.story.mm = (ST.story.mm || 0) + 1; if (CLS.mm >= 6) ttlGet('mm'); }
  if (SH.hasB) SH.arr = Math.min(SH.arrM, SH.arr + (ok ? 6 : 3)); if (SH.lens && ok) { SH.nemu = Math.min(5, SH.nemu + 2); SH.kabu = Math.min(3, SH.kabu + 1); } SH.smoke = Math.min(3, SH.smoke + 1); healBoth(ok ? 40 : 20); sfx('pick'); toast(ok ? 'せいかい！　補給をもらった' : 'おしい！　少しだけ、補給をもらった', (SH.hasB ? '矢・' : '') + 'けむり' + (SH.lens && ok ? '・眠りの矢・鏑矢' : '') + '・体力'); if (ok && once('mmT')) say([['K', 'joy', 'やった！　せいかい！'], ['A', 'smile', '毎朝の、つみかさねだね。']]);
}

// ---------- 称号 ----------
const TTL = {
  kage: ['影わたり', '本編で、一度も見つからずに、灯を三つ ともした'], sharp: ['百発百中', '望遠の矢を、つづけて 10 本 命中させた'], far: ['遠見の弓', '100 m より遠い敵に、矢を当てた'], duo: ['息ぴったり', '二人同時の一射を、5 回 決めた'], hako: ['箱の達人', '箱で、敵の目を 5 回やりすごした'], nemuri: ['子守歌', '敵を 12 体、眠らせた'], stash: ['おかたづけ', '眠らせた敵を、6 体かくした'], hush: ['息をひそめて', '用具入れの前で、敵を 3 回やりすごした'], cut: ['のろし消し', '通報を、5 回止めた'], bukatsu: ['全部、入部', '十六の部の心得を、ぜんぶ身につけた'], mm: ['朝の十分', 'M&M の小テストに、6 問 正解した'], codec: ['おしゃべり', '通信の話を、40 個 聞いた'], ikki: ['屋上の決闘', '遠見の兵に、一度も当てられずに勝った'], photo: ['決定的瞬間', '写真を 12 枚 のこした'], moku: ['立腰・黙想', '合わせて 60 秒、黙想した'], hatsu: ['潑溂', '任務を、ひとつ S でやりとげた'], yaku: ['躍進', '任務を、五つ S でやりとげた'], reiro: ['玲瓏', '任務を、すべて S でやりとげた'],
};
function ttlGet(id) { if (!TTL[id] || CLS.ttl.has(id)) return; CLS.ttl.add(id); save(); sfx('club'); toast('称号「' + TTL[id][0] + '」', TTL[id][1], 5); }
function ttlTick() {                                         // 0.1 秒ごと（storyTick から）
  const v = ST.story; if (!v || KE.on) return; if ((v.boxed || 0) >= 5) ttlGet('hako'); if ((v.lull || 0) + (v.neru || 0) >= 12) ttlGet('nemuri'); if ((v.stash || 0) >= 6) ttlGet('stash'); if ((v.hush || 0) >= 3) ttlGet('hush'); if ((v.cut || 0) >= 5) ttlGet('cut'); if ((v.duo || 0) >= 5) ttlGet('duo'); if ((v.far || 0) >= 100) ttlGet('far'); if ((v.mokuT || 0) >= 60) ttlGet('moku'); if (PHO.L.length >= PHO.M) ttlGet('photo'); if (!v.mix && !(v.found > 0) && (v.lamps || 0) >= 3) ttlGet('kage'); if (CLS.cdc.size >= 40) ttlGet('codec');
}

// ---------- 生徒手帳（メニューから） ----------
const TECHO = { tab: 0 }, TECHO_T = ['校訓と、一日', '学園めも', '部活の心得', '称号', '決定的瞬間'];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function techoDraw() {
  const b = $('techoB'), t = TECHO.tab; document.querySelectorAll('#techoT button').forEach((q, i) => q.classList.toggle('sel', i === t)); let h = '';
  if (t === 0) h = '<div class="tk1"><div class="kk"><b>潑溂</b><b>躍進</b><b>玲瓏</b></div><div><h3>校訓</h3><p>玲瓏は、玉がふれあって、冴えた音でひびくさま。「玉龍」の名は、この地にあった玉龍山 福昌寺から。五百年つづいた、学問のお寺だった。</p><h3>一日の流れ（中学）</h3><table class="tt">' + [['8:10', '登校。門で立ち止まって、門礼'], ['8:20', 'M&amp;M（火・木 数学／水・金 英語）'], ['8:45', '授業。二分前に着席、一分前に黙想'], ['12:35', '昼食と、昼休み　<i>← いま、ここで止まっている</i>'], ['13:20', '清掃。「清掃は、心磨きの時間」'], ['13:35', '午後の授業'], ['15:30', '帰りの会。部活か、下校（門礼）']].map(q => '<tr><td>' + q[0] + '</td><td>' + q[1] + '</td></tr>').join('') + '</table><h3>一年の行事</h3><p>対面式・一日遠足・玉中戦・勧学祭・体育祭・クラスマッチ・芸術鑑賞会・昇龍祭・ないごてフェス・玲瓏戦・共通テスト激励会・卒業式</p></div></div>';
  else if (t === 1) h = memoHtml();
  else if (t === 2) h = '<p class="note">学園のあちこちに置かれた「入部届」を拾うと、身につく。　' + CLS.got.size + ' / ' + CLUBS.length + '</p><div class="tg">' + CLUBS.map(c => { const g = CLS.got.has(c[0]); return '<div class="' + (g ? 'on' : '') + '" style="--c:' + c[6] + '"><b>' + c[1] + '</b><span>' + (g ? '「' + c[2] + '」' + c[3] : '入部届は、' + (c[4] ? (c[4][0] === '2号館' ? '理科棟' : c[4][0] === c[4][2] ? '' : c[4][0]) + (c[4][0] === c[4][2] ? '' : 'の') + c[4][2] : c[0] === 'rikujo' ? 'グラウンド' : '第1体育館の外のテラス')) + '</span></div>'; }).join('') + '</div>';
  else if (t === 3) h = '<div class="tg">' + Object.keys(TTL).map(k => { const g = CLS.ttl.has(k); return '<div class="' + (g ? 'on' : '') + '"><b>' + (g ? TTL[k][0] : '？？？') + '</b><span>' + TTL[k][1] + '</span></div>'; }).join('') + '</div>';
  else h = PHO.L.length ? '<div class="tp">' + PHO.L.slice().reverse().map(p => '<figure><img src="' + p.u + '" alt=""><figcaption>' + esc(p.c) + '</figcaption></figure>').join('') + '</div>' : '<p class="note">望遠レンズをのぞいて {act} をおすと、写真が残る。遠くの一撃も、自動で写る。</p>'.replace('{act}', '「' + kn('act') + '」');
  b.innerHTML = h; b.scrollTop = 0;
}
function techoInit() { $('techoT').innerHTML = TECHO_T.map((s, i) => '<button data-i="' + i + '" type="button">' + s + '</button>').join(''); for (const b of document.querySelectorAll('#techoT button')) b.onclick = () => { TECHO.tab = +b.dataset.i; sfx('btn'); techoDraw(); }; }
