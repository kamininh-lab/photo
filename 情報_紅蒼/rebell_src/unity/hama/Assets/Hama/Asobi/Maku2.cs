// 二　暗い浜。灯りが消え、星がもどり、影が上がってくる
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
{
    public sealed class Maku2 : Aruku
    {
        readonly int kara; bool mita, kameda, sumi; Yaku him, mio, ko, kame, obaa, mago, syoki, onna; readonly List<Yaku> kage = new List<Yaku>(); public Maku2(int kara) { this.kara = kara; }

        public override void Hajime()
        {
            app.ba = app.se; app.se.iwamiti = false; app.Yoru(Sora.Kurai); app.Teikoku(0, true); ie = ieM = 0; umi = umiM = -.05f; kaesu = false; app.pg.Kyoku("yoru", 0);
            if (kara == 0) { Tai("ka", 46.4f, 11.0f); Hitobito(); Kam(45, 7.6f, 12, 15, -.27f, 1); KamSugu(); }
            else { Tai("ka", 39.0f, 9.4f); Hitobito(); mita = kameda = true; Kamenoko(43.2f, 12.4f); kame.Su("miru", 1); ko.x = 40.6f; ko.z = 11.7f; Kamera(1); Kage(3, 15.4f); mio.na = "澪"; }
            base.Hajime();
        }
        void Hitobito()
        {
            him = Hito_("him", "灯守", 50.0f, 11.2f); him.tomosi = 1; him.sya = 1.2f; him.Su("down", 1); him.kabe = false; mio = Hito_("g2", "女の人", 30, 8.6f); mio.akari = true; if (kara == 0) mio.miru = false; else { mio.x = 48.2f; mio.z = 10.6f; mio.hidari = true; }
            ko = Hito_("g4", "数えている子", 41.0f, 11.4f); ko.Su("shagamu", 1.2f); ko.kabe = false;
            obaa = Hito_("g1", "魚屋のおばあさん", -1.5f, 7.1f, false); obaa.Su("osaeru", 2); mago = Hito_("g0", "孫", .5f, 6.2f, false); mago.yasumi = "miageru";
            syoki = Hito_("g6", "町の書記", 15.3f, 5.9f, false, Syoki); syoki.akari = true; onna = Hito_("g10", "町の女の人", 10.6f, 6.3f, false, Onna); onna.akari = true; var ni = Hito_("g5", "荷運びの人", 7.4f, 2.7f, false, Hn("荷運びの人", "油が切れたんじゃねえ。塔が、だまったんだ。", "荷運びの人", "……へんだな。油の箱は、今日も、ちゃんと届けたぞ。")); ni.akari = true;
            var yo = Hito_("g9", "夜回りのおじさん", 29.0f, 4.0f, false, Yomawari); yo.akari = true; yo.michi = new[] { 29f, 4.0f, 19f, 4.5f, 24f, 3.2f }; yo.ahaya = 1.3f; yo.hitori = new[] { "火の用心！　足もと用心！", "右よし、左よし。……うむ、よし！" }; var ryo = Hito_("g8", "漁師", -2.9f, 3.4f, true, Ryousi); ryo.akari = true; var ha = Hito_("g3", "若い母親", 20.4f, 6.6f, false, Haha); ha.akari = true; ha.hitori = new[] { "♪ ひとつ ひかって……", "だいじょうぶ。だいじょうぶよ。" };
            foreach (var h in hito) if (h.akari) h.akaK = .8f; Mono_("自動販売機", 12.4f, 6.8f, Hn("k_sad", "……消えてる。コーンスープ……。", "a_wry", "ともってる時も、買えなかったよ。"), 1.3f); Mono_("布告", 16.9f, 6.4f, Hn("k_normal", "暗くて、字が見えないや。", "k_tehe", "見えないんじゃ、守れないよね！", "a_cool", "……そういうことに、しておこうか。"), 1.3f); Mono_("帝国の灯り", 30.6f, 2.1f, Hn("k_wonder", "……まだ、あったかい。", "a_puzzled", "この中を、なにかが通ってたんだ。……塔のほうから。"), 1.4f);
        }

        // ---- 起こる事 ----
        protected override IEnumerator Hajimari()
        {
            if (kara == 1) { Mokuteki(); yield return .3f; yield break; }
            yield return 1.0f; Oto("nami", -2, .8f); Makudai(2); yield return .6f; Oto("hosi", 0, .8f); yield return 3.4f; K.hidari = A.hidari = false; Kam(46.2f, 2.5f, 10.4f, 11.5f, .12f, .9f); yield return 2.4f;
            yield return Han("a_surprise", "……紅。上。"); Kam(46, 6.6f, 12, 14, -.20f, 1.4f); yield return 1.8f; yield return Han("k_surprise", "わ……。星だ。こんなに……！", "a_normal", "ずっと、あったんだよ。……見えなかっただけ。"); Kam(44.6f, 2.4f, 9.6f, 12, .14f, 1.5f); yield return .6f;
            mio.miru = true; mio.x = 35.5f; mio.z = 9.2f; Oto("hasiru", 4, .5f, -.5f); yield return Iku(mio, 43.6f, 9.8f, 4.6f); Muku(mio, K, A); mio.Su("odoroku", 2); yield return .5f; yield return Han("女の人", "……うそ。", "女の人", "消えてる……。"); mio.su = null; yield return .3f; yield return Han("k_serious", "……あたしが、壊した。"); K.Su("sad", 3); yield return Han("k_sad", "ごめんなさい。"); K.su = null;
            yield return Han("女の人", "あやまらないで。", "女の人", "わたし、ずっと、こうなればいいって、思ってたんだから。"); mio.Su("utumuku", 2); yield return 1.1f; yield return Han("女の人", "……なのに、なんでだろ。", "女の人", "手、ふるえてる。"); yield return .9f;
            Oto("haguruma", -7, .6f); him.hikaru = .1f; app.Chiru(new V3(him.x, 2.6f, him.z - .4f), 8, 0xffc880, .6f, -.3f, 1.4f, .07f); yield return .5f; yield return Han("灯守", "……沖ニ……。"); foreach (var y in new[] { K, A, mio }) { y.su = null; y.Muku(him); y.Kimo(0); } Kam(47.2f, 2.6f, 9.8f, 12, .14f, 1.5f); yield return .8f; yield return Han("灯守", "……沖ニ、ダレカ、居ルカギリ……消スナ。"); mio.Su("odoroku", 2); yield return .9f; yield return Han("女の人", "——それ。", "女の人", "父さんの、口ぐせだ。"); mio.su = null; yield return Han("a_surprise", "お父さんの……？");
            yield return Iku(mio, 47.6f, 10.3f, 1.5f); yield return Han("女の人", "晩ごはんの時もよ。それ言って、立って、塔へ上がっていくの。", "女の人", "『沖に、だれか居るかぎりな』って。"); yield return .4f; yield return Han("灯守", "……マダ……。"); him.hikaru = 0; Oto("kieru", -4, .5f); yield return 1.3f; yield return Han("女の人", "……機械のくせに。"); mio.Su("utumuku", 2); yield return .8f; yield return Han("女の人", "なんで、わたしより、ちゃんと覚えてるのよ。"); yield return .9f; mio.su = null;
            yield return Han("k_normal", "……あたし、紅。こっちは、蒼。"); mio.Muku(K); yield return Han("女の人", "……。"); mio.na = "澪"; yield return Han("澪", "……澪。あの人が、つけた名前。"); yield return .3f; Oto("koe", -5, .5f, -.6f); yield return Han("町の声", "灯りが、ないぞ！　戸を閉めろ！", "a_sad", "……町の人が、こわがってる。", "k_serious", "行こう。", "澪", "わたしは、ここにいる。……もう少しだけ。"); mio.Muku(him); KamModosu(); Mokuteki(); Osirase("町のようすを見に行く");
        }
        void Mokuteki() { meate = kameda ? "影を、止める" : mita ? "北の浜へ。子どもをさがす" : "町のようすを見に行く"; }
        protected override bool Ikeru(float x, float z) { return x > -4.2f; }
        protected override IEnumerator Mihari()
        {
            float x = Saki.x; if (sumi) return null; if (kameda) return kara == 1 && x > 41.4f ? Tatakau() : null; if (!mita && x < 4.6f) return Hosizora(); return mita && x > 38.4f ? Kame() : null;
        }

        // ---- 町の人 ----
        IEnumerator Yomawari() { yield return Han("夜回りのおじさん", "おう、足もとに気をつけな！　四十年で、いちばん暗い夜だ。", "夜回りのおじさん", "……なのに、ふしぎと、足が覚えとる。ここに段、そこに杭。", "a_smile", "おじさんの目、いりますね。", "夜回りのおじさん", "……はは。そうか。いるか。"); }
        IEnumerator Syoki() { if (mita) { yield return Han("町の書記", "二百、三百……。だめだ。星は、数えきれない。", "町の書記", "……書ききれない数を見たのは、はじめてです。"); yield break; } yield return Han("町の書記", "帳面が、読めない……。今夜の数を、書かないといけないのに。"); if (Kv(3) == 2) yield return Han("a_normal", "すみの、亀の絵は？", "町の書記", "……それは、手が覚えています。"); else yield return Han("町の書記", "けが人が出ていたら……。わたしは、なんて書けばいいんだ。"); }
        IEnumerator Onna() { if (mita) { yield return Han("町の女の人", "……あんなに、あったのね。", "町の女の人", "いいえ。見とれてなんか、いないわ。戸を閉めなくちゃ。"); yield break; } yield return Han("町の女の人", "おかげさまで……。"); onna.Su("utumuku", 2); yield return .6f; yield return Han("町の女の人", "……だれのおかげも、ないのね。今夜は。"); onna.su = null; }
        IEnumerator Ryousi() { yield return Han("漁師", "……静かすぎる。", "k_wonder", "海が？", "漁師", "灯りがうなってた間は、気がつかなかった。潮の音が、少しずつ、遠くなってやがる。"); }
        IEnumerator Haha() { yield return Han("若い母親", "……暗いのに、歌えたの。", "若い母親", "こわいのに、よ？　声は、ふるえてるのに。"); if (Kv(5) == 1) yield return Han("k_warm", "あたしも、歌える。……ひとつ、ひかって、おきのふね。", "若い母親", "……ふふ。じょうず。"); }

        /// <summary>戸をおさえる人と、はじめて星を見る子</summary>
        IEnumerator Hosizora()
        {
            mita = true; meate = null; app.pg.Kyoku("yoru", 1); tuite = false; Yuke(K, 3.3f, 5.0f, 2.6f); Yuke(A, 4.5f, 5.35f, 2.6f); Kam(1.4f, 2.7f, 5.4f, 11.5f, .20f, 1.6f); yield return Han("魚屋のおばあさん", "お入り！　はやく、戸をおさえるんだよ！", "孫", "……ねえ。", "魚屋のおばあさん", "影が、上がってくるよ！　手をかしておくれ！"); mago.Su("yubi", 1); yield return .4f; yield return Han("孫", "ねえ、ばあちゃん。あれ、なに。"); foreach (var y in tai) y.Kimo(2); yield return .5f;
            yield return Miageru(.6f, 3.2f, 1.0f); yield return Han("孫", "いっぱい、ある。"); yield return 1.5f; yield return Han("孫", "……えほんと、おなじだ。"); yield return 1.6f; Oto("hosi", 3, .6f); obaa.su = null; obaa.x = -1.0f; obaa.z = 6.7f; obaa.yasumi = "idle"; Kam(.3f, 2.6f, 5.6f, 10.5f, .18f, 1.3f); yield return 1.8f; yield return Han("魚屋のおばあさん", "……ああ。"); yield return .9f; yield return Han("魚屋のおばあさん", "ほんとに、ひさしぶりだねえ。"); yield return .8f;
            if (Kv(1) == 2) { yield return Han("a_smile", "……手、はなれましたね。"); obaa.Su("odoroku", 2); yield return Han("魚屋のおばあさん", "……おや。ほんとだ。"); obaa.su = null; } else if (Kv(1) == 1) yield return Han("魚屋のおばあさん", "絵本の外にも、ちゃんと、あったろう。", "孫", "……うん！　あった！"); else yield return Han("孫", "ばあちゃん、しってたの？", "魚屋のおばあさん", "ああ。……言っても、信じなかったろう？");
            yield return .5f; mago.su = null; mago.Muku(K); yield return Han("孫", "……あのね。きいろい ぼうしのこ、いないよ。"); K.Kimo(0); yield return Han("k_surprise", "えっ。", "孫", "かめさん、いるかもって。きたのはまへ、はしってった。"); obaa.Su("odoroku", 2); yield return Han("魚屋のおばあさん", "灯りも、持たないでかい！？", "k_serious", "あたしたちが行く！　おばあちゃんは、ここにいて！"); obaa.su = null; obaa.hanasi = Hn("魚屋のおばあさん", "たのんだよ。……この戸は、あけておくからね。"); mago.hanasi = Hn("孫", "ひとつ、ふたつ、みっつ……。", "孫", "……みっつより、いっぱい あるときは、なんていうの？"); Soroe(); KamModosu(); Mokuteki(); Osirase("北の浜へ。数えている子をさがす");
        }

        // ---- 亀 ----
        void Kamenoko(float x, float z) { kame = Hito_("kame", "", x, z); kame.kabe = false; kame.sya = .9f; }
        /// <summary>動かないで待つと、亀が上がってくる</summary>
        IEnumerator Kame()
        {
            kameda = true; meate = null; tuite = false; app.pg.Kyoku("yoru", 0); ko.Su("si", 1); ko.Kimo(4); Yuke(K, 39.9f, 10.6f, 2.4f); yield return Iku(A, 38.7f, 10.9f, 2.4f); K.hidari = A.hidari = false; yield return Han("数えている子", "しーっ。", "数えている子", "……うごかないで。"); K.Tome("land", 1); A.Tome("land", 0); Kam(42.7f, 2.1f, 11.6f, 11.5f, .15f, 1.1f); Kamenoko(46.4f, 17.9f); ko.Su("shagamu", 1.2f); yield return 1.2f; Osirase("動かずに、待つ"); Okurasu(-1.5f);
            float mati = .6f, tl = 0; int si = 0; bool a = false, b = false; kame.hasiru = false; while (kame.z > 12.4f)
            {
                var te = app.te; bool ugoita = te.juji != 0 || te.ue || te.sita || te.osu || te.kettei || te.ima; if (ugoita && !Katari.tobasu && mati <= 0) { if (kame.su != "miru") { kame.Su("miru", 1.5f); if (si % 2 == 0) { ko.Iu("しーっ。"); Oto("fuki", 4, .5f); } if (si++ % 4 == 3) Osirase("動かずに、待つ"); } mati = 1.1f; } if (mati > 0) { mati -= app.dt; if (mati <= 0) kame.Su("hau", 2.6f); } else { float u = (17.9f - kame.z) / 5.5f; kame.z -= app.dt * .50f; kame.x = M.Lerp(46.4f, 43.4f, M.IO(u)); tl += app.dt; if (tl > .8f) { tl = 0; Oto("zuzu", 6, .22f, .2f); app.Chiru(new V3(kame.x + .5f, ba.Taka(kame.x, kame.z) + .05f, kame.z - .3f), 3, 0x9a8878, .5f, 2, .5f, .05f, .5f); } if (!a && u > .28f) { a = true; ko.Iu("……きた。"); } if (!b && u > .62f) { b = true; A.Iu("……重そう。"); } } yield return null;
            }
            kame.Su("yasumu", 1); yield return 1.2f; ko.Su("yorokobu", 4); yield return Han("数えている子", "……いた。"); ko.su = null; ko.Su("shagamu", 1.2f); yield return Han("k_warm", "……おっきいね。", "a_smile", "百と、四回めで、会えたんだ。"); yield return .9f; ko.su = null; ko.hidari = true; yield return Han("数えている子", "あのね。去年、ここで、赤ちゃんが生まれたの。"); ko.Su("utumuku", 2); yield return Han("数えている子", "海じゃなくて、町のほうへ、行っちゃった。"); yield return .5f; yield return Han("a_puzzled", "町の、ほうへ？", "数えている子", "灯りのほうに。"); yield return .9f; yield return Han("数えている子", "……ぜんぶは、拾えなかった。"); K.su = A.su = null; yield return 1.3f;
            yield return Han("a_sad", "……亀の赤ちゃんはね、いちばん明るいほうへ歩くんだ。", "a_sad", "夜の浜では、海が、いちばん明るいはずだから。"); K.Su("sad", 2); yield return 1.4f; yield return Han("k_sad", "……海より、明るかったんだ。あの灯り。"); yield return 1.2f;
            app.pg.Kyoku("", 0); Oto("sizuka", 0, .8f); umiM = -.42f; kame.Su("miru", 1); kame.Kimo(0); yield return 1.6f; ko.su = null; ko.hidari = false; yield return Han("数えている子", "……波の音が、しない。"); K.su = null; Kage(3, 20); Kam(44.8f, 2.3f, 12.6f, 14, .14f, 1.4f); for (float t = 0; t < 2.6f; t += app.dt) { foreach (var k in kage) { k.z -= app.dt * 1.7f; k.Aruita(app.dt * 1.0f, 0); } if (M.R() < .2f) Oto("zuzu", 3, .2f, .5f); yield return null; }
            yield return Han("a_surprise", "紅。……なにか、上がってくる。", "数えている子", "……赤ちゃん？"); mio.hidari = true; Kam(46.2f, 2.3f, 12, 13, .14f, 1.6f); soto = E.VW <= E.VH; yield return .9f; yield return Han("a_surprise", "澪さんの、灯りのほうへ……！"); Oto("hasiru"); Yuke(K, 44.6f, 10.0f, 7); Yuke(A, 43.0f, 10.3f, 7); yield return Han("k_serious", "澪さん、うしろ！"); mio.Su("odoroku", 2); yield return .35f; yield return Tatakau();
        }
        void Kage(int n, float z) { for (int i = 0; i < n; i++) { var k = Hito_("ko", "", 45.2f + i * 1.35f, z + .5f * (i % 2)); k.kabe = false; k.tomosi = 2; k.sya = .6f; k.su = null; kage.Add(k); } }
        IEnumerator Tatakau() { sumi = true; app.Siruusu(5); app.pg.Kyoku("", 0); app.Kae(new Tatakai(2), .6f); while (true) yield return null; }
    }
}
