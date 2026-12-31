
// ============================================================
//  esc_hime_pose.js : 主人公の姿勢の表（どの場面で、どんな姿をするか）（2026-12-31）
//  ・上の半分（しぐさ）は、姫の 3D モデルの「動き」と同じ数（作成用/台本 の hm/clips.py）。手を重ねて待つ・歩く・見上げる・祈る・うつむく・驚く・手をのばす・おじぎ
//  ・下の半分は、この脱出の舞台のために足した動き。走る・しゃがむ・短刀・投げる・引きずる・巻き上げ機・つかまる など
//  ・書き方は esc_hime_rig.js の頭を見る。HimePose.mix で、いくつかの姿勢を重みで混ぜる（腕と手は、[もの, 重み] のならびのまま足し合わせ、骨を決めるときに混ぜる）
// ============================================================
const HimePose = (() => {
  const { sin, cos, PI, min, max } = Math, S = x => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
  const NUM = ['root', 'hip', 'sp', 'ch', 'nk', 'hd', 'slide'], ZERO = { root: 4, hip: 6, sp: 3, ch: 3, nk: 3, hd: 3, slide: 2 }, FT = ['x', 'z', 'yaw', 'lift', 'pitch', 'po'];
  const B0 = { root: [0, 0, 0, 0], hip: [0, 0, 0, 0, 0, 0], sp: [0, 0, 0], ch: [0, 0, 0], nk: [0, 0, 0], hd: [0, 0, 0], fL: { x: .050, z: .018, yaw: 7, lift: 0, pitch: 0 }, fR: { x: -.050, z: -.004, yaw: -7, lift: 0, pitch: 0 }, hL: 'relax', hR: 'relax', slide: [0, 0] };
  const mk = (b, o) => Object.assign({}, b, o), add = (p, o) => { const q = Object.assign({}, p); for (const k in o) q[k] = q[k].map((v, i) => v + (o[k][i] || 0)); return q; };
  const arm = a => Array.isArray(a) ? a : [[a, 1]];
  // いくつかの姿勢を混ぜる。L = [[姿勢, 重み], …]（重みの合計は 1）
  function mix(L) {
    L = L.filter(q => q[1] > 1e-5); if (L.length === 1) { const p = L[0][0]; return mk(p, { aL: arm(p.aL), aR: arm(p.aR), hL: arm(p.hL), hR: arm(p.hR), fL: Object.assign({ po: 0 }, p.fL), fR: Object.assign({ po: 0 }, p.fR), hip: p.hip.slice(), sp: p.sp.slice(), ch: p.ch.slice(), nk: p.nk.slice(), hd: p.hd.slice(), root: p.root.slice(), slide: p.slide.slice() }); }
    const o = {}; for (const k of NUM) { const n = ZERO[k], v = new Array(n).fill(0); for (const [p, w] of L) for (let i = 0; i < n; i++) v[i] += p[k][i] * w; o[k] = v; }
    for (const k of ['fL', 'fR']) { const f = o[k] = {}; for (const q of FT) { let v = 0; for (const [p, w] of L) v += (p[k][q] || 0) * w; f[q] = v; } f.lift = max(0, f.lift); if (L.some(q => q[0][k].toe !== undefined)) { let v = 0; for (const [p, w] of L) { const g = p[k]; v += (g.toe !== undefined ? g.toe : (g.pitch || 0) > 0 ? -g.pitch * .9 : 0) * w; } f.toe = v; } }
    for (const k of ['aL', 'aR', 'hL', 'hR']) { const v = []; for (const [p, w] of L) for (const [a, u] of arm(p[k])) if (u) v.push([a, u * w]); o[k] = v; } return o;
  }
  // ---- 時刻の付いた姿勢のならび（キー）→ その時刻の、混ぜる重み。なめらかな曲線でつなぐ（hm/motion.py の weights と同じ） ----
  const EASE = { o2: u => 1 - (1 - u) ** 2, o3: u => 1 - (1 - u) ** 3, i2: u => u * u, l: u => u };
  function weights(K, t) {
    const n = K.length; if (t <= K[0][0]) return [[0, 1]]; if (t >= K[n - 1][0]) return [[n - 1, 1]]; let i = 0; while (i + 1 < n && K[i + 1][0] <= t) i++; const j = i + 1, t0 = K[i][0], t1 = K[j][0], d = t1 - t0, u = (t - t0) / d, W = {}, ad = (k, w) => { W[k] = (W[k] || 0) + w; }, o = K[j][2] || {};
    if (o.e) { const w = EASE[o.e](u); ad(i, 1 - w); ad(j, w); } else { const u2 = u * u, u3 = u2 * u, v = k => (K[k][2] || {}).v; ad(i, 2 * u3 - 3 * u2 + 1); ad(j, -2 * u3 + 3 * u2); if (v(i) && i > 0) { const q = (u3 - 2 * u2 + u) * d / (K[j][0] - K[i - 1][0]); ad(j, q); ad(i - 1, -q); } if (v(j) && j < n - 1) { const q = (u3 - u2) * d / (K[j + 1][0] - K[i][0]); ad(j + 1, q); ad(i, -q); } }
    return Object.keys(W).filter(k => Math.abs(W[k]) > 1e-9).map(k => [+k, W[k]]);
  }
  // 体の部分ごとの、動きのおくれ（秒）。腰 → 胸 → 首 → 頭 の順に付いてくる
  const LAG = { root: 0, hip: 0, sp: .016, ch: .030, nk: .036, hd: .050, slide: .022 };
  function clip(K, t, lag = 1) {
    const p = {}, sum = (k, w) => { const v = new Array(ZERO[k]).fill(0); for (const [i, x] of w) for (let j = 0; j < v.length; j++) v[j] += K[i][1][k][j] * x; return v; }, w0 = weights(K, t); for (const k of NUM) p[k] = sum(k, lag && LAG[k] ? weights(K, t - LAG[k] * lag) : w0);
    for (const k of ['fL', 'fR']) { const f = p[k] = {}; for (const q of FT) { let v = 0; for (const [i, x] of w0) v += (K[i][1][k][q] || 0) * x; f[q] = v; } f.lift = max(0, f.lift); }
    const wa = weights(K, t - .022 * lag), wh = weights(K, t - .034 * lag); for (const k of ['aL', 'aR']) p[k] = [].concat(...wa.map(([i, x]) => arm(K[i][1][k]).map(([a, u]) => [a, u * x]))); for (const k of ['hL', 'hR']) p[k] = [].concat(...wh.map(([i, x]) => arm(K[i][1][k]).map(([a, u]) => [a, u * x]))); return p;
  }

  // ============================================================
  //  3D モデルに付いていた動きと、同じ姿
  // ============================================================
  const FL = { x: .046, z: .012, yaw: 8, lift: 0, pitch: 0 }, FR = { x: -.046, z: -.004, yaw: -8, lift: 0, pitch: 0 };
  const AFL = { t: [.062, .868, .150], f: [-1, -.42, .10], n: [0, -.1, -1], pole: [1, -.5, -.35] }, AFR = { t: [-.058, .858, .172], f: [1, -.42, .05], n: [0, -.1, -1], pole: [-1, -.5, -.35] };
  const F0 = mk(B0, { aL: AFL, aR: AFR, hL: 'flat', hR: 'flat', fL: FL, fR: FR, hd: [2, 0, 1.5] });      // 手を前で重ねる
  // 息づかいと、体の重さの ゆったりした移り（d 秒で 1 回り、息は n 回）
  function breath(p, t, d, n = 2, a = 1, sway = 1, head = 1) {
    const w = 2 * PI * t / d, b = sin(n * w), s = sin(w), c = sin(w + 1.1); return add(p, { sp: [-.45 * a * b, 0, .35 * sway * s], ch: [-.95 * a * b, .5 * sway * c, .3 * sway * s], hip: [.0035 * sway * s, -.0012 * a * (1 - b), 0, 0, .7 * sway * s, -.45 * sway * s], nk: [.35 * a * b, 0, -.25 * sway * s], hd: [.45 * a * b + .7 * head * sin(w + 2.2), 1.3 * head * sin(w - .4), -.5 * sway * s + .5 * head * c] });
  }
  // 歩く足。ph = 0〜1（0 = かかとが着く）、A = 歩はばの半分（m）、st = 足が着いている割合、H = 上げる高さ
  function foot(ph, k, A, st, H, W = .036, toe = 22, heel = -9) {
    ph = ((ph % 1) + 1) % 1; let z, lift = 0, pi; if (ph < st) { const u = ph / st; z = A * (1 - 2 * u); pi = u < .16 ? lerp(heel, 0, S(u / .16)) : toe * S((u - .66) / .34); } else { const u = (ph - st) / (1 - st); z = -A + 2 * A * S(u); lift = u < .96 ? H * sin(PI * min(1, u * 1.04)) ** 1.2 : 0; pi = lerp(toe, heel, S(u / .8)); }
    return { x: W * k, z: z + .004, yaw: 5 * k, lift: max(0, lift), pitch: pi };
  }
  const shift = (d, x, y, z) => mk(d, { t: [d.t[0] + x, d.t[1] + y, d.t[2] + z] });
  // ゆっくり歩く（モデルの「ゆっくり歩く」。1.40 秒で 1 回り）
  function walk0(w) {
    const a = 2 * PI * w, s1 = sin(a), L = cos(a), q = mk(F0, { fL: foot(w, 1, .105, .60, .030), fR: foot(w + .5, -1, .105, .60, .030) }); q.hip = [.011 * sin(a + .5), -.0085 + .0045 * cos(2 * a + 2.4), 0, 2.0, -4.5 * L, -1.7 * sin(a + .4)]; q.sp = [1.0, 2.6 * L, 1.0 * sin(a + .3)]; q.ch = [.5 + .5 * cos(2 * a), 3.6 * cos(a - .25), .8 * sin(a + .2)]; q.nk = [.2, -1.0 * L, -.4 * s1]; q.hd = [1.2 - .7 * cos(2 * a - .6), -1.2 * cos(a - .4), -.5 * sin(a) + .8];
    const j = d => shift(d, .004 * cos(a - .6), .004 * cos(2 * a + 1), .003 * cos(2 * a)); q.aL = j(AFL); q.aR = j(AFR); return q;
  }
  const BW = mk(F0, { hip: [0, -.004, -.030, 17, 0, 0], sp: [7, 0, 0], ch: [6, 0, 0], nk: [4, 0, 0], hd: [7, 0, 0], aL: mk(AFL, { t: [.060, .830, .160] }), aR: mk(AFR, { t: [-.056, .820, .182] }) }), BW0 = mk(F0, { hd: [-1.5, 0, .5], ch: [-1.2, 0, 0] });
  const PR = mk(F0, { aL: { t: [.0135, .990, .150], f: [-.02, 1, .30], n: [-1, 0, 0], pole: [.85, -1, -.10] }, aR: { t: [-.0135, .990, .150], f: [.02, 1, .30], n: [1, 0, 0], pole: [-.85, -1, -.10] }, sp: [1.5, 0, 0], ch: [2, 0, 0], nk: [4, 0, 0], hd: [9, 0, 0] });      // 祈る
  const LK = mk(F0, { aR: { t: [-.052, .985, .128], f: [.92, .46, .02], n: [.04, -.06, -1], pole: [-.9, -1, .0] }, aL: { t: [.150, .812, .075], f: [-.12, -1, .22], n: [-1, -.1, .05], pole: [.6, -.3, -1] }, hR: 'soft', hL: 'relax', sp: [-1.5, 2, 0], ch: [-2, 3, 0], nk: [-3, 3, 0], hd: [-7, 8, -4], hip: [.004, 0, .004, -1, 2, .6] });      // 月を見上げる
  const SD = mk(F0, { sp: [2, -1, 0], ch: [3, -2, 0], nk: [5, -2, 0], hd: [8, -5, 3.5], hip: [-.003, -.002, 0, 1, -1, -.5], aL: mk(AFL, { t: [.056, .880, .146] }), aR: mk(AFR, { t: [-.052, .872, .168] }) });      // うつむく
  const SU0 = mk(F0, { hip: [0, -.010, -.006, 3, 0, 0], ch: [3, 0, 0], hd: [4, 0, 0] }), SU = mk(F0, { hip: [0, .002, -.026, -3, 0, 0], sp: [-2, 0, 0], ch: [-4, 2, 0], nk: [-1, 0, 0], hd: [-3, -2, 2], aR: { t: [-.040, 1.062, .150], f: [.42, .92, .06], n: [.25, .05, -1], pole: [-.8, -1, .0] }, aL: { t: [.078, .985, .138], f: [-.62, .78, .12], n: [-.30, -.05, -1], pole: [.9, -1, .0] }, hR: 'soft', hL: 'open', fL: mk(FL, { z: .030 }), fR: mk(FR, { z: -.055, pitch: 6 }) });      // 驚く
  const RC = mk(F0, { hip: [.004, -.010, .030, 6, 4, 1], sp: [3, 3, 0], ch: [3, 5, 0], nk: [-3, -3, 0], hd: [-5, -4, -2], aR: { t: [-.158, 1.062, .300], f: [-.04, .26, 1], n: [.45, -.85, .18], pole: [-.8, -1, -.2], clav: [3, 5] }, aL: { t: [.040, .985, .128], f: [-.92, .42, .02], n: [-.04, -.06, -1], pole: [.9, -1, .0] }, hR: 'reach', hL: 'soft', fR: mk(FR, { z: .075, yaw: -4 }), fL: mk(FL, { z: -.045, pitch: 14 }) });      // 手をのばす
  const V = { v: 1 }, KEYS = {
    bow: [[0, F0], [.35, BW0], [1.35, BW], [2.05, add(BW, { hd: [.8, 0, 0], ch: [.4, 0, 0] })], [3.25, add(F0, { hd: [-1, 0, 0] })], [4.2, F0]],
    surprise: [[0, F0], [.16, SU0, { e: 'o2' }], [.44, SU, { e: 'o3' }], [.62, add(SU, { ch: [1.2, 0, 0], hd: [1.5, 0, 0], hip: [0, -.003, 0, 0, 0, 0] })], [1.7, add(SU, { ch: [1.6, 0, 0], hd: [2.2, 1, 0], hip: [0, -.002, .004, .5, 0, 0] })], [2.9, F0], [3.6, F0]]
  };
  // ============================================================
  //  この舞台のために足した動き
  // ============================================================
  const TAU = 2 * PI, cyc = x => ((x % 1) + 1) % 1, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // 右手で棒（短刀の柄）をにぎる腕。t 手首の場所、th 親指の側（刃先の向き）、f こぶしの向き
  const grip = (t, th, f, pole, o) => Object.assign({ t, f, n: crs(th, f), pole }, o);
  // p の片方の腕と手（s = 'L'・'R'）だけを、重み k で a・h に近づける
  function over(p, s, a, h, k) { if (k > .001) { const A = 'a' + s, B = 'h' + s, w = (L, m) => arm(L).map(([x, u]) => [x, u * m]); p[A] = w(p[A], 1 - k).concat(w(a, k)); if (h) p[B] = w(p[B], 1 - k).concat(w(h, k)); } return p; }
  // 上半身と腕だけを、q に近づける。hp = 腰の前かがみ・ひねりを、どれだけ付いて来させるか
  function top(p, q, k, hp = 0) { if (k <= .001) return p; for (const j of ['sp', 'ch', 'nk', 'hd']) p[j] = p[j].map((v, i) => lerp(v, q[j][i], k)); if (hp) p.hip = p.hip.map((v, i) => lerp(v, q.hip[i], k * hp * (i < 3 ? .5 : 1))); over(p, 'L', q.aL, q.hL, k); return over(p, 'R', q.aR, q.hR, k); }

  // ---- 走る ----
  // 足。着いているあいだ（割合 st）は A から −A へ流れ、離れたら、かかとをはね上げて前へ
  function kick(ph, k, q) {
    ph = cyc(ph); const { A, st, H, toe, up } = q; let z, lift = 0, pi; if (ph < st) { const u = ph / st; z = A * (1 - 2 * u); pi = u < .25 ? lerp(-6, 0, S(u / .25)) : toe * S((u - .42) / .58); }
    else { const u = (ph - st) / (1 - st), m = -2 * A / st * (1 - st) * .34, u2 = u * u, u3 = u2 * u; z = (2 * u3 - 3 * u2 + 1) * -A + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * A + (u3 - u2) * m; lift = H * max(0, sin(PI * u ** .82)) ** 1.15; pi = u < .22 ? lerp(toe, up, S(u / .22)) : lerp(up, -6, S((u - .22) / .62)); }
    return { x: (q.W || .032) * k, z: z + (q.z0 || 0), yaw: 4 * k, lift: max(0, lift), pitch: pi };
  }
  // 裾をつまむ手（腰に付いて動く）と、走るときにふる手
  const HSL = { t: [.198, .778, .068], f: [.02, -1, .16], n: [-1, .02, .10], pole: [1, .15, -.75], on: 'hips' }, HSR = { t: [-.198, .778, .068], f: [-.02, -1, .16], n: [1, .02, .10], pole: [-1, .15, -.75], on: 'hips' };
  const SWF = { t: [-.108, 1.000, .205], f: [.22, .52, .82], n: [1, -.05, -.20], pole: [-.55, -.55, -.75] }, SWB = { t: [-.200, .880, .010], f: [.02, -.50, .86], n: [1, .05, .05], pole: [-.55, -.10, -1] };
  // w = 歩みの中の時（0 で左足が着く）、q = 大きさの表
  function gait(w, q) {
    const a = TAU * w, L = cos(a), b = cos(2 * a - 1.885), s = sin(a + .4), p = mk(F0, { fL: kick(w, 1, q), fR: kick(w + .5, -1, q) }), l = q.lean, t = q.tw;
    p.hip = [.007 * sin(a + .5), -q.drop - q.bob * b, 0, l[0] + 1.2 * b, -t * L, 1.5 * s]; p.sp = [l[1], t * .75 * L, -.6 * s]; p.ch = [l[2] - 1.0 * b, t * .9 * cos(a - .25), -.5 * s]; p.nk = [q.look * .42, -t * .25 * L, 0]; p.hd = [q.look * .58 + 1.1 * cos(2 * a - 2.7), -t * .32 * L, -.6 * sin(a)];
    const y = .006 * cos(2 * a - 2.5), up = d => shift(d, 0, y, .008 * L); p.aL = up(HSL); p.hL = 'pinch'; if (q.arm) { const k = .5 + .5 * cos(a - .15); p.aR = [[SWF, k * q.arm], [SWB, (1 - k) * q.arm], [up(HSR), 1 - q.arm]]; p.hR = [['clasp', q.arm], ['pinch', 1 - q.arm]]; } else { p.aR = up(HSR); p.hR = 'pinch'; } return p;
  }
  // 小走り（v = 1.6〜3.4 m/s ごろ）と、かけ足。D = 左右 2 歩で進む長さ（m）
  const trot = (w, D) => gait(w, { A: D * .175, st: .35, H: .085, toe: 32, up: 48, drop: .030, bob: .013, lean: [5, 4, 3], tw: 5.5, look: -13, arm: 0 });
  const run = (w, D) => gait(w, { A: min(.335, D * .145), st: .29, H: .165, toe: 42, up: 68, drop: .055, bob: .021, lean: [9, 6.5, 4.5], tw: 8.5, look: -23, arm: 1, z0: .015 });
  // ふつうに歩く（D = 2 歩で進む長さ）。walk0 を、歩はばに合わせて大きくしたもの
  function walk(w, D) { const p = walk0(w), k = min(1.9, max(.6, D / .40)), A = min(.30, D * .30); if (D <= .44) { p.fL = foot(w, 1, D * .30, .60, .030); p.fR = foot(w + .5, -1, D * .30, .60, .030); return p; } const m = min(1, (D - .44) / .6); p.fL = foot(w, 1, A, .60, .030 + .030 * m, .034, 22 + 8 * m, -9 - 4 * m); p.fR = foot(w + .5, -1, A, .60, .030 + .030 * m, .034, 22 + 8 * m, -9 - 4 * m); p.hip[1] = -.0085 - .020 * m + (.0045 + .006 * m) * cos(2 * TAU * w + 2.4); p.hip[3] += 1.5 * m; for (const j of ['hip', 'sp', 'ch']) p[j][j === 'hip' ? 4 : 1] *= 1 + .35 * (k - 1); return p; }

  // ---- しゃがむ ----
  const KNL = { t: [.150, .690, .215], f: [-.10, -.75, .55], n: [-.45, -.60, -.55], pole: [1, -.1, -.6], on: 'hips' }, CHR = { t: [-.030, .945, .132], f: [.62, .78, .06], n: [.10, -.02, -1], pole: [-1, -.7, -.1] };
  const CR = mk(F0, { hip: [0, -.232, -.055, 21, 0, 0], sp: [13, 0, 0], ch: [9, 0, 0], nk: [-12, 0, 0], hd: [-18, 0, 0], fL: { x: .058, z: .105, yaw: 10, lift: 0, pitch: 0 }, fR: { x: -.056, z: -.135, yaw: -10, lift: 0, pitch: 34 }, aL: KNL, aR: CHR, hL: 'soft', hR: 'clasp' });
  function creep(w, D) { const a = TAU * w, L = cos(a), p = mk(CR, { fL: foot(w, 1, D * .31, .62, .055, .050, 34, -4), fR: foot(w + .5, -1, D * .31, .62, .055, .050, 34, -4) }); p.hip = [.010 * sin(a + .5), -.222 + .008 * cos(2 * a + 2.4), -.045, 22, -6 * L, -1.2 * sin(a + .4)]; p.sp = [13, 3.5 * L, .8 * sin(a + .3)]; p.ch = [9 + .8 * cos(2 * a), 4.5 * cos(a - .25), .6 * sin(a)]; p.nk = [-12, -1 * L, 0]; p.hd = [-18 - .8 * cos(2 * a - .6), -1.2 * cos(a - .4), 0]; p.aL = shift(KNL, 0, .010 * L, .030 * L); return p; }

  // ---- 跳ぶ・下りる ----
  const JU = mk(F0, { hip: [0, .004, 0, 5, 3, 0], sp: [1, 0, 0], ch: [-1, -3, 0], nk: [-2, 0, 0], hd: [-5, 0, 0], fL: { x: .044, z: .150, yaw: 4, lift: .200, pitch: 20 }, fR: { x: -.044, z: -.165, yaw: -4, lift: .125, pitch: 56 }, aL: { t: [.252, .872, .110], f: [.50, -.66, .56], n: [-.55, -.76, -.10], pole: [.6, -.1, -1] }, aR: { t: [-.258, .902, .070], f: [-.56, -.56, .58], n: [.50, -.80, -.05], pole: [-.6, -.1, -1] }, hL: 'soft', hR: 'soft' });
  const JD = mk(F0, { hip: [0, .004, -.010, 3, 0, 0], sp: [3, 0, 0], ch: [3, 0, 0], nk: [2, 0, 0], hd: [5, 0, 0], fL: { x: .046, z: .055, yaw: 5, lift: .060, pitch: 26 }, fR: { x: -.046, z: -.060, yaw: -5, lift: .045, pitch: 34 }, aL: { t: [.292, .912, .078], f: [.70, -.36, .58], n: [-.30, -.92, .05], pole: [.5, -.3, -1] }, aR: { t: [-.292, .920, .068], f: [-.70, -.34, .58], n: [.30, -.92, .05], pole: [-.5, -.3, -1] }, hL: 'soft', hR: 'soft' });
  const LAND = mk(F0, { hip: [0, -.135, -.045, 17, 0, 0], sp: [7, 0, 0], ch: [6, 0, 0], nk: [-7, 0, 0], hd: [-9, 0, 0], fL: { x: .050, z: .050, yaw: 7, lift: 0, pitch: 0 }, fR: { x: -.050, z: -.050, yaw: -7, lift: 0, pitch: 10 }, aL: { t: [.235, .845, .120], f: [.45, -.65, .60], n: [-.70, -.60, .10], pole: [.8, -.1, -1] }, aR: { t: [-.235, .845, .120], f: [-.45, -.65, .60], n: [.70, -.60, .10], pole: [-.8, -.1, -1] }, hL: 'soft', hR: 'soft' });

  // ---- 短刀（柄は右手。親指の側に刃） ----
  const EN = mk(F0, { hip: [0, -.045, -.012, 7, -10, 0], sp: [4, -4, 0], ch: [3, -5, 0], nk: [-3, 8, 0], hd: [-6, 10, 0], fL: { x: .062, z: .095, yaw: 8, lift: 0, pitch: 0 }, fR: { x: -.062, z: -.090, yaw: -26, lift: 0, pitch: 8 }, aR: grip([-.062, .978, .218], [.72, .62, .30], [.50, -.10, .86], [-1, -.75, -.25]), aL: { t: [.030, .930, .140], f: [-.80, .58, .10], n: [-.08, -.02, -1], pole: [1, -.8, -.1] }, hR: 'grip', hL: 'clasp' });      // 胸の前にかまえる
  const TK0 = mk(F0, { hip: [0, -.030, .010, 6, 6, 0], sp: [2, 4, 0], ch: [-2, 8, 0], nk: [-4, -4, 0], hd: [-8, -6, 0], fL: { x: .050, z: .110, yaw: 6, lift: 0, pitch: 0 }, fR: { x: -.050, z: -.120, yaw: -14, lift: 0, pitch: 24 }, aR: grip([-.170, 1.205, .010], [-.10, .95, -.35], [.10, .40, .92], [-1, .15, -.6], { clav: [8, -4] }), aL: { t: [.085, 1.015, .230], f: [-.30, .55, .80], n: [-.55, -.70, .35], pole: [1, -.6, -.2] }, hR: 'grip', hL: 'open' });
  const TK1 = mk(TK0, { hip: [0, .030, .030, -1, -4, 0], sp: [-3, -4, 0], ch: [-5, -8, 0], nk: [-2, 4, 0], hd: [-6, 6, 0], fL: { x: .046, z: .085, yaw: 4, lift: 0, pitch: 26 }, fR: { x: -.046, z: -.060, yaw: -8, lift: 0, pitch: 40 }, aR: grip([-.150, 1.335, .040], [-.05, .80, -.60], [.12, .62, .78], [-1, .3, -.4], { clav: [14, -2] }) });
  const TK2 = mk(TK0, { hip: [0, .014, .062, 9, 8, 0], sp: [6, 6, 0], ch: [7, 12, 0], nk: [-4, -8, 0], hd: [-6, -10, 0], fL: { x: .046, z: .115, yaw: 4, lift: 0, pitch: 16 }, fR: { x: -.046, z: -.095, yaw: -8, lift: 0, pitch: 42 }, aR: grip([-.028, 1.235, .318], [-.08, .90, -.42], [.16, .36, .92], [-1, -.1, -.3], { clav: [10, 6] }) });
  const TK3 = mk(TK2, { hip: [0, -.040, .050, 13, 9, 0], sp: [8, 6, 0], ch: [8, 11, 0], aR: grip([-.022, 1.085, .325], [-.05, .97, -.20], [.18, .02, .98], [-1, -.4, -.3]) });
  const PA0 = mk(EN, { hip: [0, -.060, -.020, 4, -16, 0], sp: [2, -7, 0], ch: [0, -10, 0], nk: [-2, 14, 0], hd: [-6, 18, 0], aR: grip([-.115, 1.030, .175], [.88, .35, .28], [.30, -.05, .95], [-1, -.4, -.4]) });
  const PA1 = mk(EN, { hip: [0, -.085, -.035, 0, -6, 0], sp: [-2, -3, 0], ch: [-4, -4, 0], nk: [-4, 5, 0], hd: [-9, 7, 0], fL: { x: .070, z: .120, yaw: 10, lift: 0, pitch: 0 }, fR: { x: -.072, z: -.150, yaw: -30, lift: 0, pitch: 12 }, aR: grip([-.088, 1.165, .262], [.96, .22, -.05], [.10, .55, .84], [-1, -.5, -.1], { clav: [6, 4] }), aL: { t: [.150, 1.150, .232], f: [-.15, .85, .50], n: [-.10, -.48, .87], pole: [1, -.6, -.1], clav: [6, 4] }, hL: 'flat' });      // 両手で受ける
  const PA2 = mk(EN, { hip: [0, -.050, -.010, 6, 12, 0], sp: [3, 7, 0], ch: [2, 12, 0], nk: [-3, -10, 0], hd: [-7, -14, 0], aR: grip([-.262, 1.150, .165], [-.62, .66, .42], [-.10, .45, .88], [-1, -.5, -.4], { clav: [5, 0] }), aL: { t: [.090, .985, .180], f: [-.55, .70, .45], n: [-.35, -.55, -.75], pole: [1, -.7, -.2] }, hL: 'open' });      // はらう
  const SW1 = mk(EN, { hip: [0, -.040, 0, 6, -14, 0], sp: [3, -6, 0], ch: [2, -10, 0], nk: [-3, 12, 0], hd: [-6, 14, 0], aR: grip([.040, 1.040, .190], [.82, .50, -.25], [.45, .05, .90], [-1, -.5, -.1]) });
  const SW2 = mk(EN, { hip: [0, -.050, .012, 7, 10, 0], sp: [4, 6, 0], ch: [3, 12, 0], nk: [-3, -8, 0], hd: [-6, -12, 0], aR: grip([-.235, 1.075, .205], [-.35, .72, .60], [-.05, .20, .98], [-1, -.4, -.5]) });

  // ---- 投げる・外套・手をのばす ----
  const TH0 = mk(F0, { hip: [0, -.020, -.030, -2, -18, 0], sp: [-2, -8, 0], ch: [-4, -14, 0], nk: [-1, 16, 0], hd: [-3, 20, 0], fL: { x: .046, z: .120, yaw: 4, lift: 0, pitch: 0 }, fR: { x: -.052, z: -.110, yaw: -34, lift: 0, pitch: 4 }, aR: { t: [-.250, 1.155, -.120], f: [-.25, .82, -.40], n: [.30, .20, .90], pole: [-.6, -.8, -.3], clav: [8, -8] }, aL: { t: [.130, 1.050, .235], f: [-.10, .30, .95], n: [-.55, -.80, .20], pole: [1, -.6, -.2] }, hR: 'fist', hL: 'open' });
  const TH1 = mk(F0, { hip: [0, -.015, .030, 7, 10, 0], sp: [4, 6, 0], ch: [6, 12, 0], nk: [-3, -9, 0], hd: [-6, -11, 0], fL: { x: .046, z: .135, yaw: 4, lift: 0, pitch: 0 }, fR: { x: -.046, z: -.120, yaw: -12, lift: 0, pitch: 34 }, aR: { t: [-.052, 1.150, .335], f: [.06, .20, .98], n: [.10, -1, .10], pole: [-1, -.6, -.2], clav: [6, 8] }, aL: { t: [.190, .870, .030], f: [.05, -.70, .55], n: [-1, .10, .10], pole: [.7, .1, -1] }, hR: 'open', hL: 'soft' });
  const TH2 = mk(TH1, { hip: [0, -.030, .034, 9, 12, 0], ch: [8, 15, 0], aR: { t: [.040, .930, .270], f: [.45, -.55, .70], n: [.45, -.75, -.45], pole: [-1, -.5, -.1] }, hR: 'soft' });
  const CK1 = mk(F0, { hip: [0, .004, -.012, -3, 0, 0], sp: [-2, 0, 0], ch: [-4, 0, 0], nk: [1, 0, 0], hd: [2, 0, 0], aL: { t: [.330, 1.050, .080], f: [.75, .35, .55], n: [-.30, .30, .90], pole: [.4, -1, -.4] }, aR: { t: [-.330, 1.050, .080], f: [-.75, .35, .55], n: [.30, .30, .90], pole: [-.4, -1, -.4] }, hL: 'open', hR: 'open' });
  const CK2 = mk(F0, { hip: [0, -.030, 0, 7, 0, 0], sp: [4, 0, 0], ch: [4, 0, 0], nk: [5, 0, 0], hd: [10, 0, 0], aL: { t: [-.012, 1.010, .150], f: [-.85, .50, .05], n: [-.02, -.05, -1], pole: [1, -.6, -.1] }, aR: { t: [.012, .968, .172], f: [.85, .50, .05], n: [.02, -.05, -1], pole: [-1, -.6, -.1] }, hL: 'clasp', hR: 'clasp' });
  const PK = mk(F0, { hip: [0, -.050, .020, 14, 6, 0], sp: [6, 3, 0], ch: [5, 5, 0], nk: [-2, -4, 0], hd: [2, -5, 0], fR: mk(FR, { z: .070, yaw: -4 }), fL: mk(FL, { z: -.050, pitch: 16 }), aR: { t: [-.110, .905, .325], f: [.05, -.12, 1], n: [.35, -.92, .05], pole: [-1, -.4, -.4], clav: [0, 5] }, aL: { t: [.070, .930, .135], f: [-.92, .32, .02], n: [-.04, -.06, -1], pole: [1, -.8, .0] }, hR: 'reach', hL: 'soft' });      // 取る・さわる

  // ---- 打たれる・つかまる ----
  const HT1 = mk(F0, { hip: [0, -.030, -.040, -11, 8, 0], sp: [-6, 4, 2], ch: [-9, 6, 3], nk: [4, -4, 0], hd: [-8, -8, 6], fL: { x: .060, z: .080, yaw: 10, lift: .030, pitch: -6 }, fR: { x: -.060, z: -.120, yaw: -16, lift: 0, pitch: 14 }, aL: { t: [.270, 1.060, .150], f: [.35, .60, .72], n: [-.35, -.30, .90], pole: [.8, -.8, -.3] }, aR: { t: [-.245, 1.095, .140], f: [-.35, .70, .62], n: [.35, -.20, .90], pole: [-.8, -.8, -.3] }, hL: 'open', hR: 'open' });
  const HT2 = mk(F0, { hip: [0, -.110, -.030, 18, 4, 0], sp: [9, 2, 0], ch: [8, 2, 0], nk: [0, 0, 0], hd: [-4, -3, 2], fL: { x: .062, z: .090, yaw: 8, lift: 0, pitch: 0 }, fR: { x: -.062, z: -.120, yaw: -18, lift: 0, pitch: 22 }, aR: { t: [-.012, .955, .140], f: [.75, .50, .05], n: [.02, -.05, -1], pole: [-1, -.8, -.1] }, aL: { t: [.045, .885, .165], f: [-.90, .20, .10], n: [-.02, -.05, -1], pole: [1, -.6, -.1] }, hL: 'clasp', hR: 'clasp' });      // 胸をおさえる
  const KN = mk(F0, { hip: [0, -.515, -.060, 14, 0, 0], sp: [9, 0, 0], ch: [8, 0, 0], nk: [10, 0, 0], hd: [18, 2, 2], fL: { x: .062, z: -.300, yaw: -8, lift: 0, pitch: 84 }, fR: { x: -.062, z: -.300, yaw: 8, lift: 0, pitch: 84 }, aL: { t: [.045, .935, .140], f: [-.80, .55, .05], n: [-.02, -.05, -1], pole: [1, -.8, -.1] }, aR: { t: [-.020, .955, .155], f: [.78, .58, .05], n: [.02, -.05, -1], pole: [-1, -.8, -.1] }, hL: 'clasp', hR: 'clasp' });      // ひざをついて、お守りをにぎる
  const KN0 = mk(HT2, { hip: [0, -.240, -.040, 16, 0, 3], hd: [6, 0, 4], fL: { x: .056, z: .020, yaw: 4, lift: 0, pitch: 22 }, fR: { x: -.056, z: -.160, yaw: -4, lift: 0, pitch: 52 } });
  const FEAR = mk(F0, { hip: [0, -.024, -.014, 4, 0, 0], sp: [4, 0, 0], ch: [5, 0, 0], nk: [3, 0, 0], hd: [1, 0, 0], aL: { t: [.034, .982, .138], f: [-.72, .66, .08], n: [-.05, -.04, -1], pole: [1, -1, .0], clav: [6, 4] }, aR: { t: [-.022, .968, .158], f: [.72, .66, .08], n: [.05, -.04, -1], pole: [-1, -1, .0], clav: [6, 4] }, hL: 'clasp', hR: 'clasp' });      // 肩をすくめて、胸の前で手をにぎる

  // ---- 引きずる・巻き上げ機 ----
  function drag(w, D, k) { const a = TAU * w, p = mk(F0, { fL: foot(1 - w, 1, D * .3, .62, .045, .055, 26, -4), fR: foot(1.5 - w, -1, D * .3, .62, .045, .055, 26, -4) }); if (!k) { p.fL = { x: .060, z: .080, yaw: 8, lift: 0, pitch: 0 }; p.fR = { x: -.060, z: -.110, yaw: -14, lift: 0, pitch: 12 }; } p.hip = [.012 * k * sin(a), -.095 + .008 * k * cos(2 * a), -.085, 30, 0, 1.5 * k * sin(a)]; p.sp = [14, 0, 0]; p.ch = [10, 2 * k * cos(a), 0]; p.nk = [-10, 0, 0]; p.hd = [-14, 0, 0]; p.aL = { t: [.125, .575, .330], f: [-.25, -.80, .55], n: [-.75, .10, -.60], pole: [1, .2, -.5], on: 'root' }; p.aR = { t: [-.125, .575, .330], f: [.25, -.80, .55], n: [.75, .10, -.60], pole: [-1, .2, -.5], on: 'root' }; p.hL = p.hR = 'hold'; return p; }
  // l・r = 両手でつかむ所（体の座標）
  function crank(l, r, u) { const p = mk(F0, { hip: [.012 * sin(u), -.070 + .020 * cos(u), .000, 13 + 5 * cos(u), 5 * sin(u), 0], sp: [7 + 2 * cos(u), 3 * sin(u), 0], ch: [6, 3 * sin(u), 0], nk: [-7, -4 * sin(u), 0], hd: [-9, -5 * sin(u), 0], fL: { x: .080, z: .090, yaw: 12, lift: 0, pitch: 0 }, fR: { x: -.080, z: -.110, yaw: -16, lift: 0, pitch: 10 }, hL: 'grip', hR: 'grip' }); p.aL = { t: l, f: [-.55, -.15, .82], n: [.05, -1, -.1], pole: [1, -.4, -.4], on: 'root' }; p.aR = { t: r, f: [.55, -.15, .82], n: [-.05, -1, -.1], pole: [-1, -.4, -.4], on: 'root' }; return p; }

  // 時刻の付いた、短い動き（[秒, 姿勢, つなぎ方]）。はじめとおわりは、そのときの姿勢から・へ、なめらかにつなぐ（esc_hime.js の act）
  Object.assign(KEYS, {
    take: [[0, TK0], [.10, TK0], [.175, TK1, { e: 'o2' }], [.23, TK2, { e: 'i2' }], [.31, TK3, { e: 'o3' }], [.50, TK3]], parry: [[0, PA0], [.10, PA1, { e: 'i2' }], [.17, PA1], [.27, PA2, { e: 'o3' }], [.42, PA2]], swing: [[0, SW1], [.09, SW1], [.20, SW2, { e: 'o3' }], [.34, SW2]],
    throw: [[0, TH0], [.12, TH0], [.21, TH1, { e: 'i2' }], [.33, TH2, { e: 'o2' }], [.46, TH2]], cloak: [[0, F0], [.20, CK1, { e: 'o3' }], [.28, CK1], [.48, CK2, { e: 'o3' }], [.80, CK2]], pick: [[0, PK], [.18, PK], [.42, PK]],
    hit: [[0, HT1], [.10, HT1], [.30, HT2, { e: 'o2' }], [.62, HT2]], caught: [[0, HT1], [.12, HT1], [.38, KN0, { e: 'o2' }], [.80, KN, { e: 'i2' }], [.95, add(KN, { hip: [0, .010, 0, 0, 0, 0] })], [1.15, KN], [2.0, add(KN, { hd: [4, 0, 1], ch: [2, 0, 0] })], [4, add(KN, { hd: [4, 0, 1], ch: [2, 0, 0] })]]
  });
  return { B0, F0, FL, FR, AFL, AFR, BW, BW0, PR, LK, SD, SU, SU0, RC, KEYS, V, S, lerp, mk, add, arm, mix, weights, clip, breath, foot, shift, walk0, over, top, grip, kick, gait, trot, run, walk, CR, creep, JU, JD, LAND, EN, FEAR, KN, PK, CK2, TH0, HSL, HSR, CHR, drag, crank };
})();
