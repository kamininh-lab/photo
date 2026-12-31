
// ============================================================
//  esc_hime.js : 城の中を歩く主人公（第三者視点で、画面に見えている姿）（2026-12-31）
//  ・ゲームの決まり（歩ける所・見つかり方・当たり判定・体力・セーブ）は、いままでどおり P と ESC だけで決まる。ここは、その動きを見て、姿を作って描く
//      進んだ長さから足を運び（足がすべらない）、起きていること（見張りが近い・打たれた・投げた・話している…）から、しぐさと表情を選ぶ
//  ・姿勢の表 = esc_hime_pose.js　骨と布のゆれ = esc_hime_rig.js　絵 = esc_hime_gl.js　顔の絵 = esc_hime_face.js　うしろから追うカメラ = esc_cam.js
//  ・モデルは、ページの中の <script id="glb-hime">（tools/make_escape.py が data/hime.kvz を入れる）。読めない端末では HIME.on が false のままで、いままでの 1 人称で遊べる
//  ・ほかの部分から呼ぶもの
//      HIME.load()  読みはじめる　　HIME.frame(…)  毎コマのおわり（姿 → カメラ → 画面の印 → 城の絵）　　HIME.draw(…)  城の絵の中へ描く
//      HIME.act(名前, {yaw, x, z, lock})  短いしぐさ（take 柄で打つ・parry 受け流す・swing はらう・throw 投げる・cloak まとう・pick 取る・hit 打たれる）
//      HIME.say(文)  ひとりごとの顔　　HIME.caught()・HIME.win()  つかまった・外へ出た　　HIME.by  体の向き　　HIME.sp  進む速さ
// ============================================================
const HIME = (() => {
  const { sin, cos, abs, min, max, hypot, atan2, exp, floor, random, PI } = Math, TAU = 2 * PI, DEG = 180 / PI, HP = HimePose, { breath, mix, over, top } = HP;
  const S = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t, nrm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const H = {
    on: false, loading: false, k: 0, err: '', t: 0, dt: 0, snap: 1,
    feet: [0, 0, 0], px: 0, py: 0, pz: 0, v: [0, 0, 0], sp: 0, mv: 0, by: 0, tw: 0, out: 0,      // 足もとの場所・前のコマの場所・速さ・進む向き・体の向き（一回りしても戻さない）・向きの変わる速さ・屋外か
    ph: 0, foot: 0, stepQ: 0, D: 1, g: [1, 0, 0], ci: 1, idle: 0,                                   // 歩みの位相（1 で左右 2 歩）・足音・2 歩で進む長さ・[立つ, 小走り, 走る] の割合・しゃがんで止まっている割合・止まってからの秒数
    air: 0, airT: 0, fall: 0, up: false, land: 9, landK: 0, low: 0,                                  // 跳ぶ・下りる・頭を下げる（低い所をくぐる）
    st: 'loco', sw: { loco: 1 }, s0: {}, acts: [], lock: 0, fy: 0, fyT: 0, go: null,                 // いまの姿・それぞれの割合・始まった時刻・短いしぐさ・歩けない時間・向く先・一歩ふみこむ
    fear: 0, bl: 0, blT: 0, th: null, thT: 0, hy: 0, hp: 0, hc: [0, 1.27, 0],                        // こわさ・短刀をぬいている割合・気にしている相手・頭の向き・頭の場所（足もとから）
    face: '', sayF: '', sayT: 0, hurt: 0, isC: false, cue: null, hide: false, l0: 0, wl: [1, 1, 1], key: [.3, .8, .5], rd: [.75, .66], lit: 0,
  };
  let R = null; const _o = { floor: 0, ceil: 0 };

  // ============================================================
  //  読む
  // ============================================================
  function load() {
    const el = document.getElementById('glb-hime'); if (!el) { H.err = 'モデルがありません'; return; }
    H.loading = true; H.k = .05;
    (async () => {
      const size = +el.dataset.size, s = atob(el.textContent), u = new Uint8Array(s.length); el.remove(); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); H.k = .2;
      let raw = null; if (typeof DecompressionStream === 'function') try { raw = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); if (raw.byteLength !== size) raw = null; } catch (e) { raw = null; }
      if (!raw) raw = escInflate(u, size).buffer; H.k = .5; const rig = await HimeGL.load(gl, raw); H.k = .9; R = HimeRig.create(rig); HimeGL.prop(HimeKnife.build()); faceInit(); H.on = true; H.snap = 1; H.k = 1;
    })().catch(e => { H.err = String(e && e.message || e); console.warn('主人公の 3D モデルが読めないので、1 人称で始めます：' + H.err); }).then(() => { H.loading = false; });
  }

  // ============================================================
  //  顔（表情・まばたき・話す口）
  // ============================================================
  const fc = { cv: null, sz: 0, sig: '', from: null, to: null, cur: null, k: 1, dur: .24, bt: 2, bl: -1, line: null, mt: 0, v0: 'n', v1: 'n', vk: 1, uw: 0 };
  function faceInit() { fc.cur = fc.from = fc.to = FACE.get('normal', 'hime'); H.face = 'normal'; faceSize(RD.q > 1 ? 1024 : RD.q ? 768 : 512); facePaint(fc.cur); }
  function faceSize(n) { if (fc.sz === n) return; fc.sz = n; fc.cv = [0, 1].map(i => { const c = document.createElement('canvas'); c.width = c.height = n; return { c, x: c.getContext('2d', { alpha: !!i }) }; }); fc.sig = ''; }
  function facePaint(v) { FACE.draw.call(FACE, fc.cv[0].x, fc.sz, v, 'hime'); FACE.drawOver.call(FACE, fc.cv[1].x, fc.sz, v, 'hime'); HimeGL.face('face', fc.cv[0].c); HimeGL.face('over', fc.cv[1].c); }
  function express(n) { if (n === H.face || !FACE.SETS.hime[n]) return; H.face = n; fc.from = fc.cur; fc.to = FACE.get(n, 'hime'); fc.k = 0; fc.dur = n === 'surprise' ? .10 : n === 'pray' || n === 'closed' ? .20 : .24; }
  // かなの母音（話している文字に、口の形を合わせる）
  const VOW = {}; for (const [v, s] of [['a', 'あかさたなはまやらわがざだばぱぁゃ'], ['i', 'いきしちにひみりぎじぢびぴぃ'], ['u', 'うくすつぬふむゆるぐずづぶぷぅゅっ'], ['e', 'えけせてねへめれげぜでべぺぇ'], ['o', 'おこそとのほもよろをごぞどぼぽぉょ'], ['n', 'ん、。，．…―—・「」『』（）　 ']]) for (const c of s) VOW[c] = v;
  const vowel = c => { const n = c.charCodeAt(0); if (n >= 0x30a1 && n <= 0x30f3) c = String.fromCharCode(n - 0x60); return VOW[c] || 'aiuoe'[n % 5]; };
  function faceView(dt) {
    if (fc.k < 1) { fc.k = min(1, fc.k + dt / fc.dur); fc.cur = fc.k >= 1 ? fc.to : FACE.mix(fc.from, fc.to, S(0, 1, fc.k)); }
    const v = Object.assign({}, fc.cur);
    // 目線：顔を向けきれないぶんを、目で追う
    if (H.gz) { v.gx = clamp(v.gx + H.gz[0], -7, 7); v.gy = clamp(v.gy + H.gz[1], -7, 6); }
    // 話す口：主人公の行のあいだ、文字を追って動く（1 文字 0.085 秒。文字がぜんぶ出ていても、読みおわるまで）
    const T = ESC.talk, L = T && T.lines[T.i], me = L && String(L[0]).split('@')[0] === 'me'; let txt = null, tt = 0; if (me) { if (fc.line !== L) { fc.line = L; fc.mt = 0; } txt = L[1]; tt = fc.mt += dt; } else { fc.line = null; if (H.sayT > 0 && H.sayS) { txt = H.sayS; tt = H.t - H.sayA; } }
    if (txt) { const i = floor(tt / .085); if (i < txt.length) { const w = vowel(txt[i]); if (fc.ci !== i) { fc.ci = i; if (w !== fc.v1) { fc.v0 = fc.v1; fc.v1 = w; fc.vk = 0; } } } else if (fc.v1 !== 'n') { fc.v0 = fc.v1; fc.v1 = 'n'; fc.vk = 0; } } else if (fc.v1 !== 'n') { fc.v0 = fc.v1; fc.v1 = 'n'; fc.vk = 0; }
    fc.vk = min(1, fc.vk + dt / .09); let o = v; const sp = (e, w, k) => w === 'n' || k < .01 ? e : FACE.say(e, w, k, 'hime'); if (fc.v1 !== 'n' || (fc.v0 !== 'n' && fc.vk < 1)) o = FACE.mix(sp(v, fc.v0, 1), sp(v, fc.v1, 1), S(0, 1, fc.vk));
    // まばたき
    if (fc.cur.open > .3) { if (fc.bl < 0) { fc.bt -= dt; if (fc.bt <= 0) fc.bl = 0; } } else fc.bl = -1; if (fc.bl >= 0) { fc.bl += dt; const q = fc.bl, b = q < .08 ? S(0, .08, q) : q < .12 ? 1 : 1 - S(.12, .27, q); o.open *= 1 - b; if (typeof o.openR === 'number') o.openR *= 1 - b; o.by -= 1.2 * b; if (q > .27) { fc.bl = -1; fc.bt = random() < .14 ? .14 : 2.4 + random() * 3.8; } }
    if (o.uru > .05) o.uw = floor(H.t * 12) / 12 * 5 % 1000; return o;
  }
  const sigOf = v => { let s = ''; for (const k in v) { const x = v[k]; s += typeof x === 'number' ? Math.round(x * (k === 'uw' ? 10 : 60)) + ',' : x + ','; } return s; };

  // ============================================================
  //  姿勢を作る
  // ============================================================
  const DV = [0, .25, .8, 1.4, 2, 2.8, 3.4, 4.6, 8.5], DD = [.30, .36, .72, 1.02, 1.24, 1.55, 1.85, 2.30, 3.2];      // 速さ（m/s）→ 2 歩で進む長さ（m）
  const stride = v => { let i = 0; while (i < 7 && v > DV[i + 1]) i++; return lerp(DD[i], DD[i + 1], clamp((v - DV[i]) / (DV[i + 1] - DV[i]), 0, 1)); };
  const since = k => H.t - (H.s0[k] || 0);
  // 胸に手を当てて、顔を上げる（決意）／短刀を両手で胸に抱く
  const VOW1 = HP.mk(HP.FEAR, { hip: [0, .002, -.004, -1, 0, 0], sp: [-1.5, 0, 0], ch: [-2.5, 0, 0], nk: [0, 0, 0], hd: [-3, 0, 0], aL: Object.assign({}, HP.FEAR.aL, { clav: [0, 0] }), aR: Object.assign({}, HP.FEAR.aR, { clav: [0, 0] }) });
  const HUG = HP.mk(VOW1, { hd: [7, 0, 0], nk: [3, 0, 0], aR: HP.grip([-.030, .958, .176], [.45, .88, .10], [.80, -.35, .48], [-1, -.9, -.1]), hR: 'grip', aL: { t: [.052, .948, .182], f: [-.88, .36, .28], n: [-.20, -.12, -.97], pole: [1, -.9, -.05] }, hL: 'clasp' });
  const SEE = HP.mk(HUG, { hd: [13, 0, 0], nk: [6, 0, 0], ch: [1, 0, 0], sp: [1, 0, 0], aR: HP.grip([-.075, .985, .215], [.85, .50, .18], [.40, -.60, .70], [-1, -.8, -.2]), aL: { t: [.125, 1.005, .205], f: [-.72, .30, .62], n: [.05, .80, .60], pole: [1, -.8, -.2] }, hL: 'offer' });      // 手に取って、見つめる
  function loco() {
    const v = H.sp, w = H.ph, D = H.D, cr = ESC.crouchK || 0, [wi, a, b] = H.g, L = [], m = 1 - wi, q = m * a;
    if (wi > .001) { const k = S(.5, 2.4, abs(H.tw)) * .85; L.push([breath(HP.F0, H.t, 6.4), wi * (1 - k)]); if (k > .001) L.push([HP.walk(w, .18), wi * k]); }      // 立つ。その場で向きを変えるときは、小さくふみかえる
    if (m > .001) { if (a < .999) L.push([HP.walk(w, D), m * (1 - a)]); if (q > .001) { if (b < .999) L.push([HP.trot(w, D), q * (1 - b)]); if (b > .001) L.push([HP.run(w, D), q * b]); } }
    let p = mix(L); if (cr > .001) p = mix([[p, 1 - cr], [mix([[breath(HP.CR, H.t, 5.2, 2, .9, .5, .5), H.ci], [HP.creep(w, D), 1 - H.ci]]), cr]]); return p;
  }
  function crank() {      // 巻き上げ機の取っ手を、両手でにぎって回す
    const hx = GT_WX - .56 - .07, y = LOW + .75 + sin(ESC_GT.ck) * .24, z = 117.7 + cos(ESC_GT.ck) * .24, dx = hx - H.feet[0], dz = z - H.feet[2], th = PI - H.by, c = cos(th), s = sin(th), X = c * dx - s * dz, Z = s * dx + c * dz, Y = y - H.feet[1];
    return HP.crank([X + .05, Y - .02, Z - .06], [X - .05, Y - .02, Z - .06], ESC_GT.ck);
  }
  const POSE = {
    loco, crank, drag: () => { const k = S(.12, .6, H.sp); return mix([[HP.drag(H.ph, 1.0, 1), k], [HP.drag(0, 0, 0), 1 - k]]); },
    caught: () => HP.clip(HP.KEYS.caught, since('caught'), .6), start: () => HP.clip(HP.KEYS.surprise, since('start'), .7), bow: () => HP.clip(HP.KEYS.bow, since('bow'), 1.4),
    worry: () => breath(HP.FEAR, H.t, 3.8, 2, 1.2, .3, .4), sad: () => breath(HP.SD, H.t, 6.8, 2, .8, .4, .35), moon: () => breath(HP.LK, H.t, 7.2, 2, .9, .7, .6), pray: () => breath(HP.PR, H.t, 6.4, 2, .8, .35, .25), vow: () => breath(VOW1, H.t, 5.2, 2, 1, .4, .4), stand: () => breath(HP.F0, H.t, 6.4), see: () => breath(SEE, H.t, 5.6, 2, .9, .3, .3), hug: () => breath(HUG, H.t, 5.6, 2, 1, .3, .3),
  };
  const talkFace = () => { const T = ESC.talk, L = T && T.lines[T.i]; if (!L) return null; const w = String(L[0]).split('@'); return w[0] === 'me' ? escFaceOf(w[1], L[1]) : ''; };
  // いま、どの姿か
  function stateOf() {
    if (H.isC) return 'caught'; if (H.cue && H.cue.pose) return H.cue.pose; if (ESC.carry) return 'drag'; if (ESC_GT.cranking) return 'crank';
    if (ESC.talk) { const f = talkFace(); return { worry: 'worry', surprise: 'start', sad: 'sad', lonely: 'sad', resolve: 'vow', thanks: 'bow' }[f] || 'stand'; }
    if (!ESC.crouch && !ESC.busy && H.fear < .1 && H.bl < .1 && ESC.lv === 0) { if (H.idle > 13 && H.idle % 26 < 20) return H.out > .5 && H.idle % 52 > 26 ? 'moon' : 'pray'; }
    return 'loco';
  }
  // 短いしぐさ：[長さ, 入り, 抜け]
  const ACT = { take: [.50, .05, .22], parry: [.42, .03, .20], swing: [.34, .05, .18], throw: [.46, .06, .22], cloak: [.80, .10, .30], pick: [.42, .10, .22], hit: [.62, .03, .25] };
  const FREE = { throw: 1, cloak: 1, pick: 1 };      // 右手を空ける（短刀は、鞘にもどす）しぐさ
  function act(k, o = {}) {
    if (!H.on) return; H.acts.push({ k, t: 0, w: 0 }); if (H.acts.length > 3) H.acts.shift(); if (o.yaw !== undefined) { H.fy = o.yaw; H.fyT = ACT[k][0]; } if (o.lock) H.lock = o.lock; if (o.x !== undefined) H.go = { x: o.x, z: o.z, t: o.T || .2 };
    if (k === 'take' || k === 'parry' || k === 'swing') { H.bl = 1; H.blT = 2.6; } if (FREE[k]) { H.blT = 0; H.bl = min(H.bl, .3); } if (k === 'hit') { H.hurt = 1.4; CAM.kick = 1; } if (k === 'parry') CAM.kick = .7;
  }

  // ---------- まわりを気にする（0.1 秒ごと）----------
  function sense() {
    let best = null, bs = 0, ready = 0; H.near = 99;
    for (const g of ESC.guards) {
      if (escOff(g) || g.st === 'down' || g.st === 'carried' || g.stash) continue; const d = hypot(g.x - P.x, g.z - P.z) + abs(g.y - P.y) * 3; if (d > 16) continue;
      const hot = g.st === 'chase' ? 4 : g.st === 'search' || g.st === 'inv' || g.st === 'sus' || g.susp > .2 ? 2 : 1, s = hot / (1.5 + d); if (d < H.near) H.near = d; if (d > (hot > 3 ? 16 : hot > 1 ? 11 : 6)) continue; if (s > bs) { bs = s; best = g; } if (hot > 3 && d < 7) ready = 1;
    }
    const W = ESC_WR, wr = W.st !== 'away' && W.fade > .05 && W.dy < 3 ? S(13, 4, W.d) : 0; if (wr > .15 && 3 / (1.5 + W.d) > bs) best = { wr: 1 };
    H.th = best; H.ft = max(wr, best && best.st === 'chase' ? S(15, 5, H.near) * .9 : best && !best.wr ? S(8, 2.5, H.near) * (ESC.crouch ? .35 : .6) : 0, ESC.lv >= 2 ? .25 : 0);
    if (ESC_BL.got && !ESC.carry && !ESC.hidden && !ESC.busy && !H.acts.some(a => FREE[a.k]) && (ready || escTakeTarget() || ESC_BL.buf > 0)) H.blT = max(H.blT, .9);
  }

  // ---------- 体の向き ----------
  function facing() {
    if (H.cue && H.cue.yaw !== undefined) return [H.cue.yaw, 6]; if (H.fyT > 0) return [H.fy, 20]; if (ESC.talk && ESC.talk.o.at) { const a = ESC.talk.o.at; return [atan2(a[0] - P.x, -(a[2] - P.z)), 7]; }
    if (ESC.hidden) return [ESC.hidden.yaw, 12]; if (ESC_GT.cranking) return [PI / 2, 9]; if (ESC.kb) return null;
    const iv = hypot(P.vx, P.vz); if (iv < .3) return null; const x = P.vx * .6 + H.v[0] * .4, z = P.vz * .6 + H.v[2] * .4; H.mv = atan2(x, -z); return ESC.carry ? [H.mv + PI, 6] : [H.mv, ESC.crouch ? 9 : 13];
  }
  // 頭を向ける先（なければ null）
  function lookAt() {
    if (H.cue && H.cue.look !== undefined) return H.cue.look; if (ESC.talk) return ESC.talk.o.at || null; const g = H.th; if (!g || H.acts.length) return null; return g.wr ? [ESC_WR.x, ESC_WR.y + 1.3, ESC_WR.z] : [g.x, g.y + (g.hunter ? 2.0 : 1.55), g.z];
  }

  // 場所が飛んだとき（はじめ・やり直し・隠し通路）：布も姿も、そこに合わせて着せ直す
  function place() {
    const f = H.feet; H.snap = 0; f[0] = H.px = P.x; H.py = P.y; f[2] = H.pz = P.z; f[1] = P.y + (P.grounded ? slopeOffset() : 0); H.v = [0, 0, 0]; H.sp = 0; H.by = P.yaw; H.tw = 0; H.g = [1, 0, 0]; H.ci = 1; H.air = 0; H.land = 9; H.acts = []; H.lock = 0; H.fyT = 0; H.go = null; H.sw = { loco: 1 }; H.st = 'loco'; H.idle = 0; H.hy = H.hp = 0; H.l0 = 0; H.isC = false; if (!P.pitch) P.pitch = CAM.PITCH0;
    const p = loco(); p.root = [0, 0, 0, (PI - H.by) * DEG]; R.dress(p, 60); headOf(1); HimeKnife.reset(); knife(0, [0, 0, 0]); CAM.reset();
  }
  const qr = HimeRig.qr;
  function headOf(k) { const p = R.W[5], q = R.G[5], u = qr(q, [0, .118, .02]); for (let i = 0; i < 3; i++) H.hc[i] += (p[i] + u[i] - H.hc[i]) * k; }

  // ============================================================
  //  毎コマ
  // ============================================================
  function tick(dt) {
    H.dt = dt; if (H.snap || hypot(P.x - H.px, P.z - H.pz) > max(1.2, 16 * dt) || abs(P.y - H.py) > 2.2) place(); if (!(dt > 0)) return;
    const e = r => 1 - exp(-dt * r), f = H.feet, ov = H.v.slice(); H.t += dt; if (H.lock > 0) H.lock -= dt; if (H.fyT > 0) H.fyT -= dt; if (H.blT > 0) H.blT -= dt; if (H.hurt > 0) H.hurt -= dt; if (H.sayT > 0) H.sayT -= dt;
    if (H.go) { const g = H.go, k = min(1, dt / max(g.t, dt)); P.x += (g.x - P.x) * k; P.z += (g.z - P.z) * k; collide(P, _o); g.t -= dt; if (g.t <= 0) H.go = null; }      // 一歩ふみこむ
    // ---- 足もとと速さ ----
    H.v[0] += ((P.x - H.px) / dt - H.v[0]) * e(16); H.v[2] += ((P.z - H.pz) / dt - H.v[2]) * e(16); H.px = P.x; H.py = P.y; H.pz = P.z; const v = H.sp = hypot(H.v[0], H.v[2]);
    const ty = P.y + (P.grounded ? slopeOffset() : 0), oy = f[1]; f[0] = P.x; f[2] = P.z; f[1] = abs(ty - oy) > 1.5 ? ty : oy + (ty - oy) * (1 - exp(-dt / (P.grounded ? .05 : .025))); H.v[1] += ((f[1] - oy) / dt - H.v[1]) * e(20);
    H.out += ((hmapAt(P.x, P.z) > P.y + 1.6 ? 0 : 1) - H.out) * e(3); H.thT -= dt; if (H.thT <= 0) { H.thT = .1; sense(); }
    // ---- 向き ----
    const w = facing(), b0 = H.by; if (w) { const d = angD(w[0], H.by); H.by += clamp(d * e(w[1]), -14 * dt, 14 * dt); } H.tw += ((H.by - b0) / dt - H.tw) * e(10);
    // ---- 足の運び ----
    const cr = ESC.crouchK || 0, tg = [1 - S(.10, .50, v), S(1.45, 2.05, v), S(3.25, 4.10, v)]; for (let i = 0; i < 3; i++) H.g[i] += (tg[i] - H.g[i]) * e(i ? 9 : 11); H.ci += (tg[0] - H.ci) * e(9); H.D = ESC.carry ? 1.0 : lerp(stride(v), lerp(.30, .95, min(1, v / 1.45)), cr);
    if (!H.up) H.ph += dt * (v / H.D + (v < .3 ? S(.5, 2.4, abs(H.tw)) * 1.7 : 0)); const n = floor(H.ph * 2 + .04); if (n !== H.foot) { H.foot = n; if (v > .5 && P.grounded) H.stepQ = 1; }
    H.idle = v < .15 && !ESC.busy && !H.acts.length ? H.idle + dt : 0;
    // ---- 跳ぶ・下りる ----
    const up = !P.grounded; H.airT = up ? H.airT + dt : 0; if (up) H.fall = P.vy; else if (H.up && H.fall < -3) { H.land = 0; H.landK = clamp(-H.fall / 9, .3, 1) * (1 - .4 * S(2, 4.5, v)); } H.up = up; const fly = up && (H.airT > .07 || P.vy > 1); H.air += ((fly ? 1 : 0) - H.air) * e(fly ? 16 : 14); H.land += dt;
    H.low += ((ESC_GT.st !== 'open' && ESC.crouch && abs(P.z - GT_Z) < 1.0 && P.x > GT_X0 - .4 && P.x < GT_X1 + .4 && ESC_GT.gap < 1.7 ? 1 : 0) - H.low) * e(9);
    // ---- 姿をえらんで、混ぜる ----
    const st = stateOf(); if (st !== H.st || H.s0[st] === undefined) { if (!(H.sw[st] > .02)) H.s0[st] = H.t; H.st = st; } if (!H.sw[st]) H.sw[st] = 0; let sum = 0; const r = e(st === 'caught' ? 16 : st === 'loco' ? 9 : 6.5); for (const k in H.sw) { H.sw[k] += ((k === st ? 1 : 0) - H.sw[k]) * r; if (H.sw[k] < .004 && k !== st) delete H.sw[k]; else sum += H.sw[k]; }
    const L = []; for (const k in H.sw) L.push([POSE[k](), H.sw[k] / sum]); let p = mix(L);
    if (H.air > .004) { const q = S(2.4, -2.4, H.fall); p = mix([[p, 1 - H.air], [HP.JU, H.air * (1 - q)], [HP.JD, H.air * q]]); } if (H.land < .32) { const k = H.landK * (H.land < .07 ? S(0, .07, H.land) : 1 - S(.07, .32, H.land)); p = mix([[p, 1 - k], [HP.LAND, k]]); }
    // ---- 短刀をかまえる・こわがる ----
    const loc = H.sw.loco ? H.sw.loco / sum : 0, got = ESC_BL.got && !ESC.carry && !ESC.hidden; H.bl += ((got && (H.blT > 0 || (H.cue && H.cue.blade)) ? 1 : 0) - H.bl) * e(H.blT > 0 ? 12 : 5); H.fear += ((H.ft || 0) - H.fear) * e(3.5);
    if (H.bl > .004 && loc > .01) { const k = H.bl * loc, rn = H.g[2] * (1 - cr) * (1 - H.g[0]); over(p, 'R', HP.EN.aR, null, k * (1 - rn)); p.hR = HP.arm(p.hR).map(([x, u]) => [x, u * (1 - k)]).concat([['grip', k]]); const si = k * H.g[0] * (1 - cr); if (si > .01) { const q = mix([[p, 1]]); top(q, HP.EN, 1, .6); q.fL = HP.EN.fL; q.fR = HP.EN.fR; p = mix([[p, 1 - si], [q, si]]); } }
    if (H.fear > .02 && loc > .01) top(p, HP.FEAR, H.fear * loc * (1 - H.bl) * (1 - .55 * H.g[1] * (1 - H.g[0])) * (1 - H.g[2]) * (1 - .6 * cr), .4);
    // ---- 短いしぐさ ----
    for (const a of H.acts) { a.t += dt; const q = ACT[a.k]; a.w = a.t > q[0] ? max(0, 1 - (a.t - q[0]) / q[2]) : min(1, a.t / q[1]); } H.acts = H.acts.filter(a => a.w > 0 || a.t < .02);
    for (const a of H.acts) { const c = HP.clip(HP.KEYS[a.k], min(a.t, ACT[a.k][0]), .5), k = S(0, 1, a.w), fu = k * (a.k === 'hit' ? 1 - .5 * S(1, 3, v) : 1 - S(.6, 1.8, v)); if (fu > .001) p = mix([[p, 1 - fu], [c, fu]]); if (k - fu > .001) top(p, c, (k - fu) / (1 - fu), .4); }
    if (H.low > .01) { p.hip[1] -= .17 * H.low; p.hip[3] += 16 * H.low; p.sp[0] += 9 * H.low; p.nk[0] -= 6 * H.low; }
    p.hip[5] += clamp(H.tw * v * .32, -7, 7);                        // 曲がるときは、内がわへ かたむく
    // ---- 頭の向き ----
    { const T = lookAt(); let y = 0, q = 0, gx = 0, gy = 0; if (T) { const dx = T[0] - f[0], dz = T[2] - f[2], d = hypot(dx, dz), a = angD(H.by, atan2(dx, -dz)); if (abs(a) < 2.25 || H.cue) { y = clamp(a, -1.05, 1.05); q = clamp(-atan2(T[1] - f[1] - H.hc[1], max(d, .3)), -.62, .5); gx = clamp((a - y) * 6, -4, 4) + clamp(y * 2, -1.6, 1.6); } }
      else if (H.st === 'loco' && !ESC.busy) { const a = angD(H.by, P.yaw); if (abs(a) < 1.9) y = clamp(a, -.75, .75) * (v > .5 ? .35 : .6); q = clamp(-(P.pitch - CAM.PITCH0) * .5, -.35, .3); if (H.idle > 4 && H.st === 'loco') { const u = H.idle - 4; y += .55 * sin(u * .55) * S(0, 2, u); gx = 2.5 * sin(u * .55 + .5) * S(0, 2, u); } }
      const k = e(H.cue ? 4.5 : 6.5); H.hy += (y - H.hy) * k; H.hp += (q - H.hp) * k; H.gz = [gx, gy]; const a = H.hy * DEG, u = H.hp * DEG, m = 1 - (H.sw.caught || 0); p.ch[1] += a * .12 * m; p.nk[1] += a * .36 * m; p.hd[1] += a * .52 * m; p.nk[0] += u * .35 * m; p.hd[0] += u * .65 * m; }
    // ---- 骨と布 ----
    p.root = [0, 0, 0, (PI - H.by) * DEG]; H.pose = p; R.sk.floor = .012 + .03 * clamp((.70 - R.W[1][1]) / .35, 0, 1); R.solve(p);
    const fl = s => sin(H.t + s) + .5 * sin(2 * H.t + 1.7 * s) + .25 * sin(3 * H.t + 2.3 * s), g = CF.calm ? .25 : .30 + .75 * H.out; R.step(dt, [fl(.3) * .55 * g - 2.2 * H.v[0], fl(1.9) * .10 * g - .5 * H.v[1], fl(4.1) * .45 * g - 2.2 * H.v[2]], [H.v[0] - ov[0], H.v[1] - ov[1], H.v[2] - ov[2]]); if (!(R.W[1][1] > -5)) { H.snap = 1; return; }
    headOf(e(9)); knife(dt, [fl(.3) * .55 * g, 0, fl(4.1) * .45 * g]); express(mood());
  }
  const knife = (dt, wind) => HimeKnife.step(R, qr, dt, H.bl, H.cue && H.cue.sheath ? 1 : 0, H.feet, wind);
  // いまの表情
  function mood() {
    if (H.cue && H.cue.face) return H.cue.face; if (H.isC) return 'sad'; if (ESC.talk) { const f = talkFace(); return f || (ESC.talk.o.at ? 'normal' : 'worry'); } if (H.hurt > .9) return 'surprise'; if (H.hurt > 0) return 'worry';
    if (H.sayT > 0) return H.sayF; if (H.acts.some(a => a.k === 'take' || a.k === 'parry' || a.k === 'swing' || a.k === 'throw')) return 'resolve'; if (H.th && H.th.wr) return 'waver'; if (H.th && H.th.st === 'chase') return H.bl > .4 ? 'resolve' : 'worry';
    if (H.fear > .45 || ESC.lv >= 2) return 'worry'; if (H.bl > .4 || ESC.crouch || ESC.carry || ESC_GT.cranking) return 'resolve'; if (H.st === 'pray') return 'pray'; if (H.st === 'moon') return 'lonely'; if (H.idle > 6) return 'melan'; return 'normal';
  }
  // ひとりごと（画面の下の字）に合わせて、顔と口を動かす
  function say(t) { if (!H.on) return; t = String(t || ''); H.sayF = escFaceOf('', t); if (H.sayF === 'normal') H.sayF = /……/.test(t) ? 'worry' : 'normal'; H.sayS = t; H.sayA = H.t; H.sayT = 2.2 + t.length * .085; }

  // ============================================================
  //  光：立っている所の明るさに合わせる。ろうそくやかがり火は、近い方から照らす
  // ============================================================
  const FIRE = [1, .50, .20], lum = c => c[0] * .2126 + c[1] * .7152 + c[2] * .0722;
  function light(E, time) {
    const e = r => H.l0 ? 1 - exp(-H.dt * r) : 1, f = H.feet, b = CAM.b, o = H.out, ex = max(RD.expo, .05), A = escAtmosphere.around(f[0], f[1] + 1.05, f[2], E, time, H.dt);
    const c = [0, 1, 2].map(i => E.indoor[i] * .90 * (1 - o) + ((E.gnd[i] + (E.skyAmb[i] - E.gnd[i]) * .55) * 1.1 + E.sunCol[i] * .46) * o + FIRE[i] * A.k * .62), Lm = max(lum(c), 1e-4), T = clamp(.74 * Math.pow(Lm * ex / .45, .45), .38, .80); for (let i = 0; i < 3; i++) H.wl[i] += ((1 + (c[i] / Lm - 1) * .22) * T / ex - H.wl[i]) * e(7);
    H.lit += (S(.10, .75, A.k) - H.lit) * e(6);
    // 光の来る向き：いつもの、カメラの左上から　＋　火のある方から（火を背にしているときは、少しだけ）
    const cam = nrm([-b.r[0] * .55 - b.f[0] * .55, .85, -b.r[2] * .55 - b.f[2] * .55]), fd = nrm([A.x, max(A.y, .45), A.z]), bk = A.x * b.f[0] + A.z * b.f[2], kw = H.lit * (.74 - .42 * S(.1, .8, bk)), k = nrm([0, 1, 2].map(i => cam[i] * (1 - kw) + fd[i] * kw)), u = e(4.5); H.key = nrm(H.key.map((v, i) => v + (k[i] - v) * u));
    // ふちの光は、うしろの火（屋外では、紅い月）の方から
    const m = o > .5 ? E.sun : [A.x, A.y, A.z], s = o > .5 ? .8 : H.lit, back = S(.05, .6, m[0] * b.f[0] + m[1] * b.f[1] + m[2] * b.f[2]) * s, rx = m[0] * b.r[0] + m[2] * b.r[2], ry = m[0] * b.u[0] + m[1] * b.u[1] + m[2] * b.u[2] + .3, rl = hypot(rx, ry) || 1, d = [lerp(.75, rx / rl, back), lerp(.66, ry / rl, back)], dl = hypot(d[0], d[1]) || 1; H.rd = H.rd.map((v, i) => v + (d[i] / dl - v) * u); H.back = back; H.l0 = 1;
    const W = H.lit * (1 - o); H.al = [1 + .05 * W, 1 - .005 * W, 1 - .07 * W]; H.as = [1 - .05 * W, 1 - .04 * W, 1 + .04 * W]; H.cd = o > .5 ? nrm([E.sun[0], max(E.sun[1], .5), E.sun[2]]) : nrm([A.x * H.lit + .12, max(A.y, .55) + (1 - H.lit) * .9, A.z * H.lit + .10]); H.ck = o > .5 ? .55 : .34 + .28 * H.lit;
  }

  // 城の絵の中へ（renderWorld の、地形を描いたあと）
  function draw(vp, eye, w, h, E, time) {
    if (!H.on || H.snap || H.hide || CAM.fade < .02 || !CAM.b) return; light(E, time);
    const q = R.G[5], hd = { p: R.W[5], X: qr(q, [1, 0, 0]), Y: qr(q, [0, 1, 0]), Z: qr(q, [0, 0, 1]) }, f = H.feet, to = [eye[0] - f[0] - H.hc[0], eye[1] - f[1] - H.hc[1], eye[2] - f[2] - H.hc[2]], far = hypot(to[0], to[1], to[2]);
    // 顔の絵は、顔が見えるときだけ、変わったぶんだけ描きなおす
    const v = faceView(H.dt); if (dot(hd.Z, to) / far > -.25 && far < 14) { faceSize(RD.q > 1 && far < 3.4 ? 1024 : RD.q > 0 ? 768 : 512); const s = sigOf(v); if (s !== fc.sig) { fc.sig = s; facePaint(v); } }
    let hot = [0, 0, 0, 0], fade = CAM.fade; const ck = H.ck1 = (H.ck1 || 0) + ((ESC.cloakT > 0 ? 1 : 0) - (H.ck1 || 0)) * (1 - exp(-H.dt * 3)); if (ck > .01) { hot = [.13, .08, .24, .62 * ck]; fade *= 1 - .36 * ck; } if (ESC.ifr > 0 && H.hurt > 0) hot = [1, .22, .18, .42 * S(0, 1.2, H.hurt) * (.55 + .45 * sin(H.t * 34))];
    const pts = [], KN = HimeKnife, got = ESC_BL.got; if (got) for (const p of [KN.at, KN.tip, KN.ch]) pts.push([p[0], p[1], p[2], .07]); for (let i = 0; i < R.N; i += i < 111 ? 1 : 2) { const p = R.W[i]; pts.push([p[0], p[1], p[2], .30]); }
    HimeGL.render({ fb: RD.f.scene, color: RD.t.scene, depth: RD.t.depth, w, h, ex: RD.expo, q: RD.q, eye, vp, O: f, head: hd, mats: R.mats, prop: got ? { mats: KN.mats, glow: ESC_BL.glow } : null, pts, hip: R.W[1], key: H.key, al: H.al, as: H.as, wl: H.wl, gr: [1 / max(E.sat, .5), 1, RD.style ? 1 : 0, .10], ts: E.tintS, th: E.tintH, hot, rim: H.out > .5 ? [1, .72, .70] : [1, .84, .70], rimK: .62 + .5 * H.back, rimD: H.rd, fade, ink: .92, cast: { dir: H.cd, k: H.ck * fade, ct: .72 * fade, r0: .03, r1: .16, len: 3.4, col: [.30, .26, .38] } });
    HimeGL.done();
  }

  // frame() のおわりに：姿 → カメラ → 画面の印 → 城の絵
  function frame(dt, w, h, now) {
    const go = ST.menu || ST.map ? 0 : dt; if (H.on) tick(go); CAM.tick(go, w / h); if (ESC.hudQ) { ESC.hudQ = 0; ESC.hud(); }
    renderWorld(CAM.e, CAM.yaw, CAM.pitch, CAM.fov, w, h, now / 1000, dt);
  }
  const head = () => [H.feet[0] + H.hc[0], H.feet[1] + H.hc[1], H.feet[2] + H.hc[2]], bone = i => R ? [H.feet[0] + R.W[i][0], H.feet[1] + R.W[i][1], H.feet[2] + R.W[i][2]] : [P.x, P.eyeY - .4, P.z];
  const at = (i, o) => { if (!R || H.snap) return [P.x, P.eyeY - .4, P.z]; const p = R.W[i], u = qr(R.G[i], o); return [H.feet[0] + p[0] + u[0], H.feet[1] + p[1] + u[1], H.feet[2] + p[2] + u[2]]; };
  const ofs = p => !R || H.snap ? [P.x, P.eyeY - .4, P.z] : [H.feet[0] + p[0], H.feet[1] + p[1], H.feet[2] + p[2]], palm = () => at(24, HimeKnife.hand.o), tip = () => ofs(HimeKnife.mid), amulet = () => ofs(HimeKnife.ch);      // 右の手のひら・刃のまん中・お守り
  // 向きを変えるあいだは、少しおそく（体が回りきる前に、うしろへすべらないように）
  function turnK(x, z) { return hypot(x, z) < .05 || ESC.carry ? 1 : 1 - .5 * S(.9, 2.6, abs(angD(atan2(x, -z), H.by))); }
  const roof = () => hmapAt(P.x, P.z) > P.eyeY;      // 主人公が、屋根の下にいるか
  // ---------- はじまりのひとりごと（escOpening の 9 行）：行ごとに、姿とカメラを決める ----------
  // 月を見上げる → 錠の音にふり向く → 顔 → 扉のそばで包みをほどく → 短刀を抱く → 窓の月 → 決意 → うしろから追うカメラへ
  function opening() {
    if (!H.on) return; let i = -1, t = 0, side = 1, began = 0, y0 = 0; const S0 = [P.x, P.z];
    const spot = (x, z) => { if (escSolidAt(x, P.y + .4, z) || escSolidAt(x, P.y + 1.1, z)) return; P.x = x; P.z = z; H.snap = 1; };
    CAM.play((_, dt) => {
      const T = ESC.talk; if (!T) { if (began) { H.cue = null; CAM.play(null); } return null; } began = 1; t += dt;
      if (T.i !== i) { const was = i; i = T.i; t = 0; if (i >= 3 && was < 3) { spot(101.95, 13.1); y0 = 0; } if (i === 5) y0 = PI; if (i > 5) y0 = 0; if (was < 0) { H.by = PI; y0 = PI; } side = i % 2 ? 1 : -1; P.yaw = 0; P.pitch = CAM.PITCH0; }
      const f = H.feet, h = head(), u = CF.calm ? 0 : S(0, 6, t), mid = [f[0], f[1] + .98, f[2]], C = (pose, yaw, o) => { H.cue = Object.assign({ pose, yaw, look: null }, o); }, shot = (w, cut = 1) => Object.assign(w, { id: 'op' + i, cut, fd: .8 });
      const face = (a, d) => shot(CAM.orbit(h, H.by + a * side, .05, d - .10 * u, .60, -.095));
      if (i === 0) { const q = t > 1.7; C(q ? 'stand' : 'moon', q ? 0 : PI); return shot(CAM.orbit(mid, .42 - .10 * u, .10, 3.3 - .35 * u, .86, .12)); }
      if (i === 1) { C('start', 0); return face(.50, 1.22); }
      if (i === 2) { C('worry', 0); return face(.62, 1.30); }
      if (i === 3) { C('see', y0, { blade: 1, sheath: 1, face: 'down' }); return shot(CAM.orbit([h[0], h[1] - .20, h[2]], H.by + .62, .34, 1.35 - .12 * u, .66, -.04)); }
      if (i === 4) { C('hug', y0, { blade: 1, sheath: 1 }); return face(.46, 1.28); }
      if (i === 5) { C('moon', PI); return shot(CAM.orbit([h[0], h[1] - .06, h[2]], .62 - .08 * u, -.02, 1.75, .78, .16)); }
      if (i === 6) { C('vow', 0); return face(.52, 1.24); }
      if (i === 7) { C('hug', 0, { blade: 1, sheath: 1 }); return face(.40, 1.18); }
      C('stand', 0); return null;
    });
  }
  // つかまったとき：ひざをつく姿へ、ゆっくり寄る
  function caught() {
    if (!H.on) return; H.isC = true; H.s0.caught = H.t; H.acts = []; H.cue = null; let a = H.by, bs = -9; for (const q of [.7, -.7, 1.1, -1.1, .3, -.3, 1.6, -1.6]) { const w = CAM.orbit([H.feet[0], H.feet[1] + .75, H.feet[2]], H.by + q, .26, 2.6, .8), ex = w.e[0] - H.feet[0], ez = w.e[2] - H.feet[2], L2 = ex * ex + ez * ez || 1; let bl = 0; for (const g of ESC.guards) { if (escOff(g) || abs(g.y - P.y) > 2) continue; const s = clamp(((g.x - H.feet[0]) * ex + (g.z - H.feet[2]) * ez) / L2, 0, 1.25); if (s > .05 && Math.hypot(g.x - H.feet[0] - ex * s, g.z - H.feet[2] - ez * s) < .75) bl = 1; } const v = w.k * 3 - abs(abs(q) - .7) * .5 - bl * 2.4; if (v > bs) { bs = v; a = H.by + q; } }      // 顔の見える側で、壁や家具のない所
    CAM.play((t) => { if (!H.isC) { CAM.play(null); return null; } const f = H.feet, u = CF.calm ? .5 : S(0, 2.2, t); return Object.assign(CAM.orbit([f[0], f[1] + .95 - .28 * S(.2, 1, t), f[2]], a, .07, 2.5 - .75 * u, .72), { fd: .5 }); });
  }
  function win() { if (!H.on) return; H.cue = { pose: 'moon', look: null }; }
  Object.defineProperty(H, 'R', { get: () => R });
  return Object.assign(H, { load, frame, draw, tick, act, say, head, bone, palm, tip, amulet, turnK, roof, express, place, caught, win, opening, step() { const q = H.stepQ; H.stepQ = 0; return q; }, fc });
})();
