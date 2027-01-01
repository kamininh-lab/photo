'use strict';
// ============================================================
//  k_steps.js : 場面のならび（序 → 五つの灯 → 大機兵）。会話と、二人の仕掛け
//    STEPS の 1 つ = { id, ch 章(0..6), cp:[x,y,z,向き°] 記録する場所, lamps ともっている灯の数, tod 時刻, obj:[目的, そえ書き], at 目的の場所（関数か [x,y,z]）,
//                      on(f, re) はじまったとき, tick(f, dt) 毎コマ（true で次へ）, evt(名前, 値, f) できごと, off(f) 終わるとき, fin(f) true で次へ }
//    f は、その場面だけの入れ物。re = 記録からやり直したとき
//  だれ = K 紅・A 蒼・S 昔の四角（校内放送）。台詞は、この作品のために書いた案
// ============================================================
const NEWH = o => Object.assign({ st: 'born', lock: 1 }, o || {});
const seenAny = tag => foesOf(tag).some(q => q.st === 'fight');
// 二人で断つ印：T = 印の場所 [紅, 蒼]、A = 立つ所 [[x,z,向き°], …]、y = 床
function sealObj(T, A, y, ok, then, line) {
  sealSet(T, true); const go = () => { delObj('in0'); delObj('in1'); vqClear(); pairCut(A, y, then, line); };
  T.forEach((p, i) => addObj({ id: 'in' + i, x: p[0], y: y + 1.0, z: p[2], r: 2.5, cone: 1.4, pri: 1.1, label: '二人で、印を断つ', ok: () => ok() && FG.war === 0 && !mateH().PL.dead, on: go }));
}
// 弓道場の けいこ：三脚の上の望遠レンズ・風の中の金の輪・ひと組の見張り灯
const TOSHO = [99.35, 13.7, 15], RENZ = [144.4, HY + 1.30, 76.6], KINZ = 103.4, HITO = [[144.6, -1.9, 97], [148.2, -1.9, 97]];
const kinRing = i => i ? [147.1 + 1.15 * Math.sin(ST.t * 0.75), LOW + 1.85] : [145.0, LOW + 1.55];
function hiToh(re) { for (let i = 0; i < 2; i++) { if (foesOf('mt').some(q => q.hi === i)) continue; const p = HITO[i], q = squad('mt', [['l', p[0], p[1], p[2], 0, { st: 'post', blind: 1 }]])[0]; q.hi = i; fxSpark(p[0], p[1], p[2], re ? 14 : 24, [255, 190, 120], 3); fxLight(p[0], p[1], p[2], 5, [2.4, 1.2, 0.5], 0.5); } }
function renzObj(f) {
  hudObj('望遠レンズを、弓に付ける', '三脚の上'); say([['S', 'smile', '……あ。三脚に、レンズが のったままだ。\n写真部の、ぼくの。'], ['K', 'wonder', '使っていいの！？'], ['S', 'smile', '弓に、付けてみて。……遠くが、見えるはず。']]);
  addObj({ id: 'renz', x: RENZ[0], y: RENZ[1], z: RENZ[2], r: 2.1, cone: 1.3, pri: 1, label: '望遠レンズを、弓に付ける', draw: pickDraw('tele', 2.2, [150, 210, 255]), on: () => { delObj('renz'); SH.lens = 1; sfx('lens'); hudKeys(); fxSpark(RENZ[0], RENZ[1], RENZ[2], 30, [170, 220, 255], 4); hudBig('手に入れた', '望遠レンズ', '遠くの的を、のぞいて射る', 2); f.got = 1; } });
}
const STEPS = [
  // ===== 序：あの日の、昼休み =====
  {
    id: 'gate', ch: 0, cp: [44.9, LOW, 59.4, -14], lamps: 0, tod: 0.08, obj: ['帝国の兵を、しりぞける', ''], at: () => nearFoe('first'),
    on(f, re) { f.k = 0; hudObj(''); if (!re || SM.first) { SM.first = 0; openingScene(() => { f.k = 1; }); } else f.k = 1; },
    tick(f, dt) {
      if (f.k === 1) {
        f.k = 2; f.n = 2; hudBig('第6章　第1話', '奪われた光', 'あの日の、昼休み', 1); hudObj('帝国の兵を、しりぞける', ''); squad('first', [['h', 39.6, LOW, 56.2, 110, NEWH({ hp: 40 })], ['h', 49.8, LOW, 55.6, -110, NEWH({ hp: 40 })]]);
        say([['K', 'anger', 'じゃま、しないで！'], ['A', 'cool', '二体だけ。……おちついて、ね。']]); tipOnce('move', '動く・見る', '{move} で走り、{look} で見まわす。'); tipOnce('atk', '打つ', '{atk} で打つ。つづけて押すと、三連撃。');
      }
      const n = foesOf('first').length; if (f.k === 2 && n < f.n) { f.n = n; tipOnce('swap', '入れかわる', 'いつでも、紅と蒼を入れかえられるよ。動かしていない方も、いっしょに戦う。', 'swap'); }
      if (f.k === 2 && !n) { f.k = 3; f.w = 1.3; } if (f.k === 3) { f.w -= dt; return f.w <= 0; }
    },
  },
  {
    id: 'gym', ch: 0, cp: [46.6, LOW, 60, 70], lamps: 0, tod: 0.06, obj: ['第1体育館へ', '光のつぶが、道をしめす'], at: [97.6, HY, 86.2],
    on(f, re) {
      foeClear('first'); if (re) return say([['S', 'smile', 'いちばん近い灯は、体育館。……気をつけて。']]);
      say([['S', 'smile', '……あー、あー。聞こえる？'], ['K', 'surprise', '四角！？　どこから！？'], ['S', 'smile', '放送室。スピーカーは、マイクにもなるんだ。'], ['S', 'smile', 'すごいね、二人とも。……ほんとに、演劇部？'], ['A', 'wry', '……そういう、お芝居なの。'], ['S', 'serious', 'いちばん近い灯は、体育館。……気をつけて。'], ['K', 'resolve', 'よーし。かけっこだ！']]);
      tipOnce('goal', '目的のしるし', '金色のしるしと、床を走る光のつぶが、つぎの場所をしめす。{map} で地図。'); tipOnce('codec', '四角と、通信', 'で、いつでも 四角と話せる。どうすればいいか、敵のこと、この学園のこと。こまったら、聞いてみよう。', 'codec');
    },
    tick: () => P.x > 95.4 && P.z > 78 && P.z < 95 && P.y < -3,
  },
  {
    id: 'sneak', ch: 0, cp: [98.6, HY, 86.2, 90], lamps: 0, tod: 0.05, obj: ['見つからずに、剣道場へ', '{crouch} でしゃがむと、見つかりにくい'], at: [126.7, HY, 79.8],
    on(f) {
      veilSet('st1', true, true); veilSet('st2', true, true); veilSet('kendo', false, true); alOn({ rein: [[107.6, HY, 80.6, 0, '玄関']], max: 1 });
      squad('hall', [['h', 109, HY, 60, 90, { path: way([[109, 60.5, 1.8, 90], [121.5, 60.5, 1.8, -90]]), seeK: 0.72 }], ['h', 134, HY, 68, -90, { path: way([[134, 68, 2.6, 0], [125.4, 68, 2.4, -60]]), seeK: 0.72 }], ['h', 117, HY, 46, 90, { path: way([[117, 46, 2], [133, 46, 2]]), seeK: 0.72 }], ['h', 126.9, HY, 76.8, 0, { st: 'post', seeK: 0.72 }]]);
      say([['S', 'serious', 'ホールに、よろいが四体。いまは、見つからない方がいい。'], ['K', 'wonder', 'え、倒しちゃだめ？'], ['A', 'smile', 'まずは、奥の剣道場へ。……しゃがんで、ね？'], ['S', 'smile', '焦らないで。まず、足もとを見て。'], ['K', 'blank', '四角みたいなこと言う……あ。'], ['A', 'tease', 'ふふ。四角だもん。']]);
      tipOnce('sneak', 'かくれて進む', '{crouch} でしゃがむ。二人の姿も足音も、小さくなる。黄色い「？」が赤い「！」になる前に、はなれよう。'); tipOnce('rdr', 'よろいの、見ている所', '右下の丸い地図の、水色の所に入ると見つかる。しゃがむと小さくなり、壁や物のかげでは とぎれる。');
    },
    tick(f) {
      if (!f.kd && AL.ph === 0 && FG.war === 0 && near(123.8, HY, 75.4, 5.5)) { f.kd = 1; say([['S', 'serious', '戸の前に、一体。\n……青い台に 張りついて、たたいてみて。'], ['A', 'smile', '音の方へ、さそうんだね。'], ['K', 'grin', 'で、反対がわから、するっと！']], { pr: 2 }); tipOnce('wall0', '張りついて、たたく', 'で しゃがんで、台や壁へ そのまま おしつづけると、張りつく。{atk} でたたいて、音で さそおう。', 'crouch'); }
      if (FG.war > 0 && !f.run) { f.run = 1; say([['A', 'surprise', '見つかっちゃった！'], ['K', 'serious', 'こっち！　奥の部屋へ！']], { pr: 2 }); } return P.z > 78.9 && P.x > 122 && P.x < 131.6 && P.y < -3;
    },
    off() { alOff(); },
  },
  {
    id: 'drill', ch: 0, cp: [126.7, HY, 80.0, 180], lamps: 0, tod: 0.06, obj: ['剣道場で、かまえる', ''], at: null,
    on(f) { f.k = 0; f.w = 4.2; veilSet('kendo', true); foeClear('hall'); say([['S', 'smile', 'そこなら、入ってこられない。ひと息ついて。'], ['K', 'grin', 'ありがと、四角！']]); },
    evt(n, v, f) { if ((n === 'guard' || n === 'parry') && f.k === 1) f.gd = 1; if (n === 'link') f.lk = 1; },
    tick(f, dt) {
      if (f.k === 0) { f.w -= dt; if (f.w <= 0) { f.k = 1; f.t1 = f.t; say([['S', 'shout', '――ごめん。来る！'], ['A', 'awaken', '受けて、はじき返そう！']], { pr: 2 }); hudObj('相手の打ちを、受ける', '{guard} をおす'); f.e = squad('drill', [['h', 126.7, HY, 90.8, 0, NEWH()]])[0]; tipOnce('guard', '受ける・はじき返す', '{guard} で受ける。打たれる輪が青白くちぢんだ瞬間に受けると、はじき返せる。相手は大きくよろけるよ。'); } }
      else if (f.k === 1) { if (!f.gd && f.t - f.t1 < 24 && foeAlive(f.e) && f.e.hp < 26) f.e.hp = 26; if (!foesOf('drill').length) { f.k = 2; f.w = 1.8; tipClear(); say([['K', 'grin', 'へへっ。どんなもんだい！']]); } }
      else if (f.k === 2) { f.w -= dt; if (f.w <= 0) { f.k = 3; SH.ki = 100; hudObj('囲んだ兵を、まとめて斬る', '{issen} で「紅蒼交錯」'); squad('drill', [[126.6, 92.6, 0], [123.4, 88.8, 60], [130.0, 88.8, -60], [123.6, 82.6, 110], [130.0, 82.6, -110]].map(q => ['h', q[0], HY, q[1], q[2], NEWH({ hp: 46 })])); say([['A', 'cool', '囲まれたね。'], ['K', 'resolve', 'なら、いつもの！'], ['A', 'smile', 'うん。合わせるよ。']], { pr: 2 }); tipOnce('issen', '紅蒼交錯', '打つ・はじき返す・かわすで、気合がたまる。いっぱいになったら、二人でかけぬけて、まわりをまとめて斬る。', 'issen'); } }
      else if (f.k === 3) { if (!foesOf('drill').length) { f.k = 4; f.w = 5.2; tipClear(); say(f.lk ? [['K', 'joy', 'へへっ！　決まったー！'], ['S', 'smile', '……いまの、どうやるの。'], ['A', 'tease', 'ふふっ。ひみつ。']] : [['K', 'grin', 'よーし、かたづいた！'], ['S', 'smile', '……ほんとに、強いんだね。']], { pr: 2 }); } }
      else { f.w -= dt; return f.w <= 0; }
    },
  },
  {
    id: 'hall', ch: 0, cp: [126.7, HY, 80.6, 0], lamps: 0, tod: 0.1, obj: ['ホールの兵を、しずめる', 'のこり 3'], at: f => f.done ? [117.5, TERRACE, 41.2] : nearFoe('hall'),
    on(f) {
      veilSet('kendo', false); veilSet('st1', true, true); veilSet('st2', true, true); foeClear('drill'); alOn({ rein: [[107.6, HY, 80.6, 0, '玄関']], max: 1 });
      squad('hall', [['h', 124.5, HY, 72.5, 0, { st: 'post', seeK: 0.8 }], ['h', 112, HY, 61, 90, { path: way([[110, 61, 2, 90], [122, 61, 2, -90]]) }], ['h', 118, HY, 47, 90, { path: way([[117, 47, 2, 180], [133, 47, 2, 180]]) }]]);
      say([['A', 'smile', 'こんどは、こっちの番だね。'], ['S', 'serious', '戸の前に、背中を向けた よろいがいる。'], ['S', 'smile', 'うしろから、胸の火に 手をかざすと……しばらく、眠るみたい。'], ['K', 'wonder', 'たおさなくても、いいんだ？'], ['A', 'smile', 'しずかに、ね。']]);
      tipOnce('ippon', 'うしろから、そっと', '気づいていない兵のうしろへ、しゃがんで近づく。{act} で眠らせるか、{atk} の一撃でたおそう。'); tipOnce('heavy', 'ためうち', '{atk} を長くおして、はなす。重い一撃で、受けもくずす。');
    },
    evt(n, v, f) {
      if (n === 'nap' && v2(v, 'hall') && !f.np) { f.np = 1; say([['K', 'joy', '……ねた！'], ['S', 'serious', '仲間に見つかると、起こされる。\n用具入れに、かくして。'], ['K', 'grin', 'おかたづけ、だね！']], { pr: 2 }); }
      if (n === 'stash' && v2(v, 'hall') && !f.sh) { f.sh = 1; say([['A', 'smile', '……おやすみなさい。'], ['S', 'smile', '用具入れも、びっくりしてると思う。']], { pr: 2 }); }
    },
    tick(f) {
      const n = liveN('hall'); if (!f.done) { cntObj(f, 'ホールの兵を、しずめる', n); if (!n && FG.war === 0) { f.done = 1; for (const q of foesOf('hall')) if (q.st === 'nap') q.nt = 1e9; alOff(); veilSet('st1', false); veilSet('st2', false); hudObj('階段で、アリーナへ', ''); say([['S', 'smile', '階段の とばりが、消えた。上は、アリーナだよ。'], ['K', 'smile', 'バスケのゴール、まだ あるかな。']]); } }
      return f.done && P.y > -0.4 && inBox(100, 38, 142, 78, TERRACE);
    },
    off() { alOff(); },
  },
  // ===== 一の灯：朝の体育館 =====
  {
    id: 'arena', ch: 1, cp: [118.2, TERRACE, 41.2, 150], lamps: 0, tod: 0.18, obj: ['ステージの灯へ', ''], at: f => f.w > 2 ? [137.6, TERRACE + 1, 58] : [126, TERRACE, 57],
    on(f) {
      foeClear('hall'); f.w = -1; f.g = 0; chapBig(1); veilSet('stg', true, true); cageSet(DR.lamp1, true); say([['S', 'serious', 'ステージの上に、灯がある。……でも、待ちぶせだ。'], ['K', 'grin', '見えてるなら、待ちぶせじゃないよ！']]);
      squad('arena', [['h', 131, TERRACE, 55, -90, { st: 'post', seeK: 0.9 }], ['h', 131, TERRACE, 61, -90, { st: 'post', seeK: 0.9 }]]);
      sealObj([[139.0, TERRACE + 2.1, 53.6], [139.0, TERRACE + 2.1, 62.4]], [[137.55, 53.6, 90], [137.55, 62.4, 90]], TERRACE + 1, () => f.w > 2, () => { cageSet(null, false); hudObj('灯に、手をかざす', 'ステージの上'); lampObj(0, () => lampTalk(0, f)); }, [['K', 'cheer', 'いくよ、蒼！　せーのっ！']]);
    },
    evt(n, v, f) { if (n === 'alert' && f.w < 0) f.go = 1; },
    tick(f, dt) {
      const S = (x, z, a, k) => [k || 'h', x, TERRACE, z, a, NEWH()];
      if (f.w < 0) {      // とばりは、先頭が中へ入ってから張る（外のうちに張ると、締め出されて進めない）。外にのこった相棒と兵も、中へ入れる
        const inA = q => q.x > 113.7 && q.x < 135.6 && q.z > 41.0 && q.z < 76.4 && Math.abs(q.y - TERRACE) < 2.4, L = [S(120, 68, 0)]; if (!(f.go && inA(P)) && !(inBox(114, 46, 135.6, 72, TERRACE) && Math.hypot(P.x - 128, P.z - 58) < 15)) return false;
        f.w = 0; for (const k of ['aN', 'aS', 'aW']) veilSet(k, true); hudObj('兵を、しりぞける', '一の組'); say([['A', 'awaken', 'とじこめられた。……ひとりずつ、ね。']], { pr: 2 });
        for (const g of foesOf('arena')) if (inA(g)) foeAlert(g, 0); else { if (!foeOut(g)) L.push([g.k, g.home[0], TERRACE, g.home[2], -90, NEWH({ hp: g.hp })]); g.st = 'dead'; g.off = true; g.gone = 1; }
        if (!inA(mateH().P)) mateNear(mateH(), true); squad('arena', L); tipOnce('dodge', 'かわす', '敵が近いとき、動きながら {jump}。打たれる直前によけると、時がゆっくりになる。'); return false;
      }
      if (f.w > 2) return false; const n = foesOf('arena').length; if (n > 0) { f.g = 0; return false; }
      f.g += dt; if (f.g < 1.5) return false; f.g = 0; f.w++;
      if (f.w === 1) { hudObj('兵を、しりぞける', '二の組'); say([['K', 'surprise', 'まだ来るの！？']]); squad('arena', [S(118, 46, 180), S(132, 46, 180), S(118, 71, 0), S(132, 71, 0), S(116, 58, 90)]); }
      else if (f.w === 2) { hudObj('帝国の隊長を、しりぞける', '三の組'); say([['S', 'serious', '旗を背おってる。……隊長かな。受けが、かたそうだ。'], ['K', 'resolve', 'かたいなら、ためうちだね！']], { pr: 2 }); squad('arena', [S(132, 58, -90, 'c'), S(124, 46, 180), S(124, 71, 0), S(116, 52, 90), S(116, 64, 90)]); }
      else { for (const k of ['aN', 'aS', 'aW', 'stg']) veilSet(k, false); hudObj('紅と蒼の印を、同時に断つ', 'ステージの上'); say([['S', 'serious', '灯が、二つの印で しばられてる。\n同時に 切らないと、ほどけない。'], ['K', 'grin', '二つ同時？　得意だよ！']]); f.w = 3; }
    },
    off() { for (const k of ['aN', 'aS', 'aW', 'stg']) veilSet(k, false); sealSet(null, false); delObj('in0'); delObj('in1'); cageSet(null, false); }, fin: f => f.end,
  },
  {
    id: 'bow', ch: 1, cp: [133.4, TERRACE, 58, -90], lamps: 1, tod: 0.4, obj: ['弓道場へ', 'ピロティを ぬけて、東の階段へ'], at: f => f.k ? [RENZ[0], HY, RENZ[2] - 0.7] : P.y > -0.9 && !(P.x > 100 && P.z < 38) ? [102.6, -1.25, 27.3] : [146.4, HY, 73.2],      // 遠いので、まず 3号館のピロティまで
    on(f) {
      f.k = 0; alOn({ rein: [[99.5, -1.25, 26, 90, '西の段']], max: 1 }); say([['S', 'serious', '弓道場にも、光が のこってる。……青い、きれいな光だ。'], ['A', 'puzzled', '青い光……。行ってみよう。']]);
      squad('pil', [['h', 121, -1.25, 29, 90, { path: way([[112, 29.5, 1.6], [133, 29.5, 1.6]]) }], ['h', 133, -1.25, 31.6, -90, { path: way([[134, 31.6, 1.8], [116, 31.6, 1.8]]) }]]);
      const p = DR.bow; addObj({ id: 'yumi', x: p[0], y: p[1], z: p[2], r: 2.1, cone: 1.3, pri: 1, label: '青い光に、ふれる', draw: (o, dt) => { const c = [150, 210, 255]; prop('yumi', mM(mT(p[0], p[1] + 0.05 * Math.sin(o.t * 1.6), p[2]), mY(o.t * 0.6), mS(0.95)), { gc: c, glow: 2.6, rim: 0.6 }); pickGlow(p[0], p[1], p[2], dt, 1.3); }, on: () => { const e = () => { delObj('yumi'); f.k = 1; renzObj(f); }; e.got = () => { delObj('yumi'); SH.hasB = true; SH.arr = SH.arrM; }; bowScene(p, HY, e); } });
    },
    tick(f) { if (!f.sky && P.y > 0.2 && P.x < 95 && P.z < 74) { f.sky = 1; say([['K', 'serious', 'あの大きいの……ねむってる？'], ['S', 'serious', '光を ためこんでるみたい。……いまは、近づかないで。']]); } return f.got; },
    off() { alOff(); delObj('renz'); foeClear('pil'); },
  },
  {
    id: 'mato', ch: 1, cp: [146.4, HY, 75.4, 180], lamps: 1, tod: 0.5, obj: ['色の的を、四つ射る', 'あと 4'], at: f => f.k === 3 ? [146.4, LOW, 84] : null,
    on(f, re) {
      f.k = 0; f.hit = [0, 0, 0, 0]; f.n = 0; f.g = [0, 0]; f.rt = 0; f.w = 0; SH.arr = SH.arrM; for (const h of H) h.PL.wep = 2; hudKeys(); tipClear(); tipOnce('bow', '弓を射る', '{atk} を長くおして引きしぼり、はなして射る。遠いほど、少し上をねらう。'); tipOnce('lens0', '望遠レンズ', 'で、遠くをのぞく。ならんだ細い線が、距離の目もり。ひとつで、25 メートル。{zoom} で、倍率。', 'lens');
      say(re ? [['S', 'smile', '的は、南のはし。……おちついて。']] : [['K', 'surprise', '武器が、弓になった！'], ['A', 'smile', '金作原の森と、おなじだね。……青い月の光だ。'], ['S', 'smile', '的が、二人の色に なってる。赤は紅い人、青は青い人、かな。'], ['K', 'wry', '紅い人……。うん、そう！'], ['S', 'smile', 'レンズは、のぞくと 遠くが大きく見える。……使ってみて。']]);
      addObj({ id: 'mato', x: 146.4, y: HY, z: 88, r: 0.01, off: true, far: 60, draw: o => {
        if (f.k === 0) for (let i = 0; i < 4; i++) if (!f.hit[i]) { const k = 1 + 0.10 * Math.sin(o.t * 3 + i), c = H[i % 2].c; prop('wa', mM(mT(144.0 + 1.6 * i, LOW + 0.63, 104.05), mS(1.25 * k, 1.25 * k, 1)), { gc: c, glow: 2.2 }); fxAdd({ x: 144.0 + 1.6 * i, y: LOW + 0.63, z: 103.9, k: 0, s: 0.9, s1: 0.9, l: 0.05, c, a: 0.30 }); }
        if (f.k === 1) for (let i = 0; i < 2; i++) if (!f.g[i]) { const q = kinRing(i), c = [255, 214, 110]; for (const s of [1.15, 0.62]) prop('wa', mM(mT(q[0], q[1], KINZ), mZ(o.t * (s > 1 ? 0.7 : -1.1)), mS(s, s, 1)), { gc: c, glow: 2.6 }); fxAdd({ x: q[0], y: q[1], z: KINZ - 0.1, k: 0, s: 0.8, s1: 0.8, l: 0.05, c, a: 0.32 }); }
      } });
    },
    evt(n, a, f) {
      if (n === 'stick' && f.k === 0 && f.n < 4 && a.z > 103.3) { for (let i = 0; i < 4; i++) if (!f.hit[i] && Math.hypot(a.x - (144.0 + 1.6 * i), a.y - (LOW + 0.63)) < 0.62) {
        if ((a.who === undefined ? (a.c === H[1].c ? 1 : 0) : a.who) !== i % 2) { sfx('wrong'); f.ng = (f.ng || 0) + 1; toast('それは、' + H[i % 2].nm + 'の的', '入れかわって、射ってみよう'); tipOnce('mato2', '入れかわって射る', 'で、' + H[i % 2].nm + 'に入れかわれるよ。赤い輪は紅、青い輪は蒼の矢で。', 'swap'); break; }
        f.hit[i] = 1; f.n++; sfx('right'); hudShout(['', 'あたり！', '二つめ！', '三つめ！', '全部あたり！'][f.n], f.n === 4 ? 2 : 1); hudObj('色の的を、四つ射る', 'あと ' + (4 - f.n)); if (f.n === 4) f.w = 1.3; break; } }
      else if (n === 'stick' && f.k === 1 && f.w <= 0 && a.z > KINZ - 0.3 && a.vz > 1) {
        const u = (a.z - KINZ) / a.vz, x = a.x - a.vx * u, y = a.y - a.vy * u; let ok = 0; for (let i = 0; i < 2; i++) { const q = kinRing(i); if (f.g[i] || Math.hypot(x - q[0], y - q[1]) > 0.60) continue; ok = f.g[i] = 1; fxAdd({ x: q[0], y: q[1], z: KINZ - 0.1, k: 1, s: 0.3, s1: 2.6, l: 0.5, c: [255, 220, 130], a: 1 }); fxSpark(q[0], q[1], KINZ - 0.1, 24, [255, 226, 150], 5); }
        if (ok) { const m = 2 - f.g[0] - f.g[1]; sfx('right'); hudShout(m ? 'あたり！' : '風も、味方！', m ? 1 : 2); hudObj('風の中の、金の輪を射る', 'あと ' + m); if (!m) f.w = 1.3; } else if (++f.mis === 2) say([['A', 'smile', '右へ流れるなら、左をねらうんだね。']], { pr: 2 });
      }
      if (n === 'kill' && f.k === 2 && v2(a, 'mt')) { if (foesOf('mt').length) { f.rt = 3.0; hudObj('二つを、同時に 射おとす', 'いま！　もう ひとつも！'); } else { f.rt = 0; f.w = 1.4; hudShout('同時！', 2); sfx('right'); } }
      if (n === 'am' && a === 1 && f.k === 3) { f.k = 4; f.w = 4.6; hudObj(''); tipClear(); tipOnce('nemu', '眠りの矢', 'のぞいているときに {am} で、矢の種類をかえる。眠りの矢は、音もなく眠らせる。頭なら、すぐに。'); say([['K', 'joy', 'いたくない矢、だね！'], ['A', 'smile', 'うん。……やさしくて、いいね。']], { pr: 2 }); }
    },
    tick(f, dt) {
      if (SH.arr < 4 && f.k < 3) SH.arr = 10;                 // けいこなので、矢はなくならない
      if (f.k === 2 && f.rt > 0) { f.rt -= dt; if (f.rt <= 0) { sfx('lamp0'); f.re = (f.re || 0) + 1; hiToh(true); hudObj('二つを、同時に 射おとす', ''); if (f.re === 1) say([['S', 'serious', '片方だけ けすと、もう片方が ともしなおすんだ。'], ['K', 'cheer', 'じゃあ、せーの！　だね！']], { pr: 2 }); tipOnce('pair', '二人で、同時に', 'のぞいて 片方をまんなかに入れ、{swap} で相棒にたのむ。もう片方をねらって射ると、同時に はなれる。'); } }
      if (f.w > 0) {
        f.w -= dt; if (f.w > 0) return false; f.w = 0;
        tipClear(); if (f.k === 0) { f.k = 1; f.mis = 0; windSet(5, 90); hudObj('風の中の、金の輪を射る', 'あと 2'); say([['S', 'smile', '窓から、横風が 入ってる。\n……小さな矢じるしが、風の向き。'], ['K', 'grin', '風のぶんだけ、ずらすんだね！']], { pr: 2 }); tipOnce('kaze', '風を読む', 'のぞくと、上に 風の向きと強さ。矢は、風下へ流れる。遠いほど、大きく。横の目もりで、ずらしてねらおう。'); }
        else if (f.k === 1) { f.k = 2; windSet(0, 0); delObj('mato'); hiToh(); hudObj('二つを、同時に 射おとす', ''); say([['S', 'shout', '帝国の、見張り灯だ！　二つで、ひと組みたい。'], ['K', 'grin', 'ちょうどいい的！']], { pr: 2 }); }
        else if (f.k === 2) { f.k = 3; amObj('nem', 1, 3, 146.4, LOW, 84); hudObj('青い矢を、ひろう', '矢道の、まんなか'); fxLight(146.4, LOW + 1, 84, 8, [0.8, 1.0, 2.6], 0.9); sfx('omoi'); say([['S', 'smile', '灯の火が、矢に 宿った。……青いのは、眠りの火だ。']], { pr: 2 }); }
        else if (f.k === 4) return true;
      }
    },
    off() { windSet(0, 0); delObj('mato'); delObj('nem'); foeClear('mt'); },
  },
  // ===== 二の灯：まなびの廊下 =====
  {
    id: 'toschool', ch: 2, cp: [90.6, TERRACE, 41.0, 0], lamps: 1, tod: 0.75, obj: ['1号館へ', ''], at: [86.2, 0.15, 1.6],
    on() { chapBig(2); alOn({ rein: [[86.4, 0.15, 1.6, 90, '1号館の廊下']], max: 1 }); kanAdd(91.2, 2.75, 10.2, 180, { w: 60 }); kanAdd(88.3, 2.7, 1.5, 90, { w: 50, ph: 1 }); tipOnce('kan', '監視の灯', '首をふる、青い光。照らされると、よろいに知られる。むこうを向くまで待つか、矢 1 本で こわそう。'); say([['S', 'smile', 'つぎは、1号館。灯は、三階の 3年3組だ。'], ['K', 'joy', '三階！　廊下、走っていい！？'], ['A', 'smile', 'ふふ。……今日だけ、ね。']]); squad('mon', [['h', 93, 0, 17, 180, { st: 'post' }], ['h', 91, 0, 9, 180, { path: way([[91.5, 10, 2, 180], [92, 3, 1.6]]) }], ['l', 93.5, 2.5, 19.5, 150], ['l', 90.5, 2.6, 14, 150]]); tipOnce('far', '遠くからねらう', '気づかれる前に、弓で頭をねらうと大きくきく。見張り灯は、一矢でおちる。'); },
    tick: () => P.x < 87.4 && P.x > 80 && P.z > 0 && P.z < 3.2 && P.y < 1 && P.y > -0.5,
    off() { alOff(); foeClear('kan'); },
  },
  {
    id: 'cor1', ch: 2, cp: [86.4, 0.15, 1.6, -90], lamps: 1, tod: 0.95, obj: ['西の階段から、三階へ', '監視の灯と、光の糸に 気をつけて'], at: f => P.y > 2.4 ? [30.4, FY(3), 1.5] : f.open ? [30.0, FY(2), 5] : [30.0, 0.15, 1.7],
    on(f) {
      const y = 0.15; foeClear('mon'); veilSet('e1', true, true); shutSet('w0', true, true); alOn({ rein: [[86.2, y, 1.6, -90, '昇降口']], max: 1 });
      say([['S', 'serious', '東の階段は、とばりで ふさがれてる。廊下の先の、西の階段へ。'], ['S', 'serious', '監視の灯と、光の糸も ある。\n……1-C の配電盤で、まとめて切れるよ。'], ['A', 'smile', '見つかりそうなら、教室の 用具入れだね。'], ['K', 'cheer', 'かくれんぼなら、まかせて！']]);
      squad('c1', [['h', 68, y, 1.2, -90, { path: way([[70, 1.2, 1.8, 90], [57, 1.2, 1.8, -90]]) }], ['h', 52, y, 1.9, -90, { path: way([[54, 1.9, 2.0, 90], [46, 1.9, 1.8, -90]]) }], ['c', 40, y, 1.5, 90, { path: way([[42, 1.5, 2.2, 90], [35, 1.5, 2.2, 180]]) }]]);
      kanAdd(75.2, 2.85, 0.2, 180, { w: 62, v: 0.6, g: 'c', see: 10 }); kanAdd(47.5, 2.85, 0.2, 180, { w: 60, v: 0.5, ph: 1.2 }); itoAdd([61, 1.50, 0.12], [61, 1.50, 2.88], { g: 'c' }); itoAdd([60.2, 0.60, 0.12], [60.2, 0.60, 2.88], { g: 'c' });
      haidenAdd('hai', 64.12, y, 7, 90, 'c', () => say([['K', 'joy', 'きえたー！'], ['S', 'smile', '……ありがとう。廊下の まんなかを、とおれるよ。']], { pr: 2 })); danObj('dan1', 'kate', 53.4, y, 4.2, 20); madoAdd('md1', 44, 3.0, y);
      let k = 0; for (const n of ['1-A', '1-C', '1-D']) { const d = deskOf('1号館', 1, n); eraserObj('era' + k++, d[0], d[1], d[2]); }
      addObj({ id: 'w0', x: 30.0, y: 1.15, z: 2.7, r: 2.3, cone: 1.3, pri: 1, label: 'シャッターを、持ちあげる', ok: () => FG.war === 0 && !mateH().PL.dead, on: () => { delObj('w0'); vqClear(); f.open = 1; liftShut('w0', () => { hudObj('西の階段から、三階へ', ''); say([['K', 'grin', 'へへっ。さっすが、蒼！'], ['S', 'smile', '……息、ぴったりだ。']]); }); } });
      labObj(); tipOnce('hide', '用具入れにかくれる', '教室のうしろの用具入れで {act}。二人いっしょに、かくれられる。兵が通りすぎたら、うしろから一撃。');
    },
    evt(n, v, f) { if (n === 'dan' && !f.dn) { f.dn = 1; say([['K', 'joy', 'ふたりぶん、ある！'], ['A', 'fluster', '……ほんとに、かぶるの？']], { pr: 2 }); } if (n === 'boxok' && !f.bk) { f.bk = 1; say([['K', 'grin', '（……ばれてない！）'], ['A', 'fluster', '（しーっ。）']], { pr: 2 }); } },
    tick(f) {
      if (!f.bx && P.x < 58 && P.y < 1 && AL.ph === 0 && FG.war === 0 && !boxOwn().length) { f.bx = 1; say([['S', 'smile', '被服室の、段ボール箱……。\nかぶって 歩いたら、どうかな。'], ['K', 'surprise', '天才！？'], ['A', 'blank', '……本気？']], { pr: 2 }); }
      if (!f.sh && !f.open && near(30, 0.15, 1.7, 7.5)) { f.sh = 1; say([['A', 'puzzled', 'シャッターが、おりてるね。'], ['K', 'grin', '持ちあげればいいよ！　蒼、下から くぐって！']]); }
      if (!f.up && P.y > 3) { f.up = 1; foeClear('c1'); foeClear('kan'); alOff(); trapClear(); if (!SM.lab) say([['S', 'smile', '二階の奥は、ラボなんだ。……ぼくの つくえも、あるよ。']]); } return P.y > 6.6 && P.x < 40;
    },
    off() { for (const k of ['w0', 'hai', 'dan1', 'md1a', 'md1b']) delObj(k); alOff(); foeClear('kan'); trapClear(); },
  },
  {
    id: 'lamp2', ch: 2, cp: [30.4, FY(3), 1.4, 90], lamps: 1, tod: 1, obj: ['3年3組の、灯へ', '大きな機兵を、起こさないように'], at: () => [42.6, FY(3), 6.4],
    on(f) {
      const y = FY(3); alOn({ rein: [[84, y, 1.6, -90, '東の階段']], max: 1 }); yukaAdd('kishi', 34.0, 1.9, 37.4, 2.9, y); kanAdd(47.9, y + 2.7, 0.2, 180, { w: 55, v: 0.55 }); squad('oni', [['m', 35.6, y, 0.92, 180, { st: 'sleep' }]]).forEach(m => { m.inv = 1; });
      squad('f3', [['h', 47.2, y, 1.3, -90, { path: way([[47.5, 1.3, 2.2, 90], [58, 1.6, 2, -90]]) }], ['h', 39.4, y, 1.9, 90, { st: 'post' }], ['l', 47, y + 1.95, 1.5, -90]]); labObj();
      eraserObj('era4', ...deskOf('1号館', 3, '3-5').slice(0, 3)); lampObj(1, () => lampTalk(1, f));
    },
    tick(f) { if (!f.see && near(35.6, FY(3), 0.92, 4.2)) { f.see = 1; say([['S', 'serious', '機兵だ。……ねむってる。さわらないで。'], ['K', 'shy', 'そーっと、そーっと……。']], { pr: 2 }); } },
    evt(n, v, f) {
      if (n !== 'kishi' || !v || f.t - (f.kt === undefined ? -9 : f.kt) < 0.8) return; f.kt = f.t; f.kc = (f.kc || 0) + 1; if (f.kc === 1) { sfx('mstep', 35.6, FY(3) + 1, 0.9); say([['S', 'serious', '……その床、きしむんだ。三年生は、みんな 知ってる。'], ['K', 'shy', 'し、しずかに……！']], { pr: 2 }); } else if (f.kc > 2) { f.kc = 1; trapFound('床が、きしんだ！'); }
    },
    off() { alOff(); foeClear('kan'); trapClear(); }, fin: f => f.end,
  },
  {
    id: 'chase', ch: 2, cp: [42.2, FY(3), 5.2, 0], lamps: 2, tod: 1, obj: ['東の渡り廊下へ、にげる！', '机をよけて、走って'], at: f => f.k > 1 ? [114.4, FY(3), 9] : [91.4, FY(3), 5],
    on(f) {
      const y = FY(3); foeClear('f3'); foeClear('oni'); desksOn(true); for (const k of ['w1', 'w2', 'w3', 'w4']) veilSet(k, true, true); f.m = squad('oni', [['m', 36.4, y, 1.5, 90, { st: 'sleep', lock: 1 }]])[0]; f.m.inv = 1; f.m.K = Object.assign({}, FK.m, { sp: FK.m.sp.slice(), reach: 2.5 }); ST.chase = 1; f.k = 0;
      say([['S', 'shout', 'しまった、灯の光で……目を さます！']], { pr: 2 });
      cine({ T: 2.7, cam: t => { const k = hsSm(0, 2.7, t), q = lookAt([41.6 - 1.7 * k, y + 1.0 + 0.3 * k, 1.9 - 0.3 * k], [36.4, y + 1.75, 1.45]); q.fov = 0.95 - 0.14 * k; return q; }, on: [[0.9, () => { f.m.st = 'wake'; f.m.t = 0; sfx('bwake', 36.4, y + 2, 1.5); }], [1.7, () => { camKick(0.7); sfx('roar', 36.4, y + 2, 1.5); hudShout('走って！', 3); say([['K', 'surprise', 'うわわわっ！']], { pr: 2 }); }]], end: () => { f.k = 1; } });
      tipOnce('chase', 'たおせない相手', 'この機兵は、いまは たおせない。にげる！　{run} で走り、{jump} で机をとびこえよう。');
    },
    tick(f, dt) {
      const y = FY(3), m = f.m, run = () => {              // 追う速さ：はなれるほど速く、せまるほどおそく（追いつかれそうで、追いつかれない）
        m.st = m.st === 'wake' || m.st === 'post' ? m.st : 'fight'; m.tg = ACT; m.lk = [P.x, P.y, P.z]; m.lost = 0; m.see = 1; m.tok = 1; m.cd = Math.min(m.cd, 0.4); const d = Math.hypot(P.x - m.x, P.z - m.z); m.K.sp[2] = clamp(0.66 + (d - 4.5) * 0.085, 0.60, 1.10) * CF_SP[CF.sp][1] * (1 - 0.06 * ((ST.story || {}).ease || 0));
      }, bang = (id, x, z, n) => { f.n++; const s = SHUT.find(q => q.id === id); s.hit = 1; sfx('mbreak', x, y + 1.4, z); sfx('bsmash', x, y + 1, z); camKick(0.45 + 0.15 * n); fxSpark(x + 0.2, y + 1.3, z, 16, [255, 210, 150], 4); };
      // 部屋に入って動かずにいると、機兵が壁ごしに部屋をゆさぶる（ずっと安全な所は、つくらない）
      const room = ST.chase && P.y > 6.4 && P.y < 9.4 && (P.x < 88 ? P.z > 3.1 : P.x > 99 && (P.z > 10.6 || P.z < 7.4)); f.rm = room ? (f.rm || 0) + dt : Math.max(0, (f.rm || 0) - dt * 2);
      if (room && f.rm > 4.2) { f.rm -= 2.1; const zc = P.x < 88 ? 3.0 : 10.5, wx = clamp(m.x, P.x - 3, P.x + 3); if (!f.rs) { f.rs = 1; say([['S', 'shout', '教室の中も、あぶない！　廊下へ出て、東へ！']], { pr: 2 }); } sfx('bsmash', wx, y + 1, zc); camKick(0.6); fxSmash(wx, y + 1.5, zc, 0.8); fxSpark(wx, y + 1.6, zc + 0.3, 18, [255, 210, 150], 5); playerHit(16, m, 'quake'); }
      if (f.k === 1) {
        run(); for (const g of DESKS) if (!g.broke && Math.abs(m.x - g.x) < 1.6 && Math.abs(m.y - y) < 1) deskSmash(g, 1); if (P.x > 52 && !f.s0) { f.s0 = 1; say([['A', 'awaken', '机！　とびこえて！']], { pr: 2 }); } if (P.x > 70 && !f.s1) { f.s1 = 1; say([['S', 'shout', 'ふりむかないで！　シャッターを、おろすから！']], { pr: 2 }); }
        if (P.x > 89.5 && P.y > 6.4) { f.k = 2; f.w = 0; f.n = 0; shutSet('sh3', true); m.x = Math.min(m.x, 86.4); say([['K', 'joy', 'たすかったー！　ナイス、四角！']], { pr: 2 }); ST.chase = 0; m.blind = 1; m.st = 'post'; m.lock = 0; m.home = [86.6, y, 1.5, Math.PI / 2]; hudObj('本館の廊下へ', ''); }
      } else if (f.k === 2) {
        f.w += dt; foeGo(m, 86.7, y, 1.5, 3.4, dt, 0.3); if (f.n < 3 && f.w > 1.9 + f.n * 1.15) { bang('sh3', 88, 1.5, f.n); if (f.n === 2) { ST.chase = 1; say([['S', 'shout', '……だめだ、やぶられる！　走って！']], { pr: 2 }); hudObj('本館の廊下へ、にげる！', 'まっすぐ、東へ'); } }
        if (f.w > 5.3) { f.k = 3; shutSet('sh3', false, true); for (const [h, z] of [[0.4, 1.0], [1.4, 1.6], [2.2, 0.8], [1.0, 2.4]]) { fxSmash(88.3, y + h, z, 0.9); fxSpark(88.3, y + h, z, 22, [255, 220, 170], 8); } sfx('mbreak', 88, y + 1, 1.5); sfx('desks', 88, y + 1, 1.5); sfx('roar', 87, y + 2, 1.5); camKick(1); slowmo(0.35, 0.35); m.blind = 0; m.lock = 1; m.st = 'fight'; m.x = 87.4; m.z = 1.5; }
      } else if (f.k === 3) {
        run(); if (P.x > 104 && !f.s2) { f.s2 = 1; say([['S', 'shout', 'その先にも、シャッターが！　もう少し！']], { pr: 2 }); } if (P.x > 113.5 && P.y > 6.4 && P.y < 9) { f.k = 4; f.w = 0; f.n = 0; shutSet('sh4', true); m.x = Math.min(m.x, 110.2); ST.chase = 0; m.blind = 1; m.st = 'post'; m.lock = 0; m.home = [110.4, y, 9, Math.PI / 2]; }
      } else if (f.k === 4) { f.w += dt; foeGo(m, 110.5, y, 9, 3.4, dt, 0.3); if (f.n < 2 && f.w > 1.7 + f.n * 1.3) bang('sh4', 111.9, 9, f.n); if (f.w > 4.6 && !f.tk) { f.tk = 1; foeClear('oni'); mateNear(mateH(), true); talk([['K', 'damage', 'はぁ、はぁ……。\nこわかったー！', { cam: 'two', k: { id: 'tired', from: 0.9 }, fk: [[0, 'pain'], [1.3, 'awkward']], a: 'relief', fa: 'relief' }], ['A', 'smile', 'ふふ。……お昼休みの、\n競走みたいだったね。', { cam: 'a', lk: 'each', a: 'laugh', fa: [[0, 'happy'], [1.4, 'gentle']], fk: 'smile' }], ['K', 'grin', 'へへっ。\nラボまで競走、いつも あたしの勝ち！', { cam: 'k', k: 'proud', fk: 'proud' }], ['S', 'smile', '……競走？　ラボって、うちの？', { cam: 'two2', k: 'startle', fk: [[0, 'startle'], [1.6, 'awkward']], fa: 'startle', ha: 'gasp' }], ['A', 'fluster', 'お、お芝居の 話！', { cam: 'a', a: 'no', fa: [[0, 'startle'], [0.5, 'trouble'], [1.8, 'awkward']], hk: 'nod2', fk: 'awkward' }]], () => { f.end = 1; }); } }
    },
    off() { ST.chase = 0; for (const k of ['w1', 'w2', 'w3', 'w4']) veilSet(k, false, true); }, fin: f => f.end,
  },
  // ===== 三の灯：放送室の声 =====
  {
    id: 'chime', ch: 3, cp: [114.6, FY(3), 9.0, 90], lamps: 2, tod: 1.2, obj: ['二階の、放送室へ', '東の階段から。となりの職員室に、見張りが三体'], at: f => f.k > 1 ? DR.keybox : f.k === 1 ? null : [101.6, FY(2), 14.8],
    on(f, re) {
      const y = FY(2); f.k = 0; alOn({ rein: [[97, y, 9, 90, '西の階段'], [140, y, 9, -90, '東の階段']], max: 1 }); kanAdd(106.2, y + 2.65, 7.72, 180, { w: 65 }); danObj('dan2', 'tosho', TOSHO[0], y, TOSHO[1], TOSHO[2]); shutSet('sh4', true, true); desksOn(false); chapBig(3); say([['S', 'smile', '二階の放送室に、ぼくがいる。\n……でも、となりの職員室に 見張りが三体。'], ['K', 'surprise', '四角の、すぐとなり！？'], ['A', 'awaken', '行こう。……しずかに、いそいで。']]);
      boyPut(103.45, y, 15.4, 90, 'lean'); BOY.shard = 0; BOY.mark = 1;
      squad('staff', [['c', 112.6, y, 14.2, -20, { st: 'post', g: 5 }], ['h', 108.4, y, 11.25, 0, { st: 'post', g: 5 }], ['h', 115.1, y, 11.25, 0, { st: 'post', g: 5 }]]);
      addObj({ id: 'bell', x: 103.0, y: y + 1.0, z: 15.3, r: 2.3, cone: 1.3, pri: 0.8, label: '四角に、もう一度 たのむ', ok: () => f.k === 3 && FG.war === 0, on: () => { f.k = 1; f.tm = 2.4; say([['S', 'smile', 'うん。もう一回、鳴らすよ。']], { pr: 2 }); } });
      const k = DR.keybox; addObj({ id: 'kagi', x: k[0], y: k[1], z: k[2], r: 1.9, cone: 1.1, pri: 0.8, label: '図書室のかぎを取る', draw: pickDraw('key', 1.5, [255, 230, 150]), on: () => { delObj('kagi'); sfx('key'); SH.key = 1; toast('図書室のかぎ', '小さな札に「図書」と書いてある'); f.got = 1; } });
    },
    tick(f, dt) {
      if (f.k === 0 && P.y > 3 && P.y < 5.4 && P.x < 104.8 && P.x > 98.7 && P.z > 11.2 && P.z < 18.4 && FG.war === 0) { f.k = 0.5; const go = () => { f.k = 1; f.tm = 0.8; }; if (once('chime')) studioTalk(go); else { boyAct({ act: 'lean', turn: 90, lk: null }); say([['S', 'smile', 'おかえり。……もう一回、鳴らすよ。']], { pr: 2 }); f.k = 1; f.tm = 2.2; } }
      if (f.k === 1) { f.tm -= dt; if (f.tm <= 0) { f.k = 2; f.rt = f.t; say([['S', 'serious', '……お知らせします。東階段に、あやしい二人組が います。'], ['K', 'surprise', 'あたしたちのこと！？'], ['A', 'tease', 'ふふっ。……うまいね。']], { pr: 2 }); sfx('pa'); for (const m of foesOf('staff')) if (m.st !== 'fight') { m.lk = [136.5 + rr1(1), FY(2), 9]; m.st = 'inv'; m.call = 1; m.t = 0; m.way = null; m.wt = 0; m.mk = -1; } hudObj('職員室で、図書室のかぎを', '見張りが、東へ向かった'); tipOnce('call', '気をそらす', '放送を聞いた見張りは、東の階段を見に行く。そのあいだに、職員室へ。正面から戦ってもいい。'); } }
      else if (f.k === 2 && f.t - f.rt > 36 && FG.war === 0 && foesOf('staff').length) { f.k = 3; hudObj('職員室で、図書室のかぎを', '四角に、もう一度たのめる'); }
      return f.got;
    },
    evt(n, v) { if (n === 'dan' && v === 'tosho') say([['S', 'smile', 'その箱、図書室へ返す本が 入ってたんだ。\n……図書室なら、あやしまれないよ。'], ['K', 'cheer', '借りるね！']], { pr: 2 }); },
    off() { delObj('bell'); delObj('kagi'); delObj('dan2'); alOff(); foeClear('kan'); },
  },
  {
    id: 'lib', ch: 3, cp: [114.9, FY(2), 13.2, 0], lamps: 2, tod: 1.35, obj: ['四階の図書室へ', 'かぎを開ける'], at: [103.7, FY(4), 9.0],
    on(f, re) {
      if (re) foeClear('staff'); if (!BOY.on) boyPut(103.45, FY(2), 15.4, 90, 'lean'); BOY.mark = 0; const y = FY(4); shutSet('lib', true, true); shutSet('lib2', true, true); say([['K', 'grin', 'かぎ、ゲット！'], ['S', 'smile', '図書室は、四階。……ぼくの、お気に入りの 場所。']], { pr: 2 });
      alOn({ rein: [[140, y, 9, -90, '東の階段']], max: 1 }); kanAdd(101.5, y + 2.65, 7.72, 180, { w: 60 }); squad('h4', [['h', 100, y, 9, -90, { path: way([[102, 9, 2, 180], [97, 9, 1.8]]) }]]);
      addObj({ id: 'jo', x: 104.8, y: y + 1.2, z: 9.0, r: 2.0, cone: 1.2, label: 'かぎを開ける', draw: pickDraw('key', 0.9, [255, 230, 150]), on: () => { delObj('jo'); sfx('key', 104.8, y + 1, 9); shutSet('lib', false); shutSet('lib2', false); SH.key = 0; f.end = 1; } });
    },
    tick(f) { if (P.y > 6) foeClear('staff'); return f.end; }, off() { delObj('jo'); alOff(); foeClear('kan'); },
  },
  {
    id: 'shiori', ch: 3, cp: [103.4, FY(4), 9.0, 90], lamps: 2, tod: 1.5, obj: ['しおりのはさまった本を、三冊さがす', '「星の名前」「絵のかき方」「物語のつづき」'], at: f => f.n > 2 ? [121.4, FY(4), 10.4] : f.t < 12 ? [111, FY(4), 15.9] : null,
    on(f) {
      const y = FY(4), KEYS = { 2: '星の名前', 4: '絵のかき方', 5: '物語のつづき' }; f.n = 0; f.ng = 0; foeClear('h4'); alOn({ rein: [[140, y, 9, -90, '東の階段']], max: 1 }); yukaAdd('kishi', 106, 12.6, 119, 13.4, y); BOY.on = false; shutSet('lib', false, true); shutSet('lib2', false, true); cageSet(DR.lamp3, true);
      say([['S', 'serious', '灯のとばりを、三枚の しおりが とめてる。\n本に、はさまったままの しおりだ。'], ['S', 'smile', '「星の名前」と「絵のかき方」と「物語のつづき」。'], ['K', 'wonder', 'この中から、三冊！？'], ['S', 'smile', '大丈夫。本には、住所が あるから。棚の番号を 見て。'], ['A', 'smile', '星は、しぜんの 4。……絵は、げいじゅつの 7、かな。']]);
      squad('lb', [['l', 108, y + 1.9, 16.2, 90, { path: way([[107, 16.2], [121, 16.2]]) }], ['l', 119, y + 1.9, 10.6, -90, { path: way([[121, 11], [121, 15.6], [118, 16.6]]) }], ['h', 116, y, 16.4, -90, { path: way([[120.4, 16.2, 2.2, 0], [106.4, 16.2, 2.2, 0]]), seeK: 0.85 }]]);
      DR.shelves.forEach((s, i) => { const nm = DR_SHELF[i]; addObj({ id: 'sh' + i, x: s[0], y: s[1], z: s[2] + 0.35, r: 1.7, cone: 1.0, label: '棚「' + nm[0] + '　' + nm[1] + '」をさがす',
        draw: o => { if (KEYS[i] && o.got) prop('shiori', mM(mT(s[0], s[1] + 0.25, s[2] + 0.18), mY(Math.sin(o.t) * 0.3)), { gc: [255, 220, 140], glow: 2 }); },
        on: o => { if (o.got) return; if (KEYS[i]) { o.got = 1; o.ok = () => false; f.n++; sfx('right'); fxSpark(s[0], s[1] + 0.2, s[2] + 0.3, 26, [255, 230, 160], 3); toast('しおりを見つけた（' + f.n + ' / 3）', '「' + KEYS[i] + '」は、' + nm[0] + '番の棚'); hudObj('しおりのはさまった本を、三冊さがす', f.n < 3 ? 'のこり　' + Object.keys(KEYS).filter(k => { const q = getObj('sh' + k); return q && !q.got; }).map(k => '「' + KEYS[k] + '」').join('') : '');
            if (i === 5) cardTalk(f); else say(i === 2 ? [['K', 'smile', 'あった！　……星の本って、きれいだね。']] : [['A', 'smile', 'これだね。……春の絵が、はさまってる。']], { pr: 2 }); if (f.n === 3) { cageSet(null, false); hudObj('灯に、手をかざす', '図書室のカウンター'); } }
          else { f.ng++; sfx('books', s[0], s[1], s[2]); noise(s[0], y, s[2], 15, 'hit'); toast('ここには、ないみたい', '本が落ちて、音がひびいた'); if (f.ng === 2) say([['S', 'smile', 'カウンターの横に、分類の表が あるよ。\n0 から 9 までの番号。']], { pr: 2 }); } } }); });
      lampObj(2, () => lampTalk(2, f), () => f.n > 2); tipOnce('books', '棚をさがす', '棚の番号を見て {act}。ちがう棚をさがすと、本が落ちて音がひびく。');
    },
    evt(n, v) { if (n === 'kishi' && v && once('kishi4')) say([['S', 'smile', '図書室では、お静かに。'], ['K', 'shy', 'は、はーい……。'], ['S', 'smile', '……って、はってあるよ。そこの床、きしむから。']], { pr: 2 }); },
    off() { for (let i = 0; i < 6; i++) delObj('sh' + i); cageSet(null, false); foeClear('lb'); alOff(); trapClear(); }, fin: f => f.end,
  },
  // ===== 四の灯：三つの炎 =====
  {
    id: 'yard', ch: 4, cp: [121.4, FY(5), 10.4, 180], lamps: 3, tod: 1.85, obj: ['中庭へ', '光の輪が、近道になる'], at: f => P.y > 9 ? [121.6, FY(5), 13.4] : f.m && foeAlive(f.m) ? (Math.hypot(f.m.x - P.x, f.m.z - P.z) > 9 ? [f.m.x, 0, f.m.z] : null) : nearFoe('yd'),
    on(f) {
      say([['S', 'smile', '輪が、つながった。……中庭へ、行けるよ。'], ['K', 'joy', 'とびこめー！']]); portal(121.6, FY(5), 13.4, [133.4, 0, -10.4, 150]);
      f.m = squad('yd', [['m', 139.6, 0, -4.4, -90, { st: 'sleep' }]])[0]; squad('yd', [['h', 122, 0, 1.5, 90, { path: way([[118, 1.4, 2], [130, 2.0, 2]]) }]]);
    },
    tick(f) {
      if (!f.in && P.y < 1.5 && P.y > -0.6 && P.z < 6 && P.z > -13) { f.in = 1; delObj('wa'); if (once('ch4')) chapBig(4); hudObj('中庭の機兵を、しりぞける', '胸の火を、矢でねらう'); say([['K', 'wry', '……起こしちゃった、かな。'], ['K', 'serious', '機兵！　……さっきのより、小さい？'], ['S', 'serious', '胸に、火がある。あそこが 弱いはず。']]); tipOnce('mech', '機兵 第七型', '胸の火が急所。矢で射るか、打ちをはじき返して よろめかせる。うしろからの一撃も、大きくきく。'); }
      if (f.in && f.m.st === 'sleep' && (Math.hypot(P.x - f.m.x, P.z - f.m.z) < 13 || seenAny('yd'))) { f.m.st = 'wake'; f.m.t = 0; sfx('bwake', f.m.x, 1.5, f.m.z); camKick(0.3); }
      if (!f.in || foesOf('yd').length) return false; if (!f.w2) { f.w2 = f.t; hudObj('中庭の兵を、しりぞける', '二の組'); say([['S', 'shout', 'まだだ。校舎のかげから、来る！']], { pr: 2 }); squad('yd', [['c', 133, 0, -5, -90, NEWH()], ['h', 122, 0, -10, 90, NEWH()], ['h', 122, 0, -1.5, 90, NEWH()], ['l', 128, 2.4, -10.5, 0, NEWH()], ['l', 128, 2.4, 0, 180, NEWH()]]); healBoth(12); SH.arr = Math.min(SH.arrM, SH.arr + 3); return false; }
      return true;
    },
  },
  {
    id: 'chem', ch: 4, cp: [137, 0, -9.5, 90], lamps: 3, tod: 1.95, obj: ['理科棟へ', '東の入口から'], at: f => f.open ? [139.4, FY(4), -22.4] : f.seen ? [133.4, 0.15, -17] : [142.8, 0.15, -22.4],
    on(f) {
      const y = 0.15; f.b = [0, 0, 0]; f.seen = 0; alOn({ rein: [[143.6, y, -22.5, -90, '東の入口']], max: 1 }); danObj('dan3', 'rika', 122.3, y, -14.8, 60); veilSet('k3', true, true); veilSet('k4', true, true); say([['S', 'smile', '灯は、理科棟の いちばん上。……科学部の、すみか。'], ['A', 'smile', '四角も、よく いるの？'], ['S', 'smile', 'うん。……あれ。なんで わかるの？']]);
      squad('ch1', [['h', 126, y, -22.6, 90, { path: way([[137, -22.6, 2, 0], [118, -22.6, 2, 180]]) }], ['l', 112, y + 1.9, -22.5, 90, { path: way([[100, -22.5], [122, -22.5]]) }]]);
      const K = [4, 2, 1]; f.key = K; addObj({ id: 'iro', x: 142.9, y: y + 1.6, z: -21.2, r: 0.01, off: true, far: 40, draw: (o, dt) => { if (VEIL.k3.a < 0.2) return; for (let i = 0; i < 3; i++) { const c = hex3(DR_FLAME[K[i] - 1][3]), x = 143.9 - i * 1.0, yy = y + 1.75 + 0.05 * Math.sin(o.t * 2 + i); for (const s of [0.55, 0.26]) fxAdd({ x, y: yy, z: -21.42, k: 0, s, s1: s, l: 0.05, c, a: s > 0.4 ? 0.7 : 1 }); prop('flame', mM(mT(x, yy - 0.12, -21.42), mS(1.7, 1.5 + 0.2 * Math.sin(o.t * 9 + i * 2), 1.7)), { gc: c, glow: 2.6 }); RD.PL.push({ x, y: yy, z: -21.9, r: 3, c: c.map(v => v / 255 * 0.7) }); } } });
      DR.burners.forEach((p, i) => addObj({ id: 'bn' + i, x: p[0], y: p[1], z: p[2], r: 1.75, cone: 1.0, label: () => (i + 1) + ' 番の火：' + (f.b[i] ? DR_FLAME[f.b[i] - 1][1] : 'まだ、ついていない') + '　→ 薬品をかえる',
        draw: (o, dt) => { const n = f.b[i], c = n ? hex3(DR_FLAME[n - 1][3]) : [120, 170, 255], k = 1 + 0.12 * Math.sin(ST.t * 17 + i * 2); prop('flame', mM(mT(p[0], p[1], p[2]), mS(1.0, (n ? 1.7 : 0.6) * k, 1.0)), { gc: c, glow: 3 }); fxAdd({ x: p[0], y: p[1] + 0.16, z: p[2], k: 0, s: n ? 0.5 : 0.22, s1: 0.4, l: 0.05, c, a: 0.6 }); if (n) RD.PL.push({ x: p[0], y: p[1] + 0.3, z: p[2], r: 4, c: c.map(v => v / 255 * 1.1) }); },
        on: () => { if (f.open) return; f.b[i] = f.b[i] % 4 + 1; sfx('burner', p[0], p[1], p[2]); fxSpark(p[0], p[1] + 0.2, p[2], 12, hex3(DR_FLAME[f.b[i] - 1][3]), 2); toast((i + 1) + ' 番：' + DR_FLAME[f.b[i] - 1][1], '炎の色は、' + DR_FLAME[f.b[i] - 1][2]); if (f.b.every((v, k) => v === K[k])) { f.open = 1; sfx('right'); veilSet('k3', false); hudObj('いちばん上の階へ', '東の階段から'); say([['S', 'smile', 'ひらいた！　……青緑は銅、黄はナトリウム、赤はリチウム。'], ['K', 'grin', 'おぼえた！　……たぶん、テストまでは！']], { pr: 2 }); } } }));
      const q = DR.flask; pickObj('fls', q[0], q[1] + 0.12, q[2], 'フラスコを、もらう', pickDraw('flask', 1.2, [130, 255, 220]), () => { SH.flask = 3; sfx('pick'); toast('光のフラスコ　×3', '投げると、まぶしい光で 敵の目がくらむ'); tipOnce('flask', '光のフラスコ', '{flask} で投げる。まわりの敵の目をくらませ、機兵もよろめかせる。'); });
    },
    tick(f) {
      if (!f.seen && near(142.8, 0.15, -22.6, 5.2)) { f.seen = 1; squad('ch1', [['h', 136.4, 0.15, -13.8, -90, { path: way([[139.6, -13.8, 2.6, 180], [133.2, -13.8, 2.6, 180]]) }]]); hudObj('とばりの色を、そろえる', '化学実験室の 3 つの火'); say([['S', 'serious', 'とばりに、炎が三つ。左から 一、二、三。\n……化学実験室で、おなじ色を 作ろう。'], ['K', 'silly', 'えーっと、青緑は……なんだっけ！'], ['A', 'tease', 'ふふ。授業、ちゃんと 受けてた？'], ['K', 'shy', 'う、受けてたよ！　……半分くらい。']], { pr: 2 }); }
      return f.open && P.y > 9.6;
    },
    off() { for (let i = 0; i < 3; i++) delObj('bn' + i); delObj('iro'); delObj('fls'); delObj('dan3'); foeClear('ch1'); alOff(); },
  },
  {
    id: 'phys', ch: 4, cp: [141.9, FY(4), -22.4, -90], lamps: 3, tod: 2.0, obj: ['灯のまわりの兵を、しりぞける', '物理地学実験室'], at: f => f.k === 1 ? [RG[0], FY(4), RG[1]] : f.k > 2 ? [133.8, FY(4), -17] : f.k === 2 ? null : [139.2, FY(4), -20.2],
    on(f) { const y = FY(4); f.k = 0; f.p = 0; veilSet('k3', false, true); cageSet(DR.lamp4, true); squad('ph', [['c', 136.6, y, -17.4, 0, { st: 'post', g: 7 }], ['h', 134.0, y, -19.9, 90, { st: 'post', g: 7 }], ['h', 139.9, y, -17.2, -30, { st: 'post', g: 7 }]]); say([['A', 'cool', '灯を、まもってるね。'], ['K', 'resolve', 'フラスコで、目をくらまそう！']]); },
    tick(f, dt) { return ringTick(f, dt); }, off() { delObj('ring'); cageSet(null, false); RGS.on = 0; if (DUO.task && DUO.task.ring) { DUO.task = null; mateH().lock = 0; } }, fin: f => f.end,
  },
  // ===== 五の灯：夕やけのピアノ =====
  {
    id: 'piloti', ch: 5, cp: [134.4, FY(4), -17, 90], lamps: 4, tod: 2.15, obj: ['3号館へ', '光の輪が、近道になる'], at: f => P.y > 9 ? [137.4, FY(4), -17.0] : f.in && P.x > 109 ? [106.4, -1.25, 27] : [106.6, 5.95, 26],
    on(f) {
      portal(137.4, FY(4), -17.0, [141.6, -1.25, 31, -90]); say([['K', 'wonder', '見て、窓の外。……もう、夕やけだ。'], ['S', 'serious', '校舎ごとに、時間が ばらばらに こぼれてるんだ。'], ['S', 'smile', 'のこる灯は、ひとつ。3号館の、音楽室。']]);
      f.c = squad('p3', [['c', 106.4, -1.25, 26.3, 90, { st: 'post' }], ['h', 128, -1.25, 26.4, 90, { path: way([[134, 26.4, 2, 90], [114, 26.4, 2]]) }], ['h', 121, -1.25, 34.5, 90, { path: way([[118, 34.8, 2.4, 0], [128.4, 30.8, 2.0, 90]]) }], ['l', 124, 1.0, 31, 90]])[0];
    },
    evt(n, v, f) { if (n === 'hai') say([['K', 'joy', '（……いけた！）'], ['A', 'fluster', '（しーっ。……いまのうちに。）'], ['S', 'smile', '……配達、おつかれさま。']], { pr: 2 }); },
    tick(f, dt) {
      if (!f.in && P.y < 1 && P.x < 143.5 && P.x > 100 && P.z > 24) { f.in = 1; delObj('wa'); chapBig(5); alOn({ rein: [[99.5, -1.25, 26, 90, '西の段']], max: 1 }); hudObj('3号館の、三階へ', '西の階段から'); say([['A', 'cool', '隊長が、階段の前を ふさいでるね。'], ['K', 'wonder', '荷物のふりしたら、とおれないかな。'], ['S', 'smile', '……二階は、家庭科室。\nその札の箱なら、あるいは。']]); }
      const c = f.c; if (f.hp === undefined && c && foeAlive(c) && c.st === 'post' && AL.ph === 0 && PL.box && PL.boxT > 0.5 && !PL.boxSeen && Math.hypot(P.x - c.x, P.z - c.z) < 5.2 && Math.abs(P.y - c.y) < 1) { f.hp = 5.4; c.blind = 1; sfx('huh', c.x, 0.6, c.z); foeSays(c, PL.box === 'kate' ? '家庭科室あての、荷物か。' : '荷物か。……どこあてだ？', 2.5); }
      if (f.hp > 0) { const a = f.hp; f.hp -= dt; if (c && foeAlive(c) && c.st === 'post') c.home[3] = angTo(c, P.x, P.z); if (a > 2.7 && f.hp <= 2.7 && c && foeAlive(c)) foeSays(c, 'まあよい。……運んでおけ。', 2.6); if (f.hp <= 0 && c) { c.blind = 0; if (foeAlive(c) && !foeOut(c) && c.st === 'post') { c.path = way([[114, 31, 2.2, 90], [127, 31, 2, 90]]); c.home = [114, -1.25, 31, Math.PI / 2]; c.pi = c.pw = 0; c.way = null; c.wt = 0; c.st = 'patrol'; c.t = 0; hudShout('配達、ということに した', 2); storyEvt('hai'); } } }
      return P.y > 5.2 && P.z > 24 && P.x > 104 && P.x < 145;
    },
    off() { alOff(); },
  },
  {
    id: 'oto', ch: 5, cp: [106.7, 5.95, 26.0, 90], lamps: 4, tod: 2.3, obj: ['音楽室の、灯へ', ''], at: f => f.ok ? [111.6, 5.95, 33.6] : f.k === 0 ? [111.6, 5.95, 33.2] : f.pn < 4 ? [129.2, 5.95, 30.8] : ACT === 0 ? null : [111.4, 5.95, 33.8],
    on(f) {
      const y = 5.95; f.k = 0; f.miss = 0; f.pc = [0, 0, 0, 0]; f.pn = 0; foeClear('p3'); alOn({ rein: [[142.4, y, 26, -90, '東の階段']], max: 1 }); cageSet(DR.lamp5, true); lampObj(4, () => lampTalk(4, f), () => f.ok);
      squad('ot', [['c', 128, y, 26, -90, { path: way([[138, 26, 2.2, 180], [122, 26, 2.2, 180]]) }], ['h', 131, y, 32, -90, { path: way([[137, 31.6, 2, -90], [127.4, 31.6, 2, 0]]) }], ['l', 133, y + 2.0, 30.6, -90, { path: way([[137, 30.6], [128, 30.8]]) }]]);
      const p = DR.piano; addObj({ id: 'piano', x: p[0] + 0.5, y: y + 0.9, z: p[2], r: 2.7, cone: 1.4, pri: 0.6, label: 'ピアノをひく', ok: () => !f.ok && f.k > 0, on: () => pianoOpen(f) });
      const L = [[['A', 'smile', '一枚目は、黄色。……朝の、教室。'], ['K', 'smile', '黄色、ね！']], [['A', 'smile', '二枚目は、赤。夕やけの 校庭。'], ['K', 'smile', '赤、っと。']], [['A', 'smile', '三枚目は、だいだい。廊下の、あかり。'], ['K', 'smile', 'だいだい！']], [['A', 'relief', '四枚目は、青。……放課後の、高い空。'], ['K', 'warm', '……きれい？'], ['A', 'smile', 'うん。……とっても。']]], N = ['黄', '赤', '橙', '青'];
      DR.pics.forEach((q, i) => addObj({ id: 'pic' + i, x: q[0], y: q[1], z: q[2] + 0.1, r: 3.4, cone: 0.8, label: '絵を見る（左から ' + (i + 1) + ' 枚目）', on: () => { sfx('page'); toast('左から ' + (i + 1) + ' 枚目', N[i] + 'の絵'); if (f.pc[i]) return; f.pc[i] = 1; f.pn++; say(L[i], { pr: 2 }); if (f.k > 0) hudObj('四枚の絵の、色を見る', '見た数 ' + f.pn + ' / 4'); if (f.pn === 4 && f.k > 0) { hudObj('ピアノで、四つの音をひく', ACT ? '{swap} で、紅に入れかわる' : 'ピアノのそばで {act}'); say([['S', 'smile', '黄はミ、赤はド、だいだいはレ、青はソ。\n……鍵盤に、色の印が あるはずだよ。'], ['K', 'resolve', 'よーし、まかせて！']]); } } }));
    },
    evt(n, v, f) { if (n === 'swap' && f.k > 0 && f.pn === 4 && !f.ok) hudObj('ピアノで、四つの音をひく', ACT ? '{swap} で、紅に入れかわる' : 'ピアノのそばで {act}'); },
    tick(f) {
      if (f.k === 0 && FG.war === 0 && P.x > 109.0 && P.x < 119 && P.z > 28.1 && Math.abs(P.y - 5.95) < 0.6) { f.k = 0.5; const y = 5.95, L = [
        ['K', 'joy', 'ピアノだ！', { cam: [109.2, y + 1.75, 28.6, 110.95, y + 0.95, 34.4, 0.95], lk: [110.05, y + 1.4, 34.5] }], ['S', 'serious', 'その灯は、音で とじてる。\n四つの音を、順番に ひけば ひらく。', { cam: 'two', lk: null }], ['A', 'puzzled', '楽譜は……ないね。', { cam: 'a' }], ['S', 'serious', 'となりの 美術室に、絵が四枚。\n絵の色が、音の印に なってるはず。', { cam: 'two2' }],
        ['K', 'cheer', 'じゃあ、ふたてに 分かれよ！\nあたし、ピアノ！', { cam: 'k', lk: 'each' }], ['A', 'tease', '……ひけるの？', { cam: 'a' }], ['K', 'grin', '一本指なら！', { cam: 'k' }], ['A', 'smile', 'ふふ。\nじゃあ、私が 絵を見てくるね。', { cam: 'a' }],
      ], go = () => { f.k = 1; if (f.pn >= 4) { hudObj('ピアノで、四つの音をひく', ''); return; } duoSplit(0, [111.25, y, 34.35, -120]); hudObj('四枚の絵の、色を見る', '蒼で、となりの美術室へ'); tipOnce('split', 'ふたてに分かれる', '紅はピアノの前で待っている。いつでも、紅と蒼を入れかえられるよ。', 'swap'); }; if (once('oto')) { DUO.stage = 1; pairTo([[110.4, 31.9, 186], [111.55, 31.5, 222]], y); talk(L, () => { DUO.stage = null; go(); }, { stage: 1 }); } else { say([['K', 'cheer', 'ふたてに分かれよ！　あたし、ピアノ！'], ['A', 'smile', 'うん。絵を、見てくるね。']], { pr: 2 }); go(); } }
    },
    off() { delObj('piano'); for (let i = 0; i < 4; i++) delObj('pic' + i); cageSet(null, false); foeClear('ot'); alOff(); duoJoin(true); }, fin: f => f.end,
  },
  // ===== 終：とどく手 =====
  {
    id: 'field', ch: 6, cp: [52.6, FY(5) + 0.34, 10.2, -90], lamps: 5, tod: 2.7, obj: ['校庭へ', '光の輪が、近道になる'], at: () => P.y > 4 ? [49.0, FY(5) + 0.34, 10.2] : [42, LOW, 86],
    on(f) { portal(49.0, FY(5) + 0.34, 10.2, [42, LOW, 88, 0]); CRK.on = 1; CRK.k = 1; },
    tick: () => P.x > 6 && P.x < 80 && P.z > 14.5 && P.z < 98 && P.y < -3.6 && ST.cine === 0,
  },
  {
    id: 'boss', ch: 6, cp: [42, LOW, 82, 0], lamps: 5, tod: 3, obj: ['大機兵を、止める', ''], at: null,
    on(f, re) {
      delObj('wa'); foeClear(); f.k = 0; f.rg = 0; CRK.on = 1; CRK.k = 1; SH.arr = Math.max(SH.arr, 10); SH.smoke = Math.max(SH.smoke, 1); SH.flask = Math.max(SH.flask, 1); if (!inBox(18, 60, 66, 83, LOW)) tp(42, LOW, 82, 0); bossSpawn('sleep'); const b = BOSS.f, y = LOW;
      const wake = () => cine({ T: 7.0, cam: t => { if (t < 3.0) { const k = hsSm(0, 3.0, t), q = lookAt([42 + 7 - 5 * k, y + 1.2 + 0.5 * k, 66 - 3.5 * k], [42, y + 3.2 + 1.2 * k, b.z]); q.fov = 0.85; return q; } const u = hsSm(3.0, 7.0, t), a = 0.9 - 0.9 * u, r = 13 + 9 * u, q = lookAt([42 + Math.sin(a) * r, y + 1.8 + 1.8 * u, b.z + Math.cos(a) * r], [42, y + 5.0 - 0.2 * u, b.z]); q.fov = 1.0; return q; },      // 題字の下に、からだ全体が入る高さを見る
        on: [[2.4, () => { bossWake(); f.rg = 1; sfx('veil'); }], [3.0, () => { chapBig(6); }]], end: () => { f.k = 1; say([['S', 'serious', '足もとは 刃で、胸の火は 矢で！']]); tipOnce('boss1', '大機兵', '足もとは大鎌と刀で、胸の火は矢で。地面を走る輪は {jump} で跳びこえる。光の玉は、打ち返せる。'); } });
      if (re && f.re !== 0) { SM.bt = (SM.bt || 0) + 1; if (SM.bt > 1) { wake(); return; } }
      DUO.stage = 1; stagePut(0, 41.2, null, 80.4, 0); stagePut(1, 42.8, null, 80.8, 0); H[0].lk = H[1].lk = [42, y + 5, 49]; talk([
        ['K', 'serious', '……起きてる。', { cam: [44.6, y + 1.7, 84.2, 41.6, y + 2.3, 66, 1.0], lk: [42, y + 5, 49], fk: [[0, 'hatto'], [1.0, 'kiri']], fa: 'focus', hk: 'gasp' }], ['S', 'serious', 'こっちを、見てる。\n……ぼくの かけらが、ほしいんだ。', { cam: 'two', fk: 'kiri', fa: 'focus', a: 'stance', ha: [[0.8, 'nod']] }], ['K', 'serious', '四角は、そこにいて！\nぜったい、出ちゃだめ！', { cam: 'k', k: 'call', fk: 'shout' }], ['S', 'smile', '……うん。\n二人とも、気をつけて。', { cam: 'two2', ha: [[0.4, 'nod']], hk: [[0.5, 'nod']], fk: 'serious', fa: 'gentle' }],
        ['K', 'regret', '……月の裏側では、届かなかった。', { cam: 'k', fk: [[0, 'sad'], [1.7, 'kuyashi']], hk: 'down' }], ['K', 'resolve', 'でも、今度は――\nちゃんと、守る！', { cam: 'k', k: { id: 'resolve', at: 0.8 }, fk: [[0, 'resolve'], [0.9, 'kiri']], hk: 'nod' }], ['A', 'awaken', 'うん。\n……二人で、ね。', { cam: 'a', lk: 'each', fa: [[0, 'gentle'], [1.6, 'smile']], ha: 'nod', hk: [[0.9, 'nod']], fk: 'smile' }],
      ], () => { DUO.stage = null; H[0].lk = H[1].lk = null; wake(); }, { stage: 1 });
    },
    evt(n, v, f) {
      if (n === 'kneel' && !f.kn) { f.kn = 1; say([['S', 'shout', 'ひざを ついた！　いまだ！']], { pr: 2 }); }
      if (n === 'phase') { say(v.ph === 2 ? [['S', 'shout', '時計の針が、うごきだした！　光の針は、跳んで！'], ['K', 'resolve', 'なわとびなら、負けない！']] : [['A', 'awaken', 'あと、ひといき。……紅！'], ['K', 'resolve', 'うん！　まだまだ いけるよ！']], { pr: 2 }); SH.arr = Math.min(SH.arrM, SH.arr + 6); healBoth(30); }
      if (n === 'bossend') { hudObj('二人の、最後の一撃', '{atk} か {issen}'); say([['K', 'cheer', '蒼、いくよ！'], ['A', 'cheer', 'うん。……せーの！']], { pr: 2 }); for (const h of H) if (h.PL.dead) plRaise(h, 0.5); } if (n === 'bossdead') { f.w = 0; f.fin2 = 1; hudObj(''); }
    },
    tick(f, dt) { if (f.rg) BOSS.ring = Math.min(1, BOSS.ring + dt * 0.6); if (f.fin2) { f.w += dt; BOSS.ring = Math.max(0.02, BOSS.ring - dt * 1.6); f.rg = 0; if (f.w > 0.9 && !f.ed) { f.ed = 1; endStory(); } } },
  },
];

// ---------- 灯がともったあとの、ひとこと ----------
function lampTalk(i, f) {
  const L = [
    [['K', 'joy', '色が……もどった！', { cam: 'k', k: 'joy' }], ['A', 'smile', '見て。みんなにも、色が。\n……まだ、止まったままだけど。', { cam: 'two2' }], ['S', 'smile', '一つめ。……ほんとに、できるんだ。', { cam: 'two' }], ['K', 'grin', '当然！\nあたしたちに、まかせて！', { cam: 'k' }], ['S', 'smile', '……うん。なんだか、\n昔から 知ってる人みたいだ。', { cam: 'two2' }], ['K', 'resolve', '……………。', { cam: 'k', fk: 'sad' }]],
    [['S', 'smile', '二つめ。……おかえり、1号館。', { cam: 'two' }], ['A', 'puzzled', 'ねえ。……いま、\nゆれなかった？', { cam: 'a', lk: [36, FY(3) + 1.6, 1.5] }], ['K', 'wry', 'え。……まさか。', { cam: 'k' }]],
    [['S', 'smile', '三つめ。……言葉が、もどってきた。', { cam: 'two' }], ['K', 'warm', 'ねえ、四角。\nあの本の つづき、読めるといいね。', { cam: 'k' }], ['S', 'smile', 'うん。……読みおわったら、\n感想、言うよ。', { cam: 'two2' }], ['K', 'regret', '……うん。\n待ってる。', { cam: 'k', fk: 'sad' }]],
    [['K', 'joy', '四つめ！', { cam: 'k', k: 'joy' }], ['S', 'smile', 'すごいな。……ぼくも、\nそんなふうに、だれかと 戦えるかな。', { cam: 'two' }], ['A', 'smile', '戦えるよ。\n……きっと、いちばんの 味方になる。', { cam: 'a' }], ['K', 'warm', '……うん。\nほんとに、そう。', { cam: 'k', lk: 'each', fk: 'smile' }]],
    [['K', 'cheer', '五つ、ぜんぶ ついた！', { cam: 'k', k: 'joy' }], ['A', 'relief', 'これで、時が つながる……\nはず、だよね。', { cam: 'a' }], ['S', 'serious', '……おかしい。\n空のひびが、ふさがらない。', { cam: 'two', fk: 'surprise', fa: 'surprise' }], ['S', 'shout', '校庭の、大きいのが……動きだした！', { cam: 'two2', fk: 'serious', fa: 'serious', ev: s => { if (!s) { sfx('roar', 80, 8, 45); camKick(0.5); } } }], ['K', 'resolve', '行こう、蒼！\n決着、つけるよ！', { cam: 'k' }]],
  ][i];
  talk(L, () => { f.end = 1; });
}
// ---------- 放送室：昔の四角と、まんなかの会話 ----------
function studioTalk(end) {
  const y = FY(2); DUO.stage = 1; pairTo([[101.55, 14.55, 78], [101.35, 16.15, 98]], y); boyAct({ act: 'stand', turn: -92, lk: 'k' }); BOY.shard = 0; const W = innerWidth < innerHeight ? [100.4, y + 1.72, 12.4, 102.73, y + 1.02, 15.5, 1.25] : [100.4, y + 1.72, 12.4, 102.6, y + 1.02, 15.6, 1.0]; talk([      // たての画面では、ひろめに（四角が はしで切れないように）
    ['S', 'smile', '……来てくれたんだ。', { cam: 'b', lk: 'b' }], ['K', 'serious', '四角、けがは ない！？', { cam: 'k', fk: 'surprise', hk: 'lean' }], ['S', 'smile', 'うん。……声だけだったから、\n顔が見えて、ほっとした。', { cam: 'b' }], ['K', 'warm', '……あたしも。', { cam: 'k', k: { id: 'gentle', at: 0.5 }, fk: [[0, 'relief'], [1.2, 'gentle']], hk: 'breath' }],
    ['S', 'serious', '図書室の かぎは、となりの職員室。\n見張りは、ぼくが 放送で さそいだす。', { cam: W, hk: [[1.2, 'nod']], ha: [[1.6, 'nod']], fk: 'serious', fa: 'serious' }], ['A', 'smile', 'いい考え。\n……さすがだね、四角。', { cam: 'a', a: 'clap', fa: [[0, 'happy'], [1.5, 'gentle']] }], ['S', 'smile', 'さすが、って。\nさっき、会ったばかりなのに。', { cam: 'b', fb: 'shy' }], ['A', 'fluster', 'あ。……えっと、その。', { cam: 'a', a: 'trouble', fa: [[0, 'startle'], [0.7, 'trouble']] }],
    ['S', 'serious', '……ねえ。ひとつ、聞いていい？', { cam: 'b' }], ['S', 'serious', 'どうして、そんなに 一生けんめいなの。\n知らない学校の、知らない灯なのに。'], ['K', 'resolve', '…………。', { cam: 'k', k: 'stand', fk: [[0, 'hatto'], [1.1, 'sad']], hk: [[0.6, 'down']] }], ['K', 'warm', '……大事な 友だちが、いるんだ。\nここに。', { k: { id: 'resolve', at: 1.2, fade: 0.4, hold: [0.9], stay: 1 }, fk: [[0, 'setsunai'], [1.8, 'gentle']], hk: [[0, 'down'], [1.0, 'tilt']] }],
    ['S', 'smile', '……そっか。\nその人、いいな。', { cam: 'b' }], ['A', 'sad', '（……紅。）', { cam: 'two', lk: 'each', a: { id: 'talk', fade: 0.34 }, fa: 'sad', ha: 'lean', fk: 'setsunai' }], ['K', 'resolve', '（だいじょうぶ。\n　この四角は、うそを ついてない。）', { cam: 'k', k: 'stand', fk: 'resolve', hk: [[0.2, 'nod']] }], ['K', 'warm', '（あたし、それだけは わかるよ。）', { lk: 'b', fk: 'gentle', hk: 'tilt' }],
    ['S', 'smile', 'じゃあ、鳴らすよ。\n……行って、二人とも！', { cam: W, b: { act: 'lean', turn: 90, lk: null }, lk: null, k: 'nod', fk: 'proud', ha: [[0.3, 'nod']], fa: 'smile' }],
  ], () => { DUO.stage = null; if (end) end(); }, { stage: 1 });
}
// ---------- 図書室：貸し出しカード ----------
function cardTalk(f) { mateNear(mateH(), Math.hypot(mateH().P.x - P.x, mateH().P.z - P.z) > 2.4, true); talk([['K', 'warm', '……貸し出しカード。\n四角の、名前だ。', { cam: 'k', k: { id: 'gentle', from: 0.2 }, fk: [[0, 'hatto'], [1.1, 'gentle']] }], ['A', 'puzzled', '途中に、しおりが はさまってる。\n……まだ、読みおわってないんだね。', { cam: 'two', lk: 'each', k: 'stand', a: { id: 'read', hold: [1.6] }, fa: [[0, 'hatena'], [1.8, 'gentle']], fk: 'smile', hk: 'lean' }], ['S', 'smile', 'あ、それ。いま 読んでる本。\n……つづき、言わないでね？', { cam: 'two2', ha: 'gasp', a: { id: 'nod', at: 1.3 }, fa: [[0, 'surprise'], [1.4, 'gentle']], fk: 'setsunai', hk: 'down' }], ['K', 'regret', '……うん。\n言わない。ぜったい、言わないよ。', { cam: 'k', lk: null, k: { id: 'relief', fade: 0.35, hold: [0.7] }, fk: [[0, 'sad'], [1.5, 'nakiwarai']], hk: [[0.1, 'deep']] }]], () => { if (f.n === 3) say([['A', 'smile', '三枚とも、そろったね。……とばりが、ほどけていく。']]); }); }
// ---------- 散歩：放送室で、昔の四角に会う（話しかけるたびに、つぎの話） ----------
const ARUKI = [
  [['S', 'smile', '……やあ。午後の曲、\nまだ 決まってないんだ。', { cam: 'b' }], ['K', 'grin', '元気なやつ！\n思いっきり、走りたくなるの！', { cam: 'k', k: 'cheer' }], ['A', 'smile', '夕方は、しずかなのも いいな。', { cam: 'a', a: 'listen' }], ['S', 'smile', '……じゃあ、両方。\n順番に、かけようか。', { cam: 'b' }]],
  [['S', 'serious', 'この つまみだけ、重いんだ。\n三番の。', { cam: 'b' }], ['K', 'wonder', '直さないの？', { cam: 'k', k: 'hatena' }], ['S', 'smile', '……クセがあるほうが、\nぼくは、好きかな。', { cam: 'b' }], ['A', 'smile', 'ふふ。……わかる気がする。', { cam: 'a', a: 'laugh' }]],
  [['S', 'smile', '放送室って、学校で いちばん\n遠くまで、声がとどく場所なんだ。', { cam: 'b' }], ['A', 'puzzled', 'ひとりで、さみしくない？', { cam: 'a', fa: 'trouble', ha: 'lean' }], ['S', 'smile', '……いまは、さみしくないよ。', { cam: 'b', fb: 'shy' }], ['K', 'joy', 'へへっ。……また、来るね！', { cam: 'k', k: 'wave', fk: 'happy' }]],
];
function walkBoy() {
  const y = FY(2); boyPut(103.45, y, 15.4, 90, 'lean'); BOY.shard = 0; BOY.mark = 1; ST.wbI = ST.wbI || 0;
  addObj({ id: 'wboy', x: 103.45, y: y + 0.9, z: 15.4, r: 2.3, cone: 1.4, pri: 1, label: '四角に、話しかける', on: () => { DUO.stage = 1; pairTo([[101.55, 14.55, 78], [101.35, 16.15, 98]], y); boyAct({ act: 'stand', turn: -92, lk: 'k' }); for (const h of H) h.lk = [BOY.x, y + 1.57, BOY.z]; talk(ARUKI[ST.wbI++ % ARUKI.length], () => { DUO.stage = null; boyAct({ act: 'lean', turn: 90, lk: null }); }, { stage: 1 }); } });
  say([['S', 'smile', '……お昼の放送です。放送室は、いつでも あいてます。']]);
}
// ---------- 二階のラボ（寄り道）：作りかけのドローン ----------
const LAB = { p: [22.6, 3.75, -2.0] };      // 1号館2階の技術室（二人のころの、ラボ）。廊下がわの、作業台の上
MD_BUILD.dron = b => { b.sph(0, 0, 0, 0.095, '#e9eef8', 0, 10, 0.72); b.sph(0, 0.012, -0.075, 0.036, '#2a3350', 0, 8); b.sph(0, 0.014, -0.098, 0.020, '#7fe0ff', 1, 8); for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.571, s = Math.sin(a), c = Math.cos(a); b.tube([[s * 0.07, 0.01, c * 0.07], [s * 0.19, 0.035, c * 0.19]], [0.012, 0.009], 5, '#8a94ac'); b.lathe([[0.03, 0.020], [0.065, 0.017]], 8, i === 1 ? '#c8a24a' : '#5a6480', 0, { x: s * 0.19, z: c * 0.19, cap: 1 }); if (i !== 1) b.at(mM(mT(s * 0.19, 0.070, c * 0.19), mY(i * 0.8 + 0.3)), b => b.box(-0.095, -0.003, -0.010, 0.095, 0.003, 0.010, '#cfd8ea')); } b.at(mM(mT(0.27, -0.055, 0.10), mY(0.6)), b => b.box(-0.095, -0.003, -0.010, 0.095, 0.003, 0.010, '#cfd8ea')); };
MD_BUILD.zumen = b => { b.box(-0.30, 0, -0.21, 0.30, 0.004, 0.21, '#2f5fae'); for (let i = 0; i < 5; i++) b.box(-0.26, 0.004, -0.17 + i * 0.075, 0.26 - (i % 3) * 0.11, 0.0055, -0.165 + i * 0.075, '#dfeaff'); b.lathe([[0.0045, 0.085], [0.006, 0.085]], 14, '#dfeaff', 0, { x: 0.14, z: -0.02 }); b.lathe([[0.0062, 0.074], [0.0066, 0.001]], 14, '#2f5fae', 0, { x: 0.14, z: -0.02 }); };
function labObj() {
  const p = LAB.p, y = LAB.y === undefined ? (LAB.y = Math.max(p[1] + 0.02, floorAt(p[0], p[1] + 1.2, p[2], 0))) : LAB.y; addObj({ id: 'lab', x: p[0], y: y + 0.2, z: p[2], r: 2.3, cone: 1.3, pri: 0.4, label: 'つくえの上を、見る', ok: () => !SM.lab && FG.war === 0, far: 26, draw: (o, dt) => { prop('zumen', mM(mT(p[0], y + 0.004, p[2]), mY(0.2)), { sh: 0 }); prop('dron', mM(mT(p[0] - 0.05, y + 0.085, p[2]), mY(0.5)), { sh: 1, gc: [120, 220, 255], glow: 1.5 + Math.sin(o.t * 2) }); if (!SM.lab) pickGlow(p[0], y + 0.25, p[2], dt, 0.5); },
    on: () => { SM.lab = 1; DUO.stage = 1; pairTo([[p[0] - 0.46, p[2] + 1.27, 10], [p[0] + 0.46, p[2] + 1.29, -10]], p[1]); talk([
      ['K', 'wonder', 'これ……ドローン？', { cam: [p[0] - 0.28, y + 0.44, p[2] - 1.38, p[0] + 0.02, y + 0.13, p[2] + 1.0, 0.82], lk: [p[0], y, p[2]], fk: 'sparkle', k: 'think', hk: 'lean' }], ['A', 'puzzled', '図面も、あるよ。\n……何回も、書き直してある。', { cam: 'a', k: 'stand', a: { id: 'think', fade: 0.3 }, fa: [[0, 'hatena'], [1.8, 'gentle']] }], ['S', 'smile', 'あ、それ、ぼくの。\n何回 やっても、ひっくり返るんだ。', { cam: 'two2', k: { id: 'gentle', fade: 0.3, hold: [1.6] }, fk: [[0, 'gentle'], [1.6, 'happy']], hk: 'tilt', a: 'laugh', fa: 'happy' }], ['S', 'smile', '三ノ宮先生は、「もう一回」しか\n言わないし。', { k: ['nod', 'stand'], fk: 'smile', fa: 'gentle', ha: [[0.5, 'nod']] }], ['K', 'warm', '……飛ぶよ。\nぜったい、飛ぶ。', { cam: 'k', k: { id: 'resolve', from: 0.55, fade: 0.34, rate: 0.85, fx: 0 }, fk: [[0, 'setsunai'], [1.1, 'proud']] }], ['S', 'smile', '……なんで、わかるの？', { cam: 'two', k: 'startle', fk: 'startle', ha: 'tilt', fa: 'awkward' }], ['K', 'tehe', 'え？　……カン！', { cam: 'k', k: { id: 'idea', at: 0.5 }, fk: [[0, 'surprise'], [0.6, 'wink']] }], ['S', 'smile', 'はは。……じゃあ、もう一回、\nやってみようかな。', { cam: 'two2', k: 'cheer', fk: 'joy', a: 'clap', fa: 'happy' }],
    ], () => { DUO.stage = null; healBoth(40); SH.smoke = Math.min(3, SH.smoke + 1); SH.arr = Math.min(SH.arrM, SH.arr + 4); toast('四角の、作りかけのドローン', '……すこし、元気が出た（体力と、道具が ふえた）', 6); }, { stage: 1 }); } });
}
const healBoth = v => { for (const h of H) if (!h.PL.dead) withHero(h, () => plHeal(v)); };
// ---------- 物理室：ひとりが輪で灯を呼び、もうひとりが守る ----------
const RG = [135.7, -17.05], RGS = { on: 0, k: 0 };
function ringDraw(dt, p) {
  const y = FY(4) + 0.03, k = RGS.k = clamp(RGS.k + (RGS.on ? dt * 2 : -dt * 2), 0, 1); if (k <= 0) return; const s = 1.15 * k, a = ST.t * 0.6; for (const [r, w, c] of [[s, 0.9, [130, 205, 255]], [s * 0.72, -1.4, [255, 224, 150]]]) { const b = a * w, q = i => [RG[0] + Math.cos(b + i * 1.5708) * r * 1.414, y, RG[1] + Math.sin(b + i * 1.5708) * r * 1.414]; fxQuad([q(0), q(1), q(2), q(3)], [[-1, -1], [1, -1], [1, 1], [-1, 1]], c, 0.95 * k, 8, 1); } RD.PL.push({ x: RG[0], y: y + 0.7, z: RG[1], r: 6, c: [0.6 * k, 0.9 * k, 1.4 * k] }); if (Math.random() < dt * 22) { const e = Math.random() * 6.283; fxAdd({ x: RG[0] + Math.cos(e) * s, y, z: RG[1] + Math.sin(e) * s, vy: 0.9 + Math.random(), k: 0, s: 0.05, s1: 0, l: 1.3, c: [170, 220, 255], a: 0.95 }); }
  if (p > 0) { const L = DR.lamp4, h = 1.35; for (let i = 0; i < 2; i++) fxAdd({ x: RG[0] + (L[0] - RG[0]) * Math.random(), y: y + h + (L[1] + 0.3 - y - h) * Math.random(), z: RG[1] + (L[2] - RG[1]) * Math.random(), k: 0, s: 0.08, s1: 0.02, l: 0.5, c: [255, 232, 170], a: 0.9 }); }
}
function ringTick(f, dt) {
  const y = FY(4); ringDraw(dt, f.k === 2 ? f.p : 0);
  if (f.k === 0) { if (!foesOf('ph').length) { f.k = 1; RGS.on = 1; hudObj('光の輪で、灯を呼ぶ', '物理地学実験室'); say([['S', 'serious', '床に、輪が ひらいた。……ひとりが 中で\n灯を呼ぶあいだ、もうひとりが 守るんだ。'], ['A', 'smile', '二人いて、よかったね。']], { pr: 2 }); addObj({ id: 'ring', x: RG[0], y: y + 0.9, z: RG[1], r: 2.3, cone: 1.5, pri: 1, label: () => mateH().nm + 'に、灯を呼んでもらう', ok: () => f.k === 1 && FG.war === 0 && !mateH().PL.dead, on: () => {
    f.k = 2; f.n = 0; f.tw = 1.2; const m = mateH(); f.who = m.i; DUO.task = null; mateAsk({ x: RG[0], y, z: RG[1], yaw: Math.atan2(DR.lamp4[0] - RG[0], -(DR.lamp4[2] - RG[1])), act: 'gem', from: 0.9, rate: 0.02, dur: 999, lim: 4, ring: 1 }); say(m.i ? [['A', 'cheer', '呼んでみるね。……紅、お願い！'], ['K', 'resolve', 'まかせて！　だれも、近づけない！']] : [['K', 'cheer', 'あたしが呼ぶ！　蒼、お願い！'], ['A', 'awaken', 'うん。……守るよ。']], { pr: 2 }); } }); } }
  else if (f.k === 2) {
    const m = H[f.who], q = DUO.task; if (ACT === f.who) { f.k = 1; DUO.lock = 0; DUO.task = null; m.lock = 0; withHero(m, () => hGo('loco', 'idle')); hudObj('光の輪で、灯を呼ぶ', H[f.who ^ 1].nm + 'を起こして、もう一度'); return false; }      // 守る方が倒れて、入れかわった：呼ぶのを止めて、すぐ動けるようにする（進みは、のこす）
    DUO.lock = 1; m.PL.inv = 0.5; const nr = foesOf('ph').some(e => foeAlive(e) && e.st !== 'born' && Math.hypot(e.x - RG[0], e.z - RG[1]) < 2.0 && e.k !== 'l'); if (q && q.on && !nr) f.p = Math.min(1, f.p + dt / 21); if (nr && !f.nr) { f.nr = 1; say([[f.who ? 'A' : 'K', 'damage', 'ち、近い……！　光が、とぎれちゃう！']], { pr: 2 }); }
    hudObj(m.nm + 'を、守る', nr ? 'そばの敵を、しりぞけて！　' + Math.floor(f.p * 100) + '%' : '灯を呼んでいる　' + Math.floor(f.p * 100) + '%'); f.tw -= dt; const al = foesOf('ph').length;
    if (f.tw <= 0 && al < 3 && f.p < 0.9 && f.n < 7) { f.n++; f.tw = f.n < 3 ? 2.6 : 3.4; const S = [[139.6, -20.0], [139.8, -14.4], [136.6, -20.2]][f.n % 3]; for (const e of squad('ph', [[f.n === 5 ? 'c' : 'h', S[0], y, S[1], -90, NEWH({ hp: f.n === 5 ? undefined : 44 })]])) e.tg = f.who; } for (const e of foesOf('ph')) if (e.st === 'fight' && Math.hypot(e.x - P.x, e.z - P.z) > 3.0) { e.tg = f.who; e.lk = [m.P.x, m.P.y, m.P.z]; }
    if (f.p >= 1) { f.k = 3; DUO.lock = 0; DUO.task = null; m.lock = 0; withHero(m, () => hGo('loco', 'idle')); RGS.on = 0; cageSet(null, false); sfx('right'); for (const e of foesOf('ph')) foeDie(e, {}, false); hudObj('灯に、手をかざす', '物理地学実験室'); say([['K', 'joy', 'やったー！'], ['S', 'smile', '……きれいな光だ。ここからでも、見える。']], { pr: 2 }); delObj('ring'); lampObj(3, () => lampTalk(3, f)); }
  }
  return false;
}
