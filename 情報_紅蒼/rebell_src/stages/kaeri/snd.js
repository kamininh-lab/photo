// 音の係。曲と効果音の波は、志布志の moon_synth.js・moon_audio.js が、うら側（Worker）で作る。ここは「何が起きたら、何を、どこから鳴らすか」だけ
(function (G) {
  'use strict';
  var T = G.KAERI = G.KAERI || {}, M = G.MOON, PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  function pent(n) { return Math.pow(2, (PENT[Math.max(0, Math.min(10, n | 0))] - 5) / 12); }
  // 名前: [効果音, 大きさ, 高さ, 高さのゆれ, 遠くまで届く広さ]
  var NARU = { boost: ['boost', .74, 1, .04], roll: ['roll', .66, 1, .06], maku: ['guard', .62, 1.35, .04], kosuru: ['hitrock', .5, .8, .2], hurt: ['hurt', 1, .95, .1], dead: ['dead', 1, 1, 0], refl: ['refl', .95, 1, .12], warning: ['warning', .62, 1.15, 0], missile: ['missile', .6, 1, .2, 300], shot: ['eshot', .6, 1.1, .2, 320], beamtele: ['beamtele', .72, 1, .05, 900], bigbeam: ['bigbeam', .95, 1, .08, 900], boom1: ['boom1', .7, 1, .25, 320], boom2: ['boom2', .85, .95, .2, 420], boom3: ['boom3', 1, .85, .1, 900], burn: ['burn', .85, 1, 0], pass: ['pass', .5, 1, .2, 200], frag: ['frag', .9, 1, 0], nuu: ['frag', .6, .7, 0] };
  T.newSound = function () {
    var A = M.newAudio({ mu: .8, se: .82 }), N = { A: A }, v = 1, mu = null, st = { P: {}, mode: 'rail', v: 160, base: 160, id: '', flow: 0, over: false };
    N.start = function () { A.unlock(); }; N.music = function (n) { mu = n; A.music(n); }; N.play = function (n, a, p, r) { A.sfx(n, a, p, r); };
    N.ev = function (k, pan, d, s) {
      var q = NARU[k]; if (k === 'graze') { var c = T.last ? T.last[9] : 1; A.sfx('graze', .44 + .03 * Math.min(8, c) + .1 * (s || 0), pan * .5, pent(Math.min(10, c - 1)) * 1.06); A.sfx('pass', .28, pan * .7, 1.25); return; } if (!q) return;
      var f = Math.max(0, d - 26), g = 1 / (1 + Math.pow(f / (q[4] || 400), 1.5)); A.sfx(q[0], q[1] * g * Math.min(1.1, .5 + .5 * s), pan * .75, q[2] * (1 + (Math.random() - .5) * q[3]));
    };
    N.vol = function (x) { v = x; A.vol('mu', .8 * Math.sqrt(x)); A.vol('se', .82 * Math.sqrt(x)); }; N.mute = function (b) { A.mute(b); }; N.shizuka = function (b) { A.duck(b); }; N.pause = function (b) { A.hidden(b); };
    Object.defineProperty(N, 'muted', { get: function () { return A.muted(); } });
    // エンジンと風。月のふちでは、推進器が止まるので、どちらも消える
    N.tick = function (dt, h, on) { if (!h) return; var n = h[1], off = n === 3 && (h[7] * 2750 < 2380); st.id = n === 5 || n === 4 ? 'bay' : ''; st.v = n === 3 ? 60 : h[6]; st.base = n === 5 ? 285 : 170; st.flow = h[4]; st.over = off; A.frame(st, dt, on ? 'play' : 'pause'); };
    N.now = function () { return mu; }; return N;
  };
})(window);
