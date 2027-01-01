// 音（元の 1904〜1981 行）: WebAudio の合成音。initAudio / tone / noise と、効果音の表 sfx（30 種）。曲は無い（曲は REBELL の RB.bgm。90_rebell.js）
/* ---------------- サウンド (WebAudio 合成) ---------------- */
// [REBELL] 合成音（tone / noise と、効果音の表 sfx の 30 種）は、元のまま。変えたのは、鳴らす前の関門だけ:
//   ・AudioContext は、最初に音を鳴らすときに作る（元は最初のキーやタッチで作っていた）。作れなければ、黙って無音
//   ・REBELL のミュート（M キー。window.REBELL_AUDIO.isMuted()）に合わせる。元の M キーの切りかえは無い
//   ・REBELL の音量（REBELL_AUDIO.setVolume）は、いまの値を読む口が無いので、合わせていない
//   ・この音は REBELL の音のモジュールを通らない（LAN 協力の子には届かない）
let actx = null, master = null, muted = false, noiseBuf = null;
let audioFailed = false; // [REBELL] AudioContext を作れなかった（以後は試さない）
let audioWait = 0;       // [REBELL] まだ動きだしていない AudioContext に予約した音の数
function initAudio() {
  if (actx) { // [REBELL] resume の失敗（まだ何も操作していない、など）は黙って流す
    if (actx.state === "suspended") { try { const p = actx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    return;
  }
  if (audioFailed) return; // [REBELL]
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    actx = new AC();
    master = actx.createGain();
    master.gain.value = 0.45;
    master.connect(actx.destination);
    noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.5, actx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; // [REBELL] ここだけ Math.random のまま（雑音の中身。音を出せるかどうかで、ゲームの乱数 rng() の順番を変えないため）
  } catch (e) { actx = null; audioFailed = true; } // [REBELL]
}
// [REBELL] REBELL のミュートを muted に写す（元の HUD の「MUTE」の表示にも使う。90_rebell.js が毎フレーム呼ぶ）
function syncMuted() {
  try { muted = !!(window.REBELL_AUDIO && window.REBELL_AUDIO.isMuted()); } catch (e) { muted = false; }
  return muted;
}
// [REBELL] いま音を鳴らしてよいか（tone / noise の最初に見る）
function audioReady() {
  if (syncMuted()) return false;
  initAudio();
  if (!actx) return false;
  if (actx.state === "running") { audioWait = 0; return true; }
  return ++audioWait <= 6; // 作った直後の数個だけは予約する（動きだしたら鳴る）。止まったままの AudioContext に、音を積みつづけない
}
function tone(freq, dur, type, vol, slide) {
  if (!audioReady()) return; // [REBELL] 元は if (!actx || muted) return;
  try {
    const t0 = actx.currentTime;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  } catch (e) {}
}
function noise(dur, vol, freq) {
  if (!audioReady() || !noiseBuf) return; // [REBELL] 元は if (!actx || muted || !noiseBuf) return;
  try {
    const t0 = actx.currentTime;
    const src = actx.createBufferSource();
    src.buffer = noiseBuf;
    const f = actx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = freq;
    const g = actx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.02);
  } catch (e) {}
}
let shotSfxT = -4;
const sfx = {
  shot()     { if (frameCount - shotSfxT < 4) return; shotSfxT = frameCount; tone(420, 0.07, "sawtooth", 0.014, -200); noise(0.05, 0.012, 2600); },
  enemyDie() { noise(0.2, 0.14, 1500); tone(200, 0.16, "sawtooth", 0.05, -120); },
  bigDie()   { noise(0.5, 0.26, 900); tone(110, 0.45, "sawtooth", 0.12, -70); tone(55, 0.5, "sine", 0.16, -15); },
  playerDie(){ noise(0.6, 0.26, 800); tone(400, 0.6, "sawtooth", 0.12, -360); },
  playerHit(){ noise(0.28, 0.18, 900); tone(320, 0.28, "sawtooth", 0.08, -200); },
  bomb()     { noise(0.9, 0.32, 500); tone(65, 0.9, "sine", 0.22, -28); },
  item()     { tone(880, 0.08, "square", 0.05, 0); tone(1320, 0.12, "square", 0.05, 0); },
  graze()    { tone(1900, 0.03, "square", 0.018, 200); },
  hitBoss()  { if (frameCount % 4 === 0) tone(320, 0.04, "square", 0.02, -60); },
  extend()   { tone(660, 0.1, "square", 0.08, 0); tone(990, 0.16, "square", 0.08, 0); tone(1320, 0.26, "square", 0.08, 0); },
  warn()     { tone(180, 0.4, "sawtooth", 0.08, 60); },
  ferryHorn(){ tone(150, 0.55, "triangle", 0.14, -12); tone(198, 0.55, "triangle", 0.11, -14); },
  thunder()  { noise(0.7, 0.3, 300); tone(58, 0.7, "sine", 0.16, -18); },
  warp()     { tone(760, 0.14, "sine", 0.06, -420); tone(1140, 0.1, "sine", 0.04, -600); },
  omen()     { tone(88, 1.3, "sawtooth", 0.16, -42); noise(1.1, 0.22, 380); tone(44, 1.4, "sine", 0.2, -10); },
  chain(n)   { tone(380 + Math.min(n, 30) * 35, 0.07, "square", 0.045, 40); },
  cancel()   { tone(520, 0.12, "square", 0.05, 500); },
  erupt()    { noise(1.4, 0.3, 220); tone(52, 1.2, "sine", 0.2, -12); },
  rocket()   { noise(0.7, 0.1, 1400); tone(130, 0.7, "sawtooth", 0.035, 240); },
  alarm()    { tone(880, 0.07, "square", 0.04, 0); },
  splash()   { noise(0.14, 0.05, 3200); },
  oink()     { tone(170, 0.08, "square", 0.045, 70); },
  glass()    { tone(2093, 0.25, "sine", 0.06, 0); tone(2637, 0.3, "sine", 0.05, 0); tone(3136, 0.36, "sine", 0.04, 0); },
  pop()      { tone(600, 0.06, "square", 0.05, 320); },
  talk()     { tone(980, 0.04, "square", 0.03, 140); },
  munch()    { tone(260, 0.04, "square", 0.035, -60); },
  firework() { noise(0.22, 0.07, 2400); tone(820, 0.2, "sine", 0.03, -480); },
};
