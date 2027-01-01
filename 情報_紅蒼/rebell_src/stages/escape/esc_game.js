// ===== x_escape.js =====

// ============================================================
//  x_escape.js : REBELL 外伝（第3章と第4章のあいだ。帝国の城からの脱出）
//  校内探索の校舎を、玉龍帝国の城として使うステルスゲーム。
//  ・主人公の姿が見える第三者視点（2026-12-31 の要望。それまでは 1 人称）。姿は esc_hime.js（モデル・動き・顔）、うしろから追うカメラは esc_cam.js。見つかり方や当たり判定は、いままでどおり P（足もとの場所）だけで決まる
//  ・見張り（帝国兵）が巡回する。視界に入ると気づかれ、気づかれきると追ってくる。振り切って隠れると、もとの巡回に戻る
//  ・三つの鍵（執務室・機兵の工房・練兵場）を集めると、正門の結界が解ける
//  ・題も前置きも出さずに、読みこんだらすぐ始まる。主人公の名前は、まだ明かさない（札は「？？？」。2026-12-06 の要望）
//  ・城で働く名もない人たちと話せる（x_escape_talk.js）。亥の刻の鐘のあとは、正体の分からない「何か」がさまよう（x_escape_dread.js）
//  ・指（スマホ・タブレット）とゲームパッドでも遊べる（esc_touch.js。2026-12-07）
//  tools/make_escape.py が、校内探索.html にこのファイルと x_escape_talk.js・x_escape_dread.js・esc_touch.js を差しこんで hime_escape.html を作る
// ============================================================
const ESC_ME = '？？？';                       // 主人公の札。名前も身分も、この外伝の中では文字にしない
const ESC = {
  on: true, speaker: ESC_ME, phase: 0, docs: 0, docN: 0, busy: false, crouch: false, alert: 0, ready: false, won: false,
  guards: [], t: 0, noiseT: 0, caughtN: 0, sayQ: [], beatT: 0, embedded: false,
  lv: 0, lvT: 0, hp: 3, ifr: 0, hitK: 0, kb: null, hidden: null, carry: null, bag: { s: 0, c: 0 }, cloakT: 0, clouds: [], bomb: null, got: [], pf: 0,
  stat: { al: 0, dn: 0, sm: 0, ck: 0, ps: 0, wr: 0, pr: 0 }, drones: [], spots: [], items: [], pass: [], lastSeen: null,      // pr = 短刀で受け流した回数（2026-12-08）
  tk: 0, ev: 0, talk: null, p3T: 0, rushT: 0,      // tk = 話した相手（ビット）　ev = 起きた出来事（1 = 亥の刻の鐘・2 = 廊下で「あの人」を見た・4 = 倉で手を引かれた。esc_kinji.js）　p3T = 鍵が三つそろってからの秒数　rushT = 工房へ駆けつけてくるまでの知らせ
};
const ESC_SAVE = 'rebell_hime_escape_v1';
// 城としての呼び名（表札・地図・現在地の表示に使う。当たり判定や部屋の区別には、もとの名前をそのまま使う）
//   城の主は、本編の会話と同じ「帝王」と呼ぶ（「皇帝の執務室」だったのを、2026-12-07 に「帝王の執務室」へそろえた）
const ESC_NAMES = {
  '本館': '本城', '1号館': '兵舎', '2号館': '研究棟', '3号館': '武器庫棟', '交龍館': '謁見の館', '第1体育館': '練兵場', '第2体育館': '水牢',
  '芸術棟': '宝物庫', '弓道場': '射場', '部室棟': '倉庫', '部室': '倉庫', '渡り廊下': '空中回廊', '2F渡り廊下': '空中回廊', '屋外': '城内',
  '図書準備室': '幽閉の間', '図書室': '禁書庫', '第2図書室': '記録庫', '校長室': '帝王の執務室', '職員室': '騎士の詰所', '事務室': '徴税の間',
  '応接室': '謁見の控え', '会議室': '軍議の間', '放送室': '伝令室', '保健室': '療養室', '印刷室': '布告の刷り場', '心の教室': '懺悔室', '主事室': '番兵の部屋',
  '玄関': '城の玄関', '昇降口': '通用口', '物理地学実験室': '機兵の工房', '物理・地学準備室': '工房の倉', '物理・地学講義室': '機兵の講堂',
  '化学実験室': '錬成室', '化学準備室': '薬品庫', '生物実験室': '標本室', '生物準備室': '標本庫', '生物講義室': '標本の講堂', '理科準備室': '器具庫', '中学理科室': '見習いの錬成室',
  '視聴覚室': '監視の間', '視聴覚準備室': '監視の控え', '中学会議室': '小軍議の間', '生徒支援室': '尋問室', 'アリーナ': '練兵場', '多目的ホール': '地下の広間',
  '体育教官室': '教練長の部屋', '体育館昇降口（2階テラス）': '練兵場のテラス', 'トレーニング室': '鍛錬の間', '剣道場': '剣の間', '柔道場': '組み手の間',
  'WC': '厠', 'WC（女子）': '厠', 'WC（男子）': '厠', '更衣室': '着替えの間', '更衣室（女子）': '着替えの間', '更衣室（男子）': '着替えの間', '器具庫': '武具庫',
  'ラウンジ': '控えの広間', '駐車場': '馬車置き場', 'ポンプ室': '井戸の小屋', '育龍館': '離宮', '食堂': '兵の食堂', '女浴室': '湯殿', '男浴室': '湯殿', '教師控室': '騎士の控え',
  '和室': '畳の間', '和室（大広間）': '畳の大広間', 'ホール': '広間', '第2グラウンド': '第二閲兵場', '野球場': '騎馬の稽古場', 'テニスコート': '槍の稽古場', 'ソフトテニスコート': '槍の稽古場',
  '正門': '正門', '東門': '東門', '中庭': '中庭', 'グラウンド': '閲兵場', '校訓碑': '帝国の碑', '自転車置場': '馬つなぎ場', '屋内プール': '水牢',
  '調理室': '兵の炊事場', '家庭科準備室': '糧食庫', '礼法室': '儀礼の間', '被服室': '軍衣の間', '生徒会室': '伝令の詰所', '技術室': '武具の修繕場', '技術準備室': '修繕の倉',
  '外国語教室': '暗号の間', '外国語準備室': '暗号の控え', '書道室': '布告の書き場', '書道準備室': '墨の倉', 'パソコン室': '記録の機械室', 'パソコン準備室': '機械の倉',
  '進路資料室': '配属の記録庫', '進路指導室': '配属の間', '講義室A': '兵の講堂', '講義室B': '兵の講堂', '家庭科室': '糧食の間', '理科室': '火薬の間', '音楽室': '軍楽の間',
  '美術室': '紋章の工房', '多目的教室Ⅰ': '武器庫', '多目的教室Ⅱ': '武器庫', 'ピロティ': '馬車だまり', '安田ホール': '謁見の間', '玄関ホール': '謁見の館の玄関',
  '学習室A': '書記の間', '学習室B': '書記の間', '地歴・公民科講義室': '戦史の講堂', '地歴公民科準備室': '戦史の倉', '吹奏楽部 部室': '軍楽の倉', '廊下': '回廊', '階段': '階段',
  '鹿児島玉龍高等学校': '玉龍帝国', '鹿児島玉龍中学校': '玉龍帝国', '鹿児島玉龍': '玉龍帝国',
};
ESC.name = function (t) {
  if (typeof t !== 'string') return t;
  if (ESC_NAMES[t]) return ESC_NAMES[t];
  if (/^[1-3]-[A-D1-6]$/.test(t) || /^[1-3]年[A-D1-6]組$/.test(t)) return '兵の寝所';
  return t;
};
ESC.label = function (r) { return isOut(r) ? ESC.name(r.name) : ESC.name(r.bld) + ' ' + r.fl + '階 ／ ' + ESC.name(r.name); };

// ---------- 目標 ----------
// phase 0〜2 = 鍵を取りに行く、3 = 正門へ。pos は nav ができたあとで、歩ける場所に寄せる
const ESC_OBJ = [
  { name: '帝王の執務室', where: '本城 1階', x: 120, y: 0.15, z: 15, item: '帝国の印章' },
  { name: '機兵の工房', where: '研究棟 4階', x: 136, y: 10.95, z: -17, item: '工房の鍵' },
  { name: '練兵場', where: '練兵場 2階', x: 134, y: 0.45, z: 58, item: '騎士団の鍵' },
  { name: '正門', where: '城の南', x: 79.5, y: -4.2, z: 116.5, item: '' },
];
const ESC_START = { x: 102, y: 10.95, z: 15, yaw: 0 };
const ESC_BOUND = { x0: -5, x1: 150.0, z0: -29.5, z1: 119.5, gateZ: 111.5 };

// ---------- 歩ける場所の網（nav）----------
// 0.5m の格子で、スタート地点から歩いて行ける場所をたどる（collide で、遊ぶ人と同じ決まりで歩けるかを確かめる）。見張りの道さがしに使う
const NV = { c: 0.5, x0: -6, z0: -31, W: 316, H: 306, map: new Map(), x: [], y: [], z: [], ix: [], iz: [], adj: [], q: [], qi: 0, done: false, seeded: false };
const nvKey = (ix, iz, yq) => (yq * 512 + iz) * 512 + ix;
function nvFind(ix, iz, y) {
  const yq = Math.round((y + 6) * 2);
  for (let d = 0; d < 3; d++) {
    const i = NV.map.get(nvKey(ix, iz, yq + (d === 0 ? 0 : d === 1 ? -1 : 1)));
    if (i !== undefined && Math.abs(NV.y[i] - y) < 0.45) return i;
  }
  return -1;
}
function nvAdd(ix, iz, x, y, z) {
  const i = NV.x.length;
  NV.x.push(x); NV.y.push(y); NV.z.push(z); NV.ix.push(ix); NV.iz.push(iz); NV.adj.push(-1, -1, -1, -1);
  NV.map.set(nvKey(ix, iz, Math.round((y + 6) * 2)), i); NV.q.push(i);
  return i;
}
const NV_D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const _np = { x: 0, y: 0, z: 0 }, _no = { floor: 0, ceil: 0 };
// node i から dir の向きのとなりへ歩けるか。歩けたら、着いた場所（_np）を返す
function nvStep(i, d) {
  const ix = NV.ix[i] + NV_D[d][0], iz = NV.iz[i] + NV_D[d][1];
  if (ix < 0 || iz < 0 || ix >= NV.W || iz >= NV.H) return false;
  const tx = NV.x0 + ix * NV.c, tz = NV.z0 + iz * NV.c;
  if (tx < ESC_BOUND.x0 || tx > ESC_BOUND.x1 || tz < ESC_BOUND.z0 || tz > ESC_BOUND.z1) return false;
  _np.x = NV.x[i]; _np.y = NV.y[i]; _np.z = NV.z[i];
  for (let s = 4; s >= 1; s--) {
    _np.x += (tx - _np.x) / s; _np.z += (tz - _np.z) / s;
    collide(_np, _no);
    if (_no.floor > _np.y + STEPUP + 0.01 || _no.floor < _np.y - 0.62 || _no.ceil - _no.floor < PH) return false;
    _np.y = _no.floor;
  }
  return Math.hypot(_np.x - tx, _np.z - tz) <= 0.3;
}
function nvSeed(x, y, z) {
  const p = { x, y, z }, o = { floor: 0, ceil: 0 }; collide(p, o);
  const ix = Math.round((p.x - NV.x0) / NV.c), iz = Math.round((p.z - NV.z0) / NV.c);
  if (nvFind(ix, iz, o.floor) < 0) nvAdd(ix, iz, p.x, o.floor, p.z);
}
// 少しずつ進める（ms ミリ秒だけ）。終わったら true
function nvBuild(ms) {
  if (NV.done) return true;
  if (!NV.seeded) { NV.seeded = true; nvSeed(ESC_START.x, ESC_START.y, ESC_START.z); for (const o of ESC_OBJ) nvSeed(o.x, o.y, o.z); }
  const t0 = performance.now();
  while (NV.qi < NV.q.length) {
    const i = NV.q[NV.qi++];
    for (let d = 0; d < 4; d++) {
      if (!nvStep(i, d)) continue;
      const ix = NV.ix[i] + NV_D[d][0], iz = NV.iz[i] + NV_D[d][1];
      let j = nvFind(ix, iz, _np.y);
      if (j < 0) j = nvAdd(ix, iz, _np.x, _np.y, _np.z);
      NV.adj[i * 4 + d] = j;
    }
    if ((NV.qi & 63) === 0 && performance.now() - t0 > ms) return false;
  }
  NV.done = true; NV.q = null;
  return true;
}
function nvNear(x, y, z, rad) {
  const cx = Math.round((x - NV.x0) / NV.c), cz = Math.round((z - NV.z0) / NV.c), R = Math.ceil((rad || 3) / NV.c);
  let best = -1, bd = 1e9;
  for (let r = 0; r <= R && best < 0; r++) {
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) {
      if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue;
      const i = nvFind(cx + a, cz + b, y); if (i < 0) continue;
      const d = Math.hypot(NV.x[i] - x, NV.z[i] - z); if (d < bd) { bd = d; best = i; }
    }
  }
  return best;
}
// A*（8 方向。ななめは、たて・よこの両方から回りこめるときだけ）。見つからなければ null
const NVH = { heap: [], g: new Map(), from: new Map() };
function nvPath(a, b, cap, walking = false) {
  if (a < 0 || b < 0) return null;
  if (a === b) return [a];
  const g = NVH.g, from = NVH.from, heap = NVH.heap; g.clear(); from.clear(); heap.length = 0;
  const bx = NV.x[b], by = NV.y[b], bz = NV.z[b];
  const hh = i => Math.hypot(NV.x[i] - bx, NV.z[i] - bz) + Math.abs(NV.y[i] - by) * 1.5;
  const push = (f, i) => { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; const t = heap[p]; heap[p] = heap[k]; heap[k] = t; k = p; } };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = k * 2 + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; const t = heap[m]; heap[m] = heap[k]; heap[k] = t; k = m; } }
    return top;
  };
  g.set(a, 0); push(hh(a), a);
  let n = 0; const A = NV.adj; cap = cap || 30000;
  while (heap.length && n++ < cap) {
    const [f, i] = pop(), gi = g.get(i);
    if (f > gi + hh(i) + 1e-6) continue;
    if (i === b) { const path = [b]; let k = b; while (k !== a) { k = from.get(k); path.push(k); } return path.reverse(); }
    const e = A[i * 4], w = A[i * 4 + 1], s = A[i * 4 + 2], nn = A[i * 4 + 3];
    const rel = (j, c) => { if (j < 0) return; const ng = gi + c; const og = g.get(j); if (og === undefined || ng < og - 1e-6) { if (walking && !escAtlasStep(i,j)) return; g.set(j, ng); from.set(j, i); push(ng + hh(j), j); } };
    rel(e, 0.5); rel(w, 0.5); rel(s, 0.5); rel(nn, 0.5);
    const dg = (p, q, dp, dq) => { if (p < 0 || q < 0) return; const j = A[p * 4 + dq]; if (j >= 0 && A[q * 4 + dp] === j && Math.abs(NV.y[j] - NV.y[i]) < 0.2) rel(j, 0.707); };
    dg(e, s, 0, 2); dg(e, nn, 0, 3); dg(w, s, 1, 2); dg(w, nn, 1, 3);
  }
  return null;
}
// 2 点のあいだに壁や床がないか（見通し）
function escLos(x0, y0, z0, x1, y1, z1) {
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, d = Math.hypot(dx, dy, dz), n = Math.max(1, Math.ceil(d / 0.3)), a = SOL.a;
  for (let i = 1; i < n; i++) {
    const t = i / n, x = x0 + dx * t, y = y0 + dy * t, z = z0 + dz * t;
    if (y < terrainY(x, z)) return false;
    const l = GRID.get((Math.floor(x / CELL) + 2048) * 4096 + (Math.floor(z / CELL) + 2048));
    if (!l) continue;
    for (let j = 0; j < l.length; j++) { const o = l[j] * 6; if (x > a[o] && x < a[o + 3] && y > a[o + 1] && y < a[o + 4] && z > a[o + 2] && z < a[o + 5]) return false; }
  }
  return true;
}

// ---------- 見張り ----------
// 巡回の定義。pts = [x, y, z] のならび（歩ける場所に寄せて、A* でつなぐ）。loop = 1 で一周、なければ行って帰る。post = 立ち番（look = 首をふる中心の向き[度]と幅）
const cor = (bld, fl, inset) => {            // その階のいちばん長い廊下の両はし
  let best = null, bl = 0;
  for (const r of ROOMS) { if (r.name !== '廊下' || r.bld !== bld || r.fl !== fl) continue; const l = Math.max(r.x1 - r.x0, r.z1 - r.z0); if (l > bl) { bl = l; best = r; } }
  if (!best) return null;
  const r = best, k = Math.min(inset || 2.5, bl * 0.3);
  return r.x1 - r.x0 >= r.z1 - r.z0 ? [[r.x0 + k, r.y, (r.z0 + r.z1) / 2], [r.x1 - k, r.y, (r.z0 + r.z1) / 2]] : [[(r.x0 + r.x1) / 2, r.y, r.z0 + k], [(r.x0 + r.x1) / 2, r.y, r.z1 - k]];
};
function escGuardDefs() {
  const D = [], add = (o) => { if (o.pts && o.pts.length) D.push(o); };
  // 本城：4 階から 1 階まで、各階の回廊にひとり。1 階の玄関に立ち番
  add({ pts: [[126.5, 10.95, 9], [140, 10.95, 9]], wait: 2.6, t0: 0.5 });
  add({ pts: cor('本館', 3), wait: 1.6, t0: 0.2 });
  add({ pts: cor('本館', 2), wait: 1.6, t0: 0.7 });
  add({ pts: cor('本館', 1), wait: 2.0, t0: 0.0 });
  add({ pts: [[134, 0.15, 15]], post: 1, look: [0, 70] });
  // 中庭：一周する二人
  add({ pts: [[114, 0, -10], [144, 0, -10], [144, 0, 4], [114, 0, 4]], loop: 1, wait: 0.6 });
  add({ pts: [[144, 0, 4], [114, 0, 4], [114, 0, -10], [144, 0, -10]], loop: 1, wait: 0.6 });
  // 研究棟：1・3・4 階の回廊。工房の中に立ち番
  add({ pts: cor('2号館', 1), wait: 1.8, t0: 0.3 });
  add({ pts: cor('2号館', 3), wait: 1.8, t0: 0.6 });
  add({ pts: cor('2号館', 4, 6), wait: 2.4, t0: 0.1 });
  add({ pts: [[126, 10.95, -17]], post: 1, look: [90, 60] });
  // 空中回廊と練兵場のテラス
  add({ pts: [[92.4, 3.75, 14], [92.4, 3.75, 35]], wait: 2.0 });
  add({ pts: [[92, 0.45, 44], [92, 0.45, 88]], wait: 2.0, t0: 0.5 });
  // 練兵場の中：一周する二人
  add({ pts: [[102, 0.45, 44], [136, 0.45, 44], [136, 0.45, 72], [102, 0.45, 72]], loop: 1, wait: 0.8 });
  add({ pts: [[136, 0.45, 72], [102, 0.45, 72], [102, 0.45, 44], [136, 0.45, 44]], loop: 1, wait: 0.8 });
  // 閲兵場（グラウンド）と正門
  add({ pts: [[14, -4.2, 28], [72, -4.2, 28], [72, -4.2, 62], [14, -4.2, 62]], loop: 1, wait: 0.5 });
  add({ pts: [[70, -4.2, 92], [16, -4.2, 92], [16, -4.2, 70], [70, -4.2, 70]], loop: 1, wait: 0.5 });
  add({ pts: [[58, -4.2, 105], [84, -4.2, 105]], wait: 2.5 });
  add({ pts: [[79.5, -4.2, 109.5]], post: 1, look: [0, 75] });
  // 鍵を二つ取ると、幽閉の間が空だと気づかれて、見張りが増える（from = その数の鍵を取ってから出てくる）
  { const c = cor('本館', 1); if (c) add({ pts: [c[1], c[0]], wait: 1.2, t0: 0.4, from: 2 }); }
  add({ pts: [[92, 0.45, 88], [92, 0.45, 44]], wait: 1.5, from: 2 });
  add({ pts: [[20, -4.2, 34], [66, -4.2, 88]], wait: 1.5, from: 2 });
  add({ pts: [[66, -4.2, 34], [20, -4.2, 88]], wait: 1.5, t0: 0.5, from: 2 });
  add({ pts: [[84, -4.2, 105], [58, -4.2, 105]], wait: 2.0, t0: 0.3, from: 2 });
  add({ pts: [[120, 0, -11], [138, 0, 5]], wait: 1.5, from: 2 });
  // 鍵が三つそろうと、閲兵場の機兵が動きだす。どこにいても、ゆっくり追ってくる。一体では終わらず、時間がたつと二体め・三体めも目をさます（late = そろってからの秒数）
  add({ pts: [[44, -4.2, 25.2]], post: 1, look: [180, 0], from: 3, hunter: 1, late: 5 });
  add({ pts: [[38, -4.2, 25.2]], post: 1, look: [180, 0], from: 3, hunter: 1, late: 70 });
  add({ pts: [[50, -4.2, 25.2]], post: 1, look: [180, 0], from: 3, hunter: 1, late: 140 });
  return D;
}
function escMakeGuards() {
  ESC.guards = [];
  for (const d of escGuardDefs()) {
    const idx = d.pts.map(p => nvNear(p[0], p[1], p[2], 5)).filter(i => i >= 0);
    if (!idx.length) continue;
    // 巡回の道すじ（区間ごとの道）を、先に作っておく
    const legs = [];
    if (!d.post && idx.length > 1) {
      const n = idx.length, m = d.loop ? n : n - 1;
      let ok = true;
      for (let k = 0; k < m; k++) { const p = nvPath(idx[k], idx[(k + 1) % n], 120000); if (!p) { ok = false; break; } legs.push(p); }
      if (!ok) continue;
    }
    const g = { d, idx, legs, post: !!d.post || idx.length < 2, home: idx[0], from: d.from || 0, hunter: !!d.hunter, late: d.late || 0 };
    escResetGuard(g); ESC.guards.push(g);
  }
}
// まだ出てこない見張り・まだ眠っている機兵
const escOff = g => g.from > ESC.phase || (g.late > 0 && ESC.p3T < g.late);
function escResetGuard(g) {
  const i = g.home;
  g.x = NV.x[i]; g.y = NV.y[i]; g.z = NV.z[i]; g.st = 'patrol'; g.susp = 0; g.lost = 0; g.seen = false; g.t = (g.d.t0 || 0) * 3; g.ph = 0; g.sp = 0;
  g.leg = 0; g.dir = 1; g.path = g.post ? null : g.legs[0]; g.pi = 0; g.wait = g.t; g.repT = 0; g.stuck = 0; g.last = -1; g.sx = g.x; g.sz = g.z;
  g.yaw = g.post ? (g.d.look ? g.d.look[0] * Math.PI / 180 : 0) : 0;
  if (g.path && g.path.length > 1) g.yaw = Math.atan2(NV.x[g.path[1]] - g.x, -(NV.z[g.path[1]] - g.z));
  g.downT = 0; g.stash = null; g.found = null; g.body = null; g.daze = 0; g.wind = 0; g.cd = 0; g.knowHide = null; g.sweep = 0; g.check = null; g.spK = 1; g.inv = 0; g.back = 0; g.peeked = 0;
  g.woke = 0; g.rush = 0; g.hy = 0; g.stag = 0;
}
const angD = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const _gp = { x: 0, y: 0, z: 0 }, _go = { floor: 0, ceil: 0 };
// 道（g.path）にそって進む。着いたら true
function escMove(g, sp, dt, turn) {
  if (g.spK !== undefined) sp *= g.spK;
  const p = g.path;
  if (!p || g.pi >= p.length) { g.sp = 0; return true; }
  let i = p[g.pi], dx = NV.x[i] - g.x, dz = NV.z[i] - g.z, d = Math.hypot(dx, dz);
  while (d < 0.28 && g.pi < p.length - 1) { g.pi++; i = p[g.pi]; dx = NV.x[i] - g.x; dz = NV.z[i] - g.z; d = Math.hypot(dx, dz); }
  if (d < 0.2 && g.pi >= p.length - 1) { g.pi = p.length; g.sp = 0; return true; }
  const ty = Math.atan2(dx, -dz), da = angD(ty, g.yaw), mt = (turn || 5) * dt;
  g.yaw += clamp(da, -mt, mt);
  const k = Math.abs(da) > 1.2 ? 0.25 : 1, st = Math.min(d, sp * k * dt);
  _gp.x = g.x + dx / d * st; _gp.z = g.z + dz / d * st; _gp.y = g.y;
  collide(_gp, _go);
  g.x = _gp.x; g.z = _gp.z; g.y = Math.abs(_go.floor - g.y) < 0.7 ? _go.floor : NV.y[i];
  g.sp = sp * k; g.ph += dt * sp * 2.6;
  return false;
}
function escGoto(g, node, cap) {
  // いま向かっている点がすぐそばなら、そこから先を引き直す（階段の途中で、となりの段の点を拾って引っかからないように）
  let a = -1;
  if (g.path && g.pi < g.path.length) { const i = g.path[g.pi]; if (Math.hypot(NV.x[i] - g.x, NV.z[i] - g.z) < 1.2 && Math.abs(NV.y[i] - g.y) < 0.8 && !g.stuck) a = i; }
  if (a < 0) a = nvNear(g.x, g.y, g.z, 2.5);
  const p = a >= 0 && node >= 0 ? nvPath(a, node, cap || 40000) : null;
  if (p) { g.path = p; g.pi = 0; return true; }
  return false;
}
function escResume(g) {                       // もとの巡回へ戻る
  g.st = 'patrol'; g.susp = Math.min(g.susp, 0.2); g.sweep = 0; g.check = null; g.knowHide = null; g.wind = 0; g.rush = 0; if (g.body) { g.body.found = null; g.body = null; }
  if (g.hunter) { g.st = 'hunt'; g.repT = 0; return; }
  if (g.post) { if (!escGoto(g, g.home, 120000)) { g.x = NV.x[g.home]; g.y = NV.y[g.home]; g.z = NV.z[g.home]; } g.back = 1; return; }
  const n = g.idx.length, tgt = g.idx[g.d.loop ? (g.leg + 1) % n : g.dir > 0 ? g.leg + 1 : g.leg];
  if (!escGoto(g, tgt, 120000)) escResetGuard(g);
  g.back = 1;
}
function escGuardTick(g, dt, PS) {
  if (g.st === 'down' || g.st === 'carried') return escDownTick(g, dt);
  if (g.stag > 0) { g.stag -= dt; g.sp = 0; g.seen = false; if (g.daze > 0) g.daze -= dt; return; }      // 短刀で受け流されて、よろめいている（目も見えない。escParry）
  const dx = P.x - g.x, dz = P.z - g.z, dy = P.y - g.y, dist = Math.hypot(dx, dz), chase = g.st === 'chase';
  // 煙の中では、むせて目が見えず、足も鈍る
  const sm = ESC.clouds.length > 0 && escInSmoke(g.x, g.y, g.z);
  if (sm && !(g.daze > 0)) { g.daze = 1.6; if (!g.hunter && dist < 30) escSfx('cough'); }
  if (g.daze > 0) g.daze -= dt;
  g.spK = sm ? 0.35 : 1;
  // --- 見えているか（戸棚の中は見えない。煙ごしも見えない。外套をまとうと、目に入りにくい）---
  let seen = false;
  const cl = ESC.cloakT > 0, R = (chase || g.st === 'search' || ESC.lv === 3 ? 24 : ESC.lv ? 17 : 15) * (ESC.crouch ? 0.6 : 1) * (PS.dark ? 0.85 : 1) * (cl ? 0.55 : 1) * (PS.dk || 1);   // dk = 灯りが消えているあいだは、遠くまで見えない
  if (!ESC.busy && !ESC.hidden && !(g.daze > 0) && dist < R && Math.abs(dy) < 4.5) {
    const da = Math.abs(angD(Math.atan2(dx, -dz), g.yaw)), half = chase ? 1.0 : 0.72;
    if (da < half || (dist < 1.5 && !ESC.crouch && !cl) || dist < 0.9) {
      const ey = g.y + 1.62, py = P.y + ESC.eyeH() * 0.82;
      seen = escLos(g.x, ey, g.z, P.x, py, P.z) && !escSmoke(g.x, ey, g.z, P.x, py, P.z);
    }
  }
  g.seen = seen;
  if (seen) {
    const fill = (0.45 + 1.9 * clamp((dist - 3) / Math.max(1, R - 3), 0, 1)) * (ESC.crouch ? 1.25 : 1) * (cl ? 1.8 : 1) * (ESC.lv === 1 || ESC.lv === 2 ? 0.8 : 1);
    g.susp = Math.min(1, g.susp + dt / fill); g.last = PS.node; g.lx = P.x; g.lz = P.z; g.lost = 0;
    if (chase) ESC.raise(3, P.x, P.y, P.z);
  } else { g.susp = Math.max(0, g.susp - dt * (chase ? 0 : 0.32)); g.lost += dt; }
  if (!chase && !g.hunter && (g.bcT = (g.bcT || 0) - dt) <= 0) { g.bcT = 0.3; escBodyCheck(g); }
  // --- 状態 ---
  if (g.hunter) {                              // 追ってくる機兵：主人公のいる場所へ、ゆっくり歩きつづける
    if (g.st === 'patrol' || g.st === 'sus' || g.st === 'inv') { g.st = 'hunt'; g.repT = 0; }
    if (g.st === 'hunt') {
      if (g.susp >= 1) return escAlarm(g);
      escAttack(g, dt, dist, dy, seen); if (ESC.busy) return;
      g.repT -= dt;
      if (g.repT <= 0) { g.repT = 2.4; if (PS.node >= 0 && !ESC.hidden && !(ESC.cloakT > 0)) escGoto(g, PS.node, 90000); }
      escMove(g, PS.walk * 0.82 * (g.wind > 0 ? 0.3 : 1), dt, 4);
    }
  }
  if (g.st === 'hunt') { /* 上で動かした */ } else if (g.st === 'patrol') {
    if (g.susp >= 1) return escAlarm(g);
    if (g.susp > 0.3 && seen) { g.st = 'sus'; g.t = 0; g.sp = 0; return; }
    if (g.post && !g.back) {
      const L = g.d.look || [0, 60];
      g.yaw += clamp(angD(L[0] * Math.PI / 180 + Math.sin(ESC.t * 0.45 + g.home) * L[1] * Math.PI / 180, g.yaw), -1.2 * dt, 1.2 * dt); g.sp = 0;
      return;
    }
    if (g.wait > 0) { g.wait -= dt; g.sp = 0; g.yaw += Math.sin(ESC.t * 1.1 + g.home) * 0.5 * dt; return; }
    if (escMove(g, 1.35, dt, 3.2)) {
      if (g.post) { g.back = 0; return; }
      const n = g.idx.length;
      if (g.back) g.back = 0;                 // 巡回の道すじへ戻った
      else if (g.d.loop) g.leg = (g.leg + 1) % n;
      else { g.leg += g.dir; }
      if (g.d.loop) { g.path = g.legs[g.leg]; }
      else {
        if (g.leg >= n - 1) { g.leg = n - 1; g.dir = -1; } else if (g.leg <= 0) { g.leg = 0; g.dir = 1; }
        g.path = g.dir > 0 ? g.legs[g.leg] : g.legs[g.leg - 1].slice().reverse();
      }
      g.pi = 0; g.wait = g.d.wait || 1;
    }
  } else if (g.st === 'sus') {                 // 立ち止まって、こちらを見る
    g.t += dt; g.sp = 0;
    if (g.lx !== undefined) g.yaw += clamp(angD(Math.atan2(g.lx - g.x, -(g.lz - g.z)), g.yaw), -3 * dt, 3 * dt);
    if (g.susp >= 1) return escAlarm(g);
    if (!seen && g.lost > 1.6) { if (g.t > 1.2 && g.last >= 0 && escGoto(g, g.last, 20000)) { g.st = 'inv'; g.t = 0; } else escResume(g); }
  } else if (g.st === 'chase') {
    if (g.knowHide) {                            // 隠れるところを見ていた：戸棚を開けに行く
      const s = g.knowHide;
      if (ESC.hidden !== s) g.knowHide = null;
      else { g.last = s.node; g.lost = 0; if (Math.hypot(g.x - s.fx, g.z - s.fz) < 1.1 && Math.abs(g.y - s.fy) < 1.2) return escPullOut(g, s); }
    }
    escAttack(g, dt, dist, dy, seen); if (ESC.busy) return;
    if (!seen && g.lost < 1.3 && !ESC.hidden) g.last = PS.node;   // 見失ってすぐは、行った向きの見当がつく
    g.repT -= dt;
    if (g.repT <= 0) { g.repT = 0.35; if (g.last >= 0 && !escGoto(g, g.last, 25000)) g.repT = 1.5; }   // 遠くて道が引けないときは、いまの道のまま
    const arrived = escMove(g, PS.run * (g.hunter ? 0.8 : 0.93) * (g.wind > 0 ? 0.25 : 1), dt, 9);      // 機兵は重いので、追うときも見張りよりおそい
    if (seen && dist < 3) { g.yaw += clamp(angD(Math.atan2(dx, -dz), g.yaw), -9 * dt, 9 * dt); }
    if (arrived && !seen && g.lost > 0.8 && !g.knowHide) { g.st = 'search'; g.t = 0; g.sy = g.yaw; g.sweep = 1; }
    if (g.lost > 14) { g.st = 'search'; g.t = 0; g.sy = g.yaw; g.sweep = 1; g.knowHide = null; }
  } else if (g.st === 'search') {              // 見失った場所で、あたりを見まわす
    g.t += dt; g.sp = 0; g.yaw = g.sy + Math.sin(g.t * 1.5) * 1.5;
    if (seen && g.susp > 0.5) return escAlarm(g);
    if (g.t > (g.inv ? 4 : 6.5)) { g.inv = 0; if (!(ESC.lv >= 2 && g.sweep && !g.hunter && escSweep(g))) escResume(g); }
  } else if (g.st === 'inv') {                 // 物音や、仲間の声のした場所を見に行く
    if (g.susp >= 1) return escAlarm(g);
    if (escMove(g, g.rush ? PS.run * 0.86 : ESC.lv >= 2 && g.sweep ? 2.7 : 2.3, dt, g.rush ? 8 : 5)) {
      const b = g.body;                          // 倒れた仲間を起こす
      if (b) { g.body = null; b.found = null; if (b.st === 'down' && !b.stash) { escWake(b, g); ESC.raise(2, b.x, b.y, b.z); } }
      if (g.rush) { g.rush = 0; ESC.raise(2, g.x, g.y, g.z); }   // 鐘で駆けつけた：着いたら、そのあたりを探しまわる
      if (g.check) { g.st = 'peek'; g.t = 0; g.peeked = 0; } else { g.st = 'search'; g.t = 0; g.sy = g.yaw; g.inv = 1; }
    }
    g.t += dt; if (g.t > (g.rush ? 70 : 25)) escResume(g);      // 鐘で駆けつけるときは、遠くからでも来る
  } else if (g.st === 'peek') {                // 戸棚や大だるの中を、のぞく
    const s = g.check; g.t += dt; g.sp = 0;
    if (!s) { g.st = 'search'; g.t = 0; g.sy = g.yaw; g.inv = 1; }
    else {
      g.yaw += clamp(angD(s.yaw + Math.PI, g.yaw), -4 * dt, 4 * dt);
      if (g.t > 0.7 && !g.peeked) {
        g.peeked = 1; escSfx('open');
        if (ESC.hidden === s) return escPullOut(g, s);
        if (s.body && s.body.st === 'down') { const b = s.body; escWake(b, g); ESC.raise(2, b.x, b.y, b.z); }
      }
      if (g.t > 1.6) { g.check = null; g.peeked = 0; g.st = 'search'; g.t = 0; g.sy = g.yaw; g.inv = 1; }
    }
  }
  // 動けなくなったら、道をさがし直す。それでもだめなら、もとの場所へ
  if (g.sp > 0) {
    g.stT = (g.stT || 0) + dt;
    if (g.stT > 1.2) {
      if (Math.hypot(g.x - g.sx, g.z - g.sz) < g.sp * 0.25) {
        g.stuck++;
        // 手すりの角などに引っかかったら、すぐ先の点へ寄せる（道そのものは、歩ける場所だけをつないである）
        if (g.path && g.pi < g.path.length) { const i = g.path[g.pi]; if (Math.hypot(NV.x[i] - g.x, NV.z[i] - g.z) < 1.6 && Math.abs(NV.y[i] - g.y) < 1.0) { g.x = NV.x[i]; g.y = NV.y[i]; g.z = NV.z[i]; if (g.pi < g.path.length - 1) g.pi++; g.stuck = 0; g.stT = 0; g.sx = g.x; g.sz = g.z; return; } }
        if (g.stuck > 3) { escResetGuard(g); } else if (g.st !== 'chase') { const e = g.path && g.path.length ? g.path[g.path.length - 1] : -1; if (!escGoto(g, e, 60000)) escResume(g); }
      } else g.stuck = 0;
      g.stT = 0; g.sx = g.x; g.sz = g.z;
    }
  } else { g.stT = 0; g.sx = g.x; g.sz = g.z; }
}
function escAlarm(g) {
  g.st = 'chase'; g.susp = 1; g.repT = 0; g.lost = 0; g.sweep = 1; g.check = null; g.wind = 0;
  if (g.body) { g.body.found = null; g.body = null; }
  ESC.raise(3, P.x, P.y, P.z);
  escSfx('alarm');
  if (!ESC.alertSaid || ESC.t - ESC.alertSaid > 20) { ESC.alertSaid = ESC.t; toast('見つかった！', '視界の外へ逃げて。煙玉・戸棚・隠し通路で、追っ手をまける'); }
  for (const o of ESC.guards) {                // 声の届く仲間（上下の階も）は、様子を見に来る
    if (o === g || o.from > ESC.phase || o.hunter || (o.st !== 'patrol' && o.st !== 'sus' && o.st !== 'search')) continue;
    if (Math.hypot(o.x - g.x, o.z - g.z) < 34 && Math.abs(o.y - g.y) < 8.5 && g.last >= 0 && escGoto(o, g.last, 40000)) { o.st = 'inv'; o.t = 0; o.wait = 0; o.sweep = 1; o.check = null; }
  }
}
function escNoise() {                         // 走る足音を聞きつける
  const node = nvNear(P.x, P.y, P.z, 2);
  if (node < 0) return;
  for (const g of ESC.guards) {
    if (g.st !== 'patrol' || g.from > ESC.phase || g.hunter) continue;
    if (Math.hypot(g.x - P.x, g.z - P.z) < (ESC.cloakT > 0 ? 4.2 : 8.5) && Math.abs(g.y - P.y) < 2 && escGoto(g, node, 12000)) { g.st = 'inv'; g.t = 0; g.wait = 0; g.susp = Math.max(g.susp, 0.25); g.lx = P.x; g.lz = P.z; }
  }
}
function escSfx(kind, v) {
  if (!auLive()) return;
  const t = AU.ctx.currentTime + 0.02, d = AU.sfx;
  if (kind === 'alarm') { auTone(t, 0.32, 520, 780, 0.11, 0.01, d, 'sawtooth'); auTone(t + 0.16, 0.5, 780, 390, 0.09, 0.01, d, 'square'); auNoise(t, 0.4, 'bandpass', 1800, 2, 0.05, 0.01, d); }
  else if (kind === 'beat') { auTone(t, 0.13, 62, 40, 0.30, 0.008, d); auTone(t + 0.19, 0.11, 56, 38, 0.20, 0.008, d); }
  else if (kind === 'caught') { auTone(t, 0.9, 220, 55, 0.16, 0.01, d, 'sawtooth'); auNoise(t, 0.7, 'lowpass', 500, 1, 0.12, 0.01, d); }
  else if (kind === 'key') { for (const [m, k] of [[76, 0], [83, 0.12], [88, 0.24], [95, 0.4]]) auBell(m, t + k, 0.09, 1.8, d); }
  else if (kind === 'gate') { for (const [m, k] of [[64, 0], [71, 0.2], [76, 0.4], [83, 0.6], [88, 0.9]]) auBell(m, t + k, 0.1, 3.2, d); auNoise(t, 2.2, 'lowpass', 300, 1, 0.1, 0.4, d); }
  else if (kind === 'sus') { auTone(t, 0.18, 330, 392, 0.05, 0.01, d, 'triangle'); }
  else if (kind === 'thud') { const k = v || 0.5; auTone(t, 0.22, 48, 30, 0.42 * k, 0.005, d); auNoise(t, 0.12, 'lowpass', 220, 1, 0.16 * k, 0.005, d); auTone(t + 0.05, 0.08, 900, 400, 0.02 * k, 0.005, d, 'square'); }
  else if (kind === 'stone') { auNoise(t, 0.07, 'bandpass', 2600, 3, 0.16, 0.002, d); auTone(t, 0.06, 1500, 700, 0.06, 0.002, d, 'triangle'); auNoise(t + 0.16, 0.05, 'bandpass', 2100, 3, 0.08, 0.002, d); }
  else if (kind === 'throw') { auNoise(t, 0.16, 'bandpass', 900, 1, 0.05, 0.03, d); }
  else if (kind === 'bell') { for (let k = 0; k < 4; k++) { auBell(41, t + k * 1.5, 0.22, 5.5, d); auBell(29, t + k * 1.5, 0.16, 6.5, d); } }
  else if (kind === 'eye') { auTone(t, 0.6, 180, 720, 0.09, 0.02, d, 'sawtooth'); auTone(t + 0.3, 0.7, 720, 700, 0.06, 0.02, d, 'square'); }
  else if (kind === 'doc') { auBell(81, t, 0.07, 1.6, d); auBell(88, t + 0.1, 0.05, 2.2, d); }
  else if (kind === 'wake') { auTone(t, 1.8, 36, 70, 0.3, 0.3, d, 'sawtooth'); auNoise(t, 1.6, 'lowpass', 400, 1, 0.14, 0.4, d); auTone(t + 1.5, 0.7, 880, 220, 0.07, 0.01, d, 'square'); }
  else if (kind === 'swing') { auNoise(t, 0.22, 'bandpass', 1400, 1.5, 0.07, 0.12, d); auTone(t + 0.1, 0.12, 300, 180, 0.03, 0.01, d, 'triangle'); }
  else if (kind === 'hit') { auTone(t, 0.25, 160, 50, 0.3, 0.004, d, 'square'); auNoise(t, 0.2, 'lowpass', 900, 1, 0.2, 0.004, d); auTone(t + 0.02, 0.35, 900, 300, 0.04, 0.01, d, 'sawtooth'); }
  else if (kind === 'takedown') {               // 短刀の柄で打つ：振りおろす風の音 → にぶい音と、金具の小さな音 → 倒れる音（2026-12-08。それまでは眠りの香の音）
    auNoise(t, 0.16, 'bandpass', 2000, 1.2, 0.05, 0.012, d);
    auTone(t + 0.2, 0.16, 120, 55, 0.32, 0.003, d); auNoise(t + 0.2, 0.08, 'lowpass', 700, 1, 0.14, 0.002, d); auBell(100, t + 0.2, 0.012, 0.25, d);
    auTone(t + 0.6, 0.3, 70, 40, 0.25, 0.01, d);
  }
  else if (kind === 'slash') { auNoise(t, 0.16, 'bandpass', 2400, 1.4, 0.07, 0.015, d); auNoise(t + 0.03, 0.1, 'highpass', 4200, 0.8, 0.03, 0.01, d); }      // 短刀を振る（空を切る）
  else if (kind === 'parry') {                  // 短刀で受け流す：刃と刃の当たる音
    auNoise(t, 0.05, 'highpass', 3000, 0.7, 0.2, 0.001, d); auBell(98, t, 0.08, 0.9, d); auBell(105, t + 0.005, 0.045, 0.6, d);
    auTone(t, 0.12, 180, 90, 0.14, 0.002, d, 'triangle'); auNoise(t + 0.02, 0.35, 'bandpass', 5200, 6, 0.03, 0.01, d);
  }
  else if (kind === 'drag') { auNoise(t, 0.35, 'lowpass', 400, 1, 0.08, 0.05, d); }
  else if (kind === 'open') { auNoise(t, 0.12, 'bandpass', 1200, 4, 0.06, 0.005, d); auTone(t, 0.2, 240, 200, 0.03, 0.01, d, 'triangle'); auNoise(t + 0.12, 0.08, 'lowpass', 500, 1, 0.06, 0.005, d); }
  else if (kind === 'dalarm') { const k = v || 0.5; for (let i = 0; i < 4; i++) { const f = i & 1 ? 1180 : 880; auTone(t + i * 0.24, 0.2, f, f, 0.05 * k + 0.001, 0.01, d, 'square'); } }
  else if (kind === 'hum') { const k = v || 0.3; auTone(t, 0.42, 180, 186, 0.018 * k + 0.0005, 0.08, d, 'sawtooth'); auTone(t, 0.42, 362, 370, 0.008 * k + 0.0005, 0.08, d, 'square'); }
  else if (kind === 'pick') { auBell(84, t, 0.06, 1.2, d); auBell(91, t + 0.08, 0.05, 1.4, d); }
  else if (kind === 'smoke') { auNoise(t, 0.08, 'bandpass', 2000, 2, 0.12, 0.002, d); auNoise(t + 0.05, 1.6, 'highpass', 1200, 0.7, 0.07, 0.05, d); auTone(t, 0.3, 90, 50, 0.15, 0.005, d); }
  else if (kind === 'cough') { auNoise(t, 0.11, 'bandpass', 700, 1.5, 0.08, 0.005, d); auNoise(t + 0.2, 0.09, 'bandpass', 650, 1.5, 0.06, 0.005, d); }
  else if (kind === 'cloak') { auNoise(t, 0.9, 'highpass', 2400, 0.8, 0.05, 0.25, d); auTone(t, 1.0, 660, 330, 0.025, 0.2, d, 'sine'); }
  else if (kind === 'passage') { auNoise(t, 0.6, 'lowpass', 300, 1, 0.12, 0.05, d); auTone(t + 0.1, 0.5, 110, 70, 0.12, 0.02, d); }
  else if (kind === 'found') { auBell(76, t, 0.06, 1.6, d); auBell(83, t + 0.12, 0.06, 1.8, d); auNoise(t, 0.8, 'bandpass', 500, 3, 0.03, 0.3, d); }
  else if (kind === 'lvdown') { auTone(t, 0.6, 392, 330, 0.03, 0.05, d, 'triangle'); auTone(t + 0.25, 0.8, 330, 262, 0.03, 0.05, d, 'triangle'); }
  else if (kind === 'amb') {                    // 城の音：低い鐘と、うなり
    const n = ESC.ambN = (ESC.ambN || 0) + 1, N = [38, 45, 44, 41, 38, 46, 45, 37];
    auBell(N[n % 8], t, 0.06, 5.0, d); if (n % 2 === 0) auBell(N[n % 8] - 12, t + 0.02, 0.05, 6.0, d);
    if (n % 3 === 0) { auTone(t, 7.5, 55, 51.5, 0.035, 2.0, d, 'sawtooth'); auTone(t, 7.5, 82.4, 81.2, 0.018, 2.5, d, 'triangle'); }
    if (n % 7 === 3) auNoise(t, 3.5, 'bandpass', 420, 6, 0.03, 1.2, d);
  }
}

// ---------- 監視の眼（外を見まわる光の輪）----------
// 光の輪の中に立ちつづけると、近くの見張りが様子を見に来る。物かげ（眼から見えない場所）なら照らされない
const ESC_EYES = [
  { cx: 25, cz: 46, ax: 9, az: 13, w: 0.11, ph: 0, y: -4.2 }, { cx: 59, cz: 52, ax: 9, az: 15, w: 0.09, ph: 2, y: -4.2 }, { cx: 42, cz: 85, ax: 22, az: 5, w: 0.08, ph: 4, y: -4.2 },
  { cx: 79.5, cz: 103.5, ax: 9, az: 2.5, w: 0.10, ph: 1, y: -4.2 }, { cx: 129, cz: -3, ax: 11, az: 5, w: 0.09, ph: 3, y: 0 },
];
function escEyes(dt, PS) {
  const out = hmapAt(P.x, P.z) <= P.eyeY;
  for (const e of ESC_EYES) {
    e.x = e.cx + e.ax * Math.sin(ESC.t * e.w + e.ph); e.z = e.cz + e.az * Math.sin(ESC.t * e.w * 1.31 + e.ph * 1.7); e.cd = Math.max(0, (e.cd || 0) - dt);
    const r = (ESC.crouch ? 2.3 : 3.1) * (ESC.cloakT > 0 ? 0.65 : 1);
    const inn = out && !ESC.busy && !ESC.hidden && Math.abs(P.y - e.y) < 1.6 && Math.hypot(P.x - e.x, P.z - e.z) < r && escLos(e.x, e.y + 6.5, e.z, P.x, P.y + 1.0, P.z) && !escSmoke(e.x, e.y + 6.5, e.z, P.x, P.y + 1.0, P.z);
    e.k = clamp((e.k || 0) + (inn ? dt / 0.75 : -dt / 1.5), 0, 1);
    if (e.k >= 1 && e.cd <= 0) {
      e.cd = 8; e.k = 0.5; escSfx('eye'); toast('監視の眼に、照らされた', '近くの見張りが、様子を見に来る。光の輪の外へ'); ESC.raise(1, P.x, P.y, P.z);
      escLure(PS.node, P.x, P.y, P.z, 42, 0.35);
    }
  }
}
// 音のした場所へ、近くの見張りを呼ぶ
function escLure(node, x, y, z, rad, susp) {
  if (node < 0) return 0;
  let n = 0;
  for (const g of ESC.guards) {
    if (g.from > ESC.phase || g.hunter || (g.st !== 'patrol' && g.st !== 'sus')) continue;
    if (Math.hypot(g.x - x, g.z - z) < rad && Math.abs(g.y - y) < 3 && escGoto(g, node, 30000)) { g.st = 'inv'; g.t = 0; g.wait = 0; g.susp = Math.max(g.susp, susp || 0.2); g.lx = x; g.lz = z; n++; }
  }
  return n;
}
// ---------- 石を投げる（F）----------
// 投げる先（前へ最大 13m。壁があれば、その手前に落ちる）。石と煙玉で使う
function escAim() {
  const ey = P.y + ESC.eyeH(), sx = Math.sin(P.yaw), sz = -Math.cos(P.yaw);
  let t = 1;
  for (let k = 1.5; k <= 13; k += 0.5) { if (!escLos(P.x, ey, P.z, P.x + sx * k, ey - 0.25, P.z + sz * k)) break; t = k; }
  t = Math.max(1, t - 0.4);
  const x = P.x + sx * t, z = P.z + sz * t;
  let node = nvNear(x, P.y, z, 2.5), y = P.y;
  if (node < 0) for (const dy of [-0.5, -1, -1.5, -2, -3, -4.4]) { node = nvNear(x, P.y + dy, z, 2); if (node >= 0) break; }
  if (node >= 0) y = NV.y[node]; else node = nvNear(P.x, P.y, P.z, 2.5);
  return { x0: P.x + sx * 0.4, y0: ey - 0.2, z0: P.z + sz * 0.4, x1: x, y1: y + 0.05, z1: z, t: 0, node };
}
// 主人公が、腕をふって投げる。手をはなれるまで（s.t が負のあいだ）は、手の中にある
const ESC_REL = 0.17;
function escThrowAct(s, T) { if (!HIME.on) return; s.t = -ESC_REL / T; HIME.act('throw', { yaw: P.yaw, lock: 0.3 }); }
function escToss(s, k) { const was = s.t; s.t += k; if (was < 0 && s.t >= 0) { const h = HIME.palm(); s.x0 = h[0]; s.y0 = h[1]; s.z0 = h[2]; } }
function escTossAt(s) { const t = s.t; return t < 0 ? HIME.palm() : [s.x0 + (s.x1 - s.x0) * t, s.y0 + (s.y1 - s.y0) * t + Math.sin(t * Math.PI) * 1.1, s.z0 + (s.z1 - s.z0) * t]; }
function escThrow() {
  if (ESC.busy || ESC.hidden || !ESC.ready || !ST.started || (ESC.stoneT || 0) > 0 || ESC.stone) return;
  ESC.stone = escAim(); escThrowAct(ESC.stone, 0.6);
  ESC.stoneT = 2.5; escSfx('throw');
}
function escStoneTick(dt) {
  ESC.stoneT = Math.max(0, (ESC.stoneT || 0) - dt);
  const s = ESC.stone; if (!s) return;
  escToss(s, dt / 0.6);
  if (s.t < 1) return;
  ESC.stone = null; escSfx('stone');
  const n = escLure(s.node, s.x1, s.y1, s.z1, 13, 0.2);
  if (!ESC.stoneSaid) { ESC.stoneSaid = 1; toast('石が、音を立てた', n ? '見張りが、音のしたほうを見に行く。そのすきに' : '近くに見張りがいれば、音のしたほうを見に行く'); }
}
// ---------- 文書（集めなくても脱出できる。帝国のたくらみが分かる）----------
const ESC_DOCS = [
  { room: '図書室', title: '「管理」の計画書', text: '鹿児島の全土を、帝国の帳面にのせる。町の灯りも、道も、人の行き来も。――すべてを数え、すべてを決める。' },
  { room: '会議室', title: '布告の下書き', text: '「帝国の許しなく、夜に出歩くことを禁ず」。……日付は、まだ書かれていない。' },
  { room: '視聴覚室', title: '監視の間の報告', text: '奄美の浜にて、機兵に潮の満ち引きを測らせている。海もまた、管理できる。' },
  { room: '物理・地学講義室', title: '工房の覚え書き', text: '機兵は、眠らない。恐れない。問い返さない。――だから、数をふやす。' },
  { room: '生徒支援室', title: '尋問室の命令書', text: '次の地、与論島。南の果ての島まで、帳面にのせよ。' },
  // 2026-12-06 追加：夜の城の決まり（「何か」のやりすごし方が、ここからも分かる）。うしろに足すこと（セーブのビットの並びを変えない）
  { room: '地歴・公民科講義室', title: '夜回りの心得', text: '一、亥の刻より後、回廊で走るな。一、灯りがしぼんだら、足を止め、目を伏せよ。一、数をかぞえる声に、返事をするな。' },
  { room: '放送室', title: '伝令の走り書き', text: '三階の見回りが、また一人もどらない。帳面には「配置がえ」と書くこと。――あれの話は、紙に残すな。' },
];
function escDocCount() { let n = 0; for (const d of ESC_DOCS) if (!d.off && (ESC.docs & d.bit)) n++; return n; }
function escDocInit() {
  let k = 0; ESC.docN = 0;
  for (const d of ESC_DOCS) {
    d.bit = 1 << k++;
    const r = ROOMS.find(q => q.name === d.room), i = r ? nvNear((r.x0 + r.x1) / 2, r.y, (r.z0 + r.z1) / 2, 6) : -1;
    if (i < 0) { d.off = 1; continue; }
    d.px = NV.x[i]; d.py = NV.y[i]; d.pz = NV.z[i]; ESC.docN++;
  }
}
function escDocTick() {
  for (const d of ESC_DOCS) {
    if (d.off || (ESC.docs & d.bit) || Math.abs(P.y - d.py) > 1.5 || Math.hypot(P.x - d.px, P.z - d.pz) > 1.2) continue;
    ESC.docs |= d.bit; ESC.save(); ESC.objText(); escSfx('doc');
    const n = escDocCount();
    ESC.say(d.title, d.text, '文書 ' + n + ' / ' + ESC.docN + '（集めなくても、脱出できます）');
    if (n === ESC.docN) ESC.say(ESC_ME, '……これが、帝国のしようとしていること。外へ、伝えなくちゃ。', '文書を、すべて読んだ');
  }
}

// ============================================================
//  ステルスアクションの仕組み（2026-12-06 追加）
//  ・城の警戒の段階：平常 → 発見（見張りかドローンに見つかる）→ 見失わせて 10 秒で 捜索（見失ったあたりを探しまわる）
//    → 22 秒で 警戒（持ち場へ戻るが、目が鋭い）→ 35 秒で 平常
//  ・E：見張りの背後で眠らせる（お守りの短刀の柄で打つ。2026-12-08 までは眠りの香）／眠った見張りを引きずる・戸棚に隠す／戸棚や大だるに隠れる／隠し通路をくぐる
//  ・R（クリック）：お守りの短刀。背後からなら E と同じ。振りかぶった槍・機兵の腕は、受け流す（2026-12-08 追加。下の「お守りの短刀」）
//  ・体力 3：見張りの槍で 1、機兵の腕で 2 へる。なくなると、つかまる（鍵を取ると、もとにもどる）
//  ・監視ドローン：前の床を光の輪で照らす。見つけると警報で見張りを呼ぶ（ドローン自身は、つかまえない）
//  ・煙玉（G）・闇の外套（V）：城のあちこちに落ちている
//  ・隠し通路：垂れ幕の裏や床の格子の奥。くぐると、追っ手は入ったところで見失う
// ============================================================
const ESC_LV = [{ n: '', T: 0 }, { n: '警戒', T: 35 }, { n: '捜索', T: 22 }, { n: '発見', T: 10 }];
ESC.raise = function (lv, x, y, z) {
  if (lv < ESC.lv) return;
  if (lv === 3 && ESC.lv < 3) ESC.stat.al++;
  ESC.lv = lv; ESC.lvT = ESC_LV[lv].T;
  if (x !== undefined) ESC.lastSeen = { x, y, z };
};
function escLvTick(dt) {
  if (!ESC.lv) return;
  ESC.lvT -= dt;
  if (ESC.lvT > 0) return;
  const was = ESC.lv; ESC.lv--; ESC.lvT = ESC_LV[ESC.lv].T;
  if (was === 3) {                     // 発見 → 捜索：追っていた見張りは、そこで見まわしてから、見失ったあたりを探しまわる
    for (const g of ESC.guards) if (g.st === 'chase' && !g.hunter && !g.knowHide) { g.st = 'search'; g.t = 0; g.sy = g.yaw; g.sweep = 1; g.wind = 0; }
    for (const r of ESC.drones) if (r.st === 'track') escDroneBack(r);
  } else if (was === 2) {              // 捜索 → 警戒：持ち場へ戻る
    for (const g of ESC.guards) if (g.sweep && (g.st === 'search' || g.st === 'inv' || g.st === 'peek')) { g.inv = 0; escResume(g); }
  }
  escSfx('lvdown');
}
// 見失ったあたり（ESC.lastSeen）の、まだ見ていない場所へ。ときどき近くの戸棚や大だるをのぞく
function escSweep(g) {
  const L = ESC.lastSeen; if (!L) return false;
  if (Math.random() < 0.25) {
    const c = ESC.spots.filter(s => Math.hypot(s.fx - L.x, s.fz - L.z) < 10 && Math.abs(s.fy - L.y) < 1.5);
    if (c.length) { const s = c[Math.floor(Math.random() * c.length)]; if (escGoto(g, s.node, 30000)) { g.check = s; g.st = 'inv'; g.t = 0; g.wait = 0; return true; } }
  }
  for (let k = 0; k < 8; k++) {
    const a = Math.random() * 6.2832, d = 3 + Math.random() * 8;
    const i = nvNear(L.x + Math.cos(a) * d, L.y, L.z + Math.sin(a) * d, 1.5);
    if (i >= 0 && escGoto(g, i, 20000)) { g.st = 'inv'; g.t = 0; g.wait = 0; g.check = null; return true; }
  }
  return false;
}
// つかまったとき・つづきから始めるとき：ステルスの状態を、はじめにもどす
function escStealthReset() {
  ESC.lv = 0; ESC.lvT = 0; ESC.hp = 3; ESC.ifr = 0; ESC.hitK = 0; ESC.kb = null; ESC.hidden = null; ESC.carry = null; ESC.cloakT = 0;
  ESC.clouds = []; ESC.bomb = null; ESC.lastSeen = null;
  for (const s of ESC.spots) s.body = null;
  for (const r of ESC.drones) escResetDrone(r);
}
// 毎コマ、見張りより先に（ひるんで飛ばされる・外套の残り時間・隠れているあいだは動かない）
const _kbo = { floor: 0, ceil: 0 };
function escPreTick(dt) {
  if (ESC.ifr > 0) ESC.ifr -= dt;
  if (ESC.hitK > 0) ESC.hitK = Math.max(0, ESC.hitK - dt * 2.2);
  if (ESC.cloakT > 0) { ESC.cloakT -= dt; if (ESC.cloakT <= 0) { ESC.cloakT = 0; escSfx('cloak'); toast('闇の外套が、ほどけた', ESC.bag.c ? 'のこり ' + ESC.bag.c + ' 枚（V でまとう）' : ''); } }
  if (ESC.kb) { const k = ESC.kb; for (let i = 0; i < 3; i++) { P.x += k.vx * dt / 3; P.z += k.vz * dt / 3; collide(P, _kbo); } k.t -= dt; if (k.t <= 0) ESC.kb = null; }
  if (ESC.hidden) { const s = ESC.hidden; P.x = s.fx; P.z = s.fz; P.vx = P.vz = 0; }
}

// ---------- 体力 ----------
// 追ってきた見張りは、近づくと槍を振りかぶる（0.42 秒。機兵は 0.65 秒）。そのあいだに離れれば、当たらない
function escAttack(g, dt, dist, dy, seen) {
  const H = g.hunter;
  if (g.cd > 0) g.cd -= dt;
  if (g.wind > 0) {
    g.wind -= dt;
    if (g.wind <= 0) { g.cd = H ? 1.4 : 0.95; if (dist < (H ? 2.0 : 1.75) && Math.abs(dy) < 1.3 && !ESC.hidden && !ESC.busy) escHit(g, H ? 2 : 1); }
    return;
  }
  if (!(g.cd > 0) && dist < (H ? 1.6 : 1.4) && Math.abs(dy) < 1.3 && (seen || dist < 0.9) && !ESC.hidden && !ESC.busy) { g.wind = H ? 0.65 : 0.42; escSfx('swing'); }
}
function escHit(g, dmg, dir) {
  if (ESC.ifr > 0 || ESC.busy) return;
  ESC.hp = Math.max(0, ESC.hp - dmg); ESC.ifr = 1.3; ESC.hitK = 1;
  if (ESC.carry) escDropBody(null);
  const a = dir !== undefined ? dir : Math.atan2(P.x - g.x, -(P.z - g.z));
  ESC.kb = { vx: Math.sin(a) * 5.5, vz: -Math.cos(a) * 5.5, t: 0.22 };
  escSfx('hit');
  if (ESC.hp <= 0) return escCaught(g);
  HIME.act('hit', { yaw: dir !== undefined ? dir : a + Math.PI });                 // 打った相手のほうを向いたまま、うしろへよろめく
  const tch = typeof ESCT === 'object' && ESCT.on, pad = typeof ESCT === 'object' && ESCT.padUsed;      // 受け流しの案内は、指・パッド・キーで言いかえる
  toast(g.hunter ? '機兵の腕に、はじき飛ばされた！' : '槍で打たれた！', '体力 ' + ESC.hp + ' / 3　' + (ESC.stat.pr || !ESC_BL.got ? 'つかまる前に、逃げて' : tch ? '振りかぶった瞬間に「短刀」をおすと、受け流せる' : '振りかぶった瞬間に ' + (pad ? 'R3' : 'R') + '（短刀）で、受け流せる'));
}

// ---------- 背後から眠らせる・引きずる ----------
function escTakeTarget() {
  let best = null, bd = 1.65;
  for (const g of ESC.guards) {
    if (g.from > ESC.phase || g.hunter || g.st === 'down' || g.st === 'carried' || g.st === 'chase' || g.susp >= 0.75) continue;
    const dx = P.x - g.x, dz = P.z - g.z, d = Math.hypot(dx, dz);
    if (d > bd || Math.abs(P.y - g.y) > 1) continue;
    if (Math.abs(angD(Math.atan2(dx, -dz), g.yaw)) < 1.75) continue;          // 背後（見張りの向きから 100 度より外）からだけ
    best = g; bd = d;
  }
  return best;
}
function escTakedown(g) {
  if (g.body) { g.body.found = null; g.body = null; }
  g.st = 'down'; g.downT = 80; g.sp = 0; g.susp = 0; g.seen = false; g.path = null; g.wind = 0; g.check = null; g.knowHide = null; g.daze = 0; g.stag = 0;
  const a = HIME.on ? Math.atan2(g.x - P.x, -(g.z - P.z)) : P.yaw;
  g.push = HIME.on ? clamp(CAM.ray(g.x, g.y + 0.4, g.z, g.x + Math.sin(a) * 1.7, g.y + 0.4, g.z - Math.cos(a) * 1.7) * 1.7 - 1.0, 0, 0.62) : 0;
  g.yaw = a;                                                                     // 前へ倒れる（倒れはじめるのは、柄が当たってから。esc_heishi.js）
  HIME.act('take', { yaw: a, lock: 0.5, x: g.x - Math.sin(a) * 0.54, z: g.z + Math.cos(a) * 0.54 });      // 背中へ半歩ふみこんで、柄で打つ
  ESC.stat.dn++; ESC.save(); escSfx('takedown'); escBladeAnim('take', 0.5);      // お守りの短刀の柄で打つ（刃は向けない）
  if (!ESC.tdSaid) { ESC.tdSaid = 1; setTimeout(() => toast('見張りを眠らせた', 'お守りの短刀の柄で打った。しばらく目をさまさない。E で引きずって、戸棚に隠せる'), 520); }      // 柄で打ってから
}
function escDownTick(g, dt) {
  g.sp = 0; g.seen = false; g.susp = 0;
  if (g.push > 0 && g.st === 'down' && !g.stash && g.downT < 79.78) { const d = Math.min(g.push, dt * 1.3); g.push -= d; g.x += Math.sin(g.yaw) * d; g.z -= Math.cos(g.yaw) * d; }
  if (g.st === 'carried') {
    g.push = 0;
    if (ESC.carry !== g) { g.st = 'down'; return; }
    if (HIME.on) { const a = HIME.by; g.x = P.x + Math.sin(a) * 0.80; g.z = P.z - Math.cos(a) * 0.80; g.y = P.y; g.yaw = a + Math.PI; return; }      // 両わきをかかえて、うしろ向きに引く
    g.x = P.x - Math.sin(P.yaw) * 0.85; g.z = P.z + Math.cos(P.yaw) * 0.85; g.y = P.y; g.yaw = P.yaw;
    return;
  }
  if (g.stash) return;                                                           // 戸棚の中では、目をさまさない
  g.downT -= dt;
  if (g.downT <= 0) escWake(g);
}
function escWake(g, by) {
  if (ESC.carry === g) ESC.carry = null;
  if (g.stash) { g.stash.body = null; g.stash = null; }
  const i = nvNear(g.x, g.y, g.z, 3); if (i >= 0) { g.x = NV.x[i]; g.y = NV.y[i]; g.z = NV.z[i]; }
  g.st = 'search'; g.t = 0; g.sy = g.yaw; g.susp = 0.45; g.found = null; g.downT = 0; g.sweep = 1; g.path = null; g.pi = 0; g.stuck = 0; g.wait = 0;
  ESC.raise(1, g.x, g.y, g.z);
  if (Math.hypot(P.x - g.x, P.z - g.z) < 35 && Math.abs(P.y - g.y) < 6) { escSfx('sus'); toast(by ? '眠らせた見張りが、起こされた' : '眠らせた見張りが、目をさました', '城の警戒が強まった。しばらくは、見つかりやすい'); }
}
// 見まわりの見張りは、倒れた仲間に気づくと、起こしに行く
function escBodyCheck(g) {
  if (g.daze > 0 || g.body) return;
  for (const b of ESC.guards) {
    if (b === g || b.st !== 'down' || b.stash || b.found) continue;
    const dx = b.x - g.x, dz = b.z - g.z, d = Math.hypot(dx, dz);
    if (d > 14 || Math.abs(b.y - g.y) > 2) continue;
    if (d > 1.2 && Math.abs(angD(Math.atan2(dx, -dz), g.yaw)) > 0.9) continue;
    if (!escLos(g.x, g.y + 1.62, g.z, b.x, b.y + 0.3, b.z) || escSmoke(g.x, g.y + 1.62, g.z, b.x, b.y + 0.3, b.z)) continue;
    const n = nvNear(b.x, b.y, b.z, 2.5);
    if (n < 0 || !escGoto(g, n, 30000)) continue;
    b.found = g; g.body = b; g.st = 'inv'; g.t = 0; g.wait = 0; g.susp = Math.max(g.susp, 0.5); g.sweep = 1; g.check = null;
    ESC.raise(1, b.x, b.y, b.z); escSfx('sus');
    if (Math.hypot(P.x - g.x, P.z - g.z) < 40) toast('眠らせた見張りが、見つかった', '仲間が起こしに来る。眠らせたら、戸棚に隠すと見つからない');
    return;
  }
}
function escBodyNear() {
  let best = null, bd = 1.5;
  for (const g of ESC.guards) {
    if (g.st !== 'down' || g.stash) continue;
    const d = Math.hypot(P.x - g.x, P.z - g.z); if (d < bd && Math.abs(P.y - g.y) < 1.2) { bd = d; best = g; }
  }
  return best;
}
function escPickBody(g) {
  if (g.found) { if (g.found.body === g) g.found.body = null; g.found = null; }
  ESC.carry = g; g.st = 'carried'; ESC.hidden = null; escSfx('drag');
  if (!ESC.dragSaid) { ESC.dragSaid = 1; toast('見張りを引きずっている', '走れない。戸棚や大だるの前で E を押すと、中に隠せる'); }
}
function escDropBody(s) {
  const g = ESC.carry; if (!g) return;
  ESC.carry = null; g.st = 'down';
  if (s) { g.stash = s; s.body = g; g.x = s.fx; g.y = s.fy; g.z = s.fz; escSfx('open'); toast(s.barrel ? '大だるの中に隠した' : '戸棚の中に隠した', 'ここなら、ほかの見張りに見つからない（のぞかれなければ）'); return; }
  const i = nvNear(g.x, g.y, g.z, 2.5); if (i >= 0) { g.x = NV.x[i]; g.y = NV.y[i]; g.z = NV.z[i]; }
  escSfx('thud', 0.3);
}

// ---------- 戸棚・大だるに隠れる ----------
// 隠れ場所は、もとのゲームのロッカー（make_escape.py が shelf の頭で ESC.cab を呼ぶ）と、閲兵場・中庭の大だる
const ESC_CABS = [];
ESC.cab = function (x0, z0, x1, z1, y, h, barrel) {
  const r = XF ? xfR(x0, z0, x1, z1) : [x0, z0, x1, z1], oy = XF ? XF.oy : 0;
  ESC_CABS.push({ x0: r[0], z0: r[1], x1: r[2], z1: r[3], y: y + oy, h, barrel: !!barrel });
};
// 歩ける網ができたあとで、それぞれの前に立つ場所を決める（長い戸棚は 3m ごとに 1 か所）
function escSpotInit() {
  ESC.spots = [];
  const near = (x, y, z, r) => { const i = nvNear(x, y, z, r); return i >= 0 && Math.hypot(NV.x[i] - x, NV.z[i] - z) <= r ? i : -1; };
  for (const c of ESC_CABS) {
    const w = c.x1 - c.x0, d = c.z1 - c.z0, cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2, ends = [];
    if (c.barrel) ends.push([cx, cz, Math.max(w, d) / 2, [[0, 1], [0, -1], [1, 0], [-1, 0]]]);
    else {
      const alongX = w >= d, L = alongX ? w : d, n = Math.max(1, Math.round(L / 3));
      for (let k = 0; k < n; k++) { const f = (k + 0.5) / n; ends.push(alongX ? [c.x0 + w * f, cz, d / 2, [[0, 1], [0, -1]]] : [cx, c.z0 + d * f, w / 2, [[1, 0], [-1, 0]]]); }
    }
    for (const [px, pz, half, dirs] of ends) {
      let best = null;
      for (const [ux, uz] of dirs) {
        const i = near(px + ux * (half + 0.55), c.y, pz + uz * (half + 0.55), 0.45); if (i < 0) continue;
        const open = near(px + ux * (half + 1.6), c.y, pz + uz * (half + 1.6), 0.6) >= 0 ? 1 : 0;
        if (!best || open > best.open) best = { i, ux, uz, open };
        if (open) break;
      }
      if (!best) continue;
      const fx = NV.x[best.i], fy = NV.y[best.i], fz = NV.z[best.i];
      if (ESC.spots.some(s => Math.hypot(s.fx - fx, s.fz - fz) < 1.6 && Math.abs(s.fy - fy) < 1)) continue;
      ESC.spots.push({ fx, fy, fz, node: best.i, yaw: Math.atan2(best.ux, -best.uz), barrel: c.barrel, body: null });
    }
  }
}
function escSpotNear(rad, free) {
  let best = null, bd = rad;
  for (const s of ESC.spots) {
    if (free && (s.body || ESC.hidden === s)) continue;
    const d = Math.hypot(P.x - s.fx, P.z - s.fz); if (d < bd && Math.abs(P.y - s.fy) < 1.2) { bd = d; best = s; }
  }
  return best;
}
function escHide(s) {
  ESC.hidden = s; ESC.crouch = false; P.vx = P.vz = 0; P.x = s.fx; P.z = s.fz; P.yaw = s.yaw; P.pitch = 0;
  escSfx('open');
  for (const g of ESC.guards) if (g.st === 'chase' && g.seen && !g.hunter) g.knowHide = s;   // 隠れるところを見ていた見張りは、開けに来る
  if (!ESC.hideSaid) { ESC.hideSaid = 1; toast(s.barrel ? '大だるの中に隠れた' : '戸棚の中に隠れた', '中にいれば、見張りにもドローンにも見えない。隠れるところを見られると、引きずり出される'); }
}
function escPullOut(g, s) {
  ESC.hidden = null; g.knowHide = null; g.check = null;
  escSfx('open');
  P.yaw = s.yaw;
  toast(s.barrel ? '大だるを、のぞかれた！' : '戸棚を、開けられた！', '見つかった。逃げて');
  escHit(g, 1, s.yaw);
  if (!ESC.busy) escAlarm(g);
}
// ---------- 大だる（閲兵場と中庭。中に隠れられる）----------
const ESC_BIGB = [[19.2, 'L', 43.4], [67.6, 'L', 46.6], [41.4, 'L', 78.4], [65.8, 'L', 81.6], [29.5, 'L', 96.3], [56.5, 'L', 30.5], [119, 0, 6.3], [139.5, 0, 6.3], [139, 0, -11.7]];
function escBigBarrel(x, y, z) {
  const C = [70, 46, 34], h = 1.55;
  escK('wood', x - 0.5, y, z - 0.36, x + 0.5, y + h, z + 0.36, C, 1); escK('wood', x - 0.36, y, z - 0.5, x + 0.36, y + h, z + 0.5, C, 1);
  for (const yy of [0.18, 0.75, 1.32]) { escK('metal', x - 0.515, y + yy, z - 0.375, x + 0.515, y + yy + 0.06, z + 0.375, ESC_IRON); escK('metal', x - 0.375, y + yy, z - 0.515, x + 0.375, y + yy + 0.06, z + 0.515, ESC_IRON); }
  escK('wood', x - 0.42, y + h, z - 0.3, x + 0.42, y + h + 0.04, z + 0.3, [58, 38, 28]);
  ESC.cab(x - 0.5, z - 0.5, x + 0.5, z + 0.5, y, h, 1);
}
function escBigBarrels() { for (const [x, y, z] of ESC_BIGB) escBigBarrel(x, y === 'L' ? LOW : y, z); }

// ---------- E を押したときにすること（いちばん近いもの）----------
function escActFind() {
  if (!ESC.ready || !ST.started || ESC.busy) return null;
  if (ESC.hidden) return { k: 'out', t: 'E：外へ出る' };
  if (ESC.carry) { const s = escSpotNear(1.4, true); return s ? { k: 'stash', t: 'E：' + (s.barrel ? '大だる' : '戸棚') + 'に隠す', o: s } : { k: 'drop', t: 'E：下ろす' }; }
  if (escSeals.near()) return { k: 'seal', t: 'E：' + escSeals.title + 'を調べる' };
  const g = escTakeTarget(); if (g) return { k: 'take', t: 'E：短刀の柄で眠らせる', o: g };
  const w = escWinchNear(); if (w) return { k: 'winch', t: w };                                  // 正門の巻き上げ機（押しつづける。x_escape_dread.js）
  const n = escNpcNear(); if (n) return { k: 'talk', t: 'E：話す（' + n.who + '）', o: n };       // 城で働く人（x_escape_talk.js）
  const p = escPassNear(); if (p) return { k: 'pass', t: 'E：隠し通路をくぐる', o: p };
  const l = escLookNear(); if (l) return { k: 'look', t: 'E：' + l.label, o: l };                 // 置き手紙・鏡など
  const b = escBodyNear(); if (b) return { k: 'drag', t: 'E：引きずる', o: b };
  const s = escSpotNear(1.1, true); if (s) return { k: 'hide', t: 'E：' + (s.barrel ? '大だる' : '戸棚') + 'に隠れる', o: s };
  return null;
}
function escAct() {
  const a = escActFind(); if (!a) return;
  if (a.k === 'seal') escSeals.open();
  else if (a.k === 'out') { ESC.hidden = null; escSfx('open'); }
  else if (a.k === 'stash') escDropBody(a.o);
  else if (a.k === 'drop') escDropBody(null);
  else if (a.k === 'take') escTakedown(a.o);
  else if (a.k === 'talk') escNpcTalk(a.o);
  else if (a.k === 'look') escLookUse(a.o);
  else if (a.k === 'pass') escPassUse(a.o);
  else if (a.k === 'drag') escPickBody(a.o);
  else if (a.k === 'hide') escHide(a.o);
}

// ---------- 煙玉（G）----------
const escCloudK = c => c.t < 0.5 ? 0.35 + 1.3 * c.t : c.t > c.life - 2.5 ? Math.max(0, (c.life - c.t) / 2.5) : 1;
function escInSmoke(x, y, z) {
  for (const c of ESC.clouds) { const r = c.r * escCloudK(c); if (r > 0.4 && Math.hypot(x - c.x, z - c.z) < r && y > c.y - 1.5 && y < c.y + 2.5) return true; }
  return false;
}
// 2 点のあいだに煙があるか（見通しをさえぎる）
function escSmoke(x0, y0, z0, x1, y1, z1) {
  if (!ESC.clouds.length) return false;
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L2 = dx * dx + dy * dy + dz * dz || 1;
  for (const c of ESC.clouds) {
    const r = c.r * escCloudK(c) * 0.9; if (r < 0.4) continue;
    const cy = c.y + 1.0, t = clamp(((c.x - x0) * dx + (cy - y0) * dy + (c.z - z0) * dz) / L2, 0, 1);
    const px = x0 + dx * t - c.x, py = (y0 + dy * t - cy) * 0.8, pz = z0 + dz * t - c.z;
    if (px * px + py * py + pz * pz < r * r) return true;
  }
  return false;
}
function escCloud(x, y, z) {
  const R = mkRnd((((x * 73856093) ^ (z * 19349663)) >>> 0) || 7), pf = [];
  for (let i = 0; i < 30; i++) {
    let dx, dy, dz; do { dx = R() * 2 - 1; dy = R(); dz = R() * 2 - 1; } while (dx * dx + dy * dy + dz * dz > 1);
    pf.push([dx, dy, dz, 0.38 + R() * 0.42, R() * 6.28, 0.6 + R() * 0.8, R() < 0.5 ? 1 : 0]);
  }
  ESC.clouds.push({ x, y, z, r: 3.2, t: 0, life: 10, pf });
  if (ESC.clouds.length > 4) ESC.clouds.shift();
}
function escBombThrow() {
  if (ESC.hidden || ESC.bomb) return;
  if (!ESC.bag.s) { toast('煙玉を持っていない', '城のあちこちに落ちている（小地図の灰色の点）'); return; }
  ESC.bag.s--; ESC.stat.sm++; ESC.bomb = escAim(); escThrowAct(ESC.bomb, 0.55); ESC.save(); escSfx('throw');
}
function escBombTick(dt) {
  const b = ESC.bomb;
  if (b) {
    escToss(b, dt / 0.55);
    if (b.t >= 1) {
      ESC.bomb = null; escSfx('smoke'); escCloud(b.x1, b.y1 - 0.05, b.z1);
      if (!ESC.smSaid) { ESC.smSaid = 1; toast('煙が、あたりをおおった', '煙の中の見張りは目が見えず、足も鈍る。煙ごしにも、こちらは見えない'); }
    }
  }
  if (ESC.clouds.length) { for (const c of ESC.clouds) c.t += dt; ESC.clouds = ESC.clouds.filter(c => c.t < c.life); }
}
// ---------- 闇の外套（V）----------
function escCloak() {
  if (ESC.cloakT > 0) return;
  if (!ESC.bag.c) { toast('闇の外套を持っていない', '城のあちこちに落ちている（小地図のすみれ色の点）'); return; }
  ESC.bag.c--; ESC.stat.ck++; ESC.cloakT = 20; ESC.save(); escSfx('cloak'); HIME.act('cloak', { lock: 0.35 });
  toast('闇の外套をまとった', '20 秒のあいだ、見張りの目にもドローンの光にも、かかりにくい。足音も小さくなる');
}

// ---------- お守りの短刀（R ／ マウスをつかんでいるときのクリック。指は「短刀」のボタン、パッドは R3）----------
// 2026-12-08 の要望「第3章の外伝マップで、このみ姫が武器を持っていないので、お守りの短刀を武器にしてください」。
//   ・はじまりの会話で、扉のすきまに返されていた「お守りの短刀」（取り上げられていた守り刀）を手にする。そのあとは、画面の右下にいつも見えている
//   ・見張りの背後で E か R：柄（つか）で打って、眠らせる（それまでの「眠りの香」のかわり。置き手紙の「刃でなく、柄で」）
//   ・見張りが槍を（機兵が腕を）振りかぶったところへ R：受け流す。打たれずにすみ、見張りはよろめいて、少しのあいだ目が見えない
//     少し早めに押しても、0.25 秒のうちに振りかぶってくれば受け流せる。機兵の腕は重いので、こちらが少しはじかれる（打たれはしない）
//   ・刃で人を傷つけることはしない。正面から切りかかって倒すこともできない（見つかったら、逃げて隠れるのが本筋）
//   ・柄頭に結んだお守りは、「何か」が近づくと、かすかに光る（光るだけ。追いはらう力はない）
//   短刀の形・受け流し・お守りの光は、作り手の解釈
const ESC_BL = { k: '', t: 0, dur: 0, cd: 0, buf: 0, got: 1, peek: 0, low: 1, lt: 0, ph: 0, yv: 0, yaw: null, am: null, fx: [], glow: 0, glowSaid: 0, hitAt: 0 };
// 前（左右 60 度ほど）の、手のとどくところで、槍（機兵の腕）を振りかぶっている相手
function escParryTarget() {
  let best = null, bd = 9;
  for (const g of ESC.guards) {
    if (escOff(g) || !(g.wind > 0) || g.st === 'down' || g.st === 'carried' || g.stash) continue;
    const dx = g.x - P.x, dz = g.z - P.z, d = Math.hypot(dx, dz);
    if (d > (g.hunter ? 2.7 : 2.4) || Math.abs(g.y - P.y) > 1.3) continue;
    { const a = Math.atan2(dx, -dz); if (HIME.on ? Math.min(Math.abs(angD(a, P.yaw)), Math.abs(angD(a, HIME.by))) > 1.35 : Math.abs(angD(a, P.yaw)) > 1.05) continue; }      // 第三者視点では、カメラの向きか、体の向きの前
    if (d < bd) { bd = d; best = g; }
  }
  return best;
}
function escBlade() {
  if (!ESC.ready || !ST.started || ESC.busy || ESC.hidden || ESC.carry || !ESC_BL.got) return;
  const g = escParryTarget(); if (g) return escParry(g);
  const t = escTakeTarget(); if (t) return escTakedown(t);
  ESC_BL.buf = 0.25;                                       // すぐあとに振りかぶってきたら、受け流す（escBladeTick）
  if (ESC_BL.cd > 0 || ESC_BL.k) return;
  escBladeAnim('swing', 0.34); ESC_BL.cd = 0.4; escSfx('slash'); HIME.act('swing');
}
function escParry(g) {
  const H = g.hunter, a = Math.atan2(g.x - P.x, -(g.z - P.z));
  g.wind = 0; g.cd = H ? 1.6 : 1.25; g.stag = H ? 0.5 : 1.3; g.daze = Math.max(g.daze || 0, g.stag); g.sp = 0;
  if (!H) {                                                // 見張りは、半歩うしろへ下がる
    _gp.x = g.x + Math.sin(a) * 0.45; _gp.y = g.y; _gp.z = g.z - Math.cos(a) * 0.45; collide(_gp, _go);
    if (Math.abs(_go.floor - g.y) < 0.4) { g.x = _gp.x; g.z = _gp.z; }
  } else ESC.kb = { vx: -Math.sin(a) * 4.2, vz: Math.cos(a) * 4.2, t: 0.2 };      // 機兵の腕は重い。こちらが、はじかれる
  ESC.ifr = Math.max(ESC.ifr, 0.4); ESC_BL.buf = 0; ESC_BL.cd = 0.35;
  escBladeAnim('parry', 0.42); HIME.act('parry', { yaw: a, lock: 0.28 });
  ESC.stat.pr = (ESC.stat.pr || 0) + 1; ESC.save(); escSfx('parry');
  if (!ESC.prSaid) { ESC.prSaid = 1; setTimeout(() => toast(H ? '機兵の腕を、短刀でそらした' : '短刀で、槍を受け流した', H ? '機兵は、すぐにまた来る。足を止めないで' : '見張りがよろめいているすきに。視界の外へ逃げて、身をかくせ'), 520); }      // 知らせは、火花のあとに（まん中の枠で、火花がかくれないよう）
}
function escBladeAnim(k, dur) { const B = ESC_BL; B.k = k; B.t = 0; B.dur = dur; B.hitAt = 0; }
function escBladeTick(dt) {
  const B = ESC_BL;
  if (B.cd > 0) B.cd -= dt;
  if (B.buf > 0) { B.buf -= dt; if (!ESC.hidden && !ESC.carry) { const g = escParryTarget(); if (g) escParry(g); } }
}
// 柄頭のお守りが光る強さ（「何か」が近いほど。x_escape_dread.js の ESC_WR）
function escAmuletK() {
  const W = typeof ESC_WR === 'object' ? ESC_WR : null;
  if (!W || W.st === 'away' || !(W.fade > 0.05) || W.dy > 3) return 0;
  return clamp(1 - (W.d - 3) / 13, 0, 1) * (W.st === 'hunt' ? 1 : 0.65);
}

// ---------- 落ちている物（煙玉・闇の外套）----------
// 部屋ごとに、決まった乱数で置く（廊下・階段・厠などには置かない）。拾った物はセーブに残る
function escItemInit() {
  ESC.items = [];
  const R = mkRnd(2718), skip = /廊下|階段|WC|更衣室|昇降口|玄関|渡り廊下|テラス/, B = ESC_BOUND, have = new Set(ESC.got);
  const ok = (x, y, z) => {
    for (const q of ESC.items) if (Math.hypot(q.x - x, q.z - z) < 4 && Math.abs(q.y - y) < 1.5) return false;
    for (const o of ESC_OBJ) if (o.px !== undefined && Math.hypot(o.px - x, o.pz - z) < 3 && Math.abs(o.py - y) < 1.5) return false;
    for (const d of ESC_DOCS) if (!d.off && Math.hypot(d.px - x, d.pz - z) < 2.5 && Math.abs(d.py - y) < 1.5) return false;
    return !(Math.hypot(ESC_START.x - x, ESC_START.z - z) < 2.5 && Math.abs(ESC_START.y - y) < 1.5);
  };
  const add = (x, y, z, kind, r) => {
    const i = nvNear(x, y, z, 1.6); if (i < 0) return false;
    const X = NV.x[i], Y = NV.y[i], Z = NV.z[i];
    if (r && (X < r.x0 + 0.3 || X > r.x1 - 0.3 || Z < r.z0 + 0.3 || Z > r.z1 - 0.3)) return false;
    if (!ok(X, Y, Z)) return false;
    ESC.items.push({ x: X, y: Y, z: Z, kind, id: ESC.items.length }); return true;
  };
  add(108, 10.95, 17.5, 's'); add(110, 7.35, 17, 'c');                      // 幽閉の間を出てすぐ（禁書庫）と、本城 3 階
  for (const r of ROOMS) {
    if (skip.test(r.name)) continue;
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    if (cx < B.x0 || cx > B.x1 || cz < B.z0 || cz > B.z1) continue;
    const A = (r.x1 - r.x0) * (r.z1 - r.z0), n = A > 600 ? 3 + (R() < 0.5 ? 1 : 0) : A > 150 ? (R() < 0.6 ? 1 : 0) + (R() < 0.15 ? 1 : 0) : (R() < 0.4 ? 1 : 0);
    for (let k = 0, tries = 0; k < n && tries < n * 6; tries++) {
      const x = r.x0 + 0.8 + R() * Math.max(0.1, r.x1 - r.x0 - 1.6), z = r.z0 + 0.8 + R() * Math.max(0.1, r.z1 - r.z0 - 1.6), kind = R() < 0.68 ? 's' : 'c';
      if (add(x, r.y, z, kind, r)) k++;
    }
  }
  for (const q of ESC.items) q.got = have.has(q.id);
}
function escItemTick() {
  for (const q of ESC.items) {
    if (q.got || Math.abs(P.y - q.y) > 1.5 || Math.hypot(P.x - q.x, P.z - q.z) > 1.1) continue;
    const s = q.kind === 's';
    if (s ? ESC.bag.s >= 3 : ESC.bag.c >= 2) { if (!q.fullSaid) { q.fullSaid = 1; toast(s ? '煙玉は、もう持てない（3 つまで）' : '闇の外套は、もう持てない（2 枚まで）'); } continue; }
    q.got = true; ESC.got.push(q.id); if (s) ESC.bag.s++; else ESC.bag.c++; ESC.save(); escSfx('pick'); HIME.act('pick');
    const first = s ? !ESC.sSaid : !ESC.cSaid; if (s) ESC.sSaid = 1; else ESC.cSaid = 1;
    toast(s ? '煙玉を拾った（G で投げる）' : '闇の外套を拾った（V でまとう）',
      first ? (s ? '煙の中では、見張りもドローンも何も見えない。追っ手の足も鈍る' : '20 秒のあいだ、闇にまぎれて見つかりにくくなる') : (s ? '煙玉 ' + ESC.bag.s + ' / 3' : '闇の外套 ' + ESC.bag.c + ' / 2'));
  }
}

// ---------- 隠し通路（垂れ幕の裏・床の格子）----------
// 端は、部屋の中の位置（u, v）か、そのままの座標。歩ける網に寄せ、垂れ幕は近くの壁に掛ける（壁がなければ床の格子にする）
const ESC_PASS = [
  { a: { r: ['本館', 4, '図書室'], u: 0.95, v: 0.85 }, b: { r: ['本館', 1, '心の教室'], u: 0.12, v: 0.85 }, ka: 'tap', kb: 'tap' },          // 禁書庫 ⇄ 懺悔室
  { a: { r: ['本館', 1, '応接室'], u: 0.5, v: 0.75 }, b: { r: ['2号館', 1, '中学会議室'], u: 0.5, v: 0.3 }, ka: 'grate', kb: 'grate' },    // 謁見の控え ⇄ 小軍議の間（中庭の下）
  { a: { r: ['2号館', 4, '物理・地学準備室'], u: 0.06, v: 0.3 }, b: { r: ['2号館', 2, '生物準備室'], u: 0.2, v: 0.3 }, ka: 'tap', kb: 'tap' }, // 工房の倉 ⇄ 標本庫
  { a: { r: ['第1体育館', 2, '器具庫'], u: 0.15, v: 0.85 }, b: [93, -4.05, 50], ka: 'tap', kb: 'grate' },                                  // 練兵場の武具庫 ⇄ 倉庫
  { a: [8, -4.2, 56], b: [64, -4.2, 104], ka: 'grate', kb: 'grate' },                                                                       // 閲兵場の西 ⇄ 正門の西
  { a: { r: ['1号館', 4, 'パソコン室'], u: 0.06, v: 0.85 }, b: { r: ['1号館', 1, '調理室'], u: 0.05, v: 0.85 }, ka: 'tap', kb: 'tap' },      // 兵舎 4 階 ⇄ 1 階
  { a: { r: ['本館', 4, '第2図書室'], u: 0.92, v: 0.85 }, b: { r: ['3号館', 4, '多目的教室Ⅱ'], u: 0.92, v: 0.8 }, ka: 'tap', kb: 'tap' },   // 記録庫 ⇄ 武器庫
  { a: { r: ['交龍館', 3, '安田ホール'], u: 0.08, v: 0.85 }, b: [145, 0, 7], ka: 'tap', kb: 'grate' },                                      // 謁見の間 ⇄ 中庭
  { a: [113.5, 0, -12], b: [111, -1.25, 35], ka: 'grate', kb: 'grate' },                                                                    // 中庭 ⇄ 馬車だまり（本城の下）
  { a: { r: ['芸術棟', 1, '美術室'], u: 0.15, v: 0.2 }, b: { r: ['第1体育館', 1, '柔道場'], u: 0.85, v: 0.85 }, ka: 'tap', kb: 'tap' },     // 宝物庫 ⇄ 組み手の間
];
function escPassPt(e) {
  if (Array.isArray(e)) return e;
  const [b, f, n] = e.r;
  const r = ROOMS.find(q => q.name === n && q.bld === b && q.fl === f) || ROOMS.find(q => q.name === n && q.bld === b) || ROOMS.find(q => q.name === n);
  return r ? [r.x0 + (r.x1 - r.x0) * e.u, r.y, r.z0 + (r.z1 - r.z0) * e.v] : null;
}
function escSolidAt(x, y, z) {
  if (y < terrainY(x, z)) return true;
  const l = GRID.get((Math.floor(x / CELL) + 2048) * 4096 + (Math.floor(z / CELL) + 2048)); if (!l) return false;
  const a = SOL.a;
  for (let j = 0; j < l.length; j++) { const o = l[j] * 6; if (x > a[o] && x < a[o + 3] && y > a[o + 1] && y < a[o + 4] && z > a[o + 2] && z < a[o + 5]) return true; }
  return false;
}
// (x, y, z) から 4 方向に、垂れ幕をかけられる壁をさがす（腰の高さと頭の上がふさがり、左右 0.45m まで壁がつづく＝戸口・窓・家具ではない）
function escWallAt(x, y, z) {
  let wall = null;
  for (const [ux, uz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let s = 0.25; s < 0.95; s += 0.05) {
      if (!escSolidAt(x + ux * s, y + 1.2, z + uz * s)) continue;
      const wx = x + ux * (s + 0.04), wz = z + uz * (s + 0.04);
      if ([-0.45, 0, 0.45].every(o => escSolidAt(wx - uz * o, y + 1.2, wz + ux * o) && escSolidAt(wx - uz * o, y + 2.3, wz + ux * o)) && (!wall || s < wall.d)) wall = { ux, uz, d: s };
      break;
    }
  }
  return wall;
}
// 布のかかる広さ（幅 1m・高さ 0.4〜2.2m）で、いちばん手前の壁の面までのへだたり（5mm きざみ）。escWallAt の d は 5cm きざみなので、そのまま使うと布が壁の中へ入る。壁から 10cm より出ている棚や槍立ては、数えない
function escWallFace(x, y, z, w) {
  let f = w.d;
  for (let u = -0.5; u <= 0.51; u += 0.25) for (let v = 0.4; v <= 2.21; v += 0.2) {
    const hit = s => escSolidAt(x - w.uz * u + w.ux * s, y + v, z + w.ux * u + w.uz * s); if (hit(w.d - 0.1)) continue;
    for (let s = w.d - 0.095; s < f; s += 0.005) if (hit(s)) { f = s; break; }
  }
  return f;
}
function escPassInit() {
  ESC.pass = [];
  ESC_PASS.forEach((d, k) => {
    const ends = [];
    for (const [e, kind, side] of [[d.a, d.ka, 0], [d.b, d.kb, 1]]) {
      const p = escPassPt(e); if (!p) return;
      let i = nvNear(p[0], p[1], p[2], 3); if (i < 0) return;
      let wall = null;
      if (kind === 'tap') {                        // まわり 3.5m の中で、垂れ幕をかけられる壁ぎわの点をさがす（なければ床の格子）
        let best = null;
        for (let gx = -3.5; gx <= 3.5; gx += 0.5) for (let gz = -3.5; gz <= 3.5; gz += 0.5) {
          const j = nvNear(p[0] + gx, NV.y[i], p[2] + gz, 0.3); if (j < 0 || Math.abs(NV.y[j] - NV.y[i]) > 0.3) continue;
          const w = escWallAt(NV.x[j], NV.y[j], NV.z[j]); if (!w) continue;
          const sc = Math.hypot(NV.x[j] - p[0], NV.z[j] - p[2]) + w.d * 0.8;
          if (!best || sc < best.sc) best = { j, w, sc };
        }
        if (best) { i = best.j; wall = best.w; }
      }
      const x = NV.x[i], y = NV.y[i], z = NV.z[i]; if (wall) wall.f = escWallFace(x, y, z, wall);
      ends.push({ x, y, z, node: i, kind: wall ? 'tap' : 'grate', wall, yaw: wall ? Math.atan2(-wall.ux, wall.uz) : null, bit: 1 << (k * 2 + side) });
    }
    const p = { a: ends[0], b: ends[1], k };
    ends[0].o = ends[1]; ends[1].o = ends[0]; ends[0].p = ends[1].p = p;
    ESC.pass.push(p);
  });
}
function escPassFound() { let n = 0; for (const p of ESC.pass) for (const e of [p.a, p.b]) if (ESC.pf & e.bit) n++; return n; }
function escPassTick() {
  for (const p of ESC.pass) for (const e of [p.a, p.b]) {
    if (ESC.pf & e.bit) continue;
    if (Math.abs(P.y - e.y) > 1.5 || Math.hypot(P.x - e.x, P.z - e.z) > 3) continue;
    if (!escLos(P.x, P.y + ESC.eyeH(), P.z, e.x, e.y + 0.6, e.z)) continue;
    ESC.pf |= e.bit; ESC.save(); escSfx('found');
    toast('隠し通路を見つけた', e.kind === 'tap' ? '垂れ幕のうしろに、風の通る穴。E でくぐると、どこかへ抜けられる' : '床の格子の下に、通り道。E でくぐると、どこかへ抜けられる');
  }
}
function escPassNear() {
  let best = null, bd = 1.3;
  for (const p of ESC.pass) for (const e of [p.a, p.b]) {
    const d = Math.hypot(P.x - e.x, P.z - e.z); if (d < bd && Math.abs(P.y - e.y) < 1.2) { bd = d; best = e; }
  }
  return best;
}
function escPassUse(e) {
  if (ESC.carry) { toast('引きずったままでは、通れない', 'E で下ろしてから'); return; }
  const o = e.o;
  ESC.busy = true; ESC.pf |= e.bit | o.bit; ESC.stat.ps++; ESC.save(); escSfx('passage');
  for (const g of ESC.guards) if (g.st === 'chase') { g.lost = Math.max(g.lost, 1.4); g.last = e.node; g.knowHide = null; }   // 追っ手は、入ったところで見失う
  for (const r of ESC.drones) if (r.st === 'track') escDroneBack(r);
  const f = $('fade'); f.classList.add('on');
  setTimeout(() => {
    tp(o.x, o.y, o.z, o.yaw === null ? P.yaw : o.yaw); ST.room = undefined; ESC.crouch = o.kind === 'grate';
    f.classList.remove('on'); ESC.busy = false;
    if (ESC_KJ.sc !== 2) escPassSay();           // 「あの人」に手を引かれてくぐったときは、姿が消えてから（esc_kinji.js）
  }, 450);
}
function escPassSay() { if (ESC.passSaid) return; ESC.passSaid = 1; toast('隠し通路をぬけた', '追っ手は、入ったところで見失う。見つけた通路は、小地図に金の四角で出る'); }

// ---------- 監視ドローン ----------
// 歩ける網の上を、宙にういて見まわる（屋内は床から 2.35m、外は 4.2m）。前の床を照らす光の輪に入りつづけると、警報を鳴らす
function escDroneDefs() {
  const D = [], add = o => { if (o.pts && o.pts.length > 1) D.push(o); };
  add({ pts: cor('1号館', 4) }); add({ pts: cor('1号館', 2) }); add({ pts: cor('1号館', 3), from: 2 });      // 兵舎（見張りのいない建物）
  add({ pts: cor('3号館', 2) }); add({ pts: cor('3号館', 4), from: 2 });                                     // 武器庫棟
  add({ pts: cor('2号館', 2) });                                                                             // 研究棟 2 階
  add({ pts: [[98, 7.35, -4], [108, 7.35, -4], [108, 7.35, 4], [98, 7.35, 4]], loop: 1 });                   // 謁見の間
  add({ pts: [[108, -4.05, 42], [138, -4.05, 42], [138, -4.05, 74], [108, -4.05, 74]], loop: 1 });          // 練兵場の地下の広間
  add({ pts: [[118, 0, -6], [140, 0, -6], [140, 0, 2], [118, 0, 2]], loop: 1 });                             // 中庭
  add({ pts: [[12, -4.2, 40], [74, -4.2, 40], [74, -4.2, 84], [12, -4.2, 84]], loop: 1 });                   // 閲兵場
  add({ pts: [[58, -4.2, 103], [86, -4.2, 102]], from: 2 });                                                 // 正門の前
  return D;
}
function escMakeDrones() {
  ESC.drones = [];
  for (const d of escDroneDefs()) {
    const idx = d.pts.map(p => nvNear(p[0], p[1], p[2], 5)).filter(i => i >= 0);
    if (idx.length < 2) continue;
    const n = idx.length, m = d.loop ? n : n - 1, legs = [];
    let ok = true;
    for (let k = 0; k < m; k++) { const p = nvPath(idx[k], idx[(k + 1) % n], 120000); if (!p) { ok = false; break; } legs.push(p); }
    if (!ok) continue;
    const r = { d, idx, legs, from: d.from || 0, ph: ESC.drones.length * 1.7 };
    escResetDrone(r); ESC.drones.push(r);
  }
}
const escHover = (x, y, z) => hmapAt(x, z) > y + 2.5 ? 2.35 : 4.2;
function escResetDrone(r) {
  const i = r.idx[0];
  r.leg = 0; r.dir = 1; r.path = r.legs[0]; r.pi = 0; r.wait = 0;
  r.x = NV.x[i]; r.z = NV.z[i]; r.gy = NV.y[i]; r.h = escHover(r.x, r.gy, r.z); r.y = r.gy + r.h;
  r.st = 'patrol'; r.k = 0; r.lost = 0; r.see = false; r.callT = 0; r.repT = 0; r.sirT = 0;
  r.yaw = r.path.length > 1 ? Math.atan2(NV.x[r.path[1]] - r.x, -(NV.z[r.path[1]] - r.z)) : 0;
  r.lx = r.x; r.lz = r.z; r.lr = 1.6;
}
function escDroneLegPath(r) { return r.d.loop || r.dir > 0 ? r.legs[r.leg] : r.legs[r.leg - 1].slice().reverse(); }
function escFly(r, sp, dt) {
  const p = r.path;
  if (!p || r.pi >= p.length) return true;
  let i = p[r.pi], dx = NV.x[i] - r.x, dz = NV.z[i] - r.z, d = Math.hypot(dx, dz);
  while (d < 0.4 && r.pi < p.length - 1) { r.pi++; i = p[r.pi]; dx = NV.x[i] - r.x; dz = NV.z[i] - r.z; d = Math.hypot(dx, dz); }
  if (d < 0.3 && r.pi >= p.length - 1) { r.pi = p.length; return true; }
  const st = Math.min(d, sp * dt);
  r.x += dx / d * st; r.z += dz / d * st;
  r.gy += (NV.y[i] - r.gy) * Math.min(1, dt * 4);
  r.yaw += clamp(angD(Math.atan2(dx, -dz), r.yaw), -2.4 * dt, 2.4 * dt);
  return false;
}
function escFlyTo(r, node, cap) {
  const a = nvNear(r.x, r.gy, r.z, 3), p = a >= 0 && node >= 0 ? nvPath(a, node, cap || 30000) : null;
  if (p) { r.path = p; r.pi = 0; return true; }
  return false;
}
function escDroneBack(r) { r.st = 'back'; r.see = false; r.k = Math.min(r.k, 0.3); if (!escFlyTo(r, r.idx[r.leg], 60000)) escResetDrone(r); }
// 警報：近い見張り（4 人まで。見張りのいない兵舎なら、となりの建物から）を、主人公のいる場所へ走らせる
function escDroneCall(r, node) {
  if (node < 0) return;
  const c = [];
  for (const g of ESC.guards) {
    if (g.from > ESC.phase || g.hunter || g.st === 'down' || g.st === 'carried') continue;
    const d = Math.hypot(g.x - r.x, g.z - r.z); if (d > 65 || Math.abs(g.y - r.gy) > 12) continue;
    c.push([d + Math.abs(g.y - r.gy) * 3, g]);
  }
  c.sort((a, b) => a[0] - b[0]);
  for (const [, g] of c.slice(0, 4)) {
    if (g.st === 'chase') { g.last = node; g.lost = 0; continue; }
    if (!escGoto(g, node, 90000)) continue;
    g.st = 'chase'; g.repT = 0.8; g.wait = 0; g.check = null; g.wind = 0; g.knowHide = null; if (g.body) { g.body.found = null; g.body = null; }
    g.susp = 1; g.last = node; g.lost = 0; g.sweep = 1;
  }
}
function escDroneAlarm(r, PS) {
  r.st = 'track'; r.lost = 0; r.k = 1; r.callT = 0; r.repT = 0; r.sirT = 0; r.see = true;
  ESC.raise(3, P.x, P.y, P.z);
  if (!ESC.droneSaid || ESC.t - ESC.droneSaid > 25) { ESC.droneSaid = ESC.t; toast('監視ドローンに見つかった！', '警報で、見張りが集まってくる。物かげや戸棚へ。煙玉も効く'); }
  escDroneCall(r, PS.node);
}
function escDroneTick(r, dt, PS) {
  r.h += (escHover(r.x, r.gy, r.z) - r.h) * Math.min(1, dt * 2);
  r.y = r.gy + r.h + Math.sin(ESC.t * 2.1 + r.ph) * 0.05;
  const cl = ESC.cloakT > 0, out = r.h > 3.2, chest = P.y + 0.9;
  const vis = () => !ESC.busy && !ESC.hidden && escLos(r.x, r.y - 0.2, r.z, P.x, chest, P.z) && !escSmoke(r.x, r.y - 0.2, r.z, P.x, chest, P.z);
  r.lr = (out ? 2.2 : 1.6) * (cl ? 0.65 : 1);
  if (r.st === 'track') {                                  // 見つけた：上から照らしつづけ、警報を鳴らす
    const dx = P.x - r.x, dz = P.z - r.z, d = Math.hypot(dx, dz);
    r.k = 1; r.see = d < (cl ? 5 : 9) && Math.abs(P.y - r.gy) < 2.5 && vis();
    if (r.see) {
      r.lost = 0; r.lx = P.x; r.lz = P.z; ESC.raise(3, P.x, P.y, P.z);
      r.callT -= dt; if (r.callT <= 0) { r.callT = 0.7; escDroneCall(r, PS.node); }
      r.repT -= dt; if (r.repT <= 0 && PS.node >= 0) { r.repT = 0.6; escFlyTo(r, PS.node, 20000); }
      r.yaw += clamp(angD(Math.atan2(dx, -dz), r.yaw), -3 * dt, 3 * dt);
    } else r.lost += dt;
    if (d > 1.5 || !r.see) escFly(r, 3.0, dt);
    r.sirT -= dt; if (r.sirT <= 0) { r.sirT = 1.0; const k = 1 - Math.min(1, Math.hypot(d, (r.gy - P.y) * 2) / 40); if (k > 0.05) escSfx('dalarm', k); }
    if (r.lost > 3.5) escDroneBack(r);
    return;
  }
  // 見まわり・戻り：前の床を、首をふりながら照らす
  const a = r.yaw + Math.sin(ESC.t * 0.9 + r.ph) * 0.55, L = out ? 2.4 : 1.5;
  r.lx = r.x + Math.sin(a) * L; r.lz = r.z - Math.cos(a) * L;
  const inn = Math.abs(P.y - r.gy) < 1.3 && Math.hypot(P.x - r.lx, P.z - r.lz) < r.lr && vis();
  r.k = inn ? Math.min(1, r.k + dt / ((ESC.crouch ? 0.95 : 0.55) * (cl ? 1.8 : 1))) : Math.max(0, r.k - dt / 1.2);
  if (r.k >= 1) return escDroneAlarm(r, PS);
  if (r.st === 'back') { if (escFly(r, 2.2, dt)) { r.st = 'patrol'; r.path = escDroneLegPath(r); r.pi = 0; } return; }
  if (r.wait > 0) { r.wait -= dt; r.yaw += Math.sin(ESC.t * 0.7 + r.ph) * 0.6 * dt; return; }
  if (escFly(r, 1.6, dt)) {
    const n = r.idx.length;
    if (r.d.loop) r.leg = (r.leg + 1) % n;
    else { r.leg += r.dir; if (r.leg >= n - 1) { r.leg = n - 1; r.dir = -1; } else if (r.leg <= 0) { r.leg = 0; r.dir = 1; } }
    r.path = escDroneLegPath(r); r.pi = 0; r.wait = 1.2;
  }
}
// 近くのドローンの羽音
function escHumTick(dt) {
  ESC.humT = (ESC.humT || 0) - dt; if (ESC.humT > 0) return; ESC.humT = 0.36;
  let bd = 16;
  for (const r of ESC.drones) { if (r.from > ESC.phase) continue; const d = Math.hypot(r.x - P.x, r.z - P.z, (r.y - P.y - 1.5) * 1.5); if (d < bd) bd = d; }
  if (bd < 16) escSfx('hum', Math.pow(1 - bd / 16, 1.5));
}

// ---------- 画面の表示 ----------
function escInvHTML() {
  let h = '<span class="hp">';
  for (let i = 0; i < 3; i++) h += '<i' + (i < ESC.hp ? ' class="on"' : '') + '></i>';
  h += '</span><span' + ((ESC.stoneT || 0) > 0 ? ' class="off"' : '') + '><kbd>F</kbd>石</span>';
  h += '<span' + (ESC.bag.s ? '' : ' class="off"') + '><kbd>G</kbd>煙玉 ' + ESC.bag.s + '</span>';
  h += ESC.cloakT > 0 ? '<span class="ck"><kbd>V</kbd>外套 ' + ESC.bag.c + '　まとう ' + Math.ceil(ESC.cloakT) + '</span>'
    : '<span' + (ESC.bag.c ? '' : ' class="off"') + '><kbd>V</kbd>外套 ' + ESC.bag.c + '</span>';
  return h;
}
function escHudSlow() {
  escCapPlace();                                   // 字幕を、札の上へよける（esc_dread.js）
  const set = (id, html, cls) => { const e = $(id); if (!e) return; if (e._h !== html) { e._h = html; e.innerHTML = html; } if (cls !== undefined && e.className !== cls) e.className = cls; };
  set('escPhase', ESC.lv ? ESC_LV[ESC.lv].n + '<small>' + Math.max(0, Math.ceil(ESC.lvT)) + '</small>' : '', ESC.lv ? 'on l' + ESC.lv : '');
  set('escInv', escInvHTML());
  const a = ST.started && !ST.menu && !ST.map && !(ESC_KJ.sc === 2 && ESC_KJ.ph > 2) ? escActFind() : null;      // 倉をぬけた先で「あの人」がふり返るあいだは、案内を重ねない（E は、いつもどおりきく）
  const act = a ? a.t.replace(/^E：/, ESCT.on ? '◇　' : ESCT.padUsed ? 'X　' : 'E　') : '';
  set('escAct', act, a ? 'on' : '');
  document.body.classList.toggle('canAct', !!a);
}
function escRank() {
  const a = ESC.stat.al, n = ESC.caughtN;
  if (!n && !a) return ['満月', '一度も見つからずに、城をぬけた'];
  if (!n && a <= 3) return ['半月', 'つかまることなく、城をぬけた'];
  if (!n) return ['三日月', '幾度も追っ手を振り切り、城をぬけた'];
  if (n <= 2) return ['三日月', 'つかまっても、あきらめなかった'];
  return ['新月', '何度つかまっても、立ちあがった'];
}
function escWinStats() {
  const S = ESC.stat, [rk, rs] = escRank();
  return '<em class="rk">評価　' + rk + '<small>' + rs + '</small></em>' +
    '<em>かかった時間 ' + fmt(ST.t) + '　／　見つかった回数 ' + S.al + '　／　つかまった回数 ' + ESC.caughtN + '</em>' +
    '<em>眠らせた見張り ' + S.dn + '　／　受け流した槍 ' + (S.pr || 0) + '　／　煙玉 ' + S.sm + '　／　闇の外套 ' + S.ck + '　／　隠し通路 ' + S.ps + (ESC.docN ? '　／　文書 ' + escDocCount() + ' / ' + ESC.docN : '') + '</em>' +
    '<em>話した相手 ' + escNpcCount() + ' / ' + ESC_NPC.length + '　／　闇に触れられた回数 ' + S.wr + '</em>';
}
// 画面の重ね表示（見張りの弧より下）：ふちの暗がり・追われているときの紅・外套のすみれ色・打たれたときの赤・しゃがみの帯・戸棚のすきま
function escHudUnder(g, W, H, cx, cy) {
  { const vg = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.38, cx, cy, Math.max(W, H) * 0.74); vg.addColorStop(0, 'rgba(20,0,4,0)'); vg.addColorStop(1, 'rgba(14,0,4,.62)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
  const ak = ESC.alertK || 0;
  if (ak > 0.02) {
    const gr = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.32, cx, cy, Math.max(W, H) * 0.72);
    gr.addColorStop(0, 'rgba(255,0,0,0)'); gr.addColorStop(1, 'rgba(200,0,10,' + (0.34 * ak * (0.75 + 0.25 * Math.sin(ESC.t * 9))).toFixed(3) + ')');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  if (ESC.cloakT > 0) {                          // 闇の外套（のこり 4 秒で点滅）
    const k = ESC.cloakT < 4 ? 0.55 + 0.45 * Math.sin(ESC.t * 10) : 1, gr = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.3, cx, cy, Math.max(W, H) * 0.7);
    gr.addColorStop(0, 'rgba(60,0,90,0)'); gr.addColorStop(1, 'rgba(70,10,110,' + (0.45 * k).toFixed(3) + ')'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  if (ESC.hitK > 0) { g.fillStyle = 'rgba(200,0,0,' + (0.45 * ESC.hitK).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
  const ck = ESC.crouchK || 0;
  if (ck > 0.02 && !ESC.hidden) { g.fillStyle = 'rgba(0,0,0,' + (0.22 * ck).toFixed(3) + ')'; g.fillRect(0, 0, W, H * 0.07); g.fillRect(0, H * 0.93, W, H * 0.07); }
  if (ESC.hidden) {                              // 戸棚（大だる）のすきまから、のぞく
    const a = H * 0.11;
    g.fillStyle = 'rgba(6,2,3,.95)'; g.fillRect(0, 0, W, cy - a); g.fillRect(0, cy + a, W, H - cy - a);
    g.fillStyle = 'rgba(12,5,6,.85)'; for (let x = W * 0.06; x < W; x += W * 0.12) g.fillRect(x - 5, cy - a, 10, a * 2);
    g.fillStyle = 'rgba(44,24,16,.9)'; g.fillRect(0, cy - a - 4, W, 4); g.fillRect(0, cy + a, W, 4);
  }
}
// ドローンの弧（見張りの弧の少し外がわ。青白く、追跡中は赤）
function escHudDrones(g, cx, cy, R) {
  for (const r of ESC.drones) {
    if (r.from > ESC.phase || (r.k < 0.02 && r.st !== 'track')) continue;
    if (Math.abs(r.gy - P.y) > 6 || Math.hypot(r.x - P.x, r.z - P.z) > 40) continue;
    const a = angD(Math.atan2(r.x - P.x, -(r.z - P.z)), P.yaw) - Math.PI / 2, tr = r.st === 'track', k = tr ? 1 : r.k, w = 0.12 + 0.3 * k, RR = R * 1.12;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, RR, a - 0.42, a + 0.42); g.stroke();
    g.strokeStyle = tr ? '#ff2a2a' : 'rgb(' + Math.round(150 + 105 * k) + ',' + Math.round(220 - 120 * k) + ',255)'; g.lineWidth = 4;
    g.beginPath(); g.arc(cx, cy, RR, a - w, a + w); g.stroke();
  }
}
// ---------- お守りの短刀を描く（画面の右下。2026-12-08）----------
// 形: 鞘を払った合口（つばのない短刀）。刃は平造りで、刃文がゆらぐ。はばきと縁は金、柄は白い鮫皮に紅の糸の菱巻き、柄頭は金。
//     柄頭の環（かん）に通した紅い紐で、白い錦のお守り（金の蓮）と、紅い房がさがる（衣の紅い房に、そろえた）
//     手と腕は描かない。短刀だけが、画面の右下にうかぶ（2026-12-08 の要望「短刀の腕が不自然なので、腕は表現せず、短刀のみ表示させて」）
//     歩くとゆれ、見まわすと少しおくれてついてくる。会話・戸棚の中・見張りを引きずるあいだは、下ろす
//     パソコンでは、右下の丸い地図（約 230px）にかからないよう、その左に置く
// 動き（ESC_BL.k）: take = 振りあげて、柄頭で打ちおろす（打つところは、まん中の知らせの枠より上）　parry = 右から左へ払って、受け流す（火花）　swing = 空を切る
//   [時刻, 横, たて（1000 分の 1 画面）, 回り（ラジアン）, 大きさ]
const ESC_BLK = {
  take: [[0, 0, 0, 0, 1], [0.3, -120, -400, 0.27, 0.95], [0.46, -200, -195, 0.37, 0.8], [0.6, -192, -186, 0.34, 0.81], [1, 0, 0, 0, 1]],
  parry: [[0, 0, 0, 0, 1], [0.24, -300, -200, -0.93, 0.9], [0.42, -335, -214, -1.03, 0.9], [1, 0, 0, 0, 1]],
  swing: [[0, 0, 0, 0, 1], [0.28, 40, -170, 0.9, 1.0], [0.6, -360, 70, -1.5, 0.92], [1, 0, 0, 0, 1]],
};
function escBladeKey(k, t) {
  const KF = ESC_BLK[k]; if (!KF) return [0, 0, 0, 1];
  let i = 0; while (i < KF.length - 2 && t > KF[i + 1][0]) i++;
  const a = KF[i], b = KF[i + 1], f = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), e = f * f * (3 - 2 * f);
  return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e, a[4] + (b[4] - a[4]) * e];
}
// ふちの暗がり・紅・すみれ色より下に描く（暗がりが、短刀にもかかる）。火花・お守りの光・案内は escHudBladeTop で上に
function escHudBlade(g, W, H) {
  const B = ESC_BL, dt = clamp(ESC.t - (B.lt || ESC.t), 0, 0.05); B.lt = ESC.t;
  if (!B.got && ESC.t - (ESC.t0 || 0) > 25 && !ESC.talk) B.got = 1;            // はじまりの会話が出なかったときの、念のため
  if (!ESC.talk) B.peek = 0;
  const down = !B.got || !!ESC.hidden || !!ESC.carry || ESC.won || (!!ESC.talk && !B.peek);
  B.low += ((down ? 1 : 0) - B.low) * Math.min(1, dt * (down ? 8 : 5));
  if (B.k) {
    const was = B.t; B.t += dt / B.dur;
    if (B.k === 'parry' && was < 0.24 && B.t >= 0.24) B.hitAt = 1;               // 刃が当たった（火花の場所は、下で決める）
    if (B.k === 'take' && was < 0.46 && B.t >= 0.46) B.hitAt = 2;
    if (B.t >= 1) { B.k = ''; B.t = 0; }
  }
  for (const f of B.fx) f.t += dt;
  if (B.fx.length) B.fx = B.fx.filter(f => f.t < 0.45);
  if (B.yaw === null) B.yaw = P.yaw;
  const dyw = angD(P.yaw, B.yaw); B.yaw = P.yaw;
  B.yv += (clamp(dt > 0 ? dyw / dt : 0, -8, 8) - B.yv) * Math.min(1, dt * 8);
  const sp = Math.hypot(P.vx, P.vz); B.ph += dt * Math.min(sp, 7) * 1.8;
  B.glow += (escAmuletK() - B.glow) * Math.min(1, dt * 2.5);
  B.amC = null; B.midC = null;
  if (HIME.on) return escHudBlade3(W, H);                                      // 第三者視点：短刀は主人公が持っている。ここでは、火花と光と案内の場所だけを決める
  if (B.low > 0.985 && !B.k) { B.am = null; return; }                         // 下ろしている（見えない）
  const u = Math.min(W, H) / 1000, touch = typeof ESCT === 'object' && ESCT.on;
  // もとの位置（柄のまん中）・向き・大きさ。歩くと上下にゆれ、見まわすと少しおくれる
  const wk = Math.min(1, sp / 4.5), run = sp > 5 ? 1 : 0, ck = ESC.crouchK || 0;
  const bx = touch ? W * 0.62 : Math.min(W - Math.max(300 * u, W * 0.2), W - 236 - 110 * u), by = H - 205 * u;      // パソコンは、丸い地図（右下 214px）の左
  const x0 = bx - clamp(B.yv * 26, -60, 60) * u + Math.sin(B.ph) * 7 * wk * u;
  const y0 = by + Math.abs(Math.cos(B.ph)) * 11 * wk * (1 + run * 0.6) * u + Math.sin(ESC.t * 1.7) * 2.5 * u + ck * 26 * u + clamp(P.pitch, -1, 1) * 22 * u + B.low * 560 * u;
  const r0 = -0.5 - clamp(B.yv * 0.035, -0.18, 0.18) + ck * 0.08 + B.low * 0.35, k0 = 0.9 * u * (touch ? 0.86 : 1);
  const pose = t => { const q = B.k ? escBladeKey(B.k, t) : [0, 0, 0, 1]; return { x: x0 + q[0] * u, y: y0 + q[1] * u, r: r0 + q[2], s: k0 * q[3] }; };
  const ps = pose(B.t), cs = Math.cos(ps.r), sn = Math.sin(ps.r);
  const X = (lx, ly) => ps.x + (lx * cs - ly * sn) * ps.s, Y = (lx, ly) => ps.y + (lx * sn + ly * cs) * ps.s;
  // 明るさ：亥の刻の鐘のあと・灯りが消えたら、暗く
  const L = (1 - 0.36 * (typeof ESC_DK === 'object' ? ESC_DK.k : 0)) * (ESC.cloakT > 0 ? 0.82 : 1);
  const c = (r, gg, b, a) => 'rgba(' + Math.round(r * L) + ',' + Math.round(gg * L) + ',' + Math.round(b * L) + ',' + (a === undefined ? 1 : a) + ')';
  B.midC = { x: X(0, -170), y: Y(0, -170) };
  if (B.hitAt === 1) { B.hitAt = 0; B.fx.push({ k: 'spark', x: X(0, -190), y: Y(0, -190), t: 0, sd: ESC.t * 7.3 }); }
  if (B.hitAt === 2) { B.hitAt = 0; B.fx.push({ k: 'thud', x: X(0, 86), y: Y(0, 86), t: 0, sd: 0 }); }
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round';
  // 空を切る：刃先の通ったあとに、細い弧（古いところほど、うすく消える）
  if (B.k === 'swing' && B.t > 0.22 && B.t < 0.78) {
    const pts = [], N = 9, a0 = Math.sin((B.t - 0.22) / 0.56 * Math.PI) * 0.22;
    for (let i = 0; i <= N; i++) { const p = pose(Math.max(0, B.t - 0.2 * (1 - i / N))), c2 = Math.cos(p.r), s2 = Math.sin(p.r); pts.push([p.x + 302 * s2 * p.s, p.y - 302 * c2 * p.s, p.x + 200 * s2 * p.s, p.y - 200 * c2 * p.s]); }
    for (let i = 1; i <= N; i++) {
      const q0 = pts[i - 1], q1 = pts[i];
      g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.lineTo(q1[2], q1[3]); g.lineTo(q0[2], q0[3]); g.closePath();
      g.fillStyle = 'rgba(255,238,220,' + (a0 * Math.pow(i / N, 1.6)).toFixed(3) + ')'; g.fill();
    }
  }
  // ---- 短刀（柄のまん中が原点。刃は上＝−y、柄頭は下＝＋y。刃は左がわ、棟は右がわ）----
  g.save(); g.translate(ps.x, ps.y); g.rotate(ps.r); g.scale(ps.s, ps.s);
  g.beginPath();
  g.moveTo(-12, -70); g.lineTo(-10.5, -250); g.quadraticCurveTo(-9, -292, 3, -303); g.quadraticCurveTo(10, -283, 11.5, -262); g.lineTo(12.5, -70); g.closePath();
  { const bg = g.createLinearGradient(-12, 0, 12.5, 0);
    bg.addColorStop(0, c(238, 244, 252)); bg.addColorStop(0.2, c(212, 220, 232)); bg.addColorStop(0.34, c(150, 160, 178)); bg.addColorStop(0.72, c(116, 126, 144)); bg.addColorStop(1, c(66, 72, 88));
    g.fillStyle = bg; g.fill(); }
  g.save(); g.clip();
  { // 刃文（白くかすむ、ゆるい波）と、灯りの照り返し（見まわすと、すべる）
    g.beginPath(); g.moveTo(-5.5, -72);
    for (let y = -84; y >= -258; y -= 12) g.lineTo(-5.2 + 1.9 * Math.sin(y * 0.11), y);
    g.quadraticCurveTo(-3, -284, 2, -294);
    g.strokeStyle = 'rgba(255,255,255,' + (0.42 * L).toFixed(3) + ')'; g.lineWidth = 4.5; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,' + (0.6 * L).toFixed(3) + ')'; g.lineWidth = 1.2; g.stroke();
    const hx = 3 + 5 * Math.sin(P.yaw * 3 + P.pitch * 2), gl = (0.25 + Math.min(0.5, Math.abs(B.yv) * 0.22)) * L;
    const hg = g.createLinearGradient(0, -90, 0, -290);
    hg.addColorStop(0, 'rgba(255,214,170,0)'); hg.addColorStop(0.5, 'rgba(255,226,192,' + gl.toFixed(3) + ')'); hg.addColorStop(1, 'rgba(255,214,170,0)');
    g.fillStyle = hg; g.fillRect(hx - 1.8, -290, 3.6, 200);
  }
  g.restore();
  g.strokeStyle = c(36, 40, 52, 0.9); g.lineWidth = 1.3; g.stroke();
  const gold = () => { const gg = g.createLinearGradient(-16, 0, 16, 0); gg.addColorStop(0, c(255, 230, 150)); gg.addColorStop(0.45, c(214, 160, 60)); gg.addColorStop(1, c(112, 74, 24)); return gg; };
  // はばき（刃のつけ根の金）と、縁（柄の口の金）
  g.fillStyle = gold(); g.beginPath(); g.moveTo(-14, -52); g.lineTo(-13, -72); g.lineTo(13.5, -72); g.lineTo(14.5, -52); g.closePath(); g.fill();
  g.strokeStyle = c(66, 40, 10, 0.9); g.lineWidth = 1; g.stroke();
  g.strokeStyle = c(255, 242, 196, 0.45); for (let i = -9; i <= 9; i += 6) { g.beginPath(); g.moveTo(i - 3, -55); g.lineTo(i + 3, -69); g.stroke(); }
  g.fillStyle = gold(); g.fillRect(-16, -52, 32, 9); g.strokeStyle = c(66, 40, 10, 0.9); g.strokeRect(-16, -52, 32, 9);
  // 柄：白い鮫皮に、紅の糸の菱巻き
  g.beginPath(); g.moveTo(-15, -43); g.quadraticCurveTo(-13, 12, -15.5, 70); g.lineTo(15.5, 70); g.quadraticCurveTo(13, 12, 15, -43); g.closePath();
  g.fillStyle = c(232, 224, 210); g.fill();
  g.save(); g.clip();
  g.strokeStyle = c(170, 24, 44); g.lineWidth = 6.5; g.lineCap = 'butt';
  for (let y = -50; y < 72; y += 17) { g.beginPath(); g.moveTo(-17, y); g.lineTo(17, y + 15); g.moveTo(17, y); g.lineTo(-17, y + 15); g.stroke(); }
  g.strokeStyle = c(255, 120, 130, 0.35); g.lineWidth = 1.4;
  for (let y = -50; y < 72; y += 17) { g.beginPath(); g.moveTo(-17, y - 2.2); g.lineTo(17, y + 12.8); g.stroke(); }
  g.restore();
  g.strokeStyle = c(60, 30, 30, 0.8); g.lineWidth = 1.2; g.stroke();
  // 柄頭（金。龍の紋を、ちいさな丸で）
  g.beginPath(); g.moveTo(-15.5, 68); g.lineTo(-15.5, 78); g.quadraticCurveTo(0, 92, 15.5, 78); g.lineTo(15.5, 68); g.closePath();
  g.fillStyle = gold(); g.fill(); g.strokeStyle = c(66, 40, 10, 0.9); g.lineWidth = 1; g.stroke();
  g.beginPath(); g.arc(0, 78, 4.2, 0, 7); g.strokeStyle = c(110, 66, 14); g.lineWidth = 1.2; g.stroke();
  g.beginPath(); g.arc(0.8, 77.4, 1.8, 0.5, 5.2); g.stroke();
  g.beginPath(); g.arc(0, 95, 4.4, 0, 7); g.strokeStyle = c(196, 146, 52); g.lineWidth = 2.4; g.stroke();      // 柄頭の環（お守りの紐を通す）
  g.restore();
  // ---- お守り（柄頭の環から紐でさがる。ゆれる）----
  const pmx = X(0, 99), pmy = Y(0, 99), L1 = 30 * ps.s, L2 = 34 * ps.s, G = 2400 * u, d2 = dt * dt;
  if (!B.am) B.am = { x: pmx, y: pmy + L1, px: pmx, py: pmy + L1, x2: pmx, y2: pmy + L1 + 36 * ps.s + L2, px2: pmx, py2: pmy + L1 + 36 * ps.s + L2 };
  const A = B.am;
  { const vx = (A.x - A.px) * 0.95, vy = (A.y - A.py) * 0.95; A.px = A.x; A.py = A.y; A.x += vx; A.y += vy + G * d2; }
  { const vx = (A.x2 - A.px2) * 0.93, vy = (A.y2 - A.py2) * 0.93; A.px2 = A.x2; A.py2 = A.y2; A.x2 += vx; A.y2 += vy + G * d2; }
  { const dx = A.x - pmx, dy = A.y - pmy, d = Math.hypot(dx, dy) || 1; A.x = pmx + dx / d * L1; A.y = pmy + dy / d * L1; }
  const ang = Math.atan2(A.x - pmx, A.y - pmy), ux = Math.sin(ang), uy = Math.cos(ang), qbx = A.x + ux * 36 * ps.s, qby = A.y + uy * 36 * ps.s;
  { const dx = A.x2 - qbx, dy = A.y2 - qby, d = Math.hypot(dx, dy) || 1; A.x2 = qbx + dx / d * L2; A.y2 = qby + dy / d * L2; }
  g.strokeStyle = c(168, 22, 42); g.lineWidth = 2.4 * ps.s; g.beginPath(); g.moveTo(pmx, pmy); g.lineTo(A.x, A.y); g.stroke();
  { // 房（紅い糸の束）
    const tx = A.x2 - qbx, ty = A.y2 - qby, nx = -ty / L2, ny = tx / L2;
    g.lineWidth = 1.6 * ps.s;
    for (let i = -3; i <= 3; i++) { g.strokeStyle = c(i & 1 ? 150 : 190, 20, i & 1 ? 36 : 44); g.beginPath(); g.moveTo(qbx + nx * i * 1.2 * ps.s, qby + ny * i * 1.2 * ps.s); g.lineTo(A.x2 + nx * i * 3.6 * ps.s, A.y2 + ny * i * 3.6 * ps.s); g.stroke(); }
    g.fillStyle = c(196, 156, 60); g.beginPath(); g.ellipse(qbx + tx * 0.12, qby + ty * 0.12, 5 * ps.s, 3.4 * ps.s, Math.atan2(ty, tx), 0, 7); g.fill();
  }
  g.save(); g.translate(A.x, A.y); g.rotate(-ang); g.scale(ps.s, ps.s);
  g.fillStyle = c(190, 28, 48); g.beginPath(); g.ellipse(-4.5, 2, 4.6, 3.2, 0.5, 0, 7); g.ellipse(4.5, 2, 4.6, 3.2, -0.5, 0, 7); g.fill();      // 飾り結び
  g.beginPath(); g.moveTo(-9, 5); g.lineTo(9, 5); g.lineTo(11, 34); g.quadraticCurveTo(0, 38, -11, 34); g.closePath();
  { const pg = g.createLinearGradient(-11, 0, 11, 0); pg.addColorStop(0, c(252, 248, 238)); pg.addColorStop(1, c(194, 184, 172)); g.fillStyle = pg; g.fill(); }
  g.strokeStyle = c(214, 168, 66); g.lineWidth = 1.4; g.stroke();
  g.strokeStyle = c(222, 172, 60); g.lineWidth = 1.3; g.beginPath();                                       // 金の蓮
  g.moveTo(0, 27); g.quadraticCurveTo(-4.5, 20, 0, 12.5); g.quadraticCurveTo(4.5, 20, 0, 27);
  g.moveTo(0, 27); g.quadraticCurveTo(-8.5, 25, -8.5, 17.5); g.quadraticCurveTo(-3, 19.5, 0, 27);
  g.moveTo(0, 27); g.quadraticCurveTo(8.5, 25, 8.5, 17.5); g.quadraticCurveTo(3, 19.5, 0, 27); g.stroke();
  g.restore();
  B.amC = { x: A.x + ux * 20 * ps.s, y: A.y + uy * 20 * ps.s, s: ps.s, a: ang };
  g.restore();
}
function escHudBlade3(W, H) {
  const B = ESC_BL, m = CAM.proj(...HIME.tip(), W, H), a = B.low < 0.5 && !ESC.hidden ? CAM.proj(...HIME.amulet(), W, H) : null;
  B.midC = m ? { x: m[0], y: m[1] } : { x: W / 2, y: H / 2 };
  if (B.hitAt) { B.fx.push({ k: B.hitAt === 1 ? 'spark' : 'thud', x: B.midC.x, y: B.midC.y, t: 0, sd: ESC.t * 7.3 }); B.hitAt = 0; }
  if (a) B.amC = { x: a[0], y: a[1], s: 0.10 * H / (2 * a[2] * Math.tan(CAM.fov / 2)) / 70 * 2.2, a: 0 };
}
// 上に重ねるもの：受け流した火花・柄頭で打った衝撃・お守りの光・「受け流す」の案内
function escHudBladeTop(g, W, H) {
  const B = ESC_BL, u = Math.min(W, H) / 1000;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const f of B.fx) {
    const a = Math.max(0, 1 - f.t / 0.45);
    if (f.k === 'spark') {
      const R = 120 * u * (0.5 + f.t * 2), rg = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, R);
      rg.addColorStop(0, 'rgba(255,250,232,' + (0.85 * a).toFixed(3) + ')'); rg.addColorStop(0.3, 'rgba(255,190,110,' + (0.35 * a).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(255,120,40,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(f.x, f.y, R, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,226,164,' + a.toFixed(3) + ')'; g.lineWidth = 2.4 * u + 0.6;
      for (let i = 0; i < 12; i++) {
        const an = f.sd + i * 0.52 + Math.sin(i * 7.3) * 0.3, r1 = (18 + 280 * f.t) * u * (0.55 + 0.45 * Math.sin(i * 3.1) ** 2), r2 = r1 + 30 * u * a;
        g.beginPath(); g.moveTo(f.x + Math.cos(an) * r1, f.y + Math.sin(an) * r1); g.lineTo(f.x + Math.cos(an) * r2, f.y + Math.sin(an) * r2); g.stroke();
      }
      if (f.t < 0.12) { g.fillStyle = 'rgba(255,240,222,' + (0.16 * (1 - f.t / 0.12)).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
    } else {
      g.strokeStyle = 'rgba(255,236,210,' + (0.55 * a).toFixed(3) + ')'; g.lineWidth = 3 * u + 0.5;
      g.beginPath(); g.arc(f.x, f.y, (14 + 150 * f.t) * u, 0, 7); g.stroke();
    }
  }
  if (HIME.on) escHudGlint(g, W, H, u);
  const m = B.amC;
  if (m && B.glow > 0.02) {                                         // お守りの光（「何か」が近い）
    const k = B.glow * (0.78 + 0.22 * Math.sin(ESC.t * 3.2)), R = 70 * m.s * (1 + 0.6 * B.glow);
    const rg = g.createRadialGradient(m.x, m.y, 0, m.x, m.y, R);
    rg.addColorStop(0, 'rgba(255,236,190,' + (0.55 * k).toFixed(3) + ')'); rg.addColorStop(0.4, 'rgba(255,200,130,' + (0.22 * k).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(255,160,90,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(m.x, m.y, R, 0, 7); g.fill();
  }
  g.restore();
  if (m && B.glow > 0.45 && !B.glowSaid && !ESC.talk && !ESC.busy) { B.glowSaid = 1; ESC.say(ESC_ME, 'お守りが……ほのかに、あたたかい。', '「何か」が近づくと、短刀のお守りが光る。そのときは、動かないで'); }
  if (B.low < 0.3 && !B.k && !ESC.talk && !ESC.busy && B.midC) {     // 槍を振りかぶっている相手が前にいる：受け流せる
    const t = escParryTarget();
    if (t) {
      const q = HIME.on ? CAM.proj(t.x, t.y + (t.hunter ? 1.9 : 1.3), t.z, W, H) : null, px = q ? clamp(q[0], W * 0.2, W * 0.8) : B.midC.x - 90 * u, py = q ? clamp(q[1], H * 0.24, H * 0.6) : B.midC.y, pul = 0.55 + 0.45 * Math.sin(ESC.t * 20);
      const lab = typeof ESCT === 'object' && ESCT.on ? '短刀' : typeof ESCT === 'object' && ESCT.padUsed ? 'R3' : 'R';
      g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.strokeStyle = 'rgba(255,214,130,' + pul.toFixed(3) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(px, py, 30 * u + 14, 0, 7); g.stroke();
      g.font = '700 ' + Math.round(20 * u + 9) + 'px "Yu Gothic UI", "Meiryo", sans-serif';
      g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(lab, px, py); g.fillStyle = '#ffe08a'; g.fillText(lab, px, py);
      g.font = '700 ' + Math.round(14 * u + 8) + 'px "Yu Gothic UI", "Meiryo", sans-serif';
      g.strokeText('受け流す', px, py + 30 * u + 30); g.fillText('受け流す', px, py + 30 * u + 30);
      g.restore();
    }
  }
}
// ふりかぶった穂先（機兵は、こぶし）の、星の形のきらめき：受け流す・離れるの合図。いまにも当たるところで、いちばん強くなる
function escHudGlint(g, W, H, u) {
  for (const o of ESC.guards) {
    if (!(o.wind > 0) || escOff(o)) continue; const A = ESC_HS.on && ESC_HS.st.get(o), L = A && A.seen && A.fl || [[o.x, o.y + 2.3, o.z]], T = o.hunter ? 0.65 : 0.42, k = clamp(1 - o.wind / T, 0, 1);
    for (const p of L) {
      const q = CAM.proj(p[0], p[1], p[2], W, H); if (!q || q[2] > 14) continue;
      const a = Math.min(1, k * 7) * (0.62 + 0.38 * k), R = clamp(H * 0.30 / q[2], 26 * u, 210 * u) * (0.72 + 0.5 * k), r = R * 0.42, rg = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
      rg.addColorStop(0, 'rgba(255,246,226,' + (0.8 * a).toFixed(3) + ')'); rg.addColorStop(0.35, 'rgba(255,150,96,' + (0.34 * a).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(255,40,20,0)'); g.fillStyle = rg; g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fill();
      g.save(); g.translate(q[0], q[1]); g.rotate(0.5 + k * 0.7); g.fillStyle = 'rgba(255,238,214,' + (0.9 * a).toFixed(3) + ')';
      for (let i = 0; i < 4; i++) { const l = i & 1 ? R * 0.62 : R, w = R * 0.045; g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -w); g.lineTo(l, 0); g.lineTo(0, w); g.closePath(); g.fill(); }
      g.restore();
    }
  }
}
// 眠った見張り（うつぶせ。頭が前）。引きずられているときは、槍を落としている
function escDrawDown(g, AR, AR2, RED, SK) {
  const a = hmapAt(g.x, g.z) > g.y + 2 ? 0 : 255, y = 0.13;
  dynPart(g, -0.1, y, -0.62, 0.085, 0.085, 0.38, AR2, a); dynPart(g, 0.1, y, -0.62, 0.085, 0.085, 0.38, AR2, a);      // 脚
  dynPart(g, 0, y + 0.02, 0, 0.23, 0.13, 0.3, AR, a);                                                                  // 胴
  dynPart(g, 0, y + 0.16, -0.1, 0.25, 0.012, 0.48, RED, a);                                                            // マント
  dynPart(g, -0.32, y - 0.02, 0.2, 0.06, 0.06, 0.28, AR, a); dynPart(g, 0.32, y - 0.02, 0.18, 0.06, 0.06, 0.28, AR, a); // 腕
  dynPart(g, 0, y + 0.02, 0.46, 0.13, 0.13, 0.14, AR2, a);                                                             // かぶと
  dynPart(g, 0, y + 0.17, 0.44, 0.018, 0.04, 0.12, RED, a);                                                            // かぶとの飾り
  if (g.st === 'down') dynPart(g, 0.55, 0.03, 0.1, 0.016, 0.016, 1.1, SK, a);                                          // 槍（床に）
}
// 見張りの頭の上の「！」（追ってくる）と「？」（あやしんでいる）。いつもこちらを向く
function escMark(x, y, z, kind) {
  const yw = CAM.yaw, c = Math.cos(yw), s = Math.sin(yw), col = kind === 1 ? [255, 40, 30] : [255, 210, 60], S = 1.7;
  const B = (lx, ly, hx, hy) => dynBox(x + c * lx * S, y + ly * S, z + s * lx * S, hx * S, hy * S, 0.012, yw, col, 255);
  if (kind === 1) { B(0, 0.12, 0.026, 0.1); B(0, -0.05, 0.028, 0.028); }
  else { B(0, 0.22, 0.075, 0.02); B(0.075, 0.155, 0.02, 0.065); B(0.035, 0.1, 0.045, 0.02); B(0, 0.05, 0.02, 0.035); B(0, -0.05, 0.022, 0.022); }
}
// 光らない部分：ドローンの体・落ちている物・隠し通路・煙
function escDrawBody(time) {
  const ex = (x, y, z) => hmapAt(x, z) > y + 2 ? 0 : 255;
  for (const r of ESC.drones) {
    if (r.from > ESC.phase || Math.hypot(r.x - P.x, r.z - P.z) > 90) continue;
    const a = hmapAt(r.x, r.z) > r.y + 0.5 ? 0 : 255, D1 = [80, 74, 88], D2 = [40, 36, 46], D3 = [54, 50, 60], y = r.y;
    dynBox(r.x, y, r.z, 0.3, 0.075, 0.3, r.yaw, D1, a);                                  // 胴
    dynBox(r.x, y, r.z, 0.305, 0.02, 0.305, r.yaw, [150, 20, 30], a);                    // 帝国の紅い帯
    dynBox(r.x, y + 0.1, r.z, 0.16, 0.045, 0.16, r.yaw, D2, a);                          // 背の覆い
    dynBox(r.x, y - 0.13, r.z, 0.1, 0.07, 0.1, r.yaw, D2, a);                            // 下の目（照らす灯り）の箱
    for (let k = 0; k < 2; k++) dynBox(r.x, y + 0.02, r.z, 0.66, 0.022, 0.04, r.yaw + Math.PI / 4 + k * Math.PI / 2, D3, a);   // 腕
    for (let k = 0; k < 4; k++) {
      const an = r.yaw + Math.PI / 4 + k * Math.PI / 2, ox = Math.cos(an) * 0.62, oz = Math.sin(an) * 0.62;
      dynBox(r.x + ox, y + 0.05, r.z + oz, 0.05, 0.055, 0.05, 0, D2, a);                // モーター
      dynBox(r.x + ox, y + 0.115, r.z + oz, 0.24, 0.006, 0.032, time * 40 + k, [112, 106, 118], a);   // 羽
    }
  }
  for (const q of ESC.items) {
    if (q.got || Math.abs(q.y - P.y) > 6 || Math.hypot(q.x - P.x, q.z - P.z) > 40) continue;
    const a = ex(q.x, q.y, q.z), y = q.y + 0.85 + Math.sin(time * 1.6 + q.id) * 0.05, yw = time * 0.8 + q.id;
    if (q.kind === 's') { dynBox(q.x, y, q.z, 0.08, 0.08, 0.08, yw, [44, 42, 48], a); dynBox(q.x, y, q.z, 0.085, 0.07, 0.085, yw + Math.PI / 4, [52, 50, 56], a); dynBox(q.x, y + 0.1, q.z, 0.025, 0.03, 0.025, yw, [110, 90, 60], a); }
    else { dynBox(q.x, y, q.z, 0.2, 0.035, 0.14, yw, [30, 16, 40], a); dynBox(q.x, y + 0.045, q.z, 0.17, 0.012, 0.11, yw, [64, 30, 88], a); }
  }
  for (const p of ESC.pass) for (const e of [p.a, p.b]) {
    if (Math.abs(e.y - P.y) > 6 || Math.hypot(e.x - P.x, e.z - P.z) > 45) continue;
    const a = ex(e.x, e.y, e.z);
    if (e.kind === 'tap') {                                // 壁の垂れ幕（裏に穴）
      const w = e.wall, fx = e.x + w.ux * (w.f - 0.025), fz = e.z + w.uz * (w.f - 0.025), yw = Math.atan2(w.ux, -w.uz);
      dynBox(fx, e.y + 1.3, fz, 0.55, 0.95, 0.012, yw, [92, 12, 22], a);
      dynBox(fx - w.ux * 0.008, e.y + 1.55, fz - w.uz * 0.008, 0.22, 0.26, 0.012, yw, [150, 110, 50], a);
      dynBox(fx - w.ux * 0.012, e.y + 1.55, fz - w.uz * 0.012, 0.13, 0.17, 0.012, yw, [92, 12, 22], a);
      dynBox(fx, e.y + 2.27, fz, 0.64, 0.025, 0.03, yw, ESC_IRON, a);
    } else {                                               // 床の格子
      const y = e.y + 0.012;
      dynBox(e.x, y - 0.008, e.z, 0.42, 0.004, 0.42, 0, [8, 6, 8], a);
      for (const s of [-1, 1]) { dynBox(e.x + s * 0.42, y, e.z, 0.03, 0.018, 0.45, 0, ESC_IRON, a); dynBox(e.x, y, e.z + s * 0.42, 0.45, 0.018, 0.03, 0, ESC_IRON, a); }
      for (const k of [-0.21, 0, 0.21]) dynBox(e.x + k, y, e.z, 0.018, 0.015, 0.42, 0, [52, 46, 50], a);
    }
  }
  if (ESC.bomb) { const t = ESC.bomb.t, [x, y, z] = escTossAt(ESC.bomb), a = 0.026, b = 0.037; dynBox(x, y, z, b, a, a, t * 9, [44, 42, 48], 255); dynBox(x, y, z, a, b, a, t * 9, [40, 38, 44], 255); dynBox(x, y, z, a, a, b, t * 9, [44, 42, 48], 255); dynBox(x, y, z, 0.030, 0.006, 0.030, t * 9, [150, 26, 40], 255); }      // 手に持てる大きさ（1 人称のときは 14cm あった）
}
// 煙：カメラへ向けた、ふちのぼけた半透明の板を重ねる。ふくらんで、ゆっくりうずまき、薄れていく
// （make_escape.py が、校舎の半透明の面のあとで ESC.fx を呼ぶ。奥行きは書かない）
const ESC_FXW = 10, ESC_FXN = 4 * 30 * 6 + 2 * 48 * 6;     // 煙 4 つぶん ＋「何か」と、遠くをよぎる影のぶん
const ESC_FX = { prog: null, vao: null, buf: null, f: new Float32Array(ESC_FXW * ESC_FXN) };
const ESC_FX_VS = `#version 300 es
in vec3 aPos; in vec3 aNrm; in vec2 aUV; in vec2 aCol;   // aNrm = 床の高さ, 回転, 明るさ。aCol = 大きさ, 濃さ
uniform mat4 uVP; uniform vec3 uCam;
out vec2 vQ; out float vA; out float vS; out float vD; out float vY; out float vF; out float vR; out float vT;
void main(){
  vec3 d = uCam - aPos; float dist = length(d); d /= max(dist, 1e-4);
  vec3 r = cross(vec3(0.0, 1.0, 0.0), d); r = length(r) < 1e-3 ? vec3(1.0, 0.0, 0.0) : normalize(r);
  vec3 u = cross(d, r);
  float ca = cos(aNrm.y), sa = sin(aNrm.y);
  vec2 q = vec2(aUV.x * ca - aUV.y * sa, aUV.x * sa + aUV.y * ca) * aCol.x;
  vec3 p = aPos + r * q.x + u * q.y;
  gl_Position = uVP * vec4(p, 1.0);
  vQ = aUV; vA = aCol.y; vS = aNrm.z; vD = dist; vY = p.y; vF = aNrm.x; vR = aNrm.y; vT = aUV.x * sa + aUV.y * ca;
}`;
const ESC_FX_FS = `#version 300 es
precision highp float;
in vec2 vQ; in float vA; in float vS; in float vD; in float vY; in float vF; in float vR; in float vT;
uniform vec3 uCol; uniform vec3 uFog; uniform float uFogD;
out vec4 o;
void main(){
  float r = length(vQ), an = atan(vQ.y, vQ.x);
  float edge = 0.80 + 0.11 * sin(an * 3.0 + vR * 5.0) + 0.07 * sin(an * 5.0 - vR * 3.0);   // ふちを、ゆらいだ形に
  float a = vA * (1.0 - smoothstep(edge * 0.5, edge, r));
  a *= smoothstep(0.3, 1.6, vD) * smoothstep(vF, vF + 0.45, vY);                          // 目の前の板と、床にささる部分は薄く
  if(a < 0.004) discard;
  vec3 c = uCol * vS * (1.0 + 0.35 * vT) * (1.1 - 0.25 * r);                              // 上のほうを少し明るく
  o = vec4(mix(c, uFog, 1.0 - exp(-vD * uFogD)), a);
}`;
const ESC_FXQ = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
ESC.fx = function (vp, eye, E, time) {
  if (!ESC.ready || (!ESC.clouds.length && !escDreadFxOn())) return;
  const F = ESC_FX, f = F.f;
  if (!F.prog) {
    F.prog = mkProg(ESC_FX_VS, ESC_FX_FS);
    F.vao = gl.createVertexArray(); gl.bindVertexArray(F.vao);
    F.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, F.buf); gl.bufferData(gl.ARRAY_BUFFER, f.byteLength, gl.DYNAMIC_DRAW);
    const B = ESC_FXW * 4;
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, B, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, B, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, B, 24);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, B, 32);
  }
  let n = 0;
  // 板を 1 枚足す（x, y, z = まん中　fl = 床の高さ　rot = 回転　tone = 明るさ　sz = 大きさ　al = 濃さ）
  const put = (x, y, z, fl, rot, tone, sz, al) => {
    if (n + 6 > ESC_FXN) return;
    for (const [qx, qy] of ESC_FXQ) { const o = n * ESC_FXW; f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = fl; f[o + 4] = rot; f[o + 5] = tone; f[o + 6] = qx; f[o + 7] = qy; f[o + 8] = sz; f[o + 9] = al; n++; }
  };
  for (const c of ESC.clouds) {
    if (Math.hypot(c.x - eye[0], c.z - eye[2]) > 90) continue;
    const k = escCloudK(c), rr = c.r * k;
    for (const [dx, dy, dz, s, ph, w, tone] of c.pf) {
      if (n + 6 > 4 * 30 * 6) break;
      const x = c.x + dx * rr * 0.78 + Math.sin(time * 0.3 * w + ph) * 0.15, z = c.z + dz * rr * 0.78 + Math.cos(time * 0.27 * w + ph) * 0.15;
      const y = c.y + 0.3 + dy * 2.1 * (0.6 + 0.4 * k) + c.t * 0.035;
      put(x, y, z, c.y - 0.05, ph + time * 0.12 * (w - 1), tone ? 1.08 : 0.9, s * (1.3 + 0.9 * k) * (1 + 0.06 * Math.sin(time * w + ph)), 0.45 * Math.min(1, k * 1.15) * (tone ? 1 : 0.8));
    }
  }
  const n1 = n;
  escDreadFx(put, eye, time);                     // 「何か」の体（煙より、ずっと黒い）。x_escape_dread.js
  if (!n) return;
  const Pg = F.prog;
  gl.useProgram(Pg.p); gl.bindVertexArray(F.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, F.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f.subarray(0, n * ESC_FXW));
  gl.uniformMatrix4fv(Pg.u.uVP, false, vp); gl.uniform3fv(Pg.u.uCam, eye);
  gl.uniform3fv(Pg.u.uFog, E.fog); gl.uniform1f(Pg.u.uFogD, E.fogD);
  if (n1) { gl.uniform3f(Pg.u.uCol, 0.040, 0.036, 0.042); gl.drawArrays(gl.TRIANGLES, 0, n1); }
  if (n > n1) { gl.uniform3f(Pg.u.uCol, 0.0030, 0.0024, 0.0050); gl.drawArrays(gl.TRIANGLES, n1, n - n1); }
  gl.bindVertexArray(null);
};
// 光る部分：ドローンの灯りと光の輪・落ちている物のしるし・隠し通路のしるし
function escDrawGlow(time) {
  for (const r of ESC.drones) {
    if (r.from > ESC.phase || Math.hypot(r.x - P.x, r.z - P.z) > 90) continue;
    const c = r.st === 'track' ? [255, 40, 30] : r.k > 0.3 ? [255, 190, 60] : [255, 236, 200], fy = r.gy + 0.07, ly = r.y - 0.2;
    dynBox(r.x, ly, r.z, 0.08, 0.025, 0.08, r.yaw, c, 255);                                                                    // 下を照らす灯り
    dynBox(r.x + Math.sin(r.yaw) * 0.305, r.y + 0.01, r.z - Math.cos(r.yaw) * 0.305, 0.1, 0.03, 0.006, r.yaw, [255, 50, 40], 255);   // 前の目
    for (let k = 0; k < 4; k++) if ((Math.floor(time * 2.2) + k) & 1) {                                                         // 腕の先の点滅
      const an = r.yaw + Math.PI / 4 + k * Math.PI / 2;
      dynBox(r.x + Math.cos(an) * 0.62, r.y + 0.125, r.z + Math.sin(an) * 0.62, 0.022, 0.012, 0.022, 0, k & 1 ? [255, 60, 50] : [255, 240, 220], 255);
    }
    const n = 12, rr = r.lr, seg = Math.PI * rr / n * 0.62;
    for (let i = 0; i < n; i++) { const t = i / n * 6.2832 + time * 0.5; dynBox(r.lx + Math.cos(t) * rr, fy, r.lz + Math.sin(t) * rr, 0.03, 0.01, seg, t + Math.PI, c, 255); }
    for (let j = 0; j < 4; j++) {                                                                                               // 光の円すい（灯りから輪のふちへ）
      const ang = j * Math.PI / 2 + time * 0.5, ex = r.lx + Math.cos(ang) * rr, ez = r.lz + Math.sin(ang) * rr;
      for (let i = 1; i <= 4; i++) { const t = i / 5; dynBox(r.x + (ex - r.x) * t, ly + (fy - ly) * t, r.z + (ez - r.z) * t, 0.014, 0.014, 0.014, 0, c, 255); }
    }
  }
  for (const q of ESC.items) {
    if (q.got || Math.abs(q.y - P.y) > 6 || Math.hypot(q.x - P.x, q.z - P.z) > 40) continue;
    const y = q.y + 0.85 + Math.sin(time * 1.6 + q.id) * 0.05, c = q.kind === 's' ? [230, 226, 240] : [200, 120, 255];
    for (let i = 0; i < 4; i++) { const t = time * 1.2 + i * Math.PI / 2; dynBox(q.x + Math.cos(t) * 0.28, y - 0.12, q.z + Math.sin(t) * 0.28, 0.018, 0.018, 0.018, 0, c, 255); }
    if (q.kind === 's') dynBox(q.x, y + 0.14, q.z, 0.012, 0.012, 0.012, 0, [255, 170, 60], 255);
    else dynBox(q.x, y + 0.06, q.z, 0.022, 0.012, 0.022, time * 0.8 + q.id, [210, 140, 255], 255);
  }
  for (const p of ESC.pass) for (const e of [p.a, p.b]) {
    if (Math.abs(e.y - P.y) > 6) continue;
    const d = Math.hypot(e.x - P.x, e.z - P.z), found = ESC.pf & e.bit; if (d > 45 || (!found && d > 7)) continue;
    const fl = 0.5 + 0.5 * Math.sin(time * 3 + e.x), c = found ? [255, 196, 90] : [Math.round(150 + 60 * fl), 70, 30];
    if (e.kind === 'tap') {
      const w = e.wall, fx = e.x + w.ux * (w.f - 0.04), fz = e.z + w.uz * (w.f - 0.04), yw = Math.atan2(w.ux, -w.uz);
      if (found) dynBox(fx, e.y + 1.55, fz, 0.05, 0.1, 0.005, yw, c, 255);
      dynBox(fx, e.y + 0.34, fz, 0.5, 0.008, 0.004, yw, c, 255);              // すその下から、もれる光（風の通り道）
    } else {
      dynBox(e.x, e.y + 0.006, e.z, 0.28, 0.002, 0.28, 0, found ? [140, 96, 40] : [Math.round(70 + 40 * fl), 26, 12], 255);
      if (found) for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) dynBox(e.x + sx * 0.42, e.y + 0.035, e.z + sz * 0.42, 0.025, 0.006, 0.025, 0, c, 255);
    }
  }
}
// 小地図：落ちている物・見つけた隠し通路・ドローンと光の輪
function escMiniExtra(g, X, Z, W, H, sc) {
  const inb = (x, z, m) => x > -m && z > -m && x < W + m && z < H + m;
  for (const q of ESC.items) {
    if (q.got || Math.abs(q.y - P.y) > 1.9) continue;
    const x = X(q.x), z = Z(q.z); if (!inb(x, z, 0)) continue;
    g.fillStyle = q.kind === 's' ? '#d6d2da' : '#c48aff'; g.strokeStyle = '#140a10'; g.lineWidth = 1; g.beginPath(); g.arc(x, z, 2.8, 0, 7); g.fill(); g.stroke();
  }
  for (const p of ESC.pass) for (const e of [p.a, p.b]) {
    if (!(ESC.pf & e.bit) || Math.abs(e.y - P.y) > 1.9) continue;
    const x = X(e.x), z = Z(e.z); if (!inb(x, z, 0)) continue;
    g.strokeStyle = '#ffd24a'; g.lineWidth = 2; g.strokeRect(x - 4, z - 4, 8, 8); g.fillStyle = '#2a1808'; g.fillRect(x - 2, z - 2, 4, 4);
  }
  for (const r of ESC.drones) {
    if (r.from > ESC.phase || Math.abs(r.gy - P.y) > 1.9) continue;
    const x = X(r.x), z = Z(r.z); if (!inb(x, z, 20)) continue;
    const tr = r.st === 'track';
    g.fillStyle = tr ? 'rgba(255,40,40,.35)' : 'rgba(255,230,170,' + (0.18 + 0.3 * r.k).toFixed(2) + ')'; g.beginPath(); g.arc(X(r.lx), Z(r.lz), r.lr * sc, 0, 7); g.fill();
    g.fillStyle = tr ? '#ff3030' : '#ffd890'; g.strokeStyle = '#1a0508'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, z - 5); g.lineTo(x + 5, z); g.lineTo(x, z + 5); g.lineTo(x - 5, z); g.closePath(); g.fill(); g.stroke();
  }
}

// ---------- 進行 ----------
ESC.eyeH = function () { return ESC.crouchK === undefined ? 1.6 : 1.6 - 0.62 * ESC.crouchK; };
ESC.speed = function (run, S) { if (ESC.busy || ESC.hidden || HIME.lock > 0) return 0; const v = ESC.crouch ? 1.45 : run ? S[1] : S[0]; return ESC.carry ? Math.min(v, S[0] * 0.6) : v; };
ESC.say = function (who, text, foot) { ESC.sayQ.push([who, text, foot || '']); if (!ESC.sayT) ESC._sayNext(); };
ESC._sayNext = function () {
  if (ESC.talk || ST.menu || ST.map || escKjStage()) { ESC.sayT = setTimeout(ESC._sayNext, 400); return; }      // 会話のあいだと、「あの人」の場面のあいだは、ひとりごとを待たせる
  const s = ESC.sayQ.shift();
  if (!s) { ESC.sayT = 0; return; }
  ESC.speaker = s[0]; memoNext = ''; speak(s[1], s[2]);
  if (s[0] === ESC_ME) HIME.say(s[1]);
  if (s[0] === ESC_ME && typeof ESC_FACES === 'object') {        // 主人公のひとりごとには、顔も（名前は「？？？」のまま。speak が中身を作り直すと消える）
    const im = document.createElement('img'); im.className = 'mf'; im.alt = ''; im.src = ESC_FACES[escFaceOf('', s[1])]; $('memo').appendChild(im);
  }
  ESC.sayT = setTimeout(ESC._sayNext, 5200 + s[1].length * 95);
};
ESC.save = function () { try { localStorage.setItem(ESC_SAVE, JSON.stringify({ p: ESC.phase, n: ESC.caughtN, t: Math.round(ST.t), won: ESC.won ? 1 : 0, d: ESC.docs, b: [ESC.bag.s, ESC.bag.c], g: ESC.got, f: ESC.pf, s: ESC.stat, k: ESC.tk, e: ESC.ev })); } catch (e) { /* 保存できなくても遊べる */ } };
ESC.load = function () { try { const d = JSON.parse(localStorage.getItem(ESC_SAVE) || '{}'); ESC.phase = Number.isInteger(d.p) && d.p >= 0 && d.p <= 3 ? d.p : 0; ESC.caughtN = d.n || 0; ESC.savedT = d.t || 0; ESC.won = !!d.won; ESC.docs = d.d | 0;
  const b = Array.isArray(d.b) ? d.b : []; ESC.bag = { s: clamp(b[0] | 0, 0, 3), c: clamp(b[1] | 0, 0, 2) };
  ESC.got = Array.isArray(d.g) ? d.g.filter(v => Number.isInteger(v) && v >= 0 && v < 4096) : []; ESC.pf = d.f | 0;
  const st = d.s && typeof d.s === 'object' ? d.s : {}; for (const k in ESC.stat) ESC.stat[k] = Math.max(0, st[k] | 0);
  ESC.tk = d.k | 0; ESC.ev = d.e | 0;
} catch (e) { ESC.phase = 0; ESC.docs = 0; } };
// いまの中継地点（鍵を取った場所。まだなら幽閉の間）
ESC.cp = function () { if (ESC.phase <= 0) return ESC_START; const o = ESC_OBJ[ESC.phase - 1]; return { x: o.px, y: o.py, z: o.pz, yaw: P.yaw }; };
ESC.begin = function () {
  const c = ESC.cp(); tp(c.x, c.y, c.z, c.yaw === undefined ? 0 : c.yaw); HIME.snap = 1; ST.t = ESC.savedT || 0;
  for (const g of ESC.guards) escResetGuard(g);
  escStealthReset();
  // 題も、置き手紙の読み上げも出さない。目をあけたら、もう幽閉の間（手紙は、机の上で読める。x_escape_talk.js の ESC_LOOK）。
  //   2026-12-07 から、幽閉の間から始めるときは、主人公のひとりごと（escOpening）から
  ESC.p3T = 0; ESC.voiceT = 0; ESC.rushT = 0; ESC.t0 = ESC.t;
  ESC_BL.got = ESC.phase > 0 ? 1 : 0;            // お守りの短刀：幽閉の間から始めるときは、はじまりの会話の中で手にする
  if (ESC.phase === 1 && !(ESC.ev & 1)) ESC.voiceT = 1.5;  // 印章を取った直後に閉じていても、玉座の声を届ける
  if (ESC.phase >= 2) ESC.ev |= 1;
  if (ESC.phase === 0) ESC.ev &= ~2;             // ひとりごとから始めるときは、廊下の「あの人」も、もう一度
  escDreadReset(true); escKjReset(true);
  ESC.orbs(); ESC.objText();
  if (ESC.phase===0 && innerWidth < innerHeight*.7) P.yaw=.16;
  if (ESC.phase > 0) toast('つづきから', '鍵 ' + ESC.phase + ' / 3　' + ESC.objLine());
  else { document.body.classList.add('escPrologue'); escOpening(); }
};
// はじまりの、主人公のひとりごと（2026-12-07 の要望「第3章の外伝は、このみ姫のセリフからスタートして」）。
//   鍵をまだ 1 つも持っていないとき（幽閉の間から始めるとき）だけ。名前は「？？？」のまま、顔は出す。台詞は作り手の解釈
function escOpening() {
  let n = 0;
  const go = () => {
    if (ESC.won || ESC.phase > 0) { document.body.classList.remove('escPrologue'); return; }
    if (!escTalkStart({ who: '', lines: [
      ['', '（かちり、と錠の外れる音。重い扉が、細く開いた）'],
      ['me@surprise', '……え？　扉が……開いている……？'],
      ['me@worry', 'だれが、開けてくれたの……？　見張りの足音は、聞こえなかったのに。'],
      // 2026-12-08：お守りの短刀を手にする（取り上げられていた守り刀を、扉を開けた「誰か」が返していった。作り手の解釈）。この行から、画面の右下に短刀が出る
      ['', '（扉のすきまに、布の包みがはさまっている。ほどくと、紅い房の結ばれた短刀が出てきた）', () => { ESC_BL.got = 1; ESC_BL.peek = 1; }],
      ['me@surprise', 'これ……わたしの、お守りの短刀！　取り上げられたはずなのに……。'],
      ['me@lonely', 'この部屋の窓から、ずっと月を見ていました。……外で見る月は、どんな色なのでしょう。'],
      ['me@resolve', '――ううん。考えるのは、あと。門の結界をこえれば、城の外へ出られる。'],
      ['me@resolve', '刃は、だれにも向けません。……でも、道をひらくためになら。'],
      ['me@resolve', '今夜しか、ない。……わたしは、ここから出ます。'],
    ], done: () => { ESC_BL.got = 1; ESC.t0 = ESC.t; document.body.classList.remove('escPrologue'); } }) && n++ < 50) setTimeout(go, 200);      // まだ始められない（読みこみ中など）ときは、少し待って、もう一度
  };
  HIME.opening(); go();                        // 行ごとの姿とカメラ（esc_hime.js）
}
ESC.respawn = function () {
  const c = ESC.cp(); tp(c.x, c.y, c.z, c.yaw === undefined ? 0 : c.yaw); HIME.snap = 1; ST.room = undefined; ESC.crouch = false;
  for (const g of ESC.guards) escResetGuard(g);
  escStealthReset();
  ESC.p3T = 0; ESC.rushT = 0;
  escDreadReset(false); escKjReset(false);
};
// why = 「つかまった」のかわりに出す文（闇にのまれた、など）
function escCaught(g, why) {
  ESC.busy = true; ESC.caughtN++; ESC.save(); escSfx('caught'); HIME.caught();
  P.vx = P.vz = 0;
  const o = $('escOver'); o.className = 'on caught'; o.innerHTML = '<b>' + (why || 'つかまった……') + '</b><span>' + (ESC.phase ? '鍵を手に入れた場所から、やり直します' : '幽閉の間から、やり直します') + '</span>';
  setTimeout(() => { ESC.respawn(); o.className = ''; ESC.busy = false; }, 2300);
}
ESC.objLine = function () { const o = ESC_OBJ[ESC.phase]; return ESC.phase < 3 ? '「' + o.name + '」（' + o.where + '）で、' + o.item + 'を手に入れる' : '結界は解けた。正門から、城の外へ'; };
ESC.objText = function () {
  const e = $('escObj'); if (!e) return;
  e.innerHTML = '<i>鍵</i> ' + [0,1,2].map(i=>i<ESC.phase?'<b class="acquired">◆</b>':'<b>◇</b>').join('') + (ESC.docN ? '　<i>文書</i> ' + escDocCount() + ' / ' + ESC.docN : '');
  e.setAttribute('aria-label', '鍵 ' + ESC.phase + ' / 3　文書 ' + escDocCount() + ' / ' + ESC.docN);
};
ESC.orbs = function () {
  if (!NV.done || ESC.won || ESC.phase < 3) { setOrbs(new Float32Array(0)); return; }
  setOrbs(new Float32Array([79.5, -2.9, 117.5, 0.1, 76, -2.9, 117.5, 0.5, 83, -2.9, 117.5, 0.8]));
};
function escPick() {
  const o = ESC_OBJ[ESC.phase];
  ESC.phase++; ESC.save(); ESC.orbs(); ESC.objText(); escSfx(ESC.phase === 3 ? 'gate' : 'key');
  toast(o.item + ' を手に入れた', '鍵 ' + ESC.phase + ' / 3　ここから先は、つかまっても、この場所からやり直せます');
  if (ESC.phase === 1) ESC.voiceT = 1.5;          // ひとつめの鍵：だれもいない玉座から、声がする（x_escape_talk.js の escVoiceTick）
  else if (ESC.phase === 2) {                    // ふたつめの鍵：鐘が鳴って、近くの見張りが工房へ駆けつける（x_escape_dread.js の escRush）
    ESC.say(ESC_ME, '工房の鍵。……こんなものを、ここで作っていたなんて。', '次は、練兵場の 2 階へ。本城 2 階の西から、空中回廊で渡れる');
    ESC.rushT = 1.6;
  } else {                                       // みっつめの鍵：閲兵場の機兵が、ひとつずつ目をさます（ESC.tick）
    ESC.say(ESC_ME, '騎士団の鍵。……三つ、そろった。門の結界が、ほどけていく。', '閲兵場をぬけて、南の正門へ');
    ESC.p3T = 0;
  }
  for (const g of ESC.guards) if (g.from === ESC.phase) escResetGuard(g);
  for (const r of ESC.drones) if (r.from === ESC.phase) escResetDrone(r);
  ESC.hp = 3;
}
function escWin() {
  ESC.busy = true; ESC.won = true; ESC.save(); ESC.orbs(); escSfx('gate');
  if (document.exitPointerLock) document.exitPointerLock();
  ESC.sayQ.length = 0; clearTimeout(ESC.sayT); clearTimeout(memoTimer); $('memo').classList.remove('on'); $('hud').classList.add('hidden');
  document.body.classList.add('escEscaped');
  const o = $('escOver');
  o.className = 'on win';
  o.innerHTML = '<div class="escDawn" aria-hidden="true"></div><b>城の外へ、ぬけ出した</b>' +
    '<span>門の外には、夜明け前の風が吹いていた。<br>扉の鍵を開けたのは、あの人だった。――名前は、聞けなかった。</span>' +
    escWinStats() + '<button id="escEnd">' + (ESC.embedded ? '物語へもどる' : 'もう一度、はじめから') + '</button>';
  $('escEnd').onclick = ESC.finish;
}
ESC.finish = function () {
  if (ESC.embedded) { try { parent.postMessage({ type: 'rebell-escape', event: 'clear', time: Math.round(ST.t), caught: ESC.caughtN, docs: escDocCount(), found: ESC.stat.al, rank: escRank()[0] }, '*'); } catch (e) { /* 親がいなければ何もしない */ } return; }
  ESC.reset(); location.reload();
};
ESC.reset = function () { ESC.phase = 0; ESC.caughtN = 0; ESC.savedT = 0; ST.t = 0; ESC.won = false;      // ST.t も 0 に（ESC.save が ST.t を書くので、やり直したのに時計が続きから始まっていた）
 ESC.docs = 0; ESC.bag = { s: 0, c: 0 }; ESC.got = []; ESC.pf = 0; ESC.tk = 0; ESC.ev = 0; for (const k in ESC.stat) ESC.stat[k] = 0; for (const q of ESC.items) q.got = false; ESC.save(); };
ESC.key = function (code) {
  if (ST.started && !auLive()) auStart();             // 本をひらくクリックがなくなったので、さいしょのキーで音を鳴らしはじめる
  if (escSeals.active) { escSeals.key(code); return true; }
  if (ST.menu && ST.started && code === 'Enter') { ESC.resume(); return true; }
  if (ESC.talk && !ST.map) { if (!ST.menu && !ST.map && (code === 'KeyE' || code === 'Enter' || code === 'Space')) escTalkNext(); return code !== 'Escape'; }      // 会話：E・Enter・Space で次へ
  const play = ST.started && ESC.ready && !ST.menu && !ST.map && !ESC.busy;
  if (code === 'KeyC') { if (play && !ESC.hidden) ESC.crouch = !ESC.crouch; return true; }
  if (code === 'KeyF') { if (play) escThrow(); return true; }
  if (code === 'KeyE') { if (play) escAct(); return true; }
  if (code === 'KeyG') { if (play) escBombThrow(); return true; }
  if (code === 'KeyV') { if (play) escCloak(); return true; }
  if (code === 'KeyR') { if (play) escBlade(); return true; }      // お守りの短刀（もとのゲームの R は、正門へもどる。2026-12-08 まで、何もしないキーだった）
  return code === 'KeyY';
};
// 表紙の画面のあいだ：歩ける場所の網を、少しずつ作る
ESC.pre = function () {
  if (ESC.ready) return;
  const b = $('btnStart');
  if (!nvBuild(24)) {                            // 待つあいだは何も見せていないので、1 コマに長めに使って早く終わらせる
    if (b) { b.disabled = true; b.textContent = '…'; }
    const ip = $('escIntroP'); if (ip) ip.style.width = Math.min(99, Math.round(NV.x.length / 1270)) + '%';
    return;
  }
  if (HIME.loading) { const ip = $('escIntroP'); if (ip) ip.style.width = '99%'; return; }      // 主人公の 3D モデルを読みおわるまで、もう少し待つ（読めなければ、1 人称で始まる）
  for (const o of ESC_OBJ) { const i = nvNear(o.x, o.y, o.z, 6); o.px = i >= 0 ? NV.x[i] : o.x; o.py = i >= 0 ? NV.y[i] : o.y; o.pz = i >= 0 ? NV.z[i] : o.z; }
  // 正門の到達点は格子をくぐった先。手前で案内の印が背後に回らないようにする。
  ESC_OBJ[3].pz = ESC_BOUND.z1;
  escDocInit(); escMakeGuards(); escMakeDrones(); escSpotInit(); escItemInit(); escPassInit(); escNpcInit(); escDreadInit(); ESC.ready = true;
  if (b) { b.disabled = false; } menuText(); ESC.menu();
  ESC.autoStart();
};
// 毎コマ（歩いているあいだ）
ESC.tick = function (dt) {
  ESC.t += dt;
  ESC.crouchK = (ESC.crouchK || 0) + ((ESC.crouch ? 1 : 0) - (ESC.crouchK || 0)) * Math.min(1, dt * 9);
  if (!ESC.ready) return;
  escLight(dt);                                  // 灯りの明るさ（会話のあいだも、ゆれつづける）
  escKjTick(dt);                                 // 扉の鍵を開けた「あの人」（esc_kinji.js。会話のあいだも動く。2026-12-22）
  // 城の外へは出られない。鍵がそろうまで、正門は結界で閉じている
  const B = ESC_BOUND;
  P.x = clamp(P.x, B.x0, B.x1); P.z = clamp(P.z, B.z0, B.z1);
  if (ESC.phase < 3 && P.z > B.gateZ && P.y < -2 && P.x > 60 && P.x < 100) {
    P.z = B.gateZ; P.vz = Math.min(0, P.vz);
    if (!ESC.gateSaid || ESC.t - ESC.gateSaid > 8) { ESC.gateSaid = ESC.t; toast('紅い結界が、門を閉ざしている', '三つの鍵がそろうまで、ここからは出られない（鍵 ' + ESC.phase + ' / 3）'); }
  }
  if (ESC.talk) { escTalkTick(dt); ESC.hudQ = 1; return; }      // 会話のあいだ、城の時間は止まる
  if (ESC.busy) return;
  escPreTick(dt);
  const sp = Math.hypot(P.vx, P.vz), S = CF_SP[CF.sp];
  // dk = 暗いほど、見張りの目はとどかない（灯りが消えているあいだは 7 割まで）
  const PS = { node: nvNear(P.x, P.y, P.z, 2.5), run: S[1], walk: S[0], dark: hmapAt(P.x, P.z) <= P.eyeY, dk: 1 - 0.3 * ESC_DK.k };
  if (ESC.phase === 3) ESC.p3T += dt;
  let al = 0, ms = 0;
  for (const g of ESC.guards) {
    if (escOff(g)) continue;
    if (escKjHold(g, dt)) continue;              // 正門で「あの人」が止めている機兵（esc_kinji.js）
    if (g.late && !g.woke) {                     // 閲兵場の機兵が、ひとつ、目をさます
      g.woke = 1; escSfx('wake');
      const n = ESC.guards.filter(q => q.hunter && q.woke).length;
      toast(n === 1 ? '閲兵場の機兵が、一体、動きだした' : n === 2 ? '機兵が、もう一体、動きだした' : '三体めの機兵が、動きだした', n === 1 ? '機兵は、どこにいても追ってくる。足を止めないで' : '時間がたつほど、追っ手は増える。正門へ、急げ');
      if (n === 1) ESC.say(ESC_ME, '……なに、この足音。地面が、ゆれてる。', '機兵は歩くより少しおそい。しゃがんだままでは、追いつかれる');
    }
    const was = g.st;
    escGuardTick(g, dt, PS);
    if (ESC.busy) return;
    if (g.hunter && g.sp > 0) {                  // 機兵の足音（近いほど大きい）
      g.thT = (g.thT || 0) - dt;
      if (g.thT <= 0) { g.thT = g.st === 'chase' ? 0.36 : 0.66; const d = Math.hypot(g.x - P.x, g.z - P.z, (g.y - P.y) * 2); if (d < 38) escSfx('thud', Math.pow(1 - d / 38, 1.5)); ESC.huntD = d; }
    }
    if (g.st === 'chase') al = 1;
    if (was === 'patrol' && g.st === 'sus') escSfx('sus');
    if (g.susp > ms) ms = g.susp;
  }
  for (const r of ESC.drones) { if (r.from > ESC.phase) continue; escDroneTick(r, dt, PS); if (ESC.busy) return; if (r.st === 'track') al = 1; if (r.k > ms) ms = r.k; }
  ESC.alert = al; ESC.maxS = ms;
  escEyes(dt, PS); escStoneTick(dt); escBombTick(dt); escBladeTick(dt); escDocTick(); escItemTick(); escPassTick(); escLvTick(dt); escHumTick(dt);
  if (ESC.busy) return;
  escNpcTick(dt); escVoiceTick(dt); escDreadTick(dt, PS, sp);      // 城の人たち・玉座の声・灯りと気配と「何か」
  if (ESC.busy) return;
  // 走る足音
  ESC.noiseT -= dt;
  if (!ESC.crouch && sp > S[1] * 0.8 && ESC.noiseT <= 0) { ESC.noiseT = 0.5; escNoise(); }
  // 追われているあいだの鼓動
  if (al) { ESC.beatT -= dt; if (ESC.beatT <= 0) { ESC.beatT = 0.62; escSfx('beat'); } }
  if (ESC.alertK === undefined) ESC.alertK = 0;
  ESC.alertK += ((al ? 1 : 0) - ESC.alertK) * Math.min(1, dt * 3);
  // 鍵は台座を調べ、三つの封印をそれぞれ解いた時にだけ受け取る。
  if (ESC.phase === 3 && escGateTick(dt)) escWin();            // 正門の落とし格子（x_escape_dread.js）。くぐりぬけたら、外
  ESC.hudQ = 1;                                // 画面の印は、カメラの場所が決まってから描く（esc_hime.js の frame）
};
// 0.1 秒ごと
ESC.slow = function () {
  const b = document.body;
  b.classList.toggle('escAlert', !!ESC.alert); b.classList.toggle('escCrouch', !!ESC.crouch);
  // 門の落とし格子と「何か」の知らせは、追われているときも出す（escDreadSlow が、そのときに要るものだけ返す）
  const m = $('mission'), dr = ESC.talk ? '' : escDreadSlow(!!ESC.alert), s = ESC.talk ? '' : dr ? dr : ESC.alert ? '追われている！　視界の外へ逃げて、身をかくせ' : ESC.hidden ? (ESC.hidden.barrel ? '大だるの中に隠れている（E で出る）' : '戸棚の中に隠れている（E で出る）') : ESC.carry ? '見張りを引きずっている（E で下ろす。戸棚の前なら隠せる）' : ESC.crouch ? 'しゃがんでいる（C で立つ）'
    : ESC.phase === 0 && ESC.t - (ESC.t0 || 0) < 12 && (ESCT.on || ESCT.padUsed) ? escCtlHint() : '';      // 前置きのかわりに、はじめの 12 秒だけ操作を出す（指・パッドのときは、その操作。esc_touch.js）
  if (m.textContent !== s) m.textContent = s;
  escHudSlow();
  if (document.pointerLockElement || ST.drag || keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown) ESC.looked = true;
  { const c = $('escClick'); if (c) c.classList.toggle('on', !ESC.looked && !ST.menu && !ST.map && !ESC.busy); }
  auMusic(0.0, 0.8);                           // もとの曲は鳴らさない。かわりに、低い鐘とうなり
  ESC.ambT = (ESC.ambT || 0) - 0.1;
  if (ESC.ambT <= 0) { ESC.ambT = ESC.alert ? 1.3 : 2.6; escSfx('amb'); }
};
// 1280×720 のときの 1px が、いまの画面で何 px か（1920×1080 なら 1.5）。esc_size.css の --u と同じ式。カンバスに描く字と札にかける
function escU() { return innerWidth > 1060 && innerHeight > 600 ? Math.max(1, Math.min(innerWidth, innerHeight * 1.7778) / 1280) : 1; }
// 画面の上に重ねる表示：気づかれ具合（見張りのいる向きに、弧が伸びる）
ESC.hud = function () {
  const cv = $('escCv'); if (!cv) return;
  const W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext('2d'); g.clearRect(0, 0, W, H);
  const cx = W / 2, cy = H / 2; let ax = cx, ay = cy, R = Math.min(W, H) * 0.17;      // ax・ay = 弧のまん中（第三者視点では、主人公の胸のまわり）
  if (HIME.on && !ESC.hidden) { const f = HIME.feet, q = CAM.proj(f[0], f[1] + 0.98 - 0.3 * (ESC.crouchK || 0), f[2], W, H); R = Math.min(W, H) * 0.265; if (q) { ax = clamp(q[0], W * 0.3, W * 0.7); ay = clamp(q[1], H * 0.34, H * 0.62); } }
  escHudBlade(g, W, H);                          // お守りの短刀（右下。ふちの暗がりより下に描く。2026-12-08）
  escHudUnder(g, W, H, cx, cy);
  escDreadHud(g, W, H, cx, cy, R, ax, ay);               // 冷たいふち・「何か」のいる向き・落とし格子の残り
  if (!ESC.talk) for (const q of ESC.guards) {      // 会話のあいだは、相手の姿に重なるので描かない
    if (escOff(q)) continue;
    if (q.susp < 0.02 && q.st !== 'chase' && q.st !== 'search' && !q.hunter) continue;
    if (Math.abs(q.y - P.y) > 6 || Math.hypot(q.x - P.x, q.z - P.z) > 40) continue;
    const a = angD(Math.atan2(q.x - P.x, -(q.z - P.z)), P.yaw) - Math.PI / 2, ch = q.st === 'chase', k = ch ? 1 : q.st === 'search' ? 0.5 : Math.max(q.susp, q.hunter ? 0.25 : 0), w = 0.16 + 0.34 * k;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 9; g.beginPath(); g.arc(ax, ay, R, a - 0.5, a + 0.5); g.stroke();
    g.strokeStyle = ch ? '#ff2a2a' : q.st === 'search' ? '#ff9a3a' : q.hunter && q.susp < 0.3 ? '#7affe0' : 'rgb(255,' + Math.round(225 - 150 * k) + ',' + Math.round(90 - 60 * k) + ')'; g.lineWidth = 5;
    g.beginPath(); g.arc(ax, ay, R, a - w, a + w); g.stroke();
    if (ch) { g.fillStyle = '#ff2a2a'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('！', ax + Math.cos(a) * (R + 20), ay + Math.sin(a) * (R + 20)); }
  }
  if (!ESC.talk) escHudDrones(g, ax, ay, R);
  escHudBladeTop(g, W, H);                       // 火花・お守りの光・「受け流す」の案内
};
// 小地図に、近くの見張りと目標を描く
ESC.mini = function (cv) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, sc = escAtlasOnTrail() ? 3.6 : 1.7, X = x => (x - P.x) * sc + W / 2, Z = z => (z - P.z) * sc + H / 2;
  escAtlasMini(g, X, Z);
  for (const e of ESC_EYES) {                    // 監視の眼の、光の輪
    if (Math.abs(e.y - P.y) > 2.5 || e.x === undefined) continue;
    const x = X(e.x), z = Z(e.z); if (x < -20 || z < -20 || x > W + 20 || z > H + 20) continue;
    g.strokeStyle = 'rgba(255,60,60,.9)'; g.fillStyle = 'rgba(255,40,40,' + (0.16 + 0.4 * (e.k || 0)).toFixed(2) + ')'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, z, 3.1 * sc, 0, 7); g.fill(); g.stroke();
  }
  for (const d of ESC_DOCS) {                    // まだ読んでいない文書
    if (d.off || (ESC.docs & d.bit) || Math.abs(d.py - P.y) > 1.9) continue;
    const x = X(d.px), z = Z(d.pz); if (x < 4 || z < 4 || x > W - 4 || z > H - 4) continue;
    g.fillStyle = '#9fdcff'; g.strokeStyle = '#0a1420'; g.lineWidth = 1; g.fillRect(x - 3, z - 4, 6, 8); g.strokeRect(x - 3, z - 4, 6, 8);
  }
  escMiniExtra(g, X, Z, W, H, sc);
  escNpcMini(g, X, Z, W, H);                     // 話せる人（「何か」は、小地図に出ない）
  for (const q of ESC.guards) {
    if (escOff(q) || q.stash) continue;
    if (Math.abs(q.y - P.y) > 1.9) continue;
    if (q.st === 'down' || q.st === 'carried') { const x = X(q.x), z = Z(q.z); g.strokeStyle = '#9a8a90'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 3.5, z - 3.5); g.lineTo(x + 3.5, z + 3.5); g.moveTo(x + 3.5, z - 3.5); g.lineTo(x - 3.5, z + 3.5); g.stroke(); continue; }
    const x = X(q.x), z = Z(q.z); if (x < -20 || z < -20 || x > W + 20 || z > H + 20) continue;
    const ch = q.st === 'chase', a = q.yaw - Math.PI / 2, r = (ESC.crouch ? 9 : 15) * sc;
    g.fillStyle = ch ? 'rgba(255,40,40,.42)' : q.susp > 0.3 ? 'rgba(255,190,60,.40)' : 'rgba(255,90,70,.24)';
    g.beginPath(); g.moveTo(x, z); g.arc(x, z, r, a - 0.72, a + 0.72); g.closePath(); g.fill();
    g.fillStyle = ch ? '#ff2020' : q.hunter ? '#7affe0' : '#e04a3a'; g.strokeStyle = '#1a0508'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, z, q.hunter ? 5.5 : 4, 0, 7); g.fill(); g.stroke();
  }
  const o = ESC_OBJ[ESC.phase];
  if (o && o.px !== undefined && Math.abs(o.py - P.y) < 1.9) {
    const x = clamp(X(o.px), 8, W - 8), z = clamp(Z(o.pz), 8, H - 8);
    g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.beginPath(); g.arc(x, z, 6 + 2 * Math.sin(ESC.t * 5), 0, 7); g.stroke();
  }
};
// 方位の帯に、目標の向きを出す
ESC.compass = function (g, W, yawDeg) {
  const o = ESC_OBJ[ESC.phase]; if (!o || o.px === undefined) return;
  const dx = o.px - P.x, dz = o.pz - P.z, d = ((Math.atan2(dx, -dz) * 180 / Math.PI - yawDeg) % 360 + 540) % 360 - 180;
  const x = W / 2 + clamp(d, -78, 78) * (W / 160);
  g.fillStyle = '#ffd24a'; g.beginPath(); g.moveTo(x, 30); g.lineTo(x - 6, 22); g.lineTo(x + 6, 22); g.fill();
  const dy = o.py - P.y;
  const target = ESC.phase === 3 ? '正門から城の外へ' : ESC.phase===2 ? o.where : o.name + '　' + o.where;
  const s = '◇  ' + target + '　' + Math.round(Math.hypot(dx, dy, dz)) + ' m' + (dy > 1.8 ? ' ↑' : dy < -1.8 ? ' ↓' : ''), e = $('escGoal');
  if (e && e.textContent !== s) e.textContent = s;
};

// ---------- 絵の描きかえ：黒板・貼り紙・書・旗・表札・時計を、帝国のものに ----------
// もとのゲームは、絵を 1 枚ずつアトラスに描く（artUV）。make_escape.py がそこへ ESC.art をはさみ、ここで描いた絵に置きかえる
const ESC_RED_C = '#8a0f1a', ESC_INK = '#2a0c10', ESC_CHALK = '#e9ddd2', ESC_CRED = '#ff5a4a';
const escSeed = k => { let h = 7; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
// 文字（はばが足りなければ小さくする）
function escT(g, s, x, y, px, c, font, al, maxW, wt) {
  g.font = (wt || 'bold') + ' ' + px + 'px ' + (font || F_MI);
  if (maxW) { const m = g.measureText(s).width; if (m > maxW) px = Math.max(6, Math.floor(px * maxW / m)); }
  tx(g, s, x, y, px, c, font || F_MI, al, wt);
}
function escCk(g, s, x, y, px, c, al, maxW) {          // チョークの字
  g.font = 'bold ' + px + 'px ' + F_CH;
  if (maxW) { const m = g.measureText(s).width; if (m > maxW) px = Math.max(8, Math.floor(px * maxW / m)); }
  ck(g, s, x, y, px, c || ESC_CHALK, al);
}
// 帝国の紋章：とげのある輪と、たてに長い瞳（帝王の眼）。line = チョークの線で描く
function escEmb(g, cx, cy, r, c1, c2, line) {
  c1 = c1 || '#a0141e'; c2 = c2 || '#120608';
  g.save(); g.translate(cx, cy);
  const ring = () => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.78 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); };
  if (line) {
    g.strokeStyle = c1; g.lineWidth = Math.max(1.5, r * 0.06); g.lineJoin = 'round';
    ring(); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.6, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(0, 0, r * 0.5, r * 0.28, 0, 0, 7); g.stroke();
    g.fillStyle = c1; g.beginPath(); g.ellipse(0, 0, r * 0.07, r * 0.25, 0, 0, 7); g.fill();
  } else {
    g.fillStyle = c1; ring(); g.fill();
    g.fillStyle = c2; g.beginPath(); g.arc(0, 0, r * 0.62, 0, 7); g.fill();
    g.fillStyle = c1; g.beginPath(); g.ellipse(0, 0, r * 0.52, r * 0.3, 0, 0, 7); g.fill();
    g.fillStyle = c2; g.beginPath(); g.ellipse(0, 0, r * 0.08, r * 0.27, 0, 0, 7); g.fill();
  }
  g.restore();
}
// 古い紙（dark = 黒ずんだ紙）。ふちは焦げたように暗く
function escPaper(g, w, h, R, dark) {
  g.fillStyle = dark ? '#2c1c18' : '#c9b48e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 36; i++) { g.fillStyle = (dark ? 'rgba(0,0,0,' : 'rgba(90,46,24,') + (0.03 + R() * 0.06).toFixed(3) + ')'; g.beginPath(); g.arc(R() * w, R() * h, 3 + R() * Math.max(w, h) * 0.16, 0, 7); g.fill(); }
  const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.74);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(34,10,4,.62)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
function escSeal(g, x, y, r) {                          // 朱の印
  g.fillStyle = 'rgba(168,18,28,.92)'; g.fillRect(x - r, y - r, r * 2, r * 2);
  g.strokeStyle = 'rgba(240,210,200,.7)'; g.lineWidth = Math.max(1, r * 0.12); g.strokeRect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6);
  tx(g, '帝', x, y + r * 0.05, Math.round(r * 1.2), '#f4e0d0', F_MI, 'center');
}
// 布告（たて長・よこ長のどちらにも）。lines の '~' は読めない走り書きの行、'!' で始まる行は紅い字
const escNotice = (title, lines, o) => (g, w, h) => {
  o = o || {}; const R = mkRnd(o.seed || escSeed(title)), s = Math.min(w, h) / 120, ink = o.dark ? '#ead8c6' : ESC_INK;
  escPaper(g, w, h, R, o.dark);
  g.strokeStyle = o.dark ? '#a0141e' : '#7a1018'; g.lineWidth = Math.max(2, 2.6 * s); g.strokeRect(5 * s, 5 * s, w - 10 * s, h - 10 * s);
  let y = 9 * s;
  if (o.emb !== false && h > 70) { escEmb(g, w / 2, y + 13 * s, 12 * s); y += 30 * s; }
  escT(g, title, w / 2, y + 10 * s, 18 * s, o.dark ? '#ff6a5a' : ESC_RED_C, F_BR, 'center', w - 16 * s); y += 27 * s;
  g.strokeStyle = ink; g.lineWidth = Math.max(1, 1.1 * s);
  for (const L of lines || []) {
    if (y > h - 18 * s) break;
    if (L === '~') { scribble(g, R, 12 * s, y, w - 24 * s, 3.5 * s); y += 11 * s; continue; }
    const red = L[0] === '!', t = red ? L.slice(1) : L;
    escT(g, t, w / 2, y, 10.5 * s, red ? '#a0101c' : ink, F_MI, 'center', w - 18 * s); y += 15 * s;
  }
  if (o.seal !== false) escSeal(g, w - 17 * s, h - 17 * s, 8 * s);
};
// 手配書
const escWanted = (who, tint) => (g, w, h) => {
  const R = mkRnd(escSeed(who)), s = w / 120; escPaper(g, w, h, R);
  g.strokeStyle = '#5a1010'; g.lineWidth = 2; g.strokeRect(4 * s, 4 * s, w - 8 * s, h - 8 * s);
  escT(g, '手 配', w / 2, 19 * s, 24 * s, '#6a0a12', F_BR, 'center');
  g.fillStyle = '#3a2418'; g.fillRect(16 * s, 34 * s, w - 32 * s, 74 * s);
  g.fillStyle = '#0c0606'; g.beginPath(); g.arc(w / 2, 62 * s, 14 * s, 0, 7); g.fill();
  g.beginPath(); g.ellipse(w / 2, 108 * s, 30 * s, 26 * s, 0, Math.PI, 0); g.fill();
  if (tint) { g.fillStyle = tint; g.beginPath(); g.ellipse(w / 2, 55 * s, 15 * s, 8 * s, 0, Math.PI, 0); g.fill(); }
  escT(g, who, w / 2, 121 * s, 11.5 * s, ESC_INK, F_MI, 'center', w - 12 * s);
  escT(g, '見つけしだい、騎士団へ', w / 2, 138 * s, 9 * s, ESC_INK, F_MI, 'center', w - 12 * s);
  escT(g, '褒美　金百両', w / 2, 154 * s, 10 * s, '#8a0f1a', F_MI, 'center', w - 12 * s);
};
// 勧誘・標語（黒地に紅）
const escPoster = (title, sub, o) => (g, w, h) => {
  o = o || {}; const s = Math.min(w, h) / 120;
  g.fillStyle = o.bg || '#140608'; g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h * 0.42, 4, w / 2, h * 0.42, Math.max(w, h) * 0.7); gr.addColorStop(0, 'rgba(160,20,30,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  escEmb(g, w / 2, h * 0.36, Math.min(w, h) * 0.26, '#c0182a', '#0a0204');
  escT(g, title, w / 2, h * 0.72, 17 * s, '#ffd2c4', F_BR, 'center', w - 12 * s);
  if (sub) escT(g, sub, w / 2, h * 0.86, 9 * s, '#e09080', F_MI, 'center', w - 12 * s);
  g.strokeStyle = '#7a1018'; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6);
};
// 書（たて書きと、朱の印）
const escBrush = (word, sub) => (g, w, h) => {
  const R = mkRnd(escSeed(word)), s = w / 90; escPaper(g, w, h, R);
  g.fillStyle = 'rgba(40,14,10,.35)'; g.fillRect(0, 0, w, 6 * s); g.fillRect(0, h - 6 * s, w, 6 * s);
  const px = Math.min(52 * s, (h - 70 * s) / word.length / 1.1);
  vt(g, word, w / 2, 30 * s + px * 0.5, px, '#140808', F_BR);
  if (sub) escT(g, sub, w / 2, h - 30 * s, 8 * s, '#3a1810', F_MI, 'center', w - 8 * s);
  escSeal(g, w / 2, h - 16 * s, 7 * s);
};
// たれ幕（紅い布に金の字）。よこ長なら一行、たて長なら「　」で二行に分ける
const escBanner = (text) => (g, w, h) => {
  g.fillStyle = '#7a0c16'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < w; x += 22) g.fillRect(x, 0, 6, h);
  g.strokeStyle = '#d4a24c'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
  if (w > h) { escEmb(g, 52, h / 2, h * 0.36, '#d4a24c', '#3a0608'); escEmb(g, w - 52, h / 2, h * 0.36, '#d4a24c', '#3a0608'); escT(g, text, w / 2, h / 2 + 2, Math.round(h * 0.5), '#f2cf86', F_BR, 'center', w - 150); }
  else {
    escEmb(g, w / 2, w * 0.62, w * 0.34, '#d4a24c', '#3a0608');
    const t = text.split('　'), px = Math.min(w * 0.4, (h - w * 1.4) / Math.max(...t.map(q => q.length)) / 1.1);
    t.forEach((q, i) => vt(g, q, w / 2 + (t.length === 2 ? (i ? -1 : 1) * w * 0.22 : 0), w * 1.2 + px / 2, px, '#f2cf86', F_BR));
  }
};
// 誓いの書き取り（同じ文を、何度も。終わりのほうは字が乱れる）
const escOath = (n) => (g, w, h) => {
  const R = mkRnd(900 + n), s = w / 80; g.fillStyle = '#d6cbb4'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,60,50,.35)'; g.lineWidth = 1; for (let y = 14 * s; y < h; y += 8 * s) { g.beginPath(); g.moveTo(3, y); g.lineTo(w - 3, y); g.stroke(); }
  for (let i = 0, y = 11 * s; y < h - 4; i++, y += 8 * s) {
    const k = i / 11, c = i > 8 && n % 2 ? '#8a0f1a' : '#1c1010';
    g.save(); g.translate(4 * s + R() * k * 3 * s, y); g.rotate((R() - 0.5) * k * 0.12);
    escT(g, '帝国に忠誠を誓います', 0, 0, Math.round(6.2 * s), c, F_CH, 'left', w - 8 * s, 'normal'); g.restore();
  }
};
// 黒板（もとの深緑のかわりに、黒い石板。右はしは日付と当番）
function escBoardBase(g, w, h, R) {
  g.fillStyle = '#18110f'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,225,215,.05)'; g.lineWidth = 18; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(R() * w, R() * h); g.lineTo(R() * w, R() * h); g.stroke(); }
  g.strokeStyle = 'rgba(150,16,28,.13)'; g.lineWidth = 30; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(R() * w, R() * h); g.lineTo(R() * w, R() * h); g.stroke(); }
  g.strokeStyle = 'rgba(233,221,210,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w - 78, 8); g.lineTo(w - 78, h - 8); g.stroke();
  escCk(g, '紅月', w - 40, 22, 15, ESC_CHALK, 'center'); escCk(g, (2 + Math.floor(R() * 27)) + '日', w - 40, 44, 16, ESC_CHALK, 'center');
  escCk(g, '当番', w - 40, 80, 17, ESC_CRED, 'center');
  g.strokeStyle = 'rgba(233,221,210,.75)'; g.lineWidth = 2.2; for (let k = 0; k < 2; k++) scribble(g, R, w - 62, 112 + k * 40, 44, 14);
}
const ESC_EDICTS = ['一、夜に出歩くことを禁ず', '一、三人より多く集まることを禁ず', '一、機兵の前では、足を止めよ', '一、歌うこと、笑うことは、許しを得てから', '一、帝国に問うことを禁ず', '一、すべての灯りは、亥の刻に消せ', '一、見たことは、すべて騎士団へ'];
const ESC_BBT = [
  (g, w, h, R) => {                                      // 本日の布告
    escCk(g, '本日の布告', 20, 26, 26, ESC_CRED);
    const L = ESC_EDICTS.slice(); for (let i = 0; i < 4; i++) escCk(g, L.splice(Math.floor(R() * L.length), 1)[0], 26, 66 + i * 34, 20, ESC_CHALK, 'left', w - 120);
  },
  (g, w, h, R) => {                                      // 機兵の図解
    escCk(g, '機兵　第七型', 20, 24, 22, ESC_CRED);
    const cx = 130, C = 'rgba(233,221,210,.85)'; g.strokeStyle = C; g.lineWidth = 2.4;
    g.strokeRect(cx - 14, 46, 28, 24); g.strokeRect(cx - 30, 72, 60, 56); g.strokeRect(cx - 46, 74, 14, 50); g.strokeRect(cx + 32, 74, 14, 50); g.strokeRect(cx - 26, 130, 18, 52); g.strokeRect(cx + 8, 130, 18, 52);
    g.fillStyle = ESC_CRED; g.fillRect(cx - 8, 55, 16, 5); g.beginPath(); g.arc(cx, 98, 9, 0, 7); g.fill();
    for (const [y0, ty, s] of [[57, 58, '視る石（紅）'], [98, 98, '動力炉'], [118, 134, '装甲は三重'], [158, 172, '関節：油を切らすな']]) { arw(g, cx + 34, y0, 236, ty, C); escCk(g, s, 244, ty, 17, ESC_CHALK, 'left', w - 330); }
    escCk(g, '眠らない・恐れない・問い返さない', 390, 26, 15, ESC_CRED, 'center', 300);
  },
  (g, w, h, R) => {                                      // 管理区域の地図
    escCk(g, '管理区域', 20, 24, 22, ESC_CRED);
    const C = 'rgba(233,221,210,.85)'; g.strokeStyle = C; g.lineWidth = 2.2; g.lineJoin = 'round';
    const poly = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); };
    poly([[60, 44], [120, 40], [132, 70], [118, 96], [126, 130], [104, 176], [80, 186], [62, 150], [48, 104]]);          // 薩摩
    poly([[150, 56], [196, 50], [214, 92], [200, 140], [178, 184], [160, 172], [168, 128], [150, 96]]);                   // 大隅
    g.beginPath(); g.arc(141, 96, 9, 0, 7); g.stroke();                                                                    // 桜島
    g.beginPath(); g.ellipse(300, 140, 22, 10, -0.5, 0, 7); g.stroke(); g.beginPath(); g.arc(370, 178, 5, 0, 7); g.stroke();   // 奄美・与論
    escCk(g, '第一区 鹿児島', 66, 70, 13, ESC_CHALK); escCk(g, '第二区 指宿', 60, 168, 13, ESC_CHALK); escCk(g, '第三区 奄美', 262, 116, 13, ESC_CHALK);
    for (const [x, y] of [[112, 58], [104, 150], [326, 132]]) { g.strokeStyle = ESC_CRED; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 1, y + 6); g.lineTo(x + 9, y - 7); g.stroke(); }
    g.strokeStyle = ESC_CRED; g.lineWidth = 2.6; g.beginPath(); g.arc(370, 178, 14, 0, 7); g.stroke(); arw(g, 430, 120, 386, 168, ESC_CRED);
    escCk(g, '次は　与論島', 440, 110, 20, ESC_CRED, 'left', 76);
  },
  (g, w, h, R) => {                                      // 見張りの交代表
    escCk(g, '見張りの交代表', 20, 24, 22, ESC_CRED);
    const cols = ['', '子', '丑', '寅', '卯'], rows = ['正門', '幽閉の間', '工房', '練兵場'], x0 = 20, y0 = 44, cw = 96, rh = 30;
    g.strokeStyle = 'rgba(233,221,210,.6)'; g.lineWidth = 1.8;
    for (let i = 0; i <= rows.length + 1; i++) { g.beginPath(); g.moveTo(x0, y0 + i * rh); g.lineTo(x0 + cw * 5, y0 + i * rh); g.stroke(); }
    for (let j = 0; j <= 5; j++) { g.beginPath(); g.moveTo(x0 + j * cw, y0); g.lineTo(x0 + j * cw, y0 + rh * (rows.length + 1)); g.stroke(); }
    cols.forEach((c, j) => escCk(g, c, x0 + j * cw + cw / 2, y0 + rh / 2, 17, ESC_CHALK, 'center'));
    rows.forEach((r, i) => { escCk(g, r, x0 + cw / 2, y0 + (i + 1.5) * rh, 15, ESC_CHALK, 'center', cw - 8); for (let j = 1; j < 5; j++) { if (i === 1 && j === 4) continue; g.strokeStyle = 'rgba(233,221,210,.7)'; g.lineWidth = 1.8; scribble(g, R, x0 + j * cw + 18, y0 + (i + 1.5) * rh, cw - 36, 8); } });
    escCk(g, '？', x0 + 4.5 * cw, y0 + 2.5 * rh, 22, ESC_CRED, 'center');
  },
  (g, w, h, R) => {                                      // 帝国の三つの教え
    escEmb(g, 80, h / 2, 56, 'rgba(233,221,210,.8)', null, true);
    escCk(g, '問うな。恐れよ。従え。', 300, h / 2 - 6, 40, ESC_CHALK, 'center', 360);
    escCk(g, '―― 帝国の三つの教え', 380, h / 2 + 48, 16, ESC_CRED, 'center');
  },
  (g, w, h, R) => {                                      // 数え書き
    escCk(g, '機兵　仕上がった数', 20, 28, 20, ESC_CRED); escCk(g, '正正正正正正正正正一', 26, 66, 26, ESC_CHALK, 'left', w - 120);
    escCk(g, '捕らえた反逆者', 20, 112, 20, ESC_CRED); escCk(g, '正正正丁', 26, 148, 26, ESC_CHALK);
    escCk(g, '目標まで　あと二百', 380, 182, 17, ESC_CRED, 'center');
  },
  (g, w, h, R) => {                                      // 幽閉の間の見回り
    escCk(g, '幽閉の間　見回りの記録', 20, 24, 20, ESC_CRED);
    ['子の刻　異常なし', '丑の刻　異常なし', '寅の刻　異常なし'].forEach((s, i) => escCk(g, s, 30, 62 + i * 32, 19, ESC_CHALK));
    escCk(g, '卯の刻　……扉の鍵が、合わない？', 30, 62 + 3 * 32, 19, ESC_CRED, 'left', w - 130);
    g.globalAlpha = 0.3; escCk(g, 'ここから出して', 500, 190, 11, ESC_CHALK, 'right'); g.globalAlpha = 1;
  },
  (g, w, h, R) => {                                      // 正門の結界（遊ぶ人への手がかり）
    escCk(g, '正門の結界', 20, 24, 22, ESC_CRED);
    const C = 'rgba(233,221,210,.85)', cx = 260, cy = 108; g.strokeStyle = C; g.lineWidth = 2.4;
    g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.stroke(); escCk(g, '門', cx, cy, 22, ESC_CRED, 'center');
    for (const [x, y, s] of [[100, 70, '印章'], [100, 150, '工房の鍵'], [440, 108, '騎士団の鍵']]) { g.strokeStyle = C; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + (x < cx ? 48 : -58), y); g.lineTo(cx + (x < cx ? -36 : 36), cy); g.stroke(); escCk(g, s, x, y, 18, ESC_CHALK, 'center'); }
    escCk(g, '三つそろわねば、門はひらかぬ', 260, 182, 16, ESC_CRED, 'center');
  },
  (g, w, h, R) => {                                      // 帝国は、見ている
    escEmb(g, 260, 88, 62, 'rgba(255,90,74,.85)', null, true);
    escCk(g, '帝国は、すべてを見ている', 260, 178, 22, ESC_CHALK, 'center');
  },
];
const escBB = (t, seed) => (g, w, h) => { const R = mkRnd(seed); escBoardBase(g, w, h, R); ESC_BBT[t](g, w, h, R); };
// 時計（黒い文字盤、紅い針）
function escClock(g, w, h) {
  const r = Math.min(w, h) / 2, cx = w / 2, cy = h / 2; g.fillStyle = '#0c0607'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#26100f'; g.beginPath(); g.arc(cx, cy, r * 0.95, 0, 7); g.fill(); g.strokeStyle = '#a8803e'; g.lineWidth = r * 0.08; g.stroke();
  g.strokeStyle = '#c89a52'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? r * 0.03 : r * 0.07; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * 0.66, cy - Math.cos(a) * r * 0.66); g.lineTo(cx + Math.sin(a) * r * 0.82, cy - Math.cos(a) * r * 0.82); g.stroke(); }
  escEmb(g, cx, cy + r * 0.35, r * 0.18, '#7a1018', '#120608');
  g.strokeStyle = '#e02a2a'; g.lineCap = 'round'; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(-0.9) * r * 0.42, cy - Math.cos(-0.9) * r * 0.42); g.stroke();
  g.lineWidth = r * 0.04; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(2.7) * r * 0.66, cy - Math.cos(2.7) * r * 0.66); g.stroke();
}
// 紅い灯りの文字板（得点板・電光板のかわり）
const escLed = (rows) => (g, w, h) => {
  g.fillStyle = '#080304'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a1416'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  rows.forEach(([s, px, c], i) => { g.shadowColor = c || '#ff3030'; g.shadowBlur = 10; escT(g, s, w / 2, h * (i + 0.6) / (rows.length + 0.2), px, c || '#ff3a30', F_MO, 'center', w - 24); });
  g.shadowBlur = 0;
};
// 木炭のスケッチ（塔と紅い月）
const escSketch = (g, w, h) => {
  const R = mkRnd(w * 7 + h); escPaper(g, w, h, R);
  g.fillStyle = 'rgba(170,20,30,.85)'; g.beginPath(); g.arc(w * 0.68, h * 0.3, Math.min(w, h) * 0.16, 0, 7); g.fill();
  g.fillStyle = '#1a0c0a'; const gy = h * 0.78; g.fillRect(0, gy, w, h - gy);
  for (const [x, bw, bh] of [[0.12, 0.12, 0.34], [0.3, 0.1, 0.5], [0.46, 0.16, 0.26], [0.7, 0.08, 0.44], [0.84, 0.12, 0.3]]) { g.fillRect(w * x, gy - h * bh, w * bw, h * bh + 1); g.beginPath(); g.moveTo(w * x - 2, gy - h * bh); g.lineTo(w * (x + bw / 2), gy - h * bh - h * 0.12); g.lineTo(w * (x + bw) + 2, gy - h * bh); g.fill(); }
};
// 一覧（番号のならび。ところどころ紅い線で消してある）
const escList = (title) => (g, w, h) => {
  const R = mkRnd(escSeed(title)); escPaper(g, w, h, R, true);
  g.fillStyle = '#5a0a12'; g.fillRect(8, 8, w - 16, 30); escT(g, title, w / 2, 23, 18, '#ffd8c8', F_MI, 'center', w - 30);
  const cols = 6, rows = Math.floor((h - 56) / 16), cw = (w - 24) / cols;
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const x = 12 + j * cw + cw / 2, y = 52 + i * 16, n = 1000 + Math.floor(R() * 8999);
    escT(g, String(n), x, y, 11, '#d8c4b4', F_MO, 'center', cw - 6, 'normal');
    if (R() < 0.18) { g.strokeStyle = '#d02030'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - cw * 0.38, y); g.lineTo(x + cw * 0.38, y); g.stroke(); }
  }
};
// 視力表のかわり：だんだん小さくなる眼
const escEyeChart = (g, w, h) => {
  g.fillStyle = '#d4c8b4'; g.fillRect(0, 0, w, h); escT(g, '視　る　力', w / 2, 14, 11, ESC_RED_C, F_MI, 'center');
  let y = 36; for (const [n, r] of [[1, 13], [2, 9], [3, 6.5], [4, 4.6], [5, 3.4], [6, 2.5]]) { for (let i = 0; i < n; i++) escEmb(g, w / 2 + (i - (n - 1) / 2) * r * 3.2, y, r, '#1a0a0a', '#d4c8b4'); y += r * 2.4 + 6; }
};
// 騎士団の写真（かぶとの影がならぶ）
const escTroop = (g, w, h) => {
  const R = mkRnd(31); escPaper(g, w, h, R, true);
  g.fillStyle = '#3a2620'; g.fillRect(14, 14, w - 28, h - 56);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
    const x = 34 + i * (w - 68) / 8 + (row % 2) * 8, y = 44 + row * 40;
    g.fillStyle = '#0c0606'; g.fillRect(x - 10, y - 12, 20, 22); g.fillRect(x - 16, y + 10, 32, 26); g.fillStyle = '#a0141e'; g.fillRect(x - 7, y - 4, 14, 3);
  }
  escT(g, '騎士団　第三隊', w / 2, h - 24, 18, '#e8c8b4', F_MI, 'center');
};
// 誓約書（名前の走り書きと、朱の拇印）
const escPledge = (g, w, h) => {
  const R = mkRnd(41); escPaper(g, w, h, R); escT(g, '誓　約　書', w / 2, 20, 17, ESC_RED_C, F_BR, 'center');
  g.strokeStyle = ESC_INK; g.lineWidth = 1.2; for (let i = 0; i < 8; i++) scribble(g, R, 14 + (i % 2) * 58, 44 + Math.floor(i / 2) * 22, 48, 5);
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(160,16,26,' + (0.45 + R() * 0.4).toFixed(2) + ')'; g.beginPath(); g.ellipse(12 + R() * (w - 24), 40 + R() * (h - 52), 5, 7, R() * 3, 0, 7); g.fill(); }
};
const escScrap = (red) => (g, w, h) => {                  // 書きつけ
  const R = mkRnd(w * 3 + h); escPaper(g, w, h, R); g.strokeStyle = ESC_INK; g.lineWidth = 1.1;
  for (let y = 12; y < h - 8; y += 10) scribble(g, R, 8, y, w - 16 - R() * 20, 4);
  if (red) escT(g, red, w / 2, h / 2, Math.round(Math.min(w, h) * 0.3), '#9a0e1a', F_CH, 'center', w - 8);
};
const ESC_ART = {
  // 掲示物
  pRun: escNotice('走る者は、捕らえる', ['!足音は、遠くまでひびく', '回廊では、しずかに歩け']),
  pTime: escNotice('見張りの交代', ['子の刻　正門', '丑の刻　回廊', '寅の刻　工房', '卯の刻　幽閉の間', '~']),
  pNews: escNotice('帝国新報', ['機兵、さらに増産', '奄美の浜も、帳面に', '~', '~', '~']),
  pGoal1: escWanted('反逆者　大鎌の娘'), pGoal2: escWanted('反逆者　黒の騎士', '#2a2a30'), pGoal3: escWanted('反逆者　二人組の娘'),
  pTest: escNotice('夜警の心得', ['一、灯りを絶やすな', '!一、物音は、かならず見に行け', '一、走る者は、捕らえよ']),
  pHealth: escNotice('配給の知らせ', ['黒パン　ひとつ', '水　一杯', '―― 毎朝　卯の刻']),
  pLost: escNotice('没収品', ['歌の本', '笛', '絵の具', '!手紙（宛名なし）']),
  pFes: escPoster('閲兵式', '騎士団は、全員　参列せよ'), pBrass: escPoster('軍楽隊', '行進の太鼓を、打つ者を求む'), pBase: escPoster('射手　求む', '射場にて、腕をためす'),
  pBand: escPoster('機兵の工房', '働き手を求む。昼も夜も'), pArt: escPoster('紋章の工房', '旗を縫う者を求む'), pKyudo: escPoster('射場', '弓兵は、夜明けまで鍛錬'), pLit: escPoster('写本係', '布告を、百枚ずつ写せ'),
  pEye: escEyeChart, pMap: escNotice('城の見取り図', ['本城　研究棟　練兵場', '閲兵場　正門', '!門は、三つの鍵で'], { dark: 1 }),
  pElem: escNotice('機兵の部品表', ['視る石　動力炉　装甲', '関節　鎖　油', '~'], { dark: 1, emb: false }),
  pZenkoku: escNotice('南の島々　平定', ['帝国は、奄美を帳面にのせた', '!次の地、与論島', '~'], { dark: 1 }),
  pOnAir: escLed([['監視中', 26]]), pRequest: escNotice('密告箱', [], { emb: false, seal: false }), pBosshu: escNotice('徴　用', [], { emb: false }),
  pMenu: escNotice('兵の献立', ['黒パン　塩のスープ', '干し魚　水', '!食べのこしを禁ず'], { dark: 1 }),
  pVend: (g, w, h) => {
    g.fillStyle = '#16090a'; g.fillRect(0, 0, w, h); escT(g, '配給機', w / 2, 18, 18, '#ff8a70', F_MI, 'center');
    g.fillStyle = '#060203'; g.fillRect(10, 32, w - 20, 120);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = 18 + i * (w - 36) / 4, y = 40 + r * 38; g.fillStyle = '#2a1416'; g.fillRect(x, y, 18, 30); g.fillStyle = '#a0141e'; g.fillRect(x, y + 12, 18, 6); g.fillStyle = '#ff4030'; g.fillRect(x + 6, y + 33, 6, 3); }
    g.fillStyle = '#0a0405'; g.fillRect(14, 176, w - 28, 40); escT(g, '一日　一本まで', w / 2, 166, 11, '#e0a090', F_MI, 'center');
  },
  pScore: escLed([['警戒　III', 34], ['機兵　稼働 128', 22, '#ff8a40']]), pScoreB: escLed([['警戒　III　　機兵　稼働 128', 34], ['捕縛　7　　逃亡　0', 24, '#ff8a40']]),
  pResult: escList('収容者　番号'), pClock: escClock, clockF: escClock, clockG: escClock,
  pOtsukare: (g, w, h) => { const R = mkRnd(5); escBoardBase(g, w, h, R); escCk(g, '本日の任務', 20, 30, 28, ESC_CRED); ['・東門の見回り', '・工房へ、部品を運ぶ', '・幽閉の間の見張り（交代は三刻ごと）'].forEach((s, i) => escCk(g, s, 30, 78 + i * 38, 22, ESC_CHALK, 'left', w - 120)); },
  // 書・額・たれ幕・表札
  cSeishun: escBrush('服従'), cYujo: escBrush('秩序'), cDoryoku: escBrush('管理'), cKibo: escBrush('忠誠'), cChosen: escBrush('沈黙'), cKansha: escBrush('鉄則'),
  pKake: escBrush('帝国永劫'), pNyugaku: escBrush('忠誠の儀'), pHeight: escBrush('沈黙は忠誠'),
  pKokun: (g, w, h) => { const R = mkRnd(3); escPaper(g, w, h, R); escEmb(g, 44, h / 2, 30); escT(g, '服従　秩序　沈黙', w / 2 + 26, h / 2, 34, '#140808', F_BR, 'center', w - 110); },
  bnKokoro: escBanner('すべては、管理のもとに'), bnZenryoku: escBanner('帝国に、栄光を'), bnrBun: escBanner('管理こそ秩序　沈黙こそ忠誠'),
  plate3: (g, w, h) => { g.fillStyle = '#1c0e0a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8803e'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); escEmb(g, w / 2, 44, 26, '#a8803e', '#1c0e0a'); vt(g, '玉龍帝国本城', w / 2, 98, 40, '#e0b866', F_BR); },
  stripeW: (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#1a0608' : '#7a0c16'; g.fillRect(x, 0, 32, h); } },
  embHi: (g, w, h) => escEmb(g, w / 2, h / 2, Math.min(w, h) * 0.46), embMi: (g, w, h) => escEmb(g, w / 2, h / 2, Math.min(w, h) * 0.46),
  pDaruma: (g, w, h) => { g.fillStyle = '#160608'; g.fillRect(0, 0, w, h); escEmb(g, w / 2, h / 2, w * 0.42); },
  // 小さな紙
  pLetter: (g, w, h) => { g.fillStyle = '#16100e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2a26'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, 2); g.lineTo(w / 2, h * 0.55); g.lineTo(w - 2, 2); g.stroke(); g.fillStyle = '#a0141e'; g.beginPath(); g.arc(w / 2, h * 0.55, 9, 0, 7); g.fill(); escEmb(g, w / 2, h * 0.55, 6, '#d04040', '#6a0a12'); },
  pSticky: escScrap('見ている'), pWavy: escScrap(), pPara: escScrap(),
  pShikishi: escPledge, pSunset: escSketch, pSketch: escSketch, pClass: escTroop,
  pCount: (g, w, h) => { const R = mkRnd(9); g.fillStyle = '#18110f'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,225,215,.05)'; g.lineWidth = 14; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(R() * w, R() * h); g.lineTo(R() * w, R() * h); g.stroke(); } escCk(g, '次の儀式まで', w / 2, 34, 22, ESC_CHALK, 'center'); escCk(g, 'あと 12 日', w / 2, 82, 34, ESC_CRED, 'center'); },
  pFesSign: escNotice('閲兵式', ['紅月の夜、閲兵場にて', '!機兵、百体　ならぶ'], { dark: 1 }),
  // 浮かぶ描き文字（青春のひとコマ）は、出さない
  pGanbare: () => {}, fxZzz: () => {}, fxNya: () => {}, fxZaza: () => {}, fxOnpu: () => {},
};
for (let i = 0; i < 5; i++) ESC_ART['pPrin' + i] = escNotice(['布告', '配給', '夜警', '徴用', '告示'][i], ['~', '~', '~', '~'], { emb: false });
for (let i = 0; i < 6; i++) ESC_ART['pComp' + i] = escOath(i);
ESC.art = function (key) {
  if (!ESC.on) return null;
  if (ESC_ART[key]) return ESC_ART[key];
  if (/^bb/.test(key)) { const s = escSeed(key); return escBB(s % ESC_BBT.length, s); }
  if (/^fx/.test(key)) return () => {};
  if (/^p/.test(key)) return escNotice('布告', ['~', '~', '~', '~']);
  return null;
};
// 教室の飾り：黒板の両わきの燭台、黒板の上の小旗、槍かけ、うしろの壁の垂れ幕、天井からの鎖。
// buildSeishun の中では部屋を覚えておくだけにして、城の色に塗りかえたあと（ESC.build）で置く（塗りかえで暗くならないように）
const ESC_DECO = [];
ESC.deco = function (r, len, back) { ESC_DECO.push([r, len, back]); };
const ESC_IRON = [36, 30, 32];
function escDecoBuild() {
  const I = (mat, x0, y0, z0, x1, y1, z1, c) => box(mat, x0, y0, z0, x1, y1, z1, { c, ns: 1, e: 0 });
  const L = (x0, y0, z0, x1, y1, z1, c) => box('lamp', x0, y0, z0, x1, y1, z1, { c: c || [255, 140, 56], ns: 1, e: 0 });
  for (const [r, len, back] of ESC_DECO) {
    const { x0, x1, z0, z1, y } = r, zc = (z0 + z1) / 2, wx = x0 + 0.1, R = mkRnd(Math.round(x0 * 13 + z0 * 7 + y * 31) >>> 0);
    for (const s of [-1, 1]) {                         // 燭台
      const z = zc + s * (len / 2 + 0.32); if (z < z0 + 0.3 || z > z1 - 0.3) continue;
      I('plain', wx, y + 1.62, z - 0.035, wx + 0.24, y + 1.67, z + 0.035, ESC_IRON);
      I('plain', wx + 0.16, y + 1.67, z - 0.07, wx + 0.3, y + 1.71, z + 0.07, ESC_IRON);
      I('plain', wx + 0.2, y + 1.71, z - 0.028, wx + 0.26, y + 1.88, z + 0.028, [190, 170, 150]);
      L(wx + 0.214, y + 1.88, z - 0.012, wx + 0.246, y + 1.96, z + 0.012);
      L(wx + 0.222, y + 1.96, z - 0.006, wx + 0.238, y + 2.0, z + 0.006, [255, 210, 120]);
    }
    for (const s of [-1, 1]) {                         // 黒板の上の小旗（時計の両わき）
      const z = zc + s * 0.62;
      I('plain', wx + 0.02, y + 2.86, z - 0.2, wx + 0.06, y + 2.9, z + 0.2, ESC_IRON);
      I('plain', wx + 0.03, y + 2.18, z - 0.16, wx + 0.05, y + 2.86, z + 0.16, ESC_RED);
      I('plain', wx + 0.025, y + 2.42, z - 0.1, wx + 0.055, y + 2.6, z + 0.1, ESC_GOLD);
    }
    {                                                   // 槍かけ
      const side = R() < 0.5 ? -1 : 1, zs = zc + side * (len / 2 + 0.75), za = zs - 0.35;
      if (za > z0 + 0.3 && za + 0.7 < z1 - 0.3) {
        I('wood', wx, y + 0.3, za, wx + 0.12, y + 0.36, za + 0.7, [64, 42, 36]); I('wood', wx, y + 1.5, za, wx + 0.12, y + 1.56, za + 0.7, [64, 42, 36]);
        for (let k = 0; k < 3; k++) { const z = za + 0.12 + k * 0.23; I('plain', wx + 0.05, y + 0.02, z - 0.012, wx + 0.075, y + 2.15, z + 0.012, ESC_IRON); I('plain', wx + 0.045, y + 2.15, z - 0.03, wx + 0.08, y + 2.34, z + 0.03, [140, 136, 146]); }
      }
    }
    if (back) for (const s of [-1, 1]) {               // うしろの壁の垂れ幕
      const z = zc + s * 2.35; if (z - 0.36 < z0 + 0.2 || z + 0.36 > z1 - 0.2) continue;
      I('plain', x1 - 0.13, y + 1.3, z - 0.34, x1 - 0.11, y + 3.0, z + 0.34, ESC_RED);
      I('plain', x1 - 0.135, y + 2.3, z - 0.22, x1 - 0.105, y + 2.7, z + 0.22, ESC_GOLD);
      I('plain', x1 - 0.15, y + 3.0, z - 0.42, x1 - 0.1, y + 3.05, z + 0.42, ESC_IRON);
      I('plain', x1 - 0.13, y + 1.22, z - 0.34, x1 - 0.11, y + 1.3, z - 0.1, ESC_RED); I('plain', x1 - 0.13, y + 1.22, z + 0.1, x1 - 0.11, y + 1.3, z + 0.34, ESC_RED);
    }
    if (R() < 0.45) {                                   // 天井から下がる鎖と、かせ
      const cx = x1 - 1.1 - R() * 1.5, cz = z0 + 0.7 + R() * 0.6;
      for (let k = 0; k < 9; k++) { const yy = y + 3.28 - k * 0.12; if (k % 2) I('plain', cx - 0.03, yy - 0.1, cz - 0.008, cx + 0.03, yy, cz + 0.008, ESC_IRON); else I('plain', cx - 0.008, yy - 0.1, cz - 0.03, cx + 0.008, yy, cz + 0.03, ESC_IRON); }
      I('plain', cx - 0.07, y + 2.06, cz - 0.07, cx + 0.07, y + 2.2, cz + 0.07, [48, 40, 42]);
    }
  }
}

// ---------- 学校の小物を、城の物に置きかえる ----------
// make_escape.py が、もとのゲームの小物の関数（自転車・車・ドラム・ギター・アンプ・卓球台・お弁当・ねこ・バスケットのゴール）の頭で ESC.later へまわす。
// 城の色に塗りかえたあと（ESC.build）で作る。そのときの置き方（XF）と日当たり（EXP）を覚えておいて、同じ条件で作る
const ESC_LATER = [];
ESC.later = function (fn) { ESC_LATER.push([XF, EXP, fn]); };
function escLaterBuild() {
  const sx = XF, se = EXP;
  for (const [xf, e, fn] of ESC_LATER) { XF = xf; EXP = e; try { fn(); } finally { XF = sx; EXP = se; } }
}
const escK = (mat, x0, y0, z0, x1, y1, z1, c, sol) => box(mat, x0, y0, z0, x1, y1, z1, { c, ns: sol ? 0 : 1 });
const ESC_CLOTH = [100, 12, 24], ESC_WOOD = [56, 38, 30], ESC_BLADE = [140, 136, 146];
function escFire(x, y, z, s) {
  s = s || 1;
  box('lamp', x - 0.05 * s, y, z - 0.05 * s, x + 0.05 * s, y + 0.12 * s, z + 0.05 * s, { c: [255, 120, 40], ns: 1 });
  box('lamp', x - 0.025 * s, y + 0.12 * s, z - 0.025 * s, x + 0.025 * s, y + 0.2 * s, z + 0.025 * s, { c: [255, 210, 120], ns: 1 });
}
function escCandle(x, y, z) { escK('plain', x - 0.025, y, z - 0.025, x + 0.025, y + 0.14, z + 0.025, [190, 172, 150]); escFire(x, y + 0.14, z, 0.4); }
function escBarrel(x, y, z) {
  escK('wood', x - 0.28, y, z - 0.2, x + 0.28, y + 0.8, z + 0.2, [64, 42, 30]); escK('wood', x - 0.2, y, z - 0.28, x + 0.2, y + 0.8, z + 0.28, [64, 42, 30]);
  for (const yy of [0.12, 0.62]) { escK('metal', x - 0.29, y + yy, z - 0.21, x + 0.29, y + yy + 0.05, z + 0.21, ESC_IRON); escK('metal', x - 0.21, y + yy, z - 0.29, x + 0.21, y + yy + 0.05, z + 0.29, ESC_IRON); }
}
// 自転車 → 馬をつなぐ杭と横木。たる・干し草・鞍
function escBike(x, y, z, pair) {
  const k = Math.abs(Math.round(x * 10)) % 3;
  escK('wood', x - 0.06, y, z - 0.06, x + 0.06, y + 1.05, z + 0.06, ESC_WOOD);
  escK('wood', x - 0.72, y + 0.9, z - 0.04, x + 0.72, y + 0.98, z + 0.04, ESC_WOOD);
  if (k === 0) escBarrel(x, y, z + 0.5);
  else if (k === 1) escK('plain', x - 0.42, y, z + 0.22, x + 0.42, y + 0.48, z + 0.82, [98, 76, 40]);
  if (pair) escK('plain', x + 0.15, y + 0.84, z - 0.22, x + 0.55, y + 1.04, z + 0.22, [70, 22, 20]);
  solid(x - 0.3, y, z - 0.3, x + 0.3, y + 1.0, z + 0.85);
}
// 駐車場の車 → ほろ馬車
function escCar(x, z) {
  const W = [52, 36, 28], C = [78, 16, 22], K = [36, 26, 22];
  box('wood', x - 0.75, 0.55, z - 1.6, x + 0.75, 1.05, z + 1.6, { c: W, ns: 1 });
  box('plain', x - 0.7, 1.05, z - 1.3, x + 0.7, 1.8, z + 1.3, { c: C, ns: 1 }); box('plain', x - 0.5, 1.8, z - 1.3, x + 0.5, 1.95, z + 1.3, { c: C, ns: 1 });
  for (const s of [-1, 1]) for (const dz of [-1.05, 1.05]) {
    const wx = x + s * 0.8, wz = z + dz;
    box('wood', wx - 0.04, 0.05, wz - 0.42, wx + 0.04, 0.89, wz + 0.42, { c: K, ns: 1 }); box('wood', wx - 0.045, 0.26, wz - 0.5, wx + 0.045, 0.68, wz + 0.5, { c: K, ns: 1 });
    box('metal', wx - 0.06, 0.4, wz - 0.06, wx + 0.06, 0.54, wz + 0.06, { c: ESC_IRON, ns: 1 });
  }
  for (const s of [-1, 1]) box('wood', x + s * 0.4 - 0.03, 0.6, z - 3.0, x + s * 0.4 + 0.03, 0.66, z - 1.6, { c: W, ns: 1 });   // ながえ
}
// ねこ → 紅い目の黒ねこ（顔が局所の +x）
function escCat(b) {
  const K = { c: [18, 14, 16] };
  b('plain', -0.2, 0, -0.12, 0.16, 0.16, 0.12, K); b('plain', 0.1, 0.06, -0.09, 0.28, 0.24, 0.09, K);
  b('plain', 0.14, 0.24, -0.09, 0.19, 0.31, -0.04, K); b('plain', 0.14, 0.24, 0.04, 0.19, 0.31, 0.09, K);
  b('plain', -0.36, 0, 0.06, -0.18, 0.05, 0.11, K); b('plain', -0.38, 0.05, 0.06, -0.33, 0.22, 0.11, K);
  b('lamp', 0.28, 0.16, -0.065, 0.285, 0.185, -0.03, { c: [255, 40, 30] }); b('lamp', 0.28, 0.16, 0.03, 0.285, 0.185, 0.065, { c: [255, 40, 30] });
}
// ドラムセット → 軍楽の大太鼓（たたく人が局所の −x）
function escDrums(b) {
  const W = { c: [70, 24, 22] }, H = { c: [150, 128, 104] };
  b('wood', -0.1, 0, -0.5, 0.1, 0.55, -0.4, { c: ESC_WOOD }); b('wood', -0.1, 0, 0.4, 0.1, 0.55, 0.5, { c: ESC_WOOD });
  b('wood', -0.42, 0.55, -0.45, 0.42, 1.45, 0.45, W); b('wood', -0.42, 0.5, -0.38, 0.42, 1.52, 0.38, W);
  b('plain', -0.43, 0.6, -0.36, -0.42, 1.4, 0.36, H); b('plain', 0.42, 0.6, -0.36, 0.43, 1.4, 0.36, H);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, yy = 1.0 + Math.sin(a) * 0.42, zz = Math.cos(a) * 0.42; b('plain', -0.44, yy - 0.025, zz - 0.025, -0.42, yy + 0.025, zz + 0.025, { c: ESC_GOLD }); }
  b.pic('embHi', 0, 1.0, 0.455, 0.42, 1);
  b('wood', -0.62, 0.9, -0.2, -0.56, 0.94, 0.25, { c: [90, 60, 40] }); b('wood', -0.62, 0.9, 0.3, -0.56, 0.94, 0.75, { c: [90, 60, 40] });   // ばち
  b('wood', -0.86, 0, -0.16, -0.56, 0.46, 0.16, { c: ESC_WOOD });
  b.solid(-0.86, 0, -0.55, 0.45, 1.52, 0.55);
}
// アンプ → 鉄の帯の箱
function escAmp(b) {
  b('wood', -0.2, 0, -0.3, 0.2, 0.42, 0.3, { c: [62, 38, 26] }); b('wood', -0.21, 0.42, -0.31, 0.21, 0.5, 0.31, { c: [54, 32, 22] });
  for (const z of [-0.2, 0.2]) b('metal', -0.215, 0, z - 0.03, 0.215, 0.51, z + 0.03, { c: ESC_IRON });
  b('plain', 0.2, 0.3, -0.05, 0.225, 0.42, 0.05, { c: ESC_GOLD });
}
// ギター → 槍と小旗
function escGuitar(b) {
  b('metal', -0.2, 0, -0.14, 0.2, 0.06, 0.14, { c: ESC_IRON }); b('wood', -0.02, 0.06, -0.02, 0.02, 1.95, 0.02, { c: [70, 48, 34] });
  b('metal', -0.035, 1.95, -0.008, 0.035, 2.2, 0.008, { c: ESC_BLADE }); b('plain', -0.01, 1.6, 0.02, 0.01, 1.9, 0.4, { c: ESC_CLOTH });
}
// 卓球台 → 軍議の卓（見取り図と、紅と黒のこま）
function escPingpong(b) {
  const W = { c: [50, 34, 26] };
  b('wood', -0.76, 0.72, -1.37, 0.76, 0.78, 1.37, W);
  for (const [x, z] of [[-0.66, -1.27], [0.66, -1.27], [-0.66, 1.27], [0.66, 1.27]]) b('wood', x - 0.06, 0, z - 0.06, x + 0.06, 0.72, z + 0.06, W);
  b('plain', -0.6, 0.78, -1.15, 0.6, 0.784, 1.15, { c: [84, 12, 22] });
  const q = b.p(0, 0); hpic('pMap', q[0], q[1], b.y + 0.786, 'x+', 1.0);
  const R = mkRnd(Math.round(Math.abs(q[0] * 31 + q[1] * 17)));
  for (let i = 0; i < 9; i++) { const x = (R() - 0.5) * 0.9, z = (R() - 0.5) * 1.9, red = i % 3 === 0; b('plain', x - 0.03, 0.786, z - 0.03, x + 0.03, 0.786 + (red ? 0.1 : 0.07), z + 0.03, { c: red ? [170, 20, 30] : [20, 16, 20] }); }
  b.solid(-0.76, 0, -1.37, 0.76, 0.78, 1.37);
}
// お弁当 → 黒パンと、鉄の杯
function escBento(b, lx, ly, lz) {
  b('plain', lx - 0.09, ly, lz - 0.06, lx + 0.09, ly + 0.012, lz + 0.06, { c: [60, 56, 60] });
  b('plain', lx - 0.07, ly + 0.012, lz - 0.045, lx + 0.03, ly + 0.07, lz + 0.045, { c: [96, 62, 34] });
  b('metal', lx + 0.04, ly + 0.012, lz - 0.03, lx + 0.09, ly + 0.09, lz + 0.03, { c: [70, 66, 70] });
}
// バスケットボールのゴール → 天井からつり下げた帝国の旗
function escHoop(x, z, y) {
  box('metal', x - 0.95, y + 3.95, z - 0.04, x + 0.95, y + 4.02, z + 0.04, { ns: 1, c: ESC_IRON });
  box('plain', x - 0.8, y + 1.95, z - 0.02, x + 0.8, y + 3.95, z + 0.02, { ns: 1, c: ESC_CLOTH });
  for (const yy of [1.95, 3.8]) box('plain', x - 0.82, y + yy, z - 0.025, x + 0.82, y + yy + 0.1, z + 0.025, { ns: 1, c: ESC_GOLD });
  for (let i = 0; i < 4; i++) box('plain', x - 0.7 + i * 0.4, y + 1.72, z - 0.02, x - 0.5 + i * 0.4, y + 1.95, z + 0.02, { ns: 1, c: ESC_CLOTH });
  for (const f of [-1, 1]) pic('embHi', x, y + 3.0, z + f * 0.03, f > 0 ? 'z+' : 'z-', 0.95);
}

// ---------- 鍵のある部屋と、はじまりの部屋を作りこむ（中身は私の解釈） ----------
// 玉座（正面が局所の +x。b は P3 で作る）
function escThrone(b, sc) {
  const W = { c: [46, 30, 26] }, G = { c: ESC_GOLD }, Rd = { c: [104, 12, 24] }, T = 2.3 * sc;
  b('wood', -0.3, 0, -0.42, 0.32, 0.46, 0.42, { c: W.c, ns: 0 });
  b('plain', -0.26, 0.46, -0.36, 0.3, 0.54, 0.36, Rd);
  b('wood', -0.36, 0, -0.44, -0.24, T, 0.44, { c: W.c, ns: 0 });
  b('plain', -0.24, 0.6, -0.32, -0.22, T - 0.2, 0.32, Rd);
  for (const s of [-1, 1]) {
    b('wood', -0.3, 0.46, s * 0.42 - 0.06, 0.32, 0.8, s * 0.42 + 0.06, W); b('plain', 0.26, 0.8, s * 0.42 - 0.07, 0.34, 0.86, s * 0.42 + 0.07, G);
    b('plain', -0.38, T, s * 0.38 - 0.06, -0.22, T + 0.25, s * 0.38 + 0.06, G);
  }
  b('plain', -0.38, T, -0.1, -0.22, T + 0.42, 0.1, G);
  b.pic('embHi', -0.215, T - 0.6, 0, 0.42);
}
function escCandelabra(x, y, z, h) {
  h = h || 1.55;
  escK('metal', x - 0.16, y, z - 0.16, x + 0.16, y + 0.05, z + 0.16, ESC_IRON); escK('metal', x - 0.025, y, z - 0.025, x + 0.025, y + h, z + 0.025, ESC_IRON);
  escK('metal', x - 0.22, y + h, z - 0.02, x + 0.22, y + h + 0.03, z + 0.02, ESC_IRON);
  for (const d of [-0.2, 0, 0.2]) escCandle(x + d, y + h + 0.03 + (d ? 0 : 0.06), z);
  solid(x - 0.16, y, z - 0.16, x + 0.16, y + h, z + 0.16);
}
function escBrazier(x, y, z) {
  for (const [dx, dz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) escK('metal', x + dx - 0.03, y, z + dz - 0.03, x + dx + 0.03, y + 0.85, z + dz + 0.03, ESC_IRON);
  escK('metal', x - 0.34, y + 0.75, z - 0.34, x + 0.34, y + 0.85, z + 0.34, ESC_IRON); escK('metal', x - 0.42, y + 0.85, z - 0.42, x + 0.42, y + 1.0, z + 0.42, ESC_IRON);
  box('lamp', x - 0.36, y + 1.0, z - 0.36, x + 0.36, y + 1.04, z + 0.36, { c: [200, 50, 20], ns: 1 });
  const R = mkRnd(Math.round(x * 7 + z * 13));
  for (let i = 0; i < 7; i++) { const fx = x + (R() - 0.5) * 0.5, fz = z + (R() - 0.5) * 0.5, h = 0.18 + R() * 0.3, s = 0.05 + R() * 0.05; box('lamp', fx - s, y + 1.04, fz - s, fx + s, y + 1.04 + h, fz + s, { c: i % 2 ? [255, 150, 50] : [255, 90, 30], ns: 1 }); }
  solid(x - 0.42, y, z - 0.42, x + 0.42, y + 1.0, z + 0.42);
}
function escDummy(x, y, z, k) {                       // わら人形（練兵場の稽古の的）
  const S = [118, 90, 50];
  escK('wood', x - 0.45, y, z - 0.05, x + 0.45, y + 0.1, z + 0.05, ESC_WOOD); escK('wood', x - 0.05, y, z - 0.45, x + 0.05, y + 0.1, z + 0.45, ESC_WOOD);
  escK('wood', x - 0.05, y, z - 0.05, x + 0.05, y + 1.75, z + 0.05, ESC_WOOD);
  escK('plain', x - 0.2, y + 0.75, z - 0.24, x + 0.2, y + 1.45, z + 0.24, S);
  escK('wood', x - 0.04, y + 1.3, z - 0.62, x + 0.04, y + 1.38, z + 0.62, ESC_WOOD);
  escK('plain', x - 0.14, y + 1.5, z - 0.14, x + 0.14, y + 1.8, z + 0.14, S);
  escK('plain', x - 0.21, y + 1.05, z - 0.25, x + 0.21, y + 1.12, z + 0.25, [60, 36, 26]);
  if (k % 3 === 0) escK('plain', x - 0.215, y + 0.95, z - 0.08, x - 0.2, y + 1.3, z + 0.08, ESC_RED);
  if (k % 4 === 1) escK('metal', x - 0.3, y + 1.2, z - 0.012, x - 0.2, y + 1.23, z + 0.012, ESC_BLADE);     // 刺さったままの矢
  solid(x - 0.3, y, z - 0.3, x + 0.3, y + 1.8, z + 0.3);
}
function escRack(x, y, z) {                           // 槍かけ（長手が z）
  for (const s of [-1, 1]) escK('wood', x - 0.08, y, z + s * 0.9 - 0.05, x + 0.08, y + 1.7, z + s * 0.9 + 0.05, ESC_WOOD);
  for (const yy of [0.35, 1.35]) escK('wood', x - 0.06, y + yy, z - 0.95, x + 0.06, y + yy + 0.08, z + 0.95, ESC_WOOD);
  for (let i = 0; i < 6; i++) { const zz = z - 0.7 + i * 0.28; escK('wood', x - 0.015, y + 0.05, zz - 0.015, x + 0.015, y + 2.15, zz + 0.015, [70, 50, 36]); escK('metal', x - 0.03, y + 2.15, zz - 0.012, x + 0.03, y + 2.38, zz + 0.012, ESC_BLADE); }
  escK('plain', x + 0.12, y + 0.05, z - 0.3, x + 0.18, y + 0.85, z + 0.3, ESC_CLOTH); pic('embHi', x + 0.185, y + 0.45, z, 'x+', 0.4);
  solid(x - 0.1, y, z - 0.95, x + 0.2, y + 1.7, z + 0.95);
}
function escStandFlag(x, y, z) {                      // 立てた旗（布が -x を向く）
  escK('metal', x - 0.2, y, z - 0.2, x + 0.25, y + 0.12, z + 0.2, ESC_IRON); escK('metal', x + 0.02, y, z - 0.03, x + 0.08, y + 3.1, z + 0.03, ESC_IRON);
  escK('metal', x - 0.03, y + 2.9, z - 0.45, x + 0.03, y + 2.96, z + 0.45, ESC_IRON);
  escK('plain', x - 0.015, y + 1.3, z - 0.4, x + 0.015, y + 2.9, z + 0.4, ESC_CLOTH);
  escK('plain', x - 0.02, y + 1.3, z - 0.41, x + 0.02, y + 1.38, z + 0.41, ESC_GOLD);
  pic('embHi', x - 0.02, y + 2.3, z, 'x-', 0.55);
  solid(x - 0.2, y, z - 0.45, x + 0.25, y + 3.0, z + 0.45);
}
function escChainV(x, z, yTop, yBot, alongX) {        // たてに下がる鎖
  for (let k = 0, yy = yTop; yy > yBot; k++, yy -= 0.12) {
    if ((k % 2 === 0) === !alongX) escK('plain', x - 0.03, yy - 0.1, z - 0.008, x + 0.03, yy, z + 0.008, ESC_IRON);
    else escK('plain', x - 0.008, yy - 0.1, z - 0.03, x + 0.008, yy, z + 0.03, ESC_IRON);
  }
}
// はじまりの部屋「幽閉の間」（本城 4 階）：天蓋の寝台・じゅうたん・燭台と置き手紙・あいた鉄の扉・窓の鉄格子・鏡台と小さな冠・壁の鎖
function escCell() {
  const Y = 10.95, Rd = [96, 12, 24];
  const bx0 = 102.85, bx1 = 104.85, bz0 = 13.55, bz1 = 15.0;
  escK('wood', bx0, Y, bz0, bx1, Y + 0.42, bz1, ESC_WOOD, 1);
  escK('plain', bx0 + 0.05, Y + 0.42, bz0 + 0.05, bx1 - 0.05, Y + 0.56, bz1 - 0.05, [150, 128, 120]);
  escK('plain', bx0 - 0.02, Y + 0.5, bz0 - 0.02, bx1 - 0.6, Y + 0.6, bz1 + 0.02, Rd);
  escK('plain', bx0 + 0.2, Y + 0.6, bz1 - 0.5, bx0 + 0.75, Y + 0.64, bz1 + 0.02, [120, 20, 32]);          // めくれたふとん
  escK('plain', bx1 - 0.48, Y + 0.56, bz0 + 0.2, bx1 - 0.1, Y + 0.68, bz1 - 0.2, [170, 150, 140]);
  for (const x of [bx0, bx1 - 0.08]) for (const z of [bz0, bz1 - 0.08]) escK('wood', x, Y, z, x + 0.08, Y + 2.35, z + 0.08, ESC_WOOD);
  escK('wood', bx0, Y + 2.35, bz0, bx1, Y + 2.42, bz1, ESC_WOOD);
  escK('plain', bx0 - 0.03, Y + 2.42, bz0 - 0.03, bx1, Y + 2.46, bz1 + 0.03, [84, 10, 20]);
  escK('plain', bx1 - 0.06, Y + 0.6, bz0, bx1 - 0.02, Y + 2.35, bz1, [84, 10, 20]);
  for (const z of [bz0 - 0.05, bz1 + 0.01]) { escK('plain', bx0 - 0.06, Y + 0.7, z, bx0 + 0.16, Y + 2.35, z + 0.04, [96, 12, 24]); escK('plain', bx0 - 0.07, Y + 1.15, z - 0.005, bx0 + 0.17, Y + 1.22, z + 0.045, ESC_GOLD); }
  // じゅうたん
  escK('plain', 99.6, Y, 13.2, 102.6, Y + 0.01, 16.8, ESC_GOLD); escK('plain', 99.7, Y + 0.01, 13.3, 102.5, Y + 0.014, 16.7, [80, 12, 22]);
  // 机の上：燭台と、置き手紙（黒い封筒に紅い封蝋）
  escK('metal', 101.22, Y + 0.72, 12.32, 101.38, Y + 0.735, 12.48, ESC_IRON); escCandle(101.3, Y + 0.735, 12.4);
  hpic('pLetter', 101.95, 12.45, Y + 0.724, 'z-', 0.2);
  // あいたままの鉄の扉（北の戸口の東のわき）
  escK('metal', 100.56, Y, 10.62, 100.63, Y + 2.1, 12.02, [46, 40, 44], 1);
  for (const yy of [0.35, 1.0, 1.7]) escK('metal', 100.55, Y + yy, 10.62, 100.64, Y + yy + 0.07, 12.02, ESC_IRON);
  escK('metal', 100.63, Y + 1.0, 11.78, 100.68, Y + 1.16, 11.92, [110, 90, 50]);
  // 窓の鉄格子（南の窓。本棚の上から見える）
  for (const [wa, wb] of [[99, 101.25], [102.25, 104.5]]) {
    for (let x = wa + 0.12; x < wb - 0.05; x += 0.2) escK('metal', x - 0.015, Y + 0.9, 18.32, x + 0.015, Y + 2.3, 18.37, ESC_IRON);
    escK('metal', wa, Y + 2.05, 18.31, wb, Y + 2.1, 18.38, ESC_IRON);
  }
  // 鏡台と、置いていった小さな冠
  escK('wood', 98.6, Y, 12.7, 99.02, Y + 0.75, 13.9, ESC_WOOD, 1);
  escK('plain', 98.6, Y + 0.95, 12.75, 98.66, Y + 2.15, 13.85, ESC_GOLD); escK('plain', 98.66, Y + 1.02, 12.82, 98.68, Y + 2.08, 13.78, [40, 32, 44]);
  escK('plain', 98.681, Y + 1.2, 13.1, 98.684, Y + 1.9, 13.13, [120, 110, 130]);                         // 鏡のひび
  escK('plain', 98.74, Y + 0.75, 13.35, 98.94, Y + 0.79, 13.55, ESC_GOLD);
  for (const dz of [0.03, 0.1, 0.17]) escK('plain', 98.82, Y + 0.79, 13.35 + dz - 0.012, 98.86, Y + 0.85, 13.35 + dz + 0.012, ESC_GOLD);
  box('lamp', 98.83, Y + 0.85, 13.44, 98.85, Y + 0.87, 13.46, { c: [255, 40, 40], ns: 1 });
  escCandle(98.8, Y + 0.75, 13.75);
  // 西の壁の鎖と、床のかせ
  escK('plain', 98.6, Y + 1.85, 16.5, 98.66, Y + 1.95, 16.7, ESC_IRON); escChainV(98.68, 16.6, Y + 1.85, Y + 0.12, false);
  escK('plain', 98.62, Y, 16.4, 98.9, Y + 0.12, 16.8, [48, 40, 42]);
}
// 鍵 1「帝王の執務室」（本城 1 階）：机のうしろの玉座・燭台・じゅうたん・机の上の物・北の壁の盾と槍
function escOffice() {
  const Y = 0.15;
  escK('plain', 117.55, Y, 13.85, 121.85, Y + 0.01, 16.35, ESC_GOLD); escK('plain', 117.65, Y + 0.01, 13.95, 121.75, Y + 0.014, 16.25, [92, 12, 22]);
  escThrone(P3(119.7, Y, 17.72, 3), 1);
  escCandelabra(118.35, Y, 17.0); escCandelabra(121.05, Y, 17.0);
  escK('plain', 118.95, Y + 0.76, 16.6, 119.05, Y + 0.84, 16.7, [20, 16, 20]); escK('plain', 119.0, Y + 0.84, 16.64, 119.012, Y + 1.0, 16.66, [200, 190, 180]);
  escK('plain', 119.3, Y + 0.76, 16.6, 119.62, Y + 0.8, 16.95, [150, 135, 110]); escK('plain', 120.15, Y + 0.76, 16.65, 120.35, Y + 0.86, 16.85, ESC_RED);
  escK('plain', 120.38, Y + 1.41, 10.6, 121.22, Y + 2.39, 10.63, ESC_GOLD); escK('plain', 120.42, Y + 1.45, 10.6, 121.18, Y + 2.35, 10.66, ESC_CLOTH);
  pic('embHi', 120.8, Y + 1.9, 10.67, 'z+', 0.55);
  for (const s of [-1, 1]) { const x = 120.8 + s * 0.62; escK('wood', x - 0.015, Y + 0.9, 10.62, x + 0.015, Y + 2.9, 10.66, ESC_WOOD); escK('metal', x - 0.035, Y + 2.9, 10.62, x + 0.035, Y + 3.12, 10.66, ESC_BLADE); }
}
// 鍵 2「機兵の工房」（研究棟 4 階）：鎖でつった作りかけの機兵・床の脚・台の上の歯車や腕や「視る石」
function escWorkshop() {
  const Y = 10.95, A = [44, 42, 52], D = [26, 24, 32], x = 139.75, z = -15.3, y0 = Y + 0.95, HP = escHsMat('plain'), HL = escHsMat('lamp'); ESC_HS.shop = [x, y0 - 0.94, z, -Math.PI / 2];
  escK(HP, x - 0.3, y0 + 0.2, z - 0.42, x + 0.3, y0 + 1.15, z + 0.42, A);
  escK(HP, x - 0.34, y0 + 1.05, z - 0.52, x + 0.34, y0 + 1.3, z + 0.52, D);
  escK(HP, x - 0.16, y0 + 1.3, z - 0.17, x + 0.16, y0 + 1.62, z + 0.17, A);
  box(HL, x - 0.175, y0 + 1.42, z - 0.11, x - 0.15, y0 + 1.48, z + 0.11, { c: [255, 40, 30], ns: 1 });
  box(HL, x - 0.315, y0 + 0.62, z - 0.09, x - 0.3, y0 + 0.8, z + 0.09, { c: [255, 70, 40], ns: 1 });
  escK(HP, x - 0.14, y0 - 0.1, z + 0.48, x + 0.14, y0 + 1.05, z + 0.66, A); escK(HP, x - 0.12, y0 - 0.34, z + 0.5, x + 0.12, y0 - 0.1, z + 0.64, D);
  for (let i = 0; i < 3; i++) escK('plain', x - 0.06 + i * 0.05, y0 + 0.35 - i * 0.12, z - 0.5, x - 0.04 + i * 0.05, y0 + 1.05, z - 0.47, [140, 22, 26]);   // ちぎれた腕の線
  for (let i = 0; i < 4; i++) escK('plain', x - 0.2 + i * 0.13, y0 - 0.35 - (i % 2) * 0.2, z - 0.02, x - 0.18 + i * 0.13, y0 + 0.2, z + 0.0, i % 2 ? [140, 22, 26] : [30, 28, 34]);
  for (const [dx, dz] of [[-0.2, -0.3], [0.2, -0.3], [-0.2, 0.3], [0.2, 0.3]]) escChainV(x + dx, z + dz, Y + 3.3, y0 + 1.3, true);
  solid(x - 0.35, Y, z - 0.6, x + 0.35, y0 + 1.62, z + 0.68);
  escK('plain', 138.9, Y, -14.05, 139.95, Y + 0.28, -13.6, A, 1); escK('plain', 140.05, Y, -14.35, 140.85, Y + 0.3, -13.85, D, 1);
  // 台の上
  const T = Y + 0.8;
  for (const [gx, gz, r] of [[134.6, -19.0, 0.18], [135.3, -18.75, 0.12], [138.4, -15.2, 0.15]]) { rbox('metal', gx, gz, r, r, T, T + 0.035, 0, { c: [70, 64, 70] }); rbox('metal', gx, gz, r, r, T, T + 0.035, 0.785, { c: [70, 64, 70] }); rbox('metal', gx, gz, r * 0.35, r * 0.35, T + 0.035, T + 0.06, 0, { c: [30, 28, 32] }); }
  escK('plain', 134.3, T, -15.2, 135.6, T + 0.18, -14.95, A); escK('plain', 135.6, T, -15.25, 135.82, T + 0.14, -14.9, D);
  escK('plain', 137.6, T, -19.3, 138.4, T + 0.005, -18.7, [70, 12, 20]); box('lamp', 137.92, T + 0.005, -19.09, 138.08, T + 0.12, -18.93, { c: [255, 30, 30], ns: 1 });
  escK('metal', 137.3, T, -18.9, 137.62, T + 0.03, -18.84, [60, 56, 60]); escK('wood', 137.25, T, -18.94, 137.32, T + 0.05, -18.8, ESC_WOOD);
  hpic('pElem', 138.0, -14.95, T + 0.004, 'x-', 0.6);
  escK('plain', 137.25, T, -15.45, 137.55, T + 0.28, -15.15, A); box('lamp', 137.23, T + 0.14, -15.36, 137.25, T + 0.18, -15.24, { c: [120, 20, 20], ns: 1 });   // 予備の頭（目は消えている）
}
// 鍵 3「練兵場」（第 1 体育館 2 階のアリーナ）：わら人形・槍かけ・かがり火・舞台の旗と座と緞帳の紋章
function escArena() {
  const Y = 0.45, S = Y + 1.0;
  [109.5, 113.5].forEach((x, i) => [51, 55, 61, 65].forEach((z, j) => escDummy(x, Y, z, i * 4 + j)));
  escRack(121, Y, 50); escRack(121, Y, 66);
  for (const [x, z] of [[105.5, 49], [105.5, 67], [129.5, 49], [129.5, 67]]) escBrazier(x, Y, z);
  pic('embHi', 141.7, S + 2.0, 58, 'x-', 1.8);
  for (const z of [50.5, 65.5]) escStandFlag(140.6, S, z);
  escThrone(P3(140.9, S, 58, 2), 1.15);
}
function escRooms() {
  const se = EXP; EXP = [0, 0, 0];
  try { escCell(); escOffice(); escWorkshop(); escArena(); } finally { EXP = se; }
}

// ---------- 天井の蛍光灯は、鉄の燭台のシャンデリアに（もとの lamp・ceilLamps・廊下の灯りの頭で ESC.later へまわす）----------
const ESC_WAX = [196, 182, 156], ESC_FLAME = [255, 150, 64];   // ESC_IRON は燭台のところで決めてある
// x, z: まん中　Y: 天井の高さ　r: 腕の長さ　drop: 吊りの長さ　big: 輪のある大きなもの（ろうそく 8 本）
function escChand(x, Y, z, r, drop, big) {
  const yr = Y - drop, n = big ? 8 : 4, o = { c: ESC_IRON, ns: 1 };
  box('metal', x - 0.022, yr, z - 0.022, x + 0.022, Y, z + 0.022, o);                     // 吊りの棒
  box('metal', x - 0.08, Y - 0.03, z - 0.08, x + 0.08, Y, z + 0.08, o);                   // 天井の座金
  box('metal', x - 0.05, yr - 0.08, z - 0.05, x + 0.05, yr + 0.03, z + 0.05, o);          // まん中の玉
  const P = [];
  for (let i = 0; i < n; i++) { const a = (i + 0.5) * Math.PI * 2 / n; P.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); }
  for (let i = 0; i < n / 2; i++) rbox('metal', x, z, r, 0.014, yr - 0.015, yr + 0.015, (i + 0.5) * Math.PI * 2 / n, o);   // 腕
  if (big) for (let i = 0; i < n; i++) {                                                  // 輪
    const p = P[i], q = P[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1];
    rbox('metal', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.hypot(dx, dz) / 2 + 0.012, 0.013, yr - 0.015, yr + 0.015, Math.atan2(dz, dx), o);
  }
  for (const [px, pz] of P) {
    box('metal', px - 0.045, yr + 0.015, pz - 0.045, px + 0.045, yr + 0.03, pz + 0.045, o);             // 受け皿
    box('plain', px - 0.026, yr + 0.03, pz - 0.026, px + 0.026, yr + 0.14, pz + 0.026, { c: ESC_WAX, ns: 1 });   // ろうそく
    box('lamp', px - 0.015, yr + 0.14, pz - 0.015, px + 0.015, yr + 0.21, pz + 0.015, { c: ESC_FLAME, ns: 1 });  // 火
  }
}
// 教室などの灯りの列（もとの lamp と同じ間かくで）
function escLampRow(x0, z0, x1, z1, y, lh) {
  const zc = (z0 + z1) / 2, n = Math.max(1, Math.round((x1 - x0) / 4));
  for (let i = 0; i < n; i++) escChand(x0 + (x1 - x0) * (i + 0.5) / n, y + lh, zc, 0.3, 0.6, false);
}
// 体育館・広間の天井の灯り（大きな輪のもの）
function escCeilLamps(x0, z0, x1, z1, y, nx, nz) {
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) escChand(x0 + (x1 - x0) * (i + 0.5) / nx, y, z0 + (z1 - z0) * (j + 0.5) / nz, 0.5, 0.75, true);
}

// 謁見の間（もとの安田ホール）の細長い灯りは、その線にそって大きな輪のシャンデリアを並べる
function escHallLamps(x, Y, za, zb) {
  const n = Math.max(1, Math.round((zb - za) / 3.2));
  for (let i = 0; i < n; i++) escChand(x, Y, za + (zb - za) * (i + 0.5) / n, 0.45, 0.9, true);
}

// 本城の玄関の庇の下の、つり灯籠（鉄のかごに、紅いガラス越しの灯り）。Y: 庇の下の面の高さ
function escLantern(x, Y, z) {
  const o = { c: ESC_IRON, ns: 1 }, yb = Y - 0.8, yt = Y - 0.46, ym = (yb + yt) / 2;     // yb: かごの底　yt: かごの上
  box('metal', x - 0.06, Y - 0.03, z - 0.06, x + 0.06, Y, z + 0.06, o);                  // 座金
  box('metal', x - 0.012, Y - 0.33, z - 0.012, x + 0.012, Y - 0.03, z + 0.012, o);       // 吊りの棒
  box('metal', x - 0.05, Y - 0.36, z - 0.05, x + 0.05, Y - 0.33, z + 0.05, o);           // 輪
  box('metal', x - 0.18, Y - 0.42, z - 0.18, x + 0.18, Y - 0.36, z + 0.18, o);           // 屋根
  box('metal', x - 0.13, yt, z - 0.13, x + 0.13, Y - 0.42, z + 0.13, o);
  box('lamp', x - 0.115, yb + 0.03, z - 0.115, x + 0.115, yt, z + 0.115, { c: [255, 112, 52], ns: 1 });   // 灯り
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box('metal', x + sx * 0.125 - 0.016, yb, z + sz * 0.125 - 0.016, x + sx * 0.125 + 0.016, yt, z + sz * 0.125 + 0.016, o);   // 四すみの柱
  box('metal', x - 0.012, yb, z - 0.122, x + 0.012, yt, z + 0.122, o); box('metal', x - 0.122, yb, z - 0.012, x + 0.122, yt, z + 0.012, o);   // 格子（たて）
  box('metal', x - 0.122, ym - 0.012, z - 0.122, x + 0.122, ym + 0.012, z + 0.122, o);   // 格子（よこ）
  box('metal', x - 0.15, yb, z - 0.15, x + 0.15, yb + 0.03, z + 0.15, o);                // 底
  box('metal', x - 0.03, yb - 0.1, z - 0.03, x + 0.03, yb, z + 0.03, o);                 // 下の飾り
}

// ---------- 窓・本・ロッカー・板の絵を、城のものに描きなおす（絵は build のあとで GPU へ送られるので、ここで描けば間に合う）----------
function escRepaint() {
  const R = (n) => { let v = n; return () => (v = (v * 16807) % 2147483647) / 2147483647; };
  const re = (name, fn) => { const M = MAT[name]; if (!M || !M.cv || M.px) return; const s = M.cv.width, g = M.cv.getContext('2d'); g.clearRect(0, 0, s, s); fn(g, s); };
  const rgb = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a === undefined ? 1 : a) + ')';
  // 窓：ひし形の鉛の格子に、暗い紅・琥珀・すみれ色のガラス。枠は黒い鉄（枠の位置はもとの窓と同じ）
  re('glass', (g, s) => {
    const d = s / 8, h = d / 2;
    for (let j = -1; j <= 16; j++) for (let i = -1; i <= 8; i++) {
      const cx = i * d + (j & 1 ? h : 0), cy = j * h, ii = ((i % 8) + 8) % 8, jj = ((j % 16) + 16) % 16;   // 端で切れたひし形も、反対の端と同じ色に（つなぎ目が出ない）
      const r = (k) => hash2(ii, jj, 701 + k), t = r(0);
      const c = t < 0.62 ? [120 + r(1) * 60, 12 + r(2) * 16, 22 + r(3) * 16] : t < 0.84 ? [150 + r(1) * 40, 80 + r(2) * 30, 20] : t < 0.94 ? [60 + r(1) * 20, 20, 70 + r(2) * 30] : [40, 36, 44];
      g.fillStyle = rgb(c, (0.20 + r(4) * 0.16).toFixed(2));
      g.beginPath(); g.moveTo(cx, cy - h); g.lineTo(cx + h, cy); g.lineTo(cx, cy + h); g.lineTo(cx - h, cy); g.closePath(); g.fill();
    }
    g.strokeStyle = 'rgba(22,16,18,.95)'; g.lineWidth = 1.6;
    for (let k = -s + h; k <= 2 * s; k += d) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + s, s); g.stroke(); g.beginPath(); g.moveTo(k, 0); g.lineTo(k - s, s); g.stroke(); }
    g.fillStyle = 'rgba(255,190,150,.07)'; g.beginPath(); g.moveTo(10, s); g.lineTo(60, 0); g.lineTo(84, 0); g.lineTo(34, s); g.fill();
    g.fillStyle = '#211719'; g.fillRect(0, 0, s, 7); g.fillRect(0, s - 7, s, 7); g.fillRect(0, 0, 5, s); g.fillRect(s - 5, 0, 5, s); g.fillRect(0, 38, s, 4);
    g.fillStyle = 'rgba(150,110,50,.7)'; for (const [x, y] of [[2, 3], [s - 3, 3], [2, s - 4], [s - 3, s - 4], [2, 40], [s - 3, 40]]) g.fillRect(x - 1, y - 1, 3, 3);   // 鋲
  });
  // 本：革の背（暗い紅・こげ茶・黒・すみれ）に、金の帯
  re('books', (g, s) => {
    const r = R(11);
    g.fillStyle = '#1c120e'; g.fillRect(0, 0, s, s);
    for (let row = 0; row < 4; row++) {
      let x = 3;
      while (x < s - 3) {
        const w = 6 + r() * 10, h = 40 + r() * 17, t = r(), top = row * 64 + 60 - h;
        const c = t < 0.45 ? [90 + r() * 50, 18 + r() * 14, 20 + r() * 14] : t < 0.75 ? [62 + r() * 30, 40 + r() * 18, 26 + r() * 12] : t < 0.9 ? [28 + r() * 14, 24 + r() * 10, 28 + r() * 12] : [44 + r() * 16, 26, 54 + r() * 26];
        g.fillStyle = rgb(c); g.fillRect(x, top, w, h);
        g.fillStyle = 'rgba(255,230,200,.10)'; g.fillRect(x, top, 1.5, h);
        g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + w - 1.5, top, 1.5, h);
        g.fillStyle = 'rgba(196,150,70,.8)'; g.fillRect(x + 1, top + 4, w - 2, 1.6); g.fillRect(x + 1, top + h - 6, w - 2, 1.6);
        if (r() < 0.4) g.fillRect(x + w / 2 - 1.5, top + h * 0.35, 3, 5);
        x += w + 0.8;
      }
      g.fillStyle = '#120a08'; g.fillRect(0, row * 64 + 60, s, 4);
    }
  });
  // ロッカー：黒ずんだ木の戸棚に、鉄の帯・鋲・輪の取っ手
  re('locker', (g, s) => {
    const r = R(23);
    g.fillStyle = '#3a271b'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 260; i++) { g.fillStyle = (r() < 0.5 ? 'rgba(20,12,8,' : 'rgba(96,66,42,') + (0.10 + r() * 0.2).toFixed(2) + ')'; g.fillRect(r() * s, 0, 1 + r() * 2, s); }
    g.fillStyle = 'rgba(16,12,12,.92)'; for (let i = 0; i <= 4; i++) { g.fillRect(i * 32 - 2, 0, 4, s); g.fillRect(0, i * 32 - 2, s, 4); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * 32, y = j * 32;
      g.fillStyle = 'rgba(130,100,60,.85)'; for (const [a, b] of [[5, 5], [27, 5], [5, 27], [27, 27]]) g.fillRect(x + a - 1, y + b - 1, 2, 2);
      g.fillStyle = 'rgba(20,16,14,.9)'; g.fillRect(x + 23, y + 13, 3, 6);
      g.strokeStyle = 'rgba(160,126,72,.85)'; g.lineWidth = 1; g.beginPath(); g.arc(x + 24.5, y + 21.5, 2.6, 0, 7); g.stroke();
    }
  });
  // 板（緑の黒板）は、黒い石板に
  re('board', (g, s) => {
    const r = R(31), im = g.createImageData(s, s), D = im.data;
    for (let i = 0; i < s * s; i++) { const k = 24 + r() * 9; D[i * 4] = k + 4; D[i * 4 + 1] = k; D[i * 4 + 2] = k + 3; D[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    g.strokeStyle = 'rgba(220,200,190,.05)'; g.lineWidth = 10;
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(r() * s, r() * s); g.lineTo(r() * s, r() * s); g.stroke(); }
  });
}

// ---------- 表紙の本は使わない：読みこみ → そのまま脱出がはじまる。Esc で、小さな一時停止の画面 ----------
// もとのゲームの showMenu（本をひらく）は、make_escape.py が ESC.pause へまわす
function escJournal() {
  const o = ESC_OBJ[ESC.phase], count = escDocCount();
  $('escNext').textContent = ESC.phase === 3 ? '三つの封印が解けた。南の正門をくぐって城の外へ。' :
    (ESC.phase===2 ? o.where : o.where + '　' + o.name) + 'で「' + escSeals.title + '」を解く';
  $('escPages').innerHTML = '<summary>拾った文書　' + count + ' / ' + ESC.docN + '</summary>' +
    (count ? ESC_DOCS.filter(d => !d.off && (ESC.docs & d.bit)).map(d=>'<article><b>'+d.title+'</b><p>'+d.text+'</p></article>').join('') :
      '<p>小地図の水色の紙を探そう。拾った文書はここで読み返せる。</p>');
}
ESC.pause = function (on) {
  if (!ST.started) { ST.menu = true; $('hud').classList.add('hidden'); return; }   // 読みこみ中
  if (escSeals.active || (ESC.won && on)) return;
  ST.menu = on; $('hud').classList.remove('hidden');
  const p = $('escPause'); if (p) p.classList.toggle('on', on);
  if (on) { escJournal(); ESC.pauseText(); if (document.pointerLockElement) document.exitPointerLock(); }
};
ESC.resume = function () { ESC.pause(false); if (!ESCT.on && !ESCT.padUsed) lock(); auStart(); };      // 指で遊んでいるときは、マウスをつかまない（esc_touch.js）
ESC.pauseText = function () {
  const stats = [['鍵', ESC.phase + ' / 3'], ['文書', escDocCount() + ' / ' + ESC.docN],
    ['隠し通路', escPassFound() + ' / ' + (ESC.pass.length * 2)], ['話した相手', escNpcCount() + ' / ' + ESC_NPC.length],
    ['見つかった回数', ESC.stat.al], ['つかまった回数', ESC.caughtN]];
  $('escTime').textContent = fmt(ST.t);
  $('escPS').replaceChildren(...stats.map(([name,value])=>{
    const el = document.createElement('span'), b = document.createElement('b');
    b.textContent = value; el.append(name,b);
    return el;
  }));
};
// 見張りの配置が終わったら、すぐ始める（ボタンも、題も、前置きもなし。暗い幕が 0.7 秒で開くだけ）
ESC.autoStart = function () {
  if (ST.started || !begin()) return;
  ST.menu = false; $('hud').classList.remove('hidden');
  const it = $('escIntro');
  if (it) { it.classList.add('go'); setTimeout(() => { if (it.parentNode) it.parentNode.removeChild(it); }, 900); }
};

// ---------- 見た目 ----------
// 紅い月の夜（時間帯「夜」の色を、帝国の色に置きかえる）
ESC.env = function () {
  const N = { sun: [1.0, 0.28, 0.20], sunI: 0.55, zen: [0.030, 0.004, 0.010], hor: [0.150, 0.028, 0.034], glow: [0.20, 0.035, 0.035],
    skyAmb: [0.62, 0.24, 0.30], ambI: 0.26, gnd: [0.14, 0.06, 0.07], gndI: 0.04, indoor: [0.95, 0.46, 0.40], indI: 0.52, lamp: 3.0, win: 2.4,
    cloudLit: [0.36, 0.10, 0.12], cloudDark: [0.05, 0.012, 0.02], tintS: [1.06, 0.93, 1.0], tintH: [1.10, 0.97, 0.90], sat: 1.10, expo: 1.45, expoIn: 1.05,
    fog: 0.0020, fogK: 2.2, mist: 0.0052, mote: [1.0, 0.34, 0.22], moteI: 1.7, name: '紅い月の夜', az: 168, el: 34 };
  Object.assign(TIMES[3], N); Object.assign(FANT.night, N);
};
// ---------- 城を建てる（校舎を作り終えたあと、当たり判定の網を作る前に呼ばれる）----------
// 1) 校舎の色を、黒い石と血の色へ寄せる　2) 屋根のふちに狭間（はざま）と垂れ幕　3) 塔・天守・門楼・閲兵場の柵や機兵・中庭の碑
// 色：校舎の頂点の色を、材質ごとに暗くする（[色を抜く割合, 赤, 緑, 青]）。灯り・表札・ガラスはそのまま
function escRecolor() {
  const T = { _: [0.55, 0.50, 0.40, 0.44], plain: [0.45, 0.58, 0.44, 0.46], wall: [0.6, 0.46, 0.37, 0.41], ext: [0.7, 0.36, 0.29, 0.35], conc: [0.7, 0.36, 0.29, 0.35], ceil: [0.6, 0.38, 0.31, 0.35],
    corr: [0.5, 0.50, 0.35, 0.36], woodf: [0.5, 0.50, 0.35, 0.34], gymf: [0.5, 0.50, 0.35, 0.34], tile: [0.5, 0.46, 0.36, 0.38], tatami: [0.6, 0.46, 0.36, 0.34],
    dirt: [0.6, 0.42, 0.32, 0.33], asph: [0.6, 0.42, 0.34, 0.36], grass: [0.85, 0.36, 0.29, 0.28], roof: [0.8, 0.28, 0.21, 0.26], roofb: [0.8, 0.28, 0.21, 0.26], roofw: [0.8, 0.30, 0.23, 0.28],
    forest: [0.75, 0.30, 0.19, 0.23], tuft: [0.7, 0.50, 0.28, 0.28], meadow: [0.7, 0.46, 0.27, 0.27], water: [0, 1, 1, 1], line: [0.3, 0.6, 0.3, 0.3],
    books: [1, 0.95, 0.9, 0.88], locker: [1, 0.95, 0.9, 0.88], board: [1, 0.95, 0.92, 0.92] };
  for (const k in MAT) {
    const B = MAT[k].batch; if (!B || !B.nv || k === 'sign' || k === 'glass' || k === 'fx' || k === 'art' || k === 'bb' || k === 'ph') continue;   // 絵は ESC.art で描きかえる
    if (k === 'lamp' || k === 'winlit') {         // 蛍光灯と、灯りのついた窓は、ろうそくの色に
      const c = B.c, f = k === 'lamp' ? [1.0, 0.5, 0.28] : [0.9, 0.42, 0.24];
      for (let i = 0; i < B.nv; i++) { const o = i * 4, l = Math.max(c[o], c[o + 1], c[o + 2]); c[o] = l * f[0]; c[o + 1] = l * f[1]; c[o + 2] = l * f[2]; }
      continue;
    }
    const t = T[k] || T._, c = B.c, leaf = k === 'leaf' || k === 'leafh';
    for (let i = 0; i < B.nv; i++) {
      const o = i * 4, r = c[o], g = c[o + 1], b = c[o + 2], l = 0.3 * r + 0.59 * g + 0.11 * b;
      if (leaf) { c[o] = l * 0.60; c[o + 1] = l * 0.09; c[o + 2] = l * 0.12; continue; }       // 木の葉は、血の色に
      c[o] = (l * t[0] + r * (1 - t[0])) * t[1]; c[o + 1] = (l * t[0] + g * (1 - t[0])) * t[2]; c[o + 2] = (l * t[0] + b * (1 - t[0])) * t[3];
    }
  }
}
const ESC_ST = [34, 27, 33], ESC_ST2 = [22, 17, 22], ESC_RED = [128, 12, 24], ESC_GOLD = [150, 110, 50], ESC_LAMP = [255, 70, 34];
// 外に置く箱（sol = 1 で当たり判定あり）
const escB = (mat, x0, y0, z0, x1, y1, z1, c, sol) => box(mat, x0, y0, z0, x1, y1, z1, { c, ns: sol ? 0 : 1, e: 255 });
// 四角すいの屋根（両面）
function escPyr(x, z, r, y0, y1, c) {
  const Q = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
  for (let i = 0; i < 4; i++) {
    const a = Q[i], b = Q[(i + 1) % 4];
    quad3('conc', [a[0], y0, a[1], b[0], y0, b[1], x, y1, z, x, y1, z], { c }); quad3('conc', [b[0], y0, b[1], a[0], y0, a[1], x, y1, z, x, y1, z], { c });
  }
}
// 塔：四角い胴・狭間・とがった屋根・紅く光る窓
function escTower(x, z, r, y0, y1, cap, sol) {
  escB('conc', x - r, y0, z - r, x + r, y1, z + r, ESC_ST, sol);
  escB('conc', x - r - 0.25, y1, z - r - 0.25, x + r + 0.25, y1 + 0.35, z + r + 0.25, ESC_ST2);
  for (let k = -1; k <= 1; k++) for (const s of [-1, 1]) {
    escB('conc', x + k * r * 0.8 - 0.22, y1 + 0.35, z + s * (r + 0.05) - 0.2, x + k * r * 0.8 + 0.22, y1 + 1.1, z + s * (r + 0.05) + 0.2, ESC_ST2);
    escB('conc', x + s * (r + 0.05) - 0.2, y1 + 0.35, z + k * r * 0.8 - 0.22, x + s * (r + 0.05) + 0.2, y1 + 1.1, z + k * r * 0.8 + 0.22, ESC_ST2);
  }
  escPyr(x, z, r * 0.92, y1 + 0.35, y1 + 0.35 + cap, ESC_ST2);
  escB('plain', x - 0.04, y1 + cap, z - 0.04, x + 0.04, y1 + cap + 1.6, z + 0.04, ESC_ST2);
  const wy = y1 - Math.min(2.6, (y1 - y0) * 0.4);
  for (const s of [-1, 1]) {
    box('lamp', x - 0.16, wy, z + s * (r + 0.02) - 0.02, x + 0.16, wy + 1.1, z + s * (r + 0.02) + 0.02, { c: ESC_LAMP, ns: 1 });
    box('lamp', x + s * (r + 0.02) - 0.02, wy, z - 0.16, x + s * (r + 0.02) + 0.02, wy + 1.1, z + 0.16, { c: ESC_LAMP, ns: 1 });
  }
}
// 旗（柱・紅い布・足もとのかがり火）
function escFlag(x, y, z, ns) {
  escB('plain', x - 0.05, y, z - 0.05, x + 0.05, y + 4.6, z + 0.05, [34, 30, 38], 1);
  if (ns) escB('plain', x + 0.05, y + 2.5, z - 0.02, x + 1.1, y + 4.5, z + 0.02, [150, 16, 30]);
  else escB('plain', x - 0.02, y + 2.5, z + 0.05, x + 0.02, y + 4.5, z + 1.1, [150, 16, 30]);
  escB('plain', x - 0.22, y, z - 0.22, x + 0.22, y + 0.9, z + 0.22, [40, 34, 40]);
  box('lamp', x - 0.16, y + 0.9, z - 0.16, x + 0.16, y + 1.08, z + 0.16, { c: [255, 96, 40], ns: 1 });
}
// 眠っている機兵（閲兵場にならぶ）
function escMech(x, y, z, c) {
  const A = c || [40, 38, 50], D = [24, 22, 30], HP = escHsMat('plain'); ESC_HS.row.push([x, y + 0.25, z]);
  escB('plain', x - 0.75, y, z - 0.6, x + 0.75, y + 0.25, z + 0.6, [30, 24, 30], 1);
  solid(x - 0.6, y, z - 0.45, x + 0.6, y + 3.2, z + 0.45);
  for (const s of [-1, 1]) { escB(HP, x + s * 0.3 - 0.17, y + 0.25, z - 0.2, x + s * 0.3 + 0.17, y + 1.35, z + 0.2, D); escB(HP, x + s * 0.72 - 0.15, y + 0.9, z - 0.18, x + s * 0.72 + 0.15, y + 2.2, z + 0.18, A); }
  escB(HP, x - 0.52, y + 1.35, z - 0.3, x + 0.52, y + 2.35, z + 0.3, A);
  escB(HP, x - 0.8, y + 2.2, z - 0.34, x + 0.8, y + 2.5, z + 0.34, D);
  escB(HP, x - 0.24, y + 2.5, z - 0.24, x + 0.24, y + 2.95, z + 0.24, D);
  box(escHsMat('lamp'), x - 0.15, y + 2.68, z + 0.245, x + 0.15, y + 2.74, z + 0.255, { c: [120, 20, 16], ns: 1 });
}
// 紅く光る陣（地面の輪）
function escSigil(x, y, z, r, n) {
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, w = r * 3.1416 / n * 0.72; rbox('lamp', x + Math.cos(a) * r, z + Math.sin(a) * r, 0.06, w, y + 0.02, y + 0.05, a, { c: [200, 20, 30], skip: 2 }); }
}
ESC.build = function () {
  escRepaint(); escRecolor(); escDecoBuild(); escLaterBuild(); escRooms(); escBigBarrels();
  // --- 屋根のふち：狭間と、帝国の垂れ幕（高さの地図から、屋根の端をさがす）---
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let z = -78; z < 128; z++) for (let x = -6; x < 172; x++) {
    const cx = x + 0.5, cz = z + 0.5, h = hmapAt(cx, cz), gy = terrainY(cx, cz);
    if (h - gy < 6 || h > 30) continue;
    if (cx > 87 && cx < 143 && cz > 37 && cz < 95) continue;                       // 練兵場は丸い屋根なので、つけない
    for (let d = 0; d < 4; d++) {
      const hn = hmapAt(cx + D4[d][0], cz + D4[d][1]); if (h - hn < 2.5) continue;
      const ex = cx + D4[d][0] * 0.3, ez = cz + D4[d][1] * 0.3;
      if (((x + z) & 1) === 0) { if (d < 2) escB('conc', ex - 0.18, h, cz - 0.36, ex + 0.18, h + 0.75, cz + 0.36, ESC_ST2); else escB('conc', cx - 0.36, h, ez - 0.18, cx + 0.36, h + 0.75, ez + 0.18, ESC_ST2); }
      if (h - gy > 9 && hn - gy < 1.5 && ((d < 2 ? z : x) % 13 + 13) % 13 === 6) {     // 垂れ幕（地面まで落ちている壁にだけ）
        const bx = cx + D4[d][0] * 0.66, bz = cz + D4[d][1] * 0.66, y1 = h - 0.5, y0 = h - 7;
        if (d < 2) { escB('plain', bx - 0.03, y0, cz - 0.9, bx + 0.03, y1, cz + 0.9, ESC_RED); escB('plain', bx - 0.045, y0 + 3.8, cz - 0.42, bx + 0.045, y0 + 4.9, cz + 0.42, ESC_GOLD); escB('plain', bx - 0.05, y1, cz - 1.0, bx + 0.05, y1 + 0.1, cz + 1.0, ESC_ST2); }
        else { escB('plain', cx - 0.9, y0, bz - 0.03, cx + 0.9, y1, bz + 0.03, ESC_RED); escB('plain', cx - 0.42, y0 + 3.8, bz - 0.045, cx + 0.42, y0 + 4.9, bz + 0.045, ESC_GOLD); escB('plain', cx - 1.0, y1, bz - 0.05, cx + 1.0, y1 + 0.1, bz + 0.05, ESC_ST2); }
      }
    }
  }
  // --- 建物の角の塔 ---
  for (const [x0, z0, x1, z1] of [[4, -8, 88, 18.5], [88, 0, 142.5, 18.5], [88, -28, 145, -13], [104.5, 24.5, 144.5, 36.5], [87, 95, 119, 123], [94.5, -6.5, 111.9, 6]]) {
    for (const [x, z] of [[x0 + 1.6, z0 + 1.6], [x1 - 1.6, z0 + 1.6], [x1 - 1.6, z1 - 1.6], [x0 + 1.6, z1 - 1.6]]) {
      const h = hmapAt(x, z); if (h - terrainY(x, z) < 6 || h > 30) continue;
      escTower(x, z, 1.5, h - 0.3, h + 4.2, 4.5);
    }
  }
  // --- 天守：本城の屋根の上にそびえる塔。てっぺんに「帝王の眼」 ---
  { const x = 115.25, z = 9.25, h = Math.max(14.6, hmapAt(x, z));
    escB('conc', x - 5, h - 0.3, z - 5, x + 5, h + 16, z + 5, ESC_ST);
    for (let k = -2; k <= 2; k++) for (const s of [-1, 1]) { escB('conc', x + k * 2.1 - 0.45, h + 16, z + s * 5 - 0.3, x + k * 2.1 + 0.45, h + 17.2, z + s * 5 + 0.3, ESC_ST2); escB('conc', x + s * 5 - 0.3, h + 16, z + k * 2.1 - 0.45, x + s * 5 + 0.3, h + 17.2, z + k * 2.1 + 0.45, ESC_ST2); }
    escTower(x, z, 3.2, h + 16, h + 27, 9);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) escTower(x + sx * 4.4, z + sz * 4.4, 0.9, h + 10, h + 19.5, 3.4);
    for (const s of [-1, 1]) {                                                    // 帝王の眼（四方をにらむ、たてに長い瞳）
      box('lamp', x - 0.5, h + 20.5, z + s * 3.24, x + 0.5, h + 24.5, z + s * 3.26, { c: [255, 40, 30], ns: 1 }); box('lamp', x + s * 3.24, h + 20.5, z - 0.5, x + s * 3.26, h + 24.5, z + 0.5, { c: [255, 40, 30], ns: 1 });
      box('lamp', x - 1.5, h + 22.1, z + s * 3.23, x + 1.5, h + 22.9, z + s * 3.25, { c: [255, 120, 40], ns: 1 }); box('lamp', x + s * 3.23, h + 22.1, z - 1.5, x + s * 3.25, h + 22.9, z + 1.5, { c: [255, 120, 40], ns: 1 });
      for (let y = h + 3; y < h + 15; y += 3.4) { box('lamp', x - 0.14, y, z + s * 5.01, x + 0.14, y + 1.5, z + s * 5.03, { c: ESC_LAMP, ns: 1 }); box('lamp', x + s * 5.01, y, z - 0.14, x + s * 5.03, y + 1.5, z + 0.14, { c: ESC_LAMP, ns: 1 }); }
    }
  }
  // --- 正門：門楼（二つの塔と、渡した梁）---
  { const y = LOW, z = 119.4;
    for (const x of [67.6, 91.4]) escTower(x, z, 2.0, y, y + 11.5, 5.5, 1);
    escB('conc', 69.6, y + 6.2, z - 1.1, 89.4, y + 8.6, z + 1.1, ESC_ST);
    for (let x = 70.4; x < 89; x += 1.6) escB('conc', x - 0.36, y + 8.6, z - 1.1, x + 0.36, y + 9.4, z - 0.6, ESC_ST2);
    escB('plain', 76.5, y + 2.4, z - 1.16, 82.5, y + 6.2, z - 1.12, ESC_RED); escB('plain', 78.6, y + 3.6, z - 1.19, 80.4, y + 5.2, z - 1.15, ESC_GOLD);
    for (const x of [71.2, 87.8]) { box('lamp', x - 0.2, y + 4.4, z - 1.14, x + 0.2, y + 5.6, z - 1.12, { c: ESC_LAMP, ns: 1 }); }
    escSigil(79.5, y, 108.5, 5.2, 26); escSigil(79.5, y, 108.5, 3.4, 16);
  }
  escTalkBuild(); escDreadBuild();                 // 話せる人のまわりの物（x_escape_talk.js）・正門の落とし格子の枠と巻き上げ機（x_escape_dread.js）
  // --- 中庭：旗と、帝国の碑 ---
  for (let x = 114; x <= 144; x += 10) { escFlag(x, 0, -12.2, 1); escFlag(x, 0, 6.6, 1); }
  { const x = 129, z = -3;
    escB('conc', x - 1.6, 0, z - 1.6, x + 1.6, 0.7, z + 1.6, ESC_ST2, 1); escB('conc', x - 0.9, 0.7, z - 0.9, x + 0.9, 7.2, z + 0.9, ESC_ST, 1); escPyr(x, z, 0.9, 7.2, 9.4, ESC_ST2);
    for (const s of [-1, 1]) for (let y = 1.6; y < 6.8; y += 1.3) { box('lamp', x - 0.5, y, z + s * 0.91, x + 0.5, y + 0.09, z + s * 0.92, { c: [255, 40, 40], ns: 1 }); box('lamp', x + s * 0.91, y, z - 0.5, x + s * 0.92, y + 0.09, z + 0.5, { c: [255, 40, 40], ns: 1 }); }
    escSigil(x, 0, z, 4.2, 22);
  }
  // --- 閲兵場：旗・眠る機兵の列・柵・木箱・つるされた檻・まんなかの碑 ---
  { const y = LOW, R = mkRnd(4141);
    for (let z = 22; z <= 94; z += 12) { escFlag(6.2, y, z, 0); escFlag(78.6, y, z, 0); }
    for (const x of [72.5, 86.5]) for (const z of [102, 109]) escFlag(x, y, z, 0);
    for (let x = 14; x <= 74; x += 6) if (x !== 38 && x !== 44 && x !== 50) escMech(x, y, 25.2);   // x = 38・44・50 は、あとで動きだす三体の立ち場所（列は、ぜんぶで十一体）
    const pal = (x0, x1, z) => {                                                         // とがった杭の柵（見通しをさえぎる）
      solid(x0, y, z - 0.18, x1, y + 2.4, z + 0.18);
      for (let x = x0; x < x1 - 0.01; x += 0.5) { const h = 2.1 + R() * 0.45; escB('wood', x + 0.03, y, z - 0.15, x + 0.47, y + h, z + 0.15, [70, 50, 44]); escPyr(x + 0.25, z, 0.2, y + h, y + h + 0.4, [60, 42, 38]); }
      escB('plain', x0, y + 1.3, z - 0.19, x1, y + 1.42, z + 0.19, ESC_ST2);
    };
    pal(20, 38, 45); pal(46, 66, 45); pal(22, 40, 80); pal(48, 64, 80);
    const crate = (x, z) => { const s = 0.75 + R() * 0.15; escB('wood', x - s, y, z - s, x + s, y + s * 2, z + s, [84, 58, 46], 1); if (R() < 0.6) escB('wood', x + s * 0.2, y, z + s + 0.1, x + s * 0.2 + 1.2, y + 1.2, z + s + 1.3, [76, 52, 42], 1); if (R() < 0.5) escB('wood', x - s * 0.7, y + s * 2, z - s * 0.7, x + s * 0.5, y + s * 2 + 1.0, z + s * 0.5, [90, 62, 48]); };
    for (const [x, z] of [[24, 35], [36, 37], [54, 34], [63, 38], [28, 54], [58, 55], [26, 75], [44, 74], [60, 76], [34, 87], [54, 86]]) crate(x, z);
    const gibbet = (x, z) => {                                                           // つるされた檻
      escB('plain', x - 0.09, y, z - 0.09, x + 0.09, y + 5.2, z + 0.09, ESC_ST2, 1); escB('plain', x - 0.07, y + 5.0, z - 0.07, x + 1.7, y + 5.14, z + 0.07, ESC_ST2);
      escB('plain', x + 1.38, y + 3.9, z - 0.012, x + 1.42, y + 5.0, z + 0.012, [60, 56, 60]);
      for (const [dx, dz] of [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4], [0, -0.4], [0, 0.4], [-0.4, 0], [0.4, 0]]) escB('plain', x + 1.4 + dx - 0.02, y + 2.4, z + dz - 0.02, x + 1.4 + dx + 0.02, y + 3.9, z + dz + 0.02, [58, 54, 58]);
      escB('plain', x + 0.96, y + 2.36, z - 0.44, x + 1.84, y + 2.42, z + 0.44, [48, 44, 48]); escB('plain', x + 0.96, y + 3.88, z - 0.44, x + 1.84, y + 3.94, z + 0.44, [48, 44, 48]);
    };
    for (const [x, z] of [[10.5, 40], [10.5, 66], [75.5, 52], [75.5, 84], [33, 64], [52, 66]]) gibbet(x, z);
    { const x = 42, z = 60;                                                              // まんなかの碑
      escB('conc', x - 2.6, y, z - 2.6, x + 2.6, y + 0.5, z + 2.6, ESC_ST2, 1); escB('conc', x - 1.9, y + 0.5, z - 1.9, x + 1.9, y + 1.0, z + 1.9, ESC_ST, 1);
      escB('conc', x - 1.0, y + 1.0, z - 1.0, x + 1.0, y + 10.5, z + 1.0, ESC_ST, 1); escPyr(x, z, 1.0, y + 10.5, y + 13.5, ESC_ST2);
      for (const s of [-1, 1]) { box('lamp', x - 0.3, y + 8.2, z + s * 1.01, x + 0.3, y + 9.6, z + s * 1.02, { c: [255, 40, 30], ns: 1 }); box('lamp', x + s * 1.01, y + 8.2, z - 0.3, x + s * 1.02, y + 9.6, z + 0.3, { c: [255, 40, 30], ns: 1 }); }
      escSigil(x, y, z, 7.5, 34); escSigil(x, y, z, 5.6, 24);
    }
  }
};
// 毎コマ作り直す立体（見張り・鍵・結界の柵）。校舎と同じシェーダーで描く
const DYN_MAX = 65536;
const DYN = { f: new Float32Array(8 * DYN_MAX), c: new Uint8Array(4 * DYN_MAX), ix: new Uint32Array(36 * 2730), nv: 0, ni: 0, vao: null };
function dynBox(cx, cy, cz, hx, hy, hz, yaw, col, a) {
  if (DYN.nv + 24 > DYN_MAX || DYN.ni + 36 > DYN.ix.length) return;
  const c = Math.cos(yaw), s = Math.sin(yaw), R = [c, 0, s], U = [0, 1, 0], F = [s, 0, -c], f = DYN.f, cc = DYN.c;
  const face = (N, hn, A, ha, B, hb) => {
    const b0 = DYN.nv;
    for (const [sa, sb] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      let o = DYN.nv * 8;
      f[o] = cx + N[0] * hn + A[0] * ha * sa + B[0] * hb * sb; f[o + 1] = cy + N[1] * hn + A[1] * ha * sa + B[1] * hb * sb; f[o + 2] = cz + N[2] * hn + A[2] * ha * sa + B[2] * hb * sb;
      f[o + 3] = N[0]; f[o + 4] = N[1]; f[o + 5] = N[2]; f[o + 6] = 0.5; f[o + 7] = 0.5;
      o = DYN.nv * 4; cc[o] = col[0]; cc[o + 1] = col[1]; cc[o + 2] = col[2]; cc[o + 3] = a; DYN.nv++;
    }
    const i = DYN.ix, n = DYN.ni; i[n] = b0; i[n + 1] = b0 + 1; i[n + 2] = b0 + 2; i[n + 3] = b0; i[n + 4] = b0 + 2; i[n + 5] = b0 + 3; DYN.ni += 6;
  };
  const nR = [-c, 0, -s], nU = [0, -1, 0], nF = [-s, 0, c];
  face(R, hx, F, hz, U, hy); face(nR, hx, F, hz, U, hy); face(U, hy, R, hx, F, hz); face(nU, hy, R, hx, F, hz); face(F, hz, R, hx, U, hy); face(nF, hz, R, hx, U, hy);
}
// 体のまんなか (x, y, z)・向き yaw を基準に、右へ lx・上へ ly・前へ lz ずらした箱
const _hd = { x: 0, y: 0, z: 0, yaw: 0 };       // 頭など、体とちがう向きの部品を描くときの入れ物
function dynPart(g, lx, ly, lz, hx, hy, hz, col, a) {
  const c = Math.cos(g.yaw), s = Math.sin(g.yaw);
  dynBox(g.x + c * lx + s * lz, g.y + ly, g.z + s * lx - c * lz, hx, hy, hz, g.yaw, col, a);
}
ESC.draw = function (Pm, E, time, sty, G) {
  if (!ESC.ready) return;
  if (!DYN.vao) {
    DYN.vao = gl.createVertexArray(); gl.bindVertexArray(DYN.vao);
    DYN.bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, DYN.bf); gl.bufferData(gl.ARRAY_BUFFER, DYN.f.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
    DYN.bc = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, DYN.bc); gl.bufferData(gl.ARRAY_BUFFER, DYN.c.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 4, 0);
    DYN.bi = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, DYN.bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, DYN.ix.byteLength, gl.DYNAMIC_DRAW);
  }
  // ---- 1. 光らない部分（よろい・マント・槍）----
  DYN.nv = 0; DYN.ni = 0;
  const AR = [44, 40, 52], AR2 = [26, 24, 32], RED = [138, 18, 30], SK = [20, 18, 22], near = [], HS = escHsOn();      // HS = 兵士は、骨のあるモデル（esc_heishi.js）が描く。ここは、読めないときの箱の姿と、頭の上の目印
  for (const g of ESC.guards) {
    if ((g.from > ESC.phase && !g.hunter) || g.stash) continue;
    if (Math.hypot(g.x - P.x, g.z - P.z) > 110) continue;
    if (g.st === 'down' || g.st === 'carried') { if (!HS) escDrawDown(g, AR, AR2, RED, SK); continue; }
    near.push(g); if (HS) continue;
    const a = hmapAt(g.x, g.z) > g.y + 2 ? 0 : 255, sw = g.sp > 0 ? Math.sin(g.ph) * 0.2 : 0, bob = g.sp > 0 ? Math.abs(Math.cos(g.ph)) * 0.025 : 0;
    if (g.hunter) {                                                                                                                      // 機兵：見張りより大きい
      const K = [52, 50, 66], K2 = [26, 24, 34];
      dynPart(g, -0.2, 0.55 + bob, sw * 1.4, 0.13, 0.55, 0.15, K2, a); dynPart(g, 0.2, 0.55 + bob, -sw * 1.4, 0.13, 0.55, 0.15, K2, a);
      dynPart(g, 0, 1.55 + bob, 0, 0.38, 0.45, 0.24, K, a); dynPart(g, 0, 2.08 + bob, 0, 0.62, 0.12, 0.28, K2, a);
      dynPart(g, -0.56, 1.45 + bob, -sw, 0.11, 0.5, 0.12, K, a); dynPart(g, 0.56, 1.45 + bob, sw, 0.11, 0.5, 0.12, K, a);
      _hd.x = g.x; _hd.y = g.y; _hd.z = g.z; _hd.yaw = g.yaw + (g.hy || 0);              // 頭だけ、こちらへ回る（眠っているはずなのに）
      dynPart(_hd, 0, 2.38 + bob, 0, 0.17, 0.17, 0.17, K2, a);
      for (const lx of [-0.2, 0, 0.2]) dynPart(g, lx, 2.25 + bob, -0.3, 0.035, 0.38, 0.035, RED, a);
      continue;
    }
    dynPart(g, -0.12, 0.44 + bob, sw, 0.085, 0.44, 0.10, AR2, a); dynPart(g, 0.12, 0.44 + bob, -sw, 0.085, 0.44, 0.10, AR2, a);      // 脚
    dynPart(g, 0, 1.16 + bob, 0, 0.23, 0.31, 0.14, AR, a);                                                                               // 胴
    dynPart(g, 0, 1.10 + bob, 0.15, 0.15, 0.36, 0.012, RED, a);                                                                           // 前だれ（帝国の紅）
    dynPart(g, 0, 1.05 + bob, -0.17, 0.25, 0.50, 0.015, RED, a);                                                                          // マント
    dynPart(g, 0, 1.50 + bob, 0, 0.34, 0.065, 0.17, AR2, a);                                                                              // 肩
    dynPart(g, -0.31, 1.14 + bob, -sw * 0.6 + 0.04, 0.06, 0.30, 0.07, AR, a); dynPart(g, 0.31, 1.14 + bob, 0.10, 0.06, 0.30, 0.07, AR, a); // 腕
    dynPart(g, 0, 1.72 + bob, 0, 0.13, 0.15, 0.14, AR2, a);                                                                               // かぶと
    dynPart(g, 0, 1.92 + bob, -0.02, 0.018, 0.07, 0.15, RED, a);                                                                          // かぶとの飾り
    dynPart(g, 0.36, 1.15 + bob, 0.16, 0.016, 1.15, 0.016, SK, a);                                                                        // 槍
  }
  if (ESC.stone) { const t = ESC.stone.t, [x, y, z] = escTossAt(ESC.stone); dynBox(x, y, z, 0.034, 0.024, 0.029, t * 9, [120, 112, 110], 255); dynBox(x, y, z, 0.026, 0.030, 0.021, t * 9 + 0.6, [132, 124, 120], 255); }
  escDrawBody(time);
  escNpcDraw(time); escDreadDraw(time);          // 城の人たち・よろいの飾り・落とし格子と巻き上げ機
  const body = DYN.ni;
  // ---- 2. 光る部分（かぶとの目・灯り・槍の先、鍵、結界）----
  for (const g of near) {
    const ch = g.st === 'chase', su = g.st === 'sus' || g.st === 'search' || g.st === 'inv' || g.susp > 0.3, bob = g.sp > 0 ? Math.abs(Math.cos(g.ph)) * 0.025 : 0;
    if (g.hunter) {
      if (HS) { if (ch) escMark(g.x, g.y + 3.0, g.z, 1); continue; }
      const act = !escOff(g), c = !act ? [90, 16, 14] : ch ? [255, 30, 24] : [110, 255, 220];
      _hd.x = g.x; _hd.y = g.y; _hd.z = g.z; _hd.yaw = g.yaw + (g.hy || 0);
      dynPart(_hd, 0, 2.4 + bob, 0.175, 0.12, 0.03, 0.006, c, 255); if (act) dynPart(g, 0, 1.62 + bob, 0.245, 0.07, 0.07, 0.006, c, 255);
      if (ch) escMark(g.x, g.y + 3.0, g.z, 1);
      if (g.wind > 0) { dynPart(g, -0.56, 1.0 + bob, 0.1, 0.13, 0.13, 0.13, [255, 240, 200], 255); dynPart(g, 0.56, 1.0 + bob, 0.1, 0.13, 0.13, 0.13, [255, 240, 200], 255); }
      continue;
    }
    const eye = g.daze > 0 ? [110, 100, 110] : ch ? [255, 30, 24] : su ? [255, 200, 40] : [230, 60, 40], lan = ch ? [255, 60, 40] : su ? [255, 190, 70] : [255, 120, 50];
    if (!HS) {
      dynPart(g, 0, 1.74 + bob, 0.143, 0.10, 0.018, 0.006, eye, 255);
      dynPart(g, -0.33, 0.78 + bob, 0.16, 0.055, 0.075, 0.055, lan, 255);
      dynPart(g, 0.36, 2.36 + bob, 0.16, 0.022, 0.09, 0.022, eye, 255);
      if (g.wind > 0) dynPart(g, 0.36, 2.36 + bob, 0.16, 0.06, 0.16, 0.06, [255, 240, 200], 255);      // 槍をふりかぶる（光る）
    }
    { const mk = ch ? 1 : (g.st === 'sus' || g.st === 'search' || g.st === 'inv' || g.st === 'peek') ? 2 : 0; if (mk && Math.hypot(g.x - P.x, g.z - P.z) < 45) escMark(g.x, g.y + 2.6 + bob, g.z, mk); }
  }
  for (const e of ESC_EYES) {                                                     // 監視の眼：宙にうく眼と、地面の光の輪
    if (e.x === undefined || Math.hypot(e.x - P.x, e.z - P.z) > 130) continue;
    const k = e.k || 0, oy = e.y + 6.5 + Math.sin(time * 1.3 + e.ph) * 0.25, c = [255, Math.round(40 + 190 * k), Math.round(40 + 150 * k)], r = 3.1;
    dynBox(e.x, oy, e.z, 0.3, 0.3, 0.3, time * 0.8, c, 255); dynBox(e.x, oy, e.z, 0.44, 0.07, 0.44, -time * 0.5, [170, 24, 34], 255); dynBox(e.x, oy - 0.36, e.z, 0.12, 0.08, 0.12, time * 0.8, [255, 220, 200], 255);
    dynBox(e.x, e.y + 3.1, e.z, 0.02, 3.05, 0.02, 0, [200, 40, 44], 255);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832 + time * 0.3; dynBox(e.x + Math.cos(a) * r, e.y + 0.07, e.z + Math.sin(a) * r, 0.04, 0.015, 0.42, a + Math.PI, c, 255); }
  }
  for (const d of ESC_DOCS) {                                                     // 文書：青白く光る紙
    if (d.off || (ESC.docs & d.bit) || Math.hypot(d.px - P.x, d.pz - P.z) > 45) continue;
    dynBox(d.px, d.py + 1.0 + Math.sin(time * 1.4 + d.bit) * 0.05, d.pz, 0.11, 0.15, 0.006, time * 0.9, [150, 215, 255], 255);
  }
  escDrawGlow(time);
  escNpcGlow(time); escDreadGlow(time); escKjGlow();      // 話せるしるし・「何か」の目・機兵の列の目
  const o = ESC_OBJ[ESC.phase];
  if (o && ESC.phase < 3 && o.px !== undefined && !ESC.won) {                    // 鍵：台の上で、ゆっくり回る
    const t = CF.calm ? 0 : time, y = o.py + 1.10 + Math.sin(t * 1.6) * .045;
    const key = {x:o.px, y, z:o.pz, yaw:t * .85 + .6};
    const k = [223,156,59], rim = [162,84,21], gem = [[212,37,56],[57,186,171],[96,110,235]][ESC.phase];
    const part = (x,h,w,l,c=k,d=.019) => dynPart(key,x,h,0,w,l,d,c,255);
    // 印章の台、工房の歯、騎士団の王冠。鍵の周りに、ほどける前の封印の輪。
    for (let i=0;i<20;i++) {
      const a = i*Math.PI/10, r = .43+.018*Math.cos(3*a+2*t);
      dynBox(o.px+Math.sin(a)*r,o.py+.81+.04*Math.cos(3*a+t),o.pz-Math.cos(a)*r,
        i%5 ? .045 : .019, i%5 ? .005 : .032, .008, a, i%5 ? rim : k, 255);
    }
    part(0,.15,.09,.014); part(0,.015,.09,.014);
    for(const sign of [-1,1]) part(sign*.078,.082,.012,.065);
    part(0,.082,.032,.032,gem,.032);
    if (!ESC.phase) {
      part(0,-.062,.036,.07,rim,.036); part(0,-.135,.105,.02,k,.085);
      part(0,-.16,.086,.014,gem,.070);
    } else {
      part(0,-.105,.017,.12); part(0,-.038,.04,.014,rim);
      part(.04,-.2,.047,.017); part(.029,-.143,.034,.012);
      if (ESC.phase===2) for(const dir of [-1,0,1]) part(dir*.074,.177,.016,dir ? .04 : .06);
      else for(const dir of [-1,1]) part(dir*.101,.08,.019,.019,rim);
    }
  }
  if (ESC.phase < 3) {                                                           // 正門の結界（紅い光の柵）
    const z = ESC_BOUND.gateZ + 0.6;
    for (let x = 62; x <= 98; x += 0.9) dynBox(x, -2.6 + Math.sin(time * 2 + x) * 0.05, z, 0.02, 1.6, 0.02, 0, [255, 30, 50], 255);
    for (const y of [-3.6, -2.6, -1.6]) dynBox(80, y, z, 18, 0.015, 0.015, 0, [255, 40, 60], 255);
  }
  if (!DYN.ni) return;
  gl.bindVertexArray(DYN.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, DYN.bf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, DYN.f.subarray(0, DYN.nv * 8));
  gl.bindBuffer(gl.ARRAY_BUFFER, DYN.bc); gl.bufferSubData(gl.ARRAY_BUFFER, 0, DYN.c.subarray(0, DYN.nv * 4));
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, DYN.bi); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, DYN.ix.subarray(0, DYN.ni));
  gl.bindTexture(gl.TEXTURE_2D, MAT.plain.tex);
  gl.disable(gl.CULL_FACE);
  gl.uniform4f(Pm.u.uSway, time, 0, 0, 0); gl.uniform4f(Pm.u.uSty, sty, 0, E.mist, G);
  if (body) { gl.uniform4f(Pm.u.uMat, 0.25, 0.5, 0, 0); gl.uniform4f(Pm.u.uEnv, E.fogD, E.wet, time, E.lamp); gl.drawElements(gl.TRIANGLES, body, gl.UNSIGNED_INT, 0); }
  if (DYN.ni > body) { gl.uniform4f(Pm.u.uMat, 0, 0, 0, 1); gl.uniform4f(Pm.u.uEnv, E.fogD, E.wet, time, 3.2); gl.drawElements(gl.TRIANGLES, DYN.ni - body, gl.UNSIGNED_INT, body * 4); }
  gl.enable(gl.CULL_FACE);
};

// ---------- 画面の部品 ----------
ESC.menu = function () {
  const b = $('btnStart'); if (!b || b.disabled) return;
  b.textContent = ST.started ? '脱出をつづける' : ESC.won ? 'もう一度、はじめから脱出する' : ESC.phase ? 'つづきから（鍵 ' + ESC.phase + ' / 3）' : '脱出をはじめる';
  $('btnEasy').textContent = ST.started ? '酔いにくい設定でつづける' : '酔いにくい設定ではじめる';
  $('btnReset').textContent = 'はじめからやり直す';
};
ESC.init = function () {
  ESC.embedded = (() => { try { return window.parent && window.parent !== window; } catch (e) { return true; } })();
  escSndInit();                                    // 本体（REBELL）の消音を引きつぐ（esc_sound.js。2026-12-22）
  ESC.load(); ESC.env();
  RD.style = 1; ST.wi = 0;
  document.body.classList.add('esc');
  // 上の表示：スタンプの数のかわりに、鍵の数
  const st = $('stamp'), ob = document.createElement('span'); ob.id = 'escObj'; st.insertBefore(ob, st.firstChild);
  const hud = $('hud');
  const cv = document.createElement('canvas'); cv.id = 'escCv'; hud.insertBefore(cv, hud.firstChild);
  const goal = document.createElement('div'); goal.id = 'escGoal'; hud.appendChild(goal);
  for (const id of ['escPhase', 'escInv', 'escAct']) { const e = document.createElement('div'); e.id = id; hud.appendChild(e); }
  const ov = document.createElement('div'); ov.id = 'escOver'; document.body.appendChild(ov);
  $('keys').innerHTML = '<kbd>WASD</kbd> 移動　<kbd>Shift</kbd> 走る　<kbd>C</kbd> しゃがむ　<kbd>E</kbd> 調べる　<kbd>M</kbd> 地図　<kbd>Esc</kbd> 操作と記録　<kbd>H</kbd> 非表示';
  $('loading').textContent = '';
  // 表紙と本は出さない（もとの本の文は、画面に出ないが、題や前置きが残らないように空にしておく）
  const q = s => document.querySelector(s);
  q('.cover .cfi').innerHTML = '';
  q('.cb .mn h1').innerHTML = '';
  q('.cb .mn .tag').textContent = '';
  q('.cb .mn .story').innerHTML = '';
  q('.cb .mn .desc').innerHTML = '';
  for (const id of ['btnMission', 'btnMap', 'who', 'kmBook', 'best']) $(id).style.display = 'none';
  for (const b of document.querySelectorAll('[data-sty],[data-wi]')) { const p = b.parentNode; if (p && p.classList.contains('opts')) { for (const c of [...p.children]) if (c.dataset.sty !== undefined || c.dataset.wi !== undefined || /画風|天気/.test(c.textContent)) c.style.display = 'none'; } }
  const k2 = q('.keys2'); if (k2) k2.textContent = 'そのほか：Esc 一時停止／Shift 走る（足音がする）／C しゃがむ／E 眠らせる・隠れる・引きずる／R 短刀（受け流す）／F 石／G 煙玉／V 闇の外套／Space ジャンプ／N 音・Q 画質';
  const kt = q('table.k'); if (kt) kt.innerHTML = '<tr><td>W A S D</td><td>移動（Shift で走る。走ると足音で気づかれる）</td></tr><tr><td>マウス ／ 矢印キー</td><td>視点を動かす（画面をクリックして操作）</td></tr><tr><td>C</td><td>しゃがむ（見つかりにくく、足音もしない。降りかけの落とし格子も、しゃがめばくぐれる）</td></tr><tr><td>E</td><td>城の人：話す／手紙・鏡など：調べる／見張りの背後で：短刀の柄で眠らせる／眠った見張り：引きずる・戸棚に隠す／戸棚・大だる：隠れる／垂れ幕・床の格子：隠し通路をくぐる／巻き上げ機：押しつづけて回す</td></tr><tr><td>R ／ クリック</td><td>お守りの短刀（マウスで見まわしているときは、クリックでも）。見張りの背後で：柄で打って眠らせる／槍（機兵の腕）を振りかぶられた瞬間に：受け流す（打たれず、見張りはよろめく）。刃で切りかかることはしない</td></tr><tr><td>灯りが消えたら</td><td>廊下を何かが通る。近くに来たら、動かない（戸棚の中なら、なおいい）</td></tr><tr><td>F ／ G ／ V</td><td>石を投げる（音で気をそらす）／煙玉（煙の中は見えない）／闇の外套（20 秒、見つかりにくい）</td></tr><tr><td>M</td><td>城の地図（見張りは赤い点、ドローンはひし形と光の輪）</td></tr>';
  if (kt) kt.insertAdjacentHTML('afterbegin', '<tr><td>三つの封印</td><td>金色の光の前で調べる。矢印で選び、Enter で決定。H でヒント、R でやり直し、Esc で離れる。封印を解く間、城の時間は止まる。</td></tr><tr><td>地図と記録</td><td>M で地図を開き、T で道筋の表示を切り替える。鍵を手に入れるとその場所から再開できる。H で画面下の操作案内を切り替える。</td></tr>');
  const notes = document.querySelectorAll('.pgR .mn p.note'); if (notes.length) notes[notes.length - 1].innerHTML = '※ 城の建物は「玉龍 校内探索」の校舎をもとにしています。<br>※ 音楽と音は、その場で合成しています。';
  $('btnReset').onclick = () => { ESC.reset(); location.reload(); };
  if (ESC.embedded) {
    const b = document.createElement('button'); b.className = 'sm'; b.textContent = 'REBELL へもどる'; b.onclick = () => { try { parent.postMessage({ type: 'rebell-escape', event: 'quit' }, '*'); } catch (e) { /* 何もしない */ } };
    $('btnReset').parentNode.appendChild(b);
  }
  // 地図：ワープと記録の欄は使わない
  for (const id of ['warps', 'stamps', 'word', 'komas', 'kword', 'kmH', 'stH']) { const e = $(id); if (e) e.style.display = 'none'; }
  const ms = $('mapside'); if (ms) { for (const h of ms.querySelectorAll('h3')) if (/ワープ/.test(h.textContent)) h.style.display = 'none'; const p = ms.querySelector('p'); if (p) p.textContent = 'ホイールで拡大・ドラッグで移動。階を切りかえて、道すじを確かめられます'; }
  addEventListener('keydown', e => { if (e.code === 'Enter' && ESC.won && $('escEnd')) ESC.finish(); });
  // 読みこみの画面（表紙の本のかわり）と、一時停止の画面
  BK.state = 'open';                                  // 本は出さない（とじた本をひらく音も鳴らさない）
  const it = document.createElement('div'); it.id = 'escIntro';
  it.innerHTML = '<u><i id="escIntroP"></i></u>';      // 題も文も出さない。細い線が伸びるだけ
  document.body.appendChild(it);
  $('area').addEventListener('animationend', e => { if (!e.pseudoElement) $('area').classList.remove('on'); });      // 大きな題字は、出終わったら印を消す（画面を出し入れしても、出なおさない）
  HIME.load();                                     // 主人公の 3D モデルを読みはじめる（esc_hime.js。2026-12-31）
  escTalkInit(); escDreadUi();                     // 会話の枠（x_escape_talk.js）・寒気の字幕（x_escape_dread.js）
  escTouchInit();                                  // 指とゲームパッドの操作（esc_touch.js。2026-12-07）
  escKjInit();                                     // 「あの人」のモデルを、少しずつ読みはじめる（esc_kinji.js。2026-12-22）
  // マウスをつかんで見まわしているときの左クリック＝お守りの短刀（つかむためのクリック・会話を進めるクリックでは振らない。window で先に受ける）
  addEventListener('mousedown', e => { if (e.button === 0 && document.pointerLockElement && !ESC.talk && !ST.menu && !ST.map) escBlade(); }, true);
  const ck2 = document.createElement('div'); ck2.id = 'escClick'; ck2.textContent = '画面をクリックすると、マウスで見まわせます（Esc で一時停止）'; hud.appendChild(ck2);
  for (const ev of ['mousedown', 'touchstart']) $('gl').addEventListener(ev, () => { if (ST.started) { ESC.looked = true; ck2.classList.remove('on'); } }, { passive: true });
  const pz = document.createElement('div'); pz.id = 'escPause';
  pz.innerHTML = '<div class="pp"><h1>一時停止<time id="escTime"></time></h1><p id="escNext"></p><p id="escPS"></p>' +
    '<div class="btns"><button id="escGo" class="main">つづける（Enter）</button><button id="escEasy">酔いにくい設定にする</button></div><details id="escPages"></details><details id="escOptD"><summary>操作と設定</summary><div id="escOpt"></div></details>' +
    '<div class="btns" id="escPB"><button id="escRst" class="sm">はじめからやり直す</button></div></div>';
  document.body.appendChild(pz);
  { const opt = $('escOpt'), t = q('table.k'); if (t) opt.appendChild(t); for (const o of [...document.querySelectorAll('.pgR .mn .opts')]) opt.appendChild(o); }
  $('escGo').onclick = () => ESC.resume();
  $('escEasy').onclick = () => { CF.sp = 0; CF.calm = 1; applyEnv(); toast('酔いにくい設定にしました', '歩く速さ：ゆっくり、画面の動き：ひかえめ'); };
  $('escRst').onclick = () => { if (confirm('鍵も文書も、はじめからやり直しますか？')) { ESC.reset(); location.reload(); } };
  // REBELL の中で開いたとき: 「マップへもどる」（もとの「REBELL へもどる」。マップへ直接）と「タイトルに戻る」（2026-12-12 の要望: ポーズからタイトルへ。本編のポーズのメニューと同じ項目）。
  //   どちらも、進み具合はこのページが覚えている（鍵を手に入れた所から続く）
  if (ESC.embedded) {
    for (const [label, ev] of [['マップへもどる', 'quit'], ['タイトルに戻る', 'title']]) {
      const b = document.createElement('button'); b.className = 'sm'; b.textContent = label; b.onclick = () => { try { parent.postMessage({ type: 'rebell-escape', event: ev }, '*'); } catch (e) { /* 何もしない */ } }; $('escPB').appendChild(b);
    }
  }
  ESC.objText();
  window.ESC = ESC; window.ESCD = { NV, nvNear, nvPath, escLos, OBJ: ESC_OBJ, START: ESC_START, DYN, escGuardTick, escResetGuard, CF_SP, EYES: ESC_EYES, DOCS: ESC_DOCS, escThrow, CABS: ESC_CABS, PASS: ESC_PASS, escAct, escActFind, escTakedown, escHide, escPassUse, escCloud, escBombThrow, escCloak, escAlarm, escDroneAlarm, escSolidAt,
    BL: ESC_BL, escBlade, escParry, escParryTarget, escTakeTarget, HIME, CAM, HimeGL, HimePose, HimeRig, GT: ESC_GT, WR: ESC_WR };
};
