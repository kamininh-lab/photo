// 四　塔の中。油の倉、灯台守の部屋、灯りの部屋
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
{
    /// <summary>kara 0 = 一階、1 = 倉の戦いのあと、2 = いちばん上の灯りの部屋、3 = 二階（灯台守の部屋）</summary>
    public sealed class Maku4 : Aruku
    {
        readonly int kara, kai; bool yonda, jiyuu_, nagareru; float aoi, oki = -1, sotoT = -1; readonly List<Yaku> hama = new List<Yaku>(); int mita; TouUe ue; Yaku mio, him; public Maku4(int kara) { this.kara = kara; kai = kara < 2 ? 1 : kara == 3 ? 2 : 3; }
        float X { get { return kai == 1 ? TouNaka.X1 : kai == 2 ? TouNaka.X2 : TouUe.X; } } float Y0 { get { return kai == 3 ? TouUe.Y : 0; } }

        public override void Hajime()
        {
            app.Teikoku(0, true); app.se.iwamiti = true; umi = umiM = kai == 3 ? -.7f : -9; ie = ieM = 0;
            if (kai < 3) { app.ba = app.Tn; app.Yoru(Sora.Naka); ie = ieM = 1; app.Tn.kumi[1] = kara == 0 ? 1 : .35f; } else { ue = new TouUe(app.se) { sin = .34f }; app.ba = ue; app.Yoru(Sora.Kurai); }
            if (kai == 1) { Tai("kash", kara == 0 ? 196.2f : 203.2f, 2.0f); Mio(); if (kara == 0) Ikkai_(); else { foreach (var y in tai) y.hidari = false; } app.pg.Kyoku("tou", 0); }
            else if (kai == 2) { Tai("kash", 228.3f, 1.9f); Mio(); Nikai_(); app.pg.Kyoku("", 0); }
            else
            {
                Tai("kash", 48.9f, 19.6f); Mio(); K.x = 49.3f; K.z = 19.5f; A.x = 48.2f; A.z = 20.1f; H.x = 47.3f; H.z = 19.5f; S.x = 46.5f; S.z = 20.3f; mio.x = 50.3f; mio.z = 20.2f; foreach (var y in tai) y.hidari = false; tuite = false; him = Hito_("him", "灯守", 53.0f, 20.0f); him.kabe = false; him.tomosi = 1; him.hikaru = .1f; him.sya = 1.2f; him.Su("down", 1); hama.Add(Hito_("g4", "数えている子", 40.7f, 12.7f)); hama.Add(Hito_("kame", "", 42.1f, 13.5f)); hama.Add(Hito_("g8", "漁師", 44.9f, 14.2f)); hama.Add(Hito_("g7", "釣りの少年", 38.7f, 13.9f)); hama[1].Su("yasumu", .8f); hama[1].sya = .9f; hama[2].akari = hama[3].akari = true; hama[2].akaK = hama[3].akaK = .35f; foreach (var h in hama) { h.kabe = false; h.miru = false; } app.pg.Kyoku("", 0);
            }
            cx = Saki.x; Kamera(9); app.yuka = Y0 + .02f; base.Hajime(); app.yuka = Y0 + .02f;
        }
        void Mio() { mio = Hito_("g2", "澪", Saki.x - 4.4f, 2.3f); mio.akari = true; mio.akaK = .8f; Kuwaeru(mio); Soroe(); }

        protected override IEnumerator Hajimari() { return kara == 0 ? Ikkai() : kara == 1 ? Kuranoato() : kara == 3 ? Nikai() : Ue_(); }
        protected override IEnumerator Mihari()
        {
            if (!jiyuu_) return null; float x = Saki.x; if (kara == 0 && x > 201.2f) return Tatakau(); if (kara == 1 && x > 207.5f) return Kaidan(); if (kara == 3 && x > 235.0f) { if (yonda) return Kaidan(); Saki.x = 234.7f; return Mada(); } return null;      // 段の一つめに足をかけたら、上がる（床は丸いので、奥まで行かせない）
        }

        // ---- 一階：油の倉 ----
        void Ikkai_()
        {
            Mono_("びんの棚", 195.2f, 5.0f, Tana("『加計呂麻』。", "サンゴの匂いが、する気がする。"), 1.5f); Mono_("びんの棚 ", 198.3f, 5.6f, Tana("『与論』。", "……あたしんち、だ。"), 1.5f);
            Mono_("鉄のたる", 192.9f, 2.6f, Hn("a_puzzled", "びんの中身を、ここに集めて……。", "a_sad", "あの管で、上の芯へ、吸いあげてる。"), 1.7f); Mono_("床の傷", 196.9f, 2.4f, Hn("k_sad", "……はった跡。上へ、つづいてる。", "澪", "階段まで、のぼったの？　あの体で。"), 1.0f);
        }
        Func<IEnumerator> Tana(string a, string b) { return () => Katari.Hanasu("s_normal", a, "h_pout", b); }
        IEnumerator Ikkai()
        {
            yield return .8f; Makudai(4); Oto("nami", 5, .35f); yield return 3.8f; Kam(198.6f, 2.2f, 3.9f, 10.5f, .11f, 1.0f); H.Kimo(1); yield return .5f; yield return Han("h_surprise", "……ねえ。波の音が、する。", "k_wonder", "海なら、外だよ？"); yield return .4f; tuite = false; Yuke(K, 196.8f, 3.3f, 1.8f); Yuke(A, 195.6f, 3.9f, 1.8f); Yuke(S, 201.05f, 4.9f, 1.9f); Yuke(mio, 201.95f, 3.9f, 1.9f); yield return Iku(H, 198.3f, 5.2f, 2.0f); foreach (var y in tai) y.hidari = false; mio.hidari = true; Kam(198.6f, 2.0f, 5.0f, 8.6f, .10f, 1.0f);
            yield return Han("h_surprise", "……びんの、中から。"); Oto("nami", 7, .5f); aoi = 1; yield return 2.0f; yield return Han("h_smile", "……これ、あたしの島の夜だ。"); yield return .9f; yield return Han("h_smile", "手でかくと、青く光るの。ちいさいころ、毎晩、足をつけてね……。"); yield return 1.1f; yield return Han("h_pout", "……なんで、こんなとこに、入ってるの。"); yield return .7f; S.hidari = true; yield return Han("s_serious", "札が、ついています。『与論』。『加計呂麻』。『屋久』。", "s_serious", "……ぜんぶ、島の名前です。");
            yield return .5f; yield return Han("a_sad", "油じゃ、なかったんだ。", "a_sad", "島の夜を、燃やしてたんだ。……灯りにするために。"); mio.Su("utumuku", 2); yield return 1.3f; yield return Han("澪", "……わたしたち、それを。", "澪", "毎晩、ありがとうって、言ってたの。"); mio.su = null; yield return 1.6f; yield return Han("k_serious", "……上へ、行こう。"); Soroe(); KamModosu(); jiyuu_ = true; meate = "塔の上へ";
        }
        IEnumerator Tatakau() { jiyuu_ = false; meate = null; Oto("haguruma", -5, .8f); foreach (var y in tai) y.Kimo(0); yield return .5f; yield return Han("s_surprise", "……なにか、来ます！"); app.pg.Kyoku("", 0); app.Kae(new Tatakai(3), .5f); while (true) yield return null; }
        IEnumerator Kuranoato()
        {
            app.Siruusu(9); tuite = false; K.x = 203.0f; A.x = 201.9f; H.x = 200.6f; H.z = 4.4f; S.x = 199.3f; S.z = 3.0f; mio.x = 198.0f; mio.z = 2.2f; Kam(200.8f, 2.1f, 4.0f, 9.6f, .11f, 2); KamSugu(); yield return .9f; yield return Iku(H, 200.9f, 5.3f, 2.4f); H.Su("punch", 6, false); yield return Han("h_anger", "あけちゃおう！　ぜんぶ！"); H.su = null; yield return .3f; yield return Han("s_trouble", "……ひなたさん。待ってください。", "s_trouble", "ここで放したら、塔の中だけの夜に、なってしまいます。"); H.hidari = true; yield return .9f; yield return Han("h_pout", "……。"); H.Kimo(5); yield return .7f; yield return Han("a_normal", "帰すなら、海へ。……いちばん上からなら、とどくよ。"); H.hidari = false; yield return .4f; yield return Han("h_smile", "……もうちょっとだけ、待っててね。"); Oto("nami", 7, .5f); aoi = 1; yield return 1.5f; Soroe(); KamModosu(); jiyuu_ = true; meate = "階段を、上へ"; Mono_("びんの棚", 195.2f, 5.0f, Tana("『屋久』。……まだ、光っています。", "もうすぐ、だからね。"), 1.5f);
        }
        IEnumerator Kaidan() { jiyuu_ = false; meate = null; Oto("asiisi", 0, .8f); Oto("asiisi", 2, .7f, 0, .28f); Oto("asiisi", 4, .5f, 0, .56f); if (kara == 3) app.Siruusu(10); app.Kae(new Maku4(kara == 1 ? 3 : 2), .8f); while (true) yield return null; }

        // ---- 二階：灯台守の部屋 ----
        void Nikai_()
        {
            Mono_("日誌", 226.9f, 2.6f, Nissi, 1.3f); Mono_("寝床", 233.4f, 2.5f, Hn("s_normal", "ふとんの角が、ぴったり、そろっています。", "澪", "……父さんは、ぐしゃぐしゃだったわ。いつも、わたしが、たたんでた。"), 1.3f); Mono_("やかん", 224.8f, 1.7f, Hn("h_surprise", "お湯、わいてる！", "澪", "……帰ったら、まず、お茶。……それも、覚えてるのね。"), 1.3f);
            Mono_("外套", 235.0f, 3.1f, Hn("k_wonder", "そでが、つくろってある。……針目、おおきい！", "a_smile", "ひと針が、親指くらいあるね。", "澪", "……あの手で、縫ったの？"), 1.2f); Mono_("海図", 227.9f, 4.0f, Hn("k_wonder", "赤い丸。日づけが、ある。『五月七日』。", "澪", "……父さんが、出ていった日。"), 1.3f);
            Mono_("本棚", 231.9f, 3.9f, Hondana, 1.3f); Mono_("窓", 230.2f, 3.9f, Hn("h_smile", "浜が、ぜんぶ見える。……町も。", "a_normal", "ここから、毎晩、見てたんだね。"), 1.1f);
        }
        IEnumerator Nikai()
        {
            Kam(227.6f, 1.9f, 2.6f, 9.6f, .13f, .55f); KamSugu(); tuite = false; yield return 1.0f; mio.akari = true; Kam(231.6f, 2.0f, 2.6f, 10.4f, .13f, .5f); Yuke(mio, 227.7f, 2.8f, 1.1f); yield return 3.4f; yield return Han("澪", "……父さんの、部屋。"); yield return .9f; Kam(229.6f, 2.0f, 2.4f, 9.8f, .13f, 1.0f); tuite = false; yield return Iku(mio, 229.9f, 2.3f, 1.2f); yield return .5f; yield return Han("澪", "あれから、だれも、上がってない。", "澪", "……なのに、なんで。"); mio.Su("utumuku", 2); yield return .8f; yield return Han("澪", "ほこりが、ひとつも、ないの。"); mio.su = null; yield return 1.0f; Oto("haguruma", -9, .45f); Yurasu(.12f); foreach (var y in tai) y.Kimo(0); yield return .9f; yield return Han("a_surprise", "……上だ。"); yield return .6f; Soroe(); KamModosu(); jiyuu_ = true; meate = "部屋を、見てまわる"; app.pg.Kyoku("nikki", 0);
        }
        IEnumerator Mada() { yield return Han("澪", "待って。……机の上。", "澪", "父さんの、日誌だわ。"); }
        IEnumerator Hondana()
        {
            yield return Han("s_normal", "このページだけ、手あかで、まっ黒です。"); yield return Katari.Yomu("灯台しごと　ひかえ", "『沖への合図』\n\nひとつ……　沖に、舟。\nふたつ……　帰り道。\n\n（ここから下は、やぶれている）"); yield return .3f; yield return Han("k_wonder", "ひとつ、ふたつ……。これ、わらべうた？"); mio.Kimo(0); yield return .5f; yield return Han("澪", "……あの歌。合図、だったの？", "a_puzzled", "でも、今の灯りは、ずっと、ついたままだった。"); yield return .5f; yield return Han("a_puzzled", "……つづきは、なんて書いてあったんだろう。");
        }
        IEnumerator Nissi()
        {
            if (yonda) { yield return Katari.Yomu("日誌　さいごのページ", "マダ、\n　　カエラナイ。"); yield break; }
            tuite = false; kinsi = true; Yuke(mio, 227.0f, 2.0f, 1.8f); Yuke(K, 228.2f, 2.1f, 1.8f); Yuke(A, 229.2f, 2.5f, 1.8f); Yuke(H, 230.2f, 2.0f, 1.8f); Yuke(S, 231.1f, 2.6f, 1.8f); Kam(228.2f, 1.9f, 2.8f, 8.4f, .12f, 1.2f); yield return 1.5f; K.hidari = A.hidari = H.hidari = S.hidari = true; mio.hidari = false; yield return Han("澪", "……父さんの、字。"); yield return .5f;
            yield return Katari.Yomu("四月二日", "晴。灯り、よし。\n\n帝国の番人が、来た。でかい。\n返事を、しない。"); yield return Katari.Yomu("四月九日", "番人に、灯りのつけ方を教えた。\n\n覚えが早い。\n澪より、早い。"); yield return .3f; yield return Han("澪", "……うるさい。"); yield return .5f; yield return Katari.Yomu("四月二十日", "番人が、はじめて、しゃべった。\n『マダ、居ル』。\n\n沖に、舟が一そう。\nよく、気がついた。"); yield return Katari.Yomu("五月六日", "沖に、だれか居るかぎり、消すな。\n\n番人に、そう言った。\nうなずいた。　……いい相棒だ。"); yield return .3f; mio.Su("utumuku", 2); yield return .9f; mio.su = null;
            yield return Katari.Yomu("五月七日", "沖に、灯りひとつ。迎えに出る。\n塔は、番人にたのむ。\n\n言い忘れた。帰ったら、言うこと。\n『みんな帰ったら、休め。\n　おまえもだ。』"); yield return 1.4f; yield return Han("澪", "……ここで、おわり。"); yield return .9f; K.Kimo(1); yield return Han("k_wonder", "……つづきが、あるよ。"); app.pg.Kyoku("", 0); yield return .5f;
            yield return Katari.Yomu("五月八日", "灯リ、ヨシ。"); yield return Katari.Yomu("五月九日", "灯リ、ヨシ。"); yield return Katari.Yomu("五月十日", "灯リ、ヨシ。"); yield return Katari.Yomu("", "灯リ、ヨシ。\n灯リ、ヨシ。\n灯リ、ヨシ。\n灯リ、ヨシ。\n灯リ、ヨシ。\n灯リ、ヨシ。\n灯リ、ヨシ。"); yield return .4f; yield return Katari.Yomu("さいごのページ", "マダ、\n　　カエラナイ。"); yield return 2.6f;
            mio.Su("utumuku", 2); yield return Han("澪", "……言い忘れたまま、行っちゃったんだ。"); yield return 1.2f; yield return Han("k_sad", "……だから、消せなかったんだ。", "k_sad", "あの子、まだ……つづきを、待ってるんだ。"); yield return 1.8f; mio.su = null; yield return Han("澪", "……行くわ。", "澪", "言い忘れたぶんは、わたしが言う。"); yonda = true; kinsi = false; Soroe(); KamModosu(); meate = "いちばん上へ"; app.pg.Kyoku("nikki", 1); Osirase("澪が、日誌を胸にかかえた");
        }

        // ---- 三階：灯りの部屋 ----
        IEnumerator Ue_()
        {
            yield return .7f; Oto("haguruma", -7, .6f); Hi(.12f); yield return 1.5f; yield return Han("灯守", "……灯リ……ヨシ……。"); Oto("kieru", -2, .5f); yield return 1.3f; Oto("haguruma", -7, .6f); Hi(.16f); yield return 1.0f; yield return Han("灯守", "……灯リ……。"); him.hikaru = .08f; yield return .8f; mio.Su("odoroku", 2); yield return .6f; mio.su = null; yield return Han("澪", "もう、いいのよ……！", "澪", "壊れてるじゃない。手も、足も。"); yield return .5f; yield return Han("灯守", "……沖ニ……マダ……居ル。"); yield return 1.3f; Kam(50.2f, Y0 + 1.1f, 24, 13, .03f, .8f); yield return 2.4f; yield return Han("a_sad", "……沖には、だれも、いない。"); yield return 1.2f; Kam(49.4f, Y0 + 1.45f, 20.6f, 8.8f, .10f, 1.0f); yield return .8f;
            yield return Han("h_smile", "……たまりんがね、言ってたの。", "h_smile", "『あかり、けさないよ。だって、まだ ふたり、くるもん』って。"); yield return .9f; yield return Han("h_smile", "ふたりが、いなかった夜。ずーっと。"); K.Su("sad", 2); yield return 2.2f; yield return Han("k_sad", "……おんなじだ。"); yield return 1.8f; K.su = null; S.Kimo(0); yield return Han("s_serious", "芯の光が……。島の夜が、燃えつきてしまいます。", "k_serious", "……止めなきゃ。"); Kam(50.9f, Y0 + 1.6f, 20.8f, 9.8f, .09f, 1.2f); yield return Iku(K, 50.2f, 19.3f, 2); K.hidari = false; yield return .3f; yield return Han("k_serious", "芯を、こわせば早い。夜は、いますぐ帰れる。", "k_sad", "……でも、この塔は、もう二度と、ともらない。", "a_normal", "封だけなら、ほどける。", "a_normal", "ゆっくりしか帰らないけど……灯りは、残るよ。"); yield return .3f;
            yield return Katari.Erabu("何を、こわす？", "紅　芯を こわす", "蒼　封を こわす"); ki.erabi = Katari.kotae + 1; app.pg.Kaku("kiroku", ki.Dasu()); yield return .4f; yield return ki.erabi == 1 ? Sin_() : Hu_(); yield return Kaeru_();
        }
        void Hi(float a) { Hikaru(0xffd8a0, a); him.hikaru = .3f; }
        IEnumerator Sin_()
        {
            mio.Muku(K); yield return Han("k_normal", "ごめんね。……ずっと、燃えてくれて、ありがとう。"); Kam(50.7f, Y0 + 1.5f, 20.6f, 8.6f, .09f, 2); K.Su("awaken", 5, false); Oto("tameru"); for (float t = 0; t < 1.0f; t += app.dt) { app.Chiru(new V3(K.x + M.R(-.6f, .6f), Y0 + M.R(.1f, 1.4f), K.z - .2f), 1, 0xff6a90, .6f, -1.4f, .7f, .08f); yield return null; }
            K.Su("moon", 8, false); Oto("hi", 4); yield return .30f; Oto("kudaku", -2); Hikaru(0xffffff, 1.6f); Yurasu(1.6f); for (int i = 0; i < 5; i++) app.Chiru(new V3(50.5f + M.R(-.6f, .6f), Y0 + M.R(1, 2.8f), 21.3f), 24, i % 2 == 0 ? 0xffd890 : 0x70e0ff, 6, 3, 1.4f, .12f); nagareru = true; aoi = 1; for (float t = 0; t < .8f; t += app.dt) { ue.sin = .34f * (1 - M.C1(t / .5f)); yield return null; } ue.sin = 0; K.su = null; yield return .8f;
        }
        IEnumerator Hu_()
        {
            Yuke(K, 51.7f, 19.4f, 2.4f); yield return Iku(A, 49.7f, 19.9f, 2.2f); while (K.iku) yield return null; A.hidari = false; K.hidari = true; yield return Han("a_normal", "……ここ。帝国の封が、三つ。"); Kam(50.7f, Y0 + 1.5f, 20.6f, 8.6f, .09f, 2); A.Su("renjin", 6, false); for (int i = 0; i < 3; i++) { yield return .42f; Oto("hodoke", i * 2, .8f); Oto("iai", i, .5f); Hikaru(0xa0d8ff, .30f); app.Chiru(new V3(50.5f + (i - 1) * .7f, Y0 + .7f, 20.7f), 16, 0x70c8ff, 3, 2, .9f, .09f); } A.su = null; nagareru = true; aoi = .6f; for (float t = 0; t < 2.2f; t += app.dt) { ue.sin = M.Lerp(.34f, .05f, M.IO(t / 2.2f)); yield return null; } yield return .5f;
        }
        /// <summary>島の夜が、海へ帰る。海じゅうが青く光る</summary>
        IEnumerator Kaeru_()
        {
            app.pg.Kyoku("nikki", 2); foreach (var y in tai) y.Muku(51.5f); Oto("nami", 4, .8f); Kam(50.5f, Y0 + 2.1f, 22, 11.5f, -.03f, 1.0f); yield return 1.7f;
            // 塔の外から。光が海へ流れおち、青い輪が、沖まで ひろがっていく
            Oto("hosi", -3, .9f); Hikaru(0x80dcff, 1.5f); yield return .18f; Soto(true); umiM = umi = -.55f; Kam(47.4f, 5.6f, 21, 17, -.10f, 1); KamSugu(); yield return .5f; Kam(44.2f, 6.6f, 27, 33, .17f, .42f); app.Yoru(Sora.Hikaru, ki.erabi == 1 ? 3.0f : 4.6f); Oto("nami", 2, .8f); Oto("hosi", 2, .7f, .3f, 1.4f); Oto("hosi", 7, .6f, -.3f, 2.6f); yield return ki.erabi == 1 ? 5.0f : 6.6f;
            // 浜の子と、亀
            Kam(41.5f, 1.35f, 13.4f, 7.4f, .075f, 1); KamSugu(); hama[1].Tome("miru", 1); yield return 1.5f; yield return Han("数えている子", "……かめさん。", "数えている子", "うみ、ひかってるよ。"); Kam(41.5f, 1.75f, 14.4f, 8.6f, .03f, .5f); yield return 2.2f;
            Soto(false); K.x = 49.5f; K.z = 19.4f; A.x = 48.4f; A.z = 20.1f; mio.x = 50.7f; mio.z = 19.9f; H.hidari = false; Kam(47.9f, Y0 + 1.25f, 20.2f, 6.6f, .05f, 1); KamSugu(); yield return 1.1f; yield return Han("h_cry", "……おかえり。"); yield return 2.4f; Kam(48.7f, Y0 + 1.4f, 20.6f, 8.6f, .08f, .9f); yield return .9f; yield return Han("s_relief", "……帰り道、おぼえていたんですね。", "k_warm", "……うん。"); nagareru = false; yield return 1.0f;
            him.hikaru = 0; Oto("kieru", -6, .5f); yield return .6f; yield return Han("灯守", "……灯リ、ガ……。", "灯守", "灯リガ、ナイ……。"); yield return .6f; Kam(51.9f, Y0 + 1.45f, 20.4f, 8.2f, .09f, 1.1f); yield return Iku(mio, 51.3f, 19.5f, 1.5f); mio.hidari = false; yield return .4f; yield return Han("澪", "あるわよ。……ほら。"); mio.Su("kazasu", 2); Oto("tomosu", 0, .8f); yield return .9f; him.Su("tomoru", 1.6f); app.Chiru(new V3(him.x - .6f, Y0 + 2.6f, him.z - .5f), 20, 0xffc070, .9f, -.5f, 1.6f, .08f); for (float t = 0; t < 1.4f; t += app.dt) { him.hikaru = .30f * M.IO(t / 1.4f); yield return null; } mio.su = null; yield return .8f; yield return Han("灯守", "……灯。"); yield return 1.0f; yield return Han("灯守", "……アタタカイ。"); mio.Su("utumuku", 2); yield return 1.6f; yield return Han("澪", "父さんのよ。……手さげの灯り、ひとつ。", "澪", "はじめから、これで、足りてたの。"); mio.su = null; yield return 1.2f;
            app.pg.Kyoku("", 0); Oto("sizuka", -4); yield return .8f; Oto("oonami", -7, .9f); Yurasu(.7f); foreach (var y in tai) y.Kimo(0); oki = 0; Minna(44); yield return .9f; { bool ta = E.VW <= E.VH; float k = 82 / M.Clamp(.565f * E.VH / E.VW, 1, 1.55f), w = ta ? -.05f : 0, x = 45.9f + 81 * M.Sin(w); Kam(x, 3.2f, 102.3f, k, .15f, 2, w); KamSugu(); Kam(x, 3.0f, 106.3f, k, .15f, .8f, w); } yield return 2.6f; Oto("naku", -5, .8f); yield return 1.2f; yield return Han("a_surprise", "……沖に。", "s_serious", "影が、集まっています。……帰れなかったものが、ぜんぶ。"); Kam(48.0f, Y0 + 1.5f, 20.4f, 10.5f, .09f, 2.6f); KamSugu(); yield return .25f; yield return Han("h_fluster", "あんなの、町に来たら……！"); Kam(51.2f, Y0 + 1.75f, 20.6f, 10, .09f, 1.4f); Minna(54); yield return .7f; him.Su("yobu", 2, false); yield return Han("灯守", "……沖ニ、居ル。"); yield return .3f; him.hidari = true; Oto("tobu", -6); for (float t = 0; t < .9f; t += app.dt) { him.oy = 5.2f * M.Sin(M.Min(1, t / .9f) * M.PI * .5f); him.x = 53.0f + 1.6f * t; yield return null; } him.miru = false; Yurasu(.5f); yield return .5f; mio.Su("odoroku", 2); yield return Han("澪", "ちょっ……！　ここ、塔の上よ！？"); Oto("otiru", -3, .6f); Yurasu(.4f); mio.su = null; yield return .5f; yield return Han("k_grin", "あたしたちも、行こう！", "a_smile", "……階段でね。"); H.Kimo(5); yield return .5f; app.Siruusu(11); app.Kae(new Maku5(0), .9f); while (true) yield return null;
        }

        /// <summary>塔の外から見る。浜に残った者だけを出す</summary>
        void Soto(bool b) { app.ba = b ? (Ba)app.se : ue; foreach (var h in hito) h.miru = b == hama.Contains(h); sotoT = b ? 0 : -1; app.yuka = b ? .02f : Y0 + .02f; }

        // ---- カメラと絵 ----
        protected override void Kamera(float dt) { float hb = kai == 1 ? 4.6f : kai == 2 ? 2.3f : .9f; bool han = Katari.Aru; cx = M.Tikaku(cx, M.Clamp(Saki.x + (Saki.hidari ? -.5f : .5f), X - hb, X + hb), 2.6f, dt); cz = M.Tikaku(cz, kai == 3 ? 20.6f : kai == 1 ? 3.5f : 2.5f, 2.6f, dt); pitch = M.Tikaku(pitch, kai == 1 ? .13f : kai == 2 ? .15f : .10f, 2, dt); cy = M.Tikaku(cy, Y0 + (kai == 1 ? 2.5f : kai == 2 ? 2.15f : 1.9f) - (han ? .4f : 0), 2, dt); kyo = M.Tikaku(kyo, (kai == 1 ? 13 : kai == 2 ? 11.2f : 10.5f) - (han ? 1.6f : 0), 2, dt); }
        protected override bool Toudai { get { return false; } } protected override string Yukaoto(float x, float z) { return "asiisi"; } protected override float Yoseru(float x, float z, float vx) { return 0; } protected override bool Ikeru(float x, float z) { return kai != 1 || x > 191.5f; }
        protected override void Haikei() { Koma.umi = kai == 3 ? umi + .1f * M.Sin(app.t * .21f) : -9; Koma.nure = Koma.umi + .16f; Koma.nami = .06f; Koma.ookii = 0; }
        protected override void KakuMono()
        {
            float t = app.t; if (kai == 1) for (int i = 0; i < 40; i++) { float s = i * 5.13f, u = M.Fr(t * (.05f + .02f * (i % 3)) + M.Fr(M.Sin(s) * 43.7f)), x = X + (i % 3 == 0 ? .5f * M.Sin(s + t) : (M.Fr(M.Sin(s * 1.9f) * 91.3f) - .5f) * 15), z = i % 3 == 0 ? 6.1f : 3.4f + M.Fr(M.Sin(s * 2.7f) * 57.3f) * 2.6f; Koma.Maru(new V3(x, .3f + u * (i % 3 == 0 ? 7 : 3.2f), z), .05f, 0x70e0ff, M.Sin(u * M.PI) * (.5f + .5f * aoi), 1); }
            if (kai == 2) for (int i = 0; i < 16; i++) { float s = i * 7.7f; Koma.Maru(new V3(X + (M.Fr(M.Sin(s) * 43.7f + t * .006f) - .5f) * 10, .6f + M.Fr(M.Sin(s * 1.7f) * 91.3f + t * .01f) * 3, 1 + M.Fr(M.Sin(s * 2.3f) * 57.1f) * 3), .03f, 0xffe0b0, .35f + .3f * M.Sin(t + s), 1); }
            if (kai == 1 && kara == 1) Koma.Tomosu(new V3(X + 8.6f, 2.3f, 1.6f), 4.6f, 0xffc890, .9f, .5f); if (jiyuu_ && (kara == 1 || kara == 3 && yonda)) for (int i = 0; i < 3; i++) Koma.Yuka(new V3(X + (kai == 1 ? 6.3f : 3.9f) + i * .5f, .03f, kai == 1 ? 2.2f : 1.85f), .42f, 0xffe0a0, .24f + .15f * M.Sin(t * 3 - i), 1, 4);      // 階段への、足もとの光
            if (sotoT >= 0) { Nagareru(); return; }
            if (kai == 3)
            {
                Koma.Tomosu(new V3((S.x + K.x) * .5f, Y0 + 2.0f, 17.5f), 5.2f, 0xccd8ff, .85f, .6f);
                if (nagareru) for (int i = 0; i < 90; i++) { float s = i * 3.37f, u = M.Fr(t * .22f + M.Fr(M.Sin(s) * 43.7f)), a = s * 2.4f + u * 3, r = .4f + u * u * 30; var p = new V3(X + M.Cos(a) * r * .8f, Y0 + 1.6f + 3.4f * M.Sin(M.Min(1, u * 1.6f) * M.PI * .5f) - u * u * 15, 21.9f + u * u * 34 + M.Sin(a) * r * .2f); Koma.Maru(p, .09f + .16f * u, i % 4 == 0 ? 0xa0f4ff : 0x50c8ff, M.Sin(u * M.PI) * .9f, 1.3f); }
                if (oki >= 0) { var s = Ugoki.Koma("oo", "yura", t, 1.2f); Koma.Hito(s, new V3(41.5f, -17 + 17.5f * M.Out(oki) + .4f * M.Sin(t * .8f), 104), .175f, false, .34f, 0, E.C(0x7080b0), 0, 1, 1, 0, 2); }
            }
        }
        /// <summary>塔のてっぺんから、青い光が海へふりそそぐ</summary>
        void Nagareru()
        {
            float w = sotoT * (ki.erabi == 1 ? 1.35f : 1), R = 2 * w + 130 * M.Pow(M.C1(w / 7.5f), 2.1f); var lp = new V3(50.5f, 9.1f, 21); Koma.hiro = new[] { 47, 27, R, 1.5f * M.C1(w) * M.C1((8 - w) * .5f) }; Koma.Maru(lp, 3.4f, 0x70dcff, .9f * M.C1(w * 2), 1.5f); Koma.Maru(lp, 1.1f, 0xe0fbff, M.C1(w * 2), 2.4f); Koma.Tomosu(lp + new V3(0, 0, -2.5f), 11, 0x60c8ff, 2.2f * M.C1(w * 2), .2f);
            for (int i = 0; i < 150; i++)
            {
                float s = i * 3.37f, r0 = M.Fr(M.Sin(s) * 43.7f), q = w * .40f - r0 * 1.1f; if (q < 0) continue; float u = q - M.Floor(q), a = (M.Fr(M.Sin(s * 1.7f) * 91.3f) - .62f) * 2.7f, L = 5 + 40 * M.Fr(M.Sin(s * 2.3f) * 57.1f), ta = .8f + 2.6f * M.Fr(M.Sin(s * 3.1f) * 71.9f); Func<float, V3> f = v => new V3(lp.x + M.Sin(a) * L * v, M.Lerp(lp.y, Koma.umi, v * v) + ta * M.Sin(v * M.PI), lp.z + M.Cos(a) * L * v); var p = f(u); int c = i % 4 == 0 ? 0xb0f6ff : 0x50c8ff; float al = M.C1(u * 8) * M.C1((1 - u) * 9);
                for (int k = 1; k < 6; k++) { float v = u - k * .018f; if (v < 0) break; Koma.Suji(f(v), f(v + .018f), .11f * (1 - k / 6f), .11f * (1 - (k - 1) / 6f), c, al * (1 - k / 6f) * .7f, 1.3f); } Koma.Maru(p, .17f, c, al, 2); if (u > .84f && p.z < 70) { float e = (u - .84f) / .16f, h = Koma.umi + .07f; var g = f(1); Koma.Yuka(new V3(g.x, h, g.z), .3f + 2.6f * e, c, (1 - e) * .8f, 1.3f, 4); }
            }
        }
        protected override void Tocyuu(float dt) { aoi = M.Max(0, aoi - dt * .25f); if (sotoT >= 0) sotoT += dt; if (oki >= 0) oki = M.Min(1, oki + dt * .35f); }
    }
}
