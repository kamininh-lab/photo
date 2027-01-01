// 「島灯りの空」を、GPU のあるブラウザー（窓を出さない Edge）で動かし、速さ・つかえ・見え方を見る。外へは つながない。音は出さない
//   AKARI_URL=file:///…/page.html  W H（画面の大きさ） BYOU（一つの所を測る秒） SC（測る所の名を , で。無ければ全部）  node cdp_run.js akari_hayasa.js 出す所 [port]
//   SC=jun … 速さは測らず、1 こまの描く順と塗りの中身だけを見る（jun.js）。灯りは「Tomo(kasa) 1/1」が「Kumo 1/771」より先なら、いまの元で書き出せている
//   SC=karui … 電話・iPad・学校の端末のための、軽い姿（#karui）で動かして、置き場の大きさ・速さ・絵を見る
//   SC=omoi … 物語の始まりの 10 秒で、絵が引っかかる元（重い GL の呼び出し）だけを書き出す（omoi.js）
//   SC=kiroku … 物語の始まりの 7 秒を、ブラウザーの記録（トレース）に取り、長い仕事を、プロセスと糸ごとに書き出す（kiroku.js）。omoi で、止まる呼び出しが毎回ちがう時に。SC=kiroku,ochi なら、話をとばして、とび出す所から。SC=kiroku,dai なら、題の画面が出た時から
//   SC=tobasu … 話をとばして飛ぶ時のつかえを、題の画面で待つ秒を変えて見る（TOBASU=0,4,8,0,4,8。そのたびに、ページを開きなおす）
//   数字は [毎秒のこま（まんなか）, おそい 5%, おそい 1%, いちばん長い 1 こま(ミリ秒), 34 ミリ秒をこえたこま, こま数, 絵の細かさ]
'use strict';
const fs = require('fs'), path = require('path');
module.exports = async api => {
  const { log, sleep, send } = api, T0 = Date.now(), W = +(process.env.W || 1920), H = +(process.env.H || 1080), S = +(process.env.BYOU || 4), only = (process.env.SC || '').split(',').filter(Boolean), aru = n => !only.length || only.indexOf(n) >= 0;
  const ev = (f, a) => api.ev('(' + f.toString() + ')(' + JSON.stringify(a === undefined ? null : a) + ')'), byou = () => ((Date.now() - T0) / 1000).toFixed(0) + '秒';
  const jpg = async n => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: +(process.env.Q || 84) }); fs.writeFileSync(path.join(api.outDir, n + '.jpg'), Buffer.from(r.data, 'base64')); ESU.push([n, r.data]); }, ESU = [];
  // おわりに、撮った絵ごとに、横 4・縦 3 に分けた平均の色を書き出す（にせの Unity で描いた同じ場面と、数で見くらべる）。測っている間には計算しない
  const heikin = async () => { for (const [n, d] of ESU) log('平均 ' + n + ' ' + await ev(async d => { const m = new Image(); m.src = 'data:image/jpeg;base64,' + d; await m.decode(); const c = document.createElement('canvas'); c.width = 64; c.height = 36; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, 64, 36); const p = g.getImageData(0, 0, 64, 36).data, o = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { const t = [0, 0, 0]; for (let j = 0; j < 12; j++) for (let i = 0; i < 16; i++) for (let k = 0; k < 3; k++) t[k] += p[((y * 12 + j) * 64 + x * 16 + i) * 4 + k]; o.push(t.map(v => Math.round(v / 192)).join(',')); } return o.join(' '); }, d)); };
  const kara = () => ev(() => { const K = window.__k = window.__k || { a: [], p: 0 }; K.a = []; K.t0 = performance.now(); if (!K.on) { K.on = 1; (function f(t) { requestAnimationFrame(f); if (K.p) K.a.push([t - K.p, t]); K.p = t; })(performance.now()); } return 1; });
  const yomu = async (n, nagai) => { const r = await ev(() => { const K = __k, d = K.a.map(q => q[0]).sort((a, b) => a - b), q = x => d.length ? d[Math.min(d.length - 1, Math.floor(d.length * x))] : 0, f = x => x ? Math.round(1000 / x) : 0, l = window.AKARI.last || []; return { s: [f(q(.5)), f(q(.95)), f(q(.99)), Math.round(q(1)), d.filter(v => v > 34).length, d.length, +(l[22] || 0).toFixed(2)], L: K.a.filter(v => v[0] > 34).map(v => Math.round(v[0]) + '@' + ((v[1] - K.t0) / 1000).toFixed(1)).slice(0, 14), ph: l[0], y: Math.round(l[1]), hi: +(l[13] || 0).toFixed(1), to: Math.round(l[4]) }; }); log(n, JSON.stringify(r.s), nagai && r.L.length ? '長いこま ' + r.L.join(' ') : '', '段 ' + r.ph, '高さ ' + r.y, '日 ' + r.hi, '灯 ' + r.to); };
  const haka = async (n, s, nagai) => { await kara(); await sleep((s || S) * 1000); await yomu(n, nagai); await jpg(n); }, tell = o => ev(o => { AKARI.tell(o); return 1; }, o);
  // 画面の四角の中の色：明るい 5% の平均、白くつぶれた点の数、いちばん明るい点。hako = [名, x0, y0, x1, y1]（画面の幅 1920 で）
  const iro = async hako => { const r = await send('Page.captureScreenshot', { format: 'png' }); log('色', JSON.stringify(await ev(async q => { const m = new Image(); m.src = 'data:image/png;base64,' + q.d; await m.decode(); const c = document.createElement('canvas'), k = m.width / 1920; c.width = m.width; c.height = m.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m, 0, 0); const o = {}; for (const [n, x0, y0, x1, y1] of q.h) { const w = Math.round((x1 - x0) * k), d = g.getImageData(Math.round(x0 * k), Math.round(y0 * k), w, Math.round((y1 - y0) * k)).data, a = []; let w0 = 0; for (let i = 0; i < d.length; i += 4) { a.push([d[i] + d[i + 1] + d[i + 2], i]); if (Math.min(d[i], d[i + 1], d[i + 2]) >= 240) w0++; } a.sort((p, q) => q[0] - p[0]); const t = a.slice(0, Math.max(1, Math.round(a.length / 20))), e = j => Math.round(t.reduce((s, v) => s + d[v[1] + j], 0) / t.length), b = a[0][1]; o[n] = { akarui: [e(0), e(1), e(2)], shiro: w0, kazu: a.length, ichiban: [Math.round(x0 + b / 4 % w / k), Math.round(y0 + Math.floor(b / 4 / w) / k), d[b], d[b + 1], d[b + 2]] }; } return o; }, { d: r.data, h: hako }))); };
  const kiga = () => { const e = api.events().filter(q => !/AudioContext was not allowed|GPU stall due to ReadPixels/.test(q)); log(e.length ? '気がかり ' + e.length + ' ' + JSON.stringify(e.slice(0, 6)) : '誤り・注意 0'); };
  const made = async (x, s) => { for (let i = 0; i < s * 4; i++) { if (await api.ev(x)) return true; await sleep(250); } log('来なかった', x); return false; };

  const J = only.indexOf('jun') >= 0; if (J) await send('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync(path.join(__dirname, 'jun.js'), 'utf8') });
  const G = only.indexOf('omoi') >= 0; if (G) await send('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync(path.join(__dirname, 'omoi.js'), 'utf8') });
  const R = only.indexOf('karui') >= 0; await send('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync(path.join(__dirname, 'omosa.js'), 'utf8') });
  if (R) await send('Page.addScriptToEvaluateOnNewDocument', { source: "(()=>{let q;Object.defineProperty(window.AKARI={},'pack',{get(){return q},set(f){q=n=>n==='karui'?new Uint8Array(1):f(n)}})})()" });      // 前の版のページでも、軽い姿にする
  await api.size(W, H); const t = Date.now(); await api.nav(process.env.AKARI_URL + (R ? '#mute-karui' : '#mute')); await made('!!(window.AKARI&&AKARI.ready)', +(process.env.MATSU || 90)); log('題まで', ((Date.now() - t) / 1000).toFixed(1), '秒', await ev(() => { const g = document.querySelector('#view').getContext('webgl2'), x = g && g.getExtension('WEBGL_debug_renderer_info'); return (x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?') + ' / 画 ' + document.querySelector('#view').width + '×' + document.querySelector('#view').height; })); log('読みこみ', JSON.stringify(await api.ev('AKARI.toki||0'))); log('置き場（題。MB と、ふえた時・前・後）', JSON.stringify(await api.ev('__omosa.ima()')), '軽くする機械', JSON.stringify(await api.ev('!!AKARI.karui'))); const KI = only.indexOf('kiroku') >= 0; if (KI && aru('dai')) { await require('./kiroku.js')(api, async () => { await ev(() => { performance.mark('hajime'); return 1; }); await sleep(+(process.env.MACHI || 7) * 1000); }); kiga(); log('おわり', byou()); return; } await sleep(1500);
  if (R) {
    await jpg('r0_dai'); await ev(() => { AKARI.ui.hajime(false); return 1; }); await sleep(2500);
    for (const [n, p, tt, hi, aka] of [['r1_naze', [39240, 330, 44300, 25], 300, 5.5, 1], ['r2_mori', [24500, 620, 27500, 10], 90, 11, 0], ['r3_kuko', [59750, 190, 49950, 30], 560, -4, 1]]) { await tell({ k: 'cheat', p, t: tt, hi, aka }); await sleep(2500); await haka(n); } log('置き場（飛んだ後）', JSON.stringify(await api.ev('__omosa.ima()'))); await heikin(); kiga(); log('おわり', byou()); return;
  }
  if (J) {
    await ev(() => { AKARI.ui.hajime(false); return 1; }); await sleep(2500); await tell({ k: 'cheat', p: [59750, 190, 49950, 30], t: 560, hi: -4, aka: 1 }); await sleep(+(process.env.MACHI || 3) * 1000);
    const o = await api.ev('__jun.toru()'); log('描く順（重ねる物だけ。名・重ね方・奥行きを書くか・回数・点の数）', JSON.stringify(o.filter(v => / [1-9]\d*\/\d+ /.test(v)))); log('塗りの種類', JSON.stringify(await api.ev('__jun.shurui()'))); await jpg('jun'); kiga(); log('おわり', byou()); return;
  }
  if (G) {
    await ev(() => { __omoi.hajime(); AKARI.ui.hajime(true); return 1; }); await sleep(10000); const o = await ev(() => __omoi.toru()); log('長いこま（時・長さ・台本の時間・重い呼び出し）', JSON.stringify(o.F)); log('重い呼び出し（名・時・ミリ秒・中身）', JSON.stringify(o.L)); log('長い仕事', JSON.stringify(o.T)); log('めったに無い仕事（時:名）', JSON.stringify(o.K)); kiga(); log('おわり', byou()); return;
  }
  if (only.indexOf('tobasu') >= 0) {
    for (const s of (process.env.TOBASU || '0,4,8,0,4,8').split(',').map(Number)) {
      await api.nav('about:blank'); await api.nav(process.env.AKARI_URL + '#mute'); await made('!!(window.AKARI&&AKARI.ready)', +(process.env.MATSU || 90)); await sleep(300 + s * 1000);
      await kara(); await ev(() => { AKARI.ui.hajime(false); return 1; }); await sleep(4000); await yomu('題で ' + s + ' 秒待ってから、とばす', true);
    }
    kiga(); log('おわり', byou()); return;
  }
  if (KI) { await sleep(1500); await require('./kiroku.js')(api, async () => { await ev(m => { performance.mark('hajime'); AKARI.ui.hajime(m); return 1; }, only.indexOf('ochi') < 0); await sleep(+(process.env.MACHI || 7) * 1000); }); kiga(); log('おわり', byou()); return; }
  if (aru('dai')) await haka('a0_dai', 3, true);
  if (aru('hanashi')) { await kara(); await ev(() => { AKARI.ui.hajime(true); return 1; }); await sleep(4500); await yomu('a1_kikyu（はじめて気球が出るまで）', true); await jpg('a1_kikyu'); await kara(); for (let i = 0; i < 26; i++) { await ev(() => { if (AKARI.ui.mode === 'hanasu') AKARI.ui.tsugi(); return 1; }); await sleep(300); if (i === 7 || i === 13 || i === 20) await jpg('a2_hanashi' + i); } await yomu('a2_hanashi', true); }
  if (aru('tobu')) { await kara(); await ev(() => { const M = AKARI.ui.mode; if (M === 'hanasu') document.querySelector('#tugi button').click(); else if (M !== 'play') AKARI.ui.hajime(false); return 1; }); await sleep(5000); await jpg('a3_ochiru'); await yomu('a3_ochiru（とび出して 5 秒）', true); await kara(); await made('AKARI.last&&AKARI.last[0]>=4', 40); await sleep(4000); await yomu('a4_hiraku（落ちて、ひらいて、飛び始めるまで）', true); await jpg('a4_hiraku'); }
  const SPOT = [['b1_kaikyo', [20900, 320, 17000, 20], 40, 12, 0], ['b2_mori', [24500, 620, 27500, 10], 90, 11, 0], ['b3_mangrove', [30750, 240, 30300, 15], 180, 9, 0], ['b4_naze', [39240, 330, 44300, 25], 300, 5.5, 1], ['b5_umi', [52195, 160, 47600, 20], 380, 2, 1], ['b6_takai', [45000, 2300, 44000, 40], 420, .6, 1], ['b7_kure', [55200, 520, 49200, 40], 500, -2, 1], ['b8_hi', [41000, 420, 53500, 288], 320, 3.2, 0], ['b9_hi', [41000, 420, 53500, 288], 340, 2, 0]];
  if (aru('tobu')) { await tell({ k: 'cheat', p: [21789, 130, 19300, 210], t: 60, hi: 10, aka: 0 }); await sleep(1000); await jpg('b0_kozue'); await kara(); await sleep(2500); await yomu('b0_kozue（木のすぐ上）'); }
  if (aru('tobu')) for (const [n, p, tt, hi, aka] of SPOT) { await tell({ k: 'cheat', p, t: tt, hi, aka }); await sleep(1800); await haka(n); }
  if (aru('oriru')) {
    await tell({ k: 'cheat', p: [59750, 190, 49950, 30], t: 560, hi: -4, aka: 1 }); await tell({ k: 'bot', v: 1 }); await kara(); await made('AKARI.last&&AKARI.last[0]>=6', 70); await yomu('c1_oriru（空港へ降りるまで）', true); await sleep(1500); await jpg('c1_oriru'); await made('AKARI.ui.mode==="hanasu"&&document.querySelector("#ji").classList.contains("on")', 20); await kara();
    for (let i = 0; i < 24 && await api.ev('AKARI.ui.mode==="hanasu"'); i++) { await sleep(450); if (i % 5 === 1) await jpg('c2_hanashi' + i); await ev(() => { if (AKARI.ui.mode === 'hanasu') AKARI.ui.tsugi(); return 1; }); } await yomu('c2_hanashi', true); await made('AKARI.ui.mode==="miokuri"', 20);
    await kara(); for (const n of ['c3_miokuri1', 'c3_miokuri2', 'c3_miokuri3']) { await sleep(6800); await jpg(n); if (n === 'c3_miokuri3') await iro([['akaogi', 1180, 620, 1290, 680], ['tooi', 1230, 490, 1370, 540], ['kumo', 850, 446, 905, 462], ['zenbu', 0, 0, 1920, 1080]]); } await yomu('c3_miokuri', true); await kara(); await made('AKARI.ui.mode==="kekka"', 20); await sleep(6000); await yomu('c4_seiseki', true); await jpg('c4_seiseki');
  }
  log('置き場（おわり）', JSON.stringify(await api.ev('__omosa.ima().MB')));
  await heikin();
  kiga(); log('おわり', byou());
};
