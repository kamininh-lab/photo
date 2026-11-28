// 状態・自機の定数・台詞・開始（元の 2128〜2265 行）: state・得点・player・SATSUMA（台詞）・say / emote・弾や敵の入れ物・resetGame / startGame
/* ---------------- ゲーム状態 ---------------- */
let state = "idle";        // [REBELL] 中の旗: idle（始めていない）| ready（始まる前の会話）| play | gameover | clear。元は title | play | gameover | clear。画面の切りかえは REBELL の G.state が決める
let stateT = 0;
let paused = false;
let frameCount = 0;
let animT = 0;             // 仕草アニメ用の時計 (クリア画面などゲームが止まっていても進む)

let score = 0, hiScore = 0, displayScore = 0;
// [REBELL] 最高点 hiScore は、メモリーの中だけ（ページを開いている間）。ブラウザーへの保存と saveHi() は外した
function addScore(n) { score += n; if (score > hiScore) hiScore = score; }

let power, stageFrame, evIdx, killCount, extendIdx;
// [喜入] 元の残機 lives・ボムの数 bombs・ハート playerHP / maxHP() / PLAYER_MAX_HP・かくしハードモード hardMode は無くした。体力 = 紅と蒼の HP、ボム = 交錯ゲージ（51_party.js）
let bombT = 0, shake = 0, warnT = 0, clearBonus = 0;
let chain = 0, chainT = 0, maxChain = 0, freezeT = 0;
let omenT = 0; // 暴走の前の口上（字は 85_hud.js）
// [REBELL] 討伐日時のスタンプ（clearStamp / makeClearStamp）は外した
const CHAIN_WINDOW = 130;
const EXTENDS = [50000, 100000, 180000]; // [喜入] 得点の節目（3 分・95 体の数に合わせた。元は 20 万・50 万・120 万）。節目の報酬は 75_update.js
function chainMult() { return 1 + Math.min(7, Math.floor(chain / 4)); }

const player = {
  x: 40, y: H / 2, r: 1.3, alive: true, inv: 0, respawnT: 0,
  shotCd: 0, orbCd: 0, trail: [], optPos: [], muzzleT: 0, // [喜入] orbCd = 子龍の連射の時計（主弾と分けて、いつも 4f に 1 回）
  // 表情・仕草
  happyT: 0, hurtT: 0, blinkT: 120, blinking: 0, idleT: 0,
  surpriseT: 0, angryT: 0, sparkleT: 0, dizzyT: 0, munchT: 0, reliefT: 0,
  startleT: 0, startleCd: 0, restT: 0, sleepy: false,
  lookX: 1, lookY: 0, mdx: 0, mdy: 0, emote: null,
};
function resetMood() {
  player.happyT = 0; player.hurtT = 0; player.blinkT = 120; player.blinking = 0; player.idleT = 0;
  player.surpriseT = 0; player.angryT = 0; player.sparkleT = 0; player.dizzyT = 0; player.munchT = 0;
  player.reliefT = 0; player.startleT = 0; player.startleCd = 0; player.restT = 0; player.sleepy = false;
  player.lookX = 1; player.lookY = 0; player.mdx = 0; player.mdy = 0; player.emote = null;
}
// [喜入] たまりんのひとこと（元は鹿児島弁の幼竜のセリフ）。キーの名前は元のまま。全角 10 文字まで（吹き出しは F が HUD の層に描く）
//   たまりん = 子どもっぽい・語尾ふつう・一人称「ぼく」・「くれない」「あおい」「さき」
const SATSUMA = {
  go: "いっくよー！",        // 出撃
  wow: "すごいすごい！",     // 連鎖 10 の倍数
  good: "つよくなった！",    // パワー最大
  yum: "おいしーい！",       // 名物
  ouch: "いたたっ！",        // 被弾
  omg: "おっきいの…！",      // WARNING
  never: "まけないもん！",   // 暴走の登場
  tired: "ねむい……",        // 居眠り
};
// [喜入] ひとこと: { who, text, t, dur }。who = 'tamarin' | 'kurenai' | 'aoi' | 'saki'。描くのは F（HUD の層。根もとは speechAnchor(who)。51_party.js）
let speech = null;
let speechCd = 0;
// 話し手つきのひとこと。force なしは、前のひとことから 170f の間は出ない。force ありは、いつでも上書きする
function sayAs(who, text, dur, force) {
  if (!force && speechCd > 0) return;
  speech = { who: who, text: text, t: dur || 70, dur: dur || 70 };
  speechCd = 170;
  sfx.talk();
}
// 元の呼び出し（たまりんのひとこと）は、そのまま使える
function say(text, dur, force) { sayAs('tamarin', text, dur, force); }
function emote(kind, dur) {
  player.emote = { kind, t: dur || 46, max: dur || 46 };
}
let meibutsuGot = MEIBUTSU.map(() => 0); // 名物図鑑 (今回のプレイで食べた数)
let marks = [];        // 出現予告 (きびなごの水しぶき / ロケットの発射警告)
let introT = 0;        // 開幕の地名テロップ
let pBullets = [];   // 自機弾
let eBullets = [];   // 敵弾
let enemies = [];
let items = [];
let particles = [];
let exps = [];       // 爆発アニメ
let popups = [];     // スコアポップアップ
let boss = null;
let ferry = null;        // お助けキャラ: 咲とマンタとイルカ（54_helper.js。変数の名前は元のまま）
let ferryTimer = 900;    // 初回は約15秒後に来る

function resetGame() {
  score = 0; displayScore = 0;
  power = 1;
  stageFrame = 0; evIdx = 0; killCount = 0; extendIdx = 0;
  bombT = 0; shake = 0; warnT = 0; clearBonus = 0;
  chain = 0; chainT = 0; maxChain = 0; freezeT = 0;
  omenT = 0; storm = 0; lightning = null; lightningTimer = 90;
  // [REBELL] clearStamp = null; は外した（討伐日時のスタンプが無い）
  paused = false; stateT = 0;
  player.x = 40; player.y = H / 2;
  player.alive = true; player.inv = 120; player.respawnT = 0;
  player.shotCd = 0; player.orbCd = 0; player.optPos = []; player.muzzleT = 0;
  // [喜入] 体の軌跡を、最初から後ろ（左）へのばしておく（元は空。始まりと再開の直後に、体と背の二人が頭に重ならないように）
  player.trail = [];
  for (let k = 0; k < 80; k++) player.trail.push({ x: player.x - k * 1.2, y: player.y });
  partyReset(); // [喜入] 切りかえの時計など（51_party.js）。二人の HP と交錯ゲージは partyStart が決める（ここでは変えない）
  resetMood();
  speech = null; speechCd = 0;
  meibutsuGot = MEIBUTSU.map(() => 0);
  marks = []; introT = 0; fireworks = [];
  // 噴火もいったん鎮める (ステージ演出の噴火と、開幕直後の不意の噴火がかぶらないように)
  eruptT = 0; eruptMsgT = 0; eruptRocks = false; ashT = 0; ash = []; lava = [];
  eruptTimer = 1500 + Math.floor(rand(0, 1500));
  pBullets = []; eBullets = []; enemies = []; items = []; particles = [];
  exps = []; popups = [];
  delayed = [];
  touchDX = 0; touchDY = 0;
  boss = null;
  ferry = null; ferryTimer = 900;
}
// 出撃! (タイトル / リスタート共通)
function startGame() {
  resetGame();
  state = "play";
  introT = 170;             // 題のカード（85_hud.js）
  player.angryT = 80;       // きりっ
  say(SATSUMA.go, 80, true);
}
