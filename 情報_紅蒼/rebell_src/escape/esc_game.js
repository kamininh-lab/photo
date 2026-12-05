// ===== x_escape.js =====

// ============================================================
//  x_escape.js : REBELL 外伝「このみ姫の脱出」
//  校内探索の校舎を、玉龍帝国の城として使うステルスゲーム。
//  ・見張り（帝国兵）が巡回する。視界に入ると気づかれ、気づかれきると追ってくる。振り切って隠れると、もとの巡回に戻る
//  ・三つの鍵（執務室・機兵の工房・練兵場）を集めると、正門の結界が解ける
//  tools/make_escape.py が、校内探索.html にこのファイルを差しこんで hime_escape.html を作る
// ============================================================
const ESC = {
  on: true, speaker: 'このみ姫', phase: 0, docs: 0, docN: 0, busy: false, crouch: false, alert: 0, ready: false, won: false,
  guards: [], t: 0, noiseT: 0, caughtN: 0, sayQ: [], beatT: 0, embedded: false,
};
const ESC_SAVE = 'rebell_hime_escape_v1';
// 城としての呼び名（表札・地図・現在地の表示に使う。当たり判定や部屋の区別には、もとの名前をそのまま使う）
const ESC_NAMES = {
  '本館': '本城', '1号館': '兵舎', '2号館': '研究棟', '3号館': '武器庫棟', '交龍館': '謁見の館', '第1体育館': '練兵場', '第2体育館': '水牢',
  '芸術棟': '宝物庫', '弓道場': '射場', '部室棟': '倉庫', '部室': '倉庫', '渡り廊下': '空中回廊', '2F渡り廊下': '空中回廊', '屋外': '城内',
  '図書準備室': '幽閉の間', '図書室': '禁書庫', '第2図書室': '記録庫', '校長室': '皇帝の執務室', '職員室': '騎士の詰所', '事務室': '徴税の間',
  '応接室': '謁見の控え', '会議室': '軍議の間', '放送室': '伝令室', '保健室': '療養室', '印刷室': '布告の刷り場', '心の教室': '懺悔室', '主事室': '番兵の部屋',
  '玄関': '城の玄関', '昇降口': '通用口', '物理地学実験室': '機兵の工房', '物理・地学準備室': '工房の倉', '物理・地学講義室': '機兵の講堂',
  '化学実験室': '錬成室', '化学準備室': '薬品庫', '生物実験室': '標本室', '生物準備室': '標本庫', '生物講義室': '標本の講堂', '理科準備室': '器具庫', '中学理科室': '見習いの錬成室',
  '視聴覚室': '監視の間', '視聴覚準備室': '監視の控え', '中学会議室': '小軍議の間', '生徒支援室': '尋問室', 'アリーナ': '練兵場', '多目的ホール': '地下の広間',
  '体育教官室': '教練長の部屋', '体育館昇降口（2階テラス）': '練兵場のテラス', 'トレーニング室': '鍛錬の間', '剣道場': '剣の間', '柔道場': '組み手の間',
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
  { name: '皇帝の執務室', where: '本城 1階', x: 120, y: 0.15, z: 15, item: '帝国の印章' },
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
function nvPath(a, b, cap) {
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
    const rel = (j, c) => { if (j < 0) return; const ng = gi + c; const og = g.get(j); if (og === undefined || ng < og - 1e-6) { g.set(j, ng); from.set(j, i); push(ng + hh(j), j); } };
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
  // 鍵を二つ取ると、姫がいないことに気づかれて、見張りが増える（from = その数の鍵を取ってから出てくる）
  { const c = cor('本館', 1); if (c) add({ pts: [c[1], c[0]], wait: 1.2, t0: 0.4, from: 2 }); }
  add({ pts: [[92, 0.45, 88], [92, 0.45, 44]], wait: 1.5, from: 2 });
  add({ pts: [[20, -4.2, 34], [66, -4.2, 88]], wait: 1.5, from: 2 });
  add({ pts: [[66, -4.2, 34], [20, -4.2, 88]], wait: 1.5, t0: 0.5, from: 2 });
  add({ pts: [[84, -4.2, 105], [58, -4.2, 105]], wait: 2.0, t0: 0.3, from: 2 });
  add({ pts: [[120, 0, -11], [138, 0, 5]], wait: 1.5, from: 2 });
  // 鍵が三つそろうと、閲兵場の機兵が一体、動きだす。どこにいても、ゆっくり追ってくる
  add({ pts: [[44, -4.2, 25.2]], post: 1, look: [180, 0], from: 3, hunter: 1 });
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
    const g = { d, idx, legs, post: !!d.post || idx.length < 2, home: idx[0], from: d.from || 0, hunter: !!d.hunter };
    escResetGuard(g); ESC.guards.push(g);
  }
}
function escResetGuard(g) {
  const i = g.home;
  g.x = NV.x[i]; g.y = NV.y[i]; g.z = NV.z[i]; g.st = 'patrol'; g.susp = 0; g.lost = 0; g.seen = false; g.t = (g.d.t0 || 0) * 3; g.ph = 0; g.sp = 0;
  g.leg = 0; g.dir = 1; g.path = g.post ? null : g.legs[0]; g.pi = 0; g.wait = g.t; g.repT = 0; g.stuck = 0; g.last = -1; g.sx = g.x; g.sz = g.z;
  g.yaw = g.post ? (g.d.look ? g.d.look[0] * Math.PI / 180 : 0) : 0;
  if (g.path && g.path.length > 1) g.yaw = Math.atan2(NV.x[g.path[1]] - g.x, -(NV.z[g.path[1]] - g.z));
}
const angD = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const _gp = { x: 0, y: 0, z: 0 }, _go = { floor: 0, ceil: 0 };
// 道（g.path）にそって進む。着いたら true
function escMove(g, sp, dt, turn) {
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
  g.st = 'patrol'; g.susp = Math.min(g.susp, 0.2);
  if (g.hunter) { g.st = 'hunt'; g.repT = 0; return; }
  if (g.post) { if (!escGoto(g, g.home, 120000)) { g.x = NV.x[g.home]; g.y = NV.y[g.home]; g.z = NV.z[g.home]; } g.back = 1; return; }
  const n = g.idx.length, tgt = g.idx[g.d.loop ? (g.leg + 1) % n : g.dir > 0 ? g.leg + 1 : g.leg];
  if (!escGoto(g, tgt, 120000)) escResetGuard(g);
  g.back = 1;
}
function escGuardTick(g, dt, PS) {
  const dx = P.x - g.x, dz = P.z - g.z, dy = P.y - g.y, dist = Math.hypot(dx, dz), chase = g.st === 'chase';
  // --- 見えているか ---
  let seen = false;
  const R = (chase || g.st === 'search' ? 24 : 15) * (ESC.crouch ? 0.6 : 1) * (PS.dark ? 0.85 : 1);
  if (!ESC.busy && dist < R && Math.abs(dy) < 4.5) {
    const da = Math.abs(angD(Math.atan2(dx, -dz), g.yaw)), half = chase ? 1.0 : 0.72;
    if (da < half || (dist < 1.5 && !ESC.crouch) || dist < 0.9) seen = escLos(g.x, g.y + 1.62, g.z, P.x, P.y + ESC.eyeH() * 0.82, P.z);
  }
  g.seen = seen;
  if (seen) {
    const fill = (0.45 + 1.9 * clamp((dist - 3) / Math.max(1, R - 3), 0, 1)) * (ESC.crouch ? 1.25 : 1);
    g.susp = Math.min(1, g.susp + dt / fill); g.last = PS.node; g.lx = P.x; g.lz = P.z; g.lost = 0;
  } else { g.susp = Math.max(0, g.susp - dt * (chase ? 0 : 0.32)); g.lost += dt; }
  // --- 状態 ---
  if (g.hunter) {                              // 追ってくる機兵：姫のいる場所へ、ゆっくり歩きつづける
    if (g.st === 'patrol' || g.st === 'sus' || g.st === 'inv') { g.st = 'hunt'; g.repT = 0; }
    if (g.st === 'hunt') {
      if (g.susp >= 1) return escAlarm(g);
      if (dist < 1.15 && Math.abs(dy) < 1.3 && seen && !ESC.busy) return escCaught(g);
      g.repT -= dt;
      if (g.repT <= 0) { g.repT = 2.4; if (PS.node >= 0) escGoto(g, PS.node, 90000); }
      escMove(g, PS.walk * 0.82, dt, 4);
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
    if (dist < 1.05 && Math.abs(dy) < 1.3 && !ESC.busy) return escCaught(g);
    if (!seen && g.lost < 1.3) g.last = PS.node;                 // 見失ってすぐは、行った向きの見当がつく
    g.repT -= dt;
    if (g.repT <= 0) { g.repT = 0.35; if (g.last >= 0) escGoto(g, g.last, 25000); }
    const arrived = escMove(g, PS.run * (g.hunter ? 0.8 : 0.93), dt, 9);      // 機兵は重いので、追うときも見張りよりおそい
    if (seen && dist < 3) { g.yaw += clamp(angD(Math.atan2(dx, -dz), g.yaw), -9 * dt, 9 * dt); }
    if (arrived && !seen && g.lost > 0.8) { g.st = 'search'; g.t = 0; g.sy = g.yaw; }
    if (g.lost > 14) escResume(g);
  } else if (g.st === 'search') {              // 見失った場所で、あたりを見まわす
    g.t += dt; g.sp = 0; g.yaw = g.sy + Math.sin(g.t * 1.5) * 1.5;
    if (seen && g.susp > 0.5) { g.susp = 1; g.st = 'chase'; g.repT = 0; return; }
    if (g.t > (g.inv ? 4 : 6.5)) { g.inv = 0; escResume(g); }
  } else if (g.st === 'inv') {                 // 物音や、仲間の声のした場所を見に行く
    if (g.susp >= 1) return escAlarm(g);
    if (escMove(g, 2.3, dt, 5)) { g.st = 'search'; g.t = 0; g.sy = g.yaw; g.inv = 1; }
    g.t += dt; if (g.t > 25) escResume(g);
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
  g.st = 'chase'; g.susp = 1; g.repT = 0; g.lost = 0;
  escSfx('alarm');
  if (!ESC.alertSaid || ESC.t - ESC.alertSaid > 20) { ESC.alertSaid = ESC.t; toast('見つかった！', '走って、視界の外へ。見失わせれば、見張りは持ち場へ戻ります'); }
  for (const o of ESC.guards) {                // 声の届く仲間は、様子を見に来る
    if (o === g || o.from > ESC.phase || o.hunter || (o.st !== 'patrol' && o.st !== 'sus')) continue;
    if (Math.hypot(o.x - g.x, o.z - g.z) < 22 && Math.abs(o.y - g.y) < 4.5 && g.last >= 0 && escGoto(o, g.last, 30000)) { o.st = 'inv'; o.t = 0; o.wait = 0; }
  }
}
function escNoise() {                         // 走る足音を聞きつける
  const node = nvNear(P.x, P.y, P.z, 2);
  if (node < 0) return;
  for (const g of ESC.guards) {
    if (g.st !== 'patrol' || g.from > ESC.phase || g.hunter) continue;
    if (Math.hypot(g.x - P.x, g.z - P.z) < 8.5 && Math.abs(g.y - P.y) < 2 && escGoto(g, node, 12000)) { g.st = 'inv'; g.t = 0; g.wait = 0; g.susp = Math.max(g.susp, 0.25); g.lx = P.x; g.lz = P.z; }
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
    const r = ESC.crouch ? 2.3 : 3.1;
    const inn = out && !ESC.busy && Math.abs(P.y - e.y) < 1.6 && Math.hypot(P.x - e.x, P.z - e.z) < r && escLos(e.x, e.y + 6.5, e.z, P.x, P.y + 1.0, P.z);
    e.k = clamp((e.k || 0) + (inn ? dt / 0.75 : -dt / 1.5), 0, 1);
    if (e.k >= 1 && e.cd <= 0) {
      e.cd = 8; e.k = 0.5; escSfx('eye'); toast('監視の眼に、照らされた', '近くの見張りが、様子を見に来る。光の輪の外へ');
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
function escThrow() {
  if (ESC.busy || !ESC.ready || !ST.started || (ESC.stoneT || 0) > 0 || ESC.stone) return;
  const ey = P.y + ESC.eyeH(), sx = Math.sin(P.yaw), sz = -Math.cos(P.yaw);
  let t = 1;
  for (let k = 1.5; k <= 13; k += 0.5) { if (!escLos(P.x, ey, P.z, P.x + sx * k, ey - 0.25, P.z + sz * k)) break; t = k; }
  t = Math.max(1, t - 0.4);
  const x = P.x + sx * t, z = P.z + sz * t;
  let node = nvNear(x, P.y, z, 2.5), y = P.y;
  if (node < 0) for (const dy of [-0.5, -1, -1.5, -2, -3, -4.4]) { node = nvNear(x, P.y + dy, z, 2); if (node >= 0) break; }
  if (node >= 0) y = NV.y[node]; else node = nvNear(P.x, P.y, P.z, 2.5);
  ESC.stone = { x0: P.x + sx * 0.4, y0: ey - 0.2, z0: P.z + sz * 0.4, x1: x, y1: y + 0.05, z1: z, t: 0, node };
  ESC.stoneT = 2.5; escSfx('throw');
}
function escStoneTick(dt) {
  ESC.stoneT = Math.max(0, (ESC.stoneT || 0) - dt);
  const s = ESC.stone; if (!s) return;
  s.t += dt / 0.6;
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
    if (n === ESC.docN) ESC.say('このみ姫', '……これが、帝国のしようとしていること。外へ、伝えなくちゃ。', '文書を、すべて読んだ');
  }
}

// ---------- 進行 ----------
ESC.eyeH = function () { return ESC.crouchK === undefined ? 1.6 : 1.6 - 0.62 * ESC.crouchK; };
ESC.speed = function (run, S) { return ESC.busy ? 0 : ESC.crouch ? 1.45 : run ? S[1] : S[0]; };
ESC.say = function (who, text, foot) { ESC.sayQ.push([who, text, foot || '']); if (!ESC.sayT) ESC._sayNext(); };
ESC._sayNext = function () {
  const s = ESC.sayQ.shift();
  if (!s) { ESC.sayT = 0; return; }
  ESC.speaker = s[0]; memoNext = ''; speak(s[1], s[2]);
  ESC.sayT = setTimeout(ESC._sayNext, 5200 + s[1].length * 95);
};
ESC.save = function () { try { localStorage.setItem(ESC_SAVE, JSON.stringify({ p: ESC.phase, n: ESC.caughtN, t: Math.round(ST.t), won: ESC.won ? 1 : 0, d: ESC.docs })); } catch (e) { /* 保存できなくても遊べる */ } };
ESC.load = function () { try { const d = JSON.parse(localStorage.getItem(ESC_SAVE) || '{}'); ESC.phase = d.p >= 0 && d.p <= 3 ? d.p : 0; ESC.caughtN = d.n || 0; ESC.savedT = d.t || 0; ESC.won = !!d.won; ESC.docs = d.d | 0; } catch (e) { ESC.phase = 0; ESC.docs = 0; } };
// いまの中継地点（鍵を取った場所。まだなら幽閉の間）
ESC.cp = function () { if (ESC.phase <= 0) return ESC_START; const o = ESC_OBJ[ESC.phase - 1]; return { x: o.px, y: o.py, z: o.pz, yaw: P.yaw }; };
ESC.begin = function () {
  const c = ESC.cp(); tp(c.x, c.y, c.z, c.yaw === undefined ? 0 : c.yaw); ST.t = ESC.savedT || 0;
  for (const g of ESC.guards) escResetGuard(g);
  ESC.orbs(); ESC.objText();
  if (ESC.phase === 0) {
    setTimeout(() => {
      ESC.say('置き手紙', '扉の鍵は、開けておいた。門の結界を解くには、三つの鍵がいる。執務室、機兵の工房、練兵場。月が沈む前に。', '――署名は、ない');
      ESC.say('このみ姫', '……だれが、これを。ううん、考えるのはあと。ここを、出なくちゃ。', '見張りの視界に入らないように。C でしゃがむと、気づかれにくい。F で石を投げると、見張りの気をそらせる');
    }, 900);
  } else toast('つづきから', '鍵 ' + ESC.phase + ' / 3　' + ESC.objLine());
};
ESC.respawn = function () {
  const c = ESC.cp(); tp(c.x, c.y, c.z, c.yaw === undefined ? 0 : c.yaw); ST.room = undefined; ESC.crouch = false;
  for (const g of ESC.guards) escResetGuard(g);
};
function escCaught(g) {
  ESC.busy = true; ESC.caughtN++; ESC.save(); escSfx('caught');
  P.vx = P.vz = 0;
  const o = $('escOver'); o.className = 'on caught'; o.innerHTML = '<b>つかまった……</b><span>' + (ESC.phase ? '鍵を手に入れた場所から、やり直します' : '幽閉の間から、やり直します') + '</span>';
  setTimeout(() => { ESC.respawn(); o.className = ''; ESC.busy = false; }, 2300);
}
ESC.objLine = function () { const o = ESC_OBJ[ESC.phase]; return ESC.phase < 3 ? '「' + o.name + '」（' + o.where + '）で、' + o.item + 'を手に入れる' : '結界は解けた。正門から、城の外へ'; };
ESC.objText = function () {
  const e = $('escObj'); if (!e) return;
  e.innerHTML = '<i>鍵</i> <b>' + ESC.phase + '</b> / 3' + (ESC.docN ? '　<i>文書</i> ' + escDocCount() + ' / ' + ESC.docN : '');
};
ESC.orbs = function () {
  if (!NV.done || ESC.won) { setOrbs(new Float32Array(0)); return; }
  const o = ESC_OBJ[ESC.phase];
  setOrbs(ESC.phase < 3 ? new Float32Array([o.px, o.py + 1.25, o.pz, 0.3]) : new Float32Array([79.5, -2.9, 117.5, 0.1, 76, -2.9, 117.5, 0.5, 83, -2.9, 117.5, 0.8]));
};
function escPick() {
  const o = ESC_OBJ[ESC.phase];
  ESC.phase++; ESC.save(); ESC.orbs(); ESC.objText(); escSfx(ESC.phase === 3 ? 'gate' : 'key');
  toast(o.item + ' を手に入れた', '鍵 ' + ESC.phase + ' / 3　ここから先は、つかまっても、この場所からやり直せます');
  if (ESC.phase === 1) ESC.say('このみ姫', '帝国の印章……。これが、ひとつめ。', '次は、研究棟の 4 階「機兵の工房」へ');
  else if (ESC.phase === 2) {
    ESC.say('このみ姫', '工房の鍵。……こんなものを、ここで作っていたなんて。', '次は、練兵場の 2 階へ。本城 2 階の西から、空中回廊で渡れる');
    setTimeout(() => { escSfx('bell'); toast('城じゅうに、鐘が鳴りひびく', '姫がいないことに、気づかれた。見張りが増える'); ESC.say('このみ姫', '鐘……！　気づかれたのね。急がなくちゃ。', '見張りが増えた。小地図の赤い点に気をつけて'); }, 5200);
  } else {
    ESC.say('このみ姫', '騎士団の鍵。……三つ、そろった。門の結界が、ほどけていく。', '閲兵場をぬけて、南の正門へ');
    setTimeout(() => { escSfx('wake'); toast('閲兵場の機兵が、一体、動きだした', '機兵は、どこにいても追ってくる。足を止めないで'); ESC.say('このみ姫', '……なに、この足音。地面が、ゆれてる。', '機兵は歩くより少しおそい。しゃがんだままでは、追いつかれる'); }, 5200);
  }
  for (const g of ESC.guards) if (g.from === ESC.phase) escResetGuard(g);
}
function escWin() {
  ESC.busy = true; ESC.won = true; ESC.save(); ESC.orbs(); escSfx('gate');
  if (document.exitPointerLock) document.exitPointerLock();
  ESC.sayQ.length = 0; clearTimeout(ESC.sayT); clearTimeout(memoTimer); $('memo').classList.remove('on'); $('hud').classList.add('hidden');
  const o = $('escOver'), n = ESC.caughtN;
  o.className = 'on win';
  o.innerHTML = '<small>REBELL 外伝</small><b>このみ姫は、玉龍帝国を脱出した</b>' +
    '<span>門の外には、夜明け前の風が吹いていた。<br>扉の鍵を開けたのは、だれだったのか。――それは、まだ分からない。</span>' +
    '<em>かかった時間 ' + fmt(ST.t) + '　／　つかまった回数 ' + n + (ESC.docN ? '　／　文書 ' + escDocCount() + ' / ' + ESC.docN : '') + '</em><button id="escEnd">' + (ESC.embedded ? '物語へもどる' : 'はじめのページへ') + '</button>';
  $('escEnd').onclick = ESC.finish;
}
ESC.finish = function () {
  if (ESC.embedded) { try { parent.postMessage({ type: 'rebell-escape', event: 'clear', time: Math.round(ST.t), caught: ESC.caughtN, docs: escDocCount() }, '*'); } catch (e) { /* 親がいなければ何もしない */ } return; }
  ESC.reset(); location.reload();
};
ESC.reset = function () { ESC.phase = 0; ESC.caughtN = 0; ESC.savedT = 0; ESC.won = false; ESC.docs = 0; ESC.save(); };
ESC.key = function (code) {
  if (code === 'KeyC' && !ST.menu && !ST.map && !ESC.busy) { ESC.crouch = !ESC.crouch; return true; }
  if (code === 'KeyF') { if (!ST.menu && !ST.map) escThrow(); return true; }
  return code === 'KeyR' || code === 'KeyG' || code === 'KeyY' || code === 'KeyV';
};
// 表紙の画面のあいだ：歩ける場所の網を、少しずつ作る
ESC.pre = function () {
  if (ESC.ready) return;
  const b = $('btnStart');
  if (!nvBuild(9)) { if (b) { b.disabled = true; b.textContent = '見張りを配置しています… ' + Math.round(NV.x.length / 100) / 10 + '千'; } return; }
  for (const o of ESC_OBJ) { const i = nvNear(o.x, o.y, o.z, 6); o.px = i >= 0 ? NV.x[i] : o.x; o.py = i >= 0 ? NV.y[i] : o.y; o.pz = i >= 0 ? NV.z[i] : o.z; }
  escDocInit(); escMakeGuards(); ESC.ready = true;
  if (b) { b.disabled = false; } menuText(); ESC.menu();
};
// 毎コマ（歩いているあいだ）
ESC.tick = function (dt) {
  ESC.t += dt;
  ESC.crouchK = (ESC.crouchK || 0) + ((ESC.crouch ? 1 : 0) - (ESC.crouchK || 0)) * Math.min(1, dt * 9);
  if (!ESC.ready) return;
  // 城の外へは出られない。鍵がそろうまで、正門は結界で閉じている
  const B = ESC_BOUND;
  P.x = clamp(P.x, B.x0, B.x1); P.z = clamp(P.z, B.z0, B.z1);
  if (ESC.phase < 3 && P.z > B.gateZ && P.y < -2 && P.x > 60 && P.x < 100) {
    P.z = B.gateZ; P.vz = Math.min(0, P.vz);
    if (!ESC.gateSaid || ESC.t - ESC.gateSaid > 8) { ESC.gateSaid = ESC.t; toast('紅い結界が、門を閉ざしている', '三つの鍵がそろうまで、ここからは出られない（鍵 ' + ESC.phase + ' / 3）'); }
  }
  if (ESC.busy) return;
  const sp = Math.hypot(P.vx, P.vz), S = CF_SP[CF.sp];
  const PS = { node: nvNear(P.x, P.y, P.z, 2.5), run: S[1], walk: S[0], dark: hmapAt(P.x, P.z) <= P.eyeY };
  let al = 0, ms = 0;
  for (const g of ESC.guards) {
    if (g.from > ESC.phase) continue;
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
  ESC.alert = al; ESC.maxS = ms;
  escEyes(dt, PS); escStoneTick(dt); escDocTick();
  if (ESC.busy) return;
  // 走る足音
  ESC.noiseT -= dt;
  if (!ESC.crouch && sp > S[1] * 0.8 && ESC.noiseT <= 0) { ESC.noiseT = 0.5; escNoise(); }
  // 追われているあいだの鼓動
  if (al) { ESC.beatT -= dt; if (ESC.beatT <= 0) { ESC.beatT = 0.62; escSfx('beat'); } }
  if (ESC.alertK === undefined) ESC.alertK = 0;
  ESC.alertK += ((al ? 1 : 0) - ESC.alertK) * Math.min(1, dt * 3);
  // 鍵・正門
  const o = ESC_OBJ[ESC.phase];
  if (ESC.phase < 3) { if (Math.hypot(P.x - o.px, P.z - o.pz) < 1.3 && Math.abs(P.y - o.py) < 1.5) escPick(); }
  else if (P.z > 116 && Math.abs(P.x - 79.5) < 10 && P.y < -2) escWin();
  ESC.hud();
};
// 0.1 秒ごと
ESC.slow = function () {
  const b = document.body;
  b.classList.toggle('escAlert', !!ESC.alert); b.classList.toggle('escCrouch', !!ESC.crouch);
  const m = $('mission'), s = ESC.alert ? '追われている！　視界の外へ逃げて、身をかくせ' : ESC.crouch ? 'しゃがんでいる（C で立つ）' : '';
  if (m.textContent !== s) m.textContent = s;
  auMusic(0.0, 0.8);                           // もとの曲は鳴らさない。かわりに、低い鐘とうなり
  ESC.ambT = (ESC.ambT || 0) - 0.1;
  if (ESC.ambT <= 0) { ESC.ambT = ESC.alert ? 1.3 : 2.6; escSfx('amb'); }
};
// 画面の上に重ねる表示：気づかれ具合（見張りのいる向きに、弧が伸びる）
ESC.hud = function () {
  const cv = $('escCv'); if (!cv) return;
  const W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext('2d'); g.clearRect(0, 0, W, H);
  const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.17;
  for (const q of ESC.guards) {
    if (q.from > ESC.phase) continue;
    if (q.susp < 0.02 && q.st !== 'chase' && q.st !== 'search' && !q.hunter) continue;
    if (Math.abs(q.y - P.y) > 6 || Math.hypot(q.x - P.x, q.z - P.z) > 40) continue;
    const a = angD(Math.atan2(q.x - P.x, -(q.z - P.z)), P.yaw) - Math.PI / 2, ch = q.st === 'chase', k = ch ? 1 : q.st === 'search' ? 0.5 : Math.max(q.susp, q.hunter ? 0.25 : 0), w = 0.16 + 0.34 * k;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, R, a - 0.5, a + 0.5); g.stroke();
    g.strokeStyle = ch ? '#ff2a2a' : q.st === 'search' ? '#ff9a3a' : q.hunter && q.susp < 0.3 ? '#7affe0' : 'rgb(255,' + Math.round(225 - 150 * k) + ',' + Math.round(90 - 60 * k) + ')'; g.lineWidth = 5;
    g.beginPath(); g.arc(cx, cy, R, a - w, a + w); g.stroke();
    if (ch) { g.fillStyle = '#ff2a2a'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('！', cx + Math.cos(a) * (R + 20), cy + Math.sin(a) * (R + 20)); }
  }
  { const vg = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.38, cx, cy, Math.max(W, H) * 0.74); vg.addColorStop(0, 'rgba(20,0,4,0)'); vg.addColorStop(1, 'rgba(14,0,4,.62)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
  const ak = ESC.alertK || 0;
  if (ak > 0.02) {
    const gr = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.32, cx, cy, Math.max(W, H) * 0.72);
    gr.addColorStop(0, 'rgba(255,0,0,0)'); gr.addColorStop(1, 'rgba(200,0,10,' + (0.34 * ak * (0.75 + 0.25 * Math.sin(ESC.t * 9))).toFixed(3) + ')');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  const ck = ESC.crouchK || 0;
  if (ck > 0.02) { g.fillStyle = 'rgba(0,0,0,' + (0.22 * ck).toFixed(3) + ')'; g.fillRect(0, 0, W, H * 0.07); g.fillRect(0, H * 0.93, W, H * 0.07); }
};
// 小地図に、近くの見張りと目標を描く
ESC.mini = function (cv) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, sc = 1.7, X = x => (x - P.x) * sc + W / 2, Z = z => (z - P.z) * sc + H / 2;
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
  for (const q of ESC.guards) {
    if (q.from > ESC.phase) continue;
    if (Math.abs(q.y - P.y) > 1.9) continue;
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
  const dy = o.py - P.y, ud = dy > 1.8 ? '　▲上の階' : dy < -1.8 ? '　▼下の階' : '';
  const s = '目標：' + ESC.objLine() + '　約 ' + Math.round(Math.hypot(dx, dz)) + ' m' + ud, e = $('escGoal');
  if (e && e.textContent !== s) e.textContent = s;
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
    forest: [0.75, 0.30, 0.19, 0.23], tuft: [0.7, 0.50, 0.28, 0.28], meadow: [0.7, 0.46, 0.27, 0.27], water: [0, 1, 1, 1], line: [0.3, 0.6, 0.3, 0.3] };
  for (const k in MAT) {
    const B = MAT[k].batch; if (!B || !B.nv || k === 'lamp' || k === 'winlit' || k === 'sign' || k === 'glass' || k === 'fx') continue;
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
  const A = c || [40, 38, 50], D = [24, 22, 30];
  escB('plain', x - 0.75, y, z - 0.6, x + 0.75, y + 0.25, z + 0.6, [30, 24, 30], 1);
  solid(x - 0.6, y, z - 0.45, x + 0.6, y + 3.2, z + 0.45);
  for (const s of [-1, 1]) { escB('plain', x + s * 0.3 - 0.17, y + 0.25, z - 0.2, x + s * 0.3 + 0.17, y + 1.35, z + 0.2, D); escB('plain', x + s * 0.72 - 0.15, y + 0.9, z - 0.18, x + s * 0.72 + 0.15, y + 2.2, z + 0.18, A); }
  escB('plain', x - 0.52, y + 1.35, z - 0.3, x + 0.52, y + 2.35, z + 0.3, A);
  escB('plain', x - 0.8, y + 2.2, z - 0.34, x + 0.8, y + 2.5, z + 0.34, D);
  escB('plain', x - 0.24, y + 2.5, z - 0.24, x + 0.24, y + 2.95, z + 0.24, D);
  box('lamp', x - 0.15, y + 2.68, z + 0.245, x + 0.15, y + 2.74, z + 0.255, { c: [120, 20, 16], ns: 1 });
}
// 紅く光る陣（地面の輪）
function escSigil(x, y, z, r, n) {
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, w = r * 3.1416 / n * 0.72; rbox('lamp', x + Math.cos(a) * r, z + Math.sin(a) * r, 0.06, w, y + 0.02, y + 0.05, a, { c: [200, 20, 30], skip: 2 }); }
}
ESC.build = function () {
  escRecolor();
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
  // --- 天守：本城の屋根の上にそびえる塔。てっぺんに「皇帝の眼」 ---
  { const x = 115.25, z = 9.25, h = Math.max(14.6, hmapAt(x, z));
    escB('conc', x - 5, h - 0.3, z - 5, x + 5, h + 16, z + 5, ESC_ST);
    for (let k = -2; k <= 2; k++) for (const s of [-1, 1]) { escB('conc', x + k * 2.1 - 0.45, h + 16, z + s * 5 - 0.3, x + k * 2.1 + 0.45, h + 17.2, z + s * 5 + 0.3, ESC_ST2); escB('conc', x + s * 5 - 0.3, h + 16, z + k * 2.1 - 0.45, x + s * 5 + 0.3, h + 17.2, z + k * 2.1 + 0.45, ESC_ST2); }
    escTower(x, z, 3.2, h + 16, h + 27, 9);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) escTower(x + sx * 4.4, z + sz * 4.4, 0.9, h + 10, h + 19.5, 3.4);
    for (const s of [-1, 1]) {                                                    // 皇帝の眼（四方をにらむ、たてに長い瞳）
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
    for (let x = 14; x <= 74; x += 6) if (x !== 44) escMech(x, y, 25.2);                 // x = 44 は、動きだす一体の立ち場所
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
const DYN = { f: new Float32Array(8 * 32768), c: new Uint8Array(4 * 32768), ix: new Uint32Array(6 * 6 * 2048), nv: 0, ni: 0, vao: null };
function dynBox(cx, cy, cz, hx, hy, hz, yaw, col, a) {
  if (DYN.nv + 24 > 32768 || DYN.ni + 36 > DYN.ix.length) return;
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
  const AR = [44, 40, 52], AR2 = [26, 24, 32], RED = [138, 18, 30], SK = [20, 18, 22], near = [];
  for (const g of ESC.guards) {
    if (g.from > ESC.phase && !g.hunter) continue;
    if (Math.hypot(g.x - P.x, g.z - P.z) > 110) continue;
    near.push(g);
    const a = hmapAt(g.x, g.z) > g.y + 2 ? 0 : 255, sw = g.sp > 0 ? Math.sin(g.ph) * 0.2 : 0, bob = g.sp > 0 ? Math.abs(Math.cos(g.ph)) * 0.025 : 0;
    if (g.hunter) {                                                                                                                      // 機兵：見張りより大きい
      const K = [52, 50, 66], K2 = [26, 24, 34];
      dynPart(g, -0.2, 0.55 + bob, sw * 1.4, 0.13, 0.55, 0.15, K2, a); dynPart(g, 0.2, 0.55 + bob, -sw * 1.4, 0.13, 0.55, 0.15, K2, a);
      dynPart(g, 0, 1.55 + bob, 0, 0.38, 0.45, 0.24, K, a); dynPart(g, 0, 2.08 + bob, 0, 0.62, 0.12, 0.28, K2, a);
      dynPart(g, -0.56, 1.45 + bob, -sw, 0.11, 0.5, 0.12, K, a); dynPart(g, 0.56, 1.45 + bob, sw, 0.11, 0.5, 0.12, K, a);
      dynPart(g, 0, 2.38 + bob, 0, 0.17, 0.17, 0.17, K2, a);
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
  if (ESC.stone) { const s = ESC.stone, t = s.t; dynBox(s.x0 + (s.x1 - s.x0) * t, s.y0 + (s.y1 - s.y0) * t + Math.sin(t * Math.PI) * 1.1, s.z0 + (s.z1 - s.z0) * t, 0.05, 0.04, 0.05, t * 9, [120, 112, 110], 255); }
  const body = DYN.ni;
  // ---- 2. 光る部分（かぶとの目・灯り・槍の先、鍵、結界）----
  for (const g of near) {
    const ch = g.st === 'chase', su = g.st === 'sus' || g.st === 'search' || g.st === 'inv' || g.susp > 0.3, bob = g.sp > 0 ? Math.abs(Math.cos(g.ph)) * 0.025 : 0;
    if (g.hunter) {
      const act = g.from <= ESC.phase, c = !act ? [90, 16, 14] : ch ? [255, 30, 24] : [110, 255, 220];
      dynPart(g, 0, 2.4 + bob, 0.175, 0.12, 0.03, 0.006, c, 255); if (act) dynPart(g, 0, 1.62 + bob, 0.245, 0.07, 0.07, 0.006, c, 255);
      continue;
    }
    const eye = ch ? [255, 30, 24] : su ? [255, 200, 40] : [230, 60, 40], lan = ch ? [255, 60, 40] : su ? [255, 190, 70] : [255, 120, 50];
    dynPart(g, 0, 1.74 + bob, 0.143, 0.10, 0.018, 0.006, eye, 255);
    dynPart(g, -0.33, 0.78 + bob, 0.16, 0.055, 0.075, 0.055, lan, 255);
    dynPart(g, 0.36, 2.36 + bob, 0.16, 0.022, 0.09, 0.022, eye, 255);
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
  const o = ESC_OBJ[ESC.phase];
  if (o && ESC.phase < 3 && o.px !== undefined && !ESC.won) {                    // 鍵：台の上で、ゆっくり回る
    const y = o.py + 1.05 + Math.sin(time * 1.6) * 0.06, yw = time * 1.2, c = Math.cos(yw), s = Math.sin(yw), K = [255, 205, 90];
    dynBox(o.px, y + 0.14, o.pz, 0.07, 0.07, 0.02, yw, K, 255);
    dynBox(o.px, y - 0.06, o.pz, 0.018, 0.14, 0.018, yw, K, 255);
    dynBox(o.px + c * 0.04, y - 0.16, o.pz + s * 0.04, 0.04, 0.018, 0.018, yw, K, 255);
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
  ESC.load(); ESC.env();
  RD.style = 1; ST.wi = 0;
  document.body.classList.add('esc');
  // 上の表示：スタンプの数のかわりに、鍵の数
  const st = $('stamp'), ob = document.createElement('span'); ob.id = 'escObj'; st.insertBefore(ob, st.firstChild);
  const hud = $('hud');
  const cv = document.createElement('canvas'); cv.id = 'escCv'; hud.insertBefore(cv, hud.firstChild);
  const goal = document.createElement('div'); goal.id = 'escGoal'; hud.appendChild(goal);
  const ov = document.createElement('div'); ov.id = 'escOver'; document.body.appendChild(ov);
  $('keys').innerHTML = '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 移動　<kbd>マウス</kbd> 視点　<kbd>Shift</kbd> 走る（足音で気づかれる）　<kbd>C</kbd> しゃがむ（気づかれにくい）　<kbd>F</kbd> 石を投げる（気をそらす）<br>' +
    '<kbd>M</kbd> 地図　<kbd>N</kbd> 音　<kbd>Esc</kbd> メニュー　<kbd>H</kbd> 表示を消す';
  $('loading').textContent = '城を建てています…';
  // 表紙と本
  const q = s => document.querySelector(s);
  q('.cover .cfi').innerHTML = '<small>REBELL ― 外伝</small><b>このみ姫の<br>脱出</b><i>☾</i><span>玉龍帝国の城</span><em>クリックして、ひらく</em>';
  q('.cb .mn h1').innerHTML = '<small>REBELL ― 外伝</small>このみ姫の脱出';
  q('.cb .mn .tag').textContent = '― 紅い月の夜、玉龍帝国の城から ―';
  q('.cb .mn .story').innerHTML = '幽閉の間の扉の鍵が、開いていた。床には、署名のない置き手紙。<br>門の結界を解く三つの鍵は、城のあちこちにある。<br>見張りの目をぬすんで、夜が明ける前に、城の外へ。';
  q('.cb .mn .desc').innerHTML = '一人称で歩くステルスゲームです。見張り（帝国兵）の視界に入ると気づかれ、気づかれきると追ってきます。外では、宙にうく「監視の眼」の光の輪にも気をつけてください。走って視界の外へ逃げ、見失わせれば、見張りは持ち場へ戻ります。つかまると、最後に鍵を手に入れた場所からやり直しです。';
  for (const id of ['btnMission', 'btnMap', 'who', 'kmBook', 'best']) $(id).style.display = 'none';
  for (const b of document.querySelectorAll('[data-sty],[data-wi]')) { const p = b.parentNode; if (p && p.classList.contains('opts')) { for (const c of [...p.children]) if (c.dataset.sty !== undefined || c.dataset.wi !== undefined || /画風|天気/.test(c.textContent)) c.style.display = 'none'; } }
  const k2 = q('.keys2'); if (k2) k2.textContent = 'そのほか：Esc この本をひらく／Shift 走る（足音がする）／C しゃがむ／F 石を投げる／Space ジャンプ／N 音・Q 画質';
  const kt = q('table.k'); if (kt) kt.innerHTML = '<tr><td>W A S D</td><td>移動（Shift で走る。走ると足音で気づかれる）</td></tr><tr><td>マウス ／ 矢印キー</td><td>視点を動かす（画面をクリックして操作）</td></tr><tr><td>C</td><td>しゃがむ（見つかりにくく、足音もしない）</td></tr><tr><td>F</td><td>石を投げる（落ちた音のほうへ、見張りが見に行く）</td></tr><tr><td>M</td><td>城の地図（見張りは、小地図に赤い点と視界で出る）</td></tr>';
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
  ESC.objText();
  window.ESC = ESC; window.ESCD = { NV, nvNear, nvPath, escLos, OBJ: ESC_OBJ, START: ESC_START, DYN, escGuardTick, escResetGuard, CF_SP, EYES: ESC_EYES, DOCS: ESC_DOCS, escThrow };
};
