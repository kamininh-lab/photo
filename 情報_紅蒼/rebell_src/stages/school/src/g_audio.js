'use strict';
// ============================================================
//  g_audio.js : 音楽・環境音・効果音
//  音声ファイルは使わず、Web Audio でその場で合成する。
//  ねらいは「だれもいない校舎を歩く、少しさびしくて懐かしい感じ」。
//   ・音楽   … 時間帯ごとに作った 4 曲（やわらかいピアノの分散和音、うすい弦、笛やオルゴールの旋律）
//   ・環境音 … 風と木々のざわめき、雨、鳥（ウグイス・スズメ・トンビ・カラス）、夜の虫とフクロウ、
//               遠い寺の鐘、学校のチャイム、屋内では時計の音・プールの水音、自分の足音
//   ・効果音 … 場所の名前が出るとき、光のかけらを見つけたとき
//  曲も効果音も、このゲームのために作ったもの（既存の曲や効果音の引用はしていない。チャイムだけは昔からある鐘の旋律）。
//  光のかけらが残り少なくなって画面の色が抜けていくと、音楽だけが同じ割合で小さくなり（auMusic）、白黒になると環境音と効果音だけが残る。
// ============================================================
const AU = { ctx: null, on: true, bar: 4, next: 0, indoor: false, song: '', hold: 0, leadN: 0, prev: 0, t: {}, foot: false, bars: [], areaT: 0, mlv: 1 };   // mlv = 音楽だけの音量（0〜1）
const AU_LIFT = 0.6;       // 音楽が消えたとき、外の音（風・雨・鳥など）をどれだけ前に出すか（0.6 なら 1.6 倍 ≒ +4 dB）。音楽がいなくなったあとに、風の音が残っていると分かるように
const auHz = m => 440 * Math.pow(2, (m - 69) / 12);

// ---------- 曲 ----------
// key = 主音（MIDI 番号）、bpm = 速さ、bpb = 1 小節の拍数、mb = 旋律の高さの基準（主音）、lead = 旋律の楽器（8 小節ごとに交代）
// A・B = 8 小節ぶんの和音。[根音（主音からの半音数）, 種類, 低音（省略時は根音）]
// mA・mB = 旋律。小節ごとに [拍, 長さ（拍）, 高さ（主音からの半音数）] を並べる
// 旋律の音は、原則としてその小節の和音の音。経過音は短く。夕方の 7 小節目だけ、半音下がる音（切なさの要）を使う
const AU_SONG = {
  // 朝：ゆっくり下りていく低音の上で、笛が少しずつ昇る
  morning: { key: 67, bpm: 66, bpb: 4, mb: 67, lead: ['flute', 'piano'], dec: 2.6, pv: 1, padv: 1,
    A: [[0, ''], [7, '', 11], [9, 'm7'], [4, 'm7'], [5, ''], [0, '', 4], [2, 'm7'], [7, 'sus']],
    B: [[5, ''], [7, ''], [4, 'm7'], [9, 'm'], [2, 'm7'], [7, ''], [0, ''], [0, '']],
    mA: [[[0, 1, 7], [1, 1, 12], [2, 2, 16]], [[0, 1.5, 14], [1.5, 0.5, 11], [2, 2, 7]], [[0, 1, 9], [1, 1, 12], [2, 1.5, 16], [3.5, 0.5, 14]], [[0, 3, 11]],
      [[0, 1, 9], [1, 1, 12], [2, 2, 17]], [[0, 1.5, 16], [1.5, 0.5, 14], [2, 2, 12]], [[0, 1, 14], [1, 1, 17], [2, 1, 21], [3, 1, 17]], [[0, 1.5, 19], [1.5, 2.5, 14]]],
    mB: [[[0, 1, 12], [1, 1.5, 17], [2.5, 0.5, 16], [3, 1, 14]], [[0, 2, 14], [2, 1, 11], [3, 1, 14]], [[0, 1.5, 19], [1.5, 0.5, 16], [2, 1, 14], [3, 1, 11]], [[0, 3, 12]],
      [[0, 1, 17], [1, 1, 16], [2, 1, 14], [3, 1, 12]], [[0, 1.5, 11], [1.5, 0.5, 12], [2, 2, 14]], [[0, 2, 16], [2, 2, 19]], [[0, 3, 16]]] },
  // 昼：3 拍子のゆるやかなワルツ。のどかで、少しだけさみしい昼下がり
  noon: { key: 65, bpm: 84, bpb: 3, mb: 65, lead: ['piano', 'flute'], dec: 2.4, pv: 0.95, padv: 1,
    A: [[5, 'M7'], [0, 'M7'], [5, 'M7'], [0, 'M7'], [2, 'm7'], [7, 'sus'], [0, 'M7'], [0, 'M7']],
    B: [[9, 'm7'], [4, 'm7'], [5, 'M7'], [0, ''], [2, 'm7'], [4, 'm7'], [5, 'M7'], [7, 'sus']],
    mA: [[[0, 2, 16], [2, 1, 12]], [[0, 2, 11], [2, 1, 7]], [[0, 1, 9], [1, 1, 12], [2, 1, 16]], [[0, 1, 14], [1, 2, 11]],
      [[0, 1, 9], [1, 1, 14], [2, 1, 17]], [[0, 2, 12], [2, 1, 14]], [[0, 3, 16]], []],
    mB: [[[0, 1, 12], [1, 2, 16]], [[0, 1, 14], [1, 2, 11]], [[0, 1, 9], [1, 1, 12], [2, 1, 16]], [[0, 3, 19]],
      [[0, 2, 17], [2, 1, 14]], [[0, 2, 16], [2, 1, 11]], [[0, 1, 12], [1, 1, 9], [2, 1, 12]], [[0, 3, 14]]] },
  // 夕方：いちばん切ない曲。下りてくる旋律と、7 小節目の半音下がる和音
  evening: { key: 62, bpm: 58, bpb: 4, mb: 62, lead: ['flute', 'flute', 'piano'], dec: 3.0, pv: 1, padv: 1.15,
    A: [[5, 'M7'], [7, ''], [4, 'm7'], [9, 'm'], [2, 'm7'], [7, 'sus'], [0, ''], [0, '']],
    B: [[9, 'm'], [5, ''], [0, ''], [7, ''], [9, 'm'], [5, ''], [5, 'm6'], [7, 'sus']],
    mA: [[[0, 1.5, 16], [1.5, 0.5, 14], [2, 1, 12], [3, 1, 9]], [[0, 1.5, 11], [1.5, 0.5, 12], [2, 2, 14]], [[0, 1, 14], [1, 1, 11], [2, 2, 7]], [[0, 3, 9]],
      [[0, 1, 5], [1, 1, 9], [2, 1.5, 12], [3.5, 0.5, 9]], [[0, 1, 7], [1, 1, 12], [2, 2, 14]], [[0, 1.5, 12], [1.5, 0.5, 14], [2, 2, 16]], [[0, 1.5, 14], [1.5, 2.5, 12]]],
    mB: [[[0, 1, 16], [1, 2, 21], [3, 1, 19]], [[0, 1.5, 17], [1.5, 0.5, 16], [2, 2, 12]], [[0, 1, 16], [1, 2, 19], [3, 1, 16]], [[0, 3, 14]],
      [[0, 1, 12], [1, 1, 16], [2, 2, 21]], [[0, 2, 21], [2, 1, 17], [3, 1, 21]], [[0, 2, 20], [2, 1, 17], [3, 1, 14]], [[0, 1.5, 12], [1.5, 2.5, 14]]] },
  // 夜：オルゴールがひとりで鳴っているような、短調の曲。伴奏は 1 拍に 1 音だけ
  night: { key: 60, bpm: 52, bpb: 4, mb: 72, lead: ['box'], arp: 'q', dec: 3.4, pv: 0.8, padv: 0.9,
    A: [[9, 'm'], [5, 'M7'], [0, ''], [7, ''], [9, 'm'], [5, 'M7'], [2, 'm7'], [4, 'm7']],
    B: [[5, ''], [7, ''], [4, 'm7'], [9, 'm'], [5, ''], [7, ''], [9, 'm'], [9, 'm']],
    mA: [[[0, 1, 16], [1, 1, 12], [2, 2, 9]], [[0, 1, 9], [1, 1, 12], [2, 2, 16]], [[0, 1.5, 19], [1.5, 0.5, 16], [2, 2, 12]], [[0, 1, 14], [1, 1, 11], [2, 2, 7]],
      [[0, 1, 16], [1, 1, 12], [2, 1, 9], [3, 1, 12]], [[0, 2, 16], [2, 1, 17], [3, 1, 16]], [[0, 1, 14], [1, 1, 17], [2, 2, 21]], [[0, 1, 19], [1, 3, 16]]],
    mB: [[[0, 1, 12], [1, 1, 17], [2, 2, 21]], [[0, 1, 19], [1, 1, 14], [2, 2, 11]], [[0, 1, 11], [1, 1, 14], [2, 2, 19]], [[0, 3, 16]],
      [[0, 1, 21], [1, 1, 17], [2, 2, 12]], [[0, 1, 11], [1, 1, 14], [2, 1, 19], [3, 1, 17]], [[0, 2, 16], [2, 2, 12]], [[0, 3, 9]]] },
};
// 8 小節ごとの並び。I = 伴奏だけ（余白）、A・B = 旋律つき
const AU_FORM = ['I', 'A', 'B', 'A', 'I', 'B', 'A', 'B'];
// 和音の種類ごとの、分散和音で使う音（根音からの半音数。低い方から 5 つ）と、背景の弦で使う 3 度
// 長・短の和音には 9 度の音（+14）を入れて、にじんだ響きにする。3 番目の和音（m7）は 9 度が調から外れるので入れない
const AU_CH = {
  '': { a: [7, 12, 14, 16, 19], p: 4 }, m: { a: [7, 12, 14, 15, 19], p: 3 }, M7: { a: [7, 11, 14, 16, 19], p: 4 }, m7: { a: [7, 10, 12, 15, 19], p: 3 },
  sus: { a: [7, 12, 14, 17, 19], p: 5 }, m6: { a: [7, 9, 12, 15, 19], p: 3 },
};
const auSong = () => AU_SONG[AU.song] || AU_SONG[ENVC.T ? ENVC.T.id : 'evening'] || AU_SONG.evening;

const AU_OUT = 0.5;      // 出口の大きさ。REBELL 本体の遊びの音（−19〜−21 LUFS）と同じくらいに聞こえるように、測って決めた（2026-12-25。前は 0.8 で、4 dB 大きかった）
function auBuild(c) {
  AU.ctx = c;
  const G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  AU.comp = c.createDynamicsCompressor(); AU.comp.threshold.value = -16; AU.comp.ratio.value = 4;
  { const L = c.createDynamicsCompressor(), g = c.createGain(); L.threshold.value = -4; L.knee.value = 0; L.ratio.value = 20; L.attack.value = 0.001; L.release.value = 0.12; g.gain.value = AU_OUT; AU.comp.connect(L); L.connect(g); g.connect(c.destination); }      // 大きな音がかさなっても、音が割れないように
  AU.master = G(0, AU.comp);
  AU.an = c.createAnalyser(); AU.an.fftSize = 1024; AU.master.connect(AU.an);     // 動作確認用（音が出ているかを数値で見る）
  // 残響：減衰するノイズを畳み込む（広い講堂のような長い響き）
  const len = Math.floor(c.sampleRate * 3.0), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
  AU.rev = c.createConvolver(); AU.rev.buffer = ir; AU.rev.connect(G(0.42, AU.master));
  AU.mfade = G(AU.mlv, AU.master); AU.mfade.connect(AU.rev);                      // 音楽だけの音量（auMusic が動かす。響きもいっしょに小さくなる）
  AU.mus = G(0.70, AU.mfade);                                                     // 楽器はここへつなぐ（場所の名前が出るときに少し下げるのは、こちらの音量）
  AU.sfx = G(0.7, AU.master); AU.sfx.connect(AU.rev);
  AU.ambF = c.createBiquadFilter(); AU.ambF.type = 'lowpass'; AU.ambF.frequency.value = 9000; AU.ambF.connect(AU.master);
  AU.ambF.connect(G(0.30, AU.rev));                                               // 外の音にも少し響きをつけて、遠くから届く感じにする
  AU.ambK = G(1 + AU_LIFT * (1 - AU.mlv), AU.ambF);                               // 音楽が小さくなったぶん、外の音を少しだけ前に出す（auMusic が動かす）
  AU.amb = G(1, AU.ambK);
  // 遠くから聞こえる音（チャイム）：高い音を落として、響きを多めに
  const farF = c.createBiquadFilter(); farF.type = 'lowpass'; farF.frequency.value = 2600; farF.connect(G(0.75, AU.master)); farF.connect(G(1.0, AU.rev));
  AU.far = G(1, farF);
  // 風・木の葉・雨：白色雑音をフィルターに通す
  const nb = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  AU.nb = nb;
  const noise = () => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; s.start(); return s; };
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.55;
  AU.wind = G(0.06, AU.amb); noise().connect(bp); bp.connect(AU.wind);
  const lfo = c.createOscillator(); lfo.frequency.value = 0.08; lfo.connect(G(0.03, AU.wind.gain)); lfo.start();      // 風の強弱
  const lfo2 = c.createOscillator(); lfo2.frequency.value = 0.031; lfo2.connect(G(160, bp.frequency)); lfo2.start();  // 風の音色のうねり
  const lh = c.createBiquadFilter(); lh.type = 'bandpass'; lh.frequency.value = 3800; lh.Q.value = 0.5;
  AU.leaf = G(0, AU.amb); noise().connect(lh); lh.connect(AU.leaf);                                                   // 木の葉のざわめき（風が強まるときだけ）
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7500;
  AU.rain = G(0, AU.amb); noise().connect(hp); hp.connect(lp); lp.connect(AU.rain);
}
// ユーザーの操作（クリック・キー）の中から呼ぶ。ブラウザは操作なしに音を鳴らせない
function auStart() {
  if (!AU.on) return;
  if (!AU.ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) { AU.on = false; return; }
    try { auBuild(new C()); } catch (e) { AU.ctx = null; AU.on = false; return; }
  }
  if (AU.ctx.state !== 'running') { const p = AU.ctx.resume(); if (p && p.catch) p.catch(() => {}); }      // iPhone・iPad は、ほかのアプリから戻ると 'suspended' ではなく 'interrupted' になる
  auSet();
}
// オン・オフを反映する（ゆっくり音量を変える）
function auSet() {
  const c = AU.ctx; if (!c) return;
  AU.master.gain.setTargetAtTime(AU.on ? 1.5 : 0, c.currentTime, 0.35);
}
function auLive() { return !!(AU.ctx && AU.on && AU.ctx.state === 'running'); }
// 音楽だけの音量を変える（v = 0〜1。tau = 近づく速さ[秒]、0 ならすぐ）。効果音は変えず、外の音は音楽が小さくなるほど少し前に出す。
// 画面の色が抜けていくのに合わせて f_game.js の setGray が呼ぶ（色と同じ割合・同じ速さ）。v = 0 で、聞こえるのは環境音と効果音だけになる。
// 音をまだ鳴らしはじめていないときは値だけ覚えておき、auBuild がその音量から始める
function auMusic(v, tau) {
  v = Math.max(0, Math.min(1, v)); AU.mlv = v;
  const c = AU.ctx; if (!c) return;
  const t = c.currentTime, k = Math.max(0.05, tau || 0);      // 「すぐ」のときも、ぷつっと鳴らないよう 0.05 秒かけて変える
  AU.mfade.gain.setTargetAtTime(v, t, k);
  AU.ambK.gain.setTargetAtTime(1 + AU_LIFT * (1 - v), t, k);
}

// ---------- 音色（楽器） ----------
// ハープやオルゴールのように、はじいて減衰していく音
function auPluck(m, t, vel, dec, dest, bright) {
  const c = AU.ctx, f = auHz(m), g = c.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.010); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
  const P = bright ? [[1, 1], [2, 0.5], [3, 0.22], [5.4, 0.10]] : [[1, 1], [2, 0.30], [3, 0.10], [4, 0.04]];
  for (const [k, a] of P) { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f * k; og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + dec + 0.05); }
  g.connect(dest || AU.mus);
}
// やわらかいピアノ：打った直後だけ明るく、すぐに丸い音になって消えていく
function auPiano(m, t, vel, dec, dest) {
  const c = AU.ctx, f = auHz(m), g = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = 0.4;
  lp.frequency.setValueAtTime(Math.min(6000, f * 6 + 500), t); lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.5), t + dec * 0.8);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.008); g.gain.exponentialRampToValueAtTime(vel * 0.38, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
  for (const [ty, k, a, dt] of [['sine', 1, 1, 0], ['triangle', 1, 0.32, 5], ['sine', 2, 0.36, -2], ['sine', 3, 0.14, 3], ['sine', 4.02, 0.06, 0]]) {
    const o = c.createOscillator(), og = c.createGain(); o.type = ty; o.frequency.value = f * k; o.detune.value = dt; og.gain.value = a; o.connect(og); og.connect(lp); o.start(t); o.stop(t + dec + 0.05);
  }
  lp.connect(g); g.connect(dest || AU.mus);
}
// 笛のように、やわらかく立ち上がって少しゆれる音（告知動画の音楽でも使う）
function auFlute(m, t, dur, vel) {
  const c = AU.ctx, f = auHz(m), o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain(), v = c.createOscillator(), vg = c.createGain();
  o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f * 2; g2.gain.value = 0.10;
  v.frequency.value = 4.6; vg.gain.value = f * 0.004; v.connect(vg); vg.connect(o.frequency);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.10); g.gain.setValueAtTime(vel, t + Math.max(0.12, dur - 0.10)); g.gain.linearRampToValueAtTime(0, t + dur + 0.30);
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(AU.mus);
  for (const n of [o, o2, v]) { n.start(t); n.stop(t + dur + 0.35); }
}
// 旋律の笛：息の音がまじり、のばした音は少し遅れてゆれはじめる。近い高さの音へは、すべるようにつなぐ（ひとりで吹いている感じ）
function auLead(m, t, dur, vel, prev) {
  const c = AU.ctx, f = auHz(m), o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain(), v = c.createOscillator(), vg = c.createGain();
  const f0 = prev && Math.abs(prev - m) <= 5 ? auHz(prev) : f;
  o.frequency.setValueAtTime(f0, t); o2.type = 'triangle'; o2.frequency.setValueAtTime(f0 * 2, t); g2.gain.value = 0.085;
  if (f0 !== f) { o.frequency.exponentialRampToValueAtTime(f, t + 0.07); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.07); }
  v.frequency.value = 4.8; vg.gain.setValueAtTime(0, t); vg.gain.setValueAtTime(0, t + Math.min(0.28, dur * 0.4)); vg.gain.linearRampToValueAtTime(f * 0.0048, t + Math.min(0.9, dur * 0.85) + 0.05);
  v.connect(vg); vg.connect(o.frequency);
  const hold = Math.max(0.12, dur - 0.12);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.09); g.gain.linearRampToValueAtTime(vel * 0.9, t + hold); g.gain.linearRampToValueAtTime(0, t + dur + 0.34);
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(AU.mus);
  for (const n of [o, o2, v]) { n.start(t); n.stop(t + dur + 0.4); }
  auNoise(t, dur + 0.3, 'bandpass', Math.min(7000, f * 2), 2.5, vel * 0.055, 0.06, AU.mus);                  // 息の音
}
// 和音を長くのばす、うすい背景の音（弦のように）
function auPad(notes, t, dur, vel, dest) {
  const c = AU.ctx, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + dur * 0.35); g.gain.linearRampToValueAtTime(vel * 0.8, t + dur * 0.8); g.gain.linearRampToValueAtTime(0, t + dur + 1.2);
  for (const m of notes) for (const dt of [-4, 4]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = auHz(m); o.detune.value = dt; o.connect(lp); o.start(t); o.stop(t + dur + 1.3); }
  lp.connect(g); g.connect(dest || AU.mus);
}
// 鐘・チャイムの音：倍音が少しずれて重なり、長く残る
function auBell(m, t, vel, dec, dest) {
  const c = AU.ctx, f = auHz(m), g = c.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
  for (const [k, a, d] of [[1, 1, 1], [0.5, 0.22, 1], [2, 0.42, 0.7], [3.01, 0.20, 0.45], [4.2, 0.09, 0.3]]) {
    const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f * k;
    og.gain.setValueAtTime(a, t); og.gain.exponentialRampToValueAtTime(a * 0.02, t + dec * d);          // 高い倍音ほど早く消える
    o.connect(og); og.connect(g); o.start(t); o.stop(t + dec + 0.05);
  }
  g.connect(dest || AU.sfx);
}
// 雑音をフィルターに通した短い音（風切り・足音・息など）。返り値のフィルターで音色を動かせる
function auNoise(t, d, type, f, q, v, atk, dest) {
  const c = AU.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  s.buffer = AU.nb; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(dest); s.start(t, Math.random() * 2); s.stop(t + d + 0.03);
  return fl;
}
// 高さがすべる短い音（鳥の声・水音などの材料）
function auTone(t, d, f0, f1, v, atk, dest, type) {
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain();
  if (type) o.type = type;
  o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + 0.03);
}
// 外の音の出口：音量と、左右どちらから聞こえるか（毎回かわる）
function auOut(v, wide) {
  const c = AU.ctx, out = c.createGain(); out.gain.value = v;
  if (c.createStereoPanner) { const pan = c.createStereoPanner(); pan.pan.value = (Math.random() * 2 - 1) * (wide === undefined ? 0.8 : wide); out.connect(pan); pan.connect(AU.amb); } else out.connect(AU.amb);
  return out;
}

// ---------- 環境音（生きものと、遠くの音） ----------
// 小鳥のさえずり（短く上がる・下がる音をいくつか）
function auBird(t) {
  const c = AU.ctx, n = 2 + Math.floor(Math.random() * 4), f0 = 2400 + Math.random() * 1800, out = auOut(0.5 + Math.random() * 0.5);
  for (let i = 0; i < n; i++) {
    const o = c.createOscillator(), g = c.createGain(), s = t + i * (0.11 + Math.random() * 0.05), up = Math.random() < 0.6;
    o.frequency.setValueAtTime(f0 * (up ? 1 : 1.25), s); o.frequency.exponentialRampToValueAtTime(f0 * (up ? 1.3 : 0.95), s + 0.07);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.06, s + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.085);
    o.connect(g); g.connect(out); o.start(s); o.stop(s + 0.1);
  }
}
// 夜の虫の声（高く短い音を 3 つ）
function auBug(t) {
  const c = AU.ctx, f = 4100 + Math.random() * 500;
  for (let i = 0; i < 3; i++) {
    const o = c.createOscillator(), g = c.createGain(), s = t + i * 0.055;
    o.frequency.value = f; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.012, s + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.04);
    o.connect(g); g.connect(AU.amb); o.start(s); o.stop(s + 0.05);
  }
}
// ウグイス：長くのびる「ホー」のあと、「ホ・ケ・キョ」
function auUguisu(t) {
  const c = AU.ctx, out = auOut(0.9), k = 0.94 + Math.random() * 0.12, o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(1480 * k, t); o.frequency.linearRampToValueAtTime(1640 * k, t + 1.0);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.02, t + 0.3); g.gain.exponentialRampToValueAtTime(0.06, t + 0.95); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.06);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 1.1);
  auTone(t + 1.13, 0.085, 2350 * k, 2900 * k, 0.058, 0.012, out);
  auTone(t + 1.25, 0.10, 3500 * k, 3950 * k, 0.06, 0.012, out);
  auTone(t + 1.38, 0.24, 3300 * k, 2050 * k, 0.058, 0.015, out);
}
// トンビ：高くのびたあと、ふるえながら下がっていく「ピーヒョロロロ」
function auKite(t) {
  const c = AU.ctx, out = auOut(0.8), o = c.createOscillator(), g = c.createGain(), lf = c.createOscillator(), lg = c.createGain();
  o.frequency.setValueAtTime(3300, t); o.frequency.linearRampToValueAtTime(3550, t + 0.45); o.frequency.exponentialRampToValueAtTime(2450, t + 1.7);
  lf.frequency.value = 11; lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + 0.5); lg.gain.linearRampToValueAtTime(140, t + 0.8); lf.connect(lg); lg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.042, t + 0.12); g.gain.setValueAtTime(0.042, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.75);
  o.connect(g); g.connect(out);
  for (const n of [o, lf]) { n.start(t); n.stop(t + 1.8); }
}
// カラス：がらがらした声で 2〜3 回。夕方、遠くで鳴く
function auCrow(t) {
  const c = AU.ctx, out = auOut(0.75), n = 2 + Math.floor(Math.random() * 2), k = 0.9 + Math.random() * 0.2;
  for (let i = 0; i < n; i++) {
    const s = t + i * (0.52 + Math.random() * 0.08), o = c.createOscillator(), am = c.createOscillator(), ag = c.createGain(), mix = c.createGain(), g = c.createGain();
    const f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g2 = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(610 * k, s); o.frequency.exponentialRampToValueAtTime(455 * k, s + 0.3);
    am.frequency.value = 62 + Math.random() * 14; ag.gain.value = 0.5; mix.gain.value = 0.5; am.connect(ag); ag.connect(mix.gain);      // 声のざらつき
    f1.type = 'bandpass'; f1.frequency.value = 1150 * k; f1.Q.value = 2.2; f2.type = 'bandpass'; f2.frequency.value = 2050 * k; f2.Q.value = 3; g2.gain.value = 0.5;
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.12, s + 0.03); g.gain.setValueAtTime(0.12, s + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.34);
    o.connect(mix); mix.connect(f1); mix.connect(f2); f1.connect(g); f2.connect(g2); g2.connect(g); g.connect(out);
    for (const x of [o, am]) { x.start(s); x.stop(s + 0.37); }
  }
}
// フクロウ：低くやわらかい「ホッ、ホッホー」
function auOwl(t) {
  const out = auOut(0.9), k = 0.95 + Math.random() * 0.1;
  for (const [dt, d] of [[0, 0.30], [0.66, 0.20], [0.92, 0.46]]) {
    auTone(t + dt, d, 352 * k, 318 * k, 0.05, 0.06, out); auTone(t + dt, d, 704 * k, 636 * k, 0.007, 0.06, out);
  }
}
// 遠い寺の鐘：低くうなりながら、長く残る（主音に合わせた高さで鳴らす）
function auTemple(t, m) {
  const c = AU.ctx, out = auOut(1, 0.3), f = auHz(m);
  for (const [k, a, d] of [[1, 1, 9], [1.0045, 0.7, 9], [2.39, 0.42, 5], [2.41, 0.25, 4.5], [3.7, 0.16, 2.4], [5.2, 0.07, 1.3]]) {
    const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.036 * a, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.05);
  }
  auNoise(t, 0.09, 'lowpass', 420, 0.5, 0.02, 0.005, out);
}
// 学校のチャイム（キーンコーンカーンコーン）：昔からある鐘の旋律を、いまの曲の調で、遠くから
function auSchoolChime(t, K, v) {         // v = 強さ（省略時は、遠くでかすかに聞こえるくらい）
  let s = t;
  for (const ph of [[0, 4, 2, -5], [0, 2, 4, 0], [4, 0, 2, -5], [-5, 2, 4, 0]]) ph.forEach((x, i) => { auBell(K + x, s, v || 0.05, i === 3 ? 3.4 : 2.3, AU.far); s += i === 3 ? 1.55 : 0.68; });
  return s - t;
}
// 風が強まる：風の音がふくらみ、木の葉がざわめく
function auGust(t) {
  const k = 0.7 + Math.random() * 0.6;
  AU.wind.gain.setTargetAtTime(0.06 + 0.07 * k, t, 1.1); AU.wind.gain.setTargetAtTime(0.06, t + 3.0, 1.8);
  AU.leaf.gain.setTargetAtTime(0.022 * k, t + 0.4, 0.9); AU.leaf.gain.setTargetAtTime(0, t + 2.8, 1.5);
}
// 屋内：壁の時計の音（こち、こち）
function auTock(t, k) {
  auTone(t, 0.035, k ? 2150 : 1780, k ? 2150 : 1780, 0.011, 0.003, AU.sfx);
  auNoise(t, 0.02, 'bandpass', 3200, 2, 0.006, 0.002, AU.sfx);
}
// プール：しずくが落ちる音と、水面のゆれる音
function auDrip(t) {
  const f = 620 + Math.random() * 500;
  auTone(t, 0.14, f, f * 1.9, 0.03, 0.006, AU.sfx);
  if (Math.random() < 0.4) auTone(t + 0.09 + Math.random() * 0.05, 0.1, f * 1.3, f * 2.2, 0.014, 0.006, AU.sfx);
}
function auLap(t) {
  for (let i = 0; i < 2; i++) auNoise(t + i * (0.32 + Math.random() * 0.2), 0.55, 'bandpass', 520 + Math.random() * 260, 1.4, 0.016, 0.16, AU.sfx);
}

// ---------- 効果音 ----------
// 足音。屋内はかたい床の「こつ」が廊下に響き、屋外は土をふむ「ざっ」
function auStep(indoor, run) {
  if (!auLive()) return;
  const t = AU.ctx.currentTime + 0.01, v = (run ? 1.2 : 1) * (0.8 + Math.random() * 0.4);
  AU.foot = !AU.foot;
  if (indoor) {
    auNoise(t, 0.06, 'bandpass', (AU.foot ? 760 : 880) * (0.92 + Math.random() * 0.16), 1.4, 0.042 * v, 0.004, AU.sfx);
    auTone(t, 0.07, 150, 85, 0.04 * v, 0.004, AU.sfx);
  } else {
    auNoise(t, 0.12, 'lowpass', 1500 + Math.random() * 800, 0.5, 0.028 * v, 0.012, AU.master);
    auNoise(t + 0.01, 0.06, 'bandpass', 3000, 0.8, 0.009 * v, 0.008, AU.master);
  }
}
// 効果音は、そのとき音楽で鳴っている和音の音だけで作る（曲を止めずに重ねても濁らない。短調の和音の上では、効果音も少しさびしく響く）
// 返り値：R = 和音の根音（低い音域）、p = 3 度の音、n = 9 度の音（使えない和音では 3 度で代用）
function auChord(t) {
  const b = AU.bars.find(q => t >= q.t && t < q.e) || AU.bars[AU.bars.length - 1];
  if (b) return b;
  let R = auSong().key; while (R > 54) R -= 12;
  return { R, p: 4, n: 2 };
}
// 場所の名前が画面に出るときの音。first = はじめて訪れた場所（長い音）、そうでなければ短い合図だけ
function auArea(first) {
  if (!auLive()) return;
  const c = AU.ctx, t = c.currentTime + 0.05, { R, p, n } = auChord(t + 0.4);
  AU.areaT = t + (first ? 1.5 : 0.55);                                                        // このあとに鳴る「光を見つけた音」は、少し待たせて順に聞かせる
  AU.mus.gain.setTargetAtTime(first ? 0.36 : 0.5, t, 0.12); AU.mus.gain.setTargetAtTime(0.70, t + (first ? 3.0 : 1.5), 0.9);   // そのあいだ音楽を少し下げる
  const wf = auNoise(t, first ? 1.5 : 0.9, 'bandpass', 380, 0.7, first ? 0.032 : 0.018, first ? 0.55 : 0.32, AU.sfx);          // 風が吹きぬけるような音
  wf.frequency.setValueAtTime(380, t); wf.frequency.exponentialRampToValueAtTime(first ? 2400 : 1500, t + (first ? 0.9 : 0.5));
  if (!first) { auPluck(R + 19, t + 0.06, 0.075, 2.4, AU.sfx, 0); auPluck(R + 24 + p, t + 0.28, 0.06, 2.8, AU.sfx, 0); return; }
  AU.hold = Math.max(AU.hold, t + 3.2);                                                       // 旋律はひと息休む
  auTone(t, 0.95, 98, 60, 0.17, 0.012, AU.sfx);                                               // 低く深い響き
  auPad([R, R + 7, R + 12 + n, R + 12 + p], t + 0.1, 3.0, 0.05, AU.sfx);                      // 弦がふくらむ
  [[0, 0], [7, 0.12], [12, 0.24], [12 + n, 0.36], [19, 0.50], [24 + n, 0.70]].forEach(([x, d], i) => auPluck(R + x, t + 0.12 + d, 0.10 + i * 0.006, 3.4, AU.sfx, 0));   // 駆け上がる分散和音
  auBell(R + 31, t + 1.18, 0.05, 3.8, AU.sfx); auBell(R + 36 + n, t + 1.62, 0.022, 3.2, AU.sfx);   // 高い鈴がひとつ、こだまがひとつ
}
// 本がひらく音：重い表紙がもちあがり、紙がめくれ、ひらききったところで小さな音がともる
function auBook() {
  if (!auLive()) return;
  const t = AU.ctx.currentTime + 0.03, { R, p } = auChord(t + 0.6);
  auTone(t, 0.55, 118, 66, 0.11, 0.03, AU.sfx);                                               // 表紙の重み
  const f = auNoise(t + 0.05, 1.25, 'bandpass', 480, 0.9, 0.05, 0.4, AU.sfx);                 // 紙がめくれる
  f.frequency.setValueAtTime(480, t + 0.05); f.frequency.exponentialRampToValueAtTime(2700, t + 0.65); f.frequency.exponentialRampToValueAtTime(850, t + 1.25);
  auPad([R + 12, R + 19, R + 24 + p], t + 0.5, 2.8, 0.042, AU.sfx);
  [[12, 0.95], [19, 1.10], [24 + p, 1.27], [31, 1.50]].forEach(([x, d]) => auPluck(R + 12 + x, t + d, 0.085, 3.2, AU.sfx, 1));
}
// 光のかけらを見つけたときの音（big = すべて集めたとき・ミッション達成）。昇って、ひとつ下りて終わる
function auChime(big) {
  if (!auLive()) return;
  const t = Math.max(AU.ctx.currentTime + 0.03, AU.areaT || 0), { R, p } = auChord(t + 0.2), B = R + 24;
  if (big) AU.hold = Math.max(AU.hold, t + 3.4);
  const N = big ? [[0, 0], [7, 0.10], [12, 0.20], [12 + p, 0.30], [19, 0.42], [24, 0.56], [24 + p, 0.72], [31, 0.92], [24 + p, 1.4]] : [[7, 0], [12, 0.10], [12 + p, 0.20], [19, 0.34], [12 + p, 0.74]];
  for (const [x, d] of N) auPluck(B + x, t + d, big ? 0.13 : 0.115, 2.6, AU.sfx, 1);
  auPad([B - 12, B - 5, B + p], t, big ? 4.2 : 2.4, 0.032, AU.sfx);
}
// 「青春のひとコマ」を見つけたときの音：シャッターを切る「カシャ」と、木琴のような短い 4 音（軽く、少しおどけた感じ）。
// 音の高さは、そのとき鳴っている和音からとる（光を見つけた音と重なっても濁らない）
function auKoma() {
  if (!auLive()) return;
  const t = Math.max(AU.ctx.currentTime + 0.03, AU.areaT || 0), { R, p } = auChord(t + 0.3), B = R + 36;
  auNoise(t, 0.035, 'highpass', 3200, 0.7, 0.16, 0.002, AU.sfx); auNoise(t + 0.075, 0.06, 'bandpass', 1800, 1.2, 0.14, 0.003, AU.sfx);
  auTone(t + 0.075, 0.05, 240, 150, 0.07, 0.003, AU.sfx);
  [[0, 0.20], [p, 0.29], [7, 0.38], [12, 0.52]].forEach(([x, d], i) => auPluck(B + x, t + d, 0.19 - i * 0.015, 0.5, AU.sfx, 0));
}
// 結末の音。start = 始まり（低く深い響きと風をひとつ）、そうでなければ、遠くで学校のチャイムを 1 回。
// 結末のあいだ、音楽は鳴らない（画面が白黒になるのに合わせて auMusic が消している）。聞こえるのは、風と、これらの効果音だけ。
// AU.force は、そのあいだ生きものの声と定時のチャイムを止める目印（'dawn' = 夜明けの曲。g_sfx.js）
function auFinale() {
  if (!auLive()) return;
  const t = AU.ctx.currentTime + 0.1;
  const d = auSchoolChime(t + 0.4, 60, 0.085); AU.hold = Math.max(AU.hold, t + d + 1.5);     // ふだんより少しはっきり聞こえる強さで
}
// 結末が終わったら、時間帯の曲に戻す。曲は短い前奏から始め直す（色といっしょに、音楽が戻ってくる）
function auFinaleEnd() { AU.force = ''; AU.song = ''; }

// ---------- 音楽：1 小節ぶんを予約する ----------
function auBar(t) {
  const S = auSong(); if (S.x) return auBarX(S, t); const rain = !!ENVC.rain, beat = 60 / (S.bpm * (rain ? 0.94 : 1)), n = S.bpb, len = beat * n;
  const kind = AU_FORM[Math.floor(AU.bar / 8) % AU_FORM.length], i = AU.bar % 8, ch = (kind === 'B' ? S.B : S.A)[i], C = AU_CH[ch[1]];
  let R = S.key + ch[0]; while (R > 54) R -= 12; while (R < 43) R += 12;
  let Bn = R; if (ch[2] !== undefined) { Bn = S.key + ch[2]; while (Bn > R + 4) Bn -= 12; while (Bn < 36) Bn += 12; }
  const T = [Bn].concat(C.a.map(x => R + x));
  AU.bars.push({ t, e: t + len, R, p: C.p, n: ch[1] === 'm7' ? C.p : 2 }); if (AU.bars.length > 6) AU.bars.shift();   // 効果音が和音を調べるための記録
  // 伴奏：ピアノの分散和音（ところどころ音を抜いて、すき間をつくる）
  const q = S.arp === 'q', pat = q ? [0, 1, 2, 4] : n === 3 ? (i % 4 === 3 ? [0, 1, 3, 4, 5, 4] : [0, 1, 2, 4, 2, 1]) : i % 4 === 3 ? [0, 1, 2, 3, 4, 5, 4, 3] : [0, 1, 2, 3, 4, 3, 2, 3];
  pat.forEach((p, k) => {
    if (k > 0 && Math.random() < 0.10) return;
    auPiano(T[p], t + k * (q ? beat : beat / 2) + (k ? (Math.random() - 0.5) * 0.014 : Math.random() * 0.006), (k === 0 ? 0.125 : 0.07 + Math.random() * 0.03) * S.pv, S.dec);   // 小節の頭は動かさず、ほかの音はわずかに揺らす
  });
  auPad([R + 12, R + 12 + C.p, R + 19], t, len, 0.024 * S.padv);
  // 旋律（チャイムや効果音が鳴っているあいだは休む）
  if (kind !== 'I' && t >= AU.hold) {
    const lead = rain ? 'piano' : S.lead[AU.leadN % S.lead.length];
    for (const [b, d, off] of (kind === 'B' ? S.mB : S.mA)[i]) {
      const m = S.mb + off, tt = t + b * beat + Math.random() * 0.012;
      if (lead === 'flute') auLead(m, tt, d * beat * 0.94, 0.072, AU.prev);
      else if (lead === 'box') auPluck(m, tt, 0.085, 2.6, null, 1);
      else auPiano(m, tt, 0.13, Math.max(1.8, d * beat * 1.6));
      AU.prev = m;
    }
  } else AU.prev = 0;
  AU.bar++;
  if (AU.bar % 8 === 0 && kind !== 'I') AU.leadN++;
  return len;
}

// ---------- 環境音の出番を決める ----------
// k という名前の音が、いま鳴る番かどうか。鳴らしたら次は a〜b 秒後。最初の 1 回は first 秒後（省略時は a〜b の前半のどこか）
function auDue(k, now, a, b, first) {
  const T = AU.t;
  if (T[k] === undefined) { T[k] = now + (first === undefined ? a * 0.3 + Math.random() * (b - a) * 0.5 : first); return false; }
  if (now < T[k]) return false;
  T[k] = now + a + Math.random() * (b - a);
  return true;
}
// 0.1 秒ごとに呼ぶ。少し先までの音楽を予約し、時間帯・天気・いる場所に合わせて環境音を鳴らす
// kind = いまいる部屋の種類（'room' ふつうの部屋 → 時計の音、'pool' プール → 水音、それ以外は null）
function auTick(indoor, kind) {
  if (!auLive()) return;
  const c = AU.ctx, now = c.currentTime, E = ENVC, id0 = E.T ? E.T.id : 'evening'; AU.mood = auMood(now); const id = AU.force || AU.mood || id0;   // AU.force = 結末のあいだだけ入る目印、AU.mood = 戦い・しのび足など（g_sfx.js）
  if (AU.holdT && now > AU.holdT) { AU.holdT = 0; auMusic(1, 0.7); }
  if (id !== AU.song) auSwitch(id, now);                                                       // 場面や時間帯が変わったら、曲を取りかえる
  const K = auSong().key;
  if (AU.next < now) AU.next = now + 0.15;                                                     // 止まっていた間の分は飛ばす
  // 音楽が消えているあいだ（白黒の世界と結末）は、先の小節を予約しない。聞こえないまま曲を進めておくと、音楽が戻る瞬間に、その曲の途中の 1 小節が鳴ってしまう
  if (AU.mlv > 0) while (AU.next < now + 0.6) AU.next += auBar(AU.next);
  if (indoor !== AU.indoor) {                                                                  // 屋内では外の音が遠く、こもって聞こえる
    AU.indoor = indoor;
    AU.amb.gain.setTargetAtTime(indoor ? 0.32 : 1, now, 0.5); AU.ambF.frequency.setTargetAtTime(indoor ? 1500 : 9000, now, 0.5);
  }
  AU.rain.gain.setTargetAtTime(E.rain ? 0.11 : 0, now, 0.8);
  const t = now + 0.05;
  if (auDue('gust', now, 14, 30)) auGust(t);
  if (!E.rain && !AU.force && !(AU.mood && AU.mood !== 'sneak')) {                                                                  // 結末のあいだは、生きものの声を止めて、風だけにする
    if (id0 === 'morning') {
      if (auDue('uguisu', now, 16, 34, 6)) auUguisu(t);
      if (auDue('bird', now, 3, 9)) auBird(t);
    } else if (id0 === 'noon') {
      if (auDue('bird', now, 5, 12)) auBird(t);
      if (auDue('kite', now, 28, 55, 12)) auKite(t);
    } else if (id0 === 'evening') {
      if (auDue('crow', now, 18, 40, 7)) auCrow(t);
      if (auDue('bird', now, 12, 25)) auBird(t);
      if (auDue('temple', now, 70, 110, 16) && now > (AU.t.busy || 0)) { auTemple(t, K - 12); AU.t.busy = now + 9; }
    } else {
      if (auDue('bug', now, 0.6, 1.3)) auBug(t);
      if (auDue('owl', now, 26, 60, 9)) auOwl(t);
    }
  }
  // 学校のチャイム：朝・昼・夕方に、ときどき遠くで鳴る（そのあいだ旋律は休む）
  if (id0 !== 'night' && !AU.force && !AU.mood && (ST.mode === 'walk' || (LAMPS[2] && LAMPS[2].lit)) && auDue('chime', now, 210, 320, id0 === 'evening' ? 48 : 22) && now > (AU.t.busy || 0)) {
    const d = auSchoolChime(t + 0.5, K); AU.hold = Math.max(AU.hold, t + d + 1.5); AU.t.busy = now + d + 4;
  }
  // 屋内の音。時計は 1 秒ごとに正確に刻むよう、少し先まで予約しておく
  if (indoor && kind === 'room') {
    if (!(AU.tockT > now - 1.5)) AU.tockT = now + 0.4;
    while (AU.tockT < now + 0.6) { AU.tk = !AU.tk; auTock(Math.max(AU.tockT, now + 0.01), AU.tk); AU.tockT += 1; }
  } else AU.tockT = 0;
  if (indoor && kind === 'pool') { if (auDue('drip', now, 1.4, 4.2, 0.8)) auDrip(t); if (auDue('lap', now, 3, 7, 1.5)) auLap(t); }
}
