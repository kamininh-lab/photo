// 第6章 第2話「空」：足りない音を、up_sound.js の効果音の表に足す
//   up_sound.js が、最後に UP.SOUND_MORE を呼ぶ。Q = その中の道具（ns 雑音・tn 音・be 鈴・ch 和音・smp 楽器）。どれも、その場で作る音
(function (G) {
  'use strict';
  var UP = G.UP;
  UP.SOUND_MORE = function (Q) {
    var ns = Q.ns, tn = Q.tn, be = Q.be, ch = Q.ch, smp = Q.smp, E = Q.R, i;
    // ---- 糸と刃 ----
    // 糸が張る：びいん、と低くうなる
    E.taut = function () { tn(0, .004, .55, .20, 'sawtooth', 118, 104); tn(0, .004, .42, .12, 'triangle', 236, 212); tn(.02, .01, .30, .05, 'sine', 940, 700); ns(0, .004, .16, .14, 'bandpass', 1500, 600, 1.6); };
    // 二人の一太刀と、糸の切れる音
    E.slash = function () { ns(0, .02, .22, .34, 'bandpass', 900, 5200, .9); ns(.09, .02, .24, .30, 'bandpass', 1400, 7000, .9); tn(.02, .01, .26, .05, 'sine', 2600, 4200); };
    E.snap = function () { ns(0, .001, .05, .50, 'highpass', 2600, 5200, .8); tn(0, .001, .16, .30, 'square', 620, 70); tn(0, .002, .30, .24, 'triangle', 300, 40); };
    // 蒼の とぶ刃・糸の筋が切れていく（n = 何度めか）・切れた糸の数だけ、色がもどる（n = 1〜3）
    E.blade = function () { ns(0, .01, .36, .26, 'bandpass', 2000, 7600, 1.2); tn(0, .008, .32, .07, 'sine', 1400, 3100); be(.05, 2349, .5, .05); };
    E.fray = function (w, n) { n = n || 1; for (i = 0; i < 2 + n * 2; i++) ns(i * .035 + Math.random() * .02, .001, .03, .34, 'highpass', 3200 + 500 * i, 5200, 1); tn(0, .003, .5, .20, 'triangle', 165 * (1 + .18 * n), 150 * (1 + .18 * n)); smp(.02, 'koto', 57 + n * 2, .7); };
    E.back = function (w, n) { n = n || 1; ns(0, .25, 1.0 + .5 * n, .20 + .05 * n, 'bandpass', 300, 2200 + 700 * n, .7); smp(0, 'taiko', 58 + n * 2, .5 + .16 * n); ch(.04, [587, 740, 880, 1175, 1480, 1760, 2349].slice(0, 4 + n), .065, 1.5, .085); };
    // 番の兵：糸を投げる合図（拍子木）・投げる・糸車・糸がのびる（n = 何本め）
    E.warn = function () { for (i = 0; i < 2; i++) { tn(i * .15, .001, .09, .30, 'sine', 1240 + i * 90, 1190 + i * 90); tn(i * .15, .001, .05, .14, 'triangle', 2480, 2400); ns(i * .15, .001, .03, .20, 'bandpass', 2300, 1600, 2); } };
    E['throw'] = function () { ns(0, .04, .36, .28, 'bandpass', 700, 3400, 1.2); tn(0, .03, .32, .07, 'sawtooth', 170, 430); };
    E.wheel = function () { for (i = 0; i < 9; i++) { ns(i * .17, .004, .07, .17, 'bandpass', 700 + 70 * (i % 2), 460, 2.4); tn(i * .17, .005, .06, .09, 'triangle', 168 + 14 * (i % 2), 138); } tn(0, .3, 1.5, .06, 'sawtooth', 73, 82); };
    E.thread = function (w, n) { n = n || 0; smp(0, 'koto', [62, 66, 69][n], .9); ns(0, .05, .8, .15, 'bandpass', 900, 5200, 1.6); tn(0, .03, .9, .05, 'sine', [587, 740, 880][n], [1175, 1480, 1760][n]); };
    // ---- 風と布 ----
    // 布が風をはらむ
    E.cloth = function () { ns(0, .012, .20, .50, 'lowpass', 1500, 240, .7); tn(0, .004, .18, .34, 'sine', 118, 46); ns(.16, .01, .14, .24, 'bandpass', 900, 380, .8); ns(.30, .01, .12, .16, 'bandpass', 760, 340, .8); };
    E.flap = function () { ns(0, .010, .09, .17, 'bandpass', 620, 300, .8); };
    // 昇る風に入った・出た・桜島から強い風が来る・その風に、うまく乗った
    E.lift = function () { ns(0, .22, .8, .22, 'bandpass', 380, 1900, .8); ch(.04, [587, 740, 880], .08, .7, .05); };
    E.leave = function () { ns(0, .06, .55, .14, 'bandpass', 1500, 420, .8); };
    E.gust = function () { ns(0, .7, 1.5, .26, 'bandpass', 260, 1500, .8); ns(.2, .6, 1.2, .14, 'lowpass', 700, 240, .6); };
    E.waveok = function () { ns(0, .04, .8, .34, 'bandpass', 500, 3800, .8); tn(0, .02, .42, .12, 'sine', 196, 392); ch(.03, [587, 740, 880, 1175], .05, .7, .07); };
    // すべての風が、いっせいに もどる
    E.kaze = function () { ns(0, .5, 2.6, .46, 'bandpass', 260, 2400, .6); ns(.15, .7, 2.4, .32, 'lowpass', 900, 300, .6); ns(.1, .4, 1.7, .15, 'bandpass', 1800, 5200, .8); smp(.06, 'taiko', 57, 1.0); ch(.26, [587, 880, 1175, 1480, 1760], .09, 1.4, .07); };
    // 風が止まる・色が引いていく・時間が ゆっくりになる・足もとが なくなる・雲をぬける
    E.still = function () { ns(0, .002, .30, .30, 'lowpass', 2600, 60); tn(0, .003, 1.8, .18, 'sine', 98, 49); be(.35, 1760, 2.4, .035); };
    E.grey = function () { tn(0, .7, 2.2, .12, 'sine', 440, 110); tn(0, .7, 2.2, .08, 'sine', 659, 165); ns(0, .9, 1.9, .26, 'lowpass', 2600, 90); };
    E.slowmo = function () { tn(0, .02, 1.3, .20, 'sine', 300, 66); ns(0, .02, .9, .18, 'lowpass', 3000, 120); };
    E.drop = function () { tn(0, .006, .9, .22, 'sine', 420, 60); ns(0, .02, .6, .22, 'lowpass', 1200, 200); };
    E.mist = function () { ns(0, .10, 1.0, .44, 'lowpass', 1800, 300, .6); ns(.05, .2, .8, .20, 'bandpass', 700, 2600, .7); };
    // 鳥居を くぐる
    E.gate = function () { ns(0, .12, .36, .40, 'bandpass', 400, 2800, .8); ns(.02, .05, .30, .30, 'lowpass', 520, 160); smp(.06, 'taiko', 55, .6); };
    // ---- 二人と、よい知らせ ----
    E.link = function () { ns(0, .001, .05, .35, 'bandpass', 1400, 700, 1.2); tn(0, .003, .12, .26, 'sine', 190, 110); ch(.03, [880, 1320, 1760], .05, 1.4, .07); };
    E.grab = function () { ns(0, .003, .22, .30, 'highpass', 3000, 8000); smp(0, 'taiko', 62, .9); ch(0, [880, 1175, 1480, 1760], .03, 1.2, .10); be(.04, 2349, 1.5, .08); };
    E.power = function () { smp(0, 'taiko', 57, 1.0); ns(0, .03, 1.1, .34, 'bandpass', 420, 5200, .7); tn(0, .03, .9, .10, 'sawtooth', 147, 880); ch(.10, [587, 880, 1175, 1480, 1760], .07, 1.0, .08); };
    E.bird = function () { ch(0, [1480, 1760, 2349], .07, .7, .06); };
    E.reach = function () { ch(0, [740, 880, 1175, 1480], .07, .9, .08); };
    E.hane = function () { ch(0, [1175, 1480, 1760, 2349], .055, 1.0, .075); ns(0, .02, .35, .06, 'highpass', 5000, 8000); };
    // ---- 題・糸がすべり落ちる・兵が光になる・結び ----
    E.title = function () { smp(0, 'taiko', 57, 1.0); smp(0, 'koto', 62, .9); smp(.11, 'koto', 69, .8); smp(.22, 'koto', 74, .8); ch(.34, [1175, 1480, 1760], .09, 1.9, .05); };
    E.slip = function () { smp(0, 'koto', 74, .5); ns(0, .05, .7, .08, 'highpass', 3500, 7000); be(.12, 1760, 1.9, .03); };
    E.fade = function () { ch(0, [1760, 1480, 1175, 880, 740], .24, 2.0, .045); ns(0, .6, 2.2, .05, 'highpass', 5000, 9000); };
    E.fin = function () { smp(0, 'koto', 62, .6); smp(.02, 'pad', 50, .10); ch(.12, [587, 880, 1175, 1480], .24, 2.6, .06); };
    // トンビの声：ピー、ヒョロロロ……（第1話 g_audio.js と同じ作り方）
    E.tobi = function (w, k) {
      var cx = Q.cx(), t = Q.t() + .01, o = cx.createOscillator(), g = cx.createGain(), l = cx.createOscillator(), d = cx.createGain(), f = k || 1, v = .10 * Q.v(); o.type = 'sine'; o.frequency.setValueAtTime(3300 * f, t); o.frequency.linearRampToValueAtTime(3550 * f, t + .45); o.frequency.exponentialRampToValueAtTime(2450 * f, t + 1.7); l.frequency.value = 11; d.gain.setValueAtTime(0, t + .5); d.gain.linearRampToValueAtTime(140, t + .8); l.connect(d); d.connect(o.frequency);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .12); g.gain.setValueAtTime(v, t + .9); g.gain.exponentialRampToValueAtTime(.0001, t + 1.75); o.connect(g); g.connect(Q.out()); o.start(t); l.start(t); o.stop(t + 1.8); l.stop(t + 1.8); };
    Object.assign(Q.GN, { taut: 4, slash: 8, snap: 3, cloth: 4, flap: 4, lift: 6, leave: 6, power: -2, bird: 5, reach: 5, tobi: 4, blade: 8, fray: 0, back: -2, warn: 4, 'throw': 9, wheel: 8, thread: -3, gust: 9, waveok: 4, kaze: -1, still: 3, grey: 3, slowmo: 4, drop: 4, mist: 3, gate: -1, link: 4, grab: -3, hane: 5, title: -5, slip: 0, fade: 8, fin: 0 });
  };
})(typeof window !== 'undefined' ? window : globalThis);
