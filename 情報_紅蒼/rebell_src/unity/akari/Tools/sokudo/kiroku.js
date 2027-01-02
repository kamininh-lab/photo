// ブラウザーの記録（トレース）を取り、長い仕事を読みやすく書き出す。全部は kiroku.json.gz に残す（chrome://tracing や ui.perfetto.dev で開ける）
//   'toplevel' の種類は入れない（1 回で 60 万件になり、記録がすぐいっぱいになる）
//   出す物：始まりからの時（ミリ秒）・長さ・プロセス/糸・名（中に入っている、いちばん長い物を 4 つ）。GPU のプロセスは 8 ミリ秒、ほかは 30 ミリ秒より長い物
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
module.exports = async (api, naka) => {
  const { log, send, sleep } = api, A = []; let owari; const matsu = new Promise(r => { owari = r; }); api.on('Tracing.dataCollected', p => { for (const e of p.value) A.push(e); }); api.on('Tracing.tracingComplete', () => owari()); api.on('Tracing.bufferUsage', () => { });
  const K = ['gpu', 'gpu.angle', 'viz', 'cc', 'skia', 'skia.gpu', 'skia.gpu.cache', 'blink', 'blink.user_timing', 'devtools.timeline', 'v8', 'disabled-by-default-v8.gc', 'disabled-by-default-gpu.service', 'disabled-by-default-skia.gpu', 'disabled-by-default-skia.gpu.cache', 'disabled-by-default-skia.shaders', 'disabled-by-default-viz.gpu_composite_time', 'disabled-by-default-cc.debug.display_items'];
  await send('Tracing.start', { traceConfig: { recordMode: 'recordAsMuchAsPossible', traceBufferSizeInKb: 400000, includedCategories: K, excludedCategories: ['*'] } }); await naka(); await send('Tracing.end'); await Promise.race([matsu, sleep(60000)]);
  await new Promise(r => { const z = zlib.createGzip(), f = fs.createWriteStream(path.join(api.outDir, 'kiroku.json.gz')); f.on('finish', r); z.pipe(f); z.write('{"traceEvents":['); for (let i = 0; i < A.length; i += 5000) z.write((i ? ',' : '') + A.slice(i, i + 5000).map(e => JSON.stringify(e)).join(',')); z.end(']}'); });      // 1 つの長い字にはしない（長すぎると組めない）
  const P = {}, T = {}; for (const e of A) if (e.ph === 'M') { if (e.name === 'process_name') P[e.pid] = e.args.name; if (e.name === 'thread_name') T[e.pid + '/' + e.tid] = e.args.name; }
  const mk = A.find(e => /user_timing/.test(e.cat) && e.name === 'hajime'), t0 = mk ? mk.ts : Math.min(...A.filter(e => e.ts > 0).map(e => e.ts)), I = {}; log('記録', A.length, '件', mk ? '' : '（はじめの印が無い）');
  for (const e of A) { if (!/^[XBE]$/.test(e.ph)) continue; const k = e.pid + '/' + e.tid; (I[k] = I[k] || []).push(e); }
  for (const k of Object.keys(I)) {
    const L = I[k].sort((a, b) => a.ts - b.ts || (b.dur || 0) - (a.dur || 0)), S = [], ne = []; for (const e of L) {      // B と E を、長さのある 1 つに組む
      if (e.ph === 'E') { const b = S.pop(); if (b) b.dur = e.ts - b.ts; continue; } const q = { ts: e.ts, dur: e.dur, name: e.name, args: e.args }; if (e.ph === 'B') S.push(q); ne.push(q); }
    const g = /GPU/i.test(P[k.split('/')[0]] || ''), lim = g ? 8000 : 30000, D = ne.filter(q => q.dur > lim && q.ts > t0 - 3e5).sort((a, b) => a.ts - b.ts || b.dur - a.dur); let saki = 0;
    for (const q of D) { if (q.ts < saki) continue; saki = q.ts + q.dur; const N = ne.filter(x => x !== q && x.ts >= q.ts && x.ts + (x.dur || 0) <= q.ts + q.dur && x.dur > q.dur * .15).sort((a, b) => b.dur - a.dur).slice(0, 11), ar = x => { const s = JSON.stringify(x.args || {}); return s.length > 4 ? s.slice(0, 170) : ''; };
      log(Math.round((q.ts - t0) / 1000) + 'ms ' + (q.dur / 1000).toFixed(0) + ' ' + (P[k.split('/')[0]] || '?') + '/' + (T[k] || '?') + ' ' + q.name + ' ' + ar(q) + ' ｜ ' + N.map(x => x.name + ' ' + (x.dur / 1000).toFixed(0) + ' ' + ar(x)).join(' ＞ ')); }
  }
};
