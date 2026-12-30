// 紅と蒼の 3D モデル（広場・谷山の空で使っている .kvz）を、Unity で読む形（.bytes）に直す。
//   形・色・動きの数字は変えない。Unity で使わない小物（おにぎり・本など）と、使わない動きだけを省く。
//   使い方: node export_hero.js <kv.js> <kurenai.kvz|aoi.kvz> <kurenai|aoi> <出力.bytes> [動きの id,動きの id,…]
//   読む側: Assets/Ryugu/Scripts/Hero/HeroFile.cs（同じ順番で読む。片方を直したら、もう片方も）
'use strict';
const fs = require('fs'), zlib = require('zlib');
const [KVJS, SRC, WHO, OUT, LIST] = process.argv.slice(2);
if (!OUT) { console.error('node export_hero.js <kv.js> <モデル.kvz> <kurenai|aoi> <出力.bytes> [動き,…]'); process.exit(2); }

// kv.js は、ページの中で動く作りなので、窓の代わりを渡して読みこむ（読むのは KV.unpack だけ）
global.window = global; global.Blob = class { constructor(p) { this.u8 = p[0]; } };
(0, eval)(fs.readFileSync(KVJS, 'utf8'));
const KV = global.KV, M = KV.M;
const raw = zlib.gunzipSync(fs.readFileSync(SRC));
const g = KV.unpack(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));

const DROP = /^(gem|onigiri\d?|purin|spoon|bite|book|page\d)$/;      // 使わない小物（蒼の katanaS は、鞘におさまった刀。小物ではないので、省かない）

// ---------- 書く人 ----------
class Out {
  constructor() { this.a = []; this.n = 0; }
  u8b(b) { b = Buffer.from(b.buffer ? b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) : b); this.a.push(b); this.n += b.length; }
  u8(v) { this.u8b(Buffer.from([v & 255])); }
  i16(v) { const b = Buffer.alloc(2); b.writeInt16LE(v); this.u8b(b); }
  u16(v) { const b = Buffer.alloc(2); b.writeUInt16LE(v); this.u8b(b); }
  u32(v) { const b = Buffer.alloc(4); b.writeUInt32LE(v); this.u8b(b); }
  f(...L) { const b = Buffer.alloc(4 * L.length); L.forEach((v, i) => b.writeFloatLE(v, i * 4)); this.u8b(b); }
  s(t) { const b = Buffer.from(t || '', 'utf8'); this.u8(b.length); this.u8b(b); }
  done() { return Buffer.concat(this.a); }
}
const zig = d => (d >= 32768 ? d - 65536 : d < -32768 ? d + 65536 : d), zz = d => (d << 1 ^ d >> 31) & 0xffff;
// となりとの差を折りたたみ、下の桁の列と上の桁の列に分ける（gzip がよく効く）
function plane16(o, q) { const n = q.length, lo = Buffer.alloc(n), hi = Buffer.alloc(n); let p = 0; for (let i = 0; i < n; i++) { const d = zz(zig(q[i] - p)); p = q[i]; lo[i] = d & 255; hi[i] = d >> 8; } o.u8b(lo); o.u8b(hi); }
function plane8(o, a, c, k, n) { const b = Buffer.alloc(n); for (let i = 0; i < n; i++) b[i] = a[i * c + k]; o.u8b(b); }
function indices(o, L) { const n = L.length, a = Buffer.alloc(n), b = Buffer.alloc(n), c = Buffer.alloc(n); let p = 0; for (let i = 0; i < n; i++) { const d = L[i] - p, z = d < 0 ? -d * 2 - 1 : d * 2; p = L[i]; a[i] = z & 255; b[i] = z >> 8 & 255; c[i] = z >> 16 & 255; } o.u32(n); o.u8b(a); o.u8b(b); o.u8b(c); }
function quant(o, A, c, n) {      // c 列の実数を、列ごとの最小と幅で 65535 きざみに
  for (let k = 0; k < c; k++) { let a = Infinity, b = -Infinity; for (let i = 0; i < n; i++) { const v = A[i * c + k]; if (v < a) a = v; if (v > b) b = v; } const s = (b - a) / 65535 || 1e-9; o.f(a, s); const q = new Uint16Array(n); for (let i = 0; i < n; i++) q[i] = Math.max(0, Math.min(65535, Math.round((A[i * c + k] - a) / s))); plane16(o, q); }
}
function octa(o, N, n) {
  const x = new Uint16Array(n), y = new Uint16Array(n);
  for (let i = 0; i < n; i++) { let a = N[i * 3], b = N[i * 3 + 1], c = N[i * 3 + 2], l = Math.abs(a) + Math.abs(b) + Math.abs(c) || 1; a /= l; b /= l; if (c < 0) { const t = a; a = (1 - Math.abs(b)) * (t >= 0 ? 1 : -1); b = (1 - Math.abs(t)) * (b >= 0 ? 1 : -1); } x[i] = Math.round(a * 2047) + 2047; y[i] = Math.round(b * 2047) + 2047; }
  plane16(o, x); plane16(o, y);
}

// ---------- 骨と部品（親が先に来る順に並べかえる） ----------
const order = []; (function walk(L) { L.forEach(i => { if (DROP.test(g.nodes[i].name)) return; order.push(i); walk(g.nodes[i].children || []); }); })(g.scenes[g.scene || 0].nodes);
const at = new Map(order.map((n, i) => [n, i])), par = {}; g.nodes.forEach((n, i) => (n.children || []).forEach(c => { par[c] = i; }));
const o = new Out(); o.u32(0x31555952); o.u16(1); o.s(WHO);
o.u16(order.length); order.forEach(i => { const n = g.nodes[i]; o.s(n.name); o.i16(par[i] === undefined ? -1 : at.get(par[i])); o.f(...(n.translation || [0, 0, 0]), ...(n.rotation || [0, 0, 0, 1]), ...(n.scale || [1, 1, 1])); });
const sk = g.skins[0]; o.u16(sk.joints.length); sk.joints.forEach(j => o.u16(at.get(j))); o.f(...g.accessors[sk.inverseBindMatrices].arr);

// ---------- 色と影の決まり ----------
const v3 = (a, d) => a || d;
o.u8(g.materials.length); g.materials.forEach(m => {
  const x = m.extras || {}, t = m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorTexture;
  o.s(m.name); o.u8((x.line ? 1 : 0) | (x.noShadow ? 2 : 0) | (x.nosh ? 4 : 0) | (x.blend ? 8 : 0) | (m.doubleSided ? 16 : 0)); o.u8(x.kind || 0); o.u8(x.face || 0); o.u8(t ? t.index + 1 : 0);
  o.f(x.edge === undefined ? 0.5 : x.edge, x.gap === undefined ? 0.27 : x.gap, x.ao === undefined ? 0.55 : x.ao);
  o.f(...v3(x.s1, [0.7, 0.6, 0.72]), ...v3(x.s2, [0.5, 0.4, 0.55]), ...v3(x.hi, [1, 1, 1]), ...v3(x.ink, [0.1, 0.05, 0.1]), ...v3(x.tint, [1, 1, 1]));
});

// ---------- 形：部品（ノード）ごとに 1 つの点の束。面は、塗り方の同じ物どうしで組にする ----------
const nm = order.filter(i => g.nodes[i].mesh !== undefined); o.u8(nm.length); let VT = 0, FT = 0;
nm.forEach(ni => {
  const node = g.nodes[ni], P = g.meshes[node.mesh].primitives, V = P.map(p => g.accessors[p.attributes.POSITION].count), n = V.reduce((a, b) => a + b, 0), skin = node.skin !== undefined;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Uint8Array(n * 4), jo = new Uint8Array(n * 4), we = new Uint8Array(n * 4), gi = new Uint8Array(n * 4), ma = new Uint8Array(n), base = []; let b = 0;
  P.forEach((p, k) => {
    const A = q => p.attributes[q] === undefined ? null : g.accessors[p.attributes[q]].arr, c = V[k], C = A('COLOR_0'), J = A('JOINTS_0'), W = A('WEIGHTS_0'), G = A('_GID'), U = A('TEXCOORD_0'); base.push(b); pos.set(A('POSITION'), b * 3); nor.set(A('NORMAL'), b * 3); if (U) uv.set(U, b * 2);
    for (let i = 0; i < c; i++) {
      for (let q = 0; q < 4; q++) { col[(b + i) * 4 + q] = C ? C[i * 4 + q] : 255; gi[(b + i) * 4 + q] = G ? G[i * 4 + q] : q > 1 ? 255 : 0; if (J) jo[(b + i) * 4 + q] = J[i * 4 + q]; }
      if (W) { const w = [0, 1, 2, 3].map(q => W[i * 4 + q] / 65535 * 255), s = w.reduce((a, x) => a + x, 0) || 1, r = w.map(x => Math.floor(x * 255 / s)), e = w.map((x, q) => [x * 255 / s - r[q], q]).sort((a, x) => x[0] - a[0]); let left = 255 - r.reduce((a, x) => a + x, 0); for (let q = 0; left > 0; q = (q + 1) % 4, left--) r[e[q][1]]++; for (let q = 0; q < 4; q++) we[(b + i) * 4 + q] = r[q]; }
      ma[b + i] = p.material;
    } b += c;
  });
  o.s(node.name); o.u16(at.get(ni)); o.u8(skin ? 1 : 0); o.u32(n); VT += n;
  quant(o, pos, 3, n); octa(o, nor, n); quant(o, uv, 2, n); for (let k = 0; k < 4; k++) plane8(o, col, 4, k, n); for (let k = 0; k < 4; k++) plane8(o, gi, 4, k, n); if (skin) { for (let k = 0; k < 4; k++) plane8(o, jo, 4, k, n); for (let k = 0; k < 4; k++) plane8(o, we, 4, k, n); } plane8(o, ma, 1, 0, n);
  // 組：線（輪かく）・光の面・両面・種類・顔・影を受けない・影を落とさない、が同じ物をまとめる
  const key = p => { const m = g.materials[p.material], x = m.extras || {}; return [x.line ? 1 : 0, x.blend ? 1 : 0, m.doubleSided ? 1 : 0, x.kind || 0, x.face || 0, x.nosh ? 1 : 0, x.noShadow ? 1 : 0, m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorTexture ? m.pbrMetallicRoughness.baseColorTexture.index + 1 : 0].join(','); };
  const grp = new Map(); P.forEach((p, k) => { const q = key(p); if (!grp.has(q)) grp.set(q, []); grp.get(q).push(k); });
  o.u8(grp.size); grp.forEach((L, q) => {
    q.split(',').forEach(v => o.u8(+v)); const cat = f => { const r = []; L.forEach(k => { const p = P[k], x = p.extras || {}, ix = f === 'all' ? p.indices : x[f] === undefined ? p.indices : x[f], a = g.accessors[ix].arr; for (let i = 0; i < a.length; i++) r.push(a[i] + base[k]); }); return r; };
    const line = q[0] === '1', all = cat('all'); FT += all.length / 3; indices(o, all); indices(o, line ? [] : cat('lod')); indices(o, line ? [] : cat('sil'));
  });
});

// ---------- 動き ----------
const want = LIST ? LIST.split(',') : null, An = (g.animations || []).filter(a => !want || want.includes((a.extras || {}).id)); if (want) want.forEach(w => { if (!An.some(a => a.extras.id === w)) throw new Error('動きがありません: ' + w); });
// 省いた小物が、使う動きの中で見えていたら、止める（見えているはずの物が、だまって消えないように）
g.nodes.forEach((n, i) => {
  if (!DROP.test(n.name)) return; An.forEach(a => {
    const c = a.channels.find(q => q.target.node === i && q.target.path === 'scale'), big = c ? Math.max(...g.accessors[a.samplers[c.sampler].output].arr) : Math.max(...(n.scale || [1, 1, 1]));
    if (big > 0.05) throw new Error('省いた物が見えています: ' + n.name + '（' + a.extras.id + '）');
  });
});
const NN = g.nodes.map(n => ({ t: (n.translation || [0, 0, 0]).slice(), r: (n.rotation || [0, 0, 0, 1]).slice(), s: (n.scale || [1, 1, 1]).slice(), w: M.id(), l: M.id() })), hip = g.nodes.findIndex(n => n.name === 'hips');
function hips(a, t) {      // 動き a の時刻 t の、腰の場所（世界）
  g.nodes.forEach((n, i) => { NN[i].t = (n.translation || [0, 0, 0]).slice(); NN[i].r = (n.rotation || [0, 0, 0, 1]).slice(); NN[i].s = (n.scale || [1, 1, 1]).slice(); });
  const chain = []; for (let i = hip; i !== undefined; i = par[i]) chain.unshift(i);
  a.channels.forEach(c => { if (!chain.includes(c.target.node)) return; const s = a.samplers[c.sampler], T = g.accessors[s.input].arr, V = g.accessors[s.output].arr, k = c.target.path === 'rotation' ? 4 : 3; let i = 0; while (i < T.length - 2 && T[i + 1] <= t) i++; const j = Math.min(i + 1, T.length - 1), f = j > i ? Math.max(0, Math.min(1, (t - T[i]) / (T[j] - T[i]))) : 0, v = []; let sg = 1; if (k === 4) { let d = 0; for (let q = 0; q < 4; q++) d += V[i * 4 + q] * V[j * 4 + q]; sg = d < 0 ? -1 : 1; } for (let q = 0; q < k; q++) v.push(V[i * k + q] * (1 - f) + V[j * k + q] * f * sg); if (k === 4) { const l = Math.hypot(...v) || 1; for (let q = 0; q < 4; q++) v[q] /= l; } NN[c.target.node][k === 4 ? 'r' : c.target.path === 'scale' ? 's' : 't'] = v; });
  let w = M.id(); chain.forEach(i => { w = M.mul(w, M.trs(NN[i].t, NN[i].r, NN[i].s)); }); return [w[12], w[13], w[14]];
}
o.u16(An.length); An.forEach(a => {
  const x = a.extras || {}; let d = 0; a.samplers.forEach(s => { const T = g.accessors[s.input].arr; d = Math.max(d, T[T.length - 1]); }); const dur = x.dur || d;
  const ch = a.channels.filter(c => at.has(c.target.node)); o.s(x.id); o.f(dur); o.u8(x.loop ? 1 : 0); o.f(x.pair ? x.pair.g : 0); const F = x.face || [[0, 'normal']]; o.u8(F.length); F.forEach(q => { o.f(q[0]); o.s(q[1]); });
  const np = Math.ceil(dur * 30) + 1; o.u16(np); for (let i = 0; i < np; i++) o.f(...hips(a, Math.min(dur, i / 30)));
  o.u16(ch.length); ch.forEach(c => {
    const s = a.samplers[c.sampler], T = g.accessors[s.input].arr, V = g.accessors[s.output].arr, n = T.length, p = { translation: 0, rotation: 1, scale: 2 }[c.target.path]; o.u16(at.get(c.target.node)); o.u8(p | (s.interpolation === 'STEP' ? 4 : 0)); o.u16(n);
    const q = new Uint16Array(n); for (let i = 0; i < n; i++) q[i] = Math.round(Math.min(1, T[i] / d) * 65535); plane16(o, q);
    if (p === 1) for (let k = 0; k < 4; k++) { const r = new Uint16Array(n); for (let i = 0; i < n; i++) r[i] = Math.round(V[i * 4 + k] * 32767) + 32768; plane16(o, r); } else quant(o, V, 3, n);
  });
  o.f(d);
});

// ---------- 絵（顔・くつ下） ----------
o.u8((g.images || []).length); (g.images || []).forEach(im => { const b = Buffer.from(im.blob.u8); o.u32(b.length); o.u8b(b); });
const buf = o.done(); fs.writeFileSync(OUT, buf);
console.log(WHO, '点', VT, '面', FT, '動き', An.length, 'そのまま', (buf.length / 1048576).toFixed(2) + ' MB', 'gzip', (zlib.gzipSync(buf, { level: 9 }).length / 1048576).toFixed(2) + ' MB');
