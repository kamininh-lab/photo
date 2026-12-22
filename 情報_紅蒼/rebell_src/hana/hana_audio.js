// ===== hana_audio.js =====
// 寄り道「桜島桟橋」（花札）の音。素材は使わず、その場で作る（Web Audio）。音は私が作った（琴のような はじく音・札を置く音・都節の音階のゆっくりした曲）。
//   HanaAudio.sfx(名前) / .bgm(true|false) / .mute(true|false) / .unlock()（はじめての操作で呼ぶ）。音が出せない環境では、何もしない。
var HanaAudio = (function () {
  'use strict';
  var ac = null, master = null, muted = false, bgmTimer = null, step = 0, nextT = 0;
  function ctx() {
    if (ac || typeof window === 'undefined') return ac;
    try { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ac.destination); } catch (e) { ac = null; }
    return ac;
  }
  function env(t0, dur, vol) { var g = ac.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); g.connect(master); return g; }
  function pluck(f, t0, vol, dur) {      // 琴のような音
    var o = ac.createOscillator(), o2 = ac.createOscillator(), g = env(t0, dur || 0.9, vol);
    o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.012, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + 0.06);
    o2.type = 'sine'; o2.frequency.value = f * 2; var g2 = ac.createGain(); g2.gain.value = 0.3; o2.connect(g2); g2.connect(g);
    o.connect(g); o.start(t0); o2.start(t0); o.stop(t0 + (dur || 0.9) + 0.05); o2.stop(t0 + (dur || 0.9) + 0.05);
  }
  function noise(t0, dur, vol, freq) {      // 札を置く音
    var n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), i;
    for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = env(t0, dur, vol); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; s.connect(f); f.connect(g); s.start(t0);
  }
  var D4 = 293.66, SC = [1, 1.0595, 1.3348, 1.4983, 1.5874, 2];      // 都節の音階（レ・ミ♭・ソ・ラ・シ♭・レ）
  var SFX = {
    card: function (t) { noise(t, 0.07, 0.5, 1800); noise(t, 0.05, 0.3, 500); },
    take: function (t) { noise(t, 0.06, 0.45, 2400); noise(t + 0.07, 0.06, 0.4, 1600); },
    flip: function (t) { noise(t, 0.04, 0.3, 3200); },
    deal: function (t) { for (var i = 0; i < 6; i++) noise(t + i * 0.07, 0.04, 0.25, 2600); },
    cursor: function (t) { pluck(D4 * 4, t, 0.06, 0.08); },
    ok: function (t) { pluck(D4 * 2, t, 0.14, 0.25); pluck(D4 * 3, t + 0.07, 0.12, 0.3); },
    back: function (t) { pluck(D4 * 1.5, t, 0.12, 0.2); },
    talk: function (t) { pluck(D4 * 3, t, 0.03, 0.05); },
    yaku: function (t) { [0, 2, 3, 5].forEach(function (k, i) { pluck(D4 * 2 * SC[k], t + i * 0.09, 0.2, 0.7); }); },
    koikoi: function (t) { pluck(D4 * SC[3], t, 0.25, 0.5); pluck(D4 * SC[3], t + 0.16, 0.25, 0.5); noise(t + 0.32, 0.12, 0.5, 300); pluck(D4 * 2, t + 0.32, 0.25, 0.9); },
    petals: function (t) {
      noise(t,.16,.26,2400);
      [2,3,5].forEach(function(k,i){ pluck(D4*SC[k]*2,t+.065*i,.14,.52); });
    },
    tide: function (t) {
      noise(t,.28,.36,680);
      [5,3,2].forEach(function(k,i){ pluck(D4*SC[k]*2,t+.075*i,.15,.68); });
    },
    clash: function (t) {
      noise(t,.16,.44,400); noise(t,.09,.24,3200);
      pluck(D4/3,t,.42,.72); pluck(D4*2,t,.17,1.1);
    },
    agari: function (t) { [0, 2, 3, 4, 5, 3, 5].forEach(function (k, i) { pluck(D4 * 2 * SC[k], t + i * 0.1, 0.2, 1.0); }); },
    lose: function (t) { [5, 4, 2, 1, 0].forEach(function (k, i) { pluck(D4 * SC[k], t + i * 0.16, 0.18, 0.9); }); }
  };
  function sfx(name) { try { if (muted || !ctx() || !SFX[name]) return; SFX[name](ac.currentTime + 0.01); } catch (e) { } }
  // 曲: 32 拍のゆっくりした節を くり返す（-1 = 休み）
  var TUNE = [0, -1, 2, 3, -1, 4, 3, -1, 2, -1, 1, 0, -1, -1, 0, 2, 3, -1, 5, 4, -1, 3, 2, -1, 1, -1, 0, -1, 2, 1, 0, -1], BEAT = 0.46;
  function tick() {
    try {
      if (!ac || muted) return;
      while (nextT < ac.currentTime + 0.6) {
        var k = TUNE[step % TUNE.length];
        if (k >= 0) pluck(D4 * SC[k], nextT, 0.07, 1.6);
        if (step % 8 === 0) pluck(D4 / 2, nextT, 0.09, 2.6);
        if (step % 16 === 12) pluck(D4 * 2 * SC[step % 32 === 12 ? 3 : 1], nextT + BEAT / 2, 0.04, 1.2);
        step++; nextT += BEAT;
      }
    } catch (e) { }
  }
  function bgm(on) {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    if (!on || !ctx()) return;
    nextT = ac.currentTime + 0.2; step = 0; bgmTimer = setInterval(tick, 200);
  }
  function mute(b) { muted = !!b; try { if (master) master.gain.value = muted ? 0 : 0.5; } catch (e) { } }
  function unlock() { try { if (ctx() && ac.state === 'suspended') ac.resume(); } catch (e) { } }
  // 役の主題を都節の音階で鳴らす。上の音域へも同じ音程で折り返す。
  function role(notes,quick) {
    try {
      if(muted || !ctx())return;
      var t=ac.currentTime+.01, pace=quick ? .056 : .094;
      pluck(D4/2,t,.23,.64); noise(t,.13,.22,700);
      notes.forEach(function(n,i){
        var f=D4*SC[n%5]*Math.pow(2,Math.floor(n/5));
        pluck(f,t+i*pace,.16,i===notes.length-1?1.14:.55);
      });
    } catch(e) { }
  }
  return { role:role, sfx: sfx, bgm: bgm, mute: mute, unlock: unlock, playing: function () { return !!bgmTimer; } };
})();
if (typeof module !== 'undefined') module.exports = HanaAudio;
