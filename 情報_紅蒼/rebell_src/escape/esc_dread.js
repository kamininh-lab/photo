// ===== x_escape_dread.js =====

// ============================================================
//  x_escape_dread.js : 夜の城の気配と、追いつめられる山場（2026-12-06 追加）
//  ユーザーの答え：「気配と音でじわじわ」「追いつめられる山場」「正体の分からない『何か』がさまよう」。
//  おどかし（急に大きな音や顔を出すこと）は、入れない
//  ・灯り：ひとつめの鍵のあと、亥の刻の鐘で城じゅうの灯りが消える（escBlackout）。しばらくして少し戻るが、前より暗い。ときどき、ゆれる・ふっと消える
//  ・気配：遠い足音・ささやき・扉の音・戸棚の中からの音・廊下の先をよぎる影（どれも、害はない）
//  ・「何か」：鐘のあと、屋内をさまよう。動くものを数える。動かなければ、すりぬけていく。走れば逃げきれる。水牢には入ってこない
//  ・よろいの飾り：見ていないあいだだけ、首がこちらを向く。眠っている機兵の頭も
//  ・山場：ふたつめの鍵で鐘が鳴り、見張りが工房へ駆けつける。みっつめの鍵のあと、正門の落とし格子が降りてくる（巻き上げ機で上げなおせる）
//  しくみも文も、作り手の解釈。「何か」の正体は、決めていない
// ============================================================

// ---------- 音（左右どちらから聞こえるか、つき）----------
function escPan(pan) {
  const c = AU.ctx;
  if (!pan || !c.createStereoPanner) return AU.sfx;
  const p = c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); p.connect(AU.sfx);
  return p;
}
const escPanTo = (x, z) => clamp(Math.sin(angD(Math.atan2(x - P.x, -(z - P.z)), P.yaw)), -1, 1);
function escSfx2(kind, v, pan) {
  if (!auLive()) return;
  const k = v === undefined ? 1 : v; if (k < 0.01) return;
  const t = AU.ctx.currentTime + 0.02, d = escPan(pan || 0);
  if (kind === 'steps') { const n = 4 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const tt = t + i * 0.68, f = 1 - i * 0.1; auTone(tt, 0.16, 74, 46, 0.09 * k * f, 0.006, d); auNoise(tt, 0.08, 'lowpass', 320, 1, 0.04 * k * f, 0.005, d); } }
  else if (kind === 'whisper') { auNoise(t, 1.5, 'bandpass', 2300, 7, 0.03 * k, 0.5, d); auNoise(t + 0.6, 1.3, 'bandpass', 3100, 9, 0.022 * k, 0.4, d); auNoise(t + 1.5, 0.9, 'bandpass', 1900, 7, 0.02 * k, 0.3, d); }
  else if (kind === 'door') { auTone(t, 0.7, 190, 120, 0.016 * k, 0.25, d, 'sawtooth'); auTone(t + 0.72, 0.3, 62, 38, 0.16 * k, 0.006, d); auNoise(t + 0.72, 0.18, 'lowpass', 260, 1, 0.08 * k, 0.005, d); }
  else if (kind === 'knock') { for (let i = 0; i < 3; i++) { auTone(t + i * 0.36, 0.09, 150, 108, 0.1 * k, 0.004, d, 'triangle'); auNoise(t + i * 0.36, 0.05, 'lowpass', 520, 1, 0.06 * k, 0.003, d); } }
  else if (kind === 'drone') { auTone(t, 0.95, 46, 44, 0.15 * k, 0.28, d, 'sine'); auTone(t, 0.95, 69.5, 68, 0.04 * k, 0.32, d, 'sawtooth'); auNoise(t, 0.85, 'bandpass', 900, 8, 0.016 * k, 0.3, d); }
  else if (kind === 'count') { auNoise(t, 0.4, 'bandpass', 1800, 5, 0.05 * k, 0.1, d); auTone(t, 0.34, 98, 92, 0.07 * k, 0.06, d, 'sine'); }
  else if (kind === 'found') { auTone(t, 1.7, 49, 98, 0.2 * k, 0.6, d, 'sawtooth'); auNoise(t, 1.3, 'bandpass', 700, 3, 0.07 * k, 0.4, d); auTone(t + 0.1, 1.5, 147, 144, 0.05 * k, 0.5, d, 'sine'); }
  else if (kind === 'touch') { auTone(t, 0.9, 240, 60, 0.16 * k, 0.02, d, 'sine'); auNoise(t, 0.8, 'highpass', 3000, 0.7, 0.07 * k, 0.04, d); auTone(t, 1.3, 41, 39, 0.26 * k, 0.04, d); }
  else if (kind === 'out') { auNoise(t, 0.35, 'lowpass', 500, 1, 0.06 * k, 0.03, d); auTone(t, 0.3, 110, 50, 0.06 * k, 0.02, d); }
  else if (kind === 'flick') { auNoise(t, 0.05, 'highpass', 4000, 1, 0.025 * k, 0.004, d); auNoise(t + 0.13, 0.04, 'highpass', 4400, 1, 0.02 * k, 0.004, d); }
  else if (kind === 'chain') { for (let i = 0; i < 7; i++) auNoise(t + i * 0.075, 0.05, 'bandpass', 2500 + (i % 3) * 520, 5, 0.06 * k, 0.004, d); auTone(t, 0.4, 82, 60, 0.06 * k, 0.03, d); }
  else if (kind === 'slam') { auTone(t, 0.7, 62, 27, 0.42 * k, 0.005, d); auNoise(t, 0.45, 'lowpass', 420, 1, 0.26 * k, 0.005, d); for (let i = 0; i < 5; i++) auNoise(t + 0.08 + i * 0.07, 0.05, 'bandpass', 2400 + (i % 3) * 500, 5, 0.05 * k, 0.004, d); }
  else if (kind === 'crank') { auNoise(t, 0.06, 'bandpass', 1500, 4, 0.09 * k, 0.004, d); auTone(t, 0.07, 220, 176, 0.045 * k, 0.004, d, 'square'); }
  else if (kind === 'voice') { auTone(t, 2.3, 58, 52, 0.18 * k, 0.35, d, 'sawtooth'); auTone(t, 2.3, 87, 85, 0.07 * k, 0.45, d, 'sine'); auNoise(t, 1.9, 'lowpass', 240, 1, 0.06 * k, 0.45, d); }
  else if (kind === 'pass') { auTone(t, 2.5, 52, 47, 0.13 * k, 0.9, d, 'sine'); auNoise(t, 2.3, 'bandpass', 300, 3, 0.045 * k, 0.9, d); }
  else if (kind === 'farbell') { auBell(33, t, 0.05 * k, 6.5, d); auBell(40, t + 0.03, 0.028 * k, 5.5, d); }
  else if (kind === 'wind') { const f = auNoise(t, 3.4, 'bandpass', 360, 2, 0.045 * k, 1.5, d); f.frequency.linearRampToValueAtTime(640, t + 1.7); f.frequency.linearRampToValueAtTime(330, t + 3.3); }
}

// ---------- 字幕（画面の下のほうに、うすく出る。音を消していても、気配が分かるように）----------
const ESC_CAP = { el: null, T: 0, up: 0 };
function escDreadUi() { const d = document.createElement('div'); d.id = 'escDread'; document.body.appendChild(d); ESC_CAP.el = d; }
// strong = 1 … 数える声　2 … みつけた・かぞえた・帝王の声
// strong: 1 = 大きめ　2 = 門の声など（短く、大きく）　3 = 人の言葉（長いので、折り返す）
function escDreadCap(text, strong) {
  const e = ESC_CAP.el; if (!e) return;
  e.textContent = text; if (strong === 3) e.innerHTML = e.innerHTML.replace(/。――/g, '。<wbr>――\u2060'); e.className = 'on' + (strong ? ' s' + strong : ''); e.style.bottom = ''; ESC_CAP.up = 0; escCapPlace();
  clearTimeout(ESC_CAP.T); ESC_CAP.T = setTimeout(() => { e.className = ''; }, strong > 1 ? 3400 : 2700);
}
// 札（#toast）やひとりごと（#memo）が出ているときは、字幕をその上へよける。出ているあいだは、下げもどさない
function escCapPlace() {
  const e = ESC_CAP.el; if (!e || !e.classList.contains('on')) return; let t = 1e9;
  for (const id of ['toast', 'memo']) { const q = $(id); if (q.classList.contains('on')) t = Math.min(t, q.getBoundingClientRect().top); }
  const b = Math.round(innerHeight - t + 22); if (t < 1e9 && b > innerHeight * 0.29 && b > ESC_CAP.up) { ESC_CAP.up = b; e.style.bottom = b + 'px'; }
}

// ---------- 灯り ----------
// k = 暗さ（0 ふつう 〜 1 まっ暗）。屋内の明るさ・灯りのかがやき・窓の明かりを、まとめて落とす（外は、紅い月のまま）
// もとのゲームは、設定を変えるたびに ENVC を作りなおす。こちらが書いた値と違っていたら、もとの値を取りなおす
const ESC_DK = { k: 0, black: 0, out: 0, near: 0, nearK: 0, flT: 0, b: null, w: null, ind: [0, 0, 0] };
const ESC_DK_BASE = 0.3;                       // 亥の刻の鐘のあとの、ふだんの暗さ
function escLight(dt) {
  const D = ESC_DK;
  if (ENVC.lamp === undefined || !ENVC.indoor) return;
  const w = D.w;
  if (!w || ENVC.lamp !== w.lamp || ENVC.win !== w.win || ENVC.indoor !== D.ind || ENVC.expoIn !== w.expoIn) D.b = { lamp: ENVC.lamp, win: ENVC.win, indoor: ENVC.indoor.slice(), expoIn: ENVC.expoIn };
  const b = D.b;
  D.nearK += (D.near - D.nearK) * Math.min(1, dt * 2.5);
  const tgt = Math.max((ESC.ev & 1) ? ESC_DK_BASE : 0, D.black > 0 ? Math.min(1, D.black / 6) : 0, D.out > 0 ? 0.9 : 0, D.nearK * 0.85);
  D.k += (tgt - D.k) * Math.min(1, dt * (tgt > D.k ? 5 : 0.7));
  // ゆれ：ふだんは、ろうそくらしく少しだけ。flT のあいだは、消えかける
  const t = ESC.t, fl = D.flT > 0 ? 0.3 + 0.7 * Math.abs(Math.sin(t * 23) * Math.sin(t * 7.7 + 2)) : 1;
  const f = (1 - 0.035 * (0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1.7))) * fl, fk = 0.55 + 0.45 * fl, k = D.k;
  const lamp = b.lamp * (1 - 0.94 * k) * f, win = b.win * (1 - 0.85 * k), ei = b.expoIn * (1 - 0.18 * k);
  D.ind[0] = b.indoor[0] * (1 - 0.70 * k) * fk; D.ind[1] = b.indoor[1] * (1 - 0.64 * k) * fk; D.ind[2] = b.indoor[2] * (1 - 0.52 * k) * fk;      // 暗くなるほど、冷たい色へ
  ENVC.lamp = lamp; ENVC.win = win; ENVC.indoor = D.ind; ENVC.expoIn = ei;
  if (!w) D.w = { lamp, win, expoIn: ei }; else { w.lamp = lamp; w.win = win; w.expoIn = ei; }
}
// 亥の刻の鐘：城じゅうの灯りが消える（玉座の声の終わりに呼ばれる。x_escape_talk.js）
function escBlackout() {
  ESC.ev |= 1; ESC_DK.black = 78; ESC_DK.flT = 0;
  escSfx('bell'); escSfx2('out', 1, 0);
  if (ESC_WR.st === 'away') ESC_WR.T = 9;
}

// ---------- 気配（害はない。音と、灯りと、遠くの影）----------
const ESC_AM = { t: 7, ph: null, slit: 0, slitDir: 1, last: '' };
const ESC_DR = { rushHint: 0 };
const escInPool = (x, y, z) => y < -1.5 && x > 87 && x < 119 && z > 95 && z < 123;      // 水牢の中（「何か」は、水の上を歩かない）
// 画面の中に見えているか（カメラの向きと見通し）
function escInView(x, y, z, half) {
  const e = CAM.eye(), dx = x - e[0], dz = z - e[2];
  if (Math.hypot(dx, dz) < 0.6) return true;
  if (Math.abs(angD(Math.atan2(dx, -dz), CAM.yaw)) > (half || 1.0)) return false;
  return escLos(e[0], e[1], e[2], x, y, z);
}
// 廊下の先を、影がよぎる（目はない。追ってこない）
function escPhantom() {
  const fx = Math.sin(P.yaw), fz = -Math.cos(P.yaw);
  for (let k = 0; k < 3; k++) {
    const d = 11 + Math.random() * 9, off = (Math.random() - 0.5) * 0.5, c = Math.cos(off), s = Math.sin(off), dx = fx * c - fz * s, dz = fx * s + fz * c;
    const i = nvNear(P.x + dx * d, P.y, P.z + dz * d, 1.5); if (i < 0) continue;
    const x = NV.x[i], y = NV.y[i], z = NV.z[i];
    if (Math.abs(y - P.y) > 0.6 || hmapAt(x, z) <= y + 2 || !escLos(P.x, P.eyeY, P.z, x, y + 1.3, z)) continue;
    const sd = Math.random() < 0.5 ? 1 : -1, sp = 1.5;
    ESC_AM.ph = { x: x + dz * sd * 1.6, y, z: z - dx * sd * 1.6, vx: -dz * sd * sp, vz: dx * sd * sp, t: 0, life: 2.2 };
    return true;
  }
  return false;
}
function escAmbTick(dt, PS) {
  const A = ESC_AM, D = ESC_DK;
  if (A.ph) { const p = A.ph; p.t += dt; p.x += p.vx * dt; p.z += p.vz * dt; if (p.t >= p.life) A.ph = null; }
  if (A.slit > 0) A.slit -= dt;
  if (D.out > 0) D.out -= dt;
  if (D.flT > 0) D.flT -= dt;
  if (ESC.alert || ESC.lv >= 3 || ESC_WR.st === 'hunt' || (ESC.phase === 3 && ESC_GT.st !== 'open') || escKjStage()) return;      // 追われているあいだと、「あの人」の場面のあいだは、鳴らさない
  A.t -= dt; if (A.t > 0) return;
  const bell = ESC.ev & 1, rp = () => (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.55);
  A.t = bell ? 9 + Math.random() * 11 : 14 + Math.random() * 13;
  if (PS.dark) {                               // 外：遠い鐘か、風
    if (Math.random() < 0.5) escSfx2('farbell', 1, rp()); else escSfx2('wind', 1, rp());
    return;
  }
  if (ESC.hidden && bell && Math.random() < 0.55) {      // 戸棚のすきまの前を、何かが通る
    A.slit = 2.6; A.slitDir = Math.random() < 0.5 ? 1 : -1; escSfx2('pass', 1, 0); escDreadCap('（すきまの前を、何かが通りすぎた）'); return;
  }
  const L = bell ? [['flick', 14], ['outage', 14], ['steps', 16], ['whisper', 14], ['door', 10], ['knock', 16], ['shade', 16]] : [['flick', 40], ['steps', 30], ['door', 30]];
  let ev = '';
  for (let tries = 0; tries < 4; tries++) {
    let r = Math.random() * L.reduce((s, e) => s + e[1], 0);
    for (const e of L) { r -= e[1]; if (r <= 0) { ev = e[0]; break; } }
    if (ev !== A.last) break;
  }
  A.last = ev;
  if (ev === 'shade' && !ESC.hidden && escPhantom()) { escSfx2('pass', 0.35, 0); return; }
  if (ev === 'shade') ev = 'whisper';
  if (ev === 'knock') {
    let best = null, bd = 7;
    for (const s of ESC.spots) { if (ESC.hidden === s || Math.abs(s.fy - P.y) > 1.2) continue; const d = Math.hypot(s.fx - P.x, s.fz - P.z); if (d < bd && d > 1.5) { bd = d; best = s; } }
    if (best) { escSfx2('knock', 1, escPanTo(best.fx, best.fz)); escDreadCap(best.barrel ? '（大だるの中から、こつ、こつ、と音がした）' : '（戸棚の中から、こつ、こつ、と音がした）'); return; }
    ev = 'steps';
  }
  if (ev === 'flick') { D.flT = 0.9 + Math.random() * 0.8; escSfx2('flick', 1, 0); }
  else if (ev === 'outage') { D.out = 2.2 + Math.random() * 1.6; escSfx2('out', 1, 0); escDreadCap('（灯りが、ふっと消えた）'); }
  else if (ev === 'steps') { escSfx2('steps', 0.6 + Math.random() * 0.3, rp()); escDreadCap('（遠くで、足音）'); }
  else if (ev === 'whisper') { escSfx2('whisper', 1, rp()); escDreadCap('（……ささやき声）'); }
  else if (ev === 'door') { escSfx2('door', 1, rp()); escDreadCap('（どこかで、扉がしまった）'); }
}

// ---------- よろいの飾り（回廊に立つ。見ていないあいだだけ、首がこちらを向く）----------
// [x, y, z, 向き]：向き 180 = +z（南）を向く、0 = -z（北）を向く。うしろの壁まで 0.27m（いまの城の中で測った場所。歩ける網を作る前に置くので、道はよけて通る）
const ESC_ARM = [[102.5, 10.95, 7.82, 180], [128.5, 10.95, 7.82, 180], [137.5, 10.95, 7.82, 180], [109.5, 7.35, 7.82, 180], [125.5, 7.35, 7.82, 180], [121.5, 7.35, 10.13, 0],
  [113.5, 3.75, 7.82, 180], [132.5, 3.75, 7.82, 180], [103.5, 3.75, 10.13, 0], [117.5, 0.15, 7.82, 180], [105.5, 0.15, 7.82, 180], [127.5, 0.15, 10.13, 0],
  [110, 10.95, -21.37, 0], [111, 7.35, -23.63, 180], [124, 3.75, -23.63, 180], [98, 0.15, -23.63, 180], [44, 0.15, 0.37, 180], [72, 0.15, 0.37, 180], [52, 10.95, 0.37, 180],
  [116.5, 2.35, 24.87, 180], [132.5, 9.55, 24.87, 180]];
const ESC_ARMS = [];
function escArmour(x, y, z, s) {               // s = 1：+z を向く　-1：-z を向く（頭は、毎コマ描く）
  const A = [46, 42, 54], A2 = [28, 25, 33], HM = escHsMat('metal'), HP = escHsMat('plain');      // 体は別の束に（骨のあるモデルで描くコマだけ、かくせるように）
  escK('conc', x - 0.34, y, z - 0.22, x + 0.34, y + 0.12, z + 0.22, ESC_ST2);                                                                          // 台
  for (const lx of [-0.12, 0.12]) { escK(HM, x + lx - 0.075, y + 0.12, z - 0.09, x + lx + 0.075, y + 0.96, z + 0.09, A2); escK(HM, x + lx - 0.085, y + 0.12, z - 0.1 + s * 0.04, x + lx + 0.085, y + 0.2, z + 0.1 + s * 0.04, A2); }   // 脚と、足
  escK(HM, x - 0.22, y + 0.96, z - 0.14, x + 0.22, y + 1.56, z + 0.14, A);                                                                        // 胴
  escK(HP, x - 0.14, y + 0.58, z + s * 0.145 - 0.008, x + 0.14, y + 1.0, z + s * 0.145 + 0.008, ESC_RED);                                         // 前だれ
  escK(HP, x - 0.25, y + 0.42, z - s * 0.165 - 0.008, x + 0.25, y + 1.52, z - s * 0.165 + 0.008, ESC_CLOTH);                                      // マント
  escK(HM, x - 0.34, y + 1.5, z - 0.17, x + 0.34, y + 1.62, z + 0.17, A2);                                                                        // 肩
  for (const lx of [-0.31, 0.31]) escK(HM, x + lx - 0.06, y + 0.92, z - 0.07, x + lx + 0.06, y + 1.5, z + 0.07, A);                               // 腕
  const hx = x + 0.4 * s, hz = z + s * 0.1;                                                                                                            // 槍（右手。石突きを台に）
  escK(HM, hx - 0.018, y + 0.12, hz - 0.018, hx + 0.018, y + 2.34, hz + 0.018, [20, 18, 22]);
  escK(HM, hx - 0.012, y + 2.0, hz - 0.1, hx + 0.012, y + 2.32, hz + 0.1, ESC_BLADE);
  solid(x - 0.44, y, z - 0.22, x + 0.44, y + 1.9, z + 0.22);
}
function escArmTick(dt) {
  for (const a of ESC_ARMS) {
    const dx = P.x - a.x, dz = P.z - a.z, d = Math.hypot(dx, dz);
    if (d > 14 || Math.abs(P.y - a.y) > 1.5) continue;
    const e = CAM.eye(), ux = e[0] - a.x, uz = e[2] - a.z, ud = Math.hypot(ux, uz);      // 見ているのは、画面の目（カメラ）。首は、主人公のほうへ回る
    a.T -= dt;
    if (a.T <= 0) { a.T = 0.2 + (a.i % 5) * 0.013; const k = 0.62 / Math.max(ud, 0.62); a.los = escLos(e[0], e[1], e[2], a.x + ux * k, a.y + 1.76, a.z + uz * k); }      // 像そのものの当たり判定に当たらないよう、少し手前を見る
    if (a.los && (ud < 0.9 || Math.abs(angD(Math.atan2(-ux, uz), CAM.yaw)) < 1.0)) continue;      // 見ているあいだは、動かない
    a.hy += clamp(clamp(angD(Math.atan2(dx, -dz), a.yaw), -1.3, 1.3) - a.hy, -0.55 * dt, 0.55 * dt);
  }
}
// 眠っている機兵の頭も、見ていないあいだに、こちらへ回る（動きだしたら、まっすぐに戻る）
function escMechHeads(dt) {
  for (const g of ESC.guards) {
    if (!g.hunter) continue;
    if (!escOff(g)) { g.hy += clamp(-g.hy, -2 * dt, 2 * dt); continue; }
    const dx = P.x - g.x, dz = P.z - g.z, d = Math.hypot(dx, dz);
    if (d > 34 || Math.abs(P.y - g.y) > 4) continue;
    const e = CAM.eye(), ux = e[0] - g.x, uz = e[2] - g.z, ud = Math.hypot(ux, uz);
    g.hT = (g.hT || 0) - dt;
    if (g.hT <= 0) { g.hT = 0.25; const k = 1.0 / Math.max(ud, 1.0); g.hLos = escLos(e[0], e[1], e[2], g.x + ux * k, g.y + 2.4, g.z + uz * k); }
    if (g.hLos && Math.abs(angD(Math.atan2(-ux, uz), CAM.yaw)) < 1.0) continue;
    g.hy += clamp(clamp(angD(Math.atan2(dx, -dz), g.yaw), -1.1, 1.1) - g.hy, -0.3 * dt, 0.3 * dt);
  }
}
const ESC_MROW = [32, 56, 26, 62, 20, 68, 14, 74];      // 閲兵場の列の、動かない機兵（まん中から順に、目に火がはいる）

// ---------- ふたつめの鍵：鐘が鳴り、見張りが工房へ駆けつける ----------
function escRush() {
  const o = ESC_OBJ[1], node = nvNear(o.px, o.py, o.pz, 3);
  escSfx('bell');
  toast('城じゅうに、鐘が鳴りひびく', '幽閉の間が空だと、気づかれた。見張りが、工房へ駆けつける');
  ESC.say(ESC_ME, '鐘……！　ここへ来る。隠れなくちゃ。', '戸棚に隠れるか、となりの倉の隠し通路へ');
  ESC.raise(2, o.px, o.py, o.pz);
  ESC_DR.rushHint = 14;
  if (node < 0) return;
  // 近い順に三人（もう工房の中にいる見張りは、持ち場のまま）
  const c = ESC.guards.filter(g => !escOff(g) && !g.hunter && (g.st === 'patrol' || g.st === 'sus' || g.st === 'search'))
    .map(g => [Math.hypot(g.x - o.px, g.z - o.pz) + Math.abs(g.y - o.py) * 3, g]).filter(e => e[0] > 9).sort((a, b) => a[0] - b[0]);
  let n = 0;
  for (const e of c) {
    if (n >= 3) break;
    const g = e[1];
    if (escGoto(g, node, 120000)) { g.st = 'inv'; g.t = 0; g.wait = 0; g.rush = 1; g.sweep = 1; g.check = null; g.susp = Math.max(g.susp, 0.3); n++; }
  }
}

// ---------- 「何か」 ----------
// away = いない　drift = さまよう　hunt = 数えおわって、こちらへ来る
const ESC_WR = { st: 'away', T: 10, x: 0, y: 0, z: 0, yaw: 0, path: null, pi: 0, sp: 0, ph: 0, spK: 1, stuck: 0, aw: 0, cnt: 0, fade: 0, life: 0, huntT: 0, repT: 0, stillT: 0, passT: 0, touchK: 0, sT: 0, d: 99, dy: 0, outT: 0, stT: 0, sx: 0, sz: 0 };
function escWrLeave(T) { const W = ESC_WR; W.st = 'away'; W.T = T; W.path = null; W.cnt = 0; ESC_DK.near = 0; }
// 主人公から 15〜28m、同じ階の屋内で、見えていない場所に現れる（1 回に 1 か所だけ試す）
function escWrSpawn(PS) {
  if (PS.node < 0) return false;
  const W = ESC_WR, a = Math.random() * 6.2832, d = 15 + Math.random() * 13;
  const i = nvNear(P.x + Math.cos(a) * d, P.y, P.z + Math.sin(a) * d, 2); if (i < 0) return false;
  const x = NV.x[i], y = NV.y[i], z = NV.z[i];
  if (Math.abs(y - P.y) > 1.2 || hmapAt(x, z) <= y + 2 || escInPool(x, y, z) || Math.hypot(x - P.x, z - P.z) < 13) return false;
  if (escLos(P.x, P.eyeY, P.z, x, y + 1.3, z) || escLos(...CAM.eye(), x, y + 1.3, z)) return false;
  const p = nvPath(i, PS.node, 25000); if (!p || p.length > 170) return false;      // 歩いて来られる場所だけ
  W.x = x; W.y = y; W.z = z; W.yaw = Math.atan2(P.x - x, -(P.z - z)); W.path = null; W.pi = 0; W.sp = 0; W.stuck = 0; W.stT = 0; W.sx = x; W.sz = z;
  W.st = 'drift'; W.life = 55 + Math.random() * 30; W.aw = 0; W.cnt = 0; W.fade = 0; W.repT = 0; W.stillT = 0; W.passT = 0; W.outT = 0;
  return true;
}
// さまよう先：6 割は主人公の近く（4〜11m）、あとは気まぐれ。屋内だけ。水牢へは行かない
function escWrTarget(PS) {
  const W = ESC_WR, a = Math.random() * 6.2832; let x, y, z;
  if (Math.random() < 0.62 && PS.node >= 0 && !PS.dark) { const r = 4 + Math.random() * 7; x = P.x + Math.cos(a) * r; z = P.z + Math.sin(a) * r; y = P.y; }
  else { const r = 8 + Math.random() * 12; x = W.x + Math.cos(a) * r; z = W.z + Math.sin(a) * r; y = W.y; }
  const i = nvNear(x, y, z, 2);
  if (i < 0 || hmapAt(NV.x[i], NV.z[i]) <= NV.y[i] + 2 || escInPool(NV.x[i], NV.y[i], NV.z[i])) return false;
  return escGoto(W, i, 12000);
}
function escWrTouch() {
  const W = ESC_WR;
  W.touchK = 1; ESC.stat.wr++; escSfx2('touch', 1, 0); escDreadCap('――かぞえた', 2);
  ESC.hp = Math.max(0, ESC.hp - 1); ESC.ifr = 1.3; HIME.act('hit');
  if (ESC.carry) escDropBody(null);
  escWrLeave(26 + Math.random() * 14); W.aw = 0;
  if (ESC.hp <= 0) return escCaught(null, '闇に、のまれた……');
  ESC.save();
  toast('冷たいものに、触れられた', '体力 ' + ESC.hp + ' / 3　動かなければ、数えられない（走れば、逃げきれる）');
}
function escWraithTick(dt, PS, sp) {
  const W = ESC_WR, D = ESC_DK;
  if (W.touchK > 0) W.touchK = Math.max(0, W.touchK - dt * 1.2);
  if (!(ESC.ev & 1)) { D.near = 0; return; }
  const pool = escInPool(P.x, P.y, P.z);
  if (W.st === 'away') {
    W.fade = Math.max(0, W.fade - dt * 1.4); W.aw = Math.max(0, W.aw - dt * 0.3); W.d = 99; D.near = 0;
    W.T -= dt;
    if (W.T <= 0) { W.T = 0.7; if (!PS.dark && !pool && !ESC.alert && D.black < 70) escWrSpawn(PS); }
    return;
  }
  const dx = P.x - W.x, dz = P.z - W.z, d = Math.hypot(dx, dz), dy = Math.abs(P.y - W.y), still = sp < 0.35 || !!ESC.hidden;
  W.d = d; W.dy = dy;
  W.fade = Math.min(1, W.fade + dt * 0.7);
  W.stillT = still ? W.stillT + dt : 0;
  if (W.passT > 0) W.passT -= dt;
  D.near = dy < 3 ? clamp(1 - (d - 4) / 12, 0, 1) : 0;                                   // 近づくほど、灯りがしぼむ
  W.sT -= dt;
  if (W.sT <= 0) { W.sT = 0.55; if (d < 20 && dy < 4) escSfx2('drone', Math.pow(1 - d / 20, 1.5) * (W.st === 'hunt' ? 1.5 : 1), escPanTo(W.x, W.z)); }
  if (!ESC.wrSaid && d < 12 && dy < 2.5) { ESC.wrSaid = 1; toast('灯りが、しぼんでいく', '何かが、近くを通る。動かなければ、数えられない（戸棚の中なら、なおいい）'); }
  for (const g of ESC.guards) {                                                          // 見張りは、目をそらすように教わっている
    if (g.hunter || escOff(g) || g.st === 'down' || g.st === 'carried') continue;
    if (Math.abs(g.y - W.y) < 2 && Math.hypot(g.x - W.x, g.z - W.z) < 6.5) g.daze = Math.max(g.daze, 0.6);
  }
  if (W.st === 'drift') {
    // --- 数える：近くで動くものを（壁ごしでも）。しゃがめば、ほとんど数えられない。走ると、すぐ ---
    if (d < 10.5 && dy < 2.5 && !pool && !still) W.aw = Math.min(1, W.aw + (ESC.crouch ? 0.05 : sp > PS.walk * 1.2 ? 0.62 : 0.17) * (ESC.cloakT > 0 ? 0.6 : 1) * (1.35 - d / 10.5) * dt);
    else W.aw = Math.max(0, W.aw - (ESC.hidden ? 0.3 : 0.16) * dt);
    const lv = W.aw >= 0.85 ? 3 : W.aw >= 0.58 ? 2 : W.aw >= 0.3 ? 1 : 0;
    if (lv > W.cnt) { W.cnt = lv; escDreadCap(['', '……ひとつ……', '……ふたつ……', '……みっつ……'][lv], 1); escSfx2('count', 1, escPanTo(W.x, W.z)); }
    else if (W.cnt > 0 && W.aw < [0, 0.16, 0.42, 0.68][W.cnt]) W.cnt--;                 // 少し下がってから、数えなおす
    if (W.aw >= 1) { W.st = 'hunt'; W.huntT = 9; W.repT = 0; W.cnt = 0; D.flT = 1.2; escDreadCap('――みつけた', 2); escSfx2('found', 1, 0); return; }
    W.life -= dt; W.repT -= dt;
    const arrived = escMove(W, PS.walk * 0.36, dt, 2.2);
    if ((arrived || !W.path) && W.repT <= 0) { W.repT = 0.6; escWrTarget(PS); }
    W.outT = PS.dark ? W.outT + dt : 0;
    if (W.life <= 0 || d > 48 || dy > 5 || W.outT > 8 || escInPool(W.x, W.y, W.z)) return escWrLeave(14 + Math.random() * 16);
  } else {
    // --- 来る：歩くより速く、走るよりおそい。足を止めれば（まだ離れているうちなら）見失う ---
    W.huntT -= dt; W.aw = 1; W.repT -= dt;
    if (W.repT <= 0) { W.repT = 0.4; if (PS.node >= 0) escGoto(W, PS.node, 15000); }
    escMove(W, PS.walk + (PS.run - PS.walk) * 0.38, dt, 6);
    if ((W.stillT >= 1.4 && d > 2.4 && !ESC.hidden) || (ESC.hidden && d > 3) || pool) { W.st = 'drift'; W.aw = 0.35; W.cnt = 1; W.repT = 0; W.path = null; escDreadCap('（……気配が、遠ざかる）'); return; }
    if (W.huntT <= 0) { escDreadCap('（……気配が、消えた）'); return escWrLeave(20 + Math.random() * 15); }
  }
  // 動けなくなったら、いったん消える
  if (W.sp > 0) { W.stT += dt; if (W.stT > 1.5) { if (Math.hypot(W.x - W.sx, W.z - W.sz) < 0.15) { W.stuck++; W.path = null; if (W.stuck > 2) return escWrLeave(6); } else W.stuck = 0; W.stT = 0; W.sx = W.x; W.sz = W.z; } }
  // --- 触れる：動かないもの（戸棚の中のもの）は、数えられない。すりぬけていく ---
  if (d < 1.15 && dy < 1.3 && W.passT <= 0) {
    if (ESC.hidden || W.stillT >= 0.5) {
      W.passT = 4; W.st = 'drift'; W.aw = Math.min(W.aw, 0.35); W.cnt = W.aw >= 0.3 ? 1 : 0; W.repT = 0; W.path = null;
      escSfx2('pass', 1, 0);
      if (ESC.hidden) { ESC_AM.slit = 2.6; ESC_AM.slitDir = Math.random() < 0.5 ? 1 : -1; escDreadCap('（戸棚のすぐ外を、冷たいものが通りすぎた）'); }
      else escDreadCap('（冷たいものが、体をすりぬけていった）');
    } else if (!(ESC.ifr > 0)) escWrTouch();
  }
}

// ---------- 正門の落とし格子と、巻き上げ機 ----------
// open = 上がっている　fall = 降りてくる　down = 降りきった　held = 巻き上げて、止まっている
const GT_X0 = 76.0, GT_X1 = 83.5, GT_Z = 118.6, GT_GAP = 2.5, GT_STAND = 1.85, GT_CROUCH = 1.1, GT_WX = 73.0, GT_WZ = 117.2;
const ESC_GT = { st: 'open', gap: GT_GAP, v: 0, hold: 0, cranking: false, ck: 0, cT: 0, nT: 0, rT: 0, node: -1, bumpT: 0 };
const escGateV2 = () => GT_GAP / ((6.8 / CF_SP[CF.sp][1] + 3.0) / (1 - GT_CROUCH / GT_GAP));      // 巻き上げたあと、また降りる速さ
function escGateDrop() {
  const G = ESC_GT, run = CF_SP[CF.sp][1], d = Math.max(4, GT_Z - 0.6 - P.z) + Math.max(0, Math.abs(P.x - 79.75) - 3.2);
  // まっすぐ走って、最後にしゃがめば、3 秒の余裕でくぐれる速さ
  G.st = 'fall'; G.v = GT_GAP / ((d / run + 3.0) / (1 - GT_CROUCH / GT_GAP)); G.rT = 0;
  escDreadCap('――門を、おろせ。', 2); escSfx2('voice', 1, 0); escSfx2('chain', 1, 0);
  toast('落とし格子が、降りてくる！', '走って、しゃがんで（C）くぐれ。間に合わなければ、門の西の巻き上げ機（E を押しつづける）');
}
function escWinchNear() {
  const G = ESC_GT;
  if (ESC.phase !== 3 || (G.st !== 'fall' && G.st !== 'down') || P.y > -2 || Math.hypot(P.x - GT_WX, P.z - GT_WZ) > 1.7) return null;
  return 'E を押しつづける：巻き上げ機を回す';
}
// 毎コマ（鍵が三つそろってから）。門をくぐりぬけたら true
function escGateTick(dt) {
  const G = ESC_GT, low = P.y < -2;
  if (G.st === 'open') { if (low && !(ESC_KJ.hush > 0) && ((P.z > 106 && P.x > 60 && P.x < 98) || Math.hypot(P.x - 79.5, P.z - 108.5) < 5.6)) escGateDrop(); }
  else {
    const crank = !!keys.KeyE && !ESC.hidden && !ESC.carry && escWinchNear() !== null;
    G.cranking = crank;
    if (crank) {                                 // 回しているあいだ、格子は上がる。音がして、見張りが来る
      G.ck += dt * 5; G.cT -= dt; G.nT -= dt;
      G.gap = Math.min(GT_GAP, G.gap + GT_GAP / 3.6 * dt);
      if (G.cT <= 0) { G.cT = 0.3; escSfx2('crank', 1, 0); }
      if (G.nT <= 0) { G.nT = 1.3; ESC.raise(1, P.x, P.y, P.z); escLure(G.node, GT_WX, LOW, GT_WZ, 30, 0.3); }
      if (G.gap >= GT_GAP) { G.st = 'held'; G.hold = 9; escSfx('found'); toast('格子が、上がった', 'いまのうちに、門をくぐれ。しばらくすると、また降りはじめる'); }
      else { G.st = 'fall'; G.v = escGateV2(); }
    } else if (G.st === 'held') {
      G.hold -= dt;
      if (G.hold <= 0) { G.st = 'fall'; G.v = escGateV2(); G.rT = 0; }
    } else if (G.st === 'fall') {
      G.gap -= G.v * dt; G.rT -= dt;
      if (G.rT <= 0) { G.rT = 0.55; escSfx2('chain', 0.5, escPanTo(79.75, GT_Z)); }
      if (G.gap <= 0) { G.gap = 0; G.st = 'down'; escSfx2('slam', 1, escPanTo(79.75, GT_Z)); toast('落とし格子が、降りきった', '門の西、塔の根もとの巻き上げ機を回す（E を押しつづける）。音がするので、背中に気をつけて'); }
    }
  }
  if (G.bumpT > 0) G.bumpT -= dt;
  if (low && P.x > GT_X0 - 0.3 && P.x < GT_X1 + 0.3) {
    if (G.gap < (ESC.crouch ? GT_CROUCH : GT_STAND) && P.z > GT_Z - 0.55 && P.z < GT_Z + 0.45) {
      if (P.z < GT_Z) {                          // 格子に、はばまれる
        P.z = GT_Z - 0.55; P.vz = Math.min(0, P.vz);
        if (G.bumpT <= 0) { G.bumpT = 4; if (G.gap >= GT_CROUCH) toast('頭が、格子にあたる', 'しゃがめば（C）、まだくぐれる'); else if (G.st === 'down' || G.gap < GT_CROUCH) toast('格子が、行く手をふさいでいる', '門の西、塔の根もとの巻き上げ機を回す（E を押しつづける）'); }
      } else P.z = GT_Z + 0.46;                  // もう半分くぐっていた：そのまま外へ
    }
    if (P.x > GT_X0 && P.x < GT_X1 && P.z > GT_Z + 0.45) return true;
  }
  return false;
}
function escGateDraw(time) {
  if (Math.hypot(P.x - 79.75, P.z - GT_Z) > 120) return;
  const G = ESC_GT, y0 = LOW + G.gap, I = [34, 30, 34], I2 = [50, 44, 48], sh = G.st === 'fall' ? Math.sin(time * 40) * 0.006 : 0;
  for (let x = GT_X0 + 0.25; x < GT_X1; x += 0.5) { dynBox(x + sh, y0 + 3.075, GT_Z, 0.045, 2.925, 0.045, 0, I, 255); dynBox(x + sh, y0 + 0.075, GT_Z, 0.025, 0.075, 0.025, 0.785, I2, 255); }
  for (let k = 0.4; k < 6; k += 0.93) dynBox(79.75 + sh, y0 + k, GT_Z, 3.75, 0.05, 0.03, 0, I2, 255);
  // 巻き上げ機の取っ手（回すと、まわる）
  const a = G.ck, hx = GT_WX - 0.56, hy = LOW + 0.75, hz = 117.7;
  for (let i = 1; i <= 3; i++) dynBox(hx, hy + Math.sin(a) * 0.075 * i, hz + Math.cos(a) * 0.075 * i, 0.02, 0.025, 0.025, 0, [40, 36, 40], 255);
  dynBox(hx - 0.07, hy + Math.sin(a) * 0.24, hz + Math.cos(a) * 0.24, 0.07, 0.03, 0.03, 0, ESC_WOOD, 255);
}

// ---------- まとめ：はじめ・やり直し・毎コマ ----------
function escDreadInit() {
  ESC_ARMS.length = 0;
  ESC_ARM.forEach((a, i) => ESC_ARMS.push({ i, x: a[0], y: a[1], z: a[2], yaw: a[3] * Math.PI / 180, hy: 0, T: i * 0.03, los: false }));
  ESC_GT.node = nvNear(GT_WX, LOW, GT_WZ, 2.5);
}
function escDreadReset(first) {
  const W = ESC_WR, G = ESC_GT, D = ESC_DK;
  W.st = 'away'; W.T = first ? 10 : 8; W.aw = 0; W.cnt = 0; W.fade = 0; W.path = null; W.touchK = 0; W.d = 99;
  G.st = 'open'; G.gap = GT_GAP; G.cranking = false; G.hold = 0; G.bumpT = 0;
  D.black = 0; D.out = 0; D.near = 0; D.flT = 0;
  ESC_AM.ph = null; ESC_AM.slit = 0; if (first) ESC_AM.t = 7;
  ESC_DR.rushHint = 0;
}
function escDreadTick(dt, PS, sp) {
  const D = ESC_DK;
  if (D.black > 0) { D.black -= dt; if (D.black <= 0) { D.black = 0; toast('灯りが、少しだけ戻った', '見張りが、手燭に火を入れなおしたらしい。けれど、城は前より暗い'); } }
  if (ESC.rushT > 0) { ESC.rushT -= dt; if (ESC.rushT <= 0) { ESC.rushT = 0; escRush(); } }
  if (ESC_DR.rushHint > 0) ESC_DR.rushHint -= dt;
  escAmbTick(dt, PS); escArmTick(dt); escMechHeads(dt);
  escWraithTick(dt, PS, sp);
}
// 画面の上の赤い帯に出す文（0.1 秒ごと）。alert = 見張りに追われている（そのときは、門と「何か」のことだけ）
function escDreadSlow(alert) {
  const G = ESC_GT, W = ESC_WR;
  document.body.classList.toggle('escGate', ESC.phase === 3 && G.st !== 'open');      // 門の山場のあいだは、場所の名前（「正門」）を出さない（格子の高さの表示と重なる）
  if (ESC.phase === 3 && G.st !== 'open' && P.y < -2 && Math.hypot(P.x - 79.5, P.z - 112) < 36) {
    if (G.cranking) return '巻き上げ機を回している……（E をはなすと、格子はまた降りる）';
    if (G.st === 'held') return '格子が上がった。いまのうちに、門をくぐれ';
    if (G.st === 'down') return '落とし格子が降りた。門の西、塔の根もとの巻き上げ機へ（E を押しつづける）';
    return G.gap >= GT_STAND ? '落とし格子が降りてくる！　門へ走れ' : G.gap >= GT_CROUCH ? 'しゃがんで（C）、格子の下をくぐれ！' : 'もう、くぐれない。門の西の巻き上げ機へ（E を押しつづける）';
  }
  if (W.st === 'hunt') return ESC.hidden ? '息を止めて。――何かが、すぐ外にいる' : '動くな。――何かが、こちらへ来る（走れば、逃げきれる）';
  if (alert) return '';
  if (W.st === 'drift' && W.d < 10.5 && W.dy < 2.5) return ESC.hidden ? '何かが、近くにいる。このまま、じっとして' : W.aw > 0.3 ? '……数えられている。足を止めて' : '何かが、近くにいる。走らないで';
  if (ESC_DR.rushHint > 0) return '見張りが、工房へ駆けつけてくる。戸棚か、となりの倉の隠し通路へ';
  if (ESC_DK.black > 6) return '灯りが、消えた。見張りの手燭だけが、動いている';
  return '';
}
// 画面の重ね表示：寒気（ふちが青黒くしずむ）・触れられたときの白・戸棚のすきまをよぎる影・「何か」のいる向き・落とし格子の高さ
function escDreadHud(g, W, H, cx, cy, R, ax, ay) {      // ax・ay = 弧のまん中
  const D = ESC_DK, WR = ESC_WR, G = ESC_GT, A = ESC_AM;
  const k = Math.max(D.k * 0.55, WR.st === 'hunt' ? 0.95 : WR.st === 'drift' ? WR.aw * 0.9 : 0);
  if (k > 0.03) {
    const gr = g.createRadialGradient(cx, cy, Math.min(W, H) * (0.36 - 0.1 * k), cx, cy, Math.max(W, H) * 0.72);
    gr.addColorStop(0, 'rgba(0,6,18,0)'); gr.addColorStop(1, 'rgba(0,4,14,' + (0.72 * k).toFixed(3) + ')'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  if (WR.touchK > 0) { g.fillStyle = 'rgba(190,215,255,' + (0.5 * WR.touchK).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
  if (ESC.hidden && A.slit > 0) {                // 戸棚のすきまの前を、影が横切る
    const a = H * 0.11, u = 1 - A.slit / 2.6, bw = W * 0.34, x = (A.slitDir > 0 ? u : 1 - u) * (W + bw) - bw;
    const gr = g.createLinearGradient(x, 0, x + bw, 0);
    gr.addColorStop(0, 'rgba(2,2,6,0)'); gr.addColorStop(0.3, 'rgba(2,2,6,.96)'); gr.addColorStop(0.7, 'rgba(2,2,6,.96)'); gr.addColorStop(1, 'rgba(2,2,6,0)');
    g.fillStyle = gr; g.fillRect(x, cy - a, bw, a * 2);
  }
  if (!ESC.talk && WR.st !== 'away' && WR.fade > 0.2 && WR.d < 16 && WR.dy < 4) {      // 「何か」のいる向き（壁ごしでも分かる。小地図には出ない）
    const a = angD(Math.atan2(WR.x - P.x, -(WR.z - P.z)), P.yaw) - Math.PI / 2, hunt = WR.st === 'hunt', kk = hunt ? 1 : WR.aw, w = 0.1 + 0.4 * kk, RR = R * 0.86;
    const al = (0.35 + 0.65 * (1 - WR.d / 16)) * WR.fade * (Math.abs(a + Math.PI / 2) < 0.32 ? 0.3 : 1);      // 正面に見えているときは、うすく（頭に重なる）
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,' + (0.4 * al).toFixed(3) + ')'; g.lineWidth = 8; g.beginPath(); g.arc(ax, ay, RR, a - 0.5, a + 0.5); g.stroke();
    g.strokeStyle = hunt ? 'rgba(236,246,255,' + al.toFixed(3) + ')' : 'rgba(150,186,236,' + al.toFixed(3) + ')'; g.lineWidth = 3 + 2 * kk;
    g.beginPath(); g.arc(ax, ay, RR, a - w, a + w); g.stroke();
  }
  if (ESC.phase === 3 && G.st !== 'open' && P.y < -2 && Math.hypot(P.x - 79.5, P.z - 112) < 36) {      // 落とし格子の高さ
    const u = escU(), w = 240 * u, h = 9 * u, x0 = cx - w / 2, y0 = escGateY(u), f = G.gap / GT_GAP;      // 上の赤い帯のすぐ下（下のほうは、知らせや字幕と重なる）
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x0 - 3, y0 - 3, w + 6, h + 6);
    g.fillStyle = G.gap >= GT_STAND ? '#ffd24a' : G.gap >= GT_CROUCH ? '#ff8a3a' : '#c8202a'; g.fillRect(x0, y0, w * f, h);
    g.font = (13.6 * u).toFixed(1) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom';
    for (const [m, t] of [[GT_CROUCH, 'しゃがめば'], [GT_STAND, '立ったまま']]) { const x = x0 + w * m / GT_GAP; g.fillStyle = '#fff'; g.fillRect(x - 1, y0 - 4, 2, h + 8); g.fillStyle = 'rgba(255,233,220,.9)'; g.fillText(t, x, y0 - 6); }
    g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = '#ffe9dc'; g.fillText('落とし格子', x0 - 10, y0 + h / 2);
  }
}
// 目盛りの高さ。横長の低い画面（スマホ）では、下の札をよけて上がってきた字幕とかさならないように、少し上へ
function escGateY(u) { return Math.min(210 * u, $('escCv').height * 0.395); }
// 「何か」の体と、廊下の先をよぎる影（煙と同じ、半透明の板。x_escape.js の ESC.fx から）
function escDreadFxOn() { return ESC_WR.fade > 0.01 || !!ESC_AM.ph; }
function escDreadFx(put, eye, time) {
  const W = ESC_WR;
  if (W.fade > 0.01 && Math.hypot(W.x - eye[0], W.z - eye[2]) < 70) {
    const f = W.fade, hk = W.st === 'hunt' ? 1.2 : 1, fl = W.y - 0.05;
    // うしろに、うすく冷たい気配（まっ暗な廊下でも、黒い体の形が分かるように。体より先に描く）
    for (let i = 0; i < 4; i++) put(W.x, W.y + 0.55 + i * 0.6, W.z, fl, time * 0.15 + i * 1.6, 15, (1.0 - 0.1 * i) * hk * (1 + 0.05 * Math.sin(time * 1.1 + i)), (W.st === 'hunt' ? 0.26 : 0.17) * f);
    for (let i = 0; i < 9; i++) {                // 体：たてにつらなる黒いもや（上ほど細い）
      const t = i / 8, s = (0.62 - 0.26 * t) * (1 + 0.08 * Math.sin(time * 1.7 + i * 1.3)) * hk;
      put(W.x + Math.sin(time * 0.8 + i * 0.9) * 0.06 * (1 - t), W.y + 0.25 + t * 2.0, W.z + Math.cos(time * 0.7 + i * 1.1) * 0.06 * (1 - t), fl, i * 2.1 + time * 0.25 * (i & 1 ? 1 : -1), 1, s, 0.84 * f);
    }
    put(W.x, W.y + 2.3, W.z, fl, time * 0.2, 1, 0.3 * hk, 0.9 * f);      // 頭
    const c = Math.cos(W.yaw), sn = Math.sin(W.yaw);
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) put(W.x + c * 0.4 * sd, W.y + 1.72 - i * 0.37, W.z + sn * 0.4 * sd, fl, i * 1.7 + sd, 1, 0.17, 0.7 * f);      // 垂れた腕
    for (let i = 0; i < 6; i++) { const a = time * 0.3 + i * 1.047, r = 0.5 + 0.25 * Math.sin(time * 0.6 + i * 2); put(W.x + Math.cos(a) * r, W.y + 0.34, W.z + Math.sin(a) * r, fl, a, 1, 0.42, 0.38 * f); }   // 裾
  }
  const p = ESC_AM.ph;
  if (p) {
    const f = Math.sin(Math.PI * p.t / p.life) * 0.8;
    for (let i = 0; i < 7; i++) { const t = i / 6; put(p.x, p.y + 0.3 + t * 1.75, p.z, p.y - 0.05, i * 1.9, 1, 0.5 - 0.2 * t, f); }
  }
}
// 光らない部分：よろいの頭・落とし格子・巻き上げ機の取っ手
function escDreadDraw(time) {
  const A = [46, 42, 54], A2 = [28, 25, 33];
  if (!escHsOn()) for (const a of ESC_ARMS) {
    if (Math.abs(a.y - P.y) > 6 || Math.hypot(a.x - P.x, a.z - P.z) > 34) continue;
    _hd.x = a.x; _hd.y = a.y; _hd.z = a.z; _hd.yaw = a.yaw + a.hy;
    dynPart(_hd, 0, 1.655, 0, 0.15, 0.035, 0.15, A, 0);              // えり
    dynPart(_hd, 0, 1.79, 0, 0.125, 0.145, 0.135, A2, 0);            // かぶと
    dynPart(_hd, 0, 1.975, -0.02, 0.016, 0.07, 0.14, ESC_RED, 0);    // 飾り
  }
  escGateDraw(time);
}
// 光る部分：よろいの目・「何か」の目・機兵の列の目・巻き上げ機のしるし
function escDreadGlow(time) {
  if (!escHsOn()) for (const a of ESC_ARMS) {
    if (Math.abs(a.y - P.y) > 6 || Math.hypot(a.x - P.x, a.z - P.z) > 34) continue;
    _hd.x = a.x; _hd.y = a.y; _hd.z = a.z; _hd.yaw = a.yaw + a.hy;
    dynPart(_hd, 0, 1.81, 0.137, 0.085, 0.013, 0.004, Math.abs(a.hy) > 0.12 ? [200, 44, 30] : [64, 13, 11], 255);      // こちらを向いた頭は、目の奥が赤い
  }
  const W = ESC_WR;
  if (W.fade > 0.3 && Math.hypot(W.x - P.x, W.z - P.z) < 30) {
    const bl = Math.sin(time * 0.9) > -0.96 ? 1 : 0;                 // ときどき、まばたく
    if (bl) { _hd.x = W.x; _hd.y = W.y; _hd.z = W.z; _hd.yaw = W.yaw; for (const lx of [-0.065, 0.065]) dynPart(_hd, lx, 2.3, 0.14, 0.017, 0.011, 0.004, W.st === 'hunt' ? [255, 255, 255] : [176, 204, 255], 255); }
  }
  if (!escHsOn() && ESC.phase === 3 && P.y < 4 && Math.hypot(P.x - 44, P.z - 25) < 130) {
    const n = Math.min(ESC_MROW.length, 1 + Math.floor(ESC.p3T / 9));
    for (let i = 0; i < n; i++) dynBox(ESC_MROW[i], LOW + 2.71, 25.462, 0.15, 0.032, 0.006, 0, [255, 44, 30], 255);
  }
  const G = ESC_GT;
  if (ESC.phase === 3 && (G.st === 'fall' || G.st === 'down') && Math.hypot(P.x - GT_WX, P.z - GT_WZ) < 60) {
    const y = LOW + 1.75 + Math.sin(time * 3) * 0.06;
    dynBox(GT_WX, y, 117.7, 0.07, 0.07, 0.07, time * 2, [255, 210, 90], 255); dynBox(GT_WX, y - 0.2, 117.7, 0.02, 0.07, 0.02, 0, [255, 210, 90], 255);
  }
}
// 城を建てるとき：よろいの体（屋内）、正門の落とし格子の枠と巻き上げ機（外）
function escDreadBuild() {
  { const se = EXP; EXP = [0, 0, 0]; try { for (const a of ESC_ARM) escArmour(a[0], a[1], a[2], a[3] === 180 ? 1 : -1); } finally { EXP = se; } }
  const y = LOW;
  // 門の内がわの枠：左右の壁と、上のまぐさ。通れるのは、落とし格子の下だけ
  escB('conc', 69.6, y, 118.3, GT_X0, y + 6.2, 118.9, ESC_ST, 1);
  escB('conc', GT_X1, y, 118.3, 89.4, y + 6.2, 118.9, ESC_ST, 1);
  escB('conc', GT_X0, y + 5.4, 118.3, GT_X1, y + 6.2, 118.9, ESC_ST2);
  // 巻き上げ機（門の西、塔の根もと）：柱・胴・鎖・上の灯り
  // 塔のかげで暗いので、木と鉄は明るめの色にして、柱の上に小さな赤い灯をのせる（格子が降りる前から、場所が分かる）
  const W = [150, 108, 74], I = [128, 124, 134];
  for (const x of [72.5, 73.38]) { escB('wood', x, y, 117.6, x + 0.12, y + 1.15, 117.8, W); box('lamp', x + 0.03, y + 1.15, 117.67, x + 0.09, y + 1.21, 117.73, { c: [255, 70, 40], ns: 1 }); }
  escB('wood', 72.62, y + 0.57, 117.53, 73.38, y + 0.93, 117.87, [168, 120, 80]);
  for (const x of [72.72, 73.0, 73.28]) escB('metal', x - 0.03, y + 0.55, 117.51, x + 0.03, y + 0.95, 117.89, I);
  escB('metal', 72.42, y + 0.72, 117.67, 72.62, y + 0.78, 117.73, I);                     // 軸
  escB('plain', 72.97, y + 0.72, 117.87, 73.03, y + 0.78, 118.24, I);                     // 胴から壁へ
  for (let k = 0, yy = y + 6.2; yy > y + 0.8; k++, yy -= 0.12) { if (k % 2) escB('plain', 72.97, yy - 0.1, 118.262, 73.03, yy, 118.278, I); else escB('plain', 72.992, yy - 0.1, 118.24, 73.008, yy, 118.3, I); }
  escB('plain', 72.4, y, 117.4, 73.6, y + 0.06, 118.0, ESC_ST2);
  escB('metal', 73.55, y + 2.75, 118.2, 73.61, y + 2.81, 118.3, I); escB('metal', 73.5, y + 2.5, 118.14, 73.66, y + 2.52, 118.3, I);
  box('lamp', 73.52, y + 2.52, 118.16, 73.64, y + 2.72, 118.28, { c: [255, 130, 50], ns: 1 });
  solid(72.5, y, 117.45, 73.5, y + 1.25, 117.95);
}
