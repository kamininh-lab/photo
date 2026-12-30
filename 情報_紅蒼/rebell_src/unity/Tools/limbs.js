// 動きの中の、手・足・頭の場所を時刻ごとに並べる（泳ぎの「かく・のびる」がいつかを知るため）。node limbs.js kv.js 人.kvz 動き [刻み]
'use strict';
const fs = require('fs'), zlib = require('zlib'), [KVJS, SRC, ID, STEP] = process.argv.slice(2);
global.window = global; global.Blob = class { constructor(p) { this.u8 = p[0]; } }; (0, eval)(fs.readFileSync(KVJS, 'utf8')); const KV = global.KV, M = KV.M, raw = zlib.gunzipSync(fs.readFileSync(SRC)), g = KV.unpack(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const par = {}; g.nodes.forEach((n, i) => (n.children || []).forEach(c => { par[c] = i; })); const at = n => g.nodes.findIndex(q => q.name === n), a = g.animations.find(q => (q.extras || {}).id === ID), x = a.extras;
function where(names, t) {
  const N = g.nodes.map(n => ({ t: (n.translation || [0, 0, 0]).slice(), r: (n.rotation || [0, 0, 0, 1]).slice(), s: (n.scale || [1, 1, 1]).slice() }));
  a.channels.forEach(c => { const s = a.samplers[c.sampler], T = g.accessors[s.input].arr, V = g.accessors[s.output].arr, k = c.target.path === 'rotation' ? 4 : 3; let i = 0; while (i < T.length - 2 && T[i + 1] <= t) i++; const j = Math.min(i + 1, T.length - 1), f = j > i ? Math.max(0, Math.min(1, (t - T[i]) / (T[j] - T[i]))) : 0, v = []; let sg = 1; if (k === 4) { let d = 0; for (let q = 0; q < 4; q++) d += V[i * 4 + q] * V[j * 4 + q]; sg = d < 0 ? -1 : 1; } for (let q = 0; q < k; q++) v.push(V[i * k + q] * (1 - f) + V[j * k + q] * f * sg); if (k === 4) { const l = Math.hypot(...v) || 1; for (let q = 0; q < 4; q++) v[q] /= l; } N[c.target.node][k === 4 ? 'r' : c.target.path === 'scale' ? 's' : 't'] = v; });
  return names.map(n => { const ch = []; for (let i = at(n); i !== undefined && i >= 0; i = par[i]) ch.unshift(i); let w = M.id(); ch.forEach(i => { w = M.mul(w, M.trs(N[i].t, N[i].r, N[i].s)); }); return [w[12], w[13], w[14]]; });
}
const dur = x.dur, st = +STEP || dur / 22; console.log(ID, 'dur', dur.toFixed(3), 'loop', !!x.loop, ' 手足は腰からの [横,上,前]'); const f = v => v.map(q => (q < 0 ? '' : ' ') + q.toFixed(2)).join(' ');
for (let t = 0; t <= dur + 1e-6; t += st) { const [h, hl, hr, fl, fr, hd] = where(['hips', 'handL', 'handR', 'footL', 'footR', 'head'], Math.min(t, dur)), d = q => [q[0] - h[0], q[1] - h[1], q[2] - h[2]]; console.log(t.toFixed(2), ' 腰y', h[1].toFixed(2), ' L手', f(d(hl)), ' R手', f(d(hr)), ' L足', f(d(fl)), ' R足', f(d(fr)), ' 頭', f(d(hd))); }
