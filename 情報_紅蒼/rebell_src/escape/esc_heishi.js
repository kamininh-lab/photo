// ===== esc_heishi.js =====

// ============================================================
//  esc_heishi.js : 帝国の兵士（見張り・機兵・飾りのよろい・閲兵場の列・工房の作りかけ）を、骨のある 3D モデルで描く（2026-12-23）
//  ・替えるのは見た目だけ。居場所・向き・状態は esc_game.js が決める。ここは読むだけで、ESC.guards へは書かない
//  ・形と動きは esc_heishi_data.js（見て回せる 3D モデルを軽くしたもの。art/3Dモデル/帝国の兵士/作成用/src/game.js が書き出す）
//  ・光の決まりは、城の壁や箱と同じ（GLSL.meshFS）。形の側（骨）だけ、ここで作る。全員をまとめて描く
//  ・読みこみが終わるまで・読めなかったときは escHsOn() が false で、esc_game.js と esc_dread.js が、いままでの箱の姿を描く
//  tools/make_escape.py が、影のあとに escHsPre、城を描いたあとに escHsDraw を呼ぶように差しこむ
// ============================================================
const ESC_HS = {
  on: false, err: '', step: 0, wait: 0, M: null, G: null,                // M = 読んだモデル（g 見張り・m 機兵）　G = GPU へ送ったもの
  st: new Map(), row: [], shop: null, still: [], hid: null,              // st = 兵士 → 動きの状態　row・shop = 閲兵場の列・工房の作りかけの場所（城を作るときに入れる）　still = 動かない物　hid = 箱の姿をかくしているあいだ、もとの数
  list: [], runs: [], vis: 0, tri: 0, ms: 0, msD: 0,                     // list = このコマに描く人　runs = 同じ形をまとめた束　vis・tri = 描いた人数と面の数　ms・msD = 姿勢の計算・描く命令にかかった時間
};
const escHsOn = () => ESC_HS.on;
const HS_TW = 160, HS_MAX = 64, HS_GLOW = 150, HS_SH = 156;              // 骨の画像の幅（1 人 1 行。骨 1 つ = 3 点）・いちどに描ける人数・光の色と、足もとの影を書く場所
const HS_LOD = [8, 20];                                                  // 近い・中くらい・遠い の境目（m）

// ---------- 読む（形と動き）----------
// 中身は [JSON の長さ][JSON][数の列]。数は 7 ビットずつ、前との差で書いてある
// 受けとったデータが、書き出したときのままか（たし合わせた数 sum でくらべる）。切れたデータを解こうとすると、いつまでも終わらないので、先に見分ける
function hsBytes(D) {
  const s = atob(D.b64), by = new Uint8Array(s.length); let a = 1, b = 0; for (let i = 0; i < s.length; i++) { a = (a + (by[i] = s.charCodeAt(i))) % 65521; b = (b + a) % 65521; }
  if (b * 65536 + a !== D.sum) throw new Error('兵士のデータがこわれています'); return by;
}
function hsOpen(by, len) {
  const raw = escInflate(by, len), jl = raw[0] | raw[1] << 8 | raw[2] << 16 | raw[3] << 24; let js = ''; for (let i = 0; i < jl; i++) js += String.fromCharCode(raw[4 + i]);
  const M = JSON.parse(js); M.raw = raw; M.base = 4 + jl; return M;
}
function hsNum(raw) {
  const N = { p: 0 }; N.u = () => { let v = 0, k = 1, c; do { c = raw[N.p++]; v += (c & 127) * k; k *= 128; } while (c & 128); return v; };
  N.s = () => { const v = N.u(); return v & 1 ? -((v + 1) / 2) : v / 2; }; return N;
}
function hsMesh(M, m) {                          // 頂点は 16 バイトずつ（位置 i16×3・骨 u8×2・向き i8×2・重み u8・種類 u8・色 u8×3・あき）
  const N = hsNum(M.raw);
  for (const L of m.lods) {
    const V = L.vb = new ArrayBuffer(L.nv * 16), S = new Int16Array(V), U = new Uint8Array(V), I = new Int8Array(V);
    for (let k = 0; k < 12; k++) { N.p = M.base + L.at[k]; const A = k < 3 ? S : k === 5 || k === 6 ? I : U, w = k < 3 ? 8 : 16, o = k < 3 ? k : k + 3; let a = 0; for (let i = 0; i < L.nv; i++) A[i * w + o] = a += N.s(); }
    { const c = [[0, 0, 0], [0, 0, 0]], n = [0, 0], q = i => (U[i * 16 + 11] & 7) !== 5 ? -1 : S[i * 8] > 0 ? 1 : 0, k = m === M.g ? [0.30, 1, 0.20] : [0.62, 0.62, 0.62];      // ふりかぶりの光（種類 5）は、第三者視点では大きな白い箱に見えるので、穂先・こぶしの大きさまで細くする。まん中の場所は m.fl に残す（画面のきらめき。esc_game.js の escHudGlint）
      for (let i = 0; i < L.nv; i++) { const j = q(i); if (j >= 0) { n[j]++; for (let a = 0; a < 3; a++) c[j][a] += S[i * 8 + a]; } }
      for (let i = 0; i < L.nv; i++) { const j = q(i); if (j >= 0) for (let a = 0; a < 3; a++) { const o = c[j][a] / n[j]; S[i * 8 + a] = Math.round(o + (S[i * 8 + a] - o) * k[a]); } }
      if (!m.fl) { m.fl = []; for (let i = 0; i < L.nv; i++) { const j = q(i); if (j >= 0 && !m.fl[j]) m.fl[j] = [U[i * 16 + 6], ...c[j].map(v => v / n[j] / M.ps)]; } m.fl = m.fl.filter(Boolean); } }
    N.p = M.base + L.at[12]; const X = L.ix = new Uint16Array(L.ni); let hi = 0; for (let i = 0; i < L.ni; i++) { const v = N.u(); X[i] = hi - v; if (!v) hi++; }
  }
}
function hsClips(M, m) {                         // 動き：コマごとに、骨の回り（4 つの数）と、動く骨の位置。骨の休みの場所も、ここで作る
  const N = hsNum(M.raw), nb = m.nb = m.bones.length, nt = m.nt = m.tb.length;
  for (const id in m.clips) {
    const c = m.clips[id], q = c.q = new Float32Array(c.n * nb * 4), t = c.p = new Float32Array(c.n * nt * 3); N.p = M.base + c.at;
    const col = (A, o, w, k) => { let a = 0, d = 0; for (let i = 0; i < c.n; i++, o += w) { const v = N.s(); if (!i) a = v; else { d += v; a += d; } A[o] = a * k; } };
    for (let b = 0; b < nb; b++) { const drop = M.raw[N.p++]; for (let k = 0; k < 4; k++) if (k !== drop) col(q, b * 4 + k, nb * 4, 1 / M.qs); if (drop < 4) for (let i = 0; i < c.n; i++) { const o = (i * nb + b) * 4; q[o + drop] = Math.sqrt(Math.max(0, 1 - q[o] * q[o] - q[o + 1] * q[o + 1] - q[o + 2] * q[o + 2] - q[o + 3] * q[o + 3])); } }
    for (let b = 0; b < nt; b++) for (let k = 0; k < 3; k++) col(t, b * 3 + k, nt * 3, 1 / M.ts);
  }
  m.ps = M.ps; m.by = {}; m.pa = new Int16Array(nb); m.rl = new Float32Array(nb * 3); m.rw = new Float32Array(nb * 3); m.low = new Uint8Array(nb); m.ti = new Int16Array(nb).fill(-1); m.tl = new Uint8Array(nt);
  m.bones.forEach((b, i) => { m.by[b[0]] = i; const a = m.pa[i] = b[1]; m.low[i] = b[5]; for (let k = 0; k < 3; k++) { m.rw[i * 3 + k] = b[2 + k]; m.rl[i * 3 + k] = b[2 + k] - (a < 0 ? 0 : m.rw[a * 3 + k]); } });
  m.tb.forEach((b, i) => { m.ti[b] = i; m.tl[i] = m.low[b]; });
}
function hsRead(by, len) { const M = hsOpen(by, len); for (const m of [M.g, M.m]) { hsMesh(M, m); hsClips(M, m); } M.raw = null; return M; }

// ---------- 姿勢の部品 ----------
// 動き c の、時刻 t の姿（2 コマのあいだをつなぐ）。Q = 骨の回り、T = 動く骨の位置
function hsSample(m, c, t, Q, T) {
  const n4 = m.nb * 4, n3 = m.nt * 3, x = Math.max(0, Math.min(c.n - 1, t / c.dur * (c.n - 1))), a = Math.min(c.n - 1, Math.floor(x)), b = Math.min(c.n - 1, a + 1), f = x - a, g = 1 - f, q = c.q, p = c.p;
  for (let i = 0, A = a * n4, B = b * n4; i < n4; i += 4, A += 4, B += 4) {
    const s = q[A] * q[B] + q[A + 1] * q[B + 1] + q[A + 2] * q[B + 2] + q[A + 3] * q[B + 3] < 0 ? -f : f, X = q[A] * g + q[B] * s, Y = q[A + 1] * g + q[B + 1] * s, Z = q[A + 2] * g + q[B + 2] * s, W = q[A + 3] * g + q[B + 3] * s, l = 1 / Math.sqrt(X * X + Y * Y + Z * Z + W * W);
    Q[i] = X * l; Q[i + 1] = Y * l; Q[i + 2] = Z * l; Q[i + 3] = W * l;
  }
  for (let i = 0, A = a * n3, B = b * n3; i < n3; i++, A++, B++) T[i] = p[A] * g + p[B] * f;
}
// 姿 (Q, T) を、もう 1 つの姿 (R, U) へ、割合 w（下半身の骨は wl）だけ寄せる
function hsMix(m, Q, T, R, U, w, wl) {
  const nb = m.nb, low = m.low;
  for (let b = 0, i = 0; b < nb; b++, i += 4) {
    const f = low[b] ? wl : w; if (f <= 0) continue; if (f >= 1) { Q[i] = R[i]; Q[i + 1] = R[i + 1]; Q[i + 2] = R[i + 2]; Q[i + 3] = R[i + 3]; continue; }
    const s = Q[i] * R[i] + Q[i + 1] * R[i + 1] + Q[i + 2] * R[i + 2] + Q[i + 3] * R[i + 3] < 0 ? -f : f, g = 1 - f, X = Q[i] * g + R[i] * s, Y = Q[i + 1] * g + R[i + 1] * s, Z = Q[i + 2] * g + R[i + 2] * s, W = Q[i + 3] * g + R[i + 3] * s, l = 1 / Math.sqrt(X * X + Y * Y + Z * Z + W * W);
    Q[i] = X * l; Q[i + 1] = Y * l; Q[i + 2] = Z * l; Q[i + 3] = W * l;
  }
  for (let k = 0; k < m.nt; k++) { const f = m.tl[k] ? wl : w; for (let j = k * 3; j < k * 3 + 3; j++) T[j] += (U[j] - T[j]) * f; }
}
const hsSm = (a, b, x) => { x = (x - a) / (b - a); return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); };

// ---------- 兵士 1 人ぶんの、動きの状態 ----------
// sd = 番号（体の大きさを ±2%、息づかいの始まりを、人ごとに少し変える）
function hsNew(m, sd) {
  const h = (sd * 0.618034 + 0.13) % 1, n = m.nb * 4, k = m.nt * 3;
  return {
    m, h, sc: 0.98 + 0.04 * ((sd * 0.754878 + 0.37) % 1), fresh: 1, x: 0, y: 0, z: 0, yaw: 0, st: '', stg: 0, gp: 0, ys: 0, sl: 0,     // 前のコマの、場所・向き・状態・歩みの位相　ys = 階段で、なめらかにした高さ　sl = 坂の急さ（足もとの影を消す）
    v: 0, w: 0, mv: 0, ph: h, tt: h, lt: h * 4, rk: 0, foot: 0, ns: 1, th: 0, stp: 0.66,                                  // 進む速さ・向きの変わる速さ・歩みの位相・足ぶみ・息づかい・（機兵）走る割合・どちらの足か
    id: '', t: 0, wl: 1, loco: 'idle', a: '', ta: 0, b: '', tb: 0, u: 0, s: '', ts: 0, k: 1,                       // id = 重ねる動き（なければ ''）　wl = 下半身にも使う割合　a・b・u = 足の運びの 2 つと、その割合　s・k = 立つ姿と、足の運びの割合（歩はばを縮める）
    bf: 1, bd: 0.2, ox: 0, oz: 0, ow: 0, ot: 1, od: 0.25, pu: 0, ps: 0, pc: 0, lod: 2, seen: 0,                                         // 前の姿からのつなぎ・急なずれをならす・形の段・前のコマで描いたか
    Q: new Float32Array(n), T: new Float32Array(k), FQ: new Float32Array(n), FT: new Float32Array(k),
  };
}
// 兵士 g の値だけから、いまの動きを選ぶ。clip = 重ねる動き（'' = 立つ・歩くだけ）　t = その時刻（-1 = 自分で進む）　up = 1 なら、歩いているあいだは上半身だけ　bd = つなぐ秒数
const hsGate = g => g.kr > 0 && ESC_KJ.sc === 3;      // 正門の場面で、あの人と組み合っている機兵（印の g.kr は、やり直しても残る）
function escHsPick(g, A, dt) {
  const c = A.m.clips, H = !!g.hunter, sg = H ? 'repel' : 'stagger', at = H ? 'smash' : 'attack', is = (clip, t, up, bd) => ({ clip, t, up, bd });
  if (g.st === 'carried') return is('drag', -1, 0, 0.25);
  if (HIME.on && g.st === 'down' && g.downT > 79.8 && !A.fresh && A.id !== 'fall') return is('', -1, 0, 0.1);      // 柄が当たる（0.2 秒）まで、まだ立っている
  if (g.st === 'down') return A.fresh || A.id === 'lie' || A.id === 'drag' || (A.id === 'fall' && A.t >= c.fall.dur) ? is('lie', -1, 0, A.id === 'drag' ? 0.35 : 0.12) : is('fall', A.id === 'fall' ? -1 : 0, 0, 0.12);
  if (H && escOff(g)) { const r = g.from > ESC.phase ? 9 : g.late - ESC.p3T, w = c.wake.dur; return r < w ? is('wake', w - r, 0, 0.15) : is('sleep', -1, 0, 0.3); }      // 動きだす 1 秒前から、身を起こす（動きだす時刻は、いままでどおり）
  if (g.st === 'search' && (A.st === 'down' || A.st === 'carried')) return is('getup', 0, 0, 0.15);
  if (A.id === 'getup' && A.t < c.getup.dur && !A.mv && g.st === 'search') return is('getup', -1, 0, 0.2);
  if (g.stag > 0) {                              // 受け流された。よろめきが終わっても、まだ動けないあいだは、ふらつく
    if ((A.id !== sg && A.id !== 'daze') || g.stag > A.stg + 0.05) return is(sg, 0, 0, 0.07);
    return A.id === sg && A.t < c[sg].dur ? is(sg, -1, 0, 0.1) : is('daze', -1, 0, 0.25);
  }
  if (g.wind > 0) return is(at, Math.max(0, c[at].hit - g.wind), 1, 0.1);                      // ふりかぶる：打つ瞬間を、ゲームの時刻に合わせる
  if (A.id === at && A.t >= c[at].hit - dt - 0.05 && A.t < c[at].dur) return is(at, -1, 1, 0.1);  // 打ったあとの、もどり
  if (A.id === sg && A.t < c[sg].dur && !A.mv) return is(sg, -1, 0, 0.1);
  if (g.daze > 0) return is('daze', -1, 1, 0.25);
  if (g.st === 'peek' && c.peek) return is('peek', ESC.hidden && g.check === ESC.hidden && g.t > 0.35 ? 0.35 + (g.t - 0.35) * 0.4 : Math.min(g.t, c.peek.dur), 0, 0.2);      // 主人公がかくれている戸棚では、目が、すきまの高さに来たあたりで、ゆっくりのぞきこむ
  if (H) return A.mv ? is('', -1, 0, 0.25) : hsGate(g) || g.st === 'chase' ? is('face', -1, 0, 0.3) : is('search', -1, 0, 0.35);
  if (g.st === 'chase') return A.mv ? is('', -1, 0, 0.2) : is(at, 0.03, 0, 0.2);               // 目の前で止まっているときは、槍をかまえている
  if (g.st === 'sus' || g.st === 'search' || (g.st === 'inv' && !A.mv)) return is('look', -1, 1, 0.3);
  return is('', -1, 0, 0.3);
}
// 立つ・その場で向きをかえる・歩く・急ぐ・走る：進んだ長さで足を運び、2 つの動きを速さでまぜる。手本よりおそいときは、立つ姿をまぜて歩はばを縮める（足がすべらない）
function hsLoco(g, A, dt, adv) {
  const c = A.m.clips, v = A.v, H = !!g.hunter, stand = H ? (hsGate(g) ? 'face' : 'idle') : g.post && !g.back && g.st === 'patrol' ? 'post' : 'idle', go = hsSm(0.05, 0.5, v), set = (a, ta, b, tb, u, k, n) => { A.a = a; A.ta = ta; A.b = b; A.tb = tb; A.u = u; A.k = k; A.loco = n; };
  A.lt += dt; A.s = stand; A.ts = A.lt % c[stand].dur;
  if (H) {                                       // 機兵：足が着くのは、足音のとき（g.thT が 0.66／0.36 秒にもどる瞬間）。とても速い設定では、足音のあいだに 2 歩ふむ
    A.rk += clamp((g.st === 'chase' ? 1 : 0) - A.rk, -dt * 5, dt * 5);
    const r = v * A.stp / ((A.stp > 0.5 ? c.walk.step : c.run.step) / 2);
    if (g.thT > A.th + 1e-6) { A.stp = g.thT > 0.5 ? 0.66 : 0.36; A.foot += A.ns; A.ns = clamp(Math.ceil(r - 0.2), 1, 3); }
    A.th = g.thT || 0; const p = ((A.foot + (1 - clamp(A.th / A.stp, 0, 1)) * A.ns) / 2) % 1, k = go * Math.min(1, r / A.ns), u = hsSm(0, 1, A.rk); A.ph = p;
    if (go <= 0) return set(stand, A.ts, '', 0, 0, 1, stand);
    return set('walk', p * c.walk.dur, 'run', p * c.run.dur, u, k, go < 0.5 ? stand : u > 0.5 ? 'run' : 'walk');
  }
  if (go <= 0) {                                 // 立ったまま向きが変わるときは、足をふみかえる
    const w = Math.abs(A.w), u = hsSm(0.35, 1.1, w); A.tt = (A.tt + dt * clamp(w / 1.7, 0.6, 1.8)) % c.turn.dur; return set(stand, A.ts, 'turn', A.tt, u, 1, u > 0.5 ? 'turn' : stand);
  }
  const V = [c.walk.step / c.walk.dur, c.hurry.step / c.hurry.dur, c.run.step / c.run.dur]; let a = 'walk', b = 'hurry', u = clamp((v - V[0]) / (V[1] - V[0]), 0, 1);
  if (g.st === 'chase') { b = 'run'; u = hsSm(1.3, 2.8, v); } else if (v > V[1]) { a = 'hurry'; b = 'run'; u = clamp((v - V[1]) / (V[2] - V[1]), 0, 1); }
  const sp = c[a].step * (1 - u) + c[b].step * u, q = v / (c[a].step / c[a].dur * (1 - u) + c[b].step / c[b].dur * u), k = q < 1 ? Math.sqrt(q) : Math.pow(q, 0.25);      // q = 手本とくらべた速さ。おそいときは歩はばと足の速さを半分ずつ、速いときは、おもに足の速さを変える
  A.ph = (A.ph + adv / (sp * Math.max(k, 0.3)) + 8) % 1;
  set(a, A.ph * c[a].dur, b, A.ph * c[b].dur, u, go * Math.min(1, k), go < 0.5 ? stand : u > 0.5 ? b : a);
}
// 1 コマ進める（見えていない兵士も。軽い計算だけ）
function hsStep(g, A, dt, fd) {      // dt = 姿を進める時間（止まっているあいだは 0）、fd = このコマの長さ
  const dx = g.x - A.x, dz = g.z - A.z, d = Math.hypot(dx, dz), dw = angD(g.yaw, A.yaw), lay = A.st === 'down' || A.st === 'carried', now = g.st === 'down' || g.st === 'carried';
  const up = lay && !now, far = d > (up ? 0.004 : Math.max(0.12, (fd || dt) * 12)), back = up && g.st !== 'search', jump = A.fresh || back || (far && (d > 1.8 || g.ph < A.gp || !(dt > 0)));      // やり直しなどで、元の場所へもどった（歩みの位相 g.ph は、やり直しのときだけ、小さくなる。下ろした体が、近くの歩ける点へずれるのは、ちがう）
  if (jump) { A.v = A.w = A.mv = 0; A.ot = 1; A.bf = 1; A.seen = 0; A.id = ''; A.st = ''; A.fresh = 1; }
  else {
    const o = 1 - hsSm(0, 1, A.ot), tw = (now || lay) && Math.abs(dw) > Math.max(0.35, dt * 12);      // 急なずれ（ふりむきざまに眠らせる・道へもどる）は、0.2 秒ほどでならす。起きている兵士の向きは、見ている向き（手がかり）なので、ならさない
    if (far || tw) { A.ox = A.ox * o - (far ? dx : 0); A.oz = A.oz * o - (far ? dz : 0); A.ow = clamp(A.ow * o - (tw ? dw : 0), -3.1, 3.1); A.ot = 0; A.od = up ? 0.6 : 0.2; }
    if (up) A.v = 0;                              // 目をさますときも、体は、いちばん近い歩ける点へ動かされる。歩いたことにはしない（起きあがる動きが、とちゅうで切れるため）
    if (dt > 0) { const k = Math.min(1, dt * 14); A.v += ((far ? 0 : d / dt) - A.v) * k; A.w += ((A.ot < 1 ? 0 : dw / dt) - A.w) * Math.min(1, dt * 8); if (A.ot < 1) A.ot = Math.min(1, A.ot + dt / A.od); }
    A.mv = A.v > (A.mv ? 0.2 : 0.45) ? 1 : 0;
  }
  // 主人公がかくれている戸棚に来た見張り：ゲームでは、主人公の目と同じ点に立つ。そのまま描くと、体がカメラを通りぬけて、消えて見えるので、戸口から 0.72m の所に下げて描く（描く場所だけ）
  const hd = !now && g.check && g.check === ESC.hidden && Math.abs(g.y - ESC.hidden.fy) < 1.5 ? ESC.hidden : null; let pu = 0;
  if (hd) { const s = A.ps = Math.sin(hd.yaw), k = A.pc = -Math.cos(hd.yaw), u = (g.x - hd.fx) * s + (g.z - hd.fz) * k, v = Math.abs((g.x - hd.fx) * k - (g.z - hd.fz) * s); pu = Math.max(0, 0.72 - u) * hsSm(-0.6, -0.3, u) * (1 - hsSm(0.3, 1.5, v)); }
  A.pu = Math.max(pu, jump ? 0 : A.pu - dt * 1.5);
  const dy = g.y - A.y; if (jump || Math.abs(g.y - A.ys) > 0.9) { A.ys = g.y; A.sl = 0; } else { A.ys += (g.y - A.ys) * Math.min(1, dt * 14); if (d > 0.002) A.sl += (Math.min(1, Math.abs(dy) / d) - A.sl) * Math.min(1, d * 2.5); }
  const p = escHsPick(g, A, dt), c = A.m.clips[p.clip];
  if (p.clip !== A.id) { if (A.seen) { A.FQ.set(A.Q); A.FT.set(A.T); A.bf = 0; A.bd = p.bd; } A.id = p.clip; A.t = p.t >= 0 ? p.t : p.clip === 'daze' || p.clip === 'look' || p.clip === 'search' ? 0 : c && c.loop ? A.h * c.dur : 0; }
  else if (p.t >= 0) A.t = p.t; else if (c) { A.t += p.clip === 'drag' ? dt * clamp(A.v / 0.9, 0, 1.6) : dt; if (c.loop) A.t %= c.dur; else if (A.t > c.dur) A.t = c.dur; }
  if (A.bf < 1) A.bf = Math.min(1, A.bf + dt / A.bd);
  hsLoco(g, A, dt, jump || far ? 0 : dx * Math.sin(g.yaw) - dz * Math.cos(g.yaw) < 0 ? -d : d);
  A.wl = p.clip ? (p.up ? 1 - hsSm(0.25, 0.9, A.v) : 1) : 0; A.name = p.clip || A.loco;
  A.x = g.x; A.y = g.y; A.z = g.z; A.yaw = g.yaw; A.st = g.st; A.stg = g.stag || 0; A.gp = g.ph; A.fresh = 0;
}
// いまの姿を作る：立つ・歩く → 重ねる動き → 前の姿からのつなぎ
const _hq = new Float32Array(256), _ht = new Float32Array(16);
function hsPose(A) {
  const m = A.m, c = m.clips, Q = A.Q, T = A.T;
  if (A.wl < 1) {                                // 下半身（か全身）は、立つ・歩く
    if (A.u >= 1 && A.b !== 'turn') hsSample(m, c[A.b], A.tb, Q, T); else { hsSample(m, c[A.a], A.ta, Q, T); if (A.u > 0) { hsSample(m, c[A.b], A.tb, _hq, _ht); hsMix(m, Q, T, _hq, _ht, A.b === 'turn' ? 0 : A.u, A.u); } }
    if (A.k < 1) { hsSample(m, c[A.s], A.ts, _hq, _ht); hsMix(m, Q, T, _hq, _ht, 1 - A.k, 1 - A.k); }
  }
  if (A.id) {
    if (A.wl >= 1) hsSample(m, c[A.id], A.t, Q, T);
    else {                                       // 上半身だけを重ねる。腰の向きがちがっても、上半身の向き（槍の先）は、重ねる動きのまま
      hsSample(m, c[A.id], A.t, _hq, _ht); const h = m.by.hips * 4, s = m.by.spine * 4, hx = _hq[h], hy = _hq[h + 1], hz = _hq[h + 2], hw = _hq[h + 3], sx = _hq[s], sy = _hq[s + 1], sz = _hq[s + 2], sw = _hq[s + 3];
      hsMix(m, Q, T, _hq, _ht, 1, A.wl);
      const x = hw * sx + hx * sw + hy * sz - hz * sy, y = hw * sy - hx * sz + hy * sw + hz * sx, z = hw * sz + hx * sy - hy * sx + hz * sw, w = hw * sw - hx * sx - hy * sy - hz * sz, a = -Q[h], b = -Q[h + 1], d = -Q[h + 2], e = Q[h + 3];
      Q[s] = e * x + a * w + b * z - d * y; Q[s + 1] = e * y - a * z + b * w + d * x; Q[s + 2] = e * z + a * y - b * x + d * w; Q[s + 3] = e * w - a * x - b * y - d * z;
    }
  }
  if (A.bf < 1) { const f = 1 - A.bf * A.bf * (3 - 2 * A.bf); hsMix(m, Q, T, A.FQ, A.FT, f, f); }
}
// 骨を親から順に重ねて、行列（3 行ずつ。休みの姿勢からの動き）を B の o から書く。hy = 頭だけの向き　hide = かくす骨（親の関節に、つぶす）
const _hw = new Float32Array(256), _hx = new Float32Array(192);
function hsBones(A, B, o, x, y, z, yaw, hy, hide) {
  const m = A.m, nb = m.nb, Q = A.Q, T = A.T, W = _hw, X = _hx, R = m.rw, sc = A.sc, ra = (Math.PI - yaw) / 2, ry = Math.sin(ra), rw = Math.cos(ra), nk = m.by.neck, hd = m.by.head;
  for (let b = 0, i = 0, u = 0, j = o; b < nb; b++, i += 4, u += 3, j += 12) {
    let qx = Q[i], qy = Q[i + 1], qz = Q[i + 2], qw = Q[i + 3];
    if (hy && (b === nk || b === hd)) { const a = -hy * (b === nk ? 0.175 : 0.325), s = Math.sin(a), c = Math.cos(a), ax = qx, ay = qy, az = qz, aw = qw; qx = c * ax + s * az; qy = c * ay + s * aw; qz = c * az - s * ax; qw = c * aw - s * ay; }
    const p = m.pa[b], r = p < 0, P4 = p * 4, px = r ? 0 : W[P4], py = r ? ry : W[P4 + 1], pz = r ? 0 : W[P4 + 2], pw = r ? rw : W[P4 + 3], ti = m.ti[b], L = ti < 0 ? m.rl : T, k = ti < 0 ? u : ti * 3, lx = L[k] * sc, ly = L[k + 1] * sc, lz = L[k + 2] * sc;
    const wx = W[i] = pw * qx + px * qw + py * qz - pz * qy, wy = W[i + 1] = pw * qy - px * qz + py * qw + pz * qx, wz = W[i + 2] = pw * qz + px * qy - py * qx + pz * qw, ww = W[i + 3] = pw * qw - px * qx - py * qy - pz * qz;
    const tx = 2 * (py * lz - pz * ly), ty = 2 * (pz * lx - px * lz), tz = 2 * (px * ly - py * lx), X0 = X[u] = (r ? x : X[p * 3]) + lx + pw * tx + py * tz - pz * ty, X1 = X[u + 1] = (r ? y : X[p * 3 + 1]) + ly + pw * ty + pz * tx - px * tz, X2 = X[u + 2] = (r ? z : X[p * 3 + 2]) + lz + pw * tz + px * ty - py * tx;
    if (hide && hide[b]) { B.fill(0, j, j + 12); B[j + 3] = X0; B[j + 7] = X1; B[j + 11] = X2; continue; }
    const rx = R[u], r1 = R[u + 1], rz = R[u + 2], s2 = 2 * sc;
    const a0 = B[j] = sc - s2 * (wy * wy + wz * wz), a1 = B[j + 1] = s2 * (wx * wy - wz * ww), a2 = B[j + 2] = s2 * (wx * wz + wy * ww); B[j + 3] = X0 - (a0 * rx + a1 * r1 + a2 * rz);
    const b0 = B[j + 4] = s2 * (wx * wy + wz * ww), b1 = B[j + 5] = sc - s2 * (wx * wx + wz * wz), b2 = B[j + 6] = s2 * (wy * wz - wx * ww); B[j + 7] = X1 - (b0 * rx + b1 * r1 + b2 * rz);
    const c0 = B[j + 8] = s2 * (wx * wz - wy * ww), c1 = B[j + 9] = s2 * (wy * wz + wx * ww), c2 = B[j + 10] = sc - s2 * (wx * wx + wy * wy); B[j + 11] = X2 - (c0 * rx + c1 * r1 + c2 * rz);
  }
}

// ---------- 光る所の色（いままでの箱と同じ決まり）----------
const HS_C = { flash: [255, 240, 200], out: [16, 14, 18], steel: [30, 28, 34], teal: [110, 255, 220], red: [255, 30, 24], sleep: [90, 16, 14], row: [120, 20, 16], lit: [255, 44, 30] };
// 光る面の広さが箱とちがう分を、明るさでおぎなう割合（はかって決めた。検査 T38 の light）　g = 見張り　m = 機兵　row・lit = 列の機兵の目（つく前・ついたあと）　arm = 飾りのよろいの目　fire・eye = 形の段（近い・中・遠い）ごとの、胸の火と、列の機兵の目
const HS_K = { g: { E: 1.07, L: 1.12, T: 0.93, F: 1 }, m: { E: 1.32, C: 0.65, F: 0.93 }, row: 1.62, lit: 1.5, arm: 0.82, bust: 1, fire: [1.05, 1.05, 0.7], eye: [0.92, 1, 1.28] };
function escHsGlow(g) {                         // E 目・L 灯り・T 槍の先・C 胸の火・F ふりかぶりの白い光
  const ch = g.st === 'chase';
  if (g.hunter) { const act = !escOff(g), c = !act ? HS_C.sleep : ch ? HS_C.red : HS_C.teal; return { E: c, L: HS_C.out, T: HS_C.out, C: !act ? HS_C.out : g.wind > 0 ? HS_C.flash : c, F: g.wind > 0 }; }      // ふり上げた腕の光は、近くでは画面の上へ外れるので、胸の火も白く燃やす
  if (g.st === 'down' || g.st === 'carried') return { E: HS_C.out, L: HS_C.out, T: HS_C.steel, C: HS_C.out, F: false };
  const su = g.st === 'sus' || g.st === 'search' || g.st === 'inv' || g.susp > 0.3, E = g.daze > 0 ? [110, 100, 110] : ch ? HS_C.red : su ? [255, 200, 40] : [230, 60, 40];
  return { E, L: ch ? [255, 60, 40] : su ? [255, 190, 70] : [255, 120, 50], T: E, C: HS_C.out, F: g.wind > 0 };
}

// ---------- GPU へ ----------
const HS_VS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec3 aPos; layout(location=1) in vec2 aBone; layout(location=2) in vec2 aOct; layout(location=3) in vec2 aWK; layout(location=4) in vec3 aRGB;
uniform mat4 uVP; uniform vec3 uCam; uniform sampler2D uBones; uniform ivec2 uRow; uniform vec2 uHs;      // uRow = 束の始まりの行・光る所か　uHs = 位置の目盛り・近くのつやを付けるか
out vec3 vW; out vec3 vN; out vec2 vUV; out vec3 vC; out float vA;
void main(){
  int y = uRow.x + gl_InstanceID, a = int(aBone.x + 0.5) * 3, b = int(aBone.y + 0.5) * 3, k = int(aWK.y * 255.0 + 0.5);
  vec4 r0 = mix(texelFetch(uBones, ivec2(b, y), 0), texelFetch(uBones, ivec2(a, y), 0), aWK.x);
  vec4 r1 = mix(texelFetch(uBones, ivec2(b + 1, y), 0), texelFetch(uBones, ivec2(a + 1, y), 0), aWK.x);
  vec4 r2 = mix(texelFetch(uBones, ivec2(b + 2, y), 0), texelFetch(uBones, ivec2(a + 2, y), 0), aWK.x);
  vec4 p = vec4(aPos * uHs.x, 1.0); vec3 e = vec3(aOct, 1.0 - abs(aOct.x) - abs(aOct.y));
  if(e.z < 0.0) e.xy = (1.0 - abs(e.yx)) * vec2(e.x >= 0.0 ? 1.0 : -1.0, e.y >= 0.0 ? 1.0 : -1.0);
  vW = vec3(dot(r0, p), dot(r1, p), dot(r2, p)); vN = vec3(dot(r0.xyz, e), dot(r1.xyz, e), dot(r2.xyz, e)); vC = aRGB;
  float nr = uHs.y * clamp((9.0 - distance(uCam, vW)) * 0.3333, 0.0, 1.0); vUV = vec2(nr, 0.5); vA = float(k >> 3) * nr;      // 近い人だけ、金属のつやと、ふちの光
  gl_Position = uVP * vec4(vW, 1.0);
  if(uRow.y == 1){ vec4 g = texelFetch(uBones, ivec2(${HS_GLOW} + (k & 7), y), 0); vC = g.rgb; if(g.a < 0.5) gl_Position = vec4(0.0, 0.0, 2.0, 1.0); }      // 光る所：色は人ごと。いま出さない物（ふりかぶりの白い光など）は、画面の外へ
}`;
// 色づけは、城の壁や箱と同じ（GLSL.meshFS。灯りの差しこみが入ったあとの文を使う）。終わりに、近くのつやだけを足す
const HS_TAIL = 'o = vec4(outc(mix(c, fogc, f), rim), a);', HS_SHINE = `if(vUV.x > 0.0){
    vec3 hot = vec3(0.0);
    for(int i = 0; i < 4; i++){ if(i >= uEscLit) break; vec3 D = uEscLamp[i].xyz - vW; float d2 = dot(D, D), fo = max(0.0, 1.0 - d2 * 0.0625); hot += vec3(1.0, 0.56, 0.24) * uEscLamp[i].w * pow(max(dot(N, normalize(D * inversesqrt(d2) + V)), 0.0), 26.0) * fo * fo / (0.6 + d2); }
    c += hot * vA * 0.34 + (amb * 0.9 + uSunCol * dl * 0.25) * pow(1.0 - nv, 3.0) * (0.3 + 0.7 * hemi) * (0.10 + 0.10 * vA) * vUV.x;
  }
  `;
const HS_GVS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 uVP; uniform sampler2D uBones; out vec2 vQ; out float vK;
void main(){
  vec4 c = texelFetch(uBones, ivec2(${HS_SH}, gl_InstanceID), 0), d = texelFetch(uBones, ivec2(${HS_SH + 1}, gl_InstanceID), 0);
  vQ = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0; vK = d.w; vec2 p = d.xy * vQ.x * (c.w + d.z) + vec2(-d.y, d.x) * vQ.y * c.w;
  gl_Position = d.w <= 0.0 ? vec4(0.0, 0.0, 2.0, 1.0) : uVP * vec4(c.x + p.x, c.y, c.z + p.y, 1.0);
}`;
const HS_GFS = `#version 300 es
precision highp float; in vec2 vQ; in float vK; out vec4 o;
void main(){ float k = 1.0 - 0.42 * vK * (1.0 - smoothstep(0.26, 0.87, length(vQ))); o = vec4(vec3(k * k), 1.0); }`;
function hsProg(vs, fs) {                        // できあがりは待たない（hsLinked で、あとからたしかめる）
  const p = gl.createProgram(), s = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, c]) => { const x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); gl.attachShader(p, x); return x; });
  gl.linkProgram(p); return { p, s, u: {} };
}
function hsLinked(q) {
  if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) throw new Error('シェーダー: ' + (gl.getShaderInfoLog(q.s[0]) || '') + (gl.getShaderInfoLog(q.s[1]) || '') + (gl.getProgramInfoLog(q.p) || ''));
  const n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const m = gl.getActiveUniform(q.p, i).name; q.u[m] = gl.getUniformLocation(q.p, m); }
}
function hsGpu(M) {
  const G = { B: new Float32Array(HS_TW * HS_MAX * 4), ve: gl.createVertexArray(), tex: gl.createTexture(), va: [] };
  for (const m of [M.g, M.m]) G.va.push(m.lods.map(L => {
    const v = gl.createVertexArray(), at = (i, n, ty, nm, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, nm, 16, o); }; gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, L.vb, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, L.ix, gl.STATIC_DRAW);
    at(0, 3, gl.SHORT, false, 0); at(1, 2, gl.UNSIGNED_BYTE, false, 6); at(2, 2, gl.BYTE, true, 8); at(3, 2, gl.UNSIGNED_BYTE, true, 10); at(4, 3, gl.UNSIGNED_BYTE, true, 12); L.vb = L.ix = null; return v;
  }));
  gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, HS_TW, HS_MAX, 0, gl.RGBA, gl.FLOAT, null);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
  let fs = GLSL.meshFS; if (fs.split(HS_TAIL).length === 2 && fs.includes('uniform int uEscLit')) fs = fs.replace(HS_TAIL, HS_SHINE + HS_TAIL);
  G.main = hsProg(HS_VS, fs); G.sh = hsProg(HS_GVS, HS_GFS); return G;
}
// 城の箱（飾りのよろい・列の機兵・工房の作りかけ）は、別の束に入れておく（モデルで描くコマだけ、かくせるように）。k = もとの材料の名前
function escHsMat(k) { const n = 'hs_' + k; if (!MAT[n]) MAT[n] = Object.assign({}, MAT[k], { name: n, batch: new Batch() }); return n; }
// 動かない物の姿勢は、はじめに 1 回だけ作る（首と目だけ、あとで変わる）
function hsStill() {
  const H = ESC_HS, M = H.M, put = (m, sd, clip, t, o) => { const A = hsNew(m, sd); A.sc = 1; A.yaw = o.yaw; hsSample(m, m.clips[clip], t, A.Q, A.T); A.row = null; A.key = ''; H.still.push(Object.assign(A, o)); }, un = (m, l) => { const h = new Uint8Array(m.nb); for (const n of l) h[m.by[n]] = 1; return h; };
  const bare = un(M.g, ['lamp']), bust = un(M.m, ['armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'toeL', 'thighR', 'shinR', 'footR', 'toeR', 'tab1', 'tab2', 'tab3', 'bak1', 'bak2', 'bak3']);
  H.still.length = 0; M.g.none = un(M.g, ['spear', 'lamp']);
  ESC_ARMS.forEach((a, i) => put(M.g, i, 'post', 0, { arm: a, x: a.x + Math.sin(a.yaw) * 0.04, ys: a.y + 0.12, z: a.z - Math.cos(a.yaw) * 0.04, yaw: a.yaw, hide: bare }));
  H.row.forEach((p, i) => put(M.m, i, 'sleep', 0, { lit: ESC_MROW.indexOf(p[0]), x: p[0], ys: p[1], z: p[2], yaw: Math.PI, hide: null }));
  if (H.shop) put(M.m, 0, 'sleep', 0, { bust: 1, x: H.shop[0], ys: H.shop[1], z: H.shop[2], yaw: H.shop[3], hide: bust });
}

// ---------- 読みこみ（1 コマに 1 つずつ進める。読めなければ、箱の姿のまま）----------
const HS_STEP = [
  H => { H.M = hsOpen(hsBytes(ESC_HS_DATA), ESC_HS_DATA.len); },
  H => hsMesh(H.M, H.M.g), H => hsMesh(H.M, H.M.m), H => hsClips(H.M, H.M.g), H => hsClips(H.M, H.M.m),
  H => {                                         // 画面の部品へ送る。メモリが足りないなどで送れなかったら、箱の姿で続ける（兵士が見えないままにしない）
    for (let i = 0; i < 8 && gl.getError(); i++); H.G = hsGpu(H.M); const e = gl.getError(); if (e) throw new Error('GL ' + e); H.wait = 0; H.px = gl.getExtension('KHR_parallel_shader_compile');
  },
  H => { H.wait++; const q = H.px, done = !q || [H.G.main, H.G.sh].every(g => gl.getProgramParameter(g.p, q.COMPLETION_STATUS_KHR)); if (H.wait < 6 || (!done && H.wait < 240)) H.step--; },      // シェーダーができるのを待つ
  H => { hsLinked(H.G.main); hsLinked(H.G.sh); hsStill(); H.M.raw = null; H.on = true; },
];
function hsFail(e) {
  const H = ESC_HS; H.on = false; H.err = String(e && e.message || e) || '?'; hsBack(); if (window.console) console.warn('兵士のモデルが使えません（箱の姿で続けます）: ' + H.err);
}
function hsBack() { const H = ESC_HS; if (H.hid) { for (const k in H.hid) MAT[k].count = H.hid[k]; H.hid = null; } }

// ---------- 城を描く前に：見える人を集めて、姿勢を作る ----------
function escHsPre(eye, yaw, pitch, fov, asp, time, dt) {
  const H = ESC_HS; hsBack(); H.vis = H.tri = 0; if (H.err || !ESC.ready) return;      // 前のコマが描けずに終わっていても、箱の数を元にもどしてから始める
  const t0 = performance.now();
  try {
    if (!H.on) { HS_STEP[H.step++](H); if (!H.on) return; }
    hsFrame(eye, yaw, pitch, fov, asp, ST.menu || ST.map || ESC.busy ? 0 : dt || 0, dt || 0);      // 城の時間が止まるとき（一時停止・地図・会話・つかまった瞬間）は、姿も止める
    H.hid = {}; for (const k in MAT) if (k.startsWith('hs_')) { H.hid[k] = MAT[k].count; MAT[k].count = 0; }      // 箱の姿を、このコマだけかくす（影は、もう描いてある）
  } catch (e) { hsFail(e); }
  H.ms = performance.now() - t0;
}
const _hn = [0, 0, 0, 0, 0, 0], _hk = [0, 0, 0, 0, 0, 0];
function hsFrame(eye, yaw, pitch, fov, asp, dt, fd) {
  const H = ESC_HS, M = H.M, L = H.list, b = camBasis(yaw, pitch), th = Math.tan(fov / 2), ta = th * asp, kv = Math.hypot(1, th), ka = Math.hypot(1, ta), lo = RD.q === 0 || (typeof ESCT === 'object' && ESCT.on) ? 1 : 0, zm = th / 0.68; L.length = 0;
  // 画面に入っているか（丸で調べる。壁にかくれていても描く）。形の段は、画面での大きさで決める
  const see = (A, x, y, z, r) => {
    const dx = x - eye[0], dy = y - eye[1], dz = z - eye[2], f = dx * b.f[0] + dy * b.f[1] + dz * b.f[2]; if (f < -r || Math.abs(dx * b.r[0] + dy * b.r[1] + dz * b.r[2]) > f * ta + r * ka || Math.abs(dx * b.u[0] + dy * b.u[1] + dz * b.u[2]) > f * th + r * kv) { A.seen = 0; return; }
    const d = A.dist = Math.hypot(dx, dy, dz), q = d * zm; A.lod = Math.max(lo, q < HS_LOD[0] * (A.lod === 0 ? 1.06 : 1) ? 0 : q < HS_LOD[1] * (A.lod < 2 ? 1.06 : 1) ? 1 : 2); L.push(A);
  };
  let n = 0;
  for (const g of ESC.guards) {
    n++; if ((g.from > ESC.phase && !g.hunter) || g.stash) { H.st.delete(g); continue; }
    let A = H.st.get(g); if (!A) { A = hsNew(g.hunter ? M.m : M.g, n); A.g = g; A.hide = null; H.st.set(g, A); }
    hsStep(g, A, dt, fd); if (Math.hypot(g.x - P.x, g.z - P.z) > 110) { A.seen = 0; continue; }
    see(A, g.x, A.ys + (g.hunter ? 1.3 : 1.1), g.z, g.hunter ? 2.0 : 1.8);
  }
  if (H.st.size > n) for (const g of H.st.keys()) if (ESC.guards.indexOf(g) < 0) H.st.delete(g);
  for (const A of H.still) see(A, A.x, A.ys + 1.3, A.z, 1.9);
  if (L.length > HS_MAX) { L.sort((a, c) => a.dist - c.dist); L.length = HS_MAX; }
  // 同じ形の人を、つづけた行に並べる
  _hn.fill(0); for (const A of L) _hn[(A.m === M.m ? 3 : 0) + A.lod]++; H.runs.length = 0; let at = 0; for (let k = 0; k < 6; k++) { _hk[k] = at; if (_hn[k]) H.runs.push({ k, at, n: _hn[k] }); at += _hn[k]; }
  for (const A of L) { const o = _hk[(A.m === M.m ? 3 : 0) + A.lod]++ * HS_TW * 4; if (A.g) hsLive(A, H.G.B, o); else hsStat(A, H.G.B, o); A.seen = 1; }
  H.vis = L.length; if (!H.vis) return;
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, H.G.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, HS_TW, H.vis, gl.RGBA, gl.FLOAT, H.G.B, 0); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
}
function hsLamp(B, o, id, c, on, k) { const i = o + (HS_GLOW + id) * 4, s = (k || 1) / 255; B[i] = c[0] * s; B[i + 1] = c[1] * s; B[i + 2] = c[2] * s; B[i + 3] = on ? 1 : 0; }
function hsLive(A, B, o) {                       // 動く兵士
  const g = A.g, m = A.m, k = 1 - hsSm(0, 1, A.ot), G = escHsGlow(g), lie = g.st === 'down' || g.st === 'carried', yaw = g.yaw + A.ow * k, i = o + HS_SH * 4;
  hsPose(A); hsBones(A, B, o, g.x + A.ox * k + A.ps * A.pu, A.ys, g.z + A.oz * k + A.pc * A.pu, yaw, g.hunter ? g.hy || 0 : 0, g.st === 'carried' ? m.none : null);
  A.fl = g.wind > 0 ? m.fl.map(([b, x, y, z]) => { const j = o + b * 12; return [0, 4, 8].map(r => B[j + r] * x + B[j + r + 1] * y + B[j + r + 2] * z + B[j + r + 3]); }) : null;      // ふりかぶった穂先・こぶしの場所
  const K = g.hunter ? HS_K.m : HS_K.g; hsLamp(B, o, 1, G.E, 1, K.E * (g.hunter && escOff(g) ? HS_K.eye[A.lod] : 1)); hsLamp(B, o, 2, G.L, 1, K.L); hsLamp(B, o, 3, G.T, 1, K.T); hsLamp(B, o, 4, G.C, 1, K.C * HS_K.fire[A.lod]); hsLamp(B, o, 5, HS_C.flash, G.F && !(g.hunter && g.wind < 0.12), K.F);      // 打ちおろす腕の光は、目の前で画面いっぱいになって、まぶしいので、当たる 0.12 秒前に消す（合図は、胸の火が続ける）
  const h = m.by.hips * 3; B[i] = _hx[h]; B[i + 1] = A.ys + 0.012; B[i + 2] = _hx[h + 2]; B[i + 3] = g.hunter ? 0.95 : 0.62; B[i + 4] = Math.sin(yaw); B[i + 5] = -Math.cos(yaw); B[i + 6] = lie ? 0.55 : 0; B[i + 7] = (1 - clamp((A.sl - 0.08) * 5, 0, 1)) * (1 - hsSm(14, 22, A.dist));      // 足もとの、うすい影（階段と、遠くでは出さない）
}
function hsStat(A, B, o) {                       // 飾りのよろい・列の機兵・工房の作りかけ：首や目が変わったときだけ、計算しなおす
  const hy = A.arm ? A.arm.hy : 0, lit = A.lit >= 0 && ESC.phase === 3 && A.lit < 1 + Math.floor(ESC.p3T / 9), key = hy.toFixed(4) + lit + A.lod;
  if (A.key !== key) {
    const R = A.row || (A.row = new Float32Array(HS_TW * 4)); A.key = key; hsBones(A, R, 0, A.x, A.ys, A.z, A.yaw, hy, A.hide);
    const e = A.arm ? (Math.abs(hy) > 0.12 ? [200, 44, 30] : [64, 13, 11]) : A.bust ? [255, 40, 30] : lit ? HS_C.lit : HS_C.row;      // こちらを向いた頭は、目の奥が赤い
    hsLamp(R, 0, 1, e, 1, A.arm ? HS_K.arm : A.bust ? HS_K.bust : (lit ? HS_K.lit : HS_K.row) * HS_K.eye[A.lod]); hsLamp(R, 0, 2, HS_C.out, 0); hsLamp(R, 0, 3, HS_C.steel, 1); hsLamp(R, 0, 4, HS_C.out, !A.bust); hsLamp(R, 0, 5, HS_C.flash, 0); R[HS_SH * 4 + 7] = 0;      // 工房の作りかけは、胸の中がからっぽ
  }
  B.set(A.row, o);
}

// ---------- 城を描いたあとに：足もとの影 → 体 → 光る所。終わったら、城を描くための状態へもどす ----------
function escHsDraw(Pm, E, time, vp, eye, sty, G) {
  const H = ESC_HS; hsBack(); if (!H.on || !H.vis) return;
  const t0 = performance.now();
  try {
    const Q = H.G, u = Q.main.u, T = RD.t; gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, Q.tex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.white); gl.disable(gl.CULL_FACE);
    gl.useProgram(Q.sh.p); gl.uniformMatrix4fv(Q.sh.u.uVP, false, vp); gl.uniform1i(Q.sh.u.uBones, 4); gl.bindVertexArray(Q.ve);
    gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, H.vis); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.useProgram(Q.main.p); escAtmosphere.light(Q.main, eye, E, time);
    gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uLVP, false, RD.lvp); gl.uniform3fv(u.uCam, eye); gl.uniform3fv(u.uSun, E.sun); gl.uniform3fv(u.uSunCol, E.sunCol); gl.uniform3fv(u.uSkyAmb, E.skyAmb); gl.uniform3fv(u.uGndAmb, E.gnd); gl.uniform3fv(u.uIndoor, E.indoor);
    gl.uniform3fv(u.uFog, E.fog); gl.uniform3fv(u.uFogSun, E.fogSun); gl.uniform3fv(u.uZen, E.zen); gl.uniform3fv(u.uHor, E.hor); gl.uniform4f(u.uHM, HM.x0, HM.z0, 1 / HM.cell, 1); gl.uniform4f(u.uFin, clamp(RD.fin || 0, 0, 1), 82, 32, 2.8 * clamp(0.9 / Math.max(RD.expo, 0.2), 0.45, 1.7));
    gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uNoise, 1); gl.uniform1i(u.uShadow, 2); gl.uniform1i(u.uHmap, 3); gl.uniform1i(u.uBones, 4); gl.uniform4f(u.uSty, sty, 0, E.mist, G); gl.uniform2f(u.uHs, 1 / H.M.ps, RD.q >= 1 ? 1 : 0);
    for (let glow = 0; glow < 2; glow++) {
      if (glow) { gl.uniform4f(u.uMat, 0, 0, 0, 1); gl.uniform4f(u.uEnv, E.fogD, E.wet, time, 3.2); } else { gl.uniform4f(u.uMat, 0.25, 0.5, 0, 0); gl.uniform4f(u.uEnv, E.fogD, E.wet, time, E.lamp); }
      for (const r of H.runs) { const L = (r.k < 3 ? H.M.g : H.M.m).lods[r.k % 3], a = glow ? L.glow : 0, n = (glow ? L.ni : L.glow) - a; gl.bindVertexArray(Q.va[r.k < 3 ? 0 : 1][r.k % 3]); gl.uniform2i(u.uRow, r.at, glow); gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, a * 2, r.n); H.tri += n / 3 * r.n; }
    }
  } catch (e) { hsFail(e); }
  gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.useProgram(Pm.p);
  H.msD = performance.now() - t0;
}
