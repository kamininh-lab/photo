
// ============================================================
//  esc_hime_rig.js : 主人公の骨組み。姿勢の指定 → 骨の向き、髪・そで・マント・裳のゆれを、その場で計算する（2026-12-31）
//  ・もとは、姫の 3D モデルを作ったときの計算（3D モデルの 作成用/台本 の hm/motion.py）。同じ数、同じ順で書き直したもの。
//    できあいの動きを再生するのではなく、毎コマ計算するので、走る・しゃがむ・手をのばす先が、その場の動きにぴったり合い、布もそれに付いてくる
//  ・座標は、足もとが原点・+x が左手がわ・+y が上・+z が正面（m）
//    const R = HimeRig.create(表)      表 = モデル（data/hime.kvz）の中の rig（骨の名前・親・場所、ゆれるくさり）
//    R.solve(姿勢)                      体の骨（R.G 向き・R.W 場所）を決める
//    R.step(秒, 風, 足もとの速さの変わり)  くさりを進めて、すべての骨を決める　→　R.mats（描くときの行列。骨ごとに 16 個）
//  ・姿勢の書き方：root=[x,y,z,向き°] hip=[x,y,z,前かがみ,ひねり,かたむき] sp/ch/nk/hd=[前かがみ,ひねり,かたむき]
//    fL/fR={x,z,yaw,lift,pitch}  aL/aR=[[腕,重み]…]（腕={t 手首の場所, f 指の向き, n 手のひらの向き, pole ひじの向き, clav, on どの骨に付いて動くか}）  hL/hR=[[手の形,重み]…]  slide=[左,右] そで口のすべり
// ============================================================
const HimeRig = (() => {
  const RAD = Math.PI / 180, { sqrt, abs, min, max, sin, cos, acos, atan2 } = Math;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
  const nrm = a => { const l = len(a) + 1e-20; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const perp = (a, b) => mad(a, b, -dot(a, b));
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const sm = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  // ---- 向き（四元数 [x, y, z, w]） ----
  const qm = (a, b) => { const x = a[0], y = a[1], z = a[2], w = a[3], X = b[0], Y = b[1], Z = b[2], W = b[3]; return [w * X + x * W + y * Z - z * Y, w * Y - x * Z + y * W + z * X, w * Z + x * Y - y * X + z * W, w * W - x * X - y * Y - z * Z]; };
  const qc = a => [-a[0], -a[1], -a[2], a[3]];
  const qr = (q, v) => { const x = q[0], y = q[1], z = q[2], w = q[3], a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
  const qa = (ax, an) => { const s = sin(an / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, cos(an / 2)]; };
  const qe = (p, y, r) => qm(qa([0, 1, 0], y * RAD), qm(qa([1, 0, 0], p * RAD), qa([0, 0, 1], r * RAD)));
  const qn = q => { const l = sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
  const qs = (a, b, t) => {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } let p, q;
    if (d > .9995) { p = 1 - t; q = t * s; } else { const o = acos(d), n = sin(o); p = sin((1 - t) * o) / n; q = sin(t * o) / n * s; }
    return qn([a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q, a[3] * p + b[3] * q]);
  };
  const qmat = (X, Y, Z) => {                                   // 3 つの軸 → 向き
    const m = [[X[0], Y[0], Z[0]], [X[1], Y[1], Z[1]], [X[2], Y[2], Z[2]]], t = m[0][0] + m[1][1] + m[2][2]; let q;
    if (t > 0) { const s = sqrt(t + 1) * 2; q = [(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s, s / 4]; }
    else { const i = m[0][0] >= m[1][1] && m[0][0] >= m[2][2] ? 0 : m[1][1] >= m[2][2] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, s = sqrt(max(1e-12, 1 + m[i][i] - m[j][j] - m[k][k])) * 2; q = [0, 0, 0, 0]; q[i] = s / 4; q[j] = (m[j][i] + m[i][j]) / s; q[k] = (m[k][i] + m[i][k]) / s; q[3] = (m[k][j] - m[j][k]) / s; }
    return qn(q);
  };
  const bas = (x, y) => { const X = nrm(x), Y = nrm(perp(y, X)); return qmat(X, Y, crs(X, Y)); };
  const mapq = (x0, y0, x1, y1) => qm(bas(x1, y1), qc(bas(x0, y0)));
  const q2 = (a, b) => {                                        // a → b の、いちばん短い回し方
    a = nrm(a); b = nrm(b); const d = dot(a, b); if (d < -.9999) return qa(nrm(crs(a, abs(a[0]) < .9 ? [1, 0, 0] : [0, 1, 0])), Math.PI); const c = crs(a, b); return qn([c[0], c[1], c[2], 1 + d]);
  };
  const twist = (q, ax) => 2 * atan2(dot(q, ax), q[3]);
  const wrap = a => { const t = 2 * Math.PI; return ((a + Math.PI) % t + t) % t - Math.PI; };
  function ik2(a, t, la, lb, pole) {                            // 2 本の骨の、先を t へ
    let v = sub(t, a), d = len(v); const mx = (la + lb) * .9995, mn = abs(la - lb) + .02; if (d > mx) { v = [v[0] * mx / d, v[1] * mx / d, v[2] * mx / d]; d = mx; } if (d < mn) { v = nrm(v); v = [v[0] * mn, v[1] * mn, v[2] * mn]; d = mn; }
    const T = mad(a, v, 1), x = [v[0] / d, v[1] / d, v[2] / d], c = cl((la * la + d * d - lb * lb) / (2 * la * d), -1, 1), sn = sqrt(1 - c * c); let p = perp(pole, x); p = nrm(len(p) > 1e-4 ? p : perp([0, 0, -1], x));
    const e = [a[0] + x[0] * la * c + p[0] * la * sn, a[1] + x[1] * la * c + p[1] * la * sn, a[2] + x[2] * la * c + p[2] * la * sn]; return { u: nrm(sub(e, a)), f: nrm(sub(T, e)), ax: nrm(crs(p, x)), e, t: T };
  }

  // ---- 手の形（指ごとの、曲げる角度） ----
  const HANDS = {
    relax: { in: [18, 22, 12], mi: [22, 26, 14], ri: [26, 28, 16], li: [30, 30, 16], th: [12, 8, 10, 10], sp: 0 }, open: { in: [2, 5, 3], mi: [0, 4, 3], ri: [2, 5, 3], li: [5, 6, 4], th: [-6, -10, 0, 0], sp: 7 },
    flat: { in: [6, 8, 5], mi: [6, 8, 5], ri: [8, 9, 6], li: [10, 10, 6], th: [8, 2, 6, 6], sp: 0 }, soft: { in: [10, 14, 8], mi: [14, 17, 10], ri: [18, 20, 12], li: [20, 22, 12], th: [10, 4, 8, 8], sp: 1 },
    fist: { in: [76, 96, 56], mi: [80, 98, 58], ri: [82, 98, 58], li: [82, 95, 55], th: [48, 24, 34, 28], sp: 0 }, hold: { in: [30, 36, 22], mi: [32, 38, 24], ri: [35, 40, 25], li: [38, 40, 26], th: [14, 4, 14, 14], sp: 3 },
    cup: { in: [20, 24, 14], mi: [22, 26, 15], ri: [24, 28, 16], li: [26, 28, 16], th: [6, -2, 8, 8], sp: 1 }, clasp: { in: [38, 52, 26], mi: [40, 54, 28], ri: [42, 54, 28], li: [44, 52, 26], th: [20, 10, 16, 12], sp: 0 },
    offer: { in: [6, 10, 6], mi: [12, 15, 9], ri: [18, 20, 12], li: [22, 22, 13], th: [-4, -4, 6, 6], sp: 3 }, reach: { in: [-4, 8, 6], mi: [4, 14, 10], ri: [10, 20, 12], li: [14, 22, 14], th: [-10, -12, 4, 6], sp: 6 },
    pinch: { in: [48, 46, 22], mi: [56, 54, 28], ri: [64, 64, 34], li: [68, 64, 34], th: [36, 14, 20, 16], sp: 0 },
    grip: { in: [58, 78, 40], mi: [64, 82, 44], ri: [68, 84, 46], li: [70, 82, 44], th: [40, 18, 26, 20], sp: 0 }      // 短刀の柄をにぎる（この舞台で足した）
  };
  const FN = ['in', 'mi', 'ri', 'li'], SPR = { in: 1, mi: .25, ri: -.45, li: -1.15 };
  const handMix = L => { const o = { in: [0, 0, 0], mi: [0, 0, 0], ri: [0, 0, 0], li: [0, 0, 0], th: [0, 0, 0, 0], sp: 0 }; for (const [h, w] of L) { const q = typeof h === 'string' ? HANDS[h] : h; for (const f of FN) for (let i = 0; i < 3; i++) o[f][i] += q[f][i] * w; for (let i = 0; i < 4; i++) o.th[i] += q.th[i] * w; o.sp += q.sp * w; } return o; };

  function create(D) {
    const NM = D.names, PAR = D.par, WP = D.p, N = NM.length, IX = {}; NM.forEach((n, i) => { IX[n] = i; }); const NBD = IX.toeR + 1, P = n => WP[IX[n]], CHN = {}; for (const c of D.ch) CHN[c.n] = c;
    const OFF = WP.map((w, i) => PAR[i] < 0 ? w.slice() : sub(w, WP[PAR[i]]));
    // ---- 腕の、もとの向き ----
    const S2 = ['L', 'R'], DU = {}, DF = {}, INW = {}, BT = {}, SLU = {}, BZ = [0, 0, 1];
    for (const s of S2) { DU[s] = nrm(sub(P('fore' + s), P('arm' + s))); DF[s] = nrm(sub(P('hand' + s), P('fore' + s))); const c = nrm(crs(BZ, DF[s])), k = s === 'R' ? 1 : -1; INW[s] = nrm(perp([c[0] * k, c[1] * k, c[2] * k], DF[s])); BT[s] = nrm(perp(BZ, DF[s])); SLU[s] = nrm(perp(sub(CHN['sv' + s].tip, P('hand' + s)), DF[s])); }
    const Q = [], T = [], G = [], W = []; for (let i = 0; i < N; i++) { Q.push([0, 0, 0, 1]); T.push(null); G.push([0, 0, 0, 1]); W.push(WP[i].slice()); }
    const fkOne = i => { const p = PAR[i], t = T[i], o = t ? [OFF[i][0] + t[0], OFF[i][1] + t[1], OFF[i][2] + t[2]] : OFF[i]; if (p < 0) { G[i] = Q[i]; W[i] = o; } else { G[i] = qm(G[p], Q[i]); W[i] = mad(W[p], qr(G[p], o), 1); } };
    const fk = () => { for (let i = 0; i < NBD; i++) fkOne(i); };
    const ID = [0, 0, 0, 1];
    function fingers(s, h) {
      const d = DF[s], n = INW[s], ax = nrm(crs(d, n)), sw = nrm(crs(d, BT[s])); for (const f of FN) for (let k = 0; k < 3; k++) { let q = qa(ax, h[f][k] * RAD); if (!k && h.sp) q = qm(qa(sw, h.sp * SPR[f] * RAD), q); Q[IX[f + (k + 1) + s]] = q; }
      const dt = nrm(sub(P('th2' + s), P('th1' + s))), v = nrm(mad([n[0] * .55, n[1] * .55, n[2] * .55], BT[s], -.84)), fx = nrm(crs(dt, v)), op = nrm(crs(BT[s], n)), t = h.th; Q[IX['th1' + s]] = qm(qa(op, t[0] * RAD), qa(fx, t[1] * RAD)); Q[IX['th2' + s]] = qa(fx, t[2] * RAD); Q[IX['th3' + s]] = qa(fx, t[3] * RAD);
    }
    const at = (on, q) => { const i = IX[on]; return mad(W[i], qr(G[i], sub(q, WP[i])), 1); }, dr = (on, v) => qr(G[IX[on]], v), miss = {};
    // 姿勢 → 体の骨
    function solve(p) {
      for (let i = 0; i < NBD; i++) { Q[i] = ID; T[i] = null; }
      const r = p.root, h = p.hip, iR = IX.root, iH = IX.hips; T[iR] = [r[0], r[1], r[2]]; Q[iR] = qa([0, 1, 0], r[3] * RAD); T[iH] = [h[0], h[1], h[2]]; Q[iH] = qe(h[3], h[4], h[5]); Q[IX.spine] = qe(...p.sp); Q[IX.chest] = qe(...p.ch); Q[IX.neck] = qe(...p.nk); Q[IX.head] = qe(...p.hd); fk();
      const rq = Q[iR];
      for (const s of S2) {                                     // 脚：足首の場所から、ひざを決める
        const k = s === 'L' ? 1 : -1, f = p['f' + s], Fp = P('foot' + s), fy = f.yaw || 0, pi = f.pitch || 0, base = mad(T[iR], qr(rq, [f.x, f.lift || 0, f.z]), 1), yq = qm(rq, qa([0, 1, 0], fy * RAD)), R = qm(yq, qa([1, 0, 0], pi * RAD)), ct = [.049 * k, 0, .016], pv = pi > 0 ? [.049 * k, .004, .066] : [.049 * k, 0, -.050], g = mad(base, qr(yq, sub(pv, ct)), 1), an = mad(g, qr(R, sub(Fp, pv)), 1), pole = qr(qm(rq, qa([0, 1, 0], (fy + (f.po || 0)) * RAD)), [.10 * k, 0, 1]);
        const a = IX['thigh' + s], b = IX['shin' + s], c = IX['foot' + s], q = ik2(W[a], an, len(sub(WP[b], WP[a])), len(sub(Fp, WP[b])), pole), X = [1, 0, 0], Gt = mapq(nrm(sub(WP[b], WP[a])), X, q.u, q.ax), Gs = mapq(nrm(sub(Fp, WP[b])), X, q.f, q.ax); Q[a] = qm(qc(G[iH]), Gt); Q[b] = qm(qc(Gt), Gs); Q[c] = qm(qc(Gs), R); Q[IX['toe' + s]] = qa(X, (f.toe !== undefined ? f.toe : pi > 0 ? -pi * .9 : 0) * RAD); miss['f' + s] = len(sub(an, q.t));
      }
      for (const s of ['R', 'L']) {                             // 腕：手首の場所と、手の向きから
        const k = s === 'L' ? 1 : -1, L = p['a' + s], ia = IX['arm' + s], ie = IX['fore' + s], ih = IX['hand' + s], ic = IX['clav' + s], ich = IX.chest; let wr = [0, 0, 0], pole = [0, 0, 0], H = null, cx0 = 0, cx1 = 0;
        for (const [a, w] of L) {
          if (!w) continue; const on = a.on || 'chest', ho = a.ho || on, pv = nrm(dr(a.po || 'chest', a.pole || [.35 * k, -.2, -1])), f = nrm(dr(ho, a.f)), n = nrm(perp(dr(ho, a.n), f)), h_ = mapq(DF[s], INW[s], f, n); let q = at(on, a.t); if (a.c) { const c = a.c, o = [0, 1, 2].map(i => BT[s][i] * c[0] + DF[s][i] * c[1] + INW[s][i] * c[2]); q = sub(q, qr(h_, o)); }
          wr = mad(wr, q, w); pole = mad(pole, pv, w); if (a.clav) { cx0 += a.clav[0] * w; cx1 += a.clav[1] * w; } if (!H) H = [h_[0] * w, h_[1] * w, h_[2] * w, h_[3] * w]; else { const e = H[0] * h_[0] + H[1] * h_[1] + H[2] * h_[2] + H[3] * h_[3] < 0 ? -w : w; for (let i = 0; i < 4; i++) H[i] += h_[i] * e; }
        }
        H = qn(H); let c3 = [0, 0, 0], q = null, Gc = null; const la = len(sub(WP[ie], WP[ia])), lb = len(sub(WP[ih], WP[ie]));
        for (let it = 0; it < 3; it++) { Q[ic] = qe(...c3); Gc = qm(G[ich], Q[ic]); q = ik2(mad(W[ic], qr(Gc, OFF[ia]), 1), wr, la, lb, pole); const uu = qr(qc(G[ich]), q.u), el = Math.asin(cl(uu[1], -1, 1)) / RAD; c3 = [0, -k * (14 * uu[2] * sm(.1, .9, abs(uu[2])) + cx1), k * (22 * sm(-45, 65, el) + cx0)]; }
        const u = q.u, fd = q.f, ax = q.ax, hd = qr(H, DF[s]), bd = acos(cl(dot(fd, hd), -1, 1)) / RAD; if (bd > 68) H = qm(qa(nrm(crs(hd, fd)), (bd - 68) * .72 * RAD), H);      // 手首は 68 度より、あまり曲げない
        const Ga = mapq(DU[s], nrm(crs(DU[s], BZ)), u, ax), Gf0 = mapq(DF[s], nrm(crs(DF[s], BZ)), fd, ax), tw = cl(wrap(twist(qm(qc(Gf0), H), DF[s])), -2.6, 2.6), Gf = qm(Gf0, qa(DF[s], tw * .55)); Q[ia] = qm(qc(Gc), Ga); Q[ie] = qm(qc(Ga), Gf); Q[ih] = qm(qc(Gf), H);
        const sw = qm(qc(Gc), qm(q2(qr(Gc, DU[s]), u), Gc)); Q[IX['swg' + s]] = sw; Q[IX['sho' + s]] = qs(ID, sw, .5); Q[IX['elb' + s]] = qs(ID, Q[ie], .5);
        const Gs = qm(Gc, sw), b0 = qr(Gf0, SLU[s]), gd = perp([0, -1, 0], fd), ds = perp(mad(gd, b0, .22), fd); Q[IX['slv' + s]] = qm(qc(Gs), mapq(DF[s], SLU[s], fd, perp(ds, fd))); Q[IX['slh' + s]] = qs(ID, Q[IX['slv' + s]], .5); fingers(s, handMix(p['h' + s])); miss['a' + s] = len(sub(wr, q.t));
        const sl = p.slide ? p.slide[s === 'L' ? 0 : 1] : 0, v = sl ? qr(qc(Gs), [-fd[0] * sl, -fd[1] * sl, -fd[2] * sl]) : null; T[IX['slv' + s]] = v; T[IX['slh' + s]] = v ? [v[0] * .5, v[1] * .5, v[2] * .5] : null;
      }
      fk();
    }

    // ============================================================
    //  ゆれる布と髪：くさりの点を、ばね・風・体や床への当たり・となりとのつながりで動かす
    // ============================================================
    const T_ = 1, H_ = 2, L_ = 4, A_ = 8, S_ = 16, CAP = [], cap = (b0, p0, b1, p1, r0, r1, g) => CAP.push([IX[b0], p0, IX[b1], p1, r0, r1, g]);
    for (const k of [1, -1]) { cap('hips', [.034 * k, .775, .018], 'spine', [.030 * k, .875, .022], .066, .056, T_); cap('spine', [.030 * k, .875, .022], 'chest', [.036 * k, 1.000, .020], .056, .066, T_); cap('chest', [.036 * k, 1.000, .020], 'chest', [.036 * k, 1.055, -.010], .066, .052, T_); }
    cap('chest', [-.082, 1.066, -.022], 'chest', [.082, 1.066, -.022], .046, .046, T_); cap('neck', [0, 1.09, -.016], 'head', [0, 1.17, -.016], .042, .042, T_); cap('head', [0, 1.285, -.034], 'head', [0, 1.250, -.010], .112, .100, H_);
    for (const [s, k] of [['L', 1], ['R', -1]]) { cap('thigh' + s, P('thigh' + s), 'shin' + s, P('shin' + s), .058, .046, L_); cap('shin' + s, P('shin' + s), 'foot' + s, P('foot' + s), .046, .040, L_); cap('foot' + s, [.050 * k, .036, -.035], 'toe' + s, [.049 * k, .028, .080], .038, .034, L_); cap('arm' + s, P('arm' + s), 'fore' + s, P('fore' + s), .046, .044, A_); cap('fore' + s, P('fore' + s), 'hand' + s, P('hand' + s), .042, .032, A_); }
    cap('hips', [0, .770, .012], 'hips', [0, .450, .004], .112, .205, S_);
    // くさりの表。k ばね・c 止まりやすさ・g 体の向きの残り方・mx 曲がりの限り（度）・w 風の受け方・mg すき間・mask 当たる所・fl 床
    const CL = [], ch = (n, k, c, g, mx, w, mg, mask) => { const q = CHN[n], f = (a, i) => Array.isArray(a) ? a[min(i, a.length - 1)] : a, b = q.b; CL.push({ n, b, par: PAR[b[0]], pt: b.map(i => WP[i]).concat([q.tip]), k: b.map((_, i) => f(k, i)), c: b.map((_, i) => f(c, i)), g: b.map((_, i) => f(g, i)), mx: b.map((_, i) => f(mx, i) * RAD), w, mg, mask, rw: q.rw }); };
    for (let i = 0; i < 12; i++) ch('sk' + i, [170, 120, 95, 80], [15, 11, 9.5, 8.5], [.35, .55, .70, .80], [26, 24, 22, 22], .8, .016, L_);
    for (const s of S2) { for (const i of [0, 1, 2]) ch('cp' + s + i, [150, 105, 85, 70], [13, 10.5, 9, 8], [.30, .60, .78, .86], [24, 26, 26, 28], 1.2, .014, T_); for (const i of [3, 4, 5]) ch('cp' + s + i, [170, 150, 125, 105], [15, 13, 11.5, 10], [.90, .92, .94, .95], i === 4 ? [60, 45, 40, 40] : [150, 60, 45, 45], 1.1, .030, T_ | A_ | S_); }
    for (const s of S2) { ch('hs' + s, [260, 190, 150], [17, 14, 12], [.30, .55, .70], [20, 24, 28], .7, .010, T_ | A_); for (const i of [0, 1]) ch('hb' + s + i, [300, 240], [18, 15], [.12, .20], [12, 16], .6, .010, T_); }
    ch('hbC', [300, 240], [18, 15], [.12, .20], [12, 16], .6, .010, T_);
    for (const s of S2) { ch('sv' + s, [150, 110], [11, 9.5], [.93, .96], [150, 150], 1.0, .030, T_ | S_); ch('tas' + s, [140, 100], [8, 7], [.90, .95], [40, 40], .9, .006, T_); ch('cb' + s, [120, 95, 80], [9, 8, 7], [.75, .85, .92], [40, 45, 50], .9, .006, 0); }
    for (const n of ['A', 'B']) ch('ct' + n, [120, 95, 80], [9, 8, 7], [.75, .88, .94], [50, 50, 55], .9, .006, 0);
    const nC = CL.length, cS = [0]; for (const c of CL) cS.push(cS[cS.length - 1] + c.b.length + 1); const nP = cS[nC], nK = CAP.length, F = n => new Float64Array(n);
    const PT = [], pK = F(nP), pC = F(nP), pG = F(nP), pM = F(nP), pL = F(nP), pD = F(nP * 3), pW = F(nP), pMg = F(nP * nK), pMask = new Int32Array(nP), pUp = F(nP), seg = (p, a, b) => { const ab = sub(b, a); return cl(dot(sub(p, a), ab) / max(dot(ab, ab), 1e-12), 0, 1); };
    CL.forEach((c, ci) => { PT.push(...c.pt); for (let i = 0; i < c.b.length; i++) { const q = cS[ci] + i + 1, d = sub(c.pt[i + 1], c.pt[i]), l = len(d); pK[q] = c.k[i]; pC[q] = c.c[i]; pG[q] = c.g[i]; pM[q] = c.mx[i]; pL[q] = l; pD[q * 3] = d[0] / l; pD[q * 3 + 1] = d[1] / l; pD[q * 3 + 2] = d[2] / l; pMask[q] = c.mask; pW[q] = c.w * (i + 1) / c.b.length; pUp[q] = c.n[0] === 's' && c.n[1] === 'k' ? .35 : 1;
      CAP.forEach((k, j) => { const p = c.pt[i + 1], t = seg(p, k[1], k[3]), n = mad(k[1], sub(k[3], k[1]), t); pMg[q * nK + j] = c.n.slice(0, 2) === 'cp' && '345'.includes(c.n[3]) && k[6] === A_ ? c.mg : min(c.mg, len(sub(p, n)) - (k[4] + (k[5] - k[4]) * t)); }); } });
    const cB0 = CAP.map(c => c[0]), cB1 = CAP.map(c => c[2]), cP0 = CAP.map(c => sub(c[1], WP[c[0]])), cP1 = CAP.map(c => sub(c[3], WP[c[2]])), ci_ = {}; CL.forEach((c, i) => { ci_[c.n] = i; });
    // 横のつながり（裳と、マント）
    const LK = [], link = (a, b, lo, hi, st) => { for (let l = 1; l <= 4; l++) { const i = cS[ci_[a]] + l, j = cS[ci_[b]] + l, d = len(sub(PT[i], PT[j])); LK.push([i, j, d * lo, d * hi, st * .5]); } };
    for (let i = 0; i < 12; i++) link('sk' + i, 'sk' + (i + 1) % 12, .80, 1.10, .35); for (const s of S2) { link(`cp${s}0`, `cp${s}1`, .70, 1.06, .35); link(`cp${s}1`, `cp${s}2`, .55, 1.06, .35); link(`cp${s}3`, `cp${s}5`, .55, 2.4, .35); link(`cp${s}5`, `cp${s}4`, .55, 2.4, .35); }
    const nLk = LK.length, lkI = new Int32Array(nLk * 2), lkV = F(nLk * 3); LK.forEach((l, i) => { lkI[i * 2] = l[0]; lkI[i * 2 + 1] = l[1]; lkV[i * 3] = l[2]; lkV[i * 3 + 1] = l[3]; lkV[i * 3 + 2] = l[4]; });
    // 上に重なる布は、下の布の面より外へ
    const FO = [], follow = (n, lv, chains, gap) => {
      const q = cS[ci_[n]] + lv, X = PT[q]; let best = null; for (const [a, b] of chains) { const ia = cS[ci_[a]], ib = cS[ci_[b]]; for (let l = 0; l < cS[ci_[a] + 1] - ia - 1; l++) {
        const A = PT[ia + l], B = PT[ib + l], C = PT[ia + l + 1], E = PT[ib + l + 1], M = [0, 1, 2].map(i => (A[i] + B[i] + C[i] + E[i]) / 4), e1 = [0, 1, 2].map(i => (B[i] + E[i] - A[i] - C[i]) / 2), e2 = [0, 1, 2].map(i => (C[i] + E[i] - A[i] - B[i]) / 2), m = nrm(crs(e2, e1)), d = sub(X, M), u = dot(d, e1) / dot(e1, e1), v = dot(d, e2) / dot(e2, e2), h = dot(d, m), o = m[0] * M[0] + m[2] * (M[2] + .01) > 0 ? 1 : -1, w = max(abs(u) - .5, 0) * len(e1) + max(abs(v) - .5, 0) * len(e2) + .2 * abs(h);
        if (!best || w < best[0]) best = [w, ia + l, ib + l, cl(u, -.5, .5) + .5, cl(v, -.5, .5) + .5, o, h * o]; } } FO.push([q, best[1], best[2], best[3], best[4], best[5], min(gap, best[6])]);
    }, SKQ = []; for (let i = 0; i < 12; i++) SKQ.push(['sk' + i, 'sk' + (i + 1) % 12]);
    for (const s of S2) { for (const i of [0, 1, 2]) for (const l of [1, 2, 3, 4]) follow('cp' + s + i, l, SKQ, .030); for (const l of [1, 2, 3]) follow('cb' + s, l, [[`cp${s}0`, `cp${s}1`]], .010); } for (const n of ['ctA', 'ctB']) for (const l of [1, 2, 3]) follow(n, l, SKQ, .022);
    // 根もとが布のふちに付いて動くくさり（マントの下の段）
    const PQ = {}; CL.forEach((c, i) => c.b.forEach((b, j) => { PQ[b] = cS[i] + j; })); const RW = CL.map(c => c.rw ? c.rw.map(([j, w]) => ({ j, w, q: j < NBD ? -1 : PQ[j], p: sub(c.pt[0], WP[j]) })) : null);
    // 裳は、いつも脚を包む（大きく足を出す・かかとをはね上げるとき、足が布から出ない）。くさりごとに、もとの立ち方での外向きへ、同じ高さの脚より外へ出す。モデルに付いていた動きでは、はたらかない（この舞台で足した）
    const SKO = []; for (let i = 0; i < 12; i++) { const a = cS[ci_['sk' + i]], q = PT[a + 4]; SKO.push([a, nrm([q[0], 0, q[2]])]); } const LEG = CAP.map((k, j) => k[6] === L_ ? j : -1).filter(j => j >= 0);
    const X = F(nP * 3), X0 = F(nP * 3), V = F(nP * 3), Xs = F(nP * 3), OQ = F(nP * 4), A = F(nK * 3), B = F(nK * 3), gA = F(NBD * 4), wA = F(NBD * 3), gB = F(NBD * 4), wB = F(NBD * 3), Gi = F(NBD * 4), Wi = F(NBD * 3), sk = { floor: .012, first: true, leg: .024, push: 0 };
    const PTf = F(nP * 3); PT.forEach((p, i) => { PTf[i * 3] = p[0]; PTf[i * 3 + 1] = p[1]; PTf[i * 3 + 2] = p[2]; });
    const snap = (g, w) => { for (let i = 0; i < NBD; i++) { const a = G[i], b = W[i]; g[i * 4] = a[0]; g[i * 4 + 1] = a[1]; g[i * 4 + 2] = a[2]; g[i * 4 + 3] = a[3]; w[i * 3] = b[0]; w[i * 3 + 1] = b[1]; w[i * 3 + 2] = b[2]; } };
    const t1 = F(3), t2 = F(3), q0 = F(4), gp = F(4), gy = F(4);
    const rot = (g, o, v, k, r) => { const x = g[o], y = g[o + 1], z = g[o + 2], w = g[o + 3], a = v[k], b = v[k + 1], c = v[k + 2], tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); r[0] = a + w * tx + y * tz - z * ty; r[1] = b + w * ty + z * tx - x * tz; r[2] = c + w * tz + x * ty - y * tx; };
    // u = 前のコマ（gA）と いま（gB）のあいだの割合、dt = 進める秒
    function sub1(u, dt, wx, wy, wz) {
      const floor = sk.floor; for (let i = 0; i < NBD; i++) { const o = i * 4, a = gA, b = gB, s = a[o] * b[o] + a[o + 1] * b[o + 1] + a[o + 2] * b[o + 2] + a[o + 3] * b[o + 3] < 0 ? -u : u, v = 1 - u, x = a[o] * v + b[o] * s, y = a[o + 1] * v + b[o + 1] * s, z = a[o + 2] * v + b[o + 2] * s, w = a[o + 3] * v + b[o + 3] * s, l = 1 / sqrt(x * x + y * y + z * z + w * w); Gi[o] = x * l; Gi[o + 1] = y * l; Gi[o + 2] = z * l; Gi[o + 3] = w * l; const p = i * 3; Wi[p] = wA[p] * v + wB[p] * u; Wi[p + 1] = wA[p + 1] * v + wB[p + 1] * u; Wi[p + 2] = wA[p + 2] * v + wB[p + 2] * u; }
      for (let k = 0; k < 4; k++) gy[k] = Gi[k];                 // 体ぜんたいの向き（骨 0 = root）
      for (let j = 0; j < nK; j++) { rot(Gi, cB0[j] * 4, cP0[j], 0, t1); const a = cB0[j] * 3, b = cB1[j] * 3; A[j * 3] = Wi[a] + t1[0]; A[j * 3 + 1] = Wi[a + 1] + t1[1]; A[j * 3 + 2] = Wi[a + 2] + t1[2]; rot(Gi, cB1[j] * 4, cP1[j], 0, t2); B[j * 3] = Wi[b] + t2[0]; B[j * 3 + 1] = Wi[b + 1] + t2[1]; B[j * 3 + 2] = Wi[b + 2] + t2[2]; }
      X0.set(X);
      for (let c = 0; c < nC; c++) {
        const C = CL[c], a = cS[c], e = cS[c + 1], p = C.par, a3 = a * 3; if (!RW[c]) { const r = C.r0 || (C.r0 = sub(C.pt[0], WP[p])); rot(Gi, p * 4, r, 0, t1); X[a3] = Wi[p * 3] + t1[0]; X[a3 + 1] = Wi[p * 3 + 1] + t1[1]; X[a3 + 2] = Wi[p * 3 + 2] + t1[2]; }
        else { let x = 0, y = 0, z = 0; for (const m of RW[c]) { if (m.q < 0) { rot(Gi, m.j * 4, m.p, 0, t1); const o = m.j * 3; x += m.w * (Wi[o] + t1[0]); y += m.w * (Wi[o + 1] + t1[1]); z += m.w * (Wi[o + 2] + t1[2]); } else { rot(OQ, m.q * 4, m.p, 0, t1); const o = m.q * 3; x += m.w * (X[o] + t1[0]); y += m.w * (X[o + 1] + t1[1]); z += m.w * (X[o + 2] + t1[2]); } } X[a3] = x; X[a3 + 1] = y; X[a3 + 2] = z; }
        for (let k = 0; k < 4; k++) gp[k] = Gi[p * 4 + k];
        for (let i = a + 1; i < e; i++) {
          const o = i * 3, h = o - 3, gk = pG[i], L = pL[i], K = pK[i], Cc = pC[i], w = pW[i]; rot(gp, 0, pD, o, t1); rot(gy, 0, pD, o, t2); const r0 = t1[0], r1 = t1[1], r2 = t1[2]; let x = r0 * (1 - gk) + t2[0] * gk, y = r1 * (1 - gk) + t2[1] * gk, z = r2 * (1 - gk) + t2[2] * gk, l = 1 / (sqrt(x * x + y * y + z * z) + 1e-9); x *= l; y *= l; z *= l;
          V[o] += (K * (X[h] + x * L - X[o]) - Cc * V[o] + wx * w) * dt; V[o + 1] += (K * (X[h + 1] + y * L - X[o + 1]) - Cc * V[o + 1] + wy * w * (wy > 0 ? pUp[i] : 1)) * dt; V[o + 2] += (K * (X[h + 2] + z * L - X[o + 2]) - Cc * V[o + 2] + wz * w) * dt; X[o] += V[o] * dt; X[o + 1] += V[o + 1] * dt; X[o + 2] += V[o + 2] * dt;
          let bx = X[o] - X[h], by = X[o + 1] - X[h + 1], bz = X[o + 2] - X[h + 2]; l = 1 / (sqrt(bx * bx + by * by + bz * bz) + 1e-9); bx *= l; by *= l; bz *= l;      // 長さと、曲がりの限り
          const d = cl(x * bx + y * by + z * bz, -1, 1); if (d < cos(pM[i])) { const an = acos(d), m = pM[i] / an, sn = sin(an), w1 = sin((1 - m) * an) / sn, w2 = sin(m * an) / sn; bx = x * w1 + bx * w2; by = y * w1 + by * w2; bz = z * w1 + bz * w2; } X[o] = X[h] + bx * L; X[o + 1] = X[h + 1] + by * L; X[o + 2] = X[h + 2] + bz * L;
          const dd = r0 * bx + r1 * by + r2 * bz; if (dd < -.9999) { q0[0] = 1; q0[1] = q0[2] = q0[3] = 0; } else { q0[0] = r1 * bz - r2 * by; q0[1] = r2 * bx - r0 * bz; q0[2] = r0 * by - r1 * bx; q0[3] = 1 + dd; l = 1 / sqrt(q0[0] * q0[0] + q0[1] * q0[1] + q0[2] * q0[2] + q0[3] * q0[3]); q0[0] *= l; q0[1] *= l; q0[2] *= l; q0[3] *= l; }
          const g0 = gp[0], g1 = gp[1], g2 = gp[2], g3 = gp[3], qx = q0[0], qy = q0[1], qz = q0[2], qw = q0[3], oq = (i - 1) * 4; OQ[oq] = gp[0] = qw * g0 + qx * g3 + qy * g2 - qz * g1; OQ[oq + 1] = gp[1] = qw * g1 - qx * g2 + qy * g3 + qz * g0; OQ[oq + 2] = gp[2] = qw * g2 + qx * g1 - qy * g0 + qz * g3; OQ[oq + 3] = gp[3] = qw * g3 - qx * g0 - qy * g1 - qz * g2;
        }
      }
      for (let it = 0; it < 3; it++) {
        for (let j = 0; j < nLk; j++) { const a = lkI[j * 2] * 3, b = lkI[j * 2 + 1] * 3, x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2], l = sqrt(x * x + y * y + z * z) + 1e-9, lo = lkV[j * 3], hi = lkV[j * 3 + 1], e = l < lo ? l - lo : l > hi ? l - hi : 0; if (e) { const m = e / l * lkV[j * 3 + 2]; X[a] += x * m; X[a + 1] += y * m; X[a + 2] += z * m; X[b] -= x * m; X[b + 1] -= y * m; X[b + 2] -= z * m; } }
        for (let c = 0; c < nC; c++) for (let i = cS[c] + 1; i < cS[c + 1]; i++) {
          const o = i * 3, mk = pMask[i]; if (mk) for (let j = 0; j < nK; j++) { const k = CAP[j]; if (!(mk & k[6])) continue; const j3 = j * 3, ax = B[j3] - A[j3], ay = B[j3 + 1] - A[j3 + 1], az = B[j3 + 2] - A[j3 + 2], px = X[o] - A[j3], py = X[o + 1] - A[j3 + 1], pz = X[o + 2] - A[j3 + 2], t = cl((px * ax + py * ay + pz * az) / (ax * ax + ay * ay + az * az + 1e-12), 0, 1), dx = px - ax * t, dy = py - ay * t, dz = pz - az * t, rr = k[4] + (k[5] - k[4]) * t + pMg[i * nK + j], l2 = dx * dx + dy * dy + dz * dz; if (rr > 0 && l2 < rr * rr && l2 > 1e-12) { const m = rr / sqrt(l2) - 1; X[o] += dx * m; X[o + 1] += dy * m; X[o + 2] += dz * m; } }
          if (X[o + 1] < floor) X[o + 1] = floor;
        }
        for (const [a, d0] of SKO) {
          rot(gy, 0, d0, 0, t1); const dx = t1[0], dz = t1[2]; for (let i = a + 1; i < a + 5; i++) {
            const o = i * 3, y = X[o + 1]; let need = -9; for (const j of LEG) { const A3 = j * 3, k = CAP[j], ya = A[A3 + 1], yb = B[A3 + 1], pa = A[A3] * dx + A[A3 + 2] * dz, pb = B[A3] * dx + B[A3 + 2] * dz; if (abs(y - ya) < .07) need = max(need, pa + k[4]); if (abs(y - yb) < .07) need = max(need, pb + k[5]); if ((y - ya) * (y - yb) < 0) { const u = (y - ya) / (yb - ya); need = max(need, pa + (pb - pa) * u + k[4] + (k[5] - k[4]) * u); } }
            const e = need + sk.leg - (X[o] * dx + X[o + 2] * dz); if (e > 0) { const m = min(e, .06); X[o] += dx * m; X[o + 2] += dz * m; sk.push = max(sk.push, e); }
          }
        }
        for (const f of FO) {
          const i = f[0] * 3, a = f[1] * 3, b = f[2] * 3, u = f[3], v = f[4], o = f[5], w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v, ax = X[a], ay = X[a + 1], az = X[a + 2], cx = X[a + 3], cy = X[a + 4], cz = X[a + 5], bx = X[b], by = X[b + 1], bz = X[b + 2], dx = X[b + 3], dy = X[b + 4], dz = X[b + 5];
          const e0 = (bx + dx - ax - cx) * .5, e1 = (by + dy - ay - cy) * .5, e2 = (bz + dz - az - cz) * .5, g0 = (cx + dx - ax - bx) * .5, g1 = (cy + dy - ay - by) * .5, g2 = (cz + dz - az - bz) * .5; let n0 = (g1 * e2 - g2 * e1) * o, n1 = (g2 * e0 - g0 * e2) * o, n2 = (g0 * e1 - g1 * e0) * o; const l = 1 / (sqrt(n0 * n0 + n1 * n1 + n2 * n2) + 1e-12); n0 *= l; n1 *= l; n2 *= l;
          const d = (X[i] - (ax * w0 + bx * w1 + cx * w2 + dx * w3)) * n0 + (X[i + 1] - (ay * w0 + by * w1 + cy * w2 + dy * w3)) * n1 + (X[i + 2] - (az * w0 + bz * w1 + cz * w2 + dz * w3)) * n2; if (d < f[6]) { const m = f[6] - d; X[i] += n0 * m; X[i + 1] += n1 * m; X[i + 2] += n2 * m; }
        }
        for (let c = 0; c < nC; c++) for (let i = cS[c] + 1; i < cS[c + 1]; i++) { const o = i * 3, h = o - 3, x = X[o] - X[h], y = X[o + 1] - X[h + 1], z = X[o + 2] - X[h + 2], l = pL[i] / (sqrt(x * x + y * y + z * z) + 1e-9); X[o] = X[h] + x * l; X[o + 1] = X[h + 1] + y * l; X[o + 2] = X[h + 2] + z * l; }
      }
      const iv = 1 / dt; for (let i = 0; i < nP * 3; i++) V[i] = cl((X[i] - X0[i]) * iv, -6, 6);
    }
    // くさりの点の場所 → くさりの骨の向き。すべての骨の行列も作る
    const mats = new Float32Array(N * 16);
    function finish(Y) {
      for (let c = 0; c < nC; c++) {
        const C = CL[c], o = cS[c]; let g = G[C.par], x; if (!RW[c]) x = mad(W[C.par], qr(g, sub(C.pt[0], WP[C.par])), 1); else { x = [0, 0, 0]; for (const m of RW[c]) x = mad(x, mad(W[m.j], qr(G[m.j], m.p), 1), m.w); }
        for (let k = 0; k < C.b.length; k++) { const i = (o + k + 1) * 3, d = [Y[i] - Y[i - 3], Y[i + 1] - Y[i - 2], Y[i + 2] - Y[i - 1]], r = qr(g, [pD[i], pD[i + 1], pD[i + 2]]), n = qm(q2(r, d), g), b = C.b[k]; G[b] = n; W[b] = x; g = n; x = mad(x, qr(n, sub(C.pt[k + 1], C.pt[k])), 1); }
      }
      for (let i = 0; i < N; i++) { const q = G[i], x = q[0], y = q[1], z = q[2], w = q[3], o = i * 16, p = WP[i], t = W[i], m = mats, a = 1 - 2 * (y * y + z * z), b = 2 * (x * y + z * w), c = 2 * (x * z - y * w), d = 2 * (x * y - z * w), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z + x * w), g = 2 * (x * z + y * w), h = 2 * (y * z - x * w), k = 1 - 2 * (x * x + y * y); m[o] = a; m[o + 1] = b; m[o + 2] = c; m[o + 4] = d; m[o + 5] = e; m[o + 6] = f; m[o + 8] = g; m[o + 9] = h; m[o + 10] = k; m[o + 12] = t[0] - (a * p[0] + d * p[1] + g * p[2]); m[o + 13] = t[1] - (b * p[0] + e * p[1] + h * p[2]); m[o + 14] = t[2] - (c * p[0] + f * p[1] + k * p[2]); m[o + 15] = 1; }
    }
    // もとの立ち方（腕を開いた姿）から、いまの姿勢へ着せる。はじめに 1 度だけ
    function dress(p, n = 90) {
      solve(p); const Q1 = Q.slice(0, NBD), T1 = T.slice(0, NBD), set = u => { for (let i = 0; i < NBD; i++) { Q[i] = qs(ID, Q1[i], u); T[i] = T1[i] ? [T1[i][0] * u, T1[i][1] * u, T1[i][2] * u] : null; } fk(); };
      X.set(PTf); V.fill(0); set(0); snap(gB, wB); for (let i = 1; i < n; i++) { gA.set(gB); wA.set(wB); set(sm(0, .75, i / (n - 1))); snap(gB, wB); for (let s = 0; s < 4; s++) sub1((s + 1) / 4, 1 / 240, 0, 0, 0); }
      Xs.set(X); sk.first = false; finish(X);
    }
    // 1 コマ進める。solve のあとに呼ぶ。wind = 風（m/s²）、dv = 足もとの速さの変わり（m/s。急に動きだすと、布がおくれる）
    function step(dt, wind, dv) {
      if (sk.first) { snap(gB, wB); X.set(PTf); V.fill(0); sk.first = false; } gA.set(gB); wA.set(wB); snap(gB, wB); if (dt <= 0) { finish(Xs); return; }
      if (dv) for (let i = 0; i < nP; i++) if (pK[i]) { V[i * 3] = cl(V[i * 3] - dv[0], -6, 6); V[i * 3 + 1] = cl(V[i * 3 + 1] - dv[1] * (dv[1] < 0 ? pUp[i] : 1), -6, 6); V[i * 3 + 2] = cl(V[i * 3 + 2] - dv[2], -6, 6); }
      const n = cl(Math.round(dt * 240), 1, 14), h = min(dt / n, 1 / 200), w = wind || [0, 0, 0]; for (let s = 0; s < n; s++) sub1((s + 1) / n, h, w[0], w[1], w[2]);
      const k = 1 - Math.exp(-dt / .014); for (let i = 0; i < nP * 3; i++) Xs[i] += (X[i] - Xs[i]) * k; finish(Xs);
    }
    // 体の向きが急に変わったとき（場所を移したとき）：布も、いっしょに回す
    function turn(rad) { const c = cos(rad), s = sin(rad); for (const Y of [X, Xs, V]) for (let i = 0; i < nP * 3; i += 3) { const x = Y[i], z = Y[i + 2]; Y[i] = c * x + s * z; Y[i + 2] = -s * x + c * z; } sk.first = false; }
    const R = { N, NBD, IX, NM, WP, PAR, Q, T, G, W, mats, miss, CL, DU, DF, INW, BT, sk, solve, step, dress, turn, finish, X, V, Xs, at, dr, cS, PT, FO, LK, snapNow: () => { snap(gB, wB); gA.set(gB); wA.set(wB); }, point: (n, p) => at(n, p) };
    return R;
  }
  return { create, HANDS, dot, crs, len, nrm, mad, sub, perp, sm, cl, qm, qc, qr, qa, qe, qs, qn, bas, mapq, q2, ik2, RAD };
})();
