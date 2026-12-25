'use strict';
// ============================================================
//  k_fx.js : 光の演出（火花・光の粒・けむり・太刀筋・衝撃の輪・影のとばり）と、動く明かり
//    fxAdd({…}) = 粒を 1 つ　fxQuad(…) = 好きな向きの板　fxLight(…) = 一瞬の明かり　fxTick(dt) → 描くのは RD.hook.fx
//  色は「足し算の光」（add 1）と「けむり・かげ」（add 0）。画面のゆれは camKick（「ひかえめ」では出さない）
// ============================================================
const FX = { p: [], q: [], lt: [], max: 760, d: null, n: 0, prog: null, va: null, vb: null, trail: [], t: 0 };
const SMOKES = [];                                          // 黒板消しのけむり { x, y, z, r, t, life }
const MOTES = [];                                           // 倒した敵から出て、主人公へ帰ってくる光
const FX_VS = `#version 300 es
precision highp float;
in vec3 aPos; in vec2 aUV; in vec4 aCol; in vec2 aK;
uniform mat4 uVP; uniform vec3 uCam;
out vec2 vUV; out vec4 vC; out vec2 vK; out vec3 vW; out float vD;
void main(){ vUV = aUV; vC = aCol; vK = aK; vW = aPos; vD = distance(aPos, uCam); gl_Position = uVP * vec4(aPos, 1.0); }`;
const FX_FS = `#version 300 es
precision highp float;
in vec2 vUV; in vec4 vC; in vec2 vK; in vec3 vW; in float vD; out vec4 o;
uniform sampler2D uNoise; uniform vec4 uP;                    // uP = [時刻, 露出の補正, けむりの明るさ, もや]
void main(){
  float k = vK.x, a = 0.0, r = length(vUV), add = vK.y; vec3 c = vC.rgb;
  if(k < 0.5){ a = max(0.0, 1.0 - r); a = a * a * (0.55 + 0.45 * a); c += vec3(0.6) * pow(max(0.0, 1.0 - r * 2.2), 2.0); }                                 // まるい光
  else if(k < 1.5){ float w = 0.16; a = smoothstep(1.0, 1.0 - w * 0.5, r) * smoothstep(1.0 - w * 2.4, 1.0 - w * 0.6, r); }                                  // 輪
  else if(k < 2.5){ a = pow(max(0.0, 1.0 - abs(vUV.x)), 1.5) * pow(max(0.0, 1.0 - abs(vUV.y)), 0.8); c += vec3(0.5) * a; }                                  // すじ
  else if(k < 3.5){ float n = texture(uNoise, vUV * 0.21 + vC.r * 7.0 + uP.x * 0.014).r * 0.6 + texture(uNoise, vUV * 0.47 - uP.x * 0.02 + vC.a).g * 0.4; a = smoothstep(1.0, 0.25, r + (n - 0.5) * 0.9) * (0.65 + 0.5 * n); c *= uP.z * (0.82 + 0.4 * n + 0.25 * vUV.y); }   // けむり
  else if(k < 4.5){ float d = abs(vUV.x) * abs(vUV.y); a = max(0.0, 1.0 - r) * exp(-d * 26.0); c += vec3(0.7) * pow(max(0.0, 1.0 - r * 1.8), 3.0); }          // 星
  else if(k < 5.5){                                                                                                                                       // 影のとばり
    float n = texture(uNoise, vec2(vUV.x * 0.11, vUV.y * 0.045 - uP.x * 0.030)).r, m = texture(uNoise, vec2(vUV.x * 0.27 + n * 0.3, vUV.y * 0.10 + uP.x * 0.022)).g, l = smoothstep(0.52, 0.72, n * 0.55 + m * 0.5);
    float near = exp(-max(0.0, vD - 1.0) * 0.55); a = vC.a * (0.80 + 0.12 * m); c = mix(vec3(0.020, 0.014, 0.045), vC.rgb, l * 0.55 + near * 0.35 * m) ; add = 0.35 * l; }
  else if(k < 6.5){ float t = vUV.x, e = 1.0 - abs(vUV.y * 2.0 - 1.0); a = pow(t, 1.6) * smoothstep(0.0, 0.55, e) * smoothstep(1.0, 0.94, t); c += vec3(0.8) * pow(e, 5.0) * t; }      // 太刀筋（x = 新しさ、y = はば）
  else if(k < 7.5){ float d = abs(vUV.x) + abs(vUV.y); a = smoothstep(1.0, 0.7, d); c *= c * (0.75 + 0.7 * vUV.y); }                                                 // かけら（ひし形）
  else if(k < 8.5){ float n = texture(uNoise, vUV * 0.35 + uP.x * 0.03).r; a = smoothstep(1.0, 0.93, r) * (0.16 + 0.60 * smoothstep(0.80, 0.97, r) + 0.25 * n * r); }                 // 地面のしるし
  else { a = pow(max(0.0, 1.0 - abs(vUV.x)), 1.3) * vUV.y * vUV.y; }                                                                                        // 光のすじ（提灯の目から）
  float nf = k > 4.5 && k < 5.5 ? 1.0 : smoothstep(0.12, 0.75, vD); a = clamp(a * (k > 4.5 && k < 5.5 ? 1.0 : vC.a), 0.0, 1.0) * nf; if(a < 0.003) discard;
  c *= mix(1.0, uP.y, add); o = vec4(c * a, a * (1.0 - add));
}`;
const FX_F = 11;
function fxInit() {
  FX.prog = mkProg(FX_VS, FX_FS, ['aPos', 'aUV', 'aCol', 'aK']); FX.d = new Float32Array((FX.max + 260) * 4 * FX_F); FX.va = gl.createVertexArray(); gl.bindVertexArray(FX.va); FX.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, FX.vb); gl.bufferData(gl.ARRAY_BUFFER, FX.d.byteLength, gl.DYNAMIC_DRAW);
  const n = FX.max + 260, ix = new Uint16Array(n * 6); for (let i = 0; i < n; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  let o = 0; [3, 2, 4, 2].forEach((c, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, FX_F * 4, o); o += c * 4; }); gl.bindVertexArray(null); RD.hook.fx = fxDraw;
}
// 粒：k = 形（0 光・1 輪・2 すじ・3 けむり・4 星・7 かけら）、s・s1 = はじめと終わりの大きさ、l = 寿命、g = 重さ、dr = 空気のていこう、add = 光（1）かけむり（0）
function fxAdd(o) { if (FX.p.length >= FX.max) FX.p.shift(); o.t = 0; o.vx = o.vx || 0; o.vy = o.vy || 0; o.vz = o.vz || 0; if (o.add === undefined) o.add = 1; if (o.a === undefined) o.a = 1; if (o.s1 === undefined) o.s1 = 0; FX.p.push(o); return o; }
function fxQuad(P4, uv, c, a, k, add) { FX.q.push({ P4, uv, c, a, k, add }); }      // このコマだけの板（4 点）
function fxLight(x, y, z, r, c, l) { FX.lt.push({ x, y, z, r, c, l, t: 0 }); }
const rr1 = a => (Math.random() * 2 - 1) * a;
function fxSpark(x, y, z, n, c, v) { v = v || 5; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.random() * 1.7 - 0.5, s = v * (0.35 + Math.random() * 0.8); fxAdd({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(b) * s, vz: Math.sin(a) * s, g: 9, dr: 1.6, k: 2, s: 0.05 + Math.random() * 0.04, s1: 0.01, len: 0.05, l: 0.22 + Math.random() * 0.30, c, a: 1 }); } fxAdd({ x, y, z, k: 4, s: 0.55, s1: 0.9, l: 0.14, c, a: 0.9, rot: Math.random() * 3 }); }
function fxHit(x, y, z, d, big, f) {
  const c = big ? [255, 226, 130] : [255, 206, 150]; fxSpark(x, y, z, big ? 22 : 12, c, big ? 8 : 5.5); fxAdd({ x, y, z, k: 1, s: 0.12, s1: big ? 1.5 : 0.8, l: big ? 0.30 : 0.20, c, a: 0.9 }); fxLight(x, y, z, big ? 6 : 4, big ? [2.6, 2.0, 0.9] : [1.4, 1.0, 0.6], 0.18);
  for (let i = 0; i < (big ? 12 : 6); i++) fxAdd({ x: x + rr1(0.2), y: y + rr1(0.3), z: z + rr1(0.2), vx: rr1(1.6), vy: 0.4 + Math.random() * 1.6, vz: rr1(1.6), g: 2.5, dr: 1.2, k: 7, s: 0.045, s1: 0.01, l: 0.5 + Math.random() * 0.5, c: [120, 90, 220], add: 0.2, a: 0.9, vr: 6 });
}
function fxFoeSlash(f) { const s = Math.sin(f.yaw), c = -Math.cos(f.yaw), y = f.y + 1.15 * f.sc; for (let i = 0; i < 10; i++) { const u = i / 9; fxAdd({ x: f.x + s * (0.6 + u * 1.6), y: y - u * 0.25 + rr1(0.05), z: f.z + c * (0.6 + u * 1.6), vx: s * 5, vz: c * 5, k: 0, s: 0.13, s1: 0.03, l: 0.16, c: [230, 110, 200], a: 0.55 }); } }
function fxSmash(x, y, z, s) {
  fxAdd({ x, y: y + 0.06, z, k: 1, flat: 1, s: 0.4 * s, s1: 3.2 * s, l: 0.42, c: [255, 170, 110], a: 0.9 }); fxLight(x, y + 0.6, z, 7 * s, [2.4, 1.2, 0.7], 0.25);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, v = 2.6 * s * (0.7 + Math.random() * 0.6); fxAdd({ x: x + Math.cos(a) * 0.4, y: y + 0.15, z: z + Math.sin(a) * 0.4, vx: Math.cos(a) * v, vy: 0.5 + Math.random() * 0.7, vz: Math.sin(a) * v, dr: 2.4, k: 3, s: 0.35 * s, s1: 0.95 * s, l: 0.8 + Math.random() * 0.5, c: [205, 196, 184], add: 0, a: 0.42, rot: Math.random() * 6, vr: rr1(0.8) }); }
  fxSpark(x, y + 0.1, z, 14, [255, 190, 120], 7);
}
function fxBorn(f) { for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, r = 0.5 + Math.random() * 0.9; fxAdd({ x: f.x + Math.cos(a) * r, y: f.y + 0.05 + Math.random() * 0.2, z: f.z + Math.sin(a) * r, vx: -Math.cos(a) * r * 0.9, vy: 0.9 + Math.random() * 1.8, vz: -Math.sin(a) * r * 0.9, dr: 0.6, k: 3, s: 0.32, s1: 0.12, l: 0.9 + Math.random() * 0.4, c: [44, 30, 82], add: 0, a: 0.8, rot: Math.random() * 6 }); } fxAdd({ x: f.x, y: f.y + 0.04, z: f.z, k: 8, flat: 1, s: 0.3, s1: 1.3, l: 1.1, c: [120, 80, 255], a: 0.8 }); sfx('born', f.x, f.y + 1, f.z); }
// 倒れた敵が、光の粒になって帰っていく
function fxDying(f, dt) { if (!f.die || f.die > 0.96) return; f.fxT = (f.fxT || 0) + dt * (f.k === 'b' ? 190 : f.mach ? 70 : 46); const h = f.K.ht, w = f.K.rad * 1.1; while (f.fxT > 1) { f.fxT -= 1; fxAdd({ x: f.x + rr1(w), y: f.y + Math.random() * h * 0.7, z: f.z + rr1(w), vx: rr1(0.25), vy: 0.7 + Math.random() * 1.5, vz: rr1(0.25), g: -0.6, dr: 0.7, k: Math.random() < 0.35 ? 7 : 0, s: 0.05 + Math.random() * 0.06, s1: 0.0, l: 0.9 + Math.random() * 1.1, c: Math.random() < 0.6 ? [255, 216, 130] : [190, 170, 255], a: 0.95, vr: 3 }); } }
function fxDrop(f) { const n = f.drop === undefined ? (f.k === 'b' ? 0 : f.mach ? 9 : f.k === 'c' ? 7 : f.k === 'l' ? 3 : 4) : f.drop, y = f.y + (f.k === 'l' ? 0 : 1.1 * f.sc); for (let i = 0; i < n; i++) MOTES.push({ x: f.x + rr1(0.3), y: y + rr1(0.3), z: f.z + rr1(0.3), vx: rr1(2.2), vy: 1.5 + Math.random() * 2, vz: rr1(2.2), t: -0.35 - i * 0.05, v: 2 }); }
function moteTick(dt) {
  for (let i = MOTES.length - 1; i >= 0; i--) {
    const m = MOTES[i]; m.t += dt; if (m.t < 0) { m.vy -= 5 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.vx *= 1 - dt * 2; m.vz *= 1 - dt * 2; }
    else { m.v = Math.min(15, m.v + dt * 16); const dx = P.x - m.x, dy = P.eyeY - 0.45 - m.y, dz = P.z - m.z, l = Math.hypot(dx, dy, dz) || 1, s = Math.min(l, m.v * dt); m.x += dx / l * s; m.y += dy / l * s; m.z += dz / l * s; if (l < 0.35 || m.t > 5) { MOTES.splice(i, 1); plMote(); continue; } }
    fxAdd({ x: m.x, y: m.y, z: m.z, k: 0, s: 0.10, s1: 0.02, l: 0.26, c: [255, 220, 130], a: 0.7 });
  }
}
// けむり（中は見通せない）
function smokePuff(x, y, z, r, life) { SMOKES.push({ x, y, z, r, t: 0, life, e: 0 }); for (let i = 0; i < 24; i++) { const a = Math.random() * 6.283, v = 1.5 + Math.random() * 3; fxAdd({ x, y: y + 0.2, z, vx: Math.cos(a) * v, vy: 0.4 + Math.random() * 1.3, vz: Math.sin(a) * v, dr: 2.2, k: 3, s: 0.4, s1: 1.8, l: 2.2 + Math.random(), c: [246, 240, 232], add: 0, a: 0.55, rot: Math.random() * 6, vr: rr1(0.4) }); } sfx('puff', x, y, z); }
function smokeCut(ax, ay, az, bx, by, bz) {
  for (const s of SMOKES) { const R = s.r * Math.min(1, s.t * 3) * 0.86, dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz || 1e-6, t = clamp(((s.x - ax) * dx + (s.y + 0.9 - ay) * dy + (s.z - az) * dz) / l2, 0, 1), px = ax + dx * t - s.x, py = ay + dy * t - s.y - 0.9, pz = az + dz * t - s.z; if (px * px + py * py * 0.6 + pz * pz < R * R) return true; } return false;
}
function camKick(v) { if (CF.calm) v *= 0.25; PL.kick = Math.min(1, (PL.kick || 0) + v); }
// 太刀筋：刃の、もとと先の点を覚える
function fxTrail(a, b, c) { FX.trail.push({ a, b, c, t: 0 }); if (FX.trail.length > 26) FX.trail.shift(); }
function fxTick(dt) {
  FX.t += dt; const L = FX.p; let j = 0;
  for (let i = 0; i < L.length; i++) { const o = L[i]; o.t += dt; if (o.t >= o.l) continue; const q = o.dr ? Math.exp(-o.dr * dt) : 1; o.vx *= q; o.vy = o.vy * q - (o.g || 0) * dt; o.vz *= q; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.vr) o.rot = (o.rot || 0) + o.vr * dt; L[j++] = o; } L.length = j;
  for (let i = FX.lt.length - 1; i >= 0; i--) if ((FX.lt[i].t += dt) >= FX.lt[i].l) FX.lt.splice(i, 1);
  for (const t of FX.trail) t.t += dt; while (FX.trail.length && FX.trail[0].t > 0.16) FX.trail.shift();
  for (let i = SMOKES.length - 1; i >= 0; i--) { const s = SMOKES[i]; s.t += dt; if (s.t > s.life) { SMOKES.splice(i, 1); continue; } s.e += dt * (s.t < s.life - 1.6 ? 11 : 0); while (s.e > 1) { s.e--; const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * s.r * 0.75; fxAdd({ x: s.x + Math.cos(a) * r, y: s.y + 0.3 + Math.random() * 1.5, z: s.z + Math.sin(a) * r, vx: rr1(0.3), vy: 0.10, vz: rr1(0.3), k: 3, s: 0.9, s1: 1.7, l: 2.0, c: [246, 240, 232], add: 0, a: 0.50, fade: 1, rot: Math.random() * 6, vr: rr1(0.25) }); } }
  moteTick(dt);
}
function fxLights() { for (const l of FX.lt) { const k = 1 - l.t / l.l; RD.PL.push({ x: l.x, y: l.y, z: l.z, r: l.r, c: [l.c[0] * k, l.c[1] * k, l.c[2] * k] }); } }
function fxPut(D, i, p, u, v, c, a, k, add) { const o = i * FX_F; D[o] = p[0]; D[o + 1] = p[1]; D[o + 2] = p[2]; D[o + 3] = u; D[o + 4] = v; D[o + 5] = c[0] / 255; D[o + 6] = c[1] / 255; D[o + 7] = c[2] / 255; D[o + 8] = a; D[o + 9] = k; D[o + 10] = add; }
function fxDraw(ctx) {
  const D = FX.d, b = ctx.b, e = ctx.eye; let n = 0; const cap = FX.max + 250;
  for (const q of FX.q) { if (n >= cap) break; for (let i = 0; i < 4; i++) fxPut(D, n * 4 + i, q.P4[i], q.uv[i][0], q.uv[i][1], q.c, q.a, q.k, q.add); n++; } FX.q.length = 0;
  const T = FX.trail; for (let i = 1; i < T.length && n < cap; i++) { const p = T[i - 1], q = T[i]; if (q.t0 || q.t - p.t > 0 && p.t - q.t > 0.09) continue; const u = Math.max(0, 1 - p.t / 0.16), v = Math.max(0, 1 - q.t / 0.16); if (q.brk) continue; fxPut(D, n * 4, p.a, u, 0, q.c, u * 0.75, 6, 1); fxPut(D, n * 4 + 1, p.b, u, 1, q.c, u * 0.75, 6, 1); fxPut(D, n * 4 + 2, q.b, v, 1, q.c, v * 0.75, 6, 1); fxPut(D, n * 4 + 3, q.a, v, 0, q.c, v * 0.75, 6, 1); n++; }
  const P1 = FX.p.map(o => { const dx = o.x - e[0], dy = o.y - e[1], dz = o.z - e[2]; o._z = dx * b.f[0] + dy * b.f[1] + dz * b.f[2]; return o; }).filter(o => o._z > 0.05 && (o._z < 80 || (o._z < 460 && Math.max(o.s, o.s1) > o._z * 0.0025)));      // 遠くは、大きい光だけ（冒頭と結末の、空からの絵） P1.sort((x, y) => (x.add >= 1) - (y.add >= 1) || y._z - x._z);      // けむりは奥から先に、光はそのあと
  for (const o of P1) {
    if (n >= cap) break; const u = o.t / o.l; let a; const s = o.s + (o.s1 - o.s) * (o.k === 1 || o.k === 8 ? 1 - (1 - u) * (1 - u) : u); a = o.a * (o.fade ? Math.sin(u * 3.1416) : o.k === 3 ? Math.min(1, u * 8) * (1 - u) * 1.3 : 1 - u * u); let R, U;
    if (o.flat) { R = [s, 0, 0]; U = [0, 0, s]; }
    else if (o.k === 2) { const vx = o.vx, vy = o.vy, vz = o.vz, l = Math.hypot(vx, vy, vz) || 1, L = s + l * (o.len || 0.04); U = [vx / l * L, vy / l * L, vz / l * L]; const dx = o.x - e[0], dy = o.y - e[1], dz = o.z - e[2], c = v3n(U[1] * dz - U[2] * dy, U[2] * dx - U[0] * dz, U[0] * dy - U[1] * dx); R = [c[0] * s * 0.6, c[1] * s * 0.6, c[2] * s * 0.6]; }
    else { const c = Math.cos(o.rot || 0) * s, q = Math.sin(o.rot || 0) * s; R = [b.r[0] * c + b.u[0] * q, b.r[1] * c + b.u[1] * q, b.r[2] * c + b.u[2] * q]; U = [b.u[0] * c - b.r[0] * q, b.u[1] * c - b.r[1] * q, b.u[2] * c - b.r[2] * q]; }
    if (o.add >= 1 && !o.flat && o.k !== 2) { const cv = s / Math.max(0.3, o._z * ctx.th); if (cv > 0.30) a *= Math.pow(0.30 / cv, 1.5); }      // 画面をおおうほど近い・大きい光は、うすくする（まぶしさをおさえる）
    const p = (i, j) => [o.x + R[0] * i + U[0] * j, o.y + R[1] * i + U[1] * j, o.z + R[2] * i + U[2] * j]; fxPut(D, n * 4, p(-1, -1), -1, -1, o.c, a, o.k, o.add); fxPut(D, n * 4 + 1, p(1, -1), 1, -1, o.c, a, o.k, o.add); fxPut(D, n * 4 + 2, p(1, 1), 1, 1, o.c, a, o.k, o.add); fxPut(D, n * 4 + 3, p(-1, 1), -1, 1, o.c, a, o.k, o.add); n++;
  }
  FX.n = n; if (!n) return; const P = FX.prog, E = ENVC, lum = 0.35 * (E.skyAmb[0] + E.skyAmb[1] + E.skyAmb[2]) + 0.10 * E.sunCol[1] + 0.05; gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, ctx.vp); gl.uniform3fv(P.u.uCam, e); gl.uniform1i(P.u.uNoise, 1); gl.uniform4f(P.u.uP, ctx.time, 1.7 * ctx.ek, Math.max(0.10, Math.min(lum, 0.8 * ctx.ek)), 0);
  gl.disable(gl.CULL_FACE); gl.bindVertexArray(FX.va); gl.bindBuffer(gl.ARRAY_BUFFER, FX.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D, 0, n * 4 * FX_F); gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null);
}
