// 三　朝を待つ町。再会、町の人たち、引き潮の石の道
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
{
    public sealed class Maku3 : Aruku
    {
        Yaku mio, ko, kame, obaa, mago, syoki, onna, ryo, ni, haha, yo, tu, mnt; bool jiyuu_; float kazoku; readonly int kara; public Maku3(int kara) { this.kara = kara; }

        public override void Hajime()
        {
            app.ba = app.se; app.se.iwamiti = kara > 0; app.Yoru(Sora.Kurai); app.Teikoku(0, true); ie = ieM = 0; umi = umiM = kara > 0 ? -.75f : -.05f; app.pg.Kyoku("matu", 0);
            Tai("kash", 42.4f, 10.2f); foreach (var y in tai) y.hidari = false; mio = Hito_("g2", "澪", 50.0f, 11.8f, true); ko = Hito_("g4", "数えている子", 40.5f, 12.7f); kame = Hito_("kame", "", 41.9f, 13.5f); kame.kabe = false; kame.sya = .9f; kame.Su("yasumu", 1); mnt = Hito_("mnt", "", 47.5f, 17.0f); mnt.kabe = false; mnt.oy = .9f; mnt.sc = .0128f; mnt.tomosi = 2; mnt.hikaru = .22f; mnt.sya = .7f; mnt.yfps = 8;
            obaa = Hito_("g1", "魚屋のおばあさん", 24, 5); mago = Hito_("g0", "孫", 24, 5); syoki = Hito_("g6", "町の書記", 24, 5); onna = Hito_("g10", "町の女の人", 24, 5); ryo = Hito_("g8", "漁師", 24, 5); ni = Hito_("g5", "荷運びの人", 24, 5); haha = Hito_("g3", "若い母親", 24, 5); yo = Hito_("g9", "夜回りのおじさん", 24, 5); tu = Hito_("g7", "釣りの少年", 24, 5); foreach (var h in new[] { mio, obaa, syoki, onna, ryo, ni, haha, yo, tu }) { h.akari = true; h.akaK = .30f; }
            if (kara > 0) { Matihe(); Jiyuu(); } else { mio.miru = false; Kam(45.3f, 2.15f, 10.6f, 10.4f, .13f, 1); KamSugu(); K.x = 45.2f; K.z = 10.2f; A.x = 43.9f; A.z = 10.7f; H.x = 47.1f; H.z = 10.3f; S.x = 48.3f; S.z = 10.9f; H.hidari = S.hidari = true; tuite = false; } base.Hajime();
        }

        // ---- 再会 ----
        protected override IEnumerator Hajimari()
        {
            if (kara > 0) { yield return .2f; yield break; }
            yield return 1.2f; Oto("nami", 0, .6f); yield return .9f; H.Kimo(5); yield return .6f; yield return Iku(H, 46.3f, 10.2f, 1.6f); yield return Han("h_pout", "……。", "k_wry", "……ひなた？"); H.Su("punch", 7, false); Oto("itai", 5, .5f); K.Su("hurt", 3, false); K.Kimo(0); yield return .6f; H.su = K.su = null; yield return Han("h_cry", "……ほんものだ。"); yield return .5f; yield return Han("h_anger", "月まで、さがしに行ったんだからね！", "k_surprise", "つ、月！？", "s_normal", "はい。月の、裏側まで。"); yield return .3f;
            yield return Han("h_smile", "星砂号、見つけたよ。", "h_smile", "……席、ふたつ、空いてた。"); A.Su("sad", 2); yield return 1.0f; yield return Han("a_sad", "……ごめんね。"); A.su = null; yield return Iku(S, 47.3f, 10.9f, 1.6f); yield return Han("s_smile", "いいえ。", "s_smile", "席の高さ、もとに、もどしておきました。", "s_smile", "いつでも、乗れるように。"); K.Su("sad", 2); yield return 1.5f; K.su = null; yield return Han("s_trouble", "……おふたり、だけ、ですか。"); Oto("nami", -3, .6f); yield return 1.9f;
            yield return Han("k_sad", "……うん。いまは、ふたり。"); yield return 1.7f; yield return Han("h_smile", "……そっか。"); yield return .7f; H.Su("victory", 4); K.Kimo(6); Oto("koe", 4, .7f); yield return Han("h_grin", "じゃあ、いまは、四人！"); H.su = null; yield return .5f; yield return Han("k_warm", "……うん。四人だ。"); yield return .8f;
            yield return Han("a_puzzled", "ねえ。さっきの舟の影、言ってたよね。『ひとつが、終わらない』って。", "s_serious", "光が、ひとつ。ずっと、ともったまま。", "a_puzzled", "ふたつめが、来ないんだ。……でも、なんの？"); yield return .3f; Oto("asisuna", 0, .7f, -.7f); Oto("asisuna", 2, .6f, -.6f, .3f); A.Kimo(0); yield return .5f; yield return Han("k_normal", "……灯りだ。町の人たち。"); yield return Mati_();
        }

        // ---- 町の人 ----
        static readonly float[] NARABI = { 42.8f, 9.2f, 41.65f, 9.8f, 42.05f, 10.8f, 40.1f, 9.2f, 40.9f, 8.3f, 43.2f, 11.2f, 39.4f, 8.4f, 37.85f, 10.6f, 38.75f, 11.8f };
        IEnumerator Mati_()
        {
            app.pg.Kyoku("matu", 0); var g = new[] { onna, ni, syoki, obaa, mago, ryo, haha, yo, tu }; for (int i = 0; i < g.Length; i++) { g[i].hanasi = null; g[i].x = NARABI[i * 2] - 9 - i * .3f; g[i].z = NARABI[i * 2 + 1] * .8f; Yuke(g[i], NARABI[i * 2], NARABI[i * 2 + 1], 3.0f); } Yuke(K, 45.1f, 9.4f, 1.8f); Yuke(A, 46.2f, 10.1f, 1.8f); Yuke(H, 47.3f, 9.5f, 1.8f); Yuke(S, 48.3f, 10.3f, 1.8f); Kam(43.9f, 2.5f, 9.2f, 13.4f, .17f, 1.1f); yield return 2.0f; Minna(36); yield return 1.3f; foreach (var h in g) h.hidari = false;
            yield return Han("町の女の人", "……灯りを、消したのは。", "町の女の人", "あなたたち、なの。"); yield return .5f; yield return Iku(K, 44.4f, 9.3f, 1.4f); yield return Han("k_serious", "……うん。あたし。"); foreach (var h in new[] { ni, syoki, tu, yo }) h.Su("odoroku", 2); yield return .8f; foreach (var h in new[] { ni, syoki, tu, yo }) h.su = null; yield return Han("町の女の人", "影が、来たのよ。", "町の女の人", "灯りがあれば、はじめから、来なかったのに！"); yield return .6f; yield return Han("k_serious", "……うん。そのとおりだよ。"); K.Su("sad", 2); yield return Han("k_sad", "こわい思いを、させました。……ごめんなさい。"); yield return 1.2f; yield return Han("荷運びの人", "……あやまられても、な。", "荷運びの人", "朝までは、まだ長いんだ。"); app.pg.Kyoku("", 0); ni.Su("utumuku", 2); yield return 2.4f;
            mago.Su("yubi", 1); yield return Han("孫", "……ねえ。"); yield return .6f; yield return Han("孫", "ほし、まだ、あるよ。"); K.su = null; foreach (var h in g) h.Kimo(-1); yield return Miageru(44.0f, 4.2f, .9f); app.pg.Kyoku("matu", 1); Kam(42.4f, 2.4f, 9.8f, 11.2f, .15f, 1.1f); mago.su = null; yield return 2.2f;
            if (Kv(0) > 0) { ryo.Su("utumuku", 2); yield return Han("漁師", "……潮の音が、聞こえる。"); ryo.su = null; yield return Han("漁師", Kv(0) == 1 ? "縄の、しめる音もだ。……灯りのうなりで、ずっと、聞こえやしなかった。" : "足の裏じゃねえ。耳で、だ。……何年ぶりかな。"); } else yield return Han("漁師", "……静かな、夜だな。"); yield return .5f;
            if (Kv(1) > 0) { obaa.Su("nigiri", 2, false); yield return Han("魚屋のおばあさん", "戸をおさえる手なら、まだ、ここにあるよ。", "魚屋のおばあさん", "ほら。ちゃんと、動いた。"); obaa.su = null; yield return .4f; }
            if (Kv(3) > 0) { yield return Han("町の書記", "……今夜の、けが人は。"); syoki.hidari = true; yield return .6f; syoki.hidari = false; yield return .6f; yield return Han("町の書記", "……なし。"); yield return .5f; yield return Han("町の書記", "灯りが、なくても。……なし、です。"); yield return .4f; }
            if (Kv(2) > 0) { ko.hidari = true; yield return Han("数えている子", "百と四回めで、いたの。", "釣りの少年", "……なにが？", "数えている子", "かめさん。……いま、たまごを うんでる。"); tu.Kimo(0); yield return .6f; }
            yield return Han("町の女の人", "……でも。わたしは、こわいわ。"); yield return .5f; yield return Han("k_sad", "うん。……あたしも。"); onna.Su("odoroku", 2); yield return 1.2f; onna.su = null; if (Kv(5) > 0) { haha.Su("utumuku", 2); yield return Han("若い母親", "しーっ。"); haha.Kimo(3); yield return .7f; yield return Han("若い母親", "……この子、寝てるわ。"); haha.su = null; foreach (var h in g) if (h != haha) h.Kimo(0); yield return 1.1f; yield return Han("夜回りのおじさん", "（……火の用心）"); H.Kimo(5); yield return .9f; }
            mio.miru = true; mio.x = 51.6f; mio.z = 12.8f; Oto("hasiru", 4, .5f, .6f); Yuke(mio, 49.6f, 9.9f, 4.6f); Kam(46.0f, 2.5f, 9.8f, 13, .15f, 1.5f); yield return 1.0f; yield return Han("澪", "——いないの！"); Minna(47); foreach (var h in g) h.Kimo(0); yield return Han("澪", "あれが……灯守が、いない！", "a_surprise", "動けないはずじゃ……。", "澪", "砂に、跡があるの。はっていったのよ。……塔へ。"); yield return .3f;
            Oto("sizuka", -3, .9f); umiM = -.75f; app.se.iwamiti = true; yield return Iku(ryo, 45.0f, 14.0f, 3.2f); ryo.Su("yubi", 1); Kam(48.4f, 3.0f, 14.5f, 15, .17f, 1.0f); yield return 1.6f; yield return Han("漁師", "……おい。潮が、引きすぎてる。", "漁師", "石の道まで、出ちまった。"); yield return .4f; yield return Han("漁師", "こういう時はな。……大きいのが、そのあとに来る。"); ryo.su = null; Kam(40.8f, 2.4f, 9.4f, 12.4f, .15f, 2.4f); yield return .5f; yo.Su("odoroku", 3); yield return Han("夜回りのおじさん", "みな、石垣の上へ！　年寄りと子どもが先だ！　足もとは、わしが照らす！"); yo.su = null;
            Kam(46.4f, 2.4f, 9.8f, 12, .15f, 1.6f); foreach (var h in g) if (h == tu) Yuke(h, 37.8f, 13.6f, 2.2f); else if (h != ryo) Yuke(h, h.x - 12, h.z * .6f, 3.2f); Yuke(ko, 40.6f, 12.6f, 1.2f); yield return 1.6f; yield return Han("澪", "……引き潮の時だけ、塔への道が出るの。", "澪", "父さんに、弁当をとどけた道。"); mio.Su("utumuku", 2); yield return .7f; yield return Han("澪", "あれは、仕事に戻ったのよ。……壊れてるくせに。"); mio.su = null; yield return Han("k_serious", "……止めに、行く？", "a_normal", "ううん。", "a_normal", "話を、聞きに行こう。"); yield return .4f; yield return Han("澪", "わたしも行く。"); mio.Su("kazasu", 2); yield return Han("澪", "これ、持っていくわ。父さんの手さげ灯り。ふたを閉めると、灯りが、かくれるの。", "h_wink", "なんで、ふた？", "澪", "さあ。……『これがなくちゃ、仕事にならん』って。"); mio.su = null; Matihe(); Jiyuu(); KamModosu(); app.Siruusu(7); Osirase("石の道から、灯台へ。町へ、もどってもいい");
        }
        /// <summary>町の人を、それぞれの所へ</summary>
        void Matihe()
        {
            Action<Yaku, float, float, bool, Func<IEnumerator>> o = (y, x, z, h, f) => { y.iku = false; y.su = null; y.x = x; y.z = z; y.hidari = h; y.hanasi = f; };
            o(ryo, 45.6f, 14.2f, false, Ryousi); o(obaa, 1.0f, 6.5f, true, Sakanaya); o(mago, 2.4f, 5.7f, true, Hn("孫", "ほし、かぞえてるの。……ひとつ、ふたつ、いっぱい。", "h_laugh", "あたしと、おんなじ数えかた！")); mago.yasumi = "miageru"; o(syoki, 15.3f, 6.3f, false, Syoki); o(onna, 11.0f, 6.5f, false, Onna); o(ni, 7.3f, 2.6f, false, Nihakobi); o(haha, 20.4f, 6.7f, false, Hn("若い母親", "（……やっと、寝たの。）", "若い母親", "（暗いのが、こわいのは、わたしのほうだったみたい。）", "s_smile", "（よく、眠ってらっしゃいますね。）")); o(yo, 26, 4.2f, true, Hn("夜回りのおじさん", "異常、あり！", "k_surprise", "えっ、どこ！？", "夜回りのおじさん", "ははは。いっぺん、言ってみたかった。", "夜回りのおじさん", "星が多すぎる。……以上だ。")); yo.michi = new[] { 26f, 4.2f, 12f, 3.6f, 20f, 4.6f }; o(tu, 37.8f, 13.6f, false, Turi); o(ko, 40.6f, 12.6f, false, Hn("数えている子", "しーっ。……八十九、九十。", "h_wink", "（なに数えてるの？）", "数えている子", "（たまご。）")); ko.yasumi = "idle"; ko.Su("shagamu", 1.2f);
            kame.Su("yasumu", .8f); mio.hanasi = null; mio.miru = true; mio.akari = true; mio.akaK = 1; if (!tai.Contains(mio)) Kuwaeru(mio);
            var ne = Hito_("neko", "ねこ", 5.9f, 6.0f, true, Neko); ne.sya = .25f; yo.hitori = new[] { "火の用心！　星に用心！", "右よし、左よし。" }; onna.hitori = new[] { "……こんばんは。", "足もと、気をつけて。" };
            Mono_("自動販売機", 12.4f, 6.8f, Hn("h_surprise", "コーンスープ！　……つかない！", "k_sad", "でしょ……。", "h_grin", "志布志に帰ったら、おごるよ。熱いの。"), 1.3f); Mono_("布告", 16.9f, 6.4f, Hn("s_normal", "『灯りに、手をふれない』……。", "h_laugh", "ふれたの、だれー？", "k_tehe", "……はーい。"), 1.3f); Mono_("舟", -25.6f, 6.6f, Hn("a_normal", "みお丸。……縄が、ほどいてある。", "澪", "……なんで、わたしの名前なのよ。"), 1.9f); Mono_("星の見える段", 31.6f, 3.0f, Yasumi_, 1.3f); Mono_("はった跡", 48.6f, 12.6f, Hn("s_serious", "ひじと、ひざで……。ここまで。", "k_sad", "……そんなに、行かなきゃいけなかったんだ。"), 1.5f);
            Otosi(0, -34f, 8.6f); Otosi(1, -12.4f, 13.4f); Otosi(3, 14.5f, 10.4f); Otosi(4, 25.9f, 2.4f); Otosi(6, -7.3f, 13.9f); Otosi(2, 43.5f, 3.2f); Otosi(5, 48.5f, 13.8f); Otosi(7, 39.6f, 9.6f);
        }
        void Jiyuu() { jiyuu_ = true; if (kara > 0) { float i = 0; foreach (var y in tai) { y.x = 45.6f - i; y.z = 10.2f + (i % 2) * .3f; i++; y.hidari = false; } cx = 45.6f; } Soroe(); meate = "引き潮の道から、灯台へ"; }
        protected override IEnumerator Mihari() { return jiyuu_ && Saki.z > 18.3f && Saki.x > 49 ? Tobira() : null; }
        IEnumerator Tobira() { meate = null; jiyuu_ = false; tuite = false; Yuke(mio, 50.9f, 18.5f, 2.2f); Yuke(K, 49.8f, 18.1f, 2.2f); Yuke(A, 49.0f, 17.5f, 2.2f); Yuke(H, 51.9f, 17.7f, 2.2f); Yuke(S, 50.5f, 17.0f, 2.2f); Kam(50.3f, 2.3f, 17.6f, 9.6f, .13f, 1.4f); yield return 1.5f; foreach (var y in tai) y.hidari = y.x > 50.7f; mio.hidari = true; yield return .3f; yield return Han("澪", "……鍵、かかってないの。いつも。", "澪", "『だれか来た時に、あけられんと困る』って。"); Oto("tobira"); yield return .5f; app.Siruusu(8); app.Kae(new Maku4(0), .8f); while (true) yield return null; }

        IEnumerator Ryousi() { yield return Han("漁師", "潮は、おれが見てる。……行ってこい。"); yield return Han("澪", "……ねえ。舟の名前。なんで、わたしの名前なの。"); ryo.Su("utumuku", 2); yield return .8f; yield return Han("漁師", "……灯台守に、たのまれたんだよ。", "漁師", "『おれは、塔を下りられん。名だけでも、沖へ連れてってくれ』ってな。"); ryo.su = null; mio.Su("odoroku", 2); yield return .8f; yield return Han("澪", "……聞いてない。そんなの。", "漁師", "言ってねえからな。"); mio.su = null; yield return .5f; ryo.hanasi = Hn("漁師", "潮は、おれが見てる。……行ってこい。"); }
        IEnumerator Sakanaya() { obaa.Su("nigiri", 2, false); yield return Han("魚屋のおばあさん", "ほら、四人ぶん。……おや、五人ぶんかい。", "h_cheer", "おにぎりーっ！"); Oto("iyasu", 0, .6f); obaa.su = null; yield return Han("s_joy", "……あたたかい。", "魚屋のおばあさん", "澪ちゃん。あんたもだよ。さめる前に、おあがり。", "澪", "……うん。"); obaa.hanasi = Hn("魚屋のおばあさん", "行っておいで。戸は、あけておくよ。"); }
        IEnumerator Syoki() { yield return Han("町の書記", "星明かりでも、字は書けるんですね。……知らなかった。", "町の書記", "それで、欄を、ひとつ、ふやそうかと。", "a_smile", "なんの欄を？", "町の書記", "……まだ、ないしょです。"); }
        IEnumerator Onna() { yield return Han("町の女の人", "……ふしぎね。暗いと、となりの人の顔を、よく見るの。", "町の女の人", "あの奥さん、えくぼがあったのね。三年も、となりにいて。"); onna.Su("utumuku", 2); yield return .5f; yield return Han("町の女の人", "……さっきは、大きな声を出して、ごめんなさい。", "k_smile", "ううん。"); onna.su = null; onna.hanasi = Hn("町の女の人", "まだ、こわいわ。……でも、となりに、いるから。"); }
        IEnumerator Nihakobi() { yield return Han("荷運びの人", "おれの運んでた油の箱な。やけに、軽かったんだ。", "荷運びの人", "ゆすると、波みたいな音がしてよ。……ありゃあ、ほんとに、油だったのかね。", "a_puzzled", "……波の、音。"); }
        IEnumerator Turi() { yield return Han("釣りの少年", "……釣れた！", "k_joy", "ほんとだ！　ぴちぴち！", "釣りの少年", "魚、もどってきたんだ。岸の、すぐそこまで。"); tu.Su("yorokobu", 4); yield return Han("h_cheer", "やったね！", "釣りの少年", "うん。……でも、この一匹は、かえす。最初のだから。"); tu.su = null; }
        IEnumerator Neko() { var ne = Mi("neko"); S.Su("nori", 2); yield return .5f; yield return Han("s_normal", "……。", "k_wonder", "咲ちゃん、ねこの言葉も、わかるの？", "s_serious", "『おなかすいた』だそうです。"); yield return .5f; yield return Han("k_wry", "……それは、あたしにもわかる。"); ne.Kimo(6); S.su = null; }
        /// <summary>段にすわって、ひと休み</summary>
        IEnumerator Yasumi_()
        {
            tuite = false; kinsi = true; Yuke(K, 31.3f, 4.2f, 2.6f); Yuke(A, 29.5f, 4.4f, 2.6f); Yuke(H, 32.4f, 4.5f, 2.6f); Yuke(S, 28.4f, 4.2f, 2.6f); Yuke(mio, 33.5f, 4.2f, 2.6f); Kam(31.0f, 2.4f, 4.4f, 9.4f, .17f, 1.5f); yield return 1.4f; foreach (var y in tai) y.hidari = false; foreach (var y in tai) y.Su(Ugoki.Aru(y.e, "suwaru") ? "suwaru" : "nori", 1); yield return 1.0f; yield return Han("h_smile", "はー……。足、じんじんする。", "s_smile", "すこしだけ、休みましょう。", "k_normal", "……ね、ひなた。たまりんは？", "h_smile", "元気だよ。まくらもとで、ずーっと待ってた。", "h_smile", "『あかり、けさないよ』って。"); yield return .8f; yield return Han("k_sad", "……そっか。", "a_normal", "帰ったら、いちばんに、会いに行こう。", "k_warm", "うん。"); yield return 1.6f; yield return Han("澪", "……待ってる人がいるの、いいわね。"); yield return 1.2f; yield return Han("h_grin", "よーし！　休んだ！"); foreach (var y in tai) y.su = null; Soroe(); kinsi = false; KamModosu(); hito.Find(h => h.na == "星の見える段").hanasi = Hn("k_smile", "……もう、だいじょうぶ。行こう。");
        }
        protected override void Kamera(float dt) { float k = M.C1((Saki.z - 14.6f) / 2.4f) * M.C1((Saki.x - 47) / 2); base.Kamera(dt); if (k <= 0) return; cz = M.Tikaku(cz, M.Lerp(cz, Saki.z - 2.2f, k), 2.6f, dt); cy = M.Tikaku(cy, M.Lerp(cy, 3.2f, k), 2.6f, dt); pitch = M.Tikaku(pitch, M.Lerp(pitch, .10f, k), 2.6f, dt); kyo = M.Tikaku(kyo, M.Lerp(kyo, 13, k), 2.6f, dt); }
        protected override void Tocyuu(float dt) { if (mnt != null) { mnt.oy = .9f + .18f * M.Sin(app.t * 1.1f); mnt.x = 47.5f + 1.2f * M.Sin(app.t * .23f); } }
        protected override void KakuMono() { if (jiyuu_) for (int i = 0; i < 3; i++) Koma.Yuka(new V3(50.5f, .12f, 15.4f + i * 1.0f), .5f, 0xffe0a0, .22f + .14f * M.Sin(app.t * 3 - i), 1, 4); }
    }
}
