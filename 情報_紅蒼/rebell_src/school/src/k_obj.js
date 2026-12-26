'use strict';
// ============================================================
//  k_obj.js : 調べる物・灯・影のとばり・シャッター・机のバリケード・隠れる所・思い出の品と、その形
//    addObj({ id, x, y, z, r, label, on, ok, draw, tick })  近づいて「調べる」と on(o)。x, y, z は物の場所
//    veil(id, …) で影のとばりを用意 → veilSet(id, true/false)
//    CINE = { t, T, cam(t), on:[[秒, すること]], end }  見せ場のカメラ（ST.cine = 2 のあいだ）
// ============================================================
const OBJ = [], VEIL = {}, LAMPS = [], HIDES = [], DESKS = [], SHUT = [];
let CINE = null;
function addObj(o) { delObj(o.id); o.r = o.r || 1.7; o.t = 0; OBJ.push(o); return o; }
function delObj(id) { for (let i = OBJ.length - 1; i >= 0; i--) if (OBJ[i].id === id) OBJ.splice(i, 1); }
const getObj = id => OBJ.find(o => o.id === id);

// ---------- 形 ----------
const BR = '#c0913e', BD = '#7a5626', BW = '#5a3a22', BK0 = '#1c1a22';
MD_BUILD.tomo = b => {                                       // 灯（ともしび）：木の台と、真ちゅうの火屋
  b.lathe([[0, 0.150, BW], [0.030, 0.156, BW], [0.044, 0.118, BR], [0.066, 0.052, BR], [0.150, 0.030, BR], [0.215, 0.044, BD], [0.248, 0.100, BR], [0.262, 0.128, BR], [0.276, 0.126, BR], [0.282, 0.050, BD]], 18, BR);
  for (let i = 0; i < 6; i++) { const a = i * 1.0472, s = Math.sin(a), c = Math.cos(a); b.tube([[s * 0.108, 0.27, c * 0.108], [s * 0.122, 0.40, c * 0.122], [s * 0.106, 0.56, c * 0.106]], [0.006, 0.005, 0.006], 5, BR); }
  b.lathe([[0.55, 0.108, BD], [0.560, 0.130, BR], [0.578, 0.122, BR], [0.630, 0.078, BD], [0.690, 0.036, BR], [0.724, 0.018, BR], [0.748, 0.030, BR], [0.772, 0.002, BR]], 18, BR); for (let i = 0; i < 6; i++) { const a = i * 1.0472; b.sph(Math.sin(a) * 0.128, 0.572, Math.cos(a) * 0.128, 0.013, BR, 0, 5); }
};
MD_BUILD.flame = b => b.lathe([[0, 0.004], [0.018, 0.026], [0.050, 0.040], [0.090, 0.036], [0.135, 0.021], [0.180, 0.008], [0.215, 0.001]], 12, '#ffffff', 1);
MD_BUILD.chochin = b => {                                    // 影の提灯：骨のある、黒ずんだ提灯。前（−z）に、ひとつ目
  const R = []; for (let i = 0; i <= 20; i++) { const u = i / 20, a = Math.sin(Math.PI * (0.13 + u * 0.74)); R.push([-0.25 + u * 0.50, 0.245 * Math.pow(a, 0.62) + (i % 2 ? 0.007 : 0), i % 2 ? '#2a2440' : '#3d3560']); } b.lathe(R, 20, '#3d3560');
  b.lathe([[-0.30, 0.001, BK0], [-0.30, 0.125, BK0], [-0.245, 0.135, BK0], [-0.24, 0.11, BK0]], 16, BK0); b.lathe([[0.24, 0.11, BK0], [0.245, 0.135, BK0], [0.30, 0.125, BK0], [0.30, 0.001, BK0]], 16, BK0); b.tube([[-0.10, 0.30, 0], [-0.07, 0.42, 0], [0, 0.46, 0], [0.07, 0.42, 0], [0.10, 0.30, 0]], [0.008, 0.008], 5, BK0);
  for (let i = 0; i < 7; i++) { const a = i * 0.8976, x = Math.sin(a) * 0.035, z = Math.cos(a) * 0.035; b.tube([[x * 0.4, -0.30, z * 0.4], [x, -0.42, z], [x * 1.4, -0.56, z * 1.4]], [0.006, 0.006, 0.003], 4, '#8a2a4a'); }
  b.at(mM(mT(0, 0.03, -0.215), mS(1, 0.72, 0.40)), q => { q.sph(0, 0, 0, 0.125, '#0e0b16', 0, 9); }); b.at(mM(mT(0, 0.03, -0.236), mS(1, 0.66, 0.40)), q => q.sph(0, 0, 0, 0.095, '#ffffff', 1, 9)); b.at(mM(mT(0, 0.03, -0.268), mS(0.55, 1.05, 0.5)), q => q.sph(0, 0, 0, 0.040, '#0a0810', 0, 7));
};
MD_BUILD.maedate = b => {                                    // 隊長の前立て（三日月）と、背の旗
  for (const s of [-1, 1]) b.tube([[0, 1.800, 0.158], [0.060 * s, 1.812, 0.158], [0.120 * s, 1.860, 0.146], [0.158 * s, 1.940, 0.124], [0.166 * s, 2.030, 0.098]], [0.021, 0.020, 0.016, 0.010, 0.002], 6, '#e0b04a'); b.at(mM(mT(0, 1.815, 0.170), mS(1, 1, 0.4)), q => q.sph(0, 0, 0, 0.032, '#ffffff', 1, 8));
};
MD_BUILD.hata = b => {
  b.tube([[0.02, 1.16, -0.17], [0.02, 1.80, -0.235], [0.02, 2.62, -0.30]], [0.014, 0.012], 6, '#3a2c22'); b.tube([[0.02, 2.60, -0.298], [-0.36, 2.60, -0.298]], [0.010, 0.010], 6, '#3a2c22');
  const Y = [2.59, 2.36, 2.12, 1.88, 1.66]; for (let i = 0; i < 4; i++) { const w = k => 0.035 * Math.sin(k * 1.9 + 0.6), z = -0.30; b.quad([[0.01, Y[i], z + w(i) * 0.3], [-0.35, Y[i], z + w(i)], [-0.35, Y[i + 1], z + w(i + 1)], [0.01, Y[i + 1], z + w(i + 1) * 0.3]], i === 0 || i === 3 ? '#3c1426' : '#7e1f38'); }
  b.at(mM(mT(-0.17, 2.24, -0.262), mX(Math.PI / 2)), q => q.lathe([[0, 0.092], [0.004, 0.092], [0.004, 0.070], [0, 0.070]], 18, '#ffffff', 1));
};
const DECO_C = [{ bone: 'head', mesh: 'maedate', tint: [0, 0, 0, 0], glow: 2.4 }, { bone: 'chest', mesh: 'hata', tint: [0, 0, 0, 0], glow: 1.8 }];
MD_BUILD.key = b => { b.at(mX(Math.PI / 2), q => { q.lathe([[-0.006, 0.030], [0.006, 0.030], [0.006, 0.018], [-0.006, 0.018], [-0.006, 0.030]], 14, '#d8b45a'); }); b.box(-0.006, -0.15, -0.006, 0.006, -0.026, 0.006, '#d8b45a'); b.box(0.006, -0.15, -0.004, 0.036, -0.132, 0.004, '#d8b45a'); b.box(0.006, -0.122, -0.004, 0.028, -0.106, 0.004, '#d8b45a'); b.box(-0.022, 0.034, -0.003, 0.022, 0.10, 0.003, '#f2ead2'); };
MD_BUILD.shiori = b => { b.slab([[-0.032, -0.10], [0.032, -0.10], [0.032, 0.10], [-0.032, 0.10]], -0.0025, 0.0025, '#ffffff', 1); b.slab([[-0.037, -0.106], [0.037, -0.106], [0.037, 0.106], [-0.037, 0.106]], -0.0015, 0.0015, '#4a3a78'); b.tube([[0, 0.10, 0], [0.012, 0.15, 0], [0.004, 0.20, 0]], [0.003, 0.003], 4, '#e0486a'); };
MD_BUILD.eraser = b => { b.box(-0.075, 0.0, -0.028, 0.075, 0.026, 0.028, '#efe9da'); b.box(-0.078, 0.026, -0.030, 0.078, 0.050, 0.030, '#b5723a'); b.box(-0.052, 0.050, -0.018, 0.052, 0.058, 0.018, '#2f5a8a'); };
MD_BUILD.flask = b => { b.lathe([[0.006, 0.050], [0.012, 0.054], [0.055, 0.036], [0.066, 0.031]], 14, '#ffffff', 1); b.lathe([[0, 0.001], [0, 0.056], [0.008, 0.060], [0.10, 0.021], [0.150, 0.019], [0.155, 0.025]], 14, '#dfeef2'); b.lathe([[0.146, 0.019], [0.176, 0.021], [0.176, 0.001]], 10, '#a8743e'); };
MD_BUILD.desk = b => { b.box(-0.225, 0.66, -0.32, 0.225, 0.70, 0.32, '#d9b07a'); b.box(-0.20, 0.52, -0.28, 0.20, 0.55, 0.28, '#8a9aa6'); for (const x of [-0.19, 0.19]) for (const z of [-0.285, 0.285]) b.tube([[x, 0.0, z], [x, 0.66, z]], [0.013, 0.013], 5, '#8a9aa6'); for (const x of [-0.19, 0.19]) b.tube([[x, 0.05, -0.285], [x, 0.05, 0.285]], [0.011, 0.011], 5, '#8a9aa6'); };
MD_BUILD.isu = b => { b.box(-0.19, 0.40, -0.19, 0.19, 0.43, 0.19, '#cfa46c'); b.box(0.165, 0.62, -0.19, 0.190, 0.82, 0.19, '#cfa46c'); for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) b.tube([[x, 0, z], [x, x > 0 ? 0.80 : 0.40, z]], [0.011, 0.011], 5, '#8a9aa6'); };
MD_BUILD.shut = b => { for (let i = 0; i < 24; i++) { const y0 = i / 24, y1 = (i + 1) / 24; b.quad([[-0.5, y0, 0.020], [0.5, y0, 0.020], [0.5, (y0 + y1) / 2, 0.034], [-0.5, (y0 + y1) / 2, 0.034]], '#a8b2ba'); b.quad([[-0.5, (y0 + y1) / 2, 0.034], [0.5, (y0 + y1) / 2, 0.034], [0.5, y1, 0.020], [-0.5, y1, 0.020]], '#c2cad0'); b.quad([[0.5, y0, -0.020], [-0.5, y0, -0.020], [-0.5, (y0 + y1) / 2, -0.034], [0.5, (y0 + y1) / 2, -0.034]], '#a8b2ba'); b.quad([[0.5, (y0 + y1) / 2, -0.034], [-0.5, (y0 + y1) / 2, -0.034], [-0.5, y1, -0.020], [0.5, y1, -0.020]], '#c2cad0'); } b.box(-0.5, 0, -0.04, 0.5, 0.022, 0.04, '#6a7680'); };
MD_BUILD.wa = b => b.at(mX(Math.PI / 2), q => { q.lathe([[-0.012, 0.36], [0.012, 0.36], [0.012, 0.335], [-0.012, 0.335], [-0.012, 0.36]], 30, '#ffffff', 1); q.lathe([[-0.010, 0.10], [0.010, 0.10], [0.010, 0.001], [-0.010, 0.001], [-0.010, 0.10]], 18, '#ffffff', 1); });      // 的のしるし
MD_BUILD.hoshi = b => { for (const s of [1, -1]) b.lathe([[0, 0.055], [0.10 * s, 0.001]], 6, '#ffffff', 1); };
// 思い出の品
MD_BUILD.o_uwabaki = b => { b.at(mS(0.052, 0.045, 0.125), q => q.lathe([[0, 0.98], [0.35, 1.0], [0.8, 0.86], [1.0, 0.70]], 14, '#f6f4ec')); b.at(mM(mT(0, 0.030, -0.055), mS(0.050, 0.032, 0.062)), q => q.sph(0, 0, 0, 1, '#f6f4ec', 0, 8)); b.at(mS(0.055, 0.012, 0.129), q => q.lathe([[0, 0.98], [1, 1.0]], 14, '#c8323c', 0, { cap: 1 })); b.box(-0.045, 0.045, -0.015, 0.045, 0.060, 0.012, '#c8323c'); };
MD_BUILD.o_tokei = b => { b.at(mX(Math.PI / 2), q => { q.lathe([[-0.010, 0.036], [0.008, 0.040], [0.012, 0.034]], 18, '#c9ced4', 0, { cap: 1 }); q.lathe([[0.0125, 0.031], [0.0126, 0.001]], 18, '#fbfaf2'); }); b.box(-0.0015, -0.002, 0.0132, 0.0015, 0.022, 0.0140, '#20242a'); b.at(mZ(-2.2), q => q.box(-0.0015, -0.002, 0.0132, 0.0015, 0.016, 0.0140, '#20242a')); for (const s of [1, -1]) b.box(-0.014, s > 0 ? 0.036 : -0.13, -0.006, 0.014, s > 0 ? 0.13 : -0.036, 0.0, '#5a3a26'); };
MD_BUILD.o_tegami = b => { b.box(-0.085, -0.055, -0.002, 0.085, 0.055, 0.002, '#fbf6e6'); b.tube([[-0.083, 0.053, 0.003], [0, -0.012, 0.004], [0.083, 0.053, 0.003]], [0.0015, 0.0015], 4, '#c9b890'); b.at(mM(mT(0, -0.010, 0.003), mX(Math.PI / 2)), q => q.lathe([[0, 0.014], [0.003, 0.012]], 12, '#c23a3a', 0, { cap: 1 })); };
MD_BUILD.o_gakufu = b => { b.box(-0.105, -0.148, -0.001, 0.105, 0.148, 0.001, '#fdf9ec'); for (let k = 0; k < 5; k++) for (let i = 0; i < 5; i++) b.box(-0.09, 0.115 - k * 0.055 - i * 0.006, 0.0012, 0.09, 0.1158 - k * 0.055 - i * 0.006, 0.0016, '#4a4640'); for (let i = 0; i < 22; i++) { const k = Math.floor(i / 6); if (k > 3) break; b.at(mT(-0.075 + (i % 6) * 0.028, 0.100 - k * 0.055 + ((i * 7) % 5) * 0.003, 0.002), q => q.sph(0, 0, 0, 0.0042, '#20201c', 0, 5)); } };
MD_BUILD.o_enpitsu = b => { b.tube([[-0.045, 0, 0], [0.022, 0, 0]], [0.0062, 0.0062], 6, '#2f7a4a'); b.tube([[0.022, 0, 0], [0.042, 0, 0]], [0.0062, 0.0018], 6, '#e8c898'); b.tube([[0.042, 0, 0], [0.047, 0, 0]], [0.0018, 0.0002], 5, '#20201c'); b.tube([[-0.047, 0, 0], [-0.045, 0, 0]], [0.001, 0.0062], 6, '#d8b45a'); };
MD_BUILD.o_shashin = b => { b.box(-0.089, -0.0635, -0.001, 0.089, 0.0635, 0.001, '#fbfbf6'); b.box(-0.081, -0.0555, 0.0011, 0.081, 0.0555, 0.0014, '#8fb4d8'); b.box(-0.081, -0.0555, 0.0014, 0.081, -0.020, 0.0016, '#b8a888'); b.at(mM(mT(0.005, 0.0, 0.0017), mS(1, 1.1, 0.05)), q => q.sph(0, 0, 0, 0.036, '#fffef6', 0, 8)); };
MD_BUILD.o_ribbon = b => { for (const s of [-1, 1]) { b.at(mM(mT(0.032 * s, 0.004, 0), mZ(0.35 * s), mS(1, 0.62, 0.35)), q => q.sph(0, 0, 0, 0.034, '#d89aa8', 0, 7)); b.quad([[0.004 * s, -0.004, 0.004], [0.022 * s, -0.004, 0.004], [0.046 * s, -0.082, 0.006], [0.020 * s, -0.076, 0.006]], '#c88a98'); } b.sph(0, 0, 0.003, 0.013, '#c07c8c', 0, 7); };
MD_BUILD.o_kasa = b => { b.lathe([[0.10, 0.006], [0.14, 0.016], [0.50, 0.040], [0.60, 0.012]], 10, '#3a5a8a'); b.tube([[0, 0.02, 0], [0, 0.76, 0]], [0.004, 0.004], 5, '#c9ced4'); b.tube([[0, 0.74, 0], [0, 0.80, 0], [0.02, 0.835, 0], [0.05, 0.825, 0], [0.058, 0.79, 0]], [0.008, 0.008], 6, '#6a4426'); b.box(-0.022, 0.30, 0.034, 0.022, 0.34, 0.040, '#f6f2e2'); };
MD_BUILD.o_suzu = b => { b.sph(0, 0, 0, 0.022, '#e0b84a', 0, 9); b.box(-0.003, -0.022, -0.024, 0.003, -0.006, 0.024, '#5a4420'); b.tube([[0, 0.02, 0], [0.01, 0.05, 0], [-0.004, 0.09, 0.004]], [0.003, 0.003], 4, '#c23a4a'); };
MD_BUILD.o_oshibana = b => { b.box(-0.03, -0.085, -0.001, 0.03, 0.085, 0.001, '#f6efda'); for (let i = 0; i < 5; i++) { const a = i * 1.2566; b.at(mM(mT(Math.sin(a) * 0.012, 0.03 + Math.cos(a) * 0.012, 0.002), mS(1, 1, 0.12)), q => q.sph(0, 0, 0, 0.0095, '#f0a0b8', 0, 6)); } b.sph(0, 0.03, 0.002, 0.004, '#f0d060', 0, 5); b.tube([[0, 0.018, 0.002], [0.004, -0.03, 0.002]], [0.001, 0.001], 4, '#6a8a4a'); };

// ---------- 影のとばり（通れない、暗いまく） ----------
function veil(id, x0, y0, z0, x1, y1, z1) { const v = VEIL[id] = { id, b: [x0, y0, z0, x1, y1, z1], d: dynSolid(x0, y0, z0, x1, y1, z1, 0), on: false, a: 0 }; dynSet(v.d, false); return v; }
function veilSet(id, on, now) { const v = VEIL[id]; if (!v || v.on === on) return; v.on = on; dynSet(v.d, on); if (now) v.a = on ? 1 : 0; else { const b = v.b; sfx(on ? 'veil' : 'veiloff', (b[0] + b[3]) / 2, b[1] + 1.4, (b[2] + b[5]) / 2); if (!on) for (let i = 0; i < 40; i++) fxAdd({ x: b[0] + Math.random() * (b[3] - b[0]), y: b[1] + Math.random() * (b[4] - b[1]), z: b[2] + Math.random() * (b[5] - b[2]), vx: rr1(0.4), vy: 0.6 + Math.random() * 1.4, vz: rr1(0.4), dr: 0.6, g: -0.5, k: Math.random() < 0.4 ? 7 : 0, s: 0.09, s1: 0.01, l: 0.9 + Math.random() * 0.9, c: Math.random() < 0.5 ? [255, 216, 130] : [170, 130, 255], a: 0.95, vr: 4 }); } }
function veilDraw(dt) {
  for (const k in VEIL) {
    const v = VEIL[k], b = v.b; v.a = clamp(v.a + (v.on ? dt * 1.4 : -dt * 1.8), 0, 1); if (v.a <= 0) continue; const cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2; if (Math.hypot(cx - P.x, cz - P.z) > 75 + Math.max(b[3] - b[0], b[5] - b[2])) continue;
    const X = b[3] - b[0] > b[5] - b[2], y0 = b[1], y1 = b[1] + (b[4] - b[1]) * hsSm(0, 1, v.a), w = X ? b[3] - b[0] : b[5] - b[2], o = X ? b[0] : b[2]; for (const s of [-0.10, 0.10]) { const p = (u, y) => X ? [b[0] + u * w, y, cz + s] : [cx + s, y, b[2] + u * w]; fxQuad([p(0, y0), p(1, y0), p(1, y1), p(0, y1)], [[o + s * 9, 0], [o + w + s * 9, 0], [o + w + s * 9, y1 - y0], [o + s * 9, y1 - y0]], [150, 104, 255], 0.86 * v.a, 5, 1); }
  }
}

// ---------- 灯（ともしび） ----------
const LAMP_N = [['はじまりの灯', '第1体育館'], ['まなびの灯', '1号館'], ['ことばの灯', '本館'], ['ふしぎの灯', '2号館'], ['ひびきの灯', '3号館']];
const ZBOX = [[95, -5, 37.4, 143, 14, 95], [3, -1, -6.6, 88.8, 16.5, 11.8], [94.2, -1, 7, 143, 16.5, 19], [87, -1, -25, 146, 16.5, -12.4], [104, -2.5, 24, 145, 14.5, 37]];
const ZG = 0.60;
function lampSetup() {
  const r = ROOMS.find(q => q.bld === '1号館' && q.fl === 3 && q.name === '3-3'); DR.lamp2 = [r.x0 + 1.35, r.y + 0.95, (r.z0 + r.z1) / 2 - 0.12]; LAMPS.length = 0; RD.zones = [];
  for (let i = 0; i < 5; i++) { const p = DR['lamp' + (i + 1)]; LAMPS.push({ i, p, lit: false, k: 0, name: LAMP_N[i][0], bld: LAMP_N[i][1] }); const b = ZBOX[i]; RD.zones.push({ a: b.slice(0, 3), b: b.slice(3), g: 0 }); }
}
function lampState(i, lit) { const L = LAMPS[i]; L.lit = lit; L.k = lit ? 1 : 0; RD.zones[i].g = lit || ST.mode === 'walk' ? 0 : ZG; }
function lampDraw(dt) {
  for (const L of LAMPS) {
    const p = L.p, d = Math.hypot(p[0] - P.x, p[2] - P.z); if (d > 60 || (ST.mode === 'walk' && !L.lit)) continue; L.k = clamp(L.k + (L.lit ? dt * 1.5 : -dt), 0, 1); prop('tomo', mT(p[0], p[1], p[2]), { sh: 1, rim: L.lit ? 0 : 0.5 });
    if (L.k > 0) { const f = 1 + 0.10 * Math.sin(ST.t * 11 + L.i) + 0.06 * Math.sin(ST.t * 23.7), k = L.k * f; prop('flame', mM(mT(p[0], p[1] + 0.285, p[2]), mS(1.05, 1.15 * k, 1.05)), { gc: [255, 190, 96], glow: 3.4 }); prop('flame', mM(mT(p[0], p[1] + 0.29, p[2]), mS(0.55, 0.7 * k, 0.55)), { gc: [255, 246, 214], glow: 4 }); RD.PL.push({ x: p[0], y: p[1] + 0.55, z: p[2], r: 9, c: [2.3 * k, 1.55 * k, 0.72 * k] }); if (Math.random() < dt * 5) fxAdd({ x: p[0] + rr1(0.1), y: p[1] + 0.6, z: p[2] + rr1(0.1), vx: rr1(0.1), vy: 0.35 + Math.random() * 0.4, vz: rr1(0.1), k: 0, s: 0.03, s1: 0.0, l: 1.6, c: [255, 210, 130], a: 0.9 }); }
    else { if (Math.random() < dt * 7) fxAdd({ x: p[0] + rr1(0.08), y: p[1] + 0.36, z: p[2] + rr1(0.08), vx: rr1(0.12), vy: 0.12 + Math.random() * 0.2, vz: rr1(0.12), k: 3, s: 0.10, s1: 0.34, l: 1.7, c: [70, 48, 130], add: 0, a: 0.55, rot: Math.random() * 6 }); if (Math.random() < dt * 3) fxAdd({ x: p[0] + rr1(0.35), y: p[1] + 0.2 + Math.random() * 0.6, z: p[2] + rr1(0.35), vy: 0.15, k: 4, s: 0.02, s1: 0.09, l: 0.8, c: [190, 160, 255], a: 0.7, fade: 1 }); RD.PL.push({ x: p[0], y: p[1] + 0.5, z: p[2], r: 3.2, c: [0.20, 0.13, 0.42] }); }
  }
}

// ---------- シャッター ----------
function shutAdd(id, X, x, z, w, y, h) { const s = { id, X, x, z, w, y, h, k: 0, v: 0, on: false, d: X ? dynSolid(x - w / 2, y, z - 0.08, x + w / 2, y + h, z + 0.08, 0) : dynSolid(x - 0.08, y, z - w / 2, x + 0.08, y + h, z + w / 2, 0), hit: 0 }; dynSet(s.d, false); SHUT.push(s); return s; }
function shutSet(id, on, now) { const s = SHUT.find(q => q.id === id); if (!s || s.on === on) return; s.on = on; s.v = 0; if (now) s.k = on ? 1 : 0; else sfx('shutter', s.x, s.y + 1.5, s.z); if (!on || now) dynSet(s.d, on); }
function shutTick(dt) {
  for (const s of SHUT) { if (s.hold) { /* 紅が持ちあげているあいだ */ } else if (s.on && s.k < 1) { s.v += dt * 5.5; s.k = Math.min(1, s.k + s.v * dt); if (s.k > 0.5) dynSet(s.d, true); if (s.k >= 1) { sfx('shutend', s.x, s.y, s.z); camKick(0.5); for (let i = 0; i < 14; i++) fxAdd({ x: s.x + (s.X ? rr1(s.w / 2) : rr1(0.2)), y: s.y + 0.1, z: s.z + (s.X ? rr1(0.2) : rr1(s.w / 2)), vx: rr1(1), vy: 0.3, vz: rr1(1), dr: 1.5, k: 3, s: 0.25, s1: 0.8, l: 0.9, c: [210, 204, 194], add: 0, a: 0.4 }); } } else if (!s.on && s.k > 0) s.k = Math.max(0, s.k - dt * 0.6);
    s.hit = Math.max(0, s.hit - dt * 4); if (s.k > 0.01 && Math.hypot(s.x - P.x, s.z - P.z) < 70) prop('shut', mM(mT(s.x + (s.X ? 0 : Math.sin(ST.t * 60) * 0.03 * s.hit), s.y + s.h * (1 - s.k), s.z), mY(s.X ? 0 : Math.PI / 2), mS(s.w, s.h * s.k, 1)), { sh: 1 }); }
}

// ---------- 机のバリケード（機兵が、はねとばす） ----------
function deskSetup() {
  DESKS.length = 0; const R = mkRnd(616), y = FY(3);
  [[53.0, 0], [59.4, 1], [66.0, 0], [72.6, 1]].forEach(([x, s], i) => {
    const za = s ? 1.42 : 0.12, g = { x, z: za + 0.72, s, L: [], broke: false, d: null }; for (let k = 0; k < 2; k++) g.L.push({ m: 'desk', x: x + (R() - 0.5) * 0.2, y, z: za + 0.36 + k * 0.72, r: [0, (R() - 0.5) * 0.5, 0], v: null }); g.L.push({ m: 'desk', x, y: y + 1.41, z: za + 0.72, r: [Math.PI, 0.4 + R(), 0], v: null }, { m: 'isu', x: x - 0.36, y: y + 0.02, z: za + 0.5 + R() * 0.4, r: [0, R() * 6, 1.45], v: null }); DESKS.push(g);
  });
}
let deskD = null;
function desksOn(on) {                                       // 当たり判定は、はじめの 1 回だけ作って使いまわす
  if (!deskD) deskD = [[53.0, 0], [59.4, 1], [66.0, 0], [72.6, 1]].map(([x, s]) => { const za = s ? 1.42 : 0.12, y = FY(3); return dynSolid(x - 0.34, y, za, x + 0.34, y + 1.3, za + 1.45, 0); }); deskSetup(); DESKS.on = on; DESKS.forEach((g, i) => { g.d = deskD[i]; dynSet(g.d, on); });
}
function deskSmash(g, dir) {
  if (g.broke) return; g.broke = true; dynSet(g.d, false); sfx('desks', g.x, FY(3) + 0.6, g.z); camKick(0.5); noise(g.x, FY(3), g.z, 8, 'hit'); for (const o of g.L) { o.v = [dir * (2.5 + Math.random() * 3.5), 2.2 + Math.random() * 2.6, rr1(2.2)]; o.w = [rr1(6), rr1(5), rr1(6)]; } fxSmash(g.x, FY(3) + 0.3, g.z, 0.7);
}
function deskTick(dt) {
  if (!DESKS.on) return; const y0 = FY(3); for (const g of DESKS) for (const o of g.L) {
    if (o.v) { o.v[1] -= 14 * dt; o.x += o.v[0] * dt; o.y += o.v[1] * dt; o.z = clamp(o.z + o.v[2] * dt, 0.4, 2.6); for (let i = 0; i < 3; i++) o.r[i] += o.w[i] * dt; const fl = y0 + 0.30; if (o.y < fl) { o.y = fl; o.v[1] = Math.abs(o.v[1]) * 0.3; o.v[0] *= 0.5; o.v[2] *= 0.5; for (let i = 0; i < 3; i++) o.w[i] *= 0.4; if (o.v[1] < 0.5) { o.v = null; o.y = fl; o.r[0] = 1.57; o.r[2] = Math.round(o.r[2] / 1.57) * 1.57; } } }
    if (Math.hypot(o.x - P.x, o.z - P.z) < 48 && Math.abs(o.y - P.y) < 6) prop(o.m, mM(mT(o.x, o.y, o.z), mY(o.r[1]), mX(o.r[0]), mZ(o.r[2])), { sh: 1 });
  }
}

// ---------- 隠れる所（教室の掃除用具入れと、部屋に足したロッカー） ----------
function hideSetup() {
  HIDES.length = 0; for (const r of ROOMS) if (/^\d-(\d|[A-E])$/.test(r.name)) { const x = r.x1 - 0.32, z = r.z0 + 0.37; HIDES.push({ x, y: r.y, z, yaw: -Math.PI / 2, ox: r.x1 - 1.25, oz: r.z0 + 0.75 }); }
  for (const h of DR.hides || []) HIDES.push(h);
}

// ---------- 1 コマ：近くの「調べる」物を選ぶ ----------
const wallAt = (x, z, m) => { const d = Math.hypot(x - P.x, z - P.z), y = P.y + 1.72; return d > 0.65 && (1 - rayHit(P.x, y, P.z, x, y, z, 1)) * d > m; };      // 物とのあいだの壁（机や台の上は通す）
function objTick(dt) {
  PL.act = null; if (PL.hid || PL.dead || ST.cine || PL.scope) { for (const o of OBJ) o.t += dt; return; } let bs = 1e9;
  const see = (x, y, z, r, cone, pri, o, w) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d > r || Math.abs(y - P.y - 0.9) > 1.5) return; const an = Math.atan2(dx, -dz), a = Math.min(Math.abs(angD(an, P.yaw)), Math.abs(angD(an, P.by))); if (d > 0.65 && a > cone) return; const s = d + a * 1.1 - pri; if (s < bs && !(w && wallAt(x, z, w))) { bs = s; PL.act = o; } };
  for (const o of OBJ) { o.t += dt; if (o.tick) o.tick(o, dt); if (!o.off && ME.st !== 'drag' && (!o.ok || o.ok(o))) see(o.x, o.y, o.z, o.r, o.cone || 1.05, o.pri === undefined ? 0.4 : o.pri, o, 0.55); }
  if (bodyActs(see)) { if (PL.act && playing() && IN.take('act')) { const o = PL.act; PL.act = null; o.on(o); } return; }
  if (ST.mode === 'story' && !PL.box) { for (const h of HIDES) if (Math.abs(h.x - P.x) < 2 && Math.abs(h.z - P.z) < 2) see(h.x, h.y + 0.9, h.z, 1.65, 0.9, 0, { label: '隠れる', on: () => hideIn(h) }, 0.55); for (const v of VENDS) if (Math.abs(v[0] - P.x) < 2 && Math.abs(v[1] - P.z) < 2 && H.some(h => !h.PL.dead && h.PL.hp < h.PL.hpM * 0.98) && FG.war === 0 && ST.t - (v.t || -999) > 40) see(v[3], v[2] + 0.9, v[4], 1.7, 0.9, 0, { label: 'お茶で、ひと息（体力を回復）', on: () => { v.t = ST.t; healBoth(999); sfx('vend', v[3], v[2] + 1, v[4]); toast('冷たいお茶で、ひと息', '二人の体力が、いっぱいに もどった'); if (once('vend')) say([['K', 'joy', 'ぷはーっ！　生きかえるー！'], ['A', 'tease', 'ふふ。……おじいちゃんみたい。']]); } });
    const m = mateH(); if (m.PL.dead && m.PL.deadT > 0.7 && Math.abs(m.P.y - P.y) < 1.2) see(m.P.x, P.y + 0.9, m.P.z, 2.0, 3.2, 1.6, { label: m.nm + 'に、手をかす', on: () => { plRaise(m, 0.6); hGo('act', 'gem', { from: 0.55, fade: 0.1, rate: 1.7 }); ME.lock = 0.45; } }); }
  if (PL.act && playing() && IN.take('act')) { const o = PL.act; if (PL.box && !o.box) boxOff(); o.on(o); PL.act = null; }      // 段ボール箱をかぶっていても調べられる（箱は、ぬいでから）
}
// 毎コマの絵（prop と板）
function objDraw(dt) {
  for (const o of OBJ) if (o.draw && Math.hypot(o.x - P.x, o.z - P.z) < (o.far || 55)) o.draw(o, dt);
  lampDraw(dt); veilDraw(dt); cageDraw(dt); shutTick(dt); deskTick(dt); arrowsDraw(); lanternsDraw(dt); omoiDraw(dt); crackDraw(dt); sealDraw(dt); boxDraw(); trapDraw(dt); snipeDraw(dt); kusaDraw(dt);
}
// 光って見える、拾う物。mesh をゆっくり回しながら浮かべる
function pickDraw(mesh, s, gc, base) { return (o, dt) => { const y = o.y + 0.06 * Math.sin(o.t * 1.8); prop(mesh, mM(mT(o.x, y, o.z), mY(o.t * 0.8), base || mI(), mS(s || 1)), { gc: gc || [255, 230, 160], glow: 2.6, rim: 0.9, sh: 1 }); pickGlow(o.x, y, o.z, dt, 1); }; }
function pickGlow(x, y, z, dt, k) { if (Math.random() < dt * 9 * k) fxAdd({ x: x + rr1(0.35), y: y - 0.35 + Math.random() * 0.3, z: z + rr1(0.35), vy: 0.35 + Math.random() * 0.4, k: 0, s: 0.035, s1: 0, l: 1.3, c: [255, 220, 140], a: 0.9 }); if (Math.random() < dt * 1.6) fxAdd({ x: x + rr1(0.12), y: y + rr1(0.12), z: z + rr1(0.12), k: 4, s: 0.02, s1: 0.20, l: 0.6, c: [255, 240, 190], a: 0.8, fade: 1 }); RD.PL.push({ x, y: y + 0.1, z, r: 3.2, c: [0.75 * k, 0.58 * k, 0.28 * k] }); }
// 影の提灯
function lanternsDraw(dt) {
  for (const f of FOES) {
    if (f.k !== 'l' || f.off || f.die >= 1) continue; if (Math.hypot(f.x - P.x, f.z - P.z) > 60) continue; const w = f.wind > 0 ? 1 - f.wind / f.W : 0, G = mdGlow(f), war = f.st === 'fight', E = f.st === 'dead' ? [90, 80, 110] : w > 0 ? [255, 150 + 90 * w, 190] : war ? [255, 80, 150] : f.st === 'sus' ? MD_C.sus : [130, 180, 255], dead = f.st === 'dead' ? f.t : 0, y = f.y - dead * dead * 1.2;
    prop('chochin', mM(mAt(f.x, y, f.z, f.yaw + (f.stag > 0 ? Math.sin(f.t * 30) * 0.4 : 0), 0.10 * Math.sin((f.ph || 0) * 1.1) + dead * 1.4, 0.10 * Math.cos((f.ph || 0) * 0.9)), mS(1 + w * 0.14)), { gc: E, glow: 3 + w * 2.5, die: f.die || 0, flash: f.fl * 0.7, rim: 1.0, sh: 1 }); if (f.st !== 'dead') { RD.PL.push({ x: f.x, y: f.y, z: f.z, r: 5, c: [E[0] / 255 * (0.35 + w), E[1] / 255 * (0.35 + w), E[2] / 255 * (0.35 + w)] }); if (Math.random() < dt * 5) fxAdd({ x: f.x + rr1(0.12), y: f.y - 0.5, z: f.z + rr1(0.12), vy: -0.2, k: 3, s: 0.1, s1: 0.3, l: 1.2, c: [60, 42, 110], add: 0, a: 0.5 }); }
  }
}

// ---------- みんなの わすれ物（ひろうと、体力の上限が少しふえる） ----------
const OMOI = [
  { id: 'uwabaki', mesh: 'o_uwabaki', s: 1.5, b: '1号館', fl: 1, r: '昇降口', name: '小さな上ばき', text: 'かかとに、名前のシール。お昼は、くつ下で走っていったらしい。', say: [['K', 'grin', 'わかる！　急いでると、はくの わすれるよね。'], ['A', 'puzzled', '……わすれるかな。']] },
  { id: 'tokei', mesh: 'o_tokei', s: 1.7, b: '第1体育館', fl: 1, r: '柔道場', name: 'とまった腕時計', text: '針が、お昼の十二時四十分で とまっている。', say: [['A', 'cool', '時が止まった、ちょうど その時刻だね。'], ['K', 'resolve', 'また 動くように、してあげなきゃ。']] },
  { id: 'enpitsu', mesh: 'o_enpitsu', s: 2.2, b: '1号館', fl: 2, r: '生徒会室', name: 'ちびた鉛筆', text: 'もう、にぎれないほど短い。それでも、すててないところが えらい。', say: [['A', 'smile', '大事に、使ってもらったんだね。']] },
  { id: 'ribbon', mesh: 'o_ribbon', s: 1.7, b: '1号館', fl: 1, r: '被服室', name: '赤いリボン', text: '文化祭の衣装の、つけわすれ。', say: [['K', 'joy', 'かわいい！　……蒼、つけてみて！'], ['A', 'fluster', 'え、えっと……あとでね？']] },
  { id: 'tegami', mesh: 'o_tegami', s: 1.5, b: '本館', fl: 4, r: '第2図書室', name: '出さなかった手紙', text: 'あて名だけ書いて、あとは白い。', say: [['K', 'warm', '……ちゃんと、言えるといいね。'], ['A', 'smile', 'うん。言えるうちに、ね。']] },
  { id: 'shashin', mesh: 'o_shashin', s: 1.5, b: '本館', fl: 3, r: '会議室', name: 'ピンぼけの写真', text: 'うごきが速すぎて、だれなのか わからない。', say: [['K', 'blank', 'この、赤いの……。まさか、あたし？'], ['A', 'tease', 'ふふ。……ひみつにしておこう。']] },
  { id: 'kasa', mesh: 'o_kasa', s: 1.0, b: '3号館', fl: 1, r: 'ピロティ', name: '帰りをまつ傘', text: '雨の日に来て、晴れた日に わすれられた。', say: [['A', 'smile', '次の雨の日には、むかえに来てくれるよ。']] },
  { id: 'gakufu', mesh: 'o_gakufu', s: 1.3, b: '3号館', fl: 3, r: '音楽室', name: 'とちゅうまでの楽譜', text: '最後の一段が、まだ白い。', say: [['K', 'silly', 'この つづき、あたしなら「じゃじゃーん！」にする！'], ['A', 'tease', 'ふふ。……それ、いいかも。']] },
  { id: 'suzu', mesh: 'o_suzu', s: 2.4, b: '弓道場', fl: 1, r: '弓道場', name: '赤いひもの鈴', text: '大会の日の、お守り。ふると、小さく鳴る。', say: [['A', 'smile', '……いい音。背すじが、のびるね。']] },
  { id: 'oshibana', mesh: 'o_oshibana', s: 1.8, b: '2号館', fl: 2, r: '2-B', name: '押し花のしおり', text: '本のあいだで、春が一つ 眠っていた。', say: [['A', 'dream', 'すみれ、だね。……かわいい。'], ['K', 'smile', '持ち主、さがしてあげよ！']] },
];
let omoi = new Set();
function omoiSetup(place) { for (const o of OMOI) { const r = ROOMS.find(q => q.name === o.r && (o.b === '弓道場' || q.bld === o.b) && (o.b === '弓道場' || q.fl === o.fl)), p = place[o.id] || [0.5, 0.5]; if (!r) { console.warn('わすれ物の部屋が無い', o.id); continue; } o.x = r.x0 + (r.x1 - r.x0) * p[0]; o.z = r.z0 + (r.z1 - r.z0) * p[1]; o.y = p[2] !== undefined ? r.y + p[2] : Math.max(r.y + 0.35, floorAt(o.x, r.y + 1.25, o.z, 0) + 0.24); } }
function omoiDraw(dt) { for (const o of OMOI) if (o.y !== undefined && !omoi.has(o.id) && Math.hypot(o.x - P.x, o.z - P.z) < 26 && Math.abs(o.y - P.y) < 5) { prop(o.mesh, mM(mT(o.x, o.y + 0.03 * Math.sin(ST.t * 1.6), o.z), mY(ST.t * 0.7), mS(o.s)), { gc: [255, 236, 190], rim: 1.2 }); pickGlow(o.x, o.y, o.z, dt, 0.45); } }

// ---------- 見せ場のカメラ ----------
function cine(c) { if (DUO.link) linkEnd(); bodyDrop(); CINE = Object.assign({ t: 0, i: 0, T: 4, on: [] }, c); ST.cine = 2; PL.guard = false; PL.bow = 0; PL.chg = 0; PL.sw = null; P.vx = P.vz = 0; document.body.classList.add('cine'); }
function cineTick(dt) { const c = CINE; if (!c) return; c.t += dt; while (c.i < c.on.length && c.t >= c.on[c.i][0]) c.on[c.i++][1](); if (CINE !== c) return; if (c.tick) c.tick(c.t, dt); if (c.t >= c.T) cineEnd(); }
function cineEnd() { const c = CINE; if (!c) return; while (c.i < c.on.length) c.on[c.i++][1](); CINE = null; ST.cine = 0; document.body.classList.remove('cine'); IN.q = {}; if (c.end) c.end(); stageFree(); }
const lookAt = (e, t) => { const dx = t[0] - e[0], dy = t[1] - e[1], dz = t[2] - e[2]; return { eye: e, yaw: Math.atan2(dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }; };
// 灯をともす
function lampLight(i, then) {
  const L = LAMPS[i], p = L.p, a0 = Math.atan2(P.x - p[0], P.z - p[2]), c = [p[0], p[1] + 0.55, p[2]]; auHold(3.4); let best = 0, off = 2.3; for (const o of [2.3, -2.3, 1.85, -1.85, 1.4, -1.4, 2.8, -2.8, 1.0, -1.0]) { const R = 2.9, h = rayHit(c[0], c[1], c[2], c[0] + Math.sin(a0 + o) * R, c[1] + 0.35, c[2] + Math.cos(a0 + o) * R, 1), q = obHit(c, [c[0] + Math.sin(a0 + o) * R, c[1] + 0.35, c[2] + Math.cos(a0 + o) * R], i), k = Math.min(h, q) - Math.abs(Math.abs(o) - 2.2) * 0.12; if (k > best + 0.02) { best = k; off = o; } }
  const m = mateH(); if (m.PL.dead) plRaise(m, 0.5); if (DUO.mode === 'follow' && (Math.hypot(m.P.x - P.x, m.P.z - P.z) > 2.6 || Math.abs(m.P.y - P.y) > 1)) mateNear(m, true, true); for (const h of H) { h.lk = [p[0], p[1] + 0.45, p[2]]; h.mood = 'calm'; } stageAct(ACT, { id: 'gem', from: 0.35, rate: 0.62, turn: Math.atan2(p[0] - P.x, -(p[2] - P.z)) / D2R }); if (Math.hypot(m.P.x - p[0], m.P.z - p[2]) < 5) stageTurn(m.i, Math.atan2(p[0] - m.P.x, -(p[2] - m.P.z)) / D2R);
  cine({ T: 6.0, cam: t => { const k = hsSm(0, 6, t), a = a0 + off + Math.sign(off) * 0.28 * (0.5 - k), R = 1.55 + 1.35 * k, e = [p[0] + Math.sin(a) * R, p[1] + 0.62 + 0.36 * k, p[2] + Math.cos(a) * R], h = Math.min(rayHit(c[0], c[1], c[2], e[0], e[1], e[2], 1), obHit(c, e, i)); if (h < 1) for (let j = 0; j < 3; j++) e[j] = c[j] + (e[j] - c[j]) * Math.max(0.35, h - 0.12); const q = lookAt(e, [p[0], p[1] + 0.42 + 0.11 * R, p[2]]); q.fov = 0.92; return q; },
    on: [[0.1, () => { sfx('lamp0'); for (let j = 0; j < 40; j++) { const a = j / 40 * 12, r = 1.6; fxAdd({ x: p[0] + Math.cos(a) * r, y: p[1] + 0.1 + j * 0.03, z: p[2] + Math.sin(a) * r, vx: -Math.cos(a) * r * 1.25, vy: 0.25 - j * 0.012, vz: -Math.sin(a) * r * 1.25, k: 0, s: 0.05, s1: 0.02, l: 0.85, c: [255, 220, 140], a: 1 }); } }],
      [0.95, () => { L.lit = true; sfx('lamp1'); fxLight(p[0], p[1] + 0.6, p[2], 16, [5, 3.4, 1.6], 0.8); fxAdd({ x: p[0], y: p[1] + 0.4, z: p[2], k: 4, s: 0.5, s1: 3.4, l: 0.7, c: [255, 230, 160], a: 1 }); fxAdd({ x: p[0], y: p[1] + 0.4, z: p[2], k: 1, s: 0.2, s1: 4.5, l: 0.9, c: [255, 214, 130], a: 0.8 }); fxSpark(p[0], p[1] + 0.45, p[2], 40, [255, 220, 140], 4); RD.wave = { x: p[0], y: p[1] + 0.4, z: p[2], r: 0.1 }; ST.waveZ = i; hudBig(['一', '二', '三', '四', '五'][i] + 'の灯', L.name, L.bld + 'に、色がもどった', 1); for (const h of H) h.mood = 'smile'; }]], end: () => { for (const h of H) { h.lk = null; h.mood = null; } withHero(H[ACT], () => hGo('loco', 'idle', { fade: 0.25 })); camReset(); if (then) then(); } });
}
function waveTick(dt) { const w = RD.wave; if (!w) return; w.r += dt * (6 + w.r * 0.9); if (w.r > 95) { RD.zones[ST.waveZ].g = 0; RD.wave = null; } }
