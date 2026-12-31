
// ============================================================
//  esc_hime_knife.js : お守りの短刀（柄・刃・鞘・お守り・房）の形と、ゆれ（2026-12-31）
//  ・いつもは、左の腰（紅い帯ひもの所）に差している。使うとき（受け流す・柄で打つ・はらう・見張りが近い）だけ、右手にある
//  ・形は、ここで数から作る（絵や 3D のデータは使わない）。向きの決まり：z = 刃先の方、x = 刃のある方、y = 刃の横の面。原点 = にぎる所のまん中
//  ・柄は白い鮫皮に紅の菱巻き、金具は服の飾りと同じ金、鞘は濃い藍の塗り。柄頭のひもに、白いお守りと紅い房がさがる（1 人称のときの短刀と同じ取り合わせ。作り手の解釈）
//  ・刃は人に向けない。ゲームの中の働きは esc_game.js（ESC_BL）のまま
// ============================================================
const HimeKnife = (() => {
  const { sin, cos, abs, min, max, hypot, sqrt, PI } = Math, TAU = 2 * PI;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const oct = n => { const s = abs(n[0]) + abs(n[1]) + abs(n[2]) || 1; let x = n[0] / s, y = n[1] / s; if (n[2] < 0) { const a = (1 - abs(y)) * (x < 0 ? -1 : 1), b = (1 - abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } return [x, y]; };

  // ============================================================
  //  材料。色は服の飾りにそろえる（s1・s2 = 影の色のかけ算、ink = 線の色）
  // ============================================================
  const GOLD = { kind: 3, tint: [.898, .714, .522], hi: [1, .875, .682], s1: [.817, .758, .737], s2: [.581, .506, .526], ink: [.50, .35, .27] };
  const MAT = {
    ito: { kind: 0, tint: [.62, .095, .165], hi: [1.2, 1.2, 1.2], s1: [.66, .52, .66], s2: [.44, .32, .48], ink: [.27, .03, .09] },
    same: { kind: 0, tint: [.945, .915, .870], hi: [1.05, 1.06, 1.08], s1: [.80, .775, .885], s2: [.60, .565, .745], ink: [.27, .03, .09] },
    gold: GOLD, blade: { kind: 0, tint: [.60, .66, .80], hi: [1.1, 1.1, 1.1], s1: [.70, .74, .86], s2: [.46, .50, .66], ink: [.17, .18, .32], ao: 0 }, edge: { kind: 0, tint: [.90, .945, 1], hi: [1, 1, 1], s1: [.80, .84, .94], s2: [.60, .66, .84], ink: [.17, .18, .32], ao: 0 },
    saya: { kind: 4, tint: [.170, .150, .300], hi: [.66, .66, .92], s1: [.62, .60, .78], s2: [.42, .40, .60], ink: [.05, .04, .11], edge: .46, gap: .25, ao: .4 },
    cloth: { kind: 0, tint: [.985, .965, .930], hi: [1.02, 1.03, 1.05], s1: [.80, .775, .885], s2: [.60, .565, .745], ink: [.36, .28, .42] },
    hasu: { kind: 0, tint: [.86, .66, .32], hi: [1.1, 1.1, 1.1], s1: [.80, .72, .74], s2: [.62, .54, .60], ink: [.40, .26, .12], ao: 0 },
    fusa: { kind: 0, tint: [.56, .080, .150], hi: [1.25, 1.2, 1.2], s1: [.64, .50, .66], s2: [.42, .30, .48], ink: [.25, .03, .08] },
  };
  const NAMES = Object.keys(MAT), PART = { ito: 0, same: 0, gold: 32, blade: 64, edge: 64, saya: 96, cloth: 128, hasu: 128, fusa: 160 };      // 線画のための部品の番号（半分の細かさの数でも、別々に見分けられる間をあける）

  // ============================================================
  //  形を組む
  // ============================================================
  function build() {
    const F = [], L = { P: [], N: [], C: [], J: [], I: [] }, N0 = { P: [], O: [], A: [], G: [], J: [] };      // F = 面（材料ごと）、L = 輪かく線、N0 = 点
    // pts の立体を足す。j = 骨の番号、w = 線の太さ、ang = かどとみなす角（cos）
    function put(pts, faces, mat, j, o = {}) {
      const fn = faces.map(f => { let n = [0, 0, 0]; for (let i = 1; i < f.length - 1; i++) n = add(n, crs(sub(pts[f[i]], pts[f[0]]), sub(pts[f[i + 1]], pts[f[0]]))); return n; });
      let vol = 0; faces.forEach((f, i) => { vol += dot(pts[f[0]], fn[i]); }); const flip = vol < 0; if (flip) { faces = faces.map(f => f.slice().reverse()); fn.forEach((n, i) => { fn[i] = [-n[0], -n[1], -n[2]]; }); }
      const at = pts.map(() => []); faces.forEach((f, i) => f.forEach(v => at[v].push(i))); const un = fn.map(nrm), ca = o.ang === undefined ? .60 : o.ang, G = [((PART[mat] + (o.id || 0)) & 255), 255, Math.round(255 * (o.ink === undefined ? .8 : o.ink)), Math.round(255 * (o.rim === undefined ? .6 : o.rim))];
      faces.forEach((f, i) => {
        const id = f.map(v => { let n = [0, 0, 0]; for (const k of at[v]) if (dot(un[k], un[i]) > ca) n = add(n, fn[k]); N0.P.push(pts[v]); N0.O.push(oct(nrm(n))); N0.A.push(o.ao ? Math.round(255 * o.ao(pts[v])) : 255); N0.G.push(G); N0.J.push(j); return N0.P.length - 1; }), q = NAMES.indexOf(o.two && i >= o.two[0] ? o.two[1] : mat), T = F[q] || (F[q] = []);      // two = [何番めの面から, 別の材料]
        for (let k = 1; k < id.length - 1; k++) T.push(id[0], id[k], id[k + 1]);
      });
      if (o.line === 0) return; const b = L.P.length, ink = MAT[mat].ink.map(v => Math.round(v * 255)), w = Math.round(127 * (o.line || .62));
      pts.forEach((p, v) => { let n = [0, 0, 0]; for (const k of at[v]) n = add(n, fn[k]); L.P.push(p); L.N.push(oct(nrm(n))); L.C.push([...ink, w]); L.J.push(j); }); faces.forEach(f => { for (let k = 1; k < f.length - 1; k++) L.I.push(b + f[0], b + f[k + 1], b + f[k]); });
    }
    // 輪をつないだ筒。R = [[z, rx, ry, cx, cy], …]、n = 輪の点の数、e = 角ばり（2 = だ円）
    function loft(R, n, mat, j, o = {}) {
      const P = [], Q = [], e = 2 / (o.e || 2), pw = v => (v < 0 ? -1 : 1) * Math.pow(abs(v), e); for (const [z, rx, ry, cx = 0, cy = 0] of R) for (let i = 0; i < n; i++) { const a = TAU * i / n; P.push([cx + rx * pw(cos(a)), cy + ry * pw(sin(a)), z]); }
      for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; Q.push([a, b, b + n, a + n]); } const top = (R.length - 1) * n; Q.push(Array.from({ length: n }, (_, i) => n - 1 - i), Array.from({ length: n }, (_, i) => top + i)); put(P, Q, mat, j, o);
    }
    const SORI = z => -.0055 * Math.pow(max(0, z - .06) / .23, 2);                       // 反り
    // ---- 柄（骨 0）----
    loft([[-.0530, .0092, .0070], [-.0500, .0102, .0078], [-.0200, .0095, .0073], [.0200, .0095, .0073], [.0500, .0104, .0080], [.0535, .0104, .0080]], 14, 'ito', 0); const fat = z => 1 + .08 * max(0, (abs(z) - .02) / .03);
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const z = -.0400 + i * .0200, h = .0074, w = .0048, y = (u, q) => s * (.0073 * sqrt(max(0, 1 - (u / .0095) * (u / .0095))) * fat(q) + .0009); put([[0, y(0, z - h), z - h], [w, y(w, z), z], [0, y(0, z + h), z + h], [-w, y(w, z), z], [0, y(0, z) + s * .0003, z], [0, 0, z]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [1, 0, 5], [2, 1, 5], [3, 2, 5], [0, 3, 5]], 'same', 0, { ang: .2, line: 0, id: 8, ink: .55, rim: .2 }); }
    loft([[-.0635, .0064, .0048], [-.0625, .0096, .0072], [-.0590, .0112, .0088], [-.0530, .0112, .0088], [-.0520, .0102, .0079]], 14, 'gold', 0);                   // 柄頭
    loft([[.0525, .0105, .0081], [.0533, .0117, .0091], [.0590, .0119, .0093], [.0598, .0109, .0084]], 14, 'gold', 0);                                      // 縁
    { const P = [], Q = [], n = 10, m = 5, r = .0052, t = .0014; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = TAU * i / n, b = TAU * k / m, q = r + t * cos(b); P.push([q * cos(a), t * sin(b), -.0675 + q * sin(a)]); } for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) Q.push([i * m + k, i * m + (k + 1) % m, ((i + 1) % n) * m + (k + 1) % m, ((i + 1) % n) * m + k]); put(P, Q, 'gold', 0, { ang: -.5, line: .35, id: 8 }); }      // ひもを通す環
    // ---- はばきと刃（骨 0）----
    loft([[.0592, .0108, .0042], [.0600, .0114, .0046], [.0755, .0112, .0042], [.0765, .0104, .0034]], 10, 'gold', 0, { e: 4, ang: .5, id: 16 });
    {
      const Z = [.0755, .105, .145, .185, .225, .250, .266, .277, .2845, .2885], P = [], Q = [], E = [], n = 6;      // 断面 = 刃先・しのぎ・棟
      Z.forEach((z, i) => { const k = (z - .0755) / .213, w = .0212 - .0042 * k, tip = i < 5 ? 0 : Math.pow((z - .225) / .0635, 1.9), back = -w * .5, edge = w * .5 - (w * .985) * tip, t = .0026 * (1 - .35 * k) * (1 - .92 * tip), sh = back + (edge - back) * .40, c = SORI(z); P.push([edge + c, 0, z], [sh + c, t, z], [back + c, t * .72, z], [back + c - .0005, 0, z], [back + c, -t * .72, z], [sh + c, -t, z]); });
      for (let i = 0; i < Z.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; (k === 0 || k === 5 ? E : Q).push([a, b, b + n, a + n]); } const top = (Z.length - 1) * n; Q.push([5, 4, 3, 2, 1, 0], [0, 1, 2, 3, 4, 5].map(v => v + top)); put(P, Q.concat(E), 'blade', 0, { ang: .955, line: .50, rim: 1, two: [Q.length, 'edge'] });
    }
    // ---- 鞘（骨 1）----
    { const Z = [.0635, .090, .125, .160, .195, .230, .262, .280]; loft(Z.map((z, i) => [z, .0158 - .0026 * (i / 7), .0098 - .0014 * (i / 7), SORI(z)]), 14, 'saya', 1, { e: 2.3 }); }
    loft([[.0602, .0150, .0092], [.0607, .0168, .0108], [.0690, .0168, .0108], [.0697, .0156, .0097]], 14, 'gold', 1, { e: 2.3 });                                    // 鯉口
    loft([[.2760, .0134, .0085, SORI(.276)], [.2768, .0144, .0096, SORI(.277)], [.2925, .0134, .0088, SORI(.292)], [.2958, .0098, .0062, SORI(.295)], [.2966, .0040, .0026, SORI(.296)]], 14, 'gold', 1, { e: 2.3 });      // こじり
    for (const z of [.0835, .0885, .0935]) loft([[z - .0023, .0150, .0092], [z - .0014, .0170, .0111], [z + .0014, .0170, .0111], [z + .0023, .0150, .0092]], 14, 'fusa', 1, { line: .4, id: z > .09 ? 8 : z > .085 ? 0 : 16 });      // 下げ緒
    // ---- お守り（骨 2。原点 = 環、−y = さがる方）----
    for (const s of [1, -1]) put([[s * .0012, 0, .0011], [s * .0036, 0, .0011], [s * .0036, 0, -.0011], [s * .0012, 0, -.0011], [s * .0050, -.0300, .0011], [s * .0074, -.0300, .0011], [s * .0074, -.0300, -.0011], [s * .0050, -.0300, -.0011]], [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]], 'fusa', 2, { line: .35, id: 24 });
    { const X = [[-.0125, -.0270], [.0125, -.0270], [.0180, -.0350], [.0180, -.0775], [.0165, -.0790], [-.0165, -.0790], [-.0180, -.0775], [-.0180, -.0350]], P = [], n = 8; for (const [z, k] of [[.0040, .90], [.0024, 1], [-.0024, 1], [-.0040, .90]]) for (const [x, y] of X) P.push([x * k, -.0540 + (y + .0540) * k, z]); const Q = [[7, 6, 5, 4, 3, 2, 1, 0], [0, 1, 2, 3, 4, 5, 6, 7].map(v => v + 24)]; for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) Q.push([r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i]); put(P, Q, 'cloth', 2, { ang: .8 }); }
    // 金の蓮（花びら 5 枚）と、口のむすび
    for (const s of [1, -1]) { for (let i = 0; i < 5; i++) { const a = (i - 2) * .60, l = .0128 - abs(i - 2) * .0012, w = .0036, d = [sin(a), cos(a)], q = [cos(a), -sin(a)], o = [0, -.0640], z = s * (.0044 + .0004 * (2 - abs(i - 2))), pt = (u, v) => [o[0] + d[0] * u + q[0] * v, o[1] + d[1] * u + q[1] * v, z]; put([pt(0, 0), pt(l * .55, w), pt(l, 0), pt(l * .55, -w), [o[0], o[1], z - s * .0008]], s > 0 ? [[0, 3, 2, 1], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]] : [[0, 1, 2, 3], [1, 0, 4], [2, 1, 4], [3, 2, 4], [0, 3, 4]], 'hasu', 2, { ang: .9, line: 0, id: 8 + 8 * (i & 1), ink: .7, rim: 0 }); } }
    put([[-.0085, -.0285, .0052], [.0085, -.0285, .0052], [.0085, -.0325, .0052], [-.0085, -.0325, .0052], [-.0085, -.0285, -.0052], [.0085, -.0285, -.0052], [.0085, -.0325, -.0052], [-.0085, -.0325, -.0052]], [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]], 'fusa', 2, { line: .35, id: 24 });
    // ---- 房（骨 3。原点 = お守りの下のはし）----
    const down = (R, n, mat, j, o) => { const P = [], Q = []; for (const [y, r, q = r] of R) for (let i = 0; i < n; i++) { const a = TAU * i / n; P.push([r * cos(a), -y, q * sin(a)]); } for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; Q.push([a, b, b + n, a + n]); } const top = (R.length - 1) * n; Q.push(Array.from({ length: n }, (_, i) => n - 1 - i), Array.from({ length: n }, (_, i) => top + i)); put(P, Q, mat, j, o); };
    down([[-.002, .0011], [.0070, .0011]], 6, 'fusa', 3, { line: .3, id: 24 }); down([[.0050, .0022], [.0062, .0040], [.0092, .0040], [.0104, .0024]], 10, 'gold', 3, { line: .45 }); down([[.0100, .0026], [.0125, .0044], [.0190, .0046], [.0400, .0062], [.0560, .0070]], 12, 'fusa', 3, { line: .5, ao: p => p[1] < -.030 ? 1 : .9 });

    // ---- 数の列にする ----
    const st = 36, n = N0.P.length, b = new ArrayBuffer(n * st), f = new Float32Array(b), u = new Uint8Array(b); for (let i = 0; i < n; i++) { const q = i * 9, r = i * st; f.set(N0.P[i], q); f.set(N0.O[i], q + 3); u.set([255, N0.A[i], 255, 255], r + 20); u.set(N0.G[i], r + 24); u.set([N0.J[i], 0, 0, 0], r + 28); u.set([255, 0, 0, 0], r + 32); }
    const I = [], groups = []; NAMES.forEach((k, i) => { if (F[i]) { groups.push({ x: Object.assign({}, MAT[k]), name: k, two: 0, t: -1, uv: [[0, 0], [1, 1]], a: [I.length, F[i].length] }); for (const v of F[i]) I.push(v); } });
    const sl = 32, m = L.P.length, c = new ArrayBuffer(m * sl), g = new Float32Array(c), w = new Uint8Array(c); for (let i = 0; i < m; i++) { const q = i * 8, r = i * sl; g.set(L.P[i], q); g.set(L.N[i], q + 3); w.set(L.C[i], r + 20); w.set([L.J[i], 0, 0, 0], r + 24); w.set([255, 0, 0, 0], r + 28); }
    return { b, st, I: new Uint32Array(I), groups, L: { b: c, st: sl, I: new Uint32Array(L.I) } };
  }

  // ============================================================
  //  置き場所とゆれ。R = 骨（esc_hime_rig.js）。場所は、足もとからの長さ
  // ============================================================
  const K = {
    // 右手の骨から見た、にぎる所と向き（指の先の方 = 刃のある方、手のひらの方 = 横の面）
    hand: { o: [-.0214, -.0441, -.004], z: [0, 0, 1], x: [-.722, -.692, 0] },
    // 腰の骨から見た、差している所：柄を前の上へ、鞘を後ろの下へ
    hip: { o: [.119, .146, .046], z: [.20, -.70, -.69], x: [0, .69, -.70] },
    mats: new Float32Array(64), on: false, k: 0, sheath: 0, p1: null, p2: null, v1: [0, 0, 0], v2: [0, 0, 0], at: [0, 0, 0], tip: [0, 0, 0], mid: [0, 0, 0], ch: [0, 0, 0],
  };
  const L1 = .055, L2 = .034, set = (i, o, x, y, z) => { K.mats.set([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, o[0], o[1], o[2], 1], i * 16); };
  function frameOf(R, qr, i, d) { const q = R.G[i], p = R.W[i], o = qr(q, d.o), z = nrm(qr(q, d.z)); let x = qr(q, d.x); x = nrm(add(x, z, -dot(x, z))); return { o: [p[0] + o[0], p[1] + o[1], p[2] + o[2]], x, y: crs(z, x), z }; }
  // k = 右手にある割合（0〜1）、sheath = 1 なら鞘ごと手にある（はじまりの場面）、feet = 足もとの場所（ゆれは、城の中の場所で計算する）
  function step(R, qr, dt, k, sheath, feet, wind) {
    const h = frameOf(R, qr, 24, K.hand), w = frameOf(R, qr, 1, K.hip), out = k < .5; let d = out ? w : h; if (out && k > 0 && !sheath) { const s = .17 * (k * 2) * (k * 2); d = { o: add(w.o, w.z, -s), x: w.x, y: w.y, z: w.z }; }      // 抜くときは、鞘から柄の方へすべり出てから、手に入る
    set(0, d.o, d.x, d.y, d.z); const s = sheath > .5 ? d : w; set(1, s.o, s.x, s.y, s.z); K.k = k; K.at = add(d.o, d.z, -.0725); K.mid = add(d.o, d.z, .175); K.tip = add(d.o, d.z, .285);
    // さがる物：2 つの重りを、ひもの長さで結ぶ
    const A = add(feet, K.at), out3 = nrm(sub([K.at[0], 0, K.at[2]], [R.W[1][0], 0, R.W[1][2]])); if (!K.p1 || hypot(...sub(K.p1, A)) > .5 || !(dt > 0)) { if (!K.p1 || dt > 0) { K.p1 = add(A, [0, -L1, 0]); K.p2 = add(K.p1, [0, -L2, 0]); K.v1 = [0, 0, 0]; K.v2 = [0, 0, 0]; } }
    else {
      const n = max(1, Math.ceil(dt / .009)), q = dt / n, a0 = K.a0 || A, damp = Math.exp(-q * 3.2); for (let i = 1; i <= n; i++) {
        const a = a0.map((v, j) => v + (A[j] - v) * i / n), o1 = K.p1, o2 = K.p2; let p1 = o1.map((v, j) => v + K.v1[j] * damp * q + (j === 1 ? -9.8 : wind[j] * .5) * q * q), p2 = o2.map((v, j) => v + K.v2[j] * damp * q + (j === 1 ? -9.8 : wind[j]) * q * q);
        for (let r = 0; r < 3; r++) { p1 = add(a, nrm(sub(p1, a)), L1); if (out) p1 = keep(p1, R, feet, 1); const e = sub(p2, p1), l = hypot(...e) || 1, c = (l - L2) / l; p1 = add(p1, e, c * .25); p2 = add(p2, e, -c * .75); if (out) p2 = keep(p2, R, feet, 1.03); } p1 = add(a, nrm(sub(p1, a)), L1); p2 = add(p1, nrm(sub(p2, p1)), L2);
        K.v1 = sub(p1, o1).map(v => max(-6, min(6, v / q))); K.v2 = sub(p2, o2).map(v => max(-6, min(6, v / q))); K.p1 = p1; K.p2 = p2;
      }
    }
    K.a0 = A; const face = out ? out3 : d.y, up1 = nrm(sub(A, K.p1)), B = add(A, up1, -.0790), hang = (i, o, up) => { let z = nrm(add(face, up, -dot(face, up))); if (!(hypot(...z) > .5)) z = d.y; set(i, o, crs(up, z), up, z); }; hang(2, sub(A, feet), up1); const up2 = nrm(sub(K.p1, K.p2)); hang(3, sub(B, feet), up2); K.ch = sub(add(A, up1, -.054), feet);
  }
  // 腰に差しているとき、体と裳の内がわへ入らないように（だ円の外へ出す）
  function keep(p, R, feet, m) { const h = R.W[1], q = R.G[1], x = p[0] - feet[0] - h[0], y = p[1] - feet[1] - h[1], z = p[2] - feet[2] - h[2], r = (.108 + .10 * max(0, .12 - y)) * m, l = hypot(x, z); return l < r && l > 1e-5 ? [p[0] + x * (r / l - 1), p[1], p[2] + z * (r / l - 1)] : p; }
  return Object.assign(K, { build, step, reset() { K.p1 = null; K.a0 = null; }, MAT, NAMES });
})();
