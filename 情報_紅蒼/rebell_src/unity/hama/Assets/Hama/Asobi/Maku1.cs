// 一　灯りの町。浜に着き、町の声を聞き、消灯の鐘が鳴る
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
{
    public sealed class Maku1 : Aruku
    {
        readonly int kara; bool kane, tou; float kasumi; Yaku ryousi, obaa, ko, syoki, mio, haha, mago; public Maku1(int kara) { this.kara = kara; }

        public override void Hajime()
        {
            app.ba = app.se; app.se.iwamiti = false; app.Yoru(Sora.Akari); app.Teikoku(1, true); ie = ieM = 1; umi = umiM = -.12f; Tai("ka", kara == 0 ? -29.5f : kara == 1 ? -27 : 28.5f, kara == 0 ? 11.6f : kara == 1 ? 10.5f : 4); Hitobito(); app.pg.Kyoku("hama", 0); if (kara == 0) { cx = -27.5f; cz = 11.6f * .35f + 6.2f; pitch = .085f; cy = 4.1f; kyo = 17; kasumi = 1; K.Su("gem", 2); } else { Kamera(1); if (kara == 2) { kane = true; ie = ieM = 0; } } base.Hajime();
        }
        void Hitobito()
        {
            ryousi = Hito_("g8", "漁師", -19.6f, 6.2f, false, Ryousi, 0); obaa = Hito_("g1", "魚屋のおばあさん", 1.0f, 6.5f, true, Sakanaya, 1); ko = Hito_("g4", "数えている子", 24.4f, 7.3f, false, Kodomo, 2); syoki = Hito_("g6", "町の書記", 15.3f, 6.4f, false, Syoki, 3); mio = Hito_("g2", "澪", 28.9f, 6.5f, true, Mio, 4); haha = Hito_("g3", "若い母親", 20.4f, 6.7f, false, Haha, 5); mio.na = "女の人";
            mago = Hito_("g0", "孫", 2.5f, 5.5f, true, Mago); mago.yasumi = "miageru"; var ni = Hito_("g5", "荷運びの人", 7.3f, 2.6f, false, Nihakobi); ni.yasumi = "yasumu"; var yo = Hito_("g9", "夜回りのおじさん", 13.4f, 4.3f, false, Yomawari); yo.michi = new[] { 13.4f, 4.3f, 23.4f, 4.0f, 18f, 4.6f }; yo.akari = true; yo.ahaya = 1.0f; var tu = Hito_("g7", "釣りの少年", -14.6f, 9.3f, false, Turi); var on = Hito_("g10", "町の女の人", 11.0f, 6.6f, false, Onna); var ne = Hito_("neko", "ねこ", 5.9f, 6.0f, true, Neko); ne.sya = .25f;
            yo.hitori = new[] { "火の用心、……いや、もう火はないか。", "異常なし。今夜も、異常なし。" }; on.hitori = new[] { "おかげさまで。", "今夜も、明るいわねえ。" }; ni.hitori = new[] { "油、もうひと箱……。" }; haha.hitori = new[] { "♪ ふたつ ひかって……", "ねんね、しないねえ。" };
            Mono_("札", -9.3f, 6.9f, Fuda); Mono_("帝国の灯り", -12.8f, 7.7f, Tomosibi); Mono_("布告", 16.9f, 6.4f, Hukoku, 1.3f); Mono_("自動販売機", 12.4f, 6.8f, Jihanki, 1.3f); Mono_("舟", -25.6f, 6.6f, Fune); Otosi(0, -34f, 8.6f); Otosi(1, -12.4f, 13.4f); Otosi(3, 14.5f, 10.4f); Otosi(4, 25.9f, 2.4f); Otosi(6, -7.3f, 13.9f);
        }

        // ---- 起こる事 ----
        protected override IEnumerator Hajimari()
        {
            if (kara == 0)
            {
                yield return .9f; Oto("nami", 0, .6f); K.Su("getup", 5, false); yield return .8f; K.su = null; A.Kimo(0); yield return .4f; Makudai(1); yield return 2.2f;
                yield return Han("k_wonder", "……着いた、のかな。", "a_normal", "うん。足の下、砂だよ。", "k_normal", "夜の海だ。……ねえ蒼、だれもいない。", "a_puzzled", "こんなに明るいのに、ね。"); Osirase("矢印キーか、行きたい所を押して歩く"); app.Siruusu(1);
            }
            else if (kara == 2) { yield return .8f; } Mokuteki();
        }
        void Mokuteki() { meate = kane ? "北の浜へ。灯台の下へ" : ki.KoeKazu >= 4 ? "町の北へ" : "町の声を聞く"; }
        protected override void UeMono(float x) { if (kane) return; for (int i = 0; i < Kiroku.KOE; i++) { int v = ki.koe[i]; E.D(E.Get(v > 0 ? "hikari8" : "tuki0"), x + 8 + i * 13, 20, v == 0 ? E.C(0xffffff, .8f) : E.C(v == 1 ? 0xff6a90 : 0x60b8ff), v > 0 ? 200 : 0); if (v > 0) E.D(E.Get("kira1"), x + 8 + i * 13, 20); } }
        protected override IEnumerator Mihari() { Mokuteki(); float x = Saki.x; if (x > 30.8f && ki.KoeKazu < 4) { Saki.x = 30.5f; return Mada(); } if (x > 29.5f && !kane && ki.KoeKazu >= 4) return Kane(); if (x > 41.5f && !tou) return ToTou(); return null; }
        protected override void Tocyuu(float dt) { if (kasumi > 0) kasumi = M.Max(0, kasumi - dt * .16f); }

        // ---- 声 ----
        IEnumerator Ryousi()
        {
            if (Kv(0) > 0) { yield return Han("漁師", "……行くのか。潮が引いても、気をゆるめるなよ。"); yield break; }
            yield return Han("漁師", "見ない顔だな。灯りの外から来たのか。", "漁師", "夜の浜は立ち入り禁止だ。早く、町のほうへ入んな。", "k_wonder", "おじいさんも、外にいるよ？"); ryousi.Su("utumuku", 3); yield return Han("漁師", "……おれは、舟を見てるだけだ。"); ryousi.su = null;
            yield return Kotae(0, "漁師の声を聞く", RyousiK(), RyousiA());
        }
        IEnumerator RyousiK() { yield return Han("k_serious", "その舟、もう出さないの？", "漁師", "出せねえんだよ。", "k_sad", "こわれてるの？", "漁師", "……いや。"); ryousi.Su("utumuku", 3); yield return 1.0f; yield return Han("漁師", "毎晩、縄を結びなおしてる。ほどけちゃいねえのにな。"); ryousi.su = null; }
        IEnumerator RyousiA() { yield return Han("a_normal", "……その縄、新しいですね。", "漁師", "目がいいな、嬢ちゃん。"); ryousi.Su("yubi", 1, false); ryousi.hidari = false; yield return Han("漁師", "潮ってのは、灯りがなくても、足の裏でわかる。", "漁師", "引いて、引いて、ふっと静かになる。大きいのは、そのあとだ。"); ryousi.su = null; yield return Han("a_sad", "……もう一度、足の裏で聞きたいんですね。", "漁師", "……さあな。"); }
        IEnumerator Sakanaya()
        {
            if (Kv(1) > 0) { yield return Han("魚屋のおばあさん", "鐘が鳴る前に、お帰りよ。……帰る所は、あるんだろう？"); yield break; }
            yield return Han("魚屋のおばあさん", "おや、旅の人かい。こんな明るい町、めずらしいだろう。"); obaa.Su("utumuku", 3); yield return Han("魚屋のおばあさん", "あの灯りが立つまではね、夜になると、海から影が上がってきたんだよ。"); obaa.Su("osaeru", 2); yield return Han("魚屋のおばあさん", "家じゅうで戸をおさえて、朝を待った。"); obaa.su = null; yield return Han("魚屋のおばあさん", "いまじゃ、孫が大の字で寝てる。");
            yield return Kotae(1, "おばあさんの声を聞く", SakanayaK(), SakanayaA());
        }
        IEnumerator SakanayaK() { yield return Han("k_serious", "じゃあ、灯りはずっとあったほうがいい？", "魚屋のおばあさん", "いいに決まってるさ。"); yield return .5f; yield return Han("魚屋のおばあさん", "……ただね。あの子、星の話をすると、絵本のことだと思ってるんだよ。", "k_sad", "……。"); obaa.Su("nigiri", 2, false); yield return Han("魚屋のおばあさん", "ほら、持っておいき。冷める前にね。"); obaa.su = null; }
        IEnumerator SakanayaA() { obaa.Su("osaeru", 2); yield return Han("a_puzzled", "……話すあいだ、ずっと手が、戸に。"); obaa.Su("odoroku", 2); yield return Han("魚屋のおばあさん", "あら、いやだ。くせだねえ。"); obaa.su = null; yield return Han("魚屋のおばあさん", "もう、おさえなくていいのに。手のほうが、覚えてるんだよ。", "a_sad", "その手が、みんなを守ったんですね。"); yield return .6f; yield return Han("魚屋のおばあさん", "……そう言ってくれたのは、あんたがはじめてだよ。"); }
        IEnumerator Kodomo()
        {
            if (Kv(2) > 0) { ko.Su("si", 1); yield return Han("数えている子", "しーっ。……いま、百三回め。"); ko.su = null; yield break; }
            ko.Su("si", 1); yield return Han("数えている子", "しーっ。数えてるの。", "k_wonder", "なにを？"); ko.su = null; yield return Han("数えている子", "塔の灯りが、むこうを向くとき。一回だけ、浜が暗くなるの。", "数えている子", "暗いときにね、いるんだよ。砂のとこ。大きいの。");
            yield return Kotae(2, "その子の声を聞く", KodomoK(), KodomoA());
        }
        IEnumerator KodomoK() { yield return Han("k_joy", "見に行こうよ！", "数えている子", "だめ。鐘が鳴っちゃう。"); ko.Su("utumuku", 2); yield return Han("数えている子", "……でもね。一回だけ、さわったことある。"); ko.Su("yorokobu", 4); yield return Han("数えている子", "つめたくて、重くて、ゆっくりだった。"); ko.su = null; yield return Han("k_warm", "……そっか。会えたんだね。"); }
        IEnumerator KodomoA() { yield return Han("a_normal", "何回、数えたの？", "数えている子", "百と、二。", "数えている子", "いなかったのが、百。", "a_smile", "……よく見てるね。", "数えている子", "うん。塔の番人もね、見てたらわかるよ。鎌みたいな音と、水の音がきらいなの。"); }
        IEnumerator Syoki()
        {
            if (Kv(3) > 0) { yield return Han("町の書記", "今夜も、けが人はなし。……そう書けますように。"); yield break; }
            yield return Han("町の書記", "布告はごらんになりましたか。鐘のあとは、外へ出ないでください。", "町の書記", "この町では、灯りが立ってから、だれもけがをしていません。"); syoki.Su("daku", 2); yield return Han("町の書記", "その夜の数を、わたしが毎晩、帳面に書いています。"); syoki.su = null;
            yield return Kotae(3, "書記の声を聞く", SyokiK(), SyokiA());
        }
        IEnumerator SyokiK() { yield return Han("k_serious", "海に出られなくなった人の数は？"); syoki.Su("utumuku", 2); yield return Han("町の書記", "……。", "町の書記", "そういう欄は、ないんです。", "k_sad", "……ないんだ。", "町の書記", "ええ。……ない、んですよ。"); syoki.su = null; }
        IEnumerator SyokiA() { yield return Han("a_puzzled", "帳面のすみに、小さな絵がありますね。"); syoki.Su("odoroku", 2); yield return Han("町の書記", "あっ。"); syoki.Su("daku", 2); yield return Han("町の書記", "……亀です。書く欄が、なかったので。", "a_normal", "毎晩？", "町の書記", "毎晩です。"); syoki.su = null; }
        IEnumerator Mio()
        {
            if (Kv(4) > 0) { yield return Han("女の人", "……まだいたの。鐘が鳴るわよ。"); yield break; }
            yield return Han("k_wonder", "ここ、塔がよく見えるね。"); mio.Muku(0); yield return Han("女の人", "見てない。……見えるだけ。", "女の人", "どこにいても、窓を閉めても、あれは見えるの。いやになるくらい。");
            yield return Kotae(4, "その人の声を聞く", MioK(), MioA());
        }
        IEnumerator MioK() { mio.Muku(K); yield return Han("k_serious", "きらいなんだ、あの灯り。", "女の人", "……きらいよ。", "女の人", "だれが帰ってこなくても、あれは、へいきな顔して光ってるんだもの。", "k_normal", "じゃあ……消しちゃう？"); mio.Su("odoroku", 2); yield return .7f; yield return Han("女の人", "……ばか言わないで。"); mio.Su("utumuku", 2); yield return .7f; yield return Han("女の人", "……へんなの。いま、ちょっとだけ、息がつけた。"); mio.su = null; }
        IEnumerator MioA() { yield return Han("a_puzzled", "背中を向けているのに、つま先だけ、塔のほうですね。"); mio.Kimo(2); yield return .8f; mio.Muku(A); yield return Han("女の人", "……よく見てるのね。いやな子。", "女の人", "父さんが、あそこにいたの。帝国の番人が来る、前の日まで。", "a_normal", "……いまは？"); mio.Su("utumuku", 2); yield return Han("女の人", "沖へ、人を迎えに出て。それっきり。"); yield return .5f; mio.su = null; yield return Han("女の人", "だから、わたし、あの灯りだけは好きになれない。"); }
        IEnumerator Haha()
        {
            if (Kv(5) > 0) { yield return Han("若い母親", "♪ みっつめは ないよ　おやすみよ……。", "若い母親", "……だめね。まだ、起きてる。"); yield break; }
            haha.Kimo(3); Uta("ひとつ　ひかって　おきのふね", 4.5f); Oto("uta", 0, .8f); yield return 4.4f; Uta("ふたつ　ひかって　かえりみち", 4.5f); Oto("uta", 1, .8f); yield return 4.4f; Uta("みっつめは　ないよ　おやすみよ", 5.0f); Oto("uta", 2, .8f); yield return 4.6f;
            yield return Han("k_smile", "いい歌。子守歌？", "若い母親", "ええ。このあたりの、古い歌。わけは、だれも知らないんだけど。", "若い母親", "この子、ちっとも寝てくれなくて。……夜が、明るすぎるのかしらね。");
            yield return Kotae(5, "母親の声を聞く", HahaK(), HahaA());
        }
        IEnumerator HahaK() { yield return Han("k_normal", "暗くしたら、寝るんじゃない？"); haha.Su("odoroku", 2); yield return Han("若い母親", "だめよ、暗いのは。……こわいもの。"); haha.su = null; yield return .6f; yield return Han("若い母親", "……あれ。わたし、いつから、こわいと思ってたのかしら。", "若い母親", "この歌、まっ暗なところで、母の背中で聞いたのに。", "k_warm", "……ねえ。もう一回、歌って。あたしも、おぼえたい。"); }
        IEnumerator HahaA() { yield return Han("a_puzzled", "『みっつめは ないよ』……なにが、三つめなんでしょう。", "若い母親", "さあ。ばあちゃんも、知らないって。", "若い母親", "でもね、そこを歌うときは、いきを止めるの。", "若い母親", "ひとつ。ふたつ。……それから、ひと休み。", "a_smile", "ひと休み、するんですね。", "若い母親", "そう。そうすると、ふしぎと眠くなるの。……わたしのほうがね。"); }

        // ---- 町の人 ----
        IEnumerator Mago() { mago.yasumi = "idle"; yield return Han("孫", "ねえねえ。ほしって、みたことある？", "k_smile", "あるよ。空に、いっぱい。", "孫", "うそだあ。"); mago.Su("yubi", 1); yield return Han("孫", "おそらは、しろっぽいんだよ。ほしは、えほんの なかに いるの。"); mago.su = null; yield return Han("k_sad", "……。"); mago.yasumi = "miageru"; }
        IEnumerator Nihakobi() { yield return Han("荷運びの人", "灯りの油も、食いものも、帝国がはこんでくる。ありがてえ話さ。", "荷運びの人", "……おれの仕事は、半分になったけどな。"); }
        IEnumerator Yomawari() { yield return Han("夜回りのおじさん", "夜回りの者だ。……と言っても、もう、やる事はないんだがね。", "夜回りのおじさん", "灯りが、ぜんぶ見とるから。わしの目は、いらんそうだ。", "a_normal", "それでも、歩いてるんですね。", "夜回りのおじさん", "歩かんと、眠れんのだよ。四十年、歩いたからなあ。"); }
        IEnumerator Turi() { yield return Han("釣りの少年", "……釣れない。", "k_wonder", "ここ、砂の上だよ？", "釣りの少年", "この先は、入れないから。ふりだけ。", "釣りの少年", "灯りが立ってから、魚も、沖へ行っちゃったし。", "a_normal", "それでも、座ってるの？", "釣りの少年", "うん。……ここ、波の音がするから。"); }
        IEnumerator Onna() { yield return Han("町の女の人", "おかげさまで、って言うのが、この町のあいさつなの。", "町の女の人", "おかげさまで、今夜も無事。おかげさまで、今夜も明るい。", "町の女の人", "ね。いい町でしょう？", "a_normal", "……ええ。とても、しずかで。"); }
        IEnumerator Neko() { K.Kimo(6); yield return Han("k_joy", "にゃー。"); yield return .5f; hito.Find(h => h.e == "neko").Kimo(2); yield return .7f; yield return Han("a_cool", "……見てないよ。わたし、なにも。", "k_shy", "見てたじゃん！"); }
        // ---- しらべる ----
        IEnumerator Fuda() { yield return Han("札", "夜の浜　立入禁止", "k_wry", "……あたしたち、もう入っちゃってるね。", "a_wry", "うん。しかも、むこう側から。"); }
        IEnumerator Tomosibi() { yield return Han("k_wonder", "まぶしい……。これ、昼も消えないのかな。", "a_puzzled", "油のにおいが、しない。……なにを燃やしてるんだろう。"); }
        IEnumerator Hukoku() { yield return Katari.Yomu("布告", "一、消灯の鐘のあとは、外に出ない。\n一、夜の浜に、入らない。\n一、灯りに、手をふれない。\n\n　みなさまの夜は、守られています。\n　　　　　　帝国　灯火局"); yield return Han("k_wry", "『手をふれない』だって。", "a_puzzled", "やけどするから、……じゃ、なさそう。"); }
        IEnumerator Jihanki() { yield return Han("k_joy", "あっ！　コーンスープ！", "a_normal", "『帝国の札のみ使えます』。", "k_sad", "……コーンスープ……。"); }
        IEnumerator Fune() { yield return Han("a_normal", "舟の腹に、名前が書いてある。……『みお丸』。", "k_smile", "きれいな名前。", "a_puzzled", "……この縄、毎晩むすび直してあるみたい。"); }

        // ---- 鐘 ----
        IEnumerator Mada() { yield return Han("a_normal", "待って。……まだ、聞いてない声がある。", "k_normal", "うん。もう少し、話してみよう。"); Osirase("金の光の人に話す　あと " + (4 - ki.KoeKazu) + " 人"); }
        IEnumerator Kane()
        {
            kane = true; meate = null; app.pg.Kyoku("", 0); for (int i = 0; i < 3; i++) { Oto("kane"); if (i == 1) ieM = 0; yield return 1.3f; } yield return Han("町の声", "消灯。消灯。戸を閉めてください。", "k_wonder", "……家のあかりが、ぜんぶ消えた。", "a_normal", "帝国の灯りだけ、残してね。"); Muku(K, A); Muku(A, K); yield return .5f; yield return Han("k_serious", "ねえ、蒼。みんな、ほんとのことしか言ってなかったよ。", "a_sad", "うん。", "k_serious", "じゃあ……なにを壊せばいいの。", "a_normal", "……。"); A.hidari = false; yield return .7f; yield return Han("a_normal", "塔へ行こう。灯りの、いちばん近くまで。"); app.Siruusu(2); foreach (var h in hito) if (!h.Hito && !h.sirabe && h.x > -5 && h.e != "neko") { h.miru = false; h.hanasi = null; } Osirase("北の浜へ。灯台の下へ");
        }
        IEnumerator ToTou() { tou = true; app.pg.Kyoku("", 0); yield return .5f; A.Kimo(0); yield return Han("a_puzzled", "……紅。上。"); K.Kimo(0); Kam(47, 4.5f, 14, 17, .05f, 1.6f); yield return .7f; yield return Han("k_surprise", "灯台が、動いた！？"); app.Siruusu(3); app.Kae(new Tatakai(1), .7f); while (true) yield return null; }

        /// <summary>二人が渡ってきた、青い光の道</summary>
        protected override void KakuMono() { if (kasumi <= 0) return; float a = kasumi; for (int i = 0; i < 7; i++) { float z = 13 + i * 1.9f; Koma.Yuka(new V3(-29.5f + M.Sin(i * .8f + app.t) * .1f, M.Max(Koma.umi, Sekai.Hama(-29.5f, z)) + .10f, z), 1.1f, 0x50a8ff, a * .7f, 1.2f, 0, 1, 1.9f); } Koma.Tomosu(new V3(-29.5f, 1.2f, 13.5f), 8, 0x4090ff, 2.4f * a); if (M.R() < .35f) app.Chiru(new V3(-29.5f + M.R(-1, 1), .1f, M.R(12, 20)), 1, 0x80c8ff, .3f, -.5f, 1.8f, .05f, a); }
    }
}
