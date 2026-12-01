// ステージの前の会話シーン。台詞ごとに、話す子の顔のカットイン（斜めの帯）がすべり込む。
// 画面は 1920x1080 の仮想座標（HUD と同じ）。二人の立ち姿だけは、ゲームの座標で 55_render.js から描く。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, U = R.UI, T = U.T, panel = U.panel, PI = Math.PI;
  var PINK = '#ff4fb0', CYAN = '#37e6ff', PICS = {};
  var IN = 30, OUT = 34, SPEED = 0.55, GAP = 50;      // IN = 会話が始まるまでの間、OUT = 終わりの演出の長さ、SPEED = 1 フレームに出る文字数、GAP = 二人の間隔

  // 台本。who = 話す子、face = 表情（normal / anger / joy / damage / sad 悲しみ / silly おとぼけ / shy 照れ）、
  //       pose = 立ち姿（'event' = 決めポーズ、'stance' = 構え。省略すると、ふつうの立ち姿）、text = 台詞（1 行ずつ。30 文字まで）
  // このみさんの作品解説に沿った会話にしてある:
  //   性格も戦い方も正反対の二人が、ひとつの魔法陣を介して共に戦う。違うからこそ噛み合う。
  //   紅 = 大鎌を手に、荒々しく踏み込む。蒼 = 静かな微笑みのまま刀を構え、流れを読む。
  R.TALKS = {
    // 四角 明宏（よすみ あきひろ）= 二人の武器を作ったメカニック。通信で二人を支える（その場にはいないので、立ち姿は出ない）。
    //   四角の face は smile / serious / shout（シートの大きな絵と、カットインの絵）。台詞の中身はシートの説明と決め台詞に沿わせた
    //   後半は、武器を作った四角が「おさらい」として、連続攻撃・チャージ攻撃・交代（切り替え）・合体技を自然に教える
    stage1: [
      { who: 'kurenai', face: 'silly', text: ['うわ、機械兵がいっぱい！', 'ねえ蒼、まとめて薙ぎ払っちゃっていい？'] },
      { who: 'aoi', face: 'normal', text: ['待って、紅。先に流れを読ませて。', '姫さまを助ける前に倒れたら、意味がないよ。'] },
      { who: 'shikaku', face: 'smile', text: ['――二人とも、聞こえる？　こちら四角。', '解析が終わった。ここからは、ぼくも通信で手伝うよ。'] },
      { who: 'kurenai', face: 'joy', text: ['四角！　ナイスタイミング！', 'この大鎌、今日もぜっこうちょうだよ！'] },
      { who: 'shikaku', face: 'smile', text: ['当然。その大鎌も、蒼の刀も、ぼくが作ったんだから。', '壊れたら、直せばいい。……あ、もっといいものに改良しよう。'] },
      { who: 'aoi', face: 'joy', text: ['ふふっ、頼りにしてるね。', 'それで四角、姫さまの居場所は？'] },
      { who: 'shikaku', face: 'serious', text: ['この水道橋を抜けた先、玉龍学園のいちばん奥。', '姫さまは、あの《龍》に囚われている。'] },
      { who: 'kurenai', face: 'joy', text: ['よーし、だったら急ごう！', '月がもっと紅くなる前に、ぱぱっと助け出すよ！'] },
      // ここから、武器のおさらい（連続攻撃 → チャージ攻撃 → 交代 → 合体技）
      { who: 'shikaku', face: 'serious', text: ['焦らないで。急ぐなら、武器のおさらいをしておこう。', '攻撃は、続けて振るほど技がつながって連撃になる。'] },
      { who: 'kurenai', face: 'silly', text: ['それなら得意！　どんどん振ればいいんだよね？', 'あたしの大鎌、止まらないよー！'] },
      { who: 'shikaku', face: 'smile', text: ['それと、攻撃ボタンを押したまま、力をためてみて。', '刃が光ったら離す。――大技のチャージ攻撃が出るよ。'] },
      { who: 'aoi', face: 'normal', text: ['重くて強い大鎌と、軽くて速い刀。', '正反対だから、相手に合わせて入れ替われるね。'] },
      { who: 'shikaku', face: 'serious', text: ['そう。二人の武器は、魔法陣でつないである。', '切り替えれば一瞬で交代。疲れた方は後ろで休める。'] },
      { who: 'kurenai', face: 'joy', text: ['へへっ、やることはいつもどおり！', 'あたしが道をこじ開けて、蒼がその隙を縫う！'] },
      { who: 'shikaku', face: 'serious', text: ['敵に攻撃を当てるほど、二人の交錯ゲージがたまる。', '満ちたら、力を重ねるんだ。――『紅蒼交錯』を。'] },
      { who: 'aoi', face: 'shy', text: ['二人の技を、ひとつに……。', 'うん。正反対だから、噛み合うんだよね。'] },
      { who: 'shikaku', face: 'shout', text: ['機械兵、来るよ！　道案内と解析は、ぼくに任せて。', '行って、二人とも！'] },
      { who: 'kurenai', face: 'joy', pose: 'event', text: ['よーし、行っくよー、蒼！', '待ってて、姫さま。いま助けに行くからね！'] },
      { who: 'aoi', face: 'joy', pose: 'stance', text: ['うん。背中は任せて、紅。', '四角、案内をお願いね。'] }
    ],
    // ステージ 1 のボス「重機兵ガーディアン」が画面に入ってきたとき（50_game.js の updBossTrigger から）。
    //   四角が、地面を叩く衝撃波・突進のあとの隙・ぎりぎりのダッシュ回避からの反撃を教える
    guard: [
      { who: 'kurenai', face: 'surprise', text: ['わわっ、なにあれ！？　でっかい機械兵！', '道、ふさがれちゃってるよー！'] },
      { who: 'shikaku', face: 'serious', text: ['――重機兵ガーディアン。この水道橋の門番だ。', '装甲が厚くて、ふつうの機械兵とはわけが違う。'] },
      { who: 'aoi', face: 'normal', text: ['動きは重そう。でも、一撃も重そうだね。', '四角、何か弱いところはある？'] },
      { who: 'shikaku', face: 'serious', text: ['地面を叩くと、衝撃波が左右に走る。跳んでよけて。', '突進は、壁にぶつかったあとが隙だらけだよ。'] },
      { who: 'shikaku', face: 'smile', text: ['それと、攻撃をダッシュでぎりぎりよけてみて。', '見切れたら、反撃の一撃が重くなる。'] },
      { who: 'kurenai', face: 'joy', text: ['ぎりぎりでよけて、どーんと反撃！', 'へへっ、そういうの大好き！'] },
      { who: 'aoi', face: 'joy', pose: 'stance', text: ['ふふっ、紅らしいね。', '私が流れを読むから、合わせていこう。'] },
      { who: 'kurenai', face: 'anger', pose: 'stance', text: ['よーし、まずはこいつから！', '行っくよー、蒼！'] }
    ],
    // 重機兵ガーディアンを倒したあと（50_game.js の updBossTrigger から）。終わると、ステージクリア。
    //   水道橋はここで終わり。四角が、この先の鉄塔へ向かうよう伝える（くわしい事情は、ステージ 2 の前の会話で）
    guard_end: [
      { who: 'kurenai', face: 'joy', text: ['やったー！　門番、撃破！', 'へへっ、ぎりぎりの反撃、決まったでしょ？'] },
      { who: 'aoi', face: 'joy', text: ['うん、すごかったよ、紅。', '息、ぴったりだったね。'] },
      { who: 'shikaku', face: 'smile', text: ['二人とも、おつかれさま。武器の具合はどう？', '……刃こぼれなし。さすが、ぼくの作品だね。'] },
      { who: 'kurenai', face: 'wry', text: ['四角、ちょっと自分のこと褒めすぎじゃない？', 'でも、ありがと！'] },
      { who: 'aoi', face: 'normal', text: ['水道橋は、ここで終わり。', '学園までは、まだ遠いね。'] },
      { who: 'shikaku', face: 'serious', text: ['この先に、空まで届く鉄塔がある。', '学園へ行く道は、そこにつながってる。'] },
      { who: 'kurenai', face: 'joy', pose: 'event', text: ['鉄塔かぁ……よーし、どんどん行こう！', '待っててね、姫さま！'] },
      { who: 'aoi', face: 'joy', pose: 'stance', text: ['ふふっ、うん。行こう、紅。'] }
    ],
    // ステージ 2（鉄塔）の前: 見上げるほど高い塔を前に二人がためらい、四角が通信で励ます
    tower: [
      { who: 'kurenai', face: 'silly', text: ['うわー……てっぺん、見えない！', 'これ、雲の上まで続いてるんじゃない？'] },
      { who: 'aoi', face: 'normal', text: ['足場は細くて、風も強い。', '踏み外したら、戻れない高さだね。'] },
      { who: 'kurenai', face: 'wry', text: ['あはは……高いところ、ちょっとだけ苦手かも。', 'ねえ、回り道とか、ないかな？'] },
      { who: 'shikaku', face: 'serious', text: ['――聞こえる？　こちら四角。', '学園へ渡る橋は、《龍》の結界で塞がれてる。'] },
      { who: 'shikaku', face: 'serious', text: ['この鉄塔のてっぺんから、結界の上を越えるしかない。', '道は、ここだけなんだ。'] },
      { who: 'aoi', face: 'puzzled', text: ['……四角、ひとつ確認させて。', '途中で足を踏み外したら、どうなるの？'] },
      { who: 'shikaku', face: 'smile', text: ['大丈夫。途中の端末に触れておけば、', '落ちても、そこからやり直せる。'] },
      { who: 'shikaku', face: 'smile', text: ['それに、その大鎌も刀も、ぼくが軽く作ってある。', '二人の跳ぶ力を、いちばん活かせるように。'] },
      { who: 'kurenai', face: 'joy', text: ['四角の作った武器なら、ぜったい大丈夫！', '……でも、下はなるべく見ないでおこっと。'] },
      { who: 'shikaku', face: 'shout', text: ['なら、上だけ見て！　下は、ぼくが見張ってる。', '足場は全部、真下から跳べば乗れるよ。'] },
      { who: 'aoi', face: 'relief', text: ['上だけ見る、か。……うん、それならできそう。', '紅、私が先に流れを読むね。ついてきて。'] },
      { who: 'kurenai', face: 'joy', pose: 'event', text: ['ううん、先に行くのは、あたし！', 'てっぺんで、思いっきり叫んでやるんだから！'] },
      { who: 'shikaku', face: 'smile', text: ['その意気だ。てっぺんで、また通信する。', '――行って、二人とも！'] },
      { who: 'aoi', face: 'joy', pose: 'stance', text: ['うん、行こう、紅。', '姫さまは、この塔の先だよ。'] }
    ],
    // ステージ 3（空中回廊）の前: 鉄塔のてっぺんから見下ろす雲海。結界の上を通る飛空艇の航路を、乗り継いで学園へ渡る
    //   四角は、止まらない流れ（強制スクロール）と、乗り物を乗り継ぐことを教える
    sky: [
      { who: 'kurenai', face: 'joy', text: ['やっほーっ！', '……へへっ、てっぺんで叫べた！'] },
      { who: 'kurenai', face: 'surprise', text: ['わぁ……！　下、ぜんぶ雲だよ！', '蒼、見て。雲の上を、船が走ってる！'] },
      { who: 'shikaku', face: 'serious', text: ['――聞こえる？　こちら四角。', '学園の結界の上を、飛空艇の航路が通ってる。'] },
      { who: 'shikaku', face: 'serious', text: ['飛空艇、エアカー、浮き足場。', '乗り継いでいけば、結界を越えて学園に着ける。'] },
      { who: 'aoi', face: 'normal', text: ['……風が強いね。景色も流れていく。', '立ち止まってる時間は、なさそう。'] },
      { who: 'shikaku', face: 'shout', text: ['そう、航路の流れは止まらない。', '足もとが消える前に、次の足場へ跳んで！'] },
      { who: 'kurenai', face: 'joy', pose: 'event', text: ['高いのは、もう慣れっこ！……たぶん！', 'よーし、全部まとめて乗り継いじゃおう！'] },
      { who: 'aoi', face: 'joy', pose: 'stance', text: ['右上へ、まっすぐ。', 'ふふっ、流れに乗っていこう、紅。'] }
    ],
    // ステージ 3（空中回廊）のゴール、飛空艇のデッキに降り立ったあと（50_game.js の updGoal から）。終わると、ステージクリア。
    //   飛空艇は学園の真上。デッキから飛び降りるところで終わり、ステージ 4 の前の会話「――よっ、と！　着地成功！」へつながる
    sky_end: [
      { who: 'kurenai', face: 'joy', text: ['着艦ーっ！　ぜんぶ乗り継いだよ！', 'へへっ、高いところ、もう怖くないもんね！'] },
      { who: 'aoi', face: 'joy', text: ['ふふっ、さっきは『たぶん』って言ってたのに。', '……でも、ほんとうに、よくがんばったね。'] },
      { who: 'shikaku', face: 'smile', text: ['二人とも、おつかれさま。航路は、ここで終わりだよ。', 'その飛空艇は、いま学園の真上にいる。'] },
      { who: 'aoi', face: 'normal', text: ['……下に見えるのが、玉龍学園。', '月の光が、あそこだけ紅く濁ってる。'] },
      { who: 'kurenai', face: 'surprise', text: ['えっ、ここから降りるの！？　階段とか……', '……ないよね。うん、知ってた！'] },
      { who: 'shikaku', face: 'serious', text: ['結界は、この真下で途切れてる。', 'デッキの端から飛び降りれば、学園の中に入れる。'] },
      { who: 'aoi', face: 'shy', text: ['姫さま、もうすぐだね。', '……紅、手、つなぐ？'] },
      { who: 'kurenai', face: 'joy', pose: 'event', text: ['へへっ、つながなくても平気！……でも、つなぐ！', 'せーのっ！'] }
    ],
    // ステージ 4（玉龍学園）の前:鉄塔から結界を越えて降り立つ。《龍》はもうすぐそこにいる、と四角が知らせる
    school: [
      { who: 'kurenai', face: 'joy', text: ['――よっ、と！　着地成功！', 'ここが玉龍学園かぁ！'] },
      { who: 'aoi', face: 'normal', text: ['月が、さっきより紅い……。', '空気が重いね。何かが、すぐ近くにいる。'] },
      { who: 'shikaku', face: 'serious', text: ['――二人とも、聞こえる？　こちら四角。', '結界の上、無事に越えられたみたいだね。'] },
      { who: 'shikaku', face: 'serious', text: ['でも、気をつけて。反応がとても大きい。', '《龍》は、もうすぐそこにいる。'] },
      { who: 'kurenai', face: 'surprise', text: ['えっ、すぐそこって……どのくらい！？', 'ま、まだ心の準備が……なんてね、へへっ！'] },
      { who: 'shikaku', face: 'shout', text: ['学園のいちばん奥、桜の並木の先だ。', '息づかいまで、こっちの計器に届いてる。'] },
      { who: 'aoi', face: 'normal', text: ['「行けば、わかる」――井立さんの言葉。', 'その答えも、きっとこの先にあるね。'] },
      { who: 'aoi', face: 'shy', text: ['姫さまも、そこにいる。', '……やっと、ここまで来たね。'] },
      { who: 'shikaku', face: 'serious', text: ['ただ、足もとは穴だらけだ。落ちたら戻れない。', '足場をひとつずつ、確かめて渡って。'] },
      { who: 'kurenai', face: 'joy', pose: 'event', text: ['龍がすぐそこなら、迷ってるヒマなんてない！', '待ってて、姫さま！'] },
      { who: 'shikaku', face: 'smile', text: ['その意気だ。最後まで、ぼくが見てる。', '――行って、二人とも！'] },
      { who: 'aoi', face: 'normal', pose: 'stance', text: ['うん。紅、四角。', '――ここで、終わらせよう。'] }
    ],
    // ステージ 4 のボス「玉龍」と会ったとき（35_dragon.js の intro から）。龍は話さない。紅・蒼・四角が龍を前に話す
    //   四角は、龍の動き（空を飛び、岸に降りて羽を休める・突進の光の帯）を知らせる
    dragon: [
      { who: 'kurenai', face: 'surprise', text: ['出たっ……！　これが、《龍》……！', 'ちょっと、おっきすぎない！？'] },
      { who: 'aoi', face: 'normal', text: ['紅い月と、同じ色の瞳……。', 'あの奥に、姫さまの気配がする。'] },
      { who: 'shikaku', face: 'shout', text: ['――反応、最大！　まちがいない、玉龍だ。', '姫さまは、あの龍の結界の中にいる。'] },
      { who: 'shikaku', face: 'serious', text: ['龍は空を飛び回って、ときどき岸に降りて羽を休める。', '降りたときが、攻めどきだよ。'] },
      { who: 'shikaku', face: 'serious', text: ['足もとは穴の上だ。突進の前の、光の帯に気をつけて。', '落ちたら、そこで終わりだからね。'] },
      { who: 'aoi', face: 'normal', text: ['……待って、紅。あの龍、さっきからずっと、', '奥をかばってる。……井立さんが守っていたのは――'] },
      { who: 'kurenai', face: 'surprise', text: ['ほんとだ……。でも、来るよ！', '蒼、跳んで！'] },
      { who: 'kurenai', face: 'anger', pose: 'stance', text: ['龍でもなんでも、どーんと来い！', '姫さまは、返してもらうよ！'] },
      { who: 'aoi', face: 'normal', pose: 'stance', text: ['二人で、ひとつ。', '――行くよ、紅！'] }
    ],
    // 玉龍が真の力を解き放ったとき（HP が半分を切ったとき。35_dragon.js の roar から。はじめての 1 回だけ）。
    //   最後に蒼が押されかけたところで、助っ人の大森が駆けつける（36_mako.js → 会話 mako）
    dragon_rage: [
      { who: 'shikaku', face: 'shout', text: ['龍の力が跳ね上がった！　これが、真の力……！', '動きが速い。一撃も重い。まともに受けたら危ないよ！'] },
      { who: 'kurenai', face: 'serious', text: ['うわっ、さっきまでと全然ちがう……！', 'で、でも、ここで引くわけには……！'] },
      { who: 'aoi', face: 'normal', pose: 'stance', text: ['落ち着いて、紅。流れは、読めてる。', '……読めてる、けど――このままじゃ、押し切られる。'] }
    ],
    // 助っ人「大森 茉子」が駆けつけたとき（36_mako.js から。はじめての 1 回だけ）。大森は二人のお姉さん役。
    //   紅は「茉子ねえ」、蒼は「茉子さん」と呼ぶ。決め台詞はシートの「無理はしないで。――ちゃんと、私が支えるから。」
    //   四角の「予定には、なかった」は、四角が黒幕であることの伏線（kurose_end）
    mako: [
      { who: 'mako', face: 'command', text: ['――そこまで。二人とも、いったん息を整えて。', '回復は、私が引き受けるから。'] },
      { who: 'kurenai', face: 'surprise', text: ['茉子ねえ！？　なんで、ここに！？'] },
      { who: 'mako', face: 'normal', text: ['結界が張られる前から、ずっと学園にいたの。', '取り残された人たちを逃がして、それから二人を探しに来たんだよ。'] },
      { who: 'aoi', face: 'shy', text: ['茉子さん……。', '来てくれて、すごくうれしい。'] },
      { who: 'mako', face: 'puzzled', text: ['蒼。また一人で、全部背負おうとしてたでしょう。', '紅も。顔に「無茶してます」って書いてあるよ。'] },
      { who: 'kurenai', face: 'wry', text: ['うっ……ばれてる……。'] },
      { who: 'shikaku', face: 'serious', text: ['……大森 茉子さん。玉龍学園の。', '――予定には、なかったけど。……助かるよ。'] },
      { who: 'mako', face: 'anger', text: ['無理はしないで。', '――ちゃんと、私が支えるから。'] },
      { who: 'kurenai', face: 'joy', pose: 'stance', text: ['よーし、百人力！', 'もう一回、いくよ、蒼！'] },
      { who: 'aoi', face: 'joy', pose: 'stance', text: ['うん。茉子さん、背中はお願いね。'] }
    ],
    // 玉龍を倒したあと（50_game.js の updBossTrigger から）。終わると、ステージクリア → エンディング
    //   四角の裏切り（2026-11-28 の要望）: 龍はもともと四角が封じていて、わざと二人に倒させた。二人を始末しようとすると、
    //   大森が二人を連れて脱出し、黒瀬がおとりになって皆を逃がし、やられる。
    //   「龍は姫の番人だった」「四角が武器を止める」「黒瀬がカメラを託す」は、私の解釈（つじつま合わせ）
    //   exit = この台詞から、二人が右へ走り去る（大森も一緒に。36_mako.js の draw）
    dragon_end: [
      { who: 'kurenai', face: 'joy', text: ['やったぁ……！', '龍、倒したよー！'] },
      { who: 'aoi', face: 'relief', text: ['……よかった。', 'これで、姫さまを迎えに行けるね。'] },
      { who: 'mako', face: 'relief', text: ['……ふう。二人とも、よくがんばったね。', 'あとで、ちゃんと手当てさせてね。'] },
      { who: 'kurenai', face: 'smile', text: ['へへっ、四角、ありがとね！', '最後まで、ずーっと見ててくれて！'] },
      { who: 'shikaku', face: 'smirk', text: ['うん。最後まで、ずっと見てたよ。', '――本当に、よく倒してくれたね。'] },
      { who: 'shikaku', face: 'calc', turn: true, text: ['あの龍を学園に封じたのは、ぼくだ。結界を張ったのも。', 'でも、封じた者には、龍の命を奪えない。そういう制約があってね。'] },
      { who: 'aoi', face: 'puzzled', text: ['……四角？', '何を、言ってるの。'] },
      { who: 'shikaku', face: 'smirk', text: ['だから、ぼくには君たちが必要だったんだ。', '二人をつなぐ、あの魔法陣。あれで、君たちの刃は龍に届いた。'] },
      { who: 'kurenai', face: 'surprise', text: ['うそ……。じゃあ、姫さまは……！？', '道案内も、解析も、ぜんぶ……！'] },
      { who: 'shikaku', face: 'calc', text: ['姫さまは、ぼくの結界の中だよ。龍は、その番人だった。', '番人は、もういない。……二人のおかげでね。'] },
      { who: 'aoi', face: 'sad', text: ['……井立さんが、龍を守っていたのは。', '「行けば、わかる」って、このことだったんだね。'] },
      { who: 'shikaku', face: 'sneer', text: ['役目は、ここまで。その武器は、ぼくが作った。', '――だから、止めるのも、ぼくだ。'] },
      { who: 'kurenai', face: 'surprise', text: ['えっ……大鎌が、光らない……！？', '蒼、刀は！？'] },
      { who: 'aoi', face: 'damage', sysErr: true, text: ['……だめ。', '魔法陣が、消えてる。ドローンも……！'] },
      { who: 'shikaku', face: 'order', text: ['さよなら、二人とも。', '機械兵、全機――始末して。'] },
      { who: 'mako', face: 'command', text: ['――そこまで。二人とも、私につかまって。', '言ったでしょう。ちゃんと、私が支えるって。'] },
      { who: 'mako', face: 'puzzled', text: ['四角くんのドローンも、止まってる……。', 'この子も、置いていけないね。持っていこう。'] },
      { who: 'shikaku', face: 'rage', text: ['……大森 茉子。やっぱり、きみだけは予定になかった。', 'でも、出口は全部、塞いであるよ。'] },
      { who: 'kurose', face: 'camera', text: ['――なら、こじ開けるまでだ。', '二人とも、門から離れてろ。'] },
      { who: 'kurenai', face: 'surprise', text: ['黒瀬さん！？'] },
      { who: 'kurose', face: 'grin', text: ['……遅かったか。すまない、二人とも。', '俺も、もっと早く確かめるべきだった。'] },
      { who: 'kurose', face: 'old', text: ['行け。ここは、俺が引き受ける。', 'このカメラを持っていけ。俺が集めた記録が残っている。'] },
      { who: 'aoi', face: 'sad', text: ['黒瀬さん、一人じゃ……！'] },
      { who: 'mako', face: 'anger', exit: true, text: ['……行くよ、紅、蒼。', 'あの人の覚悟を、無駄にしないで。'] },
      { who: 'kurenai', face: 'regret', text: ['四角ぃーっ！　ぜったい、戻ってくるからね！', '姫さまも、黒瀬さんも、取り戻すんだから！'] },
      { who: 'kurose', face: 'old', text: ['――真実を、見失うなよ。'] },
      { who: 'kurose', face: 'reach', text: ['黒瀬 龍士。通りすがりの、ただの空手使いだ。', 'さあ――まとめて、かかってこい。'] },
      { who: 'shikaku', face: 'waver', text: ['……覚えておくと言ったのは、きみだったね。', 'ぼくも覚えておくよ。――おやすみ、黒瀬 龍士。'] },
      { who: 'kurose', face: 'grin', text: ['……ふっ。', 'いい、月だ――。'] }
    ],
    // 中ボス「黒瀬 龍士」と初めて会ったとき（52_karate.js の enter から）。
    // シートの説明に沿わせてある: カメラを手にする異色の武闘家。正体と目的は謎。卓越した空手の技術で立ちはだかる
    //   黒瀬の face: camera（カメラを構えた笑み）/ old（1 枚目のシートの絵）/ grin（不敵な笑みの寄り）/ reach（手を突き出す）
    kurose: [
      { who: 'kurose', face: 'camera', text: ['――そこまでだ。', 'いい月、いい顔だ。一枚、撮らせてもらう。'] },
      { who: 'kurenai', face: 'anger', text: ['だれ！？　ごめん、こっちは急いでるの！', '姫さまが、あの《龍》に捕まってるんだから！'] },
      { who: 'kurose', face: 'old', text: ['知っている。だから、ここで確かめる。', '姫を取り戻せるだけの腕が、あるのかどうかをな。'] },
      { who: 'aoi', face: 'normal', text: ['……紅、気をつけて。この人、流れが読めない。', '構えは空手。でも、あのカメラ……何かある。'] },
      { who: 'kurose', face: 'grin', text: ['いい読みだ。拳も、蹴りも、光も――', '全部見切れたら、通してやる。'] },
      { who: 'kurose', face: 'reach', text: ['黒瀬 龍士。通りすがりの、ただの空手使いだ。', 'さあ――二人まとめて、かかってこい。'] },
      { who: 'kurenai', face: 'anger', pose: 'stance', text: ['言ったね！　よーし、行くよ、蒼！'] }
    ],
    // 黒瀬を退けたあと（52_karate.js の stDie から）。紅と蒼は先へ走り去り、残った黒瀬が通信の向こうの四角に話しかける。
    //   exit = この台詞から、二人が右へ走り去る（画面から消える）。四角が黒幕であることを、ここでにおわせる（はっきりとは言わない）
    kurose_end: [
      { who: 'kurose', face: 'old', text: ['……一つだけ、忠告しておこう。'] },
      { who: 'kurose', face: 'grin', text: ['目に見えるものも、耳に聞こえる言葉も、すべてが真実とは限らない。', '最後は、自分たちの目で判断しろ。'] },
      { who: 'kurenai', face: 'joy', text: ['よーし、通してもらったし、先を急ごう！', '黒瀬さん、撮った写真、あとで見せてね！'] },
      { who: 'aoi', face: 'normal', text: ['……ありがとう、黒瀬さん。', '行こう、紅。龍の足もとまで、あと少しだよ。'] },
      { who: 'kurose', face: 'old', exit: true, text: ['…………。', '――さて。聞いているんだろう、通信の向こうの君。'] },
      { who: 'shikaku', face: 'smile', text: ['……あれ、ばれてた？　こちら四角。', 'あの二人の武器を作った、ただのメカニックだよ。'] },
      { who: 'kurose', face: 'grin', text: ['ただの、か。……君は、結界のことに詳しいな。', 'どこで塞がり、どこで途切れるか。全部知っていた。'] },
      { who: 'kurose', face: 'camera', text: ['ひとつ聞かせろ。君がずっと見ているのは、', 'あの二人か？　それとも、あの二振りか？'] },
      { who: 'shikaku', face: 'calc', text: ['…………。どっちもだよ。', '刃が欠けたら、あの二人が困るだろう？'] },
      { who: 'kurose', face: 'old', text: ['そうか。だが、ファインダー越しだと、', '嘘は、よく見える。このカメラは真実を写すからな……'] },
      { who: 'shikaku', face: 'smirk', text: ['ふふっ、怖いなあ。', 'ぼくは、二人を見守ってるだけだよ。'] },
      { who: 'kurose', face: 'grin', text: ['……四角 明宏。その名前、覚えておこう。'] }
    ],
    // ステージ 2 のボス「井立 快晴」:鉄塔のてっぺんで、《龍》を守るために立ちはだかる（53_idachi.js の stIntro から）。
    //   シートの決め台詞「守るために、強くなる。…それが、今の俺の答えだ。」に沿わせた。龍を守る理由は、ここでは明かさない
    //   井立の face: smile / close / shout / kick
    idachi: [
      { who: 'idachi', face: 'smile', text: ['――ここまで登ってきたか。', '風の中、よく落ちなかったな。いい根性だ。'] },
      { who: 'kurenai', face: 'anger', text: ['だれ！？　ちょっと、そこどいて！', 'あたしたち、この先の《龍》に用があるの！'] },
      { who: 'idachi', face: 'close', text: ['知ってる。だから、俺がここにいる。', '井立 快晴。……《龍》を守る者だ。'] },
      { who: 'shikaku', face: 'serious', text: ['――二人とも、気をつけて。彼の動き、データにない。', '空手……それも、相当な使い手だ。'] },
      { who: 'aoi', face: 'puzzled', text: ['《龍》を、守る……？', 'あの龍は、姫さまを囚えているのに。'] },
      { who: 'idachi', face: 'close', text: ['事情は、それぞれだ。', '俺には俺の、守ると決めたものがある。'] },
      { who: 'kurenai', face: 'anger', text: ['うーん、ぜんぜんわかんない！', 'とにかく、姫さまは返してもらうよ！'] },
      { who: 'idachi', face: 'shout', text: ['なら、拳で語れ。', '守るために、強くなる。……それが、今の俺の答えだ。'] },
      { who: 'aoi', face: 'normal', pose: 'stance', text: ['……紅、本気で行こう。', 'この人、迷いがない。'] },
      { who: 'kurenai', face: 'anger', pose: 'stance', text: ['上等！　てっぺんまで来たんだもん、', 'ここで負けるわけにはいかないよ！'] }
    ],
    // 井立を倒したあと（53_idachi.js の stDie から）。終わると、登頂してステージクリア
    idachi_end: [
      { who: 'idachi', face: 'smile', text: ['……ふっ。完敗だ。', '二人で、ひとつ。……いい拳だった。'] },
      { who: 'kurenai', face: 'joy', text: ['へへっ、だから言ったでしょ！', 'じゃあ、通してもらうね！'] },
      { who: 'aoi', face: 'normal', text: ['……ひとつ、聞かせて。', 'どうして、《龍》を守っていたの？'] },
      { who: 'idachi', face: 'close', text: ['……俺の言葉だけでは、信じられないだろう。', '行けば、わかる。龍は、学園のいちばん奥だ。'] },
      { who: 'idachi', face: 'close', text: ['強い力を持つ者が、必ずしも悪とは限らない。', '龍が何を守ろうとしているのか、自分たちの目で確かめてこい。'] },
      { who: 'idachi', face: 'smile', text: ['結界の上の空を、飛空艇が渡っている。', '――戦うことだけが、答えではないぞ。'] },
      { who: 'kurenai', face: 'silly', text: ['……あれ？　なんか、悪い人じゃなさそう？'] },
      { who: 'aoi', face: 'joy', text: ['ふふっ。行こう、紅。', '答えは、あの龍のところにあるよ。'] }
    ],
    // 第2章 第1話（谷山）の前: 裏切りの夜が明けた、まぶしい昼の臨海通り。黒瀬のカメラを手に南へ。
    //   はじめは、学園から連れ出してくれた大森も一緒。井立と合流して帝国を調べるため、ここで別行動に移る（2026-11-28 の要望）。
    //   makoOut = この台詞から大森が右へ走り去る（36_mako.js）。街には帝国の手配書（40_stage.js の posters）。四角は出てこない
    taniyama: [
      { who: 'kurenai', face: 'wry', text: ['うわ、まぶしい……。', 'あんな夜のあとでも、朝はちゃんと来るんだね。'] },
      { who: 'mako', face: 'normal', text: ['……二人とも、少しは眠れた？', 'ここまで来れば、帝国の追っ手もすぐには来ないはず。'] },
      { who: 'aoi', face: 'shy', text: ['茉子さん……。', 'あの夜、連れ出してくれて、ありがとう。'] },
      { who: 'mako', face: 'command', text: ['お礼はいいの。それより、これからのことを話すね。', '――私は、ここで二人と別れる。'] },
      { who: 'kurenai', face: 'surprise', text: ['えっ！？　茉子ねえ、一緒に来てくれないの！？'] },
      { who: 'mako', face: 'puzzled', text: ['井立くんと、合流するつもりなの。', '龍を守っていた彼なら……きっと、何かを知ってる。'] },
      { who: 'mako', face: 'normal', text: ['二人で、帝国が何をしようとしているのか調べる。', 'わかったことは、必ず紅と蒼に届けるから。'] },
      { who: 'aoi', face: 'puzzled', text: ['井立さんと……。', 'でも、帝国のそばへ行くなんて、危なすぎるよ。'] },
      { who: 'mako', face: 'joy', text: ['ふふっ、心配してくれてありがとう。でも、無理はしない。', '――二人こそ、無茶しないでね。'] },
      { who: 'kurenai', face: 'regret', text: ['……うん。約束だよ、茉子ねえ。', 'ぜったい、また会おうね！'] },
      { who: 'mako', face: 'normal', text: ['それと、紅。この子、預かってくれる？', '四角くんのドローン。……いつか、また飛べるかもしれない。'] },
      { who: 'kurenai', face: 'smile', text: ['うん、まかせて！', 'また飛べるようにしてあげようね。'] },
      { who: 'mako', face: 'relief', makoOut: true, text: ['うん、約束。', 'またね、紅、蒼。'] },
      { who: 'aoi', face: 'sad', text: ['……行っちゃったね。', '黒瀬さんのカメラ、まだ温かい気がする。'] },
      { who: 'kurenai', face: 'sad', text: ['……ねえ、蒼。'] },
      { who: 'aoi', face: 'normal', text: ['どうしたの？'] },
      { who: 'kurenai', face: 'regret', text: ['あたしたち、本当に龍を倒してよかったのかな。'] },
      { who: 'aoi', face: 'sad', text: ['……私も、ずっと考えてた。'] },
      { who: 'kurenai', face: 'regret', text: ['四角のことも、黒瀬さんのことも……。', 'なんか、何を信じればいいのか、分かんなくなっちゃった。'] },
      { who: 'aoi', face: 'normal', text: ['うん。でも、分からないなら、', '一緒に確かめよう。'] },
      { who: 'kurenai', face: 'resolve', text: ['……そっか。', '今度は、あたしたち自身で決めればいいんだね。'] },
      { who: 'aoi', face: 'surprise', text: ['……紅、見て。刀の魔法陣、また光ってる。'] },
      { who: 'kurenai', face: 'surprise', text: ['大鎌もだ……！', 'あの夜は止められたのに、なんで急に戻ったの？'] },
      { who: 'aoi', face: 'puzzled', text: ['わからない。……でも、いまは信じるしかないね。'] },
      { who: 'kurenai', face: 'surprise', text: ['ねえ蒼、あの貼り紙……！', 'あたしたちの顔が、でっかく描いてある！'] },
      { who: 'aoi', face: 'puzzled', text: ['「反逆者（REBELL）　紅・蒼」……。', '帝国の手配書だね。もう、こんなところまで。'] },
      { who: 'kurenai', face: 'wry', text: ['へへっ……似顔絵、ちょっと美人すぎない？', '……なんて、言ってる場合じゃないか。'] },
      { who: 'aoi', face: 'normal', text: ['帝国の機械兵も、見回ってるみたい。', '谷山の臨海通りを抜けて、南へ急ごう。'] },
      { who: 'kurenai', face: 'resolve', pose: 'event', text: ['よーし！　カメラに写ってる「真実」、', 'ぜったい見つけてみせるんだから！'] },
      { who: 'aoi', face: 'joy', pose: 'stance', text: ['うん。行こう、紅。', '――今度は、二人で。'] }
    ],
    // 第2章 第1話のゴール（道路標識の下）のあと（50_game.js の updGoal から）。終わると、ステージクリア → 第2章のマップ。
    //   黒瀬のカメラが、次の行き先（平川の丘）を示す（私の解釈。第2話の平川動物公園へつなぐ）
    taniyama_end: [
      { who: 'kurenai', face: 'joy', text: ['ふうっ、臨海通り、突破ー！', '昼間の街って、走ってて気持ちいいね！'] },
      { who: 'aoi', face: 'relief', text: ['ふふっ、紅、ちょっと元気が戻ったね。'] },
      { who: 'kurenai', face: 'smile', text: ['へへっ、蒼が隣にいるからだよ。'] },
      { who: 'aoi', face: 'puzzled', text: ['……ねえ、紅。黒瀬さんのカメラ、', 'さっきから、小さく光ってる。'] },
      { who: 'kurenai', face: 'surprise', text: ['ほんとだ！　……あっ、写真。あたしと蒼だ。', 'へへっ。ほんとに見せてくれたね、黒瀬さん。'] },
      { who: 'aoi', face: 'smile', text: ['……うん。次の一枚は、地図みたい。', '南の、丘の上に印がついてる。'] },
      { who: 'aoi', face: 'normal', text: ['丘の上……平川のほうだね。', '黒瀬さんが、何かを残してくれたのかも。'] },
      { who: 'kurenai', face: 'resolve', pose: 'event', text: ['よーし、次は平川だ！', '真実まで、一直線に行くよ！'] }
    ],
    // 第2章 第2話（平川動物公園）の前: 夕焼けの丘の上。動物園は帝国に乗っ取られ、檻に旗が立っている。カメラの印は、この奥
    hirakawa: [
      { who: 'kurenai', face: 'joy', text: ['わぁ、丘の上から海が見える！', '夕焼けで、桜島がまっ赤だよ！'] },
      { who: 'aoi', face: 'normal', text: ['平川動物公園……。', '黒瀬さんのカメラの印は、この奥だね。'] },
      { who: 'kurenai', face: 'silly', text: ['でも、なんか静かすぎない？', '動物の声が、ぜんぜん聞こえないよ。'] },
      { who: 'aoi', face: 'puzzled', text: ['檻に、帝国の旗……。', 'みんな、閉じこめられてる。'] },
      { who: 'kurenai', face: 'surprise', text: ['ねえ蒼、あれ……！', '機械兵が、キリンやゾウの檻を見張ってる！'] },
      { who: 'aoi', face: 'anger', text: ['帝国は、動物園まで自分のものにしたんだね。', '……許せない。'] },
      { who: 'kurenai', face: 'serious', text: ['うん。茉子ねえがいなくても、', 'あたしたちで、ちゃんとやらなきゃ。'] },
      { who: 'aoi', face: 'awaken', pose: 'stance', text: ['行こう、紅。', 'カメラの印まで、まっすぐに。'] },
      { who: 'kurenai', face: 'resolve', pose: 'event', text: ['よーし、動物たちも、助けちゃおう！'] }
    ],
    // 第2話のボス「帝国機獣 ベヒモス」が画面に入ってきたとき（50_game.js。重機兵と同じ仕組みで、S.boss.talk から）。
    //   四角の助言はもうない。蒼が、重機兵と同じ動き（地面を叩く衝撃波・突進のあとの隙）だと読む
    beast: [
      { who: 'kurenai', face: 'surprise', text: ['うわっ、でっかい……！', 'ツノに、キバ……機械の、獣！？'] },
      { who: 'aoi', face: 'normal', text: ['帝国の機獣。園の主みたいに、居座ってる。', 'あれが、印の場所を守ってるんだね。'] },
      { who: 'kurenai', face: 'wry', text: ['四角がいたら、弱点を教えてくれたのになぁ……。', '……ううん、もう頼らない！'] },
      { who: 'aoi', face: 'smile', text: ['ふふっ。弱点なら、私が読むよ。', '水道橋の重機兵と、動きが似てる。'] },
      { who: 'aoi', face: 'normal', text: ['地面を叩いたら、跳んでよけて。', '突進のあとは、隙だらけのはず。'] },
      { who: 'kurenai', face: 'anger', pose: 'stance', text: ['りょーかいっ！', '跳んで、よけて、どーんだね！'] }
    ],
    // 機獣を倒したあと（S.boss.endTalk）。隠れていた大倉 咲が現れる（37_saki.js が、最初の台詞から立ち姿を出す）。終わると、ステージクリア。
    //   咲は、やさしく穏やかで、ていねいに話す（二人を「紅さん」「蒼さん」と呼ぶ）。シートの決め台詞「まかせて！」に寄せた
    //   黒瀬が咲にメモリーカードを預けていた・咲が同行を申し出る・次の印は喜入、は私の解釈（2026-11-28。ユーザー未確認）
    beast_end: [
      { who: 'kurenai', face: 'joy', text: ['やったー！　機獣、撃破！'] },
      { who: 'aoi', face: 'relief', text: ['ふう……。', 'これで、動物たちの檻も開けられるね。'] },
      { who: 'saki', face: 'surprise', text: ['あ、あのっ……！', 'もしかして、紅さんと、蒼さん……ですか？'] },
      { who: 'kurenai', face: 'surprise', text: ['えっ、だれ！？　どこから！？'] },
      { who: 'saki', face: 'trouble', text: ['大倉 咲です。この動物園で、いきものたちのお世話をしています。', '機獣が来てから、ずっと隠れていて……。'] },
      { who: 'saki', face: 'smile', text: ['助けてくれて、ありがとうございます！', '聞こえますか？　黙っていた鳥たちが、また鳴き始めました。'] },
      { who: 'aoi', face: 'puzzled', text: ['咲さん。どうして、私たちの名前を？'] },
      { who: 'saki', face: 'normal', text: ['黒瀬さんから、聞いていました。', '「紅と蒼という二人が来たら、これを渡してくれ」って。'] },
      { who: 'kurenai', face: 'surprise', text: ['黒瀬さんが！？', '……これ、メモリーカード？'] },
      { who: 'saki', face: 'trouble', text: ['中身は、私にも見られません。', 'でも、あのカメラに入れれば、きっと――。'] },
      { who: 'aoi', face: 'normal', text: ['カメラ本体にも、黒瀬さんが残した地図があるみたい。', '新しい印は……喜入。海ぞいの、石油の基地だね。'] },
      { who: 'saki', face: 'normal', text: ['メモリーカードは、次の目的地で確かめてほしい、と', '黒瀬さんに頼まれました。'] },
      { who: 'saki', face: 'normal', text: ['園のみんなのお世話は、', 'ほかの飼育員さんにお願いできます。'] },
      { who: 'saki', face: 'resolve', text: ['あの……私も、行かせてください。', 'いきものたちの力を借りれば、きっとお役に立てます。'] },
      { who: 'kurenai', face: 'joy', pose: 'event', text: ['ほんと！？　百人力だよ、咲ちゃん！', 'じゃあ、まずは喜入だね！'] },
      { who: 'saki', face: 'joy', text: ['はいっ。――まかせてください！'] },
      { who: 'aoi', face: 'joy', text: ['ふふっ。よろしくね、咲さん。'] }
    ],
    // 第2章 第3話（喜入）の前: 夕方の岸壁（世界の絵。40_stage.js の buildKiire）。紅・蒼・咲が立っている（咲は最初から。37_saki.js）。
    //   黒瀬のカードをカメラに入れると、光の中から たまりん が現れ（glow → appear）、最後に竜へ変身して画面が白くなる（morph）。演出は 38_tamarin.js。
    //   たまりん = こどもっぽい・語尾はふつう・一人称「ぼく」・「くれない」「あおい」「さき」と呼ぶ（ユーザー指定）。正体は語らない（聞かれても、話をそらす）。
    //   カードを喜入まで入れなかった理由（紅が忘れていた）・印が沖の桟橋の先で道がない・たまりんが中で声を聞いていた、は私の解釈（2026-11-29。ユーザー未確認）
    kiire: [
      { who: 'kurenai', face: 'joy', text: ['まる一日歩いて、着いたー！　ここが喜入！', 'タンクがでっかい！　まんまるだよ！'] },
      { who: 'aoi', face: 'normal', text: ['……でも、ぜんぶに帝国の旗。', '海も空も、機械兵とドローンだらけだね。'] },
      { who: 'saki', face: 'trouble', text: ['カメラの印は、あの沖の桟橋の先です。', 'でも、歩いて行ける道は、ありませんね……。'] },
      { who: 'kurenai', face: 'silly', text: ['うーん、泳ぐ？　……あっ、そうだ、蒼！', '黒瀬さんのカード、ここで確かめるんだった！'] },
      { who: 'aoi', face: 'smile', text: ['ふふっ、私も、いま言おうと思ってた。', '一緒に見よう、紅。……入れるね。'] },
      { who: 'saki', face: 'surprise', glow: true, text: ['カメラが、光って……！', 'あたたかい……いきものの、気配がします。'] },
      { who: 'tamarin', face: 'smile', appear: true, text: ['ぷはーっ！　やっと出られたぁ！', 'ぼく、たまりん！　よろしくね！'] },
      { who: 'kurenai', face: 'surprise', text: ['えええっ！？　カメラから、子どもが！？', 'しかも、玉に乗ってるーっ！'] },
      { who: 'aoi', face: 'puzzled', text: ['たまりん。あなた、どこから来たの？', 'どうして、黒瀬さんのカードの中に？'] },
      { who: 'tamarin', face: 'think', text: ['うーん……えっとね……。', '……それより、おなかすいたぁ。'] },
      { who: 'tamarin', face: 'normal', text: ['ねえ、くれない。', 'なにか、たべるものない？'] },
      { who: 'kurenai', face: 'wry', text: ['ごめん、おやつは平川で食べちゃった……。', 'って、なんであたしの名前、知ってるの！？'] },
      { who: 'tamarin', face: 'smile', text: ['さっき、中まで きこえてたもん。', 'くれない、あおい、さき。ね、おぼえた！'] },
      { who: 'saki', face: 'smile', text: ['ふふっ……この子の声、いきものたちと同じ。', 'うそのない、あったかい声です。'] },
      { who: 'aoi', face: 'normal', text: ['たまりん。私たち、あの沖まで行きたいの。', 'でも、空を飛べなくて。'] },
      { who: 'tamarin', face: 'fight', morph: true, text: ['とぶの？　じゃあ、ぼくが のせてあげる！', '見ててね。せーの……えいっ！'] }
    ],
    // 変身のあと: 空の上。シューティングの絵（夕焼けの空に、幼い竜）の上に、会話の帯だけが出る（70_shooter.js の R.Shooter.start から）。終わると出撃。
    //   二人が《龍》とのちがいを言う・咲はマンタとイルカで海から援護する、は私の解釈
    kiire_fly: [
      { who: 'kurenai', face: 'surprise', text: ['りゅ、龍ーっ！？　……あれ、でも、', '学園の《龍》とちがう。ちっちゃくて、かわいい！'] },
      { who: 'aoi', face: 'relief', text: ['……見て、紅。乗りやすいように、', '背中を低くしてくれてる。ありがとう、たまりん。'] },
      { who: 'tamarin', face: 'smile', text: ['せなか、のっていいよ！', 'ぼく、とぶのは とくいなんだ。……たぶん！'] },
      { who: 'saki', face: 'resolve', text: ['海からは、私とマンタたちが援護します。', 'イルカのみんなも一緒です。まかせてください！'] },
      { who: 'kurenai', face: 'resolve', pose: 'event', text: ['よーし！　竜の背中で、空の旅だ！', '行っくよー、たまりん！'] },
      { who: 'aoi', face: 'joy', pose: 'stance', text: ['うん。行こう、紅。', '――今度は、みんなで。'] }
    ],
    // ボス「帝国機竜」が定位置に着いたとき（シューティングの絵の上。初回だけ）。どちらかが倒れていても通じるように書いてある（倒れている子の台詞は抜ける）。
    //   背の機兵は、中ボスと同じ機兵。機竜は《龍》をまねて作った物・たまりん「ぼくのほうが、ずーっと はやく とべるよ」は私の解釈（正体は言わない）
    kiire_boss: [
      { who: 'aoi', face: 'normal', text: ['基地の灯り……もう、夜だね。', '……来た。雲の向こうから。'] },
      { who: 'kurenai', face: 'surprise', text: ['うわっ、でっかい！　鉄の……竜！？', '背中に、また あの機械兵が乗ってる！'] },
      { who: 'tamarin', face: 'surprise', text: ['……あれ、ぼくに にてる。', 'でも、目がつめたいよ。声も、きこえない。'] },
      { who: 'aoi', face: 'puzzled', text: ['帝国の、機械の竜……。', '《龍》を、まねて作ったんだね。'] },
      { who: 'tamarin', face: 'fight', text: ['まねっこなんか、こわくないもん！', 'ぼくのほうが、ずーっと はやく とべるよ！'] },
      { who: 'kurenai', face: 'anger', pose: 'stance', text: ['へへっ、言うねぇ、たまりん！', 'よーし、どっちが速いか、見せちゃおう！'] },
      { who: 'aoi', face: 'normal', pose: 'stance', text: ['うん。しっかり、つかまっててね。', '――行くよ、たまりん！'] }
    ],
    // 機竜を落としたあと（シューティングの絵の上。倒れていた子は HP 1 で起きている）。終わると、ステージクリア → 第2章のマップ。
    //   たまりんが仲間になる・「あのこ、からっぽだったよ」・次の印は指宿・「なつかしい におい」（mystery の顔は、ここ 1 回だけ）・「四人で」は私の解釈
    kiire_end: [
      { who: 'kurenai', face: 'joy', text: ['やったぁー！　機械の竜、撃墜！', 'たまりん、すっごくかっこよかったよ！'] },
      { who: 'tamarin', face: 'smile', text: ['えへへ、ほめられちゃった。', 'でも、おなか、ぺこぺこ……。'] },
      { who: 'saki', face: 'joy', text: ['みなさん、ごぶじですか！', 'イルカたちも、大よろこびです。'] },
      { who: 'tamarin', face: 'smile', text: ['さきの おやつ、ぜーんぶ おいしかった！', 'また なげてね！'] },
      { who: 'aoi', face: 'puzzled', text: ['……あの機械の竜、《龍》にそっくりだった。', '帝国は、どうして龍の形を作ったんだろう。'] },
      { who: 'tamarin', face: 'think', text: ['……あのこ、からっぽだったよ。', 'ぼく、なんども よんだのに。いっかいも おへんじ、なかった。'] },
      { who: 'kurenai', face: 'serious', text: ['うん、ぜんぜん別ものだったよ。', 'たまりんの背中は、あったかかったもん。'] },
      { who: 'tamarin', face: 'think', text: ['ぼく、じぶんのこと、よくわかんないけど……', 'それでも、いっしょにいて、いい？'] },
      { who: 'kurenai', face: 'smile', text: ['あたりまえだよ！', 'たまりんは、もう、あたしたちの仲間！'] },
      { who: 'aoi', face: 'shy', text: ['ふふっ。わからないことは、', '一緒に、ゆっくり探していこうね。'] },
      { who: 'aoi', face: 'puzzled', text: ['……紅、桟橋の先を見て。', '黒瀬さんの写真と、同じ景色だよ。'] },
      { who: 'kurenai', face: 'surprise', text: ['ほんとだ……。写真のすみっこ、', 'いま戦った機械の竜が写ってる！　黒瀬さん、ここも調べてたんだ。'] },
      { who: 'saki', face: 'surprise', text: ['あっ、カメラがまた光っています！', '地図の印が……もっと、南に。'] },
      { who: 'aoi', face: 'normal', text: ['……指宿。砂の浜と、温泉の町だね。', '少しは、ゆっくりできるといいな。'] },
      { who: 'tamarin', face: 'mystery', text: ['いぶすき……。', '……ふふ。なんだか、なつかしい においがする。'] },
      { who: 'kurenai', face: 'resolve', pose: 'event', text: ['よーし、次は指宿だ！', '四人で、真実まで一直線だよ！'] },
      { who: 'aoi', face: 'joy', pose: 'stance', text: ['ふふっ。行こう、紅。', '咲さんも、たまりんも。'] }
    ],
    // 第2章 第4話（指宿）の前: 喜入の夜が明けた朝。指宿の海。戦場の絵（夜明けの海）の上に出す（71_vshooter.js）。
    //   たまりんは昨日たくさん飛んで羽が痛いので、今度は大倉 咲がマンタを呼び、紅と蒼が背に乗る。たまりんは空から援護（2026-12 ユーザーの答え）
    //   manta = この台詞の途中で、マンタが海から浮かび上がる（71_vshooter.js の idle。それまでは、桟橋の先に 3 人とたまりんが立っている）
    ibusuki: [
      { who: 'kurenai', face: 'joy', text: ['ふわぁ……朝だー！　海がきらきらしてる！', 'ここが、指宿かぁ。'] },
      { who: 'aoi', face: 'normal', text: ['湯けむりが、町のあちこちから上ってるね。', '……でも、海にも町にも、帝国の旗。'] },
      { who: 'tamarin', face: 'think', text: ['くんくん……やっぱり、なつかしい においがする。', 'なんでかは、わかんないけど。'] },
      { who: 'saki', face: 'normal', text: ['カメラの印は、ずっと南の岬の先です。', '長崎鼻……竜宮の伝説がある所ですね。'] },
      { who: 'kurenai', face: 'surprise', text: ['竜宮って、あの浦島太郎の！？', 'たまりん、また背中に乗せてくれる？'] },
      { who: 'tamarin', face: 'think', text: ['きのう、いっぱい とんだから、まだ つかれてるの。', 'ぼくだけなら とべるけど、ふたりを のせるのは むずかしいかも。'] },
      { who: 'saki', face: 'resolve', manta: true, text: ['それなら、今日はマンタさんにお願いしましょう！', '――マンタさん、来てください！'] },
      { who: 'kurenai', face: 'surprise', text: ['うわぁっ、でっかいマンタ！', '背中、すべすべだー！'] },
      { who: 'saki', face: 'smile', text: ['お二人は、背中に乗ってください。', '私が前で、波を読みます。'] },
      { who: 'aoi', face: 'smile', text: ['ふふっ。咲さんの背中、たのもしいね。'] },
      { who: 'tamarin', face: 'smile', text: ['ぼくは 空から ついていくね。', 'こまったら、すぐ とんでくるから！'] },
      { who: 'kurenai', face: 'resolve', text: ['よーし！　今度は海の上だ！', '咲ちゃん、よろしくね！'] },
      { who: 'aoi', face: 'joy', text: ['うん。行こう、紅。', '――朝の海を、まっすぐに。'] }
    ],
    // 第4話のボス「帝国機亀 アスピドケロン」が海から浮かび上がったとき（71_vshooter.js。はじめての 1 回だけ）
    ibusuki_boss: [
      { who: 'aoi', face: 'puzzled', text: ['海が……盛り上がってる！？', '何か、大きなものが浮かんでくる。'] },
      { who: 'kurenai', face: 'surprise', text: ['か、亀ーっ！？　甲羅に、砲台がいっぱい！'] },
      { who: 'saki', face: 'trouble', text: ['竜宮の亀の形をした、帝国の要塞……。', '海のいきものたちが、こわがっています。'] },
      { who: 'tamarin', face: 'fight', text: ['ゆるさないもん！', 'ぼくも、上から 火を ふくよ！'] },
      { who: 'aoi', face: 'normal', text: ['甲羅はかたそう。ねらうなら、頭だね。', '甲羅の砲台も、先にこわせそう。'] },
      { who: 'kurenai', face: 'anger', text: ['りょーかいっ！', '咲ちゃん、思いっきり行っちゃって！'] },
      { who: 'saki', face: 'resolve', text: ['はいっ。――まかせてください！'] }
    ],
    // 機亀を倒したあと（71_vshooter.js）。終わると、ステージクリア → 第2章のマップ。カメラの次の印は開聞岳（私の解釈）。大森にはふれない（ユーザーの答え）
    //   後半: 指宿の港で、三ノ宮先生（学園の技術開発ラボの先生）が四人を迎える。玉龍学園が帝国（帝国鹿児島玉龍学院）になり、管理主義を唱えていることを話す（bg: 'empire' の間は、帝国の絵が背景）。四角が武器に残した「止める仕掛け」を外し、故障したドローンを直す。
    //   直したドローンは、たまりんが動かす（2P のテンキー。58_drone.js の R.DRONE_TAMA）。2026-11-29 の要望。会話の中身は私の解釈
    ibusuki_end: [
      { who: 'kurenai', face: 'joy', text: ['やったー！　機械の亀、撃沈！'] },
      { who: 'saki', face: 'relief', text: ['マンタさん、ありがとうございました。', '……みんな、よくがんばりましたね。'] },
      { who: 'tamarin', face: 'smile', text: ['さき、かっこよかったよ！', 'つぎは ぼくも、もっと とぶね！'] },
      { who: 'aoi', face: 'puzzled', text: ['機械の竜に、機械の亀……。', '帝国は、伝説の形ばかり、まねしてる。'] },
      { who: 'saki', face: 'normal', text: ['黒瀬さんのカメラ、また光っています。', '地図の印は……開聞岳。'] },
      { who: 'kurenai', face: 'serious', text: ['薩摩富士だね。', 'あそこに、真実があるのかな。'] },
      { who: 'tamarin', face: 'think', text: ['……あのお山、なんだか 大きな 気配がする。'] },
      { who: 'aoi', face: 'normal', text: ['うん。気をつけて進もう。', '……でも、まずは少し休もうね。'] },
      { who: 'kurenai', face: 'silly', text: ['さんせーい！　砂むし温泉、入ってみたい！'] },
      { who: 'saki', face: 'smile', text: ['ふふっ、指宿の名物ですものね。'] },
      { who: 'tamarin', face: 'smile', text: ['ぼく、おなかすいたー！'] },
      { who: 'sannomiya', face: 'normal', text: ['――見事だった。', 'あの機械の亀を沈めたのは、きみたちだね。'] },
      { who: 'kurenai', face: 'surprise', text: ['えっ、だれ！？', '……白衣の、先生？'] },
      { who: 'sannomiya', face: 'smile', text: ['三ノ宮だ。玉龍学園の技術開発ラボで、ロボットを教えていた。', 'ようこそ、指宿へ。手配書の二人に、会えるとはね。'] },
      { who: 'aoi', face: 'puzzled', text: ['……私たちを、帝国に知らせないんですか？'] },
      { who: 'sannomiya', face: 'serious', text: ['知らせる理由がない。', 'あの帝国のやり方に、従うつもりはないからね。'] },
      { who: 'sannomiya', face: 'calm', bg: 'empire', text: ['……少し、学園の話をしよう。', 'きみたちが龍と戦った、あの玉龍学園のことだ。'] },
      { who: 'sannomiya', face: 'calm', text: ['玉龍学園は、もともと自由で、平和な学び舎だった。', '生徒が笑って、好きなことを学べる場所だった。'] },
      { who: 'kurenai', face: 'surprise', text: ['えっ……あの学園が？', '龍と結界しか、見てなかったから……。'] },
      { who: 'sannomiya', face: 'worry', text: ['龍が倒れた、あの夜。学園は「帝国鹿児島玉龍学院」と名を変えた。', '玉龍帝国の、心臓部だ。'] },
      { who: 'sannomiya', face: 'anguish', text: ['帝国は、管理こそが平和だと唱えている。', '何を学ぶか、だれと話すか。すべてを、帝国が決める。'] },
      { who: 'sannomiya', face: 'worry', text: ['前は昼休みになると、ほかのクラスの子まで', 'ラボにロボットを作りに来たよ。……もう、それもできない。'] },
      { who: 'aoi', face: 'puzzled', text: ['……それって、平和なんかじゃない。', '閉じこめられてるのと、同じだよ。'] },
      { who: 'sannomiya', face: 'ponder', text: ['そうだ。帝国になったその日に、私もそう言った。', '……だから、学園を追われて、ここにいる。'] },
      { who: 'kurenai', face: 'anger', text: ['じゃあ、あたしたちの手配書も……！', '龍を倒して、言うことも聞かないから「反逆者」！？'] },
      { who: 'sannomiya', face: 'serious', text: ['そういうことだ。', '帝国は、何年も前から水面下で準備を進めていた。'] },
      { who: 'sannomiya', face: 'worry', text: ['水道橋の機械兵も、帝国の先遣部隊だった。', '各地には、帝王直属の「帝国騎士」が置かれている。'] },
      { who: 'sannomiya', face: 'ponder', text: ['機械兵も機獣も、騎士たちの指揮で動く兵器だ。', '帝国の中枢は、騎士たちの結界で守られている。'] },
      { who: 'sannomiya', face: 'serious', text: ['学園を追われる前に、封鎖の命令書を見た。', '中枢の門は、いまは騎士の紋章でしか開かない。'] },
      { who: 'sannomiya', face: 'determined', text: ['姫さまのもとへ行くには、騎士たちと戦い、', 'その紋章を手に入れるしかない。'] },
      { who: 'aoi', face: 'puzzled', text: ['……騎士の、紋章。', 'カメラの印は、そこへ私たちを導いているのかも。'] },
      { who: 'kurenai', face: 'resolve', text: ['上等！　騎士だろうと帝王だろうと、', 'ぜーんぶ相手してやるんだから！'] },
      { who: 'sannomiya', face: 'resolve', bg: null, text: ['頼もしいね。――だが、きみたちは一人じゃない。', 'まずは、その大鎌と刀を見せてもらえるかな。'] },
      { who: 'kurenai', face: 'serious', text: ['先生、ひとつお願い。', 'どこを外すのか、あたしたちにも見せて。'] },
      { who: 'sannomiya', face: 'smile', text: ['もちろんだ。きみたちの武器だからね。', '一緒に見よう。'] },
      { who: 'sannomiya', face: 'surprise', text: ['……やはりか。', '武器の芯に、外から止めるための回路が残っている。'] },
      { who: 'kurenai', face: 'surprise', text: ['それって……あの夜、四角が武器を止めたやつ！？', 'まだ、四角の言いなりになっちゃうってこと！？'] },
      { who: 'sannomiya', face: 'serious', text: ['止める信号は、四角のそばでしか届かない。', '学園を離れたから、いまは動いているだけだ。'] },
      { who: 'sannomiya', face: 'serious', text: ['近づけば、また止められる。', '――だが、外せない仕掛けではない。'] },
      { who: 'sannomiya', face: 'confident', text: ['……よし、完了だ。', 'これでもう、その武器は四角の声を聞かない。'] },
      { who: 'aoi', face: 'relief', text: ['……よかった。', '魔法陣、ちゃんと私たちだけのものに戻ったね。'] },
      { who: 'saki', face: 'smile', text: ['先生、こちらのドローンも見ていただけますか。', 'あの夜から、こわれたままだそうです。'] },
      { who: 'sannomiya', face: 'think', text: ['四角くんの作ったドローンか。腕はたしかだね。', '……制御装置を、まるごと交換しよう。'] },
      { who: 'sannomiya', face: 'confident', text: ['制御装置は交換した。これでもう、四角くんの命令には従わない。', 'これからは、きみたち自身の意志で動かすんだ。'] },
      { who: 'tamarin', face: 'surprise', text: ['はいはーい！　ぼく！', 'ぼくが うごかしたい！'] },
      { who: 'sannomiya', face: 'smile', text: ['ふむ……きみなら、すぐに覚えそうだ。', '操作は軽くしておいた。上から、二人を助けてあげなさい。'] },
      { who: 'tamarin', face: 'smile', text: ['やったぁ！　くれない、あおい、', 'こんどは ドローンで いっしょに たたかうね！'] },
      { who: 'kurenai', face: 'joy', text: ['へへっ、たのもしいなぁ！', '三ノ宮先生、ありがとう！'] },
      { who: 'sannomiya', face: 'confident', text: ['礼はいい。武器もドローンも、ただの道具だ。', '――正しく使えば、きっときみたちの力になる。'] },
      { who: 'kurenai', face: 'resolve', text: ['よーし、次は開聞岳だ！', '姫さまに会ったら、いちばんに聞きたいこと、あるんだ。'] },
      { who: 'aoi', face: 'joy', text: ['うん。今度は、姫さまの話も、', 'ちゃんと聞こうね。'] }
    ]
  };
  // 話し手ごとの見た目。side = カットインがすべり込んでくる側（-1 = 左、1 = 右）。portrait = 顔グラフィックの代わりに、シートの大きな絵を使う
  var WHO = {
    kurenai: { side: -1, col: PINK, dark: '#40103c', lite: '#8a2062', mid: '#6a1a58', plate: '#5a1650', name: '紅', kana: 'くれない', en: 'KURENAI', icon: 'iconKurenai' },
    aoi: { side: 1, col: CYAN, dark: '#0c1450', lite: '#1a36a8', mid: '#152a80', plate: '#12246e', name: '蒼', kana: 'あおい', en: 'AOI', icon: 'iconAoi' },
    kurose: { side: 1, col: '#c98bff', dark: '#170a30', lite: '#4a2890', mid: '#2e1960', plate: '#2a1650', name: '黒瀬', kana: 'くろせ', en: 'KUROSE RYUJI', icon: null, portrait: true, pics: true, img: 'midPic_' },
    // 井立: ステージ 2 のボス。絵は smile（左上の大きな絵）/ close（真剣な寄り）/ shout（拳を突き出して叫ぶ）/ kick（蹴り）
    idachi: { side: 1, col: '#7af3ff', dark: '#050d26', lite: '#1a4aa8', mid: '#0e2a66', plate: '#0c2458', name: '井立', kana: 'いだち', en: 'IDACHI KAISEI', icon: null, pics: true, img: 'idaPic_' },
    // 大森 茉子: 助っ人の回復役（36_mako.js）。pics = 表情ごとの絵（09_mako_art.js）:
    //   normal / command 支援指示 / heal 回復 / sad / silly おとぼけ / shy 照れ / joy 喜び / anger 怒り（冷静）/ surprise / puzzled 困惑 / relief 安堵
    mako: { side: -1, col: '#ff8ae0', dark: '#1e0a2e', lite: '#6a2a8a', mid: '#3e1660', plate: '#3a1452', name: '大森', kana: 'おおもり', en: 'OMORI MAKO', icon: null, pics: true },
    // 大倉 咲: 第2章 第2話で出会う（37_saki.js）。pics = 表情ごとの絵（09_saki_art.js）: フェイスカットインの normal 通常 / smile 微笑み / surprise 驚き / trouble 困惑 / resolve 決意 / joy うれしい、ほかに relief / serious / shy
    saki: { side: 1, col: '#7ad8ff', dark: '#06142e', lite: '#1a5a9a', mid: '#103a6a', plate: '#0e3260', name: '大倉', kana: 'おおくら', en: 'OKURA SAKI', icon: null, pics: true },
    // たまりん: 第2章 第3話（喜入）でカメラの光の中から現れる、玉に乗った竜の子（38_tamarin.js）。地上では二人の左に立つので、左から出す。
    //   pics = 表情ごとの絵（09_tamarin_art.js）: normal / smile / surprise / think / fight / mystery（mystery は、ほのめかす場面だけ）。kana は空（名前がひらがな）
    tamarin: { side: -1, col: '#7dffb0', dark: '#06301e', lite: '#1a8a5a', mid: '#0e5a3a', plate: '#0c4a30', name: 'たまりん', kana: '', en: 'TAMARIN', icon: null, pics: true },
    // 三ノ宮先生: 第2章 第4話（指宿）のあとで出会う、学園の技術開発ラボの先生（ロボット工学）。pics（09_sannomiya_art.js）: normal / smile / serious / think / surprise / confident
    sannomiya: { side: 1, col: '#8ab8ff', dark: '#06122e', lite: '#1a4a9a', mid: '#10306a', plate: '#0e2a60', name: '三ノ宮', kana: 'さんのみや', en: 'SANNOMIYA', icon: null, pics: true },
    // 四角: 通信で話す。pics = 表情ごとの絵（09_shikaku_art.js）、tag = 帯に出す小さな札
    shikaku: { side: 1, col: '#ffc84a', dark: '#07122e', lite: '#1c4a86', mid: '#123260', plate: '#143058', name: '四角', kana: 'よすみ', en: 'YOSUMI AKIHIRO', icon: null, pics: true, tag: '通信中  ‐  SUPPORT', tag2: '黒幕  ‐  MASTERMIND' }      // tag2 = 裏切りを明かしたあとの札（台詞の turn: true から）
  };
  // 四角の絵を読み込んでおく（会話が始まるまでに間に合う）
  (function () {
    var D = window.REBELL_SHIKAKU || {}, k, im;
    for (k in D) { im = new Image(); im.src = D[k]; PICS['shikaku_' + k] = im; }
    var M = (window.REBELL_MAKO && window.REBELL_MAKO.pics) || {};      // 大森の絵も（smile は joy と同じ絵）
    for (k in M) { im = new Image(); im.src = M[k]; PICS['mako_' + k] = im; }
    if (PICS.mako_joy) PICS.mako_smile = PICS.mako_joy;
    var K = (window.REBELL_SAKI && window.REBELL_SAKI.pics) || {};      // 大倉 咲の絵（ない表情は normal で代える）
    for (k in K) { im = new Image(); im.src = K[k]; PICS['saki_' + k] = im; }
    if (PICS.saki_normal && !PICS.saki_smile) PICS.saki_smile = PICS.saki_normal;
    var Sn = (window.REBELL_SANNOMIYA && window.REBELL_SANNOMIYA.pics) || {};      // 三ノ宮先生の絵（ない表情は smile で代わる）
    for (k in Sn) { im = new Image(); im.src = Sn[k]; PICS['sannomiya_' + k] = im; }
    var Tm = (window.REBELL_TAMARIN && window.REBELL_TAMARIN.pics) || {};      // たまりんの絵（ない表情は smile で代わる）
    for (k in Tm) { im = new Image(); im.src = Tm[k]; PICS['tamarin_' + k] = im; }
  })();

  function count(ln) { var n = 0, i; for (i = 0; i < ln.text.length; i++) n += ln.text[i].length; return n; }
  function shownOf(tk) { return tk.full ? 999 : Math.max(0, Math.floor((tk.t - 6) * SPEED)); }

  // 会話を始める（startStage から呼ばれる）。章の題と曲は、会話が終わってから出す
  //   i = 何番目の台詞か、t = その台詞が始まってからのフレーム数、T = 会話全体のフレーム数、
  //   inT = 入りの演出、outT = 終わりの演出（-1 = まだ）、full = 台詞を全部出したか、prev = すべり出ていく前のカットイン
  //   opt.vs = 向かい合っている相手（中ボス）。ステージの途中の会話で、終わったらそのまま戦いに戻る
  R.beginTalk = function (key, opt) {
    var C = G.pl.chars, lines = R.TALKS[key].filter(function (ln) { return !(C[ln.who] && C[ln.who].down) && !(ln.who === 'mako' && !(G.mako && G.mako.on)); });      // 戦闘不能の子の台詞は飛ばす（大森の台詞は、大森が来ているときだけ）
    G.talk = { key: key, lines: lines, i: 0, t: 0, T: 0, inT: 0, outT: -1, full: false, prev: null, vs: (opt && opt.vs) || null, mid: !!(opt && opt.mid), onEnd: (opt && opt.onEnd) || null };      // onEnd = 会話が終わったときに呼ぶ      // mid = 相手のいない、ステージの途中・終わりの会話（二人が向かい合って話す）
    G.state = 'talk'; G.stateT = 0;
  };
  function leave(tk) { tk.outT = 0; tk.prev = null; R.snd('switch'); }
  function finish() {
    var vs = G.talk.vs || G.talk.mid, cb = G.talk.onEnd;
    G.pl.animT = G.talk.T;      // 立ち姿の呼吸を、会話中の続きから
    if (R.Tamarin && R.Tamarin.end) R.Tamarin.end(G.talk);      // 変身の会話のあとは、次の場面を白から始める（38_tamarin.js）
    G.talk = null; G.state = 'play'; G.stateT = 0;
    if (!vs) R.openStage();     // ステージの前の会話なら、ここで章の題と曲
    if (cb) cb();
  }
  // ok = 決定（台詞を全部出す → 次の台詞へ）、skip = 会話を飛ばす
  R.updateTalk = function (ok, skip) {
    var tk = G.talk, ln;
    if (!tk) { G.state = 'play'; return; }
    G.t++; tk.T++; tk.inT++;
    if (tk.inT >= IN && tk.lines[tk.i].exit) tk.exitOn = true;      // 二人が走り去る台詞まで来た
    if (tk.exitOn) tk.exitT = (tk.exitT || 0) + 1;
    if (tk.vs && tk.vs.talkPose) tk.vs.talkPose(tk.vs, tk.inT >= IN && tk.outT < 0 && tk.lines[tk.i].who === tk.vs.talkWho, tk.T);      // 向かい合う相手（黒瀬・井立）は、話すときだけ身ぶりをする
    if (G.fadeDir) { G.fade = R.clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
    if (tk.prev && ++tk.prev.t > 8) tk.prev = null;
    if (tk.outT >= 0) { if (++tk.outT >= OUT) finish(); return; }
    if (skip && tk.inT > 10) { leave(tk); return; }
    if (tk.inT < IN) return;
    tk.t++;
    if (R.Tamarin && R.Tamarin.tick) R.Tamarin.tick(tk);      // たまりんの演出の音（38_tamarin.js。描くほうでは鳴らさない）
    if (ok && tk.t > 6) {
      ln = tk.lines[tk.i];
      if (shownOf(tk) < count(ln)) tk.full = true;                                    // 出ている途中なら、まず全部出す
      else if (tk.i + 1 < tk.lines.length) { tk.prev = { who: ln.who, face: ln.face, t: 0 }; tk.i++; tk.t = 0; tk.full = false; R.snd('select'); }
      else leave(tk);                                                                 // 最後の台詞のあと: 蒼が跳び去って、ステージが始まる
    }
  };

  // ---- 二人の立ち姿（ゲームの座標。55_render.js の renderChars から呼ばれる。draw = コマを描く関数）----
  R.talkChars = function (g, cam, draw) {
    var tk = G.talk; if (!tk) return;
    var ln = tk.lines[tk.i], p = G.pl, kx = p.x, started = tk.inT >= IN;
    // leap = 終わりに跳び去る距離（0 なら、その場に残る）
    // run = 走り去りはじめてからのフレーム数（0 なら立ったまま）
    function actor(who, x, face, ph, leap, run) {
      var S = R.STAND[who], st = S.idle, f, br, y = p.y, a = 1, v;      // いま立っている高さ（鉄塔のてっぺんでも）
      var speaking = started && tk.outT < 0 && ln.who === who;
      if (speaking && ln.pose === 'event') { f = R.frame(who, 'event', 1); st = null; }
      else { if (speaking && ln.pose === 'stance') st = S.stance; f = R.frame(who, st === S.idle ? 'idle' : 'stance', st.i); }
      if (st) { v = R.breath(st, tk.T + ph); br = { knee: st.knee, neck: st.neck, d: v[0], e: v[1] }; }
      if (speaking && tk.t < 14) y -= Math.round(5 * Math.sin(PI * tk.t / 14));       // 話しはじめに、ぴょこんと跳ねる
      if (run > 0) {      // 先へ走り去る（画面の右の外へ出たら、描かない）
        x += run * Math.min(3.6, run * 0.3); f = R.frame(who, 'run', Math.floor(run / 4) % R.SPR[who].run.length); br = null; face = 1;
        if (x - cam > R.W + 40) return;
      } else if (leap && tk.outT >= 0) {                                                      // 終わり: 相棒は後ろへ跳んで、姿を消す（交代を待つ）
        v = Math.min(1, tk.outT / 26);
        x -= leap * R.ease(v); y -= Math.round(74 * Math.sin(PI * v * 0.8)); a = 1 - v * v;
        f = R.frame(who, 'jump', v < 0.3 ? 2 : v < 0.65 ? 3 : 4); br = null;
      }
      if (a <= 0) return;
      g.globalAlpha = a; draw(g, f, x - cam, y, face, 0, 1, 1, null, br); g.globalAlpha = 1;
    }
    if (tk.vs) {      // 中ボスと向かい合う: いま操作している子が前、相棒はその後ろに控える
      var fc = tk.vs.x >= kx ? 1 : -1, act = p.who, par = act === 'kurenai' ? 'aoi' : 'kurenai';
      var bx = kx - fc * 30;      // 相棒の位置。画面の端（龍の戦いの入り口など）では、画面の中に寄せる
      bx = fc > 0 ? Math.max(bx, cam + 8) : Math.min(bx, cam + R.W - 8);
      var ex = tk.exitOn ? tk.exitT : 0;      // 走り去る: 相棒が先に、操作している子が少し遅れて
      if (!p.chars[par].down) actor(par, bx, fc, 40, fc * 44, Math.max(0, ex - 4));      // 倒れている相棒は、立たせない
      actor(act, kx, fc, 0, 0, Math.max(0, ex - 14));
      return;
    }
    if (tk.mid) kx = Math.min(kx, cam + R.W - GAP - 24);      // ステージの終わりの会話: 蒼が画面の右へはみ出さないように
    if (!(tk.mid && p.chars.aoi.down)) actor('aoi', kx + GAP, -1, 40, G.S && G.S.shooter ? 0 : GAP + 34);      // シューティングの前（喜入）は、二人とも竜に乗るので、跳び去らない      // 蒼を先に描く（跳び去るとき、紅の後ろを通る）
    if (!(tk.mid && p.chars.kurenai.down)) actor('kurenai', kx, R.Tamarin && R.Tamarin.onStage && R.Tamarin.onStage(tk) ? -1 : 1, 0, 0);      // たまりん（二人の左。38_tamarin.js）が出てきたら、紅はそちらを向く
  };
  // 中ボスの大きな絵（顔とカメラが入るように、上寄りを切り取る）
  function drawPortrait(g, x, y, w, h) {
    var im = R.IMG.midPortrait;
    if (!im || !im.complete || !im.naturalWidth) return;
    var sw = im.naturalWidth, sh = Math.min(im.naturalHeight, sw * h / w), sy = Math.min(im.naturalHeight - sh, im.naturalHeight * 0.06);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, sy, sw, sh, x, y, w, h);
  }

  // ---- カットイン: 斜めの帯に、話す子の顔。紅は左から、蒼は右からすべり込む ----
  //   k = 出ぐあい（0〜1）、tt = 流れる光の筋の時刻、pt = この表情になってからのフレーム数
  function band(g, who, expr, k, tt, pt, turned) {      // turned = 四角が裏切りを明かしたあと（札を変える）
    if (k <= 0) return;
    var W = WHO[who], K = W.side < 0, col = W.col, dark = W.dark, lite = W.lite, mid = W.mid;      // K = 左からすべり込む（紅）。蒼と中ボスは右から
    var w = 1250, h = 300, sk = 84, y = 138, x0 = K ? -90 : 1920 + 90 - w - sk, i, gr, im;
    g.save(); g.translate((1 - k) * (K ? -1 : 1) * (w + 240), 0);
    g.beginPath(); g.moveTo(x0 + sk, y); g.lineTo(x0 + w + sk, y); g.lineTo(x0 + w, y + h); g.lineTo(x0, y + h); g.closePath();
    g.save(); g.clip();
    gr = g.createLinearGradient(x0, 0, x0 + w + sk, 0); gr.addColorStop(K ? 0 : 1, lite); gr.addColorStop(K ? 1 : 0, dark);
    g.fillStyle = gr; g.fillRect(x0, y, w + sk, h);
    // 武器の絵（大鎌・刀）を、帯のまん中にうっすらと
    im = W.icon ? R.IMG[W.icon] : null;
    if (im && im.complete && im.naturalWidth) { g.globalAlpha = 0.34; g.imageSmoothingEnabled = true; g.drawImage(im, K ? x0 + 596 : x0 + w + sk - 596 - 330, y + 40, 330, 220); g.globalAlpha = 1; }
    // 顔（出た瞬間は少し大きく、すぐ戻る）
    var fw = 450, fh = 306, fx = K ? x0 + 150 : x0 + w + sk - 150 - fw, pop = 1 + 0.07 * Math.max(0, 1 - pt / 9);
    g.save(); g.translate(fx + fw / 2, y + h / 2); g.scale(pop, pop);
    im = W.pics ? (W.img ? R.IMG[W.img + expr] : (PICS[who + '_' + expr] || PICS[who + '_smile'])) : null;      // 黒瀬・井立の絵は 52_karate.js / 53_idachi.js が読み込む（img = R.IMG の名前の頭）
    if (im && im.complete && im.naturalWidth) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, -fw / 2, -fh / 2, fw, fh); }
    else if (W.portrait) drawPortrait(g, -fw / 2, -fh / 2, fw, fh); else U.drawFace(g, who, expr, 'hud', -fw / 2, -fh / 2, fw, fh);
    g.restore();
    // 顔の両端を、帯の色になじませる
    gr = g.createLinearGradient(K ? fx + fw - 150 : fx, 0, K ? fx + fw : fx + 150, 0);
    gr.addColorStop(K ? 0 : 1, 'rgba(0,0,0,0)'); gr.addColorStop(K ? 1 : 0, mid);
    g.fillStyle = gr; g.fillRect(K ? fx + fw - 150 : fx - 2, y, 154, h);
    gr = g.createLinearGradient(K ? fx : fx + fw - 70, 0, K ? fx + 70 : fx + fw, 0);
    gr.addColorStop(K ? 0 : 1, lite); gr.addColorStop(K ? 1 : 0, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(K ? fx - 2 : fx + fw - 70, y, 74, h);
    // 流れる光の筋
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.34;
    for (i = 0; i < 5; i++) { g.fillStyle = i % 2 ? col : '#ffffff'; g.fillRect(x0 + ((tt * 40 + i * 330) % (w + 300)) * (K ? 1 : -1) + (K ? 0 : w), y + 26 + i * 58, 280, 5 + i % 2 * 4); }
    g.restore();
    // ふち（上下と、画面の内側の端）
    var ex0 = K ? x0 + w + sk : x0 + sk, ex1 = K ? x0 + w : x0;
    g.lineJoin = 'miter'; g.lineWidth = 7; g.strokeStyle = '#ffffff';
    g.beginPath(); g.moveTo(x0 + sk, y); g.lineTo(x0 + w + sk, y); g.moveTo(x0, y + h); g.lineTo(x0 + w, y + h); g.moveTo(ex0, y); g.lineTo(ex1, y + h); g.stroke();
    g.lineWidth = 3; g.strokeStyle = col;
    g.beginPath(); g.moveTo(x0 + sk, y + 9); g.lineTo(x0 + w + sk, y + 9); g.moveTo(x0, y + h - 9); g.lineTo(x0 + w, y + h - 9); g.stroke();
    // 名前
    var nx = K ? x0 + w - 200 : x0 + sk + 216, nl = W.name.length;
    if (nl >= 3) T(g, W.name, nx, y + 170, nl > 3 ? 92 : 112, col, 'center', U.MIN, '#ffffff', 8);      // 3 文字より長い名前（たまりん）は、小さくして帯に収める
    else T(g, W.name, nx, y + (nl > 1 ? 184 : 190), nl > 1 ? 140 : 168, col, 'center', U.MIN, '#ffffff', 9);
    T(g, W.en, nx, y + 246, 30, '#ffffff', 'center', U.font, '#120a30', 6);
    if (W.tag) {      // 通信の札（点が明滅する）。裏切りのあとは、紅い札に
      var tg2 = turned && W.tag2;
      panel(g, nx - 150, y + 24, 300, 40, 8, tg2 ? 'rgba(48,4,16,.88)' : 'rgba(6,14,40,.8)', tg2 ? '#ff4a5e' : col, 3);
      g.fillStyle = (tt >> 4) % 2 ? '#ff5a6a' : '#7a2030'; g.beginPath(); g.arc(nx - 126, y + 44, 7, 0, PI * 2); g.fill();
      T(g, tg2 || W.tag, nx + 12, y + 53, 24, tg2 ? '#ffd0d6' : '#ffffff', 'center', U.font, '#120a30', 5);
    }
    g.restore();
  }

  // ---- 台詞の枠 ----  k = 出ぐあい（下からせり上がる）
  function box(g, tk, ln, k) {
    var W = WHO[ln.who], K = W.side < 0, col = W.col, x = 250, w = 1420, h = 204, y = 806 + (1 - k) * 320, n = shownOf(tk), i;
    panel(g, x, y, w, h, 18, 'rgba(14,9,44,.92)', col, 5); panel(g, x + 9, y + 9, w - 18, h - 18, 12, null, 'rgba(255,255,255,.3)', 2);
    // 名札（紅は左、蒼と中ボスは右）
    var nw = 286, nx = K ? x + 46 : x + w - 46 - nw, two = W.name.length > 1;
    panel(g, nx, y - 36, nw, 62, 12, W.plate, col, 4);
    if (W.name.length >= 3 && W.kana) {      // 漢字 3 字の名前（三ノ宮）: 名前を小さめにして、読みがなも横にならべる
      T(g, W.name, nx + 22, y + 10, 42, '#ffffff', 'left', U.MIN, '#120a30', 6);
      T(g, W.kana, nx + 158, y + 6, 26, '#ffffff', 'left', U.font, '#120a30', 5);
    }
    else if (W.name.length >= 3) T(g, W.name, nx + nw / 2, y + 9, 40, '#ffffff', 'center', U.MIN, '#120a30', 6);      // 長い名前（たまりん）は、名札のまん中に小さめで
    else {
      T(g, W.name, nx + (two ? 78 : 54), y + 12, 50, '#ffffff', 'center', U.MIN, '#120a30', 6);
      T(g, W.kana, nx + (two ? 142 : 100), y + 7, 30, '#ffffff', 'left', U.font, '#120a30', 5);
    }
    // 台詞（1 文字ずつ出る）
    var y0 = y + (ln.text.length > 1 ? 106 : 138);
    for (i = 0; i < ln.text.length && n > 0; i++) { T(g, ln.text[i].slice(0, n), x + 70, y0 + i * 64, 44, '#ffffff', 'left', U.font, '#120a30', 8); n -= ln.text[i].length; }
    // 出し終わったら、続きの印
    if (shownOf(tk) >= count(ln) && tk.outT < 0 && (tk.T >> 4) % 2 === 0) {
      var ax = x + w - 74, ay = y + h - 50;
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(ax - 15, ay); g.lineTo(ax + 15, ay); g.lineTo(ax, ay + 18); g.closePath(); g.fill();
    }
  }

  // 台詞に bg: '名前' があると、その台詞から画面いっぱいにその絵を出す（bg: null で消える。ゆっくり入れかわり、少しずつ寄っていく）。
  //   いまの絵: empire = 玉龍帝国（帝国鹿児島玉龍学院。09_sannomiya_art.js）
  var BGS = { empire: function () { var D = window.REBELL_SANNOMIYA; return D && D.empire; } }, BGIM = {};
  Object.keys(BGS).forEach(function (k) { var src = BGS[k](); if (src) { BGIM[k] = new Image(); BGIM[k].src = src; } });      // 先に読みこんでおく
  function talkBg(g, tk, vis) {
    var want = null, i;
    for (i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].bg !== undefined) want = tk.lines[i].bg;
    if (tk.bgName !== want) { if (want) { tk.bgOld = null; tk.bgName = want; } else { tk.bgOld = tk.bgName; tk.bgName = null; } tk.bgAt = tk.T; }
    var bgT = tk.T - (tk.bgAt || 0);      // 時間は会話の時計（描かないコマも進む）で数える
    var name = tk.bgName || tk.bgOld; if (!name || !BGS[name]) return;
    var a = tk.bgName ? Math.min(1, bgT / 30) : Math.max(0, 1 - bgT / 30); if (tk.outT >= 0) a *= vis;
    if (a <= 0) { tk.bgOld = null; return; }
    var im = BGIM[name]; if (!im) { var src = BGS[name](); if (!src) return; im = BGIM[name] = new Image(); im.src = src; }
    if (!im.complete || !im.naturalWidth) return;
    var z = 1.04 + Math.min(1, bgT / 900) * 0.06, w = 1920 * z, h = 1080 * z;
    g.save(); g.globalAlpha = a; g.imageSmoothingEnabled = true; g.drawImage(im, (1920 - w) / 2, (1080 - h) * 0.35, w, h); g.restore();
  }
  // 台詞に sysErr: true があると、画面のまん中に赤い警告（ドローンへの遠隔停止命令）を出す。点滅して、ノイズの線が走る
  function sysErr(g, t) {
    var a = Math.min(1, t / 8) * (((t >> 3) % 4) ? 1 : 0.35), k, y;
    g.save(); g.globalAlpha = 0.18 * a; g.fillStyle = '#ff0020'; g.fillRect(0, 0, 1920, 1080);
    for (k = 0; k < 6; k++) { y = (k * 173 + t * 23) % 1080; g.globalAlpha = 0.25 * a; g.fillRect(0, y, 1920, 3 + (k % 3) * 2); }
    g.globalAlpha = 0.85 * a; g.fillStyle = 'rgba(20,0,6,.85)'; g.fillRect(460, 490, 1000, 180); g.strokeStyle = '#ff3a50'; g.lineWidth = 4; g.strokeRect(460, 490, 1000, 180);      // 顔の帯（下端 y≈440）と会話の箱（上端 y≈810）のあいだ
    g.globalAlpha = a; var j = (t % 6 < 2) ? 3 : 0;
    T(g, 'SYSTEM ERROR', 960 + j, 565, 64, '#ff4a5e', 'center', U.font, '#20000a', 6);
    T(g, 'REMOTE CONTROL DISCONNECTED', 960 - j, 632, 34, '#ffd0d8', 'center', U.font, '#20000a', 5);
    g.restore();
  }
  R.drawTalk = function (g) {
    var tk = G.talk; if (!tk) return;
    var ln = tk.lines[tk.i], out = tk.outT >= 0, oa = out ? 1 - R.ease(Math.min(1, tk.outT / 18)) : 1, vis = R.ease(Math.min(1, tk.inT / 20)) * oa;
    g.save();
    talkBg(g, tk, vis);      // 台詞の bg（回想・解説の絵）
    // 背景を少し暗くして、上下に黒い帯（映画のような画面）
    g.fillStyle = 'rgba(6,3,22,' + (0.34 * vis) + ')'; g.fillRect(0, 0, 1920, 1080);
    var bh = 62 * vis; g.fillStyle = '#05030f'; g.fillRect(0, 0, 1920, bh); g.fillRect(0, 1080 - bh, 1920, bh + 2);
    // たまりんの変身の白い光（38_tamarin.js）: 立ち姿や前景より上、会話の帯より下
    if (R.Tamarin && R.Tamarin.hud) R.Tamarin.hud(g);
    var wt = R.Tamarin && R.Tamarin.white ? R.Tamarin.white() : 0;
    if (wt > 0) { g.fillStyle = 'rgba(255,255,255,' + wt + ')'; g.fillRect(0, 0, 1920, 1080); }
    // カットイン（前の台詞の帯はすべり出て、いまの台詞の帯がすべり込む）
    var turned = false, tj; for (tj = 0; tj <= tk.i && tj < tk.lines.length; tj++) if (tk.lines[tj].turn) turned = true;      // この会話で、四角がもう裏切りを明かしたか
    if (tk.prev) band(g, tk.prev.who, tk.prev.face, 1 - R.ease(Math.min(1, tk.prev.t / 7)), tk.T, 99, turned && !tk.lines[tk.i].turn);
    if (tk.inT >= IN) band(g, ln.who, ln.face, out ? oa : R.ease(Math.min(1, tk.t / 9)), tk.T, out ? 99 : tk.t, turned);
    if (ln && ln.sysErr && tk.inT >= IN && !out) sysErr(g, tk.t);      // 四角の遠隔停止（ドローンが止まる）。顔の帯より前に
    // 台詞の枠と、操作の案内
    if (tk.inT >= IN - 12) {
      box(g, tk, ln, out ? oa : R.ease(Math.min(1, (tk.inT - (IN - 12)) / 12)));
      g.globalAlpha = oa * R.clamp((tk.inT - IN) / 12, 0, 1);      // 案内は、枠が出きってから
      T(g, R.input.usePad ? 'A：次へ　　START：スキップ' : 'Enter / Space：次へ　　Esc：スキップ', 1668, 1058, 24, '#b8a8f0', 'right', U.font);
      g.globalAlpha = 1;
    }
    // ステージの入りのフェード
    if (G.fade > 0) { g.fillStyle = 'rgba(5,4,15,' + G.fade + ')'; g.fillRect(0, 0, 1920, 1080); }
    g.restore();
  };
})();
