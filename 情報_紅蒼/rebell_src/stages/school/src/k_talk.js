'use strict';
// ============================================================
//  k_talk.js : 会話の枠・校内放送・二人のひとこと・見せ場で立たせる道具
//    talk([[だれ, 顔, '1 行め\n2 行め', {…}], …], おわったとき)   止まって聞く会話（ST.cine = 2）。クリック・Enter・Space・E・A で送る。Enter を長く押すと、とばす
//      だれ: K 紅・A 蒼・B 昔の四角（名のる前）・S 四角・N 地の文・W 何も言わない（{ t 秒 } だけ、動きを見せる）
//      （表情・口・しぐさの仕組みは k_acts.js。k, a, fk, fa に書ける形も、そちらの はじめに）
//      {…}: cam カメラ（'two' 二人・'k'・'a' ひとり・'b' 少年・[目 x,y,z, 見る点 x,y,z, 視野]・関数 t→{eye,yaw,pitch,fov}） / k, a, b その行の動き / fk, fa, fb 3D の顔（fb = 少年。書かなければ、会話の絵の顔に合わせる） / lk 見る所 / ev(とばしたか) 合図 / auto 秒 で自分から進む
//    say([[だれ, 顔, 文], …], { pr, foot, then })                  遊びながら出る言葉。S = 校内放送の枠（上）、K・A = ひとこと（下）
//    stagePut・stageGo・stageAct                                     見せ場で、二人を立たせる・歩かせる・しぐさ
// ============================================================
const WHO = { K: { nm: '紅', c: '#ff7d9c' }, A: { nm: '蒼', c: '#7cc6ff' }, S: { nm: '四角', c: '#ffcf70', past: 1 }, B: { nm: '？？？', c: '#dbe5ff', past: 1, f: 'S' }, N: { nm: '', c: '#9fdcff' }, W: { nm: '', c: '#fff' } };
const TALK = { L: null, i: 0, t: 0, n: 0, full: '', w: 0, then: null, sh: null, st: 0, hold: 0, lt: null };
const faceOf = (w, f) => FACE[(WHO[w].f || w) + '_' + f] || FACE[(WHO[w].f || w) + '_smile'] || '';

// ---------- 会話 ----------
function talk(L, then, o) {
  vqClear(); TALK.L = L.filter(Boolean); TALK.i = -1; TALK.then = then || null; TALK.o = o || {}; TALK.hold = 0; TALK.sh = null; if (!TALK.o.stage) pairPose(); if (!CINE || !CINE.talk) cine({ T: 1e9, talk: 1, cam: talkCam }); CINE.cam = talkCam; document.body.classList.add('talk'); $('cut').classList.remove('on'); IN.q = {}; talkNext();
}
function talkNext() {
  const T = TALK; if (!T.L) return; T.i++; T.t = 0; if (T.i >= T.L.length) { talkEnd(); return; } const l = T.L[T.i], w = l[0], o = l[3] || {}, b = $('box');
  for (const [q, i] of [['k', 0], ['a', 1]]) { const me = w === (i ? 'A' : 'K'), f = o['f' + q] || (me ? faceBy(w, l[1], l[2]) : null); if (o[q]) actSet(i, o[q]); else actNext(i); headSet(i, o['h' + q]); H[i].say = me ? sayLip(l[2], o) : null; if (f) faceSet(i, f); else faceHear(i); } BOY.say = (w === 'S' || w === 'B') && BOY.on ? sayLip(l[2], o) : null; BOY.mood = o.fb || (w === 'S' || w === 'B' ? ({ smile: 'smile', serious: 'serious', shout: 'shout' })[l[1]] || null : null); if (o.b) boyAct(o.b); if (o.lk !== undefined) talkLook(o.lk);
  if (o.ev) o.ev(false); if (T.L === null) return; const s = o.cam || (T.sh ? T.nr || null : 'two'); if (s) { const S = shotOf(s), q = shotNarrow(S, w, (T.L[T.i + 1] || [])[0]); T.nr = q !== S && !Array.isArray(s) && typeof s !== 'function' ? s : null; if (!(q !== S && T.sh && q.who !== undefined && q.who === T.sh.who)) { T.sh = q; T.st = 0; } }
  if (w === 'W') { b.classList.remove('on'); T.w = o.t || 1; T.full = ''; T.n = 0; return; } T.w = 0;
  const W = WHO[w]; b.className = 'on typing' + (w === 'N' ? ' cap' : '') + (W.past ? ' past' : ''); b.style.setProperty('--bc', W.c); if (w !== 'N') { const u = faceOf(w, l[1]), im = b.children[0]; if (im.dataset.u !== u.slice(-60)) { im.src = u; im.dataset.u = u.slice(-60); } b.children[1].textContent = o.nm || W.nm; }
  T.full = kfill(l[2]); T.n = 0; T.k = w; b.children[2].innerHTML = T.full.split('\n').map(() => '<span><b></b><i></i></span>').join(''); talkType();
}
function talkType() { const E = $('box').children[2].children; let n = Math.floor(TALK.n); TALK.full.split('\n').forEach((s, i) => { const v = s.slice(0, Math.max(0, n)); n -= s.length; if (!E[i]) return; const [a, b] = E[i].children; if (a.textContent !== v || !v && !b.textContent) { a.textContent = v; b.textContent = s.slice(v.length); } }); }
function talkTick(dt) {
  const T = TALK; if (!T.L) return; T.t += dt; T.st += dt; const l = T.L[T.i], o = l[3] || {}, N = T.full.replace(/\n/g, '').length;
  const held = keys.Enter || keys.NumpadEnter || (IN.pb && IN.pb[1]); T.hold = held ? T.hold + dt : 0; $('skip').style.setProperty('--h', clamp(T.hold / 0.8, 0, 1).toFixed(2)); if (T.hold > 0.8) { talkSkip(); return; }
  if (T.w > 0) { if (T.t >= T.w) talkNext(); return; }
  if (T.n < N) { const a = Math.floor(T.n / 3); T.n = Math.min(N, T.n + dt * 40); if (Math.floor(T.n / 3) !== a && T.k !== 'N') sfx('ty' + T.k); talkType(); if (T.n >= N) $('box').classList.remove('typing'); } else if (o.auto && T.t > o.auto) talkNext(); else if (IN.bot && T.t > (IN.bot.rd ? 1.0 + N * 0.085 : 0.25)) talkNext();
}
// 送る：字が出きっていなければ、ぜんぶ出す
function talkPush() { const T = TALK; if (!T.L || T.w > 0) return; const N = T.full.replace(/\n/g, '').length; if (T.t < 0.12) return; if (T.n < N) { T.n = N; talkType(); $('box').classList.remove('typing'); return; } sfx('tynx'); talkNext(); }
function talkSkip() { const T = TALK, L = T.L; if (!L) return; for (let i = T.i + 1; i < L.length; i++) { const o = L[i][3]; if (o && o.ev) o.ev(true); if (T.L !== L) return; } T.i = L.length; talkEnd(); }
function talkEnd() { const T = TALK, f = T.then; actEnd(); T.L = null; T.then = null; $('box').classList.remove('on'); document.body.classList.remove('talk'); $('skip').style.setProperty('--h', 0); for (const h of H) { h.mood = null; h.lk = null; } STG.M[0] = STG.M[1] = null; if (CINE && CINE.talk) { CINE.end = null; cineEnd(); } camReset(); if (f) f(); stageFree(); }
// 見せ場が終わったら、決めポーズの「待ち」をといて、すぐ動けるようにする（歩いている途中で、会話をとばしたときも）
function stageFree() { if (TALK.L || DUO.stage || ST.cine === 2) return; for (const h of H) if (h.on && h.g && h.st === 'act' && (h.g.m.id === 'idle' || !STG.M[h.i] && (h.g.m.id === 'walk' || h.g.m.id === 'run')) && h.lock > 0.3) withHero(h, () => { h.lock = 0; hGo('loco'); hPlay('idle', { fade: 0.25 }); }); }
function talkLook(l) { const k = H[0].P, a = H[1].P, b = typeof BOY !== 'undefined' ? BOY : null; H[0].lk = l === 'each' ? [a.x, a.y + 1.3, a.z] : l === 'b' && b ? [b.x, b.y + 1.57, b.z] : Array.isArray(l) ? l : null; H[1].lk = l === 'each' ? [k.x, k.y + 1.3, k.z] : l === 'b' && b ? [b.x, b.y + 1.57, b.z] : Array.isArray(l) ? l : null; }
// 会話のはじめ：二人をならばせて、少しだけ、たがいの方へ向ける
function pairPose() {
  const L = H[ACT], m = H[ACT ^ 1]; if (L.PL.hid) withHero(L, hideOut); for (const h of H) { h.hidden = false; if (h.PL.dead) plRaise(h, 0.4); } if (Math.hypot(L.P.x - m.P.x, L.P.z - m.P.z) > 2.1 || Math.hypot(L.P.x - m.P.x, L.P.z - m.P.z) < 0.55 || Math.abs(L.P.y - m.P.y) > 0.5) { m.ai.si = undefined; mateNear(m, true, true); }
  const y = L.P.by, o = angD(Math.atan2(m.P.x - L.P.x, -(m.P.z - L.P.z)), y), s = o >= 0 ? 1 : -1; L.P.by = y + 0.36 * s; m.P.by = y - 0.36 * s; for (const h of H) h.by0 = undefined;
}

// ---------- 会話のカメラ ----------
function shotTry(c, t, a0, R, dy, fov, W, pen, hd, h2) {                      // 中心 c のまわりで、壁にじゃまされない向きをさがす
  let b = null, bs = -1; const wp = hd ? shotWpn() : []; for (const o of [0, 0.35, -0.35, 0.75, -0.75, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5, Math.PI]) { const a = a0 + o, e = [c[0] + Math.sin(a) * R, c[1] + dy, c[2] - Math.cos(a) * R], h = rayHit(c[0], c[1] + dy - 0.1, c[2], e[0], e[1], e[2], 1), k = h > 0.999 ? 1 : Math.max(0.28, h - 0.16 / R), g = [c[0] + (e[0] - c[0]) * k, e[1], c[2] + (e[2] - c[2]) * k], bl = shotBlock(c, e, h, W) + (pen ? pen(a) : 0) + shotEdge(g, hd, wp) + shotEdge(g, h2, wp) * 0.4 + shotOb(g, hd), s = h - Math.abs(o) * 0.16 - bl; if (s > bs) { bs = s; b = { e: g, t, fov }; } if (h > 0.98 && !bl) break; } return b;
}
// カメラと、うつしたい人のあいだに、ほかの人の頭が入るか（W = ほかの人の [x, z]）
function shotBlock(c, e, h, W) { let b = 0; const dx = (e[0] - c[0]) * h, dz = (e[2] - c[2]) * h, l = dx * dx + dz * dz || 1; for (const w of W || []) { const t = ((w[0] - c[0]) * dx + (w[1] - c[2]) * dz) / l; if (t > 0.12 && t < 1.25 && Math.hypot(c[0] + dx * t - w[0], c[2] + dz * t - w[1]) < 0.24 + 0.22 * Math.min(t, 1)) b = 0.55; } return b; }
// 当たり判定のない、目かくしになる物（灯・マイク・花・緞帳）。[x0, y0, z0, x1, y1, z1]
let _ob = null;
function shotObs() {
  if (_ob) return _ob; if (LAMPS.length < 5) return []; const c = (x, z, r, a, b) => _ob.push([x - r, a, z - r, x + r, b, z + r]); _ob = []; for (const L of LAMPS) c(L.p[0], L.p[2], 0.34, L.p[1] - 0.05, L.p[1] + 1.02);
  const s = DR.stage; if (s) { c(s[0] + 2.25, s[2] + 0.5, 0.06, s[1] + 1.0, s[1] + 1.42); for (const k of [-3.4, 3.4]) c(s[0] + 3.0, s[2] + k, 0.42, s[1], s[1] + 1.55); _ob.push([s[0] + 3.92, s[1] - 1, s[2] - 10.1, s[0] + 4.9, s[1] + 3.7, s[2] + 10.1]); } return _ob;
}
// a → b の線が、はじめて物に入る割合（入らなければ 1）。no = 数えない灯
function obHit(a, b, no) {
  let best = 1; const dx = b[0] - a[0] || 1e-9, dy = b[1] - a[1] || 1e-9, dz = b[2] - a[2] || 1e-9; for (const [i, q] of shotObs().entries()) { if (i === no || Math.abs(q[0] - a[0]) > 7 || Math.abs(q[2] - a[2]) > 24) continue; let t0 = 0, t1 = 1; for (const [o, d, m, n] of [[a[0], dx, q[0], q[3]], [a[1], dy, q[1], q[4]], [a[2], dz, q[2], q[5]]]) { const u = (m - o) / d, v = (n - o) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t0 <= t1 && t0 < best) best = t0; } return best;
}
function shotOb(e, hd) {
  let b = 0; for (const q of hd || []) if (obHit(e, q) < 1) b = 0.62; for (const q of shotObs()) { const d = Math.hypot(e[0] - clamp(e[0], q[0], q[3]), e[1] - clamp(e[1], q[1], q[4]), e[2] - clamp(e[2], q[2], q[5])); if (d < 0.34) b = Math.max(b, 0.45 * (1 - d / 0.34) + 0.1); } return b;
}
// 武器の点（柄と刃）を、これから立つ所での場所にして返す
const WPT = [[[0, 0, 0.2, 0.02], [0, 0, 0.33, 0.02], [0, 0, 0.46, 0.05], [0, 0, 0.58, 0.06], [0, 0, 0.64, 0.02], [0, 0, 0.70, 0.01], [-0.06, -0.1, 0.56, 0.08], [-0.12, -0.2, 0.55, 0.09], [-0.18, -0.3, 0.5, 0.08], [-0.24, -0.4, 0.45, 0.07], [-0.36, -0.58, 0.3, 0.05]], [[0, 0, 0.1, 0.02], [0, 0, 0.35, 0.02], [0, 0, 0.6, 0.02]]];      // 4 つめ = 太さ
function shotWpn() {
  const R = [], K = HR.K; for (const h of H) { const g = h.g; if (!g || !g.f.m || g.vis === false || h.bare || h.PL.wep === 2) continue; let w = g.wI; if (h.st === 'act' && ['down', 'win', 'guard', 'stance'].includes(g.m.id)) { K.use(g.f); w = K.byName[h.i ? 'katana' : 'scythe'].w; } if (!w || Math.abs(w[0]) + Math.abs(w[1]) + Math.abs(w[2]) < 0.05) continue;
    const m = g.f.m, k = Math.hypot(m[0], m[1], m[2]), p = shotAt(h.i), s = Math.sin(p.by) * k, c = Math.cos(p.by) * k; for (const q of WPT[h.i]) { const x = w[0] * q[0] + w[4] * q[1] + w[8] * q[2] + w[12], y = w[1] * q[0] + w[5] * q[1] + w[9] * q[2] + w[13], z = w[2] * q[0] + w[6] * q[1] + w[10] * q[2] + w[14]; R.push([p.x + z * s - x * c, p.y + y * k, p.z - z * c - x * s, q[3]]); } }
  return R;
}
function shotEdge(e, hd, wp) {                                // カメラ e から顔 hd までの線を、武器の点がふさぐか
  for (const q of hd || []) { const dx = q[0] - e[0], dy = q[1] - e[1], dz = q[2] - e[2], l = dx * dx + dy * dy + dz * dz; for (const w of wp) { const t = ((w[0] - e[0]) * dx + (w[1] - e[1]) * dy + (w[2] - e[2]) * dz) / l; if (t > 0.05 && t * Math.sqrt(l) < Math.sqrt(l) - 0.012 && Math.hypot(e[0] + dx * t - w[0], e[1] + dy * t - w[1], e[2] + dz * t - w[2]) < 0.085 * t + w[3]) return 0.42; } } return 0;
}
// 歩いている途中の人は、これから立つ所と向きで
function shotAt(i) { const p = H[i].P, m = STG.M[i]; if (!m) return p; if (m.W) { const q = m.W[m.W.length - 1]; return { x: q[0], y: p.y, z: q[1], by: m.yf === undefined ? p.by : m.yf }; } return { x: p.x, y: p.y, z: p.z, by: m.yaw }; }
// これから頭を向ける角度（体の前から。k_cam.js の headLook と同じ決まり）。大写しは、顔の見える側から写す（相手の方を向くと、髪で目がかくれるため）
function shotLook(i, q) { const l = H[i].lk, a = l ? angD(Math.atan2(l[0] - q.x, -(l[2] - q.z)), q.by) : 0; return Math.abs(a) < 2.3 ? clamp(a, -1.05, 1.05) : 0; }
function shotOf(s) {
  if (typeof s === 'function') return { fn: s }; if (Array.isArray(s)) return { e: s.slice(0, 3), t: s.slice(3, 6), fov: s[6] || 0.9, e2: s.length > 9 ? s.slice(7, 10) : null, T: s[10] || 6 }; const k = shotAt(0), a = shotAt(1), B = BOY.on ? BOY : null, bo = B ? [[B.x, B.z]] : [], fc = (p, i) => [p.x, p.y + (H[i].g && H[i].g.hI || 1.31), p.z];
  if (s === 'k' || s === 'a') { const q = s === 'k' ? k : a, o = s === 'k' ? a : k, d = angD(Math.atan2(o.x - q.x, -(o.z - q.z)), q.by), g = d > 0 ? -1 : 1, v = shotLook(q === k ? 0 : 1, q), r = 0.42 * g - v, S = shotTry([q.x, q.y, q.z], [q.x, q.y + 1.12, q.z], q.by + (Math.abs(r) > 0.80 ? v + 0.55 * Math.sign(r) : 0.42 * g), 1.28, 1.36, 0.72, bo.concat([[o.x, o.z]]), null, [fc(q, q === k ? 0 : 1)], [fc(o, q === k ? 1 : 0)]); if (S) S.who = q === k ? 0 : 1; return S; }
  if (s === 'b' && B) return shotTry([B.x, B.y, B.z], [B.x, B.y + 1.34, B.z], (B.ty === undefined || B.ty === null ? B.yaw : B.ty) + 0.4, 1.7, 1.64, 0.72, [[k.x, k.z], [a.x, a.z]], null, [[B.x, B.y + 1.66, B.z]]);
  if (s === 'over' && B) { const L = Math.atan2(B.x - k.x, -(B.z - k.z)), e = [k.x - Math.sin(L) * 1.5 + Math.cos(L) * 0.62, k.y + 1.62, k.z + Math.cos(L) * 1.5 + Math.sin(L) * 0.62]; return { e, t: [B.x, B.y + 1.14, B.z], fov: 0.86 }; }
  const x = (k.x + a.x) / 2, z = (k.z + a.z) / 2, y = (k.y + a.y) / 2, d = Math.hypot(k.x - a.x, k.z - a.z), f = Math.atan2(Math.sin(k.by) + Math.sin(a.by), Math.cos(k.by) + Math.cos(a.by)); const S = shotTry([x, y, z], [x, y + 1.0, z], f + (s === 'two2' ? 0.5 : 0.12), 1.75 + d * 0.42, 1.42, 0.86, bo, q => { const w = d * Math.abs(Math.sin(q - Math.atan2(a.x - k.x, -(a.z - k.z)))), m = Math.min(0.66, d * 0.94); return w < m ? 0.5 * (1 - w / m) + 0.02 : 0; }, [fc(k, 0), fc(a, 1)]); if (S) S.two = 1; return S;
}
// 横のせまい画面（スマホの縦・4:3）：二人の場面で頭が切れるとき、話す少年が画面の外になるときは、その人の大写しに替える。声だけのときは、聞いている人を写す。nx = 次に話す人
function shotIn(S, P) {                                       // P = [[x, z], …] の頭が、ぜんぶ画面に入るか
  const q = S.fn ? S.fn(0.8) : lookAt(S.e2 ? mix3(S.e, S.e2, 0.5) : S.e, S.t), w = Math.tan((S.fn ? q.fov || 1.05 : S.fov) / 2) * innerWidth / Math.max(1, innerHeight), c = Math.cos(q.yaw), s = Math.sin(q.yaw);
  return P.every(p => { const x = p[0] - q.eye[0], z = p[1] - q.eye[2], d = x * s - z * c; return d > 0.2 && Math.abs(x * c + z * s) + 0.18 < d * w; });
}
function shotNarrow(S, w, nx) {
  if (!S || innerWidth / Math.max(1, innerHeight) > 1.5) return S; const k = shotAt(0), a = shotAt(1), b = (w === 'S' || w === 'B') && BOY.on;
  if (S.two ? shotIn(S, [[k.x, k.z], [a.x, a.z]]) : !b || shotIn(S, [[BOY.x, BOY.z]])) return S; return shotOf(w === 'K' ? 'k' : w === 'A' ? 'a' : b ? 'b' : nx === 'A' ? 'k' : 'a') || S;
}
function talkCam() {
  const S = TALK.sh || (TALK.sh = shotOf('two')), t = TALK.st; if (S.fn) return S.fn(t); let e = S.e; if (S.e2) { const k = hsSm(0, S.T, t); e = mix3(S.e, S.e2, k); } else if (!CF.calm) { const k = 0.05 * (1 - Math.exp(-t * 0.35)); e = mix3(S.e, S.t, k); e[1] = S.e[1]; } let to = S.t;
  if (S.who !== undefined && !CF.calm) {                    // 大写しの人がとび上がったら、その分だけ上へついていく（顔が画面の外へ出ないように）
    const g = H[S.who].g, u = g && g.head && g.hI ? clamp(g.head[1] - g.y - g.hI - 0.03, 0, 0.7) * 0.92 : 0, d = clamp(t - (S.lt || 0), 0, 0.1); S.lt = t; S.up = (S.up || 0) + (u - (S.up || 0)) * (1 - Math.exp(-d * 24)); if (S.up > 0.002) { e = [e[0], e[1] + S.up, e[2]]; to = [to[0], to[1] + S.up, to[2]]; }
  }
  const q = lookAt(e, to); q.fov = S.fov; return q;
}

// ---------- 見せ場で立たせる ----------
const STG = { M: [null, null] };
const rad = d => d * Math.PI / 180;
function stagePut(i, x, y, z, deg) { const h = H[i]; h.hidden = false; h.on = true; STG.M[i] = null; withHero(h, () => { P.x = x; P.z = z; P.y = y === null ? floorAt(x, 3, z, 9) : y; P.vx = P.vz = P.vy = 0; P.by = P.yaw = rad(deg); P.pitch = PITCH0; P.grounded = true; P.eyeY = P.y + 1.38; PL.cr = 0; PL.crouch = false; PL.sp = 0; h.sy = h.lean = h.pit = 0; h.by0 = undefined; if (h.g) h.g.cut = 1; hGo('loco', 'idle', { fade: 0 }); }); }
function stageAct(i, id, o) { const h = H[i]; STG.M[i] = null; h.fw = false; if (h.PL.dead || !h.g) return; const q = typeof id === 'object' ? id : { id }; withHero(h, () => { hGo('act', q.id, { from: q.from || 0, fade: q.fade || 0.16, rate: q.rate || 1, mk: q.mk, fx: q.fx }); h.lock = 0; if (q.turn !== undefined) P.by = rad(q.turn); }); }
function stageGo(i, W, v, then) { STG.M[i] = { W, v: v || 1.6, j: 0, then }; }
function stageTurn(i, deg) { STG.M[i] = { yaw: rad(deg) }; }
function stageTick(dt) {
  for (let i = 0; i < 2; i++) { const m = STG.M[i], h = H[i]; if (!m || !h.g) continue; withHero(h, () => {
    if (m.yaw !== undefined && !ST.cine && !DUO.stage && !TALK.L) { STG.M[i] = null; return; }      // 場面をとばしたあとに残った「向け」の命令は、すてる（残すと、歩く体がななめを向く）
    if (m.yaw !== undefined) { P.by += clamp(angD(m.yaw, P.by), -dt * 6, dt * 6); if (Math.abs(angD(m.yaw, P.by)) < 0.02) STG.M[i] = null; return; } const q = m.W[m.j], dx = q[0] - P.x, dz = q[1] - P.z, d = Math.hypot(dx, dz), s = m.v * dt, id = m.v > 2.2 ? 'run' : 'walk';
    if (d <= s + 0.02) { P.x = q[0]; P.z = q[1]; if (++m.j >= m.W.length) { STG.M[i] = null; hGo('loco'); hPlay('idle', { fade: 0.2 }); PL.sp = 0; if (m.then) m.then(); return; } } else { P.x += dx / d * s; P.z += dz / d * s; P.by += clamp(angD(Math.atan2(dx, -dz), P.by), -dt * 9, dt * 9); }
    const f = floorAt(P.x, P.y + 0.1, P.z, STEPUP); if (f > -50 && Math.abs(f - P.y) < 0.8) P.y += (f - P.y) * Math.min(1, dt * 16); P.eyeY = P.y + 1.38; if (h.st !== 'act' || h.g.m.id !== id) { h.st = 'act'; h.lock = 9; hPlay(id, { fade: 0.14 }); } h.g.rate = id === 'run' ? runRate(m.v) : clamp(m.v / 1.02, 0.7, 1.9); });
  }
}

// ---------- 遊びながら出る言葉 ----------
const VQ = { q: [], t: 0, gap: 0, low: null, cur: null };
const lineOf = x => Array.isArray(x) ? x : ['S', 'smile', String(x)];
// pr = 2 なら、いまの言葉を切って、すぐ言う。then = 言いおわったときにすること
function say(w, o) { o = o || {}; if (o.pr === 2) { VQ.q.length = 0; VQ.t = Math.min(VQ.t, 0.01); VQ.gap = 0.05; } const L = Array.isArray(w) && Array.isArray(w[0]) ? w : [w]; for (const x of L) VQ.q.push({ w: lineOf(x), foot: o.foot || '', T: o.T, cn: o.pr === 2 && ST.cine === 2 }); if (o.then) VQ.q[VQ.q.length - 1].then = o.then; }
const saying = () => VQ.t > 0 || VQ.q.length > 0;
function sayOff() { $('pa').classList.remove('on'); $('bit').classList.remove('on'); }
function vqClear() { VQ.q.length = 0; VQ.low = null; VQ.t = 0; VQ.cur = null; sayOff(); }
function vqTick(dt) {
  if (ST.cine !== 2) for (const h of H) if (h.moodT > 0 && h.moodT < 1e8) { h.moodT -= dt; if (h.moodT <= 0) { if (h.mood === h.moodV) h.mood = null; h.moodV = null; } }
  const V = VQ; if (V.t > 0) { V.t -= dt; if (V.t <= 0) { const c = V.cur, n = V.q[0]; if (!n || n.w[0] !== 'S' || !c || c.w[0] !== 'S') sayOff(); V.gap = n ? 0.16 : 0.6; V.cur = null; if (c && c.then) c.then(); } return; } if (V.gap > 0) { V.gap -= dt; return; } if (TALK.L) return;
  let c = V.q[0]; if (c) { if (ST.cine === 2 && c.w[0] !== 'S' && !c.cn) return; V.q.shift(); } else if (V.low) { V.low.age += dt; if (V.low.age > 25) V.low = null; else if (FG.war === 0 && FG.sus < 0.3 && !ST.cine && !PL.hid) { c = V.low; V.low = null; } } if (!c) return;
  V.cur = c; V.t = c.T || (c.w[0] === 'S' ? 1.7 : 1.4) + c.w[2].length * 0.085; speak(c.w, c.foot);
}
function speak(w, foot) {
  const S = w[0] === 'S' || w[0] === 'B', e = $(S ? 'pa' : 'bit'), u = faceOf(w[0], w[1]), im = e.querySelector('img'), was = e.classList.contains('on'); sayOff(); if (im.dataset.u !== u.slice(-60)) { im.src = u; im.dataset.u = u.slice(-60); }
  if (S) { e.querySelector('.pn span').textContent = '校内放送　' + (ST.nameK ? '四角' : '？？？'); e.querySelector('p').textContent = kfill(w[2]); if (!was) sfx('pa'); } else { e.classList.toggle('a', w[0] === 'A'); const p = e.querySelector('p'); p.textContent = kfill(w[2]); const s = document.createElement('small'); s.textContent = foot || ''; p.appendChild(s); const h = H[w[0] === 'A' ? 1 : 0]; h.fq = null; h.mood = h.moodV = w[3] || faceBy(w[0], w[1], w[2]); h.say = sayLip(w[2]); h.moodT = Math.max(2.6, h.say ? h.say.len + 0.7 : 0); sfx('ty' + w[0]); }
  e.classList.add('on');
}
// 光のかけらを見つけたとき：その場所の、二人のひとこと
function showMemo(r, n) { const w = wordOf(r); if (KAKE_SAY[n]) say(KAKE_SAY[n]); if (w) VQ.low = { w, foot: label(r) + '　光のかけら ' + n + ' / ' + ST.total, age: 0 }; }
