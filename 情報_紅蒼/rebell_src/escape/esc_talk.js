// ===== x_escape_talk.js =====

// ============================================================
//  x_escape_talk.js : 城で働く名もない人たちとの会話・玉座の声・調べられる物
//  ・E で話す。会話のあいだ、城の時間は止まる（見張りも「何か」も動かない。かかった時間にも数えない）
//  ・相手は、名前のない人たち（書記・懺悔室の声・傷ついた兵・料理番・見習い・教練長・囚人・檻の男）と、声だけの帝王（2026-12-06 のユーザーの答え）
//  ・主人公の札は「？？？」。相手も、名前や身分では呼ばない（あんた・お嬢さん・おまえ）
//  ・台詞・置き場所・もらえる物は、作り手の解釈。帝王の正体は、ここでは決めない
//  ・扉の鍵を開けた「誰か」は、まだ姿を見せない（2026-12-23 ユーザー「このキャラクターは脱出ゲームにまだ出さないように」。姿を見せる 3 場面の作りは esc_kinji.js に残してあり、出すかどうかは tools/make_escape.py の KINJI で決める）。城の人たちは、だれなのかを言わない
// ============================================================

// ---------- 会話の枠 ----------
const ESC_TKP = { el: null, name: null, text: null, hint: null, face: null };
function escTalkInit() {
  const d = document.createElement('div'); d.id = 'escTalk';
  d.innerHTML = '<img class="tf" alt=""><b class="tn"></b><p class="tt"></p><i class="th">E ／ クリック：つぎへ</i>';
  document.body.appendChild(d);
  ESC_TKP.el = d; ESC_TKP.name = d.querySelector('.tn'); ESC_TKP.text = d.querySelector('.tt'); ESC_TKP.hint = d.querySelector('.th'); ESC_TKP.face = d.querySelector('.tf');
  document.addEventListener('mousedown', e => { if (ESC.talk && !ST.menu && !ST.map && e.button === 0) escTalkNext(); }, true);
  d.addEventListener('touchstart', e => { if (ESC.talk) { e.preventDefault(); escTalkNext(); } }, { passive: false });
}
function escTalkSfx(cls) {
  if (!auLive()) return;
  const t = AU.ctx.currentTime + 0.02, d = AU.sfx;
  if (cls === 'me') auTone(t, 0.09, 620, 700, 0.022, 0.01, d, 'sine');
  else if (cls === 'npc') auTone(t, 0.1, 300, 270, 0.028, 0.01, d, 'triangle');
  else if (cls === 'voice') { auTone(t, 1.7, 58, 54, 0.13, 0.3, d, 'sawtooth'); auTone(t, 1.7, 87, 86, 0.06, 0.35, d, 'sine'); auNoise(t, 1.3, 'lowpass', 240, 1, 0.05, 0.35, d); }
}
// o = { who: 相手の札, lines: [[だれ, 文, そのとき起きること], …], at: [x, y, z]（顔を向ける先）, done: 終わったときにすること }
// だれ … 'me' = 主人公（？？？）　'n' = 相手　'v' = 声　'k' = 帝王　'' = 地の文　そのほか = その名前
//   主人公が話すときは、顔を出す（名前は「？？？」のまま。2026-12-07 の要望）。'me@worry' のように @ のあとで顔を選べる（esc_faces.js の名前）。
//   書いていなければ、文から決める: 「！」があれば驚き、「？」があれば心配、どちらも無ければ通常
function escFaceOf(fx, text) {
  if (fx && ESC_FACES[fx]) return fx;
  return /！/.test(text) ? 'surprise' : /？/.test(text) ? 'worry' : 'normal';
}
function escTalkStart(o) {
  if (ESC.talk || ESC.busy || !ST.started) return false;
  ESC.busy = true; P.vx = P.vz = 0;
  ESC.talk = { o, lines: typeof o.lines === 'function' ? o.lines() : o.lines, i: -1, n: 0, lt: 0, full: '', turn: o.at ? 0.9 : 0 };
  document.body.classList.add('escTalking'); $('area').classList.remove('on');      // 大きな題字（棟の名前）が、会話のあとで出なおさないように
  escTalkLine();
  return true;
}
function escTalkLine() {
  const T = ESC.talk; T.i++;
  if (T.i >= T.lines.length) return escTalkEnd();
  const L = T.lines[T.i], wf = String(L[0]).split('@'), w = wf[0];
  const cls = w === 'me' ? 'me' : w === '' ? 'nar' : (w === 'v' || w === 'k') ? 'voice' : 'npc';
  ESC_TKP.el.className = 'on ' + cls;
  if (w === 'me' && typeof ESC_FACES === 'object') { const fs = ESC_FACES[escFaceOf(wf[1], L[1])]; if (ESC_TKP.face.getAttribute('src') !== fs) ESC_TKP.face.src = fs; }
  ESC_TKP.name.textContent = w === 'me' ? ESC_ME : w === 'n' ? T.o.who : w === 'v' ? '声' : w === 'k' ? '帝王' : w;
  ESC_TKP.text.textContent = ''; ESC_TKP.hint.classList.remove('on');
  T.full = L[1]; T.n = 0; T.lt = 0;
  if (L[2]) L[2]();
  escTalkSfx(cls);
}
function escTalkNext() {
  const T = ESC.talk; if (!T || T.lt < 0.3) return;                   // つづけて押しても、1 行とばさない
  if (T.n < T.full.length) { T.n = T.full.length; ESC_TKP.text.textContent = T.full; return; }
  escTalkLine();
}
function escTalkTick(dt) {
  const T = ESC.talk; if (!T) return;
  ST.t -= dt;                                                          // 話しているあいだは、時間に数えない
  T.lt += dt;
  if (T.n < T.full.length) { const was = Math.floor(T.n); T.n = Math.min(T.full.length, T.n + dt * 40); if (Math.floor(T.n) !== was) ESC_TKP.text.textContent = T.full.slice(0, Math.floor(T.n)); }
  else if (!ESC_TKP.hint.classList.contains('on')) ESC_TKP.hint.classList.add('on');
  if (T.turn > 0 && T.o.at) {                                          // はじめの 0.9 秒だけ、相手のほうへ顔を向ける（そのあとは自由に見まわせる）
    T.turn -= dt;
    const a = T.o.at, dx = a[0] - P.x, dz = a[2] - P.z, d = Math.hypot(dx, dz);
    if (d > 0.2) {
      const k = Math.min(1, dt * 6);
      P.yaw += angD(Math.atan2(dx, -dz), P.yaw) * k;
      P.pitch += ((HIME.on ? CAM.PITCH0 : clamp(Math.atan2(a[1] - P.eyeY, d), -0.9, 0.9)) - P.pitch) * k;      // 第三者視点では、会話のあいだのカメラは esc_cam.js が決める。ここは、話しおわったときの向き
    }
  }
}
function escTalkEnd() {
  const T = ESC.talk; if (!T) return;
  ESC.talk = null; ESC.busy = false; ST.jumpQ = 0; keys.Space = false; keys.KeyE = false;
  document.body.classList.remove('escTalking'); ESC_TKP.el.className = '';
  if (T.o.done) T.o.done();
}

// ---------- 城で働く人たち ----------
// pos = 体の足もと　fy = 話す人（主人公）が立つ床の高さ　yaw = 体の向き　fig = 見た目（pose: 0 立つ・1 腰かける・2 寝台で体を起こす・3 ひざをかかえる）
// lines = はじめての会話　again = 二度め（関数でもよい）　reward = はじめて話し終えたときにもらえる物（[見出し, 説明] を返す）
const escPassReveal = k => { const p = ESC.pass.find(q => q.k === k); if (p) ESC.pf |= p.a.bit | p.b.bit; return !!p; };
const escPassKind = (k, tap, grate) => { const p = ESC.pass.find(q => q.k === k); return p && p.a.kind === 'grate' ? grate : tap; };
const ESC_NPC = [
  { who: '老いた書記', pos: [119.5, 10.95, 17.15], yaw: 0, hh: 1.45,
    fig: { pose: 0, s: 0.94, robe: [62, 54, 70], trim: [120, 96, 50], skin: [156, 132, 116], head: 'hood', hc: [50, 44, 58], beard: [170, 166, 160] },
    lines: () => [
      ['n', '……おや。幽閉の間の扉が、開いておるな。'],
      ['me', '……！　あの、わたし――'],
      ['n', '声を落としなされ。わしは、ただの書記じゃ。見たものを書くだけで、告げ口はせん。'],
      ['n', 'この城では、帳面にのらぬものは、いないのと同じ。……あんたは今夜、帳面から落ちた。それだけのことよ。'],
      // 2026-12-13：鍵と鐘の話は、いまの進み具合に合わせる（前は、三つ集めたあとでも「これから」の話をしていた）
      ['me', ESC.phase >= 3 ? '門の結界を解く鍵は、三つとも集めました。' : ESC.phase > 0 ? '門の結界を解く鍵は、あと、どこにあるのですか。' : '門の結界を解く鍵は、どこにあるのですか。'],
      ['n', ESC.phase >= 3 ? 'ほう……。なら、あとは正門だけじゃ。しゃがんで歩きなされ。戸棚は、いつでも隠れ家になる。' : '執務室、機兵の工房、練兵場。三つとも、見張りのど真ん中じゃ。しゃがんで歩きなされ。戸棚は、いつでも隠れ家になる。'],
      ['n', escPassKind(0, 'それと――この部屋の、東の垂れ幕。裏から風が来る。下の懺悔室まで、だれにも会わずに降りられるはずじゃ。', 'それと――この部屋の、東の床の格子。下から風が来る。懺悔室まで、だれにも会わずに降りられるはずじゃ。')],
      ['n', (ESC.ev & 1) ? '……亥の刻の鐘は、もう鳴った。灯りは、朝までつかん。廊下で音を立ててはならんぞ。「あれ」が、数えに来るでな。' : '……亥の刻の鐘が鳴ったら、灯りが消える。そのあとは、廊下で音を立ててはならん。「あれ」が、数えに来るでな。'],
      ['me', 'あれ……？'],
      ['n', '名は、ない。帳面にも、のっておらん。――さ、お行き。'],
    ],
    again: () => (ESC.ev & 1) ? [['n', '……鳴ったか。なら、廊下では止まれ。動くものしか、あれには数えられん。']] : [['n', '音を立てずに、な。わしは何も見ておらん。']],
    reward: () => { escPassReveal(0); return ['老いた書記と、話した', '隠し通路の場所を教わった（禁書庫 ⇄ 懺悔室。小地図に、金の四角）']; } },
  { who: '格子の向こうの声', pos: [103.5, 0.15, 17.0], yaw: -Math.PI / 2, nobody: 1, nolos: 1, rad: 1.9, hh: 1.45,
    lines: () => [
      ['n', '……どなたです。今夜の懺悔は、もう終わりましたよ。'],
      ['me', 'ごめんなさい。通りぬけるだけです。'],
      ['n', '通りぬける、ですか。ここへ来る者はみな、置いていくのに。数えまちがい、言いそこない、心のなかの「いやだ」。'],
      ['n', '帝国では、それも帳面につけます。わたしは、聞いて、書いて、上へ渡す役目。'],
      ['me', '……あなたは、それでいいのですか。'],
      ['n', 'さあ。わたしの懺悔を聞く者は、おりませんので。'],
      ['n', 'ひとつだけ。この先の執務室――玉座は、たいてい空です。けれど、声だけは、いつもそこにいます。話しかけられても、長居はなさらぬよう。'],
      ['me', '声だけ……。'],
      ['n', 'これを。懺悔に来た兵が、置いていきました。「もう、使いたくない」と言って。'],
      ['', '（格子のすきまから、煙玉がひとつ、転がり出た）'],
      ['n', '今夜、ここへはだれも来なかった。そう書いておきます。'],
    ],
    again: [['n', '……だれも、来ませんでした。']],
    reward: () => { const full = ESC.bag.s >= 3; if (!full) ESC.bag.s++; return ['格子の向こうの声と、話した', full ? '煙玉は、もう持てない' : '煙玉をひとつ、もらった（G で投げる）']; } },
  { who: '傷ついた兵', pos: [136.09, 4.22, 17.72], fy: 3.75, yaw: 0, rad: 2.5, hh: 0.8,
    fig: { pose: 2, s: 1, robe: [84, 72, 66], trim: [84, 72, 66], skin: [150, 120, 104], head: 'band', hc: [176, 170, 160], sling: [170, 164, 156] },
    lines: () => [
      ['n', '……水、か？　いや……見ない顔だな。'],
      ['me', '動かないで。傷にさわります。……その腕、どうしたのですか。'],
      ['n', '夜の見回りで、あれに触られた。斬られたんじゃない。……冷たくなって、動かなくなった。'],
      ['n', '灯りが消えたあとの廊下で、走ったんだ。こわくてな。走るやつから、数えられる。'],
      ['me', '数えられる……？'],
      ['n', '近くへ来ると、灯りがしぼんで、耳の奥で、数をかぞえる声がする。そうなったら、息を止めて、動くな。戸棚の中なら、なおいい。'],
      ['n', 'おれたち兵は、目をそらすように教わってる。見たら、こっちが数に入るからな。'],
      ['me', '……教えてくれて、ありがとう。'],
      ['n', '礼はいらん。……そこの外套を、持っていけ。おれにはもう、かぶる用がない。'],
      ['n', 'おれは今夜、だれにも会わなかった。そういうことにしてくれ。'],
    ],
    again: [['n', '……動くな。それだけだ。']],
    reward: () => { const full = ESC.bag.c >= 2; if (!full) ESC.bag.c++; return ['傷ついた兵と、話した', full ? '闇の外套は、もう持てない' : '闇の外套を一枚、もらった（V でまとう）']; } },
  { who: '料理番', pos: [16.5, 0.15, 7.15], yaw: Math.PI, hh: 1.5,
    fig: { pose: 0, s: 0.97, robe: [92, 70, 54], trim: [60, 44, 36], skin: [158, 126, 106], head: 'scarf', hc: [140, 36, 42], apron: [164, 156, 144] },
    lines: () => [
      ['n', 'わっ……！　だ、だれ。夜食の盗み食いなら、鍋はもう空だよ。'],
      ['me', 'ちがいます。……すぐに、出ていきますから。'],
      ['n', '……あんた、兵じゃないね。その手、槍を持ったことのない手だ。'],
      ['n', 'いいよ、言わなくて。ここじゃ、知らないほうが長生きする。ほら、これ。焼きたてじゃないけど。'],
      ['me', '……あたたかい。'],
      ['n', '毎晩、三百人ぶん作るんだ。なのに、食べに来るのは年々へってる。機兵は、食べないからね。'],
      ['n', '閲兵場へ出るなら、西のはしの床の格子。正門の近くまで、土の下を行ける。兵たちが、さぼるときに使う道さ。'],
      ['me', 'ありがとう。……あなたも、気をつけて。'],
      ['n', 'あたしは鍋を見てただけ。だれも、来なかった。'],
    ],
    again: [['n', 'まだいたの。……冷めないうちに、行きな。']],
    reward: () => { ESC.hp = 3; escPassReveal(4); return ['料理番と、話した', '体力がもどった。隠し通路の場所を教わった（閲兵場の西 ⇄ 正門の西）']; } },
  { who: '見習いの錬成師', pos: [102.75, 7.35, -17.95], yaw: 0, hh: 1.35,
    fig: { pose: 0, s: 0.86, robe: [52, 62, 84], trim: [150, 110, 50], skin: [164, 134, 114], head: 'hair', hc: [40, 30, 28] },
    lines: () => [
      ['n', 'ひっ……！　ま、まだ終わってません、あと三つで――'],
      ['me', '落ちついて。わたしは、見回りではありません。'],
      ['n', '……え。じゃあ、だれ……いえ、聞きません。聞いたら、書かなきゃいけなくなる。'],
      ['n', '上の工房で、機兵の「目」を作ってるんです。ぼくは、その石をみがく係。みがいた石が、次の朝には、こっちを見てる。'],
      ['me', 'こわいのね。'],
      ['n', '……はい。機兵は、眠らないし、問い返さない。でも、足がおそい。それと、煙の向こうは見えません。作ってるぼくが言うんだから、たしかです。'],
      ['n', 'これ、持っていってください。失敗作ですけど、煙だけは、よく出ます。'],
      ['n', escPassKind(2, '工房へ行くなら、気をつけて。鍵に手をかけたら、鐘が鳴るようになってます。鳴ったら、となりの倉の垂れ幕へ。下の標本庫まで、ぬけられます。', '工房へ行くなら、気をつけて。鍵に手をかけたら、鐘が鳴るようになってます。鳴ったら、となりの倉の床の格子へ。下の標本庫まで、ぬけられます。')],
      ['me', 'あなたは、逃げないの？'],
      ['n', '……ぼくは、帳面にのってますから。'],
    ],
    again: [['n', '煙です。こまったら、煙。']],
    reward: () => { const full = ESC.bag.s >= 3; if (!full) ESC.bag.s++; escPassReveal(2); return ['見習いの錬成師と、話した', (full ? '煙玉は、もう持てない。' : '煙玉をひとつ、もらった。') + '隠し通路の場所を教わった（工房の倉 ⇄ 標本庫）']; } },
  { who: '老いた教練長', pos: [111.5, 0.45, 85.0], yaw: -0.785, hh: 1.25,
    fig: { pose: 1, s: 1.02, robe: [70, 62, 60], trim: [44, 38, 40], skin: [150, 124, 108], head: 'hair', hc: [150, 146, 142], beard: [150, 146, 142], cape: [120, 16, 28] },
    lines: () => [
      ['n', '足音が軽い。兵ではないな。……そこで止まれ。'],
      ['me', '…………。'],
      ['n', 'おびえるな。わしはもう、槍を置いた。若い者に教えるものも、なくなった。機兵に、稽古はいらんからな。'],
      ['n', ESC.phase >= 3 ? '練兵場の鍵は、もう取ったな。門の結界は解けた。……だが、閲兵場の機兵が、目をさましておる。一体では、すまんぞ。' : '練兵場の鍵が目あてか。あれを取れば、門の結界は解ける。だが、閲兵場にならぶ機兵が、目をさます。一体では、すまんぞ。'],
      ['me', 'それでも、行きます。'],
      ['n', '……いい目だ。なら、覚えておけ。門には、落とし格子がある。結界が解けても、あれが降りきれば、外へは出られん。降りきる前なら、しゃがんで、くぐれ。'],
      ['n', '降りてしまったら、門の西がわ、塔の根もと。巻き上げ機がある。回すあいだは、音がする。背中に気をつけろ。'],
      ['me', 'どうして、教えてくれるのですか。'],
      ['n', '昔、ここを出ていった者がいた。同じ目をしておった。……そこの水差しを、持っていけ。走る前に、飲んでおくものだ。'],
      ['n', '行け。わしは、居眠りをしていた。'],
    ],
    again: [['', '（教練長は、目を閉じたまま、門の方角をあごで示した）']],
    reward: () => { ESC.hp = 3; return ['老いた教練長と、話した', '体力がもどった。正門には落とし格子がある（降りきる前なら、しゃがんでくぐれる。降りたら、門の西の巻き上げ機）']; } },
  { who: '水牢の囚人', pos: [87.95, -2.85, 109.2], yaw: Math.PI / 2, nolos: 1, rad: 2.3, hh: 0.8,
    fig: { pose: 3, s: 1, robe: [74, 66, 58], trim: [74, 66, 58], skin: [144, 120, 104], head: 'hair', hc: [50, 44, 40] },
    lines: () => [
      ['n', '……だれか、いるのか。灯りを、こっちへ向けるな。水に、映る。'],
      ['me', 'ここは……牢、ですか。あなたは、どうして。'],
      ['n', '数えまちがいだ。徴税の帳面で、ひと桁。それだけで、ここさ。'],
      ['n', 'なあ、知ってるか。夜中に廊下を歩く、あれ。帳面から消された者の、のこりだって言うやつがいる。いや、帝国より前から、この丘にいたんだって言うやつもいる。'],
      ['me', '……あなたは、どう思うのですか。'],
      ['n', 'どっちでもいい。あれは、水の上を歩かない。だから、ここがいちばん安全なんだ。牢の中が、だぜ。笑えるだろ。'],
      ['me', '……かならず、だれかが、この城のことを外へ伝えます。'],
      ['n', 'はは。なら、数えまちがいのないように、伝えてくれ。……行けよ。水音は、立てるな。'],
    ],
    again: [['n', '……ここにいるあいだは、あれは来ない。息をついていけ。']],
    reward: () => ['水牢の囚人と、話した', '水牢の中には、「あれ」は入ってこない'] },
  { who: '檻の男', pos: [34.4, -1.78, 64], fy: -4.2, yaw: Math.PI, nolos: 1, rad: 3.0, hh: 0.8,
    fig: { pose: 3, s: 1, robe: [70, 60, 52], trim: [70, 60, 52], skin: [140, 116, 100], head: 'hair', hc: [44, 38, 36] },
    lines: () => [
      ['n', '……下に、だれかいるな。見張りなら、槍でつつけ。そうでないなら、止まるな。眼が回ってくる。'],
      ['me', '……あなたを、下ろせませんか。'],
      ['n', 'やめとけ。鎖の音で、みんな来る。おれは、ここから数えてるだけでいい。'],
      ['n', '機兵は、十一体。北の列だ。毎晩かぞえてる。……ゆうべは、ひとつ、こっちを向いてた。'],
      ['me', '眠っているのでは、ないのですか。'],
      ['n', ESC.phase >= 3 ? '……眠ってた。ついさっきまではな。もう、目に火が入ったか。ひとつ、ふたつ、みっつ……おれが数えてる。あんたは行け。' : '眠ってるさ。鍵がぜんぶ台をはなれるまではな。そろったとたん、目に火がはいる。ひとつ、ふたつ、みっつ……かぞえてるひまが、あんたにあるといいが。'],
      ['n', '門へ走るなら、足を止めるな。機兵は、おそい。けれど、どこにいても、まっすぐ来る。'],
      ['me', 'ありがとう。……きっと、だれかが来ます。'],
      ['n', '来なくていい。……いや。来たら、起こしてくれ。'],
    ],
    again: () => ESC.phase >= 3 ? [['n', '……目に、火がはいった。かぞえるな。走れ。']] : [['n', '……十一体。まだ、眠ってる。']],
    reward: () => ['檻の男と、話した', '鍵が三つそろうと、閲兵場の機兵が、ひとつずつ目をさます'] },
];
function escNpcCount() { let n = 0; for (const q of ESC_NPC) if (ESC.tk & q.bit) n++; return n; }
function escNpcInit() {
  ESC_NPC.forEach((n, i) => { n.id = i; n.bit = 1 << i; n.x = n.pos[0]; n.y = n.pos[1]; n.z = n.pos[2]; if (n.fy === undefined) n.fy = n.y; n.by = 0; n.hy = 0; });
}
// 話せる相手（追われているとき・引きずっているとき・隠れているときは、話せない）
function escNpcNear() {
  if (ESC.alert || ESC.lv >= 3 || ESC.carry || ESC.hidden) return null;
  let best = null, bd = 1e9;
  for (const n of ESC_NPC) {
    const d = Math.hypot(P.x - n.x, P.z - n.z);
    if (d > (n.rad || 2.3) || Math.abs(P.y - n.fy) > 1.2 || d >= bd) continue;
    if (!n.nolos && !escLos(P.x, P.eyeY, P.z, n.x, n.y + n.hh, n.z)) continue;      // あいだに壁や棚があれば、話せない
    bd = d; best = n;
  }
  return best;
}
function escNpcTalk(n) {
  const first = !(ESC.tk & n.bit);
  escTalkStart({ who: n.who, lines: first ? n.lines : n.again, at: [n.x, n.y + n.hh, n.z], done: () => {
    if (!first) return;
    ESC.tk |= n.bit;
    const r = n.reward ? n.reward() : [n.who + 'と、話した', ''];
    ESC.save(); escSfx('found'); toast(r[0], r[1]);
  } });
}
// 近づくと、こちらを向く（立っている人は体ごと。座っている人は首だけ）。体には、ぶつかる
function escNpcTick(dt) {
  for (const n of ESC_NPC) {
    if (n.nobody) continue;
    const dx = P.x - n.x, dz = P.z - n.z, d = Math.hypot(dx, dz), same = Math.abs(P.y - n.fy) < 2.2;
    let tb = 0, th = 0;
    if (same && d < 8) {
      const rel = angD(Math.atan2(dx, -dz), n.yaw);
      if (n.fig.pose === 0 && d < 5) { tb = rel; th = 0; } else th = clamp(rel, -1.05, 1.05);
    }
    n.by += clamp(angD(tb, n.by), -2.4 * dt, 2.4 * dt);
    n.hy += clamp(th - n.hy, -2.6 * dt, 2.6 * dt);
    if (same && d < 0.55 && d > 0.01 && Math.abs(P.y - n.y) < 1.4 && !n.nolos) { P.x = n.x + dx / d * 0.55; P.z = n.z + dz / d * 0.55; }
  }
}
// ---------- 人の形（よろいを着ていない。目は光らない）----------
const _fb = { x: 0, y: 0, z: 0, yaw: 0 };
function escFig(n, time) {
  const F = n.fig, s = F.s || 1, a = hmapAt(n.x, n.z) > n.y + 2 ? 0 : 255, B = _fb, H = _hd, R = F.robe, T = F.trim, K = F.skin;
  B.x = n.x; B.y = n.y; B.z = n.z; B.yaw = n.yaw + n.by;
  H.x = n.x; H.y = n.y; H.z = n.z; H.yaw = B.yaw + n.hy;
  const br = Math.sin(time * 1.3 + n.id * 1.7) * 0.006;                // 息
  let tc;                                                              // 胴のまんなかの高さ
  if (F.pose === 0) {                                                  // 立つ
    tc = 1.14 * s;
    dynPart(B, 0, 0.45 * s, 0, 0.19 * s, 0.45 * s, 0.14 * s, R, a);                                   // すそ
    dynPart(B, 0, 0.9 * s, 0, 0.2 * s, 0.03 * s, 0.15 * s, T, a);                                     // 帯
  } else if (F.pose === 1) {                                           // 腰かける（座面は 0.45）
    tc = 0.45 + 0.41 * s;
    dynPart(B, 0, 0.52, 0.2, 0.18 * s, 0.09, 0.24, R, a);                                             // もも
    dynPart(B, 0, 0.24, 0.4, 0.17 * s, 0.24, 0.08, R, a);                                             // すね
    dynPart(B, 0, 0.03, 0.47, 0.17 * s, 0.03, 0.12, [30, 26, 28], a);                                 // くつ
  } else if (F.pose === 2) {                                           // 寝台で体を起こす（足もとは寝台の上）
    tc = 0.34;
    dynPart(B, 0, 0.09, 0.66, 0.31, 0.09, 0.62, [92, 70, 66], a);                                     // かけ布
    dynPart(B, 0, 0.19, 0.2, 0.33, 0.02, 0.16, [128, 20, 30], a);                                     // かけ布の折り返し
    dynPart(B, 0, 0.2, -0.26, 0.28, 0.16, 0.08, [150, 140, 132], a);                                  // まくら
  } else {                                                             // ひざをかかえて座る
    tc = 0.36;
    dynPart(B, 0, 0.28, 0.17, 0.17, 0.2, 0.09, R, a);                                                 // ひざ
    dynPart(B, 0, 0.05, 0.3, 0.16, 0.05, 0.1, K, a);                                                  // はだしの足
  }
  dynPart(B, 0, tc + br, F.pose >= 2 ? -0.05 : 0, 0.21 * s, 0.26 * s, 0.13 * s, R, a);               // 胴
  const ay = tc - 0.03 + br;
  if (F.pose === 3) { dynPart(B, -0.2, 0.42, 0.12, 0.05, 0.055, 0.2, R, a); dynPart(B, 0.2, 0.42, 0.12, 0.05, 0.055, 0.2, R, a); }                    // ひざをかかえる腕
  else if (F.sling) { dynPart(B, -0.27 * s, ay, 0.02, 0.055 * s, 0.27 * s, 0.065 * s, R, a); dynPart(B, 0.2, ay - 0.04, 0.13, 0.06, 0.07, 0.17, F.sling, a); dynPart(B, 0.05, ay + 0.2, 0.1, 0.19, 0.02, 0.012, F.sling, a); }   // つった腕
  else { dynPart(B, -0.27 * s, ay, 0.02, 0.055 * s, 0.27 * s, 0.065 * s, R, a); dynPart(B, 0.27 * s, ay, 0.02, 0.055 * s, 0.27 * s, 0.065 * s, R, a); }
  if (F.apron) dynPart(B, 0, 0.78 * s, 0.146 * s, 0.16 * s, 0.4 * s, 0.01, F.apron, a);              // 前かけ
  if (F.cape) { dynPart(B, 0, tc + 0.2 * s, 0, 0.26 * s, 0.07 * s, 0.16 * s, F.cape, a); dynPart(B, 0, tc - 0.05, -0.145 * s, 0.22 * s, 0.3 * s, 0.012, F.cape, a); }   // 肩かけ
  // 頭（体とは別に、こちらを向く）
  const hc = tc + 0.405 * s + br, hs = s * (F.pose === 0 ? 1 : 1);
  dynPart(H, 0, hc, 0, 0.1 * hs, 0.115 * hs, 0.1 * hs, K, a);
  if (F.head === 'hood') dynPart(H, 0, hc + 0.035, -0.026, 0.126 * hs, 0.128 * hs, 0.114 * hs, F.hc, a);
  else if (F.head === 'scarf') { dynPart(H, 0, hc + 0.075, -0.012, 0.112 * hs, 0.055 * hs, 0.108 * hs, F.hc, a); dynPart(H, 0, hc + 0.02, -0.12, 0.05, 0.05, 0.03, F.hc, a); }
  else if (F.head === 'band') { dynPart(H, 0, hc + 0.1, -0.004, 0.106 * hs, 0.03 * hs, 0.106 * hs, [40, 32, 30], a); dynPart(H, 0, hc + 0.045, 0, 0.104 * hs, 0.032 * hs, 0.104 * hs, F.hc, a); }
  else { dynPart(H, 0, hc + 0.085, -0.014, 0.108 * hs, 0.045 * hs, 0.106 * hs, F.hc, a); dynPart(H, 0, hc - 0.01, -0.09, 0.104 * hs, 0.1 * hs, 0.022, F.hc, a); }
  if (F.beard) dynPart(H, 0, hc - 0.12 * hs, 0.085 * hs, 0.06 * hs, 0.075 * hs, 0.02, F.beard, a);
}
function escNpcDraw(time) {
  for (const n of ESC_NPC) {
    if (n.nobody || Math.abs(n.y - P.y) > 9 || Math.hypot(n.x - P.x, n.z - P.z) > 60) continue;
    escFig(n, time);
  }
}
// 光る部分：まだ話していない人の頭の上の「…」（いつもこちらを向く）、調べられる物の小さな光
function escNpcGlow(time) {
  const c = Math.cos(CAM.yaw), s = Math.sin(CAM.yaw);
  for (const n of ESC_NPC) {
    if ((ESC.tk & n.bit) || Math.abs(n.fy - P.y) > 3 || Math.hypot(n.x - P.x, n.z - P.z) > 16) continue;
    const y = n.y + n.hh + 0.42;
    for (let k = -1; k <= 1; k++) dynBox(n.x + c * k * 0.085, y + Math.max(0, Math.sin(time * 3.2 - k * 0.7)) * 0.035, n.z + s * k * 0.085, 0.02, 0.02, 0.006, CAM.yaw, [236, 226, 204], 255);
  }
  for (const l of ESC_LOOK) {
    if (Math.abs(l.y - P.y) > 2 || Math.hypot(l.x - P.x, l.z - P.z) > 7) continue;
    const k = 0.5 + 0.5 * Math.sin(time * 2.4 + l.x);
    dynBox(l.x, l.y + l.h + 0.16 + k * 0.03, l.z, 0.016, 0.016, 0.016, time * 1.6, [200 + Math.round(40 * k), 190, 150], 255);
  }
}
// 小地図：話せる人（まだ話していなければ、うすい緑の点。話したあとは、輪だけ）
function escNpcMini(g, X, Z, W, H) {
  for (const n of ESC_NPC) {
    if (Math.abs(n.fy - P.y) > 1.9) continue;
    const x = X(n.x), z = Z(n.z); if (x < 4 || z < 4 || x > W - 4 || z > H - 4) continue;
    g.lineWidth = 1.5; g.strokeStyle = '#0c140e';
    if (ESC.tk & n.bit) { g.strokeStyle = 'rgba(170,220,180,.7)'; g.beginPath(); g.arc(x, z, 3.2, 0, 7); g.stroke(); }
    else { g.fillStyle = '#bff0c8'; g.beginPath(); g.arc(x, z, 3.6, 0, 7); g.fill(); g.stroke(); }
  }
}

// ---------- 玉座の声（ひとつめの鍵を取ったあと。帝王は、声だけ）----------
function escVoiceTick(dt) {
  if (!(ESC.voiceT > 0)) return;
  ESC.voiceT -= dt;
  if (ESC.voiceT > 0) return;
  if (ESC.alert || ESC.lv >= 3 || ESC.hidden || ESC.carry) { ESC.voiceT = 0.8; return; }      // 追われているあいだは、待つ
  ESC.voiceT = 0;
  const near = Math.hypot(P.x - 119.75, P.z - 17.7) < 10 && Math.abs(P.y - 0.15) < 1.5;
  escTalkStart({ who: '声', at: near ? [119.75, 1.75, 17.7] : null, lines: [
    ['me', '帝国の印章……。これが、ひとつめ。'],
    ['', near ? '（だれもいない玉座のほうから、声がした）' : '（どこからともなく、声がした）'],
    ['v', '――それは、わたしの印だ。'],
    ['me', '……！　だれ……どこに、いるの。'],
    ['v', 'どこにでも。この城の灯りのとどくところなら。'],
    ['v', '幽閉の間は、空。扉は、こわされていない。――帳面に、そう書かせよう。'],
    ['me', 'あなたが……帝王。'],
    ['k', 'おまえが何を取ろうと、どこへ走ろうと、数は合う。出ていくものも、連れもどされるものも、同じ一行だ。'],
    ['me', 'わたしは、数ではありません。'],
    ['k', 'いいや。数えられぬものなど、この国には、もういない。……ひとつを、のぞいてな。'],
    ['k', '亥の刻だ。灯りを消せ。', () => escBlackout()],
    ['', '（鐘が鳴る。城じゅうの灯りが、いっせいに消えた）'],
  ], done: () => {
    ESC.ev |= 1; ESC.save();
    ESC.say(ESC_ME, '灯りが……。それに、この寒さは、なに。', '次は、研究棟の 4 階「機兵の工房」へ。暗い廊下で何かが近づいたら、動かない（戸棚の中なら、なおいい）');
  } });
}

// ---------- 調べられる物（E。読まなくても進める）----------
// x, y, z = 物のある場所（y は床）　h = 光のしるしの高さ　r = 近づく距離
const ESC_LOOK = [
  { x: 101.75, y: 10.95, z: 12.5, h: 0.85, r: 1.5, label: '置き手紙を読む',
    lines: () => [
      // 2026-12-08：「眠りの香も、置いていく」を、お守りの短刀の使い方に（短刀を返したのも、この手紙の主。作り手の解釈）
      ['置き手紙', '扉の鍵は、開けておいた。門の結界を解くには、三つの鍵がいる。執務室、機兵の工房、練兵場。月が沈む前に。お守りの短刀は、刃でなく、柄で使うこと。'],
      ['', '（署名は、ない）'],
      ['me', '……短刀を返してくれたのも、この人。だれなの……？　ううん、考えるのはあと。ここを、出なくちゃ。'],
    ],
    after: () => toast('見張りの背後で E（R）：短刀の柄で、眠らせる', '槍を振りかぶられたら R：受け流す。C でしゃがむと、気づかれにくい。F 石・G 煙玉・V 闇の外套。戸棚の前で E：隠れる') },
  { x: 98.95, y: 10.95, z: 13.3, h: 1.55, r: 1.3, label: '鏡を見る',
    lines: () => (ESC.ev & 1) ? [['', '（ひびの入った鏡。暗くて、何も映らない）'], ['', '（……鏡の奥を、何かが横切った気がした。ふり返っても、だれもいない）']]
      : [['', '（ひびの入った鏡。映っているはずの顔は、暗くて見えない）'], ['me', '……行ってきます。']] },
  { x: 98.8, y: 10.95, z: 16.6, h: 1.2, r: 1.3, label: '壁の鎖を見る',
    lines: () => [['', '（壁の鎖と、床のかせ。その横に、爪で刻んだ線がならんでいる。数えるのは、途中でやめたらしい）'], ['me', '……もう、数えなくていい。']] },
  { x: 119.75, y: 0.15, z: 17.7, h: 1.5, r: 2.0, label: '玉座を見る',
    lines: () => (ESC.ev & 1) ? [['', '（玉座には、だれもいない。座面は、氷のように冷たい）']] : [['', '（玉座には、だれもいない。それなのに、見られている気がする）']] },
  { x: 42, y: -4.2, z: 62.9, h: 1.6, r: 1.6, label: '碑を読む',
    lines: () => [['', '（帝国の碑。台座に、小さな字が、びっしりと刻まれている）'], ['碑文', '問うな。恐れよ。従え。――数えられぬものは、ここに無い。'], ['me', '……名前が、ひとつもない。数字ばかり。']] },
  { x: 139.0, y: 10.95, z: -15.3, h: 1.7, r: 1.5, label: 'つられた機兵を見る',
    lines: () => [['', '（鎖でつられた、作りかけの機兵。胸の中は、からっぽ）'], ['', '（……消えているはずの目が、こちらを向いた気がした）']] },
];
function escLookNear() {
  if (ESC.alert || ESC.hidden || ESC.carry) return null;
  let best = null, bd = 1e9;
  for (const l of ESC_LOOK) { const d = Math.hypot(P.x - l.x, P.z - l.z); if (d < l.r && d < bd && Math.abs(P.y - l.y) < 1.2) { bd = d; best = l; } }
  return best;
}
function escLookUse(l) { escTalkStart({ who: '', lines: l.lines, at: [l.x, l.y + l.h, l.z], done: l.after }); }

// ---------- 話せる人のまわりの物（城を建てるとき。屋内なので、日は当たらない）----------
function escTalkBuild() {
  const se = EXP; EXP = [0, 0, 0];
  try {
    const W = ESC_WOOD, I = ESC_IRON;
    { // 禁書庫：書見台・ひらいた帳面・ろうそく
      const x = 119.5, y = 10.95, z = 16.55;
      escK('wood', x - 0.26, y, z - 0.2, x + 0.26, y + 0.06, z + 0.2, W); escK('wood', x - 0.06, y + 0.06, z - 0.06, x + 0.06, y + 1.0, z + 0.06, W);
      escK('wood', x - 0.32, y + 1.0, z - 0.22, x + 0.32, y + 1.06, z + 0.22, W);
      escK('plain', x - 0.24, y + 1.06, z - 0.16, x + 0.24, y + 1.085, z + 0.16, [176, 160, 132]); escK('plain', x - 0.006, y + 1.085, z - 0.16, x + 0.006, y + 1.09, z + 0.16, [70, 50, 40]);
      escK('metal', x + 0.42, y, z - 0.03, x + 0.48, y + 1.15, z + 0.03, I); escK('metal', x + 0.36, y, z - 0.09, x + 0.54, y + 0.04, z + 0.09, I); escCandle(x + 0.45, y + 1.15, z);
      solid(x - 0.32, y, z - 0.22, x + 0.5, y + 1.06, z + 0.22);
    }
    { // 懺悔室：格子の小部屋（東南の角）。中に、ろうそくと、人の影
      const x0 = 103.45, x1 = 104.5, z0 = 15.6, z1 = 18.45, y = 0.15, h = 2.45, D = [44, 30, 26], zc = 17.0;
      escK('wood', x0, y, z0, x0 + 0.06, y + 0.95, z1, D); escK('wood', x0, y + 1.95, z0, x0 + 0.06, y + h, z1, D);
      escK('wood', x0, y + 0.95, z0, x0 + 0.06, y + 1.95, zc - 0.5, D); escK('wood', x0, y + 0.95, zc + 0.5, x0 + 0.06, y + 1.95, z1, D);
      for (let z = zc - 0.45; z < zc + 0.46; z += 0.1) escK('metal', x0 + 0.02, y + 0.95, z - 0.012, x0 + 0.045, y + 1.95, z + 0.012, I);       // 格子（たて）
      for (let yy = 1.1; yy < 1.9; yy += 0.2) escK('metal', x0 + 0.015, y + yy - 0.012, zc - 0.5, x0 + 0.05, y + yy + 0.012, zc + 0.5, I);      // 格子（よこ）
      escK('plain', x0 - 0.012, y + 0.9, zc - 0.56, x0 + 0.02, y + 0.95, zc + 0.56, ESC_GOLD); escK('plain', x0 - 0.012, y + 1.95, zc - 0.56, x0 + 0.02, y + 2.0, zc + 0.56, ESC_GOLD);
      escK('wood', x0, y, z0, x1, y + h, z0 + 0.06, D); escK('plain', x0 + 0.2, y + 0.02, z0 - 0.02, x1 - 0.15, y + 2.05, z0 - 0.005, ESC_CLOTH);
      escK('wood', x0 - 0.06, y + h, z0 - 0.06, x1, y + h + 0.08, z1, D);
      escK('plain', 103.95, y + 0.7, zc - 0.2, 104.3, y + 1.72, zc + 0.2, [14, 10, 14]);                                                       // 人の影
      box('lamp', 104.36, y + 1.2, zc + 0.3, 104.42, y + 1.34, zc + 0.36, { c: [255, 150, 70], ns: 1 });
      escK('wood', x0 - 0.5, y, zc - 0.4, x0 - 0.16, y + 0.2, zc + 0.4, W);                                                                     // ひざをつく台
      pic('embHi', x0 - 0.01, y + 2.22, zc, 'x-', 0.36);
      solid(x0, y, z0, x1, y + h, z1);
    }
    { // 療養室：寝台のわきの小卓と、ろうそく
      const y = 3.75;
      escK('wood', 136.64, y, 17.76, 136.94, y + 0.5, 18.06, W, 1); escCandle(136.79, y + 0.5, 17.9); escK('plain', 136.7, y + 0.5, 17.97, 136.78, y + 0.58, 18.03, [120, 110, 100]);
    }
    { // 兵の炊事場：なべ・パン・ろうそく
      const y = 0.93;
      escK('metal', 16.28, y, 7.95, 16.72, y + 0.26, 8.39, [38, 34, 36]); escK('plain', 16.32, y + 0.26, 7.99, 16.68, y + 0.265, 8.35, [70, 30, 20]);
      escK('metal', 16.7, y + 0.2, 8.15, 17.0, y + 0.23, 8.19, I);                                                                              // ひしゃく
      escK('plain', 15.86, y, 7.82, 16.1, y + 0.08, 7.98, [150, 110, 70]); escK('plain', 15.92, y, 8.05, 16.12, y + 0.07, 8.2, [140, 100, 64]);
      escCandle(17.16, y, 7.86);
    }
    { // 見習いの錬成室：台の上の布と、みがきかけの「視る石」
      const y = 8.13;
      escK('plain', 102.2, y, -19.3, 103.3, y + 0.006, -18.7, [60, 16, 24]);
      for (const [x, z, on] of [[102.45, -19.0, 1], [102.75, -19.12, 0], [103.02, -18.92, 1], [102.9, -18.8, 0]]) box('lamp', x - 0.04, y + 0.006, z - 0.04, x + 0.04, y + 0.07, z + 0.04, { c: on ? [200, 36, 30] : [70, 16, 14], ns: 1 });
      escCandle(103.36, y, -18.72);
    }
    { // 教練長の部屋：腰かけ・小卓・水差し・壁に立てかけた槍
      const y = 0.45;
      escK('wood', 111.27, y, 84.77, 111.73, y + 0.45, 85.23, W, 1);
      escK('wood', 112.05, y, 84.2, 112.55, y + 0.6, 84.7, W, 1); escK('plain', 112.2, y + 0.6, 84.36, 112.34, y + 0.84, 84.5, [120, 110, 100]); escCandle(112.44, y + 0.6, 84.3);
    }
    { // 水牢：西の壁ぎわの檻
      const x0 = 87.15, x1 = 88.75, z0 = 108.3, z1 = 110.1, y = -2.85, h = 2.1;
      for (let z = z0; z < z1 + 0.01; z += 0.15) escK('metal', x1 - 0.02, y, z - 0.02, x1 + 0.02, y + h, z + 0.02, I);
      for (let x = x0; x < x1 - 0.05; x += 0.2) for (const z of [z0, z1]) escK('metal', x - 0.02, y, z - 0.02, x + 0.02, y + h, z + 0.02, I);
      for (const yy of [0.05, 1.05, h]) { escK('metal', x1 - 0.03, y + yy - 0.03, z0, x1 + 0.03, y + yy + 0.03, z1, I); for (const z of [z0, z1]) escK('metal', x0, y + yy - 0.03, z - 0.03, x1, y + yy + 0.03, z + 0.03, I); }
      escK('metal', x0, y + h, z0, x1, y + h + 0.03, z1, [30, 26, 28]);
      escK('plain', 88.3, y, 109.75, 88.5, y + 0.07, 109.95, [60, 56, 58]);                                                                     // からの椀
      solid(x0, y, z0, x1, y + h, z1);
    }
  } finally { EXP = se; }
}
